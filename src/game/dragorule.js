// The rules of the ride, without pictures: what comes, when (in beats), where; what is held, what is let go, and on which sixteenth it arrives.
// Space is the dragon's: x right, y up, d ahead. Time is music.
import { mulberry32 } from '../engine/noise.js';
import { FIGURE, madri } from './figurestelle.js';
export const SALA = { x: 7.4, giu: -3.4, su: 4.8 }, MAX = 8, VEL = 15, DF = 54, ALZA = 6; // VEL: units of sky per beat; DF: how far the sleeping figure stands
const S = Math.sin, K = Math.cos, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, fuori = (u) => 1 - (1 - u) ** 3, hyp = Math.hypot;
export const VITA = { cap: 1, pip: 1, serpe: 1, campana: 4, fiore: 6, stella: 1, spina: 1, madre: 1, tocco: 3, mano: 16, stoppino: 1 };
// [beat, formation, options]. cap hats in rows and rings, pip ink bats, serpe eight links of chain, campana and fiore the big ones, scia sleeping stars, sbarra something to dodge
const riga = (b, x0, y0, x1, y1, n = 6, o = {}) => [b, 'fila', { k: 'cap', n, p: [x0, y0, x1, y1], ...o }], giro = (b, x, y, R, n = 6, o = {}) => [b, 'giro', { k: 'cap', n, p: [x, y, R], ...o }], passa = (b, e, y, A, n = 8, o = {}) => [b, 'onda', { k: 'cap', n, p: [e, y, A], ...o }], tuffo = (b, x, y, n = 4, o = {}) => [b, 'tuffo', { k: 'pip', n, p: [x, y], ...o }], scia = (b, x, y, A, n = 8, o = {}) => [b, 'scia', { k: 'stella', n, p: [x, y, A], ...o }], serpe = (b, A, w, o = {}) => [b, 'serpe', { k: 'serpe', n: 8, p: [A, w], ...o }], uno = (k, b, x, y, o = {}) => [b, 'posto', { k, n: 1, p: [x, y], ...o }], sbarra = (b, v, o = {}) => [b, 'sbarra', { p: [v], ...o }];
export const NOTTI = [
  { id: 'nubi', nome: 'Sopra le nubi', sotto: 'dove comincia il buio', bpm: 116, fig: 0, tratti: [
    { L: 56, w: [scia(2, 0, 1, 4), scia(10, -3, 3, 6), riga(18, -12, 5, 12, 5, 4), riga(26, 12, 9, -12, 1, 6), scia(34, 4, 0, 5), giro(40, 0, 5, 8, 8, { sp: 1 })] },
    { L: 64, w: [passa(2, 1, 6, 4, 8), scia(12, 0, 2, 7), passa(18, -1, 2, 6, 8, { sp: 2 }), tuffo(28, 0, 6, 4), riga(36, -16, 1, 16, 9, 8, { sp: 2 }), scia(46, -4, 3, 3), serpe(44, 14, 0.5, { h: 14 })] },
    { L: 56, w: [giro(0, -7, 6, 7, 8), giro(8, 8, 4, 7, 8, { sp: 1, w: -0.35 }), scia(16, 5, 1, 4, 8), uno('campana', 20, 0, 8, { h: 16 }), passa(30, 1, 3, 6, 8, { sp: 2 }), scia(38, 0, 2, 8, 10), tuffo(42, 6, 8, 5)] },
  ] },
  { id: 'cristalli', nome: 'La gola di cristallo', sotto: 'ogni suono torna indietro tagliato', bpm: 122, fig: 1, tratti: [
    { L: 64, w: [scia(2, -4, 0, 4), sbarra(10, -4), sbarra(14, 4), riga(16, -14, 7, 14, 7, 6, { sp: 2 }), sbarra(24, 0), passa(26, 1, 5, 7, 8), scia(36, 3, 2, 6), uno('campana', 40, 0, 7, { h: 18 }), tuffo(50, -8, 8, 4)] },
    { L: 64, w: [giro(2, -8, 5, 6, 6, { sp: 1 }), giro(6, 9, 5, 6, 6, { sp: 1 }), sbarra(16, 0, { o: 1 }), sbarra(20, 3, { o: 1 }), scia(20, 0, 3, 7, 10), serpe(28, 16, 0.55, { h: 16 }), sbarra(38, -4), sbarra(41, 4), sbarra(44, -4), passa(46, -1, 7, 5, 8, { sp: 3 }), scia(54, 0, 0, 5, 6)] },
    { L: 64, w: [serpe(0, 14, -0.5, { h: 16 }), scia(8, -3, 1, 5, 10), sbarra(14, 2), sbarra(17, -2), uno('fiore', 20, 0, 7, { h: 18 }), riga(28, -15, 10, 15, 0, 8, { sp: 2 }), sbarra(34, 0, { o: 1 }), scia(36, 2, 3, 6, 10), giro(44, 0, 5, 10, 8, { sp: 3, w: 0.5 }), tuffo(50, 0, 9, 6)] },
  ] },
  { id: 'meduse', nome: 'Il bosco che respira', sotto: 'qualcuno, qui sotto, sta dormendo', bpm: 108, fig: 2, tratti: [
    { L: 56, w: [scia(0, 0, 2, 8, 10), uno('fiore', 8, -8, 7, { h: 18 }), riga(18, 6, 11, 18, -2, 6, { sp: 2 }), passa(26, 1, 8, 4, 8, { sp: 2 }), scia(34, -5, 1, 4), uno('fiore', 36, 9, 5, { h: 16 })] },
    { L: 64, w: [serpe(2, 15, 0.45, { h: 16 }), sbarra(18, -3), sbarra(21, 3), tuffo(20, 8, 8, 5), scia(26, 0, 3, 7, 10), giro(34, 0, 6, 10, 8, { sp: 3, w: 0.5 }), uno('campana', 40, 0, 6, { h: 18 }), scia(52, 3, 0, 5)] },
    { L: 48, w: [serpe(0, 13, 0.5, { h: 16 }), serpe(8, 18, -0.4, { h: 16 }), scia(20, 0, 2, 6, 10), tuffo(26, -6, 9, 6), passa(32, -1, 4, 8, 8, { sp: 3 })] },
    { L: 64, w: [giro(0, -9, 6, 6, 8, { sp: 2 }), giro(4, 9, 6, 6, 8, { sp: 2, w: -0.4 }), scia(12, 0, 1, 9, 12), sbarra(20, 0), uno('fiore', 22, 0, 8, { h: 20 }), passa(30, 1, 2, 4, 8, { sp: 2 }), serpe(38, 17, 0.5, { h: 16 }), scia(44, -2, 2, 6, 10), sbarra(46, 3, { o: 1 }), tuffo(50, 7, 7, 6)] },
  ] },
  { id: 'anelli', nome: 'Gli anelli dell\'orologio', sotto: 'qui le ore si fabbricano, una alla volta', bpm: 128, fig: 3, tratti: [
    { L: 64, w: [passa(0, 1, 9, 3, 8), passa(4, -1, 1, 3, 8, { sp: 2 }), scia(14, 0, 1, 7, 10), sbarra(18, 0, { o: 1, v: 1 }), sbarra(22, 0, { v: -1 }), uno('campana', 24, -10, 7, { h: 18 }), uno('campana', 26, 10, 7, { h: 18 }), sbarra(40, 0, { v: 1.4 }), giro(44, 0, 6, 11, 8, { sp: 3, w: 0.8 }), scia(52, 0, 3, 7)] },
    { L: 64, w: [tuffo(0, 0, 10, 8), serpe(8, 17, 0.6, { h: 16 }), sbarra(16, -3, { v: 1 }), sbarra(20, 3, { v: -1 }), scia(22, -4, 2, 5), uno('fiore', 28, 0, 7, { h: 18 }), riga(34, -18, 2, -8, 11, 4, { sp: 2 }), riga(34, 18, 2, 8, 11, 4, { sp: 2 }), scia(46, 4, 1, 6, 10), tuffo(50, -9, 6, 8)] },
    { L: 48, w: [uno('fiore', 0, -11, 6, { h: 16 }), uno('fiore', 2, 11, 6, { h: 16 }), sbarra(14, 0), sbarra(17, 0, { o: 1 }), scia(20, 0, 2, 8, 12), passa(28, 1, 6, 8, 8, { sp: 4 }), serpe(30, 14, -0.6, { h: 14 })] },
  ] },
  { id: 'buio', nome: 'Il buio', sotto: 'dove abita chi spegne', bpm: 124, fig: 4, tratti: [
    { L: 64, w: [scia(2, 0, 2, 2, 8), serpe(10, 16, 0.5, { h: 16 }), giro(16, 0, 6, 12, 8, { sp: 4, w: 0.7 }), tuffo(28, 7, 9, 6), tuffo(32, -7, 9, 6), uno('campana', 34, 0, 9, { h: 16 }), scia(42, 0, 1, 7, 10), passa(48, 1, 8, 5, 8, { sp: 4 }), passa(50, -1, 2, 5, 8)] },
    { L: 64, w: [uno('fiore', 0, -9, 8, { h: 18 }), uno('campana', 3, 9, 8, { h: 18 }), scia(8, 0, 2, 8, 12), sbarra(18, -3, { v: 1 }), sbarra(21, 3, { v: -1 }), serpe(22, 17, 0.6, { h: 16 }), serpe(28, 12, -0.5, { h: 14 }), giro(36, 0, 6, 12, 8, { sp: 4, w: -0.8 }), scia(42, 0, 1, 7, 12), riga(48, -18, 10, 18, 10, 8, { sp: 4 }), tuffo(50, 0, 4, 8)] },
    { moccolo: true, L: 1e9, w: [] },
  ] },
];
export class Cavalcata {
  constructor(n = 0, seme = 1, da = 0) {
    this.n = n; this.N = NOTTI[n]; this.r = mulberry32(seme * 31 + n); this.b = 0; this.hp = 5; this.x = 0; this.y = 0; this.vx = this.vy = 0; this.giro = 0; this.cdg = 0; this.inv = 0; this.T = []; this.tiri = []; this.J = [{ L: [] }, { L: [] }]; this.ev = []; this.punti = 0; this.luce = 0; this.catena = 0; this.libere = 0; this.totale = 0; this.ottave = 0; this.colpi = 0; this.presi = 0; this.id = 1; this.sb = []; this.st = 'vola'; this.s = 0; this.colpito = 0; this.figs = null; this.tratto(da);
  }
  get bpm() { return this.N.bpm; } get vivi() { return this.T.filter((t) => !t.via); }
  tratto(i) { this.it = i; this.b0 = this.b; this.iw = 0; this.T = this.T.filter((t) => t.k === 'madre'); this.sb = []; this.tiri = []; for (const j of this.J) j.L = []; const R = this.N.tratti[i]; this.R = R || null; this.ev.push({ t: 'tratto', i }); if (!R) return this.figura(); this.W = [...R.w].sort((a, b) => a[0] - b[0]); if (R.moccolo) this.boss(); this.capo = { it: i, punti: this.punti, libere: this.libere, totale: this.totale }; }
  daCapo() { const c = this.capo; this.hp = 5; this.inv = 3; this.st = 'vola'; this.luce = Math.max(this.luce, 0.5); Object.assign(this, { punti: c.punti, libere: c.libere, totale: c.totale }); if (this.figs) { this.T = this.T.filter((t) => t.k === 'madre'); this.tiri = []; for (const j of this.J) j.L = []; for (const t of this.T) t.lk = 0; this.ev.push({ t: 'tratto', i: this.it }); return; } this.tratto(c.it); }
  nasce(k, f, o, i, n, b) { const t = { id: this.id++, k, f, o, i, n, b0: b, hp: VITA[k], hp0: VITA[k], lk: 0, x: 0, y: 0, d: 200, via: false, u: 0, sp: 0 }; this.T.push(t); if (k === 'stella') this.totale++; return t; }
  // ---------------------------------------------------------------- the formations
  forma(b, f, o) {
    const B = this.b0 + b; if (f === 'sbarra') { this.sb.push({ id: this.id++, b: B + 8, o: o.o || 0, v: o.v || 0, p0: o.p[0], p: o.p[0], d: 120, via: false }); return; }
    const spari = new Set(); for (let j = 0; j < (o.sp || 0); j++) spari.add(Math.floor(this.r() * o.n)); for (let i = 0; i < o.n; i++) { const t = this.nasce(o.k, f, o, i, o.n, B + (f === 'onda' ? i * 0.5 : f === 'tuffo' ? i * 0.75 : f === 'scia' ? i * 0.5 : f === 'serpe' ? i * 0.3 : i * 0.2)); if (spari.has(i)) t.sp = B + 5 + i * 0.5; if (o.k === 'campana' || o.k === 'fiore') t.sp = B + 4; if (o.k === 'serpe' && i === 0) t.sp = B + 6; }
  }
  posto(t) { // where a target is at this beat
    const u = this.b - t.b0, o = t.o, p = o.p || [], n1 = Math.max(1, t.n - 1); if (u < 0) { t.d = 400; return; }
    if (t.f === 'scia') { t.d = (8 - u) * VEL; const a = t.i * 0.55 + (o.fa || 0); t.x = cl(p[0] + S(a) * p[2], -11, 11); t.y = p[1] + K(a * 0.9) * p[2] * 0.35; if (t.d < -4) this.manca(t); return; }
    if (t.f === 'tuffo') { const T = 7, q = u / T; if (q < 0.62) { t.ax = this.x; t.ay = this.y; } const e = q * q * (1.6 - 0.6 * q), a = t.i * 2.1 + u * 1.1, R = (1 - q) * 5; t.x = mix(p[0] * 1.6, t.ax ?? 0, e) + S(a) * R; t.y = mix(p[1] + 3, t.ay ?? 0, e) + K(a) * R * 0.7; t.d = mix(95, 0, q); if (t.d < 1.2 && !t.urto) { t.urto = true; if (hyp(t.x - this.x, t.y - this.y) < 1.5) this.ferito(t); } if (q > 1.08) this.manca(t); return; }
    if (t.f === 'onda') { const T = 12, q = u / T; t.x = mix(-46, 46, q) * p[0]; t.y = p[1] + S(u * 0.9 + t.i * 0.1) * p[2]; t.d = 32 + K(u * 0.5) * 8; if (q > 1) this.manca(t); return; }
    if (t.f === 'spina') { const q = u / t.T; if (q < 0.7) { t.ax = this.x; t.ay = this.y; } const k = S(q * PI); t.x = mix(t.x0, t.ax, q) + t.cu[0] * k; t.y = mix(t.y0, t.ay, q) + t.cu[1] * k; t.d = mix(t.d0, 0, q); if (q >= 1) { t.via = true; if (hyp(t.x - this.x, t.y - this.y) < 1.35) this.ferito(t); } return; }
    if (t.f === 'madre') { t.x = t.px; t.y = t.py; t.d = DF; if (this.muove) { const q = this.muove(this.b - this.bf); t.x += q[0]; t.y += q[1]; } return; }
    if (t.f === 'tocco') { const m = this.T.find((q) => q.id === t.dest), q = cl(u / 8, 0, 1); if (!m) { t.via = true; return; } t.x = mix(t.e * 52, m.x, fuori(q)); t.y = mix(18, m.y + 3.4 * (1 - q * q), q); t.d = DF - 3; if (q >= 1) { t.via = true; if (m.libera) { m.libera = false; m.hp = 1; m.lk = 0; this.ev.push({ t: 'ricopre', id: m.id }); } } return; }
    if (t.f === 'mano') { const M = this.M, q = this.b * 0.5 + (t.e > 0 ? 0 : 2.6); t.x = t.e * (15 + S(q) * 5); t.y = 7 + K(q * 1.3) * 5; t.d = 40 - Math.max(0, S(q * 0.5)) * 8; if (M.spazza && M.spazza.e === t.e) { const w = (this.b - M.spazza.b) / 6, z = cl((w - 0.5) / 0.4, 0, 1); t.x = mix(t.x, t.e * 22 - t.e * 44 * z, cl(w * 3, 0, 1)); t.y = mix(t.y, M.spazza.y, cl(w * 3, 0, 1)); t.d = mix(t.d, 12, cl(w * 2.4, 0, 1)); } return; }
    if (t.f === 'stoppino') { const M = this.M, a = t.i / 8 * PI * 2 + this.b * M.vg; t.x = S(a) * 8.5; t.y = 15 + K(a) * 2.6 + S(this.b * 0.6) * 0.7; t.d = 44 - K(a) * 5; return; }
    // those that come, stay a while, and go
    const h = o.h || 12; let x, y, d = o.d || 32; if (t.f === 'fila') { x = mix(p[0], p[2], t.i / n1); y = mix(p[1], p[3], t.i / n1) + S(u * 0.8 + t.i) * 0.7; } else if (t.f === 'giro') { const a = t.i / t.n * PI * 2 + u * (o.w || 0.35); x = p[0] + S(a) * p[2]; y = p[1] + K(a) * p[2] * 0.62; d += K(a) * 4; } else if (t.f === 'serpe') { const a = u * p[1] * 1.6; x = S(a) * p[0]; y = 5 + S(a * 2) * 5; d = 30 + K(a) * 7; } else { x = p[0] + S(u * 0.5) * 2; y = p[1] + K(u * 0.7) * 1.2; d = 34; }
    const e = fuori(cl(u / 3.4, 0, 1)), g = cl((u - h) / 4, 0, 1), sx = x < 0 ? -1 : 1; t.x = mix(x + sx * 26, x, e) + sx * g * g * 40; t.y = mix(y + 14, y, e) + g * g * 22; t.d = mix(110, d, e) + g * 16; if (g >= 1) this.manca(t);
  }
  manca(t) { if (t.via) return; t.via = true; if (t.lk) this.scorda(t); if (t.k !== 'spina') this.ev.push({ t: 'perso', k: t.k, id: t.id }); }
  scorda(t) { for (const j of this.J) j.L = j.L.filter((i) => i !== t.id); this.tiri = this.tiri.filter((q) => q.id !== t.id); }
  spina(t, c = [0, 0], T = 5) { const q = this.nasce('spina', 'spina', {}, 0, 1, this.b); Object.assign(q, { x0: t.x, y0: t.y, d0: t.d, T, cu: c, ax: this.x, ay: this.y }); this.ev.push({ t: 'sputa', id: t.id }); return q; }
  // ---------------------------------------------------------------- holding and letting go
  prendibile(t) { if (t.via || t.libera || this.b < t.b0 || t.chiuso) return false; const d = t.d; return d > 3.5 && d < 78 && t.hp - t.lk > 0; }
  aggancia(id, j = 0) { const J = this.J[j]; if (J.L.length >= MAX) return false; const t = this.T.find((q) => q.id === id); if (!t || !this.prendibile(t)) return false; if (t.hp0 > 1 && t.tl !== undefined && this.b - t.tl < 0.2) return false; t.lk++; t.tl = this.b; J.L.push(id); this.ev.push({ t: 'presa', id, n: J.L.length, j }); return true; }
  rilascia(j = 0) {
    const J = this.J[j], L = J.L; if (!L.length) return 0; J.L = []; const q0 = Math.ceil((this.b + 0.4) * 4) / 4, n = L.length; L.forEach((id, i) => this.tiri.push({ id, da: this.b, a: q0 + i * 0.25, i, n, j })); if (n === MAX) { this.ottave++; this.catena++; this.ev.push({ t: 'ottava', c: this.catena }); } this.ev.push({ t: 'via', n, j }); return n;
  }
  ruggito(j = 0) { // everything in sight, one after the other
    if (this.luce < 1 || this.st !== 'vola') return false; this.luce = 0; this.inv = Math.max(this.inv, 2.5); const q0 = Math.ceil(this.b * 4) / 4 + 0.5; let i = 0; const L = this.T.filter((t) => this.prendibile(t) && t.k !== 'stoppino').sort((a, b) => a.d - b.d); for (const t of L) for (let k = t.hp - t.lk; k > 0 && i < 40; k--) { t.lk++; this.tiri.push({ id: t.id, da: this.b, a: q0 + i * 0.125, i, n: 4, j, r: 1 }); i++; } this.ev.push({ t: 'ruggito', n: i }); return true;
  }
  avvita(e = 1) { if (this.cdg > 0 || this.st !== 'vola') return false; this.giro = 1; this.eg = e; this.cdg = 1.9; this.ev.push({ t: 'avvita' }); return true; }
  ferito(t) { if (this.giro > 0.15) { this.luce = Math.min(1, this.luce + 0.12); this.punti += 50; this.ev.push({ t: 'devia', x: t?.x, y: t?.y }); return; } if (this.inv > 0 || this.st !== 'vola') return; this.hp--; this.colpi++; this.inv = 3.2; this.catena = 0; this.ev.push({ t: 'ahi', hp: this.hp }); if (this.hp <= 0) { this.st = 'cade'; this.ev.push({ t: 'cade' }); } }
  arriva(q) {
    const t = this.T.find((w) => w.id === q.id); if (!t || t.via) return; t.hp--; t.lk = Math.max(0, t.lk - 1); const v = [10, 20, 30, 45, 60, 80, 110, 150, 200][q.n]; this.punti += v; this.luce = Math.min(1, this.luce + (q.r ? 0 : t.k === 'stella' ? 0.03 : 0.016)); const fine = t.hp <= 0; this.ev.push({ t: 'tocca', id: t.id, k: t.k, i: q.i, n: q.n, x: t.x, y: t.y, d: t.d, fine, r: q.r }); if (!fine) return;
    this.presi++; if (t.k === 'madre') { t.libera = true; t.lk = 0; if (this.T.every((m) => m.k !== 'madre' || m.libera)) this.sveglia(); return; } if (t.k === 'stoppino') { t.acceso = this.b; t.hp = 1; t.chiuso = true; if (this.T.filter((m) => m.k === 'stoppino').every((m) => m.acceso !== undefined)) { if (this.M.vol) this.fase(3); else this.rialza(); } return; }
    t.via = true; if (t.k === 'stella') { this.libere++; if (this.libere % 12 === 0 && this.hp < 5) { this.hp++; this.ev.push({ t: 'cura', hp: this.hp }); } } if (t.k === 'mano' && !this.T.some((m) => m.k === 'mano' && !m.via)) this.fase(2);
  }
  // ---------------------------------------------------------------- the sleeping figure
  figura() { const F = FIGURE[this.N.fig]; this.figs = F; this.st = this.st === 'cade' ? 'cade' : 'vola'; const n = this.n; madri(F).forEach(([x, y], i) => { const t = this.nasce('madre', 'madre', {}, i, F.s.length, this.b + 2 + i * 0.25); t.px = x; t.py = y + ALZA; }); this.capo = { it: this.it, punti: this.punti, libere: this.libere, totale: this.totale }; this.bf = this.b; this.muove = n === 0 ? null : n === 1 ? (u) => [S(u * 0.18) * 9, Math.abs(S(u * 0.36)) * 2.4 - 1] : n === 2 ? (u) => [S(u * 0.12) * 7, S(u * 0.2) * 3] : n === 3 ? (u) => [S(u * 0.24) * 11, S(u * 0.48) * 1.4] : (u) => [S(u * 0.1) * 4, S(u * 0.16) * 2]; this.pt = this.b + 20; this.ps = this.b + 10; this.ev.push({ t: 'figura' }); }
  sveglia() { if (this.st === 'fine') return; this.st = 'fine'; this.T = this.T.filter((t) => t.k === 'madre'); this.tiri = []; this.ev.push({ t: 'sveglia' }); }
  stelle() { const q = this.totale ? this.libere / this.totale : 1; return 1 | (q >= 0.8 ? 2 : 0) | (this.ottave >= 8 ? 4 : 0); }
  // ---------------------------------------------------------------- the one who puts them out
  boss() { this.M = { f: 1, b: this.b, vg: 0.1, spazza: null, ps: this.b + 10, giri: 0 }; for (const e of [-1, 1]) { const t = this.nasce('mano', 'mano', {}, 0, 1, this.b + 4); t.e = e; } this.ev.push({ t: 'moccolo', f: 1 }); }
  fase(f) { const M = this.M; if (!M || M.f === f) return; M.f = f; M.b = this.b; M.spazza = null; for (const t of this.T) if (t.k === 'spina') t.via = true; if (f === 2) { M.vg = M.vol ? 0.26 : 0.1; for (let i = 0; i < 8; i++) this.nasce('stoppino', 'stoppino', {}, i, 8, this.b + 4); M.ps = this.b + 10; } if (f === 3) { this.st = 'parla'; this.tiri = []; } this.ev.push({ t: 'moccolo', f }); }
  // once is not enough: he blows, he pulls his hat down, and the hands come back faster
  rialza() { const M = this.M; this.T = this.T.filter((t) => t.k !== 'stoppino'); this.tiri = []; for (const j of this.J) j.L = []; Object.assign(M, { vol: 1, f: 1, b: this.b, spazza: null, ps: this.b + 7 }); for (const e of [-1, 1]) { const t = this.nasce('mano', 'mano', {}, 0, 1, this.b + 2); t.e = e; } this.ev.push({ t: 'rialza' }); }
  // what follows the talk
  poi() { this.st = 'vola'; this.M = null; this.T = []; this.it = this.N.tratti.length; this.R = null; this.figura(); this.pace = true; }
  bossTick() {
    const M = this.M, b = this.b; if (M.f === 1) { if (!M.spazza && b > M.ps) { const L = this.T.filter((t) => t.k === 'mano' && !t.via); if (L.length) { const t = L[M.giri % L.length]; M.spazza = { b, e: t.e, y: M.giri % 2 ? cl(this.y + 1, 1, 4) : cl(this.y - 1, -3, 0) }; this.ev.push({ t: 'spazza', e: t.e, y: M.spazza.y }); } } if (M.spazza) { const w = (b - M.spazza.b) / 6; if (w > 0.5 && w < 0.9 && !M.spazza.fatto) { const t = this.T.find((q) => q.k === 'mano' && q.e === M.spazza.e && !q.via); if (t && Math.abs(t.x - this.x) < 2.4) { M.spazza.fatto = true; if (Math.abs(this.y - M.spazza.y) < 2.1) this.ferito(t); } } if (w >= 1 || !this.T.some((q) => q.k === 'mano' && q.e === M.spazza.e && !q.via)) { M.spazza = null; M.giri++; M.ps = b + (M.vol ? 3.5 : 6); } } if (Math.floor(b / 4) !== M.q) { M.q = Math.floor(b / 4); if (b - M.b > 8) for (const t of this.T.filter((q) => q.k === 'mano' && !q.via)) this.spina(t, [t.e * 6, 4]); } }
    // eight wicks, and they burn for a moment only: all of them, or none
    if (M.f === 2) { const L = this.T.filter((t) => t.k === 'stoppino'), a = L.filter((t) => t.acceso !== undefined); if (a.length && a.length < 8 && b - Math.min(...a.map((t) => t.acceso)) > 3.5) { for (const t of a) { t.acceso = undefined; t.chiuso = false; t.lk = 0; } this.ev.push({ t: 'soffio' }); } if (b > M.ps) { M.ps = b + 8; M.giri++; for (const e of [-1, 0, 1]) this.spina({ x: e * 6, y: 8, d: 42, id: 0 }, [e * 9, 3], 6); } }
  }
  // ---------------------------------------------------------------- a moment
  muovi(dt, mx, my) { const a = this.st === 'vola' ? 1 : 0; this.vx += (mx * a * 13 - this.vx) * Math.min(1, dt * 7); this.vy += (my * a * 11 - this.vy) * Math.min(1, dt * 7); this.x = cl(this.x + this.vx * dt, -SALA.x, SALA.x); this.y = cl(this.y + this.vy * dt, SALA.giu, SALA.su); }
  tick(dt) {
    const db = dt * this.bpm / 60; this.b += db; this.s += db * VEL; this.giro = Math.max(0, this.giro - db / 1.15); this.cdg = Math.max(0, this.cdg - db); this.inv = Math.max(0, this.inv - db); if (this.st === 'fine' || this.st === 'parla') { for (const t of this.T) this.posto(t); return; }
    if (this.R) while (this.iw < this.W.length && this.W[this.iw][0] <= this.b - this.b0) { const [b, f, o] = this.W[this.iw++]; this.forma(b, f, o); }
    for (const t of this.T) if (!t.via) this.posto(t);
    for (const q of this.sb) { q.d = (q.b - this.b) * VEL; q.p = q.p0 + S((this.b - q.b) * 0.7) * q.v * 3; if (q.d <= 0 && !q.via) { q.via = true; if (Math.abs((q.o ? this.y : this.x) - q.p) < 1.5) this.ferito({ x: this.x, y: this.y }); else if (Math.abs((q.o ? this.y : this.x) - q.p) < 3) this.ev.push({ t: 'sfiora' }); } }
    if (this.st === 'vola') for (const t of this.T) if (t.sp && !t.via && this.b >= t.sp) { const g = t.k; if (g === 'fiore') { for (let i = 0; i < 3; i++) { const a = i * 2.1 + this.b; this.spina(t, [S(a) * 8, K(a) * 6]); } t.sp = this.b + 7; } else if (g === 'campana') { for (const e of [-1, 1]) this.spina(t, [e * 9, 2]); t.sp = this.b + 6; } else if (g === 'serpe') { this.spina(t, [0, 7]); t.sp = this.b + 5; } else { this.spina(t, [(this.r() - 0.5) * 8, 3]); t.sp = 0; } }
    if (this.M) this.bossTick();
    for (const q of this.tiri.filter((w) => w.a <= this.b)) this.arriva(q); this.tiri = this.tiri.filter((w) => w.a > this.b); if (this.st === 'fine' || this.st === 'parla') return;
    if (this.figs && !this.pace && this.st === 'vola') { const L = this.T.filter((t) => t.k === 'madre' && t.libera); if (this.b > this.pt && L.length > 2) { this.pt = this.b + [20, 17, 15, 13, 99][this.n]; const m = L[Math.floor(this.r() * L.length)], t = this.nasce('tocco', 'tocco', {}, 0, 1, this.b); t.dest = m.id; t.e = this.r() < 0.5 ? -1 : 1; this.ev.push({ t: 'tocco', id: t.id }); } if (this.b > this.ps) { this.ps = this.b + [9, 7, 7, 5.5, 99][this.n]; const C = this.T.filter((t) => t.k === 'madre' && !t.libera); if (C.length) this.spina(C[Math.floor(this.r() * C.length)], [(this.r() - 0.5) * 12, 4], 6); } }
    for (const t of this.T) if (t.via && t.lk) this.scorda(t); this.T = this.T.filter((t) => !t.via); this.sb = this.sb.filter((q) => q.d > -12);
    if (this.R && !this.R.moccolo && this.b - this.b0 > this.R.L && !this.tiri.length && this.st === 'vola') this.tratto(this.it + 1);
  }
}
