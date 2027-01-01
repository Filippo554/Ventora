// A board on a wave. The slope gives speed and takes it back, the pocket pushes, the lip throws, and the barrel is worth more the deeper one stays.
// Everything here runs without a picture: M is the wave (engine/mareggio.js), and in = { gira, tuffa, frena, salta, mano, gy, gx }.
import { clamp, damp, lerp, mulberry32 } from '../engine/noise.js';
import { terna, TR, LI } from '../engine/mareggio.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, TAU = PI * 2, st = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const PRESE = ['Presa Semplice', 'Presa della Nonna', 'Presa di Traverso'];
const GIRI = ['', 'Mezzo Giro', 'Giro Intero', 'Giro e Mezzo', 'Due Giri', 'Due Giri e Mezzo', 'Tre Giri', 'Troppi Giri'], VG = [0, 120, 350, 700, 1200, 1900, 2800, 4000];
export class Tavola {
  constructor(M, o = {}) { Object.assign(this, { M, j: 0, x: 12, v: 0.3, th: 0, w: 12, T: terna(), aria: null, cad: 0, sal: 0, punti: 0, cat: [], base: 0, mol: 0, tc: 0, tubo: 0, tubi: 0, tubMax: 0, prof: 0, lean: 0, acc: 0, eve: [], filo: 0, cadute: 0, salti: 0, giri: 0, alt: 0, giu: 0, tSu: 9, dist: 0, mano: -1, scossa: 0, fisso: false }, o); M.terna(this.x, this.v, this.T); }
  ev(k, o = {}) { this.eve.push({ k, ...o }); }
  // ---------------------------------------------------------------- what a gesture is worth: less when it is repeated, more the longer the chain
  trucco(nome, pt, t = 2.6) { const n = this.cat.filter((q) => q === nome).length, p = Math.round(pt * [1, 0.6, 0.35, 0.2][Math.min(3, n)]); this.cat.push(nome); this.base += p; this.mol = Math.min(12, n ? this.mol + 0.25 : Math.floor(this.mol) + 1); this.tc = Math.max(this.tc, t); this.ev('trucco', { nome, p, n }); }
  incassa() { if (!this.base) return; const p = Math.round(this.base * Math.max(1, Math.floor(this.mol))); this.punti += p; if (this.cat.length) this.ev('incassa', { p, n: this.cat.length, m: Math.floor(this.mol) }); this.base = 0; this.mol = 0; this.cat = []; this.tc = 0; }
  perdi() { this.base = 0; this.mol = 0; this.cat = []; this.tc = 0; }
  // ---------------------------------------------------------------- one step
  step(d, i) {
    const M = this.M, T = this.T; this.t = (this.t || 0) + d; this.sal = Math.max(0, this.sal - d); this.scossa = Math.max(0, this.scossa - d); if (this.cad > 0) return this.sotto(d); if (this.aria) return this.vola(d, i); M.terna(this.x, this.v, T); const g = clamp(i.gira || 0, -1, 1), L = M.L, pend = T.b.y, parete = st(0.15, 0.23, this.v), psi = (this.v - TR) / (LI - TR) * T.pt;
    // the board turns; left alone it lies along the wave
    const ve = 2.1 + 0.9 * st(8, 14, this.w); this.gv = damp(this.gv || 0, g * ve, 11, d); this.th += this.gv * d; if (Math.abs(g) < 0.1) { const a = Math.abs(this.th); if (a < 1.9) this.th -= Math.sign(this.th) * Math.min(a, d * (0.9 + 0.5 * a)); } this.th = clamp(this.th, -2.75, 2.75); this.lean = damp(this.lean, g * st(5, 12, this.w), 8, d); this.acc = damp(this.acc, i.tuffa ? 1 : i.frena ? 0.5 : 0.25 + 0.3 * Math.abs(g) + (this.tubo > 0 ? 0.35 : 0), 7, d);
    // speed
    const tasca = st(-2.5, 1.5, this.x) * (1 - 0.94 * st(L * 1.05, L * 3, this.x)), P = (i.tuffa ? 6.1 : 4.7) * tasca * lerp(0.62, 1, parete) * (M.cs / 10); let a = P - 0.031 * this.w * this.w * (1 - 0.3 * (i.tuffa ? 1 : 0)) * (10 / M.cs) - 9 * pend * S(this.th) * (S(this.th) > 0 ? 0.62 : 1); if (i.frena) a -= 8.5; if (!parete) a -= 1.6; this.w = clamp(this.w + a * d, 4.2, 27);
    // along, and up
    const vx = this.w * K(this.th) - M.cs + Math.max(0, 5 - this.x) * (this.aiuto ?? 0.4); let up = this.w * S(this.th); const so = clamp(psi - 1.95, 0, 2); if (so > 0) up -= so * Math.max(0, 15.5 - this.w) * 1.3; else if (parete && this.w < 7) up -= (7 - this.w) * 0.7 * pend; this.x += vx * d; this.v += up / T.lv * d; this.dist += this.w * d; this.vx = vx; this.vu = up;
    // the flat in front
    if (this.v < 0.1) { this.v = Math.max(this.v, 0.088); if (this.th < 0) this.th = Math.min(0, this.th + d * 3.2); }
    if (this.v < 0.17) this.giu = 1.1; else this.giu = Math.max(0, this.giu - d); if (this.giu > 0 && this.v > 0.2 && this.th > 0.55 && this.w > M.cs * 1.12 && !this.cur) { this.cur = 2.2; this.trucco('Curvone', 60, 1.6); } this.cur = Math.max(0, (this.cur || 0) - d);
    if (Math.abs(this.th) > 2.25) { if (!this.tor) { this.tor = 1; this.trucco('Torno Indietro', 160); } } else if (Math.abs(this.th) < 1.2) this.tor = 0;
    // the lip
    if (this.th > 0.5 && this.v > 0.44) this.tSu = 0; else this.tSu += d; if (this.v > 0.43 && T.pt < 2.5 && this.tSu < 0.7 && this.th < -0.1 && !this.sch) { this.sch = 1.4; this.trucco('Schiaffo', 190); this.ev('schiaffo'); this.w += 1.5; } this.sch = Math.max(0, (this.sch || 0) - d);
    if (i.salta && !this.sal) { const lab = this.v > 0.47 && T.pt < 2.5; return this.lancia(lab ? 1 : 0, 1); }
    if (this.v >= LI - 0.012) { if (T.pt > 2.5) { this.v = LI - 0.012; this.trucco('Giro Tondo', 2500, 3); this.ev('tondo'); return this.lancia(2, 0); } if (S(this.th) * this.w > 3.6) return this.lancia(1, 0); this.v = LI - 0.012; if (this.th > 0) this.th = Math.max(0, this.th - d * 5); this.filo += d; if (this.filo > 0.55) { this.filo = -0.5; this.trucco('Sul Filo', 110, 1.4); } } else if (this.v < LI - 0.05) this.filo = Math.max(0, this.filo - d);
    // inside
    const den = this.x < L * 0.72 && T.pt > 2.7 && this.v > 0.155 && this.v < 0.52; if (den) { if (!this.tubo) this.ev('dentro'); this.prof = clamp(1 - this.x / (L * 0.72), 0, 1); this.tubo += d; this.tubi += d; this.tubMax = Math.max(this.tubMax, this.tubo); this.base += d * (180 + 420 * this.prof); this.tc = Math.max(this.tc, 1.3); if (this.mol < 1) this.mol = 1; if (this.tubo > 0.9 && !this.tuN) { this.tuN = 1; this.trucco('Tubo', 250); } if (this.tubo > 3 && this.tuN < 2) { this.tuN = 2; this.trucco('Tubo Lungo', 600); } if (this.tubo > 6 && this.tuN < 3) { this.tuN = 3; this.trucco('Casa Mia', 1200); } } else if (this.tubo) { if (this.tubo > 0.9 && this.x >= L * 0.6) { this.ev('fuori', { t: this.tubo }); this.trucco('Uscita Pulita', 300); } this.tubo = 0; this.tuN = 0; this.prof = 0; }
    if (this.tc > 0) { if ((this.tc -= d) <= 0) this.incassa(); } if (this.x < -1.5) { this.scossa = 0.2; this.w = Math.min(this.w + 5 * d, M.cs + 1); if (this.x < -4.5) return this.cade('schiuma'); } if (this.x > L * 4.4) this.x = L * 4.4;
  }
  // ---------------------------------------------------------------- in the air it is already written where the water will be again
  lancia(tipo, pop) {
    const M = this.M, T = this.T; M.terna(this.x, this.v, T); const su = Math.max(0, S(this.th)) * this.w, g = 11.5; let vy, tv = this.v, vx = this.vx ?? 0; if (tipo === 1) { vy = Math.min(13.5, 2.2 + su * 0.78 + (pop ? 2.3 : 0)); tv = 0.3; vx = clamp(vx, -5, 6); } else if (tipo === 2) { vy = -1; tv = 0.1; vx = 3; } else vy = 4.3 + 0.1 * this.w; const P = T.p.clone(); let t = tipo ? (vy + Math.sqrt(vy * vy + 2 * g * 3)) / g : 2 * vy / g, xa = this.x + vx * t, o; for (let k = 0; k < 4; k++) { xa = clamp(this.x + vx * t, 4, M.L * 4); o = M.sez(xa, tv); t = (vy + Math.sqrt(Math.max(0.5, vy * vy + 2 * g * Math.max(-1, P.y - o.y)))) / g; } if (tipo === 2) t = Math.max(t, 0.75);
    this.aria = { t: 0, T: t, x0: this.x, x1: xa, y0: P.y, z0: P.z, y1: o.y, z1: o.z, vy: (o.y - P.y) / t + g * t / 2, g, tv, tipo, ry: 0, rx: 0, vr: 0, vf: 0, presa: -1, tp: 0, prese: [], p: P, n0: T.n.clone(), th: this.th, alt: 0 }; if (tipo === 1) { this.salti++; this.ev('lancio', { su }); } else this.ev('salto'); this.tubo = 0; this.tuN = 0; this.prof = 0; this.filo = 0;
  }
  vola(d, i) {
    const a = this.aria, M = this.M; a.t += d; const u = Math.min(1, a.t / a.T), re = a.T - a.t; a.p.set(lerp(a.x0, a.x1, u), a.y0 + a.vy * a.t - a.g * a.t * a.t / 2, lerp(a.z0, a.z1, u)); a.alt = Math.max(a.alt, a.p.y - a.y0); this.x = a.p.x; this.acc = damp(this.acc, 0.75, 6, d); this.tc = Math.max(this.tc, 0.6);
    a.vr = damp(a.vr, (i.gira || 0) * 9.2, 5, d); a.vf = damp(a.vf, (i.gy || 0) * 7.6, 5, d); if (re > 0.36) a.ry += a.vr * d; if (re > 0.24) a.rx += a.vf * d; if (re <= 0.36) { const qa = Math.round(a.ry / PI) * PI; a.ry += (qa - a.ry) * (1 - Math.exp(-d * 10)); } if (re <= 0.24) { const qf = Math.round(a.rx / TAU) * TAU; if (Math.abs(a.rx - qf) < 1.5) a.rx += (qf - a.rx) * (1 - Math.exp(-d * 11)); }
    if (i.mano >= 0 && re > 0.15) { if (a.presa !== i.mano) { a.presa = i.mano; if (!a.prese.includes(i.mano)) a.prese.push(i.mano); } a.tp += d; } else a.presa = -1; if (a.t >= a.T) this.atterra();
  }
  atterra() {
    const a = this.aria, M = this.M; this.aria = null; this.sal = 0.12; const n = Math.round(Math.abs(a.ry) / PI), f = Math.round(Math.abs(a.rx) / TAU), ef = Math.abs(a.rx - Math.round(a.rx / TAU) * TAU), er = Math.abs(a.ry - Math.round(a.ry / PI) * PI); this.v = a.tv; this.th = a.tipo ? -0.35 : a.th * 0.5; M.terna(this.x, this.v, this.T); if (ef > 0.85 || er > 0.95) return this.cade('storto');
    if (n) { this.giri += n; this.trucco(GIRI[Math.min(7, n)], VG[Math.min(7, n)], 3.2); } if (f) this.trucco(f > 1 ? 'Due Capriole' : a.rx > 0 ? 'Capriola' : 'Capriola all\'Indietro', f > 1 ? 2000 : 650, 3.2); for (const p of a.prese) this.trucco(PRESE[p], 90 + Math.round(a.tp * 160 / a.prese.length), 3.2); if (a.tipo === 1 && a.alt > 2.2) this.trucco(a.alt > 5 ? 'Volo Altissimo' : 'Volo', Math.round(a.alt * 55), 3.2); this.alt = Math.max(this.alt, a.alt); this.w = clamp(this.w + (n + f ? 2.5 : 1), 9, 24); this.ev('terra', { n, f, tipo: a.tipo, forte: a.alt });
  }
  cade(perche) { this.aria = null; this.cad = 2.1; this.cadute++; this.perdi(); this.tubo = 0; this.tuN = 0; this.prof = 0; this.ev('caduta', { perche }); }
  // she holds whoever falls, and puts them back where it is calm
  sotto(d) { const M = this.M; this.cad -= d; const u = 1 - this.cad / 2.1; this.x = damp(this.x, M.L * 1.25, 1.6, d); this.v = damp(this.v, 0.27, 2.4, d); this.th = damp(this.th, 0, 5, d); this.w = lerp(6, M.cs + 1.5, clamp(u, 0, 1)); M.terna(this.x, this.v, this.T); if (this.cad <= 0) { this.cad = 0; this.sal = 0.3; this.ev('risale'); } }
  urta(forte = 1) { if (this.cad > 0 || this.scu > this.t) return; this.scu = this.t + 1.2; this.w *= 0.55; this.scossa = 0.5; if (forte > 1) return this.cade('urto'); this.perdi(); this.ev('urto'); }
}
// ---------------------------------------------------------------- what comes along: things lost, things in the way, lights to follow
export class Corrente {
  constructor(M, sea, seme = 1) { this.M = M; this.R = sea; this.r = mulberry32(seme * 977 + 13); this.t = 0; this.cose = []; this.id = 0; this.prese = []; this.tl = 5; this.to = 9; this.tb = sea.tubi || [11, 23, 8.5]; this.aperto = false; this.persi = (sea.cose || []).map((nome, i) => ({ nome, t: sea.durata * [0.2, 0.47, 0.72][i], i, preso: false })); this.luciT = 0; this.nl = 0; }
  nuova(o) { const c = { id: ++this.id, t: 0, ...o }; this.cose.push(c); return c; }
  step(d, tav) {
    const M = this.M, R = this.R, r = this.r, [b0, bp, bd] = this.tb; this.t += d; const fin = this.t > R.durata - 9, ap = fin || (this.t > b0 && (this.t - b0) % bp < bd); this.apre = ap && !this.aperto; this.chiude = !ap && this.aperto; this.aperto = ap; M.B = damp(M.B, ap ? 1 : 0.5, 1.5, d); M.L = damp(M.L, (R.L || 19) * (ap ? 1.1 : 0.85), 0.8, d);
    for (const p of this.persi) if (!p.preso && !p.vivo && this.t > p.t && !fin) { p.vivo = true; this.nuova({ k: 'persa', nome: p.nome, i: p.i, x: Math.max(tav[0].x, 8) + 34, v: 0.24 + 0.2 * r(), vx: -2.6 - r() }); p.t = this.t + 17; }
    if (!fin && R.ostacoli && (this.to -= d) < 0) { this.to = lerp(R.ogni[0], R.ogni[1], r()); const k = R.ostacoli[Math.floor(r() * R.ostacoli.length)], x = tav[0].x + lerp(10, 24, r()), T = 5.2; this.nuova({ k: 'galla', tipo: k, x: x + (M.cs - 3) * T * 0.55, z: M.cw * T, a: r() * TAU, sc: 1 }); }
    if (!fin && (this.tl -= d) < 0) { this.tl = 6.5 + 4 * r(); const f = Math.floor(r() * 4), x = Math.max(6, tav[0].x) + 20, n = f === 3 ? 6 : 8; this.nl++; for (let i = 0; i < n; i++) this.nuova({ k: 'luce', g: this.nl, n, x: x + i * 2.5, v: f === 0 ? 0.3 + 0.14 * S(i * 0.9) : f === 1 ? 0.18 + i * 0.045 : f === 2 ? 0.46 - i * 0.032 : 0.58, su: f === 3 ? 0.8 + 2.6 * S((i + 0.5) / n * PI) : 0, vx: -1.2 }); }
    for (let k = this.cose.length - 1; k >= 0; k--) {
      const c = this.cose[k]; c.t += d; if (c.k === 'galla') { c.x -= (M.cs - 1.5) * d * 0.55; c.z -= M.cw * d; if (c.z > M.sez(c.x, LI).z) c.v = M.trova(c.x, c.z); else { c.via = (c.via || 0) + d; c.v = Math.min(0.97, LI + c.via * 0.35); } if (c.via > 1.3) { this.cose.splice(k, 1); continue; } } else { c.x += c.vx * d; if (c.x < -3) { if (c.k === 'persa') this.persi[c.i].vivo = false; this.cose.splice(k, 1); continue; } }
      for (const t of tav) { if (t.cad > 0) continue; const P = t.aria ? t.aria.p : t.T.p, o = M.sez(c.x, Math.min(c.v, 1)), dx = c.x - t.x, su = (c.su || 0), dy = o.y + su - P.y - (c.k === 'galla' ? 0 : 0.5), dz = o.z + (su ? 0.4 : 0) - P.z, q = dx * dx + dy * dy + dz * dz; if (c.k === 'galla') { if (!c.toc && !t.aria && q < 2.1) { c.toc = 1; t.urta(1); } else if (!c.toc && t.aria && Math.abs(dx) < 1.6 && dy < 0.3 && !c.sal && Math.abs(dz) < 2.5) { c.sal = 1; t.trucco(R.sopra || 'Permesso!', 220, 2.6); } } else if (q < (c.k === 'persa' ? 5.5 : 4.4)) { c.preso = t.j; if (c.k === 'persa') { this.persi[c.i].preso = true; this.prese.push(c.nome); t.ev('persa', { nome: c.nome, i: c.i }); t.punti += 500; } else { const g = (this.gr ||= {}), n = (g[c.g] = (g[c.g] || 0) + 1); t.ev('luce', { n }); t.base += 15; t.tc = Math.max(t.tc, 1.1); if (t.mol < 1) t.mol = 1; if (n === c.n) t.trucco('Tutte le Luci', 260); } this.cose.splice(k, 1); break; } }
    }
  }
}
