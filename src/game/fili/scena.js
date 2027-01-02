// The stage: what stands on it, what comes across it, what the public is waiting for. No pictures here, only what is true.
// B: a low thing (feet go over it, or on it)   A: a tall thing (the threads cannot cross it)   R: a tall thing with thorns
// H: something to take with a raised hand      G: a mark on the boards with a gesture to make   T: a trapeze that carries whoever holds it
// M: a stretch of cloth sea                    X: the place where a thread gives way
import { Marionetta, ALT, TE, PE, BA, ML, MR, FL, FR } from './marionetta.js';
const S = Math.sin, K = Math.cos, H = Math.hypot, TAU = Math.PI * 2, cl = (x, a, b) => (x < a ? a : x > b ? b : x);
export const Z0 = -2.5, Z1 = 1.55, BATT = 60 / 126, GESTI = ['S', 'D', 'B', 'U', 'I'];
const BUIO = { S: [1, 0, 0, 0], D: [0, 1, 0, 0], B: [1, 1, 0, 0], U: [null, null, 1, 0], I: [null, null, 0, 1] };
export class Scena {
  constructor(T) {
    this.T = T; this.t = 0; this.L = T.L; this.ev = []; this.urti = 0; this.fine = false; this.tempo = 0; this.coro = 0; this.B = []; this.A = []; this.Hh = []; this.G = []; this.M = []; this.X = []; this.Tr = [];
    for (const c of T.cose) { const o = { ...c, x0: c.x, z0: c.z ?? 0, y: c.y ?? 0, vx: 0, vz: 0, vy: 0 }; if (c.t === 'B') this.B.push(o); else if (c.t === 'A' || c.t === 'R') this.A.push(o); else if (c.t === 'H') this.Hh.push(o); else if (c.t === 'G') this.G.push({ ...o, k: 0, fatto: false }); else if (c.t === 'M') this.M.push(o); else if (c.t === 'X') this.X.push(o); else if (c.t === 'T') this.Tr.push({ ...o, u: 0, q: 0, hx: o.x, hy: o.y }); }
    const m = (this.m = new Marionetta(T.x0 ?? 1.4, 0)); m.suolo = (p, q, r) => this.suolo(p, q, r); m.muro = (a, b, c, d) => this.muro(a, b, c, d); m.trema = T.trema || 0; if (T.volo) { m.reggi = 1e9; m.alz = 0.4; } this.raf = 0; this.fiamma = 1; this.spada = !!T.spada; this.rA = 0; this.cool = 0; this.bagno = 0; if (T.drago) this.D = { st: 'entra', t: 2.2, v: 3, x: 9.3, z: 0, n: 0, y: 3.2, fx: null, cz: 0 }; if (T.valzer) this.V = { i: 0, ok: 0, t0: BATT * 6, lista: T.valzer.split('').map((g, i) => ({ g, t: BATT * 9 + i * BATT * 6, k: 0, fatto: 0 })) }; this.tick(1 / 60); this.ev.length = 0;
  }
  get presi() { return this.Hh.filter((h) => h.preso).length; } get gesti() { return this.G.filter((g) => g.fatto).length; }
  get chiesto() { return this.Hh.filter((h) => !h.extra).length + this.G.length; } get avuto() { return this.Hh.filter((h) => h.preso && !h.extra).length + this.gesti; }
  // moving scenery: a slow wave around the place where it was nailed
  muovi(d) { for (const o of [...this.B, ...this.A, ...this.Hh]) { const q = o.mv; if (!q || o.preso) continue; const a = S((this.t / q.T + (q.f || 0)) * TAU) * q.a, x = o.x, z = o.z, y = o.y; if (q.asse === 'x') o.x = o.x0 + a; else if (q.asse === 'z') o.z = o.z0 + a; else o.y = (o.y0 ??= o.y) + a; if (q.corre) { const w = q.corre[1] - q.corre[0], u = (((this.t / q.T + (q.f || 0)) % 1) + 1) % 1; o.x = q.corre[1] - u * w; } o.vx = (o.x - x) / d; o.vz = ((o.z ?? 0) - (z ?? 0)) / d; o.vy = (o.y - y) / d; if (Math.abs(o.vx) > 9) o.vx = 0; } }
  suolo(p, q, r) {
    let y = 0; for (const b of this.B) { if (b.male || b.giu) continue; const h = b.h + (b.y || 0), w = b.w / 2 + r * 0.7, e = b.d / 2 + r * 0.7, x = p[0] - b.x, z = p[2] - b.z; if (Math.abs(x) >= w || Math.abs(z) >= e) continue; if (q[1] - r > h - 0.1 || p[1] - r > h - 0.06) { if (h > y) { y = h; if (p[1] < h + r + 0.02) { p[0] += b.vx / 120 / 9; p[2] += b.vz / 120 / 9; } } } else { const a = w - Math.abs(x), c = e - Math.abs(z), sx = Math.abs(q[0] - b.x) >= w - 0.02, sz = Math.abs(q[2] - b.z) >= e - 0.02; if (sx && !sz ? true : sz && !sx ? false : a < c) p[0] = b.x + w * Math.sign(x || 1); else p[2] = b.z + e * Math.sign(z || 1); this.tocca = b; } } return y;
  }
  muro(x0, z0, X, Z) {
    X = cl(X, 0.5, this.L + 0.6); Z = cl(Z, Z0, Z1); const sup = this.m; for (const a of this.A) { if (a.alto && this.m.cy < a.alto) continue; const w = a.w / 2 + 0.26, e = a.d / 2 + 0.26, x = X - a.x, z = Z - a.z; if (Math.abs(x) >= w || Math.abs(z) >= e) continue; const p = w - Math.abs(x), q = e - Math.abs(z), ox = Math.abs(x0 - a.x) >= w - 0.01, oz = Math.abs(z0 - a.z) >= e - 0.01; if (ox && !oz ? true : oz && !ox ? false : p < q) X = a.x + w * Math.sign(x || 1); else Z = a.z + e * Math.sign(z || 1); this.contro = 0.1; if (a.t === 'R' && this.cool <= 0) { this.inciampo('impiglia', 1.6); sup.preso = 0.75; } } return [X, Z];
  }
  inciampo(k, c = 1.2) { if (!this.via) return; this.urti++; this.cool = c; this.ev.push(k); }
  posa() { const m = this.m; return [m.su[0] > 0.75 ? 1 : 0, m.su[1] > 0.75 ? 1 : 0, m.cy > ALT + 0.55 ? 1 : 0, m.cy < ALT - 0.5 ? 1 : 0]; }
  fa(g) { const p = this.posa(), q = BUIO[g]; return q.every((v, i) => v === null || v === p[i]); }
  tick(dt) { this.acc = Math.min((this.acc || 0) + dt, 0.1); while (this.acc >= 1 / 60 - 1e-9) { this.acc -= 1 / 60; this.passo(1 / 60); } }
  passo(d) {
    const m = this.m, T = this.T, P = m.P; this.t += d; if (!this.fine && this.via) this.tempo += d; this.cool -= d; this.contro = (this.contro || 0) - d; this.muovi(d); const r0 = m.su[1];
    for (const g of this.Tr) { if (g.chi != null) { g.u = Math.min(1, g.u + d / g.dur); const e = g.u * g.u * (3 - 2 * g.u); g.hx = g.x0 + (g.x1 - g.x0) * e; g.hy = g.y + S(g.u * Math.PI) * g.arco; } else if (g.u > 0) { g.u = Math.max(0, g.u - d / g.dur); const e = g.u * g.u * (3 - 2 * g.u); g.hx = g.x0 + (g.x1 - g.x0) * e; g.hy = g.y + S(g.u * Math.PI) * g.arco; } else { g.hx = g.x0 + S(this.t * 1.7) * 0.12; g.hy = g.y; } }
    const tr = this.Tr.find((g) => g.chi != null); if (tr) { const n = m.in; if (!(tr.chi ? n.r : n.l)) { tr.chi = null; this.ev.push('lascia'); } else { m.in = { x: 0, z: 0, su: false, giu: false, l: !tr.chi, r: !!tr.chi }; m.cx = tr.hx + (tr.chi ? -0.3 : 0.3); m.cz += (tr.z - m.cz) * 0.1; m.cyB = tr.hy + 2.15; m.tick(0); m.cy += (m.cyB - m.cy) * 0.2; } }
    m.appeso = !!(tr && tr.chi != null); if (m.appeso) { const cy = m.cyB; for (let i = 0; i < 2; i++) { const s = m.cy; m.passo(); m.cy = s + (cy - s) * 0.25; const h = P[tr.chi ? MR : ML]; h[0] = tr.hx; h[1] = tr.hy; h[2] = tr.z; } } else { m.passo(); m.passo(); } for (const e of m.ev.splice(0)) this.ev.push(e);
    // taken with the hand: raised, and near enough
    for (const i of [0, 1]) { if (m.tagli.has(i ? 'manoR' : 'manoL')) continue; if (m.su[i] < 0.5) continue; const h = P[i ? MR : ML]; for (const o of this.Hh) if (!o.preso && H(h[0] - o.x, (h[1] - o.y) * 0.9, h[2] - o.z) < (o.r || 0.42)) { o.preso = true; o.mano = i; o.tp = this.t; this.ev.push('prende'); this.ult = o; } for (const g of this.Tr) if (g.chi == null && g.u < 0.05 && H(h[0] - g.hx, h[1] - g.hy, h[2] - g.z) < 0.5) { g.chi = i; this.ev.push('appeso'); } }
    for (const g of this.G) { if (g.fatto) continue; const v = H(m.x - g.x, m.z - g.z) < 0.62; g.vic = v; if (v && this.fa(g.g)) { g.k += d; if (g.k > 0.55) { g.fatto = true; this.ev.push('gesto'); this.ult = g; } } else g.k = Math.max(0, g.k - d * 2); }
    for (const x of this.X) if (!x.fatto && m.cx > x.x) { x.fatto = true; m.tagli.add(x.filo); this.ev.push('tac'); this.ult = x; }
    // cloth water: it does not drown anybody, it holds them by the feet
    let giu = 0; for (const s of this.M) { const a = Math.min(P[FL][1], P[FR][1]), b = this.B.some((q) => !q.male && Math.abs(m.x - q.x) < q.w / 2 + 0.15 && Math.abs(m.z - q.z) < q.d / 2 + 0.15); if (m.x > s.x - s.w / 2 && m.x < s.x + s.w / 2 && a < 0.28 && !b) giu = 1; } m.lento = giu ? 0.45 : T.lento || 1; if (giu && !this.bagno && this.cool <= 0) this.inciampo('bagnato', 1.5); this.bagno = giu;
    for (const b of this.B) if (b.male && !b.spenta && this.cool <= 0) { const h = b.h + (b.y || 0); if (P.some((p, i) => i !== ML && i !== MR && Math.abs(p[0] - b.x) < b.w / 2 && Math.abs(p[2] - b.z) < b.d / 2 && p[1] < h)) { this.inciampo('botta', 1.4); for (const p of m.Q) p[0] -= Math.sign(b.vx || -1) * 0.02; } }
    if (T.notte) this.vento(d); if (this.D) this.drago(d, r0); if (this.V) this.ballo(d); if (T.soffio) m.ventoX = this.soffio(this.t); 
    if (!this.fine && !this.D && !this.V) { if (m.x > this.L - 0.45 && m.x < this.L + 1 && (T.volo || this.posa()[3])) { this.ik = (this.ik || 0) + d; if (this.ik > (T.volo ? 0.2 : 0.7)) this.chiude(); } else this.ik = 0; }
  }
  chiude() { this.fine = true; this.ev.push('fine'); }
  // the wind on the night act: it says so a second before; whoever bends over the flame keeps it
  raffica(t) { const p = this.T.notte; for (const a of p) { if (t > a - 1.1 && t < a) return -1; if (t >= a && t < a + 1.5) return 1; } return 0; }
  vento(d) { const r = this.raffica(this.tempo); if (r !== this.raf) { if (r < 0) this.ev.push('fischio'); if (r > 0) this.ev.push('raffica'); this.raf = r; } const m = this.m; m.ventoX = r > 0 ? -2.2 : 0; if (this.buio > 0) { this.buio -= d; this.fiamma = Math.max(0, 1 - this.buio / 1.6); return; } if (r > 0 && !(m.cy < ALT - 0.45)) { this.fiamma -= d / 0.75; if (this.fiamma <= 0) { this.fiamma = 0; this.buio = 1.6; this.inciampo('spenta', 1); } } else this.fiamma = Math.min(1, this.fiamma + d / 1.2); }
  // three mice inside a cardboard dragon
  drago(d, r0) {
    const D = this.D, m = this.m; if (this.via) D.t -= d; if (this.spada && r0 > 0.8 && !m.in.r && !D.fen) { D.fen = 1; this.ev.push('fendente'); if (D.st === 'morde' && D.y < 1.5 && H(m.x + 0.5 - D.hx, m.z - D.z) < 1.75) { D.v--; this.ev.push(D.v > 0 ? 'colpito' : 'vinto'); D.st = D.v > 0 ? 'male' : 'giu'; D.t = D.v > 0 ? 1.6 : 3.4; for (const b of this.B) if (b.male) b.spenta = true; } } if (m.in.r) D.fen = 0;
    const F = this.B.find((b) => b.male), C = this.A.find((a) => a.catena); const via = (s, t) => { D.st = s; D.t = t; this.ev.push('d_' + s); };
    if (D.st === 'entra' && D.t <= 0) via('gonfia', 1.1); else if (D.st === 'gonfia' && D.t <= 0) { via('sputa', 3.2); F.x = D.x - 1.2; F.spenta = false; } else if (D.st === 'sputa') { F.x -= 3.1 * d; F.vx = -3.1; if (D.t <= 0 || F.x < -1) { F.x = -20; F.spenta = true; D.cz = cl(m.z, -1.6, 0.9); via('mira', 1.0); } } else if (D.st === 'mira') { D.z += (D.cz - D.z) * 4 * d; if (D.t <= 0) via('morde', 2.7); } else if (D.st === 'morde' && D.t <= 0) via('coda', 2.6); else if (D.st === 'coda') { C.x = cl(8.5 - (2.6 - D.t) * 3.6, -3, 9); C.z = D.cz > -0.4 ? 0.65 : -1.35; if (D.t <= 0) { C.x = -20; via('gonfia', 0.9); } } else if (D.st === 'male' && D.t <= 0) { D.n++; via('gonfia', 0.9); } else if (D.st === 'giu' && D.t <= 0) this.chiude();
    if (D.st !== 'coda') C.x = -20; const giu = D.st === 'morde' ? 0.75 : D.st === 'giu' ? 0.3 : D.st === 'male' ? 2.6 : 3.1; D.y += (giu - D.y) * (D.st === 'morde' ? 5 : 2.5) * d; D.hx = D.st === 'morde' ? D.x - 3.4 : D.x - 0.9; D.px = (D.px ?? D.hx) + (D.hx - (D.px ?? D.hx)) * 5 * d; if (D.st === 'morde' && D.t < 2.1 && D.t > 1.8 && this.cool <= 0 && H(m.x - D.px, m.z - D.z) < 0.6) this.inciampo('morso', 1.4);
  }
  // six beats a figure: made when its card reaches the line
  ballo(d) { const V = this.V, t = this.tempo; for (const q of V.lista) { if (q.fatto) continue; if (Math.abs(t - q.t) < 0.32 && this.fa(q.g)) { q.k += d; if (q.k > 0.12) { q.fatto = 1; V.ok++; this.ev.push('figura'); } } else if (t > q.t + 0.34) { q.fatto = -1; this.ev.push('mancata'); } } if (t > V.lista[V.lista.length - 1].t + 2.2) { this.urti = V.lista.length - V.ok; this.chiude(); } }
  soffio(t) { const q = this.T.soffio; return S((t / q[1]) * TAU) * q[0]; }
  voto() { const T = this.T; let s = 1; const b = this.V ? this.V.ok >= this.V.lista.length * 0.7 : this.D ? this.tempo < 60 : this.avuto >= this.chiesto; if (b) s |= 2; if (this.V ? this.V.ok >= this.V.lista.length * 0.92 : this.urti <= (T.grazia ?? 2)) s |= 4; return s; }
}
