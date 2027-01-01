// What Centina says. She counts out loud, because if she stops counting she trips.
export const CE = 'Centina';
export const VOCI = {
  incontro: [
    { s: '', t: 'Nel prato c\'è uno stivale grande come una casa. Ha una porta, due finestre e un comignolo. Da dentro viene un rumore di tacchi, tanti, e poi un tonfo.' },
    { s: CE, t: 'Novantasette, novantotto, novantanove… no. Ricomincio. Uno, due… ah. Un cliente. Con due piedi soltanto! Ma come fai a non annoiarti?' },
    { s: CE, t: 'Centina. Scarpe, risuolature e danza. Soprattutto danza. Ho cento piedi e li so muovere tutti. Ma non ho mai ballato. Non davvero. Non con tutti.' },
    { s: CE, t: 'Mi faccio le scarpe da sola, una alla volta. Quando allaccio la centesima, la prima si è già consumata. È matematica. È una matematica cattiva.' },
    { s: CE, t: 'E le scarpe che tolgo non stanno ferme. Ogni scarpa ricorda il posto dove ha camminato. La metto nella scatola, e nella scatola cresce quel posto.' },
    { s: CE, t: 'Per riprenderla bisogna entrare lì e fare una cosa. Una sola, piccola, ma subito. Io arrivo sempre tardi: ho troppi piedi da mettere d\'accordo. Tu ne hai due.' },
  ],
  entra: ['Apriamo le scatole', 'Non adesso'],
  ancora: ['Le ho lucidate tutte, mentre aspettavo. Anche quelle che non ho.', 'Ho provato ad aprirne una senza di te. Mi ha chiesto di scegliere un piede. Uno! Ci ho pensato fino a cena.', 'Scarpe che mancano: le conto ogni mattina. Poi inciampo, e riconto.'],
  poi: ['Il tuo stivale tiene il tempo meglio di tutti gli altri novantanove. Non dirglielo.', 'Ieri notte ho ballato fino alle quattro. I vicini non si sono lamentati. I vicini sono una talpa.', 'Adesso quando una si consuma, pazienza. Ho imparato che si balla anche con novantanove. Viene solo un po\' zoppo, che è un ritmo anche quello.'],
  stelle: 'Trenta fiocchi su trenta. Nessun laccio strappato, in tutta la bottega. Io una cosa così l\'avevo vista solo nei disegni.',
  dono: [
    { s: CE, t: 'Ecco. Il tuo stivale l\'ho risuolato, lucidato, e gli ho insegnato due passi. È tornato da te, ma credo che passerà a trovarmi.' },
    { s: CE, t: 'E questo è velluto del sipario. Mi avanzava da quando il teatro l\'ho fatto in una scatola. Sulle spalle balla da solo. Tu lascialo fare.' },
  ],
  // the first time a shelf is opened
  ripiano: [
    [{ s: CE, t: 'Primo scaffale: la casa. Scarpe che non sono mai uscite. Ti dico una parola sola, e tu fai quella cosa. Non pensarci: pensarci è il mio mestiere.' }, { s: CE, t: 'Hai quattro lacci. Ogni volta che va storta, se ne strappa uno. La scatola però torna in fondo alla fila: le scarpe sono pazienti.' }],
    [{ s: CE, t: 'La cucina. Queste hanno le suole unte, quindi occhio. Una sa ancora di frittelle. L\'ho tenuta apposta.' }],
    [{ s: CE, t: 'Il giardino! Quando cammino sul prato io, il prato se ne accorge. Chiedi a lui.' }],
    [{ s: CE, t: 'Queste sono state al mare. Sono piene di sabbia da undici anni, e ogni tanto una fa il rumore delle onde. Solo la sinistra.' }],
    [{ s: CE, t: 'La fiera. Ho pagato cento biglietti, uno per piede. Nessuno mi aveva detto che non serviva.' }],
    [{ s: CE, t: 'Scarpe da notte. Camminano piano, per non svegliare le altre. Parla piano anche tu. Anzi no, tu non parli mai. Perfetto.' }],
    [{ s: CE, t: 'In città ci sono andata una volta. Ho attraversato la strada. Ci ho messo un pomeriggio, e hanno aspettato tutti.' }],
    [{ s: CE, t: 'E queste non hanno mai toccato terra. Non chiedermi come si sono consumate. Ci penso da anni.' }],
    [{ s: CE, t: 'Queste non sono mie. Me le hanno lasciate certi clienti della valle. Uno aveva gli zoccoli, uno era un drago. Forse li conosci.' }],
    [{ s: CE, t: 'L\'ultimo scaffale. Scarpe da ballo. Le ho fatte per prime, e non le ho mai messe. Dicevo: quando le avrò tutte. Dicevo.' }],
  ],
  bene: ['Presa!', 'Questa è mia!', 'Piede al caldo!', 'Che passo!', 'Ecco fatto!', 'Calza a pennello!', 'Un\'altra!', 'Oh, questa la adoravo!', 'Stringe un po\'. Fa niente!', 'Tac!'],
  male: ['Strap!', 'Un laccio in meno!', 'Ahi, il mignolo!', 'Torna in fila, tu!', 'Pazienza. Ne ho altri novantanove.', 'Ci ho messo il piede sbagliato io.', 'Quasi! Quasi non è un numero, però.'],
  svelta: ['Più svelta!', 'Cambio passo!', 'E uno, e due, e via!'], grossa: 'Questa è grande!',
  rotto: ['Lacci finiti. Succede. Le scarpe già prese restano ai piedi, e quelle che mancano non scappano: non hanno chi le porti.', 'Finiti i lacci! Ne intreccio altri quattro. È una cosa che so fare senza guardare.'],
  pieno: [
    'Dieci piedi vestiti. Senti? Fanno già un rumore diverso.', 'Venti. Ora metà della cucina la posso attraversare senza scivolare.', 'Trenta! Con trenta si fa una quadriglia. Con me stessa.', 'Quaranta. Hanno smesso di litigare, i piedi. È la prima volta.', 'Cinquanta. Metà di me è pronta. L\'altra metà è gelosa.',
    'Sessanta. Stanotte le tengo su. Non dirlo ai dottori.', 'Settanta. Non sono mai arrivata a settanta senza perdere la prima. È ancora lì, l\'hai vista?', 'Ottanta. Non respiro. Non guardarmi mentre non respiro.', 'Novanta. La prima scarpa ha un filo che tira. Non è niente. È solo un filo.', '',
  ],
  cento: [
    { s: CE, t: 'Novantanove. E… cento. Cento. Le ho tutte. Le ho tutte addosso, nello stesso momento. Aspetta. Non mi muovo.', o: 'lei' },
    { s: '', t: 'Si sente un rumore piccolo, di cuoio vecchio. La prima scarpa, quella del piede numero uno, si apre in punta.', o: 'buco' },
    { s: CE, t: 'Ah. Eccola. Puntuale.', o: 'buco' },
    { s: CE, t: 'No, no, va bene così. È matematica, te l\'avevo detto. Novantanove è un bel numero. È quasi… è un bel numero.', o: 'lei' },
  ],
  scelta: ['Togliersi uno stivale', 'Togliersi uno stivale, in fretta'],
  stivale: [
    { s: CE, t: 'Ma è tuo. E tu ne hai solo due! Se me ne dai uno… sei a metà. Io, se ne perdo uno, sono al novantanove per cento. Non è giusto. È matematica.', o: 'arin' },
    { s: '', t: 'Arin sta in equilibrio su un piede solo. Con l\'altro, scalzo, batte il tempo sul bancone: tac. Tac. Tac.', o: 'arin' },
    { s: CE, t: '…È largo. È spaiato. È pieno di strada. È perfetto.', o: 'lei' },
    { s: CE, t: 'Allora si balla. Tutti e centouno. Tu sei il centouno: non perdere il conto.', o: 'lei' },
  ],
  dopo: [
    { s: CE, t: 'Hai sentito? Non contavo. Per tutto il tempo. Non ho contato nemmeno una volta.', o: 'lei' },
    { s: CE, t: 'Credevo di dover aspettare di averle tutte. Invece ne mancava una, e me l\'hai data tu. Forse si balla così. Con una scarpa di qualcun altro.', o: 'lei' },
  ],
  fila: [{ s: CE, t: 'La fila senza fine! Le mescolo tutte, sempre più svelte, quattro lacci e basta. Quando si strappa l\'ultimo, si conta. Contare è la parte che mi viene meglio.' }],
  duo: [{ s: CE, t: 'In due! Quattro piedi. Comincia a essere una cosa seria. Una scatola a testa, a turno, e i lacci sono di tutti.' }],
};
