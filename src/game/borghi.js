// Six towns under a rain that has stopped in mid air. The same lines build what the arrow hits and what the eye sees.
import { Solidi } from './frecciarule.js';
const S = Math.sin, K = Math.cos, PI = Math.PI;
export class Borgo {
  constructor() { this.S = new Solidi(); this.parti = []; this.lumi = []; this.corde = []; this.anelli = []; this.acque = []; this.venti = []; this.gira = []; this.S.box(0, -1, 0, 70, 1, 70, { m: 'terra' }); }
  segna(k, o, s) { const q = { k, ...o, s }; this.parti.push(q); return q; }
  // a block of stone, wood, anything; visible as it is
  pietra(x, y, z, hx, hy, hz, { a = 0, b = 0, c = 0, m = 'muro', col = 0, k = 'pietra' } = {}) { return this.segna(k, { x, y, z, hx, hy, hz, a, b, c, m, col }, this.S.box(x, y, z, hx, hy, hz, { a, b, c, m })); }
  // body and gabled roof, ridge along its own x
  casa(x, z, w, d, h, { a = 0, t = 1.6, col = 0, y = 0, fin = 1 } = {}) {
    const s = this.S.box(x, y + h / 2, z, w / 2, h / 2, d / 2, { a }); if (t > 0) { const g = 0.25, l = d / 2 + g, n = Math.hypot(t, l), ca = K(a), sa = S(a), R = (lx, lz) => [lx * ca + lz * sa, -lx * sa + lz * ca], P = []; for (const q of [1, -1]) { const [nx, nz] = R(0, q * t / n); P.push([nx, l / n, nz, (l / n) * t / 2]); const [ex, ez] = R(q, 0); P.push([ex, 0, ez, w / 2 + g]); } P.push([0, -1, 0, t / 2]); const ex = Math.abs(ca) * (w / 2 + g) + Math.abs(sa) * l, ez = Math.abs(sa) * (w / 2 + g) + Math.abs(ca) * l; this.S.piani(x, y + h + t / 2, z, P, [ex, t / 2, ez], 'tetto'); }
    return this.segna('casa', { x, y, z, w, d, h, a, t, col, fin }, s);
  }
  torre(x, z, r, h, { col = 1, t = 3, y = 0 } = {}) { this.S.cil(x, y, y + h, z, r); if (t) for (let i = 0; i < 4; i++) this.S.cil(x, y + h + t * i / 4, y + h + t * (i + 1) / 4, z, (r + 0.3) * (1 - i / 4) * 0.95, 'tetto'); return this.segna('torre', { x, y, z, r, h, t, col }); }
  // a wall with a hole: l, r from its middle, lo and hi from the ground
  muro(x, z, w, h, { a = 0, sp = 0.35, buco = null, y = 0, col = 2 } = {}) {
    const P = (lx, cy, hx, hy) => hx > 0.01 && hy > 0.01 && this.S.box(x + lx * K(a), y + cy, z - lx * S(a), hx, hy, sp, { a }); if (!buco) P(0, h / 2, w / 2, h / 2); else { const [l, r, lo, hi] = buco; P((-w / 2 + l) / 2, h / 2, (l + w / 2) / 2, h / 2); P((w / 2 + r) / 2, h / 2, (w / 2 - r) / 2, h / 2); P((l + r) / 2, lo / 2, (r - l) / 2, lo / 2); P((l + r) / 2, (hi + h) / 2, (r - l) / 2, (h - hi) / 2); }
    return this.segna('muro', { x, y, z, w, h, a, sp, buco, col });
  }
  campana(x, y, z, r = 0.9) { return this.segna('campana', { x, y, z, r }, this.S.palla(x, y, z, r, 'metallo')); }
  lastra(x, y, z, hx, hy, { a = 0, b = 0 } = {}) { return this.segna('lastra', { x, y, z, hx, hy, a, b }, this.S.box(x, y, z, hx, hy, 0.08, { a, b, m: 'metallo' })); }
  vetro(x, y, z, hx, hy, a = 0) { return this.segna('vetro', { x, y, z, hx, hy, a }, this.S.box(x, y, z, hx, hy, 0.05, { a, m: 'vetro' })); }
  lume(x, y, z, k = 'palo', o = {}) { this.lumi.push({ x, y, z, k, ...o }); return this.lumi.length - 1; }
  pelo(x, y, z, n, r = 0.55) { const l = Math.hypot(...n); this.anelli.push({ x, y, z, n: n.map((v) => v / l), r }); }
  // cloth held up by one rope: cut it and the way is open
  tenda(x, y, z, hx, hy, { a = 0, b = 0, da, al, col = 0 }) { const s = this.S.box(x, y, z, hx, hy, 0.1, { a, b, m: 'tela' }), v = this.segna('tenda', { x, y, z, hx, hy, a, b, col }, s); const c = { a: da, b: al, giu: 0.15, v, fa: () => { s.on = false; }, disfa: () => { s.on = true; } }; this.corde.push(c); return c; }
  bucato(a, b, giu = 0.5, panni = 5) { this.corde.push({ a, b, giu, panni }); }
  // arms of a mill: n blades turning in the plane that faces a
  pale(x, y, z, r, { a = 0, n = 4, w = 0.5, v = 0.5 } = {}) { const L = []; for (let i = 0; i < n; i++) { const s = this.S.box(x, y, z, w, r * 0.42, 0.07, { m: 'legno' }); s.e = [r + 0.6, r + 0.6, r + 0.6]; L.push(s); } const q = this.segna('pale', { x, y, z, r, a, n, w, v, L, ang: 0 }); this.gira.push(q); return q; }
  muovi(t) { for (const q of this.gira) { q.ang = t * q.v; const ca = K(q.a), sa = S(q.a); for (let i = 0; i < q.n; i++) { const c = q.ang + i * PI * 2 / q.n, s = q.L[i], X = [K(c) * ca, S(c), -K(c) * sa], Y = [-S(c) * ca, K(c), S(c) * sa]; s.A = [X, Y, [sa, 0, ca]]; const m = q.r * 0.56; s.x = q.x + Y[0] * m; s.y = q.y + Y[1] * m; s.z = q.z + Y[2] * m; } } }
  // moving boxes must be found from everywhere they can go: lay them once, wide, around the hub
  chiudi() { for (const q of this.gira) for (const s of q.L) { s.x = q.x; s.y = q.y; s.z = q.z; } this.S.chiudi(); this.muovi(0); return this; }
}
// the same town seen in a puddle: left is right
function specchia(B) {
  const n = (v) => (v = [...v], (v[0] = -v[0]), v); for (const s of B.S.L) { s.x = -s.x; if (s.A) s.A = s.A.map(n); if (s.P) s.P = s.P.map(n); } for (const q of B.parti) { q.x = -q.x; if (q.a) q.a = -q.a; if (q.c) q.c = -q.c; if (q.v) q.v = -q.v; if (q.buco) q.buco = [-q.buco[1], -q.buco[0], q.buco[2], q.buco[3]]; } for (const l of B.lumi) { l.x = -l.x; if (l.a) l.a = -l.a; } for (const c of B.corde) { c.a = n(c.a); c.b = n(c.b); } for (const r of B.anelli) { r.x = -r.x; r.n = n(r.n); } B.da = { p: n(B.da.p), d: n(B.da.d) }; return B;
}
const mondo = (o, f) => ({ ...o, fa(sp) { const B = new Borgo(); B.da = o.da; B.fiamma = o.fiamma; B.piega = o.piega; f(B); return sp ? specchia(B) : B; } });
export const allo = (T, ora) => ({ ...T, ora, fa: () => T.fa(1) });
export const BORGHI = [
  mondo({ id: 'pozzo', nome: 'Piazza del Pozzo', sub: 'Tira, poi guidala con gli occhi', da: { p: [0, 2.6, 17], d: [0, 0, -1] }, fiamma: 54, piega: 3, ora: 0 }, (B) => {
    B.casa(-11, 9, 6, 6, 4.6, { a: PI / 2, col: 0 }); B.casa(-12, 0, 7, 6, 5.8, { a: PI / 2, col: 1, t: 2 }); B.casa(-11, -10, 6, 7, 4.4, { col: 2 }); B.casa(11, 8, 7, 6, 5.4, { a: PI / 2, col: 3 }); B.casa(12, -1, 6, 6, 4.2, { a: PI / 2, col: 4 }); B.casa(10.5, -10, 7, 6, 6, { col: 0, t: 2.2 }); B.casa(0, -15, 9, 5, 5, { col: 1, t: 2.4 });
    B.S.cil(0, 0, 1.1, -2, 1.5); B.segna('pozzo', { x: 0, y: 0, z: -2, r: 1.5 }); B.muro(-3.9, -11, 5, 3.4, { buco: [-1, 1, 0.3, 2.6], col: 2 });
    B.lume(0, 3.2, 3); B.lume(-6.4, 3, -2); B.lume(6.2, 3, -5); B.lume(-3.9, 1.6, -12.1, 'muro', { a: 0 }); B.lume(0, 9, -12.6, 'asta'); B.pelo(-3.9, 1.5, -11, [0, 0, 1], 0.7); B.pelo(3.2, 3.4, -1, [-0.6, 0, 0.8], 0.8);
  }),
  mondo({ id: 'vicoli', nome: 'I Vicoli Stretti', sub: 'Dove passa un gatto, passa una freccia', da: { p: [0, 2.4, 19], d: [0, 0, -1] }, fiamma: 46, piega: 3.2, ora: 1 }, (B) => {
    for (const [x, z, w, d, h, a, c] of [[-4.6, 12, 6, 6, 5, 0, 0], [4.6, 12, 6, 6, 6, 0, 1], [-4.8, 3.6, 6.6, 6, 6.4, 0, 2], [4.8, 3.2, 6.6, 6.6, 4.8, 0, 3], [-5.2, -5.4, 6.4, 7, 5.2, 0, 4], [4.9, -6, 6.2, 7, 6.6, 0, 0], [-12.8, 8, 5, 9, 5, 0, 1], [12.8, 7, 5, 9, 5.6, 0, 2], [-13, -4, 5, 8, 6.2, 0, 3], [13, -5, 5, 8, 4.8, 0, 4], [0, -15, 12, 5, 5.6, 0, 1]]) B.casa(x, z, w, d, h, { a, col: c, t: 1.8 });
    B.muro(0, 8, 3.4, 5, { buco: [-0.8, 0.8, 1.2, 3.2] }); B.muro(0, -1.2, 3.4, 5, { buco: [-0.3, 1.3, 2, 3.8] }); B.muro(-8.8, 0.2, 2.6, 4.6, { buco: [-0.8, 0.8, 0.6, 2.4] }); B.muro(8.9, -1, 2.6, 4.6, { buco: [-0.8, 0.8, 1.4, 3.2] });
    B.lume(0, 2.8, 4, 'appeso'); B.lume(0.2, 2.6, -11, 'palo'); B.lume(-9, 2.6, -11.2, 'palo'); B.lume(-9.9, 2.2, 6, 'muro', { a: PI / 2 }); B.lume(9, 2.8, -11, 'palo'); B.lume(9.9, 2.4, 6.4, 'muro', { a: -PI / 2 }); B.lume(0, 9.4, -12, 'asta');
    B.pelo(0, 2.2, 8, [0, 0, 1], 0.75); B.pelo(-8.8, 1.5, 0.2, [0, 0, 1], 0.75); B.pelo(8.9, 2.3, -1, [0, 0, 1], 0.75);
  }),
  mondo({ id: 'campane', nome: 'Il Quartiere delle Campane', sub: 'Il metallo la rimanda indietro, e le ridà fiato', da: { p: [0, 3, 18], d: [0, 0.05, -1] }, fiamma: 44, piega: 1.5, ora: 2 }, (B) => {
    B.casa(-8, 10, 6, 6, 5, { a: PI / 2, col: 2 }); B.casa(8.4, 10, 6, 6, 5.6, { a: PI / 2, col: 4 }); B.casa(-12, 1, 6, 6, 6.4, { a: PI / 2, col: 0 }); B.casa(12.4, 0, 6, 7, 5, { a: PI / 2, col: 1 }); B.torre(-5, -12, 1.8, 9, { col: 1 }); B.torre(7, -13, 1.6, 7.4, { col: 0 }); B.casa(0.6, -19, 10, 5, 5, { col: 3, t: 2 });
    B.muro(0, 2, 8, 4.4); B.campana(0, 7.6, -4, 1.3); B.campana(-7.4, 4, -5.4, 1); B.campana(7.6, 4.6, -5.6, 1.1); B.lastra(0, 3.2, -14.8, 1.6, 1.6, {}); B.lastra(-8.2, 3.4, 4.6, 1.2, 1.4, { a: 0.9 }); B.lastra(8.4, 3.4, 4.4, 1.2, 1.4, { a: -0.9 });
    B.lume(0, 5.6, 6.4, 'appeso'); B.lume(0, 1.6, 0.6, 'muro', { a: PI }); B.lume(-3.6, 3, -8, 'palo'); B.lume(4.4, 3, -9, 'palo'); B.lume(-5.4, 2.6, 1.4, 'palo'); B.lume(5.6, 2.6, 0.6, 'palo'); B.lume(0.8, 10.6, -14, 'asta');
    B.pelo(-4.7, 2.8, 2, [0, 0, 1], 0.65); B.pelo(4.7, 2.8, 2, [0, 0, 1], 0.65); B.pelo(0.8, 5.2, -10.8, [0, 0.2, 1], 0.7);
  }),
  mondo({ id: 'bucato', nome: 'Il Giorno del Bucato', sub: 'Una corda tagliata è una finestra aperta', da: { p: [0, 2.8, 19], d: [0, 0, -1] }, fiamma: 42, piega: 3, ora: 3 }, (B) => {
    for (const [x, z, w, d, h, a, c] of [[-7.4, 11, 7, 6, 6, PI / 2, 3], [7.4, 11, 7, 6, 5.4, PI / 2, 0], [-7.6, 2, 7, 6, 5.2, PI / 2, 1], [7.8, 2, 7, 6, 6.4, PI / 2, 4], [-8, -8, 7, 7, 6.2, PI / 2, 2], [8, -8, 7, 7, 5.4, PI / 2, 0], [0, -17, 9, 5, 5.6, 0, 3]]) B.casa(x, z, w, d, h, { a, col: c, t: 1.7 });
    B.bucato([-4.4, 4.9, 8.4], [4.4, 4.4, 7.8], 0.6, 6); B.bucato([-4.6, 4.2, -1], [4.8, 4.9, 0], 0.7, 7);
    // a niche closed by a cloth: its rope runs high, out in the open
    B.muro(-3.2, -11.4, 2.6, 4.2, { a: PI / 2 }); B.muro(-0.8, -11.4, 2.6, 4.2, { a: PI / 2 }); B.pietra(-2, 4, -11.4, 1.5, 0.2, 1.5); B.tenda(-2, 2, -10.1, 0.95, 1.9, { da: [-3.4, 4.9, -10.1], al: [3.8, 4.8, -9.6], col: 1 }); B.muro(-2, -12.8, 3, 4.2);
    B.muro(3.2, 5, 2.4, 4, { a: PI / 2 }); B.pietra(3.9, 4.1, 5, 1, 0.15, 1.4); B.tenda(3.2, 2, 6.5, 1.2, 1.9, { a: 0.5, da: [2, 5.2, 6.6], al: [4.4, 5.4, 6.2], col: 2 });
    B.lume(0, 3.2, 4.6, 'palo'); B.lume(-2, 1.9, -11.7, 'muro', { a: 0 }); B.lume(0.6, 2.6, -6, 'palo'); B.lume(3.95, 2, 4.6, 'muro', { a: -PI / 2, r: 0.55 }); B.lume(-3.4, 2.8, -3, 'muro', { a: PI / 2 }); B.lume(3, 2.8, -13, 'palo'); B.lume(0, 9.6, -14, 'asta');
    B.pelo(0, 3, 11, [0, 0, 1], 0.7); B.pelo(1.5, 5.6, -8, [0, 0, 1], 0.7); B.pelo(-3.9, 2.9, 6.5, [0, 0, 1], 0.6);
  }),
  mondo({ id: 'mulini', nome: 'I Mulini di Vetro', sub: 'Aspetta la pala, rompi il vetro: poi torna intero', da: { p: [0, 3, 20], d: [0, 0, -1] }, fiamma: 40, piega: 2.8, ora: 4 }, (B) => {
    B.torre(-7, 4, 2.2, 7, { col: 2 }); B.pale(-7, 6.4, 6.8, 4.4, { v: 0.8 }); B.torre(8, -3, 2.2, 8, { col: 3 }); B.pale(8, 7, -0.2, 4.6, { v: -0.7 }); B.casa(-12, -8, 6, 6, 5, { a: PI / 2, col: 1 }); B.casa(12.5, 9, 6, 6, 5, { a: PI / 2, col: 0 }); B.casa(-12.4, 13, 5, 6, 4.4, { a: PI / 2, col: 4 }); B.casa(3, -18, 9, 5, 5.4, { col: 0, t: 2 });
    // the glass house
    for (const s of [-1, 1]) { B.pietra(s * 3.4, 2, -7, 0.14, 2, 0.14); B.pietra(s * 3.4, 2, -13, 0.14, 2, 0.14); B.vetro(s * 3.4, 2, -10, 2.8, 1.9, PI / 2); B.vetro(s * 1.65, 2, -7, 1.55, 1.9); B.vetro(s * 1.65, 2, -13, 1.55, 1.9); } B.pietra(0, 2, -7, 0.1, 2, 0.1); B.pietra(0, 2, -13, 0.1, 2, 0.1); B.pietra(0, 4.1, -10, 3.6, 0.12, 3.2, { k: 'serra' });
    B.muro(0, 12, 10, 6.5, { buco: [-1, 1, 2, 4] }); B.pale(0, 3, 9.6, 3.4, { v: 0.9, w: 0.42 });
    B.lume(0, 3, 5, 'palo'); B.lume(1.6, 1.8, -10.4, 'palo'); B.lume(-7, 2.4, 9.4, 'palo'); B.lume(-5.8, 3, -4, 'palo'); B.lume(8, 2.6, 3.2, 'palo'); B.lume(7, 3, -12, 'palo'); B.lume(-1.5, 8.8, -15, 'asta');
    B.pelo(0, 3, 12, [0, 0, 1], 0.85); B.pelo(-1.7, 2, -7, [0, 0, 1], 0.7); B.pelo(-9.8, 4, 6.8, [0, 0, 1], 0.7);
  }),
  mondo({ id: 'lucerna', nome: 'La Grande Lucerna', sub: 'In cima c\'è quella da cui sono nate tutte', da: { p: [0, 2.6, 24], d: [0, 0, -1] }, fiamma: 31, piega: 3, ora: 5 }, (B) => {
    B.torre(0, 0, 4, 22, { col: 1, t: 0 }); for (const [x, z, w, d, h, a, c] of [[-9, 15, 6, 6, 5, PI / 2, 0], [9, 15, 6, 6, 5.6, PI / 2, 2], [-14, 5, 6, 7, 6, PI / 2, 3], [14, 4, 6, 7, 5, PI / 2, 4], [-13, -8, 6, 7, 5, 0.5, 1], [13, -9, 6, 7, 6, -0.5, 0], [0, -17, 9, 6, 5.4, 0, 2]]) B.casa(x, z, w, d, h, { a, col: c, t: 1.9 });
    B.muro(0, 11, 6.4, 5, { buco: [-0.9, 0.9, 1.4, 3.4] }); // steps of stone around the tower: each hides the next lamp
    for (let i = 0; i < 5; i++) { const a = 0.6 + i * 1.25, r = 5.9; B.pietra(S(a) * r, 5.6 + i * 3, K(a) * r, 1.9, 0.22, 1.5, { a, k: 'balcone' }); } B.campana(8.6, 10, 8.6, 1.2); B.campana(-9, 15, -4, 1.2); B.pale(0, 15, 7.6, 3.6, { v: 0.8, w: 0.4 }); B.vetro(0, 24.6, 2.3, 2.2, 1.6); B.vetro(0, 24.6, -2.3, 2.2, 1.6); B.vetro(2.3, 24.6, 0, 2.2, 1.6, PI / 2); B.vetro(-2.3, 24.6, 0, 2.2, 1.6, PI / 2); B.S.cil(0, 26.4, 26.8, 0, 3, 'tetto'); B.segna('cupola', { x: 0, y: 26.4, z: 0, r: 3 });
    B.lume(0, 2.6, 7.4, 'palo'); B.lume(7.6, 3, -2, 'palo'); B.lume(-7.4, 3, -3, 'palo'); for (let i = 0; i < 5; i++) { const a = 0.6 + i * 1.25, r = 6.1; B.lume(S(a) * r, 7 + i * 3, K(a) * r, 'balcone', { a }); } B.lume(0, 24.5, 0, 'lucerna', { r: 1 });
    B.pelo(0, 2.4, 11, [0, 0, 1], 0.8); B.pelo(0, 3.4, -7.6, [1, 0, 0], 0.9); B.pelo(-4.8, 22, 2.6, [0.3, 1, -0.3], 1);
  }),
];
