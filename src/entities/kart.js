// The vegetable karts, and how they drive. A kart lives on the road's own measures (see world/nastro.js): s along, d across,
// h above; a is where the nose points against the road. The bend pushes, the wheel pulls, and a slide held long enough pays.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit } from '../world/treno.js';
import { Rig } from './rig.js';
import { comb } from './wear.js';
import { NPCS } from '../game/story.js';
import { clamp, damp, lerp, smoothstep } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, C = (h) => new THREE.Color(h), M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), V0 = V(), V1 = V(), E0 = new THREE.Euler();
export const VMAX = 27, LUNGO = 2.3, LARGO = 1.5;
const mt = (o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.defines = { ...m.defines, NOSNOW: '' }; return m; };

// who races, in what
export const PILOTI = [
  { id: 'arin', nome: 'Arin', ort: 'zucca', col: '#ffb040', y: 0.52 },
  { id: 'pia', nome: 'Pia', ort: 'pomodoro', col: '#ff5a4a', y: 0.6, abi: 0.968, stile: 0.5 },
  { id: 'gino', nome: 'Gino', ort: 'melanzana', col: '#a86ad8', y: 0.5, abi: 0.952, stile: 0.1 },
  { id: 'bruno', nome: 'Bruno', ort: 'cavolo', col: '#9ad86a', y: 0.48, abi: 0.96, stile: 0.2 },
  { id: 'lena', nome: 'Lena', ort: 'baccello', col: '#5ad89a', y: 0.52, abi: 0.985, stile: 0.35 },
  { id: 'tomas', nome: 'Tomas', ort: 'carota', col: '#ff8a3a', y: 0.48, abi: 0.978, stile: 0.3 },
  { id: 'brando', nome: 'Brando', ort: 'peperone', col: '#ffd84a', y: 0.44, abi: 0.972, stile: 0.15 },
  { id: 'lampo', nome: 'Lampo', ort: 'lumaca', col: '#ffe07a', y: 0, abi: 1.004, stile: 0.6 },
];

// ---------------------------------------------------------------- models
// a round vegetable, open on top: k(φ) shapes the ribs, col(φ, y) paints
function guscio(rx, ry, rz, t0, t1, k, col, ns = 48, nt = 14) {
  const g = new THREE.SphereGeometry(1, ns, nt, 0, TAU, t0, t1 - t0), P = g.attributes.position, K = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), f = Math.atan2(x, z), r = k(f, y); P.setXYZ(i, x * r * rx, y * ry, z * r * rz); c.set(col(f, y)); K.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
}
const mix = (a, b, k) => C(a).lerp(C(b), clamp(k, 0, 1));
const ORTAGGI = {
  zucca: (K) => { K.add('t', guscio(0.86, 0.62, 1.12, PI * 0.33, PI * 0.8, (f) => 1 - 0.1 * Math.abs(Math.cos(f * 5)) ** 3, (f, y) => mix('#c8560e', '#ff9226', 0.25 + 0.75 * (1 - Math.abs(Math.cos(f * 5)) ** 2) + y * 0.2), 80), '#fff', 0, 0.72, 0).cyl('t', 0.05, 0.1, 0.3, '#5a8a2a', 0, 0.98, 0.86, [0.8, 0, 0], 7).add('t', new THREE.CircleGeometry(0.24, 7).scale(1, 1.3, 1).rotateX(-1.2), '#4f9a2c', 0.2, 1, 0.82); for (const s of [-1, 1]) K.add('t', new THREE.ConeGeometry(0.15, 0.03, 3).rotateX(PI / 2), '#fff0a0', s * 0.34, 0.86, 1.06, [0, s * 0.3, 0]); for (let i = -2; i < 3; i++) K.box('t', 0.09, 0.1, 0.04, i % 2 ? '#7a2a08' : '#fff0a0', i * 0.12, 0.56 + Math.abs(i) * 0.05, 1.06 - i * i * 0.025, [0, i * 0.1, 0], 0.01); },
  pomodoro: (K) => { K.add('t', guscio(0.84, 0.62, 0.98, PI * 0.34, PI * 0.82, (f) => 1 - 0.035 * Math.abs(Math.cos(f * 3)) ** 4, (f, y) => mix('#b81a14', '#ff4a30', 0.5 + y * 0.6)), '#fff', 0, 0.72, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; K.add('t', new THREE.ConeGeometry(0.11, 0.62, 4).scale(1, 1, 0.25).rotateX(PI / 2 + 0.35).translate(0, 0, 0.62).rotateY(a), '#3f8a2a', 0, 1.1, 0); } K.ball('t', 0.09, '#ffffff', 0.4, 0.98, 0.72, [1.6, 0.8, 0.5]); },
  melanzana: (K) => { K.add('t', guscio(0.72, 0.52, 1.36, PI * 0.3, PI * 0.84, (f) => 1 + 0.12 * Math.cos(f), (f, y) => mix('#2a1038', '#6a3a94', 0.35 + y * 0.8), 40), '#fff', 0, 0.68, 0.05); for (let i = 0; i < 6; i++) K.add('t', new THREE.ConeGeometry(0.2, 0.7, 4).scale(1, 1, 0.3).translate(0, 0.42, 0).rotateX(0.55).rotateY(0).rotateZ(i / 6 * TAU), '#5a8a3a', 0, 0.72, -1.4, [PI / 2, 0, 0]); K.cyl('t', 0.07, 0.1, 0.42, '#6a9a44', 0, 0.76, -1.5, [PI / 2 - 0.3, 0, 0], 8); },
  cavolo: (K) => { for (let q = 0; q < 4; q++) K.add('t', guscio(0.76 + q * 0.09, 0.5 + q * 0.03, 0.96 + q * 0.09, PI * (0.36 + q * 0.05), PI * 0.84, (f) => 1 + 0.045 * Math.sin(f * (7 + q * 2) + q) + 0.02 * Math.sin(f * 23), (f, y) => mix('#e4f4b4', '#6aa83a', q * 0.24 + 0.16 * Math.sin(f * 9 + q) + y * 0.25), 64), '#fff', 0, 0.68 - q * 0.02, 0); },
  carota: (K) => { const g = new THREE.CylinderGeometry(0.62, 0.07, 3, 26, 14).rotateX(-PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), r = 1 + 0.035 * Math.sin(z * 17); P.setXY(i, P.getX(i) * r, P.getY(i) * r * 0.86); if (P.getY(i) > 0.18 && z > -1.1 && z < 0.5) P.setY(i, 0.18); } K.add('t', g, '#ff7a1e', 0, 0.62, 0.15).box('t', 0.8, 0.04, 1.2, '#c8500e', 0, 0.79, -0.3, null, 0.01); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = 0.8 + (i % 3) * 0.2; K.add('t', new THREE.ConeGeometry(0.09, l, 5).translate(0, l / 2, 0).rotateX(-PI / 2 + Math.sin(a) * 0.55).rotateY(Math.cos(a) * 0.55), i % 2 ? '#4fa83a' : '#3a8a2c', 0, 0.68, -1.3); } },
  baccello: (K) => { const g = guscio(0.68, 0.56, 1.5, PI * 0.42, PI * 0.86, (f) => 1 - 0.1 * Math.abs(Math.sin(f)) ** 8, (f, y) => mix('#3f8a2a', '#8ad84a', 0.55 + y), 52); K.add('t', g, '#fff', 0, 0.72, 0); for (const [z, r] of [[0.62, 0.34], [1.05, 0.25], [-0.98, 0.3]]) K.ball('t', r, '#9ae45a', 0, 0.7, z); K.add('t', new THREE.TorusGeometry(0.16, 0.035, 6, 16, PI * 1.4), '#5aa83a', 0, 0.95, 1.55, [0, PI / 2, 0]).cyl('t', 0.03, 0.05, 0.34, '#4a8a2a', 0, 0.86, -1.55, [-0.9, 0, 0], 6); },
  peperone: (K) => { K.add('t', guscio(0.86, 0.66, 1.05, PI * 0.33, PI * 0.8, (f, y) => (1 - 0.16 * Math.abs(Math.cos(f * 2)) ** 5) * (1 + y * 0.12), (f, y) => mix('#c88a0a', '#ffd22e', 0.6 + y * 0.6), 60), '#fff', 0, 0.72, 0).cyl('t', 0.06, 0.12, 0.36, '#4a8a2a', 0, 1, -0.94, [-0.8, 0, 0], 7); for (const s of [-1, 1]) K.add('t', new THREE.CylinderGeometry(0.1, 0.13, 0.7, 10, 1, true).rotateX(PI / 2 - 0.35), '#5a5560', s * 0.42, 0.78, -1.05); },
  lumaca: (K) => { const n = 60, r = (k) => 0.12 + k * 0.62; for (let i = 0; i < n; i++) { const k = i / n, a = k * TAU * 2.3; K.add('t', new THREE.SphereGeometry(0.07 + k * 0.23, 12, 9).scale(1.25 - k * 0.1, 1, 1), mix('#ffd24a', '#e8582a', 0.5 + 0.5 * Math.sin(k * 26)), 0, 1.02 + Math.cos(a) * r(k) * 0.75, -0.42 - Math.sin(a) * r(k) * 0.75); } K.add('t', new THREE.SphereGeometry(1, 24, 14).scale(0.4, 0.24, 1.3), '#f0d8a0', 0, 0.42, 0.05).add('t', new THREE.CylinderGeometry(0.2, 0.3, 0.8, 16).rotateX(0.35), '#f0d8a0', 0, 0.84, 0.98).ball('t', 0.32, '#f4deaa', 0, 1.26, 1.14, [1, 0.95, 1.1]); for (const s of [-1, 1]) K.cyl('t', 0.035, 0.05, 0.42, '#f0d8a0', s * 0.17, 1.66, 1.1, [0.15, 0, -s * 0.25], 8).ball('t', 0.11, '#ffffff', s * 0.23, 1.88, 1.14).ball('t', 0.06, '#1a1424', s * 0.24, 1.89, 1.22).ball('t', 0.05, '#ff9a8a', s * 0.2, 1.18, 1.42, [1.2, 0.8, 0.5]); K.add('t', new THREE.TorusGeometry(0.33, 0.035, 8, 24), '#5a3a2a', 0, 1.32, 1.12, [1.45, 0, 0]); for (const s of [-1, 1]) K.add('t', new THREE.TorusGeometry(0.11, 0.03, 8, 18), '#5a3a2a', s * 0.13, 1.42, 1.42).add('t', new THREE.CircleGeometry(0.1, 16), '#8ad8ff', s * 0.13, 1.42, 1.43); K.add('t', new THREE.TorusGeometry(0.12, 0.022, 6, 14, PI).rotateZ(PI), '#7a3a2a', 0, 1.16, 1.47); for (const s of [-1, 1]) K.cyl('t', 0.09, 0.12, 0.8, '#d8dce4', s * 0.36, 0.62, -1.1, [PI / 2 - 0.3, 0, 0], 12).add('t', new THREE.ConeGeometry(0.1, 0.3, 10).rotateX(-PI / 2 - 0.3), '#ff9a3a', s * 0.36, 0.76, -1.6); },
};
export function modello(ort) {
  const K = new Kit(), leg = '#a8743c'; ORTAGGI[ort](K); if (ort !== 'lumaca') { K.box('t', 0.96, 0.09, 2, leg, 0, 0.3, 0, null, 0.02).box('t', 0.8, 0.1, 0.5, '#7a2a3a', 0, 0.5, -0.36, null, 0.04).box('t', 0.8, 0.7, 0.12, '#7a2a3a', 0, 0.86, -0.66, [-0.16, 0, 0], 0.05).cyl('t', 0.03, 0.03, 0.62, '#5a4030', 0, 0.86, 0.5, [-0.95, 0, 0], 8).add('t', new THREE.TorusGeometry(0.21, 0.04, 8, 24), '#f4e8f0', 0, 1.02, 0.28, [-0.5, 0, 0]).add('t', new THREE.TorusGeometry(0.12, 0.025, 6, 20), '#c89ac8', 0, 1.02, 0.28, [-0.5, 0, 0]); for (const s of [-1, 1]) K.cyl('t', 0.075, 0.075, 0.52, '#f0f4dc', s * 0.27, 0.5, -1.12, [PI / 2 - 0.25, 0, 0], 12).cyl('t', 0.085, 0.077, 0.22, '#7ab84a', s * 0.27, 0.58, -1.42, [PI / 2 - 0.25, 0, 0], 12); }
  for (const z of [0.78, -0.78]) K.cyl('t', 0.05, 0.05, 1.42, '#6a4a30', 0, 0.36, z, [0, 0, PI / 2], 8); return mergeGeometries(K.P.t);
}
// a slice of cucumber
export function ruota() { const K = new Kit(); K.cyl('t', 0.36, 0.36, 0.24, '#3a7a2c', 0, 0, 0, [0, 0, PI / 2], 28); for (const s of [-1, 1]) { K.add('t', new THREE.CylinderGeometry(0.325, 0.325, 0.02, 28).rotateZ(PI / 2), '#c4e890', s * 0.122, 0, 0).add('t', new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20).rotateZ(PI / 2), '#e4f6b8', s * 0.13, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.add('t', new THREE.SphereGeometry(0.035, 6, 5).scale(0.4, 1.7, 1).rotateX(a), '#f8fce0', s * 0.142, Math.cos(a) * 0.2, Math.sin(a) * 0.2); } K.ball('t', 0.06, '#ffd050', s * 0.14, 0, 0); } return mergeGeometries(K.P.t); }
export const RUOTE = [[0.76, 0.36, 0.78], [-0.76, 0.36, 0.78], [0.78, 0.36, -0.78], [-0.78, 0.36, -0.78]];

export class Parco {
  // every kart of a race: bodies, one instanced mesh for all the wheels, the drivers
  constructor(scene) { this.S = scene; this.G = new THREE.Group(); scene.add(this.G); this.mat = mt({ roughness: 0.42, side: THREE.DoubleSide }); this.k = []; this.ru = new THREE.InstancedMesh(ruota(), this.mat, 32); this.ru.castShadow = true; this.ru.frustumCulled = false; this.ru.count = 0; this.G.add(this.ru); }
  add(p) {
    const G = new THREE.Group(), B = new THREE.Group(), m = new THREE.Mesh(modello(p.ort), this.mat); m.castShadow = m.receiveShadow = true; B.add(m); G.add(B); let rig = null; const r = NPCS.find((q) => q.id === p.id)?.rig; if (r) { rig = new Rig(r.model, { ...r, show: [] }); if (r.hair) comb(rig, r.hair[0], r.hair[1]); rig.play('Sit_Chair_Idle', { fade: 0 }); rig.root.position.set(0, p.y - (r.scale - 0.56) * 0.5, -0.34); B.add(rig.root); }
    const bo = new THREE.Mesh(new THREE.SphereGeometry(1.65, 28, 18), new THREE.MeshBasicMaterial({ color: '#a8f0ff', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending })); bo.position.y = 0.95; bo.visible = false; G.add(bo); this.G.add(G); const o = { G, B, rig, bo, giro: 0, i: this.k.length }; this.k.push(o); this.ru.count = this.k.length * 4; return o;
  }
  ruote(o, ster, v, dt) { o.giro += v * dt / 0.36; for (let j = 0; j < 4; j++) { const [x, y, z] = RUOTE[j]; Q0.setFromEuler(E0.set(o.giro, j < 2 ? -ster * 0.42 : 0, 0, 'YXZ')); M4.compose(V0.set(x, y, z), Q0, V1.set(1, 1, 1)); M4.premultiply(o.B.matrix).premultiply(o.G.matrix); this.ru.setMatrixAt(o.i * 4 + j, M4); } this.ru.instanceMatrix.needsUpdate = true; }
  nascondi(o) { o.G.visible = false; M4.makeScale(0, 0, 0); for (let j = 0; j < 4; j++) this.ru.setMatrixAt(o.i * 4 + j, M4); }
  via() { this.S.remove(this.G); this.ru.dispose(); }
}

// ---------------------------------------------------------------- how one drives
export const CARICA = [0.75, 1.55, 2.6], SPINTE = [0.75, 1.25, 1.95], LUCE = ['#6ad0ff', '#ffb030', '#d86aff'];
export class Kart {
  constructor(gara, p, i) {
    this.G = gara; this.p = p; this.i = i; this.nome = p.nome; this.io = i === 0; this.io2 = false; this.s = this.d = this.h = this.v = this.a = this.vh = this.ster = 0; this.prog = 0; this.spinta = 0; this.dr = 0; this.car = 0; this.gira = 0; this.bolla = 0; this.inv = 0; this.semi = 0; this.ogg = null; this.n = 0; this.scia = 0; this.fine = 0; this.pos = V(); this.f = {}; this.vis = 0; this.salto = 0; this.cade = 0; this.lin = 0; this.rit = 0.5 + Math.random(); this.rnd = Math.random() * 9;
  }
  get max() { return VMAX * (1 + this.semi * 0.005) * (this.spinta > 0 ? 1.36 : this.scia > 0.8 ? 1.07 : 1) * (this.um ? 1 : (this.p.abi || 1) * (this.el || 1)); }
  get um() { return this.io || this.io2; } // somebody's hands on the wheel
  get livello() { return this.car > CARICA[2] ? 3 : this.car > CARICA[1] ? 2 : this.car > CARICA[0] ? 1 : 0; }
  posa(prog, d) { this.prog = prog; this.d = d; this.s = prog; this.v = this.a = this.h = this.vh = 0; }
  spingi(t) { this.spinta = Math.max(this.spinta, t); this.v = Math.max(this.v, Math.min(this.max, this.v + 7)); }
  // hit by something: round and round
  testacoda(chi) { if (this.inv > 0 || this.fine) return false; if (this.bolla > 0) { this.bolla = 0; this.inv = 0.8; this.G.suono('boing', this, 0.8, 1.4); this.G.scintille(this, '#a8f0ff', 26); return false; } this.gira = 1.15; this.inv = 2.3; this.v *= 0.3; this.dr = this.car = this.spinta = 0; const n = Math.min(3, this.semi); this.semi -= n; this.G.perde(this, n); this.G.suono('sboccia', this, 0.9); this.G.colpito(this, chi); return true; }
  // c: { gas, ster, salto (held), via (pressed) }
  guida(dt, c) {
    const T = this.G.T, k = T.k(this.s), w = T.w(this.s) - 0.85, aria = (this.h > 0.02 || this.vh > 0) && !this.ramp; this.inv = Math.max(0, this.inv - dt); this.spinta = Math.max(0, this.spinta - dt); this.bolla = Math.max(0, this.bolla - dt); this.sq = Math.max(0, (this.sq || 0) - dt * 4);
    if (this.cade > 0) { this.cade -= dt; this.vh -= 34 * dt; this.h += this.vh * dt; this.vis += dt * 5; if (this.cade <= 0) { this.d = 0; this.h = 3.2; this.vh = 0; this.v = 9; this.a = 0; this.vis = 0; this.inv = 2; this.G.suono('pop', this, 0.8); } return; }
    if (this.gira > 0) { this.gira = Math.max(0, this.gira - dt); c = { gas: 0, ster: 0 }; if (this.gira <= 0) this.spinta = Math.max(this.spinta, 0.35); }
    // the engine
    const m = this.max; if (c.gas > 0) { if (this.v < m) this.v = Math.min(m, this.v + (4 + 19 * (1 - this.v / m)) * (this.spinta > 0 ? 2.6 : 1) * dt * c.gas); else this.v = damp(this.v, m, 1.7, dt); } else if (c.gas < 0) this.v = this.v > 0 ? Math.max(-6, this.v - 34 * dt) : Math.max(-6, this.v - 9 * dt); else this.v = damp(this.v, 0, 0.55, dt);
    this.ster = damp(this.ster, c.ster, this.dr ? 7 : 9, dt); let om = 0; const u = clamp(Math.abs(this.v) / 9, 0, 1) * Math.sign(this.v || 1);
    // a hop starts the slide; letting go cashes it in
    if (c.via && !aria && !this.gira && this.v > 4) { this.vh = 4.2; this.h = 0.03; this.sq = 0.5; this.G.suono('boing', this, 0.35, 1.5); if (Math.abs(c.ster) > 0.25 && this.v > 11) { this.dr = Math.sign(c.ster); this.car = 0; } }
    else if (c.salto && !this.dr && !aria && Math.abs(c.ster) > 0.4 && this.v > 13 && !this.gira) { this.dr = Math.sign(c.ster); this.car = 0; }
    if (c.via && aria && this.salto === 1 && this.h > 0.4) { this.salto = 2; this.tv = 0; this.G.suono('whoosh', this, 0.7, 1.3); }
    if (this.dr) { const q = this.ster * this.dr; om = this.dr * (0.86 + 0.72 * q); if (!aria) this.car += dt * (0.72 + 0.55 * Math.max(0, q)); if (!c.salto || this.v < 9) { const l = this.livello; if (l && this.v >= 9) { this.spingi(SPINTE[l - 1]); this.G.turbo(this, l); } this.dr = this.car = 0; } } else om = this.ster * 1.18;
    if (aria) om *= 0.35; const av = this.v * Math.cos(this.a);
    // the road turns under the wheels: part of it one has to steer, part comes by itself
    this.a += (om * u - k * av * (this.dr ? 0.82 : 0.72)) * dt; if (!this.dr) this.a *= Math.exp(-dt * (Math.abs(c.ster) < 0.1 ? 2.6 : 0.9)); this.a = clamp(this.a, -0.95, 0.95);
    const ds = av / Math.max(0.35, 1 - k * this.d) * dt; this.s += ds; this.prog += ds; this.d += this.v * Math.sin(this.a) * dt * (this.dr ? 0.78 : 1);
    // the edge: a rail, or nothing at all
    if (Math.abs(this.d) > w) { const e = Math.sign(this.d); if (this.G.sponda(this.s, e)) { const q = Math.abs(Math.sin(this.a)) * this.v; this.d = e * w; if (this.a * e > 0) { this.a *= -0.25; if (q > 4) { this.v *= 1 - Math.min(0.42, q * 0.022); this.dr = this.car = 0; this.G.botto(this, q, e); } } } else if (Math.abs(this.d) > w + 1.3 && this.h < 0.3) { this.cade = 1.25; this.vh = 2; this.dr = this.car = this.spinta = 0; this.G.caduto(this); } }
    // a wedge of cheese lifts, and at the end of it one flies
    const rh = this.G.rampa(this); if (rh !== null && this.v > 0 && this.vh <= 0.5 && rh > this.h - 0.12) { this.h = rh; this.vh = 0; this.ramp = true; return; } if (this.ramp) { this.ramp = false; if (this.h > 0.9) { this.vh = Math.min(9.5, 1.5 + this.v * 0.24); this.salto = 1; if (this.um) this.G.suono('whoosh', this, 0.5, 0.8); } }
    // in the air: gravity is whatever the road says
    if (aria) { this.vh -= 25 * dt; this.h += this.vh * dt; if (this.h <= 0) { this.h = 0; const g = this.vh < -6; this.vh = 0; this.sq = g ? 1 : 0.4; if (this.salto) { if (this.salto === 2) { this.spingi(0.85); this.G.turbo(this, 1); } this.salto = 0; } if (g) this.G.atterra(this); } }
  }
  // the model where it should be
  mostra(dt, P, o) {
    const T = this.G.T, f = T.frame(this.s, this.f), G = o.G, B = o.B; G.position.copy(f.p).addScaledVector(f.r, this.d).addScaledVector(f.u, this.h); this.pos.copy(G.position); M4.makeBasis(V0.copy(f.r).negate(), f.u, f.t); G.quaternion.setFromRotationMatrix(M4); G.updateMatrix();
    this.vis = damp(this.vis, this.dr ? -this.dr * 0.46 : 0, 8, dt); this.lin = damp(this.lin, clamp(this.ster * 0.07 + this.dr * 0.09, -0.2, 0.2) * clamp(this.v / 14, 0, 1), 8, dt); const giro = this.gira > 0 ? smoothstep(0, 1.15, 1.15 - this.gira) * TAU * 2 : 0, vite = this.salto === 2 ? smoothstep(0, 0.42, this.tv += dt) * TAU : 0;
    B.rotation.set(this.h > 0.05 ? clamp(-this.vh * 0.03, -0.3, 0.3) : -clamp(this.spinta, 0, 0.4) * 0.16, -this.a + this.vis + giro, this.lin + vite, 'YXZ'); const j = this.v > 2 && !this.h ? Math.sin(this.G.t * 38 + this.i) * 0.012 : 0; B.position.y = j; const q = this.sq || 0; B.scale.set(1 + q * 0.14, 1 - q * 0.2, 1 + q * 0.1); B.updateMatrix(); P.ruote(o, this.ster, this.v, dt); o.bo.visible = this.bolla > 0; if (this.bolla > 0) { o.bo.scale.setScalar(1 + Math.sin(this.G.t * 5) * 0.03); o.bo.material.opacity = this.bolla < 1.5 ? 0.12 + 0.12 * Math.sin(this.G.t * 18) : 0.2; }
    if (o.rig) { o.rig.root.rotation.z = -this.lin * 0.8; o.rig.update(dt); } G.visible = !(this.inv > 0 && this.gira <= 0 && Math.sin(this.G.t * 32) > 0.55); if (!G.visible) P.nascondi(o);
  }
  // ---------------------------------------------------------------- the others think
  pensa(dt) {
    const g = this.G, T = g.T, p = this.p, w = T.w(this.s) - 1.5; this.rit -= dt; const kA = T.k(this.s + 10 + this.v * 0.55), kB = T.k(this.s + 3); if (this.rit < 0) { this.rit = 1.1 + Math.random() * 1.6; this.vo = (Math.random() - 0.5) * w * 1.1; const b = g.vicina(this, 34); if (b && !this.ogg) this.vo = b.d; else { const z = g.semeVicino(this, 26); if (z && Math.random() < 0.6) this.vo = z.d; } }
    let td = clamp((this.vo || 0) * (1 - Math.min(1, Math.abs(kA) * 30)) + clamp(kA * 420, -1, 1) * w * 0.62, -w, w); const q = g.pericolo(this, 17); if (q) td = clamp(q.d + (this.d >= q.d ? 2.4 : -2.4), -w, w); const e = td - this.d, vuole = clamp(e * 0.085, -0.34, 0.34), c = { gas: 1, ster: 0, salto: false, via: false };
    c.ster = clamp((vuole - this.a) * 3.2 + kB * this.v * 0.66, -1, 1); if (this.dr) { c.salto = this.dr * kB > 0.008 && this.car < 2.7; if (!c.salto && this.dr * T.k(this.s + 12) > 0.012 && this.car < 2.7) c.salto = true; c.ster = clamp((vuole - this.a) * 3 + this.dr * clamp((Math.abs(kB) * this.v * 0.82 - 0.86) / 0.72, -1, 1), -1, 1); } else if (Math.abs(kB) > 0.016 && Math.abs(kA) > 0.014 && Math.sign(kA) === Math.sign(kB) && this.v > 17 && Math.random() < dt * (1 + (p.stile ?? 0.4) * 6)) { c.via = c.salto = true; c.ster = Math.sign(kB); }
    if (this.salto === 1 && this.h > 0.6 && Math.random() < dt * (p.stile ?? 0.4) * 3) c.via = true;
    // what is in the basket gets used, sooner or later
    if (this.ogg && !this.gira) { this.uso = (this.uso ?? 1.5 + Math.random() * 4) - dt; if (this.uso < 0) { this.uso = null; g.usa(this); } } return c;
  }
}
export { lerp };
