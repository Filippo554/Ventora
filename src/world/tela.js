// The White Canvas: a painting whose colours were taken off one at a time, until nothing was left. Everything is still there,
// white on white, and shows only where paint has landed. Paint lives in a volume of half-metre cells around the whole level:
// throwing some fills a ball of cells, a doubt empties them again. Every material here reads that volume; the grass grows out of it.
// Metres; the canvas floats in nothing, and what is not painted can still be walked on.
import * as THREE from 'three';
import { CollisionWorld } from '../engine/collision.js';
import { Particles } from '../engine/particles.js';
import { Forma, noise3 } from '../engine/sdf.js';
import { ATMOS } from '../engine/atmos.js';
import { VLight } from '../engine/vlights.js';
import { clamp, damp, lerp, smoothstep, mulberry32 } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, C = (h) => new THREE.Color(h);
export const HUES = { ocra: '#e8a030', verde: '#3fb552', blu: '#2f8fe0', sole: '#ff7a3c', viola: '#9a5ad8' };
export const BIANCO = '#dcdad4';
// the volume: origin, size in metres, cell
const VO = [-52, -5, -44], VN = [172, 66, 164], VC = 0.5;

// ---------------------------------------------------------------- where things are
const isola = (x, y, z, R, h = 0.7) => [{ t: 'd', p: [x, y - h, z], r: [R, h, R], q: 0.45, k: 0.5 }, { t: 'e', p: [x, y - R * 0.42 - 0.55, z], r: [R * 0.8, R * 0.42, R * 0.8], k: 1 }];
const bump = (x, y, z) => noise3(x * 0.34, y * 0.34, z * 0.34) * 0.16 + noise3(x * 0.9, y * 0.9, z * 0.9) * 0.04;
const cap = (a, b, r, r2 = r, k = 0.4) => ({ t: 'c', a, b, r, r2, k });
export const POSTI = { inizio: [-41, 0, 27], schizzo: [-20, 1, 22], giardino: [3, 1.5, 23], altopiano: [4, 8.5, 3], fonte: [6.5, 8.5, -5.5], conca: [-14, 4, -5], paese: [-36, 7, -8], radura: [9, 9, -29] };
const PIETRE = [[-32.2, 0.35, 25.6, 1.7], [-28.2, 0.7, 23, 1.6]], PILASTRI = [[15.4, 9, 6.4, 1.35], [18.6, 9.5, 2.4, 1.25], [20.2, 9.9, -2.6, 1.25], [20.4, 10, -8.6, 2.6]];
// leaves that open on the cliff, once the seed has met some green
export const FOGLIE = [[2.6, 3.2, 14.8, 1.5], [-1.4, 5, 13.6, 1.5], [2.2, 6.75, 13.3, 1.55]];
export const NINFEE = [[-7.4, 0.4], [-11.4, -2.6], [-15.2, -7], [-19.6, -4.6], [-23, -8]];
export const RAGGI = [[-26.4, 7.5, -17.6], [-21.6, 7.9, -20.4], [-16.6, 8.3, -22.6], [-11.4, 8.6, -24.6], [-6, 8.9, -26.4]];
export const ACQUA = [1.6, 6.75]; // the level of the pond, dry and full
export const CASE = [[-41.5, -14.2, 0.5, 2.6, 2.3, 2.7, '#f0d8a8', '#c8503a'], [-33.6, -16, -0.15, 2.4, 2.1, 2.4, '#e8e4dc', '#3f7ab0'], [-43.6, -4.6, 1.35, 2.3, 2.2, 2.6, '#f4c8b0', '#5a8a4a'], [-34, 0.6, 2.9, 2.5, 2.2, 2.4, '#d8e8e4', '#b8602e']];
export const TORRE = [-45.4, -9.8];

function forme() {
  const I = [], add = (n, P, h, col, rough = bump) => I.push({ n, f: new Forma(P, { rough, pad: 0.4 }), h, col });
  add('inizio', isola(...POSTI.inizio, 7.5), 0.42, 'prato'); PIETRE.forEach((p, i) => add('p' + i, [...isola(p[0], p[1], p[2], p[3], 0.45)], 0.26, 'prato'));
  add('schizzo', [...isola(...POSTI.schizzo, 7.6), { t: 'e', p: [-23, 1.4, 17.4], r: [1.7, 1.5, 1.5], k: 0.5 }, { t: 'e', p: [-24.6, 1.1, 18.6], r: [0.9, 0.9, 0.8], k: 0.4 }], 0.4, 'prato');
  // the bridge: thin, and it does not go straight
  add('ponte', [cap([-13.6, 0.55, 23.2], [-10.4, 0.62, 26.6], 0.85, 0.85, 0.7), cap([-10.4, 0.62, 26.6], [-7.6, 0.85, 26.2], 0.85, 0.85, 0.7), cap([-7.6, 0.85, 26.2], [-4.4, 0.95, 23], 0.85, 0.85, 0.7)], 0.3, 'pietra', (x, y, z) => noise3(x * 1.1, y, z * 1.1) * 0.08);
  add('giardino', [...isola(...POSTI.giardino, 9.2), { t: 'e', p: [9.8, 1.6, 27.4], r: [1.5, 1.3, 1.3], k: 0.4 }], 0.42, 'prato');
  // the cliff, and the high meadow on top of it
  add('altopiano', [...isola(...POSTI.altopiano, 9.4, 1), { t: 'e', p: [4, 2.6, 4], r: [7.8, 5.2, 7], k: 1.4 }, { t: 'e', p: [2.6, 1.2, 10], r: [5, 2.6, 4], k: 1.2 }, { t: 'e', p: [6.8, 9.4, -6.2], r: [2.1, 2.2, 1.7], k: 0.6 }, { t: 'e', p: [8.6, 8.8, -5], r: [1.3, 1.3, 1.2], k: 0.4 }], 0.46, 'prato');
  PILASTRI.forEach((p, i) => add('q' + i, [{ t: 'd', p: [p[0], p[1] - 0.6, p[2]], r: [p[3], 0.6, p[3]], q: 0.3, k: 0.3 }, cap([p[0], p[1] - 0.35 - p[3] * 0.72, p[2]], [p[0] + 0.3, p[1] - 7, p[2] - 0.2], p[3] * 0.72, p[3] * 0.4)], 0.26, 'pietra', (x, y, z) => noise3(x * 1.3, y * 0.8, z * 1.3) * 0.09));
  // the pond: a bowl between the meadow and the village, with a stair on this side for whoever falls in while it is dry
  add('conca', [{ t: 'e', p: [-14, 5.4, -4.4], r: [12.6, 7.4, 10], k: 0.6 }, { t: 'e', p: [-14, 7.9, -4.4], r: [11, 6.6, 8.6], k: 0.5, sub: true }, { t: 'b', p: [-14, 12.6, -4.4], r: [16, 5.5, 14], q: 0.2, k: 0.4, sub: true }, ...[0, 1, 2, 3].map((i) => ({ t: 'd', p: [-9.8 + i * 1.65, 1.5 + i * 1.45, 1.4 - i * 0.12], r: [1.25, 0.9, 1.25], q: 0.25, k: 0.25 }))], 0.42, 'sabbia');
  add('paese', [...isola(...POSTI.paese, 12, 0.9), { t: 'd', p: [-36, 7.02, -8], r: [2.1, 0.5, 2.1], q: 0.15, k: 0.15 }], 0.46, 'selciato', (x, y, z) => noise3(x * 0.34, y * 0.34, z * 0.34) * 0.08);
  add('radura', [...isola(...POSTI.radura, 13.5, 0.9), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + 0.25; return cap([9 + Math.cos(a) * 12.2, 8.6, -29 + Math.sin(a) * 12.2], [9 + Math.cos(a) * 12.5, 10.6 + (i * 7 % 4) * 0.55, -29 + Math.sin(a) * 12.5], 0.75, 0.42, 0.4); }).filter((_, i) => i !== 4)], 0.46, 'viola');
  return I;
}
let CACHE = null;
const PAL = { prato: ['#7fb83f', '#c8d860', '#5a9a44', '#a8743c', '#7a4a5e'], sabbia: ['#e8cf94', '#f4e4b8', '#c8a878', '#b8885a', '#7a5a6a'], pietra: ['#c8bca8', '#e4dcc8', '#9a98a8', '#8a7a88', '#5e5872'], selciato: ['#d8c0a0', '#ecdcc0', '#b89a8a', '#a07058', '#6a4a5e'], viola: ['#8a78c8', '#c89ad8', '#5a68b0', '#7a5078', '#4a3a68'] };
const VIE = [[-41, 27, -32, 25.6], [-28, 23, -20, 22], [-20, 22, -13.6, 23.2], [-4.4, 23, 3, 22], [3, 22, 2.6, 15.5], [2, 9.5, 5, 3], [5, 3, 13, 6], [4, 3, -4, 1], [-25.5, -8, -36, -8], [-36, -8, -28, -16.4], [-3, -27, 9, -29]];
const via = (x, z) => { let d = 9; for (const [a, b, c, e] of VIE) { const dx = c - a, dz = e - b, t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, Math.hypot(x - a - dx * t, z - b - dz * t)); } return d + noise3(x * 0.7, 3, z * 0.7) * 0.35; };
function tinge(g, pal) {
  const [a, b, c, s, s2] = PAL[pal].map(C), P = g.attributes.position, N = g.attributes.normal, A = g.attributes.aAo, O = [], q = new THREE.Color(), w = C('#e6c98c'), cob = C('#a88a7a');
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), up = N.getY(i), n = noise3(x * 0.3, y * 0.3, z * 0.3), m = noise3(x * 0.12 + 7, 2, z * 0.12); q.copy(a).lerp(b, smoothstep(-0.1, 0.6, n)).lerp(c, smoothstep(0.05, 0.6, m) * 0.7); if (pal === 'prato' || pal === 'viola' || pal === 'selciato') q.lerp(pal === 'selciato' ? cob : w, smoothstep(1.05, 0.7, via(x, z)) * (pal === 'selciato' ? 0.6 : 0.92)); const k = smoothstep(0.72, 0.45, up); if (k > 0) q.lerp(new THREE.Color().copy(s).lerp(s2, smoothstep(0.3, -0.7, up) * 0.8 + n * 0.3), k); const o = 0.55 + 0.45 * A.getX(i); O.push(q.r * o, q.g * o, q.b * o); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(O, 3)); return g;
}
const tinta = (g, f) => { const P = g.attributes.position, A = g.attributes.aAo, O = [], q = new THREE.Color(); for (let i = 0; i < P.count; i++) { f(q, P.getX(i), P.getY(i), P.getZ(i)); const o = 0.55 + 0.45 * (A ? A.getX(i) : 1); O.push(q.r * o, q.g * o, q.b * o); } g.setAttribute('color', new THREE.Float32BufferAttribute(O, 3)); return g; };
export { tinta };
// a tree as one would dab it: a trunk and seven strokes of a round brush
const albero = (seed, h, a, b) => { const r = mulberry32(seed), P = [cap([0, -0.4, 0], [0.15 * (r() - 0.5), h * 0.62, 0], 0.24, 0.13, 0.2), cap([0, h * 0.4, 0], [0.7, h * 0.62, 0.2], 0.1, 0.06, 0.15)]; for (let i = 0; i < 7; i++) { const t = i * 2.4, q = i ? 0.8 + r() * 0.35 : 0; P.push({ t: 'e', p: [Math.sin(t) * q, h * (0.72 + (i % 3) * 0.1) + (i ? 0 : 0.5), Math.cos(t) * q], r: [0.95 + r() * 0.3, 0.8 + r() * 0.25, 0.95 + r() * 0.3], k: 0.35 }); } const ca = C(a), cb = C(b), tr = C('#8a5a3a'); return tinta(new Forma(P, { rough: (x, y, z) => (y > h * 0.55 ? noise3(x * 2.4, y * 2.4, z * 2.4) * 0.14 : 0), pad: 0.2 }).mesh(0.2, { ao: 0.6 }), (q, x, y, z) => (Math.hypot(x, z) < 0.34 && y < h * 0.6 ? q.copy(tr) : q.copy(ca).lerp(cb, clamp((y - h * 0.6) / (h * 0.5) + noise3(x * 1.7, y * 1.7, z * 1.7) * 0.5, 0, 1)))); };
const DOVE = [[-46, 30.4, 0], [-37.4, 32, 1], [-45.6, 22.6, 2], [-15.8, 17.6, 1], [-21, 28, 0], [-1.8, 28.4, 3], [6, 30, 1], [10.4, 20, 0], [-2.8, 7.6, 2], [10.6, -1, 0], [-1.8, -2.6, 1], [11, 9.4, 3], [-28.2, -0.8, 2], [-45.8, -10.4, 0], [-39.6, 2.2, 3], [-29.4, -12.6, 1]];

// ---------------------------------------------------------------- the paint in every material
const FUNZ = `
uniform highp sampler3D uPv; uniform sampler2D uPn; uniform vec4 uTut; uniform vec3 uArin; uniform vec4 uMac[12]; uniform vec3 uTin[12]; uniform float uTt; varying vec3 vWp;
const vec3 PO = vec3(${VO.map((v) => v.toFixed(1)).join(', ')}); const vec3 PS = vec3(${VN.map((v) => (v * VC).toFixed(1)).join(', ')});
float vernice(vec3 p, vec3 n, out float orlo) {
  vec3 w = pow(abs(n) + 0.001, vec3(4.0)); w /= w.x + w.y + w.z; vec2 s = vec2(0.0);
  float a = texture2D(uPn, p.zy * 0.13).r * w.x + texture2D(uPn, p.xz * 0.13).r * w.y + texture2D(uPn, p.xy * 0.13).r * w.z, b = texture2D(uPn, p.zy * 0.71).r * w.x + texture2D(uPn, p.xz * 0.71).r * w.y + texture2D(uPn, p.xy * 0.71).r * w.z;
  float m = texture(uPv, (p - PO) / PS).r, g = m + (a - 0.45) * 0.42 * step(0.02, m) + (b - 0.45) * 0.30 * step(0.02, m);
  float t = uTut.w - distance(p, uTut.xyz) + (a - 0.45) * 7.0 + (b - 0.45) * 2.0; g = max(g, 0.5 + t * 0.4); orlo = smoothstep(0.86, 0.52, g); return smoothstep(0.485, 0.515, g); }
vec3 tinte(vec3 p) { vec3 c = vec3(0.0); float s = 0.0001; for (int i = 0; i < 12; i++) { float d = distance(p, uMac[i].xyz) / max(uMac[i].w, 0.01), k = pow(max(1.35 - d, 0.0), 3.0); c += uTin[i] * k; s += k; } return mix(vec3(0.83, 0.42, 0.09), c / s, clamp(s * 60.0, 0.0, 1.0)); }`;
const FINE = `
{ vec3 gn = normalize(cross(dFdx(vWp), dFdy(vWp))); vec3 wn = inverseTransformDirection(normal, viewMatrix); float orlo; float k = vernice(vWp, wn, orlo);
  float gr = texture2D(uPn, vWp.xz * 0.9 + vWp.y * 0.7).r * 0.6 + texture2D(uPn, vWp.zy * 2.7 + vWp.x).r * 0.4; vec3 bi = uBia * (0.955 + 0.07 * gr);
  // a pencil, near the feet of whoever looks: the outline of things, and the shadow that says where one will land
  float dn = distance(vWp, uArin), nv = abs(dot(normalize(vViewPosition), normal)), ma = smoothstep(0.42, 0.05, nv + (gr - 0.5) * 0.35) * smoothstep(11.0, 3.0, dn); bi *= 1.0 - 0.34 * ma; float so = smoothstep(0.62, 0.12, length(vWp.xz - uArin.xz)) * step(vWp.y, uArin.y + 0.35) * smoothstep(9.0, 0.5, uArin.y - vWp.y) * smoothstep(0.2, 0.6, wn.y); bi *= 1.0 - 0.26 * so;
  vec3 ve = tinte(vWp); outgoingLight = mix(outgoingLight, ve * (0.35 + 0.95 * dot(outgoingLight, vec3(0.33))) + ve * 0.25, orlo * k * 0.85 * (1.0 - smoothstep(0.0, 4.0, uTut.w - distance(vWp, uTut.xyz)))); outgoingLight = mix(bi, outgoingLight, k); }
#include <opaque_fragment>`;
// o.erba: the blade is as tall as the paint under it
export function dipinto(m, U, o = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;${o.erba ? '\nuniform highp sampler3D uPv; uniform vec4 uTut; uniform float uTt;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>${o.erba ? `\n{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float m = texture(uPv, (ip - vec3(${VO.map((v) => v.toFixed(1)).join(', ')})) / vec3(${VN.map((v) => (v * VC).toFixed(1)).join(', ')})).r; m = max(m, (uTut.w - distance(ip, uTut.xyz)) * 0.4); float q = smoothstep(0.5, 0.85, m); transformed *= q; transformed.x += sin(uTt * 1.6 + ip.x * 0.8 + ip.z * 0.5) * 0.16 * max(position.y, 0.0) * q; }` : ''}`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n{ vec4 wq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wq = instanceMatrix * wq;\n#endif\n vWp = (modelMatrix * wq).xyz; }');
    if (o.vela) s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ float vq = length(vViewPosition); if (vq < 4.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > smoothstep(1.8, 4.0, vq)) discard; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uBia;${FUNZ}`).replace('#include <color_fragment>', '#include <color_fragment>\n{ float t1 = texture2D(uPn, vWp.xz * vec2(0.55, 0.16) + vWp.y * 0.31).r, t2 = texture2D(uPn, vWp.zx * vec2(1.3, 0.3) + vWp.y * 0.6).r; diffuseColor.rgb *= 0.74 + 0.62 * mix(t1, t2, 0.45); }').replace('#include <opaque_fragment>', o.erba ? '#include <opaque_fragment>' : FINE);
  }; m.customProgramCacheKey = () => 'tela' + (o.erba ? 'e' : '') + (o.k || ''); m.defines = { ...m.defines, NOSNOW: '' }; return m;
}

export class TelaLevel {
  constructor(game) {
    const g = this.game = game, S = this.scene = new THREE.Scene(); this.name = 'tela'; this.entities = []; this.particles = new Particles(S); this.dustColor = '#ffffff'; this.stepFreq = 900; this.killY = -9; this.t = 0; this.salto = true; this.mapSize = 60; this.pads = []; this.sens = []; this.fiotti = []; this.casts = []; this.nM = 0; this.acqY = ACQUA[0]; this.pittura = true;
    S.background = C(BIANCO); S.fog = new THREE.Fog(BIANCO, 46, 150); this.M = new Uint8Array(VN[0] * VN[1] * VN[2]); const T = this.tex3 = new THREE.Data3DTexture(this.M, ...VN); T.format = THREE.RedFormat; T.type = THREE.UnsignedByteType; T.minFilter = T.magFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true;
    this.U = { uPv: { value: T }, uPn: ATMOS.uCloudTex, uTut: { value: new THREE.Vector4(0, 0, 0, -99) }, uArin: { value: V() }, uBia: { value: C(BIANCO) }, uMac: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, -999, 0, 0.01)) }, uTin: { value: Array.from({ length: 12 }, () => C(HUES.ocra)) }, uTt: { value: 0 } };
    this.collision = new CollisionWorld(8); this.collision.ground = () => -1e8; this.collision.movers = [this]; S.userData.free = () => T.dispose();
    CACHE ||= forme().map((q) => ({ ...q, g: tinge(q.f.mesh(q.h, { ao: 0.9 }), q.col) })); this.mat = this.dip({ vertexColors: true, roughness: 0.92 }); this.F = CACHE; for (const q of CACHE) { const m = new THREE.Mesh(q.g, this.mat); m.castShadow = m.receiveShadow = true; S.add(m); }
    this.luci(); this.cielo(); this.boschi(); this.erba(); this.case(); this.stagno(); this.rilievo();
  }
  get indoor() { return true; } get outdoors() { return false; } get title() { return 'La Tela Bianca'; } get subtitle() { return 'C\'era un quadro, qui'; } get music() { return 'tela'; } get gravita() { return 26; }
  surfaceAt() { return 'grass'; } isUnsafe() { return false; } isBlocked() { return false; } cutGrassAt() {} fires() { return []; } add(o) { this.entities.push(o); if (o.obj) this.scene.add(o.obj); return o; } playerSpawn() { return { x: POSTI.inizio[0], y: 0.3, z: POSTI.inizio[2], yaw: PI / 2 }; }
  dip(o, k = {}) { return dipinto(new THREE.MeshStandardMaterial(o), this.U, k); }

  // ---------------------------------------------------------------- putting colour on, and taking it off
  // hue null: a doubt. Nothing is instant: a ball of paint spreads for a quarter of a second
  macchia(p, r, hue = 'ocra', T = 0.26) { this.fiotti.push({ x: p.x, y: p.y, z: p.z, r, t: 0, T, k: hue ? 1 : -1, r0: 0 }); if (hue && r > 0.9) { const i = this.nM++ % 12; this.U.uMac.value[i].set(p.x, p.y, p.z, r); this.U.uTin.value[i].set(HUES[hue] || hue); } }
  palla(x, y, z, r, k) {
    const M = this.M, [X, Y, Z] = VN, s = 1.1, R = r + s, i0 = Math.max(0, Math.floor((x - R - VO[0]) / VC)), i1 = Math.min(X - 1, Math.ceil((x + R - VO[0]) / VC)), j0 = Math.max(0, Math.floor((y - R - VO[1]) / VC)), j1 = Math.min(Y - 1, Math.ceil((y + R - VO[1]) / VC)), l0 = Math.max(0, Math.floor((z - R - VO[2]) / VC)), l1 = Math.min(Z - 1, Math.ceil((z + R - VO[2]) / VC));
    for (let l = l0; l <= l1; l++) for (let j = j0; j <= j1; j++) { let q = (l * Y + j) * X + i0; const dy = (j + 0.5) * VC + VO[1] - y, dz = (l + 0.5) * VC + VO[2] - z, e = dy * dy + dz * dz; if (e > R * R) continue; for (let i = i0; i <= i1; i++, q++) { const dx = (i + 0.5) * VC + VO[0] - x, d = Math.sqrt(dx * dx + e); if (d > R) continue; const v = clamp(0.5 + (r - d) / (2 * s), 0, 1) * 255; if (k > 0) { if (v > M[q]) M[q] = v; } else if (255 - v < M[q]) M[q] = 255 - v; } } this.sporca = true;
  }
  copre(p) { const i = Math.floor((p.x - VO[0]) / VC), j = Math.floor((p.y - VO[1]) / VC), l = Math.floor((p.z - VO[2]) / VC); if (i < 0 || j < 0 || l < 0 || i >= VN[0] || j >= VN[1] || l >= VN[2]) return 0; return this.M[(l * VN[1] + j) * VN[0] + i] / 255; }

  // ---------------------------------------------------------------- floors and walls: every island is a shape
  dist(x, y, z) { let d = 1e9, N = null; for (const q of this.F) { const s = q.f.sphere, far = Math.hypot(s.center.x - x, s.center.y - y, s.center.z - z) - s.radius; if (far > Math.min(d, 6)) continue; const e = q.f.at(x, y, z); if (e < d) { d = e; N = q; } } this.dN = N; return d; }
  cast(x, y, z, dx, dy, dz, max) { let t = max, hit = -1; for (const q of this.F) { const s = q.f.sphere, cx = s.center.x - x, cy = s.center.y - y, cz = s.center.z - z, al = cx * dx + cy * dy + cz * dz, R = s.radius; if (al < -R || al - R > t || cx * cx + cy * cy + cz * cz - al * al > R * R) continue; const s0 = Math.max(0, al - R), h = q.f.cast(x + dx * s0, y + dy * s0, z + dz * s0, dx, dy, dz, t - s0); if (h >= 0 && h + s0 < t) hit = t = h + s0; } return hit; }
  top(x, z, lim) { let h = -1e9; for (const p of this.pads) if (p.on && p.y <= lim && Math.hypot(x - p.x, z - p.z) < p.r && p.y > h) h = p.y; if (lim < -20 || this.dist(x, lim, z) < 0) return h; const t = this.cast(x, lim, z, 0, -1, 0, 40); return t >= 0 ? Math.max(h, lim - t) : h; }
  push(x, z, r, y) { const n = this._n ||= V(); let hit = false; for (let i = 0; i < 3; i++) { let moved = false; for (const h of [0.75, 1.4]) { const d = this.dist(x, y + h, z); if (d < r - 0.01) { this.dN.f.out(x, y + h, z, n); const l = Math.hypot(n.x, n.z); if (l < 0.15) continue; const s = Math.min(0.5, (r - d) / Math.max(l, 0.35)); x += n.x / l * s; z += n.z / l * s; moved = hit = true; } } if (!moved) break; } return hit ? { x, z } : null; }
  ray(a0, b) { const a = V(a0.x, a0.y, a0.z), q = this.dist(a.x, a.y, a.z); if (q < 0.4 && this.dN) a.addScaledVector(this.dN.f.out(a.x, a.y, a.z, V()), 0.4 - q); const d = V().subVectors(b, a), l = d.length(); if (l < 0.01) return 1; d.divideScalar(l); const h = this.cast(a.x, a.y, a.z, d.x, d.y, d.z, l + 0.4); return h >= 0 ? clamp((h - 0.3) / l, 0.02, 1) : 1; }

  // ---------------------------------------------------------------- light, sky
  luci() {
    const Q = this.game.settings.quality; this.hemi = new THREE.HemisphereLight('#dcecff', '#c8a890', 1.5); const k = this.key = new THREE.DirectionalLight('#fff0d0', 3), s = { bassa: 1024, media: 2048, alta: 2048, ultra: 4096 }[Q] || 2048; this.sunD = V(-0.5, 0.72, 0.42).normalize(); k.castShadow = true; k.shadow.mapSize.set(s, s); const c = k.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 130; k.shadow.bias = -0.0005; k.shadow.normalBias = 0.05; k.shadow.radius = 3; this.texel = 52 / s; this.scene.add(this.hemi, k, k.target); this.sx = V().crossVectors(V(0, 1, 0), this.sunD).normalize(); this.sy = V().crossVectors(this.sunD, this.sx).normalize();
  }
  // the sky is canvas too: uSky of it has been painted
  cielo() {
    this.Us = { uSky: { value: 0 }, uSole: { value: 0 }, uPn: ATMOS.uCloudTex, uBia: this.U.uBia, uTt: this.U.uTt, uSun: { value: this.sunD } };
    const m = this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.Us, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }', fragmentShader: `varying vec3 vD; uniform float uSky, uSole, uTt; uniform sampler2D uPn; uniform vec3 uBia, uSun;
      float N(vec2 p) { return texture2D(uPn, p).r; }
      void main(){ vec3 d = normalize(vD); float az = atan(d.x, d.z), el = d.y; vec2 p = d.xz / (0.35 + abs(d.y)); float sw = N(p * 0.05 + 0.1) * 6.283; vec2 fl = vec2(cos(sw), sin(sw)); float s1 = N(p * 0.16 + fl * 0.05 + uTt * 0.0007), s2 = N(p * 0.55 + fl * 0.09), s3 = N(vec2(az * 1.9, el * 9.0));
        vec3 c = mix(vec3(0.22, 0.55, 0.78), vec3(0.03, 0.16, 0.50), smoothstep(-0.05, 0.75, el + (s2 - 0.5) * 0.35)); c = mix(c, vec3(0.93, 0.50, 0.24), smoothstep(0.13, -0.12, el + (s3 - 0.5) * 0.16) * 0.75); float cl = smoothstep(0.55, 0.64, s1 + (s2 - 0.5) * 0.45); c = mix(c, mix(vec3(0.52, 0.50, 0.70), vec3(0.95, 0.90, 0.80), smoothstep(0.3, 0.75, s2 + el * 0.2)), cl * 0.9); c *= 0.86 + 0.3 * s2;
        float a = acos(clamp(dot(d, uSun), -1.0, 1.0)), ri = a * 26.0 + (s2 - 0.5) * 2.4; vec3 su = mix(vec3(1.0, 0.62, 0.16), vec3(1.0, 0.92, 0.55), 0.5 + 0.5 * sin(ri * 3.0)); c = mix(c, su, uSole * smoothstep(0.46, 0.10, a + (s2 - 0.5) * 0.12)); c = mix(c, vec3(1.0, 0.98, 0.86) * 1.5, uSole * smoothstep(0.135, 0.125, a + (s2 - 0.5) * 0.01));
        // painted in patches, from the sun outwards
        float ma = uSky * 1.75 - 0.22 - a * 0.30 + (N(p * 0.045 + 0.37) - 0.5) * 1.05 + (s2 - 0.5) * 0.28, k = smoothstep(-0.012, 0.012, ma), or = smoothstep(0.10, 0.0, ma); c = mix(c, vec3(0.24, 0.52, 0.86), or * 0.6); vec3 bi = uBia * (0.955 + 0.07 * s2); gl_FragColor = vec4(mix(bi, c, k), 1.0); }` })); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }

  // ---------------------------------------------------------------- what stands on it
  boschi() {
    const vm = this.dip({ vertexColors: true, roughness: 0.92 }, { vela: true, k: 'v' }), G = CACHE.alb ||= [albero(3, 3.4, '#4f9a3c', '#c8d850'), albero(8, 4.2, '#2f8060', '#8ac878'), albero(14, 3, '#d8622e', '#f8c040'), albero(21, 3.6, '#c84a7a', '#ffc0c8')], n = [0, 0, 0, 0], M = G.map((g) => { const m = new THREE.InstancedMesh(g, vm, DOVE.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m; }), O = new THREE.Object3D(), r = mulberry32(5);
    for (const [x, z, t] of DOVE) { const y = this.top(x, z, 13); if (y < -50) continue; const s = 0.85 + r() * 0.4; O.position.set(x, y, z); O.rotation.y = r() * TAU; O.scale.setScalar(s); O.updateMatrix(); M[t].setMatrixAt(n[t]++, O.matrix); this.collision.addCircle(x, z, 0.34 * s, y - 1, y + 3 * s); } M.forEach((m, i) => (m.count = n[i]));
  }
  erba() {
    const Q = { bassa: 0.35, media: 0.7, alta: 1, ultra: 1.5 }[this.game.settings.quality] || 1, r = mulberry32(17), P = [], K = [], N = []; for (let j = 0; j < 6; j++) { const a = j * 1.05, l = 0.26 + (j % 3) * 0.1, bx = Math.sin(a * 1.7) * 0.14, bz = Math.cos(a * 1.7) * 0.14; let p0 = null; for (let i = 0; i <= 3; i++) { const t = i / 3, w = 0.03 * (1 - t * t) + 0.003, c = t * t * 0.17, y = l * t, L = [bx + Math.sin(a) * c - Math.cos(a) * w, y, bz + Math.cos(a) * c + Math.sin(a) * w], R = [bx + Math.sin(a) * c + Math.cos(a) * w, y, bz + Math.cos(a) * c - Math.sin(a) * w], v = 0.5 + t * 0.8; if (p0) { P.push(...p0[0], ...p0[1], ...L, ...p0[1], ...R, ...L); for (const q of [p0[2], p0[2], v, p0[2], v, v]) { K.push(q, q, q); N.push(0, 1, 0); } } p0 = [L, R, v]; } }
    const mk = (P2, K2, N2) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K2, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); return g; }, Fp = [], Fc = [], Fn = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + 0.9; Fp.push(0, 0.4, 0, Math.sin(a) * 0.14, 0.45, Math.cos(a) * 0.14, Math.sin(b) * 0.14, 0.45, Math.cos(b) * 0.14); Fc.push(1, 0.8, 0.2, 1, 1, 1, 1, 1, 1); Fn.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } Fp.push(-0.014, 0, 0, 0.014, 0, 0, 0, 0.4, 0); Fc.push(0.1, 0.35, 0.08, 0.1, 0.35, 0.08, 0.1, 0.35, 0.08); Fn.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    const m = this.dip({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }, { erba: true }), O = new THREE.Object3D(), n = Math.round(9000 * Q), E = new THREE.InstancedMesh(mk(P, K, N), m, n), Fi = new THREE.InstancedMesh(mk(Fp, Fc, Fn), m, Math.round(n / 7)), dove = [['inizio', 7.2, 1], ['schizzo', 7.3, 1], ['giardino', 8.9, 1.6], ['altopiano', 9, 1.5], ['radura', 11.4, 1.7], ['paese', 11.6, 0.6]], q = new THREE.Color(); let i = 0, j = 0;
    for (let t = 0; t < n * 6 && i < n; t++) { const [k, R, w] = dove[Math.floor(r() * dove.length)]; if (r() * 1.7 > w) continue; const c = POSTI[k], a = r() * TAU, d = Math.sqrt(r()) * R, x = c[0] + Math.cos(a) * d, z = c[2] + Math.sin(a) * d; if (via(x, z) < 0.95 || (k === 'paese' && d < 7.5)) continue; const y = this.top(x, z, c[1] + 1.6); if (Math.abs(y - c[1]) > 0.7) continue; O.position.set(x, y - 0.03, z); O.rotation.y = r() * TAU; O.scale.setScalar(0.8 + r() * 0.9); O.updateMatrix(); E.setMatrixAt(i, O.matrix); q.set(k === 'radura' ? ['#7a6ac0', '#a888d8', '#5a70b8'][i % 3] : ['#6fae38', '#9cc84a', '#4f9444', '#c0d050'][i % 4]).multiplyScalar(1.1); E.setColorAt(i++, q); if (j < Fi.count && r() < 0.2) { O.scale.setScalar(0.8 + r() * 0.7); O.updateMatrix(); Fi.setMatrixAt(j, O.matrix); Fi.setColorAt(j++, q.set(['#ffffff', '#ffd040', '#ff6a5a', '#7ab0ff', '#f0a0e0'][Math.floor(r() * 5)])); } } E.count = i; Fi.count = j; for (const o of [E, Fi]) { o.frustumCulled = false; o.receiveShadow = true; this.scene.add(o); }
  }
  case() {
    const add = (g, c, x, y, z, ry = 0, o = {}) => { const n = g.attributes.position.count, q = C(c), K = new Float32Array(n * 3); for (let i = 0; i < n; i++) K.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); const m = new THREE.Mesh(g, o.m || this.mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; this.scene.add(m); return m; }, tetto = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d * 2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }).translate(0, 0, -d); }; this.lanterne = [];
    const Y = POSTI.paese[1], lan = (x, y, z) => { const m = this.dip({ vertexColors: true, color: '#ffffff', emissive: '#ffb040', emissiveIntensity: 0, roughness: 0.4 }, { k: 'l' }), o = add(new THREE.OctahedronGeometry(0.42, 1).scale(1, 1.25, 1), '#ffd070', x, y, z, 0, { m }), l = new VLight('#ffb850', 0, 12, 1.5); l.position.set(x, y, z); this.scene.add(l); add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), '#5a4a5a', x, y + 0.7, z); this.lanterne.push({ m, o, l, p: V(x, y, z), k: 0, on: false }); };
    for (const [x, z, ry, w, h, d, a, b] of CASE) { const f = (u, v) => [x + Math.cos(ry) * u + Math.sin(ry) * v, z - Math.sin(ry) * u + Math.cos(ry) * v]; add(new THREE.BoxGeometry(w * 2, h * 2 + 0.6, d * 2, 2, 2, 2), a, x, Y + h - 0.3, z, ry); add(tetto(w + 0.45, 2.3, d + 0.4), b, x, Y + h * 2, z, ry); const [px, pz] = f(-0.7, d + 0.04); add(new THREE.BoxGeometry(1, 1.9, 0.12), '#7a4a34', px, Y + 0.95, pz, ry); for (const [u, v] of [[1, 1.7], [1, 3.4], [-0.9, 3.4]]) { const [qx, qz] = f(u, d + 0.03); add(new THREE.BoxGeometry(0.8, 0.9, 0.1), '#7fb8d8', qx, Y + v, qz, ry); } const [cx, cz] = f(w * 0.5, -d * 0.4); add(new THREE.BoxGeometry(0.6, 1.9, 0.6), '#b8806a', cx, Y + h * 2 + 1.5, cz, ry); this.collision.addBox(x, z, w, d, ry, Y - 1, Y + h * 2 + 1.2, { cam: true }); const [lx, lz] = f(0.1, d + 0.75); lan(lx, Y + 2.7, lz); }
    { const [x, z] = TORRE; add(new THREE.CylinderGeometry(1.35, 1.6, 9.4, 12, 3), '#e4d0b0', x, Y + 4.4, z); add(new THREE.ConeGeometry(1.95, 3.2, 12), '#8a5aa8', x, Y + 10.6, z); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(1.5 - i * 0.06, 0.1, 8, 24).rotateX(PI / 2), '#b89a7a', x, Y + 2.6 + i * 3, z); this.collision.addCircle(x, z, 1.6, Y - 1, Y + 9, { cam: true }); lan(x + 1.75, Y + 7.4, z + 0.9); }
    this.collision.addCircle(-36, -8, 0.9, Y - 1, Y + 1.5); add(new THREE.CylinderGeometry(0.35, 0.6, 1.1, 10), '#c8b8a8', -36, Y + 0.9, -8);
  }
  // the pond: strokes of blue that come up from the bottom
  stagno() {
    const m = this.acqM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...this.Us, uK: { value: 0 }, uH: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: `varying vec3 vP; uniform float uK, uTt; uniform sampler2D uPn; void main(){ float a = texture2D(uPn, vP.xz * vec2(0.045, 0.16) + vec2(uTt * 0.010, uTt * 0.004)).r, b = texture2D(uPn, vP.xz * vec2(0.11, 0.42) - vec2(uTt * 0.016, 0.0)).r, s = a * 0.6 + b * 0.4; vec3 c = mix(vec3(0.05, 0.26, 0.52), vec3(0.20, 0.62, 0.76), smoothstep(0.3, 0.62, s)); c = mix(c, vec3(0.86, 0.95, 0.92), smoothstep(0.60, 0.66, s)); c = mix(c, vec3(0.32, 0.30, 0.66), smoothstep(0.40, 0.32, b) * 0.6); gl_FragColor = vec4(c, uK * 0.93); }` });
    const w = this.acq = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-PI / 2), m); w.position.set(-14, this.acqY, -4.4); w.renderOrder = 3; w.visible = false; this.scene.add(w); const c = this.casc = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1, 6, 12), m); c.visible = false; c.renderOrder = 3; this.scene.add(c);
    const lg = tinta(new Forma([{ t: 'd', p: [0, 0, 0], r: [1.75, 0.16, 1.75], q: 0.12, k: 0.1 }, { t: 'b', p: [0, 0, 1.4], r: [0.16, 0.6, 0.9], q: 0.05, k: 0.1, sub: true }], { pad: 0.05 }).mesh(0.13, { ao: 0.2 }), (q, x, y, z) => q.set('#4fa050').lerp(C('#b8d860'), 0.5 + 0.5 * Math.sin(Math.atan2(x, z) * 12))); this.ninfee = NINFEE.map(([x, z], i) => { const o = new THREE.Mesh(lg, this.mat); o.position.set(x, ACQUA[0], z); o.rotation.y = i * 1.7; o.castShadow = o.receiveShadow = true; o.visible = false; this.scene.add(o); const p = { x, y: ACQUA[0], z, r: 1.7, on: false }; this.pads.push(p); return { o, p, i }; });
  }
  acquaA(dt, on) { this.acqK = damp(this.acqK || 0, on ? 1 : 0, 0.75, dt); const y = this.acqY = lerp(ACQUA[0], ACQUA[1], this.acqK), dy = clamp((y - 1.3) / 6.6, 0, 1), k = Math.sqrt(1 - (1 - dy) ** 2); this.acq.visible = this.acqK > 0.01; this.acq.position.y = y; this.acq.scale.set(11.2 * Math.max(0.3, k), 1, 8.8 * Math.max(0.3, k)); this.acqM.uniforms.uK.value = smoothstep(0, 0.12, this.acqK); for (const q of this.ninfee) { q.o.visible = this.acqK > 0.02; q.p.on = this.acqK > 0.3; q.p.y = y + 0.14 + Math.sin(this.t * 0.9 + q.i) * 0.05; q.o.position.y = q.p.y - 0.14; q.o.rotation.z = Math.sin(this.t * 0.8 + q.i * 2) * 0.03; } }
  bagnato(x, z, y) { return this.acqK > 0.5 && y < this.acqY - 0.35 && Math.hypot((x + 14) / 11.6, (z + 4.4) / 9.2) < 1; }

  update(dt) {
    const g = this.game, p = g.player.pos, k = this.key; this.t += dt; this.killY = g.player.lastSafe.y - 8.5; this.U.uTt.value = this.t; this.U.uArin.value.copy(p); this.dome.position.copy(g.camera.position);
    const u = p.dot(this.sx), v = p.dot(this.sy), T = this.texel; k.target.position.copy(p).addScaledVector(this.sx, Math.round(u / T) * T - u).addScaledVector(this.sy, Math.round(v / T) * T - v); k.position.copy(k.target.position).addScaledVector(this.sunD, 65);
    if (this.fiotti.length) { for (const f of this.fiotti) { f.t += dt; const q = Math.min(1, f.t / f.T), r = f.r * (1 - (1 - q) ** 3); this.palla(f.x, f.y, f.z, r, f.k); } this.fiotti = this.fiotti.filter((f) => f.t < f.T); } if (this.sporca) { this.sporca = false; this.tex3.needsUpdate = true; }
    for (const l of this.lanterne) { l.k = damp(l.k, l.on ? 1 : 0, 3, dt); l.m.emissiveIntensity = l.k * (2.2 + 0.25 * Math.sin(this.t * 3 + l.p.x)); l.l.intensity = l.k * 7; l.o.rotation.y = this.t * 0.6; }
    this.particles.update(dt);
  }
  drawMap(c, sc, p) { c.save(); c.translate(-p.pos.x * sc, -p.pos.z * sc); c.fillStyle = '#eeece6'; c.fillRect((p.pos.x - 200) * sc, (p.pos.z - 200) * sc, 400 * sc, 400 * sc); const n = 26, w = VN[0] * VC / 60; void n; for (let i = 0; i < 60; i++) for (let j = 0; j < 58; j++) { const x = VO[0] + (i + 0.5) * w, z = VO[2] + (j + 0.5) * w, m = this.mappa?.[j * 60 + i]; if (!m) continue; c.fillStyle = m; c.fillRect((x - w / 2) * sc, (z - w / 2) * sc, w * sc + 0.6, w * sc + 0.6); } c.restore(); }
  // the map shows only what has been painted; it is looked over again now and then
  rilievo() { const w = VN[0] * VC / 60, A = this.quote ||= Array.from({ length: 60 * 58 }, (_, i) => { const x = VO[0] + (i % 60 + 0.5) * w, z = VO[2] + (Math.floor(i / 60) + 0.5) * w, y = this.top(x, z, 13.5); return y < -50 ? null : { y, n: this.F.find((q) => q.f.at(x, y - 0.05, z) < 0.05)?.col || 'prato' }; }), p = V(); this.mappa = A.map((a, i) => { if (!a) return null; p.set(VO[0] + (i % 60 + 0.5) * w, a.y, VO[2] + (Math.floor(i / 60) + 0.5) * w); return this.copre(p) > 0.5 || this.U.uTut.value.w > 90 ? PAL[a.n][0] : null; }); }
  // painted, it can be seen from one end to the other
  nebbia(k) { const F = this.scene.fog; F.color.set(BIANCO).lerp(this._cf ||= C('#8fc0e0'), k); F.near = lerp(46, 80, k); F.far = lerp(150, 420, k); this.scene.background.copy(F.color); }
  mapMarkers() { return this.game.tela ? this.game.tela.marks() : []; }
}
