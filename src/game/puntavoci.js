// What is said between somebody very high and somebody very low. Those in the middle fish.
export const OM = 'Ombretta', PZ = 'Ponzio';
const o = (t) => ({ s: OM, t }), p = (t) => ({ s: PZ, t }), d = (s) => (t) => ({ s, t }), be = d('Berta'), ce = d('Cesira'), to = d('Tobia'), za = d('Zattera'), vi = d('Violante'), ge = d('Gedeone'), ar = d('Architetto');
void za;
export const INCONTRO = [
  o('…C\'è qualcuno, lì sotto? Ho sentito un respiro. Un respiro piccolo.'),
  o('Non muoverti! No, anzi, muoviti. No. Aspetta. È per questo che non scendo mai.'),
  o('Mi chiamo <b>Ombretta</b>. Porto un lago. L\'ho promesso a una valle, di là dalle colline, tanto tempo fa.'),
  o('Il fatto è che <b>non vedo dove metto i piedi</b>. C\'è di mezzo il lago. So solo che laggiù c\'è gente, e che è morbida.'),
  o('Così cammino in punta di piedi. Da trecento anni. Mi è venuto un crampo che ha più anni di tuo nonno.'),
  o('Se tu salissi sulla mia fronte, e guardassi giù al posto mio… Io metto le zampe. Tu mi dici <b>dove</b>.'),
];
export const ENTRA = ['Ti guardo io i piedi', 'Un\'altra volta'];
export const ANCORA = ['Sono ancora su un piede solo. Non vorrei mettere fretta.', 'È passato un gatto. Credo fosse un gatto. Ho trattenuto tutto.', 'Ponzio dice che oggi il lago è mosso. Io non gli ho mai spiegato perché.'];
export const POI = ['Oggi ho fatto un giro. Poi mi sono seduta. SEDUTA! Con tutto il peso! Il prato ha detto solo «uff».', 'Ho guardato una formica per due ore. È sempre stata lì sotto? Ma quante cose succedono, in basso!', 'I calzini li hanno fatti in paese. Ci sono voluti quaranta gomitoli l\'uno. Pungono un po\'. Non li tolgo mai.', 'Ponzio è rimasto. Dice che nella mia pozza adesso l\'acqua è ferma, e che non si è mai annoiato così bene.'];
export const STELLE = 'Otto posti, nessuno spaventato, nemmeno un secchio perso. Se mi chiedono chi mi ha insegnato a camminare, lo so.';
export const DONO = [
  o('Abbassati un momento. No, scusa: mi abbasso io. Devo ancora abituarmi.'),
  o('Mi cresceva sulla schiena da trecento anni. È muschio. L\'ho fatto cucire da mani più piccole delle mie.'),
  o('È fatto per chi <b>guarda dove mette i piedi</b>. Ma ogni tanto ricordati di guardare anche in su. Di solito ci sono io, e saluto.'),
];
export const FUORI = [p('Sai che dicono? Dicono che il lago <b>camminava</b>.'), o('Lo dicono, Ponzio.'), p('Trent\'anni ci ho pescato. Un lago che cammina! La gente, pur di parlare…'), o('…Tieniti un momento, che cambio piede.'), p('Visto? Corrente.')];
// ------------------------------------------------------------------ on the way
export const CHI = {
  mucca: ['Sento caldo sotto la pianta. Che cos\'è?', 'Qualcosa mastica. Sotto di me qualcosa mastica!'], omino: ['C\'è una voce, proprio lì! Piccola! Dimmi che non la pesto!', 'Lì c\'è qualcuno. Lo sento camminare come una pioggia.'], pecora: ['È morbido. Perché è morbido? Non mi piace che sia morbido!', 'Mi fa il solletico qualcosa di lana.'],
  balla: ['Girano! Girano sotto di me! Aspetto il momento, tu dimmi quando!', 'C\'è musica, lì sotto. E c\'è gente attaccata alla musica.'], viandante: ['Sono i nostri. Lì ci sono i nostri!', 'Un passo più in là, che sotto ci sono cappelli.'], tram: ['Trema una cosa di ferro. Aspetto che passi?', 'Qualcosa suona la campanella. È per me?'], carro: ['Zoccoli. Piccoli. Aspettiamo.', 'Un carretto! Sento le arance!'], cane: ['Il cane! Il cane no!'], barca: ['C\'è una vela. Mi pizzicherebbe.'],
};
export const NO = {
  lontano: ['Fin lì non ci arrivo. Ho le gambe lunghe, non infinite.', 'Più vicino. Se mi allungo ancora, mi siedo.'], piede: ['Lì ci sono già io.', 'È il mio altro piede. Lo sento. Siamo in confidenza.'], casa: ['Lì c\'è un tetto. Sotto i tetti c\'è sempre qualcuno che dorme.', 'Una casa! No, no, no.'], fienile: ['Scricchiola. Cos\'è, un fienile? Spostami.'], chiesa: ['Una cosa a punta! E poi suona. No.'], torre: ['È a punta. Mi è bastata una volta.'], palazzo: ['Sul bordo no: scivolo. O <b>in mezzo alla terrazza</b>, o niente.'],
  balla: ['Una balla di fieno. Rotola. Poi rotolo io.'], albero: ['Un albero! Pizzica, e ci abita una cinciallegra.'], sasso: ['Un sasso. In punta di piedi su un sasso: l\'ho fatto da giovane. Mai più.'], recinto: ['C\'è uno steccato. Con la <b>punta</b> magari ci passo.'], banco: ['Profuma di arance. È un banco! Con la gente dietro!'], panni: ['Le lenzuola! Me le porto via per tre paesi.'], acqua: ['Lì è fondo. L\'acqua alle caviglie mi piace, alle orecchie no.', 'Troppo fondo! Cerca un\'isola, o qualcosa che galleggia.'], orma: ['C\'è qualcosa, qui per terra. Una forma. Mettimi <b>dentro la forma</b>.'],
};
export const SPAVENTO = ['AH! Ho sentito «AH»! Era per me?', 'Scusi! Scusi! SCUSI! …Si è offeso?', 'Su, su, su! C\'era qualcuno! L\'ho quasi… no. Non ci penso.'], VERSA = ['Il lago! Sta uscendo dal bordo!', 'Sento freddo dietro un orecchio. È il lago, vero?', 'Piano coi passi lunghi: lui arriva sempre dopo.'], TUFFO = ['Oh. Che fresco. Nessuno mi aveva detto del fresco.', 'I pesci mi leggono le dita.'], TONDA = ['Strano. Qui il piede ci sta… <b>giusto</b>.', 'Un\'altra di quelle piazze. È come una scarpa. Ma di pietra.', 'Di nuovo tonda. Di nuovo precisa. Ma chi le fa, così?'], STANCA = ['Mi trema la zampa per aria. Posala dove vuoi, ma posala!', 'Non so stare su tre piedi per sempre.'], CAMPANA = ['Permesso! Passa una signora!', 'Din! Attenzione sotto!', 'Permesso, permesso, scusate l\'ombra!'], SORDI = 'Con quella musica non mi sente nessuno.';
export const PONZIO = ['Corrente, stamattina.', 'Ho quasi preso una trota. Poi è venuta l\'onda da sinistra. Sempre da sinistra.', 'Curioso. Ieri la montagna era di là.', 'Trent\'anni su questo lago. Mai visto due volte lo stesso tramonto. Nemmeno lo stesso paese.', 'C\'è chi dice che i laghi stanno fermi. Gente che non pesca.'], PONZIOV = ['EHI! Chi ha inclinato?!', 'L\'acqua sta uscendo! Chi è che tiene il lago?!'];
export const PERSO = [p('Sono seduto sul fondo.'), p('Ho preso tutti i pesci. Cioè, sono lì. Mi guardano.'), o('È finito. L\'ho rovesciato tutto. Trecento anni, e poi un passo lungo.'), p('Dicono che giù al ruscello ce n\'è dell\'altra. Io un secchio ce l\'ho. <b>Ricominciamo?</b>')];
export const LUOGHI = ['il prato', 'il paese', 'il gregge', 'il fiume', 'la festa', 'il temporale', 'la città', 'la conca'];
// ------------------------------------------------------------------ the eight stretches. {p} put {t} tiptoe {q} other foot {c} bell
export const TAPPE = [
  { nome: 'Il prato di Berta', sotto: 'dove si impara a scendere', att: { sp: 'topo', n: 'Berta', a: ['#d8785c', '#fff0dc'], cap: 'paglia' },
    compito: 'Scegli dove va la zampa alzata e posala con {p}. Niente case, niente alberi, <b>nessuno sotto</b>. Arriva in fondo al prato.',
    apre: [o('Ecco. Sei sulla mia fronte. Non tirare i fiori, mi fanno starnutire.'), o('Adesso ho una zampa per aria. Tu guarda giù e dimmi dove metterla: {p} e io scendo.'), o('I passi <b>corti</b> sono gentili. Quelli lunghi fanno arrabbiare il lago: lui capisce le cose sempre un momento dopo.'), o('Se c\'è qualcuno, posso suonare la campana con {c}. Oppure andare in <b>punta di piedi</b> con {t}: occupo meno posto, ma tremo di più.'), p('Bella giornata per pescare!'), o('Quello è Ponzio. Vive sul lago. Non gli ho mai detto che il lago sono io. Ti prego.')],
    chiude: [be('SIGNORA! Ehi! Lassù! Le mucche fanno i complimenti!'), o('Le ho… le ho pestate?'), be('Ma quando mai! Solo che le è rimasta un\'<b>orma</b> qui in mezzo. Bella tonda. Ci verrà una pozzanghera magnifica.'), o('Oh no. Ho rovinato il prato.'), be('Rovinato? Domani ci porto le papere!')] },
  { nome: 'Borgo Tondo', sotto: 'dove le strade sono strette e i balconi curiosi', att: { sp: 'gatto', n: 'Cesira', a: ['#4c6ca8', '#f8ecc8'], cap: 'scialle' },
    compito: 'Passa in mezzo alle case: le <b>piazzette</b> sono l\'unico posto largo. La campana {c} fa spostare chi passeggia.',
    apre: [o('Sento odore di sugo. È un paese, vero? I paesi sono la cosa che mi fa più paura.'), o('Tanti tetti, tante finestre, e tutti che escono sempre proprio quando scendo.'), o('Tu che vedi: c\'è qualche posto un po\' <b>largo</b>, in mezzo?')],
    chiude: [ce('Scusi! Signora alta! Ha usato la nostra piazza!'), o('L\'ho rotta?'), ce('Macché rotta. È che ci stava <b>giusta giusta</b>. In trecento anni non ci è mai entrato bene niente. Né il mercato, né la banda, né la statua.'), ce('È tonda, capisce? Con tre aiuole davanti. Nessuno si ricorda chi l\'ha fatta così.'), o('Che strano. Be\', scusi ancora per l\'ombra.')] },
  { nome: 'Il gregge di Tobia', sotto: 'dove l\'ombra è una cosa buona', att: { sp: 'riccio', n: 'Tobia', a: ['#7c5c3c', '#f0dca8'], cap: 'paglia' },
    compito: 'Le pecore vengono a stare nella <b>tua ombra</b>: ti seguono ovunque. Scendi piano, in {t} o con la campana {c}, e lasciale spostare.',
    apre: [o('Che caldo. Sento qualcosa di morbido. Molte cose morbide.'), to('Sono le pecore, signora! È mezzogiorno e non c\'è un albero! Lei è l\'unica ombra da qui al fiume!'), o('Io faccio… <b>ombra</b>?'), to('Fa un\'ombra magnifica! Se va verso il fiume ci viene dietro tutto il gregge! Però occhio, che quelle sotto i piedi ci si sdraiano!')],
    chiude: [to('Ventiquattro. Contate tre volte. E fresche come l\'insalata!'), o('Mi venivano sotto apposta. Perché non avevano paura?'), to('E di che? Le pecore guardano in su solo se piove.'), to('Lei mi sa che si è fatta un\'idea sua, di quello che fa quando passa.')] },
  { nome: 'Il fiume Lungo', sotto: 'dove si cammina su quello che galleggia', att: { sp: 'castoro', n: 'Zattera', a: ['#3c7c8c', '#f8e4b0'], cap: 'coppola' },
    compito: 'Il fiume è fondo: usa le <b>isole</b> e le rive. Anche le <b>zattere</b> reggono, ma si muovono e ti portano via una zampa.',
    apre: [o('Acqua! Questa la conosco! …Ah. Ma è già per terra, questa.'), o('È fonda. Se ci finisco dentro, il mio lago incontra il loro fiume e non li dividiamo più.'), o('Sento dei sassi, delle isolette. E qualcosa che passa piano. <b>Zattere</b>? Dici che mi reggono?')],
    chiude: [d('Zattera')('Oh! Lei è quella che ha messo un piede sulla mia zattera!'), o('Mi dispiace tantissimo.'), d('Zattera')('Dispiace? Ho fatto tutto il fiume in metà tempo! Con la vela che era lei!'), p('EHI! C\'è un altro lago, laggiù! Bello! Ma il mio è più alto.'), o('…Sì, Ponzio. Il tuo è più alto.')] },
  { nome: 'La festa di mezz\'estate', sotto: 'dove nessuno guarda in su', att: { sp: 'volpe', n: 'Violante', a: ['#c84c6c', '#ffe0a0'], cap: 'fiore' },
    compito: 'Ballano in <b>cerchi che girano</b>, e con la musica la campana non si sente. Aspetta il varco, o usa il <b>centro del cerchio</b>.',
    apre: [o('Lo senti? Sotto c\'è qualcosa che batte. Come un cuore, ma allegro.'), o('Ballano. Tutti in tondo, per mano. Se metto un piede in mezzo a una danza, è finita la danza.'), o('Io non ho mai ballato. Con quattro zampe e un lago. Figurati.'), o('Va bene. Tu conta. Io vado <b>quando dici tu</b>.')],
    chiude: [vi('Aspetti! Lei! Non se ne vada! Ha ballato con noi!'), o('Ho fatto solo quattro passi. Con molta paura.'), vi('È così che si balla! E ha anche tenuto il tempo!'), vi('Noi balliamo in cerchio perché qui il prato è tondo. Da sempre. Proprio lì, dove ha messo il piede.'), o('…Tondo. Anche qui.')] },
  { nome: 'Il temporale', sotto: 'dove il tetto ha quattro zampe', att: { sp: 'lepre', n: 'Gedeone', a: ['#5c7c4c', '#f4e4c0'], cap: 'lana' },
    compito: 'Una carovana cammina sotto la pioggia. Vai <b>al suo passo</b> e tienila <b>sotto la pancia</b>. Ai colpi di vento, passi corti.',
    apre: [ge('C\'è qualcuno?! Ci siamo persi! L\'asino ha deciso che non vede più la strada!'), o('Piove. Loro sono piccoli. Si sciolgono, con la pioggia?'), ge('Non c\'è un riparo per dieci miglia!'), o('…Arin. Io sono larga. Se mi mettessi <b>sopra</b>?'), o('Per trecento anni ho fatto di tutto per non stare sopra a nessuno.')],
    chiude: [ge('Asciutti! Dal primo all\'ultimo! Perfino l\'asino, che non ringrazia mai, ha ringraziato!'), o('Ho sentito che cantavate, lì sotto.'), ge('Be\', sì. Sembrava di stare in <b>casa</b>.'), o('In casa. Sotto di me.'), o('…Arin, mi è entrata una goccia nell\'occhio. Dev\'essere la pioggia.')] },
  { nome: 'La città grande', sotto: 'dove hanno tutti ragione di avere fretta', att: { sp: 'tasso', n: 'Architetto', a: ['#54507c', '#f4f0e0'], cap: 'papillon' },
    compito: 'I tram e i carri <b>si fermano</b> se vedono scendere una zampa, ma ci vuole un attimo. Le <b>terrazze piatte</b> reggono: in mezzo.',
    apre: [o('Aspetta. Cos\'è questo rumore? È un vespaio?'), p('Io dico che si avvicina un temporale di campanelli.'), o('Una città. L\'ultima volta che ne ho vista una, erano tre capanne e una capra.'), o('I tetti piatti li sento: <b>reggono</b>. In mezzo, però. E nelle strade passano cose sui binari.')],
    chiude: [ar('FINALMENTE! Lo sapevo! Lo SAPEVO!'), o('Mi dispiace, qualsiasi cosa sia.'), ar('Quattro piazze! Tonde! In fila! A distanza regolare! Sono sessant\'anni che mi chiedo <b>chi le ha progettate</b>!'), ar('Poi passa lei. Zampa. Zampa. Zampa. Zampa. Ci stava dentro come un uovo nel portauovo!'), o('Non capisco. Che cosa vuole dire?'), ar('Vada alla conca, signora. Vada a vedere. Io intanto <b>lo dico a tutti</b>.')] },
  { nome: 'La conca asciutta', sotto: 'dove l\'acqua era attesa', att: { sp: 'gatto', n: 'Cesira', a: ['#4c6ca8', '#f8ecc8'], cap: 'scialle' },
    compito: 'Per terra ci sono <b>impronte vecchissime</b>. Seguile fino in fondo, e mettiti con tutte e quattro le zampe nelle ultime.',
    apre: [o('È qui. È il posto. Non c\'è più niente, vero? Lo sento: la terra fa rumore di piatto rotto.'), o('Ho fatto tardi. Trecento anni di ritardo.'), o('C\'è qualcosa, però, per terra. Delle <b>forme</b>. Tonde, con tre dita davanti. Chi può avere un piede così grande?')],
    chiude: [],
    finale: [
      [o('Ci stanno.'), o('Arin. Ci <b>stanno</b>. Tutte e quattro.'), o('Io qui ci sono già stata.')],
      [o('C\'era una siccità. Il lago stava morendo, un dito al giorno. E loro mi hanno chiesto: tienicelo tu, che sei più vicina alle nuvole.'), o('L\'ho preso su. Ho detto: ve lo riporto <b>appena so dove mettere i piedi</b>.'), o('E poi ho avuto paura di non saperlo mai.')],
      [o('Adesso mi inginocchio. Non l\'ho mai fatto. Dimmi se sotto c\'è qualcuno.'), o('…Nessuno? Di\' la verità.')],
      [p('OH! …Si è fermata la corrente.'), p('Aspetta. Aspetta un momento. C\'è una riva. E un\'altra riva. E una <b>signora</b>.'), p('Signora, ma lei… cammina?'), o('Da trecento anni, Ponzio.'), p('…Ecco perché la trota.')],
      [o('C\'è qualcuno, nell\'acqua. Mi guarda. Ha gli occhi grandi.'), p('È lei, signora.'), o('Io? Io sono <b>così</b>? Ma ho una faccia… gentile.'), o('E quella cosa gialla, lì vicino al mio naso? Piccola.'), p('È un fiore.'), o('Un fiore. …Sono trecento anni che gli giro intorno.')],
      [ce('Permesso! Fate passare! Signora Ombretta! Si ricorda di me? Borgo Tondo!'), ce('Ho portato uno spago. Ci ho misurato la nostra piazza. Adesso la fermi, quella zampa.'), ce('…<b>Uguale</b>. Al dito.'), ce('I nonni dei nonni non avevano un posto. Poi trovarono un buco tondo, nel prato, dove restava l\'acqua quando pioveva. Ci fecero il pozzo. E intorno al pozzo le case.'), o('Un buco tondo.'), ce('Il paese mio. Il prato della festa. Le quattro piazze in città. Ogni posto tondo di questa terra, signora, <b>è un posto dove lei ha messo un piede</b>.')],
      [o('Allora io… in trecento anni… non ho mai pestato nessuno.'), ce('Pestato? Ci abbiamo messo le <b>panchine</b>.'), o('…'), o('Arin. Posso fare una cosa? Una cosa che non faccio da trecento anni.'), o('Vorrei appoggiare <b>tutta la pianta</b>.')],
      [o('Oh.'), o('Oh, ma è <b>tiepida</b>.'), o('Fa il solletico.')],
    ] },
];
