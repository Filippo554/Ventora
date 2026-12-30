// Achievements ("Traguardi"): checked against the save once a second, kept across games.
import { ownedN } from './home.js';
import { knownN } from './cooking.js';
import { MAGE_ON } from './features.js';
const KEY = 'ventora-ach-v1';
// heart pieces in the whole game: seven loose in the valley, Marta's, and four behind the valley's secrets
export const HEART_TOTAL = 12;
export const SECRET_FLAGS = ['eyeRuins', 'eyeCliffs', 'stoneSun', 'stoneBreeze'];
export const ACH = [
  { id: 'spada', name: 'La prima lama', desc: 'Ricevi la Spada di Frassino da Maestra Orla.', ok: (S) => S.items.sword },
  { id: 'flauto', name: 'Il vento ha una voce', desc: 'Ottieni il Flauto del Vento.', ok: (S) => S.items.flute },
  { id: 'tempio', name: 'Oltre il sigillo', desc: 'Apri le porte del Tempio delle Radici.', ok: (S) => S.flags.templeOpen },
  { id: 'arco', name: 'Occhio di falco', desc: 'Trova l\'Arco di Betulla nel tempio.', ok: (S) => S.items.bow },
  { id: 'custode', name: 'Rovi recisi', desc: 'Sconfiggi Morvath, Cuore di Rovo.', ok: (S) => S.flags.bossDead },
  { id: 'fine', name: 'La valle respira', desc: 'Fai rifiorire l\'Albero Madre.', ok: (S) => S.flags.ending },
  { id: 'rapido', name: 'Passo di vento', desc: 'Completa l\'avventura in meno di 75 minuti.', ok: (S) => S.flags.ending && S.flags.endTime && S.flags.endTime < 75 * 60 },
  { id: 'brezza', name: 'Il fischio delle rupi', desc: 'Impara il Canto della Brezza da Gino.', ok: (S) => S.songs && S.songs.breeze },
  { id: 'sogno', name: 'A occhi chiusi', desc: 'Vinci un sogno sotto l\'Albero Madre.', ok: (S) => S.dream && Object.keys(S.dream.best || {}).length },
  { id: 'sognotrio', name: 'Custode dei Custodi', desc: 'Vinci i tre sogni di fila.', ok: (S) => S.dream && S.dream.best && S.dream.best.trio },
  { id: 'festa', name: 'Mille luci', desc: 'Affida le lanterne al cielo.', ok: (S) => S.flags.festa === 2 },
  { id: 'ballo', name: 'Il passo giusto', desc: 'Medaglia d\'oro al Ballo della Valle.', ok: (S) => S.flags.danceMedal >= 3 },
  { id: 'neve', name: 'La prima neve', desc: 'Ricomponi il Canto della Neve e suonalo.', ok: (S) => S.flags.snowSeen },
  { id: 'foglia', name: 'Rincorsa', desc: 'Segui la foglia rossa fino all\'ultima nota.', ok: (S) => S.songs?.leaves },
  { id: 'boccioli', name: 'Buongiorno', desc: 'Sveglia i cinque boccioli cantando con loro.', ok: (S) => S.songs?.bloom },
  { id: 'secondo', name: 'Da capo', desc: 'Comincia il Secondo Canto.', ok: (S) => S.canto2 },
  { id: 'scaglie', name: 'Tutto quel che luccica', desc: 'Raccogli trenta scaglie d\'oro nel Secondo Canto.', ok: (S) => S.scaglie >= 30 },
  { id: 'specchio', name: 'Dall\'altra parte', desc: 'Arriva in fondo al Secondo Canto.', ok: (S) => S.flags.specchioFine },
  { id: 'sabbia', name: 'Onde senza pesci', desc: 'Raggiungi il Mare di Sabbia.', ok: (S) => S.flags.sabbia },
  { id: 'mordisabbia', name: 'Pancia all\'aria', desc: 'Sconfiggi Mordisabbia e riporta l\'acqua all\'oasi.', ok: (S) => S.flags.mordisabbia },
  { id: 'dune', name: 'Più svelta del vento', desc: 'Medaglia d\'oro nella Discesa delle Dune.', ok: (S) => S.flags.duneMedal >= 3 },
  { id: 'giro720', name: 'Darsi delle arie', desc: 'Fai due giri interi in un solo salto sullo scudo.', ok: (S) => S.flags.surf720 },
  { id: 'rose', name: 'Il ricordo di un temporale', desc: 'Trova le dodici rose del deserto.', ok: (S) => S.flags.rosaDono },
  { id: 'erba', name: 'Punti di vista', desc: 'Entra nel cerchio di funghi e raggiungi il Regno nell\'Erba.', ok: (S) => S.flags.erba },
  { id: 'damafalce', name: 'Con permesso', desc: 'Vinci il duello con Dama Falce.', ok: (S) => S.flags.damafalce },
  { id: 'smarriti', name: 'Ufficio oggetti smarriti', desc: 'Riporta a chi li aveva persi tutti gli otto oggetti giganti.', ok: (S) => S.flags.petali },
  { id: 'airone', name: 'Su una gamba sola', desc: 'Impara la prima tecnica del Maestro Airone.', ok: (S) => (S.tec || 0) >= 1 },
  { id: 'aironeTutto', name: 'Ha detto «bene»', desc: 'Vinci il duello con il Maestro Airone.', ok: (S) => S.flags.aironeFine },
  { id: 'gigante', name: 'La collina se n\'è andata', desc: 'Sali sul gigante che cammina nel sonno.', ok: (S) => S.flags.gigante },
  { id: 'crinale', name: 'Il solletico', desc: 'Togli i tre chiodi neri e sveglia Crinale.', ok: (S) => S.flags.giganteFine },
  { id: 'tela', name: 'Paura del bianco', desc: 'Entra nel quadro di Iride.', ok: (S) => S.flags.tela },
  { id: 'colori', name: 'Tutti i barattoli', desc: 'Ritrova i tre colori della Tela Bianca.', ok: (S) => S.tela && Object.keys(S.tela.pig || {}).length >= 3 },
  { id: 'dubbio', name: 'Va bene così', desc: 'Fai vedere il Dubbio per quello che è.', ok: (S) => S.flags.telaFine },
  { id: 'organo', name: 'Il vento stonato', desc: 'Entra nel Grande Organo.', ok: (S) => S.flags.organo },
  { id: 'contrattempo', name: 'Mezzo battito dopo', desc: 'Suona insieme al Contrattempo.', ok: (S) => S.flags.organoFine },
  { id: 'indue', name: 'Meglio in due', desc: 'Fai volare Scintilla accanto ad Arin.', ok: (S) => S.flags.inDue },
  { id: 'lucelunga', name: 'Freccia di luce', desc: 'In due: accendi dieci frecce facendole passare attraverso Scintilla.', ok: (S) => (S.duo?.frecce || 0) >= 10 },
  { id: 'riaccesa', name: 'Ti tengo io', desc: 'In due: Scintilla rimette in piedi Arin con la lanterna piena.', ok: (S) => (S.duo?.salvi || 0) >= 1 },
  { id: 'orecchio', name: 'Orecchio d\'oro', desc: 'Raccogli le ventiquattro note d\'oro del Grande Organo.', ok: (S) => S.flags.organoNote },
  { id: 'atempo', name: 'A tempo', desc: 'Metti in fila sedici salti o colpi sul battito.', ok: (S) => S.flags.organoFila },
  { id: 'giostre', name: 'C\'è qualcuno?', desc: 'Entra nel Luna Park spento.', ok: (S) => S.flags.giostre },
  { id: 'lampadine', name: 'Contatto!', desc: 'Riaccendi le quattro lampadine maestre.', ok: (S) => Object.values(S.giostre?.acc || {}).filter(Boolean).length >= 4 },
  { id: 'saltamolla', name: 'Lo sapevo', desc: 'Fai girare la Grande Ruota.', ok: (S) => S.flags.giostreFine },
  { id: 'fuochi', name: 'Naso all\'insù', desc: 'Accendi il tuo primo spettacolo sul lago.', ok: (S) => S.flags.fuochi },
  { id: 'fuochifine', name: 'Gran finale', desc: 'Esaudisci tutti i desideri della Notte dei Fuochi.', ok: (S) => S.flags.fuochiFine },
  { id: 'mondiStelle', name: 'Cielo stellato', desc: 'Guadagna venti stelle nei Mondi.', ok: (S) => Object.values(S.mondiR || {}).reduce((n, r) => n + (r.s & 1) + (r.s >> 1 & 1) + (r.s >> 2 & 1), 0) >= 20 },
  { id: 'occhio', name: 'Guardare ma non toccare', desc: 'Entra nel museo più piccolo del mondo.', ok: (S) => S.flags.occhio },
  { id: 'magnifico', name: 'Un passo indietro', desc: 'Rimpicciolisci Sua Grandezza Magnifico.', ok: (S) => S.flags.occhioFine },
  { id: 'citta', name: 'Permesso?', desc: 'Disegna la prima porta della Città Senza Porte e attraversala.', ok: (S) => !!S.citta?.fatte?.canale },
  { id: 'cittaFine', name: 'Avanti!', desc: 'Raggiungi la torre che si allontana sempre.', ok: (S) => S.flags.cittaFine },
  { id: 'cittaCerchi', name: 'Sei cerchi di latta', desc: 'Trova i sei cerchi di Ombretta nella Città Senza Porte.', ok: (S) => Object.keys(S.citta?.cerchi || {}).length >= 6 },
  { id: 'discesaPosta', name: 'Posta aerea', desc: 'Consegna una lettera al volo nella Grande Discesa.', ok: (S) => S.flags.discesaPosta },
  { id: 'discesaFine', name: 'A chi sta sotto la neve', desc: 'Consegna la nona lettera.', ok: (S) => S.flags.discesaFine },
  { id: 'grottaPrimo', name: 'Chi c\'è?', desc: 'Riporta nel nido il primo piccolo di Nottola.', ok: (S) => S.flags.grottaPrimo },
  { id: 'grottaFine', name: 'La sesta conca', desc: 'Fai cantare insieme i cinque piccoli di Nottola.', ok: (S) => S.flags.grottaFine },
  { id: 'grottaZitto', name: 'A memoria', desc: 'Riporta un piccolo nel nido senza battere il diapason lungo la strada.', ok: (S) => S.flags.grottaZitto },
  { id: 'grottaVolo', name: 'Ventiquattro su ventiquattro', desc: 'Prendi tutti gli anelli nel volo sulla valle.', ok: (S) => S.flags.grottaVolo },
  { id: 'grottaOro', name: 'Orecchio assoluto', desc: 'Vinci la medaglia d\'oro nella grotta a tempo.', ok: (S) => (S.grotta?.med || 0) >= 3 },
  { id: 'vicoloPrimo', name: 'Non sono stato io', desc: 'Combina il primo dispetto nel Vicolo dei Tre Camini.', ok: (S) => S.flags.vicoloPrimo },
  { id: 'vicoloFine', name: 'Aggiungi un posto a tavola', desc: 'Fai cenare insieme Ada, Gaspare e Ubaldo.', ok: (S) => S.flags.vicoloFine },
  { id: 'vicoloFusa', name: 'Quegli occhi', desc: 'Calma con le fusa chi ti sta inseguendo.', ok: (S) => S.flags.vicoloFusa },
  { id: 'vicoloGatti', name: 'Buone maniere', desc: 'Saluta tutti e cinque i gatti del vicolo.', ok: (S) => S.flags.vicoloGatti },
  { id: 'vicoloOro', name: 'Nove su nove', desc: 'Vinci la medaglia d\'oro nella notte a tempo.', ok: (S) => (S.vicolo?.med || 0) >= 3 },
  { id: 'palazzoPrimo', name: 'Sembra, quindi è', desc: 'Attraversa la prima bugia nel Palazzo che Mente.', ok: (S) => S.flags.palazzoPrimo },
  { id: 'palazzoFine', name: 'Né tondo né quadrato', desc: 'Scopri che cosa mancava in cima al Palazzo che Mente.', ok: (S) => S.flags.palazzoFine },
  { id: 'palazzoOro', name: 'Mano ferma', desc: 'Vinci la medaglia d\'oro nel giro dei sei palazzi.', ok: (S) => (S.palazzo?.med || 0) >= 3 },
  { id: 'sospesoFilo', name: 'Braccia da altalena', desc: 'Tendi un filo nel Bosco Sospeso.', ok: (S) => S.flags.sospesoFilo },
  { id: 'sospesoFine', name: 'Non legare, slegare', desc: 'Libera le ali di Tenaglia.', ok: (S) => S.flags.sospesoFine },
  { id: 'sospesoGocce', name: 'Tutta la rugiada', desc: 'Raccogli tutte le gocce del Bosco Sospeso.', ok: (S) => S.flags.sospesoGocce },
  { id: 'sospesoOro', name: 'Filo d\'oro', desc: 'Vinci la medaglia d\'oro nel giro dei sei fili.', ok: (S) => (S.sospeso?.med || 0) >= 3 },
  { id: 'discesaOro', name: 'Zampa d\'oro', desc: 'Vinci la medaglia d\'oro nella discesa libera.', ok: (S) => (S.discesa?.med || 0) >= 3 },
  { id: 'officina', name: 'Vola, più o meno', desc: 'Supera il fosso della Collina dei Rottami con una baracca fatta da te.', ok: (S) => (S.officina?.tappa || 0) >= 3 || S.flags.officinaFine },
  { id: 'officinaFine', name: 'Una brugola in tasca', desc: 'Ridai la carica a Ferrovecchio.', ok: (S) => S.flags.officinaFine },
  { id: 'officinaViti', name: 'Tutte le viti a posto', desc: 'Trova le diciotto viti d\'oro della Collina dei Rottami.', ok: (S) => Object.keys(S.officina?.viti || {}).length >= 18 },
  { id: 'lana', name: 'Tutto si attacca', desc: 'Fai crescere il gomitolo finché è grande come una casa.', ok: (S) => (S.lana?.tappa || 0) >= 3 || S.flags.lanaFine },
  { id: 'lanaFine', name: 'Chi ha rimesso su la Luna', desc: 'Regala una nuova Luna al Paese di Lana.', ok: (S) => S.flags.lanaFine },
  { id: 'lanaTutti', name: 'Collezione completa', desc: 'Arrotola almeno una cosa di ogni specie, nel cesto da cucito.', ok: (S) => Object.keys(S.lana?.visti || {}).length >= 39 },
  { id: 'ghiande', name: 'Un fischio e si parte', desc: 'Riporta la prima goccia d\'ambra a Nonna Quercia.', ok: (S) => Object.keys(S.ghiande?.gocce || {}).length > 0 },
  { id: 'ghiandeFine', name: 'Dimenticati di me', desc: 'Affronta il Grufolone, e poi chiedigli una buca.', ok: (S) => S.flags.ghiandeFine },
  { id: 'ghiandeTante', name: 'In sessanta', desc: 'Raccogli sessanta ghiande, castagne e samare nel bosco d\'autunno.', ok: (S) => (S.ghiande?.tot || []).reduce((a, b) => a + b, 0) >= 60 },
  { id: 'hotel', name: 'Servizio in camera', desc: 'Riaccendi la hall del Grand Hotel Penombra.', ok: (S) => !!S.hotel?.luci?.hall },
  { id: 'hotelFine', name: 'Offre la casa', desc: 'Salda il conto del Grand Hotel Penombra.', ok: (S) => S.flags.hotelFine },
  { id: 'hotelCart', name: 'Saluti da qui', desc: 'Trova le sei cartoline dell\'albergo.', ok: (S) => S.flags.hotelCart },
  { id: 'zucche', name: 'Patente vegetale', desc: 'Finisci una corsa del Gran Premio delle Zucche.', ok: (S) => Object.keys(S.zucche?.rec || {}).length > 0 },
  { id: 'duello', name: 'Sulla stessa poltrona', desc: 'Finisci un testa a testa: due persone, due ortaggi, uno schermo.', ok: (S) => (S.zucche?.duelli || 0) > 0 },
  { id: 'cronoOro', name: 'Più veloce di ieri', desc: 'Oro nella prova a tempo su tutte e tre le piste delle zucche.', ok: (S) => ['orto', 'cucina', 'comete'].every((k) => S.zucche?.crono?.[k]?.m === 3) },
  { id: 'zuccheCoppa', name: 'Piano, adesso', desc: 'Arriva davanti a Lampo su tutte e tre le piste.', ok: (S) => S.flags.zuccheFine },
  { id: 'zuccheOro', name: 'Tre volte primo posto', desc: 'Vinci su tutte e tre le piste del Gran Premio.', ok: (S) => ['orto', 'cucina', 'comete'].every((k) => S.zucche?.rec?.[k]?.p === 1) },
  { id: 'stelline', name: 'Occhio di lince', desc: 'Trova le cinque stelline del museo.', ok: (S) => S.flags.occhioStelle },
  { id: 'gettoni', name: 'Un altro giro', desc: 'Raccogli i sedici gettoni del Luna Park.', ok: (S) => S.flags.giostreGettoni },
  { id: 'nessunbonk', name: 'Allo specchio non la fai', desc: 'Attraversa le tre sale degli specchi senza sbagliare.', ok: (S) => S.flags.specchiNessuno },
  { id: 'treno', name: 'In carrozza', desc: 'Sali sul Treno delle Cose Perdute.', ok: (S) => S.flags.treno },
  { id: 'fanale', name: 'Nessuno resta indietro', desc: 'Ricorda alla Dimenticanza chi era.', ok: (S) => S.flags.trenoFine },
  { id: 'smarriti', name: 'Era tuo, vero?', desc: 'Restituisci i quattro oggetti smarriti.', ok: (S) => Object.values(S.treno?.og || {}).filter((v) => v === 2).length >= 4 },
  { id: 'lune', name: 'Giù è dappertutto', desc: 'Sali nell\'Orto delle Lune.', ok: (S) => S.flags.lune },
  { id: 'semidiluce', name: 'Raccolto di stagione', desc: 'Raccogli i cinque Semi di Luce.', ok: (S) => S.lune && Object.keys(S.lune.semi || {}).length >= 5 },
  { id: 'falena', name: 'Aveva solo fame', desc: 'Affronta il Re Tarlo sulla Luna Piena.', ok: (S) => S.flags.luneFine },
  { id: 'caprenives', name: 'Cinque campanelle', desc: 'Ritrova le cinque capre di Nives.', ok: (S) => S.flags.capreNives },
  { id: 'teatro', name: 'Dall\'altra parte del telo', desc: 'Entra nel Teatro delle Ombre.', ok: (S) => S.flags.teatro },
  { id: 'lemani', name: 'Un applauso anche a lei', desc: 'Riporta a Fosco la sua ombra.', ok: (S) => S.flags.teatroFine },
  { id: 'stelleteatro', name: 'Tutto esaurito', desc: 'Raccogli le quindici stelle di carta.', ok: (S) => S.flags.stelleTeatro },
  { id: 'libro', name: 'C\'era una volta', desc: 'Entra nel libro di Ottavia.', ok: (S) => S.flags.libro },
  { id: 'gigantino', name: 'Questione di aggettivi', desc: 'Fai amicizia con il gigante, a modo tuo.', ok: (S) => S.flags.gigantino },
  { id: 'dragoamico', name: 'Trecentouno letture', desc: 'Cambia il finale del drago.', ok: (S) => S.flags.dragoAmico },
  { id: 'finali', name: 'E vissero tutti', desc: 'Leggi tutti e quattro i finali del libro.', ok: (S) => S.flags.finali },
  { id: 'frasi', name: 'Bella copia', desc: 'Correggi le tre frasi di pietra della valle.', ok: (S) => S.flags.frasi },
  { id: 'ora', name: 'Tredici rintocchi', desc: 'Entra nell\'Ora Zero.', ok: (S) => S.flags.ora },
  { id: 'rispedito', name: 'Reso al mittente', desc: 'Rimanda un tappo a chi l\'ha sparato.', ok: (S) => S.flags.rispedito },
  { id: 'cucu', name: 'È già ora?', desc: 'Ascolta il Cucù fino in fondo.', ok: (S) => S.flags.cucu },
  { id: 'minuti', name: 'Dodici minuti di ritardo', desc: 'Trova tutti i minuti perduti dell\'orologio.', ok: (S) => S.flags.cipollaD },
  { id: 'soglie', name: 'Porte in piedi', desc: 'Rimetti in piedi le tre soglie cadute della valle.', ok: (S) => S.flags.soglia0 && S.flags.soglia1 && S.flags.soglia2 },
  { id: 'borgo', name: 'Prima pietra', desc: 'Costruisci la prima opera con Mastro Cirillo.', ok: (S) => S.borgo && Object.keys(S.borgo.done).length > 0 },
  { id: 'borgoTutto', name: 'Faccia di bronzo', desc: 'Completa le quattro opere del borgo.', ok: (S) => S.flags.statua },
  { id: 'stelle', name: 'Unisci i puntini', desc: 'Trova le sei costellazioni di Elpidio.', ok: (S) => S.flags.stelle },
  { id: 'stagioni', name: 'Tutto l\'anno', desc: 'Porta nella valle inverno, autunno e primavera.', ok: (S) => S.flags.snowSeen && S.flags.autumnSeen && S.flags.springSeen },
  { id: 'pupazzo', name: 'Naso di carota', desc: 'Costruisci il pupazzo di neve con Pia.', ok: (S) => S.flags.snowman },
  { id: 'valzer', name: 'Valzer sul ghiaccio', desc: 'Medaglia d\'oro sul Lago Specchio ghiacciato.', ok: (S) => S.flags.iceMedal >= 3 },
  { id: 'volo', name: 'Coi piedi per aria', desc: 'Spicca il volo con la Vela di Gino.', ok: (S) => S.flags.flown },
  { id: 'piume', name: 'Piuma dopo piuma', desc: 'Trova le dodici piume d\'oro nel cielo.', ok: (S) => [...Array(12).keys()].every((i) => S.flags['piuma' + i]) },
  { id: 'cucina', name: 'Il sapore della valle', desc: 'Scopri sette ricette.', ok: (S) => knownN(S) >= 7 },
  { id: 'casa', name: 'Casa dolce casa', desc: 'Arreda la casa di Arin con tutto il catalogo.', ok: (S) => ownedN(S) === 10 },
  { id: 'campane', name: 'Sopra le nuvole', desc: 'Fai suonare le quattro campane del cielo.', ok: (S) => [0, 1, 2, 3].every((i) => S.flags['skybell' + i]) },
  { id: 'zefira', name: 'In groppa al cielo', desc: 'Vola sulla balena Zefira.', ok: (S) => S.flags.whaleRode },
  { id: 'anelli', name: 'Il giro del cielo', desc: 'Medaglia d\'oro nel Giro del cielo.', ok: (S) => S.flags.skyMedal >= 3 },
  { id: 'venti', name: 'Dove nasce ogni brezza', desc: 'Apri il vortice del Tempio dei Venti.', ok: (S) => S.flags.windOpen },
  { id: 'guanto', name: 'Pugno di vento', desc: 'Trova il Guanto del Vento.', ok: (S) => S.items.gauntlet },
  { id: 'sfera', name: 'Rotola, rotola', desc: 'Porta la sfera del vento al suo incavo.', ok: (S) => S.dungeon2 && S.dungeon2.flags && S.dungeon2.flags.ball },
  { id: 'strix', name: 'Quiete tra le rupi', desc: 'Placa Strix, Signora della Tempesta.', ok: (S) => S.flags.windBossDead },
  { id: 'mulino', name: 'Il vento buono', desc: 'Riporta il Cuore dei Venti al mulino di Gino.', ok: (S) => S.flags.windDone },
  { id: 'rampino', name: 'Appeso a un filo', desc: 'Trova il Rampino.', ok: (S) => S.items.hook },
  { id: 'zattera', name: 'Tutti a galla', desc: 'Libera la zattera incatenata nel Tempio delle Maree.', ok: (S) => S.dungeon3 && S.dungeon3.flags && S.dungeon3.flags.raft },
  { id: 'levania', name: 'Il respiro del mare', desc: 'Placa Levania, Serpente delle Maree.', ok: (S) => S.flags.tideBossDead },
  { id: 'favilla', name: 'Una scintilla in tasca', desc: 'Trova Favilla.', ok: (S) => S.items.favilla },
  { id: 'brontea', name: 'Sogni caldi', desc: 'Riaccendi la fornace di Brontea.', ok: (S) => S.flags.emberBossDead },
  { id: 'montagna', name: 'Il fuoco di tutti', desc: 'Risveglia il Monte Brace.', ok: (S) => S.flags.emberDone },
  { id: 'strofe', name: 'Quattro strofe', desc: 'Impara il Canto della Valle.', ok: (S) => S.songs.valley },
  { id: 'silenzio', name: 'Una pausa per tutti', desc: 'Fai posto al Silenzio nel canto della valle.', ok: (S) => S.flags.silDone },
  { id: 'ascolto', name: 'Ascolta', desc: 'Siediti tre volte accanto al piccolo Silenzio.', ok: (S) => S.flags.listened >= 3 },
  { id: 'regata', name: 'Più veloce dei gabbiani', desc: 'Vinci l\'oro nella Regata di Ponente.', ok: (S) => S.flags.regMedal >= 3 },
  { id: 'marena', name: 'La ninna nanna di Marena', desc: 'Riaccendi le luci del borgo sotto il mare.', ok: (S) => S.flags.carillon },
  { id: 'forgia', name: 'Tu il martello, io la pinza', desc: 'Forgia una lama con il ferro di stella.', ok: (S) => (S.forge || 0) >= 1 },
  { id: 'mattino', name: 'Stella del Mattino', desc: 'Porta la spada alla sua forma più bella.', ok: (S) => (S.forge || 0) >= 3 },
  { id: 'filo', name: 'Colpi da maestro', desc: 'Cinque battute perfette su sei all\'incudine.', ok: (S) => S.flags.filoPerfetto },
  { id: 'veglia', name: 'C\'è posto anche per te', desc: 'Siediti al fuoco della veglia e ascolta una storia.', ok: (S) => (S.veglia?.n || 0) >= 1 },
  { id: 'storie', name: 'Chi le porta in giro', desc: 'Ascolta tutte e sette le storie della veglia.', ok: (S) => (S.veglia?.n || 0) >= 7 },
  { id: 'mercato', name: 'Una luna in più', desc: 'Trova il Mercato della Luna.', ok: (S) => S.flags.mercato },
  { id: 'maschere', name: 'Sei facce', desc: 'Raccogli tutte le maschere del mercato.', ok: (S) => Object.keys(S.masks?.own || {}).length >= 6 },
  { id: 'lanterne', name: 'Occhio di lince', desc: 'Vinci tutti i giri del gioco delle tre lanterne.', ok: (S) => S.flags.lanterne },
  { id: 'lenta', name: 'La collina che cammina', desc: 'Sveglia Nonna Lenta.', ok: (S) => S.flags.lentaUp },
  { id: 'lentagiro', name: 'Chi va piano', desc: 'Resta tre minuti sul guscio di Nonna Lenta mentre cammina.', ok: (S) => (S.lenta?.t || 0) >= 180 },
  { id: 'orto', name: 'Pollice verde', desc: 'Raccogli trenta frutti dal tuo orto.', ok: (S) => (S.orto?.picked || 0) >= 30 },
  { id: 'zuccona', name: 'Zuccona', desc: 'Fai crescere e intaglia la zucca gigante.', ok: (S) => S.flags.zuccaFatta },
  { id: 'bacheca', name: 'A chilometro zero', desc: 'Evadi tutti gli ordini della bacheca.', ok: (S) => (S.orto?.done || 0) >= 9 },
  { id: 'miniera', name: 'Senza freni', desc: 'Arriva in fondo alla miniera di Monte Brace.', ok: (S) => (S.mine?.done || 0) >= 1 },
  { id: 'talpona', name: 'Etciù!', desc: 'Fai starnutire la Talpona.', ok: (S) => (S.mine?.talpa || 0) >= 1 },
  { id: 'carrello', name: 'Come nuovo', desc: 'Finisci la corsa in miniera senza perdere un\'asse.', ok: (S) => S.mine?.whole },
  { id: 'cristalli', name: 'Vena d\'oro', desc: 'Medaglia d\'oro nella miniera di Monte Brace.', ok: (S) => (S.mine?.medal || 0) >= 3 },
  { id: 'volpe', name: 'Una spina nella zampa', desc: 'Libera la volpe dai rovi della selva.', ok: (S) => S.flags.foxFree },
  { id: 'fiuto', name: 'Che fiuto!', desc: 'Lascia scavare la tua volpe quindici volte.', ok: (S) => Object.keys(S.fox?.dug || {}).length >= 15 },
  { id: 'tana', name: 'La tana piena', desc: 'Riporta alla tana gli otto giochi.', ok: (S) => (S.flags.foxDen || 0) >= 3 },
  { id: 'torre6', name: 'A metà del cielo', desc: 'Vinci il sesto piano della Torre degli Echi.', ok: (S) => (S.tower?.best || 0) >= 6 },
  { id: 'torre', name: 'Allo specchio', desc: 'Vinci la tua eco, in cima alla Torre.', ok: (S) => (S.tower?.wins || 0) >= 1 },
  { id: 'torre20', name: 'Oltre la vetta', desc: 'Raggiungi il ventesimo piano della Torre.', ok: (S) => (S.tower?.best || 0) >= 20 },
  { id: 'album10', name: 'Occhio fino', desc: 'Scatta dieci foto per l\'album di Pia.', ok: (S) => Object.keys(S.album || {}).length >= 10 },
  { id: 'album', name: 'La valle intera', desc: 'Riempi l\'album di Pia.', ok: (S) => (S.flags.albumPrize || 0) >= 3 },
  { id: 'perle', name: 'Pescatore di perle', desc: 'Trova le 10 perle di Marena.', ok: (S) => Array.from({ length: 10 }, (_, i) => S.flags['perl' + i]).every(Boolean) },
  { id: 'ottone', name: 'Un cappello è un cappello', desc: 'Ritrova la campana del molo, e trova un cappello nuovo per Ottone.', ok: (S) => S.flags.secchio },
  { id: 'rotta', name: 'La stessa luce', desc: 'Riaccendi la lampada di Elio e raccontalo a Corrado.', ok: (S) => S.flags.elioDone },
  { id: 'bottiglie', name: 'Posta di mare', desc: 'Raccogli gli 8 messaggi in bottiglia.', ok: (S) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => S.flags['btl' + i]) },
  { id: 'casse', name: 'Fondale pulito', desc: 'Ripesca le 6 casse sommerse.', ok: (S) => [0, 1, 2, 3, 4, 5].every((i) => S.flags['tes' + i]) },
  { id: 'terme', name: 'A mollo', desc: 'Fai il bagno nelle terme del Monte Brace.', ok: (S) => S.flags.terme },
  { id: 'lucciole', name: 'Barattolo di stelle', desc: 'Trova le 5 lucciole dorate.', ok: (S) => S.fireflies >= 5 || S.flags.fireflyReward },
  { id: 'cuori', name: 'Cuore intero', desc: 'Raccogli i primi 4 frammenti di cuore.', ok: (S) => (S.heartPieces || 0) >= 4 },
  { id: 'cuori8', name: 'Cuore di Ventora', desc: 'Raccogli tutti i 12 frammenti di cuore.', ok: (S) => (S.heartPieces || 0) >= HEART_TOTAL },
  { id: 'segreti', name: 'Ogni pietra ha un segreto', desc: 'Apri i due occhi di pietra della valle e risveglia le due pietre del canto.', ok: (S) => SECRET_FLAGS.every((f) => S.flags[f]) },
  { id: 'forzieri', name: 'Cacciatore di tesori', desc: 'Apri i tre forzieri nascosti nella valle.', ok: (S) => S.flags.chestRuins && S.flags.chestMill && S.flags.chestLake },
  { id: 'pesce', name: 'Prima presa', desc: 'Pesca il tuo primo pesce al Lago Specchio.', ok: (S) => S.fish && S.fish.caught >= 1 },
  { id: 'pesci10', name: 'Mani da pescatore', desc: 'Pesca 10 pesci.', ok: (S) => S.fish && S.fish.caught >= 10 },
  { id: 'luccio', name: 'Tira come un mulo', desc: 'Pesca un luccio di almeno 60 cm.', ok: (S) => S.fish && (S.fish.records.luccio || 0) >= 60 },
  { id: 'baffo', name: 'La leggenda del lago', desc: 'Pesca il Baffo d\'Argento.', ok: (S) => S.fish && S.fish.records.baffo },
  { id: 'galline', name: 'Chi va piano...', desc: 'Riporta a Gino tutte le sue galline.', ok: (S) => S.flags.ginoDone },
  { id: 'postino', name: 'Posta prioritaria', desc: 'Riporta a Lena tutte e quattro le lettere sparse dal vento.', ok: (S) => S.flags.lenaDone },
  { id: 'corsa', name: 'Col vento nella criniera', desc: 'Vinci l\'oro nella Corsa dei prati.', ok: (S) => S.flags.raceMedal >= 3 },
  { id: 'nuvola', name: 'Una sella per amica', desc: 'Conquista la fiducia di Nuvola.', ok: (S) => S.flags.horse },
  { id: 'faro', name: 'La luce torna sul mare', desc: 'Riaccendi il faro della costa.', ok: (S) => S.flags.lightDone },
  { id: 'chele', name: 'Chi la fa la para', desc: 'Sconfiggi il Re Granchio.', ok: (S) => S.flags.kingCrab },
  { id: 'arciere', name: 'Occhio di lince', desc: 'Fai almeno 30 punti nella gara di tiro di Tomas.', ok: (S) => (S.flags.rangeBest || 0) >= 30 },
  { id: 'ricco', name: 'Tasche piene', desc: 'Accumula 300 gemme.', ok: (S) => S.gems >= 300 },
  { id: 'mittente', name: 'Rispedito al mittente', desc: 'Sconfiggi uno Scheletro Stregone con la sua stessa sfera.', ok: (S) => S.flags.mageReflect },
  { id: 'ossa', name: 'Notte di ossa', desc: 'Sconfiggi 10 scheletri che emergono dai campi di notte.', ok: (S) => (S.flags.bones || 0) >= 10 },
  { id: 'arcobaleno', name: 'Dopo la pioggia', desc: 'Ammira un arcobaleno quando smette di piovere.', ok: (S) => S.flags.rainbow },
  { id: 'nemici', name: 'Guardiano della valle', desc: 'Sconfiggi 60 creature.', ok: (S) => (S.kills || 0) >= 60 },
  { id: 'notte', name: 'Dall\'alba al tramonto', desc: 'Suona il Canto del Sole per cambiare il giorno.', ok: (S) => S.flags.usedSun },
];
if (!MAGE_ON) ACH.splice(ACH.findIndex((a) => a.id === 'mittente'), 1);

export class Achievements {
  constructor(game) {
    this.g = game; this.t = 0;
    try { this.got = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { this.got = {}; }
    this.queue = []; this.showing = false;
  }
  count() { return ACH.filter((a) => this.got[a.id]).length; }
  update(dt) {
    this.t += dt; if (this.t < 1) return; this.t = 0;
    const g = this.g, S = g.save;
    if (!S || !['play', 'fishing', 'flute', 'dialog', 'cutscene', 'credits'].includes(g.mode)) return;
    // the Worlds start with a valley already saved: what that start would give for free is not an achievement
    if (g.mondi?.on && !this.dati) { const Z = g.mondi.seme(g.freshSave()); this.dati = new Set(ACH.filter((a) => { try { return a.ok(Z); } catch (e) { return false; } }).map((a) => a.id)); }
    for (const a of ACH) {
      if (this.got[a.id] || (g.mondi?.on && this.dati.has(a.id))) continue;
      let ok = false; try { ok = !!a.ok(S); } catch (e) {}
      if (ok) { this.got[a.id] = Date.now(); this.queue.push(a); }
    }
    if (this.queue.length) { try { localStorage.setItem(KEY, JSON.stringify(this.got)); } catch (e) {} this.pump(); }
  }
  pump() {
    if (this.showing || !this.queue.length) return;
    // never over a scene, a dialogue or the flute: the popup waits for the game to be playable again
    if (!['play', 'fishing', 'credits'].includes(this.g.mode)) return;
    const a = this.queue.shift(), el = document.getElementById('achpop'); this.showing = true;
    el.innerHTML = `<svg viewBox="0 0 40 40"><path d="M20 3l4.9 10.6 11.6 1.3-8.6 7.9 2.4 11.4L20 28.4 9.7 34.2l2.4-11.4-8.6-7.9 11.6-1.3z" fill="#ffd24a" stroke="#7a4a10" stroke-width="1.6"/></svg><div><small>Traguardo sbloccato</small><b>${a.name}</b><span>${a.desc}</span></div>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    this.g.audio.play('secret', { vol: 0.7 });
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => { this.showing = false; this.pump(); }, 600); }, 4200);
  }
  html() {
    const n = this.count();
    return `<p style="margin:0 0 12px;opacity:.8">Sbloccati: <b>${n}</b> su ${ACH.length}. I traguardi restano anche se inizi una nuova partita.</p>
      <div class="achlist">${ACH.map((a) => `<div class="${this.got[a.id] ? 'ok' : ''}"><svg viewBox="0 0 40 40"><path d="M20 3l4.9 10.6 11.6 1.3-8.6 7.9 2.4 11.4L20 28.4 9.7 34.2l2.4-11.4-8.6-7.9 11.6-1.3z"/></svg><b>${a.name}</b><small>${a.desc}</small></div>`).join('')}</div>`;
  }
}
