// The Shadow Theatre: a stage seen from the stalls. Everything is a silhouette on a cloth with a lantern behind it, and the story
// runs from left to right. The shadows of the props are real projections: the lantern has a place, so has the prop, and
//   shadow = lantern + (prop - lantern) * D / (D - d)      (D: lantern to cloth, d: prop to cloth)
// Bring the lantern near and a twig becomes a bridge; move it aside and a pile of boxes opens into a staircase.
// Metres. The play lies in the plane z = 0; x runs along the act, y is up. Nothing in the scene is lit: black comes for free.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CollisionWorld } from '../engine/collision.js';
import { Particles } from '../engine/particles.js';
import { clamp, damp, lerp, mulberry32 } from '../engine/noise.js';

const PI = Math.PI, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), INK = '#0b0507';

// ---------------------------------------------------------------- cutting shapes
export const forma = (p) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
export const curva = (p) => { const s = new THREE.Shape(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) s.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); s.closePath(); return s; };
export const tondo = (r, x = 0, y = 0, q = 1) => { const s = new THREE.Shape(); s.absellipse(x, y, r, r * q, 0, TAU); return s; };
// a rounded stick from a to b, wide wa at the start and wb at the end
export const asta = (ax, ay, bx, by, wa, wb = wa) => { const a = Math.atan2(by - ay, bx - ax), s = new THREE.Shape(); s.absarc(ax, ay, wa / 2, a + PI / 2, a - PI / 2, false); s.absarc(bx, by, wb / 2, a - PI / 2, a + PI / 2, false); s.closePath(); return s; };
const mats = new Map();
export const ombra = (c = INK, a = 1, o = {}) => { const k = c + a + JSON.stringify(o); let m = mats.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color: c, transparent: a < 1 || !!o.t, opacity: a, side: THREE.DoubleSide, fog: false, depthWrite: true, depthFunc: a < 1 && !o.t ? THREE.LessDepth : THREE.LessEqualDepth, ...(o.m || {}) }); mats.set(k, m); } return m; };
// many shapes, one mesh
export function sagoma(shapes, mat = ombra(), z = 0, n = 10) { const g = shapes.map((s) => { const q = new THREE.ShapeGeometry(s, n); q.deleteAttribute('uv'); q.deleteAttribute('normal'); return q; }), G = g.length > 1 ? mergeGeometries(g) : g[0]; if (g.length > 1) g.forEach((q) => q.dispose()); const m = new THREE.Mesh(G, mat); m.position.z = z; return m; }
// a tree without leaves is a drawing of patience
export function ramo(out, x, y, a, l, w, r, d = 0, leaf = 0) { const b = a + (r() - 0.5) * 0.35, x1 = x + Math.cos(b) * l, y1 = y + Math.sin(b) * l; out.push(asta(x, y, x1, y1, w, w * 0.68)); if (d > 4 || l < 0.35) { if (leaf) out.push(tondo(leaf * (0.6 + r() * 0.7), x1, y1, 0.8)); return; } const n = r() < 0.35 ? 3 : 2; for (let i = 0; i < n; i++) ramo(out, x1, y1, b + (i - (n - 1) / 2) * (0.62 + r() * 0.3) + (r() - 0.5) * 0.2, l * (0.66 + r() * 0.16), w * 0.64, r, d + 1, leaf); }
export const albero = (h, seed, leaf = 0) => { const o = [], r = mulberry32(seed); ramo(o, 0, -0.3, PI / 2, h * 0.3, h * 0.07, r, 0, leaf); return o; };
const erba = (x0, x1, y0, y1, r, k = 1) => { const o = []; for (let x = x0 + 0.1; x < x1 - 0.1; x += 0.1 + r() * 0.24) { const y = lerp(y0, y1, (x - x0) / (x1 - x0)) - 0.03, h = (0.12 + r() * 0.3 + (r() < 0.06 ? 0.45 : 0)) * k, l = (r() - 0.5) * 0.3; o.push(forma([[x - 0.035, y], [x + 0.035, y], [x + l, y + h]])); } return o; };

// ---------------------------------------------------------------- the floor: blocks, planks and shadows
class Piani {
  constructor(L) { this.L = L; this.R = []; this.vel = { x: 0 }; }
  y(r, x) { return r.y + (r.y1 - r.y) * clamp((x - r.x0) / (r.x1 - r.x0), 0, 1); }
  // is there a floor here for these feet? (yMax: the highest step they can take)
  at(x, yMax, pad = 0.12) { let b = null, h = -1e9; for (const r of this.R) { if (r.off || x < r.x0 - pad || x > r.x1 + pad) continue; const y = this.y(r, x); if (y <= yMax && y > h) { h = y; b = r; } } return b; }
  top(x, z, yMax) { const r = this.at(x, yMax); return r ? this.y(r, x) : -60; }
  push(x, z, r, y, h) { for (const b of this.R) { if (b.off || !b.solid) continue; for (let k = 0; k < 2; k++) { if (x + r <= b.x0 || x - r >= b.x1) break; const e = x < (b.x0 + b.x1) / 2 ? b.x0 : b.x1, t = this.y(b, clamp(x, b.x0, b.x1)); if (y + 0.55 >= t || y + h <= t - b.h) break; const w = this.y(b, e); if (y + 0.55 >= w && b.y !== b.y1) break; x = e === b.x0 ? b.x0 - r - 0.001 : b.x1 + r + 0.001; } } return { x: clamp(x, this.L.x0 ?? -4, this.L.x1 ?? 1e4), z: 0 }; }
  ray() { return 1; } carry() {} riders() {}
}

// ---------------------------------------------------------------- the cloth: glow, weave, folds
const TELO = { vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec2 vW; uniform vec2 uL; uniform float uD, uT, uK, uLit; uniform vec3 uA, uB, uC;
  float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  void main(){
    vec2 d = vW - uL; d.y *= 1.15; float r = length(d) / uD;
    vec3 c = mix(uA, uB, smoothstep(0.02, 0.75, r)); c = mix(c, uC, smoothstep(0.55, 2.1, r));
    c += uA * exp(-r * r * 26.) * 0.55;                                   // the flame itself, seen through the linen
    float w = 0.965 + 0.035 * sin(vW.x * 62.) * sin(vW.y * 62.); w *= 0.94 + 0.12 * n(vW * vec2(0.6, 7.)) * n(vW * vec2(9., .5)) * 2.;
    float f = 0.5 + 0.5 * sin(vW.x * 0.55 + sin(vW.y * 0.16 + uT * 0.35) * 0.9 + uT * 0.12); c *= 0.9 + 0.13 * f; // slow folds
    c *= w * uK * uLit; gl_FragColor = vec4(c, 1.); }` };
export const COLORI = [
  { a: '#ffe2a0', b: '#e88a34', c: '#5a1c12' }, // the wood: amber
  { a: '#e4f4e4', b: '#4f9aa8', c: '#0f2540' }, // the sleeping town: moon and teal
  { a: '#ffd2a8', b: '#c43450', c: '#36082a' }, // the fair: crimson
  { a: '#fff4d8', b: '#e0a860', c: '#3a1c1a' }, // the bare stage
];

export class ShadowLevel {
  constructor(game) {
    this.game = game; this.name = 'ombre'; this.flat = true; const S = this.scene = new THREE.Scene(); S.background = new THREE.Color('#120608'); this.entities = []; this.particles = new Particles(S); this.dustColor = '#2a1210'; this.stepFreq = 900; this.mapSize = 200; this.t = 0; this.killY = -7; this.anim = []; this.zone = []; this.free = []; this.i = -1; const C = this.collision = new CollisionWorld(8); C.ground = () => -60; this.piani = new Piani(this); C.movers = [this.piani];
    this.L = { x: 0, y: 3, D: 22 }; this.lit = 1; this.litTo = 1; this.look = V(0, 3, 0); this.open = 0; this.openTo = 0; this.clap = 0;
    this.telo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...TELO, uniforms: { uL: { value: new THREE.Vector2() }, uD: { value: 20 }, uT: { value: 0 }, uK: { value: 1 }, uLit: { value: 1 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() } }, depthWrite: false })); this.telo.scale.set(150, 90, 1); this.telo.position.z = -24; this.telo.frustumCulled = false; this.telo.renderOrder = -20; S.add(this.telo); this.sala();
  }
  get indoor() { return true; } get mapZoom() { return 2.4; } get title() { return this.page?.title || 'Il Teatro delle Ombre'; } get subtitle() { return this.page?.sub || ''; } get music() { return 'ombre'; }
  surfaceAt() { return 'wood'; } cutGrassAt() {} fires() { return []; } cameraFloor() { return -50; }
  // the place to come back to after a fall is never a shadow
  isUnsafe(x) { const p = this.game.player.pos, r = this.piani.at(x, p.y + 0.3); return !r || !!r.moves || x < r.x0 + 0.5 || x > r.x1 - 0.5; }
  add(e) { this.entities.push(e); if (e.obj) this.scene.add(e.obj); return e; }
  playerSpawn() { return { x: this.page?.start ?? 2, y: 0, z: 0, yaw: PI / 2 }; }

  // ---------------------------------------------------------------- the house: curtains, valance, heads in the front row
  sala() {
    const G = this.front = new THREE.Group(); G.renderOrder = 60; this.scene.add(G); const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 512; i++) { const u = i / 512 * TAU * 9, k = 0.5 + 0.5 * Math.sin(u + Math.sin(u * 0.31) * 1.4); x.fillStyle = `rgb(${Math.round(26 + 128 * k * k)},${Math.round(3 + 12 * k * k)},${Math.round(8 + 14 * k * k)})`; x.fillRect(i, 0, 1, 256); } const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.3, 'rgba(0,0,0,.05)'); g.addColorStop(0.86, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.fillStyle = '#c8963a'; x.fillRect(0, 236, 512, 5); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; this.free.push(t);
    const mat = (o = {}) => new THREE.MeshBasicMaterial({ fog: false, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, ...o }), put = (geo, m, ro) => { const q = new THREE.Mesh(geo, m); q.renderOrder = ro; q.frustumCulled = false; G.add(q); return q; }; this.curt = [-1, 1].map((s) => { const q = put(new THREE.PlaneGeometry(1, 1).translate(-s * 0.5, 0, 0), mat({ map: t }), 62); q.userData.s = s; return q; });
    { const p = []; const n = 13; p.push([-1, 0.5], [-1, 0]); for (let i = 0; i < n; i++) for (let k = 0; k <= 8; k++) { const u = k / 8; p.push([-1 + 2 * (i + u) / n, -0.22 * Math.sin(u * PI) - 0.02]); } p.push([1, 0.5]); this.val = put(new THREE.ShapeGeometry(forma(p)), mat({ color: '#4a0a12' }), 63); this.val2 = put(new THREE.ShapeGeometry(forma(p)), mat({ color: '#b8862e' }), 62.5); }
    // the front row: the valley came to see the play. Two have pigtails, one has very pointed ears
    const r = mulberry32(5); this.teste = []; for (let i = 0; i < 15; i++) { const q = 0.1 + r() * 0.035, s = [tondo(q, 0, q * 1.1, 1.12), curva([[-q * 2.1, -0.4], [-q * 1.7, q * 0.2], [-q * 0.4, q * 0.45], [q * 0.4, q * 0.45], [q * 1.7, q * 0.2], [q * 2.1, -0.4]])]; const k = i % 7; if (k === 1) for (const e of [-1, 1]) s.push(tondo(q * 0.42, e * q * 1.15, q * 1.5), asta(e * q * 1.15, q * 1.4, e * q * 1.3, q * 0.5, q * 0.5, q * 0.1)); else if (k === 3) for (const e of [-1, 1]) s.push(forma([[e * q * 0.95, q * 1.3], [e * q * 0.25, q * 2.1], [e * q * 1.05, q * 3]])); else if (k === 4) s.push(forma([[-q * 1.7, q * 1.7], [q * 1.7, q * 1.7], [q * 1.6, q * 1.9], [q * 0.8, q * 2], [q * 0.6, q * 3], [-q * 0.6, q * 3], [-q * 0.8, q * 2], [-q * 1.6, q * 1.9]])); else if (k === 6) s.push(tondo(q * 0.5, 0, q * 2.5)); const m = put(new THREE.ShapeGeometry(s, 10), mat({ color: '#050203' }), 61); m.userData.u = (i - 7) / 7 + (r() - 0.5) * 0.05; m.userData.f = r() * TAU; m.userData.d = r() * 0.05; this.teste.push(m); }
  }
  // the seats and the curtains follow the eye; open: 0 closed, 1 open
  cornice(cam, dt) {
    const G = this.front, z = 3, h = Math.tan(cam.fov * PI / 360) * z, w = h * cam.aspect; G.position.copy(cam.position); G.quaternion.copy(cam.quaternion); this.open = damp(this.open, this.openTo, 2.1, dt); const o = this.open; for (const q of this.curt) { const s = q.userData.s, k = lerp(1.04, 0.075, o); q.position.set(s * w * 1.01, 0.02, -z); q.scale.set(w * k * 1.01, h * 2.1, 1); q.material.map.repeat.x = 1; } this.val.position.set(0, h * 0.955, -z); this.val.scale.set(w * 1.02, h * 0.5, 1); this.val2.position.set(0, h * 0.955 - h * 0.018, -z); this.val2.scale.copy(this.val.scale);
    this.clap = Math.max(0, this.clap - dt * 0.4); for (const m of this.teste) { const u = m.userData, b = Math.max(0, Math.sin(this.t * 9 + u.f)) * 0.05 * Math.min(1, this.clap * 2) + Math.sin(this.t * 0.7 + u.f) * 0.006; m.scale.setScalar(h * 0.95); m.position.set(u.u * w * 0.97, -h * (1.045 + u.d) + b * h, -z); }
  }

  // ---------------------------------------------------------------- building an act
  // a soft picture far behind: black with an opacity, so that the cloth gives it the colour
  sfondo(z, alpha, blur, draw, o = {}) {
    const W = o.w || 220, H = 34, c = document.createElement('canvas'); c.width = 4096; c.height = Math.round(4096 * H / W); const x = c.getContext('2d'), k = 4096 / W, y0 = o.y ?? -8, X = (v) => (v - (o.x ?? -40)) * k, Y = (v) => c.height - (v - y0) * k; x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round'; draw(x, X, Y, k, mulberry32(Math.round(-z * 13) + this.i)); { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); x.clearRect(0, 0, c.width, c.height); x.filter = `blur(${blur}px)`; x.drawImage(q, 0, 0); x.filter = 'none'; q.width = q.height = 1; } // blurred once, at the end: a blur on every branch eats the memory
    const t = new THREE.CanvasTexture(c); this.free.push(t); t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, color: '#080306', transparent: true, opacity: alpha, depthWrite: false, fog: false })); m.position.set((o.x ?? -40) + W / 2, y0 + H / 2, z); m.renderOrder = -10 + z * 0.1; m.userData.own = true; this.G.add(m); return m;
  }
  // solid ground from x0 to x1 (y1: the height at the far end)
  terra(x0, x1, y = 0, y1 = y, o = {}) {
    const r = { x0, x1, y, y1, h: 40, solid: true }; this.piani.R.push(r); const q = mulberry32(Math.round(x0 * 7 + 3)), s = [forma([[x0, -26], [x1, -26], [x1, y1], [x0, y]])], k = o.stile || this.page.stile; if (k === 'bosco') { s.push(...erba(x0, x1, y, y1, q)); for (const [e, d] of [[x0, -1], [x1, 1]]) for (let i = 0; i < 5; i++) { const a = (d < 0 ? y : y1) - 0.5 - i * (0.7 + q()); s.push(asta(e, a, e + d * (0.3 + q() * 0.7), a - 0.5 - q() * 1.2, 0.12, 0.03)); } }
    else if (k === 'tetti') { for (let x = x0; x < x1 - 0.1; x += 0.42) { const a = lerp(y, y1, (x - x0) / (x1 - x0)), b = lerp(y, y1, (x + 0.42 - x0) / (x1 - x0)); s.push(asta(x, a - 0.05, Math.min(x + 0.5, x1), b + 0.0, 0.13, 0.08)); } if (y === y1) s.push(forma([[x0 - 0.35, y - 0.34], [x1 + 0.35, y - 0.34], [x1 + 0.35, y - 0.1], [x0 - 0.35, y - 0.1]])); }
    else if (k === 'fiera') { for (let x = x0 + 0.3; x < x1; x += 1.1) s.push(tondo(0.05, x, y + 0.02)); s.push(forma([[x0 - 0.2, y - 0.3], [x1 + 0.2, y - 0.3], [x1 + 0.2, y], [x0 - 0.2, y]])); }
    this.G.add(sagoma(s)); return r;
  }
  // windows cut out of the cardboard
  finestre(list, c = '#ffe6a0', a = 0.9) { this.G.add(sagoma(list.map(([x, y, w, h]) => curvaPorta(x, y, w, h)), ombra(c, a), 0.02)); }
  asse(x0, x1, y, o = {}) { const r = { x0, x1, y, y1: y, h: 0.2 }; this.piani.R.push(r); const s = [asta(x0 + 0.08, y - 0.1, x1 - 0.08, y - 0.1, 0.2)]; if (o.pali) for (const x of [x0 + 0.4, x1 - 0.4]) s.push(asta(x, y - 0.1, x, y - o.pali, 0.14)); if (o.fili) for (const x of [x0 + 0.3, x1 - 0.3]) s.push(asta(x, y, x, y + 30, 0.035)); this.G.add(sagoma(s)); return r; }
  // anything drawn, nothing to stand on
  figura(shapes, x, y, z = -0.4, o = {}) { const m = sagoma(shapes, ombra(INK, o.a ?? 1), 0); m.position.set(x, y, z); m.scale.setScalar(o.s ?? 1); if (o.s2) m.scale.x *= o.s2; this.G.add(m); return m; }

  // a lantern with a stretch of stage of its own. o: { x: [from, to], D: [near, far], y, at: [x, D] } or { auto(t) } or { blink: [on, off] }
  lanterna(a, b, o) { const z = { a, b, y: o.y ?? 0, x: o.x || [(a + b) / 2, (a + b) / 2], D: o.D || [20, 20], o, S: [], cur: null, to: null, on: 1 }; z.to = { x: o.at?.[0] ?? z.x[0], D: o.at?.[1] ?? z.D[1] }; z.cur = { ...z.to }; this.zone.push(z); return z; }
  // a prop between the lantern and the cloth. top: planks one can stand on, in its own measures [[x0, x1, y]]
  prop(z, x, y, d, shapes, top = [], o = {}) {
    const m = sagoma(shapes, ombra(INK, 1), -0.05), G = new THREE.Group(); G.add(m); const h = sagoma(shapes, ombra(INK, 0.28, { t: 1 }), -0.12); h.scale.setScalar(1.035); G.add(h); this.G.add(G); const q = { x, y, d, G, h, R: top.map(([a, b, c, e]) => ({ x0: 0, x1: 1, y: 0, y1: 0, h: o.solid ? (o.solid === true ? 9 : o.solid) : 0.2, solid: !!o.solid, moves: true, a, b, c, e: e ?? c })), o }; z.S.push(q); this.piani.R.push(...q.R); this.posa(z, q, true); return q;
  }
  proietta(L, x, y, d) { const s = L.D / (L.D - d); return [L.x + (x - L.x) * s, L.y + (y - L.y) * s, s]; }
  posa(z, q, first) {
    if (q.o.move) [q.x, q.y] = q.o.move(this.t);
    const [X, Y, s] = this.proietta({ x: z.cur.x, y: z.y, D: z.cur.D }, q.x, q.y, q.d); q.s = s; q.X = X; q.Y = Y; q.G.position.set(X, Y, 0); q.G.scale.setScalar(s); q.G.visible = z.on > 0.05 && !q.gone; if (q.G.visible !== (q.vis ?? true) || first) q.vis = q.G.visible; for (const r of q.R) { r.px0 = r.x0; r.px1 = r.x1; r.py = r.y; r.py1 = r.y1; r.x0 = X + r.a * s; r.x1 = X + r.b * s; r.y = Y + r.c * s; r.y1 = Y + r.e * s; r.off = z.on < 0.35 || !!q.gone; }
  }
  // who stands on a shadow goes where the shadow goes
  porta(e, floor) { for (const z of this.zone) for (const q of z.S) for (const r of q.R) { if (r.off) continue; const w = r.px1 - r.px0; if (!(w > 0.01) || e.x < r.px0 - 0.15 || e.x > r.px1 + 0.15) continue; const u = (e.x - r.px0) / w, y = r.py + (r.py1 - r.py) * clamp(u, 0, 1); if (!floor || Math.abs(e.y - y) > 0.3) continue; const x = r.x0 + u * (r.x1 - r.x0), ny = r.y + (r.y1 - r.y) * clamp(u, 0, 1); if (Math.abs(x - e.x) < 3 && Math.abs(ny - e.y) < 3) { e.x = x; e.y = ny; } return true; } return false; }

  load(P, i) {
    this.unload(); this.page = P; this.i = i; this.G = new THREE.Group(); this.scene.add(this.G); this.piani.R = []; this.zone = []; this.anim = []; this.lit = this.litTo = 1; this.x0 = -3; this.x1 = P.w; this.killY = P.kill ?? -7; const c = COLORI[P.col ?? i], u = this.telo.material.uniforms; u.uA.value.set(c.a); u.uB.value.set(c.b); u.uC.value.set(c.c); this.L = { x: 4, y: 6, D: 24 }; P.build(this); this.snap = true;
  }
  unload() { if (!this.G) return; for (const e of this.entities) { if (e.obj) this.scene.remove(e.obj); try { e.alive = false; } catch (x) { /* a handle */ } } this.game.player.setLock(null); this.entities.length = 0; this.G.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); this.scene.remove(this.G); this.G = null; }
  get qui() { const x = this.game.player.pos.x; let b = null; for (const z of this.zone) if (x >= z.a && x <= z.b) b = z; return b; }

  update(dt) {
    this.t += dt; if (!this.G) return; const p = this.game.player, z0 = this.qui;
    for (const z of this.zone) { const o = z.o; if (o.auto) { const q = o.auto(this.t); z.to.x = q[0]; if (q[1]) z.to.D = q[1]; z.cur.x = z.to.x; z.cur.D = z.to.D; } else { z.cur.x = damp(z.cur.x, z.to.x, 5, dt); z.cur.D = damp(z.cur.D, z.to.D, 5, dt); } if (o.blink) { const [a, b] = o.blink, u = this.t % (a + b); z.on = u < a ? (u > a - 0.7 ? (Math.sin(u * 40) > -0.2 ? 0.85 : 0.5) : 1) : 0; } for (const q of z.S) this.posa(z, q); }
    if (this.game.mode !== 'cutscene' || this.ride) { this.porta(p.pos, p.onGround || p.vel.y <= 0.01); for (const e of this.entities) if (e.enemy && !e.flying && e.alive) this.porta(e.pos, true); }
    for (const f of this.anim) f(dt, this.t);
    // the glow on the cloth is the lantern of this stretch; between two lanterns it is a big quiet one that follows
    const c = this.look, T = z0 ? { x: z0.cur.x, y: z0.y + 1.2, D: z0.cur.D } : { x: c.x + 1.5, y: 7, D: 26 }, k = this.snap ? 1 : 1 - Math.exp(-dt * (z0?.o.auto ? 9 : 3)); this.L.x = lerp(this.L.x, T.x, k); this.L.y = lerp(this.L.y, T.y, k); this.L.D = lerp(this.L.D, T.D, k); const on = this.litTo * (z0 ? 0.12 + 0.88 * z0.on : 1); this.lit = on < this.lit ? damp(this.lit, on, 26, dt) : damp(this.lit, on, 9, dt);
    const u = this.telo.material.uniforms, fl = 0.965 + 0.025 * Math.sin(this.t * 11.3) * Math.sin(this.t * 4.7) + 0.015 * Math.sin(this.t * 29); u.uL.value.set(this.L.x + (this.L.x - c.x) * 0.6, this.L.y); u.uD.value = clamp(this.L.D * 0.9, 8, 19); u.uT.value = this.t; u.uK.value = fl; u.uLit.value = this.lit; this.telo.position.x = c.x; this.telo.position.y = c.y;
  }
  // seen from the stalls, straight on
  shot(rig, dt) {
    const g = this.game, p = g.player, cam = rig.cam, P = this.page; rig.yaw = 0; if (!P) return false; const dir = Math.sin(p.yaw) > 0 ? 1 : -1, F = this.fuoco; this.ahead = damp(this.ahead || 0, dir * 2.4, 1.6, dt); const tx = F ? F.x : clamp(p.pos.x + this.ahead, P.cam?.[0] ?? 7, P.cam?.[1] ?? P.w - 9), ty = F ? F.y : Math.max(3.4, p.pos.y + 2.5), k = this.snap ? 1 : 1 - Math.exp(-dt * 3.4); this.look.x = lerp(this.look.x, tx, k); this.look.y = lerp(this.look.y, ty, this.snap ? 1 : 1 - Math.exp(-dt * (p.onGround ? 3 : 1.2))); this.dist = this.snap ? (F?.d || 27) : damp(this.dist || 27, F?.d || 27, 2.4, dt); this.snap = false;
    cam.position.set(this.look.x, this.look.y + 0.3, this.dist); rig.pos.copy(cam.position); rig.lookAt.set(this.look.x, this.look.y, 0); cam.lookAt(rig.lookAt); if (Math.abs(cam.fov - 31) > 0.05) { cam.fov = 31; cam.updateProjectionMatrix(); } rig.pivot.set(p.pos.x, p.pos.y + 1.5, 0); cam.updateMatrixWorld(); this.cornice(cam, dt); return true;
  }
  drawMap(c, sc, p) { c.save(); c.translate(-p.pos.x * sc, p.pos.y * sc); c.fillStyle = '#d8a860'; c.fillRect(-40 * sc, -40 * sc, 400 * sc, 60 * sc); c.fillStyle = '#140a0a'; for (const r of this.piani.R) if (!r.off) { c.beginPath(); c.moveTo(r.x0 * sc, -r.y * sc); c.lineTo(r.x1 * sc, -r.y1 * sc); const b = r.solid ? 26 : 0.5; c.lineTo(r.x1 * sc, (-r.y1 + b) * sc); c.lineTo(r.x0 * sc, (-r.y + b) * sc); c.fill(); } c.restore(); }
  mapMarkers() { return this.game.teatro.marks(); }
}
export const curvaPorta = (x, y, w, h) => { const s = new THREE.Shape(); s.moveTo(x - w / 2, y); s.lineTo(x + w / 2, y); s.lineTo(x + w / 2, y + h - w / 2); s.absarc(x, y + h - w / 2, w / 2, 0, PI, false); s.closePath(); return s; };
