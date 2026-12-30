import { Regole, LATI, VISTE, posto, bordi } from '../../src/game/inganni.js';
import fs from 'fs';
let seed = 1; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
// a path: n steps, bends and stairs at random. returns tiles relative to a start tile (0,0,0) entered with heading h
function sentiero(x, y, z, h, len, stairs, bends) {
  const T = [{ x, y, z, t: 'q' }]; let left = len - 1, st = stairs, be = bends, last = 'q';
  while (left > 0) {
    if (last === 'q' && be > 0 && rnd() < be / (left + 0.5) * 0.9) { h = (h + pick([1, 3])) % 4; be--; last = 'b'; }
    const [a, b] = LATI[h];
    if (st > 0 && left > 1 && last !== 's' && rnd() < st / left * 1.5) { const up = rnd() < 0.62; x += a; z += b; if (up) { y++; T.push({ x, y, z, t: 's', d: h }); } else { T.push({ x, y, z, t: 's', d: (h + 2) % 4 }); y--; } st--; left--; last = 's'; continue; }
    x += a; z += b; T.push({ x, y, z, t: 'q' }); left--; last = 'q';
  }
  return { T, h, fine: { x, y, z } };
}
const key = (x, y, z) => x + ',' + y + ',' + z;
export function prova(spec) {
  const pieces = [], P = { tiles: [], v0: spec.v0 ?? 0, r0: 0, s0: 0, sigilli: [] };
  for (let pi = 0; pi < spec.pezzi.length; pi++) {
    const S = spec.pezzi[pi]; let x = 0, y = 0, z = 0, h = int(0, 3), join = null; const len = int(...S.len), st = S.scale === undefined ? 0 : int(...[].concat(S.scale, S.scale).slice(0, 2)), be = int(...(S.curve || [0, 1]));
    if (pi) {
      const pa = pieces[S.da ?? pi - 1], A = pa.exits; let ex = S.daQ === undefined ? A[A.length - 1] : pick(A.slice(1, -1)); let { i, h: eh } = ex; if (S.daQ !== undefined) eh = (ex.h + pick([1, 3])) % 4;
      const pr = S.r ?? 0, ps = S.s ?? 0; P.tiles.forEach((t, j) => t.i = j); const t = posto(P, P.tiles[i], pr, ps); h = P.tiles[i].g === 'r' ? (eh + pr) % 4 : eh; if (t.t === 's') return null; const v = S.v, k = v === undefined ? 0 : pick(S.k || [2, 3, 4, 5]) * (rnd() < 0.5 ? -1 : 1), D = v === undefined ? [0, 0, 0] : VISTE[v]; const [a, b] = LATI[h]; x = t.x + a + D[0] * k; y = t.y + D[1] * k; z = t.z + b + D[2] * k; join = { v, k };
    }
    const q = sentiero(x, y, z, h, len, st, be), base = P.tiles.length; if (q.T[q.T.length - 1].t === 's') return null;
    // the wheel is held where this path meets the one before it: turn it back to its own zero
    if (S.g === 'r') { const j = int(S.perno === 0 ? 0 : 1, q.T.length - 1), c = q.T[S.perno === 0 ? 0 : j]; if (c.t === 's') return null; P.ruota = { x: c.x, z: c.z, i: base + q.T.indexOf(c) }; const r = S.r1 ?? 0; for (const t of q.T) { t.g = 'r'; let X = t.x - c.x, Z = t.z - c.z; for (let i = 0; i < (4 - r) % 4; i++) [X, Z] = [-Z, X]; t.x = c.x + X; t.z = c.z + Z; if (t.d !== undefined) t.d = (t.d + 4 - r) % 4; } h = (q.h + 4 - r) % 4; q.h = h; }
    if (S.g === 's') { const v = S.vers === 'y' ? [0, pick([1, -1]) * int(2, 3), 0] : (() => { const [a, b] = LATI[int(0, 3)], n = int(2, 3); return [a * n, 0, b * n]; })(); P.corsa = { v, n: S.n || 2 }; const s = S.s1 ?? 0; for (const t of q.T) { t.g = 's'; t.x -= v[0] * s; t.y -= v[1] * s; t.z -= v[2] * s; } }
    const ex = q.T.map((t, i) => ({ i: base + i, h: i < q.T.length - 1 ? (Math.abs(q.T[i + 1].x - t.x) ? (q.T[i + 1].x > t.x ? 0 : 2) : (q.T[i + 1].z > t.z ? 1 : 3)) : q.h })); for (const t of q.T) { t.p = pi; P.tiles.push(t); } pieces.push({ exits: ex, join, base, n: q.T.length }); if (S.sig) P.sigilli.push(base + q.T.length - 1); if (S.porta) P.porta = base + q.T.length - 1; }
  if (P.porta === undefined) P.porta = P.tiles.length - 1; P.via = 0; P.r0 = spec.r0 ?? 0; P.s0 = spec.s0 ?? 0; P.tiles.forEach((t, i) => t.i = i);
  // nothing may touch, wherever the machines stand, and there must be room for a head
  const nr = P.ruota ? 4 : 1, ns = P.corsa ? P.corsa.n : 1; for (let r = 0; r < nr; r++) for (let s = 0; s < ns; s++) { const M = new Set(), T = P.tiles.map((t) => posto(P, t, r, s)); for (const t of T) { const k = key(t.x, t.y, t.z); if (M.has(k)) return null; M.add(k); } for (const t of T) if (M.has(key(t.x, t.y + 1, t.z)) || M.has(key(t.x, t.y + 2, t.z)) || M.has(key(t.x, t.y - 1, t.z))) return null; }
  if (P.ruota) { let R = 0, lo = 99, hi = -99; for (const t of P.tiles) if (t.g === 'r') { R = Math.max(R, Math.hypot(Math.abs(t.x - P.ruota.x) + 0.45, Math.abs(t.z - P.ruota.z) + 0.2)); lo = Math.min(lo, t.y); hi = Math.max(hi, t.y); } for (let s = 0; s < ns; s++) for (const t0 of P.tiles) if (t0.g !== 'r') { const t = posto(P, t0, 0, s); if (t.y >= lo - 2 && t.y <= hi + 2) { const dx = Math.max(0, Math.abs(t.x - P.ruota.x) - 0.5), dz = Math.max(0, Math.abs(t.z - P.ruota.z) - 0.5); if (Math.hypot(dx, dz) < R - 0.02) return null; } } }
  if (P.corsa) { const v = P.corsa.v, L = Math.abs(v[0] + v[1] + v[2]) * (P.corsa.n - 1), u = v.map(Math.sign), M = new Set(P.tiles.filter((t) => t.g !== 's').flatMap((t) => t.g === 'r' ? [0, 1, 2, 3].map((r) => posto(P, t, r, 0)) : [t]).map((t) => key(t.x, t.y, t.z))); for (const t of P.tiles) if (t.g === 's') for (let i = 0; i <= L; i++) for (let h = -2; h <= 2; h++) if (M.has(key(t.x + u[0] * i, t.y + u[1] * i + h, t.z + u[2] * i))) return null; }
  // the frame
  let W = 0, lo = 1e9, hi = -1e9; const all = []; for (let r = 0; r < nr; r++) for (let s = 0; s < ns; s++) for (const t of P.tiles) all.push(posto(P, t, r, s)); const cx = (Math.min(...all.map((t) => t.x)) + Math.max(...all.map((t) => t.x)) + 1) / 2, cz = (Math.min(...all.map((t) => t.z)) + Math.max(...all.map((t) => t.z)) + 1) / 2; for (const t of all) for (let v = 0; v < 4; v++) { const [a, , c] = VISTE[v], X = t.x + 0.5 - cx, Z = t.z + 0.5 - cz, u = (X * c - Z * a) * 0.7071, w = (t.y + 1) * 0.8165 - (X * a + Z * c) * 0.4082; W = Math.max(W, Math.abs(u)); lo = Math.min(lo, w); hi = Math.max(hi, w); }
  P.quadro = { cx, cz, W: +W.toFixed(2), lo: +lo.toFixed(2), hi: +hi.toFixed(2) }; if (W > (spec.W || 9) || hi - lo > (spec.H || 11)) return null;
  const R = new Regole(P), sol = R.risolvi(); if (!sol || sol.n < spec.min || sol.n > (spec.max || 30)) return null;
  // every path must count: walls instead of any one of them, and the door is out of reach
  const via = new Set(sol.via.map((q) => P.tiles[q[1][0]].p)); if (spec.tutti !== false && via.size < spec.pezzi.length) return null;
  // how much of the paving can be seen, on the whole
  let vis = 0, tot = 0; for (let v = 0; v < 4; v++) { const o = R.stato(P.r0, P.s0); for (const t of o.T) { tot++; if (R.visto(o, v, t.x + 0.52, t.y + (t.t === 's' ? 0.55 : 1.02), t.z + 0.47, t.i)) vis++; } }
  let bugie = 0; for (let v = 0; v < 4; v++) for (let r = 0; r < nr; r++) for (let s = 0; s < ns; s++) for (const g of R.grafo(v, r, s)) for (const c of g) if (c && c.k) bugie++;
  const V = new Set(sol.via.filter((q) => 'QE'.includes(q[0])).map((q) => q[1][1])).size; P.voto = +(vis / tot * 6 - (hi - lo) * 0.12 - W * 0.1 + Math.min(sol.n, spec.max || 30) * 0.25 + Math.min(6, bugie / nr / ns / 2) * 0.2 + V * 0.3 + sol.stati / 2000).toFixed(3); P.sol = { n: sol.n, via: sol.via.map((q) => q[0][0]).join('').replace(/p+/g, '.'), stati: sol.stati, vis: +(vis / tot).toFixed(2), bugie }; return P;
}
export function cerca(spec, ms, s0 = 1) { seed = s0; const t = Date.now(), best = []; let n = 0, ok = 0; while (Date.now() - t < ms) { n++; const P = prova(spec); if (!P) continue; ok++; best.push(P); best.sort((a, b) => b.voto - a.voto); best.length = Math.min(best.length, 8); } return { best, n, ok }; }
export const SPEC = {
  1: { W: 7, H: 9, min: 2, max: 4, pezzi: [{ len: [3, 5] }, { len: [4, 6], v: 1, scale: [0, 1] }, { len: [3, 5], v: 3 }] },
  2: { W: 7.5, H: 10, min: 4, max: 9, pezzi: [{ len: [3, 5], curve: [0, 1], scale: [0, 1] }, { len: [4, 6], curve: [0, 1], g: 'r', r1: 1 }, { len: [4, 6], r: 2, v: 2, scale: [0, 1] }, { len: [3, 4], v: 1 }] },
  3: { W: 7.5, H: 10, min: 4, max: 9, pezzi: [{ len: [3, 5], scale: [0, 1] }, { len: [3, 5], v: 1, g: 's', s1: 1 }, { len: [4, 6], s: 0, v: 3, scale: [0, 1] }, { len: [3, 5], v: 2, sig: 0 }] },
  4: { W: 8, H: 11, min: 7, max: 14, pezzi: [{ len: [3, 5], scale: [0, 1] }, { len: [3, 5], g: 'r', r1: 1 }, { len: [4, 5], r: 3, v: 2, scale: [0, 1], sig: 1 }, { len: [3, 5], da: 1, r: 2, v: 3, g: 's', s1: 1 }, { len: [4, 5], s: 0, v: 0, scale: [0, 1], porta: 1 }] },
  5: { W: 8.5, H: 11.5, min: 10, max: 18, pezzi: [{ len: [4, 6], scale: [1, 1] }, { len: [3, 5], v: 1, g: 's', s1: 0 }, { len: [4, 5], s: 1, v: 2, sig: 1, scale: [0, 1] }, { len: [3, 5], da: 1, s: 1, v: 0, g: 'r', r1: 1 }, { len: [3, 5], r: 0, v: 3, sig: 1 }, { len: [4, 6], da: 3, r: 3, v: 1, porta: 1, scale: [0, 1] }] },
  6: { W: 9, H: 12.5, min: 13, max: 26, pezzi: [{ len: [4, 6], scale: [0, 1] }, { len: [4, 6], g: 'r', r1: 0, curve: [0, 1] }, { len: [3, 5], r: 2, v: 1, sig: 1, scale: [0, 1] }, { len: [4, 6], da: 1, r: 1, v: 3, scale: [0, 1] }, { len: [3, 5], v: 2, g: 's', s1: 1 }, { len: [3, 4], da: 3, daQ: 1, v: 0, sig: 1 }, { len: [3, 4], da: 4, s: 0, v: 1, sig: 1, scale: [0, 1] }, { len: [3, 5], da: 4, s: 0, v: 3, porta: 1 }] },
};
if (process.argv[2]) { const id = process.argv[2], r = cerca(SPEC[id], +process.argv[3] * 1000, +(process.argv[4] || 1)); fs.writeFileSync(new URL('./p' + id + '.json', import.meta.url), JSON.stringify(r.best)); console.log(id, 'tentativi', r.n, 'buoni', r.ok); for (const p of r.best) console.log(' ', p.voto, JSON.stringify(p.sol), JSON.stringify(p.quadro), p.tiles.length); }
