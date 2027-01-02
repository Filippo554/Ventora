// What is said in the Villa of the Papers, and in front of the screen in the meadow.
export const OT = 'Ottone', CE = 'Cesira', NE = 'Nello', MI = 'Mimì', DO = 'Cugina Ida';
export const INCONTRO = [
  { s: OT, t: 'Quattro milioni centododicimila e sei. Quattro milioni centododicimila e sette. Un attimo, che arrivo a cifra tonda.' },
  { s: OT, t: 'Buongiorno. Non mi volto, sto contando. Undici anni fa Mimì ha detto: <b>contate fino a cento</b>. Siamo andati a cercarla, e non c\'era.' },
  { s: OT, t: 'Ho pensato di avere contato troppo in fretta. Così ho ricominciato, e stavolta con calma.' },
  { s: OT, t: 'È un <b>camaleonte</b>. È dentro la Villa delle Tappezzerie, in una di quelle sale. Cesira e Nello guardano le pareti da undici anni. Le pareti, secondo me, guardano loro.' },
  { s: OT, t: 'Ho capito una cosa, verso il due milioni: chi cerca non la troverà mai. Ci vuole qualcuno che sappia <b>nascondersi</b> come lei.' },
  { s: OT, t: 'Tieni, questa è la sua prima muta: l\'ha lasciata qui quel giorno. Toccaci una parete e vedrai. La porta è quella dipinta sul paravento. Io intanto conto.' },
];
export const ENTRA = ['Entra nel paravento', 'Non adesso'];
export const ANCORA = ['Quattro milioni centododicimila e novanta. Trovata? No? Allora continuo, non vorrei mettere fretta a nessuno.', 'Se vedi Cesira dille di bere qualcosa. Nello mangia da solo, Cesira si dimentica.', 'Sai che cosa dirò, quando la trovo? Niente. Undici anni, e non mi è venuto niente. Un abbraccio, forse.'];
export const DONO = [
  { s: MI, t: 'Novantotto. Novantanove. Sst, sto barando: ti parlo mentre conto.' },
  { s: MI, t: 'Ho cucito insieme tutte le mie mute, una per ogni giorno che non mi ricordavo chi ero. È venuto un mantello. Non si mimetizza per niente: si vede da qui a Marta.' },
  { s: MI, t: 'È proprio questo il bello. Tienilo.' },
];
export const STELLE = 'Hai attraversato tutte le sale e nessuno ha mai detto «chi va là». Io ci ho messo undici anni, per diventare così brava. Poi mi è servito qualcuno per smettere.';
export const POI = ['Cento! Arrivo! Ottone, hai la coda fuori. Ottone. La coda.', 'Adesso conto io, perché loro come gufi sono grandi, come nascondigli meno. Nello si nasconde chiudendo gli occhi.', 'Cesira mi ha fatto vedere la torta del mio ottavo compleanno. L\'ha tenuta. È diventata una specie di sasso. L\'ho mangiata.', 'Oggi sono arancione perché sono contenta. Ieri anche. Credo che sia il mio colore, non un\'impressione.'];
// each room: what it is called, what it asks, what is said at the door and at the other end
export const SALE = [
  { nome: 'La Sala delle Rose', sotto: 'tocca la parete, poi fermati', compito: 'Mentre contano, cammina. Quando guardano, addosso devi avere quello che c\'è <b>dietro di te</b>. E non muovere un dito.', apre: [{ s: CE, t: 'Uno, due, tre. Guardo! Nessuno. Uno, due, tre. Guardo! Nessuno. Undici anni, e non mi annoio ancora.' }, { s: NE, t: 'Io un pochino.' }, { s: CE, t: 'C\'è un filo d\'aria. Hai lasciato aperto il paravento, Nello?' }], fine: [{ s: NE, t: 'Cesira. Mi è sembrato che una rosa camminasse.' }, { s: CE, t: 'È primavera, Nello.' }], ricordo: 'Il primo nascondino. Mi hanno trovata in un minuto, perché <b>ridevo</b>.' },
  { nome: 'Il Campionario', sotto: 'rotoli, e tre pareti diverse', compito: 'I rotoli sui piedistalli si copiano come le pareti. Scegli la carta che avrai dietro <b>dove ti fermi</b>, vista da chi guarda.', apre: [{ s: CE, t: 'Righe, limoni, rose. Mimì diceva: dimmi dove mi fermo, e ti dico chi sono.' }, { s: NE, t: 'E noi?' }, { s: CE, t: 'E noi la vedevamo lo stesso, perché agitava la coda.' }], fine: [{ s: NE, t: 'Cesira, i limoni hanno starnutito.' }, { s: CE, t: 'Sono limoni, Nello. Sono acidi.' }], ricordo: 'Qui ho imparato a non ridere. Ho resistito <b>un\'ora intera</b>. Ero fierissima.' },
  { nome: 'Il Salone dei Tappeti', sotto: 'Cesira guarda dall\'alto', compito: 'Chi guarda da lassù, dietro di te vede il <b>pavimento</b>. Conta quello che hai sotto i piedi, e un poco più in là.', apre: [{ s: CE, t: 'Da quassù si vede tutto. Bei tappeti. Tre, no? Tre.' }, { s: NE, t: 'Ieri erano quattro.' }, { s: CE, t: 'Ieri contavi tu.' }], fine: [{ s: CE, t: 'Quattro tappeti. Hai ragione, Nello. Tre. No, tre.' }], ricordo: 'Qui mi sono passati sopra. Cesira ha detto: <b>che bel tappeto</b>. Aveva le zampe fredde.' },
  { nome: 'Mezzo e Mezzo', sotto: 'il petto e le gambe, ognuno per sé', compito: 'Dietro di te ci sono <b>due</b> carte, una sopra l\'altra. {q} copia solo per il petto, {r} solo per le gambe.', apre: [{ s: NE, t: 'Questa sala l\'hanno tappezzata in due, e non si parlavano.' }, { s: CE, t: 'Mimì qui non si è mai nascosta bene. Le spuntavano sempre i piedi.' }], fine: [{ s: CE, t: 'Nello, ho visto un paio di gambe.' }, { s: NE, t: 'E il resto?' }, { s: CE, t: 'Il resto era in ordine.' }], ricordo: 'Ho sentito Ottone dire: <b>è troppo brava</b>. Mi è sembrato un complimento. Ci ho pensato per anni.' },
  { nome: 'I Paraventi in Viaggio', sotto: 'la parete si sposta', compito: 'Lo sfondo giusto <b>passa</b>, e non aspetta. Fermati dove lo avrai dietro quando aprono gli occhi.', apre: [{ s: NE, t: 'Li ho messi sulle ruote io. Se non la troviamo noi, magari la trovano loro.' }, { s: CE, t: 'I paraventi, Nello?' }, { s: NE, t: 'Sono undici anni che provo di tutto.' }], fine: [{ s: NE, t: 'Cesira, secondo te ci sta ancora giocando?' }, { s: CE, t: 'Certo che ci sta giocando.' }, { s: CE, t: '…Vero?' }], ricordo: 'Da qui non sentivo più contare. Ho pensato: <b>hanno smesso</b>. Ho pensato: fanno bene.' },
  { nome: 'Da Due Parti', sotto: 'quattro occhi a destra, quattro a sinistra', compito: 'Ti guardano da <b>due lati</b>: ognuno vede dietro di te la parete dell\'altro. Cerca il punto dove vanno bene a tutti e due.', apre: [{ s: DO, t: 'Siamo venuti anche noi cugini! Chi cerchiamo?' }, { s: CE, t: 'Mimì. È alta così, ed è di colore.' }, { s: DO, t: 'Di che colore?' }, { s: CE, t: '…Nello, di che colore era?' }], fine: [{ s: NE, t: 'Era del colore di quando rideva.' }, { s: CE, t: 'Questo non aiuta i cugini, Nello. Però sì.' }], ricordo: 'Era il mio compleanno. Sul tavolo c\'era una torta. Ho creduto che fosse <b>di qualcun altro</b>.' },
  { nome: 'La Sala che Cambia Idea', sotto: 'le pareti si girano', compito: 'Ogni cinque secondi le pareti cambiano carta. Quando si girano, <b>cambia anche tu</b>: i rotoli sono lì accanto.', apre: [{ s: CE, t: 'Questa sala non si decide mai. Mi fa girare la testa.' }, { s: NE, t: 'Tu la testa la giri apposta, Cesira.' }], fine: [{ s: NE, t: 'C\'è una porta che non avevo mai visto.' }, { s: CE, t: 'È dello stesso colore del muro. Undici anni, Nello. Undici anni che ci appendiamo il cappello.' }], ricordo: 'Ho provato a tornare <b>del mio colore</b>. Non mi ricordavo più quale fosse.' },
  { nome: 'Tana', sotto: 'stavolta, fatevi vedere', compito: 'Mimì, per abitudine, vi copre tutti e due. Copiate una carta che <b>stona</b> e mettetevi dove chi guarda non può sbagliarsi.', ricordo: '' },
];
export const TROVATA = [
  { s: MI, t: '…' }, { s: MI, t: 'Mi passi davanti da sette sale. Nella seconda eri dei limoni: niente male.' }, { s: MI, t: 'Nessuno mi trova mai. All\'inizio era bello.' },
  { s: MI, t: 'Poi ho smesso di sentirli contare e ho pensato: si sono stancati, sono andati a casa. Allora tanto valeva diventare una parete. Le pareti non aspettano nessuno.' },
  { s: MI, t: 'Come? Stanno <b>ancora contando</b>?' }, { s: MI, t: '…Tutti e tre?' },
  { s: MI, t: 'Vorrei uscire. Ma quando qualcuno mi guarda, mi copro. Non lo decido io: succede. Mi porti tu? In testa, se non ti dispiace. Peso come un cappello.' },
];
// said while one stands there. per: how many look
export const PRONTI = [
  [{ s: MI, t: 'Comincia da Cesira. Una sola. Una la reggo.' }],
  [{ s: CE, t: '…Nello. Nello, vieni a vedere. C\'è un pezzo di muro che non c\'entra niente col muro.' }, { s: MI, t: 'Mi sta guardando. Mi sta proprio guardando! …Oh. Vi ho coperti di nuovo. Scusa. È l\'<b>abitudine</b>.' }],
  [{ s: NE, t: 'Ha le orecchie. Cioè, non le ha. È lei che non le ha.' }, { s: CE, t: 'Chiama Ottone.' }, { s: OT, t: 'Sono arrivato a quattro milioni centotredicimila. Spero che sia importante.' }, { s: MI, t: 'Tutti e tre insieme. Se adesso scappo, mi tieni?' }],
];
export const SCELTA = ['Ti tengo.', 'Sono loro che tengono te.'];
export const TANA = [
  { s: OT, t: 'Ti vedo.' }, { s: CE, t: 'Ti vedo.' }, { s: NE, t: 'Ti vedo! Ti vedo ti vedo ti vedo!' },
  { s: MI, t: 'Avete contato per undici anni.' }, { s: OT, t: 'Avevi detto fino a cento. Poi ho pensato che cento fosse poco.' }, { s: MI, t: 'Io credevo che aveste smesso di cercarmi.' }, { s: CE, t: 'E noi credevamo che tu fossi troppo brava.' },
  { s: NE, t: 'Mimì. Sei arancione.' },
  { s: MI, t: 'Davvero?' }, { s: NE, t: 'È quello. È quello di quando rideva.' }, { s: MI, t: 'Allora tocca a me dirlo.' },
];
export const FUORI = [{ s: MI, t: '<b>Tana</b> per tutti!' }, { s: OT, t: 'Un\'altra?' }, { s: MI, t: 'Un\'altra. Però conto io. Fino a cento, Ottone: cento e basta.' }];
export const VISTO = ['Ti vedo! …Non sei Mimì. Scusa. Ricomincia pure.', 'Ti vedo! Ah. Per un attimo ci ho sperato. Torna alla tana, dai.', 'Ho trovato! Ah, no. Non è Mimì. Da capo.', 'Ti vedo! Mimì non si muoveva così. Mimì non si muoveva affatto.'];
export const CHIVALA = ['Chi va là?', 'Chi si muove?', 'Mh?'];
