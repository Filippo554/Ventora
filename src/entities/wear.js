// What makes Arin look like Arin: hair modelled lock by lock over the head of the model, and a cloak of real cloth that
// hangs from the shoulders, folds, trails behind a run and settles. Both hang on a Rig: dress(rig) adds them, and
// rig.wear.update(dt) moves them after the bones have moved.
import * as THREE from 'three';
import { mulberry32, smoothstep, lerp } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D2R = Math.PI / 180;
// for the hair a softer glow, that fades where a lock turns away: no bright beads along its edge
const outgoingRim = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rimD = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0); outgoingLight += diffuseColor.rgb * smoothstep(0.05, 0.3, rimD) * pow(1.0 - rimD, 2.0) * 0.35; outgoingLight *= 0.62 + 0.38 * smoothstep(0.0, 0.35, rimD);\n#include <opaque_fragment>'); };
const RIM = (sh, k = 'gl_FrontFacing ? 0.2 : 0.0') => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); outgoingLight += vec3(1.0, 0.94, 0.82) * rimF * (${k});\n#include <opaque_fragment>`); };

// ---------------------------------------------------------------- hair
// the head of the model in the space of its bone: triangles, and which of them are hair (one cell of the palette)
export function headTris(rig) {
  const m = rig.meshes.find((q) => /_Head/.test(q.name)); if (!m || !m.isSkinnedMesh) return null; const P = m.geometry.attributes.position, uv = m.geometry.attributes.uv, ix = m.geometry.index, M = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[m.skeleton.bones.indexOf(rig.headBone)], m.bindMatrix), v = [], T = []; for (let i = 0; i < P.count; i++) v.push(V().fromBufferAttribute(P, i).applyMatrix4(M));
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); T.push([v[a], v[b], v[c], Math.floor(uv.getX(a) * 8) === 1 && Math.floor(uv.getY(a) * 4) === 0]); } return T;
}
const e1 = V(), e2 = V(), pv = V(), tv = V(), qv = V();
export function castOut(T, o, d) { // the outermost skin along a ray
  let best = 0, hair = false; for (const [a, b, c, h] of T) { e1.subVectors(b, a); e2.subVectors(c, a); pv.crossVectors(d, e2); const det = e1.dot(pv); if (Math.abs(det) < 1e-9) continue; tv.subVectors(o, a); const u = tv.dot(pv) / det; if (u < -1e-4 || u > 1.0001) continue; qv.crossVectors(tv, e1); const w = d.dot(qv) / det; if (w < -1e-4 || u + w > 1.0001) continue; const t = e2.dot(qv) / det; if (t > best) { best = t; hair = h; } } return best ? [best, hair] : null;
}
const HAIR = new Map();
function hairGeo(rig, style = 'arin') {
  if (HAIR.has(style)) return HAIR.get(style); const T = headTris(rig); if (!T) return null; const r = mulberry32(7), Y0 = 0.42, Q = 0.8, POS = [], COL = [], SW = [], IDX = [], memo = new Map();
  // a point of the head: azimuth from the face (rad), way down from the crown
  const shell = (a, l) => { const k = Math.round(a * 60) + '_' + Math.round(l * 90); if (memo.has(k)) return memo.get(k); const th = Math.min(1, l / Q) * Math.PI / 2, d = V(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)), o = V(0, Y0 - Math.max(0, l - Q), 0), h = castOut(T, o, d), q = { p: h ? o.clone().addScaledVector(d, h[0]) : null, d, hair: !!h && h[1] }; memo.set(k, q); return q; };
  const N = 9, W = 7;
  // one lock: from (a0, l0) to (a1, l1), half width w, how far it stands off the head, how much its tip lifts
  const lock = (a0, l0, a1, l1, w, off, lift, o = {}) => {
    const pts = [], nor = [], bend = o.bend ?? (r() - 0.5) * 0.12; let last = null, step = null; for (let i = 0; i <= N; i++) { const t = i / N, a = lerp(a0, a1, t) + Math.sin(t * Math.PI) * bend, l = lerp(l0, l1, t), s = shell(a, l); let p; if (o.only && !i && !s.hair) return; if (s.p && (s.hair || !last || o.any)) { p = s.p.clone().addScaledVector(s.d, (off + 0.02) * smoothstep(0, 0.22, t) - 0.02 + lift * t * t * t); } else if (step) p = last.clone().addScaledVector(step, 0.86).addScaledVector(s.d, lift * 0.1); else return; if (o.up) p.y += o.up * t * t; if (last) step = p.clone().sub(last); last = p; pts.push(p); nor.push(s.d); }
    strand(pts, nor, w, o);
  };
  const strand = (pts, nor, w, o = {}) => { // a softer line than the boxy head gives
    for (let k = 0; k < 2; k++) for (let i = 1; i < N; i++) pts[i].lerp(V().addVectors(pts[i - 1], pts[i + 1]).multiplyScalar(0.5), 0.5); const b0 = POS.length / 3, tone = 0.9 + r() * 0.2, warm = (r() - 0.5) * 0.1, tan = V(), side = V(), n = V(), c = V(); for (let i = 0; i <= N; i++) { const t = i / N, k = Math.pow(Math.max(0, Math.sin(Math.PI * (0.16 + 0.84 * t))), 0.75); tan.subVectors(pts[Math.min(N, i + 1)], pts[Math.max(0, i - 1)]).normalize(); n.copy(nor[i]).addScaledVector(tan, -nor[i].dot(tan)).normalize(); side.crossVectors(tan, n).normalize(); for (let j = 0; j < W; j++) { const u = j / (W - 1) * 2 - 1, up = Math.sqrt(Math.max(0, 1 - u * u)), rid = j % 2 ? 0.004 : -0.0035; c.copy(pts[i]).addScaledVector(side, u * w * k).addScaledVector(n, (up * w * 0.34 + rid - (1 - up) * 0.014) * k); POS.push(c.x, c.y, c.z); const g = tone * (0.7 + 0.32 * smoothstep(0, 0.55, t) + 0.1 * t) * (0.76 + 0.24 * up) * (j % 2 ? 1.07 : 0.9) * (1 + 0.16 * Math.exp(-Math.pow((t - 0.45) / 0.16, 2))); COL.push(g * (1 + warm), g, g * (1 - warm)); SW.push(t * t * (o.sway ?? 1)); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < W - 1; j++) { const q = b0 + i * W + j; IDX.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); }
  }, ring = (n, from, to, fn) => { for (let i = 0; i < n; i++) fn(lerp(from, to, (i + 0.5) / n) * D2R + (r() - 0.5) * 0.07, i); };
  // a tail tied at p: a bunch of locks that open like a brush and fall
  const tail = (p, dir, len, n, w, o = {}) => { for (let q = 0; q < n; q++) { const a = q / n * 6.2832, pts = [], nor = [], out = V(Math.cos(a), 0, Math.sin(a)), L = len * (0.82 + r() * 0.3); for (let i = 0; i <= N; i++) { const t = i / N, b = Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) * w * 0.62; pts.push(p.clone().addScaledVector(dir, (1 - (1 - t) * (1 - t)) * len * 0.3).add(V(0, -L * Math.pow(t, 1.35), 0)).addScaledVector(out, b)); nor.push(out); } strand(pts, nor, w * 0.62, { sway: 1.3, ...o }); } };
  const arin = () => {
  // from the nape up, like the tiles of a roof
  ring(13, 108, 252, (a) => lock(a, 0.66, a + (r() - 0.5) * 0.16, 1.24 + r() * 0.07, 0.088, 0.004, 0.07 + r() * 0.05, { sway: 1 }));
  ring(15, 100, 260, (a) => lock(a, 0.46, a + (r() - 0.5) * 0.22, 1.03 + r() * 0.12, 0.086, 0.014, 0.045 + r() * 0.05, { sway: 0.85 }));
  ring(16, 72, 288, (a) => lock(a, 0.26, a + (r() - 0.5) * 0.26, (Math.abs(Math.cos(a)) < 0.35 ? 0.68 : 0.82) + r() * 0.12, 0.084, 0.024, 0.045 + r() * 0.05, { sway: 0.6 }));
  // the parting is a little to the left: from there the hair falls to both sides of the face
  const part = 13 * D2R; for (let i = 0; i < 6; i++) { const l = 0.5 - i * 0.062, k = i / 5; lock(part + 0.03, l, part + lerp(66, 92, k) * D2R, l + lerp(0.3, 0.42, k), 0.066, 0.008 + i * 0.005, 0.03, { sway: 0.3, bend: -0.1 }); lock(part - 0.03, l, part - lerp(74, 104, k) * D2R, l + lerp(0.27, 0.42, k), 0.07, 0.008 + i * 0.005, 0.035, { sway: 0.3, bend: 0.12 }); }
  // two long locks before the ears
  for (const s of [-1, 1]) for (const [q, w] of [[63, 0.042], [71, 0.05]]) lock(s * q * D2R, 0.56, s * (q + 2) * D2R, q > 65 ? 1.12 : 1.02, w, 0.01, 0.025, { sway: 0.9, bend: s * 0.03 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lock(part + s * (0.5 - i * 0.1), 0.06 + i * 0.05, part + s * (0.62 + i * 0.16), 0.5 + i * 0.03, 0.07, 0.034 - i * 0.004, 0.03, { sway: 0.3, bend: s * 0.1 });
  // the crown: a whorl, and a few locks that never lie down
  ring(13, 0, 360, (a) => { const q = Math.atan2(Math.sin(a), Math.cos(a)), front = Math.abs(q) < 0.85; lock(a - 0.35, 0.03, a + 0.12, front ? 0.36 : 0.52 + r() * 0.12, 0.08, 0.032, 0.035 + r() * 0.04, { sway: 0.35 }); }); for (const [a, l, u] of [[168, 0.2, 0.13], [196, 0.26, 0.1], [140, 0.3, 0.085], [222, 0.18, 0.07]]) lock(a * D2R, 0.05, a * D2R + 0.2, l + 0.22, 0.05, 0.05, 0.15, { sway: 0.8, up: u });
  };
  // a beard starts where the painted one does: three rows of locks from ear to ear, and the moustache on top
  const beard = (len, w) => { for (const [d, l1, off] of [[0.12, 1.36 + len, 0.002], [0.06, 1.25 + len * 0.7, 0.012], [0.0, 1.13 + len * 0.45, 0.02]]) for (let i = 0; i < 17; i++) { const a = lerp(-80, 80, (i + 0.5) / 17 + (r() - 0.5) * 0.02) * D2R; let l = 0.83; while (l < 1.2 && !shell(a, l).hair) l += 0.012; if (l < 1.2) lock(a, l + d, a * (0.9 - len * 0.5), Math.max(l + d + 0.12, l1 - (1 - Math.cos(a)) * (0.2 + len * 0.6)), w, off, 0.015 + len * 0.08, { sway: 0.5, any: true }); } };
  const full = (front, nape, lift) => { back(76, 284, [[0.66, nape, 0.004, lift], [0.46, nape - 0.16, 0.016, lift], [0.26, nape - 0.36, 0.026, lift]], 0.082, true); ring(9, -72, 72, (a) => lock(a * 0.8, 0.14, a, front, 0.085, 0.02, 0.02, { sway: 0.25, any: true, bend: 0.12 })); ring(12, 0, 360, (a) => lock(a - 0.3, 0.03, a + 0.1, Math.cos(a) > 0.4 ? 0.3 : 0.46, 0.082, 0.032, 0.03, { sway: 0.3, any: true })); };
  const back = (from, to, rows, w = 0.088, any = false) => rows.forEach(([l0, l1, off, lift], q) => ring(15 + q, from, to, (a) => lock(a, l0, a + (r() - 0.5) * 0.18, l1 + r() * 0.09, w, off, lift + r() * 0.04, { sway: 1 - q * 0.2, only: !any, any })));
  ({ arin, pia: () => { arin(); for (const m of [-1, 1]) tail(V(m * 0.47, 0.62, -0.16), V(m * 0.9, 0.5, -0.25), 0.62, 9, 0.13); },
    lena: () => { arin(); back(112, 248, [[0.72, 1.62, 0.012, 0.05], [0.6, 1.5, 0.026, 0.04]], 0.09); },
    orla: () => { back(84, 276, [[0.62, 1.56, 0.004, 0.05], [0.56, 1.36, 0.018, 0.04]], 0.09); for (const m of [-1, 1]) for (const q of [58, 68, 78]) lock(m * q * D2R, 0.6, m * (q - 4) * D2R, 1.44, 0.055, 0.012, 0.03, { sway: 0.8, bend: m * 0.04 }); },
    // on a bald head: the front goes up and back, or there is no front at all
    bruno: () => { beard(0.02, 0.06); back(72, 288, [[0.74, 1.12, 0.006, 0.03], [0.62, 0.98, 0.018, 0.04], [0.52, 0.84, 0.028, 0.05]], 0.075, true); },
    brando: () => { beard(0.2, 0.066); full(0.47, 1.12, 0.03); tail(V(0, 0.86, -0.36), V(0, 0.55, -0.9), 0.4, 8, 0.11); },
    gino: () => { beard(0.08, 0.062); back(68, 292, [[0.7, 1.0, 0.006, 0.09], [0.56, 0.86, 0.018, 0.12]], 0.07, true); for (const [a, l] of [[170, 0.2], [205, 0.16], [130, 0.14], [20, 0.12], [-40, 0.16]]) lock(a * D2R, 0.04, a * D2R + 0.3, l + 0.12, 0.04, 0.02, 0.12, { sway: 1, up: 0.1, any: true }); },
    corrado: () => { beard(0.3, 0.07); full(0.5, 1.02, 0.045); } })[style]();
  if (!POS.length) { HAIR.set(style, null); return null; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(POS, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(COL, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(SW, 1)); g.setIndex(IDX); g.computeVertexNormals(); HAIR.set(style, g); return g;
}
class Hair {
  constructor(rig, color, style) {
    const g = hairGeo(rig, style); if (!g) return; this.rig = rig; const U = this.U = { hS: { value: V() }, hT: { value: 0 }, hW: { value: 0.3 } }, m = this.m = new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: 0.52, envMapIntensity: 0.7, side: THREE.DoubleSide }); m.defines = { ...m.defines, NOSNOW: '' };
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute float sway; uniform vec3 hS; uniform float hT, hW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += hS * sway; float hP = position.x * 9.0 + position.y * 5.0 + position.z * 7.0; transformed += vec3(sin(hT * 3.1 + hP), 0.35 * sin(hT * 4.3 + hP * 1.7), cos(hT * 2.7 + hP * 1.3)) * sway * hW * 0.022;'); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb *= 0.45;'); outgoingRim(sh); }; m.customProgramCacheKey = () => 'hair';
    this.mesh = new THREE.Mesh(g, m); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.mesh.name = 'hair'; rig.headBone.add(this.mesh); rig.meshes.push(this.mesh); this.p = V(); this.v = V(); this.tip = V(); this.q = new THREE.Quaternion(); this.a = V();
  }
  update(dt, wind) { // the tips are a weight on a spring, a hand below the head
    if (!this.mesh) return; this.U.hT.value += dt; this.U.hW.value = 0.35 + wind.length() * 0.35; const h = this.rig.headBone, a = this.a.set(0, 0.1, -0.35).applyMatrix4(h.matrixWorld); if (a.distanceToSquared(this.tip) > 1 || !this.on) { this.tip.copy(a); this.v.set(0, 0, 0); this.on = true; } const n = Math.min(3, Math.ceil(dt / 0.0167)), d = Math.min(dt, 0.05) / n; for (let i = 0; i < n; i++) { this.v.addScaledVector(this.p.subVectors(a, this.tip), 190 * d).addScaledVector(wind, 1.1 * d).multiplyScalar(Math.exp(-11 * d)); this.tip.addScaledVector(this.v, d); } this.p.subVectors(this.tip, a); if (this.p.length() > 0.13) this.p.setLength(0.13); h.getWorldQuaternion(this.q).invert(); this.U.hS.value.copy(this.p).applyQuaternion(this.q).multiplyScalar(1.1);
  }
}

// ---------------------------------------------------------------- the cloth of the cloak
// what is embroidered on the back, drawn in a square of side 2 around the origin
const line = (c, ...p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }, arc = (c, x, y, r, a = 0, b = 6.2832, f) => { c.beginPath(); c.arc(x, y, r, a, b); f ? c.fill() : c.stroke(); };
const petals = (c, n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 6.2832); f(i); c.restore(); } }, leaf = (c, l, w) => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w, -l * 0.5, 0, -l); c.quadraticCurveTo(-w, -l * 0.5, 0, 0); };
const wave = (c, y, a = 0.13) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const x = -0.85 + i / 40 * 1.7; c.lineTo(x, y + Math.sin(i / 40 * 12.566) * a); } c.stroke(); };
const SIGN = {
  rosso: (c) => { for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(0, 0.6); c.bezierCurveTo(0.9, 0.5, 0.95, -0.5, 0.35, -0.55); c.bezierCurveTo(0, -0.55, 0.02, -0.05, 0.36, -0.12); c.stroke(); c.restore(); } line(c, [0, 0.6], [0, -0.85]); arc(c, 0, -0.85, 0.11, 0, 6.29, 1); },
  radici: (c) => { leaf(c, 0.95, 0.75); c.stroke(); line(c, [0, 0.2], [0, -0.75]); for (const s of [-1, 1]) for (const y of [0.05, -0.25]) line(c, [0, y], [s * 0.24, y - 0.2]); for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, 0.2); c.quadraticCurveTo(s * 0.12, 0.5, s * 0.55, 0.8); c.stroke(); } },
  tempesta: (c) => { c.beginPath(); [[0.2, -0.9], [-0.42, 0.1], [0, 0.1], [-0.2, 0.9], [0.46, -0.18], [0.04, -0.18]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); },
  maree: (c) => { for (const y of [-0.45, 0, 0.45]) wave(c, y); arc(c, 0, -0.82, 0.12, 0, 6.29, 1); }, onde: (c) => { arc(c, 0, -0.68, 0.17); line(c, [0, -0.5], [0, 0.72]); line(c, [-0.32, -0.28], [0.32, -0.28]); c.beginPath(); c.arc(0, 0.08, 0.65, 0.25, 2.89); c.stroke(); },
  brace: (c) => { c.beginPath(); c.moveTo(0, -0.95); c.bezierCurveTo(0.15, -0.4, 0.75, -0.1, 0.5, 0.45); c.bezierCurveTo(0.35, 0.85, -0.35, 0.85, -0.5, 0.45); c.bezierCurveTo(-0.7, 0, -0.25, -0.15, 0, -0.95); c.stroke(); leaf(c, 0.02, 0); c.beginPath(); c.moveTo(0, 0.02); c.bezierCurveTo(0.3, 0.3, 0.2, 0.62, 0, 0.62); c.bezierCurveTo(-0.2, 0.62, -0.3, 0.3, 0, 0.02); c.fill(); },
  festa: (c) => { petals(c, 8, () => { c.translate(0, -0.18); leaf(c, 0.7, 0.34); c.stroke(); }); arc(c, 0, 0, 0.15, 0, 6.29, 1); }, strix: (c) => { for (const s of [-1, 0, 1]) { c.save(); c.translate(0, 0.75); c.rotate(s * 0.5); leaf(c, 1.5, 0.36); c.stroke(); line(c, [0, 0], [0, -1.2]); c.restore(); } },
  sabbia: (c) => { arc(c, 0, -0.35, 0.3, 0, 6.29); for (let i = 0; i < 8; i++) { const a = i * 0.785; line(c, [Math.sin(a) * 0.43, -0.35 - Math.cos(a) * 0.43], [Math.sin(a) * 0.58, -0.35 - Math.cos(a) * 0.58]); } for (const y of [0.42, 0.72]) { c.beginPath(); c.moveTo(-0.85, y); c.quadraticCurveTo(-0.45, y - 0.36, 0, y); c.quadraticCurveTo(0.45, y - 0.36, 0.85, y); c.stroke(); } },
  storie: (c) => { c.beginPath(); c.moveTo(0, -0.9); c.bezierCurveTo(0.75, -0.25, 0.6, 0.5, 0, 0.5); c.bezierCurveTo(-0.6, 0.5, -0.7, -0.1, -0.25, -0.42); c.bezierCurveTo(-0.2, -0.15, -0.05, -0.1, 0.02, -0.2); c.bezierCurveTo(0.1, -0.4, 0.02, -0.65, 0, -0.9); c.stroke(); line(c, [-0.62, 0.72], [0.62, 0.92]); line(c, [-0.62, 0.92], [0.62, 0.72]); },
  lenta: (c) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 15.4, r = 0.06 + a * 0.052; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r - 0.08); } c.stroke(); line(c, [-0.9, 0.86], [0.95, 0.86]); },
  neve: (c) => petals(c, 6, () => { line(c, [0, 0], [0, -0.9]); for (const s of [-1, 1]) { line(c, [0, -0.4], [s * 0.2, -0.6]); line(c, [0, -0.64], [s * 0.15, -0.8]); } }), marena: (c) => { for (let i = -3; i <= 3; i++) line(c, [0, 0.62], [Math.sin(i * 0.36) * 0.95, 0.62 - Math.cos(i * 0.36) * 1.2]); c.beginPath(); c.arc(0, 0.62, 1.22, -Math.PI / 2 - 1.08, -Math.PI / 2 + 1.08); c.stroke(); },
  echi: (c) => { for (const q of [0.25, 0.52, 0.8]) arc(c, 0, 0, q); arc(c, 0, 0, 0.09, 0, 6.29, 1); }, miniera: (c) => { for (const [x, h, a] of [[0, 1, 0], [-0.3, 0.68, -0.42], [0.3, 0.68, 0.42]]) { c.save(); c.translate(x * 0.8, 0.6); c.rotate(a); c.beginPath(); [[-0.17, 0], [-0.17, -h], [0, -h - 0.3], [0.17, -h], [0.17, 0]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.stroke(); line(c, [0, 0], [0, -h - 0.2]); c.restore(); } },
  ricordi: (c) => { c.beginPath(); c.moveTo(0, 0.75); c.bezierCurveTo(-1.2, 0, -0.65, -0.95, 0, -0.35); c.bezierCurveTo(0.65, -0.95, 1.2, 0, 0, 0.75); c.stroke(); arc(c, 0, 0.02, 0.12, 0, 6.29, 1); }, aurora: (c) => { petals(c, 12, (i) => line(c, [0, -0.42], [0, i % 2 ? -0.7 : -0.95])); arc(c, 0, 0, 0.3); arc(c, 0, 0, 0.12, 0, 6.29, 1); },
  oro: (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, q = i % 2 ? 0.4 : 0.92; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.closePath(); c.stroke(); arc(c, 0, 0, 0.16, 0, 6.29, 1); },
};
const TEX = new Map();
export function cloakTexture(id, color, trim) {
  if (TEX.has(id)) return TEX.get(id); const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = mulberry32(id.length * 31 + id.charCodeAt(0)); c.fillStyle = color; c.fillRect(0, 0, S, S); const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(0.25, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.16)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 2) { c.fillStyle = `rgba(${i % 4 ? '255,255,255' : '0,0,0'},${0.018 + r() * 0.03})`; c.fillRect(i, 0, 1, S); c.fillRect(0, i, S, 1); } for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.035})`; c.beginPath(); c.ellipse(r() * S, r() * S, 10 + r() * 50, 20 + r() * 70, 0, 0, 7); c.fill(); }
  // the border: a band, a thread, and a row of small lozenges along the hem
  c.strokeStyle = c.fillStyle = trim; c.lineWidth = 15; line(c, [7, 0], [7, S - 7], [S - 7, S - 7], [S - 7, 0]); c.lineWidth = 3; line(c, [24, 0], [24, S - 64], [S - 24, S - 64], [S - 24, 0]); for (let i = 0; i < 13; i++) { const x = 44 + i * (S - 88) / 12, y = S - 38; c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 10, y); c.lineTo(x, y + 13); c.lineTo(x - 10, y); c.closePath(); i % 2 ? c.stroke() : c.fill(); } c.save(); c.globalAlpha = 0.28; c.strokeStyle = '#000'; c.lineWidth = 2; line(c, [16, 0], [16, S - 16], [S - 16, S - 16], [S - 16, 0]); c.restore();
  c.save(); c.translate(S / 2, S * 0.52); c.scale(104, 118); c.lineWidth = 0.115; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(0.02, 0.035); c.strokeStyle = c.fillStyle = 'rgba(0,0,0,0.3)'; (SIGN[id] || SIGN.rosso)(c); c.restore(); (SIGN[id] || SIGN.rosso)(c); c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX.set(id, t); return t;
}

const CW = 15, CH = 15, LEN = 1.12, TOP = 0.86, BOT = 1.42; // columns, rows, size in the space of the model
class Cape {
  constructor(rig) {
    this.rig = rig; const n = CW * CH, S = rig.scale; this.x = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.loc = new Float32Array(n * 3); this.pin = []; this.links = []; const flat = (i, j) => { const v = j / (CH - 1), w = lerp(TOP, BOT, v); return [(i / (CW - 1) - 0.5) * w, -v * LEN]; }, id = (i, j) => j * CW + i, link = (a, b, k) => { const [ax, ay] = flat(a % CW, a / CW | 0), [bx, by] = flat(b % CW, b / CW | 0); this.links.push([a * 3, b * 3, Math.hypot(ax - bx, ay - by) * S, k, a < CW ? 0 : b < CW ? 1 : 0.5]); };
    for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { if (j) link(id(i, j - 1), id(i, j), 1); if (i && j) link(id(i - 1, j), id(i, j), 0.9); if (i && j) { link(id(i - 1, j - 1), id(i, j), 0.35); link(id(i, j - 1), id(i - 1, j), 0.35); } if (j > 1) link(id(i, j - 2), id(i, j), 0.25); if (i > 1 && j) link(id(i - 2, j), id(i, j), 0.34); }
    // the shoulders, seen from the chest bone: a horseshoe behind the neck
    for (let i = 0; i < CW; i++) { const f = (i / (CW - 1) - 0.5) * 2, a = f * 84 * D2R; this.pin.push(V(Math.sin(a) * 0.33, 0.215 + 0.045 * Math.cos(a), 0.012 - Math.cos(a) * 0.16)); }
    const g = this.g = new THREE.BufferGeometry(), uv = [], ix = []; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) uv.push(1 - i / (CW - 1), 1 - j / (CH - 1)); for (let j = 0; j < CH - 1; j++) for (let i = 0; i < CW - 1; i++) { const a = id(i, j); ix.push(a, a + 1, a + CW, a + 1, a + CW + 1, a + CW); } g.setAttribute('position', new THREE.BufferAttribute(this.loc, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    this.U = { lin: { value: new THREE.Color('#5a2020') } }; const m = this.m = new THREE.MeshStandardMaterial({ roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.5 }); m.defines = { ...m.defines, NOSNOW: '' }; m.onBeforeCompile = (sh) => { sh.uniforms.lin = this.U.lin; sh.fragmentShader = 'uniform vec3 lin;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = lin;'); RIM(sh); }; m.customProgramCacheKey = () => 'cape';
    const M = this.mesh = new THREE.Mesh(g, m); M.castShadow = true; M.receiveShadow = true; M.frustumCulled = false; M.name = 'cape'; rig.root.add(M); rig.meshes.push(M);
    // a rolled collar over the seam, and a round clasp on each shoulder
    const cm = this.cm = new THREE.MeshStandardMaterial({ roughness: 0.8 }); cm.defines = { ...cm.defines, NOSNOW: '' }; const cur = new THREE.CatmullRomCurve3(this.pin.map((p) => p.clone().multiplyScalar(1).add(V(0, 0.012, 0)))), col = this.collar = new THREE.Mesh(new THREE.TubeGeometry(cur, 30, 0.05, 9), cm); col.castShadow = true; rig.chest.add(col); rig.meshes.push(col); const gold = new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: 0.75, roughness: 0.3, emissive: '#5a3a08', emissiveIntensity: 0.4 }); gold.defines = { ...gold.defines, NOSNOW: '' }; for (const p of [this.pin[0], this.pin[CW - 1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.066, 18, 12).scale(1, 1, 0.5), gold), t = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.015, 7, 22), gold); b.position.copy(p).add(V(0, 0.008, 0.045)); b.rotation.y = Math.sign(p.x) * 0.5; b.add(t); b.castShadow = true; rig.chest.add(b); rig.meshes.push(b, t); }
    this.w = V(); this.b = V(); this.last = V(); this.inv = new THREE.Matrix4(); this.t = 0; this.acc = 0; this.on = false; this.top = this.pin.map(() => V()); this.sph = [['chest', V(0, -0.02, 0), 0.355], ['chest', V(0, -0.27, 0.02), 0.385], ['hips', V(0, 0, 0.02), 0.375], ['lowerleg.l', V(), 0.19], ['lowerleg.r', V(), 0.19], ['foot.l', V(), 0.16], ['foot.r', V(), 0.16], ['lowerarm.l', V(), 0.135], ['lowerarm.r', V(), 0.135], ['upperarm.l', V(), 0.16], ['upperarm.r', V(), 0.16]].filter(([b]) => rig.bones[b]).map(([b, p, q]) => ({ b: rig.bones[b], p, r: q * S, c: V() }));
  }
  look(id, color, trim) { this.m.map = cloakTexture(id, color, trim); this.m.needsUpdate = true; this.cm.color.set(color).multiplyScalar(0.92); this.U.lin.value.set(color).lerp(new THREE.Color(trim), 0.12).multiplyScalar(0.5); }
  rest() { // hanging still, a little open
    const { x, o, top } = this, S = this.rig.scale, d = V(0, 0, -1).applyQuaternion(this.rig.root.getWorldQuaternion(new THREE.Quaternion())); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const k = (j * CW + i) * 3, p = top[i], v = j / (CH - 1); x[k] = p.x + d.x * v * 0.16; x[k + 1] = p.y - v * LEN * S; x[k + 2] = p.z + d.z * v * 0.16; } o.set(x);
  }
  update(dt, env) {
    const { rig, x, o, top } = this, ch = rig.chest; for (let i = 0; i < CW; i++) top[i].copy(this.pin[i]).applyMatrix4(ch.matrixWorld); const mid = top[CW >> 1]; if (!this.on) { this.on = true; this.rest(); this.last.copy(mid); this.old = top.map((p) => p.clone()); for (let i = 0; i < 40; i++) this.step(1 / 60, env, 1); }
    // a jump in space (a door, a cut) carries the cloth along, as it was
    const jx = mid.x - this.last.x, jy = mid.y - this.last.y, jz = mid.z - this.last.z; if (jx * jx + jy * jy + jz * jz > 1.1) { for (let k = 0; k < x.length; k += 3) { x[k] += jx; x[k + 1] += jy; x[k + 2] += jz; o[k] += jx; o[k + 1] += jy; o[k + 2] += jz; } this.old.forEach((p, i) => p.copy(top[i])); } this.last.copy(mid);
    this.acc = Math.min(0.05, this.acc + dt); const n = Math.floor(this.acc * 60 + 1e-6); this.acc -= n / 60; for (const s of this.sph) s.c.copy(s.p).applyMatrix4(s.b.matrixWorld); for (let i = 1; i <= n; i++) this.step(1 / 60, env, i / n); if (n) this.old.forEach((p, i) => p.copy(top[i]));
    // into the space of the body, so that it follows whatever moves Arin after this
    const e = this.inv.copy(rig.root.matrixWorld).invert().elements, l = this.loc; for (let k = 0; k < x.length; k += 3) { const a = x[k], b = x[k + 1], c = x[k + 2]; l[k] = e[0] * a + e[4] * b + e[8] * c + e[12]; l[k + 1] = e[1] * a + e[5] * b + e[9] * c + e[13]; l[k + 2] = e[2] * a + e[6] * b + e[10] * c + e[14]; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
  step(h, env, f) {
    const { x, o, top, old, links, sph } = this, S = this.rig.scale, wet = env.wet, dr = wet ? 4.2 : 1.9, G = (wet ? -1.6 : -11.5) * h * h, W = env.wind, W1 = W.length(); this.t += h; const t = this.t;
    for (let i = 0; i < CW; i++) { const k = i * 3, a = old[i], b = top[i]; x[k] = o[k] = lerp(a.x, b.x, f); x[k + 1] = o[k + 1] = lerp(a.y, b.y, f); x[k + 2] = o[k + 2] = lerp(a.z, b.z, f); }
    for (let k = CW * 3, q = CW; k < x.length; k += 3, q++) { const vx = (x[k] - o[k]) / h, vy = (x[k + 1] - o[k + 1]) / h, vz = (x[k + 2] - o[k + 2]) / h, i = q % CW, j = q / CW | 0, rx = W.x - vx, ry = -vy, rz = W.z - vz, sp = Math.min(9, Math.hypot(rx, ry, rz)), fl = (0.25 + sp * 0.62) * Math.sin(t * (5 + sp * 0.9) + i * 0.75 - j * 0.62) * (j / CH), ax = dr * rx + fl * env.side.x + env.back.x * (0.5 + W1 * 0.2), ay = dr * 0.72 * ry + Math.abs(fl) * 0.35, az = dr * rz + fl * env.side.z + env.back.z * (0.5 + W1 * 0.2); o[k] = x[k]; o[k + 1] = x[k + 1]; o[k + 2] = x[k + 2]; x[k] += (vx + ax * h) * h * 0.994; x[k + 1] += (vy + ay * h) * h * 0.994 + G; x[k + 2] += (vz + az * h) * h * 0.994; }
    for (let it = 0; it < 5; it++) {
      for (const [a, b, d, s, m] of links) { let dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2]; const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, c = (L - d) / L * (L > d ? s : s * 0.55); dx *= c; dy *= c; dz *= c; x[a] += dx * m; x[a + 1] += dy * m; x[a + 2] += dz * m; const q = 1 - m; x[b] -= dx * q; x[b + 1] -= dy * q; x[b + 2] -= dz * q; }
      if (it % 2) continue; for (let k = CW * 3, q = CW; k < x.length; k += 3, q++) { for (const s of sph) { const dx = x[k] - s.c.x, dy = x[k + 1] - s.c.y, dz = x[k + 2] - s.c.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < s.r * s.r && d2 > 1e-8) { const c = s.r / Math.sqrt(d2); x[k] = s.c.x + dx * c; x[k + 1] = s.c.y + dy * c; x[k + 2] = s.c.z + dz * c; o[k] += (x[k] - o[k]) * 0.25; o[k + 2] += (x[k + 2] - o[k + 2]) * 0.25; } }
        // never in front of the back, never under the ground, never further than the cloth is long
        const j = q / CW | 0, p = top[q % CW], c = this.last, bx = env.b3.x, by = env.b3.y, bz = env.b3.z, z = (x[k] - c.x) * bx + (x[k + 1] - c.y) * by + (x[k + 2] - c.z) * bz, z0 = lerp(-0.15, env.keep, smoothstep(0, 4, j)); const zz = z < z0 ? z0 - z : env.pack && z > 0.175 && j < 11 ? 0.175 - z : 0; if (zz) { x[k] += bx * zz; x[k + 1] += by * zz; x[k + 2] += bz * zz; } if (x[k + 1] < env.floor) { x[k + 1] = env.floor; o[k] += (x[k] - o[k]) * 0.5; o[k + 2] += (x[k + 2] - o[k + 2]) * 0.5; } const mx = j / (CH - 1) * LEN * S * 1.03 + 0.004, dx = x[k] - p.x, dy = x[k + 1] - p.y, dz = x[k + 2] - p.z, L = Math.sqrt(dx * dx + dy * dy + dz * dz); if (L > mx) { const u = mx / L; x[k] = p.x + dx * u; x[k + 1] = p.y + dy * u; x[k + 2] = p.z + dz * u; } }
    }
  }
}

class Wear {
  constructor(rig, hair) { this.rig = rig; this.hair = new Hair(rig, hair); this.cape = new Cape(rig); rig.model.traverse((n) => { if (n.name === 'Rogue_Cape') n.visible = false; }); this.env = { wind: V(), side: V(), back: V(), b3: V(), wet: false, pack: false, keep: 0.17, floor: -1e9 }; this.q = new THREE.Quaternion(); this.look('rosso', '#d0383c', '#ffd890'); }
  look(id, color, trim) { this.cape.look(id, color, trim); }
  // o: { wind: Vector3, wet, pack (something is carried on the back), floor }
  update(dt, o = {}) { const R = this.rig, E = this.env; if (!(dt > 0) || !R.root.visible) return; R.root.updateMatrixWorld(true); R.root.getWorldQuaternion(this.q); E.back.set(0, 0, -1).applyQuaternion(this.q); E.back.y = 0; E.back.normalize(); E.side.set(-E.back.z, 0, E.back.x); R.chest.getWorldQuaternion(this.q); E.b3.set(0, 0, -1).applyQuaternion(this.q); if (o.wind) E.wind.copy(o.wind); else E.wind.set(0, 0, 0); E.wet = !!o.wet; E.pack = !!o.pack; E.keep = o.keep ?? 0.17; E.floor = o.floor ?? R.root.getWorldPosition(this.cape.w).y + 0.025; this.cape.update(dt, E); this.hair.update(dt, E.wind); }
}
// only the hair, for the people of the valley: rig.hair moves with the wind of the place
export function comb(rig, style, color) { if (rig.headBone) { const h = new Hair(rig, color, style); if (h.mesh) { rig.hair = h; h.mesh.frustumCulled = true; } } return rig; }
export function dress(rig, hair = '#8a4c2b') { if (rig.headBone && rig.chest) rig.wear = new Wear(rig, hair); return rig; }
