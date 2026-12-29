// Crinale, the hill that got up and walked: a giant of stone made of six pieces (body, two upper arms, two forearms, two
// hands, head), each one a melted shape of its own (engine/sdf.js) that hangs from the one before. He looks towards +z.
// The same shapes are the floor Arin walks on and the wall Arin climbs, in the frame of each piece, while the pieces move.
import * as THREE from 'three';
import { Forma, noise3 } from '../engine/sdf.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { ATMOS, noSnow } from '../engine/atmos.js';
import { clamp, damp, lerp, smoothstep, mulberry32 } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, PI = Math.PI;
const e = (x, y, z, a, b, c, k = 2.5, o) => ({ t: 'e', p: [x, y, z], r: [a, b, c], k, ...o }), b = (x, y, z, a, d, c, q = 1, k = 1.4, o) => ({ t: 'b', p: [x, y, z], r: [a, d, c], q, k, ...o }), c = (a, d, r, r2 = r, k = 1.5, o) => ({ t: 'c', a, b: d, r, r2, k, ...o }), no = (q) => ({ ...q, sub: true });
// layers of old rock, cracks between them, and lumps
const rough = (s) => (x, y, z) => { const l = y * 0.62 + noise3(x * 0.11 + s, y * 0.1, z * 0.11) * 2.2, f = l - Math.floor(l), t = (f < 0.72 ? f / 0.72 : (1 - f) / 0.28), cr = Math.abs(noise3(x * 0.2, y * 0.13 + s, z * 0.2)); return -0.3 * t + 0.16 + noise3(x * 0.34 + s, y * 0.34, z * 0.34) * 0.34 + (cr < 0.09 ? (1 - cr / 0.09) * 0.4 : 0) + noise3(x * 1.1, y * 1.1, z * 1.1 + s) * 0.07; };

const TRUNK = [e(0, 5, 0, 13, 16, 10), e(0, -9, 0, 15.5, 15, 12, 5), e(0, 21, 1, 16, 12, 10.5, 5), b(0, 28.4, -0.5, 17, 3.9, 6.6, 3.4, 4), e(0, 31.5, -1.2, 9, 5, 6, 3.5), b(-7.4, 22.5, -8.6, 5, 5.6, 2.4, 1.6, 2.4, { rot: [0.12, 0.2, 0.1] }), b(7.4, 22.5, -8.6, 5, 5.6, 2.4, 1.6, 2.4, { rot: [0.12, -0.2, -0.1] }), e(-6.4, 21.5, 8.6, 6, 5, 3.4, 2), e(6.4, 21.5, 8.6, 6, 5, 3.4, 2),
  // ledges to rest on, down the back and across the belly
  b(-0.5, 8.6, -10.6, 5.2, 1.0, 2.5, 0.8, 1.2, { rot: [0, 0.1, 0.03] }), b(-7.2, 14.4, -10.0, 3.4, 0.9, 2.2, 0.7, 1.2, { rot: [0, 0.25, -0.04] }), b(5.6, 16.6, -10.6, 3.0, 0.9, 2.3, 0.7, 1.2, { rot: [0, -0.2, 0.05] }), b(2.6, 9.6, 10.4, 4.4, 0.9, 2.1, 0.7, 1.2), b(-6.0, 14.6, 10.6, 3.2, 0.9, 1.9, 0.7, 1.2, { rot: [0, -0.25, 0] }), b(12.6, 13.6, 1.5, 2.2, 0.9, 3.2, 0.7, 1.2), b(-12.8, 11.4, -1, 2.2, 0.9, 3.4, 0.7, 1.2)];
const UPPER = [e(0, 0, 0, 6.2, 5.6, 6.2), c([0, 0, 0], [0, 0, 17], 5, 4.3, 3), b(0, 4.4, 1.6, 4.6, 1.4, 4.4, 1, 1.4), b(-1, 3.7, 10.4, 3.4, 1, 2.6, 0.8, 1.2)];
const FORE = [e(0, 0, 0, 4.9, 4.9, 4.9, 2), c([0, 0, 1], [0, 0, 16.5], 4.4, 3.5, 2), b(0, 3.5, 4.6, 3.1, 0.9, 2.8, 0.8, 1.2), b(0, 0, 12.6, 4.1, 3.9, 1.5, 1.2, 1.2)];
const hand = (s) => [e(0, 0, 0.4, 3.6, 2.9, 3, 2), b(0, 0, 5.2, 4.4, 1.6, 4.6, 1.4, 2), ...[-3.3, -1.1, 1.1, 3.3].flatMap((x, i) => { const l = [3.6, 4.4, 4.6, 3.8][s > 0 ? 3 - i : i]; return [c([x, 0, 9], [x * 1.1, 0.1, 9.4 + l], 1.12, 1.02, 0.7), c([x * 1.1, 0.1, 9.4 + l], [x * 1.14, -1.0, 9.4 + l * 1.75], 1.02, 0.8, 0.4)]; }), c([4 * s, -0.2, 3], [6.6 * s, -0.4, 6.4], 1.25, 1.1, 1.2), c([6.6 * s, -0.4, 6.4], [6.9 * s, -0.9, 9.8], 1.1, 0.85, 0.5)];
const HEAD = [c([0, -3, 0], [0, 4, 0.4], 5.6, 5, 3), e(0, 10.4, -0.2, 8.4, 9, 8.6, 3), b(0, 4.6, 4.2, 5.2, 3.1, 4.6, 2.4, 2.6), b(-3.4, 12.6, 7.7, 3.7, 1.1, 2, 0.95, 1.2, { rot: [0.1, -0.16, 0.13] }), b(3.4, 12.6, 7.7, 3.7, 1.1, 2, 0.95, 1.2, { rot: [0.1, 0.16, -0.13] }), e(0, 8.9, 9.3, 1.7, 3.3, 2.2, 1.2), e(-4.7, 7.4, 6.3, 2.7, 2.1, 2.4, 1.2), e(4.7, 7.4, 6.3, 2.7, 2.1, 2.4, 1.2), no(e(-3.5, 10.4, 9.2, 2.1, 1.6, 2.1, 0.7)), no(e(3.5, 10.4, 9.2, 2.1, 1.6, 2.1, 0.7)), no(b(0, 5.1, 9.6, 3.1, 0.3, 1.3, 0.2, 0.7)), b(-8.6, 9.6, -0.6, 1.2, 2.9, 2, 0.9, 0.9, { rot: [0, 0.3, 0.12] }), b(8.6, 9.6, -0.6, 1.2, 2.9, 2, 0.9, 0.9, { rot: [0, -0.3, -0.12] }),
  // a beard of hanging stones
  ...[-4, -2.1, 0, 2.1, 4].map((x, i) => c([x, 2.6, 7.2 - Math.abs(x) * 0.25], [x * 0.9, [-2.2, -4, -5.4, -4.4, -2][i], 7.8 - Math.abs(x) * 0.3], 1.35, 0.6, 0.8)), b(0, 9, -8.4, 3.4, 0.85, 2, 0.7, 1), no(e(0, 21.4, -0.4, 6.2, 3.6, 6.2, 1.8))];

export const NAMES = ['tronco', 'bracciaD', 'avambraccioD', 'manoD', 'bracciaS', 'avambraccioS', 'manoS', 'testa'];
let SHAPES = null; export const shapes = () => SHAPES || (SHAPES = { tronco: new Forma(TRUNK, { rough: rough(1), pad: 0.7 }), bracciaD: new Forma(UPPER, { rough: rough(5), pad: 0.7 }), avambraccioD: new Forma(FORE, { rough: rough(9), pad: 0.7 }), manoD: new Forma(hand(1), { rough: (x, y, z) => rough(13)(x, y, z) * 0.55, pad: 0.5 }), bracciaS: new Forma(UPPER.map((q) => q), { rough: rough(17), pad: 0.7 }), avambraccioS: new Forma(FORE, { rough: rough(21), pad: 0.7 }), manoS: new Forma(hand(-1), { rough: (x, y, z) => rough(25)(x, y, z) * 0.55, pad: 0.5 }), testa: new Forma(HEAD, { rough: (x, y, z) => rough(29)(x, y, z) * (z > 5 && y > 5 && y < 14 ? 0.35 : 0.8), pad: 0.7 }) });
const GEO = {}; const skin = (h) => GEO[h] || (GEO[h] = Object.fromEntries(Object.entries(shapes()).map(([n, f]) => [n, f.mesh(n === 'tronco' ? h * 1.2 : n.startsWith('mano') || n === 'testa' ? h * 0.8 : h, { floor: n === 'tronco' ? -17 : undefined })])));

export const stoneU = () => ({ uMoss: { value: 0.35 }, uBloom: { value: 0 }, uVein: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uGT: { value: 0 } });
function stone(U) {
  const m = triplanarMaterial('rock', 0.085, { color: '#8d8a84', roughness: 0.95, normalStrength: 1.5 }) || new THREE.MeshStandardMaterial({ color: '#8d8a84', roughness: 0.95 }), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(m, s, r); Object.assign(s.uniforms, U, { uNoiseT: ATMOS.uCloudTex });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAo; varying float vAoG; varying vec3 vWN; varying vec3 vLP; varying vec3 vWPg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAoG = aAo; vWN = mat3(modelMatrix) * normal; vLP = position; vWPg = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAoG; varying vec3 vWN; varying vec3 vLP; varying vec3 vWPg; uniform float uMoss, uBloom, uGT; uniform vec4 uVein[3]; uniform sampler2D uNoiseT; float gMoss; vec3 gVein;\nfloat tn(vec3 p, float k){ vec3 w = abs(normalize(vWN)); w /= w.x + w.y + w.z; return texture2D(uNoiseT, p.zy * k).r * w.x + texture2D(uNoiseT, p.xz * k).r * w.y + texture2D(uNoiseT, p.xy * k).r * w.z; }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float up = normalize(vWN).y, n1 = tn(vLP, 0.021), n2 = tn(vLP + 7.0, 0.11), n3 = tn(vLP, 0.5);
          diffuseColor.rgb *= mix(vec3(0.86, 0.92, 1.04), vec3(1.16, 1.03, 0.86), smoothstep(0.3, 0.7, n1)) * (0.72 + 0.56 * n2);
          float k = up * 0.62 + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.9 + (n3 - 0.5) * 0.35 + (vAoG - 0.7) * 0.25;
          gMoss = smoothstep(0.62, 0.78, k + uMoss * 0.62) ; float deep = smoothstep(0.75, 1.15, k + uMoss * 0.62);
          vec3 mc = mix(vec3(0.20, 0.23, 0.05), vec3(0.075, 0.17, 0.03), deep) * (0.65 + 0.8 * n3); mc = mix(mc, vec3(0.30, 0.31, 0.10), smoothstep(0.55, 0.75, n2) * 0.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, mc, gMoss * 0.94);
          // lichen, in pale rings
          float li = smoothstep(0.66, 0.72, n2 + (n3 - 0.5) * 0.4) * (1.0 - gMoss); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.50, 0.33), li * 0.5);
          diffuseColor.rgb *= mix(0.3, 1.0, vAoG) * mix(0.55, 1.0, smoothstep(-16.0, 1.0, vWPg.y)) ;
          gVein = vec3(0.0); for (int i = 0; i < 3; i++) if (uVein[i].w > 0.001) { float d = distance(vWPg, uVein[i].xyz), a = abs(tn(vLP + float(i) * 3.0, 0.05) - 0.5) * 2.0, b2 = abs(tn(vLP + 11.0, 0.09) - 0.5) * 2.0; float v = smoothstep(0.10, 0.0, min(a, b2)) * smoothstep(9.0, 1.0, d) * uVein[i].w; diffuseColor.rgb *= 1.0 - 0.85 * clamp(v * 2.0 + smoothstep(3.2, 0.6, d) * 0.8, 0.0, 1.0) * min(1.0, uVein[i].w); gVein += vec3(0.42, 0.10, 0.95) * v * (0.7 + 0.5 * sin(uGT * 2.4 - d * 1.1)); } }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1.0, gMoss);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gVein * 2.2;'); };
  const key = m.customProgramCacheKey; m.customProgramCacheKey = () => 'gigante' + (key ? key() : ''); m.defines = { ...m.defines, NOSNOW: '' }; return m;
}

export class Crinale {
  constructor({ h = 0.62, shadow = true } = {}) {
    this.root = new THREE.Group(); this.S = shapes(); this.U = stoneU(); this.mat = stone(this.U); const G = skin(h); this.B = {}; this.list = [];
    const bone = (n, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent ? this.B[parent].g : this.root).add(g); const m = new THREE.Mesh(G[n], this.mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m); const B = this.B[n] = { n, g, m, f: this.S[n], M: new THREE.Matrix4(), I: new THREE.Matrix4(), O: new THREE.Matrix4(), base: V(x, y, z), c: V(), r: this.S[n].sphere.radius }; this.list.push(B); return B; };
    bone('tronco', null, 0, 0, 0); bone('bracciaD', 'tronco', -19, 27.6, 0.4); bone('avambraccioD', 'bracciaD', 0, 0, 18.2); bone('manoD', 'avambraccioD', 0, 0, 18.4); bone('bracciaS', 'tronco', 19, 27.6, 0.4); bone('avambraccioS', 'bracciaS', 0, 0, 18.2); bone('manoS', 'avambraccioS', 0, 0, 18.4); bone('testa', 'tronco', 0, 35, 1.2);
    this.eyes(); this.t = 0; this.phase = 0; this.open = 0; this.shake = 0; this.pose = { ...POSE.sonno }; this.want = POSE.sonno; this.walk = 1; this.v = V(); this.place(0, true);
  }
  eyes() {
    const H = this.B.testa.g; this.E = []; const ballM = new THREE.ShaderMaterial({ uniforms: { uO: { value: 0 }, uL: { value: 1 }, uLook: { value: new THREE.Vector2() } }, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vD; void main(){ vP = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vD = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float uO, uL; uniform vec2 uLook; varying vec3 vP; varying vec3 vN; varying vec3 vD; void main(){ vec3 f = normalize(vec3(uLook, 1.0)); float a = acos(clamp(dot(vP, f), -1.0, 1.0)); float an = atan(vP.y - f.y, vP.x - f.x); float fib = 0.5 + 0.5 * sin(an * 34.0 + sin(an * 9.0) * 2.0); vec3 iris = mix(vec3(1.0, 0.52, 0.08), vec3(0.55, 0.75, 0.16), smoothstep(0.24, 0.5, a)) * (0.7 + 0.5 * fib * smoothstep(0.16, 0.45, a)); vec3 c = mix(iris, vec3(0.90, 0.84, 0.70) * 0.8, smoothstep(0.53, 0.57, a)); c = mix(vec3(0.015, 0.01, 0.02), c, smoothstep(0.20, 0.225, a)); c *= 1.0 - 0.75 * smoothstep(0.47, 0.53, a) * smoothstep(0.60, 0.54, a); c *= 0.35 + 0.75 * max(vN.y * 0.4 + 0.6, 0.0) * uL; c += vec3(1.0, 0.95, 0.85) * pow(max(dot(reflect(-vD, vN), normalize(vec3(0.3, 0.7, 0.6))), 0.0), 90.0) * 1.5; c += iris * smoothstep(0.55, 0.2, a) * 0.5 * uO; gl_FragColor = vec4(c, 1.0); }' });
    this.eyeM = ballM; const lid = (up) => { const g = new THREE.SphereGeometry(1.62, 40, 22, 0, TAU, 0, PI / 2 * 1.02); if (!up) g.rotateX(PI); { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), rim = Math.exp(-Math.abs(y) * 5) * 0.09, k = 1 + rim + (noise3(x * 1.6 + 3, y * 1.6, z * 1.6) - 0.5) * 0.09; P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); void N; } const n = g.attributes.position.count, a = new Float32Array(n).fill(0.9); g.setAttribute('aAo', new THREE.BufferAttribute(a, 1)); const m = new THREE.Mesh(g, this.mat); m.castShadow = false; m.receiveShadow = true; return m; };
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(3.5 * s, 10.25, 7.1); g.scale.set(1.22, 0.95, 1); H.add(g); const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 22), ballM); g.add(ball); const u = lid(true), d = lid(false); g.add(u, d); this.E.push({ g, ball, u, d }); }
  }
  setPose(n) { this.want = POSE[n] || n; }
  // where every piece is now. dt = 0 puts it there at once
  place(dt, snap) {
    const P = this.pose, W = this.want, k = snap ? 1 : 1 - Math.exp(-dt * (W.v || 0.9)); for (const q in W) if (q !== 'v') P[q] = lerp(P[q] ?? W[q], W[q], k);
    for (const o of this.list) o.O.copy(o.M);
    this.t += dt; this.phase += dt * 0.95 * this.walk; const w = this.walk, a = this.phase, S = Math.sin(a), C2 = Math.cos(a * 2), q = this.shake, sh = (f, o) => Math.sin(this.t * f + o) * q, B = this.B, br = Math.sin(this.t * 0.55);
    const T = B.tronco.g; T.position.set(S * 1.5 * w, C2 * 0.75 * w + P.y + br * 0.16, 0); T.rotation.set(P.tx + 0.012 * C2 * w + sh(9, 1) * 0.02, S * 0.035 * w + sh(7, 0) * 0.02 + P.ty, -S * 0.022 * w + sh(12, 2) * 0.045);
    const arm = (s, U, F, H, u, f, hh, o) => { B[U].g.rotation.set(u[0] + Math.sin(a + o) * 0.045 * w + sh(10, o) * 0.03, u[1] * s, u[2] * s, 'YXZ'); B[F].g.rotation.set(f[0] + Math.sin(a + o + 0.7) * 0.035 * w, f[1] * s, 0, 'YXZ'); B[H].g.rotation.set(hh[0] + Math.sin(a + o + 1.4) * 0.05 * w + br * 0.015, hh[1] * s, hh[2] * s, 'YXZ'); };
    arm(-1, 'bracciaD', 'avambraccioD', 'manoD', [P.du, P.dy, 0], [P.df, P.dg, 0], [P.dh, 0, P.dr], 0.4); arm(1, 'bracciaS', 'avambraccioS', 'manoS', [P.su, P.sy, 0], [P.sf, P.sg, 0], [P.sh, 0, P.sr], 2.1);
    B.testa.g.rotation.set(P.hx + Math.sin(a * 2 + 0.6) * 0.018 * w + sh(11, 3) * 0.05, P.hy + S * -0.03 * w + sh(8.5, 1) * 0.06, P.hz + S * 0.025 * w, 'YXZ');
    this.root.updateMatrixWorld(true); for (const o of this.list) { o.M.copy(o.g.matrixWorld); o.I.copy(o.M).invert(); o.c.copy(o.f.sphere.center).applyMatrix4(o.M); if (snap) o.O.copy(o.M); }
    const op = this.open, bl = Math.sin(this.t * 0.7) > 0.985 && op > 0.6 ? 0.2 : 1; for (const E of this.E) { const v = op * bl; E.u.rotation.x = lerp(0.42, -0.62, v); E.d.rotation.x = lerp(-0.02, 0.5, v); E.ball.visible = op > 0.02; } this.eyeM.uniforms.uO.value = op; this.U.uGT.value = this.t;
  }
  // ---------------------------------------------------------------- touch
  // distance to him, and which piece is nearest (p in the world)
  dist(p, o = this._d || (this._d = {})) { let d = 1e9, B = null; const q = this.v; for (const b2 of this.list) { const far = b2.c.distanceTo(p) - b2.r; if (far > d || far > 14) { if (far < d) { d = far; B = b2; } continue; } q.copy(p).applyMatrix4(b2.I); const e2 = b2.f.at(q.x, q.y, q.z); if (e2 < d) { d = e2; B = b2; } } o.d = d; o.b = B; return o; }
  normal(p, B, out = V()) { const q = this.v.copy(p).applyMatrix4(B.I); B.f.out(q.x, q.y, q.z, out); return out.transformDirection(B.M); }
  cast(o, d, max) { let t = max, B = null; const q = V(), r = V(); for (const b2 of this.list) { const L = q.copy(b2.c).sub(o), al = L.dot(d); if (al < -b2.r || al - b2.r > t || L.lengthSq() - al * al > b2.r * b2.r) continue; q.copy(o).applyMatrix4(b2.I); r.copy(d).transformDirection(b2.I); const s = Math.max(0, al - b2.r), h = b2.f.cast(q.x + r.x * s, q.y + r.y * s, q.z + r.z * s, r.x, r.y, r.z, t - s); if (h >= 0 && h + s < t) { t = h + s; B = b2; } } return B ? { t, b: B } : null; }
  // the floor below a height: -1e9 if there is none, or if that height is inside the stone
  top(x, z, lim) { const p = this._p || (this._p = V()), d = this._down || (this._down = V(0, -1, 0)); p.set(x, lim, z); const q = this.dist(p); if (q.d > 60 || q.d < 0) return -1e9; const h = this.cast(p, d, 46); if (!h) return -1e9; this.under = h.b; return lim - h.t; }
  // walls: at the height of the hips and of the shoulders
  push(x, z, r, y) { const p = this._q || (this._q = V()), n = this._n || (this._n = V()); let hit = false; for (let i = 0; i < 3; i++) { let moved = false; for (const h of [0.66, 1.35]) { p.set(x, y + h, z); const q = this.dist(p); if (q.d < r - 0.01) { const m = this.normal(p, q.b, n), l = Math.hypot(m.x, m.z); if (l < 0.15) continue; const s = Math.min(0.5, (r - q.d) / Math.max(l, 0.35)); x += m.x / l * s; z += m.z / l * s; moved = hit = true; } } if (!moved) break; } return hit ? { x, z } : null; }
  ray(a0, b2) { const a = a0.clone ? a0.clone() : V(a0.x, a0.y, a0.z), q0 = this.dist(a); if (q0.d < 0.45) a.addScaledVector(this.normal(a, q0.b, V()), 0.45 - q0.d); const d = V().subVectors(b2, a), l = d.length(); if (l < 0.01) return 1; d.divideScalar(l); const h = this.cast(a, d, l + 0.4); return h ? clamp((h.t - 0.3) / l, 0.02, 1) : 1; }
  // a point on the skin of a piece, looking from a place in a direction (all in its own frame)
  spot(n, from, dir) { const B = this.B[n], d = V(...dir).normalize(), t = B.f.cast(...from, d.x, d.y, d.z, 60); if (t < 0) return null; const p = V(...from).addScaledVector(d, t); return { p, n: B.f.out(p.x, p.y, p.z), B }; }
  // the piece moved: what stood at p in its frame before is here now
  carry(p, B) { const m = this._m || (this._m = new THREE.Matrix4()); return p.applyMatrix4(m.copy(B.O).invert()).applyMatrix4(B.M); }
}
// u: upper arm (pitch down +, yaw out), f: forearm, h: hand (pitch, roll); D his right, S his left
export const POSE = {
  sonno: { y: 0, tx: 0.03, ty: 0, du: 0.46, dy: 0.12, df: -0.56, dg: -0.1, dh: 0.2, dr: 0, su: 0.3, sy: 0.16, sf: -0.34, sg: -0.14, sh: 0.24, sr: 0, hx: 0.2, hy: 0.05, hz: 0.06, v: 0.7 },
  uno: { y: 0, tx: 0.05, ty: 0.04, du: 1.42, dy: -0.12, df: -0.28, dg: 0, dh: 0.1, dr: 0, su: 0.34, sy: 0.16, sf: -0.4, sg: -0.14, sh: 0.24, sr: 0, hx: 0.16, hy: -0.1, hz: -0.05, v: 0.55 },
  due: { y: 0.6, tx: -0.02, ty: 0, du: 1.42, dy: -0.12, df: -0.28, dg: 0, dh: 0.1, dr: 0, su: 1.36, sy: -0.1, sf: -0.36, sg: 0, sh: 0.1, sr: 0, hx: 0.02, hy: 0.1, hz: 0.03, v: 0.55 },
  sveglio: { y: 0.8, tx: -0.02, ty: 0, du: 1.4, dy: -0.12, df: -0.3, dg: 0, dh: 0.1, dr: 0, su: 1.36, sy: -0.1, sf: -0.36, sg: 0, sh: 0.1, sr: 0, hx: -0.05, hy: 0, hz: 0, v: 0.7 },
  // the left palm held up before his face
  palmo: { y: 0.8, tx: -0.03, ty: 0, du: 1.4, dy: -0.12, df: -0.3, dg: 0, dh: 0.1, dr: 0, su: 0.28, sy: -0.24, sf: -1.0, sg: -1.0, sh: 0.72, sr: PI, hx: 0.06, hy: 0.02, hz: 0.05, v: 0.8 },
};
