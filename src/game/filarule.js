// The Long Line, rules only: tiles set down behind whoever walks, what a falling tile reaches, the contraptions on the way, and the rooms.
// Metres and seconds; x to the right, z towards the camera; a heading `a` looks along (sin a, cos a).
import { clamp } from '../engine/noise.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, hyp = Math.hypot; export const giusto = (a) => Math.atan2(S(a), K(a));
export const H = 0.52, W = 0.28, SP = 0.075, PASSO = 0.25, CODA = 0.42, GIRO = 0.85, MAGNETE = 0.85, FUORI = 0.55;
const LARGO = 0.8; // how much of its width really touches

// the tiles come out behind Arin like a toy on a string: the string bends gently, so a line laid by walking always holds
export class Posa {
  constructor(x, z, { a = null, attaccata = false } = {}) { this.x = x; this.z = z; this.a = a; this.prima = !attaccata; }
  muovi(X, Z, coda = CODA) {
    const out = []; for (let n = 0; n < 60; n++) {
      const dx = X - this.x, dz = Z - this.z; if (hyp(dx, dz) < coda + PASSO) break; let a = Math.atan2(dx, dz); if (this.a !== null) a = this.a + clamp(giusto(a - this.a), -GIRO, GIRO);
      if (this.prima) { this.prima = false; out.push([this.x, this.z, a]); } this.x += S(a) * PASSO; this.z += K(a) * PASSO; this.a = a; out.push([this.x, this.z, a]);
    } return out;
  }
}
const ritardo = (f, h) => Math.sqrt(h / H) * (0.045 + 0.2 * Math.pow(Math.max(0, f) / h, 1.6));
const taglia = (ax, az, bx, bz, cx, cz, dx, dz) => { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, cx, cz) * o(ax, az, bx, bz, dx, dz) < 0 && o(cx, cz, dx, dz, ax, az) * o(cx, cz, dx, dz, bx, bz) < 0; };

export class Fila {
  constructor(R) {
    this.R = R; this.T = []; this.celle = new Map(); this.t = 0; this.coda = []; this.va = false; this.usate = 0;
    this.G = (R.gad || []).map((g, n) => ({ ...g, n, st: 0, t0: 0 })); this.C = (R.camp || []).map(([x, z], n) => ({ x, z, n, r: 0.17, st: 0 })); this.M = R.mete.map(([x, z], n) => ({ x, z, n, r: 0.2, st: 0 }));
    const [x, z, a] = R.oro; this.oro = this.nuova(x, z, a, { k: 'oro' }); for (const q of R.pre || []) this.nuova(q[0], q[1], q[2], { k: q[4] || 'pre', s: q[3] || 1, c: q[5] });
  }
  // ---------------------------------------------------------------- the floor
  alt(x, z) { let y = 0; for (const q of this.R.pedane || []) if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) y = Math.max(y, q[4]); return y; }
  solido(x, z, m = 0) { const R = this.R; if (Math.abs(x) > R.w / 2 - m || Math.abs(z) > R.d / 2 - m) return true; for (const s of R.muri || []) { if (s.r) { if (hyp(x - s.x, z - s.z) < s.r + m) return true; } else if (x > s.x - s.a - m && x < s.x + s.a + m && z > s.z - s.b - m && z < s.z + s.b + m) return true; } return false; }
  bagnato(x, z) { return (this.R.no || []).some((q) => x > q[0] && x < q[2] && z > q[1] && z < q[3]); }
  chiave(x, z) { return (Math.floor(x / 0.6) + 500) * 1000 + Math.floor(z / 0.6) + 500; }
  *vicini(x, z, r = 0.6) { const n = Math.ceil(r / 0.6), k = this.chiave(x, z); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = this.celle.get(k + i * 1000 + j); if (c) yield* c; } }
  nuova(x, z, a, o = {}) { const t = { x, z, a, y: this.alt(x, z), s: 1, k: 'arin', st: 0, t0: 0, d: 1, fin: PI / 2, lin: [], ...o }, k = this.chiave(x, z); this.T.push(t); (this.celle.get(k) || this.celle.set(k, []).get(k)).push(t); return t; }
  get resta() { return this.R.n - this.usate; }
  // one of ours: null if there is no room, no tile left, or the floor is wet
  metti(x, z, a) {
    if (this.va || this.resta <= 0) return null; if (this.solido(x, z, 0.05) || this.bagnato(x, z)) return null; for (const g of this.G) if (g.x !== undefined && hyp(x - g.x, z - g.z) < (g.rr || 0.3)) return null;
    for (const q of this.vicini(x, z)) if (hyp(q.x - x, q.z - z) < 0.17 && q.k !== 'campo') { this.lega(q); return null; } this.usate++; const t = this.nuova(x, z, a); this.lega(t); return t;
  }
  // tiles laid one after the other hold hands: whichever way a line is taken, it all goes; where two lines cross, the tile they share holds all four
  lega(t) { const f = this.filo; if (f && f !== t && hyp(f.x - t.x, f.z - t.z) < 0.43 && !f.lin.includes(t)) { f.lin.push(t); t.lin.push(f); } this.filo = t; }
  togli(t) { const i = this.T.indexOf(t); if (i < 0 || t.k !== 'arin') return false; this.T.splice(i, 1); const c = this.celle.get(this.chiave(t.x, t.z)); c.splice(c.indexOf(t), 1); this.usate--; for (const q of t.lin) q.lin.splice(q.lin.indexOf(t), 1); if (this.filo === t) this.filo = null; return true; }
  ultima() { for (let i = this.T.length - 1; i >= 0; i--) if (this.T[i].k === 'arin') return this.T[i]; return null; }
  // where a new line would hold on: the mouth of a contraption, or the nearest tile
  aggancio(x, z) {
    let m = null, l = MAGNETE; for (const g of this.G) for (const [i, o] of (g.out || []).entries()) { const d = hyp(o[0] - x, o[1] - z) - 0.15; if (d < l) { l = d; m = { x: o[0], z: o[1], a: o[2], g, i }; } }
    for (const q of this.vicini(x, z, 0.9)) { const d = hyp(q.x - x, q.z - z) + (this.libera(q) ? 0 : 0.18); if (d < l) { l = d; m = { x: q.x, z: q.z, a: q.a, q }; } } return m;
  }
  // nothing stands in front of it: the end of a line
  libera(q) { for (const e of this.vicini(q.x, q.z)) { if (e === q) continue; const dx = e.x - q.x, dz = e.z - q.z, f = dx * S(q.a) + dz * K(q.a); if (f > 0.1 && f < 0.45 && Math.abs(dx * K(q.a) - dz * S(q.a)) < 0.2) return false; } return true; }
  // Arin lets go: if something worth touching is close, the line goes and touches it
  chiusura(p, X, Z, mie = []) { let m = null, l = 1.05; const v = (x, z, q) => { const d = hyp(x - p.x, z - p.z); if (d < l && hyp(x - X, z - Z) < 0.95) { l = d; m = [x, z, q]; } }; for (const g of this.G) { if (g.in) v(...g.in, 1); if (g.leva) v(...g.leva, 1); } for (const c of [...this.C, ...this.M]) if (!c.st) v(c.x, c.z, 1); if (!m) for (const q of this.vicini(X, Z, 1.2)) if (!mie.includes(q) && q.k !== 'oro') v(q.x, q.z, 0); return m; }
  // ---------------------------------------------------------------- the fall
  avvia() { if (this.va) return; this.va = true; this.t = 0; this.coda = []; this.cadute = 0; this.ev(0, { e: 'cade', q: this.oro, dx: S(this.oro.a), dz: K(this.oro.a) }); }
  alza() { this.va = false; this.t = 0; this.coda = []; this.cadute = 0; for (const q of this.T) { q.st = 0; } for (const g of this.G) { g.st = 0; g.t0 = 0; } for (const c of [...this.C, ...this.M]) c.st = 0; }
  ev(t, o) { o.t = t; let i = this.coda.length; while (i > 0 && this.coda[i - 1].t > t) i--; this.coda.splice(i, 0, o); }
  sbarrata(ax, az, bx, bz) { for (const g of this.G) if (g.tipo === 'cancello' && g.st < 2 && taglia(ax, az, bx, bz, ...g.riga)) return true; return false; }
  // everything a thing of height h, falling from (x,z) along (dx,dz), comes to touch
  tocca(x, z, y, dx, dz, h, w, s, t, io) {
    let vic = 9; const sch = (q, r, f0, fn) => { const X = q.x - x, Z = q.z - z, f = X * dx + Z * dz, l = Math.abs(X * dz - Z * dx); if (f > 0.015 && f < h * 0.95 + f0 && l < r && !this.sbarrata(x, z, q.x, q.z)) { this.ev(t + ritardo(Math.min(f, h * 0.95), h), fn()); return f; } return 0; };
    for (const q of this.vicini(x, z, h)) { if (q === io || q.st || Math.abs(q.y - y) > h * 0.62 || q.s > s * 1.62) continue; if (io?.k === 'campo' && q.k === 'campo') { const X = q.x - x, Z = q.z - z, f = X * dx + Z * dz, l = Math.abs(X * dz - Z * dx); if (f > -0.1 && f < 0.42 && l < 0.4) this.ev(t + 0.05 + 0.13 * hyp(X, Z), { e: 'cade', q, dx, dz }); continue; } const f = sch(q, (w + W * q.s) / 2 * LARGO, 0, () => ({ e: 'cade', q, dx, dz })); if (f && f < vic) vic = f; }
    for (const c of this.C) if (!c.st) sch(c, w / 2 + c.r, 0.1, () => ({ e: 'campana', c })); for (const c of this.M) if (!c.st) sch(c, w / 2 + c.r, 0.1, () => ({ e: 'meta', c })); for (const g of this.G) if (!g.st) { const q = g.in || g.leva; if (q) sch({ x: q[0], z: q[1] }, w / 2 + 0.22, 0.1, () => ({ e: 'gad', g })); } return vic;
  }
  // moves time on and tells what happened
  passo(dt) {
    if (!this.va) return []; const out = []; this.t += dt; let n = 0; while (this.coda.length && this.coda[0].t <= this.t && n++ < 4000) {
      const e = this.coda.shift(), t = e.t; if (e.e === 'cade') {
        const q = e.q; if (q.st) continue; let dx = S(q.a), dz = K(q.a); const k = dx * e.dx + dz * e.dz < -0.25 ? -1 : 1; dx *= k; dz *= k;
        const v = this.tocca(q.x, q.z, q.y, dx, dz, H * q.s, W * q.s, q.s, t, q); q.st = 1; q.t0 = t; q.d = k; q.fin = v < 9 ? PI / 2 - Math.asin(clamp(SP * q.s * 1.15 / v, 0, 0.8)) : PI / 2; this.cadute++; out.push(e);
        for (const n of q.lin) if (!n.st && !this.sbarrata(q.x, q.z, n.x, n.z)) { const X = n.x - q.x, Z = n.z - q.z, l = hyp(X, Z) || 1; this.ev(t + ritardo(l, H) + 0.02, { e: 'cade', q: n, dx: X / l, dz: Z / l }); }
      } else if (e.e === 'campana' || e.e === 'meta') { if (e.c.st) continue; e.c.st = 1; e.c.t0 = t; out.push(e); } else if (e.e === 'gad') { const g = e.g; if (g.st) continue; g.st = 1; g.t0 = t; out.push(e); this.ev(t + g.dur, { e: 'esce', g }); }
      else if (e.e === 'esce') { const g = e.g; g.st = 2; out.push(e); for (const [x, z, a] of g.out || []) this.tocca(x - S(a) * 0.12, z - K(a) * 0.12, this.alt(x, z), S(a), K(a), FUORI + 0.1, 0.42, 1.1, t, null); }
    } if (!this.coda.length && !this.muta) { this.muta = true; out.push({ e: 'ferma' }); } if (this.coda.length) this.muta = false; return out;
  }
  get vinta() { return this.M.every((c) => c.st); } get suonate() { return this.C.filter((c) => c.st).length; }
  get stelle() { return !this.vinta ? 0 : 1 | (this.suonate === this.C.length ? 2 : 0) | (this.usate <= this.R.par ? 4 : 0); }
}

// ---------------------------------------------------------------- the rooms
const riga = (x0, z0, x1, z1, k = 'pre', c) => { const l = hyp(x1 - x0, z1 - z0), n = Math.round(l / PASSO), a = Math.atan2(x1 - x0, z1 - z0); return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, a, 1, k, c]); };
// books, each a little taller than the last
const libri = (x, z, a, S0) => { const o = []; let d = 0; for (const s of S0) { o.push([x + S(a) * d, z + K(a) * d, a, s, 'libro']); d += 0.27 * s + 0.1; } return o; };
export const CAMPO = [54, 28], CD = [0.27, 0.25]; // the great picture: columns, rows, and how far apart
const campo = (x, z) => { const o = []; for (let j = 0; j < CAMPO[1]; j++) for (let i = 0; i < CAMPO[0]; i++) o.push([x + (i - (CAMPO[0] - 1) / 2) * CD[0], z + j * CD[1], 0, 1, 'campo', j * CAMPO[0] + i]); return o; };
const DX = PI / 2, SX = -PI / 2, SU = PI, GIU = 0;
// w, d: size; oro: the first tile; n: how many Arin has; par: how many are enough; mete: what must ring; camp: the little bells;
// muri: what one walks round (r: round; a, b: half sides); no: where nothing stands; pedane: [x0,z0,x1,z1,height]; gad: contraptions
export const STANZE = [
  { id: 'corridoio', nome: 'L\'ingresso', w: 12.5, d: 6.4, oro: [-5.2, 1.5, DX], n: 90, par: 66, mete: [[5.3, -1.4]], camp: [[-2.4, -1.9], [2.5, 1.9]], muri: [{ t: 'poltrona', x: 0.1, z: -0.1, r: 1.05 }, { t: 'pianta', x: -4.9, z: -2.3, r: 0.45 }, { t: 'tavolino', x: 4.9, z: 2.2, r: 0.5 }] },
  { id: 'cucina', nome: 'La cucina', w: 13, d: 7.6, oro: [-5.4, 2.4, SU], n: 110, par: 74, mete: [[5.4, 2.0]], camp: [[-3.2, 2.6], [-4.6, -2.3], [4.4, -1.7]], no: [[-1.15, -3.8, 1.25, 3.8]], pedane: [[3.6, 0.9, 6.5, 3.8, 0.16], [4.5, 0.9, 6.5, 3.8, 0.32]],
    gad: [{ tipo: 'palla', in: [-1.75, -0.6], out: [[2.0, -0.6, DX]], dur: 2.3, x: -1.5, z: -0.6, rr: 0.18 }], muri: [{ t: 'tavolo', x: -3.3, z: 0.4, a: 0.85, b: 0.62 }, { t: 'stufa', x: 4.9, z: -3.2, a: 0.8, b: 0.55 }] },
  { id: 'libreria', nome: 'La biblioteca', w: 13.5, d: 8, oro: [-5.9, 0.2, DX], n: 130, par: 88, mete: [[4.45, -2.35], [5.6, 2.6]], camp: [[-3.6, 2.9], [0.2, 0.9], [2.4, -0.3]], pre: libri(-0.7, -2.35, DX, [1, 1.35, 1.8, 2.4, 3.2, 4.3]), muri: [{ t: 'scaffale', x: -3.7, z: -3.6, a: 1.4, b: 0.35 }, { t: 'poltrona', x: -1.4, z: 1.9, r: 0.85 }, { t: 'mappamondo', x: 3.3, z: 1.3, r: 0.6 }] },
  { id: 'giochi', nome: 'La stanza dei giochi', w: 14, d: 8.6, oro: [-6.1, 3.0, SU], n: 170, par: 122, mete: [[6.1, -3.1], [-1.2, -3.3]], camp: [[-3.9, 0.9], [1.4, -0.2], [5.9, 1.4], [2.7, 3.4]],
    gad: [{ tipo: 'treno', in: [-4.3, -2.6], out: [[3.2, 2.4, SU]], dur: 5.2, giro: [[-4.3, -3.3], [-2.4, -2.4], [0.3, -2.2], [3.9, -1.9], [4.5, 0.6], [3.9, 2.9], [3.2, 2.9]], x: -4.3, z: -3.0, rr: 0.26 }, { tipo: 'catapulta', in: [-0.3, 2.9], out: [[-0.2, -1.5, SU]], dur: 1.7, x: -0.05, z: 2.9, rr: 0.24 }],
    muri: [{ t: 'castello', x: -0.6, z: 0.6, a: 1.45, b: 0.8 }, { t: 'baule', x: -6.1, z: -3.4, a: 0.6, b: 0.45 }, { t: 'orso', x: 6.1, z: 3.4, r: 0.6 }] },
  { id: 'soffitta', nome: 'La soffitta', w: 14.5, d: 8.4, oro: [-6.4, -2.6, DX], n: 190, par: 128, mete: [[6.3, 0.2]], camp: [[-5.6, 3.1], [-0.9, -3.4], [3.7, 3.3], [5.6, -3.2]], no: [[0.7, 2.6, 1.7, 4.2]],
    gad: [{ tipo: 'cancello', leva: [-1.9, 2.9], dur: 1.5, riga: [1.2, -1.1, 1.2, 1.1], x: -1.9, z: 3.2, rr: 0.26 }, { tipo: 'carillon', in: [-3.6, -0.6], out: [[-2.6, -0.6, DX]], dur: 4.6, x: -3.1, z: -0.6, rr: 0.4 }],
    muri: [{ t: 'parete', x: 1.2, z: -2.65, a: 0.12, b: 1.55 }, { t: 'parete', x: 1.2, z: 1.85, a: 0.12, b: 0.75 }, { t: 'baule', x: 4.2, z: -1.6, a: 0.6, b: 0.45 }, { t: 'manichino', x: -6.5, z: 0.9, r: 0.4 }] },
  { id: 'salone', nome: 'Il salone', w: 22, d: 14.5, oro: [-9.9, 5.4, SU], n: 220, par: 130, mete: [[0, 6.3]], camp: [[-9.9, -5.6], [-4.6, -6.4], [4.6, -6.4], [9.9, -5.6], [9.7, 5.2]], pre: campo(0, -3.6), campo: true, muri: [{ t: 'candelabro', x: -8.3, z: 0.6, r: 0.4 }, { t: 'candelabro', x: 8.3, z: 0.6, r: 0.4 }] },
  { id: 'libera', nome: 'Il pavimento tutto tuo', w: 20, d: 12, oro: [-8.6, 4.4, DX], n: 700, par: 0, libera: true, mete: [[8.8, -5.0]], camp: [[-8.6, -4.6], [0, 5.0], [0, -5.0], [8.6, 4.6]], pre: libri(4.4, -0.6, DX, [1, 1.35, 1.8, 2.4, 3.2]), pedane: [[-3, -1.6, 1, 1.6, 0.16], [-2.2, -1, 0.2, 1, 0.32]],
    gad: [{ tipo: 'carillon', in: [-6.0, 0], out: [[-5.0, 0, DX]], dur: 3.2, x: -5.5, z: 0, rr: 0.4 }, { tipo: 'catapulta', in: [3.0, 3.6], out: [[7.2, 3.6, DX]], dur: 1.7, x: 3.25, z: 3.6, rr: 0.24 }], muri: [{ t: 'pianta', x: -9.35, z: -2, r: 0.35 }, { t: 'orso', x: 9.2, z: 1.2, r: 0.6 }] },
];
// what must be laid by hand to prove a room can be done: strokes of [x, z]
export const PROVE = {
  corridoio: [[[-5.2, 1.5], [-3.9, 0.2], [-2.9, -1.75], [-1.4, -1.75], [0.9, -1.6], [1.9, 0.6], [2.8, 1.7], [3.6, 0.6], [4.5, -1.3], [5.2, -1.4]]],
  cucina: [[[-5.4, 2.4], [-5.2, -0.4], [-4.7, -2.1], [-3.2, -1.7], [-1.8, -0.62]], [[2.0, -0.6], [3.2, -1.3], [4.35, -1.55], [5.4, -0.4], [5.4, 1.9]], [[-5.35, 1.7], [-4.7, 1.9], [-3.3, 2.4]]],
  libreria: [[[-5.9, 0.2], [-3, 0.2], [-1.8, -0.9], [-1.5, -2.2], [-0.8, -2.35]], [[-3.6, 0.2], [-2.6, 0.6], [0.1, 0.75], [2.3, -0.15], [4.6, 0.4], [5.55, 2.5]], [[-5, 0.2], [-4.4, 1.4], [-3.7, 2.8]]],
  giochi: [[[-6.1, 3], [-6, 0.4], [-5.4, -1.5], [-4.4, -2.5]], [[-6.05, 2.1], [-4.6, 1.1], [-3.8, 1.05], [-2.8, 2.6], [-0.4, 2.9]], [[-0.2, -1.5], [-0.6, -2.4], [-1.15, -3.2]], [[3.2, 2.4], [3.5, 0.6], [5.0, 1.0], [5.75, 1.3], [5.9, -0.6], [6.1, -3.0]], [[3.4, 1.0], [2.5, 0.1], [1.5, -0.1]]],
  soffitta: [[[-6.4, -2.6], [-5.2, -2.3], [-4.6, -0.7], [-3.7, -0.6]], [[-2.6, -0.6], [-0.6, -0.2], [1.2, 0], [3.4, 0.1], [6.2, 0.2]], [[-5.0, -2.0], [-5.1, 0.4], [-5.3, 2.6], [-4.2, 3.3], [-2.0, 2.92]]],
  salone: [[[-9.9, 5.4], [-9.6, 2], [-9.7, -2], [-9.5, -5.2], [-7, -5.9], [-4.6, -6.1], [-1.5, -5.4], [0, -4.9], [0, -4.1]], [[0, 3.9], [0, 5], [0, 6.2]]],
};
