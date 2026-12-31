// The valley in a pocket, without any drawing: hexagonal clods with six sides, laid one against the other.
// A side is p meadow, b wood, g corn, c houses, a water. Water only touches water; everything else may touch anything, but likes its own kind.
// Everything comes from a seed, so a robot can lay a thousand valleys before anybody touches a clod.
export const VIE = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; // side i of a clod looks at angle i * 60 degrees, counterclockwise from the east
const caso = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const k = (q, r) => q + ',' + r, dove = (q, r) => [Math.sqrt(3) * (q + r / 2), 1.5 * r], gira = (s, n) => Array.from(s, (_, i) => s[(((i - n) % 6) + 6) % 6]);
export const LARGO = 14.4; // how far the sheet of paper goes
export const TIPI = { b: { uno: 'albero', piu: 'alberi', per: 3 }, g: { uno: 'campo', piu: 'campi', per: 1 }, c: { uno: 'casa', piu: 'case', per: 1 }, a: { uno: 'tratto', piu: 'tratti di fiume', per: 1 } };

// what each customer asks for: three wishes, three stars
export const INCARICHI = [
  { id: 'ghiande', nome: 'Un bosco per le Ghiande', t: 'Trenta inquilini, tutti molto piccoli', n: 26, seme: 11, peso: { b: 3.2, g: 1.7, c: 0.9, a: 0.55 }, avvio: [[0, 0, 'bbbppp']], voglie: [{ k: 'gruppo', t: 'b', n: 22, d: 'Un bosco di <b>66 alberi</b>' }, { k: 'gruppo', t: 'g', n: 9, d: 'Un campo di grano da <b>9</b>' }, { k: 'perfette', n: 3, d: '<b>3</b> tessere perfette' }] },
  { id: 'paperelle', nome: 'Un fiume per le Paperelle', t: 'Con un inizio e con una fine', n: 28, seme: 23, peso: { b: 1.5, g: 1.4, c: 1.1, a: 2.7 }, avvio: [[0, 0, 'appapp']], voglie: [{ k: 'gruppo', t: 'a', n: 9, d: 'Un fiume lungo <b>9</b> tessere' }, { k: 'chiuso', n: 5, d: 'Un fiume <b>finito</b>, da 5 in su: sorgente, foce e niente in sospeso' }, { k: 'perfette', n: 2, d: '<b>2</b> tessere perfette' }] },
  { id: 'spettri', nome: 'Un paese per i Fantasmi', t: 'Nessuno vuole più stare solo', n: 28, seme: 37, peso: { b: 1.5, g: 1.2, c: 3.0, a: 0.6 }, avvio: [[0, 0, 'ccpppp']], voglie: [{ k: 'gruppo', t: 'c', n: 16, d: 'Un paese di <b>16 case</b>' }, { k: 'gruppi', t: 'c', n: 7, q: 2, d: '<b>Due</b> paesi da almeno 7 case' }, { k: 'soli', t: 'c', n: 3, d: 'Alla fine, <b>nessuna casa sola</b>: gruppi da 3 in su' }] },
  { id: 'gigante', nome: 'Un cuscino per il Gigante', t: 'Attenzione ai sassi. Sono le sue dita', n: 32, seme: 41, peso: { b: 2.0, g: 2.0, c: 1.2, a: 0.8 }, avvio: [[0, 0, 'pppppp', 'cuscino']], sassi: [[2, -1], [-1, 2], [-2, 0], [1, -3], [3, 0], [0, 3], [-3, 2]], voglie: [{ k: 'giro', n: 6, d: 'Circonda il <b>cuscino</b> da tutti i lati' }, { k: 'gruppo', t: 'b', n: 16, d: 'Una coperta di <b>48 alberi</b>' }, { k: 'perfette', n: 3, d: '<b>3</b> tessere perfette: è permaloso' }] },
  { id: 'tasso', nome: 'La valigia vuota', t: 'Per un cliente che non ha chiesto niente', n: 34, seme: 59, peso: { b: 1.9, g: 1.9, c: 1.9, a: 0.9 }, avvio: [[0, 0, 'bpgpcp']], voglie: [{ k: 'gruppo', t: 'b', n: 17, d: 'Un bosco di <b>51 alberi</b>' }, { k: 'gruppo', t: 'g', n: 15, d: 'Un campo di grano da <b>15</b>' }, { k: 'gruppo', t: 'c', n: 15, d: 'Un paese di <b>15 case</b>' }], ultima: 'casa' },
];
export const LIBERA = { id: 'libera', nome: 'La valle senza fine', t: 'Finché ci sono tessere', n: 30, peso: { b: 1.9, g: 1.8, c: 1.7, a: 0.95 }, avvio: [[0, 0, 'pppppp']], voglie: [], richieste: true };

export class Valle {
  constructor(D, { seme = D.seme || 1, due = false } = {}) {
    this.D = D; this.r = caso(seme * 7919 + 13); this.seme = seme; this.T = new Map(); this.sassi = new Set((D.sassi || []).map(([q, r]) => k(q, r))); this.punti = [0, 0]; this.perfette = 0; this.cambi = 3; this.chi = 0; this.due = due; this.pose = 0; this.fatte = D.voglie.map(() => false); this.ev = []; this.finita = false; this.resto = D.n; this.fila = []; this.ric = []; this.log = [];
    for (const [q, r, s, sp] of D.avvio) this.T.set(k(q, r), { q, r, s: [...s], sp, avvio: true }); while (this.fila.length < 3) this.fila.push(this.nuova()); this.conta();
  }
  // a clod out of the sack: one to three kinds of things side by side, sometimes a river through
  nuova() {
    if (this.nate === undefined) this.nate = 0; const r = this.r, P = this.D.peso, s = Array(6).fill('p'), scegli = (no) => { const L = ['b', 'g', 'c'].filter((t) => !no.includes(t)); let w = r() * L.reduce((a, t) => a + P[t], 0); for (const t of L) if ((w -= P[t]) <= 0) return t; return L[0]; }; this.nate++; const wa = P.a / (P.a + P.b + P.g + P.c) * 1.35, T = { s, id: this.nate };
    if (r() < wa) { const i = Math.floor(r() * 6), u = r(), d = u < 0.24 ? 0 : u < 0.6 ? 3 : u < 0.93 ? 2 : -1; s[i] = 'a'; if (d > 0) s[(i + d) % 6] = 'a'; if (d < 0) { s[(i + 2) % 6] = 'a'; s[(i + 4) % 6] = 'a'; } let no = [], j = 0; while (j < 6) { if (s[j] === 'a') { j++; continue; } let e = j; while (e < 6 && s[e] !== 'a') e++; if (r() < 0.72) { const t = scegli(no); no.push(t); for (let x = j; x < e; x++) if (r() < 0.86) s[x] = t; if (no.length === 3) no = []; } j = e; } }
    else { const u = r(), S0 = u < 0.13 ? [6] : u < 0.27 ? [5] : u < 0.45 ? [3, 3] : u < 0.6 ? [4, 2] : u < 0.76 ? [3, 2] : u < 0.88 ? [2, 2] : u < 0.95 ? [2, 2, 2] : [3]; let i = Math.floor(r() * 6); const no = []; for (const n of S0) { const t = scegli(no); no.push(t); for (let x = 0; x < n; x++) s[(i + x) % 6] = t; i += n; if (S0.length === 2 && n + S0[1] < 6) i += r() < 0.5 ? 1 : 0; } }
    // now and then somebody on it wants something
    if (this.D.richieste && this.nate > 3 && this.nate % 4 === 0) { const L = ['b', 'g', 'c', 'a'].filter((t) => s.includes(t)); if (L.length) { const t = L[Math.floor(r() * L.length)], G = this.maggiore?.(t) || 0, l = { b: 6, g: 5, c: 5, a: 4 }[t]; T.vuole = { t, n: Math.max(l, Math.round((G * 0.7 + l) * (0.9 + r() * 0.5) + this.nate * (t === 'a' ? 0.04 : 0.14))) }; } }
    return T;
  }
  get mano() { return this.fila[0]; }
  vicini(q, r) { return VIE.map(([a, b]) => this.T.get(k(q + a, r + b))); }
  // can the clod s lie at q, r? -1 no; else how many sides agree
  sta(q, r, s) { if (this.T.has(k(q, r)) || this.sassi.has(k(q, r))) return -1; const V = this.vicini(q, r); let n = 0, u = 0; for (let i = 0; i < 6; i++) { const o = V[i]; if (!o) continue; n++; const a = s[i], b = o.s[(i + 3) % 6]; if ((a === 'a') !== (b === 'a')) return -1; if (a === b) u++; } return n ? u : -1; }
  bordi() { const S = new Map(); for (const o of this.T.values()) for (const [a, b] of VIE) { const q = o.q + a, r = o.r + b, z = k(q, r); if (!this.T.has(z) && !this.sassi.has(z) && Math.hypot(...dove(q, r)) < LARGO) S.set(z, [q, r]); } return [...S.values()]; }
  // every place where the clod in hand fits, in some way round
  posti(s = this.mano?.s) { if (!s) return []; const L = []; for (const [q, r] of this.bordi()) { const g = []; for (let n = 0; n < 6; n++) if (this.sta(q, r, gira(s, n)) >= 0 && !(n && this.mano?.sp)) g.push(n); if (g.length) L.push({ q, r, g }); } return L; }
  posa(q, r, n) {
    const M = this.mano; if (!M || this.finita) return null; const s = gira(M.s, n), u = this.sta(q, r, s); if (u < 0) return null; const o = { q, r, s, id: M.id, vuole: M.vuole, sp: M.sp, chi: this.chi }; this.T.set(k(q, r), o); this.log.push([q, r, n]); this.fila.shift(); this.resto--; this.pose++; const io = this.due ? this.chi : 0; this.punti[io] += u * 10; const E = { e: 'posa', o, u, perf: [], punti: u * 10 };
    for (const c of [o, ...this.vicini(q, r).filter(Boolean)]) if (!c.perf && this.perfetta(c)) { c.perf = true; this.perfette++; this.resto++; this.punti[io] += 50; E.punti += 50; E.perf.push(c); } this.conta(); if (o.vuole) this.ric.push(o);
    E.esaudite = []; for (const c of this.ric) if (!c.fatto) { const g = this.gruppoDi(c, c.vuole.t); if (g >= c.vuole.n) { c.fatto = true; this.resto += 3; this.punti[io] += 100; E.punti += 100; E.esaudite.push(c); } else if (this.chiusoG(c, c.vuole.t)) { c.fatto = c.perso = true; } }
    E.voglie = []; this.D.voglie.forEach((v, i) => { const ok = this.vale(v); if (v.k === 'soli') { this.fatte[i] = ok; return; } if (ok && !this.fatte[i]) { this.fatte[i] = true; E.voglie.push(i); } });
    while (this.fila.length < Math.min(3, this.resto)) this.fila.push(this.nuova()); this.fila.length = Math.min(this.fila.length, Math.max(0, this.resto)); if (this.due) this.chi = 1 - this.chi; E.fine = this.chiude(); this.ev.push(E); return E;
  }
  // it ends when the sack is empty, or when there is nothing left to wish for
  chiude() { if (this.D.ultima && !this.messa) { if ((this.resto <= 0 || this.fatte.every(Boolean))) { this.messa = true; this.fila = [{ s: Array(6).fill('p'), sp: this.D.ultima, id: 999 }]; this.resto = 1; } return false; } if (this.resto <= 0 || !this.fila.length || (this.D.voglie.length && this.fatte.every(Boolean) && !this.D.voglie.some((v) => v.k === 'soli') && !this.D.ultima)) this.finita = true; return this.finita; }
  cambia() { if (this.cambi <= 0 || this.finita || this.mano?.sp) return false; this.cambi--; this.log.push(0); this.fila.shift(); this.fila.push(this.nuova()); return true; }
  // the same valley again, from what was done to it
  static rifai(D, { seme, due = false, log = [] }) { const P = new Valle(D, { seme, due }); for (const m of log) { let c = 0; while (P.incastrata() && c++ < 50); if (m ? !P.posa(...m) : !P.cambia()) return null; } P.ev = []; return P; }
  // a river that fits nowhere goes back in the sack for nothing
  incastrata() { if (this.finita || !this.mano || this.posti().length) return false; this.fila.shift(); this.fila.push(this.nuova()); return true; }
  perfetta(o) { const V = this.vicini(o.q, o.r); for (let i = 0; i < 6; i++) if (!V[i] || V[i].s[(i + 3) % 6] !== o.s[i]) return false; return true; }
  // the groups: clods whose sides of the same kind touch. A clod counts as many as its sides (a river counts one)
  conta() { this.G = {}; for (const t of 'bgca') { const gia = new Map(), L = []; for (const o of this.T.values()) { if (!o.s.includes(t) || gia.has(o)) continue; const g = { n: 0, L: [], ap: 0 }, S = [o]; gia.set(o, g); while (S.length) { const c = S.pop(); g.L.push(c); g.n += t === 'a' ? 1 : c.s.filter((x) => x === t).length; const V = this.vicini(c.q, c.r); for (let i = 0; i < 6; i++) { if (c.s[i] !== t) continue; const v = V[i]; if (!v) { if (!this.sassi.has(k(c.q + VIE[i][0], c.r + VIE[i][1]))) g.ap++; } else if (v.s[(i + 3) % 6] === t && !gia.has(v)) { gia.set(v, g); S.push(v); } } } L.push(g); } L.sort((a, b) => b.n - a.n); this.G[t] = L; this.G[t].di = gia; } }
  gruppoDi(o, t) { return this.G[t].di.get(o)?.n || 0; } chiusoG(o, t) { return !this.G[t].di.get(o)?.ap; } maggiore(t) { return this.G?.[t][0]?.n || 0; }
  // how far a wish has gone: [now, wanted]
  stato(v) { const G = this.G[v.t]; switch (v.k) { case 'gruppo': return [this.maggiore(v.t), v.n]; case 'perfette': return [this.perfette, v.n]; case 'chiuso': { let m = 0; for (const g of this.G.a) if (!g.ap) m = Math.max(m, g.n); return [m, v.n]; } case 'gruppi': return [G.filter((g) => g.n >= v.n).length, v.q]; case 'soli': return [G.filter((g) => g.n < v.n).length, 0]; case 'giro': { const o = [...this.T.values()].find((c) => c.sp === 'cuscino'); return [o ? this.vicini(o.q, o.r).filter(Boolean).length : 0, v.n]; } default: return [0, 1]; } }
  vale(v) { const [a, b] = this.stato(v); return v.k === 'soli' ? a === 0 : a >= b; }
  stelle() { if (this.D.voglie.length) return Math.max(1, this.fatte.filter(Boolean).length); const p = this.punti[0] + this.punti[1]; return p >= 2000 ? 3 : p >= 1100 ? 2 : 1; }
  salva() { return [...this.T.values()].map((o) => [o.q, o.r, o.s.join(''), o.sp || 0]); }
}
// a neighbour with good taste: tries everything, keeps the best
export function consiglia(P, { bravura = 1, r = Math.random } = {}) {
  let best = null, bs = -1e9; const s0 = P.mano.s, D = P.D; for (const { q, r: rr, g } of P.posti()) for (const n of g) {
    const s = gira(s0, n), u = P.sta(q, rr, s), V = P.vicini(q, rr); let v = u * 10 + r() * 6 / bravura, pi = 0; for (let i = 0; i < 6; i++) { const o = V[i]; if (!o) continue; pi++; const a = s[i], b = o.s[(i + 3) % 6]; if (a !== b) { v -= 13; } else if (a !== 'p') for (const w of D.voglie) if ((w.k === 'gruppo' || w.k === 'gruppi') && w.t === a) v += 4 + Math.min(12, P.gruppoDi(o, a)) * 0.9 * bravura; } if (u === pi) v += pi * 3; if (pi === 6 && u === 6) v += 30; for (const w of D.voglie) if (w.k === 'giro' && Math.max(Math.abs(q), Math.abs(rr), Math.abs(q + rr)) === 1) v += 16;
    if (s.includes('a')) for (const w of D.voglie) if (w.k === 'chiuso' || w.t === 'a') { let ap = 0, un = 0; for (let i = 0; i < 6; i++) if (s[i] === 'a') { if (V[i]) un++; else ap++; } v += un * 14 - (ap && !un ? 10 : 0) + (un && !ap && P.maggiore('a') >= 4 ? 14 : 0); } if (v > bs) { bs = v; best = { q, r: rr, n, v }; } } return best;
}
