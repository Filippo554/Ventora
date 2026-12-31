// The rules of the Pillow Tournament, without a single picture: two pillows, six people who cannot sleep, three rounds of eighty seconds.
// Every blow is announced. Each move says how long its tell lasts, which ways out are good (s left, d right, g down, u up, p the pillow
// held in front), and how long whoever threw it stays open afterwards. passo(dt) moves the time on, ev collects what has to be seen and heard.
import { mulberry32 } from '../engine/noise.js';

export const TURNO = 80, TURNI = 3, FIATO = 12;
// how long the ways out last, and from when to when they are good
export const VIE = { s: [0.6, 0.02, 0.44], d: [0.6, 0.02, 0.44], g: [0.62, 0.03, 0.47], u: [0.72, 0.05, 0.56] };
const PUGNO = [0.1, 0.27], GRANDE = [0.36, 0.82], PRESO = 0.62, CARO = 0.13;
// t tell, ev ways out, dan harm, ap how long open afterwards, n how many pillows fit in that time, contro [from, to] of the tell when a blow of
// yours stops it, forte: the pillow in front is not enough; pausa: no blow at all, only a moment of distraction
export const MOSSE = {
  // the dormouse
  sbAlto: { t: 0.95, ev: 'sd', dan: 14, ap: 1.45, n: 4 }, sbLargo: { t: 0.9, ev: 'g', dan: 16, ap: 1.45, n: 4 }, sbadiglio: { pausa: 2.1, contro: [0.35, 1.9] },
  // two hedgehogs, one on top of the other
  ricSopra: { t: 0.78, ev: 'g', dan: 12, ap: 1.15, n: 4 }, ricSotto: { t: 0.78, ev: 'u', dan: 12, ap: 1.15, n: 4 }, ricTutti: { t: 1.0, ev: 'sd', dan: 20, ap: 1.7, n: 6, forte: 1 }, litigio: { pausa: 2.0, contro: [0.3, 1.8] },
  // the boar
  roPiombo: { t: 1.12, ev: 'sd', dan: 30, ap: 1.7, n: 5, forte: 1 }, roSoffio: { t: 1.35, ev: 'pg', dan: 18, ap: 0.95, n: 3, contro: [0.45, 1.1], vento: 1 }, roPancia: { t: 0.8, ev: 'sdu', dan: 20, ap: 1.0, n: 3 }, pisolo: { pausa: 2.6, trappola: 1, ap: 1.9, n: 7 }, roSveglia: { t: 0.42, ev: 'sd', dan: 24, ap: 0.6, n: 2, forte: 1 },
  // the owl: the eye that closes tells the truth, the wing does not always
  goSin: { t: 0.7, ev: 'd', dan: 14, ap: 1.05, n: 3, lato: -1 }, goDes: { t: 0.7, ev: 's', dan: 14, ap: 1.05, n: 3, lato: 1 }, goFinS: { t: 0.8, ev: 'd', dan: 16, ap: 1.4, n: 5, lato: -1, finta: 1 }, goFinD: { t: 0.8, ev: 's', dan: 16, ap: 1.4, n: 5, lato: 1, finta: 1 }, goPicchiata: { t: 0.95, ev: 'g', dan: 20, ap: 1.35, n: 5 }, ventaglio: { pausa: 1.7, contro: [0.3, 1.4] },
  // the mosquito: small, in the dark, from where the buzzing comes
  zaSin: { t: 0.72, ev: 'd', dan: 11, ap: 0.8, n: 2, lato: -1 }, zaDes: { t: 0.72, ev: 's', dan: 11, ap: 0.8, n: 2, lato: 1 }, zaAlta: { t: 0.72, ev: 'g', dan: 11, ap: 0.8, n: 2 }, posata: { pausa: 1.5, contro: [0.25, 1.35] },
  // the aunt: everything the others know, and one thing they do not
  piSin: { t: 0.62, ev: 'd', dan: 14, ap: 0.95, n: 3, lato: -1 }, piDes: { t: 0.62, ev: 's', dan: 14, ap: 0.95, n: 3, lato: 1 }, piLargo: { t: 0.68, ev: 'g', dan: 16, ap: 1.1, n: 4 }, piBasso: { t: 0.68, ev: 'u', dan: 16, ap: 1.1, n: 4 }, piVento: { t: 1.1, ev: 'pg', dan: 18, ap: 0.8, n: 3, contro: [0.4, 0.85], vento: 1 }, piVolo: { t: 1.7, ev: 'sd', dan: 32, ap: 1.9, n: 7, forte: 1 }, orologio: { pausa: 1.5, contro: [0.3, 1.2] },
};
// v wakefulness; su: with how much one gets up after each fall; s: what is done, over and over, between one fall and the next.
// A number is a wait, a list is a string of blows one after the other: whoever avoids them all finds the door open.
export const SFIDANTI = [
  { id: 'sbadiglio', nome: 'Sbadiglio', chi: 'Il ghiro svegliato a marzo', v: 88, su: [60], conta: [6], par: 50, s: [[1.2, 'sbAlto', 1.3, 'sbAlto', 1.1, 'sbadiglio', 0.9, 'sbLargo', 1.2, 'sbAlto', 1.0, 'sbLargo', 1.0, 'sbadiglio'], [0.9, 'sbLargo', 0.9, 'sbAlto', 0.9, ['sbAlto', 'sbLargo'], 1.0, 'sbadiglio', 0.8, 'sbLargo', 0.8, ['sbLargo', 'sbAlto']]] },
  { id: 'ricci', nome: 'Spillo e Ditale', chi: 'Due fratelli, un pigiama solo', v: 112, su: [78, 58], conta: [5, 7], par: 85, s: [[1.1, 'ricSopra', 1.1, 'ricSotto', 1.0, 'ricSopra', 0.9, 'litigio', 1.0, 'ricSotto', 1.0, 'ricTutti'], [0.9, ['ricSopra', 'ricSotto'], 1.0, 'litigio', 0.8, ['ricSotto', 'ricSopra'], 0.9, 'ricTutti'], [0.8, ['ricSotto', 'ricSotto', 'ricSopra'], 0.8, 'ricTutti', 0.9, 'litigio', 0.8, ['ricSopra', 'ricSotto', 'ricTutti']]] },
  { id: 'ronfo', nome: 'Il Barone Ronfo', chi: 'Russa così forte che si sveglia da solo', v: 150, su: [104, 84], conta: [7, 8], par: 115, s: [[1.3, 'roPiombo', 1.2, 'roSoffio', 1.2, 'roPancia', 1.1, 'pisolo', 1.0, 'roSoffio', 1.0, 'roPiombo'], [1.0, ['roPancia', 'roPiombo'], 1.0, 'pisolo', 1.0, 'roSoffio', 0.9, ['roPancia', 'roPancia'], 1.0, 'roSoffio'], [0.8, ['roPancia', 'roPiombo'], 0.8, 'roSoffio', 0.8, ['roPiombo', 'roPancia', 'roPiombo'], 1.0, 'pisolo']] },
  { id: 'insonnia', nome: 'Madama Insonnia', chi: 'La civetta che finge', v: 134, su: [96, 80], conta: [4, 6], par: 95, s: [[1.0, 'goSin', 0.9, 'goDes', 0.9, 'goFinS', 0.9, 'ventaglio', 0.8, 'goFinD', 0.8, 'goPicchiata'], [0.8, ['goSin', 'goDes'], 0.8, 'goFinD', 0.8, 'ventaglio', 0.7, ['goDes', 'goFinS'], 0.8, 'goPicchiata'], [0.7, ['goSin', 'goDes', 'goPicchiata'], 0.8, 'goFinS', 0.7, 'ventaglio', 0.7, ['goFinD', 'goSin', 'goFinS']]] },
  { id: 'zanzara', nome: 'La Zanzara', chi: 'Non serve aggiungere altro', v: 84, su: [64, 54, 44], conta: [3, 4, 5], par: 75, s: [[1.2, 'zaSin', 1.0, 'zaDes', 1.0, 'zaAlta', 0.9, 'posata', 0.9, 'zaDes', 0.8, 'zaSin'], [0.8, ['zaSin', 'zaDes'], 0.9, 'posata', 0.8, ['zaAlta', 'zaSin'], 0.8, 'posata'], [0.7, ['zaDes', 'zaSin', 'zaDes'], 0.8, 'posata', 0.7, ['zaSin', 'zaAlta', 'zaDes'], 0.8, 'posata'], [0.6, ['zaSin', 'zaDes', 'zaAlta', 'zaSin'], 0.8, 'posata']] },
  { id: 'piumina', nome: 'Zia Piumina', chi: 'Quarant\'anni senza chiudere occhio', v: 160, su: [124, 104, 90], conta: [5, 7, 9], par: 145, s: [[1.0, 'piSin', 0.8, 'piDes', 0.8, 'piLargo', 0.9, 'orologio', 0.8, 'piBasso', 0.8, ['piSin', 'piDes']], [0.8, ['piLargo', 'piBasso'], 0.8, 'piVento', 0.8, ['piDes', 'piSin'], 0.8, 'orologio', 0.9, 'piVolo'], [0.7, ['piSin', 'piDes', 'piLargo'], 0.7, 'piVento', 0.7, 'orologio', 0.7, ['piBasso', 'piLargo'], 0.7, 'piVolo'], [0.6, ['piSin', 'piLargo', 'piBasso', 'piDes'], 0.7, 'piVolo', 0.7, 'orologio', 0.6, ['piVento', 'piSin', 'piDes']]] },
];

export class Incontro {
  // n: who; facile -1 hard, 0, 1 easy; vel: how much faster than usual (for the sleepless night); breve: half as awake, no getting up
  constructor(n, { seme = 1, facile = 0, vel = 1, breve = false, sveglia = 100 } = {}) {
    const D = this.D = SFIDANTI[n]; this.n = n; this.r = mulberry32(seme); this.facile = facile; this.vel = vel * (facile > 0 ? 0.8 : facile < 0 ? 1.13 : 1); this.male = facile > 0 ? 0.6 : facile < 0 ? 1.25 : 1; this.male *= 1.3 + n * 0.09; this.breve = breve;
    this.A = { v: sveglia, f: FIATO, oro: 0, st: 'su', t: 0, m: null, giu: 0, spinta: 0, stanco: 0, lato: 1, buf: null, bt: 0, para: false, i: 0 }; this.E = { v: breve ? D.v * 0.6 : D.v, vm: D.v, st: 'guardia', t: 0, dur: 1.4, m: null, cat: null, ci: 0, i: 0, fase: 0, giu: 0, n: 0, ab: 0, presoT: 9 };
    this.stato = 'fermo'; this.turno = 1; this.tempo = TURNO; this.tot = 0; this.ev = []; this.conta = 0; this.serie = 0; this.max = 0; this.colpiti = 0; this.schivate = 0; this.perfette = 0;
  }
  dai(t, o) { this.ev.push({ t, ...o }); }
  via() { this.stato = 'lotta'; this.E.st = 'guardia'; this.E.t = 0; this.E.dur = 1.3; this.E.i = 0; this.E.cat = null; this.dai('campana', { turno: this.turno }); }
  get S() { return this.D.s[Math.min(this.E.fase, this.D.s.length - 1)]; }
  // what somebody does: s d g u ways out, 'c' a blow, 'o' the golden one; the pillow in front is A.para, on or off
  premi(k) { const A = this.A; if (this.stato === 'contaA') { if (k !== 's' && k !== 'd') return; if (k !== A.ult) { A.ult = k; A.spinta += 1; this.dai('spinta', { k: A.spinta / A.serve }); } return; } if (this.stato !== 'lotta') return; A.buf = k; A.bt = 0.2; }
  libero() { const A = this.A, st = A.st; return st === 'su' || (st in VIE && A.t > VIE[st][2] + 0.03) || (st === 'colpo' && A.t > PUGNO[1] - 0.04); }
  comincia(k) {
    const A = this.A; if (k in VIE) { A.st = k; A.t = 0; A.buf = null; this.dai('via', { k }); return; } if (A.stanco) { A.buf = null; this.dai('sfiato'); return; }
    if (k === 'o') { A.buf = null; if (!A.oro) { this.dai('niente'); return; } A.st = 'grande'; A.t = 0; A.dato = false; A.po = A.oro; A.oro = 0; this.dai('grande', { n: A.po }); return; } A.st = 'colpo'; A.t = 0; A.dato = false; A.lato = -A.lato; A.buf = null; this.dai('mano', { lato: A.lato });
  }
  passo(dt) {
    if (this.stato === 'fermo' || this.stato === 'fine' || this.stato === 'angolo') return; const A = this.A, E = this.E; if (this.stato === 'contaE') return this.contaE(dt); if (this.stato === 'contaA') return this.contaA(dt);
    this.tot += dt; this.tempo -= dt; A.t += dt; E.t += dt; E.presoT += dt; A.bt -= dt; if (A.bt <= 0) A.buf = null; if (A.buf && this.libero()) this.comincia(A.buf);
    if (A.st in VIE) { if (A.t >= VIE[A.st][0]) { A.st = 'su'; A.t = 0; } } else if (A.st === 'colpo') { if (!A.dato && A.t >= PUGNO[0]) { A.dato = true; this.colpo(0); } if (A.t >= PUGNO[1]) { A.st = 'su'; A.t = 0; } } else if (A.st === 'grande') { if (!A.dato && A.t >= GRANDE[0]) { A.dato = true; this.colpo(A.po); } if (A.t >= GRANDE[1]) { A.st = 'su'; A.t = 0; } } else if (A.st === 'preso' && A.t >= PRESO) { A.st = 'su'; A.t = 0; }
    if (this.stato !== 'lotta') return; this.lui(); if (this.stato === 'lotta' && this.tempo <= 0 && E.st === 'guardia' && A.st !== 'grande') this.suona();
  }
  // ---------------------------------------------------------------- the other one
  lui() {
    const E = this.E; switch (E.st) {
      case 'guardia': if (E.t >= E.dur) this.prossima(); break;
      case 'carica': if (E.t >= E.dur) this.arriva(); break;
      case 'pausa': if (E.t >= E.dur) { if (E.m.trappola && !E.rotto) this.apri(E.m.ap, E.m.n, 'sogno'); else this.guardia(); } break;
      case 'aperto': case 'barcolla': if (E.t >= E.dur || E.n <= 0) this.guardia(); break; case 'segue': if (E.t >= E.dur) this.guardia(); break; default: break;
    }
  }
  guardia(p = 0) { const E = this.E; E.st = 'guardia'; E.t = 0; E.m = null; E.cat = null; E.dur = 0.25 + p; }
  prossima() { const E = this.E, s = this.S, q = s[E.i % s.length]; E.i++; if (typeof q === 'number') { E.st = 'guardia'; E.t = 0; E.dur = q * (0.85 + this.r() * 0.35) / this.vel; return; } if (Array.isArray(q)) { E.cat = q; E.ci = 0; return this.lancia(q[0]); } E.cat = null; this.lancia(q); }
  lancia(id, k = 1) { const E = this.E, m = MOSSE[id]; E.m = m; E.id = id; E.t = 0; E.rotto = false; if (m.pausa) { E.st = 'pausa'; E.dur = m.pausa; } else { E.st = 'carica'; E.dur = m.t * k / this.vel; } this.dai('carica', { id, m, dur: E.dur }); }
  apri(ap, n, come) { const E = this.E; E.st = 'aperto'; E.t = 0; E.dur = ap / (0.5 + this.vel * 0.5); E.n = n; E.ab = E.dur; this.dai('aperto', { come, dur: E.dur }); }
  arriva() {
    const A = this.A, E = this.E, m = E.m, via = A.st in VIE && A.t >= VIE[A.st][1] && A.t <= VIE[A.st][2]; this.dai('arriva', { id: E.id, m });
    if (via && m.ev.includes(A.st)) {
      const perf = A.t <= CARO + (this.facile > 0 ? 0.05 : 0); this.schivate++; if (A.stanco) { A.f += 4; if (A.f >= FIATO / 2) { A.stanco = 0; this.dai('ripreso'); } } else A.f = Math.min(FIATO, A.f + 1); if (perf) { this.perfette++; this.oro('perfetta'); } this.dai('schivata', { perf, k: A.st });
      return this.dopo(m);
    }
    if (A.para && A.st === 'su' && !m.forte) { if (m.ev.includes('p')) { this.dai('parato', { bene: 1 }); A.f = Math.min(FIATO, A.f + 1); return this.dopo(m); } A.v = Math.max(1, A.v - m.dan * this.male * 0.22); this.fiato(-2); this.dai('parato', {}); if (E.cat && E.ci < E.cat.length - 1) return this.dopo(m); return this.guardia(0.25); }
    const d = m.dan * this.male; A.v -= d; this.colpiti++; this.serie = 0; A.st = 'preso'; A.t = 0; A.buf = null; A.oro = Math.max(0, A.oro - 1); this.fiato(-3); this.dai('preso', { dan: d, id: E.id, lato: m.lato || 0 }); E.cat = null; if (A.v <= 0) return this.giuA(); E.st = 'segue'; E.t = 0; E.dur = 0.75;
  }
  // after a blow that found nobody: the next one of the string, or the open door
  dopo(m) { const E = this.E; if (E.cat && E.ci < E.cat.length - 1) { E.ci++; return this.lancia(E.cat[E.ci], 0.74); } const c = E.cat ? E.cat.length - 1 : 0; this.apri(m.ap + c * 0.25, m.n + c, 'vuoto'); }
  fiato(n) { const A = this.A; A.f = Math.max(0, Math.min(FIATO, A.f + n)); if (A.f <= 0 && !A.stanco) { A.stanco = 1; this.dai('stanco'); } }
  oro(come) { const A = this.A; if (A.oro < 3) { A.oro++; this.dai('oro', { come, n: A.oro }); } }
  // ---------------------------------------------------------------- the blow of ours
  colpo(g) {
    const E = this.E, A = this.A, m = E.m, dan = g ? [0, 11, 22, 36][g] : 4;
    if ((E.st === 'aperto' || E.st === 'barcolla') && E.n > 0) { E.n -= g ? 9 : 1; return this.segna(dan, g); }
    if ((E.st === 'carica' || E.st === 'pausa') && m.contro) { const k = m.pausa ? E.t : E.t * this.vel; if (k >= m.contro[0] && k <= m.contro[1]) { E.st = 'barcolla'; E.t = 0; E.dur = 1.5; E.n = 5; E.cat = null; this.dai('contro', { id: E.id }); this.oro('contro'); return this.segna(dan + 2, g); } }
    if (E.st === 'pausa' && m.trappola && !E.rotto) { E.rotto = true; this.segna(dan, g); if (this.stato !== 'lotta') return; this.dai('trappola'); return this.lancia('roSveglia'); }
    this.serie = 0; if (E.st === 'segue') return; this.dai('respinto', { g }); this.fiato(-1); void A;
  }
  segna(d, g) { const E = this.E; E.v -= d; E.presoT = 0; this.serie++; this.max = Math.max(this.max, this.serie); this.dai('colpo', { dan: d, g, serie: this.serie, n: E.n }); if (E.v <= 0) this.giuE(); }
  // ---------------------------------------------------------------- down
  giuE() { const E = this.E, D = this.D; E.st = 'terra'; E.t = 0; E.giu++; E.giuT = (E.giuT || 0) + 1; this.stato = 'contaE'; this.ct = 0; this.conta = 0; E.torna = !this.breve && E.giu <= D.su.length && E.giuT < 3 ? D.conta[E.giu - 1] : 99; this.dai('cade', { chi: 'E', ultima: E.torna > 10 }); }
  contaE(dt) { const E = this.E, D = this.D; this.ct += dt; E.t += dt; this.A.t += dt; if (this.A.t > 0.8) this.A.st = 'su'; if (this.ct < 1.4) return; const n = Math.floor((this.ct - 1.4) / 0.72) + 1; if (n > this.conta) { this.conta = n; if (n <= 10) this.dai('conta', { n, chi: 'E' }); if (n >= E.torna) { E.v = E.vm = D.su[E.giu - 1]; E.fase = E.giu; E.i = 0; E.st = 'guardia'; E.t = 0; E.dur = 1.5; E.cat = null; this.A.f = Math.max(this.A.f, FIATO / 2); this.A.stanco = 0; this.stato = 'lotta'; this.dai('alza', { chi: 'E' }); } else if (n >= 10) this.vince(); } }
  giuA() { const A = this.A; A.v = 0; A.st = 'terra'; A.t = 0; A.giu++; A.spinta = 0; A.ult = null; A.serve = (this.facile > 0 ? [7, 10, 14, 20] : [11, 17, 25, 34])[Math.min(A.giu - 1, 3)]; A.giuT = (A.giuT || 0) + 1; this.stato = 'contaA'; this.ct = 0; this.conta = 0; this.dai('cade', { chi: 'A', ultima: A.giuT > 2 }); }
  contaA(dt) { const A = this.A, E = this.E; this.ct += dt; A.t += dt; E.t += dt; if (A.t > 1) A.spinta = Math.max(0, A.spinta - dt * 0.9); if (A.giuT > 2) A.spinta = 0; if (A.spinta >= A.serve && this.ct > 1.6) { A.v = [60, 45, 32, 25][Math.min(A.giu - 1, 3)]; A.f = FIATO; A.stanco = 0; A.st = 'su'; A.t = 0; this.stato = 'lotta'; this.guardia(1.2); this.dai('alza', { chi: 'A' }); return; } if (this.ct < 1.6) return; const n = Math.floor((this.ct - 1.6) / 0.95) + 1; if (n > this.conta) { this.conta = n; if (n <= 10) this.dai('conta', { n, chi: 'A' }); if (n > 10) this.perde('conta'); } }
  suona() { this.tempo = 0; this.dai('campana', { fine: 1, turno: this.turno }); if (this.turno >= TURNI) { if (this.E.giu > this.A.giu) this.vince('punti'); else this.perde('punti'); return; } this.stato = 'angolo'; }
  riprendi() { const A = this.A, E = this.E; this.turno++; this.tempo = TURNO; E.giuT = A.giuT = 0; A.v = Math.min(100, A.v + 30); A.f = FIATO; A.stanco = 0; A.st = 'su'; A.t = 0; E.v = Math.min(E.vm, E.v + 10); this.via(); }
  vince(come = 'nanna') { this.stato = 'fine'; this.vinto = true; this.stelle = 1 + (this.A.giu ? 0 : 1) + (this.tot <= this.D.par ? 1 : 0); this.dai('vinto', { come }); }
  perde(come) { this.stato = 'fine'; this.vinto = false; this.stelle = 0; this.dai('perso', { come }); }
}

// somebody who plays by himself: riflessi (seconds before he understands a tell), sbagli (how often he picks the wrong way out), svelto (how fast he hits)
export class Pugile {
  constructor(I, { riflessi = 0.3, sbagli = 0.08, svelto = 0.2, anticipo = 0.12, seme = 5, contro = 0.6 } = {}) { Object.assign(this, { I, riflessi, sbagli, svelto, anticipo, contro }); this.r = mulberry32(seme); this.cT = 0; this.cur = null; this.pT = 0; }
  passo(dt) {
    const I = this.I, A = I.A, E = I.E; this.cT -= dt; if (I.stato === 'contaA') { this.pT -= dt; if (this.pT <= 0) { this.pT = 0.13; I.premi(A.ult === 's' ? 'd' : 's'); } return; } if (I.stato !== 'lotta') return;
    if (E.st === 'carica') { const k = E.m; if (this.cur !== E.ci + '|' + I.E.id + '|' + I.E.i + '|' + (E.dur | 0)) { this.cur = E.ci + '|' + I.E.id + '|' + I.E.i + '|' + (E.dur | 0); const giusta = k.ev.replace('p', '') || 'g'; this.sc = this.r() < this.sbagli ? 'sdgu'[Math.floor(this.r() * 4)] : giusta[Math.floor(this.r() * giusta.length)]; this.fatto = false; this.quando = Math.max(this.riflessi, E.dur - this.anticipo - this.r() * 0.16); this.vaC = k.contro && this.r() < this.contro; } if (this.vaC && E.t * I.vel > k.contro[0] + 0.05 && this.cT <= 0 && !A.stanco) { this.cT = 0.5; I.premi('c'); return; } if (!this.fatto && E.t >= this.quando) { this.fatto = true; I.premi(this.sc); } return; }
    if (E.st === 'pausa' && E.m.contro && E.t > E.m.contro[0] + this.riflessi && this.cT <= 0) { this.cT = this.svelto; I.premi('c'); return; }
    if ((E.st === 'aperto' || E.st === 'barcolla') && E.t > this.riflessi * 0.4 && this.cT <= 0) { this.cT = this.svelto + 0.06; I.premi(A.oro >= 2 || (A.oro && E.v < 14) ? 'o' : 'c'); }
  }
}
