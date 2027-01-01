// The Long Wave. She never puts a full stop, because she is afraid of what comes after it. He has put too many.
export const LU = 'Lunga', OR = 'Oreste';
// what each sea asks for its shells: points, and seconds inside her
export const SOGLIE = [45000, 55000, 60000, 65000, 72000, 80000], TUBO = [14, 16, 18, 20, 22, 24];
// what was lost, and whose it is: [name, the wave remembers where she took it, who is on the beach, what they say]
export const COSE = {
  aquilone: ['un aquilone', 'Quello stava scappando da solo… io gli ho solo dato un passaggio…', 'pia', 'Pia', 'Il mio aquilone! Mi avevano detto che era andato a vedere il mare. Ed era vero!'],
  cappello: ['un cappello di paglia', 'Il signore sotto è rimasto a riva, mi salutava… credevo che salutasse me…', 'gino', 'Gino', 'Il mio cappello. Adesso ne ho due, e di testa sempre una. Domani ci ragiono.'],
  bicicletta: ['una bicicletta', 'L\'avevano appoggiata a un muretto, solo un momento… il muretto ero io che non c\'ero ancora…', 'marta', 'Marta', 'L\'avevo lasciata sul molo per comprare le esche. Undici anni fa. Le esche le ho ancora.'],
  lanterna: ['una lanterna', 'È ancora accesa, sai… non ho mai avuto il coraggio di passarci sopra forte…', 'brando', 'Brando', 'Questa l\'ho fatta io, quando ero a bottega. Ha un difetto: non si spegne. Non l\'ho mai corretto.'],
  fisarmonica: ['una fisarmonica', 'Quando respiro suona un pochino… per questo la notte respiro piano…', 'tomas', 'Tomas', 'La fisarmonica di mio nonno! È piena d\'acqua. Anche lui, quando suonava, sembrava che piovesse.'],
  scarpa: ['una scarpa sola', 'Una sola… l\'altra non l\'ho mai trovata, e ho cercato tanto…', 'corrado', 'Corrado', 'L\'altra l\'ho tenuta. Tutti mi dicevano: buttala. Io dicevo: e se poi torna?'],
  ombrello: ['un ombrello', 'Me lo hanno puntato contro, come se fossi pioggia…', 'lena', 'Lena', 'Era il mio preferito. L\'ho aperto per ripararmi dagli spruzzi. Ho imparato che non funziona così.'],
  teiera: ['una teiera', 'Era apparecchiato per due, su uno scoglio… sono arrivata al momento del tè…', 'orla', 'Maestra Orla', 'La teiera dello scoglio. Aspettavo un ospite, quel giorno. Alla fine un ospite è arrivato, ed era piuttosto alto.'],
  dondolo: ['una sedia a dondolo', 'Dondolava già… mi è sembrata una parente…', 'bruno', 'Bruno', 'La sedia della mia veranda. La veranda non c\'è più, ma quella so rifarla. La sedia no.'],
  slitta: ['una slitta', 'Scendeva così forte che non si è fermata dove finiva la neve…', 'bernarda', 'Bernarda', 'Consegna del quattro febbraio, mai arrivata. Firmi qui. No, firmo io. Che bella giornata.'],
  guanto: ['un guanto', 'L\'ho preso per la mano, e la mano se n\'è andata…', 'nocciola', 'Nocciola', '(Nocciola ci infila la testa. Poi ci infila tutto il resto. Non risulta che voglia uscire.)'],
  orsetto: ['un orsetto', 'Mi guardava con un occhio solo… gli ho raccontato tutto, tanto non parla…', 'capitano', 'Capitan Toppa', 'Soldato semplice Ciccio! Trent\'anni di pattuglia in mare aperto. Riposo, figliolo. Riposo.'],
  pianoforte: ['un pianoforte', 'Questo pesa… l\'ho preso a una nave che non ce la faceva più, e non ho più saputo dove posarlo…', 'airone', 'Maestro Airone', 'Un pianoforte. In tutta la mia vita ho suonato una nota sola, e ci ho messo nove anni. Ora ne ho ottantotto.'],
  porta: ['la porta di una casa', 'Ho bussato… giuro che ho bussato…', 'compasso', 'Compasso', 'Una porta! Nella mia città non ne abbiamo. La metteremo in mezzo alla piazza. Aperta.'],
  baule: ['un baule', 'Questo era sulla riva… lui si è girato un momento, e io passavo…', 'oreste', OR, ''],
};
export const VOCI = {
  incontro: [
    { s: '', t: 'Sulla spiaggia c\'è un pellicano in costume rosso. Guarda il mare con gli occhiali da sole, e ha l\'aria di chi non lo perde d\'occhio da parecchio.' },
    { s: OR, t: 'Fuori dall\'acqua, per favore. Ah. Non sei in acqua. Allora va bene. È raro che mi diano retta prima che parli.' },
    { s: OR, t: 'Oreste. Bagnino. Trent\'anni su questa spiaggia, e nessuno è mai annegato. Nessuno ha mai nemmeno fatto il bagno, se è per questo.' },
    { s: OR, t: 'Io aspetto un\'onda. Una precisa. È partita prima che nascesse questa sabbia, e da allora gira il mondo. Sempre la stessa. Non arriva mai.' },
    { s: OR, t: 'Ogni tanto si avvicina, la vedo là in fondo. Poi cambia idea. Ha paura, secondo me. Dove le onde arrivano, finiscono.' },
    { s: OR, t: 'Qualcuno dovrebbe andarle accanto. Io non posso, sono in servizio. Però ho una tavola. È da stiro, ma sotto è liscia.' },
  ],
  entra: ['Vado a prenderla', 'Non adesso'],
  ancora: ['È ripassata stamattina. Si è fermata là in fondo, ha guardato, e ha fatto finta di niente.', 'La tavola è asciutta. Ho anche stirato, già che c\'ero.', 'Se cadi, lei ti tiene. È una delle poche cose sicure che so del mare.'],
  poi: ['Torna tutti i giorni, adesso. Piccola così. Mi bagna i piedi e racconta dov\'è stata.', 'Ho disfatto il baule. C\'era un maglione. Mi sta stretto, ma l\'ho messo.', 'Trent\'anni di servizio e oggi, per la prima volta, ho fatto il bagno. È bagnata.'],
  stelle: 'Diciotto conchiglie su diciotto. Le ho messe in fila sulla torretta. Chi passa crede che sia un avviso di pericolo.',
  dono: [
    { s: OR, t: 'Questo era il telo del posto di guardia. È stato al sole trent\'anni, quindi è caldo per altri trenta. Sulle spalle ti sta meglio che alla torretta.' },
    { s: LU, t: 'E questo me lo sono portato dietro dall\'inizio… non sapevo di chi fosse… batteva, e mi teneva compagnia… credo che fosse tuo, ma del futuro…' },
  ],
  prima: {
    alba: [
      { s: LU, t: 'Oh… c\'è qualcuno… ciao… scusa se non mi fermo, è che non so fermarmi…' },
      { s: OR, t: 'Quella è Lunga. Parla senza mettere mai il punto. Dice che dopo il punto, di solito, non c\'è più niente.' },
      { s: LU, t: 'Se vuoi puoi starmi addosso… la parete è comoda, e in cima si vola… se cadi ti riprendo, l\'ho sempre fatto con tutto…' },
    ],
    lumi: [
      { s: LU, t: 'Qui è sempre notte, e l\'acqua si accende se la tocchi… io la tocco tutta, allora è una festa…' },
      { s: OR, t: 'Meduse. Non pungono, se chiedi permesso. Se non chiedi, chiedono loro a te.' },
    ],
    mercato: [
      { s: OR, t: 'Attenzione alle barche. Hanno la precedenza loro. Sempre. Anche quando non ce l\'hanno.' },
      { s: LU, t: 'Una volta ho preso un banco intero di arance… per giorni ho avuto un profumo bellissimo e un dispiacere grandissimo…' },
    ],
    ghiacci: [
      { s: LU, t: 'Qui parlo piano, perché il ghiaccio ascolta e poi si rompe…' },
      { s: OR, t: 'Quelli sulle lastre sono pinguini. Non sono in pericolo, sono in vacanza. Ho controllato i documenti.' },
    ],
    tempesta: [
      { s: LU, t: 'Questo posto non mi piace… qui divento grande anche se non voglio, e quando sono grande rompo le cose…' },
      { s: OR, t: 'Ascoltami bene. Se hai paura, guarda avanti e respira. Vale per chi sta sulla tavola. E vale per te, signora.' },
      { s: LU, t: 'Mi ha chiamata signora…' },
    ],
    riva: [
      { s: OR, t: 'Eccola. È lei, la spiaggia. La mia torretta è quella rossa. Ho messo su il caffè per tutti.' },
      { s: LU, t: 'È vicina… è vicinissima… io di solito qui mi giro…' },
      { s: LU, t: 'Tu resti, vero?… fino a dove finisce…' },
    ],
  },
  corsa: {
    alba: [[5, OR, 'Su e giù, su e giù. Giù si prende velocità, su si spende.'], [14, LU, 'Mi fai il solletico… continua…'], [27, OR, 'Quando la cresta si chiude, stacci sotto. Frena un pelo e lasciati coprire.'], [43, LU, 'Io corro da prima delle barche… una volta c\'era solo il vento, e parlavamo del più e del meno…'], [60, OR, 'In cima, con velocità, si vola. Io lo so. È praticamente il mio mestiere.'], [72, LU, 'Adesso faccio una cosa che mi viene bene… vieni dentro…']],
    lumi: [[6, LU, 'Dove passi resta la scia… è la prima volta che qualcuno mi scrive addosso…'], [22, LU, 'Le cose che porto le ho prese senza volere… la gente le lascia vicino, e io arrivo…'], [38, OR, 'Ho contato le meduse. Sono tante. Fine del rapporto.'], [54, LU, 'Se ne vedi una galleggiare raccoglila… io non ho le mani…'], [76, LU, 'Vieni dentro, che si vedono le stelle dal buco…']],
    mercato: [[6, OR, 'Signora! Signora con le zucche! Si sposti! No, l\'altra destra!'], [20, LU, 'Quando arrivo io chiudono tutti gli ombrelloni… ci resto sempre un po\' male…'], [37, LU, 'Lo sai come fanno le onde quando arrivano?… si stendono, dicono una cosa piano, e non ci sono più…'], [55, OR, 'Ho comprato un cocomero. In volo. Non chiedermi come.'], [77, LU, 'Dentro, dentro, che qui fuori è pieno di gente…']],
    ghiacci: [[6, LU, 'Le altre onde le ho viste arrivare tutte… io ero dietro, e ho imparato a girarmi in tempo…'], [22, OR, 'Uno dei pinguini ti ha dato un voto. Nove. È severo.'], [40, LU, 'Mille anni a cambiare strada… se ci pensi è un modo lunghissimo di stare ferma…'], [58, LU, 'Che cosa c\'è, dopo la riva?… tu che ci abiti…'], [77, LU, 'Stammi vicino, adesso…']],
    tempesta: [[6, OR, 'Ginocchia piegate. Becco basso. Chi non ha il becco, faccia come può.'], [20, LU, 'Scusa… scusa… non riesco a essere più piccola di così…'], [38, LU, 'Quel pianoforte era su una nave… suonavano, e non mi hanno sentita arrivare…'], [56, OR, 'Non sei tu che sei troppo grande, Lunga. È il resto che è messo troppo vicino.'], [72, LU, 'Nessuno mi aveva mai detto il nome in mezzo a un temporale…'], [82, LU, 'Dentro… dentro non piove…']],
    riva: [[6, LU, 'Vedo le finestre… vedo che ci sono delle persone alle finestre…'], [20, OR, 'Ho fatto un fischio. Sono venuti tutti. Non avevo mai fischiato per una cosa bella.'], [36, LU, 'E se dopo non c\'è niente…'], [52, LU, 'E se invece ci sono quelli delle cose… mi sgrideranno…'], [66, OR, 'Lunga. Trent\'anni che ti aspetto. Ti sembra la faccia di uno che sgrida?'], [82, LU, 'Un\'ultima volta… facciamola bella…']],
  },
  dopo: {
    alba: [{ s: LU, t: 'Nessuno mi aveva mai tenuto compagnia per un mare intero… resti anche per il prossimo?…' }],
    lumi: [{ s: LU, t: 'Secondo te le cose che ho preso le stanno ancora cercando?… io spero di sì, e spero di no…' }, { s: OR, t: 'Una cosa persa è una cosa che qualcuno aspetta. Fidati. È il mio campo.' }],
    mercato: [{ s: LU, t: 'Uno mi ha salutata, oggi… con la mano aperta… di solito la mano la usano per indicarmi…' }],
    ghiacci: [{ s: LU, t: 'Ci ho pensato… forse non è che le onde finiscono… forse smettono di andare, che è diverso…' }, { s: OR, t: 'Nel mio mestiere la differenza è tutto.' }],
    tempesta: [{ s: LU, t: 'È passata… siamo ancora qui, tutti e tre…' }, { s: OR, t: 'C\'è un\'ultima cosa che non ti ho detto. Dopo questo mare c\'è la mia spiaggia.' }, { s: LU, t: 'Lo so… è da un po\' che giro largo apposta…' }],
  },
  // the arrival
  frena: [{ s: LU, t: 'È qui… è proprio qui… non so come si fa…' }, { s: LU, t: 'Mi tieni la mano?… non ce l\'ho, però mi tieni la mano?…' }],
  mano: ['Metto la mano nell\'acqua'],
  scende: ['Ecco… così…', 'Non fa male…', 'È tiepida, la sabbia… nessuno me l\'aveva detto…'],
  prendete: [{ s: LU, t: 'Queste sono vostre… le ho tenute bene… scusate il ritardo…' }],
  manca: 'Alcune cose sono ancora in giro per i mari. Lunga sa dove: basta tornarci insieme.',
  baule: [
    { s: OR, t: 'Il mio baule.' },
    { s: OR, t: 'Dovevo partire, quel giorno. Mi sono girato un momento, e non c\'era più. Allora ho detto: aspetto che torni, e poi parto.' },
    { s: OR, t: 'E intanto che aspettavo guardavo l\'acqua. E siccome guardavo l\'acqua mi hanno dato un fischietto. Trent\'anni di mestiere, aspettando una valigia.' },
    { s: OR, t: 'Dentro c\'è ancora il biglietto. Solo andata. Vediamo. No. Non mi serve più.' },
  ],
  senza: [{ s: OR, t: 'Del mio baule non c\'è traccia. Non importa. Sono bravo ad aspettare. Ormai è una specialità.' }],
  arrivata: [{ s: LU, t: 'Allora è questo… tutto qui… è bello…' }, { s: LU, t: 'Arrivata.' }],
  silenzio: [{ s: OR, t: 'Ha messo il punto.' }],
  ritorno: [{ s: LU, t: '…ancora?' }, { s: OR, t: 'Ancora.' }],
  cade: ['Ti tengo…', 'Oplà… ci sono io…', 'Tranquilla la tavola, tranquillo tutto… ti riporto su…', 'Una volta ho tenuto una balena, tu pesi niente…'],
  tubo: ['Shh… senti che silenzio, qui dentro…', 'Qui non ci è mai venuto nessuno…', 'Da dentro sono più bella, dicono…'],
  urto: ['Chiedo scusa per il signore!', 'Quella era una boa. Era lì da prima di te.', 'Segnalo un ostacolo. In ritardo, ma lo segnalo.'],
  volo: ['Bel volo. Io avrei usato le ali, ma bel volo.', 'Da quassù ti ho visto passare. Da quassù, ripeto.', 'Atterraggio registrato. Regolare.'],
};
