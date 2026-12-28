import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { mulberry32 } from '../engine/noise.js';

// Architectural detail for the temple: ceilings with stone ribs (open where light
// shafts fall in), plinths, cornices and pilasters along the walls, floor mosaics.
function geoAt(geo, x, y, z, ry = 0) { const g = geo.clone(); if (ry) g.rotateY(ry); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; }

function mosaicTexture(seed, tint) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const r = mulberry32(seed); x.translate(S / 2, S / 2);
  const ring = (r0, r1, n, colA, colB) => {
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2 - 0.012;
      x.beginPath(); x.arc(0, 0, r1, a0, a1); x.arc(0, 0, r0, a1, a0, true); x.closePath();
      const j = 0.85 + r() * 0.3; x.fillStyle = (i % 2 ? colA : colB).replace('J', j.toFixed(2)); x.fill();
    }
  };
  x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(-S / 2, -S / 2, S, S);
  ring(470, 505, 96, 'rgba(40,36,48,J)', 'rgba(70,64,80,J)');
  ring(440, 466, 72, `rgba(${tint},0.55)`, 'rgba(30,28,36,0.8)');
  ring(300, 436, 24, 'rgba(84,78,92,0.75)', 'rgba(56,52,64,0.75)');
  // star of radiating wedges
  for (let i = 0; i < 12; i++) { x.save(); x.rotate((i / 12) * Math.PI * 2); x.beginPath(); x.moveTo(0, -120); x.lineTo(28, -290); x.lineTo(0, -430); x.lineTo(-28, -290); x.closePath(); x.fillStyle = i % 2 ? `rgba(${tint},0.6)` : 'rgba(110,104,118,0.7)'; x.fill(); x.restore(); }
  ring(150, 290, 36, 'rgba(48,44,56,0.55)', 'rgba(64,60,72,0.55)');
  ring(120, 148, 48, `rgba(${tint},0.6)`, 'rgba(36,34,44,0.85)');
  x.beginPath(); x.arc(0, 0, 112, 0, Math.PI * 2); x.fillStyle = 'rgba(60,56,70,0.85)'; x.fill();
  for (let i = 0; i < 6; i++) { x.save(); x.rotate((i / 6) * Math.PI * 2); x.beginPath(); x.ellipse(0, -55, 18, 48, 0, 0, Math.PI * 2); x.fillStyle = `rgba(${tint},0.7)`; x.fill(); x.restore(); }
  // wear: dark grout specks
  for (let i = 0; i < 2500; i++) { const a = r() * 6.283, d = r() * 505; x.fillStyle = `rgba(10,8,12,${(r() * 0.25).toFixed(2)})`; x.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 4, 2 + r() * 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildTempleArchitecture(scene, M, rooms, wallSegs, H0, shafts) {
  const rnd = mulberry32(4242);
  const stone = [], ribs = [], ceil = [];
  const plinthG = new THREE.BoxGeometry(1, 0.55, 0.32), corniceG = new THREE.BoxGeometry(1, 0.32, 0.4), corniceG2 = new THREE.BoxGeometry(1, 0.14, 0.52);
  const pilG = new THREE.BoxGeometry(0.95, H0, 0.34), pilBase = new THREE.BoxGeometry(1.25, 0.7, 0.5), pilCap = new THREE.BoxGeometry(1.25, 0.45, 0.55);
  for (const s of wallSegs) {
    const R = rooms[s.id]; const H = R.h || H0; const len = s.b - s.a; if (len < 0.5) continue;
    const mid = (s.a + s.b) / 2, inward = -s.out;
    const place = (geo, t, y, depth, sx = 1) => {
      const g = geo.clone(); g.scale(s.axis === 'x' ? sx : 1, 1, s.axis === 'x' ? 1 : 1);
      if (s.axis === 'z') { g.rotateY(Math.PI / 2); }
      const px = s.axis === 'x' ? t : s.c + inward * depth, pz = s.axis === 'x' ? s.c + inward * depth : t;
      g.translate(px, y, pz); return g.index ? g.toNonIndexed() : g;
    };
    const stretch = (geo, y, depth) => { const g = geo.clone(); g.scale(len, 1, 1); if (s.axis === 'z') g.rotateY(Math.PI / 2); g.translate(s.axis === 'x' ? mid : s.c + inward * depth, y, s.axis === 'x' ? s.c + inward * depth : mid); return g.toNonIndexed(); };
    stone.push(stretch(plinthG, 0.27, 0.16));
    stone.push(stretch(corniceG, H - 0.45, 0.2), stretch(corniceG2, H - 0.25, 0.26));
    if (R.c) continue;
    // pilasters at the segment ends and between torches, clear of torches and banners
    const busy = [];
    if (len >= 12) { const n = Math.floor(len / 12); for (let k = 1; k <= n; k++) { const t = s.a + (len * k) / (n + 1); busy.push(t, t - 2.3, t + 2.3); } }
    const cands = [s.a + 0.6, s.b - 0.6];
    for (let t = s.a + 3; t < s.b - 2; t += 3) cands.push(t);
    const used = [];
    for (const t of cands) {
      if (busy.some((b) => Math.abs(b - t) < 1.5) || used.some((u) => Math.abs(u - t) < 2.6)) continue;
      used.push(t);
      stone.push(place(H === H0 ? pilG : new THREE.BoxGeometry(0.95, H, 0.34), t, H / 2, 0.17), place(pilBase, t, 0.35, 0.25), place(pilCap, t, H - 0.75, 0.27));
    }
  }
  const stoneMesh = new THREE.Mesh(mergeGeometries(stone, false), M.frame); stoneMesh.castShadow = true; stoneMesh.receiveShadow = true; scene.add(stoneMesh);

  // ceilings with ribs, opened under each light shaft
  const ceilM = triplanarMaterial('dstone', 0.3, { color: '#3c3a44', roughness: 0.95 }) || new THREE.MeshStandardMaterial({ color: '#2e2c36', roughness: 0.95 });
  const ribG = new THREE.BoxGeometry(1, 0.55, 0.6);
  for (const [id, R] of Object.entries(rooms)) {
    const H = R.h || H0; const [x0, x1, z0, z1] = R.r; const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const holes = shafts.filter(([sx, sz]) => sx > x0 && sx < x1 && sz > z0 && sz < z1);
    const shape = new THREE.Shape(); shape.moveTo(x0, z0); shape.lineTo(x1, z0); shape.lineTo(x1, z1); shape.lineTo(x0, z1); shape.lineTo(x0, z0);
    for (const [sx, sz] of holes) { const h = new THREE.Path(); h.absarc(sx, sz, 3.0, 0, Math.PI * 2, true); shape.holes.push(h); }
    const g = new THREE.ShapeGeometry(shape, 24); g.rotateX(Math.PI / 2); g.translate(0, H + 0.02, 0); // faces down
    ceil.push(g.toNonIndexed());
    if (R.c) continue;
    // ribs across the short span
    const alongX = w < d; const span = alongX ? w : d, run = alongX ? d : w;
    const n = Math.max(2, Math.round(run / 4.5));
    for (let i = 1; i < n; i++) {
      const t = (alongX ? z0 : x0) + (run * i) / n;
      const rx = alongX ? cx : t, rz = alongX ? t : cz;
      if (holes.some(([sx, sz]) => (alongX ? Math.abs(sz - t) : Math.abs(sx - t)) < 3.3)) {
        // split the rib around the opening
        for (const [sx, sz] of holes) {
          const c = alongX ? sx : sz, lo = alongX ? x0 : z0, hi = alongX ? x1 : z1;
          for (const [a, b] of [[lo, c - 3.1], [c + 3.1, hi]]) { if (b - a < 0.5) continue; const gg = ribG.clone(); gg.scale(b - a, 1, 1); if (!alongX) gg.rotateY(Math.PI / 2); gg.translate(alongX ? (a + b) / 2 : t, H - 0.27, alongX ? t : (a + b) / 2); ribs.push(gg.toNonIndexed()); }
        }
        continue;
      }
      const gg = ribG.clone(); gg.scale(span, 1, 1); if (!alongX) gg.rotateY(Math.PI / 2); gg.translate(rx, H - 0.27, rz); ribs.push(gg.toNonIndexed());
    }
    // a stone ring framing each opening
    for (const [sx, sz] of holes) { const rg = new THREE.TorusGeometry(3.05, 0.28, 8, 40); rg.rotateX(Math.PI / 2); rg.translate(sx, H - 0.05, sz); ribs.push(rg.toNonIndexed()); }
  }
  const ceilMesh = new THREE.Mesh(mergeGeometries(ceil, false), ceilM); ceilMesh.receiveShadow = true; scene.add(ceilMesh);
  const ribMesh = new THREE.Mesh(mergeGeometries(ribs.map((g) => { if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2)); return g; }), false), M.frame); scene.add(ribMesh);

  // floor mosaics in the big halls
  const mos = [['R1', 0, 72, 9, 1, '120,170,190'], ['R3', 33, 33, 10, 2, '170,90,80'], ['R5', -45, -3, 9, 3, '150,120,190'], ['R6', -45, -30, 8, 4, '190,150,80']];
  for (const [id, x, z, size, seed, tint] of mos) {
    if (!rooms[id]) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: mosaicTexture(seed, tint), transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, rooms[id].bed ?? 0.015, z); m.receiveShadow = true; m.renderOrder = 1; scene.add(m);
  }
  void rnd;
}
