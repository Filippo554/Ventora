// What Scaglia says. He speaks softly: for thirty years a sneeze would have been enough.
const P = 'Scaglia', z = (t) => ({ s: P, t });
export const VOCI = {
  incontro: [z('Piano. <b>Piano</b>. Dove metti i piedi?'), z('Scaglia, custode della Lunga Fila. Attraversa tutta la casa, dalla porta al <b>salone</b>. È in piedi da <b>trent\'anni</b>.'), z('L\'abbiamo cominciata in due. <b>Tessa</b> dipingeva le tessere, io le mettevo in fila. Poi sono rimasto io, e la metà delle tessere in una scatola.'), z('Mancano sei pezzi di strada. Io ho gli artigli che <b>tremano</b>, ormai. Tu invece cammini come chi non ha paura di far cadere le cose.')],
  entra: ['Fammi vedere la fila', 'Un\'altra volta'],
  prima: {
    corridoio: [z('Cammina, e le tessere ti vengono <b>dietro</b>. Parti da quella d\'oro, arriva alla campana grande.'), z('Quando è pronta la proviamo. Cioè la provi <b>tu</b>. Io intanto mi appallottolo.')],
    cucina: [z('Il secchio si è rovesciato nel milleottocento e qualcosa. Sul bagnato le tessere <b>scivolano</b>, ma la biglia passa sopra.')],
    libreria: [z('Una tessera piccola può buttare giù un libro grande, se in mezzo ce n\'è uno <b>medio</b>. Me l\'ha insegnato Tessa. Non parlava solo di libri.'), z('Le campane grandi qui sono <b>due</b>. Una fila si può dividere.')],
    giochi: [z('Il trenino si prende il suo tempo. Lascialo fare: una fila non è in <b>ritardo</b> finché qualcosa si muove.')],
    soffitta: [z('Il cancello si apre con la leva, ma la fila corre <b>più in fretta</b> del cancello.'), z('Il carillon era di Tessa. Fa tre giri e un quarto. È il tempo giusto per <b>aspettare</b> qualcuno.')],
    salone: [z('Eccolo. <b>Millecinquecentododici</b> tessere, una accanto all\'altra. Le ultime le ho messe da solo.'), z('È sempre stato così: bianco. Tessa diceva che c\'era sopra un <b>disegno</b>. Io l\'ho guardato per trent\'anni e non l\'ho mai visto.')],
    libera: [z('Questa stanza è vuota. Settecento tessere e nessuna <b>campana da raggiungere</b>, se non ti va.')],
  },
  dopo: {
    corridoio: [z('…È già finita? Ho tenuto gli occhi chiusi.'), z('Faceva un bel <b>rumore</b>, però.')],
    cucina: [z('Questa volta ho guardato con <b>un occhio</b>. La biglia l\'ho vista. Tutta.')],
    libreria: [z('Dal libricino all\'atlante. Tessa rideva sempre, su quel <b>tonfo</b>.')],
    giochi: [z('Hai sentito il fischio? Trent\'anni fermo, e il trenino <b>si ricordava</b> la strada.')],
    soffitta: [z('Non mi sono appallottolato. Si è <b>visto</b>?'), z('Adesso resta il salone. E lì, se cade, cade <b>tutto</b>.')],
  },
  spinta: [z('Aspetta. Questa la <b>guardo</b>.'), z('Una fila in piedi è una promessa. Io ho avuto paura che, a mantenerla, <b>finisse</b>.'), z('Va bene. Dai la spinta.')],
  finale: [z('…'), z('È la valle. All\'alba. E sulla collina ci siamo <b>tutti</b>.'), z('Guarda: quella col vestito rosso è lei. Quello accanto, con le scaglie, sono io. E mi tiene per <b>mano</b>.'), z('L\'ha dipinto <b>dietro</b>. Trent\'anni in piedi, e per vederlo bisognava lasciarla <b>cadere</b>.'), z('Sai qual è la cosa bella delle tessere? Che domani si <b>rialzano</b>.')],
  dono: [z('Ho finito la scatola di Tessa. In fondo c\'era questo: un mantello di <b>scaglie</b>, cucite una a una. Le mie, quelle che perdevo.'), z('Le teneva da parte. E io che credevo le buttasse. Prendilo, sta meglio su chi <b>cammina</b>.')],
  ancora: ['La fila aspetta. È brava, in questo.', 'Ho spazzato il corridoio. Con una <b>piuma</b>, da lontano.'],
  poi: ['Stamattina ne ho fatta cadere una <b>apposta</b>. Poi un\'altra. Poi ho riso da solo.', 'La stanza vuota è tua. Settecento tessere: fai tutto il <b>rumore</b> che vuoi.', 'Il salone lo rialzo ogni sera. Ogni mattina scelgo da che parte <b>cominciare</b>.'],
  stelle: 'Diciotto stelle. Tessa ti avrebbe dato in mano il <b>pennello</b>.',
};
