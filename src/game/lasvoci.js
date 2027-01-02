// Words of Two Halves of Ice. Orsola talks like somebody who has been sitting down for thirty winters; Tino writes once a year, and has a lot of room left on the card.
export const OR = 'Orsola', TI = 'Tino';
const o = (s) => ({ s: OR, t: s }), i = (s) => ({ s: TI, t: s });

export const INCONTRO = [
  o('Piano con quei piedi, che qui dentro si dorme. No, non io. Il <b>lago</b>.'),
  o('Ogni primavera lo saluto, e prima che se ne vada ne taglio una lastra. La metto qui, nella paglia, e dura fino all’inverno dopo. Trent’anni che faccio così.'),
  o('Guarda. Non sopra: <b>dentro</b>. Vedi che si muove qualcosa? È la Festa delle Lame. L’ultima. Il ghiaccio tiene tutto quello che gli scrivi addosso.'),
  o('Ballavo con Tino. Un ermellino. Io peso come un armadio, lui pesa come una lettera. Vincevamo sempre, perché i giudici non credevano ai propri occhi.'),
  o('Poi un inverno non è venuto. Manda una cartolina all’anno. Ne ho trenta. Mai aperta una: so già cosa c’è scritto.'),
  o('Io i pattini non li metto più. Ma le tue caviglie mi sembrano oneste. Scendi a vedere, per me, se lui balla <b>ancora</b>?'),
];
export const ENTRA = ['Allaccia i pattini', 'Non adesso'];
export const ANCORA = ['La paglia è fresca, il ghiaccio tiene. Per ora tengo anch’io.', 'Stanotte la lastra ha scricchiolato. È il suo modo di chiamare.', 'Ho lucidato le lame. Le tue, dico. Le mie le ho solo guardate.'];

// every winter: name, line under it, task, opening, what Orsola says on the way, and the talk on the bench when it is over. {c} marks where a card is opened
export const INVERNI = [
  { nome: 'Il Primo Giro', sotto: 'guarda sotto i piedi', compito: '{w} per spingere, {a}{d} per curvare. Raccogli le dieci <b>luci</b> sul ghiaccio.',
    apre: [o('Ecco il lago com’è adesso: buio, neve, banchetti chiusi. Un bel posto per prendersi il raffreddore.'), o('Si sta sul ghiaccio come si sta nei ricordi: con le <b>ginocchia piegate</b>. Spingi, e poi lasciati andare. E ogni tanto guarda giù.')],
    via: ['Ecco. Qualcuno, là sotto, ti viene dietro. Lo vedi?', 'Trent’anni fa questa curva la sentivano fino al mulino.'],
    fine: [o('Allora? L’hai visto? Piccolo, bianco, col berretto sempre storto?'), o('…No. Grande. Grande quanto?'), o('Con un vestito rosso. Di lustrini.'), o('Novecento, erano. Li ho cuciti io, uno per uno.'), o('Sotto il ghiaccio non c’è lui, Arin. Ci sono <b>io</b>. E allora lui dov’è?')] },
  { nome: 'Gli Anelli', sotto: 'una riga che si chiude', compito: 'La lama lascia una riga. Chiudi un <b>anello</b> intorno a ogni lanterna spenta.',
    apre: [o('La vedi quella là sotto come balla? Tende sempre la mano da una parte, e da quella parte non c’è nessuno.'), o('La figura era in due. Metà l’ho scritta io. L’altra metà manca. Ma il ghiaccio, se chiudi un cerchio, si ricorda di quello che c’era <b>dentro</b>.')],
    via: ['Una lanterna! E guarda sulla riva: il banco delle caldarroste. Credevo di essermelo inventato.', 'Ogni cerchio che chiudi, un pezzo di quella sera torna su.'],
    fine: [o('Nove banchetti c’erano. Nove. E io mi ricordavo solo il freddo.'), o('Sai cosa? Ne apro una. Una sola. Così vedi che ho ragione e non ne parliamo più.'), { c: 0 }, o('…«Scendevo dal letto».'), o('Trent’anni che gli tengo il muso, e lui scendeva dal letto.')] },
  { nome: 'I Salti', sotto: 'dove il ghiaccio si è aperto', compito: 'Tieni {s} e lascia per <b>saltare</b> le crepe. In aria, {a} o {d} ti fanno girare. Poi, gli anelli.',
    apre: [o('Attenzione: qui il lago si è aperto. Non è cattivo, sbadiglia.'), o('Ginocchia giù, aspetta, e <b>su</b>. Più aspetti più voli. Io saltavo due metri. Un armadio, pensaci, a due metri da terra. La gente si spostava.')],
    via: ['Su! Ecco! Così!', 'E quando atterri fai finta che fosse previsto. È metà del mestiere.'],
    fine: [o('Il prossimo salto fallo più rotondo. Sì, lo so che nessuno me l’ha chiesto.'), o('Passami la seconda. È già aperta? No. Be’, adesso sì.'), { c: 1 }, o('Una sedia coi pattini. «Nel caso».'), o('Nel caso di cosa, scemo.')] },
  { nome: 'I Piedi Contro i Piedi', sotto: 'due che ballano, uno per parte', compito: 'Resta <b>sopra di lei</b>: i tuoi piedi contro i suoi. Trenta secondi insieme.',
    apre: [o('Adesso ti dico una cosa che non si dice. Là sotto io vado avanti come se lui ci fosse.'), o('Il posto è vuoto. Mettiti lì. Piedi contro piedi, come le carte da gioco. Lei non ti vede, ma <b>rallenta</b>, se resti indietro. Ho sempre rallentato per chi restava indietro.')],
    via: ['Così. Non guardare dove va: senti dove va.', 'Ecco perché mi facevano male le braccia, la sera. Tenevo su un posto vuoto.'],
    fine: [o('Hai visto che rallentava? Ecco. Io pensavo di essere dura.'), { c: 2 }, o('«Tanto a saltare eri tu». È vero. Lui stava a terra e mi diceva quando.'), o('Mi diceva <b>quando</b>. Ho smesso di saltare perché non me lo diceva più nessuno.')] },
  { nome: 'Le Trottole', sotto: 'finestre tonde', compito: 'Arriva in velocità e tieni {e} dentro un <b>cerchio</b>: cinque giri, e la brina se ne va.',
    apre: [o('La brina. Gli occhiali del lago, quando è vecchio. Per pulirli ci si gira sopra.'), o('Prendi la rincorsa, entra nel cerchio e <b>stringi le braccia</b>. Più arrivi forte, più giri. La testa? La testa la ritrovi dopo.')],
    via: ['Gira, gira, gira! Ci vedo! Ci si vede dentro!', 'La banda suonava storta. Il trombone era un tasso, e dormiva.'],
    fine: [o('Mi gira la testa solo a guardarti. Era da tanto che non mi girava.'), { c: 3 }, o('Ha ragione. Non ho mai risposto. Trent’anni, e lui scriveva a una cassetta.'), o('Io le mettevo in ordine di data. Mi sembrava già molto.')] },
  { nome: 'La Biscia', sotto: 'dare la mano a chi ha paura', compito: 'Passa a prendere gli otto <b>piccoli</b>, senza tagliare la fila. Poi, tutti intorno al palco.',
    apre: [o('Quei piccoli lì sono di adesso. Vengono, si mettono i pattini, e poi stanno fermi. Nessuno ha mai fatto vedere a loro come si fa.'), o('Da noi si faceva la <b>biscia</b>. Il primo tira, gli altri si tengono. E chi sta in fondo urla. È il posto migliore.')],
    via: ['Senti come urla quello in fondo! Bravissimo!', 'Adesso un bel giro largo intorno al palco. Tutti dentro!'],
    fine: [o('Il più piccolo mi ha chiesto se ero capace anch’io. Gli ho detto: una volta. Mi ha detto: una volta <b>quando</b>?'), { c: 4 }, o('«Cadono tutti benissimo». Diciannove. Ha fatto la biscia anche lui, Arin. Sulla sabbia.')] },
  { nome: 'Il Ghiaccio Sottile', sotto: 'mai due volte sulla stessa riga', compito: 'Passa da tutte le lanterne senza <b>incrociare la tua riga</b>: qui il ghiaccio regge una volta sola.',
    apre: [o('È marzo, là fuori. Senti? Il lago comincia a dire di andare a casa.'), o('Regge una riga, non due. Se devi passare sulla tua, <b>salta</b>. Ci sono cose che si possono attraversare una volta sola, e allora si guarda bene dove si mettono i piedi.')],
    via: ['Piano. Leggero. Lui era il bravo, in questo.', 'Un anno gli ho detto: se si rompe, andiamo giù insieme. Mi ha detto: io galleggio.'],
    fine: [o('Ne ho lette cinque. Ce n’è una che è arrivata stamattina. È ancora fredda.'), { c: 5 }, o('Il tre. Dice il tre.'), o('Arin. Che giorno è?'), o('…Dove ho messo i pattini?')] },
  { nome: 'Stella di Neve', sotto: 'l’altra metà', compito: 'La riga d’oro l’ha scritta Orsola, trent’anni fa. Segui lei e scrivi <b>la metà che manca</b>.',
    apre: [o('Si chiamava Stella di Neve. Sei punte. Quella sera ho fatto le mie tre, da una parte, davanti a tutti. Poi sono rimasta lì, a braccio teso. Poi sono andata a casa.'), o('L’altra metà è ancora bianca. Il treno arriva tra poco, e io una figura a metà non gliela faccio trovare. <b>Vai</b>. Io… io intanto mi allaccio questa stringa.')],
    via: ['Prima punta! Larga, larga… così!', 'La seconda la faceva sempre troppo stretta. Glielo dicevo. La tua va benissimo.', 'L’ultima. Chiudi, Arin. Chiudi la stella.'], fine: [] },
];

// the six he wrote that get read: the picture on the front, the year, and the words
export const CARTOLINE = [
  { f: 'letto', a: 'trent’anni fa', t: 'Cara Orsola, quest’anno non posso venire. Mi sono rotto il ginocchio. È una storia molto eroica, te la racconto quando ci vediamo.', p: '(scendevo dal letto)' },
  { f: 'mare', a: 'ventisei anni fa', t: 'Qui non gela mai. C’è il mare, e la gente è gentile, e nessuno sa stare in piedi su niente. Ho comprato una sedia da cucina e ci ho messo i pattini sotto. Nel caso.', p: 'Il mare fa rumore anche di notte. Non so come lo spengono.' },
  { f: 'ginocchio', a: 'ventun anni fa', t: 'Il dottore dice che non salterò più. Gli ho risposto: poco male, tanto a saltare eri tu. Io dicevo «adesso».', p: 'Ogni tanto lo dico ancora. «Adesso». Al mercato mi guardano.' },
  { f: 'cassetta', a: 'quattordici anni fa', t: 'Ti scrivo tutti gli anni, e tutti gli anni non rispondi. Hai ragione tu. Io però continuo: a smettere sono stato capace una volta sola, e non mi è piaciuto.', p: '' },
  { f: 'sabbia', a: 'sei anni fa', t: 'Ho insegnato a pattinare a diciannove bambini, sulla sabbia bagnata. Non ne resta in piedi uno. Cadono tutti benissimo.', p: 'Ho detto che me l’ha insegnato un armadio. Non mi credono.' },
  { f: 'treno', a: 'quest’anno', t: 'Passo di lì il tre, col treno del mattino. Se il lago tiene, bene. Se non tiene, passo lo stesso. Se non vuoi vedermi, resta pure seduta: capirò.', p: 'Porto la sedia.' },
];

export const ARRIVA = [
  i('È permesso?'),
  o('…'),
  i('Ti sei alzata.'),
  o('Avevo i piedi freddi. Tutto qui.'),
  i('Trent’anni, Orsola. Ho preparato un discorso sul treno. Era lungo. L’ho dimenticato a Borgo Sale, credo, insieme all’ombrello.'),
  o('Ne ho lette sei. In questi giorni.'),
  i('Solo sei? E le altre?'),
  o('Una all’anno. Così so già cosa fare per i prossimi ventiquattro inverni.'),
  i('Il ginocchio non va più, sai. La mia metà non te la posso fare.'),
  o('La tua metà l’ha fatta Arin. Adesso manca solo il <b>giro intorno</b>.'),
  i('E chi mi porta?'),
  o('Tino. Tu pesi come una lettera. E io le lettere le ho sempre <b>tenute</b>.'),
];
export const ADESSO = i('Orsola… <b>adesso</b>.');
export const FUORI = [o('Ha tenuto. Il lago, dico. Ha tenuto.'), i('Fa un freddo da morire. Possiamo rifarlo?')];
export const DONO = [o('Del vestito mi è avanzata la stoffa. Novecento lustrini, più quelli che hai trovato tu sul ghiaccio. Ho fatto un mantello.'), i('Io ho tenuto il filo. Per due ore. Ho un crampo.'), o('Mettilo quando vuoi che ti vedano arrivare. Ogni tanto è bello, farsi vedere arrivare.')];
export const POI = [i('Stamattina mi ha spinto fino al mulino. Poi siamo tornati indietro, perché aveva lasciato il gas acceso.'), o('Questa settimana apriamo quella di ventinove anni fa. Lui dice che non si ricorda. Io dico che è meglio.'), i('Ho detto «adesso» e ha saltato una pozzanghera. Una pozzanghera <b>enorme</b>. C’era gente.'), o('Il ghiaccio se ne andrà, a primavera. Ne taglio una lastra lo stesso. Sotto ci siamo in due, adesso.')];
export const STELLE = i('Ti guardavo, sul ghiaccio. Quasi tutte le stelle. I giudici, ai nostri tempi, per molto meno si sono messi a piangere.');
export const VUOTO = ['Bello. Ma dentro non c’era niente. Succede.', 'Un cerchio vuoto. Tienilo, fa sempre comodo.', 'Tondo è tondo. La lanterna però è rimasta fuori.'];
export const ACQUA = ['Fredda, eh? Anche a me. Tutte le volte.', 'Una crepa. Prima ginocchia, poi volo.', 'Su, asciugati. Il ghiaccio non si offende.'];
export const ROTTA = ['Crac. Sulla tua riga non si torna. Riparti dall’ultima lanterna.', 'Una volta sola, ho detto! Dai, da capo, dall’ultima luce.', 'Se devi attraversarla, salta. Lui faceva così.'];
export const TAGLIO = ['Ahi, si è spezzata la fila! Torna a prenderli.', 'Mai addosso alla propria coda. Vale anche per le volpi.'];
export const PERSA = ['Ti aspetta. Torna sopra di lei.', 'Dove vai? È di là!'];
