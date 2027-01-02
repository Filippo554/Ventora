// Senza Fili: what is said, on the boards and above them. Pendolo speaks slowly and hangs; Filomena speaks when somebody holds her. Until the last act.
export const PE = 'Pendolo', FI = 'Filomena', LI = 'Livia', BI = 'La bambina', TO = 'I tre topi';
const p = (t) => ({ s: PE, t }), f = (t) => ({ s: FI, t }), l = (t) => ({ s: LI, t }), b = (t) => ({ s: BI, t }), z = (t) => ({ s: TO, t });
export const INCONTRO = [
  p('Buonasera. Lo spettacolo è… stasera. Da nove anni, è stasera.'),
  p('Mi chiamo Pendolo. Faccio il marionettista. Facevo. Uno di quei due.'),
  p('Lei è <b>Filomena</b>. Legno di tiglio, sei fili. Il mio maestro diceva sette, ma il settimo non si vede, e io non l’ho mai trovato.'),
  p('Nove anni fa le mani hanno cominciato a tremarmi. Prima poco, come quando passa un carro. Poi il carro non passava, e tremavano lo stesso.'),
  p('E se trema chi tiene i fili, trema lei. Dall’ultima fila si vede. Dall’ultima fila si vede tutto.'),
  p('Così ho chiuso il sipario e ho appeso un cartello: «Torniamo subito». Era un cartello ottimista.'),
  p('Tu però hai le mani ferme. No, non guardarle adesso, che poi si emozionano.'),
  p('Prendi la <b>croce</b>. Io dico le parole, i topi girano il palco. La storia la sa lei: una marionetta che vuole sapere <b>chi c’è lassù</b>.'),
];
export const ENTRA = ['Prendo la croce', 'Ci penso un momento'];
export const ANCORA = ['Il pubblico è ancora seduto. Qualcuno si è portato la cena.', 'I topi hanno oliato il palco. Anche le scale. Anche me.', 'Filomena ha chiesto di te. Cioè: si è girata dalla tua parte. Con lei vale.'];
export const POI = ['Sai cosa fanno adesso i bambini, quando escono? Tremano apposta. Dicono che così sono vivi il doppio.', 'Ho trovato il settimo filo. Era attaccato a me. Uno cerca sempre in alto.', 'Il cartello l’ho girato. Dietro c’era scritto «Siamo qui». L’avevo scritto io, nove anni fa, e me n’ero dimenticato.', 'Stasera lo spettacolo è stasera. Fa un effetto, dirlo.'];
export const STELLE = 'Ho visto come lavori, lassù. Non un inciampo, non un filo impigliato. Il mio maestro avrebbe detto: «Discreto». Lo disse una volta sola, a un tramonto.';
export const DONO = [
  p('Aspetta. C’è una cosa che non mi serve più, e serviva a nascondermi.'),
  f('È il sipario. Quello vecchio. L’abbiamo cucito in due: lui teneva l’ago e tremava, io tenevo ferma la stoffa. Viene un punto bellissimo.'),
  p('<b>Mantello del sipario</b>. Quando lo apri, comincia qualcosa. È il suo mestiere.'),
];
export const FUORI = [
  p('Senti. Di là battono ancora le mani.'),
  f('Allora torniamo subito.'),
  p('…Stavolta sì.'),
];
// eight acts. apre: before the curtain; voce: what Pendolo tells while it goes [metres, words]; chiude: after the bow
export const ATTI = [
  { nome: 'In piedi', sotto: 'dove una cosa di legno si alza', compito: 'Muovi la croce con {m}. Nei cerchi alza la mano giusta: {l} la sinistra, {r} la destra. Con {s} la sollevi.',
    apre: [p('Questa è la bottega dove è nata. Vera, questa: l’ho copiata dalla mia.'), p('Non la porti tu, fai attenzione: tu porti la <b>croce</b>. Lei viene dietro, coi suoi tempi. Il segreto è aspettarla.'), f('Oh. Mani nuove.'), p('E alla fine, l’<b>inchino</b>. Sempre. Anche se è andata male. Soprattutto.')],
    voce: [[2.5, '«C’era una volta un ciocco di tiglio che si svegliò con i piedi.»'], [6.0, '«Il mondo era pieno di cose basse.»'], [12.5, '«E di cose alte, che luccicavano.»'], [17.6, '«E sopra a tutto, sei fili. E in cima ai fili, chi?»']],
    chiude: [f('È la prima volta in nove anni che mi fanno male i piedi. Che meraviglia.'), p('Hai sentito? Un colpo di tosse. In sala c’è <b>qualcuno</b>.')] },
  { nome: 'Il bosco di compensato', sotto: 'dove i fili vogliono passare anche loro', compito: 'I <b>piedi</b> scavalcano le cose basse, ma i <b>fili</b> no: tronchi e rovi alti bisogna girarli intorno.',
    apre: [p('Il bosco. L’ho dipinto in una notte, con l’unico verde che avevo. Ne avevo tanto.'), p('Ora guarda <b>in alto</b>, non in basso. Lei ci passa dappertutto. Sono i suoi fili che restano presi nei rami.'), f('Da quaggiù sembra sempre colpa mia.')],
    voce: [[3, '«Nel bosco, Filomena chiese agli alberi: chi c’è lassù?»'], [10, '«I rovi risposero per primi. I rovi rispondono sempre per primi.»'], [16.5, '«Gli alberi dissero: noi ci stiamo andando. Ma piano.»'], [22, '«E lei andò avanti, che aveva i piedi e li voleva usare.»']],
    chiude: [f('Un albero mi ha tenuto il filo un momento. Secondo me voleva compagnia.'), p('In terza fila c’è una lepre. Ride <b>prima</b> delle battute. Viene da un’altra epoca, quella lepre.')] },
  { nome: 'Il mare di stoffa', sotto: 'undici onde e due topi per onda', compito: 'Da una barca all’altra, sollevandola con {s}. Il <b>fiato</b> delle braccia finisce: posala, e torna.',
    apre: [p('Il mare è stoffa e compensato. Però bagna. Non chiedermi come: è l’unica cosa che mi è venuta proprio bene.'), z('Issa! …Oh, scusate. Issa, piano.'), p('Le braccia si stancano, a tenerla su. Falla riposare sulle barche. Anche tu.')],
    voce: [[2.6, '«Arrivò dove finiva la terra. Lì qualcuno aveva cucito il mare.»'], [9.8, '«I pesci non sapevano niente di fili. Solo di ami.»'], [15.8, '«Su un’isola grande come un tavolo, Filomena alzò tutte e due le mani.»'], [23.6, '«Nessuno, lassù, le prese. Ma nessuno disse di no.»']],
    chiude: [f('Ho salutato un pesce. Era inchiodato a un bastone. Gli ho detto: anche tu?'), p('Un applauso. Era uno solo, ma lungo.')] },
  { nome: 'Il drago Tre Code', sotto: 'dentro ci sono tre topi, ma non ditelo', compito: 'Solleva {s} sopra il fuoco, scansa la coda. Quando la testa scende, avvicinati, alza la spada con {r} e <b>lasciala cadere</b>.',
    apre: [p('Il drago ha tre code e un cuore solo. Le altre due code sono… in riparazione.'), z('ROAR! …Era giusto? ROAR?'), p('Lei ha la spada nella mano destra. Alzala, e quando la testa è vicina lascia andare il braccio: il colpo lo fa il peso. Tre volte.'), f('Non gli faccio male, vero?'), p('È cartone, Filomena.'), f('Anch’io sono legno.')],
    voce: [[0, '«Il drago faceva la guardia a una scala. La scala andava in su.»']],
    chiude: [z('Siamo stati bravi? Noi eravamo il drago! Tutti e tre! Io ero il mezzo!'), f('Siete stati tremendi.'), z('<i>(Si abbracciano.)</i>'), p('Il pubblico rideva. Filomena, hai sentito? Rideva con la pancia. Saranno già… tanti.')] },
  { nome: 'Il gran valzer', sotto: 'dove si balla con chi c’è', compito: 'A tempo: quando la figura arriva alla riga, falla. {l} {r} le mani, tutte e due insieme, {s} in alto, {g} giù.',
    apre: [p('In cima alla scala, un ballo. Chi c’è lassù? Un ballo. È una risposta anche quella.'), p('Le altre quattro coppie le ho fatte io, negli anni buoni. Loro non sbagliano mai. Guardale bene, però, <b>tra un passo e l’altro</b>.'), f('Si spengono.'), p('…Sì. Si spengono. Un attimo. Poi riprendono.')],
    voce: [[0, '«E l’orchestra, che era un topo con un pettine, attaccò.»']],
    chiude: [f('Ballano meglio di me.'), p('Ballano giusto. È diverso. Ma non ti so dire perché.'), f('Io lo so perché. Te lo dico all’ultimo atto.')] },
  { nome: 'La lanterna', sotto: 'notte, tetti, e un vento che spegne', compito: 'Filomena porta la fiamma. Quando il vento <b>fischia</b>, chinala con {g} e tienila giù finché passa.',
    apre: [p('Abbasso le luci. Da qui in poi il pubblico vede solo quello che illumina lei.'), p('Il vento lo fanno i topi, con un mantice. Prima fischiano, per educazione. Quando li senti, <b>chinala</b>: la fiamma si tiene al riparo col corpo.'), f('E se si spegne?'), p('Ti aspettano al buio. Un pubblico che aspetta al buio è una cosa molto seria.')],
    voce: [[2.6, '«Dal ballo uscì che era notte. Aveva una luce, e la teneva come si tiene un nome.»'], [9, '«Chiese alla prima finestra: chi c’è lassù? Dormivano.»'], [15.5, '«Chiese alle lucciole. Loro dissero: noi, quando ci riesce.»'], [21.5, '«E il vento disse: lassù ci sono io, e non c’è nessun altro.»']],
    chiude: [f('Non è vero, quello che ha detto il vento.'), p('Lo so. L’ho scritto io. L’ho scritto il primo inverno.'), p('…Arin. La sala è <b>piena</b>. Ci sono quelli in piedi. Non guardare giù. Ho guardato giù.')] },
  { nome: 'I fili logori', sotto: 'non era scritto così', compito: 'I fili si stanno spezzando. Con meno fili si fa meno: usa la mano che resta, e afferra i <b>trapezi</b> tenendola alzata.',
    apre: [p('L’ultima scena è una soffitta. Filomena torna a casa e guarda in su. Poi buio, poi applausi. Facile.'), f('Pendolo. Il filo del ginocchio.'), p('Che ha?'), f('Nove anni, ha.')],
    voce: [[2.4, '«Alla fine tornò dove tengono le cose finite.»'], [6.2, 'Il ginocchio! Arin, piano. Non è nel copione. Continua, continua.'], [12.0, 'La mano destra. Va bene. Ne ha un’altra. Ne abbiamo tutti un’altra.'], [14.2, '«E trovò… un trapezio.» Non c’era, un trapezio. Chi ha messo un trapezio? …Grazie, topi.'], [20.6, 'Ne restano tre. Il mio maestro con tre fili faceva piangere i marinai. Coraggio.']],
    chiude: [] },
  { nome: 'Senza fili', sotto: 'ultimo atto', compito: 'Nessuna croce. Portala sulle mani della sala con {m}, e alza le sue per prendere le luci. Fino all’<b>ultima fila</b>.',
    apre: [b('Mamma! Perché la bambola respira?'), p('Non respira. Sono io, che… scusate. Sono le mie mani. Tremano.'), b('No. Le altre erano finte. Lei <b>respira</b>.'), p('…'), f('Era questo, Pendolo. Quello che ti volevo dire all’ultimo atto.'), f('Le altre, tra un gesto e l’altro, sono legno. Io in mezzo ai gesti ci sono sempre stata. Nove anni che cerchi il settimo filo, e ce l’avevi nelle dita.'), p('Filomena. Tu non hai più fili. Come fai a parlare?'), f('Come fai tu a stare in piedi?'), p('…Arin. Apri la platea. La portiamo noi.')],
    voce: [[3, '«Allora scese dal palco. Nessuna marionetta era mai scesa dal palco.»'], [11, '«Chi c’è lassù?, aveva chiesto a tutti. Guardava dalla parte sbagliata.»'], [19, '«Erano sotto. Erano tutti sotto, con le mani aperte.»'], [27, 'Tremo tantissimo, Arin. Non smettere. È bellissimo.'], [34.5, '«C’era ancora un posto. L’ultima fila. Il ventisette.»']],
    chiude: [] },
];
export const CADE = [ // the last three threads, in the silence
  [p('…'), p('Si sono rotti tutti.'), p('Signore e signori, lo spettacolo… Chiudete. Per favore, topi. Chiudete.')],
  [z('No.'), p('Come, no?'), z('Non si alza nessuno. Li abbiamo guardati tutti. <b>Non si alza nessuno</b>.'), p('…Allora scendo.')],
  [p('Ecco. Qui. Piano. Ti tengo io. Non guardate le mani, per cortesia, guardate lei.')],
];
export const ULTIMA = [
  [l('Posto ventisette. Ce l’ho ancora, il biglietto. Avevo sette anni, e sulla porta c’era scritto «Torniamo subito».'), l('Sono passata ogni sabato. Prima coi miei, poi con le amiche, poi senza nessuno. Stasera con lei.'), p('Nove anni. Hai aspettato nove anni in ultima fila.'), l('Diceva «subito». Mi sono fidata.')],
  [b('Posso toccarla?'), f('Posso toccarti io?')],
  [b('Trema!'), p('Sono io, scusa, è colpa delle mie…'), b('È <b>calda</b>.'), f('Chi c’è lassù, chiedevo. Nove atti di legno e compensato per arrivare a dirlo. C’era uno che tremava, e che non mi ha mai lasciata cadere.')],
  [p('Erano otto.'), f('Cosa?'), p('Gli atti. Sono otto.'), f('Il nono è questo.')],
];
export const TOPI_A = ['Ci siamo!', 'Girate, girate!', 'Piano con la luna!'];
export const IMPIGLIA = ['I fili! Torna indietro, liberala, gira intorno.', 'Guarda in alto, non in basso. I rami tengono i fili.', 'Si è presa. Capita. Una volta è rimasta su un martedì intero.'];
export const BAGNATA = ['È stoffa, ma bagna! Su, sollevala.', 'Le scarpe! Le ho laccate a mano!'];
export const SPENTA = ['Buio. Aspetta… ecco, si riaccende.', 'Chinala prima, appena fischia.'];
export const BOTTA = ['Scotta! È stoffa arancione, ma scotta!', 'Su, prima che arrivi: sollevala.'];
export const STANCHE = ['Le braccia! Posala un momento.', 'Anche le tue braccia sono fatte di qualcosa. Riposale.'];
export const MORSO = ['L’ha presa per la gonna! Topi!', 'Di lato, quando mira. Poi vieni dentro.'];
export const BRAVE = ['Oh, questo è venuto bene.', 'In sala hanno fatto «oh». Piccolo, ma l’hanno fatto.', 'Così. Proprio così.'];
