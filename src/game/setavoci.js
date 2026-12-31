// What is said along the Silk Road and at the end of it
export const BI = 'Bigatto', bi = (t) => ({ s: BI, t }), d = (s, t) => ({ s, t });
// at the gate in the valley
export const PORTA1 = [
  bi('Buongiorno. <b>Bigatto</b>, baco da seta. Porto il fez perché ci tengo.'),
  bi('In fondo a questa strada c\'è un <b>caravanserraglio</b>. Un cortile, molti cuscini, un telaio grande come una casa. Ho invitato <b>tutti</b>.'),
  bi('Quelli del deserto, quelli delle lune, quelli del treno. Tutti quelli che hai incontrato. Hanno risposto tutti di sì.'),
];
export const PORTA2 = [
  bi('Non è venuto <b>nessuno</b>. Ho controllato gli inviti. Avevo scritto il posto, l\'ora e cosa portare. Mancava un dettaglio: la <b>strada</b>.'),
  bi('Quindi la facciamo noi. Tu spingi la carriola, la seta si srotola, e dove passa la seta <b>c\'è</b> la strada.'),
  bi('È l\'ultimo rocchetto. Non ne farò altri. Ma non mettiamoci fretta: ho calcolato solo un pochino di fretta.'),
];
export const DONO = [
  bi('Ah, eccoti. Atterro. Ci sto ancora prendendo la mano.'), bi('Da quassù la strada si vede <b>tutta</b>. Fa un sacco di giri. Un ingegnere piangerebbe.'), bi('Tieni. Lo tenevo nel bozzolo, sotto il cuscino. Non sapevo di avere un cuscino.'),
];
export const DOPO = ['Al caravanserraglio c\'è ancora qualcuno. C\'è <b>sempre</b> ancora qualcuno.', 'Ho volato fino al mulino. Tre metri. Però in <b>salita</b>.', 'La seta non si consuma, a camminarci. Si lucida.'];
// each stage: before, then the march through the gate
export const INIZIO = [
  [bi('Prima tappa. Sabbia, ma <b>comoda</b>. Qui la seta sta dove la metti.'), bi('Ognuno dei nostri amici sale solo sulla seta del <b>suo colore</b>. Non è capriccio. È che gliel\'ho scritto nell\'invito, e adesso ci tengono.'), bi('Le vasche <b>tingono</b>. Rosso più giallo fa arancione: lo so da poco, sono ancora emozionato. L\'acqua chiara riporta tutto a bianco.')],
  [bi('Il <b>Passo dei Fili</b>. Qui sotto non c\'è niente. È un niente molto profondo, lo hanno misurato.'), bi('La seta regge anche nel vuoto, ma solo <b>vicino a un appoggio</b>. Un bordo, un palo. Cinque metri, poi ci ripensa.')],
  [bi('La <b>Laguna</b>. Bella, vero? Io non so nuotare. Non guardate giù, guardate <b>avanti</b>.'), bi('Dove vedi i fili nell\'aria c\'è <b>vento</b>. Va in una direzione sola e ha ragione lui.')],
  [bi('Il <b>Bazar</b>. È mezzanotte da sei anni: nessuno vuole chiudere per primo.'), bi('Alle <b>dogane</b> passano solo certi colori. E laggiù ci sono le <b>tarme</b>. Davanti al blu si spostano. Davanti al resto apparecchiano.')],
  [bi('L\'ultima. Di qui in poi non c\'è più terra. Ci sono i <b>cuscini</b>. Qualcuno ha pensato a tutto, e quel qualcuno aveva sonno.'), bi('In fondo c\'è chi ti somiglia molto. Sale solo sulla seta <b>quasi nera</b>: rosso, giallo e blu insieme. Tutti i colori, insomma.')],
];
export const MARCIA = [
  [d('Nadira', 'Quarant\'anni che attraverso dune. Mai fatto su un <b>tappeto</b>.'), d('Pertugio', 'È in piano? A me sembra in leggera pendenza. Diciamo due colpi.'), d('Ruzzola', 'Quanto tempo abbiamo fatto? No, aspetta. Quanto tempo ho fatto <b>io</b>?'), bi('Sei dietro di me. Sono <b>sei</b>. Non mi giro, che poi mi commuovo e sbando.')],
  [d('Talpona', 'Ho sentito dire che c\'era un <b>burrone</b>. Io non ho visto niente. Come al solito.'), d('Filò', 'Bella tenuta. Un po\' di tensione in più a sinistra. Ma bella.'), d('Olmo', 'Il vuoto ha un suono. È un <b>la</b>. Un po\' calante.'), d('Bernarda', 'C\'era posta per qualcuno, là sotto. L\'ho <b>lasciata cadere</b>. Arriverà.')],
  [d('Adele', 'Signori, <b>biglietti</b>. No? Nessuno? Va bene. Era per sentirmi a casa.'), d('Posa', 'Fermi così! ...Ecco. È venuta <b>mossa</b>. Sono contenti, si vede.'), d('Cocciuta', 'Io le barche le trovo una mancanza di <b>carattere</b>.'), d('Miccia', 'Che specchio d\'acqua. Quanti fuochi ci stanno, <b>secondo voi</b>? Chiedo.')],
  [d('Don Baffone', 'Al banco del pesce mi hanno <b>riconosciuto</b>. Camminiamo un po\' più svelti.'), d('Chef Bignè', 'Ho comprato cannella. Tutta. <b>Tutta</b>.'), d('Palpebra', 'Da lontano quel bazar sembrava piccolo. L\'ho in <b>tasca</b>, credo.'), d('Bàrtola', 'Quindi. Quanti siamo a tavola? No, ditemelo <b>adesso</b>.')],
  [d('Sergente Briciola', 'Colonna, <b>avanti</b>! Quello alto, giù la testa. Siete tutti quello alto.'), d('Tic e Toc', 'Siamo in orario? — Siamo in orario. — Che <b>sensazione</b> strana.'), d('L\'Eco di Arin', '...strada... <b>strada</b>.'), bi('Vedo le lanterne. Le ho appese tutte e trecento prima di sapere se sarebbe arrivato <b>qualcuno</b>.')],
];
// what they say when they climb on
export const SALGO = {
  nadira: 'Sabbia sotto, seta sopra. Ci sto.', pertugio: 'Permesso. Sto in poco spazio.', ersilia: 'Ho portato le lune. Quelle piccole.', tasso: 'Tre metri di larghezza? Due e settanta.', brugola: 'Cigola. La carriola, dico. La aggiusto <b>camminando</b>.', ruzzola: 'Si può andare più forte?',
  bernarda: 'Consegna speciale: io.', nives: 'Quota buona. Proseguiamo.', olmo: 'Sento che siete in tanti. Bene.', fosco: 'Entro da <b>sinistra</b>, come nei drammi.', talpona: 'È seta? Al tatto è seta.', filo: 'Filato a mano. Si riconosce la mano.', compasso: 'Una strada senza porte. Finalmente.',
  miccia: 'Ho solo due petardi. Tre. Cinque.', celeste: 'Un passo sì, uno no. A tempo.', iride: 'Verde! Chi ha mescolato?', adele: 'In carrozza. Insomma, in seta.', posa: 'Non guardate me. Io guardo voi.', cocciuta: 'Ci salgo perché lo decido <b>io</b>.', toppa: 'Morbida! Posso farci le unghie? No? No.',
  baffone: 'Rosso. Il colore delle persone serie.', bigne: 'Chi ha fame? Io. Chi altro?', saetta: 'Attenzione, dò la <b>scossa</b>. Poca.', palpebra: 'Da qui la strada finisce in un punto. Ci entriamo tutti?', bartola: 'Vi ho visti tutti magri.', girandola: 'Fa anche i giri? Un giro solo?', ambrogio: 'I signori mi perdonino se non lascio impronte.',
  ticetoc: 'Saliamo! — Siamo saliti. — Quando?', rintocco: 'Era ora. Lo dico per mestiere.', bubbola: 'Seta blu e rossa. Nessuna impronta. <b>Sospetto</b>.', capitano: 'Capitan Toppa, presente. L\'orecchio ce l\'ho ancora.', ottavia: 'Non piegate gli angoli della strada.', squadra: 'In salita? In discesa? Dipende da chi guarda.', briciola: 'Occupo un solo filo. Contate pure.', eco: '...eccomi... eccomi.',
};
// in the courtyard: [their world told to the end, not yet, ...]
export const CORTE = {
  nadira: ['Tu scivolavi sulle dune, ti ricordi? Su uno <b>scudo</b>. La gente usa gli scudi per altro.', 'Nel mio deserto c\'è un tempio che aspetta. Ha pazienza. È <b>sabbia</b>.'],
  pertugio: ['Il cortile è lungo undici colpi. Forse dieci, col vento a favore.', 'La nona buca è ancora lì che ti guarda.'],
  ersilia: ['Le lune si sono addormentate nel cesto. Parla piano. <b>Quella grossa</b> ha il sonno leggero.', 'Il mio orto gira. Quando vieni, tieniti a una carota.'],
  tasso: ['Ho misurato la festa. Viene più grande <b>dentro</b>.', 'Ho una valle da finire. Mi mancano due mani.'],
  brugola: ['Quel telaio ha un bullone lento. Non lo tocco. Non lo tocco. <b>L\'ho toccato.</b>', 'In officina c\'è una collina che ride di noi. Quando vuoi.'],
  ruzzola: ['Sono arrivata prima io. Diciamo a pari merito. Diciamo <b>prima io</b>.', 'Le zucche hanno le ruote gonfie. Manca chi le guida.'],
  nives: ['Il Gigante si è fermato dietro la duna. Aveva paura di <b>pestare</b> qualcuno. Salutalo.', 'C\'è un gigante che cammina nel sonno. Qualcuno dovrebbe dirglielo, all\'orecchio.'],
  fosco: ['Guarda le ombre sul muro. Nessuna è fuori posto. È la prima volta.', 'Il teatro è buio e la lanterna è carica. È un <b>invito</b>.'],
  miccia: ['Mi hanno detto «niente botti». Hanno detto «per ora». Io ho sentito <b>«ora»</b>.', 'Ho un quaderno di fuochi che nessuno ha ancora acceso.'],
  celeste: ['Senti? Parlano tutti insieme e il risultato è in <b>re maggiore</b>.', 'Il Grande Organo aspetta qualcuno che cammini a tempo.'],
  iride: ['Quando ti ho incontrato, da me era tutto <b>bianco</b>. Poi guarda che pasticcio meraviglioso.', 'Da me è ancora tutto bianco. Porta vestiti che si possono sporcare.'],
  adele: ['Ho trovato la coincidenza perfetta: <b>nessuno parte</b>.', 'Il treno delle cose perdute passa di notte. Non fischia, ma si sente.'],
  palpebra: ['Se chiudo un occhio, tengo tutti quanti fra due dita. È un bel momento. <b>Non mi muovo.</b>', 'Nel mio museo le cose sono grandi quanto ti sembrano. Vieni a sbagliarti.'],
  girandola: ['La ruota l\'ho lasciata accesa. Così, quando torno, <b>gira già</b>.', 'Il Luna Park è spento. Manca solo la corrente. E qualcuno che urli.'],
  ottavia: ['Questa la scrivo. «E poi arrivarono tutti.» Non cambio neanche una <b>parola</b>.', 'Ho un libro con le parole sbagliate. O giuste. Bisogna provarle.'],
  bernarda: ['Ho consegnato tutto. <b>Tutto</b>. Che si fa, dopo?', 'Otto lettere, una montagna, una valanga. Ti tengo la tavola?'],
  olmo: ['Quarantanove che respirano. E tu. Potrei riconoscervi <b>al buio</b>. Anzi, solo lì.', 'La mia grotta ascolta. Avrebbe piacere di sentirti.'],
  talpona: ['Mi dicono che è una bella vista. Me la faccio <b>raccontare</b>.', 'Il carrello è oliato. I freni no, ma non servono.'],
  filo: ['Un cortile con tanti pali così vicini. Mi si è <b>commossa</b> una zampa. Forse due.', 'Sopra le nuvole ci sono sei fili da tendere. Uno è già tuo.'],
  compasso: ['Un muro, un portone aperto. Ho pianto un po\', sul <b>gesso</b>.', 'Nella mia città non c\'è una porta. Però c\'è un gesso con due punte.'],
  posa: ['Dopo ne facciamo una tutti insieme. Ho già paura del <b>vento</b>.', 'Sul fiume vivono creature timidissime. Porta silenzio. Il rullino lo metto io.'],
  cocciuta: ['Non è vero che mi diverto. È vero, ma lo dico <b>io</b> quando.', 'Sessanta ghiande e nessuno che fischi. Uno spreco.'],
  toppa: ['Ho fatto un <b>nodo</b> al tappeto. Uno solo. Non lo trovi.', 'Da noi si rotola tutto. Anche le case. Specialmente le case.'],
  saetta: ['Ho riso così forte che si è spenta una lanterna. Poi <b>riaccesa</b>. Poi due.', 'Ho un flipper con dentro un temporale. O il contrario.'],
  bartola: ['Nessuno si alza finché c\'è del pane. Ho portato <b>molto</b> pane.', 'Ho un\'osteria piena di clienti difficili. E un mestolo in più.'],
  baffone: ['La fontana. L\'orlo. Mezzo tonno. Io la <b>felicità</b> la descriverei così.', 'Una notte da gatto. Nove dispetti. Pensaci.'],
  bigne: ['Quella torta è piccola solo perché è <b>vicina a me</b>. Io sono tondo.', 'C\'è un compleanno grande come una collina. Il cucchiaio c\'è.'],
  ambrogio: ['Ho lucidato le lanterne. Passandoci <b>attraverso</b> viene meglio.', 'All\'albergo restano nove stanze e troppi ospiti. La signoria vostra sarebbe gradita.'],
  rintocco: ['È quasi mezzanotte. Stavolta la lascio <b>passare</b>.', 'Ho sessanta secondi da mettere in ordine. Non bastano mai la prima volta.'],
  bubbola: ['Cinquanta testimoni e nessun delitto. È il caso più <b>difficile</b> della mia vita.', 'Sopra le nuvole è sparita un\'alba. Non ridere. Forse eri lì.'],
  capitano: ['Faccio la guardia alla festa. Nessun brutto sogno in vista. Uno piccolo, ma aveva <b>fame</b>.', 'Di notte, sulla coperta di Pia, siamo in pochi. Coraggiosi, ma pochi.'],
  squadra: ['Il cortile è quadrato. Da ogni lato. L\'abbiamo controllato <b>due volte</b>, una a testa.', 'C\'è un palazzo che mente. Se lo giri nel modo giusto, dice la verità.'],
  ticetoc: ['Che ore sono? — <b>Adesso</b>. — Ancora?', 'Dentro l\'orologio il tempo torna indietro. — Torna indietro. — L\'ho detto prima io.'],
  briciola: ['Qui un cuscino è una <b>montagna</b>. L\'ho conquistato. È mio. Puoi sederti.', 'Laggiù nell\'erba sei alto come me. Cioè: un\'altezza seria.'],
  eco: ['...tutti... <b>tutti</b>...', '...la torre... <b>torna</b>...'],
  orla: ['Una volta la valle stava zitta. Ti ricordi? Adesso devo <b>alzare la voce</b> per dirti che sono felice.'], pia: ['Ho contato quarantanove amici tuoi. Io però ero <b>la prima</b>. Scrivilo.'], bruno: ['Gratis. È tutto gratis. Mi è costato <b>dirlo</b>, eh.'], tomas: ['Ho provato a fare la guardia al portone. È <b>aperto</b>. Non sapevo cosa fare. Sono entrato.'], lena: ['Tutte quelle lettere, e poi basta una <b>strada</b>.'], brando: ['Quel telaio l\'ho ferrato io. Regge un gigante. Non diteglielo, che <b>prova</b>.'], gino: ['Le galline le ho lasciate a casa. Tutte. ...Ne ho sentita <b>una</b>.'], marta: ['Il lago stanotte si riposa. Anche i pesci. Anche <b>io</b>.'], corrado: ['Ai miei tempi la Via della Seta non c\'era. Ai miei tempi è <b>adesso</b>, quindi c\'è.'],
  nocciola: ['La volpe ti gira intorno, si siede sul tuo piede e sbadiglia.'], airone: ['Cinque lezioni. La sesta era questa: posa la spada e <b>siediti</b>.'],
  grufolone: ['Il Grufolone annusa una lanterna. La lecca. Cambia lanterna.'], dimenticanza: ['Io... ero venuta a dire una cosa. Non me la ricordo. Era <b>bella</b>, però.'], distanza: ['Per una volta sto <b>vicino</b>. Mi fa uno strano effetto. Resto.'], dubbio: ['Forse mi diverto. <b>Forse</b> no. Forse sì.'], morvath: ['Mi hanno dato un cuscino <b>rosa</b>. Non dire niente. È comodissimo.'],
};
// the last metre. chi gives a thread, and what of
export const MANCA = [bi('Ecco. La seta entra dal portone, attraversa il cortile, arriva al telaio e...'), bi('...'), bi('<b>Manca un metro.</b>')];
export const MANCA2 = [bi('Ho calcolato male. Ho contato la strada. Non ho contato le <b>deviazioni</b>. Passare da Nives, tornare da Olmo, fare il giro largo per Adele.'), bi('Potevo tirare dritto. Bastava, tirando dritto. Ma tirando dritto non arrivava <b>nessuno</b>.')];
export const FILI = [
  [d('Pia', 'Il mio nastro dei capelli va bene? È <b>un filo</b>. Largo, ma è un filo.')], [d('Capitan Toppa', 'Tirate qui, dall\'orecchio. Tanto mi <b>ricuciono</b> sempre.')], [d('Ambrogio', 'Un orlo del lenzuolo, signori. Quello delle <b>grandi occasioni</b>.')], [d('Filò', 'Io ne ho in abbondanza. Ma questo l\'ho fatto <b>stanotte</b>.')],
  [d('Morvath', 'Il mio mantello perde un filo da anni. È nero.'), d('Morvath', '...Va bene <b>anche nero</b>?')], [bi('Il nero è <b>tutti i colori insieme</b>. L\'ho imparato per strada.')],
];
export const TESSUTO = [bi('Trentacinque quadri. In ognuno, se guardi bene, ci sei <b>tu</b>. In piccolo. Ma il mantello è quello.'), bi('Mia nonna diceva: «Chi finisce il filo, <b>vola</b>». Ho sempre pensato che fosse un modo di dire.')];
export const VOLO = [bi('<b>Oh.</b>'), bi('Non era un modo di dire.'), bi('Ho cercato la strada per tutta la vita. La strada non portava qui. La strada <b>siete voi</b>.')];
export const FOTO = [d('Posa', 'Fermi tutti. No, «tutti» è troppo. <b>Quasi</b> fermi. Quelli alti dietro. Il Gigante... va bene lì.'), d('Posa', 'Al tre dite <b>«seta»</b>. Uno. Due...')];
export const DRITTE = ['Passa vicino agli amici con la seta del loro colore: salgono da soli.', 'La seta si riavvolge quando vuoi, e non costa niente.', 'Le vasche si sommano: rosso e giallo fanno arancione, rosso e blu viola, giallo e blu verde.', 'Sopra il vuoto la seta regge solo a cinque metri da un appoggio.', 'La strada più corta non passa dagli amici nell\'ordine in cui li vedi.'];
