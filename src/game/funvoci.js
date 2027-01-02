// What is said in the cabin. Arin never speaks: Arin sits next to people.
export const TE = 'Teodoro', MI = 'Mirta';
const t = (q) => ({ s: TE, t: q });
export const INCONTRO = [
  t('Attenzione alle corna. Scusa. Lo dico sempre dopo.'),
  t('Teodoro, macchinista. Questa è la <b>funivia della Cima</b>. L\'hanno fatta i miei nonni, per gente senza corna.'),
  t('Cerco una mano. Anzi, un <b>peso</b>. Vedi, una cabina appesa a un cavo non sta dritta da sola. Va tenuta in equilibrio.'),
  t('Uno pensa: basta mettere i grossi da una parte e i piccoli dall\'altra. E invece no.'),
  t('Qui la gente non pesa per quanto è grossa. Pesa per <b>quello che si porta dentro</b>. È l\'altitudine. O il cavo. Non l\'abbiamo mai capito.'),
  t('Io? Io sto sempre <b>nel mezzo</b>. Così non do fastidio.'),
];
export const ENTRA = ['Salgo io', 'Un\'altra volta'];
export const ANCORA = ['La cabina è pronta. Io pure. Le corna quasi.', 'Stasera c\'è gente. Si sente dal cavo: fa un\'altra nota.', 'Ti tengo il posto vicino alla porta? No, che sciocchezza. Tu non stai mai in un posto.'];
export const POI = ['Adesso mi siedo dove capita. Ieri vicino al finestrino. Sai che c\'è un finestrino?', 'Zeno ha preso servizio lassù. Suona la campana con due zampe e un salto.', 'La cabina pende ancora, ogni tanto. Allora qualcuno si alza e va a sedersi vicino a qualcuno.', 'Stamattina una signora ha detto: che bella corsa, non si sente niente. Ho detto: si sente eccome.'];
export const STELLE = 'Otto corse senza un sobbalzo. I miei nonni avrebbero messo il tuo nome sulla carrozza. L\'ho messo io. Piccolo. Sotto, dove si vede dal prato.';
export const DONO = [
  t('Aspetta. Questo era nell\'armadietto della stazione di sopra.'),
  t('Lo metteva lei quando usciva a suonare la campana. È di lana dentro e di vento fuori.'),
  t('Non te lo do perché mi pesa. Te lo do perché <b>non mi pesa più</b>. È una cosa diversa.'),
];
export const FUORI = [
  { s: 'Berto', t: 'Lo sai che il macchinista si è seduto vicino al finestrino?' }, { s: 'Gilda', t: 'E la cabina?' }, { s: 'Berto', t: 'Dritta. Dritta come una cosa dritta.' },
  t('…Sto qui di lato, se cercate qualcuno. Il mezzo è libero.'),
];
// ------------------------------------------------------------------ what people carry. One line at a time, for as long as Arin stays
export const CUORI = {
  clelia: ['Il baule è vuoto, sai. Lo so, non sembra.', 'Vado da mia sorella. Le altre volte glielo portavo pieno: regali, marmellate. Così non si doveva parlare.', 'Stavolta è vuoto. Ho paura che si veda. …Ecco. L\'ho detto.'],
  berto: ['Ho detto alla mamma che non ho paura dell\'altezza.', 'Non è vero per niente.', 'Però adesso che lo sai tu, ne ho metà. L\'altra metà dov\'è andata?'],
  zeno: ['Scusate. Sono io che peso. Lo so.', 'Mio fratello è andato a vivere in pianura. Al treno gli ho detto: «Ciao». Soltanto ciao.', 'E da allora mi porto dietro tutto il resto della frase.', '«Ti voglio bene. Scrivi. Mangia. Torna.» Ecco. Era questo.', 'Non è lunga, vero? A tenerla chiusa sembrava lunghissima.'],
  gilda: ['Io? Io sto benissimo. Ho appena mangiato uno strudel.', 'Il topolino, però… Va\' da lui. Io so aspettare. Ho anche un secondo strudel.'],
  remo: ['Porto la posta da trent\'anni. Ne ho una che non ho consegnato.', 'Il bollo era sbiadito, mi sono detto. L\'indirizzo non si leggeva. L\'ho tenuta in tasca undici anni.', 'Si leggeva benissimo. Era solo una di quelle lettere che uno capisce dalla busta.', 'Stasera la consegno. Chiedo scusa e la consegno.'],
  amilcare: ['Vedi la coppa? Primo premio, gara di torte.', 'La torta era di mia moglie. Io ho detto «grazie» al microfono e poi non sono più riuscito a dire «no, aspettate».', 'Nove anni che la lucido. Stasera gliela porto. È più leggera, da quando so dove va.'],
  flora: ['Sto andando su a dire di sì.', 'Me l\'ha chiesto a marzo. Ho risposto: «Ci penso». Ci ho pensato quattro secondi.', 'È a dirlo che ci ho messo otto mesi. Sì. Sì! Senti come viene bene?'],
  saverio: ['Il contrabbasso pesa. Ma pesa di più portarlo in giro e non suonarlo.', 'L\'ultima volta ho sbagliato io l\'attacco. Davanti a tutti. E ho guardato Iris, come per dire: è stata lei.', 'Non l\'ho detto, eh. L\'ho solo guardata. È peggio.', 'Sono stato io. …Dici che si sente, da lì?'],
  iris: ['Lontano da lui, per favore. Almeno quattro sedili.', 'Lo so che ha sbagliato lui. Lo sapevo mentre succedeva. Aspetto che lo dica.', 'Tre anni. Si stanca il braccio, a tenere chiusa una porta.', 'Se lo dice, io suono. Anche subito. Ho il flauto in tasca da tre anni.'],
  egidio: ['Io suono il tamburo. Non mi chiedono mai niente.', 'Tum.', 'Grazie. Ne avevo proprio bisogno.'],
  ettore: ['Quarantadue. Ne ho tirati fuori quarantadue, da sotto la neve.', 'Tutti si ricordano quei quarantadue. Io mi ricordo quello che è arrivato prima qualcun altro a trovare.', 'Stava bene, capisci? Stava benissimo. Ero io che ero in ritardo.', 'Stava bene. …Forse la storia finisce lì. Non ci avevo mai provato, a finirla lì.'],
  piera: ['Questa sciarpa è lunga undici metri. Non riesco a finirla.', 'Se la finisco, poi devo dargliela. E se non gli piace?', 'Undici metri di «e se». Va bene. Un nodo. Fatto. Aiuto, è finita.'],
  olga: ['Il buio? È casa mia. State tranquilli. Seguitemi.', 'Anzi no. Non so dove andiamo neanche io. Ma lo dico volentieri con una voce calma.'],
  amalia: ['Vai a Cima anche tu? Io ci vado ogni anno. Con mio marito. Cioè. Ci andavo.', 'Il posto l\'hai visto. Siediti lì vicino, se vuoi sapere.'],
  vuoto: ['Mio marito saliva a riparare i cavi. Quella sera gli ho tenuto il posto. Poi è venuta giù la montagna.', 'Da allora lo tengo. Ho imparato a dire «è occupato» in un modo gentile.', 'Martedì il postino mi ha portato una lettera. Undici anni in ritardo. Piangeva lui.', 'C\'era scritto: «Faccio tardi. Tienimi il posto».', 'Ecco. L\'ho tenuto. Adesso può sedersi qualcuno.'],
  zoe: ['Tu lo sai perché la signora tiene la mano su un posto vuoto?', 'Io ho chiesto se potevo sedermi. Ha detto: «È occupato». Ma gentile.'],
  rocco: ['Ho costruito quaranta ponti e abito da solo.', 'Ne ho uno in mente, corto. Va dalla mia porta a quella accanto.', 'Due assi. Con due assi ci arrivo. Non so perché ho fatto prima gli altri.'],
  cosimo: ['Di notte conto le stelle, per dormire. Stasera non ce n\'è neanche una.', 'Novecentododici, le altre sere. Le conosco. Chissà se stasera si contano tra loro.'],
  lidia: ['Dovevo cantare, lassù. Ho perso la voce lunedì.', 'Non l\'ho persa. L\'ho nascosta. È in tasca. Ho paura del silenzio che viene subito prima.', 'Aaa. …Oh. Eccola. Funziona ancora.'],
  wanda: ['Se cade la cabina io ho sette vite. Posso prestarne.', 'In realtà me ne sono rimaste due. Le altre le ho prestate. Sta\' qui un momento.'],
};
export const SENZA = { iris2: 'Ho sentito tutto, sai. Da quattro sedili si sente benissimo.', saverio2: 'Iris. Sono stato io.' };
// ------------------------------------------------------------------ the eight rides. compito: {m} walk {q} hand {e} listen {s} brake {w} ladder
export const CORSE = [
  { nome: 'La prima corsa', sotto: 'dove si pende da una parte', compito: 'La cabina pende dove c\'è più peso. Cammina con {m}, sposta il baule o le persone con {q}. Resta <b>in equilibrio</b>.',
    apre: [t('Allora. Clelia sta a sinistra, col baule. Berto a destra. Io nel mezzo.'), t('Guarda l\'<b>ago</b>, in alto: quando va nel rosso, scivolano tutti. Anche tu pesi: usati.'), t('E se qualcuno ha voglia di parlare, fermati vicino e <b>tieni {e}</b>. Vedrai che succede.')],
    chiude: [t('Dritta come una torta. Bravissima gente, oggi.'), t('Lo vedi quell\'edificio? La stazione di sopra. Quattro minuti di sosta e si torna giù.'), t('La campana? No. Cioè, c\'è. È che non la suona nessuno.')] },
  { nome: 'Il topo che pesava', sotto: 'dove il più piccolo è il più grande', compito: 'Zeno pesa più di tutti. Portalo <b>verso il centro</b> con {q}, poi fermati vicino e <b>tieni {e}</b>: chi viene ascoltato pesa meno.',
    apre: [t('Una topolina? No, Zeno. Ottantadue grammi, li ho pesati in biglietteria.'), t('E invece guarda l\'ago.'), t('I chili non c\'entrano. Mettilo vicino al mezzo e <b>ascoltalo</b>. Un po\' di peso passa a te: è normale. Passa dappertutto.'), t('Davanti c\'è un <b>pilone</b>. Ci si passa piano e dritti: con {s} freno.')],
    chiude: [{ s: 'Zeno', t: 'Signor macchinista, lassù c\'è un telefono?' }, t('C\'è. È in stazione. Funziona a moneta e a coraggio.'), t('…Anch\'io ho sempre detto soltanto «buon turno». Tutte le sere. Per trent\'anni.')] },
  { nome: 'Vento di traverso', sotto: 'dove conviene guardare le bandiere', compito: 'Le <b>bandiere</b> dicono da che parte spinge il vento: corri dall\'altra. Frena con {s} prima dei <b>piloni</b>.',
    apre: [t('Stasera tira. Quando le bandiere si alzano, hai due secondi.'), t('Il vento spinge giù un lato: tu va\' sull\'altro. E i piloni si passano senza dondolare.'), t('Remo il postino va su con una lettera sola. Una. E guarda come pende.')],
    chiude: [{ s: 'Remo', t: 'Dove abita la signora Amalia?' }, t('Seconda casa dopo la neve. Remo. Bussa piano.'), t('Quando arrivavo io, lei suonava: due colpi lunghi. Si sentiva fino al borgo. Lei chi? Ah. <b>Mirta</b>. La capostazione di sopra.')] },
  { nome: 'L\'orchestra divisa', sotto: 'dove due sedili sono una distanza', compito: 'Iris vuole stare <b>lontano</b> da Saverio, almeno tre sedili. Ascoltali tutti e due con {e}: poi forse cambia idea.',
    apre: [t('L\'orchestra della Cima. Erano in undici, adesso sono in tre. E due non si parlano.'), t('Iris la vuoi sentire? «Lontano da lui». Mettila lontano, allora. Poi si vede.'), t('Il contrabbasso scivola. Ha le ruote. Chi mette le ruote a un contrabbasso?')],
    chiude: [{ s: 'Saverio', t: 'Dal principio?' }, { s: 'Iris', t: 'Dal tuo attacco. Stavolta ti guardo io.' }, t('Lei la metteva sempre, la musica. In stazione. La sentivo arrivare prima di arrivare io.')] },
  { nome: 'Ghiaccio sul cavo', sotto: 'dove bisogna uscire', compito: 'Il <b>ghiaccio</b> ferma la cabina. Lasciala in equilibrio, sali dalla scaletta a destra con {w} e <b>rompilo</b> con {e}.',
    apre: [t('Prima neve dell\'anno. Bella. Da dentro.'), t('Se ghiaccia il cavo ci fermiamo, e qualcuno deve salire sul tetto. Io non posso: le corna sono già sul tetto, il resto non passa.'), t('Prima però <b>lascia la cabina dritta</b>. Da lassù non puoi spostare nessuno.')],
    chiude: [{ s: 'Ettore', t: 'Stava bene. Lo ripeto ogni tanto, per vedere se regge. Regge.' }, t('Tre inverni fa ha nevicato così. Sono arrivato su, e la campana non ha suonato.'), t('Ho aspettato i quattro minuti. Poi sono sceso. C\'era gente che doveva scendere.')] },
  { nome: 'Il posto vuoto', sotto: 'dove nessuno pesa più di tutti', compito: 'A sinistra c\'è un <b>sedile vuoto</b> che pesa. Fermati lì vicino e <b>tieni {e}</b>.',
    apre: [t('Nebbia. Non si vede niente. Ma l\'ago si vede.'), t('E l\'ago dice che laggiù a sinistra c\'è qualcuno. Io vedo solo la signora Amalia.'), t('Non spostare lei. Cioè, puoi. Ma secondo me non è lei.')],
    chiude: [{ s: 'Amalia', t: 'Lei ha un posto tutto per sé, lì nel mezzo.' }, t('Sì. È comodo.'), { s: 'Amalia', t: 'E da che parte penderebbe, se si spostasse?' }, t('…'), t('Siamo arrivati, signora. Attenzione allo scalino.')] },
  { nome: 'Ferma nel buio', sotto: 'dove dondolare è l\'unica strada', compito: 'Equilibrio e freno, come sai. Fuori tuona: resta vicino a chi ha bisogno.',
    apre: [t('Temporale. L\'ultima volta così, il motore ha tenuto. Quasi.'), t('Se si spegne tutto, niente paura. C\'è un trucco dei miei nonni. Non l\'ho mai provato, ma i miei nonni erano persone serie.')],
    buio: [t('Ecco. Motore morto. Luce morta. State tutti bene?'), { s: 'Dora', t: 'Benissimo. Si vede tutto.' }, t('Il trucco. Il carrello ha un <b>dente</b>: va avanti e non torna indietro. Se la cabina <b>dondola forte</b>, a ogni colpo sale un po\'.'), t('Tutta la sera a stare fermi. Adesso <b>correte</b>. Da una parte all\'altra, a tempo. Seguite Arin!')],
    riparte: [t('La luce! Oh. Siete tutti spettinati.'), { s: 'Lidia', t: 'Io cantavo. Mi avete sentita? Cantavo!' }],
    chiude: [{ s: 'Cosimo', t: 'Novecentotredici. Ce n\'è una nuova. Era la nostra luce.' }, t('Arin. Domani è l\'ultima corsa dell\'anno. Poi chiudono, fino a primavera.'), t('Guidi tu, domani? Io vorrei… vorrei sedermi. Solo per una volta.')] },
  { nome: 'L\'ultima cabina', sotto: 'dove qualcuno lascia il mezzo', compito: 'Porta gli altri <b>vicino a Teodoro</b>, uno per uno: {q} per prenderli per mano, {q} accanto a lui.',
    apre: [t('Ci sono tutti. Vi siete messi d\'accordo? No? …Va bene. Grazie.'), t('Guidare è facile. È una leva. Il difficile è stare nel mezzo.')],
    alza: [t('Ecco. Siamo fuori dalla stazione. Adesso mi siedo.'), { s: 'Zeno', t: 'Signor Teodoro, si tenga, che…' }],
    cade: [{ s: 'Gilda', t: 'Tutti a sinistra! <b>Tutti a sinistra!</b>' }, { s: 'Remo', t: 'Non basta. Quanto pesa?' }, { s: 'Amalia', t: 'Pesa trent\'anni. Lo sapevo.' }, { s: 'Zeno', t: 'Con me non l\'avete fatto, di andare dall\'altra parte.' }, { s: 'Zeno', t: 'Arin. <b>Portaci vicino a lui.</b>' }],
    uno: { gilda: 'Permesso. Ho uno strudel. È per te. Era sempre per te.', remo: 'Le lettere arrivano anche tardi. Te lo dice uno che lo sa.', zeno: '«Ciao» è corta. Il resto della frase ce la tengo io, mentre la cerchi.', amalia: 'Si può tenere il posto e sedersi lo stesso. L\'ho imparato martedì.', iris: 'Suono piano. Tu parla sopra.', saverio: 'Se sbagli l\'attacco, guarda me. Dico che sono stato io.', berto: 'Io ho paura dell\'altezza. Tu di che cosa?' },
    parla: [t('Io arrivavo. Lei suonava. Quattro minuti. Poi scendevo.'), t('Trent\'anni, a quattro minuti per volta. Fanno un mese e mezzo. L\'ho calcolato una notte.'), t('Le dicevo «buon turno». Lei rideva e diceva «buona discesa». E io pensavo: domani glielo dico.'), t('Mi mettevo nel mezzo perché lì non si vedeva. Nessuno si accorgeva di niente. Neanche l\'ago.'), t('Le volevo bene. <b>Mirta. Ti volevo bene.</b> Tutti i giorni, quattro minuti al giorno, e anche gli altri.')],
    dritta: [{ s: 'Berto', t: 'Arin. Guarda l\'ago.' }, { s: 'Gilda', t: 'Siamo tutti dalla stessa parte.' }, { s: 'Berto', t: '<b>E sta dritta.</b>' }],
    arriva: [t('Nevica.'), t('Diceva che la neve fa il rumore di quando uno finalmente sta zitto.'), { s: 'Zeno', t: 'Scusate. Devo scendere per primo. Ho preso servizio oggi.' }], suona: [t('…'), t('Due colpi lunghi.'), t('Buona sera, Mirta. Ho fatto tardi.')] },
];
export const INIZIO = ['Si va!', 'Piano che il cavo sente tutto.', 'Ganci via!'];
export const CRISI = ['Tenetevi! Freno io!', 'Ecco. Tutti dalla parte sbagliata.', 'Le corna! Si sono incastrate nella notte!', 'Su, su. Ognuno al suo posto. Con calma.'];
export const PILONE = ['Pilone. Frena e sta\' dritto col peso.', 'Arriva un pilone: niente dondolii.']; export const BOTTA = ['Ahia. L\'ha sentita anche il pilone.', 'Questa la ripago di tasca mia.', 'Un pilone in meno. No, c\'è ancora.']; export const LISCIO = ['Liscio come burro.', 'Il pilone non se n\'è nemmeno accorto.'];
export const VENTO = ['Le bandiere!', 'Arriva! Dall\'altra parte!']; export const GELO = ['Ghiaccio. Ci siamo fermati. La scaletta è a destra.', 'Di nuovo ghiaccio. Lascia dritta la cabina, prima.']; export const ROTTO = ['Si riparte! Scendi, che prendi freddo.', 'Rotto! Che bel rumore.'];
export const OCCUPATO = { s: 'Amalia', t: 'Oh. Mi dispiace. <b>È occupato.</b>' }; export const LEGGERO = ['Guarda l\'ago.', 'Ecco. Sentito? È il cavo che respira.', 'Un po\' è passato a te. Lo so. Grazie.']; export const NOSEDE = 'Lì non c\'è un sedile. Cioè: ci sono io.';
export const FORZA = ['Così! A tempo!', 'Tutti di là! …Tutti di qua!', 'I miei nonni erano matti! Funziona!', 'Ancora! Sale!'];
