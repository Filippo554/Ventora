// What Pisola says, who counts sheep for a living and has not slept for three winters.
const P = 'Nonna Pisola', z = (t) => ({ s: P, t });
export const VOCI = {
  incontro: [z('Shh. Parla piano. Sto per addormentarmi.'), z('…'), z('No. Niente. Ci ho creduto un momento.'), z('Sono <b>Pisola</b>. Marmotta. Per mestiere e per natura dovrei dormire sei mesi l\'anno, e sono sveglia da <b>tre inverni</b>.'), z('Per addormentarsi si contano le pecore, no? Io ne avevo <b>quaranta</b>. Di nuvola, sui pascoli di lassù. Una notte di vento sono scappate, e a me non torna più il conto.'), z('E senza nuvole al pascolo, giù da voi non piove. Me l\'hanno fatto notare. Con <b>garbo</b>, ma me l\'hanno fatto notare.'), z('Il cane si chiama <b>Birba</b>. Lei corre, io no. Le serve qualcuno che le dica <b>dove</b>.')],
  entra: ['Salgo a cercarle', 'Un\'altra volta'],
  prima: {
    primo: [z('Eccole, le prime sette. Non pesano niente e hanno paura di tutto.'), z('Le pecore scappano <b>dal</b> cane. Quindi non lo mandi dove sono loro: lo mandi <b>dietro</b>, dalla parte opposta al recinto.'), z('Piano. Una pecora di corsa ne spaventa due. E due spaventate non le conta più <b>nessuno</b>.')],
    ponte: [z('Qui il prato si stringe. Di sotto c\'è solo <b>cielo</b>.'), z('Se una casca non si fa male: rimbalza su una nuvola e torna. Però si <b>offende</b>.')],
    nere: [z('Le <b>nere</b> sono nuvole di temporale. Buone, ma se Birba abbaia vicino… fanno <b>bum</b>.'), z('Bianche a sud, nere a nord. C\'è un cancelletto che gira. Lo comandi tu, io ho le pantofole.')],
    campi: [z('Tre campi, secchi come biscotti. Una pecora sola non fa pioggia. Ma <b>tante, strette strette</b>…'), z('Portale sopra il campo e tienile lì. E quando sono ferme, fai <b>sdraiare</b> Birba.')],
    cresta: [z('Quassù soffia. A <b>folate</b>: senti il fischio, conta fino a uno, e arriva.'), z('Le staccionate riparano. Un pezzetto alla volta, da un riparo all\'altro. Non c\'è fretta. Io ho <b>tutta la notte</b>. Tutte le notti.')],
    lupo: [z('Ferma. Lo vedi, quello là? È <b>Bruma</b>. Un lupo di nebbia.'), z('Gira intorno al gregge da tre inverni. È per colpa sua che sono scappate.'), z('Se si avvicina, falla <b>abbaiare</b>. Lui ha paura della voce. Come tutti.')],
    salto: [z('Ci siamo. Quaranta. Tutte insieme. Non le vedevo così da… non me lo ricordo, e vorrà dire qualcosa.'), z('Quello è il <b>Trampolino</b>. Di là c\'è la valle. Una pecora che salta di lì torna a essere una <b>nuvola</b>.'), z('Tu portale in cima. Salta la prima, e alle altre viene <b>voglia</b>. Io mi siedo. E conto.')],
    conta: [z('…quarantadue… quarantatré… ah, sei tu. Sto dormendo, non si vede?'), z('Fai pure. Una staccionata, un lampione, e loro che <b>saltano</b>. Un minuto. Vediamo fin dove arrivo.')],
  },
  dopo: {
    primo: [z('Sette. Una, due, tre, quattro, cin… <b>yawn</b>. Hai visto? Uno sbadiglio! Erano due anni.')],
    ponte: [z('Sedici. A sedici, una volta, mi si chiudeva un occhio. Adesso mi <b>prude</b>. È un inizio.')],
    nere: [z('Le nere nessuno le conta mai. Dicono che portano temporale.'), z('Portano <b>pioggia</b>. È diverso. E poi dormono come le altre.')],
    campi: [z('Senti che odore? È terra bagnata. Tre campi verdi, e nessuna pecora si è <b>accorta</b> di averlo fatto.')],
    cresta: [z('Trentasette, trentotto… no, aspetta. Ho contato <b>Birba</b>.')],
    lupo: [z('Si è seduto. Non voleva mangiarle. Guardalo: sta dove starebbe una <b>pecora</b>, se ne mancasse una.'), z('Tre inverni a girare intorno a un gregge, e io che pensavo: cosa <b>vuole</b>, quello.'), z('Voleva essere <b>contato</b>.'), z('Vieni con noi, Bruma. Ma dietro. E non farmi il muso lungo. Va bene, il muso lungo ce l\'hai di tuo.')],
  },
  finale: [z('…trentotto. Trentanove. Quaranta.'), z('Quaranta. Tornano. Tornano <b>tutte</b>.'), z('E allora perché sono ancora <b>sveglia</b>?'), z('Ah.'), z('Vai, testone. Salta anche tu. Ti <b>conto</b>.'), z('Quarant… uno.'), z('…')],
  dono: [z('Mh? Che ore sono? Che <b>mese</b> è?'), z('Ho dormito undici giorni. Ho sognato che dormivo. Bellissimo, te lo consiglio.'), z('Tieni. L\'ho filato con quello che le pecore lasciano sulle staccionate. Non scalda e non ripara. Però ci si sta dentro come in un <b>sonnellino</b>.')],
  ancora: ['Trentuno… trentadue… no, quella era un cespuglio.', 'Ho provato col latte caldo. Ho provato coi libri di Bernarda. Ho provato a <b>stare sveglia apposta</b>. Niente.'],
  poi: ['…ventitré… ventiquattro… quella nera no, è già passata…', '…Bruma, giù le zampe dal letto… va bene. Una <b>sola</b>…', '…e se piove, lasciate piovere… sono le mie…'],
  stelle: '…ventuno stelle… no, quelle non le conto… quelle stanno <b>ferme</b>…',
};
