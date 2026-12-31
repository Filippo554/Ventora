// The Five Houses, rules only: rooms, places, and the things that come out of the boxes. Nothing here knows about pictures.
// A place is flat ({ x, y, z: its middle and its height, w, d: how wide and deep, h: how much air there is above }) or hangs on a wall
// ({ m: 'B' back or 'S' left, u: along the wall, y: middle, w, h }). A thing knows how big it is and where it feels at home.
export const PASSO = 0.1;
const P = (x, y, z, w, d, h, nome) => ({ x, y, z, w, d, h, nome }), W = (m, u, y, w, h, nome) => ({ m, u, y, w, h, nome });

// w across, d deep, h tall. a: 1 it can only hang, 2 it hangs or stands. The label says who, never why.
export const COSE = {
  coperta: { n: 'Coperta a quadri', g: [1.5, 1.1, 0.16] }, bambola: { n: 'Bambola senza un occhio', g: [0.4, 0.3, 0.7] }, legno: { n: 'Spada di legno', g: [0.4, 0.2, 1.1], a: 2 },
  stivali: { n: 'Stivali', g: [0.5, 0.4, 0.5] }, cartella: { n: 'Cartella di scuola', g: [0.6, 0.3, 0.5], a: 2 }, lucciole: { n: 'Barattolo di lucciole', g: [0.3, 0.3, 0.4] },
  balena: { n: 'Disegno di una balena', g: [0.9, 0.1, 0.7], a: 1 }, canna: { n: 'Canna rotta', g: [0.6, 0.2, 0.1] }, sillabario: { n: 'Sillabario', g: [0.3, 0.4, 0.5] }, ditale: { n: 'Ditale', g: [0.2, 0.2, 0.2] },
  girandola: { n: 'Girandola', g: [0.4, 0.2, 0.7] }, mantellina: { n: 'Mantellina', g: [0.6, 0.2, 0.9], a: 1 }, spada: { n: 'Spada', g: [0.4, 0.2, 1.4], a: 2 }, scudo: { n: 'Scudo', g: [0.8, 0.2, 0.9], a: 2 },
  cote: { n: 'Cote e straccio', g: [0.5, 0.3, 0.2] }, elmo: { n: 'Elmo', g: [0.5, 0.5, 0.5] }, mappa: { n: 'Mappa della valle', g: [1.1, 0.1, 0.8], a: 1 }, lettere: { n: 'Mazzo di lettere', g: [0.4, 0.3, 0.2] },
  gamella: { n: 'Pentola', g: [0.5, 0.5, 0.4] }, tazza: { n: 'Tazza blu', g: [0.3, 0.2, 0.2] }, tazza2: { n: 'Tazza gialla', g: [0.3, 0.2, 0.2] }, flauto: { n: 'Flauto', g: [0.7, 0.2, 0.1], a: 2 },
  lanterna: { n: 'Lanterna d\'ottone', g: [0.3, 0.3, 0.6] }, mantello: { n: 'Mantello rosso', g: [0.7, 0.2, 1.1], a: 1 }, viola: { n: 'Viola', g: [0.5, 0.3, 1.2], a: 2 }, leggio: { n: 'Leggio', g: [0.6, 0.5, 1.3] },
  cuscino: { n: 'Cuscino blu', g: [0.7, 0.5, 0.2] }, cuscino2: { n: 'Cuscino giallo', g: [0.7, 0.5, 0.2] }, ciabatte: { n: 'Ciabatte piccole', g: [0.4, 0.4, 0.2] }, ciabatte2: { n: 'Ciabatte grandi', g: [0.5, 0.5, 0.2] },
  ritratto: { n: 'Ritratto in due', g: [0.5, 0.2, 0.6] }, bottiglia: { n: 'Barca in bottiglia', g: [0.6, 0.3, 0.3] }, girasoli: { n: 'Vaso di girasoli', g: [0.4, 0.4, 0.8] }, paglia: { n: 'Cappello di paglia', g: [0.6, 0.2, 0.6], a: 2 },
  semi: { n: 'Bustina di semi', g: [0.3, 0.2, 0.4] }, teiera: { n: 'Teiera', g: [0.5, 0.3, 0.4] }, sciarpa: { n: 'Sciarpa gialla', g: [0.4, 0.2, 0.9], a: 1 }, quaderni: { n: 'Pila di quaderni', g: [0.4, 0.5, 0.4] },
  gessetti: { n: 'Gessetti', g: [0.4, 0.3, 0.2] }, campanella: { n: 'Campanella', g: [0.3, 0.3, 0.4] }, occhiali: { n: 'Occhiali', g: [0.4, 0.2, 0.1] }, scialle: { n: 'Scialle', g: [0.8, 0.3, 0.5] },
  libri: { n: 'Libri letti', g: [0.7, 0.4, 0.5] }, libri2: { n: 'Libri da leggere', g: [0.6, 0.4, 0.5] }, disegno1: { n: 'Disegno di una gallina', g: [0.6, 0.1, 0.5], a: 1 }, disegno2: { n: 'Disegno di una torre', g: [0.6, 0.1, 0.5], a: 1 },
  busta: { n: 'Una busta', g: [0.4, 0.3, 0.1] }, tuo: { n: 'Un disegno a pastello', g: [0.5, 0.1, 0.5], a: 2 },
};

// the river house is lived in twice
const FIUME = {
  letto: P(-1.9, 0.72, -0.9, 1.7, 2.0, 1.4, 'sul letto'), comodino: P(-2.55, 0.7, 0.6, 0.8, 0.6, 1.4, 'sul comodino'), tavolo: P(1.7, 0.92, 0.75, 1.7, 1.0, 1.5, 'sul tavolo'),
  stufa: P(2.35, 1.0, -1.65, 0.9, 0.8, 1.2, 'sulla stufa'), mensola: P(0.45, 1.75, -2.0, 1.8, 0.4, 0.9, 'sulla mensola'), davanzale: P(-0.95, 1.15, -2.05, 1.0, 0.4, 1.0, 'sul davanzale'),
  angolo: P(0.2, 0.02, -1.45, 1.5, 1.0, 1.5, 'nell\'angolo della musica'), zerbino: P(2.1, 0.04, 1.8, 1.6, 0.6, 1.2, 'sullo zerbino'), baule: P(-1.9, 0.5, 1.75, 1.3, 0.7, 1.5, 'nel baule'),
  ganci: W('S', 1.5, 1.75, 1.7, 1.2, 'ai ganci'), parete: W('S', -0.9, 2.1, 1.6, 1.5, 'alla parete'),
};

// chi: [thing, places where it sings, what the label says, { con: another thing it wants beside it }]. cuore: a place it liked best of all.
export const CASE = [
  { id: 'soffitta', nome: 'La soffitta sul lago', anni: 'Otto anni', W: 6, D: 4.6, H: 3.1, brano: 'casa1', E: ['LETTO', 'SCUOLA', 'TESORI'],
    Z: { letto: P(-1.95, 0.62, -1.0, 1.7, 2.2, 1.4, 'sul letto'), comodino: P(-0.55, 0.62, -1.85, 0.9, 0.7, 1.3, 'sul comodino'), davanzale: P(0.6, 1.2, -2.05, 1.2, 0.3, 1.0, 'sul davanzale'), scrivania: P(2.1, 0.9, -1.55, 1.5, 0.8, 1.3, 'sulla scrivania'), mensola: P(2.1, 2.05, -2.05, 1.5, 0.4, 0.8, 'sulla mensola'), cesta: P(-0.1, 0.4, 1.4, 1.0, 0.8, 1.4, 'nella cesta dei giochi'), zerbino: P(2.2, 0.04, 1.8, 1.2, 0.7, 1.2, 'sullo zerbino'), ganci: W('S', 1.1, 1.7, 2.2, 1.2, 'ai ganci'), parete: W('S', -1.15, 1.95, 1.9, 1.3, 'alla parete') },
    S: [['coperta', 'bambola', 'lucciole', 'balena'], ['cartella', 'sillabario', 'mantellina', 'stivali'], ['legno', 'girandola', 'canna', 'ditale']],
    chi: { coperta: ['letto', 'Quarantadue quadri. Contati ogni sera, dal fondo.'], bambola: ['letto mensola cesta davanzale', 'L\'altro occhio sta di guardia nel lago.'], lucciole: ['comodino davanzale', 'Si aprono all\'alba. È un patto.'], balena: ['parete', '«L\'ho vista. Era in cielo. Nessuno mi crede.»'], cartella: ['ganci scrivania', 'Dentro: un sasso, un altro sasso, il compito.'], sillabario: ['scrivania mensola', 'La pagina della V è consumata.'], mantellina: ['ganci', 'Odora ancora di pioggia.'], stivali: ['zerbino', 'Tre numeri in più. «Così durano.»'], legno: ['cesta parete ganci', 'Ha vinto contro due oche e un cespuglio.'], girandola: ['davanzale cesta', 'Gira anche quando non c\'è vento. Quasi.'], canna: ['scrivania mensola comodino', 'Ne esce una nota sola. Sempre quella.'], ditale: ['comodino', 'Della mamma. «Solo per una notte», aveva detto.'] },
    cuore: ['bambola', 'davanzale', 'Con la faccia verso il lago. Così l\'occhio la vede.'] },
  { id: 'guardiola', nome: 'La guardiola', anni: 'Diciannove anni', W: 5.6, D: 4.4, H: 3.0, brano: 'casa2', E: ['SERVIZIO', 'GUARDIA', 'MIO'],
    Z: { branda: P(-1.85, 0.55, -0.9, 1.5, 2.2, 1.3, 'sulla branda'), cassa: P(-0.6, 0.5, -1.8, 0.7, 0.6, 1.4, 'sulla cassa'), tavolo: P(1.2, 0.9, 0.8, 1.5, 1.0, 1.4, 'sul tavolo'), stufa: P(2.15, 0.95, -1.6, 0.8, 0.8, 1.3, 'sulla stufa'), davanzale: P(0.75, 1.25, -1.95, 1.1, 0.3, 0.7, 'sul davanzale'), mensola: P(-0.95, 1.85, -1.92, 1.6, 0.5, 0.8, 'sulla mensola'), zerbino: P(2.0, 0.04, 1.75, 1.2, 0.6, 1.2, 'sullo zerbino'), parete: W('B', 2.05, 2.25, 1.3, 1.0, 'alla parete'), rastrelliera: W('S', 0.75, 1.5, 2.4, 1.6, 'alla rastrelliera'), ganci: W('S', -1.35, 1.75, 1.2, 1.3, 'ai ganci') },
    S: [['spada', 'scudo', 'cote', 'elmo'], ['stivali', 'mantello', 'mappa', 'gamella'], ['legno', 'bambola', 'lettere', 'flauto', 'tazza', 'tazza2']],
    chi: { spada: ['rastrelliera', 'Consegnata a chi sorveglia il ponte. Firma illeggibile.'], scudo: ['rastrelliera', 'Undici ammaccature. Dieci sono della stessa oca.'], cote: ['tavolo cassa', 'Una passata al giorno. Due, se non si dorme.'], elmo: ['mensola cassa tavolo', 'Usato soprattutto per i funghi.'], stivali: ['zerbino', 'Gli stessi. Adesso sono giusti.'], mantello: ['ganci', 'Rammendato sulla spalla. Punto piccolo, mano grande.'], mappa: ['parete', 'Tutta la valle a memoria. A est, solo un punto di domanda.'], gamella: ['stufa', 'Minestra. Sempre minestra.'], legno: ['rastrelliera ganci', 'In servizio anche lei.'], bambola: ['branda mensola', '«È della sentinella di prima», dice a tutti.'], lettere: ['cassa branda mensola', 'Dieci buste. Una sola calligrafia, e profuma di pece per archi.'], flauto: ['cassa davanzale branda', 'Intagliato da una canna rotta. Ora le note sono cinque.'], tazza: ['tavolo', 'Sbeccata a sinistra.'], tazza2: ['tavolo', 'Di chi passa a salutare. Passa ogni sera.', { con: 'tazza' }] },
    cuore: ['flauto', 'davanzale', 'Di notte lo suonava da lì. Dall\'altra riva, qualcuno rispondeva.'] },
  { id: 'fiume', nome: 'La casa sul fiume', anni: 'Trentadue anni', W: 6.2, D: 4.6, H: 3.0, brano: 'casa3', E: ['TUO E MIO', 'MUSICA', 'CASA'], Z: FIUME,
    S: [['cuscino', 'cuscino2', 'ciabatte', 'ciabatte2', 'teiera'], ['viola', 'leggio', 'flauto', 'bottiglia', 'ritratto'], ['tazza', 'tazza2', 'girasoli', 'paglia', 'spada', 'bambola']],
    chi: { cuscino: ['letto', 'Lato della finestra.'], cuscino2: ['letto', 'Lato della porta. Si alza per ultimo.', { con: 'cuscino' }], ciabatte: ['zerbino', 'Sempre in ordine.'], ciabatte2: ['zerbino', 'Mai in ordine.', { con: 'ciabatte' }], teiera: ['stufa tavolo', 'Per due. Trabocca da una parte.'], viola: ['angolo', 'Quattro corde. Di sera arriva fino al ponte.'], leggio: ['angolo', '«Più piano» sottolineato tre volte. Due calligrafie.', { con: 'viola' }], flauto: ['angolo mensola tavolo', 'Ha imparato la seconda voce.'], bottiglia: ['mensola davanzale', 'Anniversario. Dentro ci sono due omini.'], ritratto: ['mensola comodino', 'Uno dei due si è mosso. Ridevano.'], tazza: ['tavolo', 'Sbeccata a sinistra. Non la butta nessuno.'], tazza2: ['tavolo', 'Ormai abita qui.', { con: 'tazza' }], girasoli: ['tavolo davanzale', 'Piantati troppo vicini. Cresciuti lo stesso.'], paglia: ['ganci', 'Due testate di differenza, un cappello solo.'], spada: ['parete', 'Il ponte è tranquillo da anni.'], bambola: ['mensola letto davanzale', 'Presentata ufficialmente. «Piacere mio.»'] },
    cuore: ['flauto', 'angolo', 'Accanto alla viola. Dove sennò.'] },
  { id: 'fiume2', nome: 'La casa sul fiume', anni: 'Quarantasei anni', W: 6.2, D: 4.6, H: 3.0, brano: 'casa4', E: ['CUCINA', 'NON ADESSO', 'NON SO'], Z: FIUME,
    S: [['cuscino', 'ciabatte', 'tazza', 'teiera'], ['spada', 'scudo', 'sciarpa', 'viola'], ['flauto', 'ritratto', 'quaderni', 'semi']],
    chi: { cuscino: ['letto', 'Lato della finestra. L\'altro lato è rifatto.'], ciabatte: ['zerbino', 'In ordine. Troppo.'], tazza: ['tavolo', 'Una basta.'], teiera: ['stufa tavolo', 'Per due. Fa freddare la seconda metà.'], spada: ['baule', 'Per ora, sotto le coperte.'], scudo: ['baule', 'Dodici ammaccature. L\'ultima non è dell\'oca.'], sciarpa: ['ganci', 'Non è la sua. Il gancio nemmeno.'], viola: ['angolo parete', 'Senza corde. Nessuno ha il coraggio di spostarla.'], flauto: ['mensola comodino baule davanzale', 'Non suona da quattro inverni.'], ritratto: ['comodino mensola', 'Ridono ancora.'], quaderni: ['tavolo', 'I bambini del ponte vogliono imparare a scrivere. «Solo per una settimana.»'], semi: ['davanzale mensola tavolo', 'Del nonno. «Grande come una stanza.» Non adesso.'] },
    cuore: ['ritratto', 'comodino', 'Buonanotte. Ogni sera, a voce alta.'] },
  { id: 'blu', nome: 'La casa dal tetto blu', anni: 'Settant\'anni', W: 6.6, D: 4.8, H: 3.2, brano: 'casa5', E: ['SCUOLA', 'SALOTTO', 'RICORDI', 'PER DOPO'],
    Z: { scrivania: P(-1.9, 0.92, -1.6, 1.9, 0.9, 1.3, 'sulla scrivania'), bassa: P(0.25, 0.75, -2.1, 1.7, 0.5, 0.7, 'sul ripiano basso'), media: P(0.25, 1.5, -2.1, 1.7, 0.5, 0.7, 'sul ripiano di mezzo'), alta: P(0.25, 2.25, -2.1, 1.7, 0.5, 0.8, 'sul ripiano alto'), camino: P(2.3, 1.45, -1.95, 1.7, 0.5, 1.4, 'sul camino'), poltrona: P(1.9, 0.62, -0.1, 0.9, 0.7, 1.4, 'sulla poltrona'), tavolino: P(0.55, 0.62, 0.55, 0.9, 0.9, 1.4, 'sul tavolino'), davanzale: P(-1.9, 1.5, -2.25, 1.3, 0.3, 0.9, 'sul davanzale'), parete: W('S', -1.75, 1.95, 1.2, 1.7, 'alla parete'), ingresso: W('S', 0.0, 2.0, 2.1, 1.6, 'accanto alla porta'), mobiletto: P(-2.85, 0.75, 0.0, 0.7, 1.3, 1.2, 'sul mobiletto della porta') },
    S: [['quaderni', 'gessetti', 'campanella', 'occhiali', 'scialle'], ['libri', 'libri2', 'disegno1', 'disegno2', 'teiera', 'tazza'], ['bambola', 'ditale', 'semi', 'viola', 'ritratto'], ['spada', 'scudo', 'flauto', 'busta']],
    chi: { quaderni: ['scrivania', 'La settimana dura da ventiquattro anni.'], gessetti: ['scrivania bassa', 'Bianco, bianco, bianco, e un viola rubato.'], campanella: ['scrivania bassa media', 'Suona due volte: la seconda è per Tomas.'], occhiali: ['scrivania poltrona tavolino', 'Cercati ogni giorno. Li ha sulla testa.'], scialle: ['poltrona', 'Lana di una pecora riconoscente.'], libri: ['bassa media alta', 'Letti. Le storie migliori le ha aggiunte a matita.'], libri2: ['bassa media alta tavolino', 'Da leggere. Crescono di notte.'], disegno1: ['parete', '«Alla maestra. È una gallina. Pia.»'], disegno2: ['parete', '«Io da grande sto al cancello. Tomas.»'], teiera: ['camino tavolino', 'Per due. C\'è sempre qualcuno che bussa.'], tazza: ['tavolino', 'Sbeccata a sinistra.'], bambola: ['poltrona bassa media alta davanzale', 'Ha ancora un occhio solo. Ha visto tutto.'], ditale: ['alta', '«Solo per una notte.» Sono sessantadue anni.'], semi: ['davanzale', '«Grande come una stanza.» Serve qualcuno con pazienza.'], viola: ['camino', 'Ha di nuovo quattro corde. Le sente solo lei.'], ritratto: ['camino scrivania', 'Buonanotte. Ogni sera, a voce alta.'], spada: ['ingresso', 'Per chi viene dopo.'], scudo: ['ingresso', 'Per chi viene dopo. Le ammaccature sono in regalo.'], flauto: ['mobiletto ingresso', 'Per chi viene dopo. Le note sono cinque, il resto è vento.'], busta: ['mobiletto', 'C\'è scritto un nome.'] },
    cuore: ['bambola', 'davanzale', 'Di nuovo alla finestra. Come la prima volta.'] },
];

const giro = (g, r) => (r % 2 ? [g[1], g[0]] : [g[0], g[1]]), tondo = (v) => Math.round(v / PASSO) * PASSO;
export class Casa {
  constructor(n) {
    this.n = n; const C = this.C = CASE[n]; this.Z = C.Z; this.O = {}; this.scatole = C.S.map((q) => q.slice()); this.stonate = 0; this.t = 0; this.cuore = false; this.tot = Object.keys(C.chi).length;
    for (const id in C.chi) { const [z, testo, o] = C.chi[id]; this.O[id] = { id, va: z.split(' '), testo, con: o?.con, z: null, u: 0, v: 0, r: 0, fuori: false }; }
  }
  get chiuse() { return this.scatole.reduce((a, b) => a + b.length, 0); }
  apri(k) { const id = this.scatole[k]?.shift(); if (!id) return null; this.O[id].fuori = true; return id; } // the next thing out of box k
  muro(z) { return !!this.Z[z].m; }
  misura(id, z, r) { const g = COSE[id].g; return this.muro(z) ? [g[0], g[2]] : giro(g, r); } // the footprint: across and deep, or across and up on a wall
  entra(id, z) { const c = COSE[id], q = this.Z[z]; if (q.m) return !!c.a && c.g[2] <= q.h + 0.01; return c.a !== 1 && c.g[2] <= q.h + 0.01; }
  libera(id, z, u, v, r) { if (!this.entra(id, z)) return false; const q = this.Z[z], [w, d] = this.misura(id, z, r), A = q.w, B = q.m ? q.h : q.d, e = 0.011; if (Math.abs(u) + w / 2 > A / 2 + e || Math.abs(v) + d / 2 > B / 2 + e) return false; for (const k in this.O) { const o = this.O[k]; if (k === id || o.z !== z) continue; const [a, b] = this.misura(k, z, o.r); if (Math.abs(o.u - u) < (a + w) / 2 - e && Math.abs(o.v - v) < (b + d) / 2 - e) return false; } return true; }
  // the nearest spot of place z where it fits, or null
  posto(id, z, u, v, r, lontano = 0.6) {
    if (!this.entra(id, z)) return null; const q = this.Z[z], [w, d] = this.misura(id, z, r), A = q.w / 2 - w / 2, B = (q.m ? q.h : q.d) / 2 - d / 2; if (A < -0.011 || B < -0.011) return null; const lim = (x, m) => (m <= 0 ? 0 : Math.max(-m, Math.min(m, x))), a0 = lim(tondo(u), A), b0 = lim(tondo(v), B); let best = null, bd = lontano + 1e-6; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const a = lim(a0 + i * PASSO, A), b = lim(b0 + j * PASSO, B), l = Math.hypot(a - u, b - v); if (Math.hypot(a - a0, b - b0) <= lontano && l < (best ? bd : 1e9) && this.libera(id, z, a, b, r)) { best = [a, b]; bd = l; } } return best;
  }
  posa(id, z, u, v, r) { if (!this.libera(id, z, u, v, r)) return null; const o = this.O[id]; Object.assign(o, { z, u, v, r }); const ok = this.giusta(id); if (!ok && !this.manca(id)) this.stonate++; const K = this.C.cuore; const c = ok && K[0] === id && K[1] === z && !this.cuore; if (c) this.cuore = true; return { ok, cuore: c }; }
  prendi(id) { const o = this.O[id]; o.z = null; }
  casa(id) { const o = this.O[id]; return !!o.z && o.va.includes(o.z); }
  // in the right place, and beside whoever it wants beside it
  giusta(id) { const o = this.O[id]; if (!this.casa(id)) return false; return !o.con || this.O[o.con].z === o.z; }
  manca(id) { const o = this.O[id]; return !!o.con && this.casa(id) && this.O[o.con].z === null; } // the place is right, its friend is not there yet: nobody's fault
  get cantano() { let n = 0; for (const id in this.O) if (this.giusta(id)) n++; return n; }
  get finita() { return !this.chiuse && this.cantano === this.tot; }
  // the very last sheet of paper: it sings wherever it is put
  ultimo() { const o = this.O.tuo = { id: 'tuo', va: Object.keys(this.Z), testo: '«Alla maestra. Siamo io e il vento. Arin.»', z: null, u: 0, v: 0, r: 0, fuori: true }; this.tot++; return o.id; }
  // which of the things in the room are in the wrong place
  get stona() { return Object.values(this.O).filter((o) => o.z && !this.giusta(o.id)).map((o) => o.id); }
  get stelle() { return 1 + (this.stonate <= 4 ? 1 : 0) + (this.cuore ? 1 : 0); }
  // where in the room: [x, y, z, turn] of the middle of its base (or of its back, on a wall)
  dove(id, z = this.O[id].z, u = this.O[id].u, v = this.O[id].v, r = this.O[id].r) { const q = this.Z[z], C = this.C; if (q.m === 'B') return [q.u + u, q.y + v - COSE[id].g[2] / 2, -C.D / 2 + 0.06, 0]; if (q.m === 'S') return [-C.W / 2 + 0.06, q.y + v - COSE[id].g[2] / 2, q.u - u, Math.PI / 2]; return [q.x + u, q.y, q.z + v, -r * Math.PI / 2]; }
}
