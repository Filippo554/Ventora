// Words of A Naso. Tartufo talks the way he thinks: nose first. Nilde talks the way she walks.
export const TA = 'Tartufo', NI = 'Nilde';
const t = (s) => ({ s: TA, t: s }), n = (s) => ({ s: NI, t: s });

export const INCONTRO = [
  t('Alt. Resta lì, sottovento. Sì. Erba tagliata, corda, un po’ di mare. E coraggio, ma poco, messo in tasca. Mi piaci.'),
  t('Io sono Tartufo. Ho tredici anni e vedo quasi solo ombre: il rosso l’ho perso da cucciolo, il resto un po’ alla volta. Ma il naso, quello è nuovo di zecca.'),
  t('Questo è un guanto. Dentro c’è Nilde. Aggiusta ombrelli. Siamo sempre andati in giro in due: io davanti, lei dietro. Un giorno mi sono voltato, e dietro non c’era più.'),
  t('Da allora la cerco. Trovo la pista, corro, corro… e lei è sempre già passata. È vecchia, sai? Mi domando come faccia ad andare così <b>veloce</b>.'),
  t('Il guanto però comincia a sapere di me. Ancora un inverno e non mi ricorderò più chi sto cercando. Mi presti le mani? Il naso ce lo metto io.'),
];
export const ENTRA = ['Annusa il guanto', 'Non adesso'];
export const ANCORA = ['Arancia, ferro, lana. Arancia, ferro, lana. Lo ripeto per non perderla.', 'Il vento è girato. Questo è buono, o forse è solo vento. Andiamo?', 'Stanotte ho sognato che ero fermo. Che sciocchezza. Io non sto mai fermo.'];

// every search: name, line under it, task, opening, one line for every memory, the thing found at the end, and what waits at the end of the wrong trails
export const CERCHE = [
  { nome: 'Il Cortile', sotto: 'naso a terra', compito: 'Tieni {e} per annusare. Le tre note del guanto sono la pista di Nilde: va seguita verso la parte più <b>fresca</b>.',
    apre: [t('Ecco. Tu vedi un cortile. Io vedo una settimana intera di gente che passa.'), t('Nilde è fatta di tre cose: <b>arancia</b>, perché ne ha sempre una in tasca; <b>ferro</b>, le stecche degli ombrelli; e <b>lana</b>. Una sola non basta. Ci vogliono tutte e tre.')],
    ricordi: ['Qui si è chinata. Era la mia ciotola, quella. Quando eravamo in giro dormivamo in questo cortile. Ci ha messo dell’acqua. Chissà per chi.', 'Qui ha guardato a lungo verso la strada. L’odore è più forte dove una persona aspetta. Hai notato?'],
    trova: ['Una buccia d’arancia', 'Tutta in un pezzo solo, a spirale. Nessuno sbuccia le arance così. È lei. È lei!'], falsi: { pane: 'Pane di tre giorni. Ottima pista, ottima davvero. Non è quella giusta, ma prendiamo nota.' } },
  { nome: 'Il Mercato Chiuso', sotto: 'sei piste, una sola è la sua', compito: 'Qui sono passati tutti. Annusa bene: la pista giusta ha <b>tutte e tre</b> le note del guanto.',
    apre: [t('Oh, che baccano. Tu non senti niente? È come se cantassero in cento.'), t('Attenzione ai furbi: c’è chi sa di arancia e di ferro, e non è lei. Chi sa di lana e di arancia, e non è lei.')],
    ricordi: ['Ha chiesto qualcosa al banco del pesce. Si è alzata in punta di piedi, per farsi sentire. L’altro ha scosso la testa.', 'Qui ha lavorato. Un ombrello rotto, una stecca nuova. L’ha appeso e non si è fatta pagare. Ha attaccato un biglietto.'],
    trova: ['Un ombrello aggiustato', 'C’è un biglietto: «Se passa un cane con le orecchie lunghe, ditegli che sono andata di là». Che strano. Chissà che cane cercava.'],
    falsi: { pesce: 'Questo non è Nilde. Questo è un merluzzo. Mi dispiace per tutti e due.', frutta: 'Cassette d’arance, con i chiodi di ferro. Per un momento ci ho creduto.', lana: 'Un materasso. Profuma come un abbraccio, ma non torna a casa nessuno.', gatto: 'Un gatto. Ha detto una cosa che non ripeto.', forno: 'Il forno. Domani alle cinque riapre. Io lo dico e basta.' } },
  { nome: 'Il Guado', sotto: 'l’acqua non ricorda', compito: 'L’acqua cancella le piste. Alza il muso con {q}: il <b>vento</b> porta gli odori anche dall’altra riva.',
    apre: [t('L’acqua è maleducata: le racconti una cosa e un momento dopo l’ha già dimenticata.'), t('Quando a terra non c’è più niente, si alza il muso. Il vento sa tutto, basta andargli <b>incontro</b>.')],
    ricordi: ['È entrata nell’acqua con le scarpe. Lei odia bagnarsi le scarpe. Ci doveva tenere molto, ad arrivare di là.', 'Lo scialle steso ad asciugare. L’ha steso, si è seduta, ha aspettato che fosse asciutto. Poi basta, ha aspettato e basta.'],
    trova: ['Uno scialle dimenticato', 'Ancora umido ai bordi. Siamo vicini! La prossima volta corriamo di più.'], falsi: { rane: 'Uno stagno di rane. Mi hanno guardato tutte insieme. Andiamo via piano.' } },
  { nome: 'La Collina del Vento', sotto: 'muso in alto', compito: 'Sulla pietra non resta niente. Solo aria. Tieni {q} e risali il vento, a zig-zag, finché l’odore è forte.',
    apre: [t('Pietra nuda. Qui per terra c’è scritto: niente, niente, niente.'), t('Si fa così: di traverso al vento, finché non arriva qualcosa. Poi dritto incontro. Se lo perdi, di nuovo di traverso.')],
    ricordi: ['Ha bevuto qualcosa di caldo, seduta. Non guardava il panorama. Guardava la strada che aveva già fatto.', 'Qui ha chiamato. Con le mani intorno alla bocca. Il vento andava dall’altra parte, e chi doveva sentire non ha sentito.', 'Ha legato un filo di lana al ramo. Per far vedere da dove viene il vento. Serve solo a uno che viaggia col naso.'],
    trova: ['Un filo di lana annodato', 'Nodo da ombrellaia. Sembra quasi… un segnale. Ma a chi li lascia, i segnali, una che scappa?'], falsi: { carbone: 'Carbone e zuppa di cipolle. Una bella vita. Ma non è la nostra.' } },
  { nome: 'Il Bosco delle Volpi', sotto: 'non fidarti di tutti', compito: 'Le volpi fanno piste finte che girano in tondo. E la <b>puzzola</b> chiude il naso: restale sopravento.',
    apre: [t('Volpi. Le senti? Camminano sulle proprie orme all’indietro, apposta. Gente spiritosa.'), t('E poi c’è lei, la puzzola. Se il vento ti porta quella nuvola verde, per un po’ non sentirai più niente. Io una volta sono stato una settimana senza sapere che ero a casa.')],
    ricordi: ['Ha finito le arance. Qui ha raccolto una mela. Ecco perché la pista cambia: da adesso Nilde è <b>mela</b>, ferro e lana. Le persone cambiano, ma mai tutte insieme.', 'Si è chinata a guardare per terra. C’era un’impronta. Larga così. Di un cane grosso, direi. Un po’ storto sulla sinistra… come me.'],
    trova: ['Un torsolo di mela', 'Il morso è di un’ora. Un’ora! E guarda: metà l’ha lasciata. L’ha messa su una foglia pulita. Come si fa per qualcuno.'], falsi: { volpe: 'Siamo tornati dove eravamo. Da qualche parte una volpe sta ridendo.', volpe2: 'La pista finisce contro un albero. È salita? No. È una volpe che si vanta.' } },
  { nome: 'La Pioggia', sotto: 'la pista si scioglie', compito: 'La pioggia lava via la pista, dalla parte più vecchia. Corri! Sotto i <b>ripari</b> resta asciutta.',
    apre: [t('Piove. No. No no no. Con la pioggia se ne va tutto.'), t('Corri quando sai dove andare, annusa quando non lo sai. Sotto gli alberi grandi resta scritto qualcosa.')],
    ricordi: ['Qui ha aperto un ombrello. Uno solo. E l’ha tenuto spostato di lato, guarda: metà pioggia se l’è presa lei. Sotto l’altra metà non c’era nessuno.', 'Si è riparata qui. Ha contato i tuoni. Me li contava sempre, quando ero piccolo e avevo paura. A chi li contava?'],
    trova: ['Un ombrello piantato a terra', 'Aperto, sopra una cuccia di foglie asciutte. Larga così. Della mia misura. Oh.'], falsi: {} },
  { nome: 'La Neve', sotto: 'sotto c’è ancora tutto', compito: 'La neve copre, non cancella. Con {q} senti da dove viene il filo d’odore; dove è più forte, scava con {s}.',
    apre: [t('La neve mi piace. Tiene tutto al fresco. Sotto, è ancora ieri.'), t('Non sento più le zampe, ma quelle non servono. Se ti fermi un attimo mi appoggio. Solo un attimo.')],
    ricordi: ['Camminava piano. Più piano di così non si può. Ma guarda la pista, Arin: non si ferma. Non si ferma mai.', 'Qui ha acceso la lanterna e l’ha alzata. Non per vedere. Per farsi vedere.', 'Qui è caduta. E qui si è rialzata. Ha lasciato giù due ombrelli, per andare più leggera. Gli ombrelli, Arin. Nilde. Ha lasciato giù gli ombrelli.'],
    trova: ['Una lanterna tiepida', 'È ancora tiepida. È ancora <b>tiepida</b>! Via, di corsa, stavolta la prendiamo!'], falsi: {} },
  { nome: 'Il Giro Tondo', sotto: 'non è mai stata così vicina', compito: 'È qui. È proprio qui davanti. Segui la pista.',
    apre: [t('Dieci minuti. Ha dieci minuti di vantaggio. Una tartaruga, Arin! Con dieci minuti di vantaggio!'), t('Adesso non ci scappa più. Corri!')],
    ricordi: ['Si è seduta a riprendere fiato. Ogni cento passi si siede. E allora com’è che è sempre davanti?', 'Qui c’è la sua mano, a terra. Ha toccato un’impronta. Era fresca. Era fresca, e larga, e storta sulla sinistra.', 'C’è un’altra pista, sotto la sua. Arriva <b>prima</b>. Pelo bagnato, tè, un guanto vecchio. Arin. Quello sono io.'],
    trova: ['', ''], falsi: {} },
];
// while going round and round
export const GIRO = ['Cinque minuti! Più forte!', 'Quattro minuti. Le stiamo addosso. Perché non la vedo?', 'Un’altra pista, insieme alla sua. Qualcun altro la sta seguendo!', 'Tre minuti. Sempre tre minuti. Io corro, e sono sempre tre minuti.', 'Se corriamo, corre. Se rallentiamo… non so. Non ho mai rallentato.'];
export const PRESTO = 'Fermarsi? Adesso? La pista è calda!';
export const SEDUTO = [t('Arin. Aspetta. Ferma tutto.'), t('Lei non scappa. Lei <b>segue</b>. Segue me. Da sempre. E io che corro per raggiungerla…'), t('Ogni volta che la fiutavo mi mettevo a correre. E lei, dietro, che doveva ricominciare.'), t('Allora adesso faccio una cosa che non ho mai fatto. Mi siedo.')];
export const ARRIVA = [
  n('Oh. Ma guarda. Ti sei seduto.'),
  t('Nilde.'),
  n('Lo so che sono lenta. Non mi è mai dispiaciuto. È solo che tu, quando mi sentivi arrivare, correvi così contento… <b>dall’altra parte</b>.'),
  t('Credevo fossi davanti.'),
  n('Tartufo. In tutta la vita, quando mai sono stata davanti?'),
  t('…Sai ancora di arancia.'),
  n('E tu sai di cane bagnato. Spostati un po’. Ci sediamo in tre.'),
];
export const FUORI = [n('Adesso facciamo così: lui fa dieci passi, poi si siede, e io arrivo. È un bel modo di viaggiare. Si vedono un sacco di cose, mentre si aspetta.'), t('Undici passi.'), n('Dieci.')];
export const DONO = [n('Vieni qui, che prendo le misure a occhio. Questa tela era del mio ombrello più grande. Ci abbiamo dormito sotto in due per anni.'), n('Adesso è un <b>mantello</b>. Tiene l’acqua, e se lo annusi bene ci siamo dentro tutti e due. Così non ci perdi.'), t('Arancia, ferro, lana e cane. Quattro note. È completo.')];
export const POI = [n('Ho aggiustato quattro ombrelli e lui ne ha riportati cinque. Non faccio domande.'), t('Lo sai che odore ha stare fermi? Io non lo sapevo. Sa di erba. Era lì da sempre.'), n('Se vuoi rifare la strada, lui viene volentieri. Io aspetto qui. Sono brava, ad aspettare. Più di lui.'), t('Oggi ho rivisto il giallo. Era un’arancia. Forse l’ho solo annusato.')];
export const STELLE = n('Conosci ogni passo che ho fatto, ormai. Anche quelli che avevo dimenticato io. Grazie di averli raccolti.');
// what he says when the nose is shut, when nothing is there, when one digs in the wrong place
export const CHIUSO = ['Ah! La puzzola! Non sento più niente!', 'Di nuovo! Il naso! È come se avessero spento il mondo!'];
export const VUOTO = ['Solo terra.', 'Un sasso. Molto sasso.', 'Qui no. Ma che bella buca.'];
