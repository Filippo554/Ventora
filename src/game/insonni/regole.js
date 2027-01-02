// The house that does not sleep: everybody makes a noise, and every noise keeps somebody else awake. Noises can be moved in time.
// A night goes round and round, N steps long. A noise is a set of steps (hits), plus how far it has been moved, plus what it is made with.
//   wishes:  no(a,b)      never together                 con(a,b)     every a falls on a b
//            dopo(a,b,k)  every a comes k steps after a b
//            quiete(k)    k steps in a row with nothing, among what comes through these walls
//            uno()        never two things at once, among what comes through these walls
//            ogni(m)      something every m steps, among what comes through these walls
export const STANZE = { clelia: [0, 2], nove: [1, 2], baldo: [2, 2], olga: [0, 1], ersilio: [1, 1], topi: [2, 1], zita: [0, 0], tullio: [1, 0], gildo: [2, 0] };
const mod = (a, n) => ((a % n) + n) % n;
export class Notte {
  constructor(T) { this.T = T; this.N = T.N; this.R = T.rumori.map((r) => ({ ...r, s: r.s0 || 0, w: 0 })); this.per = {}; for (const r of this.R) this.per[r.id] = r; this.D = T.voglie.map((v) => ({ ...v, ok: false, t: 0, dorme: false, svegli: 0 })); this.gatta = T.gatta ? { ...T.gatta, ok: false, t: 0, dorme: false, gatta: true } : null; this.tocchi = 0; this.ult = null; this.ev = []; this.calcola(); }
  chi(id) { return this.R.find((r) => r.chi === id); }
  // what comes through the walls of this room: next door, above, below, and wherever a pipe goes
  sente(id) { if (id === 'gatta') return this.R; const [x, y] = STANZE[id], t = (this.T.tubi || []).filter((q) => q.includes(id)).flat(); return this.R.filter((r) => { if (r.chi === id) return false; const [a, b] = STANZE[r.chi]; return Math.abs(a - x) + Math.abs(b - y) === 1 || t.includes(r.chi); }); }
  passi(r, s = r.s, w = r.w) { return (r.v ? r.v[w].p : r.p).map((q) => mod(q + s, this.N)); }
  suona(r, k) { return this.passi(r).includes(mod(k, this.N)); }
  vale(v) {
    const N = this.N, P = (id) => this.passi(this.per[id]); if (v.no) { const a = P(v.no[0]); return v.no.slice(1).every((o) => { const b = P(o); return !a.some((q) => b.includes(q)); }); }
    if (v.con) { const a = P(v.con[0]), b = P(v.con[1]); return a.every((q) => b.includes(q)); } if (v.dopo) { const a = P(v.dopo[0]), b = P(v.dopo[1]), k = v.dopo[2]; return a.every((q) => b.includes(mod(q - k, N))); }
    const n = new Array(N).fill(0); for (const r of this.sente(v.chi)) for (const q of this.passi(r)) n[q]++; if (v.uno) return n.every((q) => q < 2); if (v.ogni) { for (let f = 0; f < v.ogni; f++) { let si = true; for (let q = f; q < N; q += v.ogni) if (!n[q]) si = false; if (si) return true; } return false; }
    if (v.quiete) { let m = 0, c = 0; for (let q = 0; q < N * 2; q++) { c = n[q % N] ? 0 : c + 1; if (c > m) m = c; } return m >= v.quiete; } return true;
  }
  calcola() { for (const v of this.D) v.ok = this.voglia(v); if (this.gatta) this.gatta.ok = this.voglia(this.gatta); }
  voglia(v) { return this.vale(v) && (!v.e || this.vale({ ...v.e, chi: v.chi })); }
  sposta(r, d) { if (!r || r.fisso) return false; r.s = mod(r.s + d, this.N); this.tocca(r); return true; } cambia(r) { if (!r?.v) return false; r.w = (r.w + 1) % r.v.length; this.tocca(r); return true; }
  tocca(r) { if (this.ult !== r.id) { this.tocchi++; this.ult = r.id; } this.calcola(); }
  // one gets sleepy slowly, and wakes at once
  muovi(d) { for (const v of this.gatta ? [...this.D, this.gatta] : this.D) { if (v.ok) { v.t += d; if (!v.dorme && v.t > 1.7) { v.dorme = true; this.ev.push({ k: 'dorme', v }); } } else { if (v.dorme) { v.dorme = false; v.svegli++; this.ev.push({ k: 'sveglia', v }); } v.t = 0; } } this.q = this.D.every((v) => v.dorme) ? (this.q || 0) + d : 0; }
  get tutti() { return this.D.every((v) => v.dorme); } get svegli() { return this.D.reduce((a, v) => a + v.svegli, 0); }
  voto() { const t = this.tutti; return (t ? 1 : 0) | (t && this.tocchi <= this.T.par ? 2 : 0) | (t && (!this.gatta || this.gatta.ok) ? 4 : 0); }
}
// every way to put a night to sleep: [{ id: [shift, tool] }], the cat's among them
export function risolvi(T, max = 1e6) {
  const n = new Notte(T), N = T.N, out = [], R = n.R.filter((r) => !r.fisso || r.v), fis = new Set(n.R.filter((r) => !R.includes(r)).map((r) => r.id)), us = (v) => { const u = v.no || v.con || (v.dopo && v.dopo.slice(0, 2)) || n.sente(v.chi).map((r) => r.id); return v.e ? [...u, ...us({ ...v.e, chi: v.chi })] : u; }, W = T.voglie.map((v) => ({ v, u: us(v) })); let k = 0;
  const dom = R.map((r) => { const q = [], vis = new Set(); for (let w = 0; w < (r.v?.length || 1); w++) for (let s = 0; s < (r.fisso ? 1 : N); s++) { const c = w + ':' + n.passi(r, s, w).sort((a, b) => a - b).join(); if (!vis.has(c)) { vis.add(c); q.push([s, w]); } } return q; }), fatti = R.map((_, i) => { const ok = new Set([...fis, ...R.slice(0, i + 1).map((r) => r.id)]), pr = new Set([...fis, ...R.slice(0, i).map((r) => r.id)]); return W.filter((q) => q.u.every((x) => ok.has(x)) && !(q.u.every((x) => pr.has(x)) && i)); });
  const va = (i) => { if (k++ > max || out.length > 4000) return; if (i === R.length) { n.calcola(); const g = !n.gatta || n.gatta.ok, o = {}; for (const r of R) o[r.id] = [r.s, r.w]; o.gatta = g; o.mosse = R.filter((r) => n.passi(r, r.s0 || 0, 0).sort().join() !== n.passi(r).sort().join()).length; out.push(o); return; } const r = R[i]; for (const [s, w] of dom[i]) { r.s = s; r.w = w; if (fatti[i].every((q) => n.voglia(q.v))) va(i + 1); } r.s = r.s0 || 0; r.w = 0; }; va(0); return out;
}
