// What Sor Paguro says, and at the end the Maestra. Short, because he has always got something heavy in his claws.
const P = 'Sor Paguro', z = (t) => ({ s: P, t }), o = (t) => ({ s: 'Maestra Orla', t });
export const VOCI = {
  incontro: [z('Attenzione al gradino. È mio, ma si <b>sposta</b>.'), z('Paguro, traslochi. Casa mia l\'ho cambiata <b>quarantuno</b> volte. Quelle degli altri non le conto più.'), z('Il guscio è fatto così: ogni casa che trasloco ci resta un po\' <b>dentro</b>, come il mare. E io ne ho cinque che non mi lasciano dormire.'), z('Tutte della <b>stessa persona</b>. Scatoloni chiusi da anni. Le chele servono per portare le cose, non per capire <b>dove vanno</b>.'), z('Tu apri, posi e ascolti. Quando una cosa è al suo posto, <b>canta</b>.')],
  entra: ['Fammi strada', 'Un\'altra volta'],
  prima: [
    [z('Prima casa: una soffitta sul lago. <b>Otto anni</b>. Gli scatoloni li ha chiusi da sola, si vede dal nastro.')],
    [z('Undici anni dopo, la guardiola del ponte. La bambola, mi ha detto, era <b>di un\'altra</b>.')],
    [z('Questa l\'ho traslocata in una mattina. Erano in <b>due</b> a portare, e ridevano tanto che mi è caduto un armadio.')],
    [z('La stessa casa. Quella volta sono venuto solo a portare via <b>metà</b> delle cose.'), z('Qui fai con calma. Nessuno ci aspetta.')],
    [z('L\'ultima. Il tetto è <b>blu</b>, si vede da tutto il borgo. Adesso forse sai di chi parliamo.')],
  ],
  dopo: [
    [z('Quella balena l\'aveva vista davvero. L\'ho detto in giro anch\'io. Così a non essere creduti eravamo in <b>due</b>.')],
    [z('Di notte si sentiva un flauto da questa riva e una <b>viola</b> dall\'altra. Io portavo piano, per non coprirli.')],
    [z('In questo mestiere si impara una cosa sola: una casa si capisce dalle <b>tazze</b>.')],
    [z('Non le ho chiesto niente. Ho solo rifatto il nodo intorno alla viola, che <b>tenesse</b>.'), z('Poi un giorno ha bussato qualcuno, piccolo così, con un <b>quaderno</b>.')],
  ],
  foglio: [z('Un momento. In fondo allo scatolone è rimasto <b>un foglio</b>.'), z('Questo non l\'ho imballato io. E non so <b>dove va</b>.')],
  finale: [o('Eccolo. L\'ho cercato <b>ovunque</b>.'), o('Le cose a cui tieni di più le metti così al sicuro che poi non le trovi. Era nello scatolone di <b>chi viene dopo</b>. Pensa un po\'.'), z('Maestra. Scusi il disordine.'), o('Non ce n\'è mai stato così <b>poco</b>, Paguro.'), o('Sì, la spada era mia. E lo scudo, con tutte e <b>dodici</b> le ammaccature. L\'oca era una sola, ma ci credeva.'), o('La viola era di <b>Nevio</b>. Suonava la prima voce. Io, dall\'altra riva, facevo quello che potevo.'), o('Per anni ho pensato che una casa fosse finita quando non <b>manca</b> nessuno. Allora non è finita mai.'), o('È finita quando c\'è qualcosa di pronto <b>accanto alla porta</b>, per chi viene dopo.'), o('Una sera ho scritto un nome su una busta. Quattro lettere. Ci ho messo <b>tutta la notte</b>.'), z('L\'ho portata io. Era presto, dormivi. L\'ho infilata <b>sotto la porta</b>.')],
  mattino: [{ s: '', t: 'Questa mattina, Arin, la Maestra Orla ti ha fatto chiamare.' }],
  dono: [z('La Maestra ti manda la <b>coperta a quadri</b>. L\'ha tagliata a mantello, che a te servono le braccia libere.'), z('Quarantadue quadri. Li ho ricontati, dal fondo. E questo invece è da parte <b>mia</b>: pesa poco, per una volta.')],
  poi: ['Le cinque case sono sempre lì dentro. Una cosa ha di bello, il disordine: si può <b>rifare</b>.', 'Oggi trasloco una pantofola. Una. Il cliente dice che è <b>fragile</b>.', 'Quindici stelle. Se un giorno cambio mestiere, il guscio lo lascio <b>a te</b>.'],
  cuore: 'Ogni casa ha una cosa con un posto <b>del cuore</b>, tra quelli giusti. Qui l\'hai solo sfiorato.',
  stonate: 'Tre stelle a chi posa quasi tutto <b>al primo colpo</b>: al massimo quattro note stonate.',
};
