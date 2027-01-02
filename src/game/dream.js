// Il Sogno dei Custodi: asleep under the Mother Tree, Arin faces the guardians again, against the clock.
// The whole save is set aside before the dream and put back at the end: only the records, the cloaks, the bestiary
// and the time played come out of it. While `on` is true the game writes nothing to disk.
import { wait } from './flute.js';
import { fmt } from './race.js';

// kind: the temple; medal times in seconds [bronze, silver, gold]
export const GUARDIANS = {
  morvath: { kind: 'dungeon', slot: 'dungeon', name: 'Morvath', full: 'Morvath, Custode delle Radici', flag: 'bossDead', cloak: 'radici', times: [180, 120, 75], needs: ['sword', 'shield', 'bow'] },
  strix: { kind: 'dungeon2', slot: 'dungeon2', name: 'Strix', full: 'Strix, Signora della Tempesta', flag: 'windBossDead', cloak: 'tempesta', times: [180, 120, 75], needs: ['gauntlet'] },
  levania: { kind: 'dungeon3', slot: 'dungeon3', name: 'Levania', full: 'Levania, Serpente delle Maree', flag: 'tideBossDead', cloak: 'maree', times: [210, 140, 90], needs: ['hook'] },
  brontea: { kind: 'dungeon4', slot: 'dungeon4', name: 'Brontea', full: 'Brontea, Testuggine della Fornace', flag: 'emberBossDead', cloak: 'brace', times: [240, 160, 105], needs: ['bow', 'favilla', 'amber'] },
};
const ORDER = ['morvath', 'strix', 'levania', 'brontea'], THREE_K = ORDER.slice(0, 3);
const TRIO = [600, 420, 270], MEDAL = ['', 'bronzo', 'argento', 'oro'];
// look: cells of the hero's palette (tunic and cloak share one of them)
// scarf: the loose end that flies behind
export const CLOAKS = {
  rosso: { scarf: '#d23a3a', name: 'Manto del villaggio', how: '', color: '#d0383c', look: {} },
  radici: { scarf: '#d8b04a', name: 'Manto delle Radici', how: 'Vinci il sogno di Morvath', color: '#4f8a3a', look: { '1,1': '#4f8a3a', '0,1': '#7a5a34' } },
  tempesta: { scarf: '#c8d4f0', name: 'Manto della Tempesta', how: 'Vinci il sogno di Strix', color: '#6a5ab8', look: { '1,1': '#6a5ab8', '0,1': '#39405c' } },
  maree: { scarf: '#f0785a', name: 'Manto delle Maree', how: 'Vinci il sogno di Levania', color: '#1f9aa0', look: { '1,1': '#1f9aa0', '0,1': '#1d4a78' } },
  brace: { scarf: '#ffb84a', name: 'Manto di Brace', how: 'Vinci il sogno di Brontea', color: '#c2451c', look: { '1,1': '#b83c18', '0,1': '#3a2a2c' } },
  festa: { scarf: '#ffe9a8', name: 'Manto della Festa', how: 'Medaglia d\'oro al Ballo della Valle', color: '#e8622a', look: { '1,1': '#e8622a', '0,1': '#7a2a4a' } },
  strix: { scarf: '#ffd860', name: 'Manto di Strix', how: 'Trova le dodici piume d\'oro', color: '#3a4a78', look: { '1,1': '#33426e', '0,1': '#d8a030' } },
  neve: { scarf: '#8fd0ff', name: 'Manto d\'Inverno', how: 'Costruisci il pupazzo di Pia', color: '#dfe9f6', look: { '1,1': '#e6eef8', '0,1': '#5a7fb0' } },
  onde: { scarf: '#ffd24a', name: 'Cerata di Elio', how: 'Racconta a Corrado dell\'isola di suo nonno', color: '#e8b83a', look: { '1,1': '#e8b83a', '0,1': '#2f5f78' } },
  marena: { scarf: '#ffd89a', name: 'Manto di Marena', how: 'Riaccendi le luci del borgo sotto il mare', color: '#2a8f9a', look: { '1,1': '#1f7f8c', '0,1': '#e08a78' } },
  echi: { scarf: '#8fc8ff', name: 'Manto degli Echi', how: 'Vinci il dodicesimo piano della Torre degli Echi', color: '#33456f', look: { '1,1': '#28365c', '0,1': '#5a78b8' } },
  miniera: { scarf: '#e8c8ff', name: 'Manto dei Cristalli', how: 'Medaglia d\'oro nella miniera di Monte Brace', color: '#7a4ac0', look: { '1,1': '#6a3fb0', '0,1': '#3a3a5c' } },
  lenta: { scarf: '#ffd9a0', name: 'Manto della Chiocciola', how: 'Bussa a una porta sul guscio di Nonna Lenta', color: '#c4683a', look: { '1,1': '#b85a34', '0,1': '#6f8f3c' } },
  dorato: { scarf: '#fff0b0', name: 'Manto delle Scaglie', how: 'Raccogli trenta scaglie d\'oro nel Secondo Canto', color: '#f0b028', look: { '1,1': '#eaa820', '0,1': '#6a3a14' } },
  specchio: { scarf: '#e8f4ff', name: 'Manto dello Specchio', how: 'Arriva in fondo al Secondo Canto', color: '#b8d4e8', look: { '1,1': '#c4dcec', '0,1': '#3a5a7a' } },
  sabbia: { scarf: '#2f8a96', name: 'Manto delle Dune', how: 'Trova le dodici rose del deserto', color: '#d89a4a', look: { '1,1': '#d0903e', '0,1': '#1f5f6a' } },
  petali: { scarf: '#fff0f6', name: 'Manto di Petali', how: 'Riporta gli otto oggetti smarriti nel Regno nell\'Erba', color: '#f088b8', look: { '1,1': '#ec80b2', '0,1': '#6f9f3c' } },
  fuochi: { scarf: '#ffd890', name: 'Manto dei Fuochi', how: 'Esaudisci i sei desideri della Notte dei Fuochi', color: '#b8322e', look: { '1,1': '#1f2348', '0,1': '#ff8a3a' } },
  citta: { scarf: '#ffb84a', name: 'Manto delle Ombre Lunghe', how: 'Fai entrare tutti nella Città Senza Porte', color: '#2c3a5c', look: { '1,1': '#c9983f', '0,1': '#2f5a4a' } },
  discesa: { scarf: '#e8483a', name: 'Manto di Neve Fresca', how: 'Consegna la nona lettera nella Grande Discesa', color: '#e8f2ff', look: { '1,1': '#8ab8e0', '0,1': '#4a6a9c' } },
  clessidra: { scarf: '#8a4a6a', name: 'Mantello dei tre minuti', how: 'Finisci La Clessidra', color: '#e8b860', look: { '1,1': '#e8b860', '0,1': '#b87c40' } },
  mute: { scarf: '#31497e', name: 'Mantello di mute', how: 'Finisci Tinta Unita', color: '#ff9a3c', look: { '1,1': '#ff9a3c', '0,1': '#d8607a' } },
  marsina: { scarf: '#f4ecd8', name: 'La marsina del Maestro', how: 'Finisci La Bacchetta', color: '#22202e', look: { '1,1': '#f4ecd8', '0,1': '#2a2838' } },
  timone: { scarf: '#3c78c8', name: 'Giacca dei due colori', how: "Finisci L'Ago che non Sa", color: '#c83c30', look: { '1,1': '#c83c30', '0,1': '#2c5ca0' } },
  farina: { scarf: '#c8643c', name: 'Mantello di farina', how: 'Finisci Pasta Madre', color: '#f0e4cc', look: { '1,1': '#f0e4cc', '0,1': '#c8643c' } },
  bolla: { scarf: '#f0b8d8', name: 'Mantello color bolla', how: 'Finisci Parole di sapone', color: '#b8a8e8', look: { '1,1': '#b8a8e8', '0,1': '#f0b8d8' } },
  maglia: { scarf: '#e0a848', name: 'Maglia di trecentosessanta notti', how: 'Finisci Il condominio che non dorme', color: '#8c3c34', look: { '1,1': '#8c3c34', '0,1': '#e0a848' } },
  piedi: { scarf: '#a8c860', name: 'Muschio di trecento anni', how: 'Finisci In punta di piedi', color: '#4c7440', look: { '1,1': '#4c7440', '0,1': '#a8c860' } },
  rondine: { scarf: '#e0584c', name: 'Mantello di penne', how: 'Finisci La casa che cade', color: '#38425c', look: { '1,1': '#38425c', '0,1': '#e0584c' } },
  brina: { scarf: '#f4f8ff', name: 'Mantello di brina', how: 'Finisci L\'ultima cabina', color: '#8cb4dc', look: { '1,1': '#8cb4dc', '0,1': '#f4f8ff' } },
  sipario: { scarf: '#e8bc60', name: 'Mantello del sipario', how: 'Finisci Senza Fili', color: '#a8243a', look: { '1,1': '#a8243a', '0,1': '#e8bc60' } },
  capostazione: { scarf: '#e0b050', name: 'Mantello del capostazione', how: 'Finisci Venti Binari', color: '#24506a', look: { '1,1': '#24506a', '0,1': '#f490b8' } },
  lustrini: { scarf: '#ffd060', name: 'Mantello di lustrini', how: 'Finisci Due Metà di Ghiaccio', color: '#d8283c', look: { '1,1': '#d8283c', '0,1': '#ffe8a0' } },
  cerata: { scarf: '#c8503c', name: 'Mantello di cerata', how: 'Finisci A Naso', color: '#e8b04a', look: { '1,1': '#e8b04a', '0,1': '#3f7fa0' } },
  pioggia: { scarf: '#8a4a28', name: 'Mantello da pioggia', how: 'Finisci Fruscio', color: '#f0b830', look: { '1,1': '#f0b830', '0,1': '#6a8ab0' } },
  quadretti: { scarf: '#e8a030', name: 'Carta a quadretti', how: 'Finisci il Modellino Infinito', color: '#f2efe2', look: { '1,1': '#f2efe2', '0,1': '#7aa0c8' } },
  buonanotte: { scarf: '#ffe9b8', name: 'Buonanotte', how: 'Lascia passare il Buio alla Dogana dei Sogni', color: '#14163a', look: { '1,1': '#14163a', '0,1': '#4a4a8a' } },
  rigattiere: { scarf: '#f6ead2', name: 'Due per la Gioia', how: 'Attraversa la strada con tutte le cose di Argenta', color: '#20243c', look: { '1,1': '#20243c', '0,1': '#7a3a68' } },
  vaso: { scarf: '#fff4e8', name: 'Cento Primavere', how: 'Accompagna per cent\'anni l\'albero di Iole, nella serra di Effi', color: '#f0a0bc', look: { '1,1': '#f0a0bc', '0,1': '#5a4038' } },
  scarpe: { scarf: '#f0c050', name: 'Velluto del Sipario', how: 'Trova tutte e cento le scarpe di Centina, nello stivale del prato', color: '#a81c34', look: { '1,1': '#a81c34', '0,1': '#3a2a34' } },
  onda: { scarf: '#f6efe0', name: 'Telo del Bagnino', how: 'Porta Lunga a riva, sulla spiaggia di Oreste', color: '#d8402e', look: { '1,1': '#d8402e', '0,1': '#48c8c8' } },
  polvere: { scarf: '#f0c850', name: 'Coperta da Viaggio', how: 'Lava la Luna, con Genoveffa', color: '#b8342c', look: { '1,1': '#2f6a8a', '0,1': '#d85a44' } },
  freccia: { scarf: '#ffb84a', name: 'Mantello della Pioggia Ferma', how: 'Accendi la Grande Lucerna, con una freccia sola', color: '#35618c' },
  drago: { scarf: '#ff7a30', name: 'Mantello delle Stelle Sveglie', how: 'Riaccendi il Drago, in cielo', color: '#1c2250', look: { '1,1': '#ff9a40', '0,1': '#3a3f88' } },
  scacchi: { scarf: '#6c2c1c', name: 'Mantello del Giovedì', how: 'Finisci la partita di Ersilia e Fosco', color: '#f0dcb0', look: { '1,1': '#6c2c1c', '0,1': '#54688c' } },
  cortile: { scarf: '#e84034', name: 'Mantello del dieci', how: 'Vinci la Coppa del Cortile', color: '#f4f0e4', look: { '1,1': '#e84034', '0,1': '#26304c' } },
  ponte: { scarf: '#f0e4c8', name: 'Mantello delle due rive', how: 'Apri il cancello del Ponte Muto', color: '#c8743c', look: { '1,1': '#3c9484', '0,1': '#8c4828' } },
  strappo: { scarf: '#ffc648', name: 'Mantello di Cielo', how: 'Abbottona la luna al Cielo Strappato', color: '#4c94e0', look: { '1,1': '#8cc4f4', '0,1': '#1c1c58' } },
  grinza: { scarf: '#c83c34', name: 'Mantello del Portalettere', how: 'Consegna la lettera senza indirizzo', color: '#3c5c8c', look: { '1,1': '#5c80b4', '0,1': '#22385c' } },
  carillon: { scarf: '#e8b84c', name: 'Mantello del Carillon', how: 'Fai finire il valzer di Mina', color: '#b03850', look: { '1,1': '#e08a98', '0,1': '#6a1c34' } },
  vespera: { scarf: '#f0c868', name: 'Mantello di Vespera', how: 'Riporta a casa le navi, e poi una barchetta', color: '#8a7098', look: { '1,1': '#a890b0', '0,1': '#f8dc98' } },
  corda: { scarf: '#e8503a', name: 'Mantello delle Cordate', how: 'Porta Tremolo dalla nonna, in cima al Dente del Vento', color: '#4a78b8', look: { '1,1': '#5a88c8', '0,1': '#f0684c' } },
  crepe: { scarf: '#e0b04a', name: 'Mantello d\'Oro e Cocci', how: 'Trova il pezzo che manca a Mastro Coccio', color: '#c8694a', look: { '1,1': '#d87a58', '0,1': '#f0b84a' } },
  gregge: { scarf: '#8a9ae0', name: 'Mantello di Nuvola', how: 'Conta fino a quarantuno, con Nonna Pisola', color: '#f4f6ff', look: { '1,1': '#ffffff', '0,1': '#b8c4f0' } },
  barchetta: { scarf: '#3f88b0', name: 'Incerata di Fosca', how: 'Porta le quaranta barchette al mare', color: '#f0b428', look: { '1,1': '#ffe08a', '0,1': '#c88a10' } },
  fila: { scarf: '#2f8088', name: 'Mantello di Scaglie', how: 'Fai cadere la Lunga Fila', color: '#a8743c', look: { '1,1': '#e8b050', '0,1': '#8a5a30' } },
  mazzo: { scarf: '#d8403a', name: 'Mantello Camaleonte', how: 'Trova il colore di Ada, la pittrice di carte', color: '#5fb87a', look: { '1,1': '#ffc23c', '0,1': '#8a68c8' } },
  stormo: { scarf: '#3a5a9a', name: 'Mantello di Venti Penne', how: 'Riporta a casa lo stormo di Vetta', color: '#f2f0ea', look: { '1,1': '#2c3040', '0,1': '#d8402e' } },
  traslochi: { scarf: '#e8b440', name: 'Mantello dei Quarantadue Quadri', how: 'Rimetti a posto le Cinque Case con Sor Paguro', color: '#a8485a', look: { '1,1': '#4a7ac0', '0,1': '#fff0d0' } },
  cuscini: { scarf: '#fff4d8', name: 'Mantello Piumone', how: 'Metti a nanna tutti al Gran Torneo dei Cuscini', color: '#6a86d8', look: { '1,1': '#ffe08a', '0,1': '#f6f0e4' } },
  seta: { scarf: '#ffe08a', name: 'Mantello di Tutti', how: 'Arriva in fondo alla Via della Seta', color: '#d8263c', look: { '1,1': '#2f62d8', '0,1': '#f2b51f' } },
  alba: { scarf: '#fff0b8', name: 'Mantello dell\'Alba', how: 'Scopri chi ha rubato l\'Alba', color: '#f08a6a', look: { '1,1': '#ffc070', '0,1': '#b86ac8' } },
  tasca: { scarf: '#f0c848', name: 'Mantello del Geometra', how: 'Finisci l\'ultima valle del geometra Tasso', color: '#3a6ea8', look: { '1,1': '#28508a', '0,1': '#dcecff' } },
  golf: { scarf: '#e0483a', name: 'Mantello del Prato', how: 'Finisci la nona buca di Pertugio', color: '#7cc04a', look: { '1,1': '#5a9a34', '0,1': '#a8d870' } },
  cena: { scarf: '#e2563a', name: 'Mantello a Quadretti', how: 'Porta l\'ultima zuppa a chi aspetta fuori', color: '#f4ead8', look: { '1,1': '#c8443a', '0,1': '#e8a090' } },
  guardia: { scarf: '#ffe9a0', name: 'Mantello di Coperta', how: 'Fai aspettare Domani fino all\'alba', color: '#5a7ab8', look: { '1,1': '#8a3e46', '0,1': '#e8c890' } },
  flipper: { scarf: '#ffe45a', name: 'Mantello del Temporale', how: 'Libera il Temporale dal flipper di Zia Saetta', color: '#4a3a86', look: { '1,1': '#2c2458', '0,1': '#8ac0ff' } },
  minuto: { scarf: '#ffd890', name: 'Mantello di Mezzanotte', how: 'Fai arrivare la mezzanotte nella palla di neve', color: '#3a3a78', look: { '1,1': '#22204a', '0,1': '#e0b050' } },
  timidi: { scarf: '#e8f4e0', name: 'Manto di Fiume', how: 'Fatti fotografare dal Timidissimo', color: '#5fb8a0', look: { '1,1': '#2f7a78', '0,1': '#e8d8a8' } },
  torta: { scarf: '#fff4e6', name: 'Manto di Glassa', how: 'Accendi le sette candeline del Gigante', color: '#ff8fb8', look: { '1,1': '#c84a7c', '0,1': '#fff0dc' } },
  grotta: { scarf: '#c88cff', name: 'Manto di Nottola', how: 'Riporta a casa i cinque piccoli della Grotta che Ascolta', color: '#3c2a68', look: { '1,1': '#241a44', '0,1': '#e8d8ff' } },
  vicolo: { scarf: '#e8a04a', name: 'Manto del Gatto', how: 'Apparecchia la cena nel Vicolo dei Tre Camini', color: '#8a5c3a', look: { '1,1': '#4a2c1c', '0,1': '#f0dcc0' } },
  palazzo: { scarf: '#fff6e4', name: 'Manto a Filo d\'Inchiostro', how: 'Arriva in cima al Palazzo che Mente', color: '#46305a', look: { '1,1': '#f2e4c8', '0,1': '#e09a10' } },
  sospeso: { scarf: '#fff4d8', name: 'Manto di Seta dell\'Alba', how: 'Libera le ali di Tenaglia nel Bosco Sospeso', color: '#f6c2b0', look: { '1,1': '#e8a08a', '0,1': '#3f7a5a' } },
  officina: { scarf: '#e2a93a', name: 'Manto da Officina', how: 'Ridai la carica a Ferrovecchio', color: '#2f8f8a', look: { '1,1': '#2f7f7a', '0,1': '#b8542e' } },
  lana: { scarf: '#fff0d8', name: 'Manto di Lana', how: 'Regala una nuova Luna al Paese di Lana', color: '#d8485e', look: { '1,1': '#d8485e', '0,1': '#5a78b8' } },
  ghiande: { scarf: '#e8a030', name: 'Manto di Quercia', how: 'Fai pace col Grufolone, nel bosco delle ghiande', color: '#a8501c', look: { '1,1': '#a8501c', '0,1': '#5a4a20' } },
  hotel: { scarf: '#e0b050', name: 'Manto della Penombra', how: 'Salda il conto del Grand Hotel Penombra', color: '#7a1c38', look: { '1,1': '#7a1c38', '0,1': '#2a2440' } },
  zucche: { scarf: '#ffd27a', name: 'Manto della Zucca d\'Oro', how: 'Arriva davanti a Lampo su tutte le piste', color: '#e8701a', look: { '1,1': '#e0761e', '0,1': '#3f7a34' } },
  occhio: { scarf: '#f0d080', name: 'Manto del Colpo d\'Occhio', how: 'Rimpicciolisci Magnifico nel museo sul tavolo', color: '#4a2a5a', look: { '1,1': '#5f3a74', '0,1': '#efe6d2' } },
  luminarie: { scarf: '#ffd27a', name: 'Manto delle Luminarie', how: 'Fai girare la Grande Ruota del Luna Park', color: '#1c2a5e', look: { '1,1': '#2a3c7e', '0,1': '#ff8ad0' } },
  armonia: { scarf: '#ffd050', name: 'Manto dell\'Armonia', how: 'Suona insieme al Contrattempo, nel Grande Organo', color: '#6a2a6a', look: { '1,1': '#7a3478', '0,1': '#e8b458' } },
  viaggio: { scarf: '#e8b84a', name: 'Manto del Viaggio', how: 'Riaccendi il fanale di coda del Treno delle Cose Perdute', color: '#24346e', look: { '1,1': '#2c4080', '0,1': '#e8dcc0' } },
  colore: { scarf: '#ff7a3c', name: 'Manto di Colore', how: 'Affronta il Dubbio nella Tela Bianca', color: '#f4efe6', look: { '1,1': '#f0ebe0', '0,1': '#3f9ad8' } },
  luna: { scarf: '#f4e2a8', name: 'Manto di Luna', how: 'Affronta il Re Tarlo nell\'Orto delle Lune', color: '#7f8fd8', look: { '1,1': '#5a66b8', '0,1': '#dfe4f8' } },
  muschio: { scarf: '#e8b040', name: 'Manto di Muschio', how: 'Togli i tre chiodi neri da Crinale', color: '#5c7a34', look: { '1,1': '#4c6a2c', '0,1': '#8a8274' } },
  ombra: { scarf: '#e0903a', name: 'Manto d\'Ombra', how: 'Riporta a Fosco la sua ombra', color: '#1c1420', look: { '1,1': '#1c1420', '0,1': '#4a2030' } },
  carta: { scarf: '#b8302a', name: 'Manto di Carta', how: 'Scrivi l\'ultima parola del libro di Ottavia', color: '#f4ead2', look: { '1,1': '#e8dcc0', '0,1': '#b8302a' } },
  ora: { scarf: '#d8a83a', name: 'Manto della Mezzanotte', how: 'Ascolta il Cucù, in cima all\'Ora Zero', color: '#2a2f5a', look: { '1,1': '#232850', '0,1': '#d8b04a' } },
  airone: { scarf: '#a8362f', name: 'Manto dell\'Airone', how: 'Vinci il duello con il Maestro Airone', color: '#7f90aa', look: { '1,1': '#6d7f9c', '0,1': '#efece2' } },
  stelle: { scarf: '#ffe9a8', name: 'Manto delle Stelle', how: 'Trova le sei costellazioni con Elpidio', color: '#24356f', look: { '1,1': '#1e2c62', '0,1': '#c8a04a' } },
  storie: { scarf: '#ff9a4a', name: 'Manto delle Storie', how: 'Ascolta tutte le storie della veglia', color: '#7a2f45', look: { '1,1': '#6e2a40', '0,1': '#d89a4a' } },
  ricordi: { scarf: '#ff8a5a', name: 'Manto dei Ricordi', how: 'Riempi venti pagine dell\'album di Pia', color: '#c86aa8', look: { '1,1': '#b85a9c', '0,1': '#4a7ac0' } },
  aurora: { scarf: '#8ff0d8', name: 'Manto dell\'Aurora', how: 'Porta il Canto della Valle al Silenzio', color: '#f2ecff', look: { '1,1': '#ece6fb', '0,1': '#6a62b0' } },
  oro: { scarf: '#b8262e', name: 'Manto dei Custodi', how: 'Vinci i primi tre sogni di fila', color: '#f0c860', look: { '1,1': '#f3ead2', '0,1': '#c8962e' } },
};
export const medalOf = (t, times) => (t <= times[2] ? 3 : t <= times[1] ? 2 : t <= times[0] ? 1 : 0);

export class Dream {
  constructor(game) { this.game = game; this.on = false; this.list = []; this.i = 0; this.t = 0; this.busy = false; }
  get known() { return ORDER.filter((k) => this.game.save.flags[GUARDIANS[k].flag]); }
  record(k) { return this.game.save.dream?.best?.[k]; }
  label(k) {
    const b = this.record(k), n = k === 'trio' ? 'I primi tre, di fila' : GUARDIANS[k].name, m = b ? medalOf(b, k === 'trio' ? TRIO : GUARDIANS[k].times) : 0;
    return n + (b ? ` · ${fmt(b)}${m ? ' · ' + MEDAL[m] : ''}` : '');
  }
  // under the tree: which dream?
  async ask() {
    const g = this.game, S = g.save, K = this.known;
    if (!S.flags.dreamMet) {
      S.flags.dreamMet = true;
      await g.say([{ s: '', t: 'L\'Albero Madre è in piena fioritura. I petali danzano nel vento, e tra le radici l\'erba è morbida come un letto.' }, { s: '', t: 'Chi si addormenta qui sogna i Custodi della valle. Nel sogno puoi sfidarli ancora: nulla di ciò che perdi è perduto davvero.' }]);
    }
    const opts = [...K]; if (THREE_K.every((k) => K.includes(k))) opts.push('trio');
    const r = await g.choose([...opts.map((k) => this.label(k)), 'Resta qui, tra i petali'], 'Il Sogno dei Custodi');
    if (r === undefined || r === null || r < 0 || r >= opts.length) return;
    await this.start(opts[r] === 'trio' ? THREE_K : [opts[r]]);
  }
  async start(list) {
    const g = this.game; if (this.on || g.transitioning) return false;
    if (g.player.state === 'ride') return false;
    g.saveGame(); this.kept = JSON.stringify(g.save); this.list = list; this.i = 0; this.t = 0; this.on = true;
    g.transitioning = true; g.mode = 'cutscene'; g.audio.play('secret'); g.audio.stopMusic(1.2);
    await g.ui.whiteout(true, 1100); g.ui.areaTitle('Il Sogno dei Custodi', list.length > 1 ? 'Tre sfide, un solo respiro' : GUARDIANS[list[0]].full);
    await this.enter(); return true;
  }
  // one guardian's hall, just past its great door
  async enter() {
    const g = this.game, S = g.save, G = GUARDIANS[this.list[this.i]];
    g.transitioning = true; g.mode = 'cutscene'; g.player.setLock(null);
    S[G.slot] = { keys: 0, bigKey: true, flags: { bossDoor: true, heartTaken: true }, visited: [] };
    for (const k of ['sword', 'shield', ...G.needs]) S.items[k] = true;
    if (!this.i) S.hp = S.maxHp; else S.hp = Math.min(S.maxHp, S.hp + 12); // between two dreams three hearts come back
    S.arrows = S.maxArrows;
    g.setLevel(g.buildDungeon(G.kind));
    const sp = g.dungeon.playerSpawn('boss'), p = g.player; p.setPos(sp.x, 0, sp.z, sp.yaw); p.state = 'normal'; p.obj.rotation.x = 0; p.iframes = 1;
    g.camRig.snapBehind(p); g.camRig.pitch = 0.32; g.camRig.pivot.set(sp.x, 1.5, sp.z); g.camRig.clearCut();
    g.audio.setAmbience('dungeon'); g.audio.setReverb(0.6); g.ui.bossBar(null); g.ui.show('hud'); g.ui.updateHud(); g.ui.objective('Affronta ' + G.name + ' nel sogno');
    await g.warmLevel(); await g.ui.whiteout(false, 900);
    g.mode = 'play'; g.transitioning = false; g.updateMusic(true); this.hud(true);
  }
  update(dt) {
    if (!this.on) return;
    const g = this.game; if (g.mode === 'play' && g.dungeon.bossOn && g.dungeon.boss?.alive !== false && !this.busy) this.t += dt;
    if (g.mode === 'play' || g.mode === 'dying') this.hud();
  }
  // a guardian is down (called in place of the temple's own ending)
  async won() {
    if (this.busy) return; this.busy = true; const g = this.game;
    g.dungeon.D.flags.bossDead = true; g.ui.bossBar(null); g.dungeon.bossOn = false; this.hud(); g.audio.play('secret');
    await wait(900); this.i++;
    if (this.i < this.list.length) { g.mode = 'cutscene'; await g.ui.whiteout(true, 600); this.busy = false; g.ui.areaTitle(GUARDIANS[this.list[this.i]].name, `Sogno ${this.i + 1} di ${this.list.length}`); return this.enter(); }
    await this.wake(true);
  }
  // back under the tree; everything as it was, plus what the dream leaves
  async wake(win) {
    const g = this.game, S = g.save, list = this.list, t = this.t, key = list.length > 1 ? 'trio' : list[0];
    this.busy = true; g.transitioning = true; g.mode = 'cutscene'; g.player.setLock(null); g.audio.stopMusic(0.6);
    await g.ui.whiteout(true, win ? 900 : 500); g.ui.hide('gameover'); this.hud(false); g.ui.bossBar(null);
    const old = JSON.parse(this.kept), { bestiary, playTime } = S; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, old); if (bestiary) S.bestiary = bestiary; S.playTime = playTime;
    const D = S.dream || (S.dream = {}); D.best = D.best || {}; D.cloaks = D.cloaks || {};
    let first = false, isRec = false; const cl = key === 'trio' ? 'oro' : GUARDIANS[key].cloak;
    if (win) { isRec = !D.best[key] || t < D.best[key]; if (isRec) D.best[key] = Math.round(t * 100) / 100; first = !D.cloaks[cl]; D.cloaks[cl] = true; if (first) D.cloak = cl; }
    const ow = g.overworld, p = g.player, sp = ow.playerSpawn('treeEnd'); g.setLevel(ow); p.setCloak(D.cloak);
    p.setPos(sp.x, sp.y ?? ow.terrain.heightAt(sp.x, sp.z), sp.z, sp.yaw); p.state = 'normal'; p.obj.rotation.x = 0; p.iframes = 2;
    g.camRig.snapBehind(p); g.camRig.pivot.copy(p.pos); g.camRig.clearCut(); ow.respawnEnemies(); g.attachMarkers(); ow.area = null;
    g.audio.setAmbience('outdoor'); g.audio.setReverb(0.25); S.level = 'overworld'; g.ui.objective(S.objective || ''); g.ui.updateHud();
    this.on = false; g.saveGame(); await g.warmLevel(); await g.ui.whiteout(false, 1100);
    g.mode = 'play'; g.transitioning = false; this.busy = false; g.updateMusic(true); g.input.requestLock?.();
    if (!win) return void g.say([{ s: '', t: 'Ti svegli tra i petali. Era solo un sogno: i Custodi ti aspettano, quando vorrai riprovare.' }]);
    const times = key === 'trio' ? TRIO : GUARDIANS[key].times, m = medalOf(t, times);
    await g.say([{ s: '', t: `Ti svegli tra i petali. ${isRec ? 'Nuovo record' : 'Tempo'}: ${fmt(t)}${m ? ', medaglia ' + ['', 'di bronzo', 'd\'argento', 'd\'oro'][m] : ''}.\n${m < 3 ? `Per ${m === 2 ? 'l\'oro' : m === 1 ? 'l\'argento' : 'il bronzo'} serve ${fmt(times[m])}.` : 'Nessuno ha mai sognato così in fretta.'}` },
      ...(first ? [{ s: '', t: `Sulle spalle hai qualcosa che prima non c'era: il ${CLOAKS[cl].name}!\nPuoi cambiare mantello dall'inventario.` }] : [])]);
  }
  // leaving for the title from inside a dream: the waking game is already on disk
  cancel() { if (!this.on) return; const S = this.game.save; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, JSON.parse(this.kept)); this.on = false; this.busy = false; this.hud(false); }
  hud(show) {
    const el = document.getElementById('rangehud') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'rangehud' });
    if (show === false) { el.classList.remove('on'); return; } if (show === true) { el.classList.add('on'); this.last = ''; }
    const n = this.list.length, h = `<b>${GUARDIANS[this.list[Math.min(this.i, n - 1)]].name}</b>${n > 1 ? `<span>${Math.min(this.i + 1, n)} di ${n}</span>` : ''}<i></i><b class="t" style="min-width:3.2em">${fmt(this.t)}</b>`; if (h !== this.last) el.innerHTML = this.last = h;
  }
}
