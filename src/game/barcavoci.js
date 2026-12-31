// What Tappo says, who can stop anything but a thought; and Fosca, who went to see where the river ends.
const P = 'Mastro Tappo', Q = 'Fosca', z = (t) => ({ s: P, t }), f = (t) => ({ s: Q, t });
export const VOCI = {
  incontro: [z('Attenzione al gradino. Anzi, no: l\'ho tolto stamattina. E poi l\'ho rimesso.'), z('Mastro <b>Tappo</b>. Dighe, chiuse, argini. In quarant\'anni non mi è scappata una <b>goccia</b>.'), z('Però quassù il fiume si è asciugato, e la gente di sotto mi guarda storto. Allora ho pensato: e se provassi, una volta, a farlo <b>passare</b>?'), z('Il guaio è che io so solo chiudere. Ti presto la <b>pala</b>. E una barchetta di carta, per vedere se la strada è buona.')],
  entra: ['Fammi vedere il fiume', 'Un\'altra volta'],
  prima: {
    sorgente: [z('L\'acqua non sa dove andare. Va solo <b>in giù</b>. Tu scava, e lei ti viene dietro.'), z('Porta la barchetta fino alle bandierine. E se per strada bagni un\'<b>aiuola</b>, non si offende nessuno.')],
    sassaia: [z('Qui la pala non entra: è <b>roccia</b>. Con la roccia non si litiga, le si passa <b>accanto</b>.')],
    mulino: [z('Quella ruota apre il <b>cancello</b>. Tre giri, e viene su. Ma l\'acqua, così com\'è, passa da un\'altra parte.'), z('Alle volte bisogna mandarla prima dove <b>non</b> serve. Poi si richiude, e la si porta dove serve.')],
    conca: [z('C\'è un <b>buco</b>. Beve tutto. Un buco non lo riempi di acqua, lo riempi di <b>terra</b>.'), z('Tappare! Finalmente una cosa che so fare. Guardo e basta, giuro.')],
    borgo: [z('Piano, qui. Ci <b>abitano</b>. In una teiera, in uno scarpone, in un vaso e in una tazza.'), z('Fai passare il fiume <b>intorno</b>. Se si bagnano i piedi dormono sul tetto, e poi me lo dicono per un mese.')],
    diga: [z('Questa… questa l\'ho fatta <b>io</b>.'), z('Il giorno che <b>Fosca</b> è partita, giù per il fiume. Lontra, marinaia, mai ferma un minuto. Mi ha detto: «Tappo, <b>scrivimi</b>».'), z('Io ho chiuso il fiume quella sera stessa. Volevo che lo stagno restasse come l\'aveva <b>lasciato</b>.'), z('E ogni anno le ho scritto. Una lettera, piegata a barchetta, messa sull\'acqua. <b>Quaranta</b>. Non ha mai risposto a nessuna.')],
    spiaggia: [f('Eccoci in fondo. Qui il fiume non finisce: smette di chiamarsi <b>fiume</b>.'), z('C\'è la <b>marea</b>. Va, viene, e butta giù tutto. Io ho già ordinato i mattoni.'), f('Niente mattoni. Fai un castello, e poi lascia fare a <b>lei</b>.')],
  },
  dopo: {
    sorgente: [z('È passata. Ed è cresciuta l\'<b>erba</b>. Io in quarant\'anni ho fatto crescere solo il muschio.')],
    sassaia: [z('Hai visto? L\'acqua non spinge il sasso. Lo <b>saluta</b> e va avanti.')],
    mulino: [z('La ruota gira! E il cancello l\'ha aperto l\'acqua, da <b>sola</b>. Mi sento un po\' meno necessario. È… leggero.')],
    conca: [z('Bel tappo. Da intenditore. Uno così io l\'avrei fatto <b>dappertutto</b>, e avrei sbagliato.')],
    borgo: [z('Mi hanno salutato dalla teiera. <b>Tutti</b>. Di solito chiudono il coperchio.'), z('Resta un tratto solo. Te lo faccio vedere <b>domani</b>. No. Adesso. Se aspetto, ci costruisco sopra qualcosa.')],
  },
  stagno: [z('Guardale. Sono ancora tutte <b>lì</b>. Quaranta barchette, contro la mia diga.'), z('Non è che non rispondeva. Non le sono mai <b>arrivate</b>.'), z('L\'acqua ferma tiene tutto. Anche quello che doveva <b>andare</b>.'), z('Dammi un secondo… Ecco. Buttala giù. Il primo ramo lo tolgo <b>io</b>.')],
  finale: [z('Vanno. Vanno tutte. Quella storta è del terzo anno: avevo il <b>raffreddore</b>.'), z('E queste? Ai piedi della diga, sotto la terra… <b>bottiglie</b>. Vengono dal mare. C\'è scritto «per Tappo». Sono <b>quaranta</b>.'), f('Certo che sono quaranta. Mica ero io quella che non <b>scriveva</b>!'), f('Risalivo il fiume ogni primavera, trovavo un muro, e pensavo: ha da fare. Poi oggi mi arriva addosso una <b>flotta</b>.'), z('Fosca. Lo stagno te l\'avevo tenuto <b>uguale</b>.'), f('Lo so, Tappo. Ma io non volevo lo stagno uguale. Volevo sapere come <b>stavi</b>.')],
  dono: [f('Le abbiamo lette tutte. Tre notti. Lui piangeva alle mie, io ridevo alle sue.'), z('Questo l\'ha cucito lei, con la vela vecchia. Impermeabile. Io ci ho messo le <b>asole</b>: è la prima cosa che faccio con dei buchi apposta.')],
  ancora: ['Il fiume è come l\'hai lasciato. Cioè no: è un fiume, si è già mosso.', 'Stanotte ho sognato una diga. Mi sono svegliato e ho aperto la <b>finestra</b>.'],
  poi: ['Adesso faccio <b>ponti</b>. È una diga con le buone maniere.', 'Fosca riparte a primavera. Io le scrivo. Ma stavolta controllo che il fiume sia <b>aperto</b>.', 'Alla spiaggia ti aspettano secchiello e marea. Il mio castello è durato <b>undici</b> onde.'],
  stelle: 'Diciotto stelle. Ho tolto anche l\'ultimo rametto. Non serviva a niente: era <b>nostalgia</b>.',
};
