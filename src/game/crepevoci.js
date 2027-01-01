// What Mastro Coccio says, who was a jar once, and knows what one can do with the pieces.
const P = 'Mastro Coccio', z = (t) => ({ s: P, t });
export const VOCI = {
  incontro: [z('Occhio a dove metti i… no, niente. Tanto qui è già tutto rotto.'), z('Sono <b>Mastro Coccio</b>. Una volta ero una giara. Poi ci fu uno scaffale. E poi ci fu un <b>pavimento</b>.'), z('Qualcuno mi ha rimesso insieme con i pezzi che c\'erano. Certi erano miei, certi no. In mezzo, l\'<b>oro</b>.'), z('Adesso i vasi li faccio io. Cioè: li farei. Ho le braccia di tazzina, sull\'argilla si sfilano.'), z('Tu le mani ce le hai. E fuori c\'è la <b>fila</b>.')],
  entra: ['Mi siedo al tornio', 'Un\'altra volta'],
  prima: {
    ciotola: [z('La prima la vuole <b>Nocciola</b>. Non ha detto niente: ha posato il muso sul banco. Bassa e larga, allora. Che ci entri il muso.'), z('L\'argilla gira. Tu la <b>stringi</b>, e lei sale. La <b>apri</b>, e lei si siede. Non serve forza. Serve <b>restare lì</b>.'), z('E color miele. Come lei.')],
    tazza: [z('Questa è per <b>Orla</b>. Una tazza da tenere con due mani. Con una sola, dice, è soltanto <b>bere</b>.'), z('Ci vuole una riga <b>cobalto</b>, vicino al bordo, tutta intorno. Appoggi il pennello, lo tieni lì, e il giro lo fa il tornio.')],
    fiore: [z('<b>Marta</b> vuole un vaso per un fiore solo. Un papavero.'), z('Il collo stretto, sennò il fiore si siede. E di colore mettine poco: lascia vedere la <b>terra</b>. Il rosso, appena un tocco.')],
    giara: [z('Una giara per <b>Bruno</b>. Panciuta. Gli ho chiesto per metterci cosa, e ha risposto: <b>dentro</b>.'), z('Verde rame, abbondante. Più è grossa e più trema. Se vedi che balla, togli le mani. Non è una <b>resa</b>, è un respiro.')],
    piatto: [z('<b>Brando</b> vuole un piatto che non balli. Lui batte il martello, e i piatti degli altri scappano dal tavolo.'), z('Un piatto è terra che ha voglia di cadere. Vai verso fuori <b>piano</b>, e poi ancora più piano. Rosso e nero, ha detto. Come il lavoro.')],
    pancia: [z('<b>Pia</b> ha portato un disegno. È un vaso con la pancia in alto. Le ho detto che la pancia sta in basso. Ha detto: <b>la mia no</b>.'), z('E vuole tutti i colori. Tutti e sei. Con chi porta i disegni non si discute.')],
    vento: [z('<b>Nadira</b> vuole una bottiglia per metterci il vento del deserto. Alta, e stretta due volte.'), z('Quattro righe almeno, una sopra l\'altra, come le dune.'), z('Una cosa. Quelle così sottili, nel forno, a volte fanno <b>crac</b>. Non farci caso. Anzi, no: <b>facci caso</b>.')],
    pezzo: [z('La fila è finita. Restiamo noi.'), z('Ti devo chiedere una cosa, e non è per il tavolo di nessuno.'), z('Qui davanti mi manca un <b>pezzo</b>. Si è perso quel giorno, sotto chissà quale armadio. La sera ci passa l\'aria.'), z('Fammi un vaso. Come lo vuoi tu. Stavolta il disegno non c\'è.')],
    libera: [z('Nessuno ha chiesto niente. Di solito sono i vasi <b>migliori</b>.'), z('Quello che fai resta sullo scaffale. Se un giorno cade, sappiamo cosa farne.')],
  },
  crepa: [z('…Ecco. Crepa.'), z('No, no. Dove vai? Non si butta. <b>Cosa</b> si butta?'), z('Prendi l\'<b>oro</b>. Passalo dove si è aperta. Non per nasconderla. Per farla <b>vedere</b>.')],
  dopo: {
    ciotola: [z('Ci ha messo dentro il muso. Poi una zampa. Poi ci ha dormito. Direi che va <b>bene</b>.')],
    tazza: [z('Orla l\'ha presa con due mani e per un minuto intero non ha detto niente. Da Orla, è un <b>applauso</b>.')],
    fiore: [z('Marta ci ha messo il papavero. Adesso sembra che il fiore sia cresciuto <b>per</b> il vaso.')],
    giara: [z('Bruno l\'ha riempita. Non so di cosa. Ha chiuso il coperchio molto in fretta.')],
    piatto: [z('Brando ha dato una martellata di prova. Il piatto è rimasto dov\'era. <b>Brando</b> no: ha fatto un salto di gioia.')],
    pancia: [z('Pia l\'ha messo accanto al disegno. Ha detto che il disegno era <b>sbagliato</b>. Il vaso no.')],
    vento: [z('Nadira ha messo l\'orecchio sul collo. Dice che dalla parte della crepa il vento suona <b>meglio</b>.')],
  },
  finale: [z('È bello. È proprio bello.'), z('Sai perché ti ho chiesto un vaso, e non un pezzo? Perché un pezzo da solo non sa cos\'è. Prima deve essere stato <b>intero</b>.'), z('Posso?'), z('…'), z('Fa sempre un certo rumore.'), z('Questo. No. <b>Questo</b>.'), z('Non è della mia terra. Non è del mio colore. Non è nemmeno della mia misura.'), z('Però <b>tiene</b>.'), z('Gli altri li mettiamo nella scatola. Un giorno qualcuno cadrà da uno scaffale. E noi ci faremo trovare <b>qui</b>.')],
  posso: ['Sì. Lascialo andare', 'Aspetta…'], aspetta: [z('Sì. Guardalo ancora un momento. Non c\'è fretta: il pavimento non <b>scappa</b>.')],
  dono: [z('Senti, questa era in fondo al forno. Non so chi l\'abbia cotta. Forse il forno, da solo, di notte.'), z('È un <b>cuore</b>. Ha una crepa anche lui. Quelli buoni ce l\'hanno.')],
  ancora: ['La fila c\'è ancora. Educata, ma c\'è.', 'L\'argilla è umida. Se aspettiamo, diventa <b>filosofia</b>.'], poi: ['Adesso la sera non passa più l\'aria. Passa solo chi vuole un <b>vaso</b>.', 'Lo tocco ogni tanto, il pezzo. È quello che scalda di più.', 'Le tue mani sono ancora sporche di terra. Tienile così: è un buon <b>documento</b>.'], stelle: 'Tutte e ventuno. Le ho incollate sul soffitto. Con l\'<b>oro</b>, naturalmente.',
  cede: ['Si è seduta. Succede alle <b>migliori</b>. Ricomincia da lì.', 'È caduta. L\'argilla non si offende: si <b>rialza</b>.', 'Troppo sottile. La terra ha detto <b>basta</b>. Ascoltala.'],
};
