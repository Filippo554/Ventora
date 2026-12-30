// Bestiario ("Creature"): ogni specie che Arin ha sconfitto, con dove vive e come affrontarla.
// Le voci si sbloccano alla prima vittoria (i boss dai flag della storia) e contano le vittorie.
import { MAGE_ON } from './features.js';
export const BEASTS = [
  { id: 'gelatina', name: 'Gelatina', where: 'Prati della valle · Tempio delle Radici',
    desc: 'Una goccia di linfa che ha preso vita. Saltella verso chi si avvicina e si scioglie al primo fendente deciso. Nel tempio ce ne sono di blu, di viola e d\'ambra.',
    tip: 'Due colpi bastano. Quando si raccoglie per il balzo, fai un passo di lato.' },
  { id: 'pipistrello', name: 'Pipistrello', where: 'Selva Antica · Tempio delle Radici',
    desc: 'Dorme appeso nel buio finché non sente dei passi. Allora gira in tondo sopra la tua testa e si getta in picchiata.',
    tip: 'Colpiscilo quando scende, o abbattilo con una freccia mentre gira.' },
  { id: 'cavaliere', name: 'Cavaliere dei Rovi', where: 'Margini della Selva · Tempio delle Radici',
    desc: 'Un\'armatura vuota tenuta insieme dai rovi. Para i colpi che arrivano da davanti con il suo scudo di corteccia.',
    tip: 'Giragli intorno, oppure tieni premuto l\'attacco: il fendente rotante passa oltre lo scudo.' },
  { id: 'occhio', name: 'Occhio di Pietra', where: 'Tempio delle Radici',
    desc: 'Una torre di pietra con un occhio infuocato. Quando ti vede apre la palpebra e scaglia sfere di fuoco.',
    tip: 'Colpisci l\'occhio quando è aperto, oppure para la sfera di fuoco con lo scudo: tornerà indietro e lo colpirà.' },
  { id: 'scheletro', name: 'Scheletro dei Campi', where: 'Campi della valle, solo di notte',
    desc: 'Quando cala il buio, le ossa dei soldati di un tempo risalgono dalla terra con l\'ascia in pugno. All\'alba tornano a dormire.',
    tip: 'Para il colpo d\'ascia con lo scudo e rispondi subito, prima che rialzi l\'arma.' },
  { id: 'stregone', name: 'Scheletro Stregone', where: 'Campi e Rovine della valle, solo di notte',
    desc: 'Uno scheletro che ricorda ancora qualche incantesimo. Resta lontano, arretra se ti avvicini e raccoglie sulla punta del bastone una sfera di fuoco viola.',
    tip: 'Alza lo scudo quando la sfera parte: tornerà dritta verso di lui. Se lo raggiungi mentre prepara l\'incantesimo, non fa in tempo a difendersi.' },
  { id: 'granchio', name: 'Granchio di Marea', where: 'Spiaggia della Costa dell\'Ovest',
    desc: 'Dorme sepolto nella sabbia con gli occhi appena fuori. Gira di lato, chele alzate, e da davanti non lascia passare niente.',
    tip: 'Para la sua chela con lo scudo: finirà a pancia all\'aria, e lì il guscio non lo protegge.' },
  { id: 'regranchio', name: 'Re Granchio', boss: true, where: 'Spiaggia della Costa dell\'Ovest',
    desc: 'Grande come un carro, con il guscio color vino. Gli piace tutto ciò che luccica: per questo si è portato via la lente del faro.',
    tip: 'Para il suo affondo o allontanati quando alza le chele: dopo il colpo restano piantate nella sabbia per un attimo.' },
  { id: 'scorpione', name: 'Scorpione delle Dune', where: 'Il Mare di Sabbia',
    desc: 'Lucido come una castagna. Gira intorno a chi arriva, alza la coda finché la punta si accende, e poi la pianta giù.',
    tip: 'Quando la punta si accende, spostati o alza lo scudo: il pungiglione resta nella sabbia e lui non può più scappare.' },
  { id: 'mordisabbia', name: 'Mordisabbia', boss: true, where: 'La fossa, nel Mare di Sabbia',
    desc: 'La regina delle formicheleone. Vive in fondo al suo imbuto e beve l\'oasi da sotto, un palmo a ogni luna.',
    tip: 'Se morde a vuoto le tenaglie restano piantate. Ma il colpo migliore è arrivare dall\'alto sullo scudo, a tutta velocità: si ribalta a pancia in su.' },
  { id: 'saltaragna', name: 'Saltaragna', where: 'Il Regno nell\'Erba',
    desc: 'Otto zampe, otto occhi e nessuna pazienza. Grande come un\'unghia, oppure come un vitello: dipende da chi la guarda.',
    tip: 'Prima di saltare si accuccia sempre. Alza lo scudo: rimbalza, e finisce con le zampe all\'aria.' },
  { id: 'damafalce', name: 'Dama Falce', boss: true, where: 'La grande foglia, nel Regno nell\'Erba',
    desc: 'Una mantide che ha letto tutti i romanzi di cappa e spada, o almeno ci è passata sopra. Saluta prima di ogni duello, e anche dopo.',
    tip: 'Para il fendente quando una lama brilla: resterà incastrata. Se le lame si accendono di rosso tutte e due, rotola via. Quando sparisce, segui i passi sulle foglie.' },
  { id: 'gommino', name: 'Gommino', where: 'La Tela Bianca',
    desc: 'Una gomma con due occhi e molto zelo. Cancella dove cammina, e poi si gira a guardare com\'è venuto pulito.',
    tip: 'Bianco sul bianco non si vede: cerca i due puntini neri, o lancia il colore nella scia.' },
  { id: 'dubbio', name: 'Il Dubbio', boss: true, where: 'La Tela Bianca, la radura',
    desc: 'Non distrugge niente: toglie solo quello che non va. Il guaio è che, a guardare bene, non va mai niente.',
    tip: 'La spada passa nel bianco. Coloralo finché non si vede tutto, poi colpisci. Quello vero lascia la scia.' },
  { id: 'croma', name: 'Croma', where: 'Il Grande Organo',
    desc: 'Una nota scappata dallo spartito. Non cammina: rimbalza sul battito, e non ha mai saltato una battuta in vita sua.',
    tip: 'Sul quarto battito si accuccia, sul primo si lancia. Spostati, poi colpisci: a tempo il colpo vale doppio.' },
  { id: 'contrattempo', name: 'Il Contrattempo', boss: true, where: 'Il palco del Grande Organo',
    desc: 'Un metronomo in ritardo di mezzo battito da cent\'anni. A furia di sentirselo dire, si è convinto che siano gli altri in anticipo.',
    tip: 'Una battuta la suona, quella dopo arriva. Salta le onde rosa, rispedisci le note gialle: quando perde il conto barcolla in avanti.' },
  { id: 'talpalatta', name: 'Talpa di latta', where: 'Il Luna Park',
    desc: 'Molla, latta e una gran voglia di sbucare. Al buio è rimasta sotto per anni, e ha ancora il conto dei colpi presi.',
    tip: 'Quella con l\'elmetto vuole due colpi e vale tre punti. Quella con gli occhiali è la nonna: lasciala guardare.' },
  { id: 'magnifico', name: 'Sua Grandezza Magnifico', boss: true, where: 'La cupola del Museo del Colpo d\'Occhio',
    desc: 'Un busto alto mezzo metro. Per sembrare il più grande di tutti ha imparato a stare vicinissimo a chi lo guarda.',
    tip: 'Quando resta senza fiato allontanati finché sembra piccolo, prendilo con lo sguardo e posalo ai tuoi piedi.' },
  { id: 'saltamolla', name: 'Saltamolla', boss: true, where: 'La pista degli autoscontri del Luna Park',
    desc: 'Il primo gioco del Luna Park. Ha spento le luci per tornare a sorprendere qualcuno, e ha aspettato il momento giusto finché non c\'era più nessuno.',
    tip: 'Conta la musichetta: all\'ultima nota salta. Via dall\'ombra, e quando la molla ciondola fuori vagli addosso con lo scatto.' },
  { id: 'valigino', name: 'Valigino', where: 'Il Treno delle Cose Perdute',
    desc: 'Una valigia che nessuno è mai venuto a prendere. Ha aspettato così a lungo che le sono cresciuti i denti.',
    tip: 'Prima di mordere spalanca il coperchio. Se morde lo scudo si ribalta, coi piedi per aria.' },
  { id: 'dimenticanza', name: 'La Dimenticanza', boss: true, where: 'In coda al treno',
    desc: 'Una nebbia che mangia i vagoni e, con loro, il fatto che ci siano mai stati. Sta cercando qualcosa, e non sa cosa.',
    tip: 'La nebbia non si può colpire. Un ricordo nel forno la illumina: allora abbassa il mento, e la spada la trova.' },
  { id: 'tarlo', name: 'Tarlo', where: 'L\'Orto delle Lune',
    desc: 'Mangia la luna un morso alla volta, partendo dal ripieno. Ha tre paia di piedi e nessun senso di colpa.',
    tip: 'Arrotolato fa il giro della luna e torna alle spalle. Paralo con lo scudo, e resta a pancia in su.' },
  { id: 'retarlo', name: 'Re Tarlo', boss: true, where: 'L\'Orto delle Lune, la Luna Piena',
    desc: 'Aveva fame di luce, e ne ha mangiata tanta da non entrare più in nessun buco. Era solo il suo modo di crescere.',
    tip: 'Lascia il cerchio prima che salti fuori. Quando si tuffa di testa salta le onde, e poi colpisci la coda.' },
  { id: 'lupoombra', name: 'Lupo di cartone', where: 'Il Teatro delle Ombre',
    desc: 'Ritagliato in un pomeriggio di pioggia. Ringhia benissimo, ma la canna che lo regge si vede.',
    tip: 'Si accuccia prima di saltare. Salta anche tu, oppure aspetta che riprenda fiato.' },
  { id: 'corvoombra', name: 'Corvo di cartone', where: 'Il Teatro delle Ombre',
    desc: 'Due ali, uno spago e un punteruolo per gli occhi. Gracchia una volta sola, per educazione.',
    tip: 'Dopo il verso si tuffa con una curva sempre uguale. Colpiscilo mentre risale.' },
  { id: 'ragnoombra', name: 'Ragno sul filo', where: 'Il Teatro delle Ombre',
    desc: 'Scende dal soffitto quando passa qualcuno. Il suo burattinaio ha un gran senso del tempo.',
    tip: 'Se il filo trema, non fermarti lì sotto. A terra resta un momento, ed è il momento buono.' },
  { id: 'burattino', name: 'Granatiere di cartone', where: 'Il Teatro delle Ombre',
    desc: 'Cappello alto, scudo largo, idee poche. Fa la guardia a una fiera che non esiste.',
    tip: 'Davanti para tutto. Saltalo e colpisci la schiena, oppure approfitta quando ha appena affondato la lancia.' },
  { id: 'lemani', name: 'Le Mani', boss: true, where: 'Il Teatro delle Ombre, il palco nudo',
    desc: 'L\'ombra di Fosco. È stata lupo, aquila e ragno per trent\'anni, e nessuno le ha mai detto brava.',
    tip: 'Schiva, e colpisci le dita quando restano piantate nelle assi. Se spegne la luce, corri a una lampada.' },
  { id: 'omino', name: 'Omino di carta', where: 'Il Libro delle Parole',
    desc: 'Nato da un colpo di forbici insieme ai suoi fratelli. Si tengono per mano, e vorrebbero che ballassi con loro. Per sempre.',
    tip: 'Quando il girotondo si stringe, rotola fuori o spezza la catena: con uno in meno il cerchio ha un buco.' },
  { id: 'ranacarta', name: 'Rana origami', where: 'Il Libro delle Parole, vicino al mare',
    desc: 'Ventisei pieghe e un pessimo carattere. Se le premi il dorso salta, ma lei preferisce decidere da sola.',
    tip: 'Prima di un salto lungo si schiaccia sulla pagina. Spostati di lato e colpiscila quando atterra.' },
  { id: 'dragocarta', name: 'Il Drago di Carta', boss: true, where: 'Il Libro delle Parole, pagina quarantaquattro',
    desc: 'Un foglio solo, piegato con grande ambizione. In trecento letture non aveva mai visto la pagina dopo.',
    tip: 'È quello che dice la sua frase. Fatti strappare le parole dalla pagina, e mettile al posto giusto.' },
  { id: 'soldatino', name: 'Soldatino di latta', where: 'L\'Ora Zero, nella torre dell\'orologio',
    desc: 'Monta la guardia da un secolo a una scala che nessuno saliva. Spara tappi di sughero e saluta sempre prima di cadere.',
    tip: 'I tappi ricordano da dove sono partiti: rimandaglieli con la Cipolla. E quando la molla finisce resta immobile per qualche secondo.' },
  { id: 'cucu', name: 'Il Cucù', boss: true, where: 'In cima all\'Ora Zero',
    desc: 'Ha cantato ottocentomila ore, e alla fine sbadigliava anche il gatto. Voleva solo che qualcuno alzasse la testa.',
    tip: 'Quando si conficca nel pavimento, colpiscila. Rimandale le pigne finché è affacciata, e quando scappa in casa riavvolgi lei.' },
  { id: 'ottone', name: 'Ottone, il Vecchio Polpo', boss: true, where: 'Il gorgo, nel mare di Ponente',
    desc: 'Grande come una casa, con otto braccia e una sola passione: il bronzo. Portava la campana del molo come cappello, e gli stava benissimo.',
    tip: 'Colpisci con i sugheri le braccia che escono dall\'acqua: quando alza la testa per protestare, suonagli la campana.' },
  { id: 'morvath', name: 'Morvath, Cuore di Rovo', boss: true, where: 'Camera del Custode · Tempio delle Radici',
    desc: 'Il Custode delle Radici, soffocato dai rovi fino a dimenticare chi era. Il suo guscio di corteccia respinge ogni lama.',
    tip: 'Quando apre l\'occhio, colpiscilo con una freccia: stordito, non può difendersi dalla spada.' },
  { id: 'folletto', name: 'Folletto del Vento', where: 'Rupi del Vento · Tempio dei Venti',
    desc: 'Una sfera di vento con un occhio solo. Volteggia lontano dalle spade e soffia raffiche che spingono giù dalle rupi.',
    tip: 'Le frecce lo prendono male: un colpo del Guanto del Vento lo butta a terra.' },
  { id: 'sentinella', name: 'Sentinella di Pietra', boss: true, where: 'Sala della Sentinella · Tempio dei Venti',
    desc: 'La guardiana della sala: un gigante di pietra che si sveglia quando qualcuno entra. Davanti è uno scudo che cammina.',
    tip: 'Dopo un colpo a terra resta incastrata per un attimo: è lì che devi colpire. Alle spalle è scoperta.' },
  { id: 'strix', name: 'Strix, Signora della Tempesta', boss: true, where: 'Nido della Tempesta · Tempio dei Venti',
    desc: 'La custode del Cuore dei Venti. Qualcosa l\'ha svegliata, e da allora trattiene il vento buono tutto per sé.',
    tip: 'Quando scende a raccogliere la tempesta, colpiscila con il Guanto del Vento o una freccia: a terra, la spada la raggiunge.' },
  { id: 'nembo', name: 'Nembo', where: 'Isole di Zefira',
    desc: 'Una nuvoletta di temporale con un pessimo carattere. Si gonfia, diventa nera e lascia cadere un fulmine dentro il cerchio che ha disegnato sull\'erba.',
    tip: 'Esci dal cerchio prima che si chiuda. Il Guanto del Vento le soffia via il temporale e la lascia stordita.' },
  { id: 'medusa', name: 'Medusa Lanterna', where: 'Tempio delle Maree',
    desc: 'Nuota nell\'aria umida del tempio come se fosse acqua. Di tanto in tanto crepita di luce gialla, e chi la tocca se ne pente.',
    tip: 'Quando è gialla lascia stare la spada: aspetta che si spenga, oppure usa una freccia. Il rampino la tira a te e la stordisce.' },
  { id: 'levania', name: 'Levania, Serpente delle Maree', boss: true, where: 'Abisso di Levania · Tempio delle Maree',
    desc: 'Custodisce la perla che dà il ritmo al mare. Da quando il faro si è spento non distingue più il giorno dalla notte, e trattiene ogni onda.',
    tip: 'Quando la perla brilla, agganciala con il rampino. Lo scudo le rimanda i getti d\'acqua, e il Canto delle Maree la lascia in secca.' },
  { id: 'falena', name: 'Falena di Cenere', where: 'Tempio della Brace',
    desc: 'Nata dalla cenere dei bracieri spenti. Ha freddo da così tanto tempo che si getta su qualunque fiamma, e finisce sempre per soffocarla.',
    tip: 'Accendi un braciere: ci si tufferà dentro da sola. Oppure abbattila prima che raggiunga Favilla.' },
  { id: 'brontea', name: 'Brontea, Testuggine della Fornace', boss: true, where: 'Fornace di Brontea · Tempio della Brace',
    desc: 'Porta sul dorso la fornace che scaldava la valle. Quando il fuoco si è spento si è addormentata, e nei suoi sogni c\'è soltanto gelo.',
    tip: 'Quando prende fiato, una freccia accesa nel camino la manda a gambe all\'aria: è allora che il cuore è scoperto.' },
  { id: 'ombra', name: 'Ombra Muta', where: 'Dove il canto si è spento',
    desc: 'Un mantello vuoto con una maschera di porcellana. Non è cattiva: si è solo dimenticata che suono avesse la propria voce.',
    tip: 'Quando è trasparente la lama la attraversa. Aspetta che si faccia solida per scattare: scansati, poi colpisci.' },
  { id: 'silenzio', name: 'Il Silenzio', boss: true, where: 'Il Cuore del Silenzio',
    desc: 'È più antico dell\'Albero Madre e abita tra una nota e l\'altra. Per cento anni nessuno si è mai fermato ad ascoltarlo.',
    tip: 'Rimanda le sue note con lo scudo, fai suonare le campane, aggancialo quando si china, riaccendi la luce. E poi suona per lui.' },
  { id: 'talpona', name: 'La Talpona', boss: true, where: 'La miniera di Monte Brace',
    desc: 'Una talpa grande come una casa, con un casco da minatore troppo piccolo. Non ce l\'ha con nessuno: vuole solo tutto quello che brilla.',
    tip: 'Ha il naso delicato. Falla starnutire, e perderà più cristalli di quanti ne abbia raccolti.' },
  { id: 'eco', name: 'L\'Eco di Arin', boss: true, where: 'La vetta della Torre degli Echi',
    desc: 'La Torre ricorda ogni colpo dato nella valle. Li ha messi insieme, e ne è uscita una figura con la stessa spada e lo stesso passo.',
    tip: 'Quando carica il colpo rotante, allontanati. Quando si fa in tre, solo una sanguina: è quella che brilla di più.' },
];
if (!MAGE_ON) BEASTS.splice(BEASTS.findIndex((b) => b.id === 'stregone'), 1);

// which entry a defeated enemy belongs to (set by each enemy class as bestiaryId)
export function recordKill(save, e) {
  const id = e && e.bestiaryId; if (!id) return;
  const b = save.bestiary || (save.bestiary = {});
  b[id] = (b[id] || 0) + 1;
}

function count(S, id) {
  const n = (S.bestiary && S.bestiary[id]) || 0;
  if (n) return n;
  const F = S.flags || {};
  if (id === 'morvath' && F.bossDead) return 1;
  if (id === 'strix' && F.windBossDead) return 1;
  if (id === 'levania' && F.tideBossDead) return 1;
  if (id === 'brontea' && F.emberBossDead) return 1;
  if (id === 'silenzio' && F.silDone) return 1;
  if (id === 'regranchio' && F.kingCrab) return 1;
  if (id === 'ottone' && F.polpo) return 1;
  if (id === 'talpona') return S.mine?.talpa || 0;
  if (id === 'sentinella' && S.dungeon2 && S.dungeon2.flags && S.dungeon2.flags.sentinel) return 1;
  return 0;
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function bestiaryHTML(S) {
  const rows = BEASTS.map((b) => ({ b, n: count(S, b.id) }));
  const known = rows.filter((r) => r.n).length;
  const cards = rows.map(({ b, n }) => n
    ? `<div class="beast ok${b.boss ? ' boss' : ''}"><img src="assets/beasts/${b.id}.webp" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${esc(b.name)}</b><em>${esc(b.where)}</em><p>${esc(b.desc)}</p><p class="tip">${esc(b.tip)}</p><small>${b.boss ? 'Sconfitto' : `Sconfitti: ${n}`}</small></div></div>`
    : `<div class="beast"><img src="assets/beasts/${b.id}.webp" alt="" loading="lazy" class="sil" onerror="this.style.visibility='hidden'"><div><b>???</b><em>${b.boss ? 'Una presenza potente, ancora sconosciuta' : 'Creatura non ancora incontrata'}</em></div></div>`).join('');
  return `<p class="beasthead">Creature conosciute: <b>${known}</b> su ${BEASTS.length}</p><div class="beastlist">${cards}</div>`;
}
