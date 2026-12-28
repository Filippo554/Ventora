// Tempio della Brace, fourth temple (chapter 4). The mountain's fire has gone out: the halls are dark and rimed with frost.
// Arin carries Favilla from brazier to brazier before she fades; every room that is lit again gets back its torches and its
// colour. Halfway the amber drop keeps her alight; at the end Brontea, whose back is the furnace of the mountain.
import * as THREE from 'three';
import { triplanarMaterial } from '../engine/triplanar.js';
import { damp, clamp, mulberry32 } from '../engine/noise.js';
import { VLight } from '../engine/vlights.js';
import { mesh } from '../entities/character.js';
import { Chest, Pot, Pickup, Portal } from '../entities/props.js';
import { Brazier, IceWall, Jet, iceMaterial } from '../entities/fire.js';
import { Falena, Brontea } from '../entities/enemies4.js';
import { Dungeon, Door, H } from './dungeon.js';
import { Dresser, dressDungeon } from './dressing.js';
import { buildTempleArchitecture } from './templearch.js';
import { makeFire } from '../game/cooking.js';

export const ROOMS4 = {
  C0: { r: [-3, 3, 84, 90], c: true },
  R1: { r: [-12, 12, 60, 84], name: 'Atrio della Cenere' },
  C1: { r: [-3, 3, 48, 60], c: true },
  R2: { r: [-18, 18, 15, 48], name: 'Sala dei Mantici' },
  C2: { r: [18, 24, 27, 33], c: true },
  R3: { r: [24, 48, 15, 45], name: 'Voliera delle Falene' },
  C3: { r: [-24, -18, 27, 33], c: true },
  R4: { r: [-54, -24, 12, 51], name: 'Galleria della Brina', pit: [-45, -33, 12, 51] },
  C6: { r: [-3, 3, 3, 15], c: true },
  R7: { r: [-21, 21, -39, 3], name: 'Fornace di Brontea', h: 12 },
};
const ARENA = { minX: -21, maxX: 21, minZ: -39, maxZ: 3 }, VOLIERA = [24, 48, 15, 45], GALLERIA = [-54, -45, 12, 51];

export class EmberTemple extends Dungeon {
  get R() { return ROOMS4; }
  get saveKey() { return 'dungeon4'; }
  get visitFlag() { return 'emberTempleVisited'; }
  get firstObjective() { return 'Riporta la fiamma nei bracieri spenti'; }
  get title() { return 'Tempio della Brace'; }
  get subtitle() { return 'Dove la montagna custodiva il fuoco'; }
  get bigKeyName() { return 'Chiave della Fornace'; }
  get exitSpawn() { return 'emberTemple'; }
  get music() { return 'ember'; }
  constructor(game) { super(game); this.name = 'dungeon4'; this.dustColor = '#8a8486'; this.stepFreq = 1000; }
  tweakMaterials() {
    this.scene.background = new THREE.Color('#05070c'); this.scene.fog = new THREE.Fog('#070a12', 14, 74);
    const T = (k, sc, o) => triplanarMaterial(k, sc, o) || new THREE.MeshStandardMaterial(o), rep = (n, m) => { this.M[n] = m; };
    rep('wall', T('dstone', 0.36, { color: '#7a7076', roughness: 0.88 })); rep('floor', T('cobble', 0.4, { color: '#7c747a', roughness: 0.8 })); rep('doorStone', T('dstone', 0.5, { color: '#9a8c8a', roughness: 0.78 })); rep('block', T('stone', 0.55, { color: '#8a8084', roughness: 0.85 })); rep('frame', T('stone', 0.5, { color: '#6e6468', roughness: 0.82 })); rep('basalt', T('rock', 0.5, { color: '#5a5258', roughness: 0.9 }));
    this.M.bronze = new THREE.MeshStandardMaterial({ color: '#9a6236', roughness: 0.42, metalness: 0.75 }); this.M.bossDoor = new THREE.MeshStandardMaterial({ color: '#6a2c18', roughness: 0.45, metalness: 0.4 }); this.M.cap.color.set('#3c363c');
  }
  // where a flame can drink: every lit brazier, and the daylight fire at the door
  fires() { return (this.braziers || []).filter((b) => b.lit).map((b) => ({ x: b.pos.x, y: b.pos.y + b.top + 0.3, z: b.pos.z, r: b.hang ? 0.1 : 2.7 })); }
  bridged(x, z) { return !!this.D.flags.bridge && (this.bridgeK ?? 1) > 0.8 && z > 27 && z < 33; }
  // ---------------------------------------------------------------- build
  build() {
    this.hemi.color.set('#6f8cc0'); this.hemi.groundColor.set('#1a1a24'); this.hemi.intensity = 0.62; this.moon.color.set('#9ab8e8'); this.moon.intensity = 0.42; this.pool.forEach((l) => l.color.set('#ff9a48'));
    this.buildShell({ roots: false, seed: 47 }); const S = this.scene, M = this.M, r = mulberry32(911), C = this.collision; for (const t of this.torches) { t.room = this.roomOf({ x: t.pos.x + (t.pos.x < 0 ? 0 : 0), z: t.pos.z }); t.k = 0; }
    buildTempleArchitecture(S, M, this.R, this.wallSegs, H, [[0, 72], [36, 30], [0, -18]]);
    const D = new Dresser(S, C, () => 0); if (D.ok()) { dressDungeon(D, this.R, this.wallSegs, [[0, 72, 12], [0, 60, 3], [0, 82, 4], [0, 87, 4], [0, 31, 16], [0, 46, 4], [0, 17, 4], [18, 30, 4], [-18, 30, 4], [-13, 43, 3], [13, 43, 3], [36, 30, 14], [24, 30, 4], [-24, 30, 4], [-27, 37, 3], [-39, 30, 12], [-49, 30, 20], [0, 6, 4], [0, -18, 26], [-8.5, 80.5, 3], [-8.5, 64.5, 3], [8.5, 64.5, 3]], { skipFloor: ['R2', 'R3', 'R4', 'R7'], banners: { R1: 'banner_thin_red', R2: 'banner_patternA_red', R3: 'banner_shield_red', R4: 'banner_thin_red', R7: 'banner_patternA_red' } }); this.dressMeshes = D.finish(); }
    // hexagonal columns of basalt, crowding the corners of the halls; rime on their tops
    const hex = new THREE.CylinderGeometry(0.5, 0.52, 1, 6).translate(0, 0.5, 0), cap = new THREE.CylinderGeometry(0.47, 0.5, 0.08, 6), P = [], ice = this.iceM = iceMaterial(); const put = (x, z, h, k = 1) => P.push([x, z, h, k, r() * 6]);
    const corner = (x, z, sx, sz, n = 4, hh = 3) => { for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) put(x + sx * (0.5 + i * 0.86 + (j % 2) * 0.12), z + sz * (0.5 + j * 0.94 + (i % 2) * 0.47), Math.max(0.3, hh * (1 - (i + j) / (n + 0.4)) + r() * 0.6)); };
    for (const [id, n, h] of [['R1', 4, 3.4], ['R2', 5, 4.2], ['R3', 4, 3.6], ['R7', 6, 7]]) { const [x0, x1, z0, z1] = this.R[id].r; for (const [x, z, sx, sz] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]]) { corner(x, z, sx, sz, n, h); C.addBox(x + sx * n * 0.36, z + sz * n * 0.36, n * 0.36, n * 0.36, 0, -1, h, { cam: false, wall: true }); } }
    for (const [x, sx, z] of [[-24, -1, 12], [-24, -1, 51], [-54, 1, 51]]) corner(x, z, sx, z < 20 ? 1 : -1, 3, 2.8);
    const cols = new THREE.InstancedMesh(hex, M.basalt, P.length), caps = new THREE.InstancedMesh(cap, ice, P.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); P.forEach(([x, z, h, k, a], i) => { q.setFromAxisAngle(up, a * 0.05); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(k, h, k)); cols.setMatrixAt(i, m4); c.setScalar(0.75 + r() * 0.4); cols.setColorAt(i, c); m4.compose(new THREE.Vector3(x, h + 0.02, z), q, new THREE.Vector3(k, 1, k)); caps.setMatrixAt(i, m4); }); cols.castShadow = cols.receiveShadow = true; S.add(cols, caps); this.rime = [caps];
    // icicles from the vaults
    const ig = new THREE.ConeGeometry(0.12, 1, 6).rotateX(Math.PI).translate(0, -0.5, 0), I = []; for (const [id, n] of [['R1', 46], ['C1', 14], ['R2', 80], ['R4', 90], ['C3', 14], ['R7', 90]]) { const R = this.R[id], [x0, x1, z0, z1] = R.r; for (let i = 0; i < n; i++) { const e = r() < 0.75, s = Math.floor(r() * 4), x = e && s < 2 ? (s ? x1 - 0.15 - r() * 0.7 : x0 + 0.15 + r() * 0.7) : x0 + r() * (x1 - x0), z = e && s > 1 ? (s > 2 ? z1 - 0.15 - r() * 0.7 : z0 + 0.15 + r() * 0.7) : z0 + r() * (z1 - z0); I.push([x, (R.h || H) - 0.1, z, 0.5 + r() * 1.5, id]); } }
    this.icicles = new THREE.InstancedMesh(ig, ice, I.length); I.forEach(([x, y, z, h], i) => { m4.compose(new THREE.Vector3(x, y, z), q.identity(), new THREE.Vector3(0.8 + h * 0.4, h, 0.8 + h * 0.4)); this.icicles.setMatrixAt(i, m4); }); S.add(this.icicles);
    this.furnace(); this.mural(); this.bridge(); this.chasm(r); this.throne();
    // the open air behind Arin
    const exitM = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.9, 3.0) })); exitM.position.set(0, 3.5, 90); exitM.rotation.y = Math.PI; S.add(exitM); const el = new THREE.PointLight('#e0ecff', 26, 18, 1.5); el.position.set(0, 3, 87); S.add(el);
  }
  // the great cold furnace in the middle of the hub, with its two bellows; it wakes with the room
  furnace() {
    const S = this.scene, M = this.M, G = new THREE.Group(); G.position.set(0, 0, 31); S.add(G); const L = (P, m, n = 40) => { const q = new THREE.Mesh(new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n), m); q.castShadow = q.receiveShadow = true; G.add(q); return q; };
    L([[3.5, 0], [3.5, 0.5], [3.2, 0.62], [3.1, 0.7]], M.frame, 12); L([[2.9, 0.6], [3.05, 1.4], [2.95, 2.4], [2.5, 3.3], [1.75, 4.1], [1.25, 4.9], [1.1, 6.6]], M.basalt); for (const [y, R] of [[1.0, 3.06], [2.35, 2.99], [3.6, 2.28], [4.9, 1.3]]) { const t = mesh(new THREE.TorusGeometry(R, 0.11, 10, 48), M.bronze, 0, y, 0); t.rotation.x = Math.PI / 2; G.add(t); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; G.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), M.bronze, Math.sin(a) * (R + 0.09), y, Math.cos(a) * (R + 0.09))); } }
    this.mouthM = new THREE.MeshBasicMaterial({ color: '#0a0606' }); this.maws = []; for (const a of [0, Math.PI]) { const g = new THREE.Group(); g.rotation.y = a; G.add(g); const mo = new THREE.Mesh(new THREE.CircleGeometry(0.95, 30, 0, Math.PI), this.mouthM); mo.position.set(0, 0.95, 3.1); g.add(mo); const bar = mesh(new THREE.TorusGeometry(1.05, 0.16, 10, 30, Math.PI), M.bronze, 0, 0.92, 3.12); g.add(bar); g.add(mesh(new THREE.BoxGeometry(2.5, 0.26, 0.5), M.frame, 0, 0.82, 3.15)); for (let i = -2; i <= 2; i++) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, Math.sqrt(1 - (i * 0.4) ** 2) * 0.95, 6), M.iron, i * 0.38, 0.95 + Math.sqrt(1 - (i * 0.4) ** 2) * 0.47, 3.16)); const f = makeFire(1.7, 1.25); f.position.set(0, 0.95, 3.06); f.visible = false; g.add(f); this.maws.push(f); }
    // bellows: wooden cheeks and a pleated bag, breathing when the fire is back
    this.bellows = []; for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(s * 4.7, 1.1, 0); b.rotation.y = s > 0 ? 0 : Math.PI; G.add(b); const wood = new THREE.MeshStandardMaterial({ color: '#7a5232', roughness: 0.85 }), skin = new THREE.MeshStandardMaterial({ color: '#5a3a2c', roughness: 0.95, side: THREE.DoubleSide }); b.add(mesh(new THREE.CylinderGeometry(0.13, 0.3, 1.5, 14).rotateZ(Math.PI / 2), M.bronze, -1.15, 0, 0)); const lo = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 28), wood, 0.4, -0.55, 0), hi = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 28), wood, 0.4, 0.55, 0), pr = []; for (let i = 0; i <= 12; i++) pr.push(new THREE.Vector2(i % 2 ? 0.72 : 0.92, i / 12)); const bag = mesh(new THREE.LatheGeometry(pr, 28), skin, 0.4, -0.5, 0); b.add(lo, hi, bag); for (const z of [-0.7, 0.7]) b.add(mesh(new THREE.BoxGeometry(0.16, 1.1, 0.16), wood, 0.4, -0.85, z)); b.add(mesh(new THREE.BoxGeometry(1.5, 0.08, 0.14), wood, 1.7, 0.6, 0)); this.bellows.push({ hi, bag, s }); }
    this.furL = new VLight('#ff8a38', 0, 22, 1.3); this.furL.position.set(0, 2.2, 4.4); G.add(this.furL); this.collision.addCircle(0, 31, 3.55, -1, 7, { cam: true, wall: true }); for (const s of [-1, 1]) this.collision.addCircle(s * 5.1, 31, 1, -1, 2, { cam: false, wall: true });
  }
  // the carving in the entrance: the tortoise with the mountain on her back, and a hand that gives her a spark
  mural() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#80767a'; x.fillRect(0, 0, 1024, 512); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '28,22,26' : '224,206,196'},${r() * 0.09})`; x.fillRect(r() * 1024, r() * 512, 1 + r() * 5, 1 + r() * 3); }
    const cut = (f, w = 8) => { x.lineCap = x.lineJoin = 'round'; x.lineWidth = w; x.save(); x.translate(2, 3); x.strokeStyle = 'rgba(240,214,198,.5)'; f(); x.restore(); x.strokeStyle = 'rgba(38,22,22,.88)'; f(); };
    cut(() => x.strokeRect(26, 26, 972, 460), 9); cut(() => { x.beginPath(); x.ellipse(430, 340, 210, 150, 0, Math.PI, 0); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(392, 194); x.lineTo(404, 160); x.lineTo(456, 160); x.lineTo(468, 194); x.stroke(); }); cut(() => { for (const [a, b] of [[300, 262], [430, 262], [560, 262]]) { x.beginPath(); for (let i = 0; i <= 6; i++) x[i ? 'lineTo' : 'moveTo'](a + Math.cos(i * 1.047) * 52, b + 22 + Math.sin(i * 1.047) * 44); x.stroke(); } }, 6);
    cut(() => { for (const a of [280, 360, 500, 580]) { x.beginPath(); x.moveTo(a - 24, 344); x.lineTo(a - 20, 412); x.lineTo(a + 24, 412); x.lineTo(a + 24, 344); x.stroke(); } x.beginPath(); x.moveTo(640, 330); x.quadraticCurveTo(700, 330, 712, 268); x.quadraticCurveTo(724, 224, 772, 236); x.quadraticCurveTo(812, 250, 790, 286); x.quadraticCurveTo(752, 300, 742, 344); x.stroke(); }); cut(() => { x.beginPath(); x.moveTo(430, 140); x.bezierCurveTo(392, 104, 432, 92, 420, 56); x.bezierCurveTo(470, 82, 470, 118, 430, 140); x.stroke(); });
    cut(() => { x.beginPath(); x.arc(900, 250, 16, 0, 7); x.moveTo(900, 268); x.lineTo(900, 340); x.lineTo(882, 410); x.moveTo(900, 340); x.lineTo(918, 410); x.moveTo(900, 288); x.lineTo(852, 262); x.stroke(); x.beginPath(); x.arc(842, 240, 9, 0, 7); for (let i = 0; i < 6; i++) { x.moveTo(842 + Math.cos(i * 1.047) * 16, 240 + Math.sin(i * 1.047) * 16); x.lineTo(842 + Math.cos(i * 1.047) * 25, 240 + Math.sin(i * 1.047) * 25); } x.stroke(); }, 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, bumpMap: t, bumpScale: 2 })); m.position.set(11.8, 3.2, 78); m.rotation.y = -Math.PI / 2; this.scene.add(m); this.scene.add(mesh(new THREE.BoxGeometry(0.3, 3.2, 6), this.M.frame, 11.95, 3.2, 78));
  }
  // a road of basalt columns that rises out of the dark when both high braziers burn
  bridge() {
    const G = this.bridgeG = new THREE.Group(), M = this.M, r = mulberry32(77), L = []; for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) L.push([-44.6 + i * 0.8 + 0.0, 27.5 + j * 0.92 + (i % 2) * 0.46 - 0.2, r()]); const g = new THREE.CylinderGeometry(0.53, 0.53, 9, 6).rotateY(Math.PI / 6).translate(0, -4.5, 0), I = this.bridgeI = new THREE.InstancedMesh(g, M.basalt, L.length), c = new THREE.Color(); L.forEach((l, i) => { c.setScalar(0.8 + l[2] * 0.35); I.setColorAt(i, c); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; this.bridgeL = L; G.add(I); this.scene.add(G); this.bridgeK = this.D.flags.bridge ? 1 : 0; this.poseBridge();
  }
  poseBridge() { const m = new THREE.Matrix4(); this.bridgeL.forEach(([x, z, k], i) => { const d = Math.abs(x + 39) / 6, u = clamp(this.bridgeK * 2.2 - (1 - d) * 0.8 - k * 0.4, 0, 1), e = 1 - Math.pow(1 - u, 3); m.makeTranslation(x, -9 * (1 - e) + (k - 0.5) * 0.07, z); this.bridgeI.setMatrixAt(i, m); }); this.bridgeI.instanceMatrix.needsUpdate = true; this.bridgeG.visible = this.bridgeK > 0.001; }
  chasm(r) { // rock teeth and a cold blue breath at the bottom of the pit
    const S = this.scene, g = new THREE.ConeGeometry(0.8, 5, 6), I = new THREE.InstancedMesh(g, this.iceM, 60), m = new THREE.Matrix4(); for (let i = 0; i < 60; i++) { m.makeTranslation(-44 + r() * 10, -8.4 + r() * 1.4, 13 + r() * 37); I.setMatrixAt(i, m); } S.add(I); for (const z of [20, 40]) { const l = new VLight('#4aa8e8', 9, 16, 1.3); l.position.set(-39, -4, z); S.add(l); }
    for (const x of [-45, -33]) { const w = mesh(new THREE.BoxGeometry(0.5, 9, 39), this.M.basalt, x + (x < -40 ? -0.25 : 0.25), -4.62, 31.5); S.add(w); }
  }
  // Brontea's hall: a ring of dead lava channels round the floor, that glow again at the end
  throne() {
    const S = this.scene, U = this.lavaU = { t: { value: 0 }, k: { value: 0 } }; const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform float t, k; vec2 h(vec2 q){ return fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5); }
        float seam(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h(i + g) * .8 + .1; float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
        void main(){ float s = seam(p * .34), w = 1. - smoothstep(.0, .11, s), r = length(p - vec2(0., -18.)); float fl = .7 + .3 * sin(p.x * 1.3 + p.y * 1.1 - t * 1.6); vec3 hot = mix(vec3(1.9, .28, .03), vec3(3., 1.5, .4), w * w) * fl, cold = vec3(.05, .13, .2); float reach = smoothstep(k * 34., k * 34. - 5., r); vec3 c = mix(cold, hot, reach); gl_FragColor = vec4(c, w * mix(.5, 1., reach)); }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), m); q.rotation.x = -Math.PI / 2; q.position.set(0, 0.035, -18); S.add(q); this.lavaL = []; for (const [x, z] of [[-10, -9], [10, -9], [-10, -28], [10, -28]]) { const l = new VLight('#ff7a2a', 0, 18, 1.2); l.position.set(x, 1, z); S.add(l); this.lavaL.push(l); }
  }
  // ---------------------------------------------------------------- entities
  later(t, fn) { (this.timers || (this.timers = [])).push({ t, fn }); }
  populate() {
    const g = this.game, F = this.D.flags, W = Math.PI / 2; this.braziers = []; const B = (x, z, o = {}) => { const b = this.add(new Brazier(this, x, z, { ...o, lit: o.lit || !!(o.flag && F[o.flag]) })); b.room = this.roomOf({ x, z }); this.braziers.push(b); return b; };
    this.doors = { d1: this.add(new Door(this, 0, 60, 'x', 'bars', { open: F.atrio })), d2: this.add(new Door(this, 18, 30, 'z', 'bars', { open: F.east })), d3: this.add(new Door(this, -18, 30, 'z', 'locked', { open: F.keyDoor, flag: 'keyDoor' })), d7: this.add(new Door(this, 0, 15, 'x', 'boss', { open: F.bossDoor, flag: 'bossDoor' })), d8: this.add(new Door(this, 0, 3, 'x', 'bars', { open: true })) };
    const all = (L, flag, fn) => () => { if (F[flag] || !L().every((b) => b.lit)) return; F[flag] = true; g.audio.play('secret', { delay: 0.4 }); fn(); };
    // Atrio della Cenere: the last ember, two bowls to light
    const a1 = all(() => this.at1, 'atrio', () => { this.doors.d1.setOpen(true); this.cutTo(new THREE.Vector3(5, 3.6, 72), new THREE.Vector3(0, 2, 60), 2); }); B(-8.5, 80.5, { lit: true }); this.at1 = [B(-8.5, 64.5, { flag: 'a1', on: a1 }), B(8.5, 64.5, { flag: 'a2', on: a1 })]; this.add(new Jet(this, -8.5, 71.5, { period: 4.2 })); this.add(new Jet(this, 0, 71.5, { period: 4.2, phase: 2.1 })); this.add(new Jet(this, 8.5, 71.5, { period: 4.2 }));
    for (const x of [-1.9, 1.9]) this.add(new Jet(this, x, 54, { period: 4.6, on: 2, r: 1.3 }));
    // Sala dei Mantici: two bowls on the floor, two out of reach
    const e1 = all(() => this.hub1, 'east', () => { this.doors.d2.setOpen(true); this.cutTo(new THREE.Vector3(9, 3.6, 38), new THREE.Vector3(18, 2, 30), 2); }), h1 = all(() => this.hub2, 'high', () => { this.keyChest.reveal(); this.cutTo(new THREE.Vector3(3.5, 3.4, 25.5), new THREE.Vector3(0, 0.8, 19.5), 2); });
    this.hub1 = [B(-13, 43, { flag: 'h1', on: e1 }), B(13, 43, { flag: 'h2', on: e1 })]; this.hub2 = [B(-16.35, 22, { wall: W, y: 3.2, flag: 'h3', on: h1 }), B(16.35, 22, { wall: -W, y: 3.2, flag: 'h4', on: h1 })]; this.keyChest = this.add(new Chest(g, 0, 20.5, 0, 'smallKey', 'eChestKey', { hidden: !F.high }));
    // Voliera delle Falene
    this.vol = [B(30, 19.5, { flag: 'v1' }), B(43.5, 19.5, { flag: 'v2' }), B(43.5, 40.5, { flag: 'v3' }), B(30, 40.5, { flag: 'v4' })]; this.amberChest = this.add(new Chest(g, 44, 30, -W, 'amber', 'eChestAmber', { big: true, hidden: !F.voliera }));
    // Galleria della Brina: gusts in the corridor, burning arrows across the chasm, ice that must thaw
    for (const z of [28.4, 31.6]) this.add(new Jet(this, -21, z, { period: 3.8, on: 1.7, r: 1.35 }));
    const g1 = all(() => this.far, 'bridge', () => { g.audio.play('push', { pitch: 0.7 }); g.camRig.shake(0.15, 1.6); this.cutTo(new THREE.Vector3(-27, 5, 38), new THREE.Vector3(-39, 0, 30), 3); }); B(-26.6, 38.5, { flag: 'g1' }); this.far = [B(-52.4, 22, { wall: W, y: 3.2, flag: 'g2', on: g1 }), B(-52.4, 38, { wall: W, y: 3.2, flag: 'g3', on: g1 })];
    this.add(new IceWall(this, -49.5, 42, 9, 1.4, { gone: F.ice1, flag: 'ice1' })); this.add(new Chest(g, -49.5, 47.6, Math.PI, 'bigKey4', 'eChestBig', { big: true })); this.add(new IceWall(this, -49.5, 18.5, 9, 1.4, { gone: F.ice2, flag: 'ice2' })); this.add(new Chest(g, -49.5, 14.2, 0, 'gem50', 'eChestGem'));
    const FA = (x, z, o) => this.add(new Falena(g, x, z, o)); if (!F.gal) { FA(-50, 33, { room: GALLERIA }); FA(-48, 27, { room: GALLERIA }); FA(-51, 37, { room: GALLERIA }); } if (!F.east) FA(6, 40, { room: this.R.R2.r }); FA(9, 24, { room: this.R.R2.r });
    const pot = (x, z, drop) => this.add(new Pot(g, x, z, { color: '#8a5a48', drop })); for (const [x, z, d] of [[-10.6, 77, 'arrows'], [10.6, 82.4, 'heart'], [10.6, 73.4, 'gem'], [16.6, 36, 'arrows'], [-16.6, 36, 'heart'], [-16.6, 25.6, 'arrows'], [16.6, 25.6, 'arrows'], [25.4, 36, 'heart'], [25.4, 24, 'arrows'], [-25.4, 24, 'arrows'], [-25.4, 26, 'arrows'], [-25.4, 44, 'heart'], [-46.4, 24, 'heart']]) pot(x, z, d);
    // the hall of the furnace
    this.ring = []; for (const x of [-14, 14]) for (const z of [-6, -30]) this.ring.push(B(x, z, { size: 1.25, lit: true })); for (const x of [-18.6, 18.6]) for (const z of [-15, -21]) pot(x, z, () => (g.save.arrows < 10 ? 'arrows' : 'heart'));
    if (F.bossDead) { this.boss = this.add(new Brontea(g, 0, -27, { arena: ARENA, calm: true })); this.lavaU.k.value = 1; this.spawnExit(); }
  }
  // Voliera: the gates fall, the moths come out of the ash
  startMoths() { const g = this.game, F = this.D.flags; if (F.voliera || this.arenaOn) return; this.arenaOn = true; this.doors.d2.setOpen(false); g.audio.playMusic('boss'); g.ui.toast('Le grate si chiudono!'); this.wave = 0; this.nextWave(); if (g.ui.tip) g.ui.tip('falene', '<b>Falene di cenere.</b> Amano il fuoco più di ogni cosa: accendi un braciere, e ci si tufferanno dentro.'); }
  nextWave() {
    const g = this.game, P = [[[33, 24], [39, 36], [42, 27]], [[31, 34], [36, 22], [42, 35], [45, 28], [36, 38]], [[29, 30], [36, 18], [36, 42], [45, 23], [45, 37], [40, 30]]][this.wave++];
    if (!P) { this.arenaOn = false; this.D.flags.voliera = true; this.doors.d2.setOpen(true); this.amberChest.reveal(); g.updateMusic(true); return; }
    this.foes = P.map(([x, z]) => { g.particles.emit({ x, y: 1.6, z, count: 30, spread: 0.4, velSpread: 1.4, color: '#a89c98', color2: '#4a4248', alpha: 0.7, alpha2: 0, size: 0.3, size1: 0.8, life: 1.1, additive: false }); return this.add(new Falena(g, x, z, { room: VOLIERA, aggro: 40 })); }); g.audio.play('moth'); if (this.wave > 1) for (const b of this.vol) if (b.lit && Math.random() < 0.5) b.douse();
  }
  // ---------------------------------------------------------------- boss
  startBoss() { const g = this.game, F = this.D.flags; if (F.bossDead || this.bossOn) return; this.bossOn = true; this.doors.d8.setOpen(false); const b = this.boss = this.add(new Brontea(g, 0, -21, { arena: ARENA })); this.bossIntro(b); }
  async bossIntro(b) {
    const g = this.game, F = g.save.flags, seen = !!F.bronteaIntro, nap = (ms) => new Promise((r) => setTimeout(r, ms)), V = (x, y, z) => new THREE.Vector3(x, y, z); F.bronteaIntro = true; g.player.setLock(null); g.audio.stopMusic(seen ? 0.3 : 0.8);
    await g.cutscene(async () => {
      if (!seen) { g.camRig.setCut(V(9, 5.5, -8), V(0, 1.6, -21), 0.8, { snap: true }); await nap(2200); }
      b.setState('intro'); g.camRig.setCut(V(2.6, 1.5, -12), V(0, 1.9, -19), 1.1, { snap: true }); await nap(seen ? 500 : 1500); g.audio.play('tortoise'); g.camRig.shake(0.4, 1); g.ui.areaTitle('Brontea', 'Testuggine della Fornace'); await nap(seen ? 700 : 1500);
      for (const r of this.ring) r.douse(); g.audio.play('coldJet', { pitch: 0.6, vol: 1.5 }); await nap(seen ? 200 : 900); this.ring[0].ignite(true); this.ring[3].ignite(true);
    });
    b.setState('walk'); g.camRig.yaw = Math.atan2(g.player.pos.x, g.player.pos.z + 21); g.camRig.pitch = 0.3; g.audio.playMusic('boss', 0.5); g.ui.bossBar(1, b.title); g.ui.objective('Quando Brontea prende fiato, scocca una freccia accesa nel camino. Poi colpisci il cuore!');
  }
  async onBossGone() {
    const g = this.game, D = this.D; D.flags.bossDead = true; g.save.flags.emberBossDead = true; g.ui.bossBar(null); this.bossOn = false; for (const b of this.ring) b.ignite(true); this.doors.d8.setOpen(true); g.audio.playMusic('title', 2); this.spawnExit(); g.ui.objective('Raccogli il Cuore di Brace e varca la luce per uscire'); g.saveGame();
  }
  spawnExit() {
    const g = this.game, S = g.save, D = this.D; this.add(new Portal(g, 0, 0, -1.5, () => g.exitDungeon()));
    if (!D.flags.heartTaken) { const h = new Pickup(g, 'heartContainer', new THREE.Vector3(-6, 1.4, -5), { persistent: true, onPick: () => { D.flags.heartTaken = true; return g.itemGetAsync('heartContainer', true); } }); h.collect = () => { h.remove = true; h.onPick(); }; this.add(h); }
    if (!S.items.emberHeart && !S.flags.emberDone) { const w = new Pickup(g, 'emberHeart', new THREE.Vector3(6, 1.4, -5), { persistent: true, onPick: () => g.itemGetAsync('emberHeart', true) }); w.collect = () => { w.remove = true; w.onPick(); }; this.add(w); }
  }
  mapMarkers() {
    const out = []; for (const e of this.entities) { if (e instanceof Chest && e.visible && !e.opened && this.visited.has(this.roomOf(e.pos))) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', r: 6, shape: 'square' }); if (e instanceof Door && !e.open) out.push({ x: e.pos.x, z: e.pos.z, color: e.kind === 'boss' ? '#ff8a3a' : '#d0d4dc', shape: 'tri' }); if (e instanceof Brazier && this.visited.has(e.room)) out.push({ x: e.pos.x, z: e.pos.z, color: e.lit ? '#ffa040' : '#5a6a88', r: 4 }); }
    if (!this.D.flags.bossDead) out.push({ x: 0, z: -21, color: '#ff8a3a', shape: 'star' }); return out;
  }
  // ---------------------------------------------------------------- per frame
  // how much of the fire is back in a room: 0 cold and dark, 1 all its bowls burning
  warmth(id) { const L = this.braziers.filter((b) => b.room === id); if (id === 'C0' || id === 'C1') id = 'R1'; if (L.length) return L.reduce((a, b) => a + b.k, 0) / L.length; return { C1: this.D.flags.atrio ? 0.7 : 0.2, C2: this.D.flags.east ? 0.7 : 0.2, C3: this.D.flags.high ? 0.6 : 0.2, C6: this.D.flags.bossDoor ? 0.6 : 0.2, C0: 0.4 }[id] ?? 0.3; }
  update(dt) {
    const g = this.game, p = g.player, F = this.D.flags;
    if (this.timers && this.timers.length) { for (const T of this.timers) T.t -= dt; const due = this.timers.filter((T) => T.t <= 0); this.timers = this.timers.filter((T) => T.t > 0); for (const T of due) T.fn(); }
    if (F.bridge && this.bridgeK < 1) { this.bridgeK = Math.min(1, this.bridgeK + dt / 2.6); this.poseBridge(); if (Math.random() < dt * 14) g.particles.dust(-44 + Math.random() * 11, 0.1, 27.5 + Math.random() * 5, 3, '#8a8486'); }
    // the light of the room Arin is in: from the blue of frost to the colour of embers
    const r = this.roomOf(p.pos), w = r ? this.warmth(r) : 0; this.wk = damp(this.wk ?? w, w, 1.6, dt); const k = this.wk; this.hemi.color.setRGB(0.36 + 0.56 * k, 0.56 + 0.05 * k, 0.9 - 0.48 * k); this.hemi.intensity = 0.85 + 0.2 * k; this.moon.color.setRGB(0.5 + 0.5 * k, 0.72 + 0.04 * k, 1 - 0.5 * k); this.moon.intensity = 0.62 + 0.2 * k; this.scene.fog.color.setRGB(0.022 + 0.05 * k, 0.045, 0.09 - 0.065 * k); this.scene.background.copy(this.scene.fog.color);
    for (const t of this.torches) { const on = this.warmth(t.room) > 0.95 ? 1 : 0; t.k = clamp(t.k + (on ? dt * 1.4 : -dt * 2), 0, 1); t.flame.visible = t.k > 0.03; t.flame.scale.set(t.k, t.k * (1.5 + Math.sin(g.time * 12 + t.pos.x) * 0.2), t.k); }
    const ts = this.torches.filter((t) => t.k > 0).sort((a, b) => a.pos.distanceToSquared(p.pos) - b.pos.distanceToSquared(p.pos)); this.pool.forEach((l, i) => { const t = ts[i]; if (t) { l.position.copy(t.pos); l.intensity = 9 * t.k * (0.9 + Math.sin(g.time * 9 + i * 2) * 0.1); } else l.intensity = 0; });
    this.moon.target.position.set(p.pos.x, 0, p.pos.z); this.moon.position.set(p.pos.x + 7, 30, p.pos.z + 11);
    // the furnace of the hub breathes as its bowls come back
    const hub = this.warmth('R2'); this.hk = damp(this.hk ?? hub, hub, 1.2, dt); const h = clamp((this.hk - 0.4) / 0.6, 0, 1); this.mouthM.color.setRGB(0.04 + 2.6 * h, 0.03 + 0.8 * h, 0.03 + 0.1 * h); this.furL.intensity = 16 * h * (1 + Math.sin(g.time * 8) * 0.06); for (const f of this.maws) { f.visible = h > 0.05; f.scale.setScalar(Math.max(0.01, h)); f.material.uniforms.t.value = g.time; } for (const b of this.bellows) { const s = 0.72 + 0.28 * Math.sin(g.time * 1.5 + b.s) * h; b.bag.scale.y = s; b.hi.position.y = -0.5 + s + 0.05; }
    const lit = F.bossDead || (this.boss && this.boss.calm); this.lavaU.t.value += dt; this.lavaU.k.value = clamp(this.lavaU.k.value + (lit ? dt * 0.3 : 0), 0, 1); for (const l of this.lavaL) l.intensity = 9 * this.lavaU.k.value;
    // breath of ice in the cold rooms, ash and embers in the warm ones
    if (Math.random() < dt * 11) { const hot = Math.random() < k; this.particles.emit({ x: p.pos.x + (Math.random() - 0.5) * 18, y: hot ? Math.random() * 2 : 1 + Math.random() * 4, z: p.pos.z + (Math.random() - 0.5) * 18, count: 1, vy: hot ? 0.6 : -0.3, velSpread: 0.15, color: hot ? '#ffb060' : '#d8ecff', color2: hot ? '#ff5a18' : '#a0c4e0', alpha: 0.6, alpha2: 0, size: 0.05, size1: 0.03, life: 4 }); }
    if (r && r !== this.room) { this.room = r; if (!this.visited.has(r)) { this.visited.add(r); this.D.visited = [...this.visited]; if (this.R[r].name && g.mode === 'play') g.ui.toast(this.R[r].name, 1800); } }
    if (r === 'R3' && p.pos.x > 27.5 && g.mode === 'play') this.startMoths(); if (this.arenaOn && this.foes && this.foes.every((e) => !e.alive)) { this.foes = null; this.waveT = 1.2; } if (this.waveT > 0) { this.waveT -= dt; if (this.waveT <= 0 && this.arenaOn) this.nextWave(); }
    if (r === 'R7' && p.pos.z < -1.5 && g.mode === 'play') this.startBoss();
    // never without a way on: arrows where they are needed, and in the last hall one bowl that always comes back
    if (g.mode === 'play' && g.save.items.bow && g.save.arrows < 1 && ['R2', 'R4', 'R7'].includes(r) && !this.entities.some((e) => e.pickup && !e.remove)) { this.dry = (this.dry || 0) + dt; if (this.dry > 5) { this.dry = 0; const q = { R2: [0, 25.5], R4: [p.pos.x < -40 ? -47 : -27, 30], R7: [0, -4] }[r]; g.spawnPickup('arrows', new THREE.Vector3(q[0], 1, q[1])); } }
    if (this.bossOn && this.boss && this.boss.alive && !g.flame.lit && this.ring.every((b) => !b.lit)) { this.darkT = (this.darkT || 0) + dt; if (this.darkT > 4) { this.darkT = 0; const b = this.ring.slice().sort((a, c) => c.pos.distanceToSquared(this.boss.pos) - a.pos.distanceToSquared(this.boss.pos))[0]; b.ignite(); } } else this.darkT = 0;
    if (r === 'R4' && !F.gal && p.pos.x < -45 && !this.entities.some((e) => e instanceof Falena && e.alive && e.pos.x < -40)) F.gal = true;
    if (g.mode === 'play' && p.pos.z > 87.5) g.exitDungeon();
  }
  playerSpawn(kind) { return kind === 'boss' ? { x: 0, z: 9, yaw: Math.PI } : { x: 0, z: 84, yaw: Math.PI }; }
}
