// Il Mercato della Luna: on clear nights, from the second chapter on, a paper moon rises over the Ruins of the Sun and the small
// people unfold their stalls among the pillars. Five of them trade a mask for good things of the valley, one plays the game of
// the three lanterns, and old Nonno Sette waits for somebody who has the five masks. At dawn everything folds away.
// save.flags: mercatoVisto (the hint), mercato (been there), lanterne; save.masks, save.lanterneN (rounds won in a row, best)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VLight } from '../engine/vlights.js';
import { L as PLACE } from '../world/terrain.js';
import { noSnow } from '../engine/atmos.js';
import { mulberry32, clamp, lerp, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { NPC } from '../entities/props.js';
import { food, INGR } from './cooking.js';
import { MASKS } from './masks.js';
import { lanternGeo } from './festa.js';
import { glow } from './forge.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D2R = Math.PI / 180, [CX, CZ] = PLACE.ruins, R0 = 8.3, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const NOTTE = '#2b3566';
// who keeps each stall, what they ask for, and where it stands (degrees round the tablet, 0 to the south)
const FOLK = [
  { name: 'Fili', deg: 108, mask: 'volpe', cloth: ['#e2782a', '#f6e8cc'], robe: '#a8481c', of: { bacca: 3 }, gems: 30,
    ask: { s: 'Fili', t: 'Svelta svelta, la Volpe non aspetta! Tre bacche blu e trenta gemme, e corri come lei.' }, done: { s: 'Fili', t: 'Affare fatto! Non correre tra i banchi, però. L\'ultimo ha rovesciato la zuppa.' }, idle: [{ s: 'Fili', t: 'Ti dona! Se la perdi non ne faccio un\'altra. Ma tanto corri: non la perdi.' }, { s: 'Fili', t: 'Di giorno dormo in una scarpa. È una scarpa bellissima.' }] },
  { name: 'Miro', deg: 139, mask: 'rana', cloth: ['#4f9a4a', '#eef0c8'], robe: '#35683a', of: { pesce: 2 }, gems: 40,
    ask: { s: 'Miro', t: 'La Rana è un po\' umida, ma è affezionata. Due filetti di pesce, quaranta gemme, e salti da qui a lì.' }, done: { s: 'Miro', t: 'Prima salta, poi guarda dove atterri. No, aspetta: al contrario.' }, idle: [{ s: 'Miro', t: 'Sott\'acqua funziona ancora meglio. Me l\'ha detto una tartaruga.' }, { s: 'Miro', t: 'Ho provato a saltare fino alla luna. Quella vera. Ci è mancato pochissimo.' }] },
  { name: 'Broda', deg: 170, mask: 'cinghiale', cloth: ['#8a3a2a', '#ecd9b4'], robe: '#54382c', of: { fungo: 4 }, gems: 60,
    ask: { s: 'Broda', t: 'Il Cinghiale. Pesa. Chi lo porta non gira intorno alle cose: ci passa in mezzo. Quattro funghi, sessanta gemme.' }, done: { s: 'Broda', t: 'Abbassa la testa e vai. Lontano dal mio banco.' }, idle: [{ s: 'Broda', t: 'I funghi erano buoni. Tu sei a posto.' }, { s: 'Broda', t: 'Una volta ho caricato un pilastro. Guarda: è quello rotto.' }] },
  { name: 'Ulla', deg: 200, mask: 'gufo', cloth: ['#6a5a9a', '#eadfc4'], robe: '#43396a', of: { uovo: 2, timo: 1 }, gems: 80,
    ask: { s: 'Ulla', t: 'Il Gufo vede quello che la valle tiene nascosto. Io so già che hai le tasche piene. Due uova, un po\' di timo, ottanta gemme.' }, done: { s: 'Ulla', t: 'Adesso guarda la mappa. Vedi? Tutte quelle cose c\'erano anche prima.' }, idle: [{ s: 'Ulla', t: 'C\'è chi cerca con i piedi e chi cerca con gli occhi. Tu fai tutt\'e due, bene.' }, { s: 'Ulla', t: 'So anche che cosa stai per chiedermi. La risposta è no, non faccio sconti.' }] },
  { name: 'Selene', deg: 230, mask: 'luna', cloth: ['#38477f', '#e9ecf4'], robe: '#2a3462', of: { mela: 3, zucchero: 1 }, gems: 120,
    ask: { s: 'Selene', t: 'Piano. La Luna è timida. Con lei addosso i mostri guardano da un\'altra parte. Tre mele rosse, uno zucchero di nuvola, centoventi gemme.' }, done: { s: 'Selene', t: 'Cammina piano, e ti crederanno un raggio di luna.' }, idle: [{ s: 'Selene', t: 'Shh. Così va bene.' }, { s: 'Selene', t: 'La nostra è di carta, ma lei non lo sa. Non dirglielo.' }] },
  { name: 'Zebo', deg: 260, game: true, cloth: ['#c2923a', '#7a2a3a'], robe: '#7a2a3a' },
  { name: 'Nonno Sette', deg: 290, old: true, cloth: ['#d8b75a', '#8a2f3a'], robe: '#6a4a24' },
];
const at = (deg, r) => [CX + Math.sin(deg * D2R) * r, CZ + Math.cos(deg * D2R) * r];
export const STALLS = FOLK.map((f) => at(f.deg, R0 + 0.5));
const SIDE = ['A sinistra', 'Al centro', 'A destra'], BET = 10, PRIZE = [0, 20, 45, 100];

// ---------------------------------------------------------------- a stall, seen from its front (+z)
function clothTex(a, b, moon) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * 51.2, 0, 52, 256); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${i % 2 ? '255,240,210' : '30,20,30'},0.05)`; c.fillRect(Math.random() * 512, Math.random() * 256, 1.5, 12 + Math.random() * 40); }
  if (moon) { c.strokeStyle = 'rgba(255,232,170,0.8)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(76 + i * 102.4 - 25, 196, 13, 0.6, 5.6); c.stroke(); } } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function rugTex(a, b) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'); c.translate(256, 256); const ring = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }; ring(254, b); ring(238, a); ring(180, NOTTE); ring(170, a); ring(96, b); ring(86, NOTTE); for (const [n, r, s, f] of [[16, 209, 17, b], [12, 133, 20, b], [8, 60, 12, '#f6e7b0']]) for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 6.283); c.translate(0, -r); c.fillStyle = f; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.8, 0, 0, s); c.quadraticCurveTo(-s * 0.8, 0, 0, -s); c.fill(); c.restore(); } ring(30, '#f6e7b0'); c.fillStyle = NOTTE; c.beginPath(); c.arc(11, -5, 26, 0, 7); c.fill();
  for (let i = 0; i < 2600; i++) { const q = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 252; c.fillStyle = `rgba(${i % 2 ? '255,240,210' : '20,10,30'},0.07)`; c.fillRect(Math.cos(q) * r, Math.sin(q) * r, 5, 1.5); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// the cloth over the stall: it sags between the poles and ends in scallops
function awning() {
  const NX = 40, NZ = 14, P = [], U = [], I = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NZ, x = (u - 0.5) * 2.5; let z = lerp(-0.95, 0.95, Math.min(1, v / 0.8)), y = 2.12 - Math.min(1, v / 0.8) * 0.36 - Math.sin(u * Math.PI) * 0.09 - Math.sin(Math.min(1, v / 0.8) * Math.PI) * 0.1; if (v > 0.8) { const k = (v - 0.8) / 0.2; y -= k * (0.13 + 0.11 * Math.abs(Math.sin(u * Math.PI * 5))); z += k * 0.05; } P.push(x, y, z); U.push(u, 1 - v); } for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const box = (w, h, d, x, y, z, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), cyl = (a, b, h, x, y, z, n = 8) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);

export class Mercato {
  constructor(game) { this.game = game; this.k = 0; this.on = false; this.near = false; this.t = 0; this.busy = false; this.said = {}; }
  get F() { return this.game.save?.flags || {}; }
  get music() { return this.on && this.near && this.k > 0.6 ? 'mercato' : null; }
  get want() { const g = this.game, F = this.F; return !!F.ch2 && g.level === g.overworld && g.mode !== 'title' && !g.silence.on && !g.festa.on && (g.overworld.sky.isNight || (this.busy && this.on)); }
  build(ow) {
    const g = this.game, T = ow.terrain, y0 = this.y0 = T.heightAt(CX, CZ + 4), root = this.root = new THREE.Group(), rnd = mulberry32(99); root.name = 'mercato'; root.visible = false; ow.scene.add(root); this.ow = ow; this.cols = []; this.stalls = []; this.folk = []; this.lights = [];
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5638', roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: '#4a3324', roughness: 0.9 }), brass = new THREE.MeshStandardMaterial({ color: '#c89a48', roughness: 0.35, metalness: 0.75 }), cloth = awning(), lampG = lanternGeo(0.9, 30), cupG = lanternGeo(0.72, 30); this.paper = [];
    FOLK.forEach((f, i) => {
      const [x, z] = at(f.deg, R0), y = T.heightAt(x, z); T.clearGrass(x, z, 1.7); T.clearGrass(...at(f.deg, R0 - 1.5), 1.7); const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = Math.atan2(CX - x, CZ - z); root.add(G); const W = [], D = []; for (const [px, pz, h] of [[-1.12, -0.85, 2.14], [1.12, -0.85, 2.14], [-1.12, 0.85, 1.78], [1.12, 0.85, 1.78]]) { W.push(cyl(0.035, 0.045, h, px, h / 2, pz)); D.push(new THREE.SphereGeometry(0.06, 10, 8).translate(px, h + 0.02, pz)); }
      W.push(box(2.2, 0.06, 0.62, 0, 0.72, 0.42), box(2.1, 0.05, 0.05, 0, 0.12, 0.68)); for (let k = 0; k < 9; k++) W.push(box(0.21, 0.62, 0.03, -0.92 + k * 0.23, 0.39, 0.69, (rnd() - 0.5) * 0.02)); for (const s of [-1, 1]) W.push(box(0.04, 0.68, 0.5, s * 1.04, 0.35, 0.42)); D.push(box(1.0, 0.42, 0.55, -0.1, 0.21, -0.3), box(0.5, 0.42, 0.45, 0.82, 0.21, -0.55, 0.3), box(0.36, 0.3, 0.36, -0.86, 0.15, -0.5, -0.4)); for (let k = 0; k < 3; k++) D.push(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.14, 0.1], [0.1, 0.22], [0.06, 0.26], [0.075, 0.3]].map((q) => new THREE.Vector2(...q)), 14).translate(-0.9 + k * 0.17, k === 1 ? 0 : 0.3, k === 1 ? -0.2 : -0.5));
      const mk = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; }; mk(mergeGeometries(W), wood); mk(mergeGeometries(D), dark); mk(cloth, new THREE.MeshStandardMaterial({ map: clothTex(...f.cloth, i % 2), side: THREE.DoubleSide, roughness: 0.95, emissive: '#ffffff', emissiveMap: clothTex(...f.cloth), emissiveIntensity: 0.1 })); { const o = mk(new THREE.PlaneGeometry(2.06, 0.36, 12, 2).translate(0, 0.56, 0.715), new THREE.MeshStandardMaterial({ map: clothTex(f.cloth[1], f.cloth[0]), side: THREE.DoubleSide, roughness: 0.95 })); o.castShadow = false; }
      { const o = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40).rotateX(-Math.PI / 2).translate(0, 0.035, 1.35), new THREE.MeshStandardMaterial({ map: rugTex(...f.cloth), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.receiveShadow = true; G.add(o); }
      for (const s of [-1, 1]) { const m = new THREE.MeshBasicMaterial({ vertexColors: true, color: ['#ffb45a', '#ff8a5a', '#ffd27a'][(i + (s > 0 ? 1 : 0)) % 3] }), o = new THREE.Mesh(lampG, m); o.position.set(s * 0.98, 1.4, 0.9); const h = glow('#ffb060', 1.5, 0.35); h.position.copy(o.position); G.add(o, h); this.paper.push([o, m, h, m.color.clone(), i + s]); }
      const st = { f, G, x, z, y, i, a: G.rotation.y }; if (f.mask) { const o = g.masks.make(g.player.model, f.mask); if (o) { const S = st.show = new THREE.Group(); o.position.set(0, -0.4, 0); S.add(o); S.position.set(0.6, 1.1, 0.44); S.scale.setScalar(0.72); S.rotation.x = -0.12; G.add(S); mk(cyl(0.02, 0.02, 0.3, 0.6, 0.87, 0.42), brass); mk(cyl(0.12, 0.14, 0.03, 0.6, 0.765, 0.42, 18), brass); } }
      if (f.game) { st.cups = [-0.42, 0, 0.42].map((q, n) => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, color: ['#ff9a4a', '#ff9a4a', '#ff9a4a'][n] }), o = new THREE.Mesh(cupG, m); o.position.set(q, 0.9, 0.42); G.add(o); return { o, m, p: n }; }); st.fly = glow('#fff0a0', 0.5, 0); G.add(st.fly); }
      if (f.old) { const P = []; for (let k = 0; k < 5; k++) P.push(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.08, 0.05], [0.07, 0.1], [0.05, 0.11]].map((q) => new THREE.Vector2(...q)), 12).translate(-0.7 + k * 0.22, 0.75, 0.5)); P.push(new THREE.SphereGeometry(0.19, 18, 14).scale(1.1, 0.8, 1).translate(0.62, 0.9, 0.42), new THREE.TorusGeometry(0.1, 0.018, 8, 18).translate(0.62, 1.1, 0.42), cyl(0.03, 0.045, 0.2, 0.86, 0.93, 0.42)); mk(mergeGeometries(P.map((q) => { const o = q.index ? q.toNonIndexed() : q; return o; })), brass); }
      this.cols.push(ow.collision.addBox(x + Math.sin(G.rotation.y) * 0.42, z + Math.cos(G.rotation.y) * 0.42, 1.12, 0.32, G.rotation.y, y - 1, y + 1.5)); this.stalls.push(st);
      const [nx, nz] = at(f.deg, R0 + 0.22); const n = new NPC(g, nx, nz, { id: 'luna' + i, name: f.name, yaw: G.rotation.y, label: f.game ? 'Gioca con Zebo' : 'Parla con ' + f.name, rig: { model: 'Rogue_Hooded', scale: f.old ? 0.56 : 0.5, idle: i % 2 ? 'Idle_B' : 'Idle', iris: '#e8b040', recolor: { '0,1': f.robe, '1,1': f.robe, '1,0': '#f4ead2', '3,2': '#3a2c24' } }, look: { top: f.robe, scale: 0.6 }, talk: (npc) => this.talk(npc, st) }); n.interact.range = 2.7; n.small = true;
      { const o = g.masks.make(n.H, f.mask || (f.old ? 'sole' : 'gufo')); if (o && n.H.headBone) n.H.headBone.add(o); } const crate = y + 0.42; n.pos.y = n.base = crate; n.obj.position.copy(n.pos); n.collider.enabled = false; st.npc = n; this.folk.push(n);
    });
    // the paper moon, and the lanterns that float round it held by nothing
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#fff3cc'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 26; i++) { const x = rnd() * 512, y = 30 + rnd() * 196, r = 6 + rnd() * 26; c.fillStyle = `rgba(214,184,120,${0.18 + rnd() * 0.25})`; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, 7); c.fill(); } c.strokeStyle = 'rgba(160,110,50,0.35)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; this.moonM = new THREE.MeshBasicMaterial({ map: t }); }
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(1.35, 40, 28), this.moonM); this.moon.position.set(CX, y0 + 7.4, CZ); this.halo = glow('#ffe2a0', 9, 0.4); this.moon.add(this.halo); root.add(this.moon);
    this.float = Array.from({ length: 54 }, (_, i) => { const a = i / 54 * 6.283 * 3 + rnd() * 0.3, r = 4.2 + (i % 3) * 3.6 + rnd() * 1.4; return { a, r, y: 3.3 + rnd() * 2.6 + (i % 3) * 0.35, k: 0.8 + rnd() * 0.7, ph: rnd() * 6.28, c: new THREE.Color(['#ffb45a', '#ff8a5a', '#ffd27a', '#a8b8ff', '#ff9ac0'][Math.floor(rnd() * 5)]) }; }); this.im = new THREE.InstancedMesh(lanternGeo(1, 24), new THREE.MeshBasicMaterial({ vertexColors: true }), this.float.length); this.im.frustumCulled = false; this.im.userData.noChunk = true; root.add(this.im);
    this.lights = [new VLight('#ffd890', 0, 26, 1.3), new VLight('#ff9a50', 0, 12, 1.5)]; this.lights[0].position.set(CX, y0 + 5.6, CZ); root.add(...this.lights); noSnow(root); this.far = glow('#ffe2a0', 26, 0); this.far.position.copy(this.moon.position); ow.scene.add(this.far); this.sync();
  }
  // everything put away: after a load, in the morning
  sync() { if (!this.root) return; this.k = 0; this.busy = this.hide = false; this.set(false); this.pose(0); }
  set(on) {
    this.on = on; this.root.visible = on; for (const c of this.cols) c.enabled = on; const E = this.ow.entities; for (const n of this.folk) { const i = E.indexOf(n); if (on && i < 0) { E.push(n); this.ow.scene.add(n.obj); n.obj.visible = true; n.far = false; } else if (!on && i >= 0) E.splice(i, 1); if (!on) this.ow.scene.remove(n.obj); }
  }
  markers(out) { if (this.on) out.push({ x: CX, z: CZ, color: '#ffe2a0', shape: this.F.mercato ? undefined : 'star', r: 6 }); }
  // k from 0 to 1: the stalls rise one after another, then the lanterns, then the moon
  pose(t) {
    const k = this.k; this.stalls.forEach((s, i) => { const u = clamp(k * 2.6 - i * 0.16, 0, 1), e = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7.5); s.G.scale.set(lerp(0.3, 1, smoothstep(0, 0.7, u)), Math.max(0.001, e), lerp(0.3, 1, smoothstep(0, 0.7, u))); s.npc.obj.scale.setScalar(Math.max(0.001, smoothstep(0.5, 1, u))); if (s.show) s.show.rotation.y = Math.sin(t * 0.7 + i) * 0.35; });
    for (const [o, m, h, c, p] of this.paper) { const u = smoothstep(0.35, 0.8, k) * (0.86 + 0.08 * Math.sin(t * 5.3 + p * 2) + 0.06 * Math.sin(t * 11 + p)); m.color.copy(c).multiplyScalar(0.12 + u * 1.15); h.material.opacity = u * 0.34; o.rotation.z = Math.sin(t * 1.3 + p) * 0.07; }
    this.float.forEach((l, i) => { const u = smoothstep(0.4 + (i % 9) * 0.03, 0.8 + (i % 9) * 0.02, k), a = l.a + t * 0.02 * (i % 2 ? 1 : -1); _e.set(Math.sin(t * 0.9 + l.ph) * 0.1, l.ph, Math.cos(t * 0.7 + l.ph) * 0.1); _m.compose(_p.set(CX + Math.sin(a) * l.r, this.y0 + lerp(0.2, l.y, u) + Math.sin(t * 0.6 + l.ph) * 0.22, CZ + Math.cos(a) * l.r), _q.setFromEuler(_e), _s.setScalar(Math.max(0.001, l.k * u))); this.im.setMatrixAt(i, _m); this.im.setColorAt(i, _c.copy(l.c).multiplyScalar(0.95 + 0.14 * Math.sin(t * 2.2 + l.ph))); }); this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true;
    const u = smoothstep(0.55, 1, k); this.moon.position.y = this.y0 + lerp(1.2, 7.4, u) + Math.sin(t * 0.5) * 0.15; this.moon.scale.setScalar(Math.max(0.001, lerp(0.2, 1, u))); this.moon.rotation.y = t * 0.08; this.moonM.color.setScalar(0.3 + u * 0.95); this.halo.material.opacity = u * 0.42; this.lights[0].intensity = u * 15; this.lights[1].intensity = smoothstep(0.35, 0.8, k) * 5.5;
  }
  update(dt) {
    const g = this.game, ow = g.overworld; if (!this.root || !g.save) return; const p = g.player.pos, here = g.level === ow, d = here ? Math.hypot(p.x - CX, p.z - CZ) : 999, want = this.want; this.t += dt; this.near = this.on && d < 21;
    // it never opens or closes under one's nose without the little ceremony of its unfolding
    if (want && !this.on) { this.set(true); } if (!this.on) { this.far.material.opacity = 0; return; } const show = d < 150; this.k = clamp(this.k + (want ? (d < 45 ? dt / 5.5 : 1) : -dt / 2.2), 0, 1); if (!want && (this.k <= 0 || !here)) { this.k = 0; this.set(false); this.far.material.opacity = 0; return; } if (show) this.pose(this.t); this.far.material.opacity = smoothstep(26, 60, d) * 0.5 * this.k;
    for (const n of this.folk) n.pos.y = n.base; if (this.hide) g.player.obj.visible = false;
    // the night waits for whoever is still shopping
    if (want && this.near && ow.sky.time > 0.19 && ow.sky.time < 0.3) ow.sky.time = 0.19;
    if (d < 21 && want) { let b = null, m = 99; for (const s of this.stalls) { const q = Math.hypot(s.x - p.x, s.z - p.z); if (q < m) { m = q; b = s; } } this.lights[1].position.set(b.x + Math.sin(b.a) * 2.1, b.y + 2.1, b.z + Math.cos(b.a) * 2.1); if (rate(0.25, dt)) { const a = Math.random() * 6.283, r = Math.random() * 9; g.particles.emit({ x: CX + Math.sin(a) * r, y: this.y0 + 0.4, z: CZ + Math.cos(a) * r, count: 1, spread: 0.3, velSpread: 0.2, vy: 0.5, color: '#ffe2a0', color2: '#ffb060', size: 0.07, size1: 0, life: 4, gravity: -0.05 }); } }
    if (g.mode !== 'play' || g.player.state !== 'normal') return; if (!this.F.mercatoVisto && !this.F.mercato && d < 170 && d > 30 && g.time > 4) { this.F.mercatoVisto = true; g.ui.toast('A ovest, sopra le Rovine del Sole, si è accesa una luna in più.', 5200); g.audio.play('campana', { vol: 0.25, pitch: 1.6 }); }
    if (!this.F.mercato && d < 13 && this.k > 0.2 && !this.busy) this.first();
  }
  async first() {
    const g = this.game; this.busy = true; this.F.mercato = this.F.mercatoVisto = true; this.k = 0.02; await g.cutscene(async () => { g.audio.stopMusic(1); const y = this.y0; g.camRig.setCut(V(CX + 12, y + 3.2, CZ + 2.5), V(CX - 2, y + 1.6, CZ), 0.6, { snap: true, drift: V(-0.4, 0.12, 0.25) }); for (let i = 0; i < 7; i++) { await wait(420); g.audio.play('plop', { vol: 0.5, pitch: 0.7 + i * 0.09 }); g.audio.play('cloth', { vol: 0.5 }); } await wait(700); g.updateMusic(true); g.camRig.setCut(V(CX + 5, y + 1.6, CZ + 7), V(CX - 0.5, y + 5, CZ), 0.8, { snap: true, drift: V(-0.3, 0.1, 0) }); g.ui.areaTitle('Il Mercato della Luna', 'Aperto finché è notte'); await wait(4200); });
    await g.say([{ s: 'Nonno Sette', t: 'Oh oh! Uno grande! Entra, entra. Non pestare nessuno.' }, { s: 'Nonno Sette', t: 'Noi piccoli giriamo il mondo su un guscio, sotto un ponte, dentro una botte. Ma quando è notte e la valle è in pace, il mercato si fa qui.' }, { s: 'Nonno Sette', t: 'Si vendono maschere. Non per nascondersi, eh: per provare a essere qualcun altro, un pochino.' }]); g.ui.objective('Curiosa tra i banchi del Mercato della Luna'); this.busy = false; g.saveGame(); g.updateMusic(true);
  }
  async talk(npc, st) {
    if (this.busy) return; this.busy = true; try { await (st.f.game ? this.play(npc, st) : st.f.old ? this.old(npc) : this.trade(npc, st)); } finally { this.busy = this.hide = false; this.game.player.obj.visible = true; this.game.saveGame(); }
  }
  needs(f) { const B = food(this.game.save).bag; return Object.entries(f.of).map(([k, n]) => ({ k, n, have: B[k] || 0 })); }
  async trade(npc, st) {
    const g = this.game, f = st.f, M = g.masks, S = g.save; if (M.S.own[f.mask]) { const i = this.said[f.name] = ((this.said[f.name] ?? -1) + 1) % 2; await g.say([f.idle[i]], { npc }); return; }
    await g.say([f.ask, { s: '', t: `<b>${MASKS[f.mask].name}</b>. ${MASKS[f.mask].what}.` }], { npc }); const L = this.needs(f), miss = L.filter((q) => q.have < q.n), can = !miss.length && S.gems >= f.gems, r = await g.choose([can ? 'Affare fatto' : 'Non ho tutto', 'Un\'altra volta'], L.map((q) => `${INGR[q.k].name} ${Math.min(q.have, q.n)}/${q.n}`).join(' · ') + ` · Gemme ${Math.min(S.gems, f.gems)}/${f.gems}`); if (r !== 0) return;
    if (!can) { const q = miss[0]; g.audio.play('error'); g.ui.toast(q ? `${INGR[q.k].name}: ${INGR[q.k].where.charAt(0).toLowerCase() + INGR[q.k].where.slice(1)}.` : 'Ti mancano delle gemme.', 4200); return; }
    const B = food(S).bag; for (const q of L) B[q.k] -= q.n; S.gems -= f.gems; g.ui.updateHud(); await this.gift(f.mask); await g.say([f.done], { npc }); if (M.five && !M.S.own.sole) g.ui.toast('Hai cinque maschere. Nonno Sette ti sta facendo segno con la mano.', 4600);
  }
  async gift(id) {
    const g = this.game, p = g.player; g.masks.give(id); g.masks.sync(); g.audio.play('fanfare'); g.particles.magic(p.pos.x, p.pos.y + 1.4, p.pos.z, MASKS[id].color, 46); const f = p.yaw; await g.cutscene(async () => { g.camRig.setCut(V(p.pos.x + Math.sin(f + 0.5) * 2, p.pos.y + 1.6, p.pos.z + Math.cos(f + 0.5) * 2), V(p.pos.x, p.pos.y + 1.15, p.pos.z), 0, { snap: true, drift: V(0.06, 0.02, 0.06) }); await wait(2300); }); await g.say([{ s: '', t: `Hai ottenuto la <b>${MASKS[id].name}</b>!\n${MASKS[id].what}. Si mette e si toglie dallo zaino.` }]);
  }
  async old(npc) {
    const g = this.game, M = g.masks; if (M.S.own.sole) { const i = this.said.sette = ((this.said.sette ?? -1) + 1) % 3; await g.say([[{ s: 'Nonno Sette', t: 'La luna di carta l\'ho cucita io, quando avevo sette anni. O settecento. Ho perso il conto delle cuciture.' }, { s: 'Nonno Sette', t: 'Il Sole di notte dorme. Portalo fuori di giorno, che gli fa bene.' }, { s: 'Nonno Sette', t: 'Torna quando vuoi. Noi ci siamo tutte le notti, tranne quelle importanti.' }][i]], { npc }); return; }
    if (!M.five) { await g.say(M.n ? [{ s: 'Nonno Sette', t: 'Ne hai già presa qualcuna, bene bene. Quando le avrai tutte e cinque, torna da me: ho una cosa sotto il banco che non vendo.' }] : [{ s: 'Nonno Sette', t: 'Cinque banchi, cinque maschere. Ognuna vuole qualcosa di buono della valle, perché noi le cose buone non le troviamo: siamo troppo bassi.' }], { npc }); return; }
    await g.say([{ s: 'Nonno Sette', t: 'Cinque. Le hai portate tutte, e di ognuna hai tenuto un pezzetto: si vede da come cammini.' }, { s: 'Nonno Sette', t: 'Allora questa è tua. La luna ce l\'abbiamo noi. Il Sole serve a te, che vivi di giorno.' }], { npc }); await this.gift('sole'); g.ui.objective('Le maschere sono nello zaino: provale tutte');
  }
  // three lanterns, one firefly
  async play(npc, st) {
    const g = this.game, S = g.save; await g.say([{ s: 'Zebo', t: 'Tre lanterne, una lucciola, dieci gemme! Guarda le mani. No, non quelle: le altre.' }], { npc }); if (S.gems < BET) { await g.say([{ s: 'Zebo', t: 'Senza gemme si guarda e basta. Guardare è gratis, eh.' }], { npc }); return; } if ((await g.choose(['Gioco (10 gemme)', 'No, grazie'], 'Tre giri: il premio cresce, le mani corrono.')) !== 0) return; S.gems -= BET; g.ui.updateHud(); let round = 1, pot = 0; this.hide = true; const G = st.G, W = (x, y, z) => G.localToWorld(V(x, y, z)), cam = () => g.camRig.setCut(W(0, 1.5, 2.3), W(0, 0.72, 0.4), 0, { snap: true });
    for (; ;) {
      let win = false; await g.cutscene(async () => { cam(); await this.shuffle(st, round); }); const fly = st.cups.findIndex((c) => c.fly), slot = st.cups[fly].p; g.camRig.setCut(W(0, 1.5, 2.3), W(0, 0.72, 0.4), 0, { snap: true }); const r = await g.choose(SIDE, 'Dov\'è la lucciola?'); win = r === slot; await g.cutscene(async () => { cam(); await this.reveal(st, r >= 0 ? r : 1, win); });
      if (!win) { await g.say([{ s: 'Zebo', t: 'Era un\'altra! Oh, che peccato. Per te. Per me no.' }], { npc }); break; } pot = PRIZE[round]; if (round === 3) { S.gems = Math.min(999, S.gems + pot); g.ui.gemPlus?.(pot); g.ui.updateHud(); this.F.lanterne = true; g.audio.play('fanfare'); await g.say([{ s: 'Zebo', t: 'Tre su tre. Ma come... Ma io... Va bene. Cento gemme. E non dirlo a nessuno.' }], { npc }); break; }
      const go = await g.choose([`Ancora! (in palio ${PRIZE[round + 1]})`, `Mi fermo e prendo ${pot} gemme`], 'Bravi occhi. Un altro giro?'); if (go !== 0) { S.gems = Math.min(999, S.gems + pot); g.ui.gemPlus?.(pot); g.ui.updateHud(); g.audio.play('gem'); await g.say([{ s: 'Zebo', t: 'Chi si ferma in tempo torna a casa con le tasche piene. Uffa.' }], { npc }); break; } round++;
    }
    g.camRig.clearCut(); this.lay(st); st.fly.material.opacity = 0; this.hide = false; g.player.obj.visible = true;
  }
  lay(st) { for (const c of st.cups) { c.o.position.set((c.p - 1) * 0.42, 0.9, 0.42); c.m.color.set('#ff9a4a'); } }
  async run(ms, f) { const t0 = this.t; for (; ;) { const u = Math.min(1, (this.t - t0) * 1000 / ms); f(u); if (u >= 1) return; await wait(16); } }
  async shuffle(st, round) {
    const g = this.game, C = st.cups; this.lay(st); const k = Math.floor(Math.random() * 3); C.forEach((c, i) => { c.fly = i === k; }); const o = C[k].o; st.fly.position.set(o.position.x, 1.75, 0.6); await this.run(500, (u) => { st.fly.material.opacity = u; }); await this.run(900, (u) => { o.position.y = 0.9 + Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.28 * (u < 0.62 ? 1 : 0); st.fly.position.set(o.position.x, lerp(1.75, 1.0, smoothstep(0.1, 0.55, u)), lerp(0.6, 0.42, u)); }); g.audio.play('plop', { vol: 0.8, pitch: 1.4 }); await this.run(450, (u) => { st.fly.material.opacity = 1 - u; C[k].m.color.set('#ff9a4a').lerp(_c.set('#fff2a8'), Math.sin(u * Math.PI)); });
    const n = 3 + round * 2, ms = [0, 520, 380, 270][round]; let last = -1; for (let i = 0; i < n; i++) { let a = Math.floor(Math.random() * 3); if (a === last) a = (a + 1) % 3; last = a; const [p, q] = [[0, 1], [1, 2], [0, 2]][a], A = C.find((c) => c.p === p), B = C.find((c) => c.p === q), x0 = (p - 1) * 0.42, x1 = (q - 1) * 0.42; g.audio.play('swing', { vol: 0.25, pitch: 1.5 + Math.random() * 0.3 }); await this.run(ms, (u) => { const e = smoothstep(0, 1, u), w = Math.sin(u * Math.PI) * 0.2; A.o.position.set(lerp(x0, x1, e), 0.9 + w * 0.3, 0.42 + w); B.o.position.set(lerp(x1, x0, e), 0.9, 0.42 - w); }); A.p = q; B.p = p; }
  }
  async reveal(st, slot, win) {
    const g = this.game, C = st.cups, c = C.find((q) => q.p === slot), f = C.find((q) => q.fly); const lift = async (q) => { await this.run(420, (u) => { q.o.position.y = 0.9 + smoothstep(0, 1, u) * 0.34; if (q.fly) { st.fly.position.set(q.o.position.x, 1.0 + u * 0.1, 0.42); st.fly.material.opacity = u; } }); }; await wait(250); await lift(c); if (win) { g.audio.play('secret', { vol: 0.8 }); const w = st.G.localToWorld(V(c.o.position.x, 1.1, 0.42)); g.particles.magic(w.x, w.y, w.z, '#ffe08a', 24); await wait(900); } else { g.audio.play('error', { vol: 0.7 }); await wait(450); await lift(f); await wait(800); } st.fly.material.opacity = 0; for (const q of C) q.o.position.y = 0.9;
  }
}
