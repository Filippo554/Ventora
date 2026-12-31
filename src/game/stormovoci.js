// What Vetta, Stecco and the Tramontana say. Vetta is old and cannot see; Stecco sees everything and wishes he did not.
const v = (t) => ({ s: 'Vetta', t }), k = (t) => ({ s: 'Stecco', t }), w = (t) => ({ s: 'La Tramontana', t });
export const VOCI = {
  incontro: [v('Non ti ho visto arrivare. Non vedo arrivare <b>niente</b>, a dire il vero. Ma un mantello, quello si sente.'), v('Sono Vetta. Da trentuno inverni porto le gru oltre i monti e le riporto qui. La strada ce l\'ho nelle ali. Negli occhi, da un anno, ho solo <b>nebbia</b>.'), k('Io ci vedo benissimo! È che ho <b>paura</b> di quello che vedo.'), v('Lui è Stecco. Vola per ultimo, così nessuno si accorge che trema. Se ne accorgono tutti.'), v('Quest\'anno la Tramontana ci ha sparsi. Siamo partiti in venti e qui siamo arrivati in <b>due</b>. Gli altri aspettano lungo la via, tra canne, gole e nuvole. Aspettano un <b>richiamo</b>.'), v('Sali. Io volo, tu <b>guardi</b>. Se ne tornasse anche uno solo, varrebbe il viaggio.')],
  entra: ['Salgo', 'Un\'altra volta'],
  prima: [
    [v('Senti come siamo larghi, adesso? Uno stormo è un <b>corpo solo</b>. Largo raccoglie, stretto passa.'), k('E se passa male?'), v('Allora qualcuno resta indietro, e qualcuno lo <b>chiama</b>. Tutto qui. Il resto è aria.')],
    [k('Quella è una <b>gola</b>. Le gole ingoiano. Si chiamano così per quello.'), v('Ci sono nata, in quella gola. Sotto la terza casa a destra. Adesso ci lanciano gli <b>aquiloni</b>.')],
    [v('Da qui in poi non serve che ti dica cosa sento. Lo sente chiunque.'), k('Vetta, è lei. È la <b>Tramontana</b>.'), v('Buonasera, dille. L\'educazione prima di tutto.')],
    [k('Le ho contate. Me le hai fatte contare e le ho <b>contate</b>.'), v('Bravo. Questa è l\'ultima notte. Sopra le nuvole non c\'è rumore, e io senza rumore sono cieca <b>davvero</b>. Guarda tu per tutti.')],
  ],
  dopo: [
    [v('Il sole ce l\'ho sul becco, quindi andiamo bene. Quante siamo?'), k('Di più. Siamo di <b>più</b>.')],
    [k('Quell\'aquilone mi ha <b>sorriso</b>.'), v('Sorridono a tutti. Però il giro intorno gliel\'hai fatto stretto, Stecco. L\'ho sentito.')],
    [w('Passate. Ogni anno <b>passate</b>. Nessuno che resti mai una notte.'), v('Torniamo ogni anno, però. È il nostro modo di restare.'), w('...Anche l\'anno prossimo?'), k('Anche. Glielo dico <b>io</b>. Mi chiamo Stecco.'), w('Copritevi bene, Stecco. Vi do una <b>spinta</b>. Piano, stavolta.')],
  ],
  finale: [v('Ferme le ali. Lo senti? <b>Pane</b>. Lana bagnata. E una porta blu che cigola sempre allo stesso modo.'), v('Siamo a casa. Tu mi hai prestato gli <b>occhi</b>, e io di strada non ne ho più da insegnarti. Però manca una cosa.'), v('Stecco. Vieni <b>davanti</b>.'), k('Davanti? Ma davanti non c\'è <b>nessuno</b> da seguire!'), v('Appunto.')],
  davanti: [k('Vetta... si vede <b>tutto</b>. Il lago, le case, il mulino. È tutto lì.'), v('Racconta. Piano. E non saltare <b>niente</b>.')],
  dono: [v('Arin. Dai passi si direbbe che hai le ali ancora <b>addosso</b>.'), v('Ognuna ha lasciato una penna. Una sola, quella che le era caduta e che qualcuno ha <b>aspettato</b>. Tienilo sulle spalle, quando tira vento da nord.'), k('La mia è quella <b>storta</b>.')],
  poi: [[v('Adesso porta lui. Io volo <b>terza</b>, a sinistra. È un posto bellissimo, non me l\'aveva mai detto nessuno.')], [k('Tremo ancora, sai? Solo che adesso tremo <b>davanti</b>.')], [v('La notte passo a salutare la Tramontana. Ha imparato a <b>bussare</b>.')]],
  ancora: [v('Gli altri aspettano ancora. Le ali sono pronte, mi mancano gli <b>occhi</b>.')],
};
// said in flight: who, what
export const VOLO = {
  largo: ['Vetta', 'Le ali larghe <b>raccolgono</b>. Fai passare loro sulle luci, non te.'], persa: ['Stecco', 'Laggiù! Una delle nostre! <b>Chiamala</b>!'], due: ['Vetta', 'Due file di luci, una per ala. Stai <b>al centro</b>, larghi.'], ponte: ['Vetta', 'Legno vecchio, davanti, basso. <b>Su</b>.'], stretto: ['Vetta', 'Le canne si chiudono. <b>Stretti</b>, tutti!'], chiama: ['Vetta', 'Chi cade non è perso, è <b>in ritardo</b>. Chiama, e torna.'],
  gola: ['Vetta', 'Qui è il vento che fa le curve. Noi gli andiamo <b>dietro</b>.'], aquiloni: ['Stecco', 'Aquiloni! Con un <b>giro</b> largo si scansano!'], mulino: ['Vetta', 'Pale. Io le conto, tu passa <b>tra una e l\'altra</b>.'],
  buio: ['Stecco', 'Non vedo niente! Vetta, non vedo <b>niente</b>!'], fulmini: ['Vetta', 'Prima della saetta l\'aria <b>brilla</b>. Dove brilla, non starci.'], soffio: ['Vetta', 'Quando gonfia le guance, <b>stretti</b>: in mucchio ci sposta meno.'], faccia: ['Vetta', 'Eccola tutta. Non è cattiva. È che nessuno si ferma mai a <b>salutarla</b>.'],
  sopra: ['Vetta', 'Senti? Niente. Quassù non c\'è <b>niente</b> da urtare. Quasi.'], arriva: ['Stecco', 'Vetta, ma le <b>stelle</b> stanno ferme o vengono con noi?'], aprite: ['Vetta', 'Corrente buona! <b>Larghi</b>, più che si può: ci porta lei.'], odore: ['Vetta', 'Aspetta. Questo <b>odore</b> lo conosco.'],
};
