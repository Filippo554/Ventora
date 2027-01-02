// A conductor who stopped hearing, and an orchestra that never told him it knew. Every line of it.
export const OT = 'Ottavio', GE = 'Gelsomina', CR = 'Crescenzio';
const d = (s, t) => ({ s, t });
export const INCONTRO = [
  d(OT, "…tre, quattro. Scusa, non ti avevo sentito arrivare."),
  d(OT, "Maestro Ottavio. Dirigo l'orchestra di Ventora da trentun anni. Stasera comincia la stagione: otto serate, otto pezzi."),
  d(OT, "Fammi vedere le mani. Aprile. …Chiudile. Sì. Sono mani che si fanno capire."),
  d(OT, "Ho un piccolo problema. Una sciocchezza. Le mie non salgono più come una volta. Dirigi tu. Io mi siedo lì di fianco e guardo."),
  d(OT, "Guardo e basta. Se mi parli, però, mettiti davanti. Mi piace vedere la faccia delle persone."),
];
export const ENTRA = ["Salgo sul podio", "Adesso no"];
export const ANCORA = ["Ieri sera la sala era piena. L'ho visto dalle sedie.", "Stai davanti a me, quando parli. Ecco. Così. Cosa dicevi?", "Gelsomina respira prima di suonare. Se guardi le sue spalle sai già quando entra. Io ormai guardo solo quelle."];
export const POI = ["Stamattina ho appoggiato la mano sul bollitore. Fischiava in do.", "Crescenzio adesso picchia più piano. Gli ho detto: no, no! Più forte! È l'unico che sento fin nelle ginocchia.", "Ho spostato il pianoforte in camera da letto. Ci dormo con la schiena contro.", "Mi hanno chiesto se mi manca. Ho risposto: cosa? Si sono messi a ridere. Era una domanda seria, ma va bene così."];
export const STELLE = "Nessun attacco mancato, in otto serate. Gelsomina dice che le tue mani hanno una bella voce.";
export const DONO = [
  d(OT, "Vieni, mettiti davanti. Ecco."),
  d(OT, "Questa era la mia marsina. Ha le code un po' lunghe: quando ti giri arrivano mezzo giro dopo, e tutti pensano che tu stia ancora dirigendo."),
  d(OT, "La bacchetta invece tienila. Io ho il pavimento."),
];
export const FUORI = [d(OT, "Shh. Ascolta."), d(OT, "…No, no. Con i piedi.")];
// said from the side of the podium while the music goes
export const SOFFIA = {
  lento: ["Più svelto! Li stai facendo aspettare col fiato in gola.", "Le spalle di Gelsomina chiedono di andare. Lasciala andare."],
  svelto: ["Con calma. Non scappa, la musica.", "Più largo il tempo. Fai respirare i fiati."],
  piano: ["Più grande, quel gesto! Apri le braccia!", "Chiedi di più! Ce l'hanno, te lo tengono nascosto!"],
  forte: ["Più piccolo. Come se parlassi a chi dorme.", "Piano. Con le dita, non con le spalle."],
  bene: ["Ecco. Ecco! Guardali.", "Hanno smesso di guardare il foglio. Guardano te.", "Così. Non toccare niente.", "Vedi come si muovono tutti insieme? Sei tu."],
  attacco: ["Presi!", "Ti stavano aspettando.", "Bellissimo, quell'attacco."],
  mancato: ["Sono entrati da soli. Si sono arrangiati, poveretti.", "Ti cercavano con gli occhi. Alla prossima."],
  corona: ["Tienila… tienila…", "Nessuno respira. Che meraviglia."], taglio: ["Via!", "Perfetto."], smarriti: ["Si sono fermati. Ti aspettano. Basta un gesto.", "Nessuna paura. Una battuta, e ripartono."],
};
export const AIUTO = {
  levare: "Segui la lucina: {g}. Il primo gesto è il <b>levare</b>: dice a tutti di prendere fiato.", tempo: "Ogni gesto è una <b>battuta</b>. Loro vanno veloci quanto te: se rallenti, rallentano.", forza: "Gesto <b>grande</b>, suonano forte. Gesto <b>piccolo</b>, suonano piano. La lucina ti fa vedere quanto.",
  attacco: "Un gruppo sta per entrare: quando l'anello si chiude, {a}.", corona: "La <b>corona</b>! Tutti tengono la nota finché la tieni tu: {t}, e lascia quando il cerchio è pieno.",
};
// each night: [first voice, title], what happens before, during (gesture, who, line) and after
export const TX = {
  dita: { nome: "Prova delle Dita", ora: "Prima serata", sotto: "valzer per chi non ha mai diretto niente", compito: "Ogni gesto è una battuta. L'orchestra va <b>veloce quanto te</b>.",
    apre: [d(OT, "Questa è la bacchetta. Non pesa niente, e sposta quindici persone."), d(OT, "Non devi fare niente di difficile. Devi solo sapere un momento prima degli altri quello che succede un momento dopo."), d(GE, "Gelsomina, primo flauto. Noi guardiamo te. Se ti fermi, ci fermiamo. Se corri, corriamo. Ti prego, non correre."), d(OT, "Comincia quando vuoi. Il silenzio prima è tuo.")],
    dette: [[30, GE, "Ci sei! Adesso non pensarci."], [60, CR, "Io entro fra poco. Lo dico per non spaventare nessuno."]],
    fine: [d(CR, "Crescenzio, timpani. Hai la mano leggera. Io no. Ci completiamo."), d(OT, "È andata bene? …Dalle facce direi di sì.")] },
  marcia: { nome: "Marcia del Gallo in Ritardo", ora: "Seconda serata", sotto: "parte calmo, poi si accorge dell'ora", compito: "Il gallo è in ritardo: <b>accelera</b> poco alla volta, e fai il gesto più <b>grande</b>.",
    apre: [d(OT, "Un gallo si sveglia, guarda il sole, e il sole è già su. Tutto qui. Il resto è corsa."), d(CR, "Il finale lo facciamo così forte che l'anno scorso è venuto giù un quadro."), d(OT, "Ah sì? Non me n'ero accorto."), d(CR, "…Era dietro di lei, Maestro.")],
    dette: [[30, OT, "Ecco, adesso se n'è accorto. Apri!"], [66, CR, "Corre! Corre!"]],
    fine: [d(CR, "È caduto il quadro!"), d(OT, "Quale quadro?"), d(CR, "…Nessuno, Maestro. Applaudono."), d(OT, "Sì. Lo vedo.")] },
  culla: { nome: "Ninnananna per la Terza Fila", ora: "Terza serata", sotto: "più piano di così è già silenzio", compito: "Gesti <b>piccolissimi</b>. Alla fine rallenta, e tieni l'ultima <b>corona</b>.",
    apre: [d(GE, "In terza fila c'è una bimba di quattro mesi. Piange da quando si è aperta la porta."), d(OT, "Davvero? Poverina. Chi?"), d(GE, "Quella… che tutti stanno guardando, Maestro."), d(OT, "Certo. Certo. Allora piano. Con la punta delle dita. Come si chiude la porta di chi dorme.")],
    dette: [[36, GE, "Ha smesso. Ci guarda."], [60, GE, "Si sta addormentando. Non respirare."]],
    fine: [d(GE, "Dorme. Dorme anche la quarta fila."), d(OT, "Quand'ero piccolo mia madre mi cantava con la bocca sulla fronte. La voce mi arrivava dentro la testa, non dalle orecchie."), d(OT, "Chissà perché mi è venuto in mente.")] },
  tuono: { nome: "Temporale in Salotto", ora: "Quarta serata", sotto: "fuori piove davvero", compito: "Da <b>pianissimo</b> a <b>fortissimo</b> in quattro battute. Gli ottoni entrano sul tuono.",
    apre: [d(CR, "Maestro, fuori tuona. Forse è meglio rimandare."), d(OT, "Tuona? Ma che dici, è una serata splendida."), d(CR, "…"), d(GE, "…"), d(OT, "Dai. Attaccate piano. Il temporale arriva da lontano, come le cattive notizie.")],
    dette: [[14, CR, "Era un tuono vero, quello!"], [36, OT, "Guarda la finestra! Lampeggia! …Ma da quando piove?"], [72, CR, "Non so più chi dei due sta suonando!"]],
    fine: [d(GE, "Lo sai anche tu, vero? Da quando è salito sul podio quella sera e ha dato l'attacco col pubblico che ancora applaudiva."), d(GE, "Non sente più niente. Da due anni. Non l'ha detto a nessuno."), d(GE, "E noi non gli abbiamo detto che lo sappiamo.")] },
  solo: { nome: "Romanza per Chi Arriva Tardi", ora: "Quinta serata", sotto: "il tempo si tira come una coperta", compito: "Il tempo <b>respira</b>: rallenta, riprende, si ferma. Segui la lucina, non contare.",
    apre: [d(GE, "Questo è mio. Il flauto da solo, quasi tutto. Non l'ho mai suonato uguale due volte."), d(OT, "E allora non contare. Accompagna. È la cosa più difficile: stare un passo indietro e reggere la porta."), d(GE, "Se a un certo punto rallento, è perché sto pensando a una cosa mia."), d(OT, "Lo so. Si vede dalle spalle.")],
    dette: [[24, OT, "Respira con lei. Ecco."], [56, GE, "…"], [72, OT, "Era mia moglie, a suonare di fianco a Gelsomina. Secondo violino. La sedia è quella vuota."]],
    fine: [d(OT, "Nora diceva che io dirigevo come uno che apre le finestre. Non so se era un complimento."), d(OT, "Le sue note non le sentivo mai. Il secondo violino non si sente. Si sente solo quando manca.")] },
  taranta: { nome: "Taranta delle Sedie", ora: "Sesta serata", sotto: "nessuno resterà seduto", compito: "Due gesti per battuta, sempre più <b>in fretta</b>. Al centro, all'improvviso, <b>piano</b>.",
    apre: [d(CR, "Ho avvitato i timpani al pavimento. Così, per prudenza."), d(OT, "Questa si suona con i piedi. Chi ha le scarpe strette se le tolga."), d(GE, "Maestro, dove va?"), d(OT, "In mezzo. Sul legno. Qui. …Oh! Questa sì. Questa la sento.")],
    dette: [[34, OT, "Viene su dalle assi! Mi arriva alle ginocchia!"], [66, OT, "Piano adesso… e non fermarti!"], [84, CR, "Le sedie! Ballano le sedie!"]],
    fine: [d(OT, "L'ho sentita."), d(GE, "Come, Maestro?"), d(OT, "L'ho sentita, ho detto. Non fate quelle facce. Lo so che lo sapete. Siete un'orchestra, non delle spie."), d(CR, "Due anni, Maestro. Due anni che picchio come un fabbro per farglielo arrivare."), d(OT, "…Pensavo che avessi un brutto carattere.")] },
  buio: { nome: "Notturno senza Candele", ora: "Settima serata", sotto: "è saltata la luce in tutta la valle", compito: "È buio: vedono solo la <b>tua bacchetta</b>. Falla parlare chiaro.",
    apre: [d(CR, "È andata via la luce! Non vedo i timpani! Non vedo le mani! Chi è questo?!"), d(GE, "Sono io."), d(OT, "Calmi. Benvenuti da me. Qui è sempre un po' così: manca un pezzo e si va avanti lo stesso."), d(OT, "La bacchetta fa luce. Basta quella. Stanotte siamo pari: loro non vedono, io non sento, e tu sei in mezzo.")],
    dette: [[26, GE, "Ti vedo. Vedo solo te."], [52, OT, "Guarda la sala. Non c'è nessuno che parla. Nemmeno io, di solito, ho un silenzio così bello."], [78, CR, "Ho trovato i timpani!"]],
    fine: [d(OT, "Domani è l'ultima. Il pezzo non è sul programma. L'ho trovato nel pianoforte, dietro i martelletti, due inverni fa."), d(OT, "Era piegato in quattro. C'è scritto: «Per Ottavio. Quando smetterà di avere fretta»."), d(OT, "L'ha scritto Nora. Trent'anni di fianco a me, e non mi ha mai detto che scriveva."), d(OT, "L'ho trovato tardi. Quando l'ho aperto non ci sentivo già più.")] },
  nora: { nome: "Nora", ora: "Ultima serata", sotto: "per Ottavio, quando smetterà di avere fretta", compito: "Non l'ha mai sentito nessuno. <b>Fagliela arrivare.</b>",
    apre: [d(OT, "Lo so leggere. Note dopo note. So che qui sale, e che qui c'è una pausa lunga lunga. Ma leggere una cosa non è come sentirla."), d(OT, "Io mi siedo qui, per terra. Tu non guardare me. Guarda loro."), d(GE, "La sedia vuota la lasciamo lì."), d(OT, "Sì. È il secondo violino. Se manca, si sente.")],
    dette: [[8, GE, "È così che comincia. Come uno che bussa."], [20, CR, "Scriveva così, e non ci ha detto niente."]],
    fine: [] },
};
export const SORDO = "Così la sente lui.";
// at the long hold in the middle: nobody asked them to
export const LEGNO = [d(CR, "Il pavimento. …Il pavimento! Giù le scarpe, tutti! Mettete le mani sul legno!"), d(GE, "Terza fila, quarta, i palchi! Le mani giù!"), d(OT, "Perché si sono fermati? Che succede? Che cosa state…")];
export const SENTE = [[56, OT, "…Oh."], [66, OT, "È lei. Eccola. È lei che sale le scale."], [80, OT, "Nora."]];
export const FINALE = [d(OT, "Ha scritto una pausa lunga, alla fine. Ci avete fatto caso? Ho pensato: un errore."), d(OT, "Non è un errore. È lei che aspetta che io smetta di avere fretta."), d(GE, "Maestro… applaudono."), d(OT, "Lo so. Lo sento.")];
export const CHIUSA = "Certe cose arrivano dal basso.";
