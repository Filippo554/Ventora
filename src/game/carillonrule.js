// The Music Box. One turn of the cylinder lasts a few seconds; when it ends, what you did is done again by a figurine, and you are somebody else. Numbers only.
// A track is remembered as positions, not keys: a figurine always gets where it got, and what it finds there may have changed.
const S = Math.sin, K = Math.cos, hyp = Math.hypot, giusto = (a) => Math.atan2(S(a), K(a));
export const DT = 1 / 60, VEL = 4.3, RAG = 0.3, GOBBA = 0.9, SALTO = 1, GITTATA = 6.4, LX = 7.4, LZ = 4.6;

// muri [x, z, w, d, high?]   vuoti [x, z, w, d]   bassi [x, z, w, d]: nobody gets by with something in hand   alti [x, z, w, d, h]
// pedane [id, x, z]   grate [x, z, w, d, 'ids']   note [x, z, h]   campane [x, z]   sol: a way through, turn by turn
export const STANZE = [
  {
    id: 'primo', nome: 'Una mano in più', T: 12, par: 2, oro: 6, start: [-5, 2.4], tacca: [-1, -3.6], note: [[4.9, 0, 0]], pedane: [['a', -5, -2.2]],
    muri: [[2, -2, 0.3, 2.7], [2, 2, 0.3, 2.7], [4.5, -3.2, 5.3, 0.3], [4.5, 3.2, 5.3, 0.3], [7, 0, 0.3, 6.1]], grate: [[2, 0, 0.3, 1.5, 'a']],
    sol: [[['v', -5, -2.2], ['f', 11.5]], [['f', 0.6], ['v', 1, 0], ['v', 4.6, 0], ['v', 1, 0], ['v', -1, -2.8]]]
  },
  {
    id: 'grate', nome: 'Due grate', T: 12, par: 3, oro: 7, start: [-6, 1], tacca: [-3.6, 3.7], note: [[5.8, 0, 0]], pedane: [['a', -5, -3], ['b', 1, -3]],
    muri: [[-1, -2.7, 0.3, 3.9], [-1, 2.7, 0.3, 3.9], [3, -2.7, 0.3, 3.9], [3, 2.7, 0.3, 3.9]], grate: [[-1, 0, 0.3, 1.5, 'a'], [3, 0, 0.3, 1.5, 'b']],
    sol: [[['v', -5, -3], ['f', 11.5]], [['f', 0.8], ['v', -2, 0], ['v', 0.2, 0], ['v', 1, -3], ['f', 11.5]], [['f', 0.8], ['v', -2, 0], ['v', 2, 0], ['f', 2.9], ['v', 5.5, 0], ['v', -2, 0], ['v', -3.6, 3]]]
  },
  {
    id: 'scalino', nome: 'Lo scalino', T: 12, par: 2, oro: 7, start: [-5, 2.6], tacca: [-5, -3.2], note: [[4.6, -1.6, 1.6]], alti: [[4.4, -1.6, 3.2, 2.8, 1.6]],
    sol: [[['v', 2.3, -1.4], ['g', 11.5]], [['f', 1.7], ['v', 1, -1.4], ['v', 4.4, -1.6], ['v', 1, -1.6], ['v', -4.4, -2.8]]]
  },
  {
    id: 'vetro', nome: 'Le note sono di vetro', T: 12, par: 2, oro: 7, start: [-5.6, 2.6], tacca: [6.5, -3.6], note: [[-5, -2.4, 0]], vuoti: [[0, -1.1, 2.2, 7]], bassi: [[0, 3.5, 2.2, 2.2]],
    sol: [[['v', -2, 3.6], ['v', 2, 3.6], ['v', 3, -2.2], ['f', 5.4], ['v', 6.2, -3.2]], [['v', -5, -2.4], ['v', -2, -2.2], ['a', 3, -2.2], ['f', 3.9], ['u'], ['f', 11]]]
  },
  {
    id: 'capitano', nome: 'Il Capitano', T: 12, par: 3, oro: 9, start: [-3, 2.4], tacca: [-1.4, 3.8], note: [[6.6, -3.4, 0]], pedane: [['a', -6.2, 3.2]], campane: [[-6, -3.5]],
    muri: [[1, -2.8, 0.3, 3.7], [1, 2.8, 0.3, 3.7], [-3.6, -3.4, 0.3, 2.5]], grate: [[-5.6, -2.1, 3.7, 0.3, 'a']], tric: [1, 0],
    sol: [[['v', -6.2, 3.2], ['f', 11.5]], [['f', 0.9], ['v', -5, -1], ['v', -5.2, -3.2], ['f', 3], ['u'], ['f', 11.5]], [['v', -0.4, 1.7], ['f', 3.3], ['v', 1, 0], ['v', 6, -3], ['v', 1, 0], ['v', -0.3, 0.2], ['v', -0.9, 3.2]]]
  },
  {
    id: 'passaparola', nome: 'Passaparola', T: 18, par: 3, oro: 11, start: [-6, 2.6], tacca: [6.5, -3.8], note: [[-5.6, -2.6, 0]], vuoti: [[-2.5, -1.1, 2, 7], [2.5, -1.1, 2, 7]], bassi: [[-2.5, 3.5, 2, 2.2], [2.5, 3.5, 2, 2.2]],
    sol: [[['v', -4.5, 3.6], ['v', 4.6, 3.6], ['v', 4.4, -1.4], ['f', 9.6], ['v', 6.2, -3.2]], [['v', -4.5, 3.6], ['v', 0, 3.6], ['v', 0, -1.4], ['a', 4.4, -1.4], ['f', 7.4], ['u'], ['f', 17]], [['v', -5.6, -2.6], ['v', -4.2, -1.4], ['a', 0, -1.4], ['f', 5], ['u'], ['f', 17]]]
  },
  {
    id: 'accordo', nome: 'L\'accordo', T: 12, par: 3, oro: 8, start: [0, 1.9], tacca: [4, 3.7], note: [[0, -1.2, 0]], campane: [[-6.3, -3.3], [6.3, -3.3], [-5.6, 3.6]], accordo: { id: 'x', c: [0, 1, 2], fin: 0.7 },
    muri: [[-1.3, -1.2, 0.3, 2.9, 1], [1.3, -1.2, 0.3, 2.9, 1], [0, -2.5, 2.9, 0.3, 1]], grate: [[0, 0.1, 2.3, 0.3, 'x']],
    sol: [[['v', -3, 1], ['v', -5.6, -2.9], ['f', 4], ['u'], ['f', 6]], [['v', 3, 1], ['v', 5.6, -2.9], ['f', 4], ['u'], ['f', 6]], [['v', -4.8, 3.2], ['f', 4], ['u'], ['f', 4.4], ['v', 0, 1.3], ['v', 0, -0.8], ['v', 0, 1.3], ['v', 3.6, 3]]]
  },
  {
    id: 'giostra', nome: 'La giostra', T: 18, par: 3, oro: 11, start: [-6.4, 3.2], tacca: [-6.2, -3.4], note: [[6.5, 0, 0]], disco: { x: -0.6, z: 0, r: 3.9, w: 0.7, rec: 2, gap: 0.5, a0: 2.2 }, pedane: [['a', 3, 0.4, 'disco'], ['b', -0.6, 0]],
    muri: [[4, -2.7, 0.3, 3.9], [4, 2.7, 0.3, 3.9], [5.3, -2.7, 0.3, 3.9], [5.3, 2.7, 0.3, 3.9]], grate: [[4, 0, 0.3, 1.5, 'a'], [5.3, 0, 0.3, 1.5, 'b']],
    sol: [[['p', 'a'], ['f', 17.5]], [['k'], ['f', 17.5]], [['v', 0, 4.35], ['v', 3.5, 3], ['v', 3.5, 0.2], ['f', 5.2], ['v', 6.2, 0], ['v', 3.5, 0], ['v', 3.5, -3], ['v', 0, -4.35], ['v', -5.6, -3]]]
  },
  {
    id: 'compagnia', nome: 'La compagnia al completo', T: 18, par: 5, oro: 14, start: [-4, 2.6], tacca: [6.5, 2.8], note: [[-4.6, -2.8, 1.6], [6, -3.2, 0]], pedane: [['a', -6.6, 3.6], ['b', 2.6, -3.6]],
    alti: [[-4.6, -2.8, 3, 2.4, 1.6]], vuoti: [[0, -1.1, 2.2, 7]], bassi: [[0, 3.5, 2.2, 2.2]], muri: [[4, -3.2, 0.3, 2.9], [5.1, -1.7, 2.1, 0.3]], grate: [[6.8, -1.7, 1.3, 0.3, 'ab']],
    sol: [[['v', -6.6, 3.6], ['f', 17.5]], [['v', -2, 3.6], ['v', 2, 3.6], ['v', 2.6, -3.6], ['f', 17.5]], [['v', -2.7, -2.4], ['g', 17.5]], [['v', -2, 3.6], ['v', 2, 3.6], ['v', 6.7, 0], ['v', 6.7, -2.2], ['v', 6.3, -2.9], ['v', 6.7, -1.8], ['v', 6.7, 2], ['v', 2, -0.7], ['f', 10.2], ['v', 6, 2.4]], [['v', -2, 1], ['v', -2.2, -1.4], ['v', -2.7, -2.4], ['v', -4.4, -2.6], ['v', -3.4, -2.4], ['a', 2, -0.7], ['f', 8.5], ['u'], ['f', 17]]]
  }
];
STANZE.forEach((r) => { r.muri ||= []; r.vuoti ||= []; r.bassi ||= []; r.alti ||= []; r.pedane ||= []; r.grate ||= []; r.campane ||= []; r.N = r.par + 2; });
export const LIBERA = { id: 'libera', nome: 'Giro libero', T: 12, par: 99, oro: 0, N: 10, start: [0, 2.6], tacca: null, note: [], muri: [], vuoti: [], bassi: [], alti: [], pedane: [], grate: [], campane: [] };

// the waltz: a light goes round the floor, in loops; each turn starts a sixth of the circle further on
export const luceValzer = (i, s) => { const a = i * Math.PI / 3 + s * 0.35, b = s * Math.PI / 1.5, r = 2.95; return [S(a) * r + S(a + b) * 0.8, (K(a) * r + K(a + b) * 0.8) * 0.94]; };
export const luceMina = (s, T = 12) => { const u = Math.min(1, s / T), r = 4.1 * Math.pow(S(u * Math.PI), 0.8), a = s * 0.95; return [S(a) * r, K(a) * r * 0.92]; };
export const VALZER = { ...LIBERA, id: 'valzer', nome: 'Il valzer', par: 6, N: 6, perno: true, via: (i) => luceValzer(i, 0) };
export const ORDINE = [...STANZE, VALZER, LIBERA];

const dentro = (b, x, z, m = 0) => Math.abs(x - b[0]) < b[2] / 2 + m && Math.abs(z - b[1]) < b[3] / 2 + m;
// does the segment cross the box?
const taglia = (b, x, z, x1, z1) => { let a = 0, e = 1; for (const [o, d, c, h] of [[x, x1 - x, b[0], b[2] / 2], [z, z1 - z, b[1], b[3] / 2]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(o - c) > h) return false; continue; } const p = (c - h - o) / d, q = (c + h - o) / d; a = Math.max(a, Math.min(p, q)); e = Math.min(e, Math.max(p, q)); } return a <= e; };

export class Giro {
  // tr: the tracks of the figurines already made, oldest first
  constructor(R, tr = []) {
    this.R = R; this.tr = tr; this.n = tr.length; this.fine = Math.round(R.T / DT); this.t = 0; this.ev = []; this.vinta = 0; const i = this.n, [sx, sz] = R.via ? R.via(i) : R.start;
    this.io = { i, x: sx + (R.via ? 0 : (i % 3) * 0.55), z: sz + (R.via ? 0 : (((i / 3) | 0) % 3) * 0.6), h: 0, a: Math.PI, giu: false, nota: -1, vivo: true }; this.io.z = Math.min(LZ - RAG, this.io.z); this.A = [...tr.map((q, k) => ({ i: k, x: q.p[0], z: q.p[1], h: q.p[2], a: q.p[3], giu: false, nota: -1 })), this.io];
    this.p = []; this.atti = []; this.N = R.note.map(([x, z, h], k) => ({ k, x, z, h, x0: x, z0: z, h0: h, st: 'posto', chi: -1, t: 0 })); this.G = R.grate.map(() => 0); this.P = R.pedane.map(([id, x, z, d]) => ({ id, x, z, d: !!d, su: false, x0: x, z0: z })); this.C = R.campane.map(([x, z]) => ({ x, z, t: -99 })); this.ids = {}; this.ap = false; this.gd = R.disco ? R.disco.a0 : 0;
    if (R.tric) this.tric = { x: R.tric[0], z: R.tric[1], x0: R.tric[0], z0: R.tric[1], st: 'guardia', t: 0, a: -Math.PI / 2, v: 0 }; this.scrivi(0);
  }
  get sec() { return this.t * DT; } get finito() { return this.t >= this.fine; } get messe() { return this.N.filter((n) => n.st === 'messa').length; }
  scrivi(f) { const o = this.io; this.p.push(o.x, o.z, o.h, o.a, f); }
  get traccia() { return { p: this.p, n: this.p.length / 5 - 1, atti: this.atti }; }
  // ---------------------------------------------------------------- where one may stand
  suolo(x, z, h, chi) { let y = 0; for (const b of this.R.alti) if (dentro(b, x, z, 0.06) && b[4] <= h + SALTO) y = Math.max(y, b[4]); for (const q of this.A) if (q !== chi && q.giu && hyp(q.x - x, q.z - z) < 0.64 && q.h + GOBBA <= h + SALTO) y = Math.max(y, q.h + GOBBA); return y; }
  chiuso(x, z, o) {
    const R = this.R; if (Math.abs(x) > LX - RAG || Math.abs(z) > LZ - RAG) return true; for (const b of R.muri) if (dentro(b, x, z, RAG)) return true; for (const b of R.vuoti) if (dentro(b, x, z, 0.14)) return true; if (o.nota >= 0) for (const b of R.bassi) if (dentro(b, x, z, 0.1)) return true;
    for (let i = 0; i < R.grate.length; i++) if (this.G[i] < 0.6 && dentro(R.grate[i], x, z, RAG)) return true; for (const b of R.alti) if (b[4] > o.h + SALTO && dentro(b, x, z, RAG)) return true; for (const c of R.campane) if (hyp(c[0] - x, c[1] - z) < 0.52) return true; if (R.tacca && hyp(R.tacca[0] - x, R.tacca[1] - z) < 0.55) return true;
    if (R.perno && hyp(x, z) < 0.62) return true; if (this.tric && hyp(this.tric.x - x, this.tric.z - z) < 0.95) return true; const D = R.disco; if (D) { const l = hyp(x - D.x, z - D.z), l0 = hyp(o.x - D.x, o.z - D.z); if (Math.abs(l - D.rec) < 0.26 && Math.abs(l - D.rec) < Math.abs(l0 - D.rec) + 0.02 && Math.abs(giusto(Math.atan2(x - D.x, z - D.z) - this.gd)) > D.gap) return true; } return false;
  }
  muovi(o, dx, dz) { const q = (x, z) => !this.chiuso(x, z, o); if (q(o.x + dx, o.z + dz)) { o.x += dx; o.z += dz; } else if (q(o.x + dx, o.z)) o.x += dx; else if (q(o.x, o.z + dz)) o.z += dz; }
  // something closed on you, or you came down beside a ledge: to the nearest free spot
  esci(o) { if (!this.chiuso(o.x, o.z, o)) return; for (let r = 0.06; r < 2.4; r += 0.06) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = o.x + S(a) * r, z = o.z + K(a) * r; if (!this.chiuso(x, z, o)) { o.x = x; o.z = z; return; } } }
  // ---------------------------------------------------------------- hands
  // who would catch it: somebody in front, hands free by then
  mira(o) {
    let m = null, b = 9; for (const q of this.A) { if (q === o) continue; let x = q.x, z = q.z; const T = this.tr[q.i]; if (T && !q.vivo) { const l = hyp(x - o.x, z - o.z), k = Math.min(T.n, this.t + Math.round(this.volo(l) / DT)) * 5; x = T.p[k]; z = T.p[k + 1]; } const l = hyp(x - o.x, z - o.z), d = Math.abs(giusto(Math.atan2(x - o.x, z - o.z) - o.a)); if (l < 1.1 || l > GITTATA || d > 0.75) continue; const v = d * 3 + l * 0.1 + (q.nota >= 0 ? 2 : 0); if (v < b) { b = v; m = { x, z, chi: q.i }; } }
    return m || { x: o.x + S(o.a) * 3.4, z: o.z + K(o.a) * 3.4, chi: -1 };
  }
  volo(l) { return 0.34 + l * 0.055; }
  usa(o, m) {
    const c = this.C.findIndex((q) => hyp(q.x - o.x, q.z - o.z) < 1.15); if (c >= 0 && o.nota < 0) { this.C[c].t = this.sec; this.ev.push({ e: 'campana', n: c, o }); if (this.tric) { const T = this.tric, q = this.C[c], l = hyp(q.x - T.x0, q.z - T.z0); if (T.st !== 'ascolta') T.st = 'va'; T.t = 0; T.gx = q.x + (T.x0 - q.x) / l * 1.9; T.gz = q.z + (T.z0 - q.z) / l * 1.9; } return; }
    o.a = Math.atan2(m.x - o.x, m.z - o.z); if (o.nota < 0) { this.ev.push({ e: 'mima', o }); return; } const n = this.N[o.nota], l = hyp(m.x - o.x, m.z - o.z); n.st = 'aria'; n.chi = o.i; n.t = 0; n.d = this.volo(l); n.ax = o.x; n.az = o.z; n.ah = o.h + 1.1; n.bx = m.x; n.bz = m.z; o.nota = -1; o.tn = this.t; this.ev.push({ e: 'lancia', o, n });
  }
  rompi(n) { this.ev.push({ e: 'rompe', n, x: n.x, z: n.z, h: n.h }); n.st = 'rotta'; n.t = 0; n.chi = -1; }
  // ---------------------------------------------------------------- one sixtieth of a second
  passo(I = {}) {
    if (this.finito) return this.ev = []; this.ev = []; this.t++; const R = this.R, o = this.io, t = this.t, D = R.disco; if (D) this.gd += D.w * DT; for (const p of this.P) if (p.d) { const l = hyp(p.x0 - D.x, p.z0 - D.z), a = Math.atan2(p.x0 - D.x, p.z0 - D.z) + this.gd - D.a0; p.x = D.x + S(a) * l; p.z = D.z + K(a) * l; }
    for (const q of this.A) { const T = this.tr[q.i]; if (q.vivo) continue; const k = Math.min(t, T.n) * 5; q.x = T.p[k]; q.z = T.p[k + 1]; q.h = T.p[k + 2]; q.a = T.p[k + 3]; q.giu = !!T.p[k + 4]; }
    // plates, then the grates: they never close on anybody
    this.ids = {}; for (const p of this.P) { const su = this.A.some((q) => q.h < 0.2 && hyp(q.x - p.x, q.z - p.z) < 0.68); if (su !== p.su) { p.su = su; this.ev.push({ e: su ? 'giu' : 'su', p }); } this.ids[p.id] = su; } if (R.accordo) this.ids[R.accordo.id] = this.ap;
    R.grate.forEach((g, i) => { const ap = [...g[4]].every((k) => this.ids[k]) || (this.G[i] > 0.6 && this.A.some((q) => dentro(g, q.x, q.z, 0.28))), v = this.G[i]; this.G[i] = Math.max(0, Math.min(1, v + (ap ? 1 : -1) * 3.4 * DT)); if ((v < 0.01 && ap) || (v > 0.99 && !ap)) this.ev.push({ e: 'grata', i, ap }); });
    if (D && o.h < 0.2 && hyp(o.x - D.x, o.z - D.z) < D.r) { const x = o.x - D.x, z = o.z - D.z, w = D.w * DT, c = K(w), s = S(w); o.x = D.x + x * c + z * s; o.z = D.z - x * s + z * c; o.a += w; }
    o.giu = !!I.giu && o.nota < 0; const l = hyp(I.x || 0, I.z || 0); if (l > 0.12 && !o.giu) { const v = Math.min(1, l) * VEL * DT; this.muovi(o, I.x / l * v, I.z / l * v); o.a += giusto(Math.atan2(I.x, I.z) - o.a) * 0.24; o.v = Math.min(1, l); } else o.v = 0;
    const h = this.suolo(o.x, o.z, o.h, o); if (Math.abs(h - o.h) > 0.3) this.ev.push({ e: h > o.h ? 'sale' : 'scende', o }); o.h = h; if (!o.via) this.esci(o);
    for (const q of this.A) if (!q.vivo) for (const a of this.tr[q.i].atti) if (a.t === t) this.usa(q, a); if (I.usa) { const m = this.mira(o); this.atti.push({ t, x: m.x, z: m.z }); this.usa(o, m); }
    if (R.accordo && !this.ap && R.accordo.c.every((c) => this.sec - this.C[c].t < R.accordo.fin)) { this.ap = true; this.ev.push({ e: 'accordo' }); }
    // the notes
    for (const n of this.N) {
      if (n.st === 'posto') { const q = this.A.find((a) => a.nota < 0 && !a.giu && Math.abs(a.h - n.h) < 0.7 && hyp(a.x - n.x, a.z - n.z) < 0.85); if (q) { n.st = 'mano'; n.chi = q.i; q.nota = n.k; this.ev.push({ e: 'prende', o: q, n }); } } else if (n.st === 'rotta') { if ((n.t += DT) > 0.9) { n.st = 'posto'; n.x = n.x0; n.z = n.z0; n.h = n.h0; } } else if (n.st === 'aria') {
        n.t += DT; const u = Math.min(1, n.t / n.d), x = n.ax + (n.bx - n.ax) * u, z = n.az + (n.bz - n.az) * u; if (R.muri.some((b) => b[4] && taglia(b, n.x, n.z, x, z))) { this.rompi(n); continue; } n.x = x; n.z = z; n.h = n.ah + (0.7 - n.ah) * u + S(u * Math.PI) * (0.8 + n.d); if (u < 1) continue;
        let q = null, b = 1.25; for (const a of this.A) { const d = hyp(a.x - x, a.z - z); if (a.nota < 0 && !a.giu && a.i !== n.chi && d < b) { b = d; q = a; } } if (q) { n.st = 'mano'; n.chi = q.i; q.nota = n.k; this.ev.push({ e: 'afferra', o: q, n }); } else this.rompi(n);
      }
      if (n.st === 'mano') { const q = this.A[n.chi]; n.x = q.x; n.z = q.z; n.h = q.h; if (R.tacca && q.h < 0.2 && hyp(q.x - R.tacca[0], q.z - R.tacca[1]) < 1.15) { n.st = 'messa'; q.nota = -1; n.t = this.sec; this.ev.push({ e: 'messa', n, o: q }); if (this.messe === this.N.length) { this.vinta = this.sec; this.ev.push({ e: 'vinta' }); } } }
    }
    if (this.tric) this.capitano(this.tric); this.scrivi(o.giu ? 1 : 0); return this.ev;
  }
  // he goes where the bell rang, listens, finds nobody and goes back to his post
  capitano(T) {
    const va = (x, z, v) => { const l = hyp(x - T.x, z - T.z); if (l < v * DT) { T.x = x; T.z = z; return true; } T.a = Math.atan2(x - T.x, z - T.z); T.x += (x - T.x) / l * v * DT; T.z += (z - T.z) / l * v * DT; return false; }; T.t += DT; T.v = T.st === 'va' || T.st === 'torna' ? 1 : 0;
    if (T.st === 'va') { if (va(T.gx, T.gz, 3.6)) { T.st = 'ascolta'; T.t = 0; this.ev.push({ e: 'ascolta' }); } } else if (T.st === 'ascolta') { if (T.t > 1.5) { T.st = 'torna'; this.ev.push({ e: 'torna' }); } } else if (T.st === 'torna') { if (va(T.x0, T.z0, 3.6)) { T.st = 'guardia'; T.a = -Math.PI / 2; } }
  }
}
export const stelle = (R, g) => 1 | (g.n + 1 <= R.par ? 2 : 0) | (g.vinta <= R.oro ? 4 : 0);

// somebody who knows the way: reads a turn of R.sol and plays it
export class Guida {
  constructor(G, L) { this.G = G; this.L = L; this.k = 0; }
  passo() {
    const G = this.G, o = G.io, c = this.L[this.k]; if (!c) return {}; const [k, x, z] = c, av = () => { this.k++; return {}; }; const verso = (X, Z, m = 0.12) => { const l = hyp(X - o.x, Z - o.z); return l < m ? null : { x: (X - o.x) / l, z: (Z - o.z) / l }; };
    if (k === 'v') return verso(x, z) || av(); if (k === 'f') return G.sec >= x ? av() : {}; if (k === 'g') return G.sec >= x ? av() : { giu: true }; if (k === 'u') { this.k++; return { usa: true }; } if (k === 'a') { const d = giusto(Math.atan2(x - o.x, z - o.z) - o.a); if (Math.abs(d) < 0.3) return av(); o.a += d * 0.3; return {}; }
    if (k === 'p') { const p = G.P.find((q) => q.id === x), D = G.R.disco; if (hyp(p.x - o.x, p.z - o.z) < 0.3) return av(); const a = Math.atan2(o.x - D.x, o.z - D.z), d = giusto(Math.atan2(p.x - D.x, p.z - D.z) - a); if (Math.abs(d) < 0.3) return verso(p.x, p.z, 0.05) || av(); const b = a + Math.sign(d) * 0.35; return verso(D.x + S(b) * 3.5, D.z + K(b) * 3.5); } if (k === 'k') { const D = G.R.disco, a = G.gd, l = hyp(o.x - D.x, o.z - D.z); if (l < 0.3) return av(); if (l < D.rec) return verso(D.x, D.z, 0.1); const q = Math.abs(giusto(Math.atan2(o.x - D.x, o.z - D.z) - a)); return q < 0.25 ? verso(D.x, D.z) : verso(D.x + S(a) * 2.9, D.z + K(a) * 2.9); } return {};
  }
}
// the whole solution, as tracks (the last one is the turn that wins)
export function risolvi(R) { const tr = []; let G; for (const s of R.sol) { G = new Giro(R, tr.slice()); const B = new Guida(G, s); while (!G.finito && !G.vinta) G.passo(B.passo()); tr.push(G.traccia); } return { tr, G }; }
