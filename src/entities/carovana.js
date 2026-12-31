// Everybody Arin has met, able to walk in a line. One wrapper for all of them: put them somewhere, tell them how fast they go, whether they talk, whether they are happy.
// Those with legs that work walk by themselves; the others hop, which on silk is perfectly good manners.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { damp, clamp } from '../engine/noise.js';
import { noSnow } from '../engine/atmos.js';
import { Rig } from './rig.js';
import { comb } from './wear.js';
import { HERO_LOOK } from './player.js';
import { NPCS } from '../game/story.js';
import { Kit } from '../world/treno.js';
import { mats } from './osteria.js';
import { Talpina } from './talpine.js';
import { Tasso } from './tasso.js';
import { Figura } from './sospettati.js';
import { Bernarda } from './valanga.js';
import { Olmo } from './nottola.js';
import { Mole } from './mole.js';
import { Filo8 } from './ragna.js';
import { Manichino } from './manichini.js';
import { Posa } from './timidi.js';
import { ghiandaSola } from './ghiandine.js';
import { Saetta } from './saetta.js';
import { Bartola } from './osteria.js';
import { Micio } from './gatti.js';
import { Topo as Chef } from './pasticceri.js';
import { Spettro } from './spettri.js';
import { Invitato } from './invitati.js';
import { Toppa } from './giochi.js';
import { Compasso, Squadra } from './architetti.js';
import { makeTopo } from './meccanici.js';
import { makeAnt } from './smallfolk.js';
import { FoxRig } from './fox.js';
import { Airone } from './airone.js';
import { bambola } from '../game/gomitolo.js';
import { berretto } from '../game/treno.js';

const S = Math.sin, K0 = Math.cos, PI = Math.PI, TAU = PI * 2, G = () => new THREE.Group(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V1 = V();
const MAGO = ['Mage_Hat', 'Mage_Cape', '1H_Wand', '2H_Staff', 'Spellbook', 'Spellbook_open'], LADRO = ['Rogue_Cape', 'Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife', 'Throwable'], re = (a, b, c, d) => ({ '0,1': a, '1,1': b, '1,0': c, '3,2': d });
const RIG = {
  nadira: { model: 'Rogue_Hooded', scale: 0.74, iris: '#3a7a6a', recolor: re('#1f5f6a', '#24707c', '#e8c890', '#5a3a24') },
  ersilia: { model: 'Mage', recolor: { '1,0': '#4a5a9a', '0,1': '#f0dca0' }, scale: 0.72, iris: '#7a6ab0', hair: ['orla', '#e8e4f0'] },
  brugola: { model: 'Mage', hide: MAGO, recolor: re('#c8662e', '#3a6a78', '#8a5a34', '#e8c060'), scale: 0.72, iris: '#4a7a5a', hair: ['orla', '#d8d4d0'] },
  ruzzola: { model: 'Rogue', hide: LADRO, recolor: re('#e87a1e', '#3f7a34', '#5a3a20', '#ffd27a'), scale: 0.78, iris: '#6a8a2a', hair: ['bruno', '#c8622a'] },
  nives: { model: 'Rogue', hide: LADRO, recolor: re('#5a7a4a', '#e8dcc0', '#a84a3a', '#6a4a30'), scale: 0.8, iris: '#4a7a8a', hair: ['lena', '#c9b48a'] },
  fosco: { model: 'Rogue', hide: LADRO, recolor: re('#4a2a3a', '#2a2230', '#8e1f2c', '#d8a040'), scale: 0.86, iris: '#8a6a3a', hair: ['bruno', '#3a3038'] },
  miccia: { model: 'Rogue', hide: LADRO, recolor: re('#b8432e', '#3a3f6a', '#5a3524', '#f0c060'), scale: 0.86, iris: '#7a4a2a', hair: ['bruno', '#e0d8cc'] },
  celeste: { model: 'Rogue', hide: LADRO, recolor: re('#7a3070', '#e8b458', '#4a2458', '#f0d890'), scale: 0.78, iris: '#4a8a9a', hair: ['lena', '#f4f0fa'] },
  iride: { model: 'Rogue', hide: LADRO, recolor: re('#e8e0d0', '#c85a8a', '#8a3a2a', '#5a6aa0'), scale: 0.75, iris: '#3a9a9a', hair: ['lena', '#c8482a'] },
  adele: { model: 'Knight', recolor: {}, scale: 0.76, hide: ['Knight_Helmet', 'Knight_Cape'], iris: '#6a4a9a', hair: ['lena', '#d8d4e4'] },
  palpebra: { model: 'Mage', hide: MAGO, recolor: re('#2c3a5a', '#d8c8a8', '#8a8680', '#f0c060'), scale: 0.84, iris: '#4a6a9a', hair: ['bruno', '#d8d4cc'] },
  girandola: { model: 'Mage', hide: MAGO, recolor: re('#2a7a7a', '#e8b458', '#8a2a4a', '#ffd98a'), scale: 0.8, iris: '#5a7a3a', hair: ['lena', '#c8485a'] },
  ottavia: { model: 'Rogue', hide: LADRO, recolor: re('#3a5f96', '#b8433a', '#4a3048', '#f0d890'), scale: 0.8, iris: '#3f7a5a', hair: ['lena', '#c8c0c8'] },
};
const umano = (id) => (g) => { const r = RIG[id] || NPCS.find((n) => n.id === id)?.rig, R = new Rig(r.model, { ...r, receiveShadow: true }); if (r.hair) comb(R, ...r.hair); if (id === 'adele') berretto({ H: R }); if (id === 'brugola') g.officina?.occhiali({ H: R }); return { obj: R.root, rig: R, upd: (dt, o) => { R.locomote(dt, o.v || 0, { idle: o.idle || 'Idle' }); R.talk(dt, !!o.parla); R.update(dt); if (o.gioia && !R.gi) { R.gi = true; R.shot('Cheer'); } if (!o.gioia) R.gi = false; } }; };
const con = (o, upd, salta = 1) => ({ obj: o.obj, upd: (dt, q) => upd(o, dt, q), salta });
// id: name, the world they come from (as in the menu), how tall, how to make them
export const GENTE = {
  nadira: ['Nadira', 'deserto', 1.75], ersilia: ['Nonna Ersilia', 'lune', 1.6], brugola: ['Zia Brugola', 'officina', 1.65], ruzzola: ['Ruzzola', 'zucche', 1.8], nives: ['Nives', 'gigante', 1.8], fosco: ['Fosco', 'teatro', 1.9], miccia: ['Miccia', 'fuochi', 1.9], celeste: ['Celeste', 'organo', 1.8], iride: ['Iride', 'tela', 1.75], adele: ['Adele', 'treno', 1.85], palpebra: ['Palpebra', 'occhio', 1.85], girandola: ['Girandola', 'giostre', 1.8], ottavia: ['Ottavia', 'libro', 1.8],
  pertugio: ['Pertugio', 'golf', 1.15, () => con(new Talpina({ pertugio: true, s: 1.15 }), (o, dt, q) => o.update(dt, { parla: !!q.parla, gioia: q.gioia || 0 }))],
  tasso: ['Geometra Tasso', 'tasca', 1.35, () => con(new Tasso({ s: 1.05, valigia: true }), (o, dt, q) => o.update(dt, { parla: !!q.parla, gioia: q.gioia || 0, passo: q.v > 0.2 ? 1 : 0 }), 0.4)],
  bernarda: ['Bernarda', 'discesa', 1.9, () => con(new Bernarda(), (o, dt, q) => { o.felice = q.gioia || 0; o.update(dt, null, { parla: !!q.parla }); })],
  olmo: ['Olmo', 'grotta', 0.9, () => { const o = new Olmo(null, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide })), R = G(), K = new Kit(); o.obj.scale.setScalar(1.25); o.obj.position.set(0, 0.62, 0.15); K.cyl('s', 0.55, 0.44, 0.62, '#8a5a34', 0, 0.42, 0, null, 22).toro('o', 0.54, 0.025, '#c8a050', 0, 0.62, 0, [PI / 2, 0, 0]).toro('o', 0.48, 0.025, '#c8a050', 0, 0.26, 0, [PI / 2, 0, 0]).cyl('l', 0.5, 0.5, 0.02, '#6ac0d8', 0, 0.69, 0, null, 22); for (const [x, z] of [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]]) K.cyl('s', 0.15, 0.15, 0.07, '#5a3a24', x, 0.15, z, [0, 0, PI / 2], 14); K.fino(mats(), R); R.add(o.obj); return { obj: R, salta: 0.25, upd: (dt, q) => o.update(dt, !!q.parla) }; }],
  talpona: ['Talpona', 'miniera', 2.1, () => { const m = new Mole(), R = G(); m.obj.scale.setScalar(0.4); m.obj.position.y = -0.02; R.add(m.obj); return { obj: R, salta: 0, upd: (dt, q) => { m.run = clamp((q.v || 0) / 4, 0, 1) + (q.gioia || 0) * 0.5; m.mouth = q.parla ? Math.abs(S(m.t * 9)) : 0; m.update(dt); } }; }],
  filo: ['Filò', 'sospeso', 1.7, () => { const n = new Filo8(); n.obj.scale.setScalar(0.72); return con(n, (o, dt, q) => o.update(dt, null, { parla: !!q.parla, appesa: false }), 0.6); }],
  compasso: ['Compasso', 'citta', 1.95, () => con(new Manichino('architetto'), (o, dt, q) => o.update(dt, null, 0), 0.7)],
  posa: ['Posa', 'timidi', 1.35, () => con(new Posa(), (o, dt, q) => o.update(dt, { parla: !!q.parla, vel: q.v || 0, festa: !!q.gioia }), 0)],
  cocciuta: ['Cocciuta', 'ghiande', 0.8, () => { const q = ghiandaSola(0); return { obj: q.G, salta: 0, upd: (dt, o) => { const a = q.a; a.s = 1.25; a.ph += dt * (o.v || 0) * 4; a.wk = damp(a.wk, o.v > 0.2 ? 1 : 0, 9, dt); a.up = damp(a.up, o.gioia || o.parla ? 1 : 0, 8, dt); q.agg(); } }; }],
  toppa: ['Toppa', 'lana', 1.5, () => { const R = G(), T = bambola(); R.add(T); return { obj: R, salta: 1.1, upd: () => {} }; }],
  saetta: ['Zia Saetta', 'flipper', 1.7, () => con(new Saetta(), (o, dt, q) => o.update(dt, { parla: !!q.parla, felice: !!q.gioia }))],
  bartola: ['Bàrtola', 'cena', 1.9, () => con(new Bartola(), (o, dt, q) => o.update(dt, { v: q.v || 0, parla: q.parla ? 1 : 0, saluta: q.gioia ? 1 : 0 }), 0)],
  baffone: ['Don Baffone', 'vicolo', 0.7, () => con(new Micio({ manto: 'baffone', S: 0.5, grasso: 1.22, baffi: true, n: 12, verso: -1 }), (o, dt, q) => o.passo(dt, { v: Math.min(q.v || 0, 3.4), terra: true, posa: q.v > 0.2 ? null : 'siede', miao: q.parla ? Math.abs(S(o.t * 9)) : 0, coda: 0.6 }), 0)],
  bigne: ['Chef Bignè', 'torta', 1.3, () => con(new Chef({ capo: true, pelo: '#9a8676', fazzoletto: '#e0304a' }), (o, dt, q) => o.update(dt, { parla: !!q.parla, festa: !!q.gioia, vel: q.v || 0 }), 0)],
  ambrogio: ['Ambrogio', 'hotel', 1.8, () => { const R = G(), a = new Spettro({ L: { scene: R }, bocca: V(), forza: 0, game: { player: { pos: V(0, 0, 99) } } }, 'ambrogio', { x0: -9, x1: 9, y: 0 }, 0, 0, { st: 'mite', s: 0.95 }); return { obj: R, salta: 0, upd: (dt, q) => { a.pos.x = a.pos.z = 0; a.meta?.set?.(0, 0, 0); a.yaw = 0; a.boF = q.parla ? 0.6 + 0.6 * Math.abs(S(a.t * 9)) : undefined; a.update(dt); } }; }],
  rintocco: ['Rintocco', 'minuto', 1.8, () => { const o = new Invitato('rintocco'), R = G(); R.add(o.obj); let t = 0, st = 0; return { obj: R, salta: 0, upd: (dt, q) => { t += dt; st += dt * (q.v || 0) * 0.5; o.posa(t, { x: 0, z: 0, yaw: 0, st: q.gioia ? 'saluta' : 'aspetta', u: 5, v: Math.min(1.1, q.v || 0), strada: st }, { parla: !!q.parla }); } }; }],
  bubbola: ['Ispettrice Bubbola', 'alba', 1.4, () => con(new Figura('bubbola'), (o, dt, q) => o.update(dt, { parla: !!q.parla, gioia: q.gioia || 0, dorme: q.v < 0.2 && !q.parla && !q.gioia ? 1 : 0 }))],
  capitano: ['Capitan Toppa', 'guardia', 1.4, () => con(new Toppa(), (o, dt, q) => o.update(dt, { parla: q.parla ? 1 : 0, saluta: q.gioia ? 1 : 0 }))],
  squadra: ['Compasso e Squadra', 'palazzo', 1.4, () => { const a = new Compasso(), b = new Squadra(), R = G(); a.obj.position.x = -0.55; b.obj.position.x = 0.55; R.add(a.obj, b.obj); return { obj: R, salta: 0.7, upd: (dt, q) => { a.update(dt, { parla: !!q.parla }); b.update(dt, { parla: !!q.parla }); } }; }],
  ticetoc: ['Tic e Toc', 'ora', 1.3, () => { const R = G(), a = makeTopo({ color: '#9a5a34', scarf: '#3a6aa0' }), b = makeTopo({ color: '#6a4a5c', scarf: '#b8302a', hat: true }); a.scale.setScalar(1.15); b.scale.setScalar(1.15); a.position.x = -0.45; b.position.x = 0.45; R.add(a, b); let t = 0; return { obj: R, salta: 0, upd: (dt, q) => { t += dt * (q.v > 0.2 ? 1.6 : 0.6); const k = q.v > 0.2 || q.gioia ? 1 : 0.2; a.position.y = Math.max(0, S(t * 7)) * 0.2 * k; b.position.y = Math.max(0, S(t * 7 + PI)) * 0.2 * k; a.rotation.z = S(t * 3.5) * 0.05; b.rotation.z = -S(t * 3.5) * 0.05; } }; }],
  briciola: ['Sergente Briciola', 'erba', 1.4, () => { const a = makeAnt({ hat: 'casco', lamp: true, color: '#7a3218' }), R = G(); a.scale.setScalar(0.85); const o = a.isObject3D ? a : a.root || a.G || a.obj; R.add(o); return { obj: R, salta: 0.8, upd: () => {} }; }],
  eco: ['L\'Eco di Arin', 'torre', 1.75, () => { const R = new Rig('Rogue', { ...HERO_LOOK, tint: '#40568c', emissive: '#4f8cff', emissiveIntensity: 0.75 }); return { obj: R.root, rig: R, upd: (dt, o) => { R.locomote(dt, o.v || 0, { idle: 'Idle' }); R.talk(dt, !!o.parla); R.update(dt); } }; }],
  // those who come only for the last evening
  ...Object.fromEntries(NPCS.map((n) => [n.id, [n.name, '', n.id === 'pia' ? 1.3 : 1.8]])),
  nocciola: ['Nocciola', '', 0.6, () => { const f = new FoxRig({}); f.scarf?.('#c8403a'); return { obj: f.obj, salta: 0, upd: (dt, q) => { f.speed = q.v || 0; f.pose = q.v > 0.2 ? '' : q.gioia ? 'joy' : 'sit'; f.update(dt); } }; }],
  airone: ['Maestro Airone', '', 2.1, (g) => { const A = new Airone(g, 0, 0), R = G(), o = A.obj; o.removeFromParent(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); R.add(o); return { obj: R, salta: 0, upd: (dt, q) => { A.pose(dt, clamp((q.v || 0) / 3, 0, 1)); } }; }],
};
export const nome = (id) => GENTE[id][0], mondo = (id) => GENTE[id][1];

// ---------------------------------------------------------------- many small pieces, few drawings: every piece becomes the bone of one skin per material
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), ID = new THREE.Matrix4();
export function compatta(root) {
  const per = new Map(), fuori = []; root.updateMatrixWorld(true);
  root.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || o.material.transparent || o.customDepthMaterial || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.morphTargetInfluences) return; const a = Object.keys(o.geometry.attributes).sort().join(), k = `${o.material.uuid}|${a}|${o.castShadow}|${o.receiveShadow}`; if (!per.has(k)) per.set(k, []); per.get(k).push(o); });
  for (const L of per.values()) { if (L.length < 2) continue; const gs = L.map((o, i) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count, a = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let j = 0; j < n; j++) { a[j * 4] = i; w[j * 4] = 1; } g.morphAttributes = {}; g.groups = []; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(a, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4)); return g; }); let g = null; try { g = mergeGeometries(gs, false); } catch { g = null; } if (!g) continue;
    const ossa = L.map((o) => ({ get matrixWorld() { for (let q = o; q && q !== root.parent; q = q.parent) if (!q.visible) return ZERO; return o.matrixWorld; } })), sk = new THREE.Skeleton(ossa, L.map(() => ID)), m = new THREE.SkinnedMesh(g, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.bindMode = 'detached'; m.bind(sk, ID); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.boundingSphere = new THREE.Sphere(V(), 2.5); m.userData.nosnow = true; for (const o of L) o.layers.mask = 0; fuori.push(m); }
  for (const m of fuori) root.add(m); return fuori;
}

// ---------------------------------------------------------------- one of them
export class Viandante {
  constructor(game, id, { ombra = true } = {}) {
    const Q = GENTE[id]; this.id = id; this.nome = Q[0]; this.mondo = Q[1]; this.h = Q[2]; this.obj = G(); this.W = G(); this.obj.add(this.W); const o = this.o = (Q[3] || umano(id))(game); this.W.add(o.obj); this.salta = o.salta ?? 0; this.t = Math.random() * 9; this.ph = Math.random() * 6; this.k = 0; this.gi = 0; this.v = 0;
    this.obj.traverse((m) => { if (m.isMesh) { m.castShadow = ombra && !m.material.transparent; m.receiveShadow = true; } }); noSnow(this.obj); o.upd(0.016, { v: 0 }); this.pelli = o.rig ? [] : compatta(this.W); this.testa = V();
  }
  metti(x, y, z, yaw) { this.obj.position.set(x, y, z); if (yaw !== undefined) this.obj.rotation.y = yaw; return this; }
  salto(n = 1) { this.gi = Math.max(this.gi, n); }
  update(dt, { v = 0, parla = false, gioia = 0 } = {}) {
    this.t += dt; this.gi = Math.max(0, this.gi - dt); const g = Math.max(gioia, this.gi > 0 ? 1 : 0), w = this.k = damp(this.k, clamp(v / 1.2, 0, 1), 9, dt), s = this.salta; this.ph += dt * (3.6 + Math.min(v, 9) * 1.15) * (w > 0.02 ? 1 : 0); const W = this.W; W.position.y = Math.abs(S(this.ph)) * 0.24 * w * s + (g && !this.o.rig ? Math.abs(S(this.t * 7)) * 0.2 * g : 0); W.rotation.z = S(this.ph) * 0.09 * w * s; W.rotation.x = w * s * 0.05; const q = 1 + (S(this.ph * 2 - 1) * 0.05 * w + (parla ? S(this.t * 11) * 0.02 : 0)) * s; W.scale.set(2 - q, q, 2 - q); this.o.upd(dt, { v, parla, gioia: g }); for (const m of this.pelli) m.boundingSphere.center.copy(this.obj.position);
  }
}
