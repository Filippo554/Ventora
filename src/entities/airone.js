// The Heron Master: a grey heron with a straw hat, a sash and a bulrush for a sword. He stands on one leg, says very little, and
// never hurries. A sparring partner for the five lessons (game/maestro.js) and, at the end, a duel for real. Faces +z.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Enemy } from './enemies.js';
import { horn } from './sandfolk.js';
import { bakeJoints } from '../world/bake.js';
import { clamp, damp, dampAngle, lerp, smoothstep, Simplex2 } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, nz = new Simplex2(77);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const put = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
function lump(rx, ry, rz, f, m, w = 36, h = 26) { let g = new THREE.SphereGeometry(1, w, h); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = f ? f(x, y, z) : 1; p.setXYZ(i, x * rx * k, y * ry * k, z * rz * k); } g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.count * 2), 2)); return put(g, m); }

// barbs drawn once: every feather of the bird shares them
let barb; function barbs() {
  if (barb) return barb; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 150; i++) { const y = i * 1.75; x.strokeStyle = `rgba(20,26,40,${0.06 + (i % 3) * 0.05})`; x.lineWidth = 1; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(32, y); x.quadraticCurveTo(32 + s * 16, y + 5, 32 + s * 32, y + 18); x.stroke(); } }
  x.fillStyle = 'rgba(255,250,235,.9)'; x.fillRect(30.5, 0, 3, 256); x.fillStyle = 'rgba(20,26,40,.35)'; x.fillRect(33.5, 0, 1.5, 256); barb = new THREE.CanvasTexture(c); barb.colorSpace = THREE.SRGBColorSpace; barb.anisotropy = 4; return barb;
}
// one feather, root at the origin, hanging along -y, a slightly cupped blade
function feather(len, wid, m, cup = 0.25, tip = 0.35) {
  const g = new THREE.PlaneGeometry(1, 1, 4, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = 0.5 - p.getY(i), w = Math.pow(Math.sin(PI * clamp(0.08 + t * (1 - tip * 0.2), 0, 1)), 0.55) * smoothstep(1.02, 1 - tip, t); p.setXYZ(i, u * wid * 0.5 * w, -t * len, -u * u * wid * cup * w + t * t * len * 0.05); }
  g.computeVertexNormals(); return put(g, m);
}
// the neck is alive: a tube along a curve that is drawn again at every frame
class Neck {
  constructor(m, seg = 34, rad = 20) {
    this.seg = seg; this.rad = rad; this.pt = [V(), V(), V(), V(), V()]; this.c = new THREE.CatmullRomCurve3(this.pt, false, 'centripetal'); const n = (seg + 1) * (rad + 1), id = [], col = []; this.g = new THREE.BufferGeometry(); this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    // white, with the row of dark dashes every heron wears down the front
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= rad; j++) { const t = i / seg, a = j / rad * 2 * PI, row = j === 1 || j === rad - 1 ? (j === 1 ? 0 : 2) : -1, dash = row >= 0 && ((i + row) % 4) < 2 && t > 0.2 && t < 0.9 ? 1 : 0, back = smoothstep(0.1, -0.9, Math.cos(a)); const k = new THREE.Color('#f2f0ea').lerp(new THREE.Color('#b9c0cc'), back * 0.75 + 0.1 * nz.noise(t * 9, a * 2)).lerp(new THREE.Color('#20242e'), dash * 0.9); col.push(k.r, k.g, k.b); if (i < seg && j < rad) { const q = i * (rad + 1) + j; id.push(q, q + 1, q + rad + 1, q + 1, q + rad + 2, q + rad + 1); } }
    this.g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); this.g.setIndex(id); this.mesh = put(this.g, m); this.mesh.frustumCulled = false; this.mesh.userData.noBake = true;
  }
  set() {
    const { seg, rad, c } = this, P = this.g.attributes.position.array, N = this.g.attributes.normal.array, p = V(), t = V(), s = V(1, 0, 0), f = V(); c.updateArcLengths?.();
    for (let i = 0; i <= seg; i++) { const u = i / seg; c.getPoint(u, p); c.getTangent(u, t); f.crossVectors(s, t).normalize(); const r = (0.155 - 0.095 * smoothstep(0, 0.45, u) + 0.012 * smoothstep(0.7, 1, u)) * (1 + 0.03 * Math.sin(u * 30)); for (let j = 0; j <= rad; j++) { const a = j / rad * 2 * PI, x = Math.sin(a), y = Math.cos(a), o = (i * (rad + 1) + j) * 3; N[o] = x; N[o + 1] = f.y * y; N[o + 2] = f.z * y; P[o] = p.x + x * r; P[o + 1] = p.y + f.y * y * r; P[o + 2] = p.z + f.z * y * r; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

function hatTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c9a45e'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 512; i += 4) { const k = 0.5 + 0.5 * Math.sin(i * 12.9); x.fillStyle = `rgba(${k > 0.5 ? '255,232,170' : '96,66,28'},${0.1 + 0.2 * k})`; x.fillRect(i, 0, 2, 256); } for (let y = 14; y < 256; y += 22) { x.fillStyle = 'rgba(84,56,22,.55)'; x.fillRect(0, y, 512, 2.5); x.fillStyle = 'rgba(255,236,180,.35)'; x.fillRect(0, y + 2.5, 512, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

export function makeHeron() {
  const G = new THREE.Group(), B = new THREE.Group(); G.add(B); const map = barbs();
  const grey = std('#8f9db2'), white = std('#f1efe8'), dark = std('#2a303f', { roughness: 0.6 }), fG = std('#96a5bb', { map, side: THREE.DoubleSide }), fD = std('#39425a', { map, side: THREE.DoubleSide, roughness: 0.7 }), fW = std('#e9ebee', { map, side: THREE.DoubleSide }), leg = std('#8a7a48', { roughness: 0.55 }), bill = std('#e0a13a', { roughness: 0.35 }), red = std('#a8362f', { roughness: 0.9 }), eyeM = new THREE.MeshPhysicalMaterial({ color: '#f6c62c', roughness: 0.1, clearcoat: 1, emissive: '#c88a10', emissiveIntensity: 0.25 }), blk = std('#0b0c10', { roughness: 0.15 });
  // the trunk: an upright drop, breast forward, tail down
  const T = new THREE.Group(); T.position.set(0, 1.12, 0); B.add(T); const tr = lump(0.27, 0.47, 0.31, (x, y, z) => (1 - 0.16 * smoothstep(0.1, 1, y)) * (1 + 0.1 * smoothstep(0.1, 0.9, z) * smoothstep(-0.7, 0.2, y)) * (1 + 0.012 * Math.sin(y * 34 + x * 6)), grey, 40, 32); tr.position.set(0, 0.2, 0); tr.rotation.x = 0.3; T.add(tr);
  const br = lump(0.2, 0.37, 0.2, (x, y) => 1 + 0.02 * Math.sin(y * 30), white); br.position.set(0, 0.24, 0.14); br.rotation.x = 0.3; T.add(br);
  // breast plumes, long and thin, and the tail
  for (let i = 0; i < 13; i++) { const k = i - 6, q = feather(0.2 + (i % 3) * 0.045, 0.05, i % 2 ? fW : fG, 0.15, 0.75); q.position.set(k * 0.027, 0.335 + Math.abs(k) * 0.012, 0.34 - Math.abs(k) * 0.012); q.rotation.set(-0.02 - (i % 2) * 0.07, k * 0.13, k * 0.035); T.add(q); }
  for (let i = 0; i < 7; i++) { const q = feather(0.46, 0.13, i % 2 ? fG : fD, 0.15, 0.2); q.position.set((i - 3) * 0.035, -0.02, -0.22); q.rotation.set(0.75, 0, (i - 3) * 0.1); T.add(q); }
  // sash and gourd
  const sash = put(new THREE.TorusGeometry(0.265, 0.045, 10, 40), red, 0, 0.03, 0.0); sash.scale.set(1, 1.12, 1.6); sash.rotation.x = PI / 2 + 0.12; T.add(sash); for (const s of [0, 1]) { const q = put(new THREE.BoxGeometry(0.075, 0.42 - s * 0.08, 0.014, 1, 6), red, -0.24 - s * 0.05, -0.2, 0.12); const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getY(i) * 11 + s) * 0.018); q.geometry.computeVertexNormals(); q.rotation.set(0.05, -0.8, 0.1 + s * 0.14); T.add(q); }
  { const gm = std('#b5722e', { roughness: 0.4 }), a = lump(0.085, 0.09, 0.085, null, gm, 20, 14), b = lump(0.052, 0.055, 0.052, null, gm, 18, 12); a.position.set(0.3, -0.16, 0.04); b.position.set(0.3, -0.05, 0.04); T.add(a, b, put(new THREE.CylinderGeometry(0.016, 0.02, 0.05, 10), std('#6a4422'), 0.3, 0.015, 0.04), put(new THREE.TorusGeometry(0.036, 0.009, 6, 18).rotateX(PI / 2), red, 0.3, -0.093, 0.04)); }
  // neck and head
  const neck = new Neck(std('#ffffff', { vertexColors: true, roughness: 0.9 })); T.add(neck.mesh); const H = new THREE.Group(); T.add(H);
  const sk = lump(0.095, 0.085, 0.15, (x, y, z) => 1 - 0.18 * smoothstep(0.4, 1, z), white, 30, 22); sk.position.z = 0.03; H.add(sk); const up = horn([[0, 0.012, 0.13], [0, 0.012, 0.3], [0, -0.004, 0.46], [0, -0.03, 0.6]], 0.046, 0.004, bill, 20, 10), J = new THREE.Group(); J.position.set(0, -0.02, 0.12); J.add(horn([[0, 0, 0], [0, -0.006, 0.17], [0, -0.006, 0.32], [0, -0.01, 0.45]], 0.036, 0.004, bill, 18, 10)); H.add(up, J);
  for (const s of [-1, 1]) { const e = put(new THREE.SphereGeometry(0.031, 18, 14), eyeM, s * 0.071, 0.026, 0.105), pu = put(new THREE.SphereGeometry(0.0165, 14, 10), blk, s * 0.093, 0.027, 0.116), lid = put(new THREE.SphereGeometry(0.0345, 18, 8, 0, 2 * PI, 0, 1.15), white, s * 0.071, 0.026, 0.105); lid.rotation.set(0.2, 0, -s * 0.55); H.add(e, pu, lid, put(new THREE.SphereGeometry(0.005, 8, 6), std('#fff', { emissive: '#fff', emissiveIntensity: 0.6 }), s * 0.103, 0.035, 0.124)); const st = lump(0.02, 0.03, 0.13, (x, y, z) => 1 - 0.3 * z, blk, 20, 12); st.position.set(s * 0.075, 0.058, 0.0); st.rotation.y = -s * 0.16; H.add(st); }
  const crest = [-1, 1].map((s) => { const c = new THREE.Group(); c.position.set(s * 0.03, 0.045, -0.09); c.add(horn([[0, 0, 0], [s * 0.02, 0.0, -0.16], [s * 0.035, -0.07, -0.33], [s * 0.05, -0.19, -0.47]], 0.017, 0.003, blk, 22, 7)); H.add(c); return c; });
  // the hat: woven straw, a little worn at the edge
  const hat = new THREE.Group(); hat.position.set(0, 0.105, -0.02); hat.rotation.set(-0.1, 0, 0.05); hat.scale.setScalar(0.88); { const hm = std('#ffffff', { map: hatTexture(), side: THREE.DoubleSide, roughness: 0.95 }), pr = [[0.004, 0.225], [0.06, 0.2], [0.15, 0.145], [0.26, 0.07], [0.36, 0.0], [0.4, -0.032]].map((q) => new THREE.Vector2(...q)), g = new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(18), 64), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + 0.012 * Math.sin(a * 5 + 1) * smoothstep(0.2, 0.4, r) - (r > 0.39 ? 0.018 * Math.max(0, Math.sin(a * 31)) : 0)); } g.computeVertexNormals(); hat.add(put(g, hm), put(new THREE.SphereGeometry(0.02, 12, 8), red, 0, 0.225, 0)); for (const s of [-1, 1]) hat.add(horn([[s * 0.13, 0.05, 0.02], [s * 0.115, -0.08, 0.05], [s * 0.05, -0.17, 0.06], [0, -0.18, 0.06]], 0.006, 0.006, red, 12, 5)); } H.add(hat);
  // wings that do the work of arms: shoulder, elbow, and three stiff feathers for a hand
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(), f = new THREE.Group(), w = new THREE.Group(); a.position.set(s * 0.25, 0.42, 0.04); a.rotation.order = f.rotation.order = 'YXZ'; T.add(a); const u = lump(0.075, 0.1, 0.22, (x, y, z) => 1 - 0.15 * z, grey, 22, 16); u.position.set(0, 0, 0.17); a.add(u); f.position.z = 0.34; a.add(f); const l = lump(0.055, 0.075, 0.22, (x, y, z) => 1 - 0.3 * z, grey, 22, 16); l.position.z = 0.17; f.add(l); w.position.z = 0.37; f.add(w); const fans = [];
    for (let i = 0; i < 9; i++) { const q = new THREE.Group(), k = i / 8, on = i < 4 ? a : f, z = i < 4 ? 0.05 + i * 0.085 : (i - 4) * 0.08; q.position.set(s * 0.02, -0.03, z); const x = feather(0.42 + k * 0.3, 0.13, i > 5 ? fD : fG, 0.2, 0.25); x.rotation.y = PI / 2; q.add(x); const y = feather(0.24 + k * 0.1, 0.12, fG, 0.25, 0.3); y.rotation.y = PI / 2; y.position.x = s * 0.02; q.add(y); on.add(q); fans.push({ q, k, f: i >= 4 }); }
    for (let i = 0; i < 3; i++) { const q = feather(0.17, 0.05, fD, 0.3, 0.3); q.rotation.set(-PI / 2 - 0.35 + i * 0.3, 0, (i - 1) * 0.12); q.position.set(s * 0.015, 0.02 - i * 0.02, 0); w.add(q); } return { s, a, f, w, fans };
  });
  // the bulrush: a green stem, two leaves tied for a guard, and the brown head that knocks on foreheads
  const reed = new THREE.Group(); { const gr = std('#7f9a4a', { roughness: 0.7 }), lf = std('#5f8a3c', { side: THREE.DoubleSide, roughness: 0.75 }), br2 = std('#6a3c1e', { roughness: 1 }); reed.add(horn([[0, 0, -0.24], [0, 0.004, 0.3], [0, -0.004, 0.8], [0, 0.01, 1.42]], 0.018, 0.008, gr, 26, 8)); const h = new THREE.CapsuleGeometry(0.046, 0.25, 8, 18).rotateX(PI / 2), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * nz.noise(p.getX(i) * 60, p.getZ(i) * 40 + p.getY(i) * 50); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } h.computeVertexNormals(); reed.add(put(h, br2, 0, 0.002, 1.08)); for (const s of [-1, 1]) reed.add(horn([[0, 0, 0.08], [s * 0.1, 0.03, 0.14], [s * 0.17, 0.0, 0.26], [s * 0.18, -0.08, 0.36]], 0.017, 0.003, lf, 16, 5)); for (let i = 0; i < 4; i++) reed.add(put(new THREE.TorusGeometry(0.021, 0.006, 6, 14), red, 0, 0, 0.03 + i * 0.016)); }
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: star(), color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); glint.position.set(0, 0, 1.3); glint.scale.setScalar(0.01); reed.add(glint); reed.position.z = 0.03; arms[1].w.add(reed);
  // legs: a feathered thigh, a knee that bends the wrong way, long toes
  const legs = [-1, 1].map((s) => {
    const h = new THREE.Group(), k = new THREE.Group(), f = new THREE.Group(); h.position.set(s * 0.11, 1.0, -0.02); B.add(h); const th = lump(0.085, 0.2, 0.1, (x, y) => 1 - 0.35 * smoothstep(0.2, -1, y), grey, 22, 16); th.position.y = -0.1; h.add(th, put(new THREE.CylinderGeometry(0.02, 0.017, 0.36, 10), leg, 0, -0.32, 0)); k.position.y = -0.5; h.add(k); k.add(put(new THREE.SphereGeometry(0.031, 12, 10), leg), put(new THREE.CylinderGeometry(0.017, 0.019, 0.48, 10), leg, 0, -0.24, 0)); f.position.y = -0.485; k.add(f);
    for (const a of [-0.5, 0, 0.5, PI]) { const L = a === PI ? 0.12 : 0.23; f.add(horn([[0, 0.01, 0], [Math.sin(a) * L * 0.5, 0.012, Math.cos(a) * L * 0.5], [Math.sin(a) * L, -0.012, Math.cos(a) * L]], 0.015, 0.006, leg, 8, 6)); } return { s, h, k, f };
  });
  neck.mesh.removeFromParent(); hat.updateMatrix(); bakeJoints(B, [T, H, J, ...crest, reed, glint, ...arms.flatMap((a) => [a.a, a.f, a.w, ...a.fans.map((q) => q.q)]), ...legs.flatMap((l) => [l.h, l.k, l.f])]); T.add(neck.mesh);
  return { G, B, T, H, J, neck, crest, arms, reed, glint, legs, eyeM };
}
let starT; function star() { if (starT) return starT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); const q = x.createRadialGradient(0, 0, 0, 0, 0, 60); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.12, 'rgba(255,255,255,.8)'); q.addColorStop(0.4, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; for (let k = 0; k < 4; k++) { x.rotate(PI / 2); x.beginPath(); x.moveTo(-5, 0); x.lineTo(0, -62); x.lineTo(5, 0); x.fill(); } x.beginPath(); x.arc(0, 0, 60, 0, 7); x.fill(); starT = new THREE.CanvasTexture(c); return starT; }

// shoulder pitch, shoulder out, elbow, wrist: how the sword arm and the other one stand in every pose
const POSE = {
  quiete: [[1.25, 0.1, -0.2, 0.55], [1.3, 0.12, -0.35, 0]], guardia: [[0.75, 0.25, -0.95, -0.55], [1.0, 0.35, -1.2, 0]], alta: [[-1.35, 0.3, -0.45, -0.6], [0.5, 0.7, -0.5, 0]], taglio: [[0.35, -0.15, 0.05, 0.12], [0.9, 0.9, -0.3, 0]],
  raccolta: [[0.5, 1.35, -0.2, 0.0], [0.4, 1.2, -0.3, 0]], giro: [[0.12, 1.5, 0, 0.05], [0.12, 1.5, 0, 0]], testa: [[-0.9, -0.5, -0.9, 0.75], [-0.6, -0.4, -1.0, 0]], aperta: [[0.9, 0.9, -0.1, 0.5], [0.8, 1.0, 0, 0]], inchino: [[1.1, -0.35, -1.15, 0.5], [1.1, -0.3, -1.2, 0]], volo: [[0.1, 1.45, 0, 0.6], [0.1, 1.45, 0, 0]],
};
const RAISE = 0.66, WIND = 0.86;
export class Airone extends Enemy {
  constructor(game, x, z) {
    super(game, x, z, { hp: 30, radius: 0.45, height: 2, aggro: 60, drops: [] }); this.boss = this.noFling = this.noGold = this.stays = true; this.name = 'Maestro Airone'; this.targetable = false; this.lesson = -1; this.M = makeHeron(); this.obj.add(this.M.G); noSnow(this.obj); this.init(); this.p = [[...POSE.quiete[0]], [...POSE.quiete[1]]]; this.spin = 0; this.lift = 0; this.one = 1; this.lean = 0; this.coil = 0; this.fan = 0; this.bowK = 0; this.jaw = 0; this.phase = 0; this.side = 1; this.combo = 0; this.center = V(x, 0, z); this.R0 = 6; this.look = V(); this.setState('attesa'); this.pose(0.016, 0);
  }
  get aimY() { return 1.5; }
  get open() { return ['stordito', 'aperta', 'fiato'].includes(this.state); }
  get duel() { return this.lesson === 4; }
  // what a blow does depends on what he is teaching: 0 parry, 1 thrust, 2 falling blow, 3 dodge, 4 the duel
  hurt(d, info) {
    const g = this.game, k = info?.kind, M = g.maestro; if (!this.awake || this.invuln > 0 || ['inchino', 'balzo', 'attesa', 'salto', 'fine'].includes(this.state)) return false; if (k === 'arrow' || k === 'gust') { this.invuln = 0.3; g.audio.play('swing', { pitch: 1.5 }); return 'blocked'; }
    const L = this.lesson, key = L === 1 ? k === 'thrust' : L === 2 ? k === 'plunge' : false;
    if (!this.duel) { if (key) { this.invuln = 0.6; this.flashT = 0.1; this.back(); M.good(); return true; } if (L === 0 && this.open) { this.invuln = 0.4; this.flashT = 0.1; return true; } this.invuln = 0.25; this.parry = 0.3; M.wrong(k); return 'blocked'; }
    if (!this.open) { if ((k === 'thrust' && this.state !== 'alta') || k === 'plunge') { this.setState('aperta'); g.race.pop(k === 'thrust' ? 'Guardia rotta!' : 'Dall\'alto!', 'ok'); g.audio.play('hitMetal', { pitch: 0.8 }); } else { this.invuln = 0.2; this.parry = 0.3; g.audio.play('clack', { vol: 0.8, pitch: 1.2 }); if (g.ui.tip) g.ui.tip('airone', '<b>La canna para tutto, da ferma.</b> Usa quello che sai: parata al momento giusto, affondo dalla capriola, caduta dall\'alto.', 8); return 'blocked'; } }
    this.invuln = 0.12; d = Math.min(d, 4); this.hp -= d / (g.secondo ? g.secondo.tough : 1); this.flashT = 0.12; g.particles.emit({ x: this.pos.x, y: this.pos.y + 1.5, z: this.pos.z, count: 7, spread: 0.3, velSpread: 2, vy: 1.4, gravity: 1.2, drag: 2, color: '#aab8cc', color2: '#ffffff', size: 0.13, size1: 0.08, life: 1.3, additive: false });
    if (this.hp <= 0) { this.hp = 0; g.ui.bossBar(0, this.name); this.awake = false; this.targetable = false; if (g.player.lockTarget === this) g.player.setLock(null); this.setState('fine'); M.won(); return true; }
    g.ui.bossBar(this.hp / this.maxHp, this.name); const ph = this.hp <= 11 ? 2 : this.hp <= 21 ? 1 : 0; if (ph > this.phase) { this.phase = ph; this.back(true); } return true;
  }
  // called by the player's own technique (entities/tecniche.js)
  daze() { if (!this.awake) return; this.setState('stordito'); this.game.maestro.parried(); }
  back(dive) { this.jump = [this.pos.x, this.pos.z]; const a = this.angleToPlayer() + PI + (Math.random() - 0.5) * 1.2, r = 5.2; this.jto = this.inside(this.pos.x + Math.sin(a) * r, this.pos.z + Math.cos(a) * r); this.dive = !!dive; this.setState('balzo'); this.game.audio.play('flap', { vol: 0.9, pitch: 0.9 }); this.plumes(8); }
  inside(x, z) { const dx = x - this.center.x, dz = z - this.center.z, r = Math.hypot(dx, dz), m = this.R0 - 0.8; return r > m ? [this.center.x + dx / r * m, this.center.z + dz / r * m] : [x, z]; }
  plumes(n) { this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 1.2, z: this.pos.z, count: n, spread: 0.4, velSpread: 1.6, vy: 1, gravity: 0.8, drag: 1.6, color: '#8f9db2', color2: '#f1efe8', size: 0.15, size1: 0.1, life: 1.8, additive: false }); }
  start(lesson, first = 'guardia') { this.lesson = lesson; this.awake = true; this.targetable = true; this.phase = 0; this.hp = this.maxHp; this.combo = 0; this.setState(first); }
  rest() { this.awake = false; this.targetable = false; this.lesson = -1; this.lift = 0; this.spin = 0; this.jump = null; this.setState('attesa'); if (this.game.player.lockTarget === this) this.game.player.setLock(null); }
  strike(range, arc, opts) { const p = this.player, d = this.distToPlayer(), a = this.angleToPlayer(); if (d > range || Math.cos(a - this.yaw) < arc || Math.abs(p.pos.y - this.pos.y) > 1.6) return null; return this.game.damagePlayer(opts.dmg, this.pos, { knock: 7, soft: !this.duel, mercy: true, ...opts }); }
  plan() {
    const L = this.lesson, r = Math.random(); if (L === 0) { this.combo = 1; this.raise(); return; } if (L === 3) { this.setState('raccolta'); this.game.audio.play('chargeReady', { pitch: 0.62 }); return; } if (L === 1 || L === 2) { if (r < 0.3) { this.combo = 1; this.raise(); } else this.setState(L === 2 ? 'testa' : 'guardia'); return; }
    const d = this.distToPlayer(); if (d > 6 && r < 0.6) { this.dive = true; this.jump = null; this.back(true); this.jto = this.inside(this.player.pos.x, this.player.pos.z); return; } if (r < 0.34) { this.setState('raccolta'); this.game.audio.play('chargeReady', { pitch: 0.62 }); return; } this.combo = 1 + Math.floor(Math.random() * (1.7 + this.phase)); this.raise();
  }
  raise() { this.hit = false; this.setState('alta'); this.game.audio.play('chargeReady', { pitch: 1.35, vol: 0.55 }); }
  update(dt) {
    const g = this.game; if (!this.baseUpdate(dt)) return; const p = this.player, d = this.distToPlayer(), a = this.angleToPlayer(), play = g.mode === 'play', q = this.duel ? 1 + this.phase * 0.16 : 1; let walk = 0, turn = 0; const go = (y, v) => { this.pos.x += Math.sin(y) * v * dt; this.pos.z += Math.cos(y) * v * dt; walk = Math.max(walk, Math.min(1, Math.abs(v) / 2.4)); };
    if (this.awake) switch (this.state) {
      case 'guardia': case 'testa': { turn = 6; const want = this.lesson === 1 ? 4.6 : 3.4; if (Math.abs(d - want) > 0.35) go(d > want ? a : a + PI, clamp(Math.abs(d - want), 0, 1) * 2.6 * q); if (this.duel || this.lesson === 1) go(a + PI / 2 * this.side, 1.1 * q); if (play && this.st > (this.duel ? 1.35 / q : this.lesson === 1 || this.lesson === 2 ? 3.4 : 1.7)) { if (Math.random() < 0.4) this.side = -this.side; this.plan(); } break; }
      case 'alta': turn = 7; if (d > 2.0) go(a, Math.min(4.6, (d - 1.7) * 5) * q); if (this.st > RAISE / Math.sqrt(q)) { this.setState('taglio'); g.audio.play('swing', { pitch: 0.75 }); } break;
      case 'taglio': if (!this.hit && this.st > 0.07) { this.hit = true; const r = this.strike(2.45, 0.35, { dmg: 2 }); if (r === true) M_tap(g); if (this.state !== 'taglio') break; if (r === 'blocked') g.audio.play('clack', { pitch: 0.9 }); } if (this.st > 0.3) { if (--this.combo > 0) this.raise(); else this.setState('fiato'); } break;
      case 'raccolta': turn = this.st < 0.6 ? 6 : 0; if (d > 2.6 && this.st < 0.65) go(a, 3.6 * q); if (this.st > WIND / Math.sqrt(q)) { this.setState('giro'); this.hit = false; g.audio.play('swingBig', { pitch: 0.95 }); } break;
      case 'giro': this.spin = Math.min(1, this.st / 0.36) * 2 * PI; if (this.st > 0.05 && this.st < 0.2 && !this.hit) { const n = this.nearMiss, r = this.strike(3.1, -1.1, { dmg: 3, blockable: false, knock: 11 }); if (r === true) { this.hit = true; M_tap(g); } void n; } if (this.st > 0.08 && !this.ring) { this.ring = true; g.particles.ring(this.pos.x, this.pos.y + 0.5, this.pos.z, '#ffb070', 3.2, 30); } if (this.st > 0.42) { this.spin = 0; this.ring = false; this.setState('fiato'); } break;
      case 'fiato': turn = 2; if (this.st > (this.duel ? 1.25 - this.phase * 0.18 : 0.9)) this.setState(this.lesson === 2 ? 'testa' : 'guardia'); break;
      case 'stordito': case 'aperta': if (this.st > (this.state === 'stordito' ? 1.7 : 1.35)) this.setState('guardia'); break;
      case 'balzo': { const T = this.dive ? 0.95 : 0.6, u = clamp(this.st / T, 0, 1), e = u * u * (3 - 2 * u); if (!this.jump) this.jump = [this.pos.x, this.pos.z]; if (this.dive && this.duel && u < 0.5 && !this.fixed) this.jto = this.inside(p.pos.x, p.pos.z); this.pos.x = lerp(this.jump[0], this.jto[0], e); this.pos.z = lerp(this.jump[1], this.jto[1], e); this.lift = Math.sin(u * PI) * (this.dive ? 3.4 : 1.5); turn = 8; if (u >= 1) { this.lift = 0; this.jump = null; if (this.dive) { g.particles.ring(this.pos.x, this.pos.y + 0.15, this.pos.z, '#cfe0f4', 3, 34); g.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 12, g.level.dustColor); g.audio.play('stomp', { vol: 0.6, pitch: 1.4 }); if (this.duel && p.onGround) { const r = this.strike(2.4, -1.1, { dmg: 2, blockable: false }); if (r === true) M_tap(g); } } this.setState(this.duel ? 'fiato' : this.lesson === 2 ? 'testa' : 'guardia'); } break; }
      default: break;
    } else if (this.state === 'attesa' && d < 9) turn = 1.4;
    if (this.state === 'inchino' || this.state === 'fine') turn = 4;
    if (turn) this.yaw = dampAngle(this.yaw, a, turn, dt);
    if (this.awake) { const [x, z] = this.inside(this.pos.x, this.pos.z); const r = this.state === 'balzo' ? { x, z } : g.level.collision.resolve(x, z, this.radius, this.pos.y, 1.8, this); this.pos.x = r.x; this.pos.z = r.z; }
    if (this.state !== 'salto') this.pos.y = g.level.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.8); this.knock.set(0, 0, 0); const C = g.camera.position; if ((C.x - this.pos.x) ** 2 + (C.z - this.pos.z) ** 2 < 8100) this.pose(dt, walk); else { this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw; }
  }
  pose(dt, walk) {
    const s = this.state, t = this.t, st = this.st, M = this.M; this.parry = Math.max(0, (this.parry || 0) - dt); const name = this.parry > 0 && ['guardia', 'fiato'].includes(s) ? 'testa' : { attesa: 'quiete', guardia: 'guardia', testa: 'testa', alta: 'alta', taglio: 'taglio', raccolta: 'raccolta', giro: 'giro', fiato: this.duel ? 'aperta' : 'quiete', stordito: 'aperta', aperta: 'aperta', balzo: 'volo', salto: 'volo', inchino: 'inchino', fine: 'inchino' }[s] || 'quiete', P = POSE[name], fast = s === 'taglio' ? 38 : s === 'giro' || this.parry > 0 ? 24 : 10;
    for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) this.p[i][k] = damp(this.p[i][k], P[i][k], fast, dt); const air = s === 'balzo' || s === 'salto', flap = air ? Math.sin(t * 17) * 0.75 : 0, br = Math.sin(t * 1.5);
    M.arms.forEach((A) => { const q = this.p[A.s > 0 ? 0 : 1]; A.a.rotation.set(q[0] + br * 0.02 + (s === 'stordito' ? Math.sin(t * 13) * 0.08 : 0), A.s * q[1], A.s * (air ? 0.25 + flap : 0)); A.f.rotation.set(q[2] + (air ? flap * 0.2 : 0), 0, 0); A.w.rotation.x = q[3]; });
    this.fan = damp(this.fan, air || s === 'giro' ? 1 : s === 'raccolta' || s === 'aperta' ? 0.6 : 0, 11, dt); for (const A of M.arms) for (const f of A.fans) f.q.rotation.set(lerp(-0.95 + f.k * 0.25 - (f.f ? this.p[A.s > 0 ? 0 : 1][2] * 0.6 : 0), 0.35 - f.k * 0.8, this.fan) + Math.sin(t * 2.2 + f.k * 4) * 0.025, 0, A.s * lerp(0.05 + f.k * 0.02, air ? 1.35 : 1.0, this.fan));
    this.bowK = damp(this.bowK, s === 'inchino' && st > 0.2 && st < 1.7 ? 1 : s === 'fine' ? 1 : 0, 5, dt); this.lean = damp(this.lean, s === 'taglio' ? 0.5 : s === 'alta' ? -0.2 : s === 'raccolta' ? 0.22 : s === 'aperta' || s === 'stordito' ? -0.28 : air ? 0.5 : s === 'attesa' ? 0 : 0.1, s === 'taglio' ? 22 : 8, dt); this.coil = damp(this.coil, s === 'attesa' ? 0.55 : s === 'raccolta' || s === 'alta' ? 0.9 : s === 'taglio' ? 0.05 : s === 'testa' ? 0.8 : air ? 0.2 : 0.4, s === 'taglio' ? 20 : 7, dt);
    this.one = damp(this.one, s === 'attesa' && !this.walkTo ? 1 : s === 'raccolta' ? 0.7 : 0, 6, dt); M.T.rotation.set(this.lean + this.bowK * 0.75, 0, this.one * -0.05 + (s === 'stordito' ? Math.sin(t * 5) * 0.09 : 0)); M.B.position.y = this.lift - this.bowK * 0.05 - (s === 'raccolta' ? 0.14 * Math.min(1, st * 4) : 0) + br * 0.008 + Math.abs(Math.sin(t * 9)) * 0.03 * walk; M.B.rotation.y = this.spin;
    // the neck: an S that coils and uncoils; the head stays level whatever the body does, as every heron's does
    const c = this.coil, L = 0.98 - c * 0.42, n = M.neck.pt, dz = this.bowK * 0.1 + (s === 'taglio' ? 0.22 : 0), sx = Math.sin(t * 0.7) * 0.02 + (s === 'stordito' ? Math.sin(t * 5) * 0.09 : 0); n[0].set(0, 0.46, 0.13); n[1].set(sx * 0.4, 0.62, 0.26 + c * 0.1); n[2].set(sx * 0.8, 0.6 + L * 0.3, 0.17 - c * 0.17); n[3].set(sx, 0.52 + L * 0.72, 0.07 + dz * 0.6 - c * 0.02); n[4].set(sx, 0.5 + L * 0.95, 0.17 + dz); M.neck.set(); M.H.position.set(n[4].x, n[4].y + 0.02, n[4].z + 0.05);
    const p = this.player, near = this.distToPlayer() < 9, ya = near ? clamp(Math.atan2(Math.sin(this.angleToPlayer() - this.yaw), Math.cos(this.angleToPlayer() - this.yaw)), -1.1, 1.1) : Math.sin(t * 0.31) * 0.7; this.hy = damp(this.hy || 0, s === 'giro' ? 0 : ya, 5, dt); M.H.rotation.set(-this.lean - this.bowK * 0.35 + (near ? clamp((this.pos.y + 1.9 - p.pos.y - 1.4) * 0.1, -0.2, 0.3) : 0.06) + (s === 'stordito' ? Math.sin(t * 11) * 0.1 : 0), this.hy, sx * 2 + Math.sin(t * 0.43) * 0.05, 'YXZ'); this.jaw = damp(this.jaw, this.talking ? 0.12 + Math.max(0, Math.sin(t * 15)) * 0.2 : s === 'stordito' ? 0.3 : 0, 18, dt); M.J.rotation.x = this.jaw; M.crest.forEach((q, i) => q.rotation.set(Math.sin(t * 2.1 + i) * 0.07 + this.lean * 0.3 + (s === 'taglio' ? 0.4 : 0), 0, Math.sin(t * 1.7 + i * 2) * 0.05));
    for (const l of M.legs) { const i = l.s > 0 ? 1 : 0, q = t * 9 + i * PI, u = Math.max(0, Math.sin(q)) * walk, o = l.s < 0 ? this.one : 0, h = 0.95 * o + u * 0.55 + Math.cos(q) * 0.3 * walk, tuck = air ? 1 : 0; l.h.rotation.x = lerp(-h - (s === 'taglio' ? (l.s > 0 ? 0.45 : -0.35) : 0) + (s === 'raccolta' ? -0.3 : 0), 1.0, tuck); l.k.rotation.x = lerp(1.9 * o + u * 0.9 + (s === 'raccolta' ? 0.55 : 0) + (s === 'taglio' && l.s > 0 ? 0.35 : 0), 0.15, tuck); l.f.rotation.x = lerp(-0.6 * o + (o > 0.5 ? 0.9 : 0) - (o < 0.5 ? l.h.rotation.x + l.k.rotation.x : 0), 0.9, tuck); }
    // the glint on the tip: white asks for a parry, red asks to be somewhere else
    const lit = s === 'alta' ? 1 : s === 'raccolta' ? 2 : 0, gm = M.glint.material; if (lit) gm.color.set(lit === 1 ? '#ffffff' : '#ff5a3c'); const gk = lit ? smoothstep(0.1, 0.32, st) * (1 + 0.25 * Math.sin(t * 30)) : 0; gm.opacity = damp(gm.opacity, Math.min(1, gk), 20, dt); M.glint.scale.setScalar(0.05 + gm.opacity * 1.15); gm.rotation = t * 1.4;
    this.obj.position.copy(this.pos); this.obj.rotation.set(0, this.yaw, 0);
  }
}
const M_tap = (g) => { g.audio.play('knock', { vol: 0.9, pitch: 1.15 }); };
