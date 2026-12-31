// Who stole the Dawn: the plain facts of the case, and the maker of small cases. No graphics here, so a robot can check every one of them.
import { mulberry32 } from '../engine/noise.js';

// ---------------------------------------------------------------- what can be found, and what it says once it is found
export const PROVE = {
  miele: { n: 'Vasetto di miele', t: 'Il sigillo è intero. Nessuno l\'ha mai aperto.' },
  orme: { n: 'Impronte bagnate', t: 'Larghe, tonde. Vanno dalla poltrona alla pendola. E poi tornano.' },
  lettera: { n: 'Lettera mai consegnata', t: '«All\'Alba, camera uno. Sveglia alle sei. Firmato: il Sole.» È ancora chiusa.' },
  cucitura: { n: 'Cucitura nel cielo', t: 'Punti piccoli, tutti uguali, lungo tutto l\'orizzonte. Filo blu notte.' },
  aculeo: { n: 'Aculeo nella sciarpa', t: 'La campana è fasciata con una sciarpa. Nella lana è rimasto un aculeo.' },
  coperta: { n: 'Coperta ricamata', t: 'È nel letto dell\'Alba, ma è piccola. In un angolo c\'è scritto «Pisolo».' },
  cartello: { n: 'Cartello sulla porta', t: '«CHIUSO». E sotto, a matita: da domani, per sempre.' },
  registro: { n: 'Registro degli ospiti', t: 'Gli stessi nomi, sera dopo sera, da undici anni. Per domani: pagina bianca.' },
  lampada: { n: 'Lampada senza olio', t: 'È la luce più bella della sala. Dentro non c\'è olio. Non c\'è nemmeno lo stoppino.' },
  tisana: { n: 'Camomilla fredda', t: 'La tazza è piena fino all\'orlo. Qualcuno non aveva nessuna voglia di dormire.' },
};
// ---------------------------------------------------------------- who was there. f: what they say; i: what they add if you insist; p: the thing that gives the lie away
export const SOSPETTI = {
  cresta: {
    nome: 'Commendator Cresta', t: 'Tenore', voce: 0.8, ciao: 'Tenore. Sveglio l\'Alba da undici anni, con un acuto. Stamattina, ahimè, <b>no</b>.',
    f: [
      { t: 'Ieri sera ho cantato fino a tardi. Tre bis.', i: 'Quattro, a dire il vero. Il quarto me lo sono chiesto da solo.' },
      { t: 'Poi la gola ha ceduto. Un raffreddore feroce.', i: 'Feroce. Da tenore. Gli altri hanno il raffreddore <b>semplice</b>.' },
      { t: 'Ho passato la notte a curarmi: un vasetto di miele, intero.', i: 'Intero! Ho raschiato il fondo col cucchiaio.', p: 'miele' },
      { t: 'E così alle sei non ho cantato. Senza acuto, lei non si alza.', i: 'È scritto nel contratto. Prima io, poi il giorno.' },
    ],
    confessa: ['Il sigillo. Che <b>dilettante</b>.', 'La voce c\'è. Alle sei avevo già aperto il becco. Poi ho visto le valigie nell\'ingresso. <b>Sei</b> valigie.', 'Ho pensato: se non canto, non parte nessuno. Una mattina sola. È stato il silenzio più difficile della mia carriera.', 'Tieni la chiave della <b>terrazza</b>. Io vado lì, a cantare. Di solito.'],
    atto: 'non ha cantato',
  },
  zanna: {
    nome: 'Capitan Zanna', t: 'Lupo di mare, in pensione', voce: 0.62, ciao: 'Sei mari e un lago, ho visto. Siediti. No, non <b>lì</b>: quella è la mia poltrona.',
    f: [
      { t: 'La sera mi metto in poltrona e riposo la gamba.', i: 'Quale gamba? Ah. Già. Allora riposo e basta.' },
      { t: 'Ho acceso la pipa. Fa solo bolle.', i: 'Il dottore dice che le bolle vanno bene. Il dottore è un merluzzo.' },
      { t: 'Poi non mi sono più alzato, fino a stamattina.', i: 'Neanche di una pinna. <b>Asciutto</b> e fermo, come uno scoglio.', p: 'orme' },
      { t: 'La pendola? Si è fermata da sola. Le cose vecchie si fermano.', i: 'Non sto parlando di me. Perché mi guardi così?' },
    ],
    confessa: ['Sgocciolo. È sempre stato il mio punto debole. Anche con le <b>sorprese</b>.', 'Alle cinque e cinquantacinque mi sono alzato e ho messo la pinna sul pendolo. Piano. Come si ferma una barca al molo.', 'Quarant\'anni ho navigato, per arrivare da qualche parte. Era questa <b>poltrona</b>. E domani la coprono con un lenzuolo.'],
    atto: 'ha fermato la pendola',
  },
  lesta: {
    nome: 'Lesta', t: 'Posta celere', voce: 1.35, ciao: 'Lesta, posta celere, piacere, ho poco tempo. Cioè: oggi di tempo ce n\'è <b>tantissimo</b>.',
    f: [
      { t: 'Sono arrivata alle nove e tre, col vento contrario.', i: 'E undici secondi. Il vento era proprio contrario. Personalmente.' },
      { t: 'Avevo una lettera sola: la sveglia per l\'Alba, firmata dal Sole.', i: 'Una ogni sera, sempre uguale. Mai una riga in più. Mai un saluto a chi la porta.' },
      { t: 'Consegnata. Io consegno sempre. <b>Sempre</b>.', i: 'Perché lo ripeto? Per risparmiare tempo dopo.', p: 'lettera' },
      { t: 'Poi ho corso intorno al tavolo fino a mezzanotte. Mi rilassa.', i: 'Trecento giri. Il tappeto si è consumato in tondo. Guarda, se non ci credi.' },
    ],
    confessa: ['Undici anni. Non avevo mai tenuto una lettera. <b>Mai</b>.', 'Ero davanti alla camera uno. Bastava infilarla sotto la porta. Avevo già il braccio giù.', 'Io sono sempre di passaggio, ovunque. Qui c\'è un cassetto con il mio nome. Un <b>cassetto</b>. L\'ho guardato, e la lettera mi è rimasta in mano.'],
    atto: 'ha tenuto la lettera del Sole',
  },
  velluta: {
    nome: 'Madama Velluta', t: 'Rammendi, anche difficili', voce: 1.12, ciao: 'Cucio di notte, tesoro. Di giorno vado a sbattere contro i vetri.',
    f: [
      { t: 'La luce mi confonde. Per questo lavoro al buio.', i: 'È più forte di me. Una volta ho chiesto scusa a un lampione.' },
      { t: 'Ieri ho rammendato calzini. Grigi. Nient\'altro.', i: 'Grigi come il <b>grigio</b>. Che c\'è? Ho qualcosa sull\'ago?', p: 'cucitura' },
      { t: 'Il filo blu sul rocchetto è un avanzo. Ne ho usato pochissimo.', i: 'Pochissimo. Qualche chilometro.' },
      { t: 'Se il cielo non si apre sarà l\'umidità. Si gonfia, come i cassetti.', i: 'Basta tirare forte. Ma <b>non oggi</b>, magari.' },
    ],
    confessa: ['Si vedono i punti? Davvero? Allora sto <b>invecchiando</b>.', 'Ho cucito la notte alle nuvole, da una parte all\'altra. Punto nascosto. Doveva reggere un giorno.', 'Le altre locande spengono le lampade, quando entro. Per via delle ali, dicono. Donna Ginestra ne accende una <b>in più</b>.'],
    atto: 'ha cucito l\'orizzonte',
  },
  spino: {
    nome: 'Spino', t: 'Cucina', voce: 0.9, ciao: 'In cucina si entra con le mani pulite e senza <b>opinioni</b>.',
    f: [
      { t: 'Ho impastato il pane tutta la notte, qui, a questo banco.', i: 'È lievitato nove volte. Non sa più cosa fare nemmeno lui.' },
      { t: 'Ho cucinato per sei. Come sempre.', i: 'Crosta per il capitano. Mollica per Velluta. A Lesta niente brodo: <b>corre</b>.' },
      { t: 'In terrazza non ci vado. Mai. Soffro il freddo.', i: 'Mai messo piede. Non so nemmeno di che colore è la campana. È <b>gialla</b>?', p: 'aculeo' },
      { t: 'La campana delle sei? Non l\'ho sentita. Strano, eh?', i: 'Stranissimo. Passiamo ad altro. Vuoi del pane? Ne ho <b>parecchio</b>.' },
    ],
    confessa: ['Gli aculei. Ne perdo uno ogni volta che <b>abbraccio</b> qualcosa.', 'Ho messo la mia sciarpa intorno alla campana. L\'ho stretta bene. Così dormiva anche lei.', 'So chi vuole la crosta e chi la mollica. Da un\'altra parte mi toccherebbe <b>chiederlo</b>.'],
    atto: 'ha fasciato la campana',
  },
  pisolo: {
    nome: 'Pisolo', t: 'Nipote di Donna Ginestra', voce: 1.6, ciao: 'Sto dormendo.', dopo: 5,
    f: [
      { t: 'Io dormivo.', i: 'Dormivo <b>fortissimo</b>.' },
      { t: 'Nel mio letto, con la mia coperta, tutta la notte.', i: 'Quella col nome. La nonna l\'ha ricamata così non la perdo.', p: 'coperta' },
      { t: 'L\'Alba non l\'ho vista. E se l\'ho vista non mi ricordo.', i: 'E se mi ricordo è un <b>segreto</b>.' },
    ],
    confessa: ['La coperta gliel\'ho data io. Aveva freddo. Di notte si spegne quasi <b>tutta</b>.', 'Le ho detto che domani si chiude. Non lo sapeva. Nessuno le dice mai niente: arriva quando dormono tutti e va via per prima.', 'Mi ha chiesto: com\'è la sera, da <b>svegli</b>? E io ho aperto la porta.', 'Dov\'è adesso non lo dico. Ho promesso.'],
    atto: 'ha aperto la porta',
  },
};
export const ID = Object.keys(SOSPETTI), CANDELE = 5;
// what the first case remembers: found, confessed, mistakes
export class Caso {
  constructor(d = {}) { this.prove = [...(d.prove || [])]; this.conf = [...(d.conf || [])]; this.err = d.err || 0; this.ins = [...(d.ins || [])]; }
  salva() { return { prove: this.prove, conf: this.conf, err: this.err, ins: this.ins }; }
  trova(id) { if (!PROVE[id] || this.prove.includes(id)) return false; this.prove.push(id); return true; }
  parla(id) { return !SOSPETTI[id].dopo || this.conf.filter((q) => q !== id).length >= SOSPETTI[id].dopo; }
  // the right sentence and the right thing, both
  accusa(id, frase, prova) { const S = SOSPETTI[id]; if (this.conf.includes(id) || !this.parla(id) || !this.prove.includes(prova)) return false; const p = S.f[frase]?.p; if (p && p === prova) { this.conf.push(id); return true; } this.err++; return false; }
  get tutti() { return this.conf.length === ID.length; } get candele() { return CANDELE - this.err % CANDELE; } get stelle() { return this.err <= 1 ? 3 : this.err <= 4 ? 2 : 1; }
}

// ---------------------------------------------------------------- small cases: n people, n places, n things; one thing is missing. Whoever has it lies, the others do not
export const LUOGHI = ['vicino al camino', 'in cucina', 'in terrazza', 'sotto la pendola', 'sulla scala'], COSE = [
  ['il cucchiaio d\'argento', 'un libro', 'un gomitolo', 'una candela', 'una fetta di torta'], ['la teiera blu', 'un ombrello', 'un mazzo di carte', 'una mela', 'uno sgabello'], ['il berretto del capitano', 'una chiave', 'un fischietto', 'un cuscino', 'una pantofola'], ['il campanello del banco', 'un barattolo', 'una penna', 'una sciarpa', 'un piatto'], ['l\'ultima fetta di crostata', 'un mestolo', 'una lanterna', 'uno specchio', 'una scopa'],
];
const perm = (n) => { const o = [], v = (a, r) => { if (!r.length) o.push(a); r.forEach((q, i) => v([...a, q], r.filter((_, j) => j !== i))); }; v([], [...Array(n).keys()]); return o; }, PM = {};
const mesc = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a sentence is [kind, who or where, what, yes or no]:  l = person at place, c = person with thing, x = whoever was at place had the thing
export const vera = ([k, a, b, si], L, O) => (k === 'l' ? L[a] === b : k === 'c' ? O[a] === b : O[L.indexOf(a)] === b) === si;
export class Piccolo {
  constructor(liv = 1, seme = 1) {
    this.liv = liv; this.seme = seme; this.n = liv <= 2 ? 3 : liv <= 9 ? 4 : 5; for (let k = 0; k < 400; k++) if (this.prova(mulberry32(seme * 7919 + k * 104729 + liv))) { this.giri = k; return; } throw new Error('caso senza soluzione');
  }
  prova(r) {
    const n = this.n, chi = mesc(ID.filter((q) => q !== 'pisolo'), r).slice(0, n), luo = mesc([...LUOGHI.keys()], r).slice(0, n), set = Math.floor(r() * COSE.length), L = mesc([...Array(n).keys()], r), O = mesc([...Array(n).keys()], r), re = O.indexOf(0), frasi = [];
    const una = (p, vero, usate) => { for (let t = 0; t < 60; t++) { const u = r(), a = Math.floor(r() * n), b = Math.floor(r() * n), q = u < 0.42 ? ['l', r() < 0.45 && p >= 0 ? p : a, b, true] : u < 0.72 ? ['c', r() < 0.3 && p >= 0 ? p : a, b, true] : ['x', a, b, true]; if (q[0] !== 'l' && q[2] === 0 && (q[0] === 'c' || this.liv < 6)) continue; q[3] = vera(q, L, O) === vero; if (!q[3] && r() < 0.4) continue; if (!vero && q[0] === 'l' && q[1] === p && !q[3]) continue; if (usate.some((z) => z[0] === q[0] && (z[2] === q[2] ? z[1] === q[1] || (z[3] && q[3]) : z[1] === q[1] && z[3] && q[3]))) continue; return q; } return null; };
    for (let p = 0; p < n; p++) for (let j = 0; j < 2; j++) { const q = una(p, p !== re, frasi.map((z) => z.q)); if (!q) return false; frasi.push({ p, q }); }
    const fatti = []; for (let j = 0; j < 4; j++) { const q = una(-1, true, [...frasi.map((z) => z.q), ...fatti]); if (q) fatti.push(q); }
    // as few plain facts as will do: exactly one person and one place left standing
    let k = 0; const u = () => this.soluzioni(n, frasi, fatti.slice(0, k)); let s = u(); while (s.length !== 1 && k < fatti.length) { k++; s = u(); } if (s.length !== 1) return false; if (this.liv > 3 && k > 2) return false; Object.assign(this, { chi, luo, set, L, O, re, frasi, fatti: fatti.slice(0, k) }); return true;
  }
  soluzioni(n, frasi, fatti) { const P = (PM[n] ||= perm(n)), out = new Set(); for (const L of P) { if (fatti.some((q) => q[0] === 'l' && !vera(q, L, L))) continue; for (const O of P) { const re = O.indexOf(0); if (out.has(re * 10 + L[re])) continue; if (fatti.every((q) => vera(q, L, O)) && frasi.every(({ p, q }) => vera(q, L, O) === (p !== re))) out.add(re * 10 + L[re]); } } return [...out]; }
  cosa(i) { return COSE[this.set][i]; } luogo(i) { return LUOGHI[this.luo[i]]; } nome(i) { return SOSPETTI[this.chi[i]].nome; }
  testo([k, a, b, si], p = -1) { const io = k !== 'x' && a === p, no = si ? '' : 'non '; if (k === 'x') return `Chi era ${this.luogo(a)} ${no}aveva ${this.cosa(b)}.`; const s = io ? 'Io' : this.nome(a); return k === 'l' ? `${s} ${no}${io ? 'ero' : 'era'} ${this.luogo(b)}.` : `${s} ${no}${io ? 'avevo' : 'aveva'} ${this.cosa(b)}.`; }
  detti(p) { return this.frasi.filter((f) => f.p === p).map((f) => this.testo(f.q, p)); }
  giusta(p, l) { return p === this.re && l === this.L[this.re]; }
}
export const GRADI = [[0, 'Apprendista'], [1, 'Mente curiosa'], [3, 'Naso fino'], [6, 'Occhio di lince'], [10, 'Ispettorato onorario'], [16, 'Leggenda della locanda']], grado = (n) => GRADI.filter(([k]) => n >= k).pop()[1];
