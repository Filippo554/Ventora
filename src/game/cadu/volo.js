// The rules of falling together: nobody here knows about pictures. The house falls, everything falls; what one sees is only the difference.
import { PEZZI, CASE } from './case.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, H = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), giro = (a) => Math.atan2(S(a), K(a));
export const VF = 30, GIU = 450, QUOTA = 260, MAXH = 12, SU = 9.5, TUFFO = -17; // metres per second of the house; where the sheet opens by itself; where the sail begins
const LIV = { su: [1.15, 1, 0.8, 0.55], giu: [0.5, 1, 1, 1.15], r: [2.6, 2.3, 1.75, 1.25] }; // by mass: -1, 0, 1, 2
export class Volo {
  constructor(n) {
    const T = (this.T = CASE[n]); this.n = n; this.t = 0; this.alt = T.H; this.ev = []; this.fase = 'aria'; this.p = { x: 0, y: 7, z: 9 }; this.v = { x: 0, y: 0, z: 0 }; this.in = { x: 0, z: 0, y: 0, yaw: PI, presa: false, gira: 0, stacca: false }; this.man = null; this.q = 0; this.botte = 0; this.yaw = 0; this.om = T.gira ? 0.5 : 0; this.stord = 0; this.W = { x: 0, z: 0 }; this.pausa = false; this.ok = 0;
    this.P = T.p.map(([k, x, y, z, q, o], i) => ({ k, d: PEZZI[k], i, x, y, z, e: [x, y, z], yaw: q * PI / 2 + 0.3 * S(i * 7), st: o === 'oca' ? 'oca' : 'aria', o, f: i * 1.7, vx: 0, vy: 0, vz: 0, tl: 0.25 + 0.2 * S(i * 3) }));
    this.oche = this.P.filter((p) => p.o === 'oca').map((p, i) => ({ p, i, a: i * PI / 2 + 0.6, r: 15 + (i % 2) * 5, y: [6, -7, 13, 18][i], x: 0, z: 0, giu: 0, st: 'gira', t: 0 })); for (const o of this.oche) this.oca(o, 0);
    this.ful = T.fulmini ? 9 : 1e9; this.scala = (T.p.some((p) => p[0] === 'sopra') ? 2.6 : 0);
  }
  // ---------------------------------------------------------------- where things go
  slot(k, out = {}) { const d = PEZZI[k], [x, y, z, q] = d.s, c = K(this.yaw), s = S(this.yaw), su = this.scala && (k === 'tetto' || k === 'camino') ? this.scala : 0; out.x = x * c + z * s; out.z = -x * s + z * c; out.y = y + su; out.q = q; return out; }
  posti(p) { const g = p.d.gr; return (g ? Object.keys(PEZZI).filter((k) => PEZZI[k].gr === g && this.T.p.some((e) => e[0] === k)) : [p.k]).filter((k) => !this.P.some((e) => e.st === 'casa' && e.posto === k)); }
  messo(k) { return this.P.some((e) => e.st === 'casa' && e.posto === k); }
  get coperto() { return this.P.some((e) => e.st === 'casa' && e.d.tetto); }
  // why it cannot be put yet: nothing, or the reason
  manca(p) { const m = p.d.dopo.filter((k) => this.T.p.some((e) => e[0] === k) && !this.messo(k)); if (m.length) return m[0] === 'davanti' && m.length === 1 ? 'davanti' : m.some((k) => PEZZI[k].tetto) ? 'tetto' : 'muri'; if (this.scala && p.k === 'tetto' && !this.messo('sopra')) return 'sopra'; if (p.d.dentro && this.coperto) return 'coperto'; return ''; }
  giusto(p, k, q = this.q) { const d = PEZZI[k], n = ((q - d.s[3]) % 4 + 4) % 4; return n % (4 / p.d.sym) === 0; }
  meta() { const p = this.man; if (!p) return null; let b = null, bd = 1e9; for (const k of this.posti(p)) { const s = this.slot(k), e = H(s.x - p.x, s.y - p.y, s.z - p.z) + (p.k.startsWith('falda') && !this.giusto(p, k) ? 3 : 0); if (e < bd) { bd = e; b = { ...s, k, d: H(s.x - p.x, s.y - p.y, s.z - p.z), ok: this.giusto(p, k) }; } } return b; }
  // what goes in from above hangs from the hands; a wall is carried in front
  gru(p) { return !!(p.d.dentro || p.d.tetto || p.k === 'camino'); }
  get cima() { return (this.scala && this.messo('sopra') ? this.scala : 0) + (this.P.some((e) => e.st === 'casa' && e.d.tetto && e.k !== 'sopra') ? 5.5 : 3.6); }
  get intera() { return this.P.every((p) => p.st === 'casa'); } get casa() { return this.P.every((p) => !p.d.ess || p.st === 'casa'); }
  vicino() { let b = null, bd = 3.4; const a = this.p; for (const p of this.P) { if (p.st !== 'aria' && p.st !== 'oca') continue; const h = p.d.h, c = K(p.yaw), s = S(p.yaw), dx = a.x - p.x, dz = a.z - p.z, lx = Math.max(0, Math.abs(dx * c - dz * s) - h[0]), lz = Math.max(0, Math.abs(dx * s + dz * c) - h[2]), ly = Math.max(0, Math.abs(a.y - p.y) - h[1]), e = H(lx, ly, lz); if (e < bd) { bd = e; b = p; } } return b; }
  get maniglia() { return !this.man && H(this.p.x, this.p.z) < 3.4 && Math.abs(this.p.y - this.cima - 0.6) < 2.4; }
  staccabile() { if (this.man || !this.coperto) return null; const r = this.P.filter((e) => e.st === 'casa' && e.d.tetto && !this.P.some((q) => q.st === 'casa' && (q.d.dopo.includes(e.posto) || (e.k === 'sopra' && q.k === 'tetto')))); if (!this.P.some((p) => p.d.dentro && p.st !== 'casa')) return null; for (const e of r) if (H(this.p.x - e.x, this.p.z - e.z) < 4.2 && Math.abs(this.p.y - e.y) < 3.2) return e; return null; }
  // ---------------------------------------------------------------- hands
  prendi(p) { const r = ((Math.round((p.yaw - this.yaw) / (PI / 2)) % 4) + 4) % 4; if (p.st === 'oca') { const o = this.oche.find((e) => e.p === p); o.st = 'segue'; o.t = 0; this.ev.push('ruba'); } p.st = 'mano'; p.posto = null; this.man = p; this.q = r; this.ult = p; this.ev.push('prende'); }
  lascia(v = 1) { const p = this.man; if (!p) return; this.man = null; p.st = 'aria'; p.e = [cl(p.x, -24, 24), cl(p.y, -30, 34), cl(p.z, -24, 24)]; p.vx = this.v.x * v; p.vy = this.v.y * v; p.vz = this.v.z * v; this.ev.push('lascia'); }
  metti(p, m) { p.st = 'casa'; p.posto = m.k; p.x = m.x; p.y = m.y; p.z = m.z; p.t0 = this.t; this.man = null; this.ult = p; this.ok++; this.ev.push('messo'); const o = this.oche.find((e) => e.p === p); if (o) o.st = 'via'; if (this.intera) this.ev.push('intera'); else if (this.casa && !this.detC) { this.detC = 1; this.ev.push('casa'); } }
  apri(da) { if (this.fase !== 'aria') return; if (this.man) this.lascia(0); this.fase = 'apre'; this.tardi = da === 'tardi'; if (this.tardi) this.botte++; this.ev.push(this.tardi ? 'tardi' : 'apre'); }
  // the sail: from here on the house is the one that moves
  vela() { this.fase = 'vela'; this.alt = QUOTA; const a = [0.6, 2.4, 4.1, 5.3, 1.3, 3.3, 0.1, 2.0][this.n], r = this.n === 7 ? 72 : 62 + this.n * 3; this.g = { x: S(a) * r, z: K(a) * r, vx: 0, vz: 0, vy: -9.5 }; this.ang = a; }
  get suolo() { return this.T.amici ? 27 : 0; } // how high the place to land is
  aliseo(h = this.alt) { const a = this.ang + 1.2 + S(h * 0.017 + this.n) * 1.5, f = (2.2 + this.n * 0.35) * (0.7 + 0.5 * S(h * 0.03 + 1)); return { x: S(a) * f, z: K(a) * f }; }
  // ---------------------------------------------------------------- birds
  oca(o, d) {
    o.t += d; if (o.st === 'gira') { o.a += d * 7.2 / o.r; const y = o.y + S(this.t * 0.5 + o.i * 2) * 2.2; o.x = S(o.a) * o.r; o.z = K(o.a) * o.r; o.giu = o.a + PI / 2; o.yy = y; const p = o.p; p.x = o.x; p.y = y - 1.0 - p.d.h[1]; p.z = o.z; p.yaw = o.giu + (p.d.h[0] > 1.5 ? PI / 2 : 0); }
    else if (o.st === 'segue') { const p = o.p, a = this.p; if (o.t < 2.2) { o.yy += d * 4; o.x += S(o.giu) * d * 5; o.z += K(o.giu) * d * 5; return; } if (p.st === 'casa') { o.st = 'via'; return; } const tx = p.x - o.x, ty = p.y + p.d.h[1] + 1 - o.yy, tz = p.z - o.z, r = H(tx, ty, tz) || 1, v = 7.4 * d; o.x += (tx / r) * v; o.yy += (ty / r) * v; o.z += (tz / r) * v; o.giu = Math.atan2(tx, tz); if (r < 1.6 && o.t > 3) { if (this.man === p) { this.man = null; this.ev.push('ripresa'); this.ultO = p; } p.st = 'oca'; o.st = 'torna'; o.t = 0; } void a; }
    else if (o.st === 'torna') { const tx = S(o.a) * o.r - o.x, ty = o.y - o.yy, tz = K(o.a) * o.r - o.z, r = H(tx, ty, tz) || 1, v = Math.min(r, 8 * d); o.x += (tx / r) * v; o.yy += (ty / r) * v; o.z += (tz / r) * v; o.giu = Math.atan2(tx, tz); const p = o.p; p.x = o.x; p.y = o.yy - 1 - p.d.h[1]; p.z = o.z; p.yaw = o.giu; if (r < 0.6) { o.st = 'gira'; } }
    else { o.yy += d * 3; o.x += S(o.giu) * d * 9; o.z += K(o.giu) * d * 9; o.giu += d * 0.15; }
  }
  // ---------------------------------------------------------------- one step
  tick(d) {
    if (this.pausa) return; this.t += d; if (this.fase === 'vela') return this.tickV(d); if (this.fase !== 'aria') return; const T = this.T, a = this.p, v = this.v, I = this.in, m = this.man; this.alt -= VF * d;
    // layers of wind
    if (T.vento) { const u = (T.H - this.alt) / (T.H - GIU), i = cl(Math.floor(u * T.vento.length), 0, T.vento.length - 1), w = T.vento[i], f = (u * T.vento.length) % 1, k = Math.min(1, f * 6, (1 - f) * 6); if (i !== this.iv) { if (this.iv != null) this.ev.push('vento'); this.iv = i; } this.W.x = w[0] * 3.4 * k; this.W.z = w[1] * 3.4 * k; }
    // Arin: near the house the house is a shelter
    const im = m ? m.d.m + 1 : 1, st = (this.stord = Math.max(0, this.stord - d)) > 0 ? 0 : 1, fx = S(I.yaw), fz = K(I.yaw), l = H(I.x, I.z), n = (l > 1 ? 1 / l : 1) * MAXH * (m && m.d.m > 0 ? 0.86 : 1) * st, wk = m && m.d.m < 0 ? 1.9 : 1;
    const ri = cl((H(a.x, a.z) - 4) / 9, 0, 1), tx = (fx * I.z - fz * I.x) * n + this.W.x * wk * ri, tz = (fz * I.z + fx * I.x) * n + this.W.z * wk * ri, ty = (I.y > 0 ? I.y * SU * LIV.su[im] : -I.y * TUFFO * LIV.giu[im]) * st, r = 1 - Math.exp(-LIV.r[im] * d); v.x += (tx - v.x) * r; v.y += (ty - v.y) * r; v.z += (tz - v.z) * r;
    { const R = H(a.x, a.z); if (R > 46) { v.x -= (a.x / R) * (R - 46) * d * 4; v.z -= (a.z / R) * (R - 46) * d * 4; } if (a.y > 62) v.y -= (a.y - 62) * d * 4; if (a.y < -66) v.y += (-66 - a.y) * d * 4; }
    a.x += v.x * d; a.y += v.y * d; a.z += v.z * d; this.urta(d);
    // everything else, which the air carries about
    for (const p of this.P) { if (p.st === 'aria') { const e = p.e, k = p.d.m; e[1] = cl(e[1] - k * 0.12 * d, -56, 46); if (T.vento) { e[0] = cl(e[0] + this.W.x * d * 0.22, -23, 23); e[2] = cl(e[2] + this.W.z * d * 0.22, -23, 23); } p.vx *= Math.exp(-1.4 * d); p.vy *= Math.exp(-1.4 * d); p.vz *= Math.exp(-1.4 * d); e[0] += p.vx * d; e[1] += p.vy * d; e[2] += p.vz * d; const R = H(e[0], e[2]), al = Math.abs(e[1] - 2) < 7 + p.d.h[1] ? 7.5 + p.d.h[0] : 0; if (R < al) { const q = ((al - R) * d * 0.7) / (R || 1); e[0] += (e[0] || 1) * q; e[2] += e[2] * q; } const w = this.t * 0.5 + p.f; p.x = e[0] + S(w) * 0.9; p.y = e[1] + S(w * 1.3) * 0.7; p.z = e[2] + K(w * 0.8) * 0.9; p.yaw += d * 0.14 * (p.i % 2 ? 1 : -1); } else if (p.st === 'casa') { const s = this.slot(p.posto); p.x = s.x; p.y = s.y; p.z = s.z; p.yaw = this.yaw + (s.q * PI) / 2; } }
    for (const o of this.oche) this.oca(o, d);
    // what one holds: in front, as far as it is big
    if (this.man) { const p = this.man, Y = this.yaw + (this.q * PI) / 2; p.yaw += giro(Y - p.yaw) * (1 - Math.exp(-11 * d)); const h = p.d.h, g = 0.75 + Math.abs(fx * K(p.yaw) - fz * S(p.yaw)) * h[0] + Math.abs(fx * S(p.yaw) + fz * K(p.yaw)) * h[2]; const gr = this.gru(p), G = gr ? 0.35 : g; this.gp = this.gp == null ? G : this.gp + (G - this.gp) * (1 - Math.exp(-8 * d)); const k = 1 - Math.exp(-14 * d); p.x += (a.x + fx * this.gp - p.x) * k; p.y += (a.y - (gr ? h[1] + 0.75 : 0) - p.y) * k; p.z += (a.z + fz * this.gp - p.z) * k; if (I.gira) { this.q = (this.q + I.gira + 4) % 4; this.ev.push('gira'); } this.attracca(d); } else this.gp = null;
    I.gira = 0;
    if (I.presa) { I.presa = false; if (this.man) this.lascia(); else { const p = this.vicino(); if (this.maniglia && (this.intera || this.alt < 1100)) this.apri('su'); else if (p) this.prendi(p); else { const s = this.staccabile(); if (s) { this.ok--; this.prendi(s); } else if (this.maniglia) this.ev.push('presto'); } } }
    // how the house turns, with its weight all on one side
    if (T.gira) { let x = 0, z = 0, M = 2; for (const p of this.P) if (p.st === 'casa') { const q = PEZZI[p.posto].s, w = p.d.m + 1; x += q[0] * w; z += q[2] * w; M += w * 0.35; } this.sb = H(x, z) / M; const t = this.casa ? 0 : 0.2 + Math.min(0.62, this.sb * 0.2); this.om += (t - this.om) * (1 - Math.exp(-0.9 * d)); this.yaw += this.om * d; }
    // lightning
    if (T.fulmini && (this.ful -= d) < 2.1) { if (!this.av) { this.av = 1; this.ev.push('carica'); } if (this.ful <= 0) { this.av = 0; this.ful = 9.5 + 2 * S(this.t * 3.7); const p = this.man, rip = this.messo('parafulmine') && H(a.x, a.z) < 13 && Math.abs(a.y - 2) < 14; this.ev.push('fulmine'); this.colpito = null; if (p?.d.ferro && !rip) { this.colpito = p; this.man = null; p.st = 'aria'; p.e = [cl(p.x, -20, 20), cl(p.y - 5, -30, 30), cl(p.z, -20, 20)]; p.vy = -9; this.stord = 1.5; v.x *= -0.5; v.z *= -0.5; v.y = 6; this.botte++; this.ev.push('scossa'); } else if (rip || this.messo('parafulmine')) this.ev.push('parato'); } }
    if (this.alt <= GIU) this.apri('tardi');
  }
  attracca(d) {
    const p = this.man, m = (this.M = this.meta()); if (!m) return; const no = this.manca(p); if (m.d < 2.6 && no) { if (!(this.tN > 0)) { this.ev.push('no:' + no); this.tN = 3.2; } this.tN -= d; return; } this.tN = Math.max(0, (this.tN || 0) - d); if (no) return; if (m.d < 2.4 && !m.ok) { if (!(this.tG > 0)) { this.ev.push('storto'); this.tG = 2.6; } this.tG -= d; return; } this.tG = 0; const V = this.v, w = this.om, vx = V.x - m.z * w, vz = V.z + m.x * w, sp = H(vx, V.y, vz);
    if (m.d < 1.75) { if (sp < 7.5) return this.metti(p, m); if (m.d < 1.5) { V.x *= -0.55; V.y *= -0.55; V.z *= -0.55; this.p.x += V.x * 0.12; this.p.y += V.y * 0.12; this.p.z += V.z * 0.12; this.botte++; this.ev.push('botta'); } } else if (m.d < 5) { const k = (1 - m.d / 5) * 7 * d, q = 1 / m.d; V.x += (m.x - p.x) * q * k; V.y += (m.y - p.y) * q * k; V.z += (m.z - p.z) * q * k; if (sp > 5) { const f = Math.exp(-1.1 * d); V.x *= f; V.y *= f; V.z *= f; } }
  }
  // Arin against what has already been put: boxes that turn with the house
  urta(d) {
    const a = this.p, c = K(this.yaw), s = S(this.yaw); let x = a.x * c - a.z * s, z = a.x * s + a.z * c, y = a.y, hit = 0; const R = 0.62; const sp = (bx, by, bz, hx, hy, hz) => { const dx = x - bx, dy = y - by, dz = z - bz, ox = hx + R - Math.abs(dx), oy = hy + R - Math.abs(dy), oz = hz + R - Math.abs(dz); if (ox <= 0 || oy <= 0 || oz <= 0) return; if (ox <= oy && ox <= oz) { x += Math.sign(dx || 1) * ox; hit = 1; } else if (oy <= oz) { y += Math.sign(dy || 1) * oy; hit = 2; } else { z += Math.sign(dz || 1) * oz; hit = 3; } };
    if (Math.abs(x) > 6 || Math.abs(z) > 6 || y < -3 || y > 10) return; sp(0, -0.35, 0, 3.15, 0.35, 2.65); for (const p of this.P) if (p.st === 'casa' && (p.d.ess || p.d.h[1] > 1)) { const q = PEZZI[p.posto].s, o = q[3] % 2, h = p.d.h, su = p.y - q[1]; if (p.k.startsWith('falda') || p.k === 'tetto') { sp(q[0], q[1] + su - 0.45, q[2], h[0], 0.5, h[2]); if (p.k === 'tetto') sp(0, q[1] + su + 0.35, 0, h[0], 0.6, 1.3); } else sp(q[0], q[1] + su, q[2], o ? h[2] : h[0], h[1], o ? h[0] : h[2]); }
    if (!hit) return; const nx = x * c + z * s, nz = -x * s + z * c, V = this.v, q = H(nx - a.x, y - a.y, nz - a.z) || 1, ux = (nx - a.x) / q, uy = (y - a.y) / q, uz = (nz - a.z) / q, vn = V.x * ux + V.y * uy + V.z * uz; if (vn < 0) { V.x -= ux * vn * 1.2; V.y -= uy * vn * 1.2; V.z -= uz * vn * 1.2; if (vn < -6) this.ev.push('tonfo'); } a.x = nx; a.y = y; a.z = nz; if (hit === 2 && this.in.y * uy < -0.1) { const R2 = H(nx, nz) || 1, k = 1 - Math.exp(-6 * d); V.x += ((nx / R2) * 7 - V.x) * k; V.z += ((nz / R2) * 7 - V.z) * k; } // pushing up against a floor one slides out from under it
  }
  tickV(d) {
    const g = this.g, I = this.in, w = this.aliseo(), fx = S(I.yaw), fz = K(I.yaw), l = H(I.x, I.z), n = (l > 1 ? 1 / l : 1) * 8.6, tx = (fx * I.z - fz * I.x) * n + w.x, tz = (fz * I.z + fx * I.x) * n + w.z, r = 1 - Math.exp(-0.95 * d); g.vx += (tx - g.vx) * r; g.vz += (tz - g.vz) * r; g.vy += ((I.y > 0 ? -5.6 : I.y < 0 ? -15 : -9.5) - g.vy) * (1 - Math.exp(-1.6 * d)); g.x += g.vx * d; g.z += g.vz * d; this.alt += g.vy * d; this.W.x = w.x; this.W.z = w.z; this.d = H(g.x, g.z);
    if (this.alt <= this.suolo) { this.alt = this.suolo; this.fase = 'terra'; this.forte = g.vy < -12; if (this.forte) this.botte++; this.ev.push('terra'); }
  }
  get centro() { return this.T.amici ? 5 : 6.5; }
  voto() { return (this.casa ? 1 : 0) | (this.intera ? 2 : 0) | (this.casa && !this.tardi && this.botte <= 2 && this.d <= this.centro ? 4 : 0); }
}
