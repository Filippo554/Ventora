// The line: cells of two metres, one rail each. Ortensia always moves; what she has run over can be lifted and laid again in front of her.
export const CL = 2, PORTA = 4; // metres to a cell, rails that fit on a back
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // east, south, west, north
const H = Math.hypot, PI = Math.PI;
export const dirDi = (a, b) => DIR.findIndex((d) => a[0] + d[0] === b[0] && a[1] + d[1] === b[1]);
// a point on a piece of rail: in through the side it comes from, out through the side it leaves by. u 0..1 → x, z (cells, centre of the cell = integer), heading
export function pezzo(c, r, da, a, u) {
  const e = [-DIR[da][0] / 2, -DIR[da][1] / 2], f = [DIR[a][0] / 2, DIR[a][1] / 2]; if (da === a) return [c + e[0] + (f[0] - e[0]) * u, r + e[1] + (f[1] - e[1]) * u, Math.atan2(DIR[a][0], DIR[a][1])];
  const cx = e[0] + f[0], cz = e[1] + f[1], a0 = Math.atan2(e[0] - cx, e[1] - cz), a1 = Math.atan2(f[0] - cx, f[1] - cz); let d = a1 - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); const w = a0 + d * u; return [c + cx + Math.sin(w) / 2, r + cz + Math.cos(w) / 2, w + (d > 0 ? PI / 2 : -PI / 2)];
}
export const SOLIDI = 'TRWFPGMAL', VUOTE = '.NI'; // what stops a pair of feet; what takes a rail
export class Linea {
  // T: { mappa: [rows], n rails, v cells a second, vagoni }
  constructor(T) {
    this.T = T; this.R = T.mappa.length; this.C = T.mappa[0].length; this.g = T.mappa.map((r) => [...r]); this.via = []; this.su = new Map(); this.ev = []; this.zaino = []; this.assi = 0; this.t = 0; this.fuori = 0; this.posati = 0; this.viaggio = 0; this.fermo = T.attesa ?? 12; this.partita = false; this.vinta = false; this.v = T.v; this.len = 1.05 + 1.12 * (T.vagoni ?? 1); this.mucchi = []; this.pass = []; this.ponti = []; this.bestie = []; this.leve = []; this.colpi = {}; this.inc = [];
    for (let r = 0; r < this.R; r++) for (let c = 0; c < this.C; c++) { const k = this.g[r][c]; if (k === 'S') this.p0 = [c, r]; else if (k === 'E') this.p1 = [c, r]; else if (k === 'P') this.pass.push({ c, r, su: false, i: this.pass.length }); else if (k === 'M') this.mucchi.push({ c, r, q: Array(T.n).fill('b'), tipo: 'b' }); else if (k === 'G') { const q = T.doni[this.mucchi.filter((m) => m.dono).length]; this.mucchi.push({ c, r, q: Array(q[1]).fill(q[0]), tipo: q[0], dono: true }); } else if (k === 'A') this.mucchi.push({ c, r, q: Array(T.assi ?? 6).fill('asse'), tipo: 'asse' }); else if (k === 'L') this.leve.push({ c, r, t: 0 }); else if (k === 'K') { this.g[r][c] = '.'; this.bestie.push({ c, r, x: c, z: r, t: 1 + this.bestie.length * 0.7, via: 0, i: this.bestie.length }); } }
    for (let c = 0; c <= this.p0[0]; c++) { this.g[this.p0[1]][c] = 'S'; this.metti(c, this.p0[1], 'b', true); } for (let c = this.p1[0]; c < this.C; c++) this.g[this.p1[1]][c] = 'E'; this.s = this.p0[0] + 0.9; this.tot = 0; for (let c = 0; c < this.C; c++) if (this.g[0][c] === 'I') this.inc.push({ c, t: T.primo ?? 14, z: -99, att: 0, v: 7 }); this.seme = 7; for (const l of this.leve) l.q = this.inc.slice().sort((a, b) => Math.abs(a.c - l.c) - Math.abs(b.c - l.c))[0];
  }
  caso() { this.seme = (this.seme * 16807) % 2147483647; return this.seme / 2147483647; }
  cella(c, r) { return r >= 0 && r < this.R && c >= 0 && c < this.C ? this.g[r][c] : '#'; } k(c, r) { return r * 100 + c; } binario(c, r) { return this.su.get(this.k(c, r)); }
  metti(c, r, tipo, fisso = false) { const q = { c, r, tipo, fisso, i: this.via.length, n: this.t, da: 0, a: 0 }, p = this.via[q.i - 1]; if (p && !p.tolto) { const d = dirDi([p.c, p.r], [c, r]); p.a = d; if (q.i === 1) p.da = d; q.da = q.a = d; } this.via.push(q); this.su.set(this.k(c, r), q); return q; }
  get testa() { return this.via[this.via.length - 1]; } get coda() { return this.s - this.len; } get davanti() { return this.via.length - this.s; } get dietro() { let n = 0; for (let i = Math.floor(this.coda - 0.1) - 1; i >= 0; i--) if (!this.via[i].tolto && !this.via[i].fisso) n++; return n; }
  dove(s) { const i = Math.max(0, Math.min(this.via.length - 1, Math.floor(s))), q = this.via[i], [x, z, a] = pezzo(q.c, q.r, q.da, q.a, Math.max(0, Math.min(1, s - i))); return { x: x * CL, z: z * CL, yaw: a }; }
  // can a pair of feet stand here (metres)?
  piedi(x, z, r = 0.33) { for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const c = Math.round((x + a) / CL), q = Math.round((z + b) / CL), k = this.cella(c, q); if (k === '#' || SOLIDI.includes(k)) return false; } return true; }
  libera(c, r) { const k = this.cella(c, r); return VUOTE.includes(k) && !this.binario(c, r) && !this.bestie.some((b) => Math.round(b.x) === c && Math.round(b.z) === r); }
  puoPosare(c, r) { const h = this.testa; return !this.arrivo && Math.abs(h.c - c) + Math.abs(h.r - r) === 1 && this.libera(c, r) && this.cella(c, r) !== 'I'; }
  puoAlzare(c, r) { const q = this.binario(c, r); return q && !q.fisso && q.i + 1 < this.coda - 0.05 ? q : null; }
  posa(c, r) {
    const tipo = this.zaino.pop(); const q = this.metti(c, r, tipo); this.posati++; this.ev.push(['posa', q]); if (!this.partita) this.fermo = Math.min(this.fermo, this.T.avvio ?? 8); else if (this.fermo > 0) this.fermo = Math.min(this.fermo, 2.4);
    // across somebody else's line there is already a crossing: it costs nothing
    for (;;) { const h = this.testa, d = DIR[h.a], n = [h.c + d[0], h.r + d[1]]; if (this.cella(...n) === 'I' && !this.binario(...n) && (h.a === 0 || h.a === 2)) { const x = this.metti(...n, 'x', true); this.ev.push(['incrocio', x]); } else break; }
    this.giunge(); return q;
  }
  giunge() { const h = this.testa, [c, r] = this.p1; if (this.arrivo || Math.abs(h.c - c) + Math.abs(h.r - r) !== 1 || h.c > c) return; for (let x = c; x < this.C; x++) this.metti(x, r, 'b', true); this.arrivo = true; this.ev.push(['giunto']); }
  alza(q) { q.tolto = true; this.su.delete(this.k(q.c, q.r)); this.zaino.push(q.tipo); this.ev.push(['alza', q]); return q; }
  // the last one laid comes back, if the train is not on it yet
  riprendi() { let h = this.testa; if (this.arrivo || this.zaino.length >= PORTA) return null; let n = this.via.length; while (n && this.via[n - 1].tipo === 'x') n--; h = this.via[n - 1]; if (!h || h.fisso || h.i < this.s + 0.15) return null; for (let i = this.via.length - 1; i >= n - 1; i--) { const q = this.via[i]; this.su.delete(this.k(q.c, q.r)); q.tolto = true; if (q !== h) this.ev.push(['alza', q]); } this.via.length = n - 1; const p = this.testa; if (p) p.a = p.da; this.zaino.push(h.tipo); this.ev.push(['alza', h]); return h; }
  // what E would do, standing at c, r and looking towards d: the same question is asked by the ghost on the ground
  cosa(c, r, d) {
    const f = [c + DIR[d][0], r + DIR[d][1]], po = (q) => this.zaino.length && this.puoPosare(...q) ? { f: 'posa', c: q[0], r: q[1] } : null, mu = this.zaino.length < PORTA && this.mucchi.find((e) => e.c === f[0] && e.r === f[1] && e.q.length && e.tipo !== 'asse'); if (mu) return { f: 'prendi', c: f[0], r: f[1], m: mu }; const o = po(f) || po([c, r]); if (o) return o;
    const k = this.cella(...f); if (this.assi && k === 'W') return { f: 'ponte', c: f[0], r: f[1] };
    for (const [x, z] of [f, [c + 1, r], [c, r + 1], [c - 1, r], [c, r - 1]]) { const m = this.mucchi.find((e) => e.c === x && e.r === z && e.q.length); if (m && (m.tipo === 'asse' ? this.assi < 2 : this.zaino.length < PORTA)) return { f: 'prendi', c: x, r: z, m }; const l = this.leve.find((e) => e.c === x && e.r === z); if (l && l.t <= 0) return { f: 'leva', c: x, r: z, l }; }
    if (this.zaino.length < PORTA) for (const q of [f, [c, r]]) if (this.puoAlzare(...q)) return { f: 'alza', c: q[0], r: q[1] };
    if (k === 'T') return { f: 'taglia', c: f[0], r: f[1] }; return null;
  }
  fai(o) {
    if (!o) return false; const { c, r } = o; if (o.f === 'posa') this.posa(c, r); else if (o.f === 'alza') this.alza(this.binario(c, r)); else if (o.f === 'prendi') { const t = o.m.q.pop(); if (t === 'asse') this.assi++; else this.zaino.push(t); this.ev.push(['prendi', o.m, t]); if (!o.m.q.length && o.m.tipo !== 'b') this.g[r][c] = '.'; if (!o.m.q.length) { this.g[r][c] = '.'; this.ev.push(['finito', o.m]); } }
    else if (o.f === 'ponte') { this.assi--; this.g[r][c] = '.'; this.ponti.push({ c, r }); this.ev.push(['ponte', c, r]); } else if (o.f === 'leva') { o.l.t = this.T.leva ?? 16; this.ev.push(['leva', o.l]); } else if (o.f === 'taglia') { const k = this.k(c, r), n = (this.colpi[k] = (this.colpi[k] || 0) + 1); this.ev.push(['colpo', c, r, n]); if (n >= 3) { this.g[r][c] = '.'; this.assi = Math.min(2, this.assi + 1); this.ev.push(['albero', c, r]); } } return true;
  }
  tick(d, px = -99, pz = -99, richiamo = 0) {
    this.t += d; if (this.vinta) return; for (const l of this.leve) l.t = Math.max(0, l.t - d);
    // sheep: they stand where the rail should go, and only move for a whistle or for the train
    for (const b of this.bestie) { b.t -= d; const vic = richiamo && H(b.c * CL - px, b.r * CL - pz) < 7; if (vic || b.t < 0) { b.t = vic ? 5 + this.caso() * 4 : 2.5 + this.caso() * 3; let best = null, bv = -1e9; for (const [a, e] of DIR) { const c = b.c + a, r = b.r + e; if (!this.libera(c, r) || r < 0 || Math.abs(c - (b.c0 ??= b.c)) > 2 || Math.abs(r - (b.r0 ??= b.r)) > 3) continue; const v = vic ? H(c * CL - px, r * CL - pz) + this.caso() * 0.5 : this.caso() * 3; if (v > bv) { bv = v; best = [c, r]; } } if (best) { b.c = best[0]; b.r = best[1]; if (vic) this.ev.push(['bela', b]); } } const k = Math.min(1, d * 3.2), dx = b.c - b.x, dz = b.r - b.z, l = H(dx, dz); if (l > 0.01) { b.x += (dx / l) * Math.min(l, k); b.z += (dz / l) * Math.min(l, k); b.yaw = Math.atan2(dx, dz); } b.v = l > 0.03 ? 1 : 0; }
    // the fast one: it has its own line, its own timetable, and no intention of stopping unless it is told
    for (const q of this.inc) { const stop = this.leve.some((l) => l.t > 0 && l.q === q); q.t -= d; if (q.z < -90) { if (q.t <= 0) { q.z = -14; this.ev.push(['rapido', q]); } } else { const lim = this.fermaR(q), v = stop && q.z < lim ? Math.min(q.v, Math.max(0, (lim - q.z) * 2.5)) : q.v; q.vv = v; q.z += v * d; if (q.z > this.R + 16) { q.z = -99; q.t = this.T.ogni ?? 13; } } }
    if (this.fermo > 0) { this.fermo -= d; if (this.fermo <= 0) { if (this.partita && !this.arrivo && this.davanti < 0.5) { this.fermo = 0.35; return; } this.fermo = 0; this.ev.push([this.partita ? 'riparte' : 'parte']); this.partita = true; } return; }
    this.viaggio += d; const v = (this.va = this.v * (1 + this.viaggio * 0.0016) * (this.arrivo ? 2.4 : 1)); this.s += v * d; const i = Math.floor(this.s), q = this.via[i]; if (q && this.ult !== i) { this.ult = i; this.ev.push(['cella', q]); for (const p of this.pass) if (!p.su && Math.abs(p.c - q.c) + Math.abs(p.r - q.r) === 1) { p.su = true; this.ev.push(['sale', p]); } }
    for (const e of this.inc) if (e.z > -90) for (let k = 0; k < 4; k++) { const z = e.z - k * 1.1; for (let j = Math.floor(this.coda); j <= i; j++) { const w = this.via[j]; if (w && w.tipo === 'x' && w.c === e.c && Math.abs(w.r - z) < 0.85 && this.s > j + 0.15 && this.coda < j + 0.9 && e.vv > 0.5) return this.deraglia('rapido', e); } }
    if (this.s >= this.via.length - 0.04) { if (this.arrivo) { this.s = this.via.length - 0.04; this.vinta = true; this.ev.push(['vinta']); } else { this.s = this.via.length - 0.05; this.deraglia('fine'); } }
  }
  fermaR(q) { const x = this.via.filter((w) => w.tipo === 'x' && w.c === q.c).map((w) => w.r); return (x.length ? Math.min(...x) : this.R / 2) - 1.6; }
  deraglia(perche, e) { if (perche === 'rapido') { e.z = -99; e.t = this.T.ogni ?? 13; } this.fuori++; this.fermo = 7.5; this.ev.push(['fuori', perche]); }
  // nowhere to go: nothing free around the last rail
  get murata() { const h = this.testa; return !this.arrivo && !DIR.some(([a, b]) => this.libera(h.c + a, h.r + b) || (this.cella(h.c + a, h.r + b) === 'W') || this.cella(h.c + a, h.r + b) === 'T'); }
}
