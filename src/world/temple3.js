// Tempio delle Maree, third temple (chapter 3). The Canto delle Maree fills or drains every basin of the temple at once:
// with the water low Arin walks on the sea bed, with the water high the rafts float. Halfway through comes the grapnel;
// at the end, Levania.
import * as THREE from 'three';
import { triplanarMaterial } from '../engine/triplanar.js';
import { damp, clamp, mulberry32 } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { VLight } from '../engine/vlights.js';
import { mat, mesh } from '../entities/character.js';
import { Chest, Pot, CrystalSwitch, Pickup, Portal } from '../entities/props.js';
import { HookRing } from '../entities/hook.js';
import { Medusa, Levania } from '../entities/enemies3.js';
import { Crab } from '../entities/crab.js';
import { Dungeon, Door, H } from './dungeon.js';
import { Dresser, dressDungeon } from './dressing.js';
import { buildTempleArchitecture } from './templearch.js';
import { Basin, Raft, DEPTH, tideTime } from './tide.js';

export const ROOMS3 = {
  C0: { r: [-3, 3, 84, 90], c: true },
  R1: { r: [-12, 12, 60, 84], name: 'Atrio delle Onde', pit: [-12, 12, 66, 78], bed: -3.17 },
  C1: { r: [-3, 3, 48, 60], c: true },
  R2: { r: [-15, 15, 18, 48], name: 'Sala delle Maree', pit: [-9, 9, 24, 42] },
  C2: { r: [15, 21, 30, 36], c: true },
  R3: { r: [21, 45, 21, 45], name: 'Sala della Zattera', pit: [24, 42, 24, 42], bed: -3.17 },
  C3: { r: [-21, -15, 30, 36], c: true },
  R4: { r: [-51, -21, 15, 51], name: 'Grotta delle Lanterne', pit: [-45, -36, 15, 51] },
  C6: { r: [-3, 3, 6, 18], c: true },
  R7: { r: [-18, 18, -30, 6], name: 'Abisso di Levania', pit: [-18, 18, -30, -9], h: 12 },
};
const ISLE = [33.9, 31.5, 2.1]; // x, z, half size of the island with the great chest

// hears the melody anywhere in the temple
class TideKeeper {
  constructor(level) { this.level = level; this.alive = true; this.pos = new THREE.Vector3(0, -50, 0); }
  onSong(id) { if (id !== 'tide') return false; this.level.turnTide(); return true; }
  update() {}
}

export class TideTemple extends Dungeon {
  get R() { return ROOMS3; }
  get saveKey() { return 'dungeon3'; }
  get visitFlag() { return 'tideTempleVisited'; }
  get firstObjective() { return 'Scopri cosa turba le maree'; }
  get title() { return 'Tempio delle Maree'; }
  get subtitle() { return 'Dove il mare trattiene il respiro'; }
  get bigKeyName() { return 'Chiave delle Maree'; }
  get exitSpawn() { return 'tideTemple'; }
  get music() { return 'tide'; }
  constructor(game) { super(game); this.name = 'dungeon3'; this.dustColor = '#a8b8b0'; this.stepFreq = 1150; }
  tweakMaterials() {
    this.scene.background = new THREE.Color('#071318'); this.scene.fog = new THREE.Fog('#0b2028', 18, 78);
    const T = (k, sc, o) => triplanarMaterial(k, sc, o) || new THREE.MeshStandardMaterial(o), rep = (n, m) => { this.M[n] = m; };
    rep('wall', T('dstone', 0.34, { color: '#8aa6a4', roughness: 0.8 })); rep('floor', T('cobble', 0.4, { color: '#8a9c98', roughness: 0.7 })); rep('doorStone', T('dstone', 0.5, { color: '#a8c4c0', roughness: 0.75 })); rep('block', T('stone', 0.55, { color: '#b8c4b8', roughness: 0.8 })); rep('frame', T('stone', 0.5, { color: '#b4c2ba', roughness: 0.75 }));
    rep('wet', T('dstone', 0.34, { color: '#5c8480', roughness: 0.4 })); rep('seabed', T('sand', 0.3, { color: '#a89c78', roughness: 0.75 })); rep('plank', T('planks', 0.6, { color: '#b08a5c', roughness: 0.8 }));
    this.M.bossDoor = new THREE.MeshStandardMaterial({ color: '#1c5a62', roughness: 0.45, metalness: 0.35 }); this.M.cap.color.set('#4a6460'); this.M.barrel = new THREE.MeshStandardMaterial({ color: '#7a5030', roughness: 0.8 }); this.M.rope = new THREE.MeshStandardMaterial({ color: '#d0b888', roughness: 0.95 });
  }
  // ---------------------------------------------------------------- the water
  waterAt(x, z) { const b = this.basinAt(x, z); return !!b && (b.deep || b.y > b.bed(x, z) + 0.75); }
  waterY(x, z) { const b = this.basinAt(x, z); return b ? b.y : -9; }
  basinAt(x, z) { for (const b of this.basins || []) if (b.has(x, z)) return b; return null; }
  groundAt(x, z) { for (const R of Object.values(this.R)) if (this.inRect(R.r, x, z)) { const b = this.basinAt(x, z); return b ? b.bed(x, z) : 0; } return -100; }
  surfaceAt(x, z, y) { const o = this.collision.onPlatform(x, z, y ?? 0); if (o && o.surf) return o.surf; const b = this.basinAt(x, z); return b && y < -2.4 ? 'sand' : 'stone'; }
  isUnsafe(x, z) { for (const b of this.basins) if (b.has(x, z, 0.9)) return true; return false; }
  cameraFloor() { const p = this.game.player; return p && p.pos.y < -1 ? 2.4 : 0.4; }
  get low() { return this.D.flags.low; }
  // the melody: everything that holds water fills or empties
  turnTide(o = {}) {
    const g = this.game, F = this.D.flags, p = g.player;
    if (this.bossOn && this.boss && this.boss.alive) { // the abyss answers too, but not for long
      if (this.ebb > 0 || (this.ebbCd || 0) > g.time) { g.ui.toast('Il mare è inquieto: non risponde ancora.', 2200); return; }
      this.ebb = 7.6; this.ebbCd = g.time + 34; g.audio.play('tide'); g.camRig.shake(0.2, 1.6); this.boss.strand(); return;
    }
    if (F.low && !o.force) { const b = this.basinAt(p.pos.x, p.pos.z); if (b && !b.deep && p.pos.y < -0.9 && !this.rafts.some((r) => !r.chained && Math.hypot(p.pos.x - r.pos.x, p.pos.z - r.pos.z) < 1.3)) { g.ui.toast('L\'acqua trema, ma si ferma: ti travolgerebbe. Risali prima sul bordo.', 3200); return; } }
    F.low = !F.low; F.tideUsed = true; g.audio.play('tide'); g.camRig.shake(0.12, 2.2); g.ui.toast(F.low ? 'La marea si ritira…' : 'La marea risale…', 2200); if (F.low && g.ui.tip) g.ui.tip('tide', '<b>Bassa marea.</b> Ora si può scendere sul fondo delle vasche. Suona di nuovo il Canto delle Maree per richiamare l\'acqua.');
  }
  // ---------------------------------------------------------------- build
  build() {
    this.hemi.color.set('#78b8c0'); this.hemi.groundColor.set('#143038'); this.hemi.intensity = 1.05; this.moon.color.set('#a8e4e8'); this.pool.forEach((l) => l.color.set('#ffb878'));
    this.buildShell({ roots: false, seed: 91 }); const S = this.scene, M = this.M, rnd = mulberry32(707), C = this.collision; this.k = this.low ? 0 : 1; tideTime.value = 0;
    this.basins = [
      this.b1 = new Basin(this, { r: [-12, 12, 66, 78], ramps: [{ r: [-3, 3, 74, 78], dir: 's' }, { r: [-3, 3, 66, 70], dir: 'n' }] }),
      this.b2 = new Basin(this, { r: [-9, 9, 24, 42], ramps: [{ r: [-3, 3, 38, 42], dir: 's' }] }),
      this.b3 = new Basin(this, { r: [24, 42, 24, 42], ramps: [{ r: [24, 28, 36, 40], dir: 'w' }] }),
      this.b4 = new Basin(this, { r: [-45, -36, 15, 51], deep: true }), this.b7 = new Basin(this, { r: [-18, 18, -30, -9], deep: true }),
    ]; this.b7.low = -5.4;
    // the island of the great chest and the raft beside it
    { const [x, z, h] = ISLE, q = new THREE.Mesh(new THREE.BoxGeometry(h * 2, DEPTH, h * 2), M.wet); q.position.set(x, -DEPTH / 2 - 0.02, z); q.castShadow = q.receiveShadow = true; S.add(q); S.add(mesh(new THREE.BoxGeometry(h * 2 + 0.3, 0.2, h * 2 + 0.3), M.frame, x, -0.1, z)); C.addBox(x, z, h, h, 0, -5, 0, { top: true, wall: true }); }
    this.rafts = [new Raft(this, this.b3, ISLE[0] - ISLE[2] - 1.55, ISLE[1], { chained: !this.D.flags.raft }), new Raft(this, this.b2, 5.6, 31), new Raft(this, this.b1, -8.6, 72)];
    // pillars, shells and corals, sand mounds on the sea bed
    for (const [x, z] of [[-9.4, 63], [9.4, 63], [-9.4, 81], [9.4, 81], [-12, 21], [12, 21], [-12, 45], [12, 45], [-33.6, 42]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.84, H, 14), M.wall); c.position.set(x, H / 2, z); c.castShadow = c.receiveShadow = true; S.add(c); for (const [r, h, y] of [[1.05, 0.5, 0.25], [0.95, 0.22, 0.6], [0.95, 0.4, H - 0.4]]) S.add(mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 16), M.frame, x, y, z)); C.addCircle(x, z, 0.92, -1, H, { cam: true, wall: true }); }
    this.corals(rnd); this.mural();
    // light falling from cracks in the vault, and the glow of the water
    const shaftM = new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(0.35, 0.75, 0.8) }, uTime: { value: 0 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 2.2); float v = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)); float streak = 0.72 + 0.28 * sin(vUv.x * 44.0 + uTime * 0.7) * sin(vUv.x * 17.0 - uTime * 0.5); gl_FragColor = vec4(uCol * edge * v * streak * 0.34, 1.0); }' }); this.shaftM = shaftM;
    for (const [x, z] of [[0, 72], [0, 33], [33, 33], [0, -24]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.6, 12, 22, 1, true), shaftM); s.position.set(x, 5.6, z); S.add(s); }
    this.glows = []; for (const [b, x, z, i] of [[this.b1, -6, 72, 8], [this.b1, 6, 72, 8], [this.b2, 0, 31, 13], [this.b3, 29, 28, 9], [this.b3, 38, 37, 9], [this.b4, -40.5, 33, 14], [this.b7, -9, -18, 12], [this.b7, 9, -18, 12]]) { const l = new VLight('#38d0d4', i, 15, 1.4); l.position.set(x, 0.6, z); S.add(l); this.glows.push({ l, b, i }); }
    // daylight at the entrance
    const exitM = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 3.0, 3.1) })); exitM.position.set(0, 3.5, 90); exitM.rotation.y = Math.PI; S.add(exitM); const el = new THREE.PointLight('#d8f8ff', 30, 20, 1.5); el.position.set(0, 3, 87); S.add(el);
    const D = new Dresser(S, C, () => 0); if (D.ok()) { const avoid = [[0, 72, 13], [0, 60, 3], [0, 82, 4], [0, 87, 4], [0, 33, 13], [0, 46, 4], [0, 20, 4], [15, 33, 4], [-15, 33, 4], [33, 33, 13], [22.5, 33, 5], [22.5, 27, 3], [-40.5, 33, 9], [-48, 33, 4], [-48, 45, 3], [-24, 33, 4], [-34.5, 33, 5], [-34.5, 42, 4], [-28, 33, 7], [0, 6, 4], [0, 0, 8], [-40.5, 20, 6], [-40.5, 46, 6], [0, -19, 24]]; dressDungeon(D, this.R, this.wallSegs, avoid, { skipFloor: ['R1', 'R2', 'R3', 'R4', 'R7'], banners: { R1: 'banner_thin_blue', R2: 'banner_patternA_blue', R3: 'banner_shield_blue', R4: 'banner_thin_blue', R7: 'banner_patternA_blue' } }); this.dressMeshes = D.finish(); }
    buildTempleArchitecture(S, M, this.R, this.wallSegs, H, [[0, 72], [0, 33], [33, 33], [0, -24]]);
    // the abyss: low rocks along the brink, broken where Levania comes down
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 0.5 + rnd() * 0.9, q = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + rnd() * 0.5, 1), M.wet); q.scale.y = h; q.rotation.set(rnd(), rnd() * 6, rnd()); q.position.set(s * (16.8 - i * 0.3), 0.1, -8 + i * 0.2 - rnd()); q.castShadow = true; S.add(q); }
    this.applyTide(this.k);
  }
  corals(rnd) {
    const S = this.scene, cols = ['#ff7a6a', '#ffb060', '#e070b8', '#60d8c0', '#f4e0b0'], mats = cols.map((c) => mat(c, { r: 0.6, e: c, ei: 0.16 })), shellM = mat('#f6e4d0', { r: 0.35 }), grass = new THREE.MeshStandardMaterial({ color: '#3c9a6a', roughness: 0.6, side: THREE.DoubleSide }); this.weeds = [];
    const branch = (m, x, y, z, k) => { const g = new THREE.Group(), grow = (p, len, r, n) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r, len, 7), m); c.position.y = len / 2; p.add(c); if (n <= 0) { const t = new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 8, 6), m); t.position.y = len; p.add(t); return; } for (let i = 0; i < 2 + (rnd() < 0.4 ? 1 : 0); i++) { const q = new THREE.Group(); q.position.y = len * 0.94; q.rotation.set((rnd() - 0.5) * 1.3, rnd() * 6, (rnd() - 0.5) * 1.3); p.add(q); grow(q, len * 0.76, r * 0.72, n - 1); } }; grow(g, 0.34 * k, 0.075 * k, 3); g.position.set(x, y, z); g.rotation.y = rnd() * 6; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); S.add(g); };
    const fan = (m, x, y, z, k) => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225, c = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * k, 0.03 * k, (0.9 - Math.abs(a) * 0.25) * k, 5), m); c.position.set(Math.sin(a) * 0.42 * k, Math.cos(a) * 0.42 * k, 0); c.rotation.z = -a; g.add(c); } g.position.set(x, y, z); g.rotation.y = rnd() * 3; S.add(g); };
    const clear = [[0, 72, 3.4], [5.6, 31, 2], [-8.6, 72, 2.1], [0, 40, 3.6], [0, 28, 2], [30.2, 31.5, 2], [33.9, 31.5, 3], [26, 38, 3], [39, 39, 2], [-6, 27, 1.6]];
    for (const b of this.basins) { if (b.deep) continue; const [x0, x1, z0, z1] = b.r; for (let i = 0; i < 26; i++) { const edge = rnd() < 0.7, side = Math.floor(rnd() * 4), x = edge && side < 2 ? (side ? x1 - 0.5 - rnd() : x0 + 0.5 + rnd()) : lerp(x0 + 1, x1 - 1, rnd()), z = edge && side > 1 ? (side > 2 ? z1 - 0.5 - rnd() : z0 + 0.5 + rnd()) : lerp(z0 + 1, z1 - 1, rnd()); if (clear.some(([a, c, r]) => Math.hypot(x - a, z - c) < r) || b.bed(x, z) > -DEPTH + 0.05) continue; const m = mats[Math.floor(rnd() * mats.length)], k = 0.8 + rnd() * 0.9, y = -DEPTH; if (i % 3 === 0) branch(m, x, y, z, k); else if (i % 3 === 1) fan(m, x, y, z, k); else for (let j = 0; j < 5; j++) { const h = 0.7 + rnd() * 1.3, g = new THREE.PlaneGeometry(0.12, h, 1, 5); g.translate(0, h / 2, 0); const w = new THREE.Mesh(g, grass); w.position.set(x + (rnd() - 0.5) * 0.6, y, z + (rnd() - 0.5) * 0.6); w.rotation.y = rnd() * 6; S.add(w); this.weeds.push({ w, p: rnd() * 6 }); } }
      for (let i = 0; i < 7; i++) { const x = lerp(x0 + 1.2, x1 - 1.2, rnd()), z = lerp(z0 + 1.2, z1 - 1.2, rnd()); if (b.bed(x, z) > -DEPTH + 0.05) continue; const s = 0.14 + rnd() * 0.12, q = new THREE.Mesh(new THREE.SphereGeometry(s, 14, 8, 0, 6.283, 0, 1.4), shellM); q.scale.set(1, 0.5, 1.15); q.position.set(x, -DEPTH, z); q.rotation.set(rnd() * 0.5, rnd() * 6, rnd() * 0.4); S.add(q); } }
  }
  // a carving in the hall: the sea low, the notes, the sea high
  mural() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#7d9490'; x.fillRect(0, 0, 1024, 512); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '20,34,34' : '205,224,216'},${r() * 0.12})`; x.fillRect(r() * 1024, r() * 512, 2 + r() * 7, 1 + r() * 3); }
    const cut = (f, w = 7) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = w; x.save(); x.translate(2, 3); x.strokeStyle = 'rgba(214,236,226,.55)'; f(); x.restore(); x.strokeStyle = 'rgba(22,48,50,.88)'; f(); }, wave = (cx, y, w) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = cx - w / 2 + w * i / 40; x[i ? 'lineTo' : 'moveTo'](a, y + Math.sin(i * 0.78) * 9); } x.stroke(); };
    cut(() => x.strokeRect(26, 26, 972, 460), 9); cut(() => { for (const cx of [190, 834]) { x.beginPath(); x.moveTo(cx - 120, 150); x.lineTo(cx - 120, 400); x.lineTo(cx + 120, 400); x.lineTo(cx + 120, 150); x.stroke(); } });
    cut(() => { wave(190, 360, 216); wave(190, 378, 216); for (const y of [190, 212, 236]) wave(834, y, 216); }); cut(() => { x.beginPath(); x.arc(190, 268, 20, 0, 7); x.moveTo(190, 290); x.lineTo(190, 326); x.moveTo(190, 326); x.lineTo(174, 350); x.moveTo(190, 326); x.lineTo(206, 350); x.stroke(); x.beginPath(); x.moveTo(784, 176); x.lineTo(884, 176); x.lineTo(864, 196); x.lineTo(804, 196); x.closePath(); x.stroke(); }, 6);
    cut(() => { x.beginPath(); for (let a = 0; a < 15; a += 0.2) { const q = 14 + a * 7.6; x[a ? 'lineTo' : 'moveTo'](512 + Math.cos(a) * q, 262 + Math.sin(a) * q); } x.stroke(); }, 8); cut(() => { for (const d of [-1, 1]) { x.beginPath(); x.moveTo(512 + d * 142, 262); x.lineTo(512 + d * 176, 262); x.lineTo(512 + d * 164, 250); x.moveTo(512 + d * 176, 262); x.lineTo(512 + d * 164, 274); x.stroke(); } }, 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, bumpMap: t, bumpScale: 2 })); m.position.set(11.8, 3.3, 81.2); m.rotation.y = -Math.PI / 2; m.scale.setScalar(0.94); this.scene.add(m);
  }
  applyTide(k) { for (const b of this.basins) b.set(b === this.b7 && this.bossOn ? this.k7 ?? 1 : k); }
  // ---------------------------------------------------------------- entities
  later(t, fn) { (this.timers || (this.timers = [])).push({ t, fn }); }
  populate() {
    const g = this.game, F = this.D.flags; this.add(new TideKeeper(this)); for (const r of this.rafts) this.add(r);
    this.doors = { d2: this.add(new Door(this, 15, 33, 'z', 'locked', { open: F.keyDoor, flag: 'keyDoor' })), d3: this.add(new Door(this, -15, 33, 'z', 'bars', { open: F.west })), d7: this.add(new Door(this, 0, 18, 'x', 'boss', { open: F.bossDoor, flag: 'bossDoor' })), d8: this.add(new Door(this, 0, 6, 'x', 'bars', { open: true })) };
    const pot = (x, z, drop) => this.add(new Pot(g, x, z, { color: '#6f9a98', drop })); for (const [x, z] of [[-10.6, 82.6], [10.6, 61.4], [-10.6, 61.4]]) pot(x, z); for (const [x, z] of [[13.6, 46.6], [-13.6, 19.4]]) pot(x, z, 'heart'); pot(13.6, 19.4, 'arrows');
    // Sala delle Maree: a crystal on the sea bed opens the west gate
    this.add(new CrystalSwitch(g, 0, 28, () => { if (F.west) return; F.west = true; this.doors.d3.setOpen(true); g.audio.play('secret'); this.cutTo(new THREE.Vector3(-7, 4.5, 38), new THREE.Vector3(-15, 2, 33), 2.2); }));
    this.add(new Chest(g, -6, 27, 0, 'gem20', 'tChestGem', { y: -DEPTH }));
    // Grotta delle Lanterne: the grapnel, then across the abyss
    this.hookChest = this.add(new Chest(g, -28, 33, Math.PI / 2, 'hook', 'tChestHook', { big: true, hidden: !F.lanterns })); this.add(new HookRing(g, -50.5, 3.3, 29, Math.PI / 2, [-47.6, 0, 29])); this.add(new HookRing(g, -34.6, 3.2, 42, -Math.PI / 2, [-34.9, 0, 40.2])); this.add(new Chest(g, -48.6, 45, Math.PI / 2, 'smallKey', 'tChestKey')); for (const [x, z] of [[-49.8, 18], [-49.8, 49.6]]) pot(x, z, 'gem'); pot(-22.4, 49.6, 'heart'); pot(-22.4, 16.4, 'arrows');
    // Sala della Zattera: free the raft below, then ride the hook to it
    this.add(new CrystalSwitch(g, 39, 39, () => { if (F.raft) return; F.raft = true; this.rafts[0].free(); g.audio.play('unlock'); g.audio.play('secret', { delay: 0.3 }); g.ui.toast('Le catene cadono: la zattera è libera!', 2600); this.cutTo(new THREE.Vector3(25, 3.5, 25.5), new THREE.Vector3(30.2, -2.6, 31.5), 2.2); }));
    { const f = this.rafts[0], pole = new THREE.Group(); pole.add(mesh(new THREE.CylinderGeometry(0.09, 0.13, 3, 10), this.M.plank, 0, 1.5, 0)); pole.position.set(0.9, 0, 1.2); f.obj.add(pole); this.raftRing = this.add(new HookRing(g, f.pos.x + 0.9 - 0.42, f.pos.y + 2.8, f.pos.z + 1.2, -Math.PI / 2, [f.pos.x - 0.2, f.pos.y, f.pos.z], { when: () => f.floating && this.k > 0.9 })); }
    this.add(new HookRing(g, 21.5, 3.3, 27, Math.PI / 2, [22.6, 0, 27])); this.add(new Chest(g, ISLE[0], ISLE[1], -Math.PI / 2, 'bigKey3', 'tChestBig', { big: true, y: 0 })); pot(43.6, 22.4, 'heart'); pot(43.6, 43.6, 'arrows'); pot(22.4, 43.6, 'gem');
    for (const [x, z] of [[-16, 4], [16, 4]]) pot(x, z, () => (g.save.items.bow && g.save.arrows < 10 ? 'arrows' : 'heart'));
    this.crabs = []; const M = (x, z, r) => this.add(new Medusa(g, x, z, { room: this.R[r].r })); M(-6, 64, 'R1'); M(6, 80, 'R1'); M(-8, 38, 'R2'); M(8, 26, 'R2'); M(28, 42, 'R3'); M(40, 26, 'R3'); for (const [x, z] of [[4, 31], [-5, 34], [36, 40], [38, 28]]) { const c = this.add(new Crab(g, x, z, { aggro: 0 })); c.pos.y = -DEPTH; this.crabs.push(c); }
    if (F.bossDead) this.spawnExit();
  }
  // Grotta delle Lanterne: the gate falls, two waves of lanterns
  startLanterns() {
    const g = this.game, F = this.D.flags; if (F.lanterns || this.arenaOn) return; this.arenaOn = true; this.doors.d3.setOpen(false); g.audio.playMusic('boss'); g.ui.toast('Le porte si chiudono!'); this.wave = 0; this.nextWave();
  }
  nextWave() {
    const g = this.game, q = [-36, -21, 15, 51]; this.wave++; const P = this.wave === 1 ? [[-31, 26], [-31, 40]] : this.wave === 2 ? [[-26, 24], [-33, 33], [-26, 43]] : null;
    if (!P) { this.arenaOn = false; this.D.flags.lanterns = true; this.doors.d3.setOpen(true); this.hookChest.reveal(); g.updateMusic(true); return; }
    this.foes = P.map(([x, z]) => { const m = this.add(new Medusa(g, x, z, { room: q, aggro: 40, hp: 2 })); g.particles.magic(x, 1.5, z, '#7fe8f4', 24); return m; }); g.audio.play('zap', { vol: 0.7 });
  }
  // ---------------------------------------------------------------- boss
  startBoss() {
    const g = this.game, F = this.D.flags; if (F.bossDead || this.bossOn) return; this.bossOn = true; this.k7 = 1; this.doors.d8.setOpen(false); const b = new Levania(g, 0, -18, { arena: { minX: -18, maxX: 18, minZ: -9, maxZ: 6 } }); this.boss = b; this.add(b); this.bossIntro(b);
  }
  async bossIntro(b) {
    const g = this.game, F = g.save.flags, seen = !!F.levaniaIntro, nap = (ms) => new Promise((r) => setTimeout(r, ms)); F.levaniaIntro = true; g.player.setLock(null); g.audio.stopMusic(seen ? 0.3 : 0.8);
    await g.cutscene(async () => {
      if (!seen) { g.camRig.setCut(new THREE.Vector3(5, 2.2, 2), new THREE.Vector3(0, 0.2, -16), 1.4); g.audio.play('tide', { vol: 0.6 }); await nap(1900); }
      b.setState('intro'); b.splash(0, -13.5, 90); g.camRig.setCut(new THREE.Vector3(-4.5, 1.7, 1), new THREE.Vector3(0, 6.2, -11.5), seen ? 5 : 2.2, { snap: seen }); await nap(seen ? 250 : 900); g.audio.play('serpent'); g.camRig.shake(0.4, seen ? 0.5 : 1.1); g.ui.areaTitle('Levania', 'Serpente delle Maree'); await nap(seen ? 800 : 2300);
    });
    g.camRig.yaw = Math.atan2(g.player.pos.x - 0, g.player.pos.z + 12); g.camRig.pitch = 0.22; g.audio.playMusic('boss', 0.5); g.ui.bossBar(1, b.title); g.ui.objective('Quando la perla di Levania brilla, tirala giù con il rampino. Poi attacca!');
  }
  async onBossGone() {
    const g = this.game, D = this.D; D.flags.bossDead = true; g.save.flags.tideBossDead = true; g.ui.bossBar(null); this.bossOn = false; D.flags.low = false; this.doors.d8.setOpen(true); await g.ui.whiteout(true, 300); await g.ui.whiteout(false, 1200); this.spawnExit(); g.audio.playMusic('title', 2); g.ui.objective('Raccogli la Perla delle Maree e varca la luce per uscire'); g.saveGame();
  }
  spawnExit() {
    const g = this.game, S = g.save, D = this.D; this.add(new Portal(g, 0, 0, -5.5, () => g.exitDungeon()));
    if (!D.flags.heartTaken) { const h = new Pickup(g, 'heartContainer', new THREE.Vector3(-6, 1.4, -3), { persistent: true, onPick: () => { D.flags.heartTaken = true; return g.itemGetAsync('heartContainer', true); } }); h.collect = () => { h.remove = true; h.onPick(); }; this.add(h); }
    if (!S.items.tidePearl && !S.flags.tideDone) { const w = new Pickup(g, 'tidePearl', new THREE.Vector3(6, 1.4, -3), { persistent: true, onPick: () => g.itemGetAsync('tidePearl', true) }); w.collect = () => { w.remove = true; w.onPick(); }; this.add(w); }
  }
  mapMarkers() {
    const out = []; for (const e of this.entities) { if (e instanceof Chest && e.visible && !e.opened && this.visited.has(this.roomOf(e.pos))) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', r: 6, shape: 'square' }); if (e instanceof Door && !e.open) out.push({ x: e.pos.x, z: e.pos.z, color: e.kind === 'boss' ? '#30e0d0' : e.kind === 'locked' ? '#d0d4dc' : '#7a7f8c', r: 5, shape: 'tri' }); }
    if (!this.D.flags.bossDead) out.push({ x: 0, z: -14, color: '#30e0d0', shape: 'star' }); return out;
  }
  drawMap(c, scale, p) {
    for (const [id, R] of Object.entries(this.R)) { if (!this.visited.has(id) && id !== this.room) continue; const [x0, x1, z0, z1] = R.r, box = (a, col) => { c.fillStyle = col; c.fillRect((a[0] - p.pos.x) * scale, (a[2] - p.pos.z) * scale, (a[1] - a[0]) * scale, (a[3] - a[2]) * scale); }; box([x0, x1, z0, z1], id === this.room ? '#4a6e74' : '#2c444a'); const b = R.pit && this.basins.find((q) => q.has((R.pit[0] + R.pit[1]) / 2, (R.pit[2] + R.pit[3]) / 2)); if (b) box(R.pit, b.deep ? '#0c5a72' : this.k > 0.5 ? '#1f93a8' : '#8a7c58'); }
  }
  // ---------------------------------------------------------------- per frame
  update(dt) {
    const g = this.game, p = g.player, F = this.D.flags; tideTime.value += dt;
    if (this.timers && this.timers.length) { for (const T of this.timers) T.t -= dt; const due = this.timers.filter((T) => T.t <= 0); this.timers = this.timers.filter((T) => T.t > 0); for (const T of due) T.fn(); }
    // the level of the sea
    const to = F.low ? 0 : 1; this.k += clamp(to - this.k, -dt * 0.42, dt * 0.42); if (this.ebb > 0) { this.ebb -= dt; if (this.ebb <= 0) { g.audio.play('tide', { pitch: 1.2 }); } } this.k7 = damp(this.k7 ?? 1, this.ebb > 0 ? 0 : 1, 1.6, dt); this.applyTide(this.k); const moving = Math.abs(to - this.k) > 0.01;
    if (moving && rate(0.8, dt)) for (const b of this.basins) { if (b.deep) continue; const a = Math.random() * 4 | 0, r = b.r, x = a < 2 ? (a ? r[1] : r[0]) : lerp(r[0], r[1], Math.random()), z = a > 1 ? (a > 2 ? r[3] : r[2]) : lerp(r[2], r[3], Math.random()); if (Math.hypot(x - p.pos.x, z - p.pos.z) < 26) g.particles.emit({ x, y: b.y + 0.05, z, count: 2, spread: 0.4, velSpread: 0.7, vy: 0.9, color: '#e8fdff', color2: '#7fd8e0', alpha: 0.6, alpha2: 0, size: 0.24, size1: 0.45, life: 0.7, gravity: 3, additive: false }); }
    for (const q of this.glows) q.l.intensity = q.i * (q.b.deep ? 1 : 0.3 + this.k * 0.7) * (0.92 + Math.sin(g.time * 1.7 + q.l.position.x) * 0.08); { const f = this.rafts[0], r = this.raftRing; r.pos.set(f.pos.x + 0.48, f.pos.y + 2.8, f.pos.z + 1.2); r.obj.position.copy(r.pos); r.land.set(f.pos.x - 0.2, f.pos.y, f.pos.z); }
    for (const q of this.weeds) { q.w.rotation.x = Math.sin(g.time * 1.1 + q.p) * 0.16 * (0.3 + this.k); q.w.scale.y = 0.35 + this.k * 0.65; } for (const c of this.crabs) { const on = this.k < 0.15 && p.pos.y < -1.4; c.aggro = on ? 8 : 0; if (!on && c.alive && c.state !== 'buried' && this.k > 0.3) { c.setState('buried'); c.vel.set(0, 0, 0); } }
    this.moon.target.position.set(p.pos.x, 0, p.pos.z); this.moon.position.set(p.pos.x + 8, 30, p.pos.z + 12); const ts = this.torches.slice().sort((a, b) => a.pos.distanceToSquared(p.pos) - b.pos.distanceToSquared(p.pos)); this.pool.forEach((l, i) => { const t = ts[i]; if (t) { l.position.copy(t.pos); l.intensity = 21 + Math.sin(g.time * 13 + i * 3) * 3 + Math.sin(g.time * 7.3 + i) * 2; } }); for (const t of ts.slice(0, 14)) { if (rate(0.7, dt)) this.particles.fire(t.pos.x, t.pos.y, t.pos.z, 0.7); t.flame.scale.y = 1.6 + Math.sin(g.time * 20 + t.pos.x) * 0.2; }
    if (Math.random() < dt * 9) this.particles.emit({ x: p.pos.x + (Math.random() - 0.5) * 18, y: Math.random() * 4, z: p.pos.z + (Math.random() - 0.5) * 18, count: 1, vy: 0.35, velSpread: 0.12, color: '#bff8f4', alpha: 0.5, alpha2: 0, size: 0.06, size1: 0.04, life: 4 });
    if ((this.dripT = (this.dripT ?? 1) - dt) < 0) { this.dripT = 1.2 + Math.random() * 3; g.audio.play('wade', { vol: 0.12, pitch: 1.8 + Math.random() }); }
    const r = this.roomOf(p.pos); if (r && r !== this.room) { this.room = r; if (!this.visited.has(r)) { this.visited.add(r); this.D.visited = [...this.visited]; if (this.R[r].name && g.mode === 'play') g.ui.toast(this.R[r].name, 1800); } }
    if (r === 'R4' && p.pos.x < -24 && g.mode === 'play') this.startLanterns(); if (this.arenaOn && this.foes && this.foes.every((e) => !e.alive)) { this.foes = null; this.waveT = 1; } if (this.waveT > 0) { this.waveT -= dt; if (this.waveT <= 0 && this.arenaOn) this.nextWave(); }
    if (r === 'R7' && p.pos.z < 2.5 && g.mode === 'play') this.startBoss(); this.shaftM.uniforms.uTime.value += dt; if (g.mode === 'play' && p.pos.z > 87.5) g.exitDungeon();
  }
  playerSpawn(kind) { return kind === 'boss' ? { x: 0, z: 12, yaw: Math.PI } : { x: 0, z: 84, yaw: Math.PI }; }
}
const lerp = (a, b, k) => a + (b - a) * k;
