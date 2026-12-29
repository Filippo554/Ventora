// The days of the villagers. Each has a morning, a noon at the long table, an afternoon and, when the sun goes down, a place on
// the logs round the fire in the square: there, one evening after the other, somebody tells a story. Whoever has something
// urgent to say to Arin (a marker over the head) stays at the usual place, and so does everybody when it rains.
// save.veglia = { n: stories heard, wait: one has been told tonight }; flags: vegliaVista
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VLight } from '../engine/vlights.js';
import { noSnow } from '../engine/atmos.js';
import { mulberry32, clamp, damp, dampAngle, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { makeFire } from './cooking.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const VEGLIA = [-0.6, 43.2];
const RING = 2.35, SIT = { chair: 'Sit_Chair_Idle', floor: 'Sit_Floor_Idle' };
// eight places on four logs; the last one is kept for Arin
const seat = (k) => { const l = Math.floor(k / 2), a = (45 + l * 90) * Math.PI / 180, s = (k % 2 ? 1 : -1) * 0.42, x = Math.sin(a) * RING + Math.cos(a) * s, z = Math.cos(a) * RING - Math.sin(a) * s; return { x: VEGLIA[0] + x, z: VEGLIA[1] + z, yaw: Math.atan2(-x, -z) }; };
export const TABLE = [-12.6, 45.2, 0.35];
const BENCH = [-6.4, 55.6, 2.75], HOP = [6.6, 43.6, -0.72];
const atTable = (lx, lz) => { const [x, z, r] = TABLE, c = Math.cos(r), s = Math.sin(r); return { x: x + lx * c + lz * s, z: z - lx * s + lz * c, yaw: r + (lz > 0 ? Math.PI : 0) }; };
const SEATS = { 'Maestra Orla': 0, Gino: 1, Brando: 2, Bruno: 3, Tomas: 4, Lena: 5, Pia: 6 }, ARIN = 7;
const EVE = [0.715, 0.93], NOON = [0.47, 0.56];
// from, to (fractions of the day), what they do and where
const PLAN = {
  Bruno: [[0.27, 0.455, 'scopa', { x: 10.6, z: 38.6, yaw: -1.9 }], [...NOON, 'tavola', atTable(-0.62, 0.78)]],
  Tomas: [[0.29, 0.455, 'allena', { x: 10.2, z: 7.7, yaw: Math.PI, dummy: 0 }], [...NOON, 'tavola', atTable(0.62, 0.78)], [0.58, 0.7, 'giro', { way: [[4, 24], [-8.5, 32], [-9, 52], [3, 57], [12, 45], [11, 30]], v: 1.5, stop: 2.2 }]],
  Brando: [],
  Lena: [[...NOON, 'tavola', atTable(-0.62, -0.78)]],
  Gino: [[0.27, 0.455, 'zappa', { x: -39.4, z: 61.4, yaw: 0.4 }], [...NOON, 'tavola', atTable(0.62, -0.78)]],
  'Maestra Orla': [[0.28, 0.455, 'annaffia', { x: -10.4, z: 59.6, yaw: Math.PI * 0.86 }], [0.55, 0.7, 'legge', { x: BENCH[0], z: BENCH[1], yaw: BENCH[2] + Math.PI * 0 }]],
  Pia: [[0.29, 0.455, 'campana', { x: HOP[0], z: HOP[1], yaw: HOP[2] }], [0.56, 0.7, 'giro', { way: [[2, 34], [9, 34.5], [9.5, 42], [2.4, 42]], v: 3.3, stop: 0, laps: 5, rest: 6 }]],
};
for (const [who, k] of Object.entries(SEATS)) PLAN[who].push([EVE[0], who === 'Pia' ? 0.905 : EVE[1], 'veglia', seat(k)]);

const TALES = [
  ['Maestra Orla', [
    { s: 'Maestra Orla', t: 'Prima della valle c\'era il vento, e il vento non sapeva cantare. Soffiava e basta, dalla mattina alla sera, una noia tremenda.' },
    { s: 'Maestra Orla', t: 'Un giorno passò in una canna rotta, giù al fiume, e ne uscì una nota. Una sola. Il vento si spaventò e scappò dietro il monte.' },
    { s: 'Maestra Orla', t: 'Ma poi tornò a vedere. Ci riprovò piano. E a ogni nota nuova spuntava qualcosa: un filo d\'erba, una lepre, un sasso con l\'aria intelligente.' },
    { s: 'Maestra Orla', t: 'L\'ultima nota fu la più lunga. Dove cadde, crebbe l\'Albero Madre. E la canna rotta... be\', quella canna qualcuno l\'ha raccolta e ci ha fatto un flauto.' }]],
  ['Gino', [
    { s: 'Gino', t: 'Mia nonna aveva una gallina che voleva volare. Non svolazzare, eh: volare. Saliva sul tetto ogni mattina e guardava le nuvole.' },
    { s: 'Gino', t: 'La nonna le diceva: «Bianchina, le galline non volano». E Bianchina la guardava come si guarda uno che non ha capito la domanda.' },
    { s: 'Gino', t: 'Un giorno di gran vento la nonna stese le lenzuola. Bianchina ne prese un angolo col becco, aprì le ali... e ciao.' },
    { s: 'Gino', t: 'L\'hanno vista passare sopra il faro. Io la vela l\'ho cucita con quel disegno lì. Non me la sono inventata: ho copiato da una gallina.' }]],
  ['Bruno', [
    { s: 'Bruno', t: 'Quando ho aperto la bottega mi spariva il formaggio. Ogni notte un pezzetto, tagliato dritto, con il coltello pulito e rimesso al suo posto.' },
    { s: 'Bruno', t: 'Una notte mi sono nascosto dentro la botte. A mezzanotte entra uno alto così, con una maschera, conta tre monetine di rame e si serve.' },
    { s: 'Bruno', t: 'Le monetine le avevo sempre trovate, la mattina. Pensavo di averle perse io. Un ladro che paga: e chi l\'aveva mai visto?' },
    { s: 'Bruno', t: 'Da allora il formaggio lo lascio fuori, già tagliato. E sapete una cosa? Le monetine sono sempre quattro.' }]],
  ['Tomas', [
    { s: 'Tomas', t: 'Il primo turno di guardia l\'ho fatto a sedici anni. Di notte. E io, del buio, avevo una paura che non vi dico.' },
    { s: 'Tomas', t: 'Verso le tre sento un rumore al cancello. Punto la lancia, tremo tutto, urlo «Chi va là?». E dal buio una vocina: «E tu?».' },
    { s: 'Tomas', t: 'Era una lumaca. Grande come una collina, ma una lumaca. Aveva paura anche lei. Siamo rimasti lì a farci compagnia fino all\'alba.' },
    { s: 'Tomas', t: 'Non mi ha creduto nessuno. Però da quella notte il buio non mi sembra più vuoto. Mi sembra solo... occupato.' }]],
  ['Brando', [
    { s: 'Brando', t: 'Il mio maestro diceva che una spada nasce solo se la chiami col nome giusto. Io ne ho forgiata una per un anno intero, e ogni volta si crepava.' },
    { s: 'Brando', t: 'L\'ho chiamata Furia. Crepata. Tempesta. Crepata. Morte Nera. Non vi dico: in tre pezzi, e uno mi ha quasi preso un piede.' },
    { s: 'Brando', t: 'Alla fine, stanco morto, le ho detto: «Senti, a me basta che torni a casa chi ti porta». E lei ha smesso di fare capricci.' },
    { s: 'Brando', t: 'Non ha un nome. Adesso ce l\'ha al fianco qualcuno seduto a questo fuoco. E finora, a casa, ci è sempre tornato.' }]],
  ['Lena', [
    { s: 'Lena', t: 'C\'è una lettera nella mia borsa che non ha indirizzo. Me l\'ha data chi portava la posta prima di me, e a lui chi c\'era ancora prima.' },
    { s: 'Lena', t: 'La regola è che non si apre: si consegna a chi la aspetta. Così ogni giorno guardo le facce, e mi chiedo: sei tu?' },
    { s: 'Lena', t: 'Una volta l\'ho quasi data a un vecchio al molo. Lui l\'ha tenuta in mano un po\' e poi me l\'ha resa. «Non è mia», ha detto, «ma grazie: è bello aspettare in due».' },
    { s: 'Lena', t: 'Ho capito che forse non è una lettera. È un motivo per guardare bene tutti quanti.' }]],
  ['Pia', [
    { s: 'Pia', t: 'Stasera tocca a me! La mia storia parla di una persona che dormiva sempre fino a tardi, nella casa vicino al pozzo.' },
    { s: 'Pia', t: 'Un giorno si svegliò, prese una spada un po\' storta, uno scudo un po\' tondo, e andò a vedere che cos\'era quel silenzio nel bosco.' },
    { s: 'Pia', t: 'E incontrò mostri grossi così! E li sconfisse tutti! E ogni volta tornava qui, con le scarpe piene di fango, e ci chiedeva come stavamo.' },
    { s: 'Pia', t: 'Non so come va a finire, perché non è finita. Però so dov\'è adesso: è qui, vicino al fuoco! Ed è la mia storia preferita.' }]],
];

// ---------------------------------------------------------------- what they hold
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const cyl = (a, b, h, x = 0, y = 0, z = 0, n = 10) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
function tool(kind) {
  const G = new THREE.Group(), add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; G.add(o); return o; }, wood = std('#8a6238'), iron = std('#5c626c', { metalness: 0.6, roughness: 0.4 });
  if (kind === 'scopa') { add(cyl(0.024, 0.024, 1.5, 0, 0.38, 0), wood); const b = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.013 * Math.sqrt(i), f = 0.12 + r * 3.2; b.push(cyl(0.008, 0.017, 0.36, 0, -0.18, 0, 5).rotateX(-Math.sin(a) * f).rotateZ(Math.cos(a) * f).translate(Math.cos(a) * r, -0.28, Math.sin(a) * r)); } add(mergeGeometries(b), std('#d8b35c')); add(cyl(0.05, 0.085, 0.14, 0, -0.3, 0), std('#a8352c')); }
  if (kind === 'zappa') { add(cyl(0.028, 0.032, 1.55, 0, 0.35, 0), wood); add(new THREE.BoxGeometry(0.2, 0.03, 0.3).rotateX(0.35).translate(0, 1.06, 0.14), iron); add(cyl(0.045, 0.045, 0.1, 0, 1.1, 0), iron); }
  if (kind === 'annaffia') { const m = std('#5f9a86', { metalness: 0.35, roughness: 0.45 }); add(cyl(0.15, 0.17, 0.3, 0, -0.22, 0, 20), m); add(cyl(0.02, 0.035, 0.46, 0, 0, 0).rotateX(0.95).translate(0, -0.16, 0.3), m); add(cyl(0.07, 0.03, 0.06).rotateX(0.95).translate(0, -0.02, 0.5), m); add(new THREE.TorusGeometry(0.13, 0.016, 8, 20, Math.PI).rotateY(Math.PI / 2).translate(0, -0.08, 0), m); }
  if (kind === 'legge') { const p = std('#f3e8cc'), c = std('#7a2f3c'); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.2, 0.03, 0.28).rotateZ(s * 0.24).translate(s * 0.1, 0.035, 0), p); add(new THREE.BoxGeometry(0.215, 0.012, 0.3).rotateZ(s * 0.24).translate(s * 0.103, 0.012, 0), c); } }
  if (kind === 'tavola') { add(new THREE.LatheGeometry([[0, 0], [0.06, 0], [0.065, 0.02], [0.06, 0.13], [0.066, 0.14], [0.05, 0.135], [0.05, 0.03], [0, 0.03]].map((q) => new THREE.Vector2(...q)), 16), wood); add(new THREE.TorusGeometry(0.04, 0.011, 6, 14).translate(0.09, 0.075, 0), wood); }
  noSnow(G); if (kind === 'zappa') return G; // held like a weapon; the rest hangs upright from the hand
  const o = new THREE.Group(), left = kind === 'legge' ? 1 : -1; o.matrixAutoUpdate = false; o.matrix.makeBasis(V(0, 0, left), V(left, 0, 0), V(0, 1, 0)); o.add(G); o.userData.in = G; if (kind === 'legge') { G.position.set(-0.4, 0.06, 0.52); G.rotation.x = 0.5; } if (kind === 'tavola') G.position.set(0, -0.02, 0.03); return o;
}

export class Giornata {
  constructor(game) { this.game = game; this.all = new Map(); this.k = 0; this.t = 0; this.off = false; this.busy = false; this.sat = 0; }
  static TALES = TALES;
  get F() { return this.game.save?.flags || {}; }
  get S() { const s = this.game.save; return s.veglia || (s.veglia = { n: 0, wait: false }); }
  get music() { return this.k > 0.7 && this.at('veglia') >= 3 && this.near < 15 ? 'veglia' : null; }
  get free() { const g = this.game, F = this.F; return !this.off && !!F.gotGear && g.mode !== 'title' && !g.silence?.on && !g.festa?.on && !g.overworld?.weather?.raining; }
  at(kind) { let n = 0; for (const D of this.all.values()) if (D.slot && D.slot[2] === kind && D.st === 'do') n++; return n; }
  build(ow) {
    const g = this.game, T = ow.terrain, C = ow.collision, r = mulberry32(404), root = this.root = new THREE.Group(); this.ow = ow; root.name = 'giornata'; ow.scene.add(root); this.all.clear(); this.grid = this.draft = null; this.cols = [];
    const add = (geo, m, par = root) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; par.add(o); return o; }, bark = std('#6b4a30', { roughness: 1 }), cut = std('#cda06a', { roughness: 1 }), wood = std('#8a6440'), stone = std('#8d8f96', { flatShading: true, roughness: 0.95 });
    // the fire of the evenings: a ring of stones, charred wood, four logs worn smooth by those who sat on them
    { const P = this.pit = new THREE.Group(), [x, z] = VEGLIA, y = this.y = T.heightAt(x, z), S = [], L = [], E = []; P.position.set(x, y, z); root.add(P); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; S.push(new THREE.DodecahedronGeometry(0.17 + r() * 0.05, 0).rotateX(r() * 3).rotateY(r() * 3).scale(1, 0.75, 1).translate(Math.sin(a) * 0.76, 0.07, Math.cos(a) * 0.76)); } add(mergeGeometries(S), stone, P); const ash = add(new THREE.CircleGeometry(0.72, 28).rotateX(-Math.PI / 2).translate(0, 0.045, 0), std('#26201e', { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), P); ash.castShadow = false;
      const W = []; for (let i = 0; i < 6; i++) W.push(cyl(0.055, 0.07, 0.95, 0, 0.42, 0, 8).rotateX(0.62).translate(0, 0, -0.34).rotateY(i / 6 * 6.283 + 0.2)); this.wood = add(mergeGeometries(W), std('#3a2820', { roughness: 1, emissive: '#ff5a10', emissiveIntensity: 0 }), P); this.fire = makeFire(1.25, 1.35); this.fire.position.y = 0.12; P.add(this.fire); this.light = new VLight('#ff9a48', 0, 16, 1.5); this.light.position.set(0, 1.35, 0); P.add(this.light);
      for (let l = 0; l < 4; l++) { const a = (45 + l * 90) * Math.PI / 180, lx = Math.sin(a) * RING, lz = Math.cos(a) * RING, gy = T.heightAt(x + lx, z + lz) - y; L.push(new THREE.CylinderGeometry(0.2, 0.22, 1.75, 16, 4).rotateZ(Math.PI / 2).rotateY(a).translate(lx, gy + 0.16, lz)); for (const s of [-1, 1]) E.push(new THREE.CircleGeometry(0.2, 18).rotateY(s * Math.PI / 2).translate(s * 0.878, 0, 0).rotateY(a).translate(lx, gy + 0.16, lz)); this.cols.push(C.addBox(x + lx, z + lz, 0.88, 0.2, a, y - 1, y + 0.42, { cam: false })); } add(mergeGeometries(L), bark, P); add(mergeGeometries(E), cut, P); this.cols.push(C.addCircle(x, z, 0.85, y - 1, y + 0.7, { cam: false })); T.clearGrass(x, z, 3.2); }
    // the long table, laid for whoever comes
    { const [x, z, a] = TABLE, y = T.heightAt(x, z), G = new THREE.Group(), W = [], F2 = []; G.position.set(x, y, z); G.rotation.y = a; root.add(G); for (let i = 0; i < 4; i++) W.push(new THREE.BoxGeometry(2.1, 0.06, 0.19).translate(0, 0.62 + (r() - 0.5) * 0.008, -0.3 + i * 0.2)); for (const s of [-1, 1]) { W.push(new THREE.BoxGeometry(0.09, 0.6, 0.6).translate(s * 0.8, 0.3, 0), new THREE.BoxGeometry(0.14, 0.05, 0.72).translate(s * 0.8, 0.03, 0)); W.push(new THREE.BoxGeometry(2.0, 0.055, 0.27).translate(0, 0.35, s * 0.78)); for (const q of [-0.75, 0.75]) W.push(new THREE.BoxGeometry(0.07, 0.34, 0.24).translate(q, 0.17, s * 0.78)); } W.push(new THREE.BoxGeometry(1.6, 0.07, 0.07).translate(0, 0.3, 0)); add(mergeGeometries(W), wood, G);
      add(new THREE.PlaneGeometry(0.5, 0.92, 1, 1).rotateX(-Math.PI / 2).translate(0, 0.654, 0), std('#b8493c'), G).castShadow = false; const plate = std('#ece3cf', { roughness: 0.5 }), P = []; for (const [q, s] of [[-0.62, -0.2], [0.62, -0.2], [-0.62, 0.2], [0.62, 0.2]]) P.push(cyl(0.13, 0.08, 0.025, q, 0.665, s, 20)); add(mergeGeometries(P), plate, G); const loaf = new THREE.SphereGeometry(0.16, 16, 12).scale(1.35, 0.62, 0.85).translate(-0.02, 0.73, 0.1); F2.push(loaf); for (const [q, s] of [[-0.62, -0.2], [0.62, 0.2]]) F2.push(new THREE.SphereGeometry(0.06, 10, 8).scale(1.3, 0.6, 1).translate(q, 0.7, s)); add(mergeGeometries(F2), std('#c98a44', { roughness: 0.75 }), G); add(cyl(0.17, 0.17, 0.09, 0.05, 0.7, -0.2, 24), std('#f0c860', { roughness: 0.6 }), G);
      const jug = add(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.11, 0.08], [0.09, 0.2], [0.055, 0.26], [0.07, 0.31]].map((q) => new THREE.Vector2(...q)), 18).translate(-0.3, 0.655, 0.02), std('#4f7a9a', { roughness: 0.35, side: THREE.DoubleSide }), G); void jug; C.addBox(x, z, 1.05, 0.4, a, y - 1, y + 0.68, { cam: false }); for (const s of [-1, 1]) { const q = atTable(0, s * 0.78); C.addBox(q.x, q.z, 1, 0.14, a, y - 1, y + 0.4, { cam: false }); } T.clearGrass(x, z, 1.9); }
    // Orla's bench
    { const [x, z, a] = BENCH, y = T.heightAt(x, z), G = new THREE.Group(), W = []; G.position.set(x, y, z); G.rotation.y = a; root.add(G); for (let i = 0; i < 3; i++) W.push(new THREE.BoxGeometry(1.5, 0.045, 0.13).translate(0, 0.38, -0.14 + i * 0.14)); for (let i = 0; i < 2; i++) W.push(new THREE.BoxGeometry(1.5, 0.13, 0.04).rotateX(-0.16).translate(0, 0.6 + i * 0.19, -0.25 - i * 0.03)); for (const s of [-1, 1]) W.push(new THREE.BoxGeometry(0.07, 0.38, 0.4).translate(s * 0.62, 0.19, 0), new THREE.BoxGeometry(0.07, 0.62, 0.05).rotateX(-0.16).translate(s * 0.62, 0.62, -0.28)); add(mergeGeometries(W), wood, G); C.addBox(x - Math.sin(a) * 0.08, z - Math.cos(a) * 0.08, 0.78, 0.22, a, y - 1, y + 0.44, { cam: false }); T.clearGrass(x, z, 1.1); }
    // hopscotch, drawn with chalk on the cobbles
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024; const c = cv.getContext('2d'); c.strokeStyle = 'rgba(255,250,236,0.95)'; c.fillStyle = 'rgba(255,250,236,0.95)'; c.lineWidth = 17; c.lineCap = 'round'; c.font = 'bold 92px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const cols = ['#fff6e0', '#ffd0dc', '#cfe8ff', '#fff0b0', '#d4f4c8', '#e6d4ff', '#ffdcc0']; for (let i = 0; i < 7; i++) { const y = 1014 - (i + 1) * 142; c.strokeStyle = c.fillStyle = cols[i]; const j = () => (r() - 0.5) * 9; c.beginPath(); c.moveTo(50 + j(), y + j()); c.lineTo(206 + j(), y + j()); c.lineTo(206 + j(), y + 136 + j()); c.lineTo(50 + j(), y + 136 + j()); c.closePath(); c.globalAlpha = 0.3; c.fill(); c.globalAlpha = 1; c.stroke(); c.fillText(String(i + 1), 128 + j(), y + 72); } c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2400; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.5})`; c.fillRect(r() * 256, r() * 1024, 2 + r() * 4, 2 + r() * 3); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const [x, z, a] = HOP, w = 1.15, len = 4.6, pg = new THREE.PlaneGeometry(w, len, 4, 18).rotateX(-Math.PI / 2).rotateY(a + Math.PI), p = pg.attributes.position; pg.translate(x + Math.sin(a) * 1.95, 0, z + Math.cos(a) * 1.95); for (let i = 0; i < p.count; i++) p.setY(i, T.heightAt(p.getX(i), p.getZ(i)) + 0.03); const o = add(pg, std('#ffffff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.16, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false })); o.castShadow = false; for (let i = 0; i < 5; i++) T.clearGrass(x + Math.sin(a) * i, z + Math.cos(a) * i, 0.9); }
    for (const n of ow.staticEntities) if (n.npc && PLAN[n.name]) { const D = { n, plan: PLAN[n.name], slot: null, st: 'base', path: null, i: 0, t: 0, base: { x: n.pos.x, z: n.pos.z, y: n.pos.y, yaw: n.baseYaw }, lift: 0, idle: null, sp: 0, tools: {} }; this.all.set(n, D); }
    this.ent = { pos: V(VEGLIA[0], this.y, VEGLIA[1]), alive: true, update() {}, interact: { label: 'Siediti al fuoco', range: 2.1, can: () => this.k > 0.7 && !this.busy && this.at('veglia') >= 3 && g.player.state === 'normal', do: () => this.sitDown() } }; ow.staticEntities.push(this.ent);
  }
  // ---------------------------------------------------------------- finding the way: a coarse map of the village
  map(rows = 1e9) { // a few rows at a time, so that nobody feels it; whoever needs it at once gets the rest
    const T = this.ow.terrain, C = this.ow.collision, X0 = -50, Z0 = -6, W = 112, H = 104, G = this.draft || (this.draft = { X0, Z0, W, H, B: new Uint8Array(W * H), j: 0 });
    for (let n = 0; n < rows && G.j < H; n++, G.j++) for (let i = 0; i < W; i++) { const x = X0 + i, z = Z0 + G.j, h = T.heightAt(x, z); if (h < 0.75 || this.blocked(C, x, z, h)) G.B[G.j * W + i] = 1; } if (G.j >= H) { this.grid = G; this.draft = null; }
  }
  blocked(C, x, z, h, pad = 0.42) { for (const o of C.near(x, z, 0.6)) { if (o.dynamic || o.yMax < h + 0.3 || o.yMin > h + 1.5) continue; if (o.type === 'c' ? Math.hypot(o.x - x, o.z - z) < o.r + pad : C.inBox(o, x, z, pad)) return true; } return false; }
  cell(x, z) { const G = this.grid, i = clamp(Math.round(x - G.X0), 0, G.W - 1), j = clamp(Math.round(z - G.Z0), 0, G.H - 1); if (!G.B[j * G.W + i]) return j * G.W + i; let b = -1, m = 1e9; for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) { const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= G.W || c >= G.H || G.B[c * G.W + a]) continue; const d = (a + G.X0 - x) ** 2 + (c + G.Z0 - z) ** 2; if (d < m) { m = d; b = c * G.W + a; } } return b; }
  way(ax, az, bx, bz) {
    if (!this.grid) this.map(); const G = this.grid, W = G.W, N = W * G.H, s = this.cell(ax, az), e = this.cell(bx, bz); if (s < 0 || e < 0) return [[bx, bz]]; const cost = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [], ex = e % W, ez = Math.floor(e / W), h = (c) => Math.hypot(c % W - ex, Math.floor(c / W) - ez);
    const push = (f, c) => { heap.push([f, c]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r[1]; };
    cost[s] = 0; push(h(s), s); while (heap.length) { const c = pop(); if (done[c]) continue; done[c] = 1; if (c === e) break; const x = c % W, z = Math.floor(c / W); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= W || b >= G.H) continue; const q = b * W + a; if (G.B[q] || done[q] || (dx && dz && (G.B[z * W + a] || G.B[b * W + x]))) continue; const k = cost[c] + (dx && dz ? 1.414 : 1); if (k < cost[q]) { cost[q] = k; from[q] = c; push(k + h(q), q); } } }
    if (!done[e]) return null; const P = []; for (let c = e; c >= 0; c = from[c]) P.push([c % W + G.X0, Math.floor(c / W) + G.Z0]); P.reverse(); const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.5); for (let i = 1; i < n; i++) { const u = i / n, x = Math.round(lerp(a[0], b[0], u) - G.X0), z = Math.round(lerp(a[1], b[1], u) - G.Z0); if (G.B[z * W + x]) return false; } return true; };
    const out = []; let i = 0; while (i < P.length - 1) { let k = P.length - 1; while (k > i + 1 && !clear(P[i], P[k])) k--; out.push(P[k]); i = k; } out.push([bx, bz]); return out;
  }
  // what the hour asks of somebody: null means the usual place
  wants(n, D) {
    const g = this.game, F = this.F, t = this.ow.sky.time; if (!this.free || (n.marker && n.marker(g))) return null; if (n.name === 'Tomas' && g.archery?.active) return null; if (n.name === 'Gino' && F.ginoQuest && !F.ginoDone) return null; if (n.name === 'Pia' && F.manQuest && !F.snowman) return null;
    for (const s of D.plan) if (t >= s[0] && t < s[1]) { if (s[2] === 'zappa' && this.ow.winter?.k > 0.4) return null; if (['campana', 'annaffia', 'legge'].includes(s[2]) && this.ow.winter?.k > 0.4) return null; return s; } return null;
  }
  hold(D, kind) { const R = D.n.H; if (D.held === kind) return; if (D.held && D.tools[D.held]) D.tools[D.held].visible = false; D.held = kind; if (R.handR) { this.own(D, !kind); if (kind) { let o = D.tools[kind]; if (!o) { o = D.tools[kind] = tool(kind); (kind === 'legge' ? R.handL : R.handR).add(o); } o.visible = true; } } }
  // the sword, the staff, the shield stay out of the way while the hands are busy
  own(D, show) { const R = D.n.H; if (!D.gear) { D.gear = []; for (const h of [R.handR, R.handL]) for (const o of h.children) if (o.visible) D.gear.push(o); } for (const o of D.gear) o.visible = show; }
  leave(D) { D.lift = 0; D.idle = null; D.sit = false; D.hopT = 0; }
  // called by the villager's own update: says how it moves and stands; null = nothing out of the ordinary
  drive(n, dt, d) {
    const D = this.all.get(n), g = this.game; if (!D) return null; if (g.silence?.on || g.festa?.on || g.mode === 'title') { if (D.st !== 'base') { this.hold(D, null); this.leave(D); D.st = 'base'; D.slot = null; n.away = false; } return null; }
    const want = this.wants(n, D); if (want !== D.slot && !n.talking) { D.slot = want; this.leave(D); this.hold(D, null); D.t = 0; D.stage = 0; const G = want ? (want[3].way ? { x: want[3].way[0][0], z: want[3].way[0][1] } : want[3]) : D.base; D.goal = G; D.st = 'walk'; D.i = 0; n.away = true; const far = (x, z) => Math.hypot(g.player.pos.x - x, g.player.pos.z - z) > 48 || g.level !== this.ow; D.path = far(n.pos.x, n.pos.z) && far(G.x, G.z) ? null : this.way(n.pos.x, n.pos.z, G.x, G.z); if (!D.path) { n.pos.x = G.x; n.pos.z = G.z; D.i = 0; D.path = []; } }
    if (D.st === 'base') return null; D.sp = 0; D.t += dt; const p = g.player.pos, face = () => { n.yaw = dampAngle(n.yaw, Math.atan2(p.x - n.pos.x, p.z - n.pos.z), 5, dt); };
    if (n.talking && !D.sit) { D.idle = 'Idle'; D.lift = damp(D.lift, 0, 10, dt); face(); this.ground(n, dt); return D; }
    if (D.st === 'walk') {
      D.idle = null; if (D.i >= D.path.length) { this.arrive(D); return D; } if (d < 1.7) { face(); return D; } const run = n.name === 'Pia' ? 2.6 : 1.75; if (this.go(n, D, D.path[D.i], run, dt, D.i === D.path.length - 1 ? 0.16 : 0.4)) D.i++; this.ground(n, dt); return D;
    }
    this[D.slot[2]](n, D, D.slot[3], dt, d); return D;
  }
  ground(n, dt) { const y = this.ow.collision.heightAt(n.pos.x, n.pos.z, n.pos.y + 0.6); n.pos.y = damp(n.pos.y, y, 14, dt); }
  go(n, D, t, v, dt, tol = 0.35) { const dx = t[0] - n.pos.x, dz = t[1] - n.pos.z, q = Math.hypot(dx, dz); if (q < tol) return true; n.yaw = dampAngle(n.yaw, Math.atan2(dx, dz), 8, dt); const s = Math.min(v * dt, q); n.pos.x += dx / q * s; n.pos.z += dz / q * s; D.sp = v; return false; }
  arrive(D) { const n = D.n; if (!D.slot) { D.st = 'base'; n.away = false; n.pos.x = D.base.x; n.pos.z = D.base.z; this.ground(n, 1); return; } D.st = 'do'; D.t = 0; D.stage = 0; if (!D.slot[3].way) { n.pos.x = D.slot[3].x; n.pos.z = D.slot[3].z; } const k = D.slot[2]; if (k !== 'veglia' && k !== 'giro' && k !== 'campana' && k !== 'allena') this.hold(D, k); if (k === 'veglia') this.own(D, false); D.held = D.held || (k === 'veglia' ? 'niente' : null); }
  still(n, D, o, dt, wob = 0) { n.yaw = dampAngle(n.yaw, o.yaw + wob, 7, dt); this.ground(n, dt); }
  ear(d, r = 16) { return clamp(1 - d / r, 0, 1); }
  // ---------------------------------------------------------------- the trades
  scopa(n, D, o, dt, d) { const g = this.game, w = Math.sin(D.t * 2.1), B = D.tools.scopa?.userData.in; D.idle = 'Idle'; if (B) B.rotation.set(-0.5 - Math.cos(D.t * 2.1) * 0.1, 0, w * 0.42); n.pos.x = o.x + Math.cos(o.yaw) * Math.sin(D.t * 0.21) * 1.1; n.pos.z = o.z - Math.sin(o.yaw) * Math.sin(D.t * 0.21) * 1.1; this.still(n, D, o, dt, w * 0.42); const s = Math.sign(Math.cos(D.t * 2.1)); if (s !== D.stage) { D.stage = s; if (d < 26) { const x = n.pos.x + Math.sin(n.yaw) * 0.75, z = n.pos.z + Math.cos(n.yaw) * 0.75; g.particles.dust(x, n.pos.y + 0.06, z, 2, '#c8b494'); g.audio.play('cloth', { vol: 0.2 * this.ear(d), pitch: 1.3 + Math.random() * 0.2 }); } } }
  zappa(n, D, o, dt, d) { const g = this.game; D.idle = '2H_Melee_Idle'; this.still(n, D, o, dt); if (D.t > 2.3) { D.t = 0; D.stage = 1; n.H.shot('2H_Melee_Attack_Chop', { dur: 1.35, fade: 0.15 }); } if (D.stage === 1 && D.t > 0.62) { D.stage = 0; if (d < 30) { const x = n.pos.x + Math.sin(n.yaw) * 0.95, z = n.pos.z + Math.cos(n.yaw) * 0.95; g.particles.dust(x, n.pos.y + 0.05, z, 5, '#7a5636'); g.audio.play('dig', { vol: 0.35 * this.ear(d, 22), pitch: 0.95 + Math.random() * 0.15 }); } } }
  annaffia(n, D, o, dt, d) { const g = this.game, c = D.t % 7, B = D.tools.annaffia?.userData.in, pour = c > 0.8 && c < 4.7; D.idle = 'Idle'; if (B) B.rotation.x = damp(B.rotation.x, pour ? 0.62 : 0, 5, dt); this.still(n, D, o, dt, Math.sin(D.t * 0.5) * 0.35); if (c > 1 && c < 4.6 && d < 24 && rate(0.7, dt)) { const x = n.pos.x + Math.sin(n.yaw) * 0.62 - Math.cos(n.yaw) * 0.38, z = n.pos.z + Math.cos(n.yaw) * 0.62 + Math.sin(n.yaw) * 0.38; g.particles.emit({ x, y: n.pos.y + 0.3, z, count: 3, spread: 0.05, velSpread: 0.35, vx: Math.sin(n.yaw) * 0.9, vz: Math.cos(n.yaw) * 0.9, vy: 0.2, color: '#d6efff', color2: '#8fc8f0', size: 0.045, size1: 0.02, life: 0.5, gravity: 5, additive: false }); } }
  legge(n, D, o, dt) { D.sit = true; D.idle = SIT.chair; D.lift = damp(D.lift, 0, 10, dt); this.still(n, D, o, dt); }
  tavola(n, D, o, dt) { D.sit = true; D.idle = SIT.chair; this.still(n, D, o, dt); if (D.t > (D.next || 3)) { D.t = 0; D.next = 4 + Math.random() * 5; n.H.shot('Use_Item', { dur: 1.7, fade: 0.2 }); } }
  allena(n, D, o, dt, d) { const g = this.game; D.idle = 'Idle_Combat'; this.still(n, D, o, dt); const T = D.t; if (T > (D.next || 1.6)) { D.t = 0; D.stage = 1; D.blow = ((D.blow || 0) + 1) % 4; D.next = D.blow === 3 ? 2.8 : 1.15; n.H.shot(['1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Chop', '1H_Melee_Attack_Stab'][D.blow], { dur: 0.75, fade: 0.08 }); if (d < 26) g.audio.play('swing', { vol: 0.3 * this.ear(d, 22), pitch: 0.9 }); } if (D.stage === 1 && D.t > 0.34) { D.stage = 0; const m = this.dummy || (this.dummy = this.ow.staticEntities.find((e) => e.wobV && Math.hypot(e.pos.x - 10, e.pos.z - 6) < 1)); if (m) m.wobV.x -= 5; if (d < 26) { g.audio.play('hit', { vol: 0.3 * this.ear(d, 22), pitch: 0.62 }); g.particles.dust(o.x, n.pos.y + 1.2, o.z - 1.4, 3, '#e8d098'); } } }
  // along a closed way, with a pause at the corners
  giro(n, D, o, dt, d) { D.idle = null; if (D.rest > 0) { D.rest -= dt; if (d < 4) n.yaw = dampAngle(n.yaw, Math.atan2(this.game.player.pos.x - n.pos.x, this.game.player.pos.z - n.pos.z), 5, dt); this.ground(n, dt); return; } if (d < 1.7) { n.yaw = dampAngle(n.yaw, Math.atan2(this.game.player.pos.x - n.pos.x, this.game.player.pos.z - n.pos.z), 5, dt); return; } if (!D.leg || D.legOf !== D.stage) { D.legOf = D.stage; const t = o.way[D.stage % o.way.length]; D.leg = this.way(n.pos.x, n.pos.z, t[0], t[1]) || [t]; D.li = 0; } if (this.go(n, D, D.leg[D.li], o.v, dt, 0.5)) { D.li++; if (D.li >= D.leg.length) { D.stage++; D.leg = null; if (o.stop) D.rest = o.stop; if (o.rest && D.stage % (o.way.length * o.laps) === 0) { D.rest = o.rest; n.H.shot('Cheer', { dur: 1.6, fade: 0.2 }); } } } this.ground(n, dt); }
  // hopscotch: seven squares there, a turn, seven squares back
  campana(n, D, o, dt, d) { const N = 7, step = 0.637, T = 0.46, tot = N * T, c = D.t % (tot * 2 + 3.4), sx = Math.sin(o.yaw), sz = Math.cos(o.yaw); let u, back = false; if (c < tot) u = c / T; else if (c < tot + 1.2) u = N; else if (c < tot * 2 + 1.2) { u = N - (c - tot - 1.2) / T; back = true; } else u = 0; const f = u - Math.floor(u), hop = u > 0 && u < N ? Math.sin(f * Math.PI) : 0, e = Math.floor(u) + (f < 0.12 ? 0 : f > 0.88 ? 1 : (f - 0.12) / 0.76); if (hop > 0.02 && Math.floor(u) !== D.sq) { D.sq = Math.floor(u); if (d < 18) this.game.audio.play('land', { vol: 0.16 * this.ear(d), pitch: 1.7 }); } n.pos.x = o.x + sx * (e * step - 0.35); n.pos.z = o.z + sz * (e * step - 0.35); D.lift = hop * 0.3; D.idle = hop > 0.05 ? 'Jump_Idle' : 'Idle_B'; n.yaw = dampAngle(n.yaw, o.yaw + (back || (c >= tot + 0.5 && c < tot + 1.2) ? Math.PI : 0), 9, dt); if (c > tot * 2 + 1.4 && D.done !== Math.floor(D.t / (tot * 2 + 3.4))) { D.done = Math.floor(D.t / (tot * 2 + 3.4)); n.H.shot('Cheer', { dur: 1.5, fade: 0.2 }); } this.ground(n, dt); }
  veglia(n, D, o, dt) { const g = this.game; D.sit = true; D.idle = n.name === 'Pia' ? SIT.floor : SIT.chair; this.still(n, D, o, dt); D.lift = damp(D.lift, n.name === 'Pia' ? 0.26 : 0, 8, dt); const song = g.mode === 'flute' && this.near < 9; if (song && D.t > (D.next || 0.6)) { D.t = 0; D.next = 2.2 + Math.random() * 2; n.H.shot('Cheer', { dur: 1.5, fade: 0.25 }); } if (this.teller === n.name && g.ui.typing && D.t > 2.6) { D.t = 0; n.H.shot(['Interact', 'Spellcast_Raise', 'Cheer'][Math.floor(Math.random() * 3)], { dur: 1.7, fade: 0.3 }); } }
  // ---------------------------------------------------------------- Arin by the fire
  async sitDown() {
    const g = this.game, S = this.S, p = g.player, tale = S.n < TALES.length && !S.wait && this.at('veglia') >= 5; this.busy = true; const o = seat(ARIN); let out = 0; try {
      p.setLock(null); p.sit = true; p.pos.set(o.x, this.y, o.z); p.yaw = o.yaw; this.cam(0); this.F.vegliaVista = true;
      const r = await g.choose(tale ? ['Ascolta una storia', 'Resta fino all\'alba', 'Alzati'] : ['Resta fino all\'alba', 'Alzati'], S.n >= TALES.length ? 'Il fuoco scoppietta. Le storie, ormai, le sai tutte.' : S.wait ? 'Per stasera le storie sono finite.' : 'C\'è posto anche per te.'); out = tale ? r : r + 1; if (r < 0) out = 2; if (out === 0) await this.tell(); else if (out === 1) await this.dawn();
    } finally { p.sit = false; g.camRig.clearCut(); this.teller = null; const a = o.yaw + Math.PI; p.setPos(o.x + Math.sin(a) * 0.9, this.y, o.z + Math.cos(a) * 0.9, a + Math.PI); g.camRig.snapBehind(p); this.busy = false; g.saveGame(); }
  }
  cam(i, who) {
    const g = this.game, [x, z] = VEGLIA, y = this.y; if (who) { const a = Math.atan2(who.pos.x - x, who.pos.z - z), s = i % 2 ? 0.5 : -0.42; g.camRig.setCut(V(x + Math.sin(a + s) * 0.5 - Math.sin(a) * 0.9, y + 1.25, z + Math.cos(a + s) * 0.5 - Math.cos(a) * 0.9), V(who.pos.x, y + 0.85, who.pos.z), 0.8, { snap: true, drift: V(Math.sin(a) * 0.04, 0.01, Math.cos(a) * 0.04) }); return; }
    const a = [2.7, 0.6, -1.4][i % 3]; g.camRig.setCut(V(x + Math.sin(a) * 5.6, y + [2.3, 1.4, 3.1][i % 3], z + Math.cos(a) * 5.6), V(x, y + 0.75, z), 0.8, { snap: true, drift: V(Math.cos(a) * 0.08, 0.02, -Math.sin(a) * 0.08) });
  }
  async tell() {
    const g = this.game, S = this.S, [who, L] = TALES[S.n], n = [...this.all.keys()].find((q) => q.name === who); this.teller = who; for (const [i, l] of L.entries()) { if (n && i % 3 !== 2) this.cam(i, n); else this.cam(i); await g.say([l]); g.player.sit = true; } S.n++; S.wait = true; this.teller = null; this.cam(1); g.audio.play('secret', { vol: 0.5 });
    if (S.n >= TALES.length) { await g.say([{ s: 'Maestra Orla', t: 'Ecco. Le nostre storie adesso le sai tutte. Da stasera non sei più chi ascolta: sei chi le porta in giro.' }, { s: '', t: 'Hai ottenuto il Manto delle Storie.\nPuoi indossarlo dall\'inventario.' }]); const D = g.save.dream || (g.save.dream = {}); (D.cloaks = D.cloaks || {}).storie = true; g.audio.play('fanfare'); } else g.ui.toast(`Storie della veglia: ${S.n} di ${TALES.length}. La prossima, domani sera.`, 4200);
  }
  async dawn() { const g = this.game, S = g.save; await g.ui.fade(true, 900); this.ow.sky.time = 0.262; this.S.wait = false; S.hp = S.maxHp; g.ui.updateHud(); await wait(500); await g.ui.fade(false, 1100); g.ui.toast('Il sole sorge sulla valle. I cuori sono tornati tutti.', 3600); }
  update(dt) {
    const g = this.game, ow = this.ow; if (!this.root || !g.save || g.level !== ow) return; this.t += dt; if (!this.grid && this.t > 1) this.map(2); const p = g.player.pos, t = ow.sky.time, party = this.F.festa === 1, d = this.near = Math.hypot(p.x - VEGLIA[0], p.z - VEGLIA[1]); if (this.pit.visible === party) { this.pit.visible = !party; for (const c of this.cols) c.enabled = !party; }
    if (g.save.veglia?.wait && t > 0.3 && t < 0.6) g.save.veglia.wait = false; const lit = !party && this.free && t > EVE[0] - 0.012 && t < EVE[1] + 0.012; this.k = clamp(this.k + (lit ? dt / 2.5 : -dt / 5), 0, 1); const k = this.k; this.fire.visible = k > 0.02 && d < 110; this.fire.scale.setScalar(Math.max(0.001, k)); this.wood.material.emissiveIntensity = k * (0.5 + Math.sin(this.t * 6) * 0.08); this.light.intensity = k * 11 * (0.92 + Math.sin(this.t * 13) * 0.05 + Math.sin(this.t * 7.3) * 0.05); { const c = g.camera.position; this.fire.material.uniforms.t.value = this.t; this.fire.rotation.y = Math.atan2(c.x - VEGLIA[0], c.z - VEGLIA[1]); }
    if (k > 0.1 && d < 50) { const q = g.particles; if (rate(0.3 * k, dt)) q.emit({ x: VEGLIA[0], y: this.y + 0.9, z: VEGLIA[1], count: 1, spread: 0.3, velSpread: 0.4, vy: 1.7, color: '#ffc060', color2: '#ff5010', size: 0.05, size1: 0, life: 1.9, gravity: -0.2 }); if (rate(0.06, dt)) q.smoke(VEGLIA[0], this.y + 1.6, VEGLIA[1]); if (d < 14 && rate(0.045, dt)) g.audio.play('crackle', { vol: 0.35 * this.ear(d, 14), pitch: 0.8 + Math.random() * 0.5 }); }
    if (!this.F.vegliaVista && k > 0.9 && d < 26 && g.mode === 'play' && this.at('veglia') >= 3) { this.F.vegliaVista = true; g.ui.toast('In piazza hanno acceso il fuoco. C\'è posto anche per te.', 4600); }
  }
}
