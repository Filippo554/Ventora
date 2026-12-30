// The rules of the Palace that Lies, and nothing else: no pictures here. A palace is a handful of stone paths hung in the air. There is
// no perspective: things far away are as big as things close by. So two paths that LOOK joined, from one of the four corners, are joined.
// cells are whole numbers; a tile fills its cell and is walked on top. 's' climbs one cell towards side d. Sides: 0 +x, 1 +z, 2 -x, 3 -z.
export const LATI = [[1, 0], [0, 1], [-1, 0], [0, -1]], VISTE = [[1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1]];
const K3 = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), pos = (a, n) => ((a % n) + n) % n;
// the edges a tile can be crossed at, in half cells: [side, x, y, z]
export function bordi(t) { const q = (d, h) => [d, 2 * t.x + 1 + LATI[d][0], 2 * h, 2 * t.z + 1 + LATI[d][1]]; return t.t === 's' ? [q(t.d, t.y + 1), q((t.d + 2) % 4, t.y)] : [0, 1, 2, 3].map((d) => q(d, t.y + 1)); }
// where a tile is when the wheel (g) stands at r and the runner (s) at s
export function posto(P, t, r, s) {
  if (t.g === 'r') { const m = P.ruota, k = pos(r, 4); let x = t.x - m.x, z = t.z - m.z; for (let i = 0; i < k; i++) [x, z] = [-z, x]; return { ...t, x: m.x + x, z: m.z + z, d: t.d === undefined ? undefined : (t.d + k) % 4 }; }
  if (t.g === 's') { const m = P.corsa; return { ...t, x: t.x + m.v[0] * s, y: t.y + m.v[1] * s, z: t.z + m.v[2] * s }; } return t;
}
// how tall the solid part of a cell is at this point: a flight of steps is half a cell
const pieno = (t, x, y, z) => { if (t.t !== 's') return true; const [dx, dz] = LATI[t.d], u = dx ? (dx > 0 ? x - t.x : t.x + 1 - x) : dz > 0 ? z - t.z : t.z + 1 - z; return y - t.y < u; };
export class Regole {
  constructor(P) { this.P = P; this.n = P.tiles.length; this.memo = new Map(); this.nr = P.ruota ? 4 : 1; this.ns = P.corsa ? P.corsa.n : 1; }
  // the whole palace, as it stands: tiles, solids by cell
  stato(r, s) { const k = `${r}|${s}`; let o = this.memo.get(k); if (o) return o; const T = this.P.tiles.map((t) => posto(this.P, t, r, s)), M = new Map(); for (const t of T) M.set(K3(t.x, t.y, t.z), t); for (const b of this.P.muri || []) { const c = posto(this.P, b, r, s); M.set(K3(c.x, c.y, c.z), c); } o = { T, M, g: [] }; this.memo.set(k, o); return o; }
  // can this point be seen from corner v? walks towards the eye, a quarter of a cell at a time
  visto(o, v, x, y, z, di) { const [a, b, c] = VISTE[v]; for (let i = 1; i < 150; i++) { const q = i * 0.25 - 0.13, X = x + a * q, Y = y + b * q, Z = z + c * q; const t = o.M.get(K3(Math.floor(X), Math.floor(Y), Math.floor(Z))); if (t && t.i !== di && pieno(t, X, Y, Z)) return false; } return true; }
  orlo(o, v, i, e) { const t = o.T[i], [dx, dz] = LATI[e[0]], h = e[2] / 2, up = t.t === 's' ? (e[0] === t.d ? -0.3 : 0.3) : 0; for (const w of [-0.31, 0.02, 0.33]) if (!this.visto(o, v, e[1] / 2 - dx * 0.29 + dz * w, h + up + 0.02, e[3] / 2 - dz * 0.29 + dx * w, i)) return false; return true; }
  // who one can walk to, from every tile: out[i][side] = { j, k, da } where k tells how far the lie stretches (0 = it is true)
  grafo(v, r, s) {
    const o = this.stato(r, s); if (o.g[v]) return o.g[v]; const D = VISTE[v], G = o.T.map(() => [null, null, null, null]), H = new Map(), E = o.T.map(bordi), key = (e, d) => `${d}|${e[1] - D[0] * e[2]}|${e[3] - D[2] * e[2]}`;
    E.forEach((q, i) => { for (const e of q) { const k = key(e, e[0]); (H.get(k) || H.set(k, []).get(k)).push([i, e]); } });
    E.forEach((q, i) => { for (const e of q) { let best = null; for (const [j, f] of H.get(key(e, (e[0] + 2) % 4)) || []) { if (j === i) continue; const k = (f[2] - e[2]) / 2; if (k && !(this.orlo(o, v, i, e) && this.orlo(o, v, j, f))) continue; if (!best || Math.abs(k) < Math.abs(best.k)) best = { j, k, da: f[0] }; } G[i][e[0]] = best; } });
    // a crossing holds only if both sides agree on it
    G.forEach((q, i) => q.forEach((c, d) => { if (c && !(G[c.j][c.da] && G[c.j][c.da].j === i)) q[d] = null; })); return (o.g[v] = G);
  }
  // the fewest turns of the page and of the machines that lead from the start to the door, all seals taken: breadth first, steps are free
  risolvi(da = {}) {
    const P = this.P, nS = (P.sigilli || []).length, full = (1 << nS) - 1, S0 = [da.i ?? P.via, da.v ?? P.v0 ?? 0, da.r ?? P.r0 ?? 0, da.s ?? P.s0 ?? 0, da.m ?? 0], seen = new Map(), k = (a) => (((a[0] * 4 + a[1]) * 4 + a[2]) * 8 + a[3]) * 64 + a[4]; let front = [S0], cost = 0; seen.set(k(S0), null); const via = (a) => { const out = []; let c = a; while (c) { const p = seen.get(k(c)); out.push([p ? p[1] : 'via', c]); c = p && p[0]; } return out.reverse(); };
    while (front.length) {
      const next = [], q = [...front]; for (let h = 0; h < q.length; h++) { const a = q[h], [i, v, r, s, m] = a; if (i === P.porta && m === full) return { n: cost, via: via(a), stati: seen.size }; const G = this.grafo(v, r, s); for (let d = 0; d < 4; d++) { const c = G[i][d]; if (!c) continue; const z = (P.sigilli || []).indexOf(c.j), b = [c.j, v, r, s, z >= 0 ? m | (1 << z) : m]; if (!seen.has(k(b))) { seen.set(k(b), [a, 'passo']); q.push(b); } } }
      for (const a of q) { const [i, v, r, s, m] = a, add = (b, w) => { if (!seen.has(k(b))) { seen.set(k(b), [a, w]); next.push(b); } }; add([i, (v + 1) % 4, r, s, m], 'E'); add([i, (v + 3) % 4, r, s, m], 'Q'); if (P.ruota) add([i, v, (r + 1) % 4, s, m], 'J'); if (P.corsa) for (const s2 of this.dopo(s)) add([i, v, r, s2, m], 'K'); } front = next; cost++; if (cost > 40) break;
    } return null;
  }
  // the runner goes to the end of its rail and comes back: from the page one only says "move"
  dopo(s) { const n = this.P.corsa.n; return n === 2 ? [1 - s] : [(s + 1) % n]; }
}
