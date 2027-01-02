// The hand, and the people who watch it. An orchestra has no clock: it has the last beat it was given, and a guess about the next.
import { curva } from './brani.js';
const H = Math.hypot, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export const VIE = { 2: ['giu', 'su'], 3: ['giu', 'des', 'su'], 4: ['giu', 'sin', 'des', 'su'] }; // what a beat looks like
// reads a moving point (in heights of the screen) and says: here, a beat, this wide
export class Mano {
  constructor() { this.x = 0; this.y = 0; this.zero(); this.da = 9; }
  zero() { this.vx = this.vy = 0; this.pk = 0; this.dx = this.dy = 0; this.l = 0; this.ox = this.x; this.oy = this.y; }
  // drifts towards a place without that counting as a movement
  centro(x, y, d, v = 1.2) { const k = 1 - Math.exp(-d * v), a = (x - this.x) * k, b = (y - this.y) * k; this.x += a; this.ox += a; this.y += b; this.oy += b; }
  // returns null or { amp, dir }
  muovi(dx, dy, d) {
    this.da += d; const X = this.x + dx, Y = this.y + dy; this.x = cl(X, -0.85, 0.85); this.y = cl(Y, -0.5, 0.5); this.ox -= X - this.x; this.oy -= Y - this.y; if (d <= 0) return null; const k = 1 - Math.exp(-d * 38); this.vx += (dx / d - this.vx) * k; this.vy += (dy / d - this.vy) * k; const v = H(this.vx, this.vy); this.l += H(dx, dy);
    if (v > this.pk) { this.pk = v; this.dx = this.vx / v; this.dy = this.vy / v; } const gira = v > 0.04 && (this.vx * this.dx + this.vy * this.dy) / v < 0.25, L = H(this.x - this.ox, this.y - this.oy);
    if (this.pk > 0.085 && L > 0.024 && this.da > 0.17 && (v < this.pk * 0.4 || gira)) { const ax = this.x - this.ox, ay = this.y - this.oy, o = { amp: ampiezza(L), dir: Math.abs(ay) > Math.abs(ax) * 0.9 ? (ay > 0 ? 'giu' : 'su') : ax > 0 ? 'des' : 'sin' }; this.da = 0; this.zero(); return o; }
    if (v < 0.02) { this.pk *= Math.exp(-d * 7); if (this.pk < 0.04) this.zero(); } return null;
  }
}
export const ampiezza = (L) => cl(Math.pow(cl((L - 0.02) / 0.5, 0, 1), 0.72), 0.05, 1);
const NT = 0.17, NF = 0.2;
export class Orchestra {
  constructor(B) { this.B = B; this.pos = -1; this.ult = -2; this.om = B.tempo[0][1] / 60; this.corr = 0; this.st = 'attesa'; this.t = 0; this.tu = 0; this.din = B.forza[0][1]; this.amp = this.din; this.sez = [0, 1, 2, 3, 4].map((i) => (B.da.includes(i) ? 1 : 0)); this.att = B.att.map(([k, s]) => ({ k, s, st: 0 })); this.cor = B.cor.map(([k, T]) => ({ k, T, st: 0, t: 0 })); this.voti = []; this.ie = 0; this.ev = []; this.fermo = 0; this.cv = null; this.sp = 1; }
  bpm(k) { return curva(this.B.tempo, cl(k, 0, this.B.l)); } forza(k) { return curva(this.B.forza, cl(k, 0, this.B.l)); }
  get finito() { return this.st === 'fine'; }
  // somebody moved a hand, this wide
  gesto(amp, dir) {
    if (this.st === 'fine' || this.cv) return null; this.amp = amp; if (this.st === 'attesa') { this.st = 'levare'; this.pos = -1; this.ult = -1; this.tu = this.t; this.om = this.bpm(0) / 60; this.din = amp; this.ev.push({ k: 'levare' }); return { k: -1, v: 1 }; }
    const k = Math.max(this.ult + 1, Math.round(this.pos)); if (k > this.B.l - 1 + 1e-6) return null; if (k - this.pos > 0.62) return null; const iv = (this.t - this.tu) / (k - this.ult), ge = cl(1 / Math.max(iv, 0.05), this.om * 0.55, this.om * 1.8), a = this.bpm(k) / 60; if (this.st !== 'levare') this.om += (ge - this.om) * 0.62; else this.om += (cl(ge, a * 0.7, a * 1.4) - this.om) * 0.5; this.om = cl(this.om, 0.5, 3.6); this.corr = cl(k - this.pos, -0.5, 0.62); this.st = 'suona'; this.fermo = 0;
    const et = Math.abs(Math.log2(ge / a)), ef = Math.abs(amp - this.forza(k)), vt = cl(1 - (et - NT) / 0.25, 0, 1), vf = cl(1 - (ef - NF) / 0.25, 0, 1); for (let j = this.ult + 1; j < k; j++) if (j >= 0) this.voti[j] = { t: 0, f: 0 }; this.voti[k] = { t: vt, f: vf, dir }; this.ult = k; this.tu = this.t; const c = this.cor.find((q) => q.k === k && !q.st); if (c) c.st = 1; this.ev.push({ k: 'batte', i: k, t: vt, f: vf, ge, a, dir, amp }); return { k, t: vt, f: vf };
  }
  // come in, you lot
  attacco(s) { let m = null; for (const a of this.att) if (!a.st && Math.abs(a.k - this.pos) < 1.5 && (!m || Math.abs(a.k - this.pos) < Math.abs(m.k - this.pos))) m = a; if (!m) { this.ev.push({ k: 'vuoto', s }); return 0; } if (s !== undefined && s !== null && Math.abs(s - m.s) > 1) { this.ev.push({ k: 'sbaglia', s, a: m }); return 0; } m.st = 1; m.p = m.k - this.pos; this.ev.push({ k: 'attacco', a: m }); return 1; }
  // hold everything, and let go
  tieni(v) { if (this.cv) { if (!v && this.cv.t > 0.12) this.lascia(); return; } }
  lascia() { const c = this.cv; c.st = 2; c.v = Math.abs(c.t - c.T) < 0.3 + c.T * 0.3 ? 1 : 0; this.cv = null; this.om = this.bpm(c.k + 1) / 60; this.corr = 0; this.tu = this.t; this.ult = c.k; this.ev.push({ k: 'taglio', c }); if (c.k >= this.B.l - 1) this.chiude(); }
  chiude() { this.st = 'fine'; this.ev.push({ k: 'fine' }); }
  passo(d, tiene) {
    this.t += d; this.din += (this.amp - this.din) * (1 - Math.exp(-d * 5)); if (this.st === 'attesa' || this.st === 'fine') return; if (this.cv) { this.cv.t += d; this.cv.su = tiene; if (tiene) this.cv.ha = 1; if ((this.cv.ha && !tiene) || this.cv.t > this.cv.T * 1.9 + 0.6) this.lascia(); return; }
    const pr = this.ult + 1, ol = this.pos - pr; let v = this.om; if (this.corr) { const c = this.corr * (1 - Math.exp(-d * this.om * 5)); this.corr -= c; this.pos += Math.max(c, -v * d * 0.8); if (Math.abs(this.corr) < 0.002) this.corr = 0; } const fin = this.ult >= this.B.l - 1; if (ol > 0 && !fin) { v *= cl(1 - ol / 0.42, 0, 1); if (v < this.om * 0.3) { this.fermo += d; if (this.fermo > 1.1 && this.fermo - d <= 1.1) this.ev.push({ k: 'smarriti' }); } } this.sp = v; this.pos += v * d;
    for (const c of this.cor) if (c.st === 1 && this.pos >= c.k + 0.02) { c.st = 1.5; this.cv = c; this.pos = c.k + 0.02; this.ev.push({ k: 'corona', c }); return; } else if (!c.st && this.pos > c.k + 0.6 && this.ult > c.k) c.st = 3;
    for (const a of this.att) { if (!a.st && this.pos > a.k + 1.5) { a.st = 3; this.ev.push({ k: 'mancato', a }); } const s = a.st === 1 ? 1 : a.st === 3 ? 0.55 : null; if (s !== null && this.pos >= a.k - 0.05) this.sez[a.s] = Math.max(this.sez[a.s], s); } if (this.pos >= this.B.l) { this.pos = this.B.l; this.chiude(); }
  }
  // the notes due before `fino` seconds from now: [note, in how many seconds, how long, how loud]
  note(av = 0.045) { const o = [], E = this.B.ev; if (this.st === 'attesa') return o; const v = Math.max(this.sp, 0.35), q = this.st === 'fine' ? 1e9 : this.cv ? this.pos : this.pos + v * av; while (this.ie < E.length && E[this.ie].t <= q + 1e-6) { const e = E[this.ie++], p = this.sez[e.s]; if (p > 0) o.push({ e, tra: this.st === 'fine' ? 0 : Math.max(0, (e.t - this.pos) / v), d: e.d / Math.max(this.om, 0.5), v: e.v * p * (0.16 + 1.15 * this.din * this.din + 0.3 * this.din) }); } return o; }
  get mano() { const v = this.voti.filter(Boolean); return v.length ? v.reduce((a, q) => a + q.t * 0.5 + q.f * 0.5, 0) / Math.max(v.length, this.ult + 1) : 0; }
  get entrati() { return this.att.filter((a) => a.st === 1).length; } get tenute() { return this.cor.filter((c) => c.v).length; }
  voto() { return (this.finito ? 1 : 0) | (this.mano >= 0.72 ? 2 : 0) | (this.entrati === this.att.length && this.tenute === this.cor.length ? 4 : 0); }
}
// someone who has done this before. Returns what the hand does this frame: { amp, dir } or nothing, an entry, and whether it holds
export class Direttore {
  constructor(O, err = 0) { this.O = O; this.pr = 0.5; this.err = err; this.r = 7; }
  caso() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647 - 0.5; }
  fa(d) { const O = this.O, o = { g: null, s: null, tiene: false }; if (O.cv) { o.tiene = O.cv.t < O.cv.T; this.pr = O.t + 60 / O.bpm(O.cv.k + 1); this.pk = O.cv.k + 1; return o; } if (O.st === 'attesa') { this.pr -= d; if (this.pr <= 0) { o.g = { amp: O.forza(0), dir: 'su' }; this.pk = 0; this.pr = O.t + 60 / O.bpm(0); } return o; } if (O.t + d * 0.5 >= this.pr && this.pk < O.B.l) { const V = VIE[O.B.bat]; o.g = { amp: cl(O.forza(this.pk) + this.caso() * this.err * 0.4, 0.05, 1), dir: V[this.pk % O.B.bat] }; this.pk++; this.pr += (60 / O.bpm(this.pk)) * (1 + this.caso() * this.err * 0.4); } const a = O.att.find((q) => !q.st && Math.abs(q.k - O.pos) < 0.3); if (a) o.s = a.s; return o; }
}
// ---------------------------------------------------------------- the little light to follow
// where the hand turns at each beat; each leg is about one unit long, and the unit is how loud it should be
const PT = { giu: [0, 0.5], su: [0, -0.5] }, PT3 = { ...PT, des: [0.87, 0] }, PT4 = { ...PT, sin: [-0.62, 0.05], des: [0.62, 0.05] };
export const lungo = (f) => 0.02 + 0.5 * Math.pow(cl(f, 0.05, 1), 1 / 0.72);
export class Guida {
  constructor(O) { this.O = O; this.k = -1; this.t0 = 0; this.t1 = 1.1; this.a = [0, 0]; this.b = this.punto(-1); this.x = this.y = 0; this.f = 0; }
  punto(k) { const B = this.O.B, V = VIE[B.bat], n = V[((k % B.bat) + B.bat) % B.bat], q = (B.bat === 2 ? PT : B.bat === 3 ? PT3 : PT4)[n], L = lungo(this.O.forza(Math.max(k, 0))); return [q[0] * L, q[1] * L]; }
  va(k, da) { this.k = k; this.a = [this.x, this.y]; this.b = this.punto(k); this.t0 = da; this.t1 = da + 60 / this.O.bpm(k); }
  // after the orchestra has lived its frame; ev: what happened in it
  segui(ev) {
    const O = this.O; for (const e of ev) { if (e.k === 'levare') { this.x = this.b[0]; this.y = this.b[1]; this.va(0, O.t); } else if (e.k === 'batte') { const er = cl(O.t - this.t1, -0.4, 0.4), s = this.k === e.i && Math.abs(er) < 0.2 ? this.t1 + er * 0.3 : O.t; this.va(e.i + 1, s); } else if (e.k === 'taglio') this.va(e.c.k + 1, O.t); }
    if (O.st === 'attesa') { if (O.t > this.t1 + 0.7) { this.t0 = O.t; this.t1 = O.t + 1.1; this.a = [0, lungo(O.forza(0)) * 0.5]; } } else if (!O.cv && O.t > this.t1 + 1) { const L = lungo(O.forza(Math.max(this.k, 0))); this.a = [this.b[0] * 0.2, this.b[1] - Math.sign(this.b[1] || 1) * L]; this.t0 = O.t; this.t1 = O.t + 0.8; } if (O.cv) { this.f = 1; return; } const f = (this.f = cl((O.t - this.t0) / (this.t1 - this.t0), 0, 1)), e = f * f * (3 - 2 * f) * (0.35 + 0.65 * f); this.x = this.a[0] + (this.b[0] - this.a[0]) * e; this.y = this.a[1] + (this.b[1] - this.a[1]) * e;
  }
}
