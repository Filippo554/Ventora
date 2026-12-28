import * as THREE from 'three';
import { mulberry32 } from '../engine/noise.js';
import { Builder, card, foliageMaterial, leafTexture } from './trees.js';

// The craftsmen of the valley: roofs laid tile by tile, leaded glass, geraniums at the windows, ivy, wrought-iron lanterns.
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- roofs
// rows of tiles from the eaves up, each row resting on the one below. P(t, v, lift) = the point of the roof at t across
// and v up the slope, raised by lift; span(v) = how wide the roof is there
const TILES = {
  roof: { cols: ['#b4573b', '#a14a33', '#c56a45', '#94442f', '#bd7350'], moss: '#7d7a42', pitch: 0.27, row: 0.34, arch: 0.055 },
  roofBlue: { cols: ['#51678a', '#465a7c', '#5f7594', '#3f5170', '#6b7d92'], moss: '#66764e', pitch: 0.34, row: 0.3, arch: 0 },
  roofMoss: { cols: ['#6f7650', '#626946', '#7f8458', '#59603f', '#87815c'], moss: '#5f8036', pitch: 0.34, row: 0.3, arch: 0 },
};
function lay(kind, P, span, slope, seed) {
  const K = TILES[kind] || TILES.roof, r = mulberry32(seed * 77 + 5), pos = [], col = [], C = K.cols.map((c) => new THREE.Color(c)), moss = new THREE.Color(K.moss), c = new THREE.Color();
  const tri = (a, b, d) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z); for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b); };
  const rows = Math.max(3, Math.round(slope / K.row)), prof = K.arch ? [[0, 0], [0.22, 1], [0.78, 1], [1, 0]] : [[0.02, 0], [0.98, 0]];
  for (let q = 0; q < rows; q++) {
    const v0 = q / rows, v1 = Math.min(1, (q + 1.2) / rows), n = Math.max(6, Math.round(span(v0 + 0.5 / rows) / K.pitch)), off = K.arch ? 0 : (q % 2) * 0.5;
    for (let i = 0; i < n + (off ? 1 : 0); i++) {
      c.copy(C[Math.floor(r() * C.length)]).lerp(moss, r() < 0.1 + 0.16 * (1 - v0) ? 0.25 + r() * 0.45 : 0).multiplyScalar(0.86 + r() * 0.26);
      const jl = r() * 0.022, jv = (r() - 0.5) * 0.16 / rows, sk = (r() - 0.5) * 0.02, a = [], b = [], d = [];
      for (const [px, py] of prof) {
        const t = Math.min(1, Math.max(0, (i + px - off) / n)), lift = 0.05 + jl + py * K.arch + (px - 0.5) * sk;
        a.push(P(t, Math.max(0, v0 + jv), lift)); b.push(P(t, v1, lift - 0.045)); d.push(P(t, Math.max(0, v0 + jv), -0.01));
      }
      for (let k = 0; k < prof.length - 1; k++) { tri(a[k], a[k + 1], b[k + 1]); tri(a[k], b[k + 1], b[k]); const e = c.clone(); c.multiplyScalar(0.55); tri(d[k], d[k + 1], a[k + 1]); tri(d[k], a[k + 1], a[k]); c.copy(e); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// a pitched roof, ridge along x, sagging a little with age
export function pitchedRoof(kind, w, d, rh, over, seed = 1) {
  const W = w / 2 + over, D = d / 2 + over, sl = Math.hypot(D, rh), ny = D / sl, nz = rh / sl, old = Math.min(0.12, W * 0.025), out = [];
  const sag = (x, v) => -old * (1 - (x / W) ** 2) * v - 0.03 * Math.sin(Math.PI * v);
  for (const s of [1, -1]) out.push(lay(kind, (t, v, l) => { const x = (t * 2 - 1) * W * s; return V(x, rh * v + l * ny + sag(x, v), s * (D * (1 - v) + l * nz)); }, () => W * 2, sl, seed + s));
  // the ridge, closed by a line of half-round tiles
  const K = TILES[kind] || TILES.roof, r = mulberry32(seed + 40), n = Math.max(3, Math.round((W * 2) / 0.42)), pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x0 = -W + (i / n) * W * 2 - 0.02, x1 = -W + ((i + 1.12) / n) * W * 2, y0 = rh + sag(x0, 1) + 0.03, y1 = rh + sag(x1, 1) + 0.03; c.set(K.cols[Math.floor(r() * K.cols.length)]).multiplyScalar(0.8 + r() * 0.2);
    for (let k = 0; k < 6; k++) { const a = -0.25 + (k / 6) * 3.64, b = -0.25 + ((k + 1) / 6) * 3.64, R0 = 0.15, R1 = 0.125, q = (x, y, A, R) => V(x, y + Math.sin(A) * R, Math.cos(A) * R);
      const A = q(x0, y0, a, R0), B = q(x0, y0, b, R0), C = q(x1, y1, b, R1), E = q(x1, y1, a, R1), O = V(x0, y0, 0); for (const p of [A, C, E, A, B, C, A, O, B]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); out.push(g);
  return out;
}
// a pointed round roof; bell = how much the eaves flare out
export function roundRoof(kind, R, h, seed = 1, bell = 0.12) {
  const sl = Math.hypot(R, h), ny = R / sl, nr = h / sl, rad = (v) => R * (1 - v) * (1 - bell * Math.sin(Math.PI * Math.min(1, v * 1.15))) + 0.02;
  return lay(kind, (t, v, l) => { const a = -t * Math.PI * 2, q = rad(v) + l * nr; return V(Math.cos(a) * q, h * v + l * ny, Math.sin(a) * q); }, (v) => rad(v) * Math.PI * 2, sl, seed);
}

// ---------------------------------------------------------------- walls
// plaster walls remember the weather: splashed at the foot, smoky under the eaves
export function weathered(geo, h, seed = 1) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), r = mulberry32(seed), a = r() * 9, b = r() * 9, c = new THREE.Color(), mud = new THREE.Color('#8f8a68'), white = new THREE.Color('#ffffff');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + h / 2, s = (p.getX(i) + p.getZ(i)) * 1.7, n = Math.sin(s * 1.9 + a) * 0.5 + Math.sin(s * 4.3 + b) * 0.3;
    const low = Math.max(0, 1 - y / (0.75 + n * 0.3)), top = Math.max(0, 1 - (h - y) / 0.7);
    c.copy(white).lerp(mud, low * low * 0.62).multiplyScalar(1 - 0.34 * top * top - 0.05 * (Math.sin(s * 0.9 + y * 2.1 + a) * 0.5 + 0.5)); col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}

// ---------------------------------------------------------------- windows
let glass = null;
export function leadedGlass() {
  if (glass) return glass;
  const S = 256, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return [c, c.getContext('2d')]; }, [a, x] = mk(), [e, y] = mk(), r = mulberry32(12);
  // by day the sky in the panes, each one set a little askew; by night the warm room behind them
  y.fillStyle = '#000'; y.fillRect(0, 0, S, S);
  const N = 5, q = S / N;
  for (let j = -1; j <= N * 2; j++) for (let i = -1; i <= N; i++) {
    const cx = (i + (j % 2 ? 0.5 : 0)) * q + q / 2, cy = (j * q) / 2 + q / 4, k = 1 - cy / S, l = 0.55 + r() * 0.5, path = (g) => { g.beginPath(); g.moveTo(cx, cy - q / 2); g.lineTo(cx + q / 2, cy); g.lineTo(cx, cy + q / 2); g.lineTo(cx - q / 2, cy); g.closePath(); };
    x.fillStyle = `rgb(${(46 + 84 * k) * l | 0},${(62 + 98 * k) * l | 0},${(78 + 112 * k) * l | 0})`; path(x); x.fill();
    const w = Math.max(0.15, 1 - Math.hypot(cx - S * 0.5, cy - S * 0.62) / (S * 0.72)) * (0.8 + r() * 0.35), cur = Math.abs(cx / S - 0.5) > 0.34 ? 0.5 : 1;
    y.fillStyle = `rgb(${Math.min(255, 255 * w * cur) | 0},${Math.min(255, 196 * w * cur) | 0},${Math.min(255, 120 * w * cur) | 0})`; path(y); y.fill();
  }
  for (const [g, c] of [[x, '#23252a'], [y, '#000']]) { g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); for (let i = -N; i <= N * 2; i++) { g.moveTo(i * q + q / 2, -q / 4); g.lineTo(i * q + q / 2 + S * 1.2, S * 1.2 - q / 4); g.moveTo(i * q + q / 2, -q / 4); g.lineTo(i * q + q / 2 - S * 1.2, S * 1.2 - q / 4); } g.stroke(); }
  const T = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  glass = new THREE.MeshStandardMaterial({ map: T(a), emissiveMap: T(e), emissive: '#ffc890', emissiveIntensity: 0, roughness: 0.18, metalness: 0.1 }); return glass;
}

// ---------------------------------------------------------------- flowers at the windows
let posyMat = null;
export function posy(width, colour, seed) {
  posyMat = posyMat || new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const r = mulberry32(seed * 31 + 7), pos = [], nor = [], col = [], c = new THREE.Color(), green = [new THREE.Color('#3f7a2e'), new THREE.Color('#67a53c'), new THREE.Color('#2f5f2a')], main = new THREE.Color(colour);
  const tri = (a, b, d, n, k) => { for (const p of [a, b, d]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(c.r * k, c.g * k, c.b * k); } };
  const spot = () => { const x = (r() - 0.5) * width, a = r() * Math.PI * 0.95, q = 0.11 + r() * 0.09; return [V(x, Math.sin(a) * q * 1.25 - (Math.cos(a) > 0.5 ? r() * 0.16 : 0), Math.cos(a) * q * 1.1), V((r() - 0.5) * 0.7, Math.sin(a) + 0.35, Math.cos(a)).normalize()]; };
  for (let i = 0; i < 64 * width; i++) { const [p, n] = spot(), s = 0.055 + r() * 0.05, u = V(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize(), w = n.clone().cross(u); c.copy(green[Math.floor(r() * 3)]); const tip = p.clone().addScaledVector(u, s * 1.6).addScaledVector(n, -s * 0.3), m = p.clone().addScaledVector(u, s * 0.7); tri(p, m.clone().addScaledVector(w, s * 0.6), tip, n, 0.9); tri(p, tip, m.clone().addScaledVector(w, -s * 0.6), n, 1); }
  for (let i = 0; i < 30 * width; i++) { const [p, n] = spot(); p.addScaledVector(n, 0.035); const s = 0.034 + r() * 0.022, u = V(1, 0.3, 0.2).cross(n).normalize(), w = n.clone().cross(u); c.copy(main).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.12); const ph = r() * 6;
    for (let k = 0; k < 5; k++) { const a = ph + (k / 5) * 6.283, b = a + 1.05, q = (A, R) => p.clone().addScaledVector(u, Math.cos(A) * R).addScaledVector(w, Math.sin(A) * R).addScaledVector(n, 0.012); tri(p, q(a, s), q(b, s), n, 0.85 + 0.15 * (k % 2)); }
    c.set('#ffe27a'); const o = p.clone().addScaledVector(n, 0.016), h = s * 0.3; tri(o.clone().addScaledVector(u, h), o.clone().addScaledVector(w, h), o.clone().addScaledVector(u, -h).addScaledVector(w, -h), n, 1); }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  return new THREE.Mesh(g, posyMat);
}

// ---------------------------------------------------------------- ivy
// at(u, v) = [point, normal] on the surface; grow(u, v) = 0..1 how far the ivy has got there; area in square metres
export function ivy(at, grow, area, seed, size = 0.5, thick = 5.5) {
  const B = new Builder(), r = mulberry32(seed * 13 + 3), dark = new THREE.Color('#2c5424'), light = new THREE.Color('#8cc04c'), n = Math.round(area * thick * 2.2);
  for (let i = 0; i < n; i++) {
    const u = r(), v = r(), k = grow(u, v); if (r() > k) continue;
    const [p, m] = at(u, v), out = 0.03 + r() * 0.13 * Math.min(1, k * 1.4), nn = m.clone().add(V((r() - 0.5) * 0.7, (r() - 0.2) * 0.6, (r() - 0.5) * 0.7)).normalize(), c = dark.clone().lerp(light, r() * 0.75 + out * 1.4).multiplyScalar(0.85 + r() * 0.3);
    card(B, p.clone().addScaledVector(m, out), size * (0.65 + r() * 0.55), r, p.clone().addScaledVector(m, -0.7), p.clone().addScaledVector(m, -0.35), c, { normal: nn });
  }
  if (!B.count) return new THREE.Group();
  const mesh = new THREE.Mesh(B.geo(), foliageMaterial(leafTexture('small'), 0.12, 'edera', { thru: 0.5 })); mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.keep = true; return mesh;
}

// ---------------------------------------------------------------- lanterns
// iron cage and warm glass; origin at the ring it hangs from
export function lanternHead(m, s = 1) {
  const g = new THREE.Group(), add = (geo, mat, y, x = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x * s, y * s, z * s); o.castShadow = mat !== m.lamp; g.add(o); return o; }, cy = (a, b, h, n = 6) => new THREE.CylinderGeometry(a * s, b * s, h * s, n);
  const ring = add(new THREE.TorusGeometry(0.05 * s, 0.012 * s, 5, 12), m.iron, -0.05); ring.rotation.y = 0.6;
  add(cy(0.02, 0.045, 0.07), m.iron, -0.12); add(cy(0.05, 0.235, 0.15), m.iron, -0.22); add(cy(0.25, 0.25, 0.025), m.iron, -0.305);
  add(cy(0.185, 0.14, 0.34), m.lamp, -0.49); add(cy(0.17, 0.185, 0.04), m.iron, -0.68); add(cy(0.1, 0.02, 0.07), m.iron, -0.735);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = add(new THREE.BoxGeometry(0.022 * s, 0.37 * s, 0.022 * s), m.iron, -0.49, Math.sin(a) * 0.172, Math.cos(a) * 0.172); b.rotation.set(Math.cos(a) * 0.13, 0, -Math.sin(a) * 0.13); }
  const mid = add(new THREE.TorusGeometry(0.172 * s, 0.012 * s, 4, 6), m.iron, -0.49); mid.rotation.x = Math.PI / 2; mid.rotation.z = Math.PI / 6;
  return g;
}
export function ironScroll(m, len, s = 1) {
  const g = new THREE.Group(), tube = (pts, r) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 5), m.iron); o.castShadow = true; g.add(o); };
  tube([V(0, 0, 0), V(len * 0.5, 0.05 * s, 0), V(len * 0.92, 0.02 * s, 0), V(len * 1.04, 0.09 * s, 0), V(len * 0.95, 0.14 * s, 0)], 0.024 * s);
  tube([V(0, -0.42 * s, 0), V(len * 0.18, -0.2 * s, 0), V(len * 0.5, -0.08 * s, 0), V(len * 0.78, 0.0, 0)], 0.018 * s);
  tube([V(len * 0.16, -0.05 * s, 0), V(len * 0.3, -0.13 * s, 0), V(len * 0.24, -0.19 * s, 0), V(len * 0.17, -0.14 * s, 0)], 0.013 * s);
  return g;
}

// ---------------------------------------------------------------- temples
// a wall of dressed blocks: courses with staggered joints, each block set a hair in or out. Faces +z, centred on x, from y = 0
export function blockWall(w, h, seed = 1, bw = 1.5, bh = 0.82, hole = null, box = null) {
  const r = mulberry32(seed), rows = Math.round(h / bh), rh = h / rows, out = [];
  for (let j = 0; j < rows; j++) {
    let x = -w / 2; const y = (j + 0.5) * rh; let first = j % 2 ? bw * 0.5 : bw;
    while (x < w / 2 - 0.05) {
      let L = Math.min(w / 2 - x, first * (0.82 + r() * 0.36)); if (w / 2 - x - L < bw * 0.35) L = w / 2 - x; first = bw;
      const cx = x + L / 2, z = (r() - 0.5) * 0.07; x += L;
      if (hole && Math.abs(cx) < hole[0] && y < hole[1]) continue;
      const g = box(L - 0.025, rh - 0.025, 0.4); g.translate(cx, y, z - 0.2); out.push(g);
    }
  }
  return out;
}
// a fluted column with its base and capital, slightly swollen like the real ones
export function column(R, h, n = 18) {
  const S = n * 4, T = 14, pos = [], idx = [], uv = [];
  for (let j = 0; j <= T; j++) { const v = j / T, q = R * (1 - 0.16 * v + 0.05 * Math.sin(Math.PI * v)); for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2, f = Math.abs(Math.sin(a * n * 0.5)), k = q * (1 - 0.075 * Math.pow(f, 0.7) * Math.min(1, Math.min(v, 1 - v) * 14)); pos.push(Math.sin(a) * k, v * h, Math.cos(a) * k); uv.push(i / S, v); } }
  for (let j = 0; j < T; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const lathe = (p) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 28);
  const foot = lathe([[R * 1.45, 0], [R * 1.45, 0.16], [R * 1.36, 0.2], [R * 1.42, 0.27], [R * 1.42, 0.34], [R * 1.3, 0.42], [R * 1.14, 0.45], [R * 1.12, 0.52], [R * 1.2, 0.57], [R * 1.2, 0.63], [R * 1.02, 0.7]]);
  const head = lathe([[R * 0.84, 0], [R * 0.95, 0.03], [R * 0.95, 0.09], [R * 0.86, 0.13], [R * 0.9, 0.2], [R * 1.16, 0.42], [R * 1.3, 0.5], [R * 1.3, 0.58], [0.01, 0.58]]); head.translate(0, h, 0);
  return [g, foot, head];
}
// a sun of beaten gold with waving rays
export function goldenSun(R) {
  const shape = new THREE.Shape(), N = 16; for (let i = 0; i <= N * 2; i++) { const a = (i / (N * 2)) * Math.PI * 2, q = i % 2 ? R * 0.62 : i % 4 ? R * 0.86 : R; if (i) shape.lineTo(Math.sin(a) * q, Math.cos(a) * q); else shape.moveTo(0, q); }
  const rays = new THREE.ExtrudeGeometry(shape, { depth: R * 0.08, bevelEnabled: true, bevelSize: R * 0.02, bevelThickness: R * 0.03, bevelSegments: 1 });
  const face = new THREE.SphereGeometry(R * 0.52, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); face.scale(1, 0.42, 1); face.rotateX(Math.PI / 2); face.translate(0, 0, R * 0.08);
  const ring = new THREE.TorusGeometry(R * 0.56, R * 0.045, 6, 32); ring.translate(0, 0, R * 0.12);
  return [rays, face, ring];
}
export function gablePrism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
