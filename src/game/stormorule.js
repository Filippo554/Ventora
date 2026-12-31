// The Great Crossing, rules only (no drawing): a flock that flies on rails. The formation is one body: wide it gathers, tight it gets through.
import { clamp, damp, mulberry32 } from '../engine/noise.js';

const S = Math.sin, K0 = Math.cos, PI = Math.PI, TAU = PI * 2, hyp = Math.hypot;
export const BX = 11, Y0 = -4.6, Y1 = 6.6, RIGHE = 6, PASSO = 1.35, LARGO = 1.52, STRETTO = 0.52, GIU = 5.5;

// ---------------------------------------------------------------- what is on the way
class Strada {
  constructor(seme) { this.O = []; this.r = mulberry32(seme); this.n = 0; }
  add(t, s, o = {}) { this.O.push({ t, s, d: 1, i: this.n++, ...o }); return this; }
  muro(s, x0, x1, y0, y1, d = 1.2, k = 'muro') { return this.add('muro', s, { x0, x1, y0, y1, d, k }); }
  // an opening w wide around cx; h: how high the beam is, if there is one
  arco(s, cx, w, h = null, k = 'arco') { const g = this.n; this.add('muro', s, { x0: -40, x1: cx - w / 2, y0: -20, y1: 30, d: 2, k, g, lato: -1 }).add('muro', s, { x0: cx + w / 2, x1: 40, y0: -20, y1: 30, d: 2, k, g, lato: 1 }); if (h !== null) this.add('muro', s, { x0: cx - w / 2, x1: cx + w / 2, y0: h, y1: 30, d: 2, k, g, lato: 0 }); return this; }
  pila(s, x, r = 0.8, k = 'pila', y1 = 30) { return this.add('muro', s, { x0: x - r, x1: x + r, y0: -20, y1, d: r * 2, k, x, r }); }
  ponte(s, y0, y1, k = 'ponte') { return this.add('muro', s, { x0: -40, x1: 40, y0, y1, d: 2, k }); }
  palla(s, x, y, r, o = {}) { return this.add('palla', s, { x, y, r, d: r * 2, ax: 0, ay: 0, w: 1, f: this.r() * 6, k: 'aquilone', ...o }); }
  persa(s, x, y) { return this.add('persa', s, { x, y }); }
  lumi(s0, s1, f, n = 10) { for (let i = 0; i < n; i++) { const u = i / (n - 1), [x, y] = f(u); this.add('lume', s0 + (s1 - s0) * u, { x, y }); } return this; }
  due(s0, s1, m, y, n = 10) { return this.lumi(s0, s1, () => [-m, y], n).lumi(s0, s1, () => [m, y], n); }
  dice(s, id) { return this.add('dice', s, { id }); }
  fatto(L) { this.O.sort((a, b) => a.s - b.s); this.L = L; return this; }
}

// ---------------------------------------------------------------- the four legs
export const TAPPE = [
  { id: 'canneto', nome: 'Il canneto', ora: 'Prima dell\'alba', v: 21, brano: 'stormo1', in: 7, fa: () => { const q = new Strada(3);
    q.dice(20, 'largo').lumi(60, 130, (u) => [S(u * 5) * 5, 1 + u], 12).pila(150, -6).pila(165, 5).lumi(170, 230, (u) => [-3 + u * 6, 2 - u * 2], 9).persa(250, 4, 0).dice(215, 'persa');
    q.pila(290, 0).pila(300, -8).pila(312, 8).due(330, 400, 6.5, 1, 9).dice(318, 'due').persa(420, -7, 2).ponte(470, -20, -1.2, 'ponte').dice(440, 'ponte').lumi(455, 500, () => [0, 2.2], 7);
    q.dice(520, 'stretto').arco(575, 0, 9.4).lumi(560, 595, () => [0, 0.5], 5).arco(640, -4, 9.4).lumi(625, 660, () => [-4, 1], 5).arco(705, 3.5, 9, 5).persa(740, 8.5, -1);
    q.dice(755, 'chiama').persa(810, -10, 5).persa(818, -8.5, 3.6).pila(850, -2).pila(860, 6).ponte(905, 3.2, 30, 'ramo').lumi(885, 925, () => [0, -1.8], 7).due(945, 1015, 7, 0, 9);
    q.arco(1060, 5, 9).arco(1105, -5, 9).lumi(1062, 1103, (u) => [5 - u * 10, 1], 7).persa(1140, 0, 4).pila(1170, 4).pila(1180, -5).pila(1192, 0.5).due(1215, 1290, 5, 2, 10); return q.fatto(1360); } },
  { id: 'gola', nome: 'La gola degli aquiloni', ora: 'Mattina', v: 23, brano: 'stormo2', in: 10, fa: () => { const q = new Strada(11);
    // a canyon: the middle wanders, the walls come closer and move apart
    q.centro = (s) => S(s * 0.011) * 5.2 * clamp((s - 60) / 120, 0, 1) * clamp((1480 - s) / 120, 0, 1); q.meta = (s) => { const a = clamp((s - 40) / 90, 0, 1) * clamp((1560 - s) / 90, 0, 1), w = 9.5 - 4.4 * Math.max(0, S(s * 0.0165 - 1.1)); return 26 - (26 - w) * a; };
    const c = q.centro; q.dice(30, 'gola'); for (let s = 90; s < 1500; s += 34) if (Math.floor(s / 170) % 2 === 0) q.lumi(s, s + 26, (u) => [c(s + 26 * u) + S(s) * 1.5, 1 + S(s * 0.4) * 2], 4);
    for (const [s, dx, y] of [[180, 3, 2], [340, -3, 0], [480, 2, 4], [760, -4, 1], [930, 3, -1], [1130, 0, 4], [1340, -3, 2]]) q.persa(s, c(s) + dx, y);
    q.ponte(255, 2.8, 30, 'arcata').ponte(420, -20, -0.8, 'arcata').dice(500, 'aquiloni'); for (const [s, x, y, ax, ay] of [[560, 0, 1, 4, 0], [600, 0, 2, 0, 3], [640, -2, 0, 4, 1], [690, 2, 3, 3, 2], [820, 0, 1, 5, 0], [860, 1, 3, 0, 3], [1010, 0, 0, 5, 2], [1050, -1, 3, 5, 0], [1090, 1, 1, 0, 3.5]]) q.palla(s, c(s) + x, y, 1.15, { ax, ay, w: 1.1 });
    q.ponte(900, 2.6, 30, 'arcata').ponte(1180, -20, 0.4, 'arcata').dice(1195, 'mulino'); for (const [s, x] of [[1250, -3], [1300, 4], [1400, 0]]) q.add('pale', s, { x: c(s) + x, y: 1.4, R: 4.6, w: 0.9 * (x < 0 ? -1 : 1), f: 0.4, d: 1 }); return q.fatto(1600); } },
  { id: 'temporale', nome: 'La Tramontana', ora: 'Notte', v: 25, brano: 'stormo3', in: 13, fa: () => { const q = new Strada(23); q.dice(25, 'buio');
    const F = (s, ...X) => { for (const x of X) q.add('ful', s, { x, r: 1.7, d: 3 }); }; F(130, 0); F(180, -6, 5); F(230, 0, 8, -8); q.lumi(140, 220, (u) => [S(u * 6) * 4, 1], 8).persa(260, 5, 3).dice(100, 'fulmini');
    q.dice(300, 'soffio'); const G = (s0, s1, dx, dy = 0) => q.add('soffio', s0, { s1, dx, dy }); G(350, 420, 1); F(440, 6); G(470, 540, -1); F(560, -6, 0); q.persa(590, 7, 0); G(620, 690, 0, -1);
    for (const [s, x, y, ax] of [[720, 0, 1, 5], [745, 4, 3, 3], [770, -4, 0, 3], [800, 0, 3, 6], [825, 0, -1, 6]]) q.palla(s, x, y, 1.3, { ax, w: 1.3, k: 'nembo' }); q.persa(850, -6, 4).due(870, 930, 7, 2, 8);
    G(960, 1040, 1, 0.4); F(975, 0); F(1010, -7); F(1060, 3, -4); q.arco(1120, -2, 9, null, 'nube').arco(1180, 4, 9, null, 'nube').persa(1215, -8, 1); G(1240, 1330, -1); F(1260, 6); F(1295, 0); F(1350, -7, 0, 7); q.dice(1375, 'faccia');
    for (let i = 0; i < 7; i++) q.palla(1420 + i * 26, 0, 1 + (i % 3) * 1.6 - 1, 1.3, { ax: 7, w: 1.5, f: i * 0.9, k: 'nembo' }); q.persa(1615, 0, 1); G(1640, 1720, 1, -0.3); F(1660, -3); F(1700, 4); q.arco(1770, 0, 8.6, null, 'nube').lumi(1755, 1800, () => [0, 1], 6); return q.fatto(1880); } },
  { id: 'sopra', nome: 'Sopra le nuvole', ora: 'L\'ultima notte', v: 24, brano: 'stormo4', in: 15, fa: () => { const q = new Strada(37); q.dice(25, 'sopra');
    q.due(60, 170, 6, 1, 14).persa(190, -4, 2).persa(200, 6, 4).lumi(220, 320, (u) => [S(u * TAU) * 7, 1 + K0(u * TAU) * 3], 16); q.dice(300, 'arriva'); const P = (s0, s1) => q.add('spinta', s0, { s1 }); q.dice(372, 'aprite'); P(430, 560); q.due(440, 550, 8, 1, 14).persa(590, 3, 0);
    for (const [s, x, r] of [[640, -5, 1.6], [670, 5, 1.6], [705, 0, 2.2], [740, -7, 1.4], [745, 7, 1.4]]) q.pila(s, x, r, 'guglia', 4.6); P(790, 920); q.due(800, 910, 5, 2, 14).persa(950, -7, -1); for (const [s, x, y, ax, ay] of [[1000, 0, 1, 6, 0], [1030, 0, 1, 0, 4], [1060, 0, 1, 6, 3]]) q.palla(s, x, y, 1.2, { ax, ay, w: 1, k: 'cometa' });
    q.persa(1100, 0, 4); P(1130, 1300); q.due(1140, 1290, 7.5, 1, 18).dice(1310, 'odore').lumi(1360, 1560, (u) => [S(u * 9) * 3, 2 - u * 3], 24); return q.fatto(1700); } },
];

// ---------------------------------------------------------------- the flock
export class Volo {
  constructor(n, quante = null) {
    this.n = n; const T = this.T = TAPPE[n], q = this.q = T.fa(); this.O = q.O.map((o) => ({ ...o })); this.L = q.L; this.s = 0; this.v = T.v; this.x = 0; this.y = 1; this.vx = 0; this.vy = 0; this.t = 0; this.st = 0; this.k = 0; this.H = []; this.inv = 0; this.giro = 0; this.ch = 9; this.lumi = 0; this.lg = 0; this.ev = []; this.sp = 0; this.fuori = 0; this.urti = 0; this.arr = 0; this.B = []; const m = quante ?? T.in; for (let i = 0; i < m; i++) this.aggiungi(); this.B[0].ult = true; this.conta(); this.tot = m + this.O.filter((o) => o.t === 'persa').length; this.scia(); for (const b of this.B) this.metti(b, 1);
  }
  scia() { this.H.push([this.s, this.x, this.y]); while (this.H.length > 2 && this.H[1][0] < this.s - 34) this.H.shift(); }
  // where the leader was d metres ago
  era(d) { const H = this.H, z = this.s - d; for (let i = H.length - 1; i > 0; i--) if (H[i - 1][0] <= z) { const a = H[i - 1], b = H[i], u = clamp((z - a[0]) / Math.max(1e-4, b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } return [H[0][1], H[0][2]]; }
  aggiungi(x = null, y = null, d = 6) { const b = { i: this.B.length, x: x ?? this.x, y: y ?? this.y, d, st: 'vola', t: 0, f: this.B.length * 1.7, r: 0 }; this.B.push(b); this.conta(); return b; }
  conta() { let i = 0; for (const b of this.B) if (b.st === 'vola' && !b.ult) b.p = i++; for (const b of this.B) if (b.st === 'vola' && b.ult) b.p = i++; this.num = i; }
  // nobody is steering: before the start and after the end, while somebody talks
  plana(dt, v = 9, m = 1e9, x = 0, y = 1.2) { this.t += dt; this.v = damp(this.v, this.s >= m ? 0.01 : v, 1.4, dt); this.s += this.v * dt; this.vx = damp(this.vx, clamp((x - this.x) * 0.8, -4, 4), 2, dt); this.vy = damp(this.vy, clamp((y - this.y) * 0.8, -3, 3), 2, dt); this.x += this.vx * dt; this.y += this.vy * dt; this.st = damp(this.st, 0, 3, dt); this.sp = damp(this.sp, 0, 2, dt); this.giro = this.inv = 0; this.vento = null; this.spinta = null; this.scia(); const k = 1 - Math.exp(-6 * dt); for (const b of this.B) if (b.st === 'vola') this.metti(b, k); }
  // the one who always flies last
  get stecco() { return this.B.find((b) => b.ult); }
  // the place of bird p in the formation: side, row, second V behind the first
  posto(p, st = this.st) { const w = Math.floor(p / (RIGHE * 2)), q = p % (RIGHE * 2), k = (q >> 1) + 1, e = q % 2 ? 1 : -1, g = LARGO + (STRETTO - LARGO) * st; return { dx: e * (k * g + 0.7 * (1 - st) - w * g * 0.5), dy: (0.14 * k + 0.1) * (1 - st) + st * (k % 2 ? 0.3 : -0.6) - w * 0.85, d: k * PASSO * (1 - st * 0.12) + w * 2.9 }; }
  metti(b, k) { const P = this.posto(b.p), [x, y] = this.era(P.d); let dx = P.dx, dy = P.dy; if (this.giro > 0) { const a = (1 - this.giro / 0.62) * TAU, c = K0(a), z = S(a); [dx, dy] = [dx * c - dy * z, dx * z + dy * c]; } b.x += (x + dx - b.x) * k; b.y += (clamp(y + dy, Y0 - 1.6, Y1 + 3) - b.y) * k; b.d += (P.d - b.d) * Math.min(1, k * 0.6); }
  pos(o, t = this.t) { return [o.x + S(t * o.w + o.f) * o.ax, o.y + S(t * o.w * 1.3 + o.f * 2) * o.ay]; }
  // is the point (x, y) at distance s inside something?
  urta(o, x, y, t = this.t, m = 0) {
    if (o.t === 'muro') return x > o.x0 - 0.3 - m && x < o.x1 + 0.3 + m && y > o.y0 - 0.28 - m && y < o.y1 + 0.28 + m; if (o.t === 'palla') { const [a, b] = this.pos(o, t); return hyp(x - a, y - b) < o.r + 0.3 + m; } if (o.t === 'ful') return Math.abs(x - o.x) < o.r + 0.2 + m;
    if (o.t === 'pale') { const dx = x - o.x, dy = y - o.y, r = hyp(dx, dy); if (r < 0.7 + m) return true; if (r > o.R + m) return Math.abs(dx) < 0.45 + m && dy < 0; const a = Math.atan2(dy, dx) - (t * o.w + o.f), q = ((a % (PI / 2)) + PI / 2) % (PI / 2), z = Math.min(q, PI / 2 - q); return z * r < 0.55 + m; } return false;
  }
  gola(s, x, m = 0) { const q = this.q; return !!q.centro && Math.abs(x - q.centro(s)) > q.meta(s) - 0.35 - m; }
  passo(dt, c = {}) {
    this.ev.length = 0; if (this.fine) return this.ev; this.t += dt; const E = this.ev, v0 = this.s; this.k = dt;
    // the push of the wind, and how much a tight flock feels it
    let gx = 0, gy = 0; this.vento = null; this.spinta = null; for (const o of this.O) { if (o.t === 'soffio' && this.s > o.s && this.s < o.s1) { this.vento = o; const f = 1 - 0.78 * this.st; gx += o.dx * 17 * f; gy += o.dy * 13 * f; } if (o.t === 'spinta' && this.s > o.s && this.s < o.s1) this.spinta = o; }
    this.st = damp(this.st, c.stretti ? 1 : 0, 7, dt); const X = clamp(c.x || 0, -1, 1), Y = clamp(c.y || 0, -1, 1); this.vx = damp(this.vx, X * 12.5 + gx * 0.5, 5.2, dt); this.vy = damp(this.vy, Y * 9.5 + gy * 0.5, 5.2, dt); this.x = clamp(this.x + this.vx * dt, -BX, BX); this.y = clamp(this.y + this.vy * dt, Y0, Y1);
    this.sp = damp(this.sp, this.spinta ? 1 - this.st * 1.4 : 0, 2.2, dt); const T = this.T; this.v = damp(this.v, T.v * (1 + 0.75 * Math.max(0, this.sp) + 0.25 * Math.min(0, this.sp)) * (this.inv > 0.9 ? 0.72 : 1), 3, dt); this.s += this.v * dt; this.scia(); this.inv = Math.max(0, this.inv - dt); this.giro = Math.max(0, this.giro - dt); this.rg = Math.max(0, (this.rg || 0) - dt); this.ch += dt;
    if (c.giro && this.giro <= 0 && this.rg <= 0) { this.giro = 0.62; this.rg = 1.25; E.push({ e: 'giro' }); } const chiama = c.chiama && this.ch > 0.9; if (chiama) { this.ch = 0; E.push({ e: 'chiama' }); }
    const k = 1 - Math.exp(-11 * dt); for (const b of this.B) { b.t += dt; if (b.st === 'vola') { b.inv = Math.max(0, (b.inv || 0) - dt); this.metti(b, b.ent > 0 ? k * 0.45 : k); b.ent = Math.max(0, (b.ent || 0) - dt); } else if (b.st === 'cade') { b.d = damp(b.d, 15, 1.2, dt); b.x += S(b.t * 5 + b.f) * dt * 1.5; b.y = Math.max(Y0 - 1.5, b.y - dt * 0.9); if (chiama && b.t > 0.35) { b.st = 'vola'; b.ent = 1; b.inv = 1.2; b.t = 0; this.conta(); E.push({ e: 'torna', b }); } else if (b.ult && b.t > 2.4) { b.st = 'vola'; b.ent = 1; b.inv = 1.2; b.t = 0; this.conta(); } else if (b.t > GIU) { b.st = 'giu'; this.fuori++; E.push({ e: 'giu', b }); } } }
    // things on the way
    const gir = this.giro > 0; for (const o of this.O) { if (o.s > this.s + 40) break; if (o.via) continue; const dd = o.d / 2;
      if (o.t === 'dice') { if (this.s >= o.s) { o.via = 1; E.push({ e: 'dice', id: o.id }); } continue; } if (o.t === 'soffio' || o.t === 'spinta') { if (this.s >= o.s && !o.av) { o.av = 1; E.push({ e: o.t, o }); } if (this.s > o.s1) o.via = 1; continue; }
      if (o.s < this.s - 26) { o.via = 1; if (o.t === 'persa') E.push({ e: 'lasciata', o }); continue; }
      if (o.t === 'persa') { const l = o.s - this.s; let pr = chiama && l > -4 && l < 32 && hyp(o.x - this.x, o.y - this.y) < 8.5; if (!pr && l < 1 && l > -12) { if (hyp(o.x - this.x, o.y - this.y) < 2.6) pr = true; else for (const b of this.B) if (b.st === 'vola' && Math.abs(this.s - b.d - o.s) < 1.4 && hyp(o.x - b.x, o.y - b.y) < 2.2) { pr = true; break; } } if (pr) { o.via = 1; const b = this.aggiungi(o.x, o.y, Math.min(12, this.s - o.s)); b.ent = 1.2; b.inv = 1.5; E.push({ e: 'presa', o, b }); } continue; }
      if (o.t === 'lume') { let pr = Math.abs(o.s - this.s) < 1.2 && hyp(o.x - this.x, o.y - this.y) < 1.7; if (!pr && o.s < this.s && o.s > this.s - 22) for (const b of this.B) if (b.st === 'vola' && Math.abs(this.s - b.d - o.s) < 0.9 && hyp(o.x - b.x, o.y - b.y) < 1.35) { pr = true; break; } if (pr) { o.via = 1; this.lumi++; E.push({ e: 'lume', o }); if (++this.lg >= 25) { const b = this.B.find((w) => w.st === 'giu'); if (b) { this.lg = 0; b.st = 'vola'; b.ent = 1.4; b.inv = 1.5; b.x = this.x; b.y = Y0 - 1; b.d = 14; this.fuori--; this.conta(); E.push({ e: 'risale', b }); } } } continue; }
      if (o.t === 'ful') { const l = (o.s - this.s) / this.v; if (!o.av && l < 1.5) { o.av = 1; E.push({ e: 'avviso', o }); } if (!o.col && l < 0.16) { o.col = 1; E.push({ e: 'fulmine', o }); } }
      if (this.inv <= 0 && !(gir && o.t === 'palla') && Math.abs(o.s - this.s) < dd + 0.4 && this.urta(o, this.x, this.y)) this.botta(o); if (gir && o.t === 'palla' && Math.abs(o.s - this.s) < 6) { const [a, b] = this.pos(o); if (hyp(a - this.x, b - this.y) < 6.5) { o.via = 1; E.push({ e: 'spazza', o, x: a, y: b }); continue; } }
      for (const b of this.B) if (b.st === 'vola' && !(b.inv > 0) && !(b.ent > 0) && Math.abs(o.s - (this.s - b.d)) < dd + 0.3 && !(gir && o.t === 'palla') && this.urta(o, b.x, b.y)) this.cade(b, o); }
    if (this.q.centro) { if (this.inv <= 0 && this.gola(this.s, this.x)) { this.botta({ t: 'gola' }); } const c0 = this.q.centro(this.s), m = this.q.meta(this.s) - 0.4; if (Math.abs(this.x - c0) > m) this.x = c0 + Math.sign(this.x - c0) * m; for (const b of this.B) if (b.st === 'vola' && !(b.inv > 0) && !(b.ent > 0) && this.gola(this.s - b.d, b.x)) this.cade(b, { t: 'gola' }); }
    void v0; if (this.s >= this.L) { this.fine = true; for (const b of this.B) if (b.st === 'cade') { b.st = 'vola'; } this.conta(); this.arr = this.num; E.push({ e: 'fine' }); } return E;
  }
  botta(o) { this.inv = 1.6; this.urti++; this.vx *= -0.4; this.vy *= -0.4; this.ev.push({ e: 'botta', o }); const V = this.B.filter((b) => b.st === 'vola').slice(-2); for (const b of V) this.cade(b, o); }
  cade(b, o) { if (b.st !== 'vola') return; b.st = 'cade'; b.t = 0; this.conta(); this.ev.push({ e: 'cade', b, o }); }
  get stelle() { const p = this.arr / this.tot; return p >= 0.92 ? 3 : p >= 0.66 ? 2 : 1; }
}

// ---------------------------------------------------------------- somebody who flies well, for the tests and for the photographs
export class Occhi {
  constructor(V, { bravura = 1 } = {}) { this.V = V; this.b = bravura; this.t = 0; this.c = { x: 0, y: 0 }; this.m = [0, 1, 0]; }
  costo(x, y, st) { const V = this.V; let c = 0; const v = Math.max(18, V.v); for (const o of V.O) { const l = o.s - V.s; if (o.via || l < -8) continue; if (l > 42) break; const t = V.t + l / v; if (o.t === 'lume') { if (l > 2 && l < 30 && hyp(o.x - x, o.y - y) < 1.5) c -= 0.14; else if (st < 0.5 && l > 0 && Math.abs(Math.abs(o.x - x)) < 8 && Math.abs(o.y - y) < 1.2) c -= 0.05; continue; } if (o.t === 'persa') { if (l > 0) c += Math.max(0, hyp(o.x - x, o.y - y) - 5) * 0.12; continue; } if (o.t === 'dice' || o.t === 'soffio' || o.t === 'spinta') continue; const w = l < 0 ? 0.6 : 1; if (l > -1 && V.urta(o, x, y, t, 0.35)) c += 14; let h = 0; for (let p = 0; p < V.num; p++) { const P = V.posto(p, st); if (V.urta(o, x + P.dx, y + P.dy, t + P.d / v, 0.15)) h++; } c += h * 3 * w; }
    if (V.q.centro) for (const d of [0, 6, 14, 24, 34]) { const s = V.s + d; if (V.gola(s, x, 0.6)) c += d < 20 ? 14 : 5; let h = 0; for (let p = 0; p < Math.min(12, V.num); p++) if (V.gola(s, x + V.posto(p, st).dx, 0.2)) h++; c += h * (d < 20 ? 3 : 1); } return c + st * 0.35 + hyp(x - V.x, y - V.y) * 0.09 + Math.abs(y - 1) * 0.03; }
  guarda(dt) {
    const V = this.V; this.t -= dt; if (this.t <= 0) { this.t = 0.11 / this.b; let best = 1e9; for (let x = -10; x <= 10; x += 1.25) for (let y = -4; y <= 6; y += 1.25) for (const st of [0, 1]) { const c = this.costo(x, y, st); if (c < best) { best = c; this.m = [x, y, st]; } } this.best = best; }
    const [x, y, st] = this.m, c = this.c; c.x = clamp((x - V.x) * 0.9 - V.vx * 0.05, -1, 1); c.y = clamp((y - V.y) * 0.9 - V.vy * 0.05, -1, 1); c.stretti = V.spinta ? false : st > 0.5 || (!!V.vento && !V.O.some((o) => o.t === 'persa' && !o.via && Math.abs(o.s - V.s) < 12)); c.chiama = V.B.some((b) => b.st === 'cade' && b.t > 0.4) || V.O.some((o) => o.t === 'persa' && !o.via && o.s - V.s > 0 && o.s - V.s < 26 && hyp(o.x - V.x, o.y - V.y) < 8); c.giro = V.O.some((o) => o.t === 'palla' && !o.via && o.s - V.s > 0 && o.s - V.s < 5.5 && hyp(V.pos(o)[0] - V.x, V.pos(o)[1] - V.y) < 6); return c;
  }
}
void S;
