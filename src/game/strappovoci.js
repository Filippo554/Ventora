// What a tailorbird says about the sky. Punto sews; Virgola, who is a comma, was fetching the thread when it tore.
const P = (t) => ({ s: 'Punto', t }), W = (t) => ({ s: 'Virgola', t });
export const VOCI = {
  incontro: [
    P('Ferma tutto! Non guardare in su. Ecco, hai guardato in su.'),
    P('Sì. Il cielo è strappato. Di notte non si nota, di giorno si nota parecchio.'),
    P('Mi chiamo Punto. Sono un uccello sarto: cucio foglie, nidi, una volta un ombrello. Un cielo mai.'),
    P('L\'ago ce l\'ho: è un aquilone. Il filo ce l\'ho: è luce dell\'alba, un rocchetto per volta. Mi mancano due braccia per tenerlo.'),
    P('Le tue vanno benissimo. Vieni?')],
  entra: ['Ricuciamolo', 'Un\'altra volta'],
  ancora: ['Un cielo strappato fa corrente. Non senti che spiffero?', 'Ho contato i punti che mancano. Poi li ho ricontati. Sono sempre quelli.'],
  poi: ['Virgola dice che parlo troppo poco. Io metto il punto, e lei ricomincia la frase.', 'Ogni giorno il cielo si scuce un pochino da qualche parte. È normale: lo usano tutti.', 'Stanotte la luna era abbottonata storta. L\'ha raddrizzata Virgola.'],
  stelle: 'Ventuno stelle! Nemmeno un filo sprecato. Adesso sul tuo mantello ci metto la mia firma: un punto.',
  prima: {
    primo: [P('Cominciamo da quello piccolo. Vedi gli anelli di luce sui bordi? Sono le asole. L\'aquilone ci passa dentro, e il filo lo segue.'), P('La regola è una sola: un punto <b>di qua</b> e uno <b>di là</b>. Se cuci due volte lo stesso bordo, hai solo ricamato.'), P('E il filo è contato. I sarti bravi non fanno i punti più belli. Fanno la <b>strada più corta</b>.')],
    falce: [P('Questo è a forma di falce. C\'è anche un po\' di vento, a mezza altezza: l\'aquilone lo sente prima di te.'), P('Dentro hai visto? È notte. Dall\'altra parte è sempre notte. Io cerco di non guardare.')],
    gemelli: [P('Due strappi vicini. Se ne cominci uno, lo finisci: il filo si taglia solo quando il punto è chiuso.')],
    ipsilon: [P('Tre bordi! Gli anelli dello stesso colore stanno sullo stesso bordo. Il giallo non va col giallo. Il resto è libertà.')],
    rondini: [P('Attenzione: rondini-forbice. Non sono cattive, tagliano per abitudine. Ma tagliano solo il filo <b>lento</b>.'), P('Quando si avvicinano, <b>tira</b>. Sul filo teso rimbalzano, e ci restano male.')],
    temporale: [P('Viene dal temporale, questo. Lo strappo più grande, e le nuvole sono ancora arrabbiate. Se le tocchi, l\'aquilone va giù.'), P('E poi... niente. Cuciamo. È l\'ultimo grande. Poi il cielo è chiuso.')],
    asola: [P('Resta questo. Basterebbero dodici punti. Li so fare a occhi chiusi.'), P('Ma se lo chiudo, resta chiuso. E lei resta di là.'), P('Aspetta. Fammi pensare da sarto. Un buco nella stoffa è uno strappo. Ma un buco <b>cucito bene tutto intorno</b>...'), P('... ha un altro nome. Si chiama <b>asola</b>. Giragli intorno, Arin! Qui l\'ordine dei bordi non conta: conta non lasciarne fuori nessuno.')],
  },
  dopo: {
    primo: [P('Chiuso! Senti? Non c\'è più lo spiffero.'), P('Ne restano altri cinque o sei. Io li conto sempre per difetto, così mi viene il coraggio.')],
    falce: [P('Bel lavoro. Solo che mentre cucivi, dall\'altra parte si è mosso qualcosa.'), P('Sarà stata una stella. Le stelle si muovono. Pochissimo.')],
    gemelli: [P('L\'hai visto anche tu? C\'era un aquilone. Blu. Dall\'altra parte.'), P('Qualcuno cuce da là. Con punti piccoli, un po\' storti, che curvano sempre alla fine.')],
    ipsilon: [P('Quei punti li conosco. Curvano alla fine perché lei ha fretta di cominciare il prossimo.'), P('È mia sorella. Virgola.')],
    rondini: [P('Il giorno dello strappo era andata a prendere il filo. Il filo buono si trova dalla parte della notte.'), P('Ha detto: «Torno subito,». Con la virgola. Lei le frasi non le finisce mai.')],
    temporale: [P('Ecco. Sei strappi, sei cuciture. E ogni volta che ne chiudo uno, c\'è una finestra in meno.'), P('Lei lo sa, e cuce lo stesso. Da là il cielo strappato fa entrare troppa luce: non dorme più nessuno.'), P('Stiamo lavorando bene insieme. È questo il guaio.')],
  },
  bottone: [P('È un\'asola! Una bellissima asola! Adesso ci vuole un bottone.'), P('Grande. Tondo. Con un po\' di luce, se è possibile.'), P('... Arin. Guarda in alto a destra.')],
  arriva: [W('Ciao, Punto,'), P('Ciao, Virgola.'), W('ho trovato il filo, ci ho messo un po\', c\'era un cielo in mezzo,'), P('Lo so. L\'ho cucito io.'), W('anch\'io, da dietro, si vede che i tuoi punti sono dritti, mi facevano compagnia,'), P('I tuoi sono storti.'), P('Li avrei riconosciuti dappertutto.')],
  fine: [W('e adesso, quando voglio passare, sbottono la luna,'), P('E poi la riabbottoni.'), W('e poi la riabbottono,'), P('Ecco. Questa frase la finisco io.')],
  dono: [P('Con i ritagli di un cielo non si butta via niente. Te li ho cuciti insieme.'), W('le maniche le ho fatte io, cioè, non ha le maniche, però le ho fatte io,'), P('È un mantello. Davanti è giorno e dietro è notte. Punto.'), W('e virgola,')],
  oggi: [P('Il cielo di oggi si è scucito qui. Capita. Lo usano tutti, e nessuno lo piega.')],
  bravo: ['Bel punto!', 'Dritto come una riga.', 'Questo tiene.', 'Pulito!', 'Neanche si vede.', 'Così si fa.'],
};
