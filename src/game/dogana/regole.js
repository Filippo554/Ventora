// The Dream Customs, rules only: who is in the queue, what their papers say, what is true, and what a stamp is worth.
import { mulberry32 } from '../../engine/noise.js';
export const GENERI = ['volo', 'dolci', 'mare', 'casa', 'festa', 'bosco', 'viaggio', 'musica', 'neve', 'giochi', 'tesoro', 'ritardo']; // and 'incubo', from the fifth night
export const LUNE = ['nuova', 'crescente', 'quarto', 'piena', 'calante'];
// the register: when they sleep (hours after midnight go on: 1 = 25), and what they would rather not dream
export const DORMIENTI = [
  { id: 'pia', nome: 'Pia', da: 20, a: 31, no: 'incubo' }, { id: 'bruno', nome: 'Bruno', da: 22, a: 30, no: 'volo' }, { id: 'marta', nome: 'Marta', da: 21, a: 29, no: 'mare' },
  { id: 'orla', nome: 'Orla', da: 23, a: 28, no: 'viaggio' }, { id: 'tomas', nome: 'Tomas', da: 24, a: 31, no: 'festa' }, { id: 'gino', nome: 'Gino', da: 21, a: 30, no: 'casa' },
  { id: 'ada', nome: 'Ada', da: 25, a: 32, no: 'ritardo' }, { id: 'lena', nome: 'Lena', da: 22, a: 29, no: 'neve' }, { id: 'brando', nome: 'Brando', da: 20, a: 28, no: 'musica' },
  { id: 'ersilia', nome: 'Ersilia', da: 23, a: 32, no: 'tesoro' }, { id: 'bartola', nome: 'Bartola', da: 26, a: 34, no: 'dolci' }, { id: 'corrado', nome: 'Corrado', da: 24, a: 29, no: 'bosco' },
];
export const FALSI = ['Brunone', 'Martina', 'Tommaso', 'Signor Nessuno', 'Ginevra', 'Pio', 'Il Re', 'Orlo', 'Leandro', 'Bertoldo'];
// every night one more thing to look at
export const NOTTI = [
  { id: 'uno', luna: 'crescente', nuova: 'genere', regole: ['nome', 'genere'], lista: ['ok', 'genere', 'ok', 'nome', 'ok', 'genere'], buio: 'biglietto' },
  { id: 'due', luna: 'quarto', nuova: 'ora', regole: ['nome', 'genere', 'ora'], lista: ['ok', 'ora', 'ok', 'genere', 'ora', 'ok', 'nome'], buio: 'nome' },
  { id: 'tre', luna: 'piena', nuova: 'luna', regole: ['nome', 'genere', 'ora', 'luna'], lista: ['ok', 'luna', 'ok', 'ora', 'luna', 'ok', 'nome', 'ok'], buio: 'nome' },
  { id: 'quattro', luna: 'calante', nuova: 'peso', regole: ['nome', 'genere', 'ora', 'luna', 'peso'], lista: ['ok', 'peso', 'luna', 'ok', 'peso', 'ok', 'genere', 'peso'], buio: 'ora' },
  { id: 'cinque', luna: 'nuova', nuova: 'ombra', regole: ['nome', 'genere', 'ora', 'luna', 'peso', 'ombra'], lista: ['ok', 'ombra', 'ok', 'incubo', 'peso', 'ombra', 'luna', 'ok', 'ora'], buio: 'ombra' },
  { id: 'sei', luna: 'crescente', nuova: 'gusto', regole: ['nome', 'genere', 'ora', 'luna', 'peso', 'ombra', 'gusto', 'decreto'], lista: ['ok', 'gusto', 'ombra', 'ok', 'gusto', 'peso', 'incubo', 'luna', 'ok'], buio: 'decreto' },
  { id: 'sette', luna: 'piena', nuova: 'doppio', regole: ['nome', 'genere', 'ora', 'luna', 'peso', 'ombra', 'gusto', 'doppio'], lista: ['ok', 'doppio', 'gusto', 'ombra', 'ok', 'peso', 'incubo', 'doppio', 'luna', 'ok', 'ora'], buio: null },
];
// what one may circle in pencil, for each thing that can be wrong
export const SEGNI = { biglietto: ['sogno', 'posto'], nome: ['nome'], genere: ['genere', 'sogno'], ora: ['ora'], luna: ['luna'], peso: ['peso', 'quadrante', 'valigia'], ombra: ['ombra', 'sogno'], gusto: ['genere', 'registro'], doppio: ['nome', 'registro'], decreto: ['sogno', 'ordini'] };
export const MAX = 3; // the fourth one awake, and the night is over
export const ore = (h) => `${h % 24}`;
const scegli = (r, l) => l[Math.floor(r() * l.length) % l.length], mescola = (r, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const registro = (n) => (n < 3 ? DORMIENTI : [...DORMIENTI, { id: 'ghiro', nome: 'Ghirigoro', da: n === 3 ? 0 : 28, a: n === 3 ? 0 : 29, no: null, mano: true }]);

export function coda(n, seme = 0) {
  const N = NOTTI[n], r = mulberry32(1000 + n * 77 + seme * 7919), P = mescola(r, DORMIENTI), F = mescola(r, FALSI), out = [], usati = []; let lista = N.lista; if (seme) lista = ['ok', ...mescola(r, N.lista.slice(1))]; if (lista[1] === 'doppio' && seme && !out.length) void 0;
  let g0 = mescola(r, GENERI); const genere = (no) => { if (!g0.length) g0 = mescola(r, GENERI); const i = g0.findIndex((k) => !no.includes(k)); return i < 0 ? scegli(r, GENERI.filter((k) => !no.includes(k))) : g0.splice(i, 1)[0]; };
  for (const c of lista) {
    let D; if (c === 'doppio') D = usati[Math.floor(r() * usati.length)]; else { let i = 0; if (c === 'incubo') i = P.findIndex((q) => q.no !== 'incubo'); D = P.splice(Math.max(0, i), 1)[0]; }
    const t = { codice: c, per: D.id, nome: D.nome, ora: D.da + Math.floor(r() * (D.a - D.da)), luna: N.luna, peso: 2 + Math.floor(r() * 5), extra: 0, biglietto: true, col: Math.floor(r() * 4), voce: Math.floor(r() * 99) };
    t.tipo = t.genere = c === 'incubo' ? 'incubo' : c === 'gusto' ? D.no : genere([D.no]); if (c === 'gusto' && D.no === 'incubo') t.tipo = t.genere = 'incubo'; t.ombra = t.tipo;
    if (c === 'ok') usati.push(D); if (c === 'incubo') usati.push(D);
    if (c === 'nome') { t.nome = F.pop(); t.per = null; } if (c === 'genere') t.genere = genere([D.no, t.tipo]); if (c === 'luna') t.luna = scegli(r, LUNE.filter((l) => l !== N.luna && (n > 3 || !(l === 'crescente' && N.luna === 'calante') && !(l === 'calante' && N.luna === 'crescente')))); if (c === 'peso') t.extra = 3 + Math.floor(r() * 3); if (c === 'ombra') t.ombra = 'incubo';
    if (c === 'ora') { const pr = D.da - 1 - Math.floor(r() * 2), po = D.a + Math.floor(r() * 2); t.ora = r() < 0.5 && pr >= 18 ? pr : po; }
    out.push(t);
  }
  const b = { codice: 'buio', buio: true, tipo: 'buio', genere: 'buio', ombra: 'buio', per: 'ghiro', nome: 'Ghirigoro', ora: 28, luna: N.luna, peso: 1, extra: 0, biglietto: n > 0, voce: n }; if (n === 1) { b.nome = 'Un signore che conosco'; b.per = null; } if (n === 2) b.per = null; if (n === 4) b.ombra = 'ghiri'; if (n > 4) b.ombra = 'buio'; out.push(b); return out;
}
// what is wrong with one, tonight, with these already asleep and dreaming
export function infrazioni(t, n, serviti = new Set()) {
  const N = NOTTI[n], R = new Set(N.regole), D = registro(n).find((q) => q.nome === t.nome), out = []; if (!t.biglietto) return ['biglietto'];
  if (R.has('nome') && !D) out.push('nome'); if (R.has('genere') && t.genere !== t.tipo) out.push('genere'); if (R.has('ora') && D && !(t.ora >= D.da && t.ora < D.a)) out.push('ora'); if (R.has('luna') && t.luna !== N.luna) out.push('luna');
  if (R.has('peso') && t.extra > 0) out.push('peso'); if (R.has('ombra') && t.ombra !== t.tipo) out.push('ombra'); if (R.has('gusto') && D && D.no === t.genere) out.push('gusto'); if (R.has('doppio') && D && serviti.has(D.id)) out.push('doppio'); if (R.has('decreto') && t.buio) out.push('decreto'); return out;
}
export class Turno {
  constructor(n, seme = 0) { this.n = n; this.N = NOTTI[n]; this.coda = coda(n, seme); this.i = -1; this.errori = 0; this.lievi = 0; this.vasetti = 0; this.serviti = new Set(); this.storia = []; this.segno = null; this.chiuso = false; }
  get t() { return this.coda[this.i] || null; } get resto() { return this.coda.length - this.i - 1; } get perso() { return this.errori > MAX; } get finito() { return this.chiuso || (this.i >= this.coda.length - 1 && this.fatto); }
  prossimo() { if (this.i >= this.coda.length - 1) return null; this.i++; this.segno = null; this.aperta = false; this.fatto = false; return this.t; }
  guasti(t = this.t) { return infrazioni(t, this.n, this.serviti); }
  segna(c) { this.segno = this.segno === c ? null : c; return this.segno; }
  // the suitcase: a worry may be hiding in it
  apri() { const t = this.t; if (!t || this.aperta || !this.N.regole.includes('peso')) return null; this.aperta = true; return t.extra > 0 ? 'pensiero' : 'niente'; }
  presa() { const t = this.t; if (!t || !(t.extra > 0)) return false; t.extra = 0; this.vasetti++; t.preso = true; return true; } scappa() { this.aperta = false; }
  timbra(c) {
    const t = this.t; if (!t || this.fatto) return null; const g = this.guasti(t); if (c === 'torna') { if (t.buio && this.N.buio === null) return { serve: 'inchiostro' }; if (!this.segno) return { serve: 'segno' }; }
    const passa = c === 'passa', giusto = passa === (g.length === 0), esatto = giusto && (passa || g.some((q) => SEGNI[q].includes(this.segno))); this.fatto = true; if (!giusto) this.errori++; else if (!esatto) this.lievi++; if (passa && t.per) this.serviti.add(t.per);
    const e = { passa, giusto, esatto, guasti: g, segno: this.segno, t }; this.storia.push(e); return e;
  }
  get stelle() { return this.perso ? 0 : 1 | (this.errori <= 1 ? 2 : 0) | (this.errori === 0 && this.lievi === 0 ? 4 : 0); }
}
// somebody who reads everything: only what is on the desk, the scale and the sheet
export function giudica(T) { const t = T.t, g = T.guasti(t); if (g.includes('peso') && g.length === 1) return { fa: 'valigia' }; if (!g.length) return { fa: 'passa' }; return { fa: 'torna', segno: SEGNI[g[0]][0], perche: g[0] }; }
