// The game left standing. Pure rules: no picture, no sound, so that they can be tried a thousand times in a second.
// Eight by eight. Everybody can see what the dust is about to do: the whole game is moving things before it does.
import { mulberry32 } from '../engine/noise.js';

export const N = 8, ORT = [[0, -1], [1, 0], [0, 1], [-1, 0]], DIA = [[1, -1], [1, 1], [-1, 1], [-1, -1]], OTTO = [...ORT, ...DIA], ELLE = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
const dentro = (c, r) => c >= 0 && r >= 0 && c < N && r < N, ix = (c, r) => r * N + c;

// our side: how each one walks, and what each one does
export const PEZZI = {
  arin: { nome: 'Arin', hp: 3, passi: 3, azione: 'Spinta', dice: 'Chi sta accanto perde 1 e va indietro di una casella.' },
  torre: { nome: 'Rocca', hp: 4, azione: 'Ariete', dice: 'Parte dritta finché trova qualcuno: gli toglie 1 e lo spinge.' },
  cavallo: { nome: 'Brio', hp: 3, azione: 'Tonfo', dice: 'Un altro salto: chi sta attorno a dove atterra finisce una casella più in là.' },
  alfiere: { nome: 'Sbieco', hp: 3, azione: 'Stoccata', dice: 'Colpisce il primo in diagonale, da lontano: toglie 1 e spinge di sbieco.' },
  donna: { nome: 'Morgana', hp: 3, azione: 'Giravolta', dice: 'Scambia il posto con chiunque veda in linea.' },
  regina: { nome: 'Arin', hp: 5, azione: 'Ventata', dice: 'In tutte e otto le direzioni: il primo che trova perde 2 e vola via di due caselle.' },
};
// the dust
export const POLVERE = {
  batu: { nome: 'Batuffolo', hp: 2, passi: 3, dice: 'Colpisce la casella accanto.' },
  fila: { nome: 'Filaccio', hp: 2, passi: 2, dice: 'Colpisce il primo che trova in linea retta.' },
  rotolo: { nome: 'Rotolone', hp: 3, passi: 3, dice: 'Rotola dritto, colpisce il primo che incontra e lo spinge.' },
  sbuffo: { nome: 'Sbuffo', hp: 2, passi: 2, dice: 'Colpisce da lontano, sopra gli altri. Chi sta attorno viene spinto.' },
  tarma: { nome: 'Tarma', hp: 1, passi: 4, vola: true, dice: 'Vola sopra tutto. Il caffè non la ferma.' },
  groppo: { nome: 'Groppo', hp: 4, passi: 2, dice: 'Colpisce tre caselle in fila davanti a sé.' },
};
export const RICORDI = { tazza: 'La tazza di Ersilia', tazzina: 'La tazzina di Fosco', occhiali: 'Gli occhiali', biscotto: 'Il biscotto', fiammiferi: 'I fiammiferi', orologio: 'L\'orologio', fiore: 'Il fiore', lettera: 'Il foglietto' };

// a board is written the way one sees it: eight lines of eight
//  A arin  T torre  C cavallo  L alfiere  D donna   b f r s t g the dust   1-8 what was left on the table
//  ~ coffee   ^ > v < a draught   * a candle
const CHI = { A: 'arin', T: 'torre', C: 'cavallo', L: 'alfiere', D: 'donna' }, LORO = { b: 'batu', f: 'fila', r: 'rotolo', s: 'sbuffo', t: 'tarma', g: 'groppo' }, RIC = Object.keys(RICORDI), VENTO = { '^': 0, '>': 1, v: 2, '<': 3 };
export const PARTITE = [
  { id: 'giovedi', nome: 'Il primo giovedì', giu: 1, turni: 3, arrivi: [1, 1], tipi: 'b', M: ['........', '...b....', '........', '.1....2.', '........', '...4....', '..A..T..', '........'] },
  { id: 'caffe', nome: 'Il caffè versato', turni: 4, arrivi: [1, 2, 1], tipi: 'bbf', M: ['........', '..b..f..', '....~...', '.1.~~...', '...~..2.', '......5.', '.T.A..C.', '........'] },
  { id: 'spiffero', nome: 'La finestra aperta', turni: 4, arrivi: [2, 1, 2], tipi: 'bfr', M: ['........', '.r...b..', '..>>>...', '.6....1.', '...<<<..', '..3.....', '..L.A.C.', '........'] },
  { id: 'candela', nome: 'La sera della candela', turni: 5, arrivi: [2, 2, 1, 2], tipi: 'bsrt', M: ['........', '..s..b..', '.....*..', '.1......', '...*..2.', '.5..~..4', '..T.A.L.', '........'] },
  { id: 'vento', nome: 'Il giorno di vento', turni: 5, arrivi: [2, 2, 2, 1], tipi: 'brft', M: ['........', '.b.r..f.', '..v..v..', '3......6', '..~..^..', '...71...', '..C.A.D.', '........'] },
  { id: 'dubbio', nome: 'La mossa non fatta', turni: 5, arrivi: [2, 2, 2, 2], tipi: 'brsfg', M: ['........', '..g..s..', '.b....*.', '....~...', '.12..8..', '........', '.TD.A.L.', '........'] },
  { id: 'coltre', nome: 'La Coltre', turni: 7, arrivi: [2, 2, 2, 2, 2, 2], tipi: 'bbrsft', coltre: true, M: ['........', '..g..r..', '........', '...~....', '.1....2.', '.....8..', '.TC.A.LD', '........'] },
];

export class Scacchiera {
  constructor(P, seme = 1) {
    this.P = P; this.K = new Array(N * N).fill(0); this.U = []; this.turno = 1; this.st = 'noi'; this.id = 0; this.cad = 0; this.sciolti = 0; this.grumi = []; this.ev = []; this.seme = seme >>> 0; this.righe = P.coltre ? 1 : 0;
    P.M.forEach((l, r) => [...l].forEach((x, c) => { if (x === '~') this.K[ix(c, r)] = 'caffe'; else if (x === '*') this.K[ix(c, r)] = 'fiamma'; else if (x in VENTO) this.K[ix(c, r)] = 'v' + VENTO[x]; else if (CHI[x]) this.nasce(CHI[x], 'noi', c, r); else if (LORO[x]) this.nasce(LORO[x], 'loro', c, r); else if (x >= '1' && x <= '8') this.nasce(RIC[x - 1], 'ric', c, r, 2); }));
    this.ric0 = this.U.filter((u) => u.lato === 'ric').length; this.pensa(); this.germoglia();
  }
  clone() { const s = Object.create(Scacchiera.prototype); Object.assign(s, this); s.U = this.U.map((u) => ({ ...u, int: u.int && { ...u.int } })); s.K = [...this.K]; s.grumi = this.grumi.map((g) => ({ ...g })); s.ev = []; return s; }
  caso() { const r = mulberry32(this.seme); const v = r(); this.seme = (this.seme * 1664525 + 1013904223) >>> 0; return v; }
  nasce(k, lato, c, r, hp) { const H = hp || (lato === 'noi' ? PEZZI[k].hp : POLVERE[k].hp), u = { id: this.id++, k, lato, c, r, hp: H, max: H, mosso: false, fatto: false, giu: false, int: null }; this.U.push(u); return u; }
  // whoever stands here (who has been laid down still takes up the square)
  a(c, r) { for (const u of this.U) if (u.c === c && u.r === r && !u.via) return u; return null; }
  get noi() { return this.U.filter((u) => u.lato === 'noi' && !u.via); }
  get loro() { return this.U.filter((u) => u.lato === 'loro' && !u.via); }
  get ric() { return this.U.filter((u) => u.lato === 'ric' && !u.via); }
  u(id) { return this.U.find((u) => u.id === id); }
  coperta(r) { return r < this.righe - 1; }
  e(t, o) { this.ev.push({ t, ...o }); }

  // ---------------------------------------------------------------- where one can go
  passi(u, n, vola) { const D = new Map([[ix(u.c, u.r), [[u.c, u.r]]]]); let F = [[u.c, u.r]]; for (let k = 0; k < n; k++) { const G = []; for (const [c, r] of F) for (const [x, y] of ORT) { const a = c + x, b = r + y, i = ix(a, b); if (!dentro(a, b) || D.has(i)) continue; const o = this.a(a, b); if (o && !vola && o.lato !== u.lato) continue; if (u.lato === 'loro' && !vola && (this.K[i] === 'caffe' || this.K[i] === 'fiamma')) continue; D.set(i, [...D.get(ix(c, r)), [a, b]]); G.push([a, b]); } F = G; } for (const i of [...D.keys()]) { const o = this.a(i % N, (i / N) | 0); if (o && o !== u) D.delete(i); } return D; }
  mosse(u) {
    if (u.lato !== 'noi' || u.giu || u.mosso || u.fatto) return new Map(); let D; if (u.k === 'arin') D = this.passi(u, PEZZI.arin.passi, false); else { D = new Map(); const salta = u.k === 'cavallo', V = salta ? ELLE : u.k === 'torre' ? ORT : u.k === 'alfiere' ? DIA : OTTO; for (const [x, y] of V) for (let k = 1; k < (salta ? 2 : N); k++) { const c = u.c + x * k, r = u.r + y * k; if (!dentro(c, r) || this.a(c, r)) break; D.set(ix(c, r), [[u.c, u.r], [c, r]]); } } D.delete(ix(u.c, u.r)); return D;
  }
  muovi(u, c, r) { const V = this.mosse(u).get(ix(c, r)); if (!V) return false; const da = [u.c, u.r]; u.c = c; u.r = r; u.mosso = true; this.e('muovi', { id: u.id, da, via: V, salto: u.k === 'cavallo' }); this.posa(u); this.promuove(u); return true; }
  promuove(u) { if (u.k === 'arin' && this.P.coltre && u.r === 0 && !u.giu) { u.k = 'regina'; u.max = PEZZI.regina.hp; u.hp = u.max; u.fatto = false; this.e('promuove', { id: u.id }); } }

  // ---------------------------------------------------------------- what one can do: the squares one can point at
  azioni(u) {
    const D = new Map(); if (u.lato !== 'noi' || u.giu || u.fatto) return D; const raggio = (V, f) => { for (const [x, y] of V) { const T = []; let o = null; for (let k = 1; k < N; k++) { const c = u.c + x * k, r = u.r + y * k; if (!dentro(c, r)) break; T.push([c, r]); if ((o = this.a(c, r))) break; } f(x, y, T, o); } };
    if (u.k === 'arin') { for (const [x, y] of ORT) if (this.a(u.c + x, u.r + y)) D.set(ix(u.c + x, u.r + y), { x, y }); }
    else if (u.k === 'torre') raggio(ORT, (x, y, T, o) => { for (const [c, r] of T) D.set(ix(c, r), { x, y }); void o; });
    else if (u.k === 'alfiere') raggio(DIA, (x, y, T, o) => { if (o) D.set(ix(o.c, o.r), { x, y }); });
    else if (u.k === 'cavallo') { for (const [x, y] of ELLE) { const c = u.c + x, r = u.r + y; if (dentro(c, r) && !this.a(c, r)) D.set(ix(c, r), { c, r }); } }
    else if (u.k === 'donna') raggio(OTTO, (x, y, T, o) => { if (o && o.lato !== 'ric') D.set(ix(o.c, o.r), { o: o.id }); });
    else if (u.k === 'regina') D.set(ix(u.c, u.r), {}); return D;
  }
  agisce(u, c, r) {
    const A = this.azioni(u).get(ix(c, r)); if (!A) return false; u.fatto = true; u.mosso = true; this.e('azione', { id: u.id, k: u.k, c, r, x: A.x, y: A.y });
    if (u.k === 'arin') { const o = this.a(c, r); this.danno(o, 1); this.spinge(o, A.x, A.y); }
    else if (u.k === 'torre') { const da = [u.c, u.r]; let o = null; for (;;) { const a = u.c + A.x, b = u.r + A.y; if (!dentro(a, b)) break; o = this.a(a, b); if (o) break; u.c = a; u.r = b; } this.e('carica', { id: u.id, da, a: [u.c, u.r], su: o?.id }); if (o) { this.danno(o, 1); this.spinge(o, A.x, A.y); } this.posa(u); }
    else if (u.k === 'alfiere') { const o = this.a(c, r); this.e('stoccata', { id: u.id, su: o.id, c, r }); this.danno(o, 1); this.spinge(o, A.x, A.y); }
    else if (u.k === 'cavallo') { const da = [u.c, u.r]; u.c = c; u.r = r; this.e('tonfo', { id: u.id, da, a: [c, r] }); this.posa(u); this.attorno(c, r); }
    else if (u.k === 'donna') { const o = this.u(A.o), a = [u.c, u.r], b = [o.c, o.r]; [u.c, u.r, o.c, o.r] = [b[0], b[1], a[0], a[1]]; this.e('scambio', { id: u.id, su: o.id, a, b }); this.posa(o); this.posa(u); if (o.k === 'arin') this.promuove(o); }
    else if (u.k === 'regina') { this.e('ventata', { id: u.id }); const B = []; for (const [x, y] of OTTO) for (let k = 1; k < N; k++) { const a = u.c + x * k, b = u.r + y * k; if (!dentro(a, b)) break; const o = this.a(a, b); if (o) { if (o.lato === 'loro') B.push([o, x, y]); break; } } for (const [o, x, y] of B) { this.danno(o, 2); this.spinge(o, x, y); this.spinge(o, x, y); } }
    return true;
  }
  attorno(c, r, su = null) { const B = ORT.map(([x, y]) => [dentro(c + x, r + y) && this.a(c + x, r + y), x, y]).filter((b) => b[0]); for (const [o, x, y] of B) if (o !== su) this.spinge(o, x, y); }

  // ---------------------------------------------------------------- what happens to things
  danno(u, n, come = '') { if (!u || u.via || u.giu) return; u.hp = Math.max(0, u.hp - n); this.e('danno', { id: u.id, n, hp: u.hp, come }); if (u.hp > 0) return; if (u.lato === 'noi') { u.giu = true; u.int = null; this.e('giu', { id: u.id }); } else { u.via = true; if (u.lato === 'loro') this.sciolti++; this.e(u.lato === 'ric' ? 'perso' : 'sciolto', { id: u.id, come }); } }
  // one square along; the edge of the table is a good place for dust, and a handrail for us
  spinge(u, x, y) {
    if (!u || u.via || u.lato === 'ric') return false; const c = u.c + x, r = u.r + y; if (!dentro(c, r)) { if (u.lato === 'loro') { u.via = true; this.cad++; this.sciolti++; this.e('cade', { id: u.id, x, y }); return true; } this.e('bordo', { id: u.id, x, y }); return false; }
    const o = this.a(c, r); if (o) { this.e('urto', { id: u.id, su: o.id, x, y }); this.danno(u, 1, 'urto'); this.danno(o, 1, 'urto'); return false; } const da = [u.c, u.r]; u.c = c; u.r = r; this.e('spinto', { id: u.id, da, a: [c, r] }); this.posa(u); if (u.k === 'arin') this.promuove(u); return true;
  }
  posa(u) { const t = this.K[ix(u.c, u.r)]; if (!t || u.via) return; if (t === 'caffe' && u.lato === 'loro' && !POLVERE[u.k].vola) { u.hp = 0; u.via = true; this.sciolti++; this.cad++; this.e('sciolto', { id: u.id, come: 'caffe' }); } else if (t === 'caffe') this.e('ciac', { id: u.id }); else if (t === 'fiamma') this.danno(u, 1, 'fiamma'); }

  // ---------------------------------------------------------------- the dust makes up its mind, and everybody can read it
  // what an intention would touch, from where the thing stands now
  tocca(u, I = u.int, c0 = u.c, r0 = u.r) {
    if (!I) return []; const k = u.k, [x, y] = I.d ?? [0, 0], libero = (c, r) => { const o = this.a(c, r); return o === u ? null : o; }; if (k === 'sbuffo') { const c = c0 + I.o[0], r = r0 + I.o[1]; return dentro(c, r) ? [[c, r]] : []; }
    if (k === 'fila' || k === 'rotolo') { for (let n = 1; n < N; n++) { const c = c0 + x * n, r = r0 + y * n; if (!dentro(c, r)) return []; if (libero(c, r)) return [[c, r]]; } return []; }
    if (k === 'groppo') return [-1, 0, 1].map((n) => [c0 + x + (y ? n : 0), r0 + y + (x ? n : 0)]).filter(([c, r]) => dentro(c, r)); const c = c0 + x, r = r0 + y; return dentro(c, r) ? [[c, r]] : [];
  }
  pensa() {
    for (const u of this.loro) {
      const Q = POLVERE[u.k], D = this.passi(u, Q.passi, Q.vola); let best = null, bv = -1e9; for (const [i, V] of D) {
        const c = i % N, r = (i / N) | 0; if (this.grumi.some((g) => g.c === c && g.r === r)) continue; const L = []; if (u.k === 'sbuffo') { for (const [x, y] of ORT) for (let n = 2; n < N; n++) if (dentro(c + x * n, r + y * n)) L.push({ o: [x * n, y * n] }); } else for (const d of ORT) L.push({ d });
        for (const I of L) { let v = this.caso() * 1.6 - V.length * 0.05; for (const [a, b] of this.tocca(u, I, c, r)) { const o = this.a(a, b); if (!o || o === u) continue; v += o.lato === 'ric' ? 5 + (o.hp === 1 ? 0.6 : 0) : o.lato === 'noi' ? (o.giu ? 0 : 3.6) : -4; } if (v < 1.7) { let m = 99; for (const o of this.ric) m = Math.min(m, Math.abs(o.c - c) + Math.abs(o.r - r)); v -= m * 0.3; } if (c === 0 || r === 0 || c === N - 1 || r === N - 1) v -= 0.9; if (v > bv) { bv = v; best = { V, I, c, r }; } }
      }
      if (!best) { u.int = null; continue; } const da = [u.c, u.r]; u.c = best.c; u.r = best.r; u.int = best.I; if (best.V.length > 1) this.e('muovi', { id: u.id, da, via: best.V, loro: true }); this.e('minaccia', { id: u.id });
    }
  }
  // where the next ones will come up
  germoglia() {
    const n = this.P.arrivi[this.turno - 1] || 0; this.grumi = []; if (this.turno >= this.P.turni) return; const L = []; for (let r = 0; r < 4; r++) for (let c = 0; c < N; c++) if (!this.a(c, r) && !this.K[ix(c, r)]) L.push([c, r]); for (let i = 0; i < n && L.length; i++) { const [c, r] = L.splice((this.caso() * L.length) | 0, 1)[0], k = LORO[this.P.tipi[(this.caso() * this.P.tipi.length) | 0]]; this.grumi.push({ c, r, k }); this.e('grumo', { c, r, k }); }
  }
  colpisce(u) {
    const I = u.int; if (!I || u.via) return; const T = this.tocca(u), da = [u.c, u.r]; this.e('attacca', { id: u.id, k: u.k, T, d: I.d, o: I.o }); if (u.k === 'rotolo') { const [x, y] = I.d; let o = null; for (;;) { const a = u.c + x, b = u.r + y; if (!dentro(a, b)) { o = 'fuori'; break; } o = this.a(a, b); if (o) break; u.c = a; u.r = b; if (this.K[ix(a, b)] === 'caffe') { this.e('carica', { id: u.id, da, a: [a, b] }); this.posa(u); return; } } this.e('carica', { id: u.id, da, a: [u.c, u.r], su: o === 'fuori' ? null : o.id }); if (o === 'fuori') return; this.danno(o, 1); this.spinge(o, x, y); return; }
    for (const [c, r] of T) { const o = this.a(c, r); if (o && o !== u) this.danno(o, 1); } if (u.k === 'sbuffo') for (const [c, r] of T) this.attorno(c, r, this.a(c, r));
  }
  // ---------------------------------------------------------------- the end of our turn
  soffia() { const B = []; for (const u of this.U) { if (u.via || u.lato === 'ric') continue; const t = this.K[ix(u.c, u.r)]; if (t && t[0] === 'v') B.push([u, +t[1]]); } for (const [u, d] of B) { this.e('soffio', { id: u.id, d }); this.spinge(u, ...ORT[d]); } }
  attacco() { this.soffia(); for (const u of this.loro) { this.colpisce(u); if (this.persa()) return; } if (this.righe) this.coltre(); }
  // the big blanket comes one row further every second turn; what it covers, it keeps
  coltre() { if (this.regina) return; if (this.turno % 2 === 0) { const r = this.righe++; this.e('coltre', { r }); for (const u of this.U) if (!u.via && u.r === r - 1 && u.lato === 'noi') this.danno(u, 1, 'coltre'); } }
  get regina() { return this.U.some((u) => u.k === 'regina'); }
  persa() { return this.ric.length === 0 || this.noi.every((u) => u.giu); }
  fine() {
    if (this.st !== 'noi') return this.st; this.attacco(); if (this.persa()) { this.st = 'persa'; this.e('persa', {}); return this.st; }
    if (this.P.coltre && this.regina && !this.loro.length) { this.st = 'vinta'; this.e('vinta', {}); return this.st; }
    if (this.turno >= this.P.turni) { if (!this.P.coltre || this.regina) { this.st = 'vinta'; this.e('vinta', {}); } else { this.st = 'persa'; this.e('persa', { come: 'coltre' }); } return this.st; }
    for (const g of this.grumi) { const o = this.a(g.c, g.r); if (o) { this.e('tappo', { c: g.c, r: g.r, id: o.id }); this.danno(o, 1, 'tappo'); } else { const u = this.nasce(g.k, 'loro', g.c, g.r); this.e('nasce', { id: u.id, c: g.c, r: g.r }); } }
    this.grumi = []; if (this.persa()) { this.st = 'persa'; this.e('persa', {}); return this.st; } this.turno++; for (const u of this.noi) { u.mosso = u.fatto = false; } this.e('turno', { n: this.turno }); this.pensa(); this.germoglia(); return this.st;
  }
  stelle() { const v = this.st === 'vinta' ? 1 : 0; return v ? 1 | (this.ric.length === this.ric0 ? 2 : 0) | (this.cad >= (this.P.giu || 2) ? 4 : 0) : 0; }
}
// the dust comes back a little every day: a board made up from a date, always with a way out of it
export function diOggi(seme) {
  const r = mulberry32((seme * 7919 + 13) >>> 0), a = (L) => L[(r() * L.length) | 0], M = Array.from({ length: 8 }, () => Array(8).fill('.')), libere = (r0, r1, c0 = 0, c1 = 7) => { const L = []; for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (M[y][x] === '.') L.push([x, y]); return L; }, metti = (ch, ...z) => { const q = a(libere(...z)); if (q) M[q[1]][q[0]] = ch; };
  const noi = ['T', 'C', 'L', 'D'].sort(() => r() - 0.5).slice(0, 2), tema = a(['caffe', 'vento', 'candela', 'misto']); M[6][2 + ((r() * 4) | 0)] = 'A'; for (const k of noi) metti(k, 6, 6); const ric = ['1', '2', '3', '4', '5', '6', '7', '8'].sort(() => r() - 0.5).slice(0, 3); ric.forEach((k, i) => metti(k, 3, 5, [0, 3, 6][i], [2, 4, 7][i])); for (const k of [a(['b', 'b', 'r']), a(['b', 'f', 's'])]) metti(k, 1, 2); if (tema === 'caffe' || tema === 'misto') { const [x, y] = a(libere(2, 4, 1, 6)); M[y][x] = '~'; for (const [u, v] of ORT) if (r() < 0.5 && M[y + v]?.[x + u] === '.') M[y + v][x + u] = '~'; } if (tema === 'candela' || tema === 'misto') { metti('*', 2, 4); if (tema === 'candela') metti('*', 2, 4); } if (tema === 'vento') { const y = 2 + ((r() * 3) | 0), d = a(['>', '<']); for (let x = 1; x < 7; x++) if (M[y][x] === '.' && r() < 0.6) M[y][x] = d; }
  return { id: 'oggi', nome: 'La polvere di oggi', turni: 4, arrivi: [2, 1, 2], tipi: 'bbfrst', M: M.map((l) => l.join('')), ora: a(['sera', 'caldo', 'vento', 'notte', 'tramonto', 'viola', 'alba']) };
}
