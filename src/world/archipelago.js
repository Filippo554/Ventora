// "La rotta di Ponente": the sea beyond the bay. Five small islands past the edge of the valley, the height of the ground
// and of the sea bed out there (seaY), the long swell the boat rides on, and everything that stands on the islands.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Simplex2, clamp, lerp, smoothstep, mulberry32, angleDiff } from '../engine/noise.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { windUniforms } from './vegetation.js';
import { tuftGeo, bladeMaterial, flowerGeo, instanced, cloudPuffs } from './isles.js';
import { house } from './buildings.js';
import { bakeStatic } from './bake.js';
import { noSnow } from '../engine/atmos.js';
import { VLight } from '../engine/vlights.js';

export const SEA_X = -191; // west of here the ground is seaY(), no longer the grid of the valley
export const ISLETS = [
  { id: 'gabbiani', name: 'Isola dei Gabbiani', sub: 'Tieni stretto il pane', x: -262, z: 62, r: 21, s: 1.2 },
  { id: 'relitto', name: 'Secca del Relitto', sub: 'L\'equipaggio è ancora di guardia', x: -298, z: -56, r: 17, s: 3.7 },
  { id: 'teste', name: 'Isola dei Sussurranti', sub: 'Quattro voci di pietra', x: -372, z: 84, r: 23, s: 2.4 },
  { id: 'atollo', name: 'Atollo della Perla', sub: 'L\'acqua più chiara del mondo', x: -392, z: -50, r: 31, s: 5.1, gap: 1.35 },
  { id: 'elio', name: 'Isola di Elio', sub: 'Dall\'altra parte della stessa luce', x: -478, z: 16, r: 27, s: 4.4 },
];
const sx = new Simplex2(431);
export const shoreOf = (I, a) => I.r * (1 + 0.08 * Math.sin(a * 2 + I.s) + 0.06 * Math.sin(a * 3 - I.s * 2) + 0.03 * Math.sin(a * 7 + I.s * 5));
function islet(I, x, z) {
  const dx = x - I.x, dz = z - I.z, d = Math.hypot(dx, dz); if (d > I.r * 1.25 + 24) return -99; const a = Math.atan2(dx, dz), R = shoreOf(I, a), n = sx.noise(x * 0.11, z * 0.11), up = (e) => (e < 0 ? 0.15 + e * 0.3 : 0.15 + Math.min(e, 7) * 0.165);
  if (I.id === 'atollo') { const g = smoothstep(0.42, 0.2, Math.abs(angleDiff(a, I.gap))) * (d > 9 ? 1 : 0), e = 7.5 - Math.abs(d - (R - 7.5)) - g * 14; let h = up(e) + (e > 2 ? n * 0.2 : 0); if (d < R - 7.5) h = Math.max(h, -2.1); const c = up(5.2 - d) * 1.15; return Math.max(h, c); }
  const e = R - d; let h = up(e);
  if (I.id === 'gabbiani') h += smoothstep(7, 16, e) * (2.9 + n * 0.8);
  else if (I.id === 'relitto') h = Math.min(h, 0.85) + (e > 2 ? n * 0.22 : 0);
  else if (I.id === 'teste') h += smoothstep(6.5, 10.5, e) * 1.5 + smoothstep(3, 6, e) * n * 0.12;
  else h += smoothstep(7, 17, e) * 3.4 + smoothstep(4, 9, e) * n * 0.35;
  return h;
}
export function seaY(x, z) { let h = lerp(-4, -7, smoothstep(-191, -232, x)); for (const I of ISLETS) h = Math.max(h, islet(I, x, z)); return h; }
export const isletAt = (x, z, pad = 6) => { if (x > SEA_X) return null; for (const I of ISLETS) if (Math.hypot(x - I.x, z - I.z) < I.r * 1.12 + pad) return I; return null; };
// how wide the open water is at x: the mountains close it on both sides
export const seaHalf = (x) => Math.min(150, 32 + Math.max(0, -150 - x) * 0.6) - 7;
export const SEA_END = -548;

// ---------------------------------------------------------------- the swell: the same three waves here and in the water shader
export const SWELL = [[0.36, 0.072, 0.026, 0.85], [0.2, 0.045, -0.115, 0.7], [0.09, 0.19, 0.17, 1.35]];
const depthK = (bed) => smoothstep(0.4, 4.5, -bed);
export const SEA = { value: 1 }; // how high the sea runs: 1 in fair weather, more under the rain (also a uniform of the water)
export function swell(x, z, t) { const k = smoothstep(-174, -236, x); if (k <= 0) return 0; const b = k * depthK(x < SEA_X ? seaY(x, z) : -4); let y = 0; for (const [a, kx, kz, w] of SWELL) y += a * Math.sin(x * kx + z * kz + t * w); return y * b * SEA.value; }
export const BOX = [-600, -186, -210, 210];
export function bedTexture() {
  const W = 276, H = 280, d = new Uint16Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = THREE.DataUtils.toHalfFloat(seaY(BOX[0] + (i + 0.5) / W * (BOX[1] - BOX[0]), BOX[2] + (j + 0.5) / H * (BOX[3] - BOX[2])));
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const fl = (v) => (Number.isInteger(v) ? v + '.0' : String(v));
export const SWELL_GLSL = `uniform sampler2D uBed; uniform float uSea;
float seaBed(vec2 p){ return texture2D(uBed, vec2((p.x - ${fl(BOX[0])}) / ${fl(BOX[1] - BOX[0])}, (p.y - ${fl(BOX[2])}) / ${fl(BOX[3] - BOX[2])})).r; }
float swellK(vec2 p){ return uSea * smoothstep(-174.0, -236.0, p.x) * smoothstep(0.4, 4.5, p.x < -190.0 ? -seaBed(p) : 4.0) * smoothstep(-900.0, -620.0, p.x); }
vec3 swell(vec2 p, float t){ vec3 o = vec3(0.0); float a;
${SWELL.map(([a, kx, kz, w]) => `  a = p.x * ${fl(kx)} + p.y * ${fl(kz)} + t * ${fl(w)}; o += vec3(sin(a), cos(a) * ${fl(kx)}, cos(a) * ${fl(kz)}) * ${fl(a)};`).join('\n')}
  return o; }`;

// ---------------------------------------------------------------- shapes
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
// a wooden hull: k < 1 gives the inner skin
export function hullGeo(L, W, H, k = 1, sheer = 0.35, S = 34, T = 14) {
  const pos = [], idx = [], uv = [];
  for (let j = 0; j <= S; j++) { const u = (j / S) * 2 - 1, bow = u > 0, w = W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), bow ? 2.1 : 5)), bow ? 0.75 : 0.5) * (bow ? 1 : 1 - 0.22 * u * u) * k + 0.015, top = H + sheer * u * u * (bow ? 1.5 : 0.6), bot = (bow ? 0.55 : 0.28) * H * Math.pow(Math.abs(u), 3) + (1 - k) * H * 0.9;
    for (let i = 0; i <= T; i++) { const a = (i / T) * Math.PI, s = Math.sin(a); pos.push(-Math.cos(a) * w * (0.86 + 0.14 * (1 - s)), bot + (top - bot) * (1 - Math.pow(s, 0.62)), u * L * (0.985 + 0.015 * k)); uv.push(u * L * 0.5, i / T * 2); } }
  for (let j = 0; j < S; j++) for (let i = 0; i < T; i++) { const a = j * (T + 1) + i, b = a + T + 1; if (k === 1) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q;
}
function ground(I) {
  const N = 46, M = 150, R1 = 1.45, pos = [], cs = [], cg = [], idx = [], c = new THREE.Color(), A = new THREE.Color('#e6d3a0'), W = new THREE.Color('#a48c62'), G1 = new THREE.Color('#6d9c3c'), G2 = new THREE.Color('#9db653'), K = new THREE.Color('#8d8576');
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = j / M * 6.28318, q = i / N * R1 * I.r, x = Math.sin(a) * q, z = Math.cos(a) * q, X = I.x + x, Z = I.z + z, y = islet(I, X, Z), n = sx.noise(X * 0.17, Z * 0.17); pos.push(x, Math.max(y, -7.5), z);
    const sl = Math.hypot(islet(I, X + 0.6, Z) - y, islet(I, X, Z + 0.6) - y) / 0.6; c.copy(A).lerp(W, smoothstep(0.42, 0.05, y)).lerp(K, I.id === 'relitto' ? 0.45 * smoothstep(-0.1, 0.5, n) : 0); cs.push(c.r, c.g, c.b);
    const lush = I.id === 'relitto' ? 0 : smoothstep(I.id === 'atollo' ? 1.0 : 1.1, 1.5, y + n * 0.22) * smoothstep(1.0, 0.7, sl); c.copy(G1).lerp(G2, clamp(0.5 + n * 0.7, 0, 1)); cg.push(c.r, c.g, c.b, lush); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.setIndex(idx); g.computeVertexNormals();
  const h = g.clone(); h.setAttribute('color', new THREE.Float32BufferAttribute(cg, 4)); return [g, h];
}
// palms: a leaning ringed trunk and a crown of nine long fronds
function frondTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'), r = mulberry32(6); q.lineCap = 'round';
  for (let i = 0; i < 44; i++) { const v = i / 43, y = 252 - v * 240, w = 60 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.86)), 0.7); for (const s of [-1, 1]) { q.strokeStyle = `hsl(${88 + r() * 16},${46 + r() * 12}%,${25 + r() * 14 + v * 6}%)`; q.lineWidth = 4.2 * (1 - v * 0.45); q.beginPath(); q.moveTo(64, y); q.quadraticCurveTo(64 + s * w * 0.6, y - 10, 64 + s * w, y - 30 - r() * 8); q.stroke(); } }
  q.strokeStyle = '#a9b060'; q.lineWidth = 4; q.beginPath(); q.moveTo(64, 256); q.lineTo(64, 14); q.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function palmParts() {
  const H = 5.4, bend = (y) => 1.15 * Math.pow(Math.max(0, y) / H, 1.8), T = new THREE.CylinderGeometry(0.11, 0.2, H, 10, 26).translate(0, H / 2, 0), p = T.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.1 * Math.abs(Math.sin(y * 9)) + 0.5 * smoothstep(0.7, 0, y); p.setXYZ(i, p.getX(i) * k + bend(y), y, p.getZ(i) * k); const v = 0.72 + 0.28 * Math.abs(Math.sin(y * 9)); col.push(0.5 * v, 0.38 * v, 0.25 * v); } T.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); T.computeVertexNormals();
  const nuts = [0, 2.1, 4.2].map((a) => { const s = new THREE.SphereGeometry(0.15, 12, 9).translate(bend(H) + Math.sin(a) * 0.2, H - 0.14, Math.cos(a) * 0.2), n = s.attributes.position.count, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.set([0.24, 0.14, 0.07], i * 3); s.setAttribute('color', new THREE.BufferAttribute(k, 3)); return s; });
  const F = []; for (let i = 0; i < 11; i++) { const g = new THREE.PlaneGeometry(1.15, 2.9, 2, 9).translate(0, 1.45, 0), q = g.attributes.position, up = i > 7 ? 0.95 : 0.42 + (i % 3) * 0.12; for (let k = 0; k < q.count; k++) { const v = q.getY(k) / 2.9, x = q.getX(k), d = v * 2.8; q.setXYZ(k, x * 0.95, up * d - 1.32 * v * v * (1.4 + up) + Math.abs(x) * -0.28, d * (1 - 0.16 * v)); } g.rotateY(i * 2.4).translate(bend(H), H, 0); g.computeVertexNormals(); const nn = g.attributes.normal; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, nn.getX(k) * 0.3, 0.9, nn.getZ(k) * 0.3); F.push(g); }
  return [mergeGeometries([T, ...nuts]), mergeGeometries(F)];
}
function palmMaterial() {
  const m = new THREE.MeshLambertMaterial({ map: frondTexture(), alphaTest: 0.4, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = windUniforms.uTime; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); { float ph = instanceMatrix[3].x * 0.7 + position.x * 0.5, k = uv.y * uv.y; transformed.y += sin(uTime * 1.9 + ph) * 0.13 * k; transformed.x += (0.12 + sin(uTime * 1.3 + ph) * 0.13) * k; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  m.customProgramCacheKey = () => 'palma'; return m;
}
// a head of stone that sings: the lower the voice, the larger the mouth
export const VOICES = [[0.9, 3, 0], [2.6, 0, 1.5], [4.1, 4, 1.9], [5.5, 1, 0.8]]; // angle, note (0 low .. 4 high), and a slight turn
function head(k, mat, dark) {
  const g = new THREE.Group(), pow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), s = new THREE.SphereGeometry(1, 40, 30), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = pow(p.getX(i), 0.62) * 0.82, y = pow(p.getY(i), 0.7) * 1.5, z = pow(p.getZ(i), 0.62) * 0.8; const f = z > 0 ? 1 : 0, e = Math.exp(-(((Math.abs(x) - 0.36) / 0.24) ** 2) - (((y - 0.38) / 0.2) ** 2)); z -= f * e * 0.24; z -= f * smoothstep(-0.2, -1.3, y) * 0.12; x *= 1 - 0.12 * smoothstep(0.4, 1.5, y); const n = sx.noise(x * 2.2 + k * 9, y * 2.2) * 0.03; p.setXYZ(i, x + n, y, z + n); } s.computeVertexNormals(); g.add(mesh(s, mat, 0, 1.25, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.16, 1.05, 6, 16).rotateZ(Math.PI / 2).scale(1, 0.9, 1.25), mat, 0, 2.02, 0.74)); const nose = mesh(new THREE.CylinderGeometry(0.13, 0.27, 0.98, 6, 4).scale(0.9, 1, 1.15), mat, 0, 1.44, 0.86); nose.rotation.x = -0.12; g.add(nose);
  // eyes half shut under the brow: they light up when the stone remembers its note
  const gl = std({ color: '#26343a', emissive: '#48f0dc', emissiveIntensity: 0, roughness: 0.5 }); for (const q of [-1, 1]) { g.add(mesh(new THREE.SphereGeometry(0.2, 20, 14).scale(1.15, 0.62, 0.5), dark, q * 0.37, 1.69, 0.6), mesh(new THREE.SphereGeometry(0.105, 16, 12), gl, q * 0.37, 1.685, 0.65), mesh(new THREE.SphereGeometry(0.22, 16, 12).scale(1.05, 0.42, 0.7), mat, q * 0.37, 1.83, 0.62), mesh(new THREE.SphereGeometry(0.24, 16, 12).scale(0.42, 1.7, 0.85), mat, q * 0.87, 1.42, 0)); }
  const w = lerp(0.42, 0.13, k / 4), mouth = new THREE.Group(); mouth.position.set(0, 0.64, 0.72); mouth.add(mesh(new THREE.TorusGeometry(w, 0.1, 14, 34), mat), mesh(new THREE.SphereGeometry(w, 26, 14).scale(1, 1, 0.12), dark, 0, 0, 0.035)); g.add(mouth); g.userData.mouth = mouth; g.userData.glow = gl; return g;
}
// the giant clam: two fans of ribs
function valve(R, mat, inner) {
  const N = 14, M = 54, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, a = (j / M - 0.5) * 2.75, rib = Math.cos(a * 11) , q = R * t * (1 + 0.075 * rib * t); pos.push(Math.sin(a) * q, Math.sin(t * Math.PI * 0.92) * R * 0.5 * (1 + 0.12 * rib * t) * Math.cos(a * 0.42), Math.cos(a) * q); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = new THREE.Group(), q = mesh(g.clone().scale(0.965, 0.9, 0.965), inner); o.add(mesh(g, mat), q); return o;
}

export function buildArchipelago(scene, C, quality, ctx) {
  const root = new THREE.Group(); root.name = 'arcipelago'; scene.add(root); const T = (k, s, p) => triplanarMaterial(k, s, p) || std({ color: '#ffffff', ...p, normalStrength: undefined });
  const sand = T('sand', 0.3, { color: '#ffffff', vertexColors: true, roughness: 0.95, normalStrength: 0.6 }), grass = T('grass', 0.24, { color: '#ffffff', vertexColors: true, roughness: 1, normalStrength: 0.7, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const stone = T('rock', 0.32, { color: '#c4b8a2', roughness: 0.95 }), carved = T('rock', 0.42, { color: '#c8c2b0', roughness: 0.92, normalStrength: 0.6 }), dark = std({ color: '#15181c', roughness: 1 }), planks = T('planks', 0.5, { color: '#8a6f55', roughness: 0.95, side: THREE.DoubleSide }), old = T('planks', 0.55, { color: '#6d5d50', roughness: 1, side: THREE.DoubleSide }), beam = std({ color: '#4d3a2a', roughness: 0.95 }), rag = std({ color: '#b9ac92', roughness: 1, side: THREE.DoubleSide });
  const O = { root, isles: {}, heads: [], falls: [] }, palms = [], dens = { bassa: 0.8, media: 1.6, alta: 3, ultra: 4.2 }[quality] || 2.6, tg = tuftGeo();
  const put = (g, x, z, y = 0) => { g.position.set(x, seaY(x, z) + y, z); return g; };
  for (const [k, I] of ISLETS.entries()) {
    const G = new THREE.Group(); root.add(G); O.isles[I.id] = G; const [a, b] = ground(I), s = mesh(a, sand, I.x, 0, I.z), v = mesh(b, grass, I.x, 0.012, I.z); s.castShadow = v.castShadow = false; v.renderOrder = 1; G.add(s, v);
    const r = mulberry32(60 + k); // rocks along the shore and out in the shallows
    for (let i = 0; i < (I.id === 'relitto' ? 26 : 15); i++) { const an = r() * 6.283, out = r() < 0.55, q = shoreOf(I, an) + (out ? 1 + r() * 5 : -2 - r() * 3), x = I.x + Math.sin(an) * q, z = I.z + Math.cos(an) * q, z0 = 0.35 + r() * (out ? 1.1 : 0.6); if (I.gap !== undefined && Math.abs(angleDiff(an, I.gap)) < 0.6) continue; const o = mesh(new THREE.DodecahedronGeometry(z0, 2), stone, x, seaY(x, z) + z0 * 0.18, z); { const p = o.geometry.attributes.position; for (let n = 0; n < p.count; n++) { const f = 1 + sx.noise(p.getX(n) * 1.6 + i, p.getY(n) * 1.6 + p.getZ(n)) * 0.24; p.setXYZ(n, p.getX(n) * f * 1.15, p.getY(n) * f * 0.85, p.getZ(n) * f); } o.geometry.computeVertexNormals(); } o.rotation.y = r() * 6; G.add(o); C.addCircle(x, z, z0 * 0.95, seaY(x, z) - 3, seaY(x, z) + z0 * 0.95, { cam: false }); }
    if (I.id === 'relitto') continue;
    const n = { gabbiani: 6, teste: 5, atollo: 11, elio: 7 }[I.id]; for (let i = 0, t = 0; i < n && t < 200; t++) { const an = r() * 6.283, q = shoreOf(I, an) - (I.id === 'atollo' ? 5 + r() * 5 : 4 + r() * 5), x = I.x + Math.sin(an) * q, z = I.z + Math.cos(an) * q, y = seaY(x, z); if (y < 0.75 || palms.some((p) => Math.hypot(p[0] - x, p[2] - z) < 3.4)) continue; const sc = 0.85 + r() * 0.4; palms.push([x, y - 0.1, z, sc, r() * 6.28]); C.addCircle(x, z, 0.32, y - 1, y + 5, { cam: false }); i++; }
    const tufts = []; for (let i = 0; i < I.r * I.r * 3 * dens; i++) { const an = r() * 6.283, q = Math.sqrt(r()) * I.r, x = I.x + Math.sin(an) * q, z = I.z + Math.cos(an) * q, y = seaY(x, z); if (y + sx.noise(x * 0.17, z * 0.17) * 0.22 < 1.42 || (I.id === 'elio' && Math.hypot(x - I.x - 3, z - I.z + 4) < 4.4) || (I.id === 'teste' && Math.hypot(x - I.x, z - I.z) < 2.6)) continue; tufts.push([x, y, z, 0.7 + r() * 0.55, r() * 6.28]); }
    if (tufts.length) { G.add(instanced(tg, bladeMaterial(), tufts, 1, true)); const f = tufts.filter((_, i) => i % 19 === 0); G.add(instanced(flowerGeo(['#ff8f6a', '', '#ffffff', '#ffd1e0', '#8ad0ff'][k]), bladeMaterial(), f, 1.2)); }
  }
  { const [t, f] = palmParts(), a = instanced(t, std({ vertexColors: true, roughness: 0.95 }), palms), b = instanced(f, palmMaterial(), palms); a.castShadow = b.castShadow = true; root.add(a, b); }
  // the wreck, on its side on the reef, with a gangplank of broken boards up to the deck
  { const I = ISLETS[1], g = new THREE.Group(), L = 8.4, W = 2.7, y0 = seaY(I.x, I.z) - 0.75, yaw = 0.55; g.position.set(I.x, y0, I.z); g.rotation.set(0.03, yaw, 0.07, 'YXZ'); O.isles.relitto.add(g);
    g.add(mesh(hullGeo(L, W, 2.5, 1, 0.9), planks), mesh(hullGeo(L, W, 2.5, 0.95, 0.9), old)); const deck = mesh(new THREE.BoxGeometry(W * 1.72, 0.12, L * 1.36), old, 0, 2.02, -1.1); g.add(deck);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) if ((i * 3 + s) % 4) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 7), beam, s * W * 0.84, 2.9 + 0.02 * i * i, -5.6 + i * 2.2));
    const mast = new THREE.Group(); mast.position.set(0, 2, 0.6); mast.rotation.set(-0.12, 0, -0.16); mast.add(mesh(new THREE.CylinderGeometry(0.17, 0.26, 7.5, 12), beam, 0, 3.7, 0)); const yard = mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.4, 9).rotateZ(Math.PI / 2 + 0.22), beam, 0, 5.6, 0.2); mast.add(yard); g.add(mast);
    const sh = new THREE.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(2.2, 0); sh.lineTo(1.9, -1.7); sh.lineTo(1.1, -1.1); sh.lineTo(0.7, -3); sh.lineTo(-0.2, -1.9); sh.lineTo(-1, -3.6); sh.lineTo(-1.7, -2.1); sh.lineTo(-2.3, -2.7); const sg = new THREE.ShapeGeometry(sh, 4); O.rag = mesh(sg, rag, 0, 5.55, 0.32); O.rag.rotation.z = 0.22; mast.add(O.rag);
    const fallen = mesh(new THREE.CylinderGeometry(0.1, 0.2, 8, 10), beam, I.x - 6, seaY(I.x - 6, I.z + 5) + 0.35, I.z + 5); fallen.rotation.set(1.5, 0.9, 0); O.isles.relitto.add(fallen);
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (x, z) => [I.x + x * c + z * s, I.z - x * s + z * c]; O.deckY = y0 + 2.1; const dc = at(0, -1.1); C.addBox(dc[0], dc[1], W * 0.86, L * 0.68, yaw, O.deckY - 0.7, O.deckY, { top: true, cam: false, surf: 'wood' }); O.deckAt = at;
    { const fore = at(0, 6.3); C.addBox(fore[0], fore[1], W * 0.6, 1.5, yaw, y0 - 1, y0 + 2.9, { cam: false }); } C.addBox(dc[0], dc[1], W * 0.92, L * 0.7, yaw, y0 - 1, O.deckY - 0.75, { cam: false });
    const base = seaY(...at(W + 3.6, -2.4)), rise = O.deckY - base, n = Math.ceil(rise / 0.42); for (let i = 1; i <= n; i++) { const u = i / n, [x, z] = at(W * 0.86 + 0.1 + (1 - u) * 3.4, -2.4); C.addBox(x, z, 3.4 / n * 0.75, 0.75, yaw, base - 1, base + rise * u - 0.02, { top: true, cam: false, surf: 'wood' }); }
    const [rx, rz] = at(W * 0.86 + 1.75, -2.4), ramp = new THREE.Group(); for (let i = -1; i <= 1; i++) ramp.add(mesh(new THREE.BoxGeometry(Math.hypot(3.9, rise), 0.08, 0.42), i ? planks : old, i * 0.1, i * 0.012, i * 0.46)); ramp.position.set(rx, base + rise / 2 - 0.02, rz); ramp.rotation.set(0, yaw, -Math.atan2(rise, 3.7), 'YXZ'); O.isles.relitto.add(ramp); O.wreck = g;
  }
  // the four voices, in a ring around a low table of stone
  { const I = ISLETS[2]; for (const [i, [a, k, tw]] of VOICES.entries()) { const x = I.x + Math.sin(a) * 7.4, z = I.z + Math.cos(a) * 7.4, h = head(k, carved, dark); put(h, x, z, -0.28 + (i % 2) * 0.1); h.rotation.set(0, a + Math.PI + (tw - 1) * 0.12, (i % 2 ? 1 : -1) * 0.05, 'YXZ'); h.scale.setScalar(1.18); O.isles.teste.add(h); C.addCircle(x, z, 1.0, h.position.y - 1, h.position.y + 3.4, { cam: false }); O.heads.push({ o: h, k, x, z, y: h.position.y }); }
    const t = put(new THREE.Group(), I.x, I.z); t.add(mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.4, 40), carved, 0, 0.1, 0), mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.75, 24), carved, 0, 0.6, 0)); O.table = t; O.isles.teste.add(t); C.addCircle(I.x, I.z, 0.75, t.position.y - 1, t.position.y + 1, { cam: false }); }
  // the clam in the middle of the lagoon, and coral all around
  { const I = ISLETS[3], g = put(new THREE.Group(), I.x, I.z, -0.05), shell = std({ color: '#c9b6d6', roughness: 0.6, side: THREE.DoubleSide }), pearl = std({ color: '#fff4fb', roughness: 0.18, metalness: 0.25, emissive: '#ffe4f4', emissiveIntensity: 0.12, side: THREE.DoubleSide }), lo = valve(1.35, shell, pearl), up = valve(1.35, shell, pearl); lo.scale.y = -1; lo.position.set(0, 0.42, -0.6); lo.rotation.x = -0.1; up.position.set(0, 0.44, -0.6); g.rotation.y = I.gap; g.add(lo, up); { const page = new THREE.Group(); page.add(mesh(new THREE.SphereGeometry(0.24, 24, 16), std({ color: '#fff6fa', roughness: 0.12, metalness: 0.15, emissive: '#ffd8ec', emissiveIntensity: 0.35 }), -0.32, 0.22, 0.15), mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.62, 16).rotateZ(Math.PI / 2).rotateY(0.5), std({ color: '#f1e3c0', roughness: 0.9 }), 0.22, 0.12, 0.3)); page.position.y = 0.08; g.add(page); } O.isles.atollo.add(g); O.clam = { g, up, x: I.x, z: I.z, y: g.position.y }; noSnow(g); C.addCircle(I.x, I.z, 1.0, g.position.y - 1, g.position.y + 1.2, { cam: false });
    const r = mulberry32(17), cols = ['#ff7a6a', '#ffb05a', '#e86aa8', '#8a7af0', '#ffd86a'], parts = cols.map(() => []); for (let i = 0; i < 60; i++) { const a = r() * 6.283, q = 7 + r() * 8.5, x = I.x + Math.sin(a) * q, z = I.z + Math.cos(a) * q, y = seaY(x, z); if (y > -0.9 || Math.abs(angleDiff(a, I.gap)) < 0.3) continue; const n = 3 + r() * 4 | 0; for (let j = 0; j < n; j++) { const h = 0.3 + r() * 0.75; parts[i % 5].push(new THREE.CapsuleGeometry(0.05 + r() * 0.06, h, 4, 8).translate(0, h / 2, 0).rotateZ((r() - 0.5) * 1.3).rotateY(r() * 6).translate(x, y, z)); } } parts.forEach((p, i) => { if (p.length) O.isles.atollo.add(noSnow(new THREE.Mesh(mergeGeometries(p), std({ color: cols[i], roughness: 0.7, emissive: cols[i], emissiveIntensity: 0.22 })))); }); }
  // Elio's home: a hut, a chair that looks east, and the small lamp he kept
  { const I = ISLETS[4], hx = I.x + 3, hz = I.z - 4, y = seaY(hx, hz); O.isles.elio.add(bakeStatic(house({ x: hx, z: hz, w: 4.2, d: 3.8, h: 2.5, rh: 1.7, roof: 'roofMoss', seed: 5, y: y - 0.25, rot: 1.35 }, ctx)));
    const tx = I.x + 6.5, tz = I.z + 5.5, t = put(new THREE.Group(), tx, tz, -0.3), white = T('plaster', 0.3, { color: '#efe8d8', roughness: 0.95 }), red = std({ color: '#b5483a', roughness: 0.7 }), iron = std({ color: '#2f3338', metalness: 0.6, roughness: 0.5 }); t.add(mesh(new THREE.CylinderGeometry(1.05, 1.5, 5, 32, 6), white, 0, 2.5, 0), mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.5, 32), carved, 0, 0.3, 0), mesh(new THREE.CylinderGeometry(1.18, 1.3, 0.75, 32), red, 0, 3.4, 0), mesh(new THREE.CylinderGeometry(1.45, 1.2, 0.22, 32), carved, 0, 5.1, 0));
    const lens = std({ color: '#fff2cc', emissive: '#ffb648', emissiveIntensity: 0, roughness: 0.3 }), glass = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.15, 20, 1, true), std({ color: '#cfe6ee', transparent: true, opacity: 0.2, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 5.8; t.add(mesh(new THREE.SphereGeometry(0.34, 20, 14).scale(1, 1.25, 1), lens, 0, 5.8, 0), glass, mesh(new THREE.ConeGeometry(1.15, 0.85, 32), red, 0, 6.8, 0), mesh(new THREE.SphereGeometry(0.12, 12, 8), iron, 0, 7.28, 0)); for (let i = 0; i < 6; i++) t.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), iron, Math.sin(i * 1.047) * 0.79, 5.8, Math.cos(i * 1.047) * 0.79)); const door = mesh(new THREE.BoxGeometry(0.85, 1.6, 0.14), planks, Math.sin(-1.2) * 1.4, 1.15, Math.cos(-1.2) * 1.4); door.rotation.set(-0.1, -1.2, 0, 'YXZ'); t.add(door);
    const light = new VLight('#ffc46a', 0, 26); light.position.y = 5.8; t.add(light); O.isles.elio.add(t); C.addCircle(tx, tz, 1.65, t.position.y - 1, t.position.y + 7, { cam: false }); O.lamp = { x: tx, z: tz, y: t.position.y, lens, light, k: 0 };
    const cx = I.x + 11, cz = I.z - 1, ch = put(new THREE.Group(), cx, cz), w = std({ color: '#7a5a3a', roughness: 0.9 }); ch.add(mesh(new THREE.BoxGeometry(0.62, 0.06, 0.56), w, 0, 0.46, 0), mesh(new THREE.BoxGeometry(0.62, 0.75, 0.06), w, 0, 0.88, -0.27)); for (const sx0 of [-0.26, 0.26]) for (const sz of [-0.24, 0.24]) ch.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), w, sx0, 0.23, sz)); ch.rotation.y = Math.PI / 2; O.isles.elio.add(ch); C.addCircle(cx, cz, 0.45, ch.position.y - 1, ch.position.y + 1, { cam: false }); O.chair = { x: cx, z: cz, y: ch.position.y };
    const r = mulberry32(9), puffs = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 * 2, q = I.r * (0.5 + r() * 1.35); puffs.push([I.x + Math.sin(a) * q, r() * 10, I.z + Math.cos(a) * q, 24 + r() * 22]); } O.fog = cloudPuffs(puffs); root.add(O.fog); }
  // what never moves becomes one mesh per material: fewer calls, same picture
  for (const h of O.heads) bakeStatic(h.o, [h.o.userData.mouth]); bakeStatic(O.isles.gabbiani); bakeStatic(O.isles.relitto, [O.rag]); bakeStatic(O.isles.teste, O.heads.map((h) => h.o)); bakeStatic(O.isles.atollo, [O.clam.g]); bakeStatic(O.isles.elio);
  return O;
}
