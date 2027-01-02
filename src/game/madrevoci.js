// The bakery that closes tonight, and the dough that has been alive in it for a hundred and twelve years. Every line of it.
export const MA = 'Madre', BR = 'Briciola', AM = 'Amata';
const d = (s, t) => ({ s, t });
export const INCONTRO = [
  d(AM, "Siamo chiusi. …No, resta, resta. Chiusi è una parola che devo ancora imparare."),
  d(AM, "Sono Amata, fornaia. Questo è il forno di mia nonna, che era di sua zia, che era di nessuno. Stanotte spengo. Le mani mi tremano: guarda. Con queste non si chiude nemmeno una lettera."),
  d(AM, "Nella madia c'è la pasta madre. Centododici anni. Va nutrita ogni sera, sennò… Ecco. Stasera non l'ho nutrita."),
  d(AM, "Non glielo so dire. Diglielo tu, che sei di mano leggera. Il topo ti fa strada. Lui sa sempre tutto, qui dentro."),
];
export const ENTRA = ["Entro nella madia", "Adesso no"];
export const ANCORA = ["La sento gorgogliare fin da qui. Quando fa così, sta raccontando qualcosa a qualcuno.", "Non è ancora l'alba. Finché non è l'alba, un forno non è chiuso.", "Il topo è venuto a prendersi una crosta. Ha detto che ve la cavate. L'ha detto a bocca piena."];
export const POI = ["Un pezzo ce l'ha Ada al mulino. Dice che è la prima volta che la farina le risponde.", "Le mani? Tremano, sì. Ma ho scoperto che per tenere una tazza bastano, e per salutare vanno benissimo.", "Ieri sera ho sentito odore di pane da tre finestre diverse. Ho fatto il giro lungo per tornare a casa.", "Il mio pezzetto lo tengo in cucina, in un barattolo. Mi critica la minestra."];
export const STELLE = "Ventuno mani. Le hai ritrovate tutte. Alcune non le ricordavo più neanch'io… Lei sì. Lei non butta via niente.";
export const DONO = [
  d(AM, "Oh, eccoti! Chiudi gli occhi e annusa. …Visto? E il mio forno è spento."),
  d(AM, "Questo era il mio grembiule. Trent'anni di farina, non viene più via. Ho pensato: tanto vale farci un mantello."),
  d(AM, "Se lo scrolli, nevica. Mettilo quando hai freddo. O quando ha freddo qualcun altro, che è meglio."),
];
export const FUORI = [d(AM, "Guarda i comignoli. Uno, due, tre… Io li conto ogni mattina, adesso."), d(AM, "Sai cos'ho capito? Che avevo paura di chiudere un forno. E invece ne ho aperti otto.")];

// what the dough says while it rolls
export const SOFFIA = {
  cade: ["Giù! …Ho la stessa età della casa e mi fai fare le scale così?", "Ahi. No, non mi sono fatta niente. Sono pasta. Era per principio.", "Raccoglimi tutta. Anche quel pezzetto lì. Quello è un inverno intero."],
  brucia: ["Calda, calda, CALDA! Così divento un grissino!", "Crosta fuori e cruda dentro. Come mio cugino, il filone."],
  sbuffo: ["Pfff. Scusa. È la natura.", "Era aria buona, quella. Di stamattina."],
  vuota: ["Non ho più fiato. Trovami un posto caldo.", "Vuota. Sono una sfoglia con delle opinioni."],
  caldo: ["Ohhh. Sì. Lasciami qui fino a Pasqua.", "Sento le bolle che salgono. È come ricordarsi una barzelletta."],
  grossa: ["Guarda come sono bella grossa. Una signora.", "Adesso sì che occupo il posto che merito."],
  freddo: ["Brrr. Mi si chiudono tutti i buchi.", "Il freddo non mi uccide. Mi fa diventare cattiva."],
  attacca: ["Tieniti. Io non mollo mai niente, chiedi ai canovacci.", "Su per i muri, alla mia età."],
  molla: ["Scivolo! …Basta colla, mi serve terra sotto.", "Mi stacco! Era ora di riposarsi un po'."],
  schiacciata: ["Ehi! Piano con quel coso, non sono una piadina!", "Stesa. Di nuovo. Ho dei ricordi peggiori."],
  farina: ["Farina! Mmm. Questa è di grano duro. Come me.", "Ne prendo solo un sacco. Sono a dieta."],
};
export const AIUTO = {
  rotola: "Rotola con {m}. Segui la scia di farina.", salta: "Tieni premuto {s} per <b>schiacciarmi</b>, poi lascia: più mi schiacci, più salto.", sbuffo: "In aria, ancora {s}: uno <b>sbuffo</b>. Salgo, ma mi sgonfio.", muro: "Tieni {p} contro il muro: <b>mi appiccico</b> e saliamo. Non per sempre.", fessura: "Lì sotto è basso. Tieni {s} e rotola: <b>schiacciata ci passo</b>.", caldo: "Sono sgonfia. Cerca un posto <b>caldo</b>: la luce arancione.", peso: "Il bottone vuole qualcosa di <b>pesante</b>: la farina sparsa mi ingrossa.", mano: "C'è una <b>mano</b> qui vicino. Brilla.",
};

// each hour of the night: what it asks, who remembers, and how it ends
export const TX = {
  madia: { nome: "La madia", ora: "Mezzanotte", sotto: "nessuno ha portato la farina", compito: "{m} per rotolare. Tieni {s} e lascia per saltare. Le <b>mani dorate</b> sono ricordi: raggiungile.",
    apre: [d(MA, "Alla buonora! Farina di tipo uno e acqua tiepida, grazie. …Tu non sei farina."), d(BR, "No, è Arin. Viene da fuori. Ha le scarpe."), d(MA, "Sono le mie otto di sera da quattro ore. In centododici anni nessuno ha mai saltato la cena. Dov'è Amata?"), d(BR, "Ehm."), d(MA, "«Ehm» non è una farina. Salimi in groppa, creatura: andiamo a chiederglielo. È dall'altra parte del forno. E tieniti: io non ho maniglie.")],
    mani: [["Tosca, la prima", "Mi ha fatta con farina, acqua e un pianto lungo così. Suo fratello partiva per mare. Il sale viene da lì."], ["Nanni, cinque anni", "Un dito solo. Piantato fino in fondo, per vedere se ero viva. Ha riso tanto che sono cresciuta il doppio."], ["Tosca, ottant'anni dopo", "Ormai mi impastava piano piano. Diceva: «Vai tu, che io ti guardo.»"]],
    fine: [d(MA, "Fuori! Erano undici anni che non uscivo dalla madia da sola. Il tavolo è più lungo di come lo ricordavo."), d(BR, "È che ti sei ristretta."), d(MA, "Sono concentrata. È diverso.")] },
  tavolo: { nome: "Il tavolo infarinato", ora: "L'una", sotto: "attenzione ai mattarelli", compito: "I mattarelli si saltano. Sotto i <b>taglieri</b> si passa da schiacciati: tieni {s} mentre rotoli.",
    apre: [d(MA, "Ecco il mio tavolo. Noce. Ci hanno steso sopra quattro generazioni e una sposa svenuta."), d(BR, "I mattarelli rotolano da soli, di notte. Abitudine."), d(MA, "Se uno ti passa sopra non fa male: ti fa larga. Il difficile è tornare tonda. Lo dice sempre anche la credenza.")],
    mani: [["Bice", "Mi impastava con una mano sola. Con l'altra teneva il bambino. Non ho mai saputo di che colore fosse, quell'altra mano."], ["Ersilio, il garzone", "Cantava l'opera. Sbagliata tutta. Lievitavo per coprirlo."], ["Bice ed Ersilio", "Quattro mani. Una sera se ne sono sfiorate due, qui dentro, in mezzo a me. Ho fatto finta di essere pasta."]],
    fine: [d(MA, "Si sono sposati in maggio. Il pane era mio. Erano trecento invitati e io ho fatto il bis."), d(BR, "Madre… Amata non viene, stanotte."), d(MA, "Certo che viene. Viene sempre. Andiamo avanti.")] },
  bilancia: { nome: "La bilancia", ora: "Le due", sotto: "quanto pesa una cosa che si gonfia", compito: "I <b>piatti</b> scendono se ci stai sopra. Il <b>bottone</b> vuole peso: raccogli la farina.",
    apre: [d(MA, "Ah, la bilancia. Ci siamo odiate per trent'anni. Diceva numeri."), d(BR, "Gonfia o sgonfia, pesi uguale. L'ho letto sul sacco."), d(MA, "Il sacco non sa niente. Per pesare di più bisogna mangiare. Lì, per terra: quella è farina. Non si butta la farina.")],
    mani: [["Ottavia", "Pesava tutto. Anche le parole: ne usava sei al giorno. Cinque erano «chiudi la porta» e una era per me."], ["Rino", "Un ragazzo. Di notte ha rubato un pezzo di me, così, e se l'è messo in tasca. Aveva una fame che si sentiva dalla strada."], ["Rino, dieci anni dopo", "È tornato con un pane enorme, fatto con quel pezzo. L'ha messo sul banco e non ha detto niente. Ottavia quel giorno ha finito le parole."]],
    fine: [d(MA, "Quel pane era mio figlio, in un certo senso. Era venuto grande."), d(BR, "Quindi se ti tagliano un pezzo…"), d(MA, "…siamo due. Non mezza. Due. È l'unica cosa che so fare meglio di voi.")] },
  scaffali: { nome: "Gli scaffali", ora: "Le tre", sotto: "in alto, dove si nascondono le cose", compito: "Contro una parete tieni {p}: <b>mi appiccico</b> e si sale. {s} per staccarsi.",
    apre: [d(BR, "Di qui si va su. Io ci vado per le nocciole. Tu come fai?"), d(MA, "Come faccio. Mi appiccico, topo. Hai mai provato a lavare una ciotola dove sono stata io?"), d(BR, "È ancora in ammollo."), d(MA, "Appunto. Tieniti bene, creatura: quando la presa finisce, finisce tutta insieme.")],
    mani: [["Pepe", "L'anno della piena. Il fiume è entrato dalla porta e Pepe è salito quassù con me in braccio e la moglie per mano. In quest'ordine. Lei ne ha parlato per anni."], ["Lucia", "Un inverno non c'era farina per nessuno. Lucia mi dava la sua. Ogni sera un pugno. Diceva che non aveva fame."], ["Lucia, in primavera", "È arrivato il grano nuovo. Mi ha impastata ridendo, e piangendo, e non si capiva dove finiva una cosa. Era magra come un grissino."]],
    fine: [d(MA, "Mi hanno nutrita prima di nutrirsi. Capisci che non posso morire così, per una cena saltata? Sarebbe maleducazione."), d(BR, "Madre, devo dirti una cosa."), d(MA, "Dopo. C'è corrente.")] },
  finestra: { nome: "La finestra", ora: "Le quattro", sotto: "qualcuno l'ha lasciata aperta", compito: "Il freddo <b>mi sgonfia</b> e il vento spinge. Riscaldati ai <b>lumi</b> e parti tra una raffica e l'altra.",
    apre: [d(MA, "La finestra è aperta. Amata non lascia MAI la finestra aperta. Mi raffreddo."), d(BR, "L'ha aperta lei. Apposta. Ha detto che così… che così ti addormentavi piano."), d(MA, "…"), d(BR, "Spegne il forno, Madre. Stanotte. Le tremano le mani."), d(MA, "Ah. …Il davanzale è gelato. Andiamo, prima che ci ripensi io.")],
    mani: [["Guido", "La notte della grande neve il forno si è spento. Guido mi ha tenuta sotto il cappotto fino a mattina. Contro la pancia. Brontolavamo in due."], ["Guido e la neve", "Ha fatto il pane per tutti quelli rimasti bloccati. Duecento pagnotte. Le ha lanciate dal tetto, come un matto. Una è ancora sul campanile."], ["Nessuno", "Una volta, per tre giorni, non è venuto nessuno. Era morto il padre di qualcuno. Il quarto giorno sono arrivate mani bagnate. Non ho chiesto."]],
    fine: [d(MA, "Le tremano da quando?"), d(BR, "Da due inverni. Di giorno le tiene in tasca."), d(MA, "E io che le dicevo: più forte, più forte, non si sente niente. Che stupida vecchia pasta.")] },
  impastatrice: { nome: "L'impastatrice", ora: "Le cinque", sotto: "l'unica che non aveva mani", compito: "Le <b>pale girano</b>: salta quando passano e fatti portare. Il <b>setaccio</b> ti lancia in alto.",
    apre: [d(MA, "Lei. L'impastatrice. Milleduecento giri e nemmeno un buongiorno."), d(BR, "Si è accesa da sola. Le mani di Amata, prima, hanno urtato l'interruttore."), d(MA, "È stata ferma vent'anni. Lasciala girare. Anche lei vuole dire la sua, stanotte.")],
    mani: [["L'impastatrice", "L'avevano comprata per far riposare le braccia. Impastava benissimo. Non si ricordava mai di me, il giorno dopo."], ["Vera", "Un giorno Vera ha staccato la spina. Ha detto: «Il pane viene uguale. Io no.» E si è rimboccata le maniche."], ["Vera e una bambina", "Aveva una bambina accanto, su uno sgabello. «Dalle la mano» le ha detto. E quella mi ha stretta come si stringe un gatto."]],
    fine: [d(BR, "Chi era la bambina?"), d(MA, "Secondo te."), d(BR, "…"), d(MA, "Aveva sei anni e la farina sulle ciglia. È di là. Muoviti, creatura.")] },
  forno: { nome: "La bocca del forno", ora: "Le sei", sotto: "le ultime braci", compito: "Le braci fanno la <b>crosta</b>: non stare troppo in aria calda. Le <b>vampe</b> ti portano in alto.",
    apre: [d(MA, "Il forno. Ci ho mandato dentro tutte le mie figlie, ogni mattina, per centododici anni. Io non ci ero mai venuta."), d(BR, "Perché tu sei quella che resta."), d(MA, "Ecco. Detto da un topo. …È quasi spento. Passiamo sulle braci finché reggono. E se vedi che faccio la crosta, corri.")],
    mani: [["Amata, sei anni", "Mi ha dato un nome. Nessuno ci aveva mai pensato. «Si chiama Madre» ha detto, «perché fa le altre.»"], ["Amata, trent'anni", "La mano più forte che abbia avuto. Impastava e litigava con il mondo. Vinceva lei."], ["Amata, ieri", "Tremava. Mi ha appoggiato le mani sopra e basta. Non ha impastato. Io ho pensato: è stanca. Era un saluto."]],
    fine: [d(MA, "È lì. Al tavolo. Con le mani in tasca."), d(BR, "Che le dici?"), d(MA, "Io? Niente. Sono pasta. Andiamo a farci impastare.")] },
  mani: { nome: "Le mani", ora: "L'alba", sotto: "un'ultima volta", compito: "Impasta con Amata: muovi il <b>mouse</b> come ti dicono le mani." , apre: [], mani: [], fine: [] },
};
export const FINALE = [
  [d(AM, "…Madre? Che ci fai fuori dalla madia?"), d(MA, "Ho fame."), d(AM, "Lo so. Scusa. Non ce la facevo a… Spengo, Madre. Non ho più le mani."), d(MA, "Fammi vedere."), d(AM, "Tremano."), d(MA, "E allora? Io sono centododici anni che tremo. Si chiama lievitare. Metti giù quelle mani. L'aiuto ce l'hai."), d(AM, "E tu chi… Arin. Certo. …Solo un'ultima volta, allora.")],
  [d(MA, "Le senti? Non sono solo le tue. Ci sono tutte.")],
  [d(AM, "Nonna Vera…"), d(MA, "E Tosca. E Lucia. E quel disgraziato di Ersilio. Non mi sono dimenticata nemmeno di un dito."), d(AM, "Ma io non ho nessuno a cui darti. Non è rimasto nessuno che impasti."), d(MA, "Perché continui a pensarmi intera? Sono pasta, Amata. Tagliami.")],
  [d(AM, "Otto pezzi. Otto case. …E se non ti nutrono?"), d(MA, "Mi farò sentire. Ho un odore tremendo, quando voglio."), d(AM, "E a me?"), d(MA, "A te il pezzo più piccolo. Così mi tieni con una mano. Trema quanto ti pare: io mi ci addormento.")],
];
export const CASE = ["Ada, al mulino", "Marta, sul lago", "Nonna Orla", "Bruno, alla bottega", "Pia e la sua torta storta", "Gino e le galline", "Tomas", "Amata"];
export const COLPI = { spingi: ["Spingi!", "in avanti, col palmo"], piega: ["Piega!", "tirala verso di te"], gira: ["Gira!", "un quarto, di lato"] };
export const CHIUSA = "Non si chiude un forno<br>che è in ogni casa.";
