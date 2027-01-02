// The needle that doesn't know, and the otter who has followed it for forty years. Every line of it.
export const AG = 'Ago', ZA = 'Zaira';
const d = (s, t) => ({ s, t });
export const INCONTRO = [
  d(ZA, "Tu hai l'aria di chi sa dove va. Non è una domanda. È invidia."),
  d(ZA, "Zaira, timoniera. Quarant'anni di mare, mai persa una rotta. Il merito non era mio: era suo. Guarda."),
  d(ZA, "Il mio ago. Da ieri gira. Gli ho chiesto il nord e ha fatto sei volte il giro della cucina. Poi si è messo a indicare la minestra."),
  d(ZA, "L'ho scaldato, l'ho scrollato, gli ho parlato piano. C'è qualcosa là dentro che non vuole uscire. Tu passi anche dalle fessure, dicono. Vai a sentire cos'ha?"),
];
export const ENTRA = ["Entro nella bussola", "Adesso no"];
export const ANCORA = ["Gira più piano, da quando c'è qualcuno là dentro con lui. L'ho notato io e l'ha notato la minestra.", "Ho spento il fuoco sotto la minestra. Così almeno non ha scuse.", "Di notte lo sento ticchettare. Sono quarant'anni che mi addormento così. Ieri no: ieri faceva un rumore diverso."];
export const POI = ["Martedì vado a trovare quello delle vongole. L'Ago dice a destra. Io vado a sinistra e ci vediamo là.", "Gli ho chiesto: «Nord?» Ha tremato e ha indicato la porta. Bravo, vecchio mio.", "Ho buttato le carte nautiche. No, scherzo: ci ho incartato il pesce.", "Sai qual è il trucco per non perdersi? Nemmeno io. Però so con chi."];
export const STELLE = "Ventuno domande, e le hai ascoltate tutte. L'Ago dice che non gliele aveva mai chieste indietro nessuno.";
export const DONO = [
  d(ZA, "Eccoti! Domani si parte. Un giretto: saluto due persone e torno. O forse tre. O forse non torno subito."),
  d(ZA, "Questa era la mia giacca da timone. Rossa da una parte, blu dall'altra: così chi ti guarda capisce subito da che parte stai andando."),
  d(ZA, "Chi la porta, invece, no. Ma ti assicuro che non è mai stato un problema."),
];
export const FUORI = [d(ZA, "Guarda. Ha smesso di girare."), d(ZA, "…Trema. Senti? È il rumore giusto. Adesso posso dormire.")];

// what the needle says while somebody flies around it
export const SOFFIA = {
  cade: ["Giù! …Il sud lo so, per esempio. Il sud è quello.", "Ahi. No, tu. Io galleggio.", "Ricominciamo da qui. È un bel posto, qui. Non ci ero mai stato apposta."],
  ruggine: ["Ruggine! Non toccarla, che è permalosa.", "Quella pizzica. È ferro che ha smesso di aspettare."],
  lancia: ["Uuuh!", "Uguali si scacciano! Funziona!", "Vola! …Non so dove, ma vola!"],
  lungo: ["Siamo ancora in aria. Lo dico per la cronaca.", "Da quassù si vede tutto. Il nord no."],
  attacca: ["Preso!", "Tac. Che bel rumore."],
  stufo: ["Guarda che si può anche restare appesi. Io l'ho fatto per due secoli.", "Con calma. Nessuno ci aspetta. …Spero."],
  sbatte: ["Cambia idea! Adesso! …No, adesso!", "Le calamite indecise mi fanno tenerezza."],
  fiume: ["Un fiume! Di niente! Ti porta se gli vai a genio.", "Su, giù… Basta cambiare colore."],
  frena: ["Colore sbagliato! Ti ha frenato!"], bobina: ["Wooosh!", "Che anello gentile!"],
};
export const AIUTO = {
  rosso: "Tieni {r}: diventi <b class=\"r\">rosso</b>. Tieni {b}: diventi <b class=\"b\">blu</b>. Gli opposti si attirano.", lancio: "Sei su una calamita. Gira con {m}, poi cambia colore: <b>uguali si scacciano</b>, e voli. I puntini mostrano dove.",
  ferro: "Il ferro vuole bene a <b>tutti e due</b> i colori. Ci si cammina anche a testa in giù. {s} per staccarsi.", pende: "Queste pendono. Ogni spinta le fa dondolare: parti quando vanno dalla parte giusta.", batte: "Questa <b>cambia idea</b>: guarda l'anello che si svuota. Quando scatta, cambia anche tu.",
  fiume: "Nel fiume un colore <b>sale</b>, l'altro <b>scende</b>. Lascia i tasti e vai dritto.", bobina: "L'anello ti lancia se hai <b>il suo colore</b>. Con l'altro, ti frena.", ruota: "Questo ferro gira. Restaci in piedi, e scendi quando sei dalla parte buona.",
};

// each wind: what it asks, who once asked something there, and how it ends
export const TX = {
  levante: { nome: "Levante", ora: "Primo vento", sotto: "si comincia sempre da qui", compito: "{r} <b class=\"r\">rosso</b>, {b} <b class=\"b\">blu</b>. Opposti si attirano, uguali si scacciano. Raccogli le <b>domande</b>.",
    apre: [d(AG, "Alt! Qui dentro può entrare solo chi sa dov'è il nord."), d(AG, "…Lo sai?"), d(AG, "Peccato. Ci speravo."), d(AG, "Cioè: io lo so, eh! Sono un ago, è il mio lavoro. Il nord è… di là. All'incirca. Vieni."), d(AG, "È tutto calamita, qui. Rosso e blu si vogliono bene; rosso e rosso non si sopportano. Tu puoi cambiare colore al volo. Io no, io li ho tutti e due, e litigano.")],
    domande: [["Un pescatore", "Da che parte è casa?", "Ho detto: di là. C'era una spiaggia, e una ragazza che raccoglieva vongole. Ci abita ancora."], ["Una balia, di notte", "Verso dove lo porto, che non smette di piangere?", "Ho indicato il mare. Alla terza onda dormivano tutti e due."], ["Zaira, diciassette anni", "Tremi anche tu?", "È stata la prima cosa che mi ha chiesto. Nessuno mi aveva mai guardato così da vicino."]],
    fine: [d(AG, "Ecco! Nord!"), d(AG, "…No. Questo è est. L'ho fatto apposta: si comincia sempre da est. È da lì che viene su la cosa. Quella gialla.")] },
  scirocco: { nome: "Scirocco", ora: "Secondo vento", sotto: "ferro buono e ferro stanco", compito: "Il <b>ferro</b> tiene tutti e due i colori: ci si cammina sopra, sotto e di lato. La <b>ruggine</b> no.",
    apre: [d(AG, "Allora, il nord. Ho fatto i miei calcoli. È più avanti."), d(AG, "Qui c'è del ferro. Il ferro è semplice: vuole bene a tutti, rossi e blu. La ruggine invece è ferro che ha smesso di aspettare. Stalle lontano."), d(AG, "Fa caldo. È normale, a nord. …Credo.")],
    domande: [["Un mercante", "Dove vendo tremila cappelli di lana?", "L'ho mandato nel deserto. Di notte, nel deserto, si gela. È diventato ricchissimo."], ["Un soldato", "Dov'è il fronte?", "Gli ho indicato una trattoria. Serve ai tavoli da allora. Dicono che sia bravissimo."], ["Zaira, alla prima uscita", "Sei sicuro?", "Ho detto di sì. Mi girava il cuore come una trottola. Da fuori non si vedeva. …Da fuori si vedeva benissimo."]],
    fine: [d(AG, "Nord! …Fa troppo caldo, vero?"), d(AG, "Va bene. È sud-est. Ma è un sud-est con dentro parecchio nord.")] },
  ostro: { nome: "Ostro", ora: "Terzo vento", sotto: "tutto quello che pende", compito: "Le calamite appese <b>dondolano</b>. Girale intorno, aspetta lo slancio e cambia colore.",
    apre: [d(AG, "Qui le calamite stanno appese. Pesano, e tu pesi su di loro. È così che ci si conosce."), d(AG, "Senti, posso dirti una cosa?"), d(AG, "…No, niente. Bel tempo.")],
    domande: [["Una vedova, con un'urna", "Dove lo spargo?", "Ho puntato un posto in mezzo al niente. Lei ha detto: «Come facevi a sapere che pescava proprio lì?»"], ["Un capitano superbo", "Il nord. E in fretta.", "Dritto su un banco di sabbia. Tre giorni a giocare a carte coi marinai. Nessuno l'aveva mai visto ridere."], ["Zaira, in mezzo a una tempesta", "Hai freddo?", "Onde come palazzi. Mi ha tolto dal vetro e mi ha messo sotto la camicia. «Se affondiamo, almeno stai al caldo.»"]],
    fine: [d(AG, "Questo è sud. Ma sud-sud. È proprio il contrario esatto."), d(AG, "Non dirlo a Zaira.")] },
  libeccio: { nome: "Libeccio", ora: "Quarto vento", sotto: "chi cambia idea", compito: "Queste calamite <b>cambiano colore</b>. L'anello si svuota: quando scatta, cambia anche tu, o lasciati lanciare.",
    apre: [d(AG, "Queste cambiano idea ogni due secondi. Rosso, blu, rosso. Le capisco più di quanto vorrei."), d(AG, "Tu sta' all'erta. Io sto all'erta da due secoli ed è stancante.")],
    domande: [["Due che scappavano", "Dove non ci trova nessuno?", "Ho indicato un faro. Il guardiano se n'era andato la mattina. Hanno acceso loro, quella sera. E tutte le altre."], ["Un cartografo", "Qui cosa c'è scritto?", "Niente, c'era scritto. Un angolo bianco. Ho tremato verso il bianco. Adesso ci abitano in ottomila."], ["Zaira, la prima volta che ha perso", "E adesso?", "Non stava chiedendo dov'era il porto. L'avevo capito. Ho indicato le stelle, che non servono a niente. Le abbiamo guardate."]],
    fine: [d(AG, "Non lo so."), d(AG, "Dov'è il nord. Non lo so. Non l'ho mai saputo."), d(AG, "Duecento anni fa mi hanno messo su un perno, davanti a tanta gente, e hanno detto: «Nord?» Mi guardavano tutti. E io ho… indicato."), d(AG, "E loro sono partiti. Capisci? Sono partiti davvero!")] },
  ponente: { nome: "Ponente", ora: "Quinto vento", sotto: "ci si lascia portare", compito: "Nei <b>fiumi</b> di forza un colore sale e l'altro scende. Alterna, e resta nel mezzo.",
    apre: [d(AG, "Adesso lo sai. Puoi anche andartene. Io non indico più niente a nessuno."), d(AG, "…Perché non te ne vai?"), d(AG, "Va bene. Ma davanti ci stai tu. Se proprio vuoi un parere, di là. Ma è un parere.")],
    domande: [["La nave Speranza, duecentododici persone", "Portaci dove la terra è buona.", "Ho tirato a indovinare. Duecentododici persone. Non ho dormito per un anno. Poi è arrivata una cassa di mele."], ["Un bambino", "Se seguo te, mi perdo?", "Ho fatto finta di non sentire. Era la domanda giusta, sai. Non me la faceva mai nessuno."], ["Zaira, una sera di maggio", "Stasera non voglio andare da nessuna parte. Indica qui.", "E io ho indicato lei. È stata la sera più facile della mia vita."]],
    fine: [d(AG, "Ovest. Ci siamo arrivati senza dirlo."), d(AG, "Si sta meglio, a non dirlo. Mi sento più leggero di un grammo. Ne peso quattro: è tanto.")] },
  maestrale: { nome: "Maestrale", ora: "Sesto vento", sotto: "non pensarci troppo", compito: "Gli <b>anelli</b> lanciano chi ha il loro colore e frenano chi ha l'altro. Scegli <b>prima</b> di arrivarci.",
    apre: [d(AG, "Anelli di rame. Col colore giusto voli, con quello sbagliato ti fermi a mezz'aria a chiederti perché."), d(AG, "Non pensarci troppo. Io ci ho pensato duecento anni, e guarda."), d(AG, "Vuoi sapere cos'è successo ieri? Te lo dico alla fine. Se ci arriviamo. Se no, pazienza, era una storia triste.")],
    domande: [["Un esploratore", "Il Polo. Il Polo in persona.", "L'ho portato dove c'era tanta neve. Ha piantato la bandiera e ha pianto. Secondo me era una collina. Ma era una bella collina."], ["Una lettera senza indirizzo", "«Per Nina.»", "Non era nemmeno una domanda. Ho girato tre volte e poi ho detto: laggiù. Nina ha risposto dopo un mese."], ["Zaira, ieri", "Ago, l'ultima. Portami a casa.", "Era seduta in cucina. Con la minestra sul fuoco. Era già a casa."]],
    fine: [d(AG, "Era in pensione da una settimana. Seduta in cucina, le mani ferme. E mi fa: «Ago, portami a casa.»"), d(AG, "Era già lì. Capisci? Era già lì, e non lo sapeva. E io non avevo niente da indicare."), d(AG, "Così ho cominciato a girare. Sperando di incontrare qualcosa.")] },
  grecale: { nome: "Grecale", ora: "Settimo vento", sotto: "tutto insieme", compito: "Calamite che girano, che pendono, che cambiano idea. Le conosci già tutte.",
    apre: [d(AG, "Ultimo vento. Dopo c'è il nord. Quello vero: non può che essere lì, gli altri li abbiamo finiti."), d(AG, "Sono emozionato. Oppure ho paura. È la stessa cosa: tremo uguale."), d(AG, "Resta vicino, eh? Cioè: fa' come vuoi. Ma vicino.")],
    domande: [["L'orologiaio che mi ha fatto", "Funziona?", "Qualcuno ha detto: «Ma trema.» E lui: «Se trema, è vivo.» Poi ha spento la lampada."], ["Io, a un ago più vecchio", "Ma tu lo sai, dov'è il nord?", "«No» ha detto. «Nessuno di noi. Si trema, e si indica dove fa meno paura.» Pensavo scherzasse."], ["Zaira, ogni sera per quarant'anni", "Grazie, Ago.", "Non era una domanda. E io, ogni sera, zitto. Pensavo: se sapesse."]],
    fine: [d(AG, "Ci siamo. Di là c'è il nord."), d(AG, "Senti che silenzio. Non attira niente, di là. Nemmeno un pochino."), d(AG, "…Vai prima tu? No. Insieme.")] },
  tramontana: { nome: "Tramontana", ora: "Il nord", sotto: "", compito: "Corri sul bordo con {m}. Tieni {r}: l'Ago <b class=\"r\">indica te</b>. Tieni {b}: indica <b class=\"b\">dall'altra parte</b>. La barca lo segue." },
};
export const FINALE = [
  [d(AG, "…"), d(AG, "È questo?"), d(AG, "Non c'è niente. Duecento anni che lo indico, e non c'è nemmeno un cartello."), d(ZA, "Ago? Ti sento ticchettare."), d(AG, "È lei! Non dirle niente!"),
    d(ZA, "È tutta la notte che sto qui a guardarti girare. Ti ricordi la prima volta? Ti ho chiesto se tremavi anche tu."), d(ZA, "Pensavi che non lo sapessi? Un ago che sa dov'è il nord sta fermo. Tu non sei stato fermo un minuto in quarant'anni."), d(ZA, "Non ti ho seguito perché lo sapevi. Ti ho seguito perché avevi paura, e indicavi lo stesso."), d(AG, "…")],
  [d(ZA, "Adesso sono io, quella che non sa. Ho quarant'anni di mare nelle gambe, e una cucina. Non so da che parte si comincia."), d(AG, "Arin. Mettiti sul bordo. Un punto qualsiasi, dove vuoi."), d(AG, "Il nord non c'è. Ma se c'è qualcuno, io so come si fa: si trema, e si indica.")],
  [d(ZA, "Ci sono ancora tutti."), d(AG, "Zaira. Io non ho mai saputo dov'era il nord. Mai. Nemmeno una volta."), d(ZA, "Lo so, Ago."), d(AG, "Tiravo a indovinare!"), d(ZA, "E ci hai preso?"), d(AG, "…Mai."), d(ZA, "Eppure guarda quanta gente. E adesso dove andiamo?"), d(AG, "Non lo so."), d(ZA, "Nemmeno io. Meno male.")],
];
// the lights around the dial: who is there, and what they shout across the water
export const LUCI = [
  ["Il pescatore e la ragazza delle vongole", "Zaira! Abbiamo sei nipoti! Si chiamano tutti Ago!"], ["La trattoria del soldato", "Il tavolo in fondo è sempre il vostro! Oggi c'è lo stufato!"], ["Il faro dei due che scappavano", "Non ci ha mai trovati nessuno! Ci avete trovati voi!"],
  ["Speranza, ottocento abitanti", "Le mele! Prendete le mele! Ne abbiamo troppe!"], ["Il bambino che chiedeva se ci si perde", "Mi sono perso un sacco di volte! È stato bellissimo!"],
];
export const CHIUSA = "Tremare, e indicare lo stesso.";
