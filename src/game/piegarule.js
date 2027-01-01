// The folded letter. A sheet with a world on each side; whatever is folded over covers what was there, and roads meet that were far apart. Numbers only.
// A sheet cell is walkable ('.') or not ('#'). Places are in the frame of the table: the sheet, open, covers 0..W by 0..H.
import { mulberry32 } from '../engine/noise.js';
export const MAXP = 4; // paper gets tired
const LATI = ['L', 'R', 'T', 'B'], ANG = ['TL', 'TR', 'BL', 'BR'];

// where a place goes when folded: [x, y, 1] moved, [x, y, 2] on the crease of a corner, null if it stays
export function manda(f, x, y) {
  const k = f.k, W = f.W, H = f.H; switch (f.d) {
    case 'L': return x < k ? [2 * k - 1 - x, y, 1] : null; case 'R': return x >= k ? [2 * k - 1 - x, y, 1] : null; case 'T': return y < k ? [x, 2 * k - 1 - y, 1] : null; case 'B': return y >= k ? [x, 2 * k - 1 - y, 1] : null;
    default: { const a = f.d[1] === 'L' ? x : W - 1 - x, b = f.d[0] === 'T' ? y : H - 1 - y, s = a + b; if (s > k - 1) return null; if (s === k - 1) return [x, y, 2]; const a1 = k - 1 - b, b1 = k - 1 - a; return [f.d[1] === 'L' ? a1 : W - 1 - a1, f.d[0] === 'T' ? b1 : H - 1 - b1, 1]; }
  }
}
export class Foglio {
  // R: { W, H, F: rows, B: rows, start [x, y], meta [x, y, side], parola [x, y, side]?, spilli [[x, y]], lati, ang }
  constructor(R) { this.R = R; this.W = R.W; this.H = R.H; this.pieghe = []; this.v = this.vista([]); }
  buono(c) { const R = this.R, q = (s) => (s ? R.B : R.F)[c.y][c.x] === '.'; return c.m ? q(0) && q(1) : q(c.s); }
  id(x, y) { return y * this.W + x; }
  // the pile of paper on every place, top last; null if a fold of the list cannot be made
  vista(L) { let v = Array.from({ length: this.W * this.H }, (_, i) => [{ x: i % this.W, y: (i / this.W) | 0, s: 0 }]); for (const f of L) { v = this.applica(v, f); if (!v) return null; } return v; }
  applica(v, f) {
    const W = this.W, H = this.H, o = v.slice(), mossi = []; let n = 0; f.W = W; f.H = H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = v[y * W + x]; if (!q.length) continue; const m = manda(f, x, y); if (!m) continue; n++; for (const c of q) if (c.m || (c.p ?? this.spillo(c.x, c.y))) return null; if (m[2] === 2) { const c = q[q.length - 1]; o[y * W + x] = [...q.slice(0, -1), { ...c, m: f.d }]; continue; } if (m[0] < 0 || m[1] < 0 || m[0] >= W || m[1] >= H || !v[m[1] * W + m[0]].length) return null; mossi.push([y * W + x, m[1] * W + m[0]]); }
    if (!n || !mossi.length) return null; for (const [a, b] of mossi) { const t = v[b][v[b].length - 1]; if (this.spillo(t.x, t.y)) return null; o[a] = []; } for (const [a, b] of mossi) o[b] = [...o[b], ...v[a].slice().reverse().map((c) => ({ x: c.x, y: c.y, s: 1 - c.s }))]; return o;
  }
  spillo(x, y) { return !!this.R.spilli && this.R.spilli.some((q) => q[0] === x && q[1] === y); }
  cima(x, y, v = this.v) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return null; const q = v[y * this.W + x]; return q.length ? q[q.length - 1] : null; }
  passa(x, y, v = this.v) { const c = this.cima(x, y, v); return !!c && this.buono(c); }
  // does the top of this place show this face of this cell?
  mostra(p, v = this.v) { for (let i = 0; i < v.length; i++) { const q = v[i], c = q[q.length - 1]; if (c && c.x === p[0] && c.y === p[1] && (c.m ? false : c.s === p[2])) return [i % this.W, (i / this.W) | 0]; } return null; }
  tutte() { const R = this.R, L = []; for (const d of R.lati || LATI) { const n = d === 'L' || d === 'R' ? this.W : this.H; for (let k = 1; k < n; k++) L.push({ d, k }); } for (const d of R.ang || []) for (let k = 2; k <= Math.min(this.W, this.H); k++) L.push({ d, k }); return L; }
  // may it be folded, with somebody standing at [x, y]?
  puo(f, P) { if (this.pieghe.length >= MAXP) return null; const m = P && manda({ ...f, W: this.W, H: this.H }, P[0], P[1]); if (m) return null; const v = this.applica(this.v, f); if (!v) return null; if (P) { const a = this.v[this.id(...P)], b = v[this.id(...P)]; if (a.length !== b.length) return null; } return v; }
  piega(f, P) { const v = this.puo(f, P); if (!v) return false; this.pieghe.push({ d: f.d, k: f.k }); this.v = v; return true; }
  // a fold comes undone if nothing came on top of it, and nobody stands on it
  apribile(i, P) {
    const A = this.vista(this.pieghe.slice(0, i)), B = this.applica(A, { ...this.pieghe[i] }), L = this.pieghe.filter((_, j) => j !== i), v = this.vista(L); if (!v) return null; for (let j = 0; j < B.length; j++) if (A[j].length !== B[j].length || (B[j].length && B[j][B[j].length - 1].m !== A[j][A[j].length - 1]?.m)) { if (this.v[j].length !== B[j].length) return null; for (let q = 0; q < B[j].length; q++) if (this.v[j][q].x !== B[j][q].x || this.v[j][q].y !== B[j][q].y || this.v[j][q].m !== B[j][q].m) return null; if (P && j === this.id(...P)) return null; } return v;
  }
  apri(i, P) { const v = this.apribile(i, P); if (!v) return false; this.pieghe.splice(i, 1); this.v = v; return true; }
  // everywhere one can walk from here
  piena(x, y, v = this.v) { const S = new Uint8Array(this.W * this.H), Q = [[x, y]]; if (!this.passa(x, y, v)) return S; S[y * this.W + x] = 1; while (Q.length) { const [a, b] = Q.pop(); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + c, Y = b + d; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H || S[Y * this.W + X] || !this.passa(X, Y, v)) continue; S[Y * this.W + X] = 1; Q.push([X, Y]); } } return S; }
}
// shortest way: folds and unfoldings both count. Gives { n, mosse: [{ a: [x, y], f } | { a, apri }], quante: how many equally short } or null
export function risolvi(R, { max = 6, limite = 60000, meta = R.meta, da = null } = {}) {
  const G = new Foglio(R), T = G.tutte(), k0 = da ? da.pieghe : [], P0 = da ? da.P : R.start; G.pieghe = k0.slice(); G.v = G.vista(k0); const primo = (S) => S.indexOf(1), key = (L, c) => L.map((f) => f.d + f.k).sort().join() + '|' + c; let fila = [{ L: k0, v: G.v, P: P0, S: G.piena(...P0), da: null, m: null, q: 1 }]; const visti = new Map([[key(k0, primo(fila[0].S)), 0]]); let nodi = 0;
  for (let n = 0; n <= max; n++) {
    let ok = null, quante = 0; for (const s of fila) { const t = G.mostra(meta, s.v); if (t && s.S[G.id(...t)]) { ok ||= s; quante += s.q; } } if (ok) { const mosse = []; for (let s = ok; s.m; s = s.da) mosse.unshift(s.m); return { n, mosse, quante, nodi }; }
    const poi = new Map(); for (const s of fila) { G.pieghe = s.L; G.v = s.v; const posti = []; for (let i = 0; i < s.S.length; i++) if (s.S[i]) posti.push([i % G.W, (i / G.W) | 0]); const prova = (v, L, a, m) => { const S = G.piena(...a, v), c = key(L, primo(S)), d = visti.get(c); if (d !== undefined && d <= n) return; const e = poi.get(c); if (e) { e.q += s.q; return; } visti.set(c, n + 1); poi.set(c, { L, v, P: a, S, da: s, m, q: s.q }); };
      // the same fold can be made from different places: they only matter if they are left in different pieces
      for (const f of T) { const fatto = []; for (const a of posti) { if (fatto.some((S) => S[G.id(...a)])) continue; const v = G.puo(f, a); if (!v) continue; fatto.push(G.piena(...a, v)); prova(v, [...s.L, { d: f.d, k: f.k }], a, { a, f: { d: f.d, k: f.k } }); } } for (let i = 0; i < s.L.length; i++) { const fatto = []; for (const a of posti) { if (fatto.some((S) => S[G.id(...a)])) continue; G.pieghe = s.L; const v = G.apribile(i, a); if (!v) continue; fatto.push(G.piena(...a, v)); prova(v, s.L.filter((_, j) => j !== i), a, { a, apri: s.L[i] }); } }
      if (++nodi > limite) return null; }
    fila = [...poi.values()]; if (!fila.length) return null;
  }
  return null;
}
// islands too small to be worth a drawing
function sole(A, W, H) { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = A[y][x]; if (A[y][x - 1] !== c && A[y][x + 1] !== c && A[y - 1]?.[x] !== c && A[y + 1]?.[x] !== c) n += c === '.' ? 1 : 0.5; } return n; }
// a sheet nobody has drawn yet, that takes exactly `par` moves. Starts from scribbles and keeps the changes that make it harder
export function crea(seme, { W = 6, H = 4, par = 2, lati = LATI, ang = [], spilli = 0, giri = 500, max = par, parola = false } = {}) {
  const r = mulberry32(seme), n = W * H, int = (m) => Math.floor(r() * m), riga = (a) => Array.from({ length: H }, (_, y) => a.slice(y * W, y * W + W).join('')); let best = null;
  const nuovo = () => { const a = () => Array.from({ length: n }, () => (r() < 0.46 ? '.' : '#')), s = [0, int(H)], m = [W - 1 - int(2), int(H), par > 1 && r() < 0.5 ? 1 : 0], sp = []; for (let i = 0; i < spilli; i++) sp.push([1 + int(W - 2), int(H)]); return { F: a(), B: a(), s, m, sp }; };
  const veste = (g) => { g.F[g.s[1] * W + g.s[0]] = '.'; (g.m[2] ? g.B : g.F)[g.m[1] * W + g.m[0]] = '.'; for (const q of g.sp) { g.F[q[1] * W + q[0]] = '#'; } return { W, H, F: riga(g.F), B: riga(g.B), start: g.s, meta: g.m, spilli: g.sp, lati, ang, par }; };
  const voto = (R) => { const q = risolvi(R, { max: max + 1, limite: 2500 }); if (!q) return { v: -1 }; const t = [...R.F.join(''), ...R.B.join('')].filter((c) => c === '.').length / (2 * n), qu = Math.min(1, 1 / q.quante); return { v: (q.n <= par ? q.n * 10 : par * 10 - (q.n - par) * 4) + qu * 6 - Math.abs(t - 0.5) * 12 - (sole(R.F, W, H) + sole(R.B, W, H)) * 1.5, q }; };
  let g = nuovo(), V = voto(veste(g)); for (let i = 0; i < giri; i++) {
    const h = V.v < 0 && r() < 0.5 ? nuovo() : { F: g.F.slice(), B: g.B.slice(), s: g.s, m: g.m, sp: g.sp }; for (let j = 1 + int(3); j--;) { const A = r() < 0.5 ? h.F : h.B, c = int(n); A[c] = A[c] === '.' ? '#' : '.'; } if (r() < 0.06) h.m = [W - 1 - int(3), int(H), int(2)]; if (spilli && r() < 0.1) h.sp = h.sp.map((q) => (r() < 0.5 ? [1 + int(W - 2), int(H)] : q)); const R = veste(h), w = voto(R); if (w.v >= V.v) { g = h; V = w; if (w.q && w.q.n === par) best = { R, v: w.v, q: w.q }; }
  }
  if (!best) return null; const R = best.R; R.sol = best.q.mosse; if (parola) { const C = []; for (const s of [0, 1]) for (let i = 0; i < n; i++) { const p = [i % W, (i / W) | 0, s]; if ((s ? R.B : R.F)[p[1]][p[0]] !== '.' || (!s && p[0] === R.start[0] && p[1] === R.start[1]) || (p[0] === R.meta[0] && p[1] === R.meta[1])) continue; const q = risolvi(R, { meta: p, max: par + 2, limite: 4000 }); if (q && q.n > 0) C.push([q.n, r(), p]); } C.sort((a, b) => b[0] - a[0] || a[1] - b[1]); if (C.length) { R.parola = C[0][2]; R.np = C[0][0]; } } R.quante = best.q.quante; return R;
}
