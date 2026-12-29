// Nonna Lenta: a snail as big as a house, with a road that winds three times around her shell up to a small garden on the
// top. The shape of the shell is one formula, used both to draw it and to walk on it. The soft body has no bones: every
// ring of it stands on its own point of the road she follows, so she bends with the path and lies on the ground.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { clamp, lerp, smoothstep, Simplex2, mulberry32 } from '../engine/noise.js';
import { tuftGeo, bladeMaterial, flowerGeo, instanced } from '../world/isles.js';
import { treeKinds, barkMaterial, foliageMaterial, mapFor, bushGeometries, leafTexture } from '../world/trees.js';
import { noSnow } from '../engine/atmos.js';

const TAU = Math.PI * 2, sx = new Simplex2(23), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// ---------------------------------------------------------------- the shell: angle 0 looks back, towards the tail
const R0 = 8, W = 1.85, RISE = 2.7, Y0 = 2.3, A0 = -0.36;
export const TURNS = 2.6, A1 = TURNS * TAU, BASE = 1, TOP_R = 2, TOP_Y = Y0 + RISE * TURNS, SHELL_R = R0 + 0.3;
export const ledgeR = (a) => R0 - W * Math.max(0, a) / TAU, ledgeY = (a) => Y0 + RISE * Math.max(0, a) / TAU;
const ang = (x, z) => { const t = Math.atan2(x, -z); return t < 0 ? t + TAU : t; };
export const onLedge = (a, d = 0.85) => { const r = ledgeR(a) - d; return V(Math.sin(a) * r, ledgeY(a), -Math.cos(a) * r); };
// the highest floor above a point of the shell, not higher than lim
export function floorAt(x, z, lim = 1e9) {
  const r = Math.hypot(x, z); if (r > R0) return -1e9; if (r <= TOP_R && TOP_Y <= lim) return TOP_Y; const t = ang(x, z); let h = -1e9;
  for (let k = -1; k <= 2; k++) { const a = t + TAU * k; if (a < A0 || a > A1 || r > ledgeR(a)) continue; const y = ledgeY(a); if (y <= lim && y > h) h = y; } return h;
}
// how far from the axis a body of that size must stay, standing at that height (0: free)
export function wallAt(x, z, y, rad) {
  const r = Math.hypot(x, z), t = ang(x, z);
  for (let k = -1; k <= 2; k++) { const a = t + TAU * k; if (a < A0 || a > A1) continue; if (ledgeY(a) > y + 0.62 && r < ledgeR(a) + rad) return ledgeR(a) + rad; }
  return y + 0.62 < TOP_Y && r < TOP_R + rad ? TOP_R + rad : 0;
}

// the drawing of the shell needs more points than its outline: a smooth line through them
const PRO0 = [[-W - 0.4, -0.04], [-W * 0.5, 0.0], [-0.42, 0.0], [-0.24, 0.09], [-0.08, 0.13], [0.06, 0.06], [0.17, -0.16], [0.26, -0.5], [0.31, -0.9], [0.31, -1.3], [0.25, -1.7], [0.13, -2.06], [-0.06, -2.38], [-0.32, -2.64], [-0.62, -2.82]];
const PV = new THREE.CatmullRomCurve3(PRO0.slice(4).map(([x, y]) => new THREE.Vector3(x, y, 0))), PROFILE = [...PRO0.slice(0, 4), ...Array.from({ length: 29 }, (_, i) => { const p = PV.getPoint(i / 28); return [p.x, p.y]; })];
function shellGeo() {
  const N = 420, M = PROFILE.length, pos = [], col = [], uv = [], idx = [], c = new THREE.Color(), cream = new THREE.Color('#f0dcb4'), rust = new THREE.Color('#c4683a'), wine = new THREE.Color('#7c3a34'), moss = new THREE.Color('#6f9a3c'), moss2 = new THREE.Color('#4c7430'), dirt = new THREE.Color('#b89a6c'), dark = new THREE.Color('#5a4030');
  for (let i = 0; i <= N; i++) { const a = lerp(A0, A1 + 0.25, i / N), R = ledgeR(Math.min(a, A1)), y = ledgeY(Math.min(a, A1)), end = smoothstep(A1 + 0.25, A1 - 0.3, a) * smoothstep(A0, A0 + 0.3, a), swell = 0.09 * sx.noise(a * 1.7, 3) * end; for (let j = 0; j < M; j++) {
    const [dr, dy] = PROFILE[j], out = j > 4 ? 1 : 0, rib = out * 0.035 * Math.sin(a * 46 + sx.noise(a * 3, j * 0.2) * 2.4), r = Math.max(0.1, R + dr * (out ? 0.35 + 0.65 * end : 1) + (out ? swell + rib : 0)), yy = Math.max(BASE - 0.02 + (M - 1 - j) * 0.012, y + dy);
    pos.push(Math.sin(a) * r, yy, -Math.cos(a) * r);
    const n = sx.fbm(a * 2.6, j * 0.35 + 4, 3), v = (j - 4) / 28; // colours: a rust and a wine band wind around a cream shell, moss comes down from the road
    // r: how much moss, g: road, b: shade; the bands themselves are painted by the shader, sharp at any distance
    if (j > 4) c.setRGB(clamp((0.24 - v + n * 0.5) * 2.4, 0, 1), 0, 1 - 0.55 * smoothstep(0.7, 1, v)); else c.setRGB(clamp(j === 1 ? 0.2 + n * 1.3 : j === 2 ? 0.45 + n * 1.3 : 1, 0, 1), 1, j ? 1 : 0.5); uv.push(a, v);
    col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const i of [0, N]) { const o = i * M; for (let j = 1; j < M - 1; j++) if (i) idx.push(o, o + j, o + j + 1); else idx.push(o, o + j + 1, o + j); } // the two ends are closed
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const PAINT = `
{ float a = vUv2.x, v = vUv2.y, road = vColor.g, w = shN(vec2(a * 2.2, v * 4.0)) - 0.5, w2 = shN(vec2(a * 9.0, v * 14.0)) - 0.5;
  float g = a * 11.0 + w * 1.6 + v * 0.8, line = abs(fract(g) - 0.5) * 2.0, rib = smoothstep(0.0, 0.16, line); // growth lines
  vec3 c = mix(vec3(0.93, 0.80, 0.58), vec3(0.98, 0.90, 0.74), shN(vec2(a * 5.0, v * 22.0)));
  float b1 = smoothstep(0.075, 0.06, abs(v - 0.34 + w * 0.05)), b2 = smoothstep(0.022, 0.014, abs(v - 0.48 + w * 0.05)), b3 = smoothstep(0.06, 0.046, abs(v - 0.63 + w * 0.05));
  float dots = smoothstep(0.30, 0.22, length(vec2(fract(a * 5.5) - 0.5, (v - 0.34 + w * 0.05) * 9.0)));
  c = mix(c, vec3(0.74, 0.30, 0.13), b1); c = mix(c, vec3(0.99, 0.86, 0.62), dots * b1); c = mix(c, vec3(0.45, 0.15, 0.12), b2); c = mix(c, vec3(0.55, 0.20, 0.15), b3);
  c *= mix(0.84, 1.0, rib) * (0.93 + 0.14 * w2);
  c = mix(c, mix(vec3(0.62, 0.47, 0.30), vec3(0.74, 0.60, 0.41), shN(vPos2.xz * 1.6)) * (0.9 + 0.3 * w2), road);
  float m = clamp((vColor.r + (shN(vPos2.xz * 3.1 + vPos2.y * 2.0) - 0.5) * 0.9 - 0.32) * 3.2, 0.0, 1.0); c = mix(c, mix(vec3(0.22, 0.36, 0.10), vec3(0.46, 0.60, 0.20), shN(vPos2.xz * 6.0 + vPos2.y * 5.0)), m);
  diffuseColor.rgb = pow(c, vec3(2.0)) * vColor.b * mix(vec3(1.0), triC.rgb / max(0.05, dot(triC.rgb, vec3(0.333))), 0.35) * (0.78 + 0.5 * clamp(dot(triC.rgb, vec3(0.333)) * 1.1, 0.0, 1.0)); }`;
function painted(m) {
  const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { old.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2; varying vec3 vPos2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUv2 = uv; vPos2 = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vUv2; varying vec3 vPos2; float shH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float shN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(shH(i), shH(i + vec2(1.0, 0.0)), f.x), mix(shH(i + vec2(0.0, 1.0)), shH(i + 1.0), f.x), f.y); }`).replace('#include <color_fragment>', PAINT); }; m.customProgramCacheKey = () => 'guscio'; return m;
}
// a round lid with a wavy edge: the garden at the top, and the belly of the shell
function disc(R, y, bulge, cols, up = true, seed = 1) {
  const n = 9, k = 54, pos = [], col = [], idx = [], c = new THREE.Color(), A = new THREE.Color(cols[0]), B = new THREE.Color(cols[1]);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const t = i / n, a = j / k * TAU, rr = typeof R === 'function' ? R(a) : R, x = Math.sin(a) * rr * t, z = Math.cos(a) * rr * t; pos.push(x, y + bulge * (1 - t * t), z); c.copy(A).lerp(B, clamp(0.5 + sx.fbm(x * 0.8 + seed, z * 0.8, 3) * 1.2, 0, 1)); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; if (up) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- the body: half width, top and bottom along the length
const B = [[-14.2, 0.1, 0.1, 0], [-13, 0.6, 0.42, 0], [-11.4, 1.1, 0.95, 0], [-9.6, 1.65, 1.6, 0], [-7.7, 2.2, 2.28, 0], [-4, 2.9, 2.4, 0], [0, 3.2, 2.4, 0], [4.2, 2.85, 2.5, 0], [6.9, 2.2, 2.45, 0], [8.5, 1.72, 2.75, 0], [9.9, 1.48, 3.5, 0.55], [11, 1.34, 3.95, 1.5], [11.8, 1.05, 3.85, 1.95], [12.25, 0.62, 3.5, 2.3], [12.4, 0.12, 3.1, 2.75]];
export const NOSE = 12.4, TAIL = -14.2, RINGS = 58, SEG = 26;
const at = (z) => { let i = 1; while (i < B.length - 1 && B[i][0] < z) i++; const a = B[i - 1], b = B[i], p = B[Math.max(0, i - 2)], n = B[Math.min(B.length - 1, i + 1)], h = b[0] - a[0], u = clamp((z - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((k) => { const m0 = (b[k] - p[k]) / (b[0] - p[0] || 1) * h, m1 = (n[k] - a[k]) / (n[0] - a[0] || 1) * h; return Math.max(0, a[k] * (2 * u3 - 3 * u2 + 1) + m0 * (u3 - 2 * u2 + u) + b[k] * (3 * u2 - 2 * u3) + m1 * (u3 - u2)); }); };
// denser rings on the head
export const RING = Array.from({ length: RINGS }, (_, i) => { const t = i / (RINGS - 1), z = t < 0.72 ? lerp(TAIL, 8.9, t / 0.72) : lerp(8.9, NOSE, Math.sin((t - 0.72) / 0.28 * Math.PI / 2)); return { z, p: at(z) }; });
export const topShape = (k) => Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(k)), 2.6)), 0.62);

function skinTexture() {
  const s = 256, cv = document.createElement('canvas'), cn = document.createElement('canvas'); cv.width = cv.height = cn.width = cn.height = s; const c = cv.getContext('2d'), r = mulberry32(6); c.fillStyle = '#777'; c.fillRect(0, 0, s, s);
  for (let i = 0; i < 620; i++) { const x = r() * s, y = r() * s, q = 3 + r() * 8; for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { if (x + ox < -12 || x + ox > s + 12 || y + oy < -12 || y + oy > s + 12) continue; const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q); g.addColorStop(0, 'rgba(235,235,235,.8)'); g.addColorStop(0.7, 'rgba(150,150,150,.5)'); g.addColorStop(1, 'rgba(40,40,40,0)'); c.fillStyle = g; c.fillRect(x + ox - q, y + oy - q, q * 2, q * 2); } }
  const d = c.getImageData(0, 0, s, s).data, k = cn.getContext('2d'), im = k.createImageData(s, s), h = (x, y) => d[(((y + s) % s) * s + (x + s) % s) * 4]; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const dx = (h(x - 1, y) - h(x + 1, y)) / 60, dy = (h(x, y - 1) - h(x, y + 1)) / 60, l = 1 / Math.hypot(dx, dy, 1), i = (y * s + x) * 4; im.data[i] = (dx * l * 0.5 + 0.5) * 255; im.data[i + 1] = (dy * l * 0.5 + 0.5) * 255; im.data[i + 2] = (l * 0.5 + 0.5) * 255; im.data[i + 3] = 255; } k.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cn); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function bodyMesh() {
  const M = SEG + 1, n = RINGS * M, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [], c = new THREE.Color(), back = new THREE.Color('#8a7a5c'), side = new THREE.Color('#b9a37c'), foot = new THREE.Color('#e6cfa2'), blush = new THREE.Color('#e09a7c'), spot = new THREE.Color('#5f5a48');
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < M; j++) { const q = i * M + j, a = j / SEG * TAU, up = Math.sin(a), z = RING[i].z, f = sx.fbm(z * 0.7, Math.cos(a) * 2 + up, 3); c.copy(side).lerp(back, smoothstep(-0.1, 0.8, up + f * 0.6)); c.lerp(foot, smoothstep(0.02, -0.12, up)); if (sx.noise(z * 1.9 + 7, a * 2.2) > 0.5 && up > 0.15) c.lerp(spot, 0.45); c.lerp(blush, 0.6 * smoothstep(0.75, 0.2, Math.hypot((z - 11.25) * 1.1, (up - 0.1) * 1.5)) * smoothstep(0.35, 0.75, Math.abs(Math.cos(a)))); col.set([c.r, c.g, c.b], q * 3); uv.set([j / SEG * 7, z * 0.62], q * 2); }
  for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) { const b = new THREE.BufferAttribute(v, s); if (k === 'position' || k === 'normal') b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.setIndex(idx);
  const nm = skinTexture(), m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, normalMap: nm, normalScale: new THREE.Vector2(0.8, 0.8), sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffd8a8'), defines: { STANDARD: '', PHYSICAL: '', NOSNOW: '' } })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
// an eye on its stalk: soft links that sway one after the other
function stalk(len, r, eye, mat) {
  const N = 6, links = [], root = new THREE.Group(); let p = root; for (let i = 0; i < N; i++) { const g = new THREE.Group(); g.position.y = i ? len / N : 0; p.add(g); const a = r * lerp(1.25, 0.8, i / N), b = r * lerp(1.25, 0.8, (i + 1) / N), m = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(b, a, len / N, 16, 1, true).translate(0, len / N / 2, 0), new THREE.SphereGeometry(b, 16, 10).translate(0, len / N, 0)]), mat); m.castShadow = true; g.add(m); links.push(g); p = g; }
  const tip = new THREE.Group(); tip.position.y = len / N; p.add(tip); const out = { root, links, tip };
  if (eye) { const R = r * 2.15, ball = new THREE.Group(); ball.position.y = R * 0.62; tip.add(ball); const std = (o) => new THREE.MeshStandardMaterial(o), white = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), std({ color: '#fbf4e4', roughness: 0.12 })), iris = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 28, 14, 0, TAU, 0, 0.62).rotateX(Math.PI / 2), std({ color: '#7a9a3a', roughness: 0.1, emissive: '#3a4a10', emissiveIntensity: 0.4 })), pup = new THREE.Mesh(new THREE.SphereGeometry(R * 1.0, 24, 12, 0, TAU, 0, 0.4).rotateX(Math.PI / 2), std({ color: '#141008', roughness: 0.06 })), hi = new THREE.Mesh(new THREE.SphereGeometry(R * 0.15, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); white.castShadow = true; hi.position.set(R * 0.28, R * 0.38, R * 0.84); iris.scale.setScalar(1.012); pup.scale.setScalar(1.02);
    const lids = [1, -1].map((s) => { const l = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 26, 12, 0, TAU, 0, Math.PI / 2), mat); l.userData.s = s; if (s < 0) l.scale.y = -1; l.castShadow = true; ball.add(l); return l; }); ball.add(white, iris, pup, hi); Object.assign(out, { ball, lids, R }); }
  return out;
}
// how closed: 0 wide open, 1 asleep
export function lid(e, k) { for (const l of e.lids) l.rotation.x = l.userData.s > 0 ? lerp(-1.25, 0.03, k) : lerp(1.15, -0.03, k); }

export function lentaModel() {
  const root = new THREE.Group(), shell = new THREE.Group(), std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o }), r = mulberry32(12); shell.rotation.order = 'YXZ'; root.add(shell);
  const body = bodyMesh(); root.add(body);
  const sm = triplanarMaterial('plaster', 0.42, { vertexColors: true, roughness: 0.5, normalStrength: 0.7 }) || std('#ffffff', { vertexColors: true }), add = (g, m, p = shell) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const pm = painted(triplanarMaterial('plaster', 0.42, { vertexColors: true, roughness: 0.42, normalStrength: 0.8 }) || std('#ffffff', { vertexColors: true })); pm.side = sm.side = THREE.DoubleSide; add(shellGeo(), pm); add(disc(TOP_R + 0.02, TOP_Y, 0, ['#7aa042', '#5c8434'], true, 2), sm); add(disc((a) => ledgeR(((Math.PI - a) % TAU + TAU) % TAU) - 0.5, BASE + 0.02, 0.5, ['#8a6a4a', '#6a4c38'], false, 5), sm);
  // the wall of the last half turn, that closes the garden on the side without a road
  { const g = new THREE.CylinderGeometry(TOP_R + 0.04, TOP_R + 0.2, RISE + 0.1, 90, 14, true), p = g.attributes.position, U = g.attributes.uv, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / (RISE + 0.1), k = 1 + 0.12 * Math.sin(v * Math.PI), n = sx.fbm(p.getX(i), p.getZ(i) + v * 3, 3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); U.setXY(i, U.getX(i) * TAU, v); C.set([clamp((0.24 - v + n * 0.5) * 2.4, 0, 1), 0, 1], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); add(g.translate(0, TOP_Y - RISE / 2 - 0.03, 0), pm); }
  // grass and flowers along the road: tall against the wall, sparse on the edge; none where feet go
  const G = new THREE.Group(); shell.add(G); const spots = (n, f) => { const out = []; for (let i = 0; i < n; i++) { const a = r() * A1, d = f(), q = onLedge(a, d); out.push([q.x, q.y + (d < 0.3 ? 0.08 : 0), q.z, 0.7 + r() * 0.7, r() * 6.28]); } return out; }, blade = bladeMaterial(), top = (n, e = 0.94, m = 0.2) => { const o = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = lerp(m, e, Math.sqrt(r())) * TOP_R; o.push([Math.sin(a) * d, TOP_Y, Math.cos(a) * d, 0.7 + r() * 0.6, r() * 6.28]); } return o; };
  const im = (g, m, l, k = 1) => { const o = instanced(g, m, l, k); o.frustumCulled = false; o.receiveShadow = true; o.userData.noChunk = true; G.add(o); return o; }; im(tuftGeo(), blade, [...spots(430, () => W - 0.12 - r() * 0.32), ...spots(260, () => 0.05 + r() * 0.24), ...top(150)], 1.0);
  for (const [c, h] of [['#ffffff'], ['#ffd84a', '#c86a10'], ['#ff8fb4'], ['#a98af4']]) im(flowerGeo(c, h), blade, [...spots(34, () => (r() < 0.6 ? W - 0.2 - r() * 0.25 : 0.12 + r() * 0.15)), ...top(9)], 0.95);
  // hanging ivy: small bushes flattened on the wall under the road
  const bg = bushGeometries()[0], bm = foliageMaterial(leafTexture('small'), 0.4, 'bush'); for (let i = 0; i < 26; i++) { const a = 0.4 + r() * (A1 - 0.6), R = ledgeR(a) + 0.12, b = new THREE.Mesh(bg, bm); b.position.set(Math.sin(a) * R, ledgeY(a) - 0.25 - r() * 0.5, -Math.cos(a) * R); b.rotation.set(0, -a + Math.PI, 0); const s = 0.3 + r() * 0.3; b.scale.set(s * 1.3, s * (1 + r()), s * 0.45); b.castShadow = true; G.add(b); }
  // the tree on the top
  const K = treeKinds()[1], tree = new THREE.Group(); tree.add(new THREE.Mesh(K.trunk, barkMaterial()), new THREE.Mesh(K.fol, foliageMaterial(mapFor(K.map), 1, 'lenta'))); tree.position.set(-0.75, TOP_Y - 0.05, 0.75); tree.scale.setScalar(0.62); tree.traverse((o) => { if (o.isMesh) o.castShadow = true; }); G.add(tree);
  // little lanterns on crooked posts along the edge
  const wood = std('#5a4030'), gold = std('#caa050', { metalness: 0.6, roughness: 0.4 }), lampM = new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: 0, roughness: 0.4 }), posts = [], caps = [], bulbs = [], lamps = []; for (let i = 0; i < 15; i++) { const a = 0.55 + i * 1.13, q = onLedge(a, 0.1), m = new THREE.Matrix4().makeRotationY(-a).setPosition(q.x, q.y, q.z), t = (g, y, x = 0) => g.translate(x, y, 0).applyMatrix4(m); posts.push(t(new THREE.CylinderGeometry(0.03, 0.045, 1.05, 7), 0.5), t(new THREE.BoxGeometry(0.04, 0.04, 0.3).translate(0, 0, -0.1), 1.0)); caps.push(t(new THREE.ConeGeometry(0.13, 0.12, 6).translate(0, 0, -0.22), 0.93), t(new THREE.CylinderGeometry(0.09, 0.07, 0.04, 6).translate(0, 0, -0.22), 0.66)); bulbs.push(t(new THREE.SphereGeometry(0.085, 10, 8).scale(1, 1.25, 1).translate(0, 0, -0.22), 0.78)); lamps.push(V(0, 0.78, -0.22).applyMatrix4(m)); }
  add(mergeGeometries(posts), wood); add(mergeGeometries(caps), gold); add(mergeGeometries(bulbs), lampM);
  // the doors of the little people, in the wall above the road
  const doors = [4.4, 8.6, 12.4].map((a, i) => doorway(shell, a, ['#4f8a5a', '#b8503a', '#4a6aa8'][i], lampM, wood, gold));
  // head: two eyes on stalks, two feelers, a smile
  const skin = new THREE.MeshStandardMaterial({ color: '#a8916a', roughness: 0.45 }), head = new THREE.Group(); root.add(head); const eyes = [1, -1].map((s) => { const e = stalk(2.35, 0.2, true, skin); e.root.position.set(s * 0.62, 0.62, -0.25); e.s = s; head.add(e.root); return e; }), feelers = [1, -1].map((s) => { const e = stalk(0.72, 0.1, false, skin); e.root.position.set(s * 0.56, -0.02, 0.82); e.s = s; head.add(e.root); return e; });
  { const c = new THREE.CatmullRomCurve3([V(-1.12, 0.02, 0.2), V(-0.86, -0.2, 0.68), V(-0.42, -0.4, 1.02), V(0, -0.46, 1.1), V(0.42, -0.4, 1.02), V(0.86, -0.2, 0.68), V(1.12, 0.02, 0.2)]), m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.032, 8), std('#5a3a34', { roughness: 0.6 })); head.add(m); head.userData.smile = m; }
  root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); noSnow(root);
  return { root, shell, body, head, eyes, feelers, lampM, lamps, doors, tree };
}
function doorway(shell, a, color, lampM, wood, gold) {
  const R = a + TAU > A1 ? TOP_R + 0.28 : ledgeR(a) - W + 0.18, G = new THREE.Group(); G.position.set(Math.sin(a) * (R + 0.14), ledgeY(a), -Math.cos(a) * (R + 0.14)); G.rotation.y = Math.PI - a; shell.add(G); const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), stone = std('#b8ac98'), add = (g, m, x = 0, y = 0, z = 0, p = G) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const arch = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h - w); s.absarc(0, h - w, w, Math.PI, 0, true); s.lineTo(w, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 18 }); };
  add(arch(0.42, 1.12, 0.12), stone, 0, 0, 0.0); const leaf = new THREE.Group(); leaf.position.set(-0.3, 0, 0.13); G.add(leaf); add(arch(0.3, 0.96, 0.05).translate(0.3, 0, 0), std(color, { roughness: 0.6 }), 0, 0, 0, leaf); for (const y of [0.25, 0.62]) add(new THREE.BoxGeometry(0.4, 0.035, 0.02), std('#3a3430', { metalness: 0.6, roughness: 0.5 }), 0.24, y, 0.07, leaf); add(new THREE.SphereGeometry(0.035, 12, 8), gold, 0.5, 0.45, 0.09, leaf); add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16).rotateX(Math.PI / 2), lampM, 0.3, 0.72, 0.065, leaf);
  add(new THREE.BoxGeometry(0.95, 0.07, 0.34), stone, 0, 0.02, 0.24); // the doorstep, with a round window and a pipe that smokes
  add(new THREE.TorusGeometry(0.17, 0.04, 10, 24), stone, 0.82, 0.86, 0.1); add(new THREE.CircleGeometry(0.17, 24), lampM, 0.82, 0.86, 0.1); add(new THREE.BoxGeometry(0.34, 0.025, 0.02), wood, 0.82, 0.86, 0.115); add(new THREE.BoxGeometry(0.025, 0.34, 0.02), wood, 0.82, 0.86, 0.115); add(new THREE.CylinderGeometry(0.06, 0.07, 0.4, 10), stone, -0.62, 1.5, 0.12); add(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10), stone, -0.62, 1.7, 0.12);
  add(new THREE.CircleGeometry(0.29, 20).scale(1, 1.5, 1), new THREE.MeshBasicMaterial({ color: '#2a1608' }), 0, 0.45, 0.125); return { a, G, leaf, open: 0, smoke: V(-0.62, 1.75, 0.12) };
}
// a black thorn, crystal and smoke, that grows out of the road
export function thornModel(seed) {
  const r = mulberry32(seed), G = new THREE.Group(), gs = []; for (let i = 0; i < 9; i++) { const h = i ? 0.5 + r() * 0.9 : 2.1, q = new THREE.ConeGeometry(i ? 0.13 + r() * 0.12 : 0.36, h, 6, 4), p = q.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) / h + 0.5; p.setX(k, p.getX(k) + Math.sin(y * 2.4 + i) * 0.22 * y * h * 0.5); } q.translate(0, h / 2, 0); if (i) q.rotateX(0.5 + r() * 0.5).rotateY(i * 0.785 + r() * 0.4); gs.push(q.toNonIndexed()); }
  const g = mergeGeometries(gs); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ color: '#1c1428', roughness: 0.18, metalness: 0.35, emissive: '#7a28c8', emissiveIntensity: 0.35, flatShading: true }), o = new THREE.Mesh(g, m); o.castShadow = true; G.add(o); G.userData.m = m; return G;
}
// the silver trail: a ribbon along the whole road; only the part she has just left is seen
export function trailMesh(P, half) {
  const n = P.length, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const p = P[i % n]; for (const s of [-1, -0.4, 0.4, 1]) { pos.push(p.x + Math.cos(p.yaw) * s * half, p.h + p.sl * s * half + 0.07, p.z - Math.sin(p.yaw) * s * half); uv.push(i, s); } if (i < n) for (let j = 0; j < 3; j++) { const a = i * 4 + j; idx.push(a, a + 4, a + 1, a + 4, a + 5, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const U = { uS: { value: 0 }, uN: { value: n }, uT: { value: 0 }, uK: { value: 0 }, uDay: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
    fragmentShader: `uniform float uS, uN, uT, uK, uDay; varying vec2 vU; varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
void main(){ float d = mod(uS - vU.x + uN, uN), a = smoothstep(0.0, 6.0, d) * smoothstep(130.0, 50.0, d) * uK; float w = 1.0 - smoothstep(0.72 + 0.12 * sin(vU.x * 0.9), 1.0, abs(vU.y)); vec3 v = normalize(cameraPosition - vP); float f = pow(1.0 - clamp(v.y, 0.0, 1.0), 2.0), b = 0.5 + 0.5 * sin(vU.x * 0.35 + vU.y * 2.0 + v.x * 4.0);
vec3 c = mix(vec3(0.75, 0.95, 0.92), mix(vec3(0.95, 0.8, 1.0), vec3(1.0, 0.95, 0.75), b), 0.6); vec2 g = vP.xz * 5.0, i = floor(g); float s = step(0.93, h(i)) * smoothstep(0.35, 0.05, length(fract(g) - 0.5)) * (0.5 + 0.5 * sin(uT * (2.0 + 3.0 * h(i + 3.0)) + h(i + 9.0) * 6.28));
gl_FragColor = vec4(c * (0.35 + 0.65 * uDay) + s * 1.5, a * w * (0.05 + 0.32 * f + s * 0.7));
#include <colorspace_fragment>
}` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; return { o, U };
}
