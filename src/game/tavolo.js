// The Thunderstorm pinball, without a single polygon: a flat table (x across, y up the slope), balls, rubber, two bats, two ramps, and
// the rules of the five weathers. Everything runs at a fixed 480 steps a second, so the same presses always give the same game.
const PI = Math.PI, S = Math.sin, K = Math.cos, H = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), PASSO = 1 / 480;
export const R = 0.36, G = 15, MAX = 44; // radius of the ball, slope, top speed
export const BORDO = { sx: -5.4, dx: 5.45, corsia: 6.5, cx: 0.55, cy: 14.2, ax: 5.95, ay: 5.2, giu: 0.6 };
export const PALETTE = [{ x: -1.98, y: 2.6, lato: 1 }, { x: 1.98, y: 2.6, lato: -1 }], LP = 1.56, RIPOSO = -0.5, SU = 0.52;
export const NUVOLETTE = [[-1.55, 13.35, 0.72], [1.55, 13.35, 0.72], [0, 11.75, 0.72]], OCCHIO = [0, 9.35, 0.5], CORSIE = [-1.1, 0, 1.1], TUONO = [7.05, 7.5, 7.95, 8.4, 8.85], LAMPO = [7.15, 7.8, 8.45];
export const TIRI = ['orbSx', 'lampo', 'rampaSx', 'occhio', 'rampaDx', 'tuono', 'orbDx'], IRIDE = ['#ff4a4a', '#ff9a2e', '#ffe04a', '#4ade6a', '#3ac8ff', '#5a7aff', '#c86aff'];
// x, y, height: the first point is the mouth. The left one turns back to the left inlane, the right one crosses the whole table
export const RAMPE = {
  rampaSx: { bocca: [-2.83, 9.15], su: [-0.06, 1], P: [[-2.83, 9.15, 0], [-2.88, 10.2, 0.45], [-3.0, 11.4, 1.1], [-3.05, 12.8, 1.7], [-3.35, 14.0, 1.95], [-4.1, 14.35, 1.95], [-4.6, 13.6, 1.85], [-4.6, 12, 1.6], [-4.5, 10, 1.3], [-4.15, 8, 0.95], [-3.87, 6.9, 0.55], [-3.87, 6.1, 0]] },
  rampaDx: { bocca: [2.83, 9.15], su: [0.06, 1], P: [[2.83, 9.15, 0], [2.88, 10.2, 0.5], [3.0, 11.4, 1.25], [2.9, 13, 2.1], [2.2, 14.35, 2.55], [0.6, 14.85, 2.65], [-1.2, 14.6, 2.6], [-2.3, 13.4, 2.45], [-2.1, 11.6, 2.2], [-0.9, 10.2, 1.95], [1.0, 9.1, 1.7], [2.9, 8.2, 1.3], [3.75, 7.2, 0.75], [3.87, 6.1, 0]] },
};
const cat = (P, k) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(k * n)), t = k * n - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
for (const r of Object.values(RAMPE)) { r.T = []; r.lung = 0; let q = null; for (let i = 0; i <= 160; i++) { const p = cat(r.P, i / 160); if (q) r.lung += H(p[0] - q[0], p[1] - q[1], p[2] - q[2]); r.T.push([...p, r.lung]); q = p; } }
export function suRampa(id, s) { const r = RAMPE[id], T = r.T; s = cl(s, 0, r.lung); let a = 0, b = T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][3] <= s) a = m; else b = m; } const A = T[a], B = T[b], d = B[3] - A[3] || 1, k = (s - A[3]) / d; return { x: A[0] + (B[0] - A[0]) * k, y: A[1] + (B[1] - A[1]) * k, h: A[2] + (B[2] - A[2]) * k, tx: (B[0] - A[0]) / d, ty: (B[1] - A[1]) / d, th: (B[2] - A[2]) / d }; }

// ——— the table: every wall is a rounded segment. t = what it is made of
export const MURI = [];
const muro = (P, o = {}) => { for (let i = 0; i < P.length - 1; i++) MURI.push({ a: P[i], b: P[i + 1], r: 0.07, e: 0.42, t: 'filo', ...o }); }, arco = (cx, cy, ax, ay, da, a, n) => Array.from({ length: n + 1 }, (_, i) => { const u = da + ((a - da) * i) / n; return [cx + ax * K(u), cy + ay * S(u)]; });
export const ARCO = arco(BORDO.cx, BORDO.cy, BORDO.ax, BORDO.ay, 0, PI, 40), GUIDE = [arco(0, 14.2, 4.15, 4.05, PI, PI - 0.86, 9), arco(0, 14.2, 4.15, 4.05, 0, 0.86, 9)];
muro([[-5.4, 14.2], [-5.4, 3.2], [-2.3, 0.35]], { t: 'legno', r: 0.05 }); muro([[5.45, 14.75], [5.45, 3.2], [2.3, 0.35]], { t: 'legno', r: 0.05 }); muro([[6.5, 14.2], [6.5, 0]], { t: 'legno', r: 0.05 }); muro(ARCO, { t: 'legno', r: 0.05, e: 0.3 });
MURI.push({ a: [5.45, 14.75], b: [6.5, 15.9], r: 0.05, e: 0.3, t: 'cancello', uno: [-0.738, 0.675] }); // opens only for a ball going up
for (const s of [-1, 1]) {
  const g = GUIDE[s < 0 ? 0 : 1], m = (P, o) => muro(P.map(([x, y]) => [x * s, y]), o);
  muro([[4.15 * s, 9.35], [4.15 * s, 14.2]]); muro(g); muro([g[9], [1.65 * s, 16.25]]);
  m([[4.15, 9.35], [3.97, 9.15], [3.78, 9.35], [3.6, 11.2]]); m([[1.86, 9.3], [2.02, 10.95], [4.15, 12.6]]); // the island of the ramp
  m([[4.42, 6.1], [4.42, 3.78], [2.2, 2.8]]); m([[3.3, 6.15], [3.3, 4.62], [2.15, 3.95]], { r: 0.13, e: 0.55, t: 'gomma' });
  MURI.push({ a: [3.3 * s, 6.15], b: [2.15 * s, 3.95], r: 0.13, e: 0.6, t: 'fionda', i: s < 0 ? 0 : 1 });
}
for (const x of [-1.65, -0.55, 0.55, 1.65]) muro([[x, 15.2], [x, 16.25]], { r: 0.08 });
TUONO.forEach((y, i) => MURI.push({ a: [5.2, y - 0.18], b: [5.2, y + 0.18], r: 0.06, e: 0.4, t: 'tuono', i })); LAMPO.forEach((y, i) => MURI.push({ a: [-5.16, y - 0.24], b: [-5.16, y + 0.24], r: 0.06, e: 0.5, t: 'lampo', i }));

export const METEO = {
  pioggia: { nome: 'Pioggia', fa: 'Venticinque rimbalzi sulle tre nuvolette', n: 25, tiri: [], col: '#5ab0ff' },
  grandine: { nome: 'Grandine', fa: 'Quattro salite sulle rampe', n: 4, tiri: ['rampaSx', 'rampaDx'], col: '#e4f0ff' },
  vento: { nome: 'Vento', fa: 'Quattro volate nelle corsie esterne', n: 4, tiri: ['orbSx', 'orbDx'], col: '#8af0d8' },
  tuono: { nome: 'Tuono', fa: 'Butta giù le cinque lettere di TUONO', n: 5, tiri: ['tuono'], col: '#ffc84a' },
  arcobaleno: { nome: 'Arcobaleno', fa: 'Tre biglie, sette colori: un tiro per ognuno', n: 7, tiri: TIRI, col: '#ff8ad0' },
};
export const ORDINE = Object.keys(METEO), COLPI = 10; // blows for the big cloud

export class Tavolo {
  constructor(o = {}) {
    this.t = 0; this.resto = 0; this.ev = []; this.seme = o.seme || 7; this.fatti = { ...(o.fatti || {}) }; const M = o.meta || {}; this.vinta = !!o.vinta; this.punti = 0; this.molt = 1; this.biglia = 1; this.extra = 0; this.stato = 'lancio'; this.balls = []; this.pal = PALETTE.map(() => ({ a: RIPOSO, w: 0, su: false })); this.mira = null; this.k = 0; this.lett = [0, 0, 0, 0, 0]; this.lampi = [0, 0, 0]; this.sol = [0, 0, 0]; this.para = false; this.col = { ...(M.col || {}) }; this.rabbia = M.rabbia; this.mezzo = { ...(M.mezzo || {}) };
    this.carica = 0; this.salva = 0; this.tilt = 0; this.scosse = 0; this.valore = 0; this.nube = null; this.orb = {}; this.combo = 0; this.comboT = 0; this.sLett = 0; this.serie = 0; this.fila = 0; this.nuova();
  }
  caso() { this.seme = (this.seme * 16807) % 2147483647; return this.seme / 2147483647; }
  dice(t, o = {}) { this.ev.push({ t, ...o }); }
  piu(n, x, y) { n = Math.round(n * this.molt); this.punti += n; if (x != null && n >= 1000) this.dice('punti', { n, x, y }); return n; }
  nuova() { this.balls.push({ x: 5.98, y: 1.2, vx: 0, vy: 0, h: 0, rampa: null, ferma: 0, corsia: true, n: this.nn = (this.nn || 0) + 1 }); this.stato = 'lancio'; this.salva = 0; }
  get vive() { return this.balls.length; }
  premi(i, su) { const p = this.pal[i]; if (su && (this.tilt > 0 || this.stato === 'fine')) su = false; if (su !== p.su) { p.su = su; if (su) { this.dice('paletta', { i }); this.sol.push(this.sol.shift()); if (i) this.sol.push(this.sol.shift()); } } }
  lancia(f) { const b = this.balls.find((q) => q.corsia && q.y < 2 && !q.ferma); if (!b) return; b.vy = 19.5 + 9.5 * cl(f, 0, 1); b.vx = 0; this.stato = 'gioco'; this.salva = Math.max(this.salva, 14); this.dice('lancio', { f }); }
  scossa(dx) { if (this.tilt > 0 || this.stato !== 'gioco') return; this.scosse += 1; for (const b of this.balls) if (!b.rampa && !b.ferma && !b.corsia) { b.vx += dx * 3.4; b.vy += 2.2; } this.dice('scossa', { dx }); if (this.scosse > 3.2) { this.tilt = 3; this.scosse = 0; this.pal.forEach((p) => { p.su = false; }); this.dice('tilt'); } }

  passo(dt) { this.resto = Math.min(this.resto + dt, 0.1); while (this.resto >= PASSO) { this.resto -= PASSO; this.uno(PASSO); } }
  uno(dt) {
    this.t += dt; if (this.stato === 'fine') return; this.scosse = Math.max(0, this.scosse - dt * 0.9); if (this.tilt > 0) this.tilt -= dt; if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0; if (this.salva > 0 && this.balls.some((b) => !b.corsia)) this.salva -= dt; if (this.mira && this.valore > 10000) this.valore = Math.max(10000, this.valore - dt * 700);
    for (let i = 0; i < 2; i++) { const p = this.pal[i], m = p.su ? SU : RIPOSO, w = p.su ? 17 : -11, a = p.a + w * dt; if ((w > 0 && p.a >= m) || (w < 0 && p.a <= m)) { p.a = m; p.w = 0; } else { p.w = w; p.a = w > 0 ? Math.min(m, a) : Math.max(m, a); } }
    if (this.fila > 0 && (this.attesa -= dt) <= 0 && !this.balls.some((b) => b.corsia && b.y < 3)) { this.fila--; this.attesa = 1.1; this.nuova(); this.stato = 'gioco'; this.lancia(0.55 + this.caso() * 0.4); }
    if (this.nube) this.tempesta(dt);
    for (const b of [...this.balls]) this.biglie(b, dt);
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) { const a = this.balls[i], b = this.balls[j]; if (a.rampa || b.rampa || a.ferma || b.ferma) continue; const dx = b.x - a.x, dy = b.y - a.y, d = H(dx, dy); if (d < 2 * R && d > 1e-4) { const nx = dx / d, ny = dy / d, q = (2 * R - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * q; a.y -= ny * q; b.x += nx * q; b.y += ny * q; if (v < 0) { const j2 = -v * 0.93; a.vx -= nx * j2; a.vy -= ny * j2; b.vx += nx * j2; b.vy += ny * j2; if (v < -3) this.dice('vetro', { x: a.x, y: a.y, f: -v }); } } }
  }
  biglie(b, dt) {
    if (b.ferma > 0) { if ((b.ferma -= dt) <= 0) { b.ferma = 0; b.vx = 3.4 * (this.caso() < 0.5 ? -1 : 1) + (this.caso() - 0.5) * 0.8; b.vy = -3.5; b.fuoco = 0.5; this.dice('sputa', { x: b.x, y: b.y }); } return; }
    if (b.fuoco > 0) b.fuoco -= dt;
    if (b.rampa) { const r = RAMPE[b.rampa], q = suRampa(b.rampa, b.s); b.v += (-G * q.ty - 26 * q.th) * dt; b.v *= 1 - 0.12 * dt; b.v = cl(b.v, -20, 26); if (b.s > r.lung * 0.45) b.v = Math.max(b.v, 5); b.s += b.v * dt; const p = suRampa(b.rampa, b.s); b.x = p.x; b.y = p.y; b.h = p.h; b.vx = p.tx * b.v; b.vy = p.ty * b.v; if (!b.fatta && b.s > r.lung * 0.45) { b.fatta = true; this.tiro(b.rampa, b); } if (b.s <= 0) { b.rampa = null; b.h = 0; b.y -= 0.02; b.fuoco = 0.25; } else if (b.s >= r.lung) { b.rampa = null; b.h = 0; b.vx = 0; b.vy = -Math.min(5, Math.abs(b.v)); } return; }
    b.vy -= G * dt; const f = 1 - 0.05 * dt; b.vx *= f; b.vy *= f; const v = H(b.vx, b.vy); if (v > MAX) { b.vx *= MAX / v; b.vy *= MAX / v; } const y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.corsia) { if (b.y < 1.2 && b.vy < 0) { b.y = 1.2; b.vy = 0; if (this.stato === 'gioco' && this.vive === 1) this.stato = 'lancio'; else if (this.vive > 1) this.lancia(0.6); } if (b.x < 5.3) b.corsia = false; }
    // the bats
    for (let i = 0; i < 2; i++) { const p = this.pal[i], P = PALETTE[i], ux = K(p.a) * P.lato, uy = S(p.a), dx = b.x - P.x, dy = b.y - P.y, k = cl((dx * ux + dy * uy) / LP, 0, 1), cx = P.x + ux * LP * k, cy = P.y + uy * LP * k, r = 0.21 - 0.08 * k; let nx = b.x - cx, ny = b.y - cy; const d = H(nx, ny); if (d < R + r && d > 1e-5) { nx /= d; ny /= d; const q = R + r - d; b.x += nx * q; b.y += ny * q; const w = p.w * P.lato, qx = -w * (cy - P.y), qy = w * (cx - P.x), rv = (b.vx - qx) * nx + (b.vy - qy) * ny; if (rv < 0) { const e = -rv < 2.5 ? 0.05 : p.w ? 0.32 : 0.38; b.vx -= (1 + e) * rv * nx; b.vy -= (1 + e) * rv * ny; if (rv < -4) this.dice('gomma', { x: cx, y: cy, f: -rv }); } } }
    // the walls
    for (const m of MURI) { const ax = m.a[0], ay = m.a[1], ex = m.b[0] - ax, ey = m.b[1] - ay, dx = b.x - ax, dy = b.y - ay; if (m.t === 'tuono' && this.lett[m.i]) continue; const k = cl((dx * ex + dy * ey) / (ex * ex + ey * ey), 0, 1); let nx = dx - ex * k, ny = dy - ey * k; const rr = R + m.r; if (Math.abs(nx) > rr || Math.abs(ny) > rr) continue; const d = H(nx, ny); if (d >= rr || d < 1e-5) continue; if (m.uno && (b.vx * m.uno[0] + b.vy * m.uno[1] > 0 || nx * m.uno[0] + ny * m.uno[1] < 0)) continue; nx /= d; ny /= d; b.x += nx * (rr - d); b.y += ny * (rr - d); const vn = b.vx * nx + b.vy * ny; if (vn >= 0) continue; const e = -vn < 1.2 ? 0 : m.e; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; this.tocca(m, b, -vn, nx, ny, k); }
    for (let i = 0; i < 3; i++) { if (i === 2 && this.nube) continue; const [cx, cy, r] = NUVOLETTE[i]; if (this.tondo(b, cx, cy, r, 0.5, 14)) { this.dice('nuvoletta', { i, x: cx, y: cy }); this.piu(150); this.conta('pioggia'); } }
    if (this.nube?.giu > 0.9 && this.tondo(b, this.nube.x, this.nube.y, 1.45, 0.6, 15)) this.colpo(b);
    // the mouths of the ramps, the eye, the lanes
    for (const id in RAMPE) { const [x, y] = RAMPE[id].bocca; if (!(b.fuoco > 0) && Math.abs(b.x - x) < 0.72 && y0 < y && b.y >= y && b.vy > 3) { b.rampa = id; b.s = b.y - y; b.v = b.vy; b.fatta = false; this.dice('sale', { id, x, y, f: b.vy }); return; } }
    if (!(b.fuoco > 0) && !this.nube && H(b.x - OCCHIO[0], b.y - OCCHIO[1]) < 0.34 && H(b.vx, b.vy) < 26) { b.x = OCCHIO[0]; b.y = OCCHIO[1]; b.vx = b.vy = 0; b.ferma = this.vive > 1 ? 0.8 : 1.5; this.tiro('occhio', b); this.occhio(b); return; }
    if (b.y > 13 !== y0 > 13 && (b.x < -4.15 || (b.x > 4.15 && b.x < 5.45))) { const lato = b.x < 0 ? 'orbSx' : 'orbDx', altro = b.x < 0 ? 'orbDx' : 'orbSx'; if (b.vy > 0) { b.via = lato; b.viaT = this.t; this.tiro(lato, b); } else if (b.via === altro && this.t - b.viaT < 2.6) { b.via = null; this.piu(10000, b.x, b.y); this.dice('giro', { x: b.x, y: b.y }); } }
    if (y0 > 15.7 && b.y <= 15.7) { const i = CORSIE.findIndex((x) => Math.abs(b.x - x) < 0.5); if (i >= 0) { this.dice('corsia', { i, x: CORSIE[i], y: 15.7 }); this.piu(500); if (!this.sol[i]) { this.sol[i] = 1; if (this.sol.every(Boolean)) { this.sol = [0, 0, 0]; this.molt = Math.min(6, this.molt + 1); this.dice('molt', { n: this.molt }); } } } }
    if (b.y < 2.5 && b.x < -4.4 && this.para) { this.para = false; this.lampi = [0, 0, 0]; b.x = -4.95; b.vx = 0; b.vy = 25; this.dice('para', { x: b.x, y: b.y }); }
    if (b.y < BORDO.giu && !b.corsia) this.persa(b);
  }
  tondo(b, cx, cy, r, e, spinta) { const dx = b.x - cx, dy = b.y - cy, d = H(dx, dy); if (d >= R + r || d < 1e-5) return false; const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = cx + nx * (R + r); b.y = cy + ny * (R + r); if (vn > 0) return false; const u = Math.max(spinta, -vn * e); b.vx += (u - vn) * nx; b.vy += (u - vn) * ny; return true; }
  tocca(m, b, f, nx, ny, k) {
    if (m.t === 'fionda') { if (f > 2.4 && k > 0.12 && k < 0.88) { b.vx += nx * 8.5; b.vy += ny * 8.5; this.piu(50); this.dice('fionda', { i: m.i, x: b.x, y: b.y }); } return; }
    if (m.t === 'tuono' && f > 1.5) { this.lett[m.i] = 1; this.piu(800); this.dice('lettera', { i: m.i, x: 5.2, y: TUONO[m.i] }); this.tiro('tuono', b); this.conta('tuono'); if (this.lett.every(Boolean)) { this.lett = [0, 0, 0, 0, 0]; this.piu(8000, 4.6, 7.6); this.dice('banco', { x: 5.2, y: 7.5 }); } return; }
    if (m.t === 'lampo' && f > 1.5) { this.piu(500); this.dice('lampo', { i: m.i, x: -5.16, y: LAMPO[m.i] }); this.tiro('lampo', b); if (!this.lampi[m.i]) { this.lampi[m.i] = 1; if (this.lampi.every(Boolean) && !this.para) { this.para = true; this.dice('parafulmine'); } } return; }
    if (f > 2) this.dice(m.t === 'gomma' ? 'gomma' : 'filo', { x: b.x, y: b.y, f });
  }
  // a shot has gone home
  tiro(id, b) {
    if (id !== 'tuono' && id !== 'lampo') { this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 4; const n = (id === 'occhio' ? 1500 : 3000) * this.combo; this.piu(n, b.x, b.y); this.dice('tiro', { id, x: b.x, y: b.y, combo: this.combo }); }
    if (id.startsWith('orb')) this.conta('vento'); if (id.startsWith('rampa')) this.conta('grandine');
    if (this.mira === 'arcobaleno' && !this.col[id]) { this.col[id] = 1; this.dice('colore', { id, i: TIRI.indexOf(id), x: b.x, y: b.y }); this.conta('arcobaleno'); }
  }
  conta(k) { if (this.mira !== k) return; this.k++; this.mezzo[k] = this.k; this.dice('conta', { k, n: this.k, su: METEO[k].n }); if (this.k >= METEO[k].n) { this.mira = null; this.fatti[k] = 1; this.k = 0; delete this.mezzo[k]; const n = this.piu(this.valore); this.valore = 0; this.dice('meteo', { k, n }); if (Object.keys(this.fatti).length % 2 === 0) { this.extra++; this.dice('extra'); } if (ORDINE.every((q) => this.fatti[q])) this.dice('pronta'); } }
  get prossimo() { return ORDINE.find((k) => !this.fatti[k]) || (this.nube ? null : 'tempesta'); }
  occhio(b) {
    if (this.mira || this.nube) return; const k = this.prossimo; if (!k) return;
    if (k === 'tempesta') { this.nube = { x: 0, y: 10.6, vita: this.rabbia ?? COLPI, giu: 0, t: 0, dopo: 4, segno: null, mal: 0 }; this.valore = 0; this.aggiungi(2); this.salva = 40; this.dice('tempesta'); return; }
    this.mira = k; this.k = this.mezzo[k] || 0; this.valore = 50000; if (k === 'arcobaleno') { if (!this.k) this.col = {}; this.aggiungi(2); this.salva = 25; } this.dice('inizia', { k });
  }
  // what the machine remembers from one game to the next
  get meta() { return { col: { ...this.col }, rabbia: this.rabbia, mezzo: { ...this.mezzo } }; }
  aggiungi(n) { this.fila = Math.min(2, this.fila + n); this.attesa = 1.6; }
  tempesta(dt) {
    const N = this.nube; N.t += dt; N.giu = Math.min(1, N.giu + dt * 0.7); if (N.mal > 0) N.mal -= dt; const ira = 1 - N.vita / COLPI; N.x = S(N.t * (0.7 + ira * 0.5)) * 1.25; N.y = 10.75 + S(N.t * 1.3) * 0.35; if (N.giu < 1) return;
    if (N.segno) { if ((N.segno.t -= dt) <= 0) { const q = N.segno; N.segno = null; N.dopo = 4.6 - ira * 1.8; this.dice('fulmine', q); for (const b of this.balls) { const d = H(b.x - q.x, b.y - q.y); if (d < 1.5 && !b.rampa && !b.corsia) { const nx = (b.x - q.x) / (d || 1), ny = (b.y - q.y) / (d || 1); b.vx += nx * 11; b.vy += Math.abs(ny) * 6 + 5; } } } } else if ((N.dopo -= dt) <= 0) { N.segno = { x: (this.caso() - 0.5) * 7, y: 5.5 + this.caso() * 4, t: 1.1 }; this.dice('segno', { ...N.segno }); }
  }
  colpo(b) { const N = this.nube; if (N.mal > 0) return; N.mal = 0.35; N.vita--; this.rabbia = N.vita; const n = this.piu(10000 + (COLPI - N.vita) * 1000, b.x, b.y); this.dice('colpo', { x: b.x, y: b.y, vita: N.vita, n }); if (N.vita <= 0) { this.nube = null; this.rabbia = undefined; this.vinta = true; this.fila = 0; this.fatti = {}; this.piu(100000, 0, 10); this.salva = 20; this.dice('vinta'); } }
  persa(b) {
    this.balls.splice(this.balls.indexOf(b), 1); this.dice('persa', { x: b.x, vive: this.vive, salva: this.salva > 0 });
    if (this.salva > 0) { this.aggiungi(1); this.attesa = 0.7; if (!this.vive) this.dice('salvata'); return; } if (this.vive || this.fila) return;
    this.nube = null; this.molt = Math.max(1, this.molt - 1); this.tilt = 0; this.combo = 0; if (this.extra > 0) { this.extra--; this.dice('ancora'); this.nuova(); return; }
    if (this.biglia >= 3) { this.stato = 'fine'; this.dice('fine', { punti: this.punti }); return; } this.biglia++; this.dice('biglia', { n: this.biglia }); this.nuova();
  }
}

// A patient player of flesh and blood, more or less: used by the tests, and by the machine when nobody is playing
export class Bot {
  constructor(T, o = {}) { this.T = T; this.er = o.errore ?? 0.05; this.giu = [0, 0]; this.a = 0; this.h = [0, 0]; }
  passo(dt) {
    const T = this.T; this.a += dt; if (T.stato === 'lancio' && T.balls[0]?.corsia && T.balls[0].y < 1.3 && this.a > 0.8) { this.a = 0; T.lancia(0.3 + T.caso() * 0.7); }
    for (let i = 0; i < 2; i++) { const P = PALETTE[i]; if (this.giu[i] > 0) { this.giu[i] -= dt; if (this.giu[i] <= 0) { T.premi(i, false); this.h[i] = 0.12; } continue; } if (this.h[i] > 0) { this.h[i] -= dt; continue; } for (const b of T.balls) { if (b.rampa || b.corsia) continue; const d = (b.x - P.x) * P.lato, k = 0.55 + this.er * 14 * (T.caso() - 0.5); if (d > k && d < LP + 0.45 && b.y < 2.95 + (LP - d) * 0.1 && b.y > 1.4 && b.vy < 6) { T.premi(i, true); this.giu[i] = 0.16; break; } } }
  }
}
