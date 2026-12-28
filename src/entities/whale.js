// Zefira, the whale of the sky: twenty metres of slow blue back with a little garden growing on it. The whole body swims in
// the vertex shader (a wave that grows towards the tail); the same wave, near the shoulders, is almost still: Arin sits there.
import * as THREE from 'three';
import { clamp, lerp, smoothstep, Simplex2, mulberry32 } from '../engine/noise.js';
import { tuftGeo, bladeMaterial, flowerGeo } from '../world/isles.js';
import { treeKinds, barkMaterial, foliageMaterial, mapFor, bushGeometries, leafTexture } from '../world/trees.js';
import { noSnow } from '../engine/atmos.js';

const sx = new Simplex2(5), LEN = 20, Z0 = 9.6;
// half width, height above and depth below the spine, from the nose (0) to the root of the tail (1)
const P = [[0, 0, 0, 0], [0.012, 0.62, 0.42, 0.52], [0.04, 1.12, 0.78, 1.0], [0.1, 1.68, 1.16, 1.55], [0.2, 2.2, 1.5, 2.05], [0.32, 2.45, 1.72, 2.25], [0.45, 2.3, 1.7, 2.02], [0.6, 1.72, 1.36, 1.45], [0.75, 1.05, 0.92, 0.9], [0.88, 0.52, 0.55, 0.5], [0.97, 0.3, 0.32, 0.3], [1, 0.22, 0.2, 0.2]];
const prof = (t) => { let i = 1; while (i < P.length - 1 && P[i][0] < t) i++; const a = P[i - 1], b = P[i], z = P[Math.max(0, i - 2)], n = P[Math.min(P.length - 1, i + 1)], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), h = b[0] - a[0]; return [1, 2, 3].map((k) => { const m0 = i > 1 ? (b[k] - z[k]) / (b[0] - z[0]) * h : (b[k] - a[k]) * 1.8, m1 = i < P.length - 1 ? (n[k] - a[k]) / (n[0] - a[0]) * h : b[k] - a[k], u2 = u * u, u3 = u2 * u; return Math.max(0, (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * m1); }); };
const midY = (t) => 0.35 * t * t;
export const backY = (z, x = 0) => { const t = (Z0 - z) / LEN, [w, u] = prof(t), k = clamp(x / Math.max(w, 0.01), -1, 1); return midY(t) + u * Math.sqrt(1 - k * k); };
export const SEAT_Z = 3.6;

const SWIM = `
uniform float uT, uAmp; varying vec3 vB;
vec3 swim(vec3 p){ float k = smoothstep(2.0, -10.5, p.z), a = k * k * 1.25 * uAmp; p.y += a * sin(uT * 1.5 + p.z * 0.24); p.x += a * 0.22 * sin(uT * 0.75 + p.z * 0.2); return p; }`;
function skin(U, o) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, defines: { STANDARD: '', NOSNOW: '' }, ...o });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + SWIM).replace('#include <begin_vertex>', 'vB = position; vec3 transformed = swim(position);');
    // small stars on her back: faint by day, bright at night and when she sings
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT, uGlow; varying vec3 vB; float wh(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5); }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float up = smoothstep(-0.1, 0.9, vB.y - 0.2 + 0.3 * sin(vB.z * 1.7)), s = 0.0; for (int k = 0; k < 2; k++) { float q = k == 0 ? 1.7 : 3.1; vec3 g = vB * q, i = floor(g), f = fract(g) - 0.5; float h = wh(i + float(k) * 7.0); vec3 o = (vec3(wh(i + 1.3), wh(i + 2.7), wh(i + 5.1)) - 0.5) * 0.5; float d = length(f - o); s += step(0.66, h) * smoothstep(0.17 * (0.6 + h * 0.6), 0.02, d) * (0.55 + 0.45 * sin(uT * (1.0 + h * 2.0) + h * 40.0)); }
  totalEmissiveRadiance += vec3(0.55, 0.9, 1.0) * s * up * uGlow; }`); };
  m.customProgramCacheKey = () => 'zefira'; return m;
}
function bodyGeo() {
  const N = 96, M = 132, pos = [], col = [], idx = [], c = new THREE.Color(), back = new THREE.Color('#1c4468'), side = new THREE.Color('#3b7ea6'), belly = new THREE.Color('#f1e8d2'), groove = new THREE.Color('#b9a88c'), dark = new THREE.Color('#122a40'), pale = new THREE.Color('#86bcd2');
  for (let i = 0; i <= N; i++) { const t = Math.pow(i / N, 1.35), [w, u, d] = prof(t), z = Z0 - t * LEN, my = midY(t); for (let j = 0; j <= M; j++) {
    const a = j / M * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), e = 0.88, X = Math.sign(ca) * Math.pow(Math.abs(ca), e), Y = Math.sign(sa) * Math.pow(Math.abs(sa), e); let x = X * w, y = my + Y * (sa > 0 ? u : d);
    const jaw = -0.12 - 0.34 * smoothstep(0, 0.3, t) + 0.3 * smoothstep(0.24, 0.36, t), under = smoothstep(jaw - 0.04, jaw - 0.2, Y), throat = under * smoothstep(0.62, 0.42, t) * smoothstep(0.015, 0.06, t), g = Math.abs(Math.sin(a * 21)); x *= 1 - throat * 0.045 * (1 - g); y -= -throat * 0.075 * (1 - g);
    const n = sx.fbm(z * 0.35 + ca, sa * 1.3 + z * 0.1, 3), v = Y + n * 0.22; c.copy(side).lerp(back, smoothstep(-0.05, 0.65, v)); c.lerp(belly, smoothstep(-0.18, -0.52, v + (t > 0.5 ? (t - 0.5) * 0.9 : 0))); if (throat > 0) c.lerp(belly, throat * 0.9).lerp(groove, throat * (1 - g) * 0.75);
    const f = sx.noise(z * 2.1 + ca * 3, sa * 5 + z); if (f > 0.55 && Y > -0.2) c.lerp(pale, (f - 0.55) * 1.4); if (t < 0.36) { const m = Math.abs(Y - jaw); c.lerp(dark, smoothstep(0.045, 0.012, m) * smoothstep(0.37, 0.33, t) * 0.92); }
    pos.push(x, y, z); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx); G.computeVertexNormals(); const nn = G.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M; const v = new THREE.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize(); nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z); } return G;
}
// a fin along +x: chord, thickness and sweep change along its length; bumps on the leading edge like a humpback's
function finGeo(len, ch, th, sweep, bump, droop = 0, pale = 1) {
  const N = 30, M = 20, pos = [], col = [], idx = [], c = new THREE.Color(), A = new THREE.Color('#1f4c72'), B = new THREE.Color('#f1e8d2'), C2 = new THREE.Color('#7fc0d8');
  for (let i = 0; i <= N; i++) { const t = i / N, q = ch * (1 - 0.72 * Math.pow(t, 1.5)) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 7))), cz = -sweep * Math.pow(t, 1.6), y0 = -droop * t * t; for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, lead = Math.max(0, Math.cos(a)), z = Math.cos(a) * q * 0.5 * (1 + lead * lead * bump * Math.sin(t * 26)), y = Math.sin(a) * th * q * (0.55 + 0.45 * Math.cos(a)) * 0.9; pos.push(t * len, y0 + y, cz + z); c.copy(A).lerp(B, smoothstep(0.1, -0.35, Math.sin(a)) * pale).lerp(C2, smoothstep(0.7, 1, t) * 0.5); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const flip = (g) => { g = g.clone().scale(-1, 1, 1); const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } g.computeVertexNormals(); return g; };

export function whaleModel() {
  const root = new THREE.Group(), U = { uT: { value: 0 }, uAmp: { value: 1 }, uGlow: { value: 0.6 } }, m = skin(U), m2 = skin(U, { side: THREE.DoubleSide }), std = (o) => new THREE.MeshStandardMaterial({ defines: { STANDARD: '', NOSNOW: '' }, ...o });
  const add = (g, mt, p = root) => { const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; }; add(bodyGeo(), m);
  // flukes and the small dorsal fin are baked into the space of the body, so that they swim with it
  const fk = finGeo(3.3, 1.9, 0.12, 1.7, 0.02), tz = Z0 - LEN + 0.35; for (const s of [1, -1]) add((s > 0 ? fk.clone() : flip(fk)).translate(-s * 0.05, midY(1), tz), m2);
  add(finGeo(1.15, 1.7, 0.13, 0.95, 0, 0, 0).rotateZ(Math.PI / 2).translate(0, backY(-3.7) - 0.16, -3.6), m2);
  const fins = [1, -1].map((s) => { const h = new THREE.Group(); h.position.set(s * 2.05, -0.95, 4.1); const f = finGeo(5.4, 1.75, 0.13, 1.9, 0.07, 0.5); add(s > 0 ? f : flip(f), m2, h); h.userData.s = s; root.add(h); return h; });
  // the eyes: dark and wet, under a heavy lid that sometimes closes
  const lids = [], ink = std({ color: '#0c1420', roughness: 0.08 }), iris = std({ color: '#2f6f8a', roughness: 0.25, emissive: '#1a4a60', emissiveIntensity: 0.5 }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), lidM = std({ color: '#2f6a90', roughness: 0.55 });
  for (const s of [1, -1]) { const e = new THREE.Group(), t = 0.27, [w] = prof(t); e.position.set(s * w * 0.955, midY(t) - 0.1, Z0 - t * LEN); e.rotation.y = s * (Math.PI / 2 - 0.16); const b = new THREE.Mesh(new THREE.SphereGeometry(0.27, 26, 20), iris), pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), ink), hi = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), white), hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), white); b.scale.z = 0.62; pu.position.z = 0.075; pu.scale.z = 0.62; hi.position.set(-0.07, 0.085, 0.185); hi2.position.set(0.075, -0.05, 0.19); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.305, 26, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM), low = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 30), lidM); lid.scale.z = 0.68; low.scale.z = 0.8; lid.rotation.x = -0.55; e.add(b, pu, hi, hi2, lid, low); lids.push(lid); root.add(e); }
  // the garden on her back
  const G = new THREE.Group(); root.add(G); { const n = 30, k = 60, pos = [], col = [], idx = [], A = new THREE.Color('#5d8c34'), B = new THREE.Color('#86ac4a'), D = new THREE.Color('#6d5436'), c = new THREE.Color(); for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const t = i / n, a = j / k * 6.2832, q = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5), x = Math.sin(a) * 1.32 * q * t, z = 1.0 + Math.cos(a) * 3.5 * q * t; pos.push(x, backY(z, x) + 0.13 * (1 - Math.pow(t, 5)) - 0.03 * t + sx.noise(x * 1.5, z * 1.5) * 0.04, z); c.copy(A).lerp(B, sx.noise(x, z * 0.6) * 0.5 + 0.5).lerp(D, smoothstep(0.86, 1, t)); col.push(c.r, c.g, c.b); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); add(g, std({ vertexColors: true, roughness: 1 }), G); }
  const r = mulberry32(4), spot = (e = 0.9) => { const a = r() * 6.283, d = Math.sqrt(r()) * e, x = Math.sin(a) * 1.32 * d, z = 1 + Math.cos(a) * 3.5 * d; return [x, backY(z, x) + 0.1, z]; }, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const many = (g, mt, n, s0, s1, keep = () => true) => { const im = new THREE.InstancedMesh(g, mt, n); for (let i = 0; i < n; i++) { let p; do p = spot(); while (!keep(p)); const s = s0 + r() * s1; M4.compose(new THREE.Vector3(...p), q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, M4); } im.frustumCulled = false; im.receiveShadow = true; G.add(im); return im; };
  const seat = ([x, , z]) => Math.hypot(x, z - SEAT_Z) > 0.75; many(tuftGeo(), bladeMaterial(), 420, 0.45, 0.4, seat); for (const [c, h] of [['#ffffff'], ['#ffd84a', '#c86a10'], ['#ff9ab8'], ['#b48af0']]) many(flowerGeo(c, h), bladeMaterial(), 11, 0.55, 0.35, seat);
  const K = treeKinds()[7], tree = new THREE.Group(); tree.add(new THREE.Mesh(K.trunk, barkMaterial()), new THREE.Mesh(K.fol, foliageMaterial(mapFor(K.map), 1, 'zefira'))); tree.position.set(0.25, backY(-1.1, 0.25) - 0.02, -1.1); tree.scale.setScalar(0.34); tree.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); G.add(tree);
  const bg = bushGeometries(), bmt = foliageMaterial(leafTexture('small'), 0.4, 'bush'); for (const [x, z, s] of [[-0.75, -0.3, 0.4], [0.8, 0.7, 0.32], [-0.6, -1.7, 0.3]]) { const b = new THREE.Mesh(bg[0], bmt); b.position.set(x, backY(z, x) + 0.02, z); b.scale.setScalar(s); b.castShadow = true; b.frustumCulled = false; G.add(b); }
  root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); noSnow(G);
  return { root, U, fins, lids, garden: G };
}
