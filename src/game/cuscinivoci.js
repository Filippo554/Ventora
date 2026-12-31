// Everything that gets said in the dovecote, between one pillow and the next.
const z = (t) => ({ s: 'Zia Piumina', t }), q = (s) => (t) => ({ s, t }), sb = q('Sbadiglio'), sp = q('Spillo'), di = q('Ditale'), ro = q('Il Barone Ronfo'), ma = q('Madama Insonnia'), za = q('La Zanzara');
export const VOCI = {
  incontro: [z('Luce accesa, porta aperta, e qualcuno in piedi a quest\'ora. Allora sei nel posto <b>giusto</b>.'), z('Zia Piumina. Di notte apro la colombaia a chi non riesce a dormire. Si fa a <b>cuscinate</b>. La regola è una sola: chi perde, <b>dorme</b>.'), z('Quest\'anno sono in cinque, e non chiudono occhio da settimane. Mi serve un paio di mani che li metta a <b>nanna</b>. Io arbitro.')],
  entra: ['Salgo sul materasso', 'Non adesso'],
  // before: who they are and why they are awake. after: the last words of somebody who is falling asleep
  prima: {
    sbadiglio: [sb('Ero in <b>letargo</b>. Letargo! Fino ad aprile. Poi qualcuno ha starnutito.'), z('A marzo. Da allora sbadiglia e basta. Guarda sempre <b>dove tiene il cuscino</b>: in alto, spostati. Di lato, abbassati.')],
    ricci: [sp('Io sto sopra perché sono il più <b>grande</b>.'), di('Di <b>quattro minuti</b>.'), z('Un pigiama solo, due opinioni. Spillo tira alto, Ditale tira <b>basso</b>. Con quello di sotto, salta.')],
    ronfo: [ro('Barone Ronfo. Russo con tale <b>vigore</b> che mi sveglio da solo. Da nove anni.'), z('Quando si gonfia, mira alla <b>pancia</b>, oppure tieni il cuscino davanti. E se si appisola in piedi, per carità: <b>non toccarlo</b>.')],
    insonnia: [ma('Dormire è così <b>ordinario</b>, tesoro. Io la notte la frequento.'), z('Finge. Con l\'ala, col fianco, con tutto. Ma <b>l\'occhio che si chiude</b> dice sempre da che parte arriva davvero.')],
    zanzara: [z('Signore e colombi. Dall\'angolo buio. Il terrore delle camere da letto. L\'incubo di ogni estate. Imbattuta in <b>tutte</b> le case della valle...'), za('<b>Bzz</b>.'), z('Spengo la luce, lo pretende il regolamento. <b>Ascolta</b> da che parte ronza.')],
    piumina: [z('Ecco fatto. Dormono tutti e cinque. Hai fatto una cosa bella, sai? Adesso va\' a casa, che è tardi.'), z('... Che c\'è? Perché guardi me?'), z('Io? Io non dormo. Da <b>quarant\'anni</b>. Tengo accesa la lampada, per chi torna <b>tardi</b>. Se dormo io, chi la guarda?'), z('Metti giù quel cuscino. Mettilo giù, ho detto. ... E va bene. L\'hai voluto <b>tu</b>.')],
  },
  dopo: {
    sbadiglio: [sb('Oh. Eccolo. Lo sentivo, che era qui da qualche <b>parte</b>...'), z('Uno. Copritelo, che poi ad aprile si <b>lamenta</b>.')],
    ricci: [di('Spillo... sei sveglio?'), sp('No.'), di('Neanch\'<b>io</b>.')],
    ronfo: [ro('Zzz. Notevole. Zzz. Davvero <b>notevole</b>.'), z('Senti? Russa <b>piano</b>. In nove anni, è la prima volta.')],
    insonnia: [ma('Riposo solo... <b>gli occhi</b>. Tutti e due. Insieme. Che novità.'), z('Guarda che faccia da pulcino. Non glielo diremo <b>mai</b>.')],
    zanzara: [za('... <b>bz</b>.'), z('Silenzio. Lo senti? Tutta la valle ha appena smesso di <b>grattarsi</b>.')],
  },
  angolo: {
    sbadiglio: 'Quando sbadiglia ha gli occhi chiusi. È maleducazione approfittarne. <b>Approfittane</b>.', ricci: 'Quando litigano fra loro non guardano te. Un colpo lì, e vedono le <b>stelle</b>.', ronfo: 'Prima prende <b>fiato</b>, poi soffia. Mentre è gonfio, la pancia è un invito.', insonnia: 'Quando si fa aria con l\'ala, si sta <b>ammirando</b>. Interrompila.', zanzara: 'Ogni tanto si posa per riposare le zampe. <b>Adesso</b>, capito? Non dopo.', piumina: 'Niente consigli, stavolta. Sono io quella <b>da battere</b>, non te lo ricordi?',
  },
  perso: ['Hai dormito otto minuti. Hai anche <b>sorriso</b>. Si riprova?', 'Chi perde dorme, lo dice la regola. Però ti sei svegliato un <b>rivale</b>. Ancora?', 'A terra ci sono finita anch\'io, una volta. Nel <b>sessantadue</b>. Su, in piedi.'],
  punti: 'Tempo scaduto, e in piedi siete ancora in due. Così non dorme <b>nessuno</b>. Si rifà.',
  conta9: [z('Nove...'), z('Quanto è morbido, quaggiù. Non me lo ricordavo più.'), z('<b>Dieci</b>. Lo dico io.')],
  fine: [sb('Shhh. Dorme. Dorme <b>davvero</b>.'), sp('E la <b>lampada</b>?'), di('La lampada la guarda <b>Arin</b>. Per stanotte.')],
  turni: [ro('Quarant\'anni da sola. E noi qui a <b>lamentarci</b>.'), ma('Una lavagna, un gesso. I <b>turni</b>, tesori. Il lunedì lo prendo io.'), za('<b>Bzz</b>.'), sp('Dice che fa il venerdì. E che promette di non <b>pungere</b>.')],
  alba: [z('... Che ora è. La lampada! Chi ha... chi l\'ha...'), sb('Accesa. Tutta la notte. Sono tornati in tre, e hanno trovato la <b>porta</b>.'), z('I turni della lampada. Con i <b>nomi</b>.'), z('Allora io la domenica... <b>dormo</b>?')],
  dono: [z('Ho dormito. Undici notti di fila. Ho dei <b>sogni</b>, te ne rendi conto? In uno facevo la nuotatrice.'), z('Questo lo tenevo sotto il cuscino. Quando non dormivo, mi dava fastidio. Adesso so perché: era per <b>te</b>.')],
  poi: ['I turni funzionano. La Zanzara è la più <b>puntuale</b> di tutti.', 'Il materasso è sempre lì. E qualcuno che non dorme c\'è <b>sempre</b>.', 'Diciotto stelle, e neanche un livido. Sei nella categoria <b>piuma</b>, tu.'],
  bianca: [z('Notte in <b>bianco</b>. Arrivano uno dopo l\'altro, sempre più svegli. Finché stai in piedi, si va avanti.')],
};
