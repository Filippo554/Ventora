// The Deck of Winds, only the rules. Four places round a compass, five turns. Everybody lays cards face down, then they turn over and the wind blows on one
// place: the cards with a feather there fly to the next one, whoever they belong to. At the end, whoever is stronger in more places wins.
// sides: 0 is who plays, 1 is the other. A card on the table: { u, id, l: side, p: place, m: bonus, vol: times it has flown, t: turn it came }
export const TURNI = 5, POSTI = 3;
const K = (nome, costo, f, piuma, txt, fx = {}) => ({ nome, costo, f, piuma: !!piuma, txt, ...fx });
const debole = (V) => V.reduce((a, c) => (!a || c.f < a.f ? c : a), null), forte = (V) => V.reduce((a, c) => (!a || c.f > a.f ? c : a), null);
// what a card does: arriva(G, c) when turned over · vola(G, c, from) when it has landed · aura(G, c, x) how much it adds to x while it stays · turno(G, c) at the end of every turn · fermi / scudo: rules of the place for one's own
export const CARTE = {
  cocciuta: K('Cocciuta', 1, 3, 0, 'Niente la sposta e niente la indebolisce.', { dura: true }),
  nocciola: K('Nocciola', 1, 0, 1, 'Ogni volta che vola prende <b>+2</b>.', { vola: (G, c) => G.piu(c, 2) }),
  ruzzola: K('Ruzzola', 1, 2, 1, 'Leggera e senza pensieri.'),
  girandola: K('Girandola', 1, 1, 0, '<b>+1</b> per ogni carta con la piuma in questo luogo, di chiunque.', { aura: (G, c, x) => (x === c ? G.qui(c.p).filter((y) => CARTE[y.id].piuma).length : 0) }),
  baffone: K('Don Baffone', 1, 2, 0, 'Se alla fine è l\'unica tua qui, <b>+3</b>.', { aura: (G, c, x) => (x === c && G.qui(c.p, c.l).length === 1 ? 3 : 0) }),
  miccia: K('Miccia', 1, 2, 0, 'Quando arriva: <b>+1</b> alle altre tue carte qui.', { arriva: (G, c) => G.altre(c).forEach((x) => G.piu(x, 1)) }),
  toppa: K('Toppa', 2, 2, 0, 'Quando arriva: <b>+3</b> alla tua carta più debole qui.', { arriva: (G, c) => { const x = debole(G.altre(c).map((y) => ({ y, f: G.f(y) }))); if (x) G.piu(x.y, 3); } }),
  pertugio: K('Pertugio', 2, 3, 0, 'Quando arriva: una tua carta di qui passa sottoterra al luogo <b>di fronte</b>.', { arriva: (G, c) => { const x = G.altre(c)[0]; if (x) G.sposta(x, (c.p + 2) % 4); } }),
  olmo: K('Olmo', 2, 2, 1, 'Quando arriva: <b>peschi</b> una carta.', { arriva: (G, c) => G.pesca(c.l) }),
  posa: K('Posa', 2, 2, 0, 'Quando arriva: <b>+1</b> per ogni carta nemica qui.', { arriva: (G, c) => { const n = G.qui(c.p, 1 - c.l).length; if (n) G.piu(c, n * 2); } }),
  brugola: K('Zia Brugola', 2, 2, 0, 'La prossima carta che giochi prende <b>+3</b>.', { arriva: (G, c) => { G.reg[c.l] = 3; G.ev.push({ e: 'pronta', c }); } }),
  briciola: K('Sergente Briciola', 2, 1, 0, '<b>+1</b> per ogni altra tua carta che costa <b>1</b> o <b>2</b>, ovunque.', { aura: (G, c, x) => (x === c ? G.T.filter((y) => y !== c && y.l === c.l && CARTE[y.id].costo <= 2).length : 0) }),
  ticetoc: K('Tic e Toc', 2, 2, 0, 'Quando arriva: il gemello, con forza <b>2</b>, va nel luogo di fronte.', { arriva: (G, c) => { if (!c.gem) G.crea('ticetoc', c.l, (c.p + 2) % 4, { gem: 1 }); } }),
  nives: K('Nives', 2, 3, 1, 'Conosce tutte le correnti.'),
  ersilia: K('Nonna Ersilia', 2, 0, 0, 'Alla fine di ogni turno prende <b>+1</b>.', { turno: (G, c) => G.piu(c, 1) }),
  celeste: K('Celeste', 3, 3, 1, 'Ogni volta che vola: <b>+2</b> alle altre tue carte dove atterra.', { vola: (G, c) => G.altre(c).forEach((x) => G.piu(x, 2)) }),
  ambrogio: K('Ambrogio', 3, 3, 0, 'Finché è qui, le carte nemiche di questo luogo hanno <b>−1</b>.', { aura: (G, c, x) => (x.p === c.p && x.l !== c.l ? -1 : 0) }),
  compasso: K('Compasso', 3, 4, 0, 'In questo turno il vento soffia <b>al contrario</b>.', { arriva: (G, c) => { G.contro = !G.contro; G.ev.push({ e: 'contro', c }); } }),
  filo: K('Filò', 3, 4, 0, 'Le altre tue carte qui sono legate: <b>+1</b> e il vento non le porta via.', { fermi: true, aura: (G, c, x) => (x !== c && x.p === c.p && x.l === c.l ? 1 : 0) }),
  iride: K('Iride', 3, 1, 0, 'Quando arriva: prende la forza della tua carta <b>più forte</b> qui.', { arriva: (G, c) => { const x = forte(G.altre(c).map((y) => ({ y, f: G.f(y) }))); if (x && x.f > 0) G.piu(c, x.f); } }),
  bigne: K('Chef Bignè', 3, 2, 0, 'Quando arriva: <b>+1</b> a tutte le tue carte negli <b>altri</b> luoghi.', { arriva: (G, c) => G.T.filter((x) => x.l === c.l && x.p !== c.p).forEach((x) => G.piu(x, 1)) }),
  rintocco: K('Rintocco', 3, 3, 0, 'Quando arriva: <b>+2</b> a ogni tua carta che ha già volato.', { arriva: (G, c) => G.T.filter((x) => x.l === c.l && x.vol).forEach((x) => G.piu(x, 2)) }),
  saetta: K('Zia Saetta', 3, 2, 0, 'Quando arriva: <b>−3</b> alla carta nemica più forte qui.', { arriva: (G, c) => { const x = forte(G.qui(c.p, 1 - c.l).map((y) => ({ y, f: G.f(y) }))); if (x) G.piu(x.y, -3); } }),
  capitano: K('Capitan Toppa', 3, 4, 0, 'Finché è qui, le tue carte di questo luogo <b>non si indeboliscono</b>.', { scudo: true }),
  ottavia: K('Ottavia', 3, 3, 0, 'Quando arriva: la carta nemica più forte qui torna alla forza <b>stampata</b>.', { arriva: (G, c) => { const x = forte(G.qui(c.p, 1 - c.l).filter((y) => y.m > 0).map((y) => ({ y, f: y.m }))); if (x) G.piu(x.y, -x.f); } }),
  bernarda: K('Bernarda', 4, 6, 0, 'Quando arriva: spinge la carta nemica più debole di qui al luogo <b>dopo</b>.', { arriva: (G, c) => { const x = debole(G.qui(c.p, 1 - c.l).filter((y) => !CARTE[y.id].dura).map((y) => ({ y, f: G.f(y) }))); if (x) G.sposta(x.y, (c.p + 1) % 4); } }),
  adele: K('Adele', 4, 6, 1, 'Quando vola, porta con sé le altre tue carte di quel luogo.', { treno: true }),
  squadra: K('Squadra', 4, 2, 0, 'Quando arriva: <b>+2</b> per ogni luogo in cui sei in vantaggio.', { arriva: (G, c) => { const n = [0, 1, 2, 3].filter((p) => G.somma(p, c.l) > G.somma(p, 1 - c.l)).length; if (n) G.piu(c, n * 2); } }),
  talpona: K('Talpona', 4, 7, 0, 'Occupa spazio: le altre tue carte qui hanno <b>−1</b>.', { aura: (G, c, x) => (x !== c && x.p === c.p && x.l === c.l ? -1 : 0) }),
  bubbola: K('Ispettrice Bubbola', 4, 5, 0, 'Se l\'altro ha giocato qui in questo turno, <b>+4</b>.', { arriva: (G, c) => { if (G.gioc[1 - c.l].some((q) => q.p === c.p)) G.piu(c, 4); } }),
  nadira: K('Nadira', 4, 6, 1, 'Il vento, dice, si cavalca e basta.'),
  fosco: K('Fosco', 4, 4, 0, 'Finché è qui, la tua carta più debole di questo luogo ha <b>+3</b>.', { aura: (G, c, x) => { if (x.p !== c.p || x.l !== c.l) return 0; let m = null; for (const y of G.T) if (y.p === c.p && y.l === c.l) { const v = CARTE[y.id].f + y.m; if (!m || v < m.v) m = { y, v }; } return m.y === x ? 3 : 0; } }),
  bartola: K('Bàrtola', 5, 4, 0, 'Quando arriva: <b>+1</b> a tutte le tue altre carte in tavola.', { arriva: (G, c) => G.T.filter((x) => x.l === c.l && x !== c).forEach((x) => G.piu(x, 1)) }),
  tasso: K('Geometra Tasso', 5, 9, 0, 'Misurato due volte, posato una.'),
  airone: K('Maestro Airone', 5, 5, 0, 'Quando arriva: la carta nemica più forte qui perde <b>metà</b> della forza.', { arriva: (G, c) => { const x = forte(G.qui(c.p, 1 - c.l).map((y) => ({ y, f: G.f(y) }))); if (x && x.f > 1) G.piu(x.y, -Math.ceil(x.f / 2)); } }),
  eco: K('L\'Eco di Arin', 6, 4, 0, 'Quando arriva: prende la forza della carta <b>più forte in tavola</b>, di chiunque.', { arriva: (G, c) => { const x = forte(G.T.filter((y) => y !== c).map((y) => ({ y, f: G.f(y) }))); if (x) G.piu(c, x.f); } }),
  ada: K('Ada', 6, 7, 1, '<b>+1</b> per ogni altra tua carta in tavola. Li ricorda tutti.', { aura: (G, c, x) => (x === c ? G.T.filter((y) => y !== c && y.l === c.l).length : 0) }),
};
// the places: aura(G, x) for every card there · atterra(G, x) when one lands by flying · prima(G, x) the first card of each side turned over here · turno(G, p)
export const LUOGHI = {
  prato: { nome: 'Il prato', txt: 'Solo erba e aria.' }, falo: { nome: 'Il falò', txt: 'Tutte le carte qui hanno <b>+1</b>.', aura: () => 1 }, miniera: { nome: 'La miniera', txt: 'Buio e umido: tutte le carte qui hanno <b>−1</b>.', aura: () => -1 },
  mulino: { nome: 'Il mulino', txt: 'Chi atterra qui volando prende <b>+2</b>.', atterra: (G, x) => G.piu(x, 2) }, bosco: { nome: 'Il bosco fitto', txt: 'Qui il vento <b>non entra</b>.', fermo: true }, dirupo: { nome: 'Il dirupo', txt: 'Qui volano <b>tutte</b>, anche senza piuma.', tutte: true },
  torre: { nome: 'La torre degli echi', txt: 'La prima carta che giochi qui prende <b>+2</b>.', prima: (G, x) => G.piu(x, 2) }, mercato: { nome: 'Il mercato', txt: 'Con la prima carta che giochi qui, <b>peschi</b>.', prima: (G, x) => G.pesca(x.l) },
  forno: { nome: 'Il forno', txt: 'Le carte che costano 1 o 2 qui hanno <b>+1</b>.', aura: (G, x) => (CARTE[x.id].costo <= 2 ? 1 : 0) }, cima: { nome: 'La cima', txt: 'Le carte che costano 4 o più qui hanno <b>+2</b>.', aura: (G, x) => (CARTE[x.id].costo >= 4 ? 2 : 0) },
  ponte: { nome: 'Il ponticello', txt: 'Ci stanno solo <b>due</b> carte per parte.', posti: 2 }, orto: { nome: 'L\'orto', txt: 'Alla fine del turno la carta più debole di ognuno prende <b>+1</b>.', turno: (G, p) => { for (const l of [0, 1]) { const x = debole(G.qui(p, l).map((y) => ({ y, f: G.f(y) }))); if (x) G.piu(x.y, 1); } } },
  palco: { nome: 'Il palco', txt: 'Chi è <b>da solo</b> qui, dalla sua parte, ha <b>+3</b>.', aura: (G, x) => (G.qui(x.p, x.l).length === 1 ? 3 : 0) },
};
export const caso = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mesci = (a, R) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Partita {
  constructor(m0, m1, { seme = Date.now() & 0xffffff, luoghi = null, vento = null, inizio = [4, 4] } = {}) { if (m0 === undefined) return; const R = this.R = caso(seme); this.u = 1; this.T = []; this.ev = []; this.turno = 1; this.reg = [0, 0]; this.gioc = [[], []]; this.primi = {}; this.contro = false; this.finita = false; this.L = luoghi || mesci(Object.keys(LUOGHI), R).slice(0, 4); this.v0 = vento ?? Math.floor(R() * 4); this.mazzo = [mesci(m0, R), mesci(m1, R)]; this.mano = [[], []]; for (const l of [0, 1]) for (let i = 0; i < inizio[l]; i++) this.mano[l].push(this.mazzo[l].pop()); this.ev.length = 0; }
  // for the table: every event carries how things stand right after it (who is where, how strong); the thinking side does without
  filma() { const G = this; this.ev = []; this.ev.push = function (e) { e.S = { c: G.T.map((c) => [c.u, c.id, c.p, c.l, G.f(c)]), s: [0, 1, 2, 3].map((p) => [G.somma(p, 0), G.somma(p, 1)]), m: G.mano.map((a) => a.length) }; return Array.prototype.push.call(this, e); }; }
  get vento() { return (this.v0 + this.turno - 1) % 4; } get fiato() { return this.turno + 1; }
  copia() { const G = new Partita(); Object.assign(G, this); G.T = this.T.map((c) => ({ ...c })); G.ev = []; G.reg = this.reg.slice(); G.gioc = [[], []]; G.primi = { ...this.primi }; G.mazzo = this.mazzo.map((a) => a.slice()); G.mano = this.mano.map((a) => a.slice()); return G; }
  qui(p, l) { return this.T.filter((c) => c.p === p && (l === undefined || c.l === l)); } altre(c) { return this.T.filter((x) => x !== c && x.p === c.p && x.l === c.l); }
  posti(p) { return LUOGHI[this.L[p]].posti || POSTI; } liberi(p, l) { return this.posti(p) - this.qui(p, l).length; }
  f(x) { const C = CARTE[x.id]; let n = C.f + x.m, giu = 0; const add = (v) => { if (v < 0) giu += v; else n += v; }; for (const c of this.T) { const a = CARTE[c.id].aura; if (a) add(a(this, c, x)); } const a = LUOGHI[this.L[x.p]].aura; if (a) add(a(this, x)); return Math.max(0, n + (this.salvo(x) ? 0 : giu)); }
  salvo(x) { return CARTE[x.id].dura || this.T.some((c) => c.l === x.l && c.p === x.p && CARTE[c.id].scudo); }
  somma(p, l) { let n = 0; for (const c of this.T) if (c.p === p && c.l === l) n += this.f(c); return n; }
  piu(x, n) { if (!n || (n < 0 && this.salvo(x))) { if (n < 0) this.ev.push({ e: 'para', c: x }); return; } x.m += n; this.ev.push({ e: 'piu', c: x, n }); }
  pesca(l) { if (!this.mazzo[l].length || this.mano[l].length >= 7) return; const id = this.mazzo[l].pop(); this.mano[l].push(id); this.ev.push({ e: 'pesca', l, id }); }
  crea(id, l, p, o = {}) { if (this.liberi(p, l) <= 0) return null; const c = { u: this.u++, id, l, p, m: 0, vol: 0, t: this.turno, ...o }; this.T.push(c); this.ev.push({ e: 'crea', c, p }); return c; }
  sposta(x, p, vento = false) { if (CARTE[x.id].dura || x.p === p || this.liberi(p, x.l) <= 0) return false; const da = x.p; x.p = p; this.ev.push({ e: vento ? 'vola' : 'sposta', c: x, da, p }); return true; }
  // may this set of cards be laid? G = [{ id, p }]
  valida(l, Q) { let s = 0; const h = this.mano[l].slice(), n = [0, 0, 0, 0]; for (const q of Q) { const i = h.indexOf(q.id); if (i < 0) return false; h.splice(i, 1); s += CARTE[q.id].costo; if (++n[q.p] > this.liberi(q.p, l)) return false; } return s <= this.fiato; }
  avanti() { let n = 0; for (let p = 0; p < 4; p++) n += Math.sign(this.somma(p, 0) - this.somma(p, 1)); return n || Math.sign([0, 1, 2, 3].reduce((a, p) => a + this.somma(p, 0) - this.somma(p, 1), 0)); }
  risolvi(a, b) {
    if (this.film) this.filma(); else this.ev = []; this.gioc = [a, b]; this.contro = false; const primo = this.avanti() >= 0 ? 0 : 1; this.ev.push({ e: 'primo', l: primo }); for (const l of [primo, 1 - primo]) for (const q of this.gioc[l]) { const i = this.mano[l].indexOf(q.id); if (i >= 0) this.mano[l].splice(i, 1); }
    for (const l of [primo, 1 - primo]) for (const q of this.gioc[l]) { if (this.liberi(q.p, l) <= 0) { const v = [1, 2, 3].map((d) => (q.p + d) % 4).find((p) => this.liberi(p, l) > 0); if (v === undefined) continue; q.p = v; } const c = { u: this.u++, id: q.id, l, p: q.p, m: 0, vol: 0, t: this.turno }, C = CARTE[q.id], P = LUOGHI[this.L[q.p]], r = this.reg[l]; this.reg[l] = 0; this.T.push(c); this.ev.push({ e: 'gira', c, p: q.p }); if (r) this.piu(c, r); const k = q.p + '_' + l; if (!this.primi[k]) { this.primi[k] = 1; if (P.prima) P.prima(this, c); } if (C.arriva) C.arriva(this, c); }
    this.soffia(); for (const c of this.T.slice()) if (CARTE[c.id].turno) CARTE[c.id].turno(this, c); for (let p = 0; p < 4; p++) LUOGHI[this.L[p]].turno?.(this, p); this.ev.push({ e: 'turno', S: [0, 1, 2, 3].map((p) => [this.somma(p, 0), this.somma(p, 1)]) });
    if (this.turno >= TURNI) { this.finita = true; this.ev.push({ e: 'fine', v: this.avanti() }); } else { this.turno++; this.pesca(0); this.pesca(1); } return this.ev;
  }
  soffia() {
    const p = this.vento, P = LUOGHI[this.L[p]], d = this.contro ? 3 : 1, q = (p + d) % 4; this.ev.push({ e: 'vento', p, q, fermo: !!P.fermo }); if (P.fermo) return; const via = []; for (const l of [0, 1]) { const V = this.qui(p, l), le = V.some((c) => CARTE[c.id].fermi), tr = V.some((c) => CARTE[c.id].treno); for (const c of V) { const C = CARTE[c.id]; if (C.dura) continue; if (le && !C.fermi) continue; if (P.tutte || C.piuma || tr) via.push(c); } }
    const ok = via.filter((c) => { const s = this.sposta(c, q, true); if (s) c.vol++; return s; }); for (const c of ok) { LUOGHI[this.L[q]].atterra?.(this, c); CARTE[c.id].vola?.(this, c, p); }
  }
}
// ---------------------------------------------------------------- the other side of the table: tries many ways of laying its cards and keeps the best
export const PESI = { luogo: 1, piccolo: 0.1 };
export function pensa(G, l, { prove = 90, errore = 0.1, R = Math.random } = {}) {
  const val = (H) => { let v = 0, tot = 0; for (let p = 0; p < 4; p++) { const d = H.somma(p, l) - H.somma(p, 1 - l); v += Math.tanh(d / (H.finita ? 0.6 : 3.2)); tot += d; } if (H.finita) v += Math.sign(l ? -H.avanti() : H.avanti()) * 4; return v + tot * 0.02; };
  const h = G.mano[l], fi = G.fiato, prova = () => { const Q = [], n = [0, 1, 2, 3].map((p) => G.liberi(p, l)); let s = fi; for (const i of mesci(h.map((_, i) => i), R)) { const c = CARTE[h[i]].costo; if (c > s || (Q.length && R() < 0.12)) continue; const P = [0, 1, 2, 3].filter((p) => n[p] > 0); if (!P.length) break; const p = P[Math.floor(R() * P.length)]; Q.push({ id: h[i], p }); n[p]--; s -= c; } return { Q, s }; };
  let best = { Q: [], v: -1e9 }; for (let k = 0; k < prove; k++) { const { Q, s } = prova(); const H = G.copia(), q = Q.map((x) => ({ ...x })); H.mazzo = [[], []]; H.risolvi(l ? [] : q, l ? q : []); let v = val(H) - s * 0.05 + (R() - 0.5) * errore * 4; if (Q.length === 0) v -= 1; if (v > best.v) best = { Q, v }; } return best.Q;
}
// ---------------------------------------------------------------- who sits down, with what deck
export const BASE = ['cocciuta', 'ruzzola', 'nocciola', 'miccia', 'nives', 'toppa', 'ersilia', 'celeste', 'capitano', 'nadira', 'talpona', 'tasso'];
