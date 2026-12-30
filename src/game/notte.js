// The night of the nine mischiefs, without a single picture: the alley as a cat finds it (what one can stand on, crawl under, knock down),
// the cat, the things, and three neighbours who live alone, listen, look, run after, and carry out by the scruff.
// Houses are written once, in their own measures: u along the front, v inwards from it. A west, B north, C east.
import { CollisionWorld } from '../engine/collision.js';
import { clamp, damp, dampAngle, lerp, mulberry32 } from '../engine/noise.js';

export const CASE = {
  ada: { p: (u, v) => [-11.25 - v, -u], q: (x, z) => [-z, -11.25 - x], giro: true, ry: Math.PI / 2, nome: 'Ada' },
  gaspare: { p: (u, v) => [u, -9.25 - v], q: (x, z) => [x, -9.25 - z], giro: false, ry: 0, nome: 'Gaspare' },
  ubaldo: { p: (u, v) => [11.25 + v, u], q: (x, z) => [z, x - 11.25], giro: true, ry: -Math.PI / 2, nome: 'Ubaldo' },
};
export const CHI = Object.keys(CASE), LU = 4.25, PRO = 7.75, SOF = 3.3, PORTA = { u: 2.2, w: 1.1, h: 2.15, gw: 0.5, gh: 0.55 }, FIN = { u: -1.4, w: 1.7, y: 1.0, h: 1.3 }, GRONDA = 4.35, PEND = 0.52, COLMO = 4.1;
export const TAV = [0, -1.4], CORDA = { z: -1.4, x: 9.8, y: 3.9 }, MOLL = [-1.5, 1.5], CAMPANA = [6.1, -8.45], SEDIE = [[-1.75, -1.4, Math.PI / 2], [0, -2.65, 0], [1.75, -1.4, -Math.PI / 2]], BAFFO = [-3.3, 2.9, 0.72], VIA = [0.4, 6.6, Math.PI];
export const cordaY = (x) => CORDA.y - 0.42 * (1 - (x / CORDA.x) ** 2);
// what stands in the houses: [id, u, v, w, d, y0, y1]. A table is a top and four legs: under it one hides
export const MOBILI = {
  ada: [['tavolo', -1.45, 1.12, 2.5, 0.95, 0.78, 0.85], ['sgabello', -1.2, 2.25, 0.42, 0.42, 0, 0.48], ['scaffale', -3.95, 5.1, 0.55, 2.7, 0, 0], ['tavolo', 0.5, 7.15, 1.7, 0.85, 0.7, 0.77], ['armadio', 3.25, 7.2, 1.7, 1, 0, 2.35], ['manichino', -3.55, 2.7, 0.5, 0.5, 0, 1.62], ['cassettone', 3.8, 5.0, 0.8, 1.3, 0, 0.92]],
  gaspare: [['stufa', -3.7, 3.2, 1.05, 1.5, 0, 0.93], ['banco', -1.0, 7.25, 4.7, 0.95, 0, 0.92], ['mensola', -1.35, 7.5, 5.7, 0.46, 1.73, 1.78], ['mensola', -4.02, 5.2, 0.46, 5.0, 1.73, 1.78], ['tavolo', 2.75, 5.2, 1.25, 1.25, 0.73, 0.8], ['botte', -3.6, 0.95, 0.72, 0.72, 0, 0.9], ['panca', -1.4, 0.72, 1.9, 0.42, 0.42, 0.48]],
  ubaldo: [['mobiletto', -1.4, 0.72, 1.5, 0.72, 0, 0.9], ['poltrona', -2.05, 4.5, 1.05, 1.05, 0, 0.5], ['schienale', -1.63, 4.5, 0.24, 1.05, 0.5, 1.2], ['tavolino', -2.1, 5.8, 0.6, 0.6, 0.5, 0.56], ['camino', -4.05, 4.5, 0.45, 2.2, 0, 1.25], ['libreria', 3.95, 5.2, 0.55, 2.7, 0, 0], ['tavolo', 0.6, 7.2, 1.9, 0.85, 0.72, 0.79], ['leggio', 2.6, 6.9, 0.4, 0.4, 0, 1.25]],
};
export const SCAFFALI = { ada: [0.1, 0.72, 1.36, 2.02], ubaldo: [0.2, 0.86, 1.52, 2.18] };
// in the open air: [id, x, z, w, d, y0, y1]
export const FUORI = [['tavolone', 0, -1.4, 2.5, 1.35, 0.76, 0.85], ['botte', -6.1, -8.35, 0.8, 0.8, 0, 0.95], ['cassa', -7.35, -8.3, 1.15, 1.1, 0, 1.15], ['cassa', -7.45, -8.35, 0.9, 0.85, 1.15, 1.95], ['cassa', -9.0, -8.35, 1.2, 1.1, 0, 1.2], ['pozzo', 6.3, 4.6, 2.1, 2.1, 0, 0.85], ['cassa', BAFFO[0], BAFFO[1], 0.95, 0.95, 0, BAFFO[2]], ['fioriera', -10.55, 6.3, 0.75, 1.9, 0, 0.6], ['fioriera', 10.5, 5.9, 0.75, 1.9, 0, 0.6], ['panchina', 8.4, -8.45, 1.9, 0.55, 0.42, 0.5], ['balcone', -10.35, -1.4, 1.35, 3.1, 2.87, 3.0], ['mensolone', 10.55, -1.4, 0.95, 1.5, 2.87, 3.0], ['botte', 10.4, -5.6, 0.8, 0.8, 0, 0.95], ['cassa', 10.35, -6.9, 1.1, 1.1, 0, 1.75]];
export const NASCONDI = [['ada', 2.9, 3.2, 0.42], ['gaspare', 3.65, 7.05, 0.45], ['ubaldo', -3.4, 1.35, 0.45], [null, -9.6, 3.6, 0.45]];
// the spots of an evening: [u, v, where one looks (u, v), what the hands do, for how long]
const POSTI = {
  ada: [[-1.2, 2.3, -1.2, 0, 'cuce', 11], [-3.15, 5.1, -5, 5.1, 'prende', 4.5], [-1.2, 2.3, -1.2, 0, 'cuce', 12], [0.5, 6.3, 0.5, 9, 'prende', 5], [2.6, 4.9, 5, 4.9, 'prende', 4]],
  gaspare: [[-2.75, 3.2, -5, 3.2, 'mescola', 8], [0.1, 6.35, 0.1, 9, 'taglia', 8], [-2.75, 3.2, -5, 3.2, 'mescola', 7], [-2.2, 6.35, -2.2, 9, 'prende', 5], [1.75, 5.2, 5, 5.2, 'prende', 4]],
  ubaldo: [[3.2, 4.9, 5, 4.9, 'prende', 5], [-1.4, 1.5, -1.4, 0, 'prende', 5], [0.6, 6.35, 0.6, 9, 'prende', 5]],
};
const LETTO = [-2.18, 4.5, -5, 4.5]; // Ubaldo's armchair
export const POLT = LETTO;
// things: id, kind, house (or null: outside), u, v, y, o = { porta: can be carried, frag: breaks, r }
const COSE = [
  ['gomitolo', 'gomitolo', 'ada', 0.35, 7.0, 0.77, { porta: 1, r: 0.15 }], ['pesce', 'pesce', 'gaspare', 0.15, 7.1, 0.92, { porta: 1, r: 0.2 }], ['occhiali', 'occhiali', 'ubaldo', -2.1, 5.75, 0.56, { porta: 1, r: 0.13 }], ['lettera', 'lettera', 'ubaldo', 3.75, 5.0, 0, { porta: 1, r: 0.16, chiusa: 1 }],
  ['pepe', 'pepe', 'gaspare', -4.02, 3.2, 1.78, { r: 0.08 }], ['farina', 'sacco', 'gaspare', 0.95, 7.47, 1.78, { r: 0.2 }],
  ['r1', 'rocchetto', 'ada', -0.55, 1.3, 0.85, { porta: 1, r: 0.07, c: 0 }], ['r2', 'rocchetto', 'ada', -0.72, 1.0, 0.85, { porta: 1, r: 0.07, c: 1 }], ['r3', 'rocchetto', 'ada', -0.42, 0.95, 0.85, { porta: 1, r: 0.07, c: 2 }], ['v1', 'vaso', 'ada', 3.8, 4.65, 0.92, { frag: 1, r: 0.13, c: 0 }], ['t1', 'tazza', 'ada', -2.5, 1.2, 0.85, { frag: 1, r: 0.08, c: 0 }], ['v2', 'vaso', 'ada', -3.95, 5.9, 2.02, { frag: 1, r: 0.13, c: 1 }],
  ['p1', 'piatto', 'gaspare', -2.55, 7.45, 1.78, { frag: 1, r: 0.14, c: 0 }], ['p2', 'piatto', 'gaspare', -2.15, 7.45, 1.78, { frag: 1, r: 0.14, c: 1 }], ['p3', 'piatto', 'gaspare', -1.75, 7.45, 1.78, { frag: 1, r: 0.14, c: 2 }], ['b1', 'bottiglia', 'gaspare', -1.2, 7.47, 1.78, { frag: 1, r: 0.08, c: 0 }], ['b2', 'bottiglia', 'gaspare', -0.9, 7.47, 1.78, { frag: 1, r: 0.08, c: 1 }], ['b3', 'bottiglia', 'gaspare', -4.02, 6.2, 1.78, { frag: 1, r: 0.08, c: 0 }], ['t2', 'tazza', 'gaspare', 2.5, 4.95, 0.8, { frag: 1, r: 0.08, c: 1 }], ['m1', 'mestolo', 'gaspare', -1.7, 7.1, 0.92, { porta: 1, r: 0.12 }],
  ['t3', 'tazza', 'ubaldo', -2.2, 5.98, 0.56, { frag: 1, r: 0.08, c: 2 }], ['l1', 'libro', 'ubaldo', 0.1, 7.2, 0.79, { r: 0.15, c: 0 }], ['l2', 'libro', 'ubaldo', 3.95, 4.4, 1.52, { r: 0.15, c: 1 }], ['l3', 'libro', 'ubaldo', 3.95, 5.7, 2.18, { r: 0.15, c: 2 }], ['me', 'metronomo', 'ubaldo', 1.25, 7.2, 0.79, { r: 0.12 }], ['v3', 'vaso', 'ubaldo', -4.05, 3.7, 1.25, { frag: 1, r: 0.13, c: 2 }], ['v4', 'vaso', 'ubaldo', -4.05, 5.3, 1.25, { frag: 1, r: 0.13, c: 0 }],
  ['g1', 'geranio', null, -10.0, -2.7, 3.0, { frag: 1, r: 0.16 }], ['g2', 'geranio', null, -10.0, 0.0, 3.0, { frag: 1, r: 0.16 }], ['g3', 'geranio', null, 10.55, -2.0, 3.0, { frag: 1, r: 0.16 }], ['b4', 'bottiglia', null, 8.9, -8.45, 0.5, { frag: 1, r: 0.08, c: 1 }],
];
export const GATTI = [['lisca', 'Lisca', 3.4, -11.6, 5.35], ['ombra', 'Ombra', 9.0, -6.9, 0], ['contessa', 'Contessa', -10.55, -0.55, 3.0], ['briciola', 'Briciola', 10.5, 5.6, 0.6], ['capitano', 'Capitano', 3.9, 9.05, 2.45]];
// the nine, in the order Don Baffone says them
export const DISPETTI = [
  ['tovaglia', 'Fai cadere la tovaglia stesa', 'ada'], ['gomitolo', 'Porta il gomitolo di Ada davanti alla porta di Gaspare', 'ada'], ['cucito', 'Accucciati sul lavoro di Ada', 'ada'],
  ['pesce', 'Ruba l\'orata e lasciala sul tavolo in cortile', 'gaspare'], ['pepe', 'Fai cadere il pepe nella zuppa', 'gaspare'], ['farina', 'Lascia impronte di farina fino alla porta di Ubaldo', 'gaspare'],
  ['grammofono', 'Fai suonare il grammofono', 'ubaldo'], ['occhiali', 'Porta gli occhiali di Ubaldo sul tavolo di Ada', 'ubaldo'], ['lettera', 'Trova la lettera sotto la libreria e lasciala sul tavolo di Gaspare', 'ubaldo'],
];
const PI = Math.PI, W = (c, u, v) => CASE[c].p(u, v), giusto = (a) => Math.atan2(Math.sin(a), Math.cos(a)), D2 = (a, b, c, d) => Math.hypot(a - c, b - d);
export const casaDi = (x, z) => { for (const c of CHI) { const [u, v] = CASE[c].q(x, z); if (Math.abs(u) < LU + 0.2 && v > 0 && v < PRO + 0.2) return c; } return null; };
export const tettoY = (x, z) => { for (const c of CHI) { const [u, v] = CASE[c].q(x, z); if (Math.abs(u) < 4.95 && v > -0.62 && v < COLMO) return GRONDA + (v + 0.62) * PEND; } return -1e9; };

export class Notte {
  constructor(ev = () => {}, o = {}) {
    this.ev = ev; this.gara = !!o.gara; this.r = mulberry32(o.seme || 9); this.t = 0; this.C = new CollisionWorld(4); this.porte = {}; this.fatti = {}; this.moll = [1, 1]; this.vite = 9; this.presi = 0; this.rotti = 0; this.pozza = null; this.orme = []; this.filo = null; this.regia = []; this.scena = null; this.saluti = {}; this.musica = false; this.profumo = 0; this.apertoG = 0; this.muri(); this.rete();
    this.cose = COSE.map(([id, k, casa, u, v, y, q]) => { const [x, z] = casa ? W(casa, u, v) : [u, v]; return { id, k, casa, x, y, z, vx: 0, vy: 0, vz: 0, r: q.r, porta: !!q.porta, frag: !!q.frag, c: q.c || 0, chiusa: !!q.chiusa, st: 'posa', yaw: this.r() * 6.28, rot: 0, casaP: [x, y, z] }; }); this.K = Object.fromEntries(this.cose.map((q) => [q.id, q]));
    const G = this.G = { x: VIA[0], y: 0, z: VIA[1], yaw: VIA[2], vx: 0, vy: 0, vz: 0, terra: true, st: 'libero', coy: 0, buf: 0, zam: 0, bocca: null, siede: 0, fusa: 0, farina: 0, felpa: false, nasc: false, su: null, aria: 0, svincola: 0, corda: false }; void G;
    this.V = {}; for (const c of CHI) { const [u, v, a, b] = c === 'ubaldo' ? LETTO : POSTI[c][0], [x, z] = W(c, u, v), [fx, fz] = W(c, a, b); this.V[c] = { id: c, casa: c, x, z, y: 0, yaw: Math.atan2(fx - x, fz - z), sp: 0, st: c === 'ubaldo' ? 'dorme' : 'casa', i: 0, t: POSTI[c][0][5] * 0.6, att: 0, gesto: c === 'ubaldo' ? 'dorme' : POSTI[c][0][4], via: null, umore: 0, bada: 0, sazio: 0, t2: 0, sveglio: 0, dice: null, diceT: 0 }; }
  }
  // ---------------------------------------------------------------- stone
  box(x, z, w, d, y0, y1, o = {}) { return this.C.addBox(x, z, w / 2, d / 2, 0, y0, y1, { top: true, cam: true, ...o }); }
  in(c, u, v, w, d, y0, y1, o) { const [x, z] = W(c, u, v); return CASE[c].giro ? this.box(x, z, d, w, y0, y1, o) : this.box(x, z, w, d, y0, y1, o); }
  muri() {
    this.C.ground = () => 0; const H = GRONDA - 0.02;
    for (const c of CHI) {
      const F = (a, b, y0, y1, o) => this.in(c, (a + b) / 2, 0, b - a, 0.5, y0, y1, o), f0 = FIN.u - FIN.w / 2, f1 = FIN.u + FIN.w / 2, p0 = PORTA.u - PORTA.w / 2, p1 = PORTA.u + PORTA.w / 2, E = LU + 0.5;
      F(-E, f0, 0, H); F(f0, f1, 0, FIN.y); F(f0, f1, FIN.y + FIN.h, H); F(f1, p0, 0, H); F(p0, p1, PORTA.h, H); F(p1, E, 0, H); for (const s of [-1, 1]) this.in(c, s * (LU + 0.25), PRO / 2 + 0.2, 0.5, PRO + 0.4, 0, H); this.in(c, 0, PRO + 0.25, 2 * E, 0.5, 0, H); this.in(c, 0, PRO / 2, 2 * E, PRO, SOF, SOF + 0.2, { top: false });
      // the leaf of the door, with the cat's own little door in it: only who walks on two legs has to open it
      const g = PORTA.gw / 2; this.porte[c] = { a: 0, box: [this.in(c, (p0 + PORTA.u - g) / 2, 0, PORTA.w / 2 - g, 0.16, 0, PORTA.h), this.in(c, (p1 + PORTA.u + g) / 2, 0, PORTA.w / 2 - g, 0.16, 0, PORTA.h), this.in(c, PORTA.u, 0, PORTA.gw, 0.16, PORTA.gh, PORTA.h)], tieni: 0 }; for (const b of this.porte[c].box) b.porta = true;
      for (const [k, u, v, w, d, y0, y1] of MOBILI[c]) {
        if (k === 'scaffale' || k === 'libreria') { const S = SCAFFALI[c]; S.forEach((y, i) => this.in(c, u, v, w, d, i ? y - 0.04 : c === 'ubaldo' ? 0.14 : 0, y, { vista: false })); this.in(c, u + Math.sign(u) * (w / 2 - 0.03), v, 0.05, d, 0.1, S[3], { top: false }); for (const s of [-1, 1]) this.in(c, u, v + s * (d / 2 - 0.03), w, 0.06, 0, S[3]); }
        else if (/tavol/.test(k)) { this.in(c, u, v, w, d, y0, y1); for (const a of [-1, 1]) for (const b of [-1, 1]) this.in(c, u + a * (w / 2 - 0.07), v + b * (d / 2 - 0.07), 0.08, 0.08, 0, y0, { top: false, vista: false, cam: false }); }
        else if (k === 'manichino' || k === 'leggio') this.C.addCircle(...W(c, u, v), 0.2, y0, y1, { top: true, vista: false }); else this.in(c, u, v, w, d, y0, y1, { stufa: k === 'stufa' });
      }
      if (c === 'gaspare') { const [x, z] = W(c, -3.65, 3.2); this.pent = { x, z, r: 0.4, y: 1.42 }; this.pentola = this.C.addCircle(x, z, 0.4, 0.93, 1.42, { top: false, vista: false }); }
    }
    // the walls that join the houses, and the one towards the valley, with its gate
    const M = 3.0; this.box(-8.0, -9.25, 6.5, 0.5, 0, M); this.box(8.0, -9.25, 6.5, 0.5, 0, M); for (const s of [-1, 1]) { this.box(s * 11.25, -7.0, 0.5, 4.5, 0, M); this.box(s * 11.25, 7.0, 0.5, 4.5, 0, M); } this.box(-6.6, 9.25, 9.8, 0.5, 0, 2.2); this.box(6.6, 9.25, 9.8, 0.5, 0, 2.2); this.box(0, 9.25, 3.4, 0.16, 0, 2.6, { top: false, vista: false, cam: false }); for (const s of [-1, 1]) this.box(s * 1.95, 9.25, 0.55, 0.6, 0, 2.75); this.box(3.9, 9.25, 0.7, 0.62, 2.2, 2.45);
    for (const [k, x, z, w, d, y0, y1] of FUORI) { if (k === 'pozzo') { this.C.addCircle(x, z, w / 2, y0, y1, { top: true, cam: true }); for (const s of [-1, 1]) this.C.addCircle(x + s * 0.95, z, 0.08, 0, 2.4, { vista: false }); continue; } this.box(x, z, w, d, y0, y1); if (k === 'tavolone') for (const a of [-1, 1]) this.box(x + a * 0.95, z, 0.12, 0.8, 0, y0, { top: false, vista: false, cam: false }); }
    // the railing of the balcony: a ledge as wide as four paws
    this.box(-9.74, -1.4, 0.3, 3.1, 3.72, 3.8, { vista: false, cam: false }); for (const s of [-1, 1]) this.box(-10.35, -1.4 + s * 1.5, 1.3, 0.24, 3.72, 3.8, { vista: false, cam: false }); for (const [x, z] of SEDIE) this.box(x, z, 0.46, 0.46, 0.44, 0.5, { vista: false, sedia: true });
    this.C.movers = [{ top: (x, z, y) => { const h = tettoY(x, z); return h <= y ? h : -1e9; }, push: () => null }, { top: (x, z, y) => { if (Math.abs(z - CORDA.z) > 0.24 || Math.abs(x) > CORDA.x) return -1e9; const h = cordaY(x); return h <= y ? h : -1e9; }, push: () => null }];
  }
  // where a cat may be: the courtyard, the tops of its walls, the houses, the side of the roofs that looks in
  lecito(x, z, y) { if (Math.abs(x) <= 11.42 && Math.abs(z) <= 9.42) return true; for (const c of CHI) { const [u, v] = CASE[c].q(x, z); if (Math.abs(u) <= (y > SOF ? 4.9 : LU) && v > -0.6 && v < (y > SOF ? COLMO - 0.05 : PRO)) return true; } return false; }
  terraA(x, z, y) { return this.C.heightAt(x, z, y, 0); }

  // ---------------------------------------------------------------- how the neighbours find their way
  passa(ax, az, bx, bz, r = 0.27) { const d = D2(ax, az, bx, bz), n = Math.max(1, Math.ceil(d / 0.22)); for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), q = this.umano(x, z, r); if (D2(x, z, q.x, q.z) > 0.03) return false; } return true; }
  umano(x, z, r = 0.27) { for (const c of CHI) for (const b of this.porte[c].box) b.ghost = true; const q = this.C.resolve(x, z, r, 0, 1.6, null, 0.1); for (const c of CHI) for (const b of this.porte[c].box) b.ghost = false; return q; }
  rete() {
    const N = this.N = []; for (const c of CHI) { for (const [u, v] of [[0.4, 3.6], [2.2, 1.1], [0.4, 5.6], [2.0, 3.4], [2.2, -1.1]]) N.push(W(c, u, v)); } for (const p of [[-4, -5], [4, -5], [-5, 0.6], [4.4, 0.8], [-1, 2], [0, 6], [-7.5, 4], [8.6, 1.6], [-8, -5], [8, -5]]) N.push(p);
    const n = N.length; this.A = N.map(() => []); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = D2(...N[i], ...N[j]); if (d < 13 && this.passa(...N[i], ...N[j])) { this.A[i].push([j, d]); this.A[j].push([i, d]); } }
  }
  strada(ax, az, bx, bz) {
    if (this.passa(ax, az, bx, bz)) return [[bx, bz]]; const N = this.N, n = N.length, g = new Array(n).fill(1e9), da = new Array(n).fill(-1), ok = new Array(n).fill(false), fine = new Array(n).fill(1e9); let vicA = 0, vicB = 0; for (let i = 0; i < n; i++) { const a = D2(ax, az, ...N[i]), b = D2(bx, bz, ...N[i]); if (a < 9 && this.passa(ax, az, ...N[i])) { g[i] = a; vicA++; } if (b < 9 && this.passa(...N[i], bx, bz)) { fine[i] = b; vicB++; } }
    if (!vicA) { let k = 0; for (let i = 1; i < n; i++) if (D2(ax, az, ...N[i]) < D2(ax, az, ...N[k])) k = i; g[k] = 1; } if (!vicB) { let k = 0; for (let i = 1; i < n; i++) if (D2(bx, bz, ...N[i]) < D2(bx, bz, ...N[k])) k = i; fine[k] = 1; }
    for (;;) { let k = -1; for (let i = 0; i < n; i++) if (!ok[i] && g[i] < 1e8 && (k < 0 || g[i] < g[k])) k = i; if (k < 0) break; ok[k] = true; for (const [j, d] of this.A[k]) if (g[k] + d < g[j]) { g[j] = g[k] + d; da[j] = k; } } let e = -1; for (let i = 0; i < n; i++) if (g[i] + fine[i] < (e < 0 ? 1e8 : g[e] + fine[e])) e = i; if (e < 0) return [[bx, bz]]; const P = [[bx, bz]]; while (e >= 0) { P.unshift(N[e]); e = da[e]; } return P;
  }
  // one step along the way; true once there
  cammina(v, x, z, sp, dt, tol = 0.12) {
    if (!v.via || D2(v.via[v.via.length - 1][0], v.via[v.via.length - 1][1], x, z) > 0.35 || (v.ferm || 0) > 0.7) { v.via = this.strada(v.x, v.z, x, z); v.ferm = 0; } let q = v.via[0]; while (v.via.length > 1 && D2(v.x, v.z, ...q) < 0.25) { v.via.shift(); q = v.via[0]; } const d = D2(v.x, v.z, ...q); if (v.via.length === 1 && d < tol) { v.sp = 0; return true; }
    const k = Math.min(d, sp * dt), a = Math.atan2(q[0] - v.x, q[1] - v.z), ox = v.x, oz = v.z; const p = this.umano(v.x + Math.sin(a) * k, v.z + Math.cos(a) * k, 0.24); v.x = p.x; v.z = p.z; v.yaw = dampAngle(v.yaw, a, 9, dt); const m = D2(ox, oz, v.x, v.z); v.sp = damp(v.sp, m / Math.max(dt, 1e-4), 12, dt); v.ferm = m < k * 0.35 ? (v.ferm || 0) + dt : 0; if (v.ferm > 0.6 && v.via.length === 1 && d < 0.6) { v.sp = 0; return true; } return false;
  }

  // ---------------------------------------------------------------- the cat
  passo(dt, c = {}) {
    this.t += dt; for (let r = dt; r > 1e-6; r -= 1 / 60) { const h = Math.min(r, 1 / 60); this.gatto(h, c); c = { ...c, salta: false, zampa: false, prendi: false, miao: false }; this.oggetti(h); } this.vicini(dt); this.porteT(dt); this.regista(dt); this.controlla(dt);
  }
  gatto(dt, c) {
    const G = this.G; G.zam = Math.max(0, G.zam - dt); if (G.miaoT) G.miaoT = Math.max(0, G.miaoT - dt); if (G.st === 'preso') { if (c.salta) { G.svincola++; this.ev('dimena', { n: G.svincola }); if (G.svincola >= 7) this.libera(true); } return; } if (G.st === 'scena') return;
    if (G.st === 'sale') { G.sT += dt / 0.24; const k = Math.min(1, G.sT), e = k * k * (3 - 2 * k); G.x = lerp(G.sa[0], G.sb[0], Math.max(0, k * 1.6 - 0.6)); G.z = lerp(G.sa[2], G.sb[2], Math.max(0, k * 1.6 - 0.6)); G.y = lerp(G.sa[1], G.sb[1], Math.min(1, e * 1.35)); if (k >= 1) { G.st = 'libero'; G.terra = true; G.vy = 0; } return; }
    const fermo = c.siedi && G.terra; G.siede = fermo ? G.siede + dt : 0; G.felpa = !!c.felpa; const m = Math.min(1, Math.hypot(c.x || 0, c.z || 0)), sp = fermo ? 0 : (c.felpa ? 1.6 : G.bocca ? 4.1 : 4.8) * m, l = Math.hypot(c.x || 0, c.z || 0) || 1, tx = (c.x || 0) / l * sp, tz = (c.z || 0) / l * sp, ac = G.terra ? (m > 0 ? 13 : 16) : 4.2; G.vx = damp(G.vx, tx, ac, dt); G.vz = damp(G.vz, tz, ac, dt); if (m > 0.1 && !fermo) G.yaw = dampAngle(G.yaw, Math.atan2(c.x || 0, c.z || 0), G.terra ? 13 : 6, dt);
    G.coy = G.terra ? 0.11 : Math.max(0, G.coy - dt); G.buf = c.salta ? 0.13 : Math.max(0, G.buf - dt); if (G.buf > 0 && G.coy > 0) { G.vy = 8.25; G.terra = false; G.coy = G.buf = 0; G.saltato = true; G.aria = 0; this.ev('salta'); } if (!G.terra) { G.aria += dt; if (G.saltato && !c.tieni && G.vy > 3.6) G.vy = 3.6; G.vy -= (G.vy > 0 ? 19.5 : 25) * dt; G.vy = Math.max(G.vy, -17); }
    // the rope of the bell
    if (!G.terra && this.pronta && !this.suonata && D2(G.x, G.z, ...CAMPANA) < 0.75 && G.y > 0.55 && G.y < 2.3) { this.suonata = true; this.ev('campana'); }
    let nx = G.x + G.vx * dt, nz = G.z + G.vz * dt; if (!this.lecito(nx, nz, G.y)) { if (this.lecito(nx, G.z, G.y)) nz = G.z; else if (this.lecito(G.x, nz, G.y)) nx = G.x; else { nx = G.x; nz = G.z; } } const R = 0.17, q = this.C.resolve(nx, nz, R, G.y, 0.4, null, G.terra ? 0.26 : 0.06); const urto = q.hit && D2(nx, nz, q.x, q.z) > 0.002; G.x = q.x; G.z = q.z;
    // claws: an edge within reach is as good as a stair
    if (!G.terra && m > 0.25 && G.vy < 4.6 && urto) { const ux = (c.x || 0) / l, uz = (c.z || 0) / l; for (const k of [0.32, 0.45]) { const x = G.x + ux * k, z = G.z + uz * k, h = this.C.heightAt(x, z, G.y + 0.86, 0); if (h > G.y + 0.06 && h < G.y + 0.87 && this.lecito(x, z, h) && this.testa(x, z, h)) { const w = this.C.resolve(x, z, 0.12, h, 0.4, null, 0.05); if (D2(w.x, w.z, x, z) < 0.12) { G.st = 'sale'; G.sT = 0; G.sa = [G.x, G.y, G.z]; G.sb = [x, h, z]; G.vx = G.vz = G.vy = 0; this.ev('sale'); return; } } } }
    const oy = G.y; if (!G.terra) { let ny = G.y + G.vy * dt; if (G.vy > 0) { for (const o of this.C.near(G.x, G.z, 0.4)) if (o.yMin >= oy + 0.38 && o.yMin < ny + 0.42 && (o.type === 'b' ? this.C.inBox(o, G.x, G.z, 0.05) : D2(G.x, G.z, o.x, o.z) < o.r)) { ny = oy; G.vy = 0; } } const h = this.C.heightAt(G.x, G.z, Math.max(oy, ny), 0.04); if (G.vy <= 0 && ny <= h) { const f = -G.vy; G.y = h; G.vy = 0; G.terra = true; G.saltato = false; this.ev('atterra', { f, y: h }); if (f > 9) this.rumore(G.x, G.z, 2.4); } else G.y = ny; }
    else { const h = this.C.heightAt(G.x, G.z, G.y, 0.27); if (h < G.y - 0.3) { G.terra = false; G.vy = 0; G.aria = 0; } else G.y = h; }
    G.corda = G.terra && Math.abs(G.z - CORDA.z) < 0.26 && Math.abs(G.y - cordaY(G.x)) < 0.05 && Math.abs(G.x) < CORDA.x; if (G.corda && Math.abs(c.z || 0) < 0.8 * l) { G.z = damp(G.z, CORDA.z, 9, dt); G.vz *= 0.8; }
    G.su = casaDi(G.x, G.z) && G.y < SOF ? casaDi(G.x, G.z) : null; G.nasc = NASCONDI.some(([k, u, v, r]) => { const [x, z] = k ? W(k, u, v) : [u, v]; return D2(G.x, G.z, x, z) < r && G.y < 0.3 && Math.hypot(G.vx, G.vz) < 1.8; });
    if (this.stufa(G)) { G.vy = 6; G.terra = false; G.saltato = false; this.ev('scotta'); }
    // flour under the paws
    if (this.pozza && G.terra && G.y < 0.2 && D2(G.x, G.z, this.pozza.x, this.pozza.z) < 1.15) G.farina = 30; else G.farina = Math.max(0, G.farina - dt); if (G.farina > 0 && G.terra) { G.pp = (G.pp || 0) + Math.hypot(G.vx, G.vz) * dt; if (G.pp > 0.24) { G.pp = 0; G.lato = !G.lato; const s = (G.lato ? 1 : -1) * 0.075; this.orme.push([G.x + Math.cos(G.yaw) * s, G.y, G.z - Math.sin(G.yaw) * s, G.yaw, clamp(G.farina / 12, 0.25, 1)]); if (this.orme.length > 260) this.orme.shift(); this.ev('orma'); } }
    if (c.zampa && !G.zam) this.zampata(); if (c.prendi) this.bocca(); if (c.miao && !G.miaoT) this.miagola(); if (G.siede > 0.5) G.fusa = Math.min(1, G.fusa + dt * 0.9); else G.fusa = Math.max(0, G.fusa - dt * 1.6);
    if (G.bocca) { const b = G.bocca; b.x = G.x + Math.sin(G.yaw) * 0.36; b.z = G.z + Math.cos(G.yaw) * 0.36; b.y = G.y + 0.24; b.yaw = G.yaw; if (b.id === 'gomitolo') this.srotola(G.x, G.y, G.z); }
  }
  stufa(G) { if (!G.terra || G.y < 0.8 || G.y > 1) return false; const [u, v] = CASE.gaspare.q(G.x, G.z); return Math.abs(u + 3.7) < 0.52 && Math.abs(v - 3.2) < 0.75; }
  testa(x, z, y) { for (const o of this.C.near(x, z, 0.4)) if (o.yMin > y + 0.02 && o.yMin < y + 0.36 && (o.type === 'b' ? this.C.inBox(o, x, z, 0.02) : D2(x, z, o.x, o.z) < o.r)) return false; return true; }
  srotola(x, y, z) { const f = (this.filo ||= { p: [[...this.K.gomitolo.casaP]] }), u = f.p[f.p.length - 1]; if (Math.hypot(x - u[0], y - u[1], z - u[2]) > 0.28) { f.p.push([x, y + 0.02, z]); if (f.p.length > 400) f.p.splice(1, 1); f.n = (f.n || 0) + 1; } }
  davanti(x, y, z, r, dy = 0.55, an = 1.25, vic = 0.28) { const G = this.G, d = D2(G.x, G.z, x, z); return d < r && Math.abs(y - G.y - 0.1) < dy && (d < vic || Math.abs(giusto(Math.atan2(x - G.x, z - G.z) - G.yaw)) < an) ? d : -1; }
  // what a paw would reach from here, and what the mouth
  mira() {
    let m = null, b = 9; const G = this.G, p = (d, q) => { if (d >= 0 && d < b) { b = d; m = q; } }; if (G.st !== 'libero') return null; if (!this.fatti.tovaglia) MOLL.forEach((x, i) => { if (this.moll[i]) p(this.davanti(x, cordaY(x), CORDA.z, 0.8, 0.6, 1.6), { t: 'molletta', i, x, y: cordaY(x), z: CORDA.z }); }); if (!this.musica) { const [x, z] = W('ubaldo', -1.4, 0.75); p(this.davanti(x, 1.0, z, 0.95, 0.75, 1.7), { t: 'grammofono', x, y: 1.1, z }); } const L = this.K.lettera; if (L.chiusa) p(this.davanti(L.x, 0, L.z, 0.95, 0.4, 1.3), { t: 'sotto', x: L.x, y: 0.05, z: L.z });
    for (const q of this.cose) { if (q.st === 'rotto' || q.st === 'bocca' || q.chiusa || q.fermo) continue; p(this.davanti(q.x, q.y, q.z, 0.78 + q.r, 0.5), { t: 'cosa', q, x: q.x, y: q.y + q.r, z: q.z }); } return m;
  }
  miraBocca() { const G = this.G; if (G.bocca || G.st !== 'libero') return null; let m = null, b = 9; for (const q of this.cose) { if (!q.porta || q.st === 'rotto' || q.chiusa || q.fermo) continue; const d = this.davanti(q.x, q.y, q.z, 0.85, 0.5, 1.6, 0.62); if (d >= 0 && d - (q.casa && 'gomitolo pesce occhiali lettera'.includes(q.id) ? 0.4 : 0) < b) { b = d; m = q; } } return m; }
  zampata() {
    const G = this.G, m = this.mira(); G.zam = 0.34; this.ev('zampa'); if (!m) return; if (m.x !== undefined) G.yaw = Math.atan2(m.x - G.x, m.z - G.z);
    if (m.t === 'molletta') { this.moll[m.i] = 0; this.ev('molletta', m); if (!this.moll[0] && !this.moll[1]) this.fatto('tovaglia'); } else if (m.t === 'grammofono') { this.musica = true; this.ev('musica'); this.fatto('grammofono'); } else if (m.t === 'sotto') { const L = this.K.lettera; L.chiusa = false; const [x, z] = W('ubaldo', 3.05, 5.0); L.x = x; L.z = z; L.y = 0; this.ev('fruga', L); }
    else { const q = m.q, a = Math.atan2(q.x - G.x, q.z - G.z); q.st = 'cade'; q.tocco = this.t; q.vx = Math.sin(a) * 3.1; q.vz = Math.cos(a) * 3.1; q.vy = 1.3; if (q.id === 'pepe' && !this.fatti.pepe) { const P = this.pent; q.vx = (P.x - q.x) * 2.6; q.vz = (P.z - q.z) * 2.6; q.vy = 1.2; } if (q.id === 'farina') { const [x, z] = W('gaspare', 0.7, 6.0); q.vx = (x - q.x) * 1.9; q.vz = (z - q.z) * 1.9; q.vy = 1; } this.ev('tocca', q); }
  }
  bocca() { const G = this.G; if (G.bocca) { const b = G.bocca; G.bocca = null; b.st = 'cade'; b.vx = G.vx * 0.4; b.vz = G.vz * 0.4; b.vy = 0; b.y = G.y + 0.14; if (G.y > 0.3) b.vx = b.vz = 0; if (G.y > 0.3 && this.C.heightAt(b.x + Math.sin(G.yaw) * 0.16, b.z + Math.cos(G.yaw) * 0.16, G.y + 0.1, 0) < G.y - 0.12) { b.x = G.x + Math.sin(G.yaw) * 0.05; b.z = G.z + Math.cos(G.yaw) * 0.05; b.vx = b.vz = 0; } { const q = this.C.resolve(b.x, b.z, b.r * 0.6, b.y, 0.1, null, 0.05); b.x = q.x; b.z = q.z; } b.lasciato = this.t; this.ev('lascia', b); return; } const m = this.miraBocca(); if (m) { G.bocca = m; m.st = 'bocca'; if (D2(G.x, G.z, m.x, m.z) > 0.05) G.yaw = Math.atan2(m.x - G.x, m.z - G.z); if (m.id === 'gomitolo' && !this.filo) this.srotola(m.x, m.y, m.z); this.ev('prende', m); } }
  miagola() { const G = this.G; G.miaoT = 0.7; this.ev('miao'); this.rumore(G.x, G.z, 8.5, 'miao'); for (const [id, nome, x, z, y] of GATTI) if (!this.saluti[id] && Math.hypot(x - G.x, z - G.z, y - G.y) < 2.6) { this.saluti[id] = 1; this.ev('saluto', { id, nome, x, y, z }); } }
  // ---------------------------------------------------------------- things
  oggetti(dt) {
    const G = this.G; for (const q of this.cose) {
      if (q.st === 'posa' && !q.chiusa && !q.fermo && G.st === 'libero' && Math.abs(q.y - G.y) < 0.3) { const d = D2(q.x, q.z, G.x, G.z), v = Math.hypot(G.vx, G.vz); if (d < q.r + 0.15 && v > 1.9 && G.y > 0.3) { q.st = 'cade'; q.vx = (q.x - G.x) / (d || 1) * v * 0.45; q.vz = (q.z - G.z) / (d || 1) * v * 0.45; q.vy = 0.2; q.tocco = this.t; } }
      if (q.st !== 'cade') continue; const P = this.pent; q.vy -= 17 * dt; let nx = q.x + q.vx * dt, nz = q.z + q.vz * dt, ny = q.y + q.vy * dt; if (q.id === 'pepe' && !this.fatti.pepe && D2(nx, nz, P.x, P.z) < P.r && ny < P.y + 0.05) { q.st = 'rotto'; q.dentro = true; this.ev('pepe', q); this.fatto('pepe'); continue; }
      const w = this.C.resolve(nx, nz, Math.min(q.r, 0.16), q.y, q.r, null, 0.05); if (D2(w.x, w.z, nx, nz) > 0.002) { q.vx *= -0.25; q.vz *= -0.25; } nx = w.x; nz = w.z; if (!this.lecito(nx, nz, q.y)) { nx = q.x; nz = q.z; q.vx = q.vz = 0; } const h = this.C.heightAt(nx, nz, Math.max(q.y, ny), 0.05); q.x = nx; q.z = nz; q.rot += Math.hypot(q.vx, q.vz) * dt / q.r;
      if (ny <= h) { const f = -q.vy; q.y = h; if (f > 2.6) { this.rumore(q.x, q.z, q.frag ? 8 : q.id === 'farina' ? 7 : 4.5); if (q.id === 'farina') { q.st = 'rotto'; this.pozza = { x: q.x, z: q.z, t: 0 }; this.ev('sbuffo', q); continue; } if (q.frag && f > 3.4) { q.st = 'rotto'; this.rotti++; this.ev('rompe', q); continue; } this.ev('tonfo', { ...q, f }); } q.vy = f > 1.2 ? f * (q.k === 'gomitolo' ? 0.4 : 0.22) : 0; const a = q.k === 'gomitolo' ? 1.6 : 7; q.vx = damp(q.vx, 0, a, dt); q.vz = damp(q.vz, 0, a, dt); if (!q.vy && Math.hypot(q.vx, q.vz) < 0.12) { q.st = 'posa'; q.vx = q.vz = q.vy = 0; } } else q.y = ny;
      if (q.id === 'gomitolo') this.srotola(q.x, q.y, q.z);
    }
  }
  torna(q) { q.st = 'posa'; [q.x, q.y, q.z] = q.casaP; q.vx = q.vy = q.vz = 0; if (q.id === 'gomitolo') this.filo = null; this.ev('riposto', q); }

  // ---------------------------------------------------------------- the three
  rumore(x, z, r, k = 'colpo') { this.ev('rumore', { x, z, r, k }); for (const c of CHI) { const v = this.V[c], d = D2(v.x, v.z, x, z), muro = casaDi(x, z) === casaDi(v.x, v.z) ? 0 : 1.6; if (d + muro > r) continue; if (v.st === 'dorme') { if (d < r * (k === 'miao' ? 0.55 : 0.8)) { v.sveglio = 16; v.st = 'sente'; v.sx = x; v.sz = z; v.t2 = 0; v.fase = 0; this.dice(v, 'Mh? ...Chi è?'); } } else if (v.st === 'casa' || v.st === 'sente') { if (v.st === 'casa') this.dice(v, k === 'miao' ? (v.id === 'gaspare' ? 'Micio? Dove sei?' : 'C\'è un gatto?') : 'Che cos\'è stato?'); v.st = 'sente'; v.sx = x; v.sz = z; v.t2 = 0; v.fase = 0; } } }
  dice(v, t, s) { v.dice = t; v.diceT = s || 1.4 + t.length * 0.045; this.ev('dice', { v, t }); }
  vede(v) { const G = this.G; if (G.nasc || G.st === 'scena') return 0; const d = Math.hypot(G.x - v.x, G.z - v.z), dd = Math.hypot(d, G.y + 0.2 - 1.5); if (dd > 8.5) return 0; const a = Math.abs(giusto(Math.atan2(G.x - v.x, G.z - v.z) - v.yaw)); if (a > (d < 1.1 ? 2.2 : 1.12)) return 0; const f = (o) => o.vista !== false && o.enabled && !o.sedia && !(o.porta && this.porte[v.casa].a > 0.6); for (const h of [0.34, 0.14]) { const t = this.C.raycast(v.x, 1.5, v.z, G.x, G.y + h, G.z, f); if (!(t < 0.985)) return 1 - dd / 9.5; } return 0; }
  mio(v) { const G = this.G; return G.su === v.casa || (G.bocca && G.bocca.casa === v.casa); }
  vicini(dt) {
    const G = this.G; for (const c of CHI) {
      const v = this.V[c]; v.diceT = Math.max(0, v.diceT - dt); if (!v.diceT) v.dice = null; v.umore = Math.max(0, v.umore - dt); v.bada = Math.max(0, v.bada - dt); v.sazio = Math.max(0, v.sazio - dt); if (v.st === 'copione') continue;
      if (v.st === 'dorme') { v.sp = 0; v.att = 0; v.gesto = 'dorme'; continue; } const vis = this.vede(v); v.vis = vis; const lento = G.felpa ? 0.32 : Math.hypot(G.vx, G.vz) < 0.4 ? 0.55 : 1.15; if (vis && G.st !== 'preso') v.att = Math.min(1.25, v.att + dt * vis * 1.7 * lento * (G.bocca && G.bocca.casa === c ? 1.6 : 1)); else v.att = Math.max(0, v.att - dt * 0.35); if (vis) { v.ux = G.x; v.uz = G.z; }
      const arr = v.att >= 1 && this.mio(v) && !v.bada && (!v.umore || G.bocca?.casa === c) && G.st !== 'preso' && G.st !== 'scena';
      if (v.st === 'casa' || v.st === 'sente') {
        if (this.sulCucito() && c === 'ada') { v.sp = 0; v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 6, dt); v.gesto = 'guarda'; if (!v.sosp) { v.sosp = 1; this.dice(v, 'No. No, no, no. Proprio <b>lì</b>?'); } continue; }
        if (arr) { v.st = 'caccia'; v.t2 = 0; v.susto = 0.55; v.perso = 0; v.alto = 0; v.gesto = null; this.presi0 = this.t; this.dice(v, G.bocca?.casa === c ? { ada: 'Quello è mio!', gaspare: 'La mia orata! <b>Ladro!</b>', ubaldo: 'Ehi! Quello mi serve!' }[c] : ['Fuori di qui!', 'Sciò! Sciò!', 'Un gatto! In casa mia!'][Math.floor(this.r() * 3)]); this.ev('visto', v); continue; }
        if (v.att > 0.4 && vis && v.st === 'casa') { v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 3, dt); if (!this.mio(v) && v.att >= 1 && !v.sal) { v.sal = this.t; this.dice(v, { ada: 'Ciao, bestiola.', gaspare: 'Da qui non entri, eh.', ubaldo: 'Buonasera a te.' }[c]); } }
      }
      if (v.st === 'casa') this.routine(v, dt); else if (v.st === 'sente') this.ascolta(v, dt); else if (v.st === 'caccia') this.caccia(v, dt); else if (v.st === 'porta') this.porta(v, dt); else if (v.st === 'coccola') { v.sp = 0; v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 6, dt); v.gesto = 'accarezza'; v.t2 += dt; if (v.t2 > 3.2) { v.st = 'casa'; v.umore = 14; v.sazio = 34; v.att = 0; v.t = 1; } }
    }
  }
  routine(v, dt) {
    if (v.id === 'ubaldo') { v.sveglio -= dt; if (v.sveglio <= 0) { const [x, z] = W(v.casa, LETTO[0] + 0.0, LETTO[1] + 1.0); if (v.seduto || this.cammina(v, x, z, 1.25, dt, 0.3)) { v.seduto = false; const [a, b] = W(v.casa, LETTO[0], LETTO[1]), [e, f] = W(v.casa, LETTO[2], LETTO[3]); v.x = a; v.z = b; v.yaw = Math.atan2(e - a, f - b); v.st = 'dorme'; v.sp = 0; this.dice(v, 'Ronf...', 1.6); } else v.gesto = null; return; } }
    const P = POSTI[v.id], p = P[v.i % P.length], [x, z] = W(v.casa, p[0], p[1]); if (D2(v.x, v.z, x, z) > 0.16 && !v.li) { v.gesto = null; if (!this.cammina(v, x, z, 1.35, dt)) return; } v.li = true; v.sp = 0; const [a, b] = W(v.casa, p[2], p[3]); if (!(v.att > 0.4 && v.vis)) v.yaw = dampAngle(v.yaw, Math.atan2(a - x, b - z), 6, dt); v.gesto = p[4]; v.t -= dt; if (v.t <= 0) { v.i++; v.li = false; v.t = P[v.i % P.length][5] * (0.8 + this.r() * 0.5); }
  }
  fuoriDa(v) { const [u, w] = CASE[v.casa].q(v.x, v.z); void u; return w < 0; }
  ascolta(v, dt) { v.li = false; v.gesto = null; const f = v.fase; if (!f) { const lim = casaDi(v.sx, v.sz); let x = v.sx, z = v.sz; if (lim && lim !== v.casa) { const [a, b] = W(v.casa, 2.2, -1.6); x = a; z = b; } const [q, w] = [x, z], p = this.umano(q, w); v.t2 += dt; if (this.cammina(v, p.x, p.z, 1.75, dt, 0.85) || v.t2 > 9) { v.fase = 1; v.t2 = 0; } } else { v.sp = 0; v.t2 += dt; v.gesto = 'cerca'; v.yaw += Math.sin(v.t2 * 1.7) * dt * 1.5; if (v.t2 > 3.4) { v.st = 'casa'; v.t = 2; if (v.id !== 'ubaldo') this.dice(v, ['Mah. Il vento.', 'Niente. Come sempre.', 'Mi pareva.'][Math.floor(this.r() * 3)]); } } }
  caccia(v, dt) {
    const G = this.G; v.gesto = null; v.li = false; v.t2 += dt; if (v.susto > 0) { v.susto -= dt; v.sp = 0; v.gesto = 'sobbalza'; v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 9, dt); return; } if (v.vis) v.perso = 0; else v.perso += dt; const x = v.ux ?? G.x, z = v.uz ?? G.z, d = D2(v.x, v.z, G.x, G.z), su = G.y > 1.72; if (!this.mio(v) && v.t2 > 0.6 && D2(v.x, v.z, G.x, G.z) > 1.4) v.perso += dt * 0.8;
    if (v.perso > 3.2 || G.nasc && v.perso > 0.9) { v.st = 'sente'; v.sx = x; v.sz = z; v.fase = 1; v.t2 = 0; v.att = 0; this.dice(v, G.nasc ? 'Dov\'è finito?' : ['E non farti più vedere!', 'Via, via!'][Math.floor(this.r() * 2)]); this.ev('perso', v); return; }
    // the eyes. Nobody resists the eyes, the first time
    if (G.siede > 0.5 && !G.bocca && d < 2.6 && v.vis && !v.sazio) { v.sp = 0; v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 8, dt); v.gesto = 'guarda'; if (G.fusa > 0.8) { v.st = 'coccola'; v.t2 = 0; v.att = 0; this.dice(v, { ada: 'Oh. Ma che <b>occhi</b>.', gaspare: 'No. Non guardarmi così. ...E va bene.', ubaldo: 'Fai anche il motorino. Ma senti.' }[v.id], 3); this.ev('coccola', v); } return; }
    if (su && d < 1.7 && v.vis) { v.sp = 0; v.yaw = dampAngle(v.yaw, Math.atan2(G.x - v.x, G.z - v.z), 8, dt); v.gesto = 'pugno'; v.alto += dt; if (v.alto > 1 && !v.detA) { v.detA = 1; this.dice(v, 'Prima o poi <b>scendi</b>!'); } if (v.alto > 5.5) { v.st = 'casa'; v.t = 2; v.att = 0; v.bada = 5; v.detA = 0; this.dice(v, 'Ho la zuppa... ho da fare, io.'); this.ev('perso', v); } return; }
    const w = this.umano(x, z); this.cammina(v, w.x, w.z, G.siede ? 1.9 : 3.25, dt, 0.3); if (v.t2 > 22) v.perso += dt * 2; if (d < (G.y > 0.35 ? 1.3 : 0.78) && !su && v.vis && G.st === 'libero' && G.y < 1.5) { v.presa = (v.presa || 0) + dt; if (v.presa > 0.16) this.preso(v); } else v.presa = 0;
  }
  preso(v) { const G = this.G; if (G.bocca) { const b = G.bocca; G.bocca = null; b.st = 'posa'; b.x = v.x; b.z = v.z; b.y = 0; v.rip = b; } G.st = 'preso'; G.da = v; G.svincola = 0; G.vx = G.vy = G.vz = 0; G.terra = true; G.siede = 0; v.st = 'porta'; v.via = null; v.presa = 0; this.vite--; this.presi++; this.dice(v, { ada: 'Ti ho preso, furfante.', gaspare: 'Preso! Adesso <b>fuori</b>.', ubaldo: 'Su, su. A casa tua.' }[v.id]); this.ev('preso', v); if (this.vite <= 0) this.ev('finite'); }
  porta(v, dt) { const G = this.G, [x, z] = W(v.casa, 2.2, -1.5); v.gesto = 'tiene'; const f = this.cammina(v, x, z, 2.5, dt, 0.25); if (G.st === 'preso') { G.x = v.x + Math.sin(v.yaw) * 0.42; G.z = v.z + Math.cos(v.yaw) * 0.42; G.y = 0.78; G.yaw = v.yaw + PI / 2; } if (f || G.st !== 'preso') this.libera(false); }
  libera(da) { const G = this.G, v = G.da; if (!v) return; G.st = 'libero'; G.da = null; G.terra = false; G.vy = da ? 3 : 0; const a = v.yaw; G.x = v.x + Math.sin(a) * 0.6; G.z = v.z + Math.cos(a) * 0.6; { const q = this.C.resolve(G.x, G.z, 0.18, G.y, 0.4); G.x = q.x; G.z = q.z; } G.yaw = a; G.vx = Math.sin(a) * (da ? 3 : 1); G.vz = Math.cos(a) * (da ? 3 : 1); v.st = 'casa'; v.t = 1.5; v.att = 0; v.bada = da ? 1.6 : 4; v.li = false; if (v.rip) { this.torna(v.rip); v.rip = null; } this.dice(v, da ? 'Ahi! Sguscia come un\'anguilla!' : 'E <b>restaci</b>.'); this.ev('libero', { da }); }
  porteT(dt) { for (const c of CHI) { const P = this.porte[c], [x, z] = W(c, 2.2, 0); let on = P.tieni; for (const k of CHI) { const v = this.V[k]; if (D2(v.x, v.z, x, z) < 1.15) on = 1; } const o = P.a; P.a = damp(P.a, on ? 1 : 0, on ? 9 : 4, dt); if (o < 0.12 && P.a >= 0.12) this.ev('porta', { c, x, z }); const op = P.a > 0.3; for (const b of P.box) b.enabled = !op; } }

  // ---------------------------------------------------------------- the nine
  sulCucito() { const G = this.G; if (this.fatti.cucito || G.siede < 0.25 || G.st !== 'libero') return false; const [u, v] = CASE.ada.q(G.x, G.z); return Math.abs(u + 1.45) < 1.3 && Math.abs(v - 1.12) < 0.55 && G.y > 0.8 && G.y < 1; }
  controlla(dt) {
    const K = this.K, G = this.G, F = this.fatti, posa = (q) => q.st === 'posa' && q.lasciato, vic = (q, x, z, r) => D2(q.x, q.z, x, z) < r; if (this.pozza) this.pozza.t += dt; if (this.profumo) this.profumo += dt;
    if (!F.gomitolo && K.gomitolo.st !== 'rotto') { const [x, z] = W('gaspare', 2.2, -0.9), q = K.gomitolo; if (vic(q, x, z, 1.5) && q.y < 0.5 && q.st === 'posa' && q.lasciato) this.fatto('gomitolo'); }
    if (!F.pesce && posa(K.pesce) && vic(K.pesce, ...TAV, 1.35) && K.pesce.y > 0.7) this.fatto('pesce'); if (!F.occhiali && posa(K.occhiali)) { const [x, z] = W('ada', -1.45, 1.12); if (vic(K.occhiali, x, z, 1.35) && K.occhiali.y > 0.7) this.fatto('occhiali'); } if (!F.lettera && posa(K.lettera)) { const [x, z] = W('gaspare', 2.75, 5.2); if (vic(K.lettera, x, z, 0.95) && K.lettera.y > 0.7) this.fatto('lettera'); }
    if (!F.farina && G.farina > 0 && G.terra) { const [x, z] = W('ubaldo', 2.2, -0.9); if (D2(G.x, G.z, x, z) < 1.25 && G.y < 0.4) this.fatto('farina'); } if (this.sulCucito()) { this.cuc = (this.cuc || 0) + dt; if (this.cuc > 3.2 && this.V.ada.st !== 'copione') this.fatto('cucito'); } else { this.cuc = 0; if (this.V.ada.sosp) this.V.ada.sosp = 0; }
    if (!this.pronta && Object.keys(F).length === 9 && (this.gara || (!this.scena && !this.regia.length))) { this.pronta = true; this.ev('pronta'); }
  }
  fatto(id) { if (this.fatti[id]) return; this.fatti[id] = Math.max(0.01, this.t); for (const k of ['gomitolo', 'pesce', 'occhiali', 'lettera']) if (k === id) this.K[k].fermo = true; this.ev('fatto', { id, n: Object.keys(this.fatti).length }); this.regia.push(id); }
  // every mischief has its small consequence, and somebody who opens a door
  regista(dt) {
    if (!this.scena) { if (!this.regia.length) return; const id = this.regia[0], S = SCENE[id], at = new Set(S.map((q) => q.a).filter(Boolean)); for (const a of at) { const s = this.V[a].st; if (s === 'porta' || s === 'caccia' || s === 'coccola') return; } this.regia.shift(); this.scena = { id, i: 0, t: 0, S, at }; for (const a of at) { const v = this.V[a]; v.era = v.st; v.st = 'copione'; v.att = 0; v.via = null; v.gesto = null; v.li = false; v.sp = 0; if (v.era === 'dorme') { const [x, z] = W(a, LETTO[0] + 0.1, LETTO[1] + 1.0); if (S.some((q) => q.a === a && q.va)) { v.x = x; v.z = z; } else v.gesto = 'dorme'; } } this.ev('scena', { id }); }
    const s = this.scena, q = s.S[s.i]; s.t += dt; for (const a of s.at) { const v = this.V[a]; if (v.inv) { const [x, z, sp] = v.inv; if (this.cammina(v, x, z, sp, dt)) v.inv = null; } } if (!q) { for (const a of s.at) { const v = this.V[a]; v.st = 'casa'; v.gesto = null; v.t = 1.5; v.bada = 2; v.sveglio = a === 'ubaldo' ? (v.era === 'dorme' && !s.S.some((w) => w.a === a && w.va) ? -1 : 5) : 0; if (a === 'ubaldo' && v.sveglio < 0) v.st = 'dorme'; v.li = false; } this.scena = null; this.ev('scenafine', { id: s.id }); return; }
    const v = q.a ? this.V[q.a] : null; let ok = false; if (q.va) { const [x, z] = typeof q.va[0] === 'string' ? W(...q.va) : q.va; if (q.n) { v.inv = [x, z, q.sp || 1.7]; ok = true; } else ok = this.cammina(v, x, z, q.sp || 1.7, dt) || s.t > 16; if (ok && !q.n) v.sp = 0; } else if (q.dice) { if (!s.det) { s.det = 1; this.dice(v, q.dice, q.t); } ok = s.t > (q.t || 1.4 + q.dice.length * 0.045); } else if (q.gira) { const [x, z] = typeof q.gira[0] === 'string' ? W(...q.gira) : q.gira; v.sp = 0; v.yaw = dampAngle(v.yaw, Math.atan2(x - v.x, z - v.z), 8, dt); ok = s.t > 0.5; } else if (q.gesto !== undefined) { v.gesto = q.gesto; v.sp = 0; ok = s.t > (q.t || 0); } else if (q.fa) { q.fa(this); ok = true; } else ok = s.t > (q.t || 0.5); if (ok) { s.i++; s.t = 0; s.det = 0; }
  }
}
const a = 'ada', g = 'gaspare', u = 'ubaldo';
const SCENE = {
  tovaglia: [{ a, va: [a, -1.4, 0.0 + 1.95] }, { a, gira: [a, -1.4, -5] }, { a, dice: 'La tovaglia buona! Per terra...' }, { a, dice: '...No. Sul <b>tavolo</b>. Guarda un po\'.' }, { a, dice: 'Be\'. Lì ci stava bene.' }],
  gomitolo: [{ a, dice: 'Il mio filo... dove va, il mio filo?' }, { a, va: [a, 2.2, -1.2], sp: 2 }, { a: g, va: [g, 1.75, 0.95], n: 1 }, { a, va: [g, 2.2, -1.75], sp: 2, tira: 1 }, { a, gira: [g, 2.2, 1] }, { a: g, va: [g, 2.2, -0.55] }, { a: g, gira: [g, 2.2, -3] }, { a: g, dice: 'Ada.' }, { a, dice: 'Gaspare. Il mio filo è... arrivato fin qui.' }, { a: g, dice: 'Da solo?' }, { a, dice: '...Da solo.' }, { fa: (n) => { n.filo = null; n.K.gomitolo.st = 'rotto'; n.K.gomitolo.dentro = true; } }, { a: g, va: [g, 0.4, 3.6], n: 1 }, { a, va: [a, 2.2, 1.1] }],
  cucito: [{ a, gira: [a, -1.45, 1.0] }, { a, dice: 'Sono le undici, e io cucio. Ho capito. <b>Smetto.</b>' }, { a, gesto: 'accarezza', t: 2.4 }, { a, dice: 'Che poi non lo so nemmeno, per chi lo cucio, questo vestito.' }],
  pesce: [{ a: g, va: [g, 0.1, 6.3] }, { a: g, gira: [g, 0.1, 9] }, { a: g, gesto: 'cerca', t: 1.4 }, { a: g, dice: 'E l\'orata? Era <b>qui</b>.' }, { a: g, dice: 'Tanto era troppa. Ne compro sempre per tre. Chissà perché.' }],
  pepe: [{ a: g, va: [g, -2.75, 3.2] }, { a: g, gira: [g, -5, 3.2] }, { a: g, dice: 'Ma che... <b>E... e...</b>', t: 1.6 }, { a: g, gesto: 'starnuto', t: 0.6 }, { a: g, dice: '<b>ECCIÙ!</b>', t: 1 }, { a: g, dice: 'Aria! Aprite tutto!' }, { a: g, va: [g, 1.5, 1.15], sp: 2.6 }, { fa: (n) => { n.porte.gaspare.tieni = 1; n.profumo = 0.01; n.ev('profumo'); } }, { a: g, dice: 'Ecco. Così la sentono anche gli altri. ...Pazienza.' }],
  farina: [{ a: g, dice: 'La farina! E queste cosa sono, <b>zampe</b>?' }, { a: g, va: [g, 2.2, -1.4], sp: 2.2 }, { a: u, va: [u, 1.75, 0.95], n: 1 }, { a: g, va: [u, 2.2, -1.75], sp: 2.2 }, { a: g, gira: [u, 2.2, 1] }, { a: u, va: [u, 2.2, -0.55] }, { a: u, gira: [u, 2.2, -3] }, { a: g, dice: 'Farina.' }, { a: u, dice: 'Vedo.' }, { a: g, dice: 'Arriva da me fino a te.' }, { a: u, dice: 'Vent\'anni che non arrivava niente, da te fino a me.' }, { a: g, dice: '...Buonanotte, Ubaldo.' }, { a: u, va: [u, 0.4, 3.6], n: 1 }, { a: g, va: [g, 2.2, 1.1] }],
  grammofono: [{ a: u, va: [u, -0.9, 1.75] }, { a: u, gira: [u, -1.4, 0] }, { a: u, dice: 'Questo valzer...' }, { a: u, dice: 'Lo mettevamo la domenica. Con la finestra <b>aperta</b>.' }, { a: u, dice: 'Lasciamolo andare. Non lo sente nessuno.' }],
  occhiali: [{ a, va: [a, -1.2, 2.3] }, { a, gira: [a, -1.2, 0] }, { a, dice: 'Questi sono gli occhiali di Ubaldo. Sul <b>mio</b> tavolo.' }, { a, dice: 'Senza, non trova nemmeno la porta. Bisognerà... riportarglieli.' }],
  lettera: [{ a: g, va: [g, 1.75, 5.2] }, { a: g, gira: [g, 5, 5.2] }, { a: g, dice: 'Una lettera? La scrittura di Ubaldo. Vent\'anni fa...' }, { a: g, dice: '«Avevo torto io. <b>Sparecchio io, per sempre.</b> Venite a cena.»', t: 4.5 }, { a: g, dice: 'Non l\'ha mai spedita. Testone.' }],
};
export { SCENE, POSTI, W, D2, giusto };
