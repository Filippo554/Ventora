// What is said around a letter with no name on it. Eight people carried it, each looking for whoever it was for.
const G = (t) => ({ s: 'Grinza', t }), L = (t) => ({ s: 'Lena', t }), P = (s, t) => ({ s, t });
export const PAROLE = ['porta', 'la', 'grazie', 'è', 'lettera', 'chi', 'per', 'questa']; // the word hidden on each sheet
export const FRASE = [['Questa', 7], ['lettera', 4], ['è', 3], ['per', 6], ['chi', 5], ['la', 1], ['porta.', 0], ['Grazie.', 2]];
export const VOCI = {
  incontro: [
    L('Arin! Ti ricordi la lettera senza indirizzo? Quella che mi ha dato chi portava la posta prima di me.'),
    L('Stanotte si è aperta. Per conto suo. Dentro c\'erano sette fogli disegnati, e la busta si è alzata in piedi e mi ha augurato buonasera.'),
    G('Buonasera. Sono la busta. Mi hanno piegata a volpe tanto tempo fa, per fare compagnia ai fogli.'),
    G('Mi chiamo Grinza. Per via di questa, sull\'orecchio. E di quella. E di tutte le altre.'),
    L('Io i fogli non li so leggere. Le strade si interrompono, e i francobolli stanno dove non si arriva.'),
    G('Perché li guarda aperti. Sono fogli da piegare. Vieni a vedere? Bisogna farsi alti quattro dita, ma passa subito.')],
  entra: ['Andiamo', 'Un\'altra volta'],
  ancora: ['I fogli sono ancora sullo scrittoio. La candela la tengo accesa io.', 'Grinza dice che la carta, di notte, è più morbida. Io le credo.'],
  poi: ['Ogni mattina sullo scrittoio trovo un foglio nuovo. Non chiedo chi lo mette. Certe cose si consegnano e basta.', 'Grinza sta sulla buca delle lettere. La gente le scrive i saluti sulla coda.', 'Oggi ho consegnato undici lettere, e a undici persone ho chiesto come stavano. Ci metto il doppio. È il doppio più bello.'],
  stelle: 'Ventiquattro stelle! Vanni ci ha messo quarant\'anni, a fare tutte quelle strade. Arin, un paio di sere.',
  prima: {
    vanni: [G('Il primo foglio è di Vanni, che portava la posta a piedi. Si parte dal timbro e si arriva al francobollo.'), G('Solo che il francobollo non si vede: è sul retro. I fogli hanno due facce, come le giornate. Una chiara e una scura.'), G('Mettilo <b>in controluce</b>, così si vede cosa c\'è dietro. Poi prendi un bordo, e piega.')],
    berta: [G('Il foglio di Berta. Lei aveva un mulo, e il mulo aveva delle opinioni.'), G('Una piega si può anche <b>disfare</b>. La carta se la ricorda, ma non porta rancore.')],
    ilario: [G('Ilario. Questo si piega anche dall\'alto e dal basso. Era un uomo che guardava sempre da tutte le parti, per via dei cani.')],
    tecla: [G('Il foglio di Tecla si prende solo per gli <b>angoli</b>. Io adoro gli angoli. Sono fatta quasi tutta di angoli.')],
    nilo: [G('Nilo correva sempre, e la ceralacca gli colava dappertutto. Dove c\'è una goccia, il foglio è <b>incollato</b>: non si alza e non si copre.')],
    agnese: [G('Agnese si perdeva. Ogni giorno. Su questo foglio ha disegnato tutte le strade, anche quelle sbagliate. Soprattutto quelle.')],
    duilio: [G('L\'ultimo dei sette. Duilio, che ha dato la borsa a Lena. La carta è più nuova. La mano tremava un po\' di più.')],
    lena: [G('I sette fogli sono finiti. Ma nella busta ce n\'era un ottavo, bianco.'), L('L\'ho disegnato io, stanotte. Non so disegnare, scusatemi. I mari sono venuti tutti a righe.'), G('Le righe vanno benissimo. Io di righe me ne intendo.')],
  },
  dopo: {
    vanni: [P('Vanni', 'Me l\'ha messa in mano una bambina, a un cancello. Ha detto qualcosa, ma tirava vento, e io avevo altre nove case.'), P('Vanni', 'Sopra non c\'era nessun nome. Allora l\'ho portata a tutti. Nessuno la voleva, ma mi facevano entrare.')],
    berta: [P('Berta', 'Il mulo si fermava dove voleva lui. Per colpa sua ho conosciuto metà della valle.'), P('Berta', 'La lettera la tenevo in cima al sacco, così prendeva il sole. Dicevo: oggi la trovo, la persona giusta. Lo dicevo tutti i giorni.')],
    ilario: [P('Ilario', 'Avevo paura dei cani. Di tutti. Soprattutto di quelli piccoli.'), P('Ilario', 'Poi uno mi ha seguito fino a casa, e non è più andato via. La lettera l\'ha annusata per bene. Non era neanche sua.')],
    tecla: [P('Tecla', 'Io le lettere le leggevo da fuori. Dal peso, dalla calligrafia, da quanto era storto il francobollo.'), P('Tecla', 'Questa pesa come una cosa che qualcuno voleva dire da tanto.')],
    nilo: [P('Nilo', 'Il più veloce di tutti! L\'intera valle in una mattina! E a mezzogiorno ero a casa, e non sapevo cosa farci.'), P('Nilo', 'Allora ho cominciato ad andare piano. Con una lettera senza nome in mano, la gente ti parla volentieri.')],
    agnese: [P('Agnese', 'Mi perdevo sempre. Arrivavo, eh. Ma da un\'altra parte.'), P('Agnese', 'E da quell\'altra parte, di solito, c\'era qualcuno che non riceveva posta da anni.')],
    duilio: [P('Duilio', 'A Lena ho detto: questa non si apre, si consegna a chi la aspetta. L\'ho detto con la voce grossa.'), P('Duilio', 'Non era una regola. È che in trent\'anni non avevo capito di chi fosse, e mi vergognavo.')],
    lena: [P('Lena', 'È la strada che faccio la sera, per tornare a casa. Non l\'avevo mai vista tutta intera.'), P('Lena', 'Porto le parole degli altri dalla mattina alla sera. Le mie non sapevo bene a chi mandarle.')],
  },
  fine: [
    G('Ecco. I fogli sono finiti. Resto io.'),
    G('Ho qualcosa di scritto dentro. Lo so da sempre: quando piove, tira. Ma per leggerlo bisogna aprirmi, e una volpe aperta è solo una busta.'),
    G('Se serve, va bene. Davvero. Essere aperta sarebbe il mio mestiere.')],
  scelta: ['Apriamola, piano', 'Mettiamola davanti alla candela'],
  no: [L('No. Aspetta. Niente si apre, se ha paura. Ci sarà un altro modo.'), G('Non ho paura. Mi tremano solo le pieghe.')],
  luce: [G('In controluce! Come i fogli. Certo. Sono carta anch\'io. Me lo dimentico sempre.'), G('Dimmi cosa c\'è scritto. Io non mi vedo.')],
  letta: [L('«A chi la porta».'), L('...'), L('Ma la porto io.'), G('La bambina al cancello. Tirava vento. Aveva detto: «È per te».'), L('Vanni. Berta. Ilario. Tecla. Nilo. Agnese. Duilio. L\'hanno portata per tutta la vita, e cercavano qualcuno a cui darla.'), L('E dentro? Dentro cosa dice?')],
  parole: [G('È sparsa sui fogli, una parola per ciascuno. Mettiamole in fila.')],
  ultima: [G('«Grazie». Tutto qui. Era una lettera corta.'), L('È la prima che ricevo.')],
  dono: [
    L('Ho rimesso la lettera nella borsa. Il giorno che la borsa la darò a qualcuno, sarà sua. E gliela consegno come si deve: senza vento.'),
    G('Io resto qui, alla buca. Adesso so cosa c\'è scritto dentro, e quando piove non tira più.'),
    L('Questo mantello era di Vanni. C\'è ancora il segno della tracolla. Ha fatto più strada di noi due insieme, è ora che ne faccia dell\'altra.')],
  oggi: [G('Il foglio di oggi! Lo trovo ogni mattina sullo scrittoio, e domani sarà un altro.')],
  caso: [G('Questo era in fondo alla borsa. Non so di chi sia. Proviamo?')],
  brava: ['Che bella piega!', 'Ecco, così. Dritta dritta.', 'Questa l\'ho sentita fin nella coda.', 'Carta contenta.', 'Piega numero... no, le pieghe non si contano. Cioè, sì.'],
};
