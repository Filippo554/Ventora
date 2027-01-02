// Twenty Rails: what is said. Ortensia has not stopped in forty years; Palmiro has been counting rails for as long.
export const OR = 'Ortensia', PA = 'Palmiro';
const o = (t) => ({ s: OR, t }), p = (t) => ({ s: PA, t });
export const INCONTRO = [
  p('Via dai binari! Via dai… ah, no. Sei dalla parte giusta. Scusa. È che lei non si ferma, e io non so fischiare.'),
  o('Buongiorno! Parlo in fretta perché tra poco sono di spalle. Ortensia, locomotiva a vapore, anno di fabbrica: non si chiede.'),
  p('Gira in tondo da quarant’anni. La linea doveva arrivare al mare: c’era il progetto, c’era la banda. Poi sono finiti i soldi, e di notte qualcuno si è portato via i binari.'),
  p('Ne ho salvati <b>venti</b>. Messi in tondo, bastano perché lei non si accorga che la strada è finita.'),
  o('Me ne sono accorta al secondo giro, caro. È lo stesso cespuglio da quarant’anni.'),
  p('…Ah.'),
  o('Io il mare l’ho promesso a tanta gente. E una locomotiva che si ferma si spegne, una che si spegne arrugginisce, e una che arrugginisce diventa una fioriera. Perciò non mi fermo.'),
  p('Però ci pensavo, di notte. Se i binari di <b>dietro</b>, quelli già passati, uno li prendesse in fretta e li mettesse <b>davanti</b>…'),
  o('…venti basterebbero per tutto il mondo. Palmiro! In quarant’anni, e me lo dici adesso?'),
  p('Io ho le zampe corte. Ci vuole qualcuno che corra.'),
];
export const ENTRA = ['Prendo io i binari', 'Fammi pensare un altro giro'];
export const ANCORA = ['Il fuoco è alto, la tasca è piena di fischi. Andiamo, finché il mare è ancora al suo posto?', 'Oggi il cespuglio mi ha salutata. È ora di cambiare paesaggio.', 'Palmiro ha ricontato i binari. Sono sempre meno, e lui dice che va bene così. Trema, ma lo dice.'];
export const POI = ['Sai che da ferma si sentono gli uccelli? Quarant’anni che cantano, e io a fischiargli sopra.', 'Mi hanno messo una tovaglia sul parafango. A me. Una tovaglia.', 'Se hai voglia di correre, il fuoco lo tengo basso, ma lo tengo.', 'Una volta avevo paura di diventare una fioriera. Guardami: ho le ortensie fino alla caldaia. È bellissimo.'];
export const STELLE = 'Tutti a bordo, sempre, e mai una ruota nell’erba. Palmiro ha scritto il tuo nome sull’orario, tra le cose puntuali. Ce n’erano due: l’alba e la marea.';
export const DONO = [
  p('Ecco, io… noi… L’ho cucito io. Il colletto l’ha fatto il ghiro, però dormiva, quindi è un po’ storto.'),
  o('È il <b>mantello del capostazione</b>. Sulla fodera ci sono venti punti d’oro, in fila. Indovina cosa sono.'),
  p('Se un giorno resti senza strada, guarda dietro. Di solito è tutta lì.'),
];
export const FUORI = [
  p('L’abbiamo riportata a vapore basso, la notte, piano piano. Voleva vedere il cespuglio da ferma.'),
  o('È un’ortensia. Quarant’anni che ci giro intorno, e non ho mai letto il cartellino.'),
];
// eight stretches. apre: before; chiude: after; sale: what whoever gets on says
export const TAPPE = [
  { nome: 'Fuori dal cerchio', compito: 'Tieni {e}: raccogli i binari, poi posali davanti a Ortensia. Passa accanto a chi aspetta.',
    apre: [p('Allora. Il mucchio è qui: quattro binari per volta, di più la schiena non ne porta.'), p('Lei parte appena ce n’è qualcuno a terra. Poi, quando il mucchio finisce, si prendono quelli <b>dietro</b>.'), o('E se la strada finisce prima di me?'), p('Ti fermi un momentino nell’erba.'), o('Nell’erba. Senti come lo dice tranquillo.')],
    chi: ['Nedda, che porta un ombrellone', 'il signor Ivo, col salvagente già addosso'], sale: ['«Mare? Ha detto mare? Ho l’ombrellone in cantina da trent’anni. Aspettate che… ecco, l’avevo già in mano.»', '«Il salvagente me lo metto adesso. Non si sa mai quanto è grande.»'],
    chiude: [o('Un paesaggio nuovo! Palmiro, hai visto? C’era una staccionata. Diversa!'), p('Un binario si è crepato nella curva. Ne restano… meno. Ne restano meno.')] },
  { nome: 'Il bosco fitto', compito: 'Il sentiero è stretto. Tre colpi con {e} e un albero si sposta: ne escono due assi.',
    apre: [p('Il bosco. Sulla mappa non c’era. La mappa è di quarant’anni fa, gli alberi no.'), o('Chiedete permesso, prima. Io lo faccio sempre, fischio apposta.'), p('Se hai già posato un binario storto, con {q} lo riprendi. Ma solo l’ultimo, e prima che ci arrivi lei.')],
    chi: ['il ghiro Otello, con il letto', 'una civetta con gli occhiali da sole', 'due ghiande e la loro mamma'], sale: ['«Zzz… sì, biglietto… zzz… svegliatemi quando è salato.»', '«Di giorno non ci vedo. Ma il mare, mi dicono, si sente.»', '«Loro vogliono il finestrino. Tutte e due. Lo stesso.»'],
    chiude: [o('Il ghiro russa in fa diesis. Il mio fischio è in fa. Viaggeremo in leggera tensione.'), p('Diciassette binari. Io non dico niente. Diciassette.')] },
  { nome: 'Le pecore sui binari', compito: 'Dove c’è una pecora il binario non entra. {s}: fischia, e loro si spostano.',
    apre: [p('Pecore.'), o('Pecore! Buongiorno, signore!'), p('Non si spostano. Non si spostano mai. Una volta ho aspettato un giovedì intero.'), o('Fischia, no? Che lavoro facciamo? <b>{s}</b>, due dita in bocca, e vai.')],
    chi: ['la lattaia Bice, con sei bidoni', 'una pecora che ha deciso così'], sale: ['«Il latte col sale viene formaggio. È una teoria. Vengo a verificarla.»', '«Beee.» <i>(Ha il biglietto.)</i>'],
    chiude: [p('Una pecora ha il biglietto.'), o('E allora? Tu il tuo ce l’hai?'), p('…Io sono il capostazione.'), o('Appunto.')] },
  { nome: 'Due fiumi', compito: 'Sull’acqua i binari non stanno: servono le assi. Prendile dal mucchio o dagli alberi, e posale con {e}.',
    apre: [p('Qui c’era il ponte. L’hanno smontato per fare una barca, e la barca per fare una porta. La porta è a casa mia.'), o('Un ponte è una strada che si fida. Due assi, Arin, e io passo in punta di ruote.'), p('Le assi stanno sotto un braccio, i binari sotto l’altro. Si può fare. L’ho visto disegnato.')],
    chi: ['Amleto il barcaiolo, mai visto il mare', 'un pesce in una boccia, con il suo papero', 'il professor Ugo, che studia le onde sui libri'], sale: ['«Quarant’anni che remo in un fiume che va al mare. E mai una volta che mi abbia portato con sé.»', '«Lui torna a casa. Io lo accompagno. Poi si vedrà chi piange.»', '«Ho scritto nove volumi sulle onde. Il decimo vorrei scriverlo bagnato.»'],
    chiude: [o('Ho sentito il fiume sotto. Mi ha detto: ci vediamo giù.'), p('I fiumi dicono sempre così.')] },
  { nome: 'La pietraia di notte', compito: 'Di notte si vede solo dove guarda Ortensia. Cerca la strada tra i sassi, prima che ci arrivi lei.',
    apre: [o('Di notte ho un faro solo. L’altro l’ho prestato a un teatro.'), p('Io di notte i binari li conto due volte. Vengono quindici tutte e due, purtroppo.'), o('Palmiro. Se resto senza, che faccio?'), p('…Non restiamo senza.'), o('Non hai detto «non resti». Hai detto «non restiamo». Me lo segno.')],
    chi: ['il lampionaio Gedeone, con la scala', 'una lucciola e il suo bagaglio, che è lei', 'nonna Tecla, che non dorme comunque'], sale: ['«I lampioni li ho accesi tutti. Il sole, in mare, chi lo spegne? Vado a vedere.»', '«Occupo poco. Se do fastidio mi spengo. Ma non ci riesco.»', '«Alla mia età si dorme poco. Tanto vale farlo in viaggio.»'],
    chiude: [p('È lei che ha paura, di notte. Io tengo il conto ad alta voce, così sente che ci sono.'), o('Lo so che lo fai per me, riccio. Le locomotive hanno un udito tremendo.')] },
  { nome: 'La coincidenza', compito: 'Il Puntuale passa e non guarda in faccia a nessuno. Tira la leva del segnale ({e}) prima che Ortensia attraversi.',
    apre: [p('Il <b>Puntuale</b>. Il rapido. Passa, e quando è passato ti accorgi che avevi un cappello.'), o('Quel damerino cromato. Quarant’anni fa mi chiamava «zia».'), p('I suoi binari non si toccano. Ma dove li incrociamo c’è già il passaggio: da noi, non costa niente.')],
    chi: ['Mirella la gelataia, con gli stecchi', 'il maestro Aldo, col pianoforte', 'un capostazione che ha perso il treno'], sale: ['«Ho tenuto tutti gli stecchi. Tutti. Un giorno serviranno a qualcosa, dicevo.»', '«Il pianoforte lo accordo al mare. Ha bisogno di umidità e di scuse.»', '«Ho perso il treno. Il mio. Ero il capostazione. Non ne voglio parlare.»'],
    chiude: [o('Hai sentito? Ha fischiato. Il Puntuale. A me! Ha detto: «Buon viaggio, zia».'), p('È arrivato in ritardo di undici secondi. Per salutarti.')] },
  { nome: 'Il passo della neve', compito: 'Il gelo incolla i binari: a staccarli ci vuole più tempo. Nella neve alta si cammina piano.',
    apre: [p('Dodici.'), o('Dodici cosa?'), p('Dodici binari. Io l’ho detto.'), o('Arin, ascolta. Lassù fa freddo, e il mio fuoco è vecchio. Se mi fermo nella neve, magari non riparto. Te lo dico perché Palmiro non lo direbbe.'), p('Non lo dicevo perché non succede.')],
    chi: ['un pupazzo di neve, in partenza', 'la postina Ines, con una lettera per il mare', 'il signore che sta sempre alla finestra'], sale: ['«Lo so. Lo so cosa succede al mare. Voglio vederlo lo stesso.»', '«Indirizzo: “Il mare, ultimo piano in basso”. Da quarant’anni torna indietro.»', '«Ho guardato passare Ortensia ogni giorno, da lontano. Oggi ho pensato: e se passo io?»'],
    chiude: [o('Lo senti? Aria diversa. Punge. Sa di… di pastasciutta prima di buttarla.'), p('È sale, Ortensia.'), o('È sale!'), p('Ne sono arrivati sei. <b>Sei</b>. Gli altri il gelo li ha spaccati. Io adesso mi siedo un attimo.')] },
  { nome: 'L’ultimo tratto', compito: 'Sei binari. Ma davanti alla strada ci sono tutti i passeggeri, e ognuno ha portato qualcosa di lungo e dritto.',
    apre: [p('Con sei non si arriva. Ho fatto il conto sul davanti e sul didietro del foglio. Con sei lei… con sei ci fermiamo.'), o('Va bene, Palmiro.'), p('Non va bene!'), o('Va bene. Avete visto tutti un pezzo di mondo. Io ho avuto una staccionata diversa. Se devo diventare una fioriera, qui c’è una bella luce.'), p('…Arin? Perché stanno scendendo tutti? Dove vanno con quella scala?')],
    chi: [], sale: [], chiude: [] },
];
// who gives what, when it is picked up
export const DONI = { scala: ['Gedeone', 'La scala. Due pezzi. Tanto lassù non c’è più niente da accendere: guarda che tramonto.'], remi: ['Amleto', 'Prendi i remi. Dove andiamo, mi dicono, basta galleggiare.'], letto: ['Otello', 'Zzz… le sponde del letto… zzz… tanto dormo anche per terra.'], piano: ['Il maestro Aldo', 'I tasti. Sì, tutti. Il mare suona da solo, ho sentito dire.'], stecco: ['Mirella', 'Gli stecchi! Lo sapevo! LO SAPEVO che servivano!'] };
export const PARTE = ['In carrozza! Cioè, siamo già in carrozza. In carrozza lo stesso!', 'Pressione buona. Ortopedia, mica tanto.', 'Si va!'];
export const CORTO = ['Strada corta! Corta, corta, corta!', 'Ne vedo due, e poi erba.', 'Arin? Arin. ARIN.', 'Io non guardo. Ditemi quando posso guardare.'];
export const FUORI_B = ['Ecco, erba. Fresca, peraltro. Mettine un altro e riparto.', 'Ci siamo fermati! Ci siamo… no, no. È solo una pausa. Vero che è solo una pausa?', 'Tutto a posto! Otto bottoni saltati, ma a posto.'];
export const RIPARTE = ['Ah! Riparto. Vedi, Palmiro? Riparto.', 'Le ruote si ricordano. Brave.', 'Dov’eravamo?'];
export const ZUCCA = 'Siamo in un angolo senza uscita. Riprendi l’ultimo binario con {q}, finché si può.';
export const SVUOTA = 'Il mucchio è finito. Adesso quelli <b>dietro</b> a Ortensia: la strada fatta diventa quella da fare.';
export const RAPIDO = ['Arriva il Puntuale! La leva, la leva!', 'Sento vibrare. È lui. Il segnale!', 'Rosso! Metti rosso a quel damerino!'];
export const SPINTA = 'Permesso! Il Puntuale è passato… e noi siamo finiti un po’ nel prato. Un attimo.';
export const GIUNTO = ['I binari della stazione! Ci siamo! Tutta, Ortensia!', 'Attaccati! Siamo attaccati! Lasciala correre!'];
export const SOLO_LEI = 'Aspettava qualcuno, lì. Lo passo a prendere io al ritorno, se c’è un ritorno.';
// the sea
export const MARE = [
  [o('Palmiro. È finito il mondo.'), p('No. È il mare.'), o('È… È tutto lì? Cioè: è TUTTO lì?')],
  [p('I binari finiscono qui. Non ce n’è altri. Arin, non ce n’è altri, io… Ortensia, devo dirtelo. Ti stai…'), o('Mi sto fermando.')],
  [o('…'), o('Strano. Mi aspettavo che facesse male.'), o('C’è silenzio. Senti? Ah, no. C’è il mare. È lui che fa <i>sciaff</i>, e poi torna indietro, e poi lo rifà. Sempre lo stesso posto, da sempre.'), o('E nessuno gli ha mai detto che è fermo.')],
  [p('Il fuoco. Il fuoco si abbassa. Io non… Scendono tutti. Ecco. Scendono e se ne vanno, e lei…'), o('Lasciali andare, Palmiro. Li ho portati. Era quello che avevo promesso.')],
  [p('Ortensia… non se ne sta andando nessuno.'), p('Stanno appendendo i panni al tuo corrimano.'), o('…Davvero?'), p('E il professore chiede se può fare il caffè sulla caldaia. E il pupazzo di neve vuole stare vicino al finestrino, quello all’ombra.'), o('Allora ci vuole fuoco. Basso. Da caffè.')],
  [o('Sai come si chiama, Arin, una locomotiva che sta ferma, con la luce accesa e la gente dentro?'), o('Io pensavo: fioriera.'), o('Si chiama <b>casa</b>.')],
];
