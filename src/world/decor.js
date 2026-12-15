// Static ground decor: ferns, shrub clumps, fallen logs, stumps and mushrooms (instanced).
import * as THREE from 'three';
import { mulberry32 } from '../engine/noise.js';
import { Builder, tube, foliageMaterial, barkMaterial, bushGeometries, leafTexture } from './trees.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- fern frond texture (pinnate leaf)
let fernTex = null;
function fernTexture() {
  if (fernTex) return fernTex;
  const W = 512, H = 128; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const r = mulberry32(12);
  // u along the frond (0 base -> 1 tip), v across
  for (let i = 0; i < 34; i++) {
    const t = 0.06 + i / 36; const px = t * W * 0.96;
    const env = Math.sin(Math.min(1, t * 1.1) * Math.PI) * (1 - t * 0.25) * H * 0.46;
    for (const sgn of [-1, 1]) {
      const v = 120 + r() * 110 | 0;
      x.fillStyle = `rgb(${v * 0.78 | 0},${v},${v * 0.7 | 0})`;
      x.save(); x.translate(px, H / 2); x.rotate(sgn * (1.05 - t * 0.35));
      x.beginPath(); x.ellipse(env * 0.5, 0, env * 0.52, Math.max(2.5, 9 * (1 - t * 0.6)), 0, 0, Math.PI * 2); x.fill();
      x.restore();
    }
  }
  x.strokeStyle = 'rgb(70,96,40)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W * 0.97, H / 2); x.stroke();
  fernTex = new THREE.CanvasTexture(c); fernTex.colorSpace = THREE.SRGBColorSpace; fernTex.anisotropy = 4; fernTex.userData.size = W;
  return fernTex;
}
function fernGeo(seed) {
  const rnd = mulberry32(seed); const B = new Builder();
  const n = 7 + Math.floor(rnd() * 4);
  for (let f = 0; f < n; f++) {
    const a = (f / n) * Math.PI * 2 + rnd() * 0.5; const len = 0.7 + rnd() * 0.45; const lift = 0.9 + rnd() * 0.5;
    const dir = V(Math.cos(a), 0, Math.sin(a)); const side = V(-dir.z, 0, dir.x);
    const segs = 5; const base = B.count; const w = 0.17 + rnd() * 0.05;
    const col = new THREE.Color().setHSL(0.24 + rnd() * 0.04, 0.45, 0.42 + rnd() * 0.12);
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const p = dir.clone().multiplyScalar(len * t).add(V(0, Math.sin(t * Math.PI * 0.85) * lift * 0.55 - t * t * 0.18, 0));
      const nrm = V(0, 1, 0).addScaledVector(dir, -0.3).normalize();
      B.vert(p.clone().addScaledVector(side, -w), nrm, [t, 0], col);
      B.vert(p.clone().addScaledVector(side, w), nrm, [t, 1], col);
    }
    for (let s = 0; s < segs; s++) { const k = base + s * 2; B.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  return B.geo();
}

// ---------------------------------------------------------------- logs & stumps (bark material)
function logGeo(seed) {
  const rnd = mulberry32(seed); const B = new Builder();
  const len = 3 + rnd() * 2.5, r0 = 0.32 + rnd() * 0.12;
  const pts = []; for (let i = 0; i <= 4; i++) pts.push(V(-len / 2 + (i / 4) * len, Math.sin(i * 1.3) * 0.04, Math.sin(i * 0.9 + seed) * 0.12));
  const bark = new THREE.Color('#7a6048'), moss = new THREE.Color('#6a8a3a');
  tube(B, pts, [r0, r0 * 0.95, r0 * 0.9, r0 * 0.86, r0 * 0.8], 10, (t, a) => (Math.sin(a) > 0.55 ? moss.clone().lerp(bark, 0.35) : bark), false);
  // cut ends
  for (const [end, rr] of [[pts[0], r0], [pts[4], r0 * 0.8]]) {
    const n = end === pts[0] ? V(-1, 0, 0) : V(1, 0, 0); const c0 = B.count; const cut = new THREE.Color('#c8a070');
    B.vert(end, n, [0.5, 0.5], cut);
    for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI * 2; B.vert(end.clone().add(V(0, Math.cos(a) * rr, Math.sin(a) * rr)), n, [0.5 + Math.cos(a) * 0.1, 0.5 + Math.sin(a) * 0.1], cut); }
    for (let k = 1; k <= 10; k++) B.i.push(c0, c0 + k, c0 + k + 1);
  }
  const g = B.geo(); g.userData = { len, r: r0 };
  return g;
}
function stumpGeo(seed) {
  const rnd = mulberry32(seed); const B = new Builder();
  const h = 0.45 + rnd() * 0.4, r0 = 0.38 + rnd() * 0.15;
  const bark = new THREE.Color('#6e5642');
  tube(B, [V(0, -0.15, 0), V(0, h * 0.5, 0), V(0, h, 0)], [r0 * 1.45, r0 * 1.05, r0], 12, () => bark, false);
  // roots
  for (let k = 0; k < 4; k++) { const a = k * 1.6 + rnd(); const d = V(Math.cos(a), 0, Math.sin(a)); tube(B, [V(0, 0.15, 0).addScaledVector(d, r0 * 0.6), V(0, -0.02, 0).addScaledVector(d, r0 * 1.45), V(0, -0.32, 0).addScaledVector(d, r0 * 2.0)], [0.13, 0.09, 0.05], 6, () => bark, false); }
  // top with rings
  const c0 = B.count; const top = new THREE.Color('#cfa877'); B.vert(V(0, h, 0), V(0, 1, 0), [0.5, 0.5], top);
  for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI * 2; B.vert(V(Math.cos(a) * r0, h, Math.sin(a) * r0), V(0, 1, 0), [0.5 + Math.cos(a) * 0.08, 0.5 + Math.sin(a) * 0.08], top); }
  for (let k = 1; k <= 12; k++) B.i.push(c0, c0 + k + 1, c0 + k);
  return B.geo();
}
function mushroomGeo(seed) {
  const rnd = mulberry32(seed); const parts = [];
  const n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const s = 0.5 + rnd() * 0.7; const x = (rnd() - 0.5) * 0.5, z = (rnd() - 0.5) * 0.5;
    const stem = new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.22 * s, 6); stem.translate(x, 0.11 * s, z);
    const cap = new THREE.SphereGeometry(0.12 * s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); cap.scale(1, 0.75, 1); cap.translate(x, 0.2 * s, z);
    const paint = (g, c) => { const col = []; for (let k = 0; k < g.attributes.position.count; k++) col.push(c.r, c.g, c.b); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv'); return g; };
    parts.push(paint(stem.toNonIndexed(), new THREE.Color('#eee4d0')), paint(cap.toNonIndexed(), new THREE.Color(rnd() < 0.7 ? '#c8402a' : '#b8844a')));
  }
  const B = new THREE.BufferGeometry(); const pos = [], nor = [], col = [];
  for (const p of parts) { pos.push(...p.attributes.position.array); nor.push(...p.attributes.normal.array); col.push(...p.attributes.color.array); }
  B.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); B.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return B;
}

// ---------------------------------------------------------------- placement
// spots: { ferns: [[x,z,s,rot]], bushes: [...], logs: [[x,z,rot]], stumps: [[x,z]], shrooms: [[x,z]] }
export function createDecor(spots, heightAt, scene, collision) {
  const group = new THREE.Group();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const inst = (geos, mat, list, fn) => {
    geos.forEach((geo, vi) => {
      const items = list.filter((_, i) => i % geos.length === vi); if (!items.length) return;
      const im = new THREE.InstancedMesh(geo, mat, items.length);
      items.forEach((it, i) => { fn(it, geo); im.setMatrixAt(i, m4); });
      im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); group.add(im);
    });
  };
  const fernMat = foliageMaterial(fernTexture(), 0.5, 'fern');
  inst([fernGeo(1), fernGeo(2), fernGeo(3)], fernMat, spots.ferns || [], ([x, z, s, rot]) => { q.setFromAxisAngle(up, rot); m4.compose(ps.set(x, heightAt(x, z) - 0.05, z), q, sc.set(s, s, s)); });
  const bushMat = foliageMaterial(leafTexture('small'), 0.4, 'bush');
  inst(bushGeometries(), bushMat, spots.bushes || [], ([x, z, s, rot]) => { q.setFromAxisAngle(up, rot); m4.compose(ps.set(x, heightAt(x, z) - 0.15, z), q, sc.set(s, s * (0.8 + (rot % 0.3)), s)); });
  const bark = barkMaterial();
  inst([logGeo(1), logGeo(2), logGeo(3)], bark, spots.logs || [], ([x, z, rot], geo) => {
    const L = geo.userData.len; const h0 = heightAt(x - Math.cos(rot) * L * 0.4, z + Math.sin(rot) * L * 0.4), h1 = heightAt(x + Math.cos(rot) * L * 0.4, z - Math.sin(rot) * L * 0.4);
    const tilt = Math.atan2(h1 - h0, L * 0.8);
    q.setFromEuler(new THREE.Euler(0, rot, tilt, 'YXZ')); m4.compose(ps.set(x, (h0 + h1) / 2 + geo.userData.r * 0.6, z), q, sc.set(1, 1, 1));
    if (collision) collision.addBox(x, z, L / 2, geo.userData.r, rot, (h0 + h1) / 2 - 1, (h0 + h1) / 2 + geo.userData.r * 1.5, { top: true });
  });
  inst([stumpGeo(4), stumpGeo(5)], bark, spots.stumps || [], ([x, z]) => { q.setFromAxisAngle(up, x * 1.7); let y = heightAt(x, z); for (let k = 0; k < 6; k++) y = Math.min(y, heightAt(x + Math.cos(k * 1.05) * 0.9, z + Math.sin(k * 1.05) * 0.9) + 0.04); m4.compose(ps.set(x, y, z), q, sc.set(1, 1, 1)); if (collision) collision.addCircle(x, z, 0.5, y - 1, y + 0.8, { top: true }); });
  const shroomMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  inst([mushroomGeo(7), mushroomGeo(8), mushroomGeo(9)], shroomMat, spots.shrooms || [], ([x, z]) => { q.setFromAxisAngle(up, z * 1.3); m4.compose(ps.set(x, heightAt(x, z) - 0.02, z), q, sc.set(1.3, 1.3, 1.3)); });
  scene.add(group);
  return group;
}
