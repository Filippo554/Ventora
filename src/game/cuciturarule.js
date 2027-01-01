// Sewing the sky: the rules, without any drawing. A tear is a centre with arms; its lips lie between one arm and the next.
// The needle is a kite. Every stitch has to land on another lip than the one before; every eyelet is used once; and the spool is not endless.
const { hypot: hyp, min, max, abs, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));
export const CAMPO = [-24, 24, 3, 29.5], RA = 1.25; // the piece of sky one can reach; how near the needle has to pass
// ---------------------------------------------------------------- tears
// T = { c: [x, y], arms: [[[x, y], ...], ...], r, m: eyelets on each side of an arm (a number, or one for each arm) }
export const raggio = (T, s) => T.r * Math.pow(max(0, 1 - s), 0.62); // how open it is, from the centre (0) to the tip (1)
function lungo(P, s) { const L = []; let t = 0; for (let i = 1; i < P.length; i++) { const l = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); t += l; } let q = s * t; for (let i = 0; i < L.length; i++) { if (q <= L[i] || i === L.length - 1) { const u = q / L[i], a = P[i], b = P[i + 1], dx = (b[0] - a[0]) / L[i], dy = (b[1] - a[1]) / L[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, dx, dy]; } q -= L[i]; } }
export function asole(T, k = 0) {
  const O = [], n = T.arms.length; T.arms.forEach((A, j) => { const P = [T.c, ...A], m = Array.isArray(T.m) ? T.m[j] : T.m; for (let i = 0; i < m; i++) { const s = (i + 0.62) / m * 0.94, [x, y, dx, dy] = lungo(P, s), r = raggio(T, s) + 0.62; for (const e of [1, -1]) O.push({ x: x - dy * e * r, y: y + dx * e * r, l: e > 0 ? j : (j + n - 1) % n, k, j, s, e }); } }); return O;
}
// pieces of the spine, for whoever draws it: [ax, ay, bx, by, s0, s1]
export function pezzi(T, n = 5) { const O = []; T.arms.forEach((A, j) => { const P = [T.c, ...A]; for (let i = 0; i < n; i++) { const a = lungo(P, i / n), b = lungo(P, (i + 1) / n); O.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n, j]); } }); return O; }
// the least thread that sews it: every eyelet once, never twice on the same lip
export function minimo(E, libero = false) {
  const n = E.length, D = E.map((a) => E.map((b) => hyp(a.x - b.x, a.y - b.y))), F = new Float32Array((1 << n) * n).fill(1e9), Da = new Int8Array((1 << n) * n).fill(-1); for (let i = 0; i < n; i++) F[(1 << i) * n + i] = 0;
  for (let S = 1; S < 1 << n; S++) for (let i = 0; i < n; i++) { const f = F[S * n + i]; if (f >= 1e9) continue; for (let j = 0; j < n; j++) { if (S & (1 << j) || (!libero && E[i].l === E[j].l)) continue; const q = (S | (1 << j)) * n + j, v = f + D[i][j]; if (v < F[q]) { F[q] = v; Da[q] = i; } } }
  let b = -1, bv = 1e9; const T = (1 << n) - 1; for (let i = 0; i < n; i++) if (F[T * n + i] < bv) { bv = F[T * n + i]; b = i; } if (b < 0) return null; const ord = []; for (let S = T, i = b; i >= 0;) { ord.unshift(i); const p = Da[S * n + i]; S &= ~(1 << i); i = p; } return { l: bv, ord };
}
// ---------------------------------------------------------------- the sheet of work
export class Cucito {
  constructor(R) { this.R = R; this.T = R.strappi.map((T, k) => ({ ...T, E: asole(T, k), ord: [], fatto: false, k })); this.filo = R.filo; this.usato = 0; this.in = -1; this.perse = 0; }
  get finito() { return this.T.every((t) => t.fatto); } get resta() { return this.filo - this.usato; } get ultima() { const t = this.T[this.in]; return t && !t.fatto && t.ord.length ? t.E[t.ord.at(-1)] : null; }
  // may the needle go through this eyelet now? '' yes, otherwise the reason
  puo(k, i) { const t = this.T[k]; if (t.fatto) return 'chiuso'; if (this.in >= 0 && this.in !== k && !this.T[this.in].fatto) return 'altro'; if (t.ord.includes(i)) return 'usata'; const u = this.ultima; if (!u) return ''; if (!t.libero && u.l === t.E[i].l) return 'lembo'; if (hyp(u.x - t.E[i].x, u.y - t.E[i].y) > this.resta + 1e-6) return 'filo'; return ''; }
  punto(k, i) { if (this.puo(k, i)) return false; const t = this.T[k], u = this.ultima; if (u) this.usato += hyp(u.x - t.E[i].x, u.y - t.E[i].y); t.ord.push(i); this.in = k; if (t.ord.length === t.E.length) { t.fatto = true; this.in = -1; } return true; }
  // pull the last stitch out again: the thread comes back (unless something has cut it)
  scuci(tagliato = false) { const t = this.T[this.in]; if (!t || !t.ord.length) return false; const a = t.ord.pop(), b = t.ord.at(-1); if (b !== undefined && !tagliato) this.usato -= hyp(t.E[a].x - t.E[b].x, t.E[a].y - t.E[b].y); if (tagliato) this.perse++; if (!t.ord.length) this.in = -1; return true; }
}
// from here: the next eyelet of the shortest way to finish this tear (null: the thread is not enough)
export function prossima(C) {
  let t = C.T[C.in]; if (!t || t.fatto) { t = C.T.find((q) => !q.fatto); if (!t) return null; return { k: t.k, i: minimo(t.E, t.libero).ord[0], l: 0 }; } const E = t.E, n = E.length, fine = (1 << n) - 1, memo = new Map(), F = (S, i) => { if (S === fine) return [0, -1]; const c = S * 16 + i, m = memo.get(c); if (m) return m; let b = [1e9, -1]; for (let j = 0; j < n; j++) { if (S & (1 << j) || (!t.libero && E[j].l === E[i].l)) continue; const l = hyp(E[j].x - E[i].x, E[j].y - E[i].y) + F(S | (1 << j), j)[0]; if (l < b[0]) b = [l, j]; } memo.set(c, b); return b; }; const r = F(t.ord.reduce((s, i) => s | (1 << i), 0), t.ord.at(-1)); return r[1] < 0 || r[0] > C.resta + 1e-6 ? null : { k: t.k, i: r[1], l: r[0] };
}
// ---------------------------------------------------------------- the kite: it goes where one points, as a kite does
export class Volo {
  constructor(x = 0, y = 8) { this.x = x; this.y = y; this.a = PI / 2; this.v = 0; this.giu = 0; }
  passo(dt, mx, my, { tira = false, lento = false, vento = 0, su = 0 } = {}) {
    const dx = mx - this.x, dy = my - this.y, d = hyp(dx, dy), w = Math.atan2(dy, dx), g = (lento ? 7.5 : tira ? 4.6 : 5.2) * dt; let q = w - this.a; q = Math.atan2(Math.sin(q), Math.cos(q)); if (this.giu > 0) { this.giu -= dt; this.v = this.v + (2 - this.v) * min(1, dt * 4); this.y -= 7 * dt * min(1, this.giu * 2); } else { if (d > 0.25) this.a += clamp(q, -g, g); const punta = (lento ? 5.5 : tira ? 16.5 : 10.5) * clamp(d / 3.2, 0, 1) * (0.35 + 0.65 * max(0, Math.cos(q))) * (1 - 0.14 * Math.sin(this.a)); this.v += (punta - this.v) * min(1, dt * 5); }
    this.x += (Math.cos(this.a) * this.v + vento * (tira ? 0.45 : 1)) * dt; this.y += (Math.sin(this.a) * this.v + su * (tira ? 0.45 : 1)) * dt; this.x = clamp(this.x, CAMPO[0], CAMPO[1]); this.y = clamp(this.y, CAMPO[2], CAMPO[3]);
  }
}
export const ventoA = (R, x, y, t) => { let v = 0; for (const [y0, y1, f, p = 0] of R.vento || []) { const u = clamp((y - y0) / 1.5, 0, 1) * clamp((y1 - y) / 1.5, 0, 1); v += f * u * (p ? 0.55 + 0.45 * Math.sin(t / p * 2 * PI) : 1); } return v; };
// a swallow with scissors for a tail: it goes round a path, and snips what it finds slack
export const rondine = ([cx, cy, rx, ry, T, f = 0, o = 1], t) => { const a = (t / T + f) * 2 * PI; return [cx + Math.sin(a) * rx, cy + Math.sin(a * 2 * o) * ry, Math.cos(a) * rx, Math.cos(a * 2 * o) * 2 * o * ry]; };
export const nuvola = ([x, y, r, dx, T, f = 0], t) => [x + Math.sin((t / T + f) * 2 * PI) * dx, y, r];
export const segmento = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, u = clamp(((px - ax) * vx + (py - ay) * vy) / l, 0, 1); return [hyp(px - ax - vx * u, py - ay - vy * u), u]; };
// ---------------------------------------------------------------- the seven tears of the sky
const B = (...p) => p;
export const CIELI = [
  { id: 'primo', ora: 'mattina', largo: 1.35, strappi: [{ c: [0, 17], arms: [B([-3.5, 18.2], [-7.5, 20.5]), B([3.5, 15.8], [7.5, 13.5])], r: 2.1, m: 2 }] },
  { id: 'falce', ora: 'giorno', largo: 1.3, vento: [[9, 16, 3.2]], strappi: [{ c: [0, 20.5], arms: [B([-5, 19.5], [-9, 15.5], [-10.5, 11]), B([5, 19.5], [9, 15.5], [10.5, 11])], r: 2.2, m: 3 }] },
  { id: 'gemelli', ora: 'vento', largo: 1.25, vento: [[17, 24, -4.5, 7], [7, 14, 4.5, 9]], strappi: [{ c: [-10.5, 18], arms: [B([-12, 22], [-10.5, 26]), B([-12, 14], [-10, 10])], r: 1.9, m: 2 }, { c: [11, 15], arms: [B([7.5, 17.5], [5.5, 22]), B([14.5, 13], [18.5, 13.5])], r: 1.9, m: [3, 2] }] },
  { id: 'ipsilon', ora: 'tramonto', largo: 1.22, vento: [[20, 28, 3.5, 8]], strappi: [{ c: [0, 15.5], arms: [B([-4.5, 19], [-10, 23.5]), B([0.3, 11], [-1, 6.5]), B([4.5, 18.5], [10.5, 21.5])], r: 2.5, m: 2 }] },
  { id: 'rondini', ora: 'sera', largo: 1.3, rondini: [[0, 16, 17, 5, 9], [0, 15, 13, 7, 11, 0.45]], strappi: [{ c: [0, 16.5], arms: [B([-4, 19.5], [-9, 19.5], [-13, 15.5]), B([4, 13.5], [9, 13.5], [13, 17.5])], r: 2.2, m: 3 }] },
  { id: 'temporale', ora: 'tempesta', largo: 1.25, vento: [[6, 13, -5.5, 6], [20, 28, 5.5, 7]], nuvole: [[-14, 24, 2.6, 4, 13], [14, 9, 2.8, 4.5, 11, 0.3]], strappi: [{ c: [0, 16.5], arms: [B([-4, 20.5], [-7.5, 25]), B([-5.5, 14], [-11.5, 11]), B([3.5, 11.5], [5, 6.5]), B([5.5, 18], [11.5, 20.5])], r: 2.6, m: [2, 1, 1, 2] }] },
  { id: 'asola', ora: 'notte', largo: 1.3, strappi: [{ c: [0, 17], arms: [B([-4, 17.4], [-9, 17]), B([4, 16.6], [9, 17])], r: 3.1, m: 3, libero: true }] },
];
for (const R of CIELI) { R.ottimo = R.strappi.reduce((s, T) => s + minimo(asole(T), T.libero).l, 0); R.filo = Math.ceil(R.ottimo * R.largo); R.oro = Math.ceil(R.ottimo * 1.07); }
export const stelle = (R, C, tempo) => (C.finito ? 1 : 0) | (C.finito && C.usato <= R.oro ? 2 : 0) | (C.finito && !C.perse && tempo <= R.svelto ? 4 : 0);
CIELI.forEach((R, i) => { R.svelto = [32, 45, 60, 50, 50, 65, 50][i]; });
// one for every day, and as many as one likes
export function cielo(seme) {
  let a = (seme * 7919 + 13) % 2147483647 || 1; const r = () => (a = (a * 48271) % 2147483647) / 2147483647, n = r() < 0.3 ? 3 : r() < 0.25 ? 4 : 2, c = [(r() - 0.5) * 8, 14 + r() * 5], g = r() * 2 * PI, arms = [], m = n === 2 ? 3 : n === 3 ? 2 : [2, 1, 2, 1]; for (let j = 0; j < n; j++) { let w = g - j * 2 * PI / n + (r() - 0.5) * 0.5, x = c[0], y = c[1]; const A = [], p = n === 2 ? 3 : 2; for (let i = 0; i < p; i++) { const l = 3.6 + r() * 1.4; w += (r() - 0.5) * 0.7; x = clamp(x + Math.cos(w) * l, -19, 19); y = clamp(y + Math.sin(w) * l, 6.5, 26.5); A.push([x, y]); } arms.push(A); }
  const R = { id: 'oggi', ora: ['mattina', 'giorno', 'vento', 'tramonto', 'sera', 'notte'][Math.floor(r() * 6)], largo: 1.25, strappi: [{ c, arms, r: 2.1 + r() * 0.4, m }], vento: r() < 0.6 ? [[6 + r() * 4, 14 + r() * 8, (r() - 0.5) * 10, 7]] : [], rondini: r() < 0.45 ? [[0, 16, 14 + r() * 4, 5, 10, r()]] : [], nuvole: r() < 0.25 ? [[(r() - 0.5) * 26, 7 + r() * 16, 2.3, 4, 12]] : [], svelto: 75 }, E = asole(R.strappi[0]), q = minimo(E); if (!q || E.some((e) => e.x < CAMPO[0] + 1 || e.x > CAMPO[1] - 1 || e.y < CAMPO[2] + 1 || e.y > CAMPO[3] - 0.8) || E.some((e, i) => E.some((f, j) => j > i && hyp(e.x - f.x, e.y - f.y) < 1.9))) return cielo(seme + 7777); R.ottimo = q.l; R.filo = Math.ceil(q.l * R.largo); R.oro = Math.ceil(q.l * 1.07); return R;
}
