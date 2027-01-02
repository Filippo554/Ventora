import { rate } from './engine/particles.js';
import * as THREE from 'three';
import { VLight, LightSlots, VLIGHTS } from './engine/vlights.js';
import { loadAssets } from './engine/assets.js';
import { loadRigs } from './entities/rig.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { N8AOPass } from 'n8ao';
import { Composer, GlowPass, RaysPass, PrintPass } from './engine/post.js';
import { indoorAir } from './engine/atmos.js';
import { Input } from './engine/input.js';
import { TouchControls, wantsTouch } from './game/touch.js';
import { GamepadInput } from './engine/gamepad.js';
import { Secondo, inherit } from './game/secondo.js';
import { recordKill, bestiaryHTML, BEASTS } from './game/bestiary.js';
import { Fishing } from './game/fishing.js';
import { Archery } from './game/archery.js';
import { Dream } from './game/dream.js';
import { Festa } from './game/festa.js';
import { Snow } from './game/snow.js';
import { Sky } from './game/glide.js';
import { Isles } from './game/isles.js';
import { homeDoor } from './game/home.js';
import { Cooking } from './game/cooking.js';
import { Race } from './game/race.js';
import { Achievements } from './game/achievements.js';
import { TitleScreen } from './game/title.js';
import { VoicePlayer } from './engine/voice.js';
import { AudioEngine } from './engine/audio.js';
import { CameraRig } from './game/camera.js';
import { UI } from './game/ui.js';
import { Flute, SONGS, wait } from './game/flute.js';
import { Story } from './game/story.js';
import { Player } from './entities/player.js';
import { Arrow, Fireball, Gust } from './entities/projectiles.js';
import { Pickup, makeItemModel, NPC } from './entities/props.js';
import { Overworld } from './world/overworld.js';
import { Dungeon } from './world/dungeon.js';
import { WindTemple } from './world/temple2.js';
import { EmberTemple } from './world/temple4.js';
import { SilenceHall } from './world/silencehall.js';
import { Silence } from './game/silence.js';
import { Flame } from './game/flame.js';
import { Sea } from './game/sea.js';
import { Dive } from './game/dive.js';
import { Album } from './game/album.js';
import { Forge } from './game/forge.js';
import { Tower } from './game/tower.js';
import { Volpe } from './game/fox.js';
import { Mine } from './game/mine.js';
import { Orto } from './game/orto.js';
import { Lenta } from './game/lenta.js';
import { Masks } from './game/masks.js';
import { Mercato } from './game/mercato.js';
import { Giornata } from './game/giornata.js';
import { Stagioni } from './game/stagioni.js';
import { Desert } from './game/desert.js';
import { Meadow } from './game/erba.js';
import { Borgo } from './game/borgo.js';
import { Maestro } from './game/maestro.js';
import { Tempo } from './game/tempo.js';
import { Ora } from './game/ora.js';
import { Libro } from './game/libro.js';
import { Teatro } from './game/teatro.js';
import { Gigante } from './game/gigante.js';
import { Lune } from './game/lune.js';
import { Tela } from './game/tela.js';
import { Treno } from './game/treno.js';
import { Organo } from './game/organo.js';
import { Giostre } from './game/giostre.js';
import { Occhio } from './game/occhio.js';
import { Zucche } from './game/zucche.js';
import { Hotel } from './game/hotel.js';
import { Ghiande } from './game/ghiande.js';
import { Gomitolo } from './game/gomitolo.js';
import { Officina } from './game/officina.js';
import { Citta } from './game/citta.js';
import { GrandeDiscesa } from './game/discesa.js';
import { Sospeso } from './game/sospeso.js';
import { Palazzo } from './game/palazzo.js';
import { Vicolo } from './game/vicolo.js';
import { Grotta } from './game/grotta.js';
import { Torta } from './game/torta.js';
import { Timidi } from './game/timidi.js';
import { Lancetta } from './game/minuto.js';
import { Flip } from './game/flipper.js';
import { Guardia } from './game/guardia.js';
import { Cena } from './game/cena.js';
import { Golf } from './game/golf.js';
import { Tasca } from './game/tasca.js';
import { LAlba } from './game/alba.js';
import { Cuscini } from './game/cuscini.js';
import { Traslochi } from './game/traslochi.js';
import { GrandeTraversata } from './game/stormo.js';
import { MazzoDeiVenti } from './game/mazzo.js';
import { LungaFila } from './game/fila.js';
import { BarchettaDiCarta } from './game/barchetta.js';
import { GreggeDiNuvole } from './game/gregge.js';
import { BottegaDelleCrepe } from './game/crepe.js';
import { InDueSullaCorda } from './game/corda.js';
import { FaroDiVespera } from './game/vespera.js';
import { Carillon } from './game/carillon.js';
import { LetteraPiegata } from './game/lettera.js';
import { CieloStrappato } from './game/strappo.js';
import { PonteMuto } from './game/interprete.js';
import { CoppaCortile } from './game/campionato.js';
import { PartitaGiovedi } from './game/giovedi.js';
import { MilleAnni } from './game/polvere.js';
import { OndaLunga } from './game/onda.js';
import { CentoScarpe } from './game/scarpe.js';
import { CentAnni } from './game/vaso.js';
import { Rigattiere } from './game/rigattiere.js';
import { Sportello } from './game/sportello.js';
import { Modellino } from './game/modellino.js';
import { Radio } from './game/radio.js';
import { Clessidra } from './game/clessidra.js';
import { Tinta } from './game/tinta.js';
import { Naso } from './game/naso.js';
import { Lastra } from './game/lastra.js';
import { Binari } from './game/binari.js';
import { Fili } from './game/fili.js';
import { Funivia } from './game/funivia.js';
import { Caduta } from './game/caduta.js';
import { InPunta } from './game/punta.js';
import { InInsonni } from './game/insonni.js';
import { InSapone } from './game/sapone.js';
import { InMadre } from './game/madre.js';
import { InAgo } from './game/ago.js';
import { InBacchetta } from './game/bacchetta.js';
import { UnaFreccia } from './game/freccia.js';
import { NottiDrago } from './game/nottidrago.js';
import { LaSeta } from './game/seta.js';
import { Duo } from './game/duo.js';
import { Mondi } from './game/mondi.js';
import { Fuochi } from './game/fuochi.js';
import { TideTemple } from './world/temple3.js';
import { L, WORLD, HALF } from './world/terrain.js';
import { Slime, BrambleKnight, Bat } from './entities/enemies.js';

const SAVE_KEY = 'ventora-save-v1', SET_KEY = 'ventora-settings-v1', SLOT_KEY = 'ventora-slot';
const slotKey = (n) => (n > 1 ? `${SAVE_KEY}-s${n}` : SAVE_KEY);
const SLOTS = [1, 2, 3];
const AREA_NAMES = {
  village: ['Borgo di Ventora', 'Dove il vento si ferma a riposare'], field: ['Piana dei Venti', ''], forest: ['Selva Antica', 'Gli alberi qui ricordano ogni canzone'],
  ruins: ['Rovine del Sole', ''], lake: ['Lago Specchio', ''], tree: ['Albero Madre', ''], temple: ['Altopiano del Tempio', ''],
  cliffs: ['Rupi del Vento', 'Dove nasce ogni brezza'], coast: ['Costa dell\'Ovest', 'Dove il fiume diventa mare'],
  isles: ['Isole di Zefira', 'I prati sopra le nuvole'], mount: ['Monte Brace', 'La montagna che teneva caldo il mondo'],
};
const ITEMS = {
  sword: { name: 'Spada di Frassino', text: 'Hai ottenuto la Spada di Frassino!\nClic sinistro per colpire: premi a ritmo per una combinazione di tre colpi. Tieni premuto per caricare il fendente rotante.', big: true, apply: (S) => (S.items.sword = true) },
  shield: { name: 'Scudo di Quercia', text: 'Hai ottenuto lo Scudo di Quercia!\nTieni premuto il tasto destro per parare. Uno scudo ben piantato respinge anche le palle di fuoco.', big: true, apply: (S) => (S.items.shield = true) },
  gear: { name: 'Spada e scudo', text: 'Hai ottenuto la Spada di Frassino e lo Scudo di Quercia!\nClic sinistro per colpire: a ritmo, tre colpi in fila; tieni premuto per il fendente rotante. Tieni premuto il tasto destro per parare: lo scudo respinge anche le palle di fuoco.', big: true, apply: (S) => { S.items.sword = true; S.items.shield = true; } },
  flute: { name: 'Flauto del Vento', text: 'Hai ottenuto il Flauto del Vento!\nPremi {KeyF} per suonarlo e usa i tasti {Digit1} {Digit2} {Digit3} {Digit4} {Digit5} per le note.', big: true, apply: (S) => (S.items.flute = true) },
  bow: { name: 'Arco di Betulla', text: 'Hai trovato l\'Arco di Betulla!\nPremi {KeyR} per mirare e clic sinistro per scoccare. Se hai agganciato un bersaglio con {KeyQ}, {KeyR} scocca subito verso di lui.\nHai 20 frecce.', big: true, apply: (S) => { S.items.bow = true; S.arrows = Math.max(S.arrows, 20); } },
  smallKey: { name: 'Piccola chiave', text: 'Hai trovato una piccola chiave!\nApre una porta chiusa a chiave in questo tempio.', apply: (S) => (templeState(S).keys++) },
  bigKey: { name: 'Chiave del Custode', text: 'Hai trovato la Chiave del Custode!\nApre la grande porta che conduce al cuore del tempio.', big: true, apply: (S) => (templeState(S).bigKey = true) },
  heartContainer: { name: 'Cuore Intero', text: 'Hai ottenuto un Cuore Intero!\nLa tua salute massima aumenta di un cuore.', big: true, apply: (S) => { S.maxHp = Math.min(80, S.maxHp + 4); S.hp = S.maxHp; } },
  heartPiece: { name: 'Frammento di Cuore', big: true,
    text: (S) => (S.heartPieces % 4 === 0 ? 'Hai raccolto il quarto Frammento di Cuore!\nI frammenti si uniscono in un Cuore Intero: la tua salute massima aumenta di un cuore.' : `Hai trovato un Frammento di Cuore!\nNe hai ${S.heartPieces % 4} su 4: raccoglierne quattro ti darà un cuore in più.`),
    apply: (S) => { S.heartPieces = (S.heartPieces || 0) + 1; if (S.heartPieces % 4 === 0) { S.maxHp = Math.min(80, S.maxHp + 4); S.hp = S.maxHp; } } },
  gem50: { name: 'Gemma d\'oro', text: 'Hai trovato una gemma d\'oro!\nVale 50 gemme.', apply: (S) => (S.gems = Math.min(999, S.gems + 50)) },
  gem20: { name: 'Gemma rossa', text: 'Hai trovato una gemma rossa!\nVale 20 gemme.', apply: (S) => (S.gems = Math.min(999, S.gems + 20)) },
  arrows10: { name: 'Frecce', text: 'Hai trovato un fascio di 10 frecce!', apply: (S) => { S.arrows = Math.min(S.maxArrows, S.arrows + 10); }, model: 'arrows' },
  bowString: { name: 'Corda di Tomas', text: 'Hai ottenuto la Corda di Tomas!\nMontata sull\'Arco di Betulla, scocca frecce più veloci e più dritte.', big: true, apply: (S) => (S.items.bowString = true), model: 'bow' },
  postBag: { name: 'Borsa della postina', text: 'Hai ottenuto la Borsa della postina!\nPuoi portare 20 frecce in più, e Lena te l\'ha riempita fino all\'orlo.', apply: (S) => { S.items.postBag = true; S.maxArrows += 20; if (S.items.bow) S.arrows = S.maxArrows; } },
  pagina: { name: 'Pagina di diario', text: 'Una pagina di diario, arrotolata e legata con uno spago.\nLa scrittura è inclinata dal vento.', apply: () => {} },
  lens: { name: 'Lente del faro', text: 'Hai recuperato la grande Lente del faro!\nRiportala a Corrado, sul promontorio.', big: true, apply: (S) => { S.items.lens = true; S.flags.kingCrab = true; } },
  goldTack: { name: 'Finimenti d\'oro', text: 'Hai ottenuto i Finimenti d\'oro!\nNuvola li porta con orgoglio: ora galoppa ancora più veloce.', big: true, apply: (S) => (S.items.goldTack = true) },
  spyglass: { name: 'Cannocchiale di Corrado', text: 'Hai ottenuto il Cannocchiale di Corrado!\nPremi {KeyC} per guardare lontano, la rotellina per avvicinare. Muoviti per riporlo.', big: true, apply: (S) => (S.items.spyglass = true) },
  cipolla: { name: 'La Cipolla', text: 'Hai ottenuto la Cipolla, l\'orologio che va all\'indietro!\nGuarda qualcosa che si è mosso e premi {KeyX}: ripercorrerà il suo passato. Premi di nuovo per fermarlo.', big: true, apply: (S) => (S.items.cipolla = true) },
  gauntlet: { name: 'Guanto del Vento', text: 'Hai trovato il Guanto del Vento!\nPremi {KeyG} per scagliare una folata: fa girare le pale, spinge le sfere di pietra e abbatte i nemici in volo.', big: true, apply: (S) => (S.items.gauntlet = true) },
  bigKey2: { name: 'Chiave dei Venti', text: 'Hai trovato la Chiave dei Venti!\nApre la grande porta che conduce alla vetta del tempio.', big: true, apply: (S) => (templeState(S).bigKey = true) },
  windHeart: { name: 'Cuore dei Venti', text: 'Hai ottenuto il Cuore dei Venti!\nIl respiro delle Rupi, finalmente calmo. Portalo al mulino di Gino.', big: true, apply: (S) => (S.items.windHeart = true) },
  hook: { name: 'Rampino', text: 'Hai trovato il Rampino!\nPremi {KeyT} guardando un anello di ottone: la catena ti porta fin lì. Tira a te anche le creature leggere.', big: true, apply: (S) => (S.items.hook = true) },
  bigKey3: { name: 'Chiave delle Maree', text: 'Hai trovato la Chiave delle Maree!\nApre la grande porta che conduce all\'abisso.', big: true, apply: (S) => (templeState(S).bigKey = true) },
  lantern: { name: 'Lanterna della Festa', text: 'La Lanterna della Festa ti fa compagnia!\nDi notte vola accanto a te e rischiara il cammino.', big: true, apply: (S) => (S.items.lantern = true) },
  glider: { name: 'Vela di Gino', text: 'Hai ottenuto la Vela di Gino!\nEntra in una colonna d\'aria e premi {Space}: ti porterà in alto. Si apre anche in caduta, da qualunque altezza.', big: true, apply: (S) => (S.items.glider = true) },
  tidePearl: { name: 'Perla delle Maree', text: 'Hai ottenuto la Perla delle Maree!\nDentro si sente il mare. Portala a Corrado, al faro.', big: true, apply: (S) => (S.items.tidePearl = true) },
  favilla: { name: 'Favilla', text: 'Favilla viene con te!\nBrucia finché può: vicino a un fuoco riprende forza. Con {KeyE} accende bracieri e scioglie il ghiaccio, e se arde quando tendi l\'arco la freccia prende fuoco.', big: true, apply: (S) => (S.items.favilla = true) },
  amber: { name: 'Goccia d\'Ambra', text: 'Hai trovato la Goccia d\'Ambra!\nFavilla ci dorme dentro al caldo: adesso non si consuma più. Attenzione però al gelo e alle falene, che la spengono ancora.', big: true, apply: (S) => (S.items.amber = true) },
  bigKey4: { name: 'Chiave della Fornace', text: 'Hai trovato la Chiave della Fornace!\nApre la grande porta che conduce al cuore della montagna.', big: true, apply: (S) => (templeState(S).bigKey = true) },
  emberHeart: { name: 'Cuore di Brace', text: 'Hai ottenuto il Cuore di Brace!\nÈ caldo come il pane appena sfornato. Posalo nella conca davanti al tempio.', big: true, apply: (S) => (S.items.emberHeart = true) },
  emberBlade: { name: 'Lama di Brace', text: 'La tua spada è diventata la Lama di Brace!\nOgni colpo è più forte. E Favilla non si spegnerà mai più.', big: true, apply: (S) => (S.items.emberBlade = true) },
  seed: { name: 'Seme di Luce', text: 'Hai ottenuto il Seme di Luce!\nIl Cuore della Selva, finalmente libero dai rovi. Portalo all\'Albero Madre.', big: true, apply: (S) => (S.items.seed = true) },
};
// state of the temple the player is in (each temple keeps its own keys, flags and explored rooms)
function templeState(S) { return S.level === 'dungeon2' ? S.dungeon2 : S.level === 'dungeon3' ? S.dungeon3 : S.level === 'dungeon4' ? S.dungeon4 : S.dungeon; }
const freshTemple = () => ({ keys: 0, bigKey: false, flags: {}, visited: [] });
const TEMPLE_SPAWNS = ['temple', 'windTemple', 'tideTemple', 'emberTemple'];
function defaultSave() {
  return {
    v: 2, hp: 12, maxHp: 12, gems: 0, arrows: 0, maxArrows: 30, potions: 0, maxPotions: 1, fireflies: 0, heartPieces: 0,
    items: { sword: false, shield: false, flute: false, bow: false, seed: false, gauntlet: false, windHeart: false },
    songs: { awake: false, sun: false, breeze: false, gallop: false, tide: false, snow: false },
    flags: {}, dungeon: { keys: 0, bigKey: false, flags: {}, visited: [] }, dungeon2: freshTemple(), dungeon3: freshTemple(), dungeon4: freshTemple(),
    level: 'overworld', pos: null, time: 0.36, objective: '', playTime: 0, checkpoint: 'village',
  };
}
// older saves, read once at load. v2: boss hearts are remembered (deduced from the hearts the save already has);
// the heart bar is never empty
function migrateSave(S) {
  if (!(S.v >= 2)) {
    let left = Math.max(0, Math.round((S.maxHp - 12) / 4) - Math.floor((S.heartPieces || 0) / 4) - (S.flags.fireflyReward ? 1 : 0));
    for (const D of [S.dungeon, S.dungeon2]) if (D && D.flags && D.flags.bossDead && D.flags.heartTaken === undefined) { D.flags.heartTaken = left > 0; if (left > 0) left--; }
    S.v = 2;
  }
  if (!(S.hp > 0)) S.hp = Math.min(S.maxHp, 12);
  S.maxPotions = S.items && S.items.belt ? Math.max(2, S.maxPotions || 0) : Math.max(1, S.maxPotions || 1);
  S.potions = Math.max(0, Math.min(S.maxPotions, S.potions || 0));
  return S;
}
function defaultSettings() { return { master: 0.8, music: 0.55, sfx: 0.85, sens: 1, invertY: false, autoRes: true, showFps: false, difficulty: 'normale', weather: true, textSpeed: 55, voice: 0.9, voices: true, fov: 60, textSize: 1, shake: true, rumble: true, bright: 1, flashes: 'full', lowHpAlarm: 'loop', quality: wantsTouch() ? 'media' : 'alta' }; }
function loadJSON(k) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

// three's compileAsync polls every material it was given until its program is ready, and throws if one has been disposed in
// the meantime (then the wait never ends): a disposed material leaves the lists still being waited for.
function safeCompile(r) {
  // what is drawn goes through the effects, never straight to the screen: a program made for the screen would be thrown away at
  // the first frame, and the right one made then, with a jolt
  const vetro = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const compile0 = r.compile, compile = (...a) => { const t = r.getRenderTarget(); r.setRenderTarget(vetro); try { return compile0(...a); } finally { r.setRenderTarget(t); } }, waits = [], known = new WeakSet(), gone = (e) => { for (const w of waits) w.delete(e.target); };
  r.compile = (...a) => { const set = compile(...a); if (!set) return set; waits.push(set); if (waits.length > 6) waits.shift(); for (const m of set) if (!known.has(m)) { known.add(m); m.addEventListener('dispose', gone); } return set; };
}
class Game {
  constructor() {
    this.canvas = document.getElementById('c');
    this.settings = { ...defaultSettings(), ...(loadJSON(SET_KEY) || {}) };
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance' }); safeCompile(this.renderer);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NoToneMapping; this.renderer.toneMappingExposure = 1.0; // the film curve is in engine/post.js
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // first launch on a strong graphics card: start on Ultra
    if (!loadJSON(SET_KEY) && !wantsTouch() && /RTX|RX ?[6-9]\d{3}|Arc A7|Radeon Pro W/i.test(this.gpuInfo().name)) this.settings.quality = 'ultra';
    this.camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1600);
    this.input = new Input(this.canvas); this.input.dragLook = true;
    this.gamepad = new GamepadInput(this);
    if (wantsTouch()) this.touch = new TouchControls(this);
    this.audio = new AudioEngine();
    this.voice = new VoicePlayer(this.audio); this.voice.load();
    this.camRig = new CameraRig(this.camera);
    // every camera jolt also rumbles the controller (even with camera shake turned off)
    const shake = this.camRig.shake.bind(this.camRig);
    this.camRig.shake = (a = 0.3, t = 0.25) => { shake(a, t); this.gamepad.rumble(a * 1.5 * (t > 1 ? 0.6 : 1), a * 2.2 * (t > 1 ? 0.7 : 1), t * 1000); };
    this.ui = new UI(this);
    this.flute = new Flute(this);
    this.story = new Story(this);
    this.vlights = VLIGHTS; // the virtual lights alive (read by the checks)
    this.fishing = new Fishing(this);
    this.duo = new Duo(this); this.mondi = new Mondi(this); this.fuochi = new Fuochi(this); this.archery = new Archery(this); this.race = new Race(this); this.dream = new Dream(this); this.silence = new Silence(this); this.sea = new Sea(this); this.dive = new Dive(this); this.album = new Album(this); this.forge = new Forge(this); this.tower = new Tower(this); this.fox = new Volpe(this); this.mine = new Mine(this); this.orto = new Orto(this); this.masks = new Masks(this); this.mercato = new Mercato(this); this.giornata = new Giornata(this); this.stagioni = new Stagioni(this); this.desert = new Desert(this); this.meadow = new Meadow(this); this.borgo = new Borgo(this); this.maestro = new Maestro(this); this.tempo = new Tempo(this); this.ora = new Ora(this); this.libro = new Libro(this); this.teatro = new Teatro(this); this.gigante = new Gigante(this); this.lune = new Lune(this); this.tela = new Tela(this); this.treno = new Treno(this); this.organo = new Organo(this); this.giostre = new Giostre(this); this.occhio = new Occhio(this); this.zucche = new Zucche(this); this.hotel = new Hotel(this); this.ghiande = new Ghiande(this); this.gomitolo = new Gomitolo(this); this.officina = new Officina(this); this.citta = new Citta(this); this.discesa = new GrandeDiscesa(this); this.sospeso = new Sospeso(this); this.palazzo = new Palazzo(this); this.vicolo = new Vicolo(this); this.grotta = new Grotta(this); this.torta = new Torta(this); this.timidi = new Timidi(this); this.minuto = new Lancetta(this); this.flipper = new Flip(this); this.guardia = new Guardia(this); this.cena = new Cena(this); this.golf = new Golf(this); this.tasca = new Tasca(this); this.alba = new LAlba(this); this.seta = new LaSeta(this); this.cuscini = new Cuscini(this); this.traslochi = new Traslochi(this); this.stormo = new GrandeTraversata(this); this.mazzo = new MazzoDeiVenti(this); this.fila = new LungaFila(this); this.barchetta = new BarchettaDiCarta(this); this.gregge = new GreggeDiNuvole(this); this.crepe = new BottegaDelleCrepe(this); this.corda = new InDueSullaCorda(this); this.vespera = new FaroDiVespera(this); this.carillon = new Carillon(this); this.grinza = new LetteraPiegata(this); this.strappo = new CieloStrappato(this); this.ponte = new PonteMuto(this); this.cortile = new CoppaCortile(this); this.scacchi = new PartitaGiovedi(this); this.drago = new NottiDrago(this); this.freccia = new UnaFreccia(this); this.polvere = new MilleAnni(this); this.onda = new OndaLunga(this); this.scarpe = new CentoScarpe(this); this.vaso = new CentAnni(this); this.rigattiere = new Rigattiere(this); this.sportello = new Sportello(this); this.modellino = new Modellino(this); this.radio = new Radio(this); this.clessidra = new Clessidra(this); this.tinta = new Tinta(this); this.naso = new Naso(this); this.lastra = new Lastra(this); this.binari = new Binari(this); this.fili = new Fili(this); this.funivia = new Funivia(this); this.caduta = new Caduta(this); this.punta = new InPunta(this); this.insonni = new InInsonni(this); this.sapone = new InSapone(this); this.madre = new InMadre(this); this.ago = new InAgo(this); this.bacchetta = new InBacchetta(this); this.secondo = new Secondo(this); this.lenta = new Lenta(this); this.festa = new Festa(this); this.snow = new Snow(this); this.cooking = new Cooking(this); this.sky = new Sky(this); this.isles = new Isles(this); this.flame = new Flame(this);
    this.ach = new Achievements(this);
    this.title = new TitleScreen(this);
    this.save = defaultSave();
    this.mode = 'loading';
    this.time = 0; this.hitStopT = 0; this.tickers = new Set();
    this.setupComposer();
    this.applySettings();
    addEventListener('resize', () => this.resize());
    addEventListener('ventora-layout', () => this.onInputStyle());
    this.resize();
    window.__game = this; this.THREE = THREE;
    this.watchErrors();
    this.input.onLockChange = (locked) => {
      if (!locked && ['play', 'flute'].includes(this.mode) && !this.input.lockFailed && !this.input.due) this.pause();
      document.getElementById('clickhint').classList.add('hide');
    };
    this.canvas.addEventListener('click', () => {
      this.audio.init();
      if (['play', 'flute', 'dialog', 'cutscene'].includes(this.mode)) this.input.requestLock();
    });
    this.bindMenus();
    window.claude?.hot?.snapshot?.(() => this.snapshot());
  }
  setupComposer() {
    // the scene is drawn with 4 samples per pixel; the steps after it need only one
    const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new Composer(this.renderer, rt);
    this.composer.renderTarget1.samples = 0; this.composer.renderTarget1.depthBuffer = false;
    this.composer.before = () => { const l = this.level; if (!l) return; if (l.sky) l.sky.prepare(this.renderer); if (l.beforeDraw) l.beforeDraw(this.camera); };
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
    this.composer.addPass(this.renderPass);
    // ambient occlusion (contact shadows in corners, under roofs, around stones): replaces the plain render pass
    this.aoPass = new N8AOPass(new THREE.Scene(), this.camera, innerWidth, innerHeight);
    Object.assign(this.aoPass.configuration, { aoRadius: 2.2, distanceFalloff: 1.2, intensity: 1.7, gammaCorrection: false, aoSamples: 16, denoiseSamples: 8, denoiseRadius: 10 });
    this.aoPass.configuration.color.set('#1a2230');
    this.aoPass.configuration.transparencyAware = false; this.aoPass.autoDetectTransparency = false; // it would draw every see-through thing twice more
    this.aoPass.beautyRenderTarget.samples = 4;
    this.aoPass.enabled = false;
    this.composer.addPass(this.aoPass);
    this.rays = new RaysPass(); this.rays.enabled = false; this.composer.addPass(this.rays);
    this.rays.uniforms.tDepth.value = this.aoPass.beautyRenderTarget.depthTexture;
    this.glow = new GlowPass(6); this.composer.addPass(this.glow);
    this.print = new PrintPass(this.glow, this.rays); this.composer.addPass(this.print);
  }
  applySettings(qualityChanged = false) {
    const s = this.settings;
    this.audio.volumes = { master: s.master, music: s.music, sfx: s.sfx };
    this.audio.setVolume('master', s.master); this.audio.setVolume('music', s.music); this.audio.setVolume('sfx', s.sfx);
    this.voice.setVolume(s.voice ?? 0.9); this.voice.enabled = s.voices !== false;
    this.camRig.sens = 0.0024 * s.sens; this.camRig.invertY = s.invertY;
    this.camRig.fovBase = s.fov || 60; this.camRig.shakeScale = s.shake === false ? 0 : s.shake === true || s.shake == null ? 1 : Math.max(0, Math.min(1, +s.shake));
    document.documentElement.style.setProperty('--txt', String(s.textSize || 1));
    if (JSON.stringify(s.keys || {}) !== JSON.stringify(this.input.binds || {})) { this.input.setBindings(s.keys); this.onInputStyle(); }
    // ultra renders above screen resolution (supersampling); automatic resolution backs off if needed
    this.basePR = s.quality === 'ultra' ? Math.min(Math.max(devicePixelRatio, 1) * 1.3, 2.6) : s.quality === 'alta' ? Math.min(devicePixelRatio, 1.5) : s.quality === 'media' ? Math.min(devicePixelRatio, 1.25) : 0.85;
    if (!this.resScale || !s.autoRes) this.resScale = 1;
    this.renderer.setPixelRatio(this.basePR * this.resScale);
    document.getElementById('fps')?.classList.toggle('hide', !s.showFps);
    this.glow.enabled = s.quality !== 'bassa';
    const ao = s.quality === 'ultra' || s.quality === 'alta';
    this.ao = ao; const aq = ao && !this.level?.piatta; this.aoPass.enabled = aq; this.renderPass.enabled = !aq;
    if (ao) { const c = this.aoPass.configuration; const half = s.quality !== 'ultra'; if (c.halfRes !== half) c.halfRes = half; const n = half ? 8 : 16; if (c.aoSamples !== n) c.aoSamples = n; }
    this.renderer.shadowMap.type = s.quality === 'bassa' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    if (this.overworld && this.overworld.grass) { this.overworld.setGrass(s.quality); this.overworld.setReach(s.quality); }
    if (this.overworld) { this.overworld.sky.setShadowQuality(s.quality); this.overworld.weather.enabled = s.weather !== false; }
    saveJSON(SET_KEY, s);
    if (qualityChanged) this.resize();
  }
  resize() {
    const w = innerWidth, h = innerHeight, meta = this.zucche?.vera ? 2 : 1; // two at the wheel: each has half
    this.camera.aspect = w / meta / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w / meta, h);
    for (const lv of [this.overworld, this.dungeon]) if (lv && lv.particles) lv.particles.setScale(h * this.renderer.getPixelRatio());
  }
  snapshot() { return { save: this.save }; }

  // ---------------------------------------------------------------- boot
  async boot() {
    const prog = (p, t) => this.ui.loading(p, t);
    prog(0.02, 'Caricamento dei materiali…');
    await Promise.all([
      loadAssets(this.renderer, (k) => prog(0.02 + k * 0.12, 'Caricamento dei materiali…')),
      loadRigs((k) => prog(0.14 + k * 0.08, 'Caricamento dei personaggi…')),
    ]);
    await wait(30);
    this.player = new Player(this);
    this.overworld = new Overworld(this, (p, t) => prog(0.22 + p * 0.72, t));
    await this.overworld.build();
    this.setLevel(this.overworld);
    this.overworld.sky.setShadowQuality(this.settings.quality);
    // warm-up: the world's shaders, and those of every item a ceremony can show, compiled before the title
    prog(0.95, 'Preparazione degli shader');
    await wait(20);
    const warm = new THREE.Group(); warm.position.set(0, -400, 0);
    for (const t of ['gear', 'sword', 'shield', 'bow', 'flute', 'potion', 'heartContainer', 'heartPiece', 'seed', 'windHeart', 'gauntlet', 'cipolla', 'smallKey', 'bigKey', 'bigKey2', 'bigKey3', 'hook', 'tidePearl', 'glider', 'favilla', 'amber', 'emberHeart', 'emberBlade', 'arrows', 'gem', 'gem5', 'gem20', 'gem50', 'heart', 'firefly']) { try { warm.add(makeItemModel(t)); } catch (e) {} }
    this.overworld.scene.add(warm);
    try { await Promise.race([this.renderer.compileAsync(this.overworld.scene, this.camera), wait(9000)]); } catch (e) { try { this.renderer.compile(this.overworld.scene, this.camera); } catch (e2) {} }
    this.overworld.scene.remove(warm);
    prog(0.99, 'Preparazione degli shader');
    this.titleScreen();
    this.ui.doneLoading();
    let intent = null; try { intent = sessionStorage.getItem('ventora-intent'); sessionStorage.removeItem('ventora-intent'); } catch (e) {}
    if (intent === 'new') this.newGame(); else if (intent === 'continue') this.continueGame(); else if (intent && intent.startsWith('mondo:')) this.mondi.go(intent.slice(6).replace('!', ''), intent.endsWith('!'));
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }
  setLevel(lv) { document.body.classList.toggle('indoor', !!lv.home || !!lv.flat);
    this.level = lv; this.player.setCloak(this.save?.dream?.cloak);
    // a fixed set of real lights for the things that come and go (see engine/vlights.js)
    if (!lv.slots) lv.slots = new LightSlots(lv.scene, 4);
    this.renderPass.scene = lv.scene; this.aoPass.scene = lv.scene; { const a = !!this.ao && !lv.piatta; this.aoPass.enabled = a; this.renderPass.enabled = !a; } // a drawing has no perspective, and no shadows in its corners

    if (lv !== this.overworld) indoorAir();
    this.player.attachTo(lv.scene);
    this.particles = lv.particles;
    lv.particles.setScale(innerHeight * this.renderer.getPixelRatio());
    this.ui.updateHud();
    this.attachMarkers();
  }
  attachMarkers() {
    // the old markers are freed first: changing area many times must not pile up meshes
    for (const { m } of this.markers || []) { m.parent?.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.markers = [];
    for (const e of this.level.entities) if ((e instanceof NPC || e.npc) && e.marker) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), new THREE.MeshStandardMaterial({ color: '#ffd24a', emissive: '#ffb020', emissiveIntensity: 1.5 }));
      m.scale.y = 1.6; this.level.scene.add(m); this.markers.push({ e, m });
    }
  }

  // ---------------------------------------------------------------- title / new game
  titleScreen() {
    this.mode = 'title';
    this.ui.show('title'); this.ui.hide('hud');
    this.audio.muteMusic(false); this.audio.playMusic('title');
    this.camRig.clearCut();
    this.title.enter();
  }
  get slot() { if (!this._slot) { let n = 1; try { n = parseInt(localStorage.getItem(SLOT_KEY), 10) || 1; } catch (e) {} this._slot = SLOTS.includes(n) ? n : 1; } return this._slot; }
  setSlot(n) { this._slot = n; try { localStorage.setItem(SLOT_KEY, String(n)); } catch (e) {} }
  // the most recently saved slot (falls back to the remembered one)
  latestSlot() {
    let best = null, bt = -1;
    for (const n of SLOTS) { const s = loadJSON(slotKey(n)); if (!s) continue; const t = s.savedAt || (n === this.slot ? 1 : 0); if (t > bt) { bt = t; best = n; } }
    return best;
  }
  saveSummary(n = this.latestSlot()) {
    const s = n && loadJSON(slotKey(n)); if (!s) return null;
    const m = Math.floor((s.playTime || 0) / 60), h = Math.floor(m / 60);
    const time = h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${Math.max(1, m)} min`;
    const area = s.level === 'dungeon' ? 'Tempio delle Radici' : s.level === 'dungeon2' ? 'Tempio dei Venti' : s.level === 'dungeon3' ? 'Tempio delle Maree' : s.level === 'dungeon4' ? 'Tempio della Brace' : 'Valle di Ventora';
    const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const when = s.savedAt ? new Date(s.savedAt).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    return { n, area, time, when, hearts: Math.max(1, Math.round((s.maxHp || 12) / 4)), obj: esc(s.objective), done: !!(s.flags && s.flags.ending), canto2: !!s.canto2 };
  }
  // the finished adventure with the most in its bags, if there is one
  finishedSave() { return SLOTS.map((n) => loadJSON(slotKey(n))).filter((s) => s && s.flags && s.flags.ending).sort((a, b) => (b.playTime || 0) - (a.playTime || 0))[0] || null; }
  slotsHTML(mode) {
    return `<p class="slotlead">${mode === 'new' ? 'Scegli dove registrare la nuova avventura.' : 'Scegli la partita da riprendere.'}</p><div class="slots">` + SLOTS.map((n) => {
      const s = this.saveSummary(n);
      const body = s ? `<span class="s-area">${s.area}${s.canto2 ? ' · <i>Secondo Canto</i>' : ''}${s.done ? ' · <i>completata</i>' : ''}</span><span class="s-meta">${s.time} · <span class="t-hearts">${'<i></i>'.repeat(s.hearts)}</span></span>${s.obj ? `<em>${s.obj}</em>` : ''}${s.when ? `<small>Salvata il ${s.when}</small>` : ''}` : '<span class="s-empty">Slot libero</span>';
      return `<div class="slotrow"><button class="svslot${s ? '' : ' empty'}" data-n="${n}" ${mode === 'load' && !s ? 'disabled' : ''}><b>Partita ${n}</b>${body}</button>${mode === 'load' && s ? `<button class="btn small slotdel" data-n="${n}" title="Elimina">Elimina</button>` : ''}</div>`;
    }).join('') + '</div><div class="slotconfirm hide"></div>';
  }
  openSlots(mode) {
    const bind = (r) => {
      const confirmBox = r.querySelector('.slotconfirm');
      const ask = (text, label, fn, more) => {
        confirmBox.innerHTML = `<p>${text}</p><div class="row"><button class="btn small" id="b-slotyes">${label}</button>${more ? `<button class="btn small" id="b-slotmore">${more[0]}</button>` : ''}<button class="btn small" id="b-slotno">Annulla</button></div>`;
        confirmBox.classList.remove('hide');
        confirmBox.querySelector('#b-slotyes').addEventListener('click', fn); if (more) confirmBox.querySelector('#b-slotmore').addEventListener('click', more[1]);
        confirmBox.querySelector('#b-slotno').addEventListener('click', () => { this.audio.play('back'); confirmBox.classList.add('hide'); });
        confirmBox.querySelector('#b-slotyes').focus();
      };
      r.querySelectorAll('.svslot').forEach((b) => b.addEventListener('click', () => {
        const n = +b.dataset.n, has = !!loadJSON(slotKey(n));
        this.audio.play('select');
        if (mode === 'load') { if (!has) return; this.ui.hide('menuModal'); this.continueGame(n); return; }
        const old = this.finishedSave(), go = (from) => { this.audio.play('select'); this.ui.hide('menuModal'); this.newGame(n, from); };
        const start = () => { if (!old) return go(); ask('Hai già riportato il Canto nella valle. Il <b>Secondo Canto</b> è la stessa avventura vista allo specchio, con nemici più forti e i tuoi mantelli già nell\'armadio.', 'Il Secondo Canto', () => go(old), ['Il primo Canto', () => go()]); };
        if (!has) { start(); return; }
        ask(`La Partita ${n} verrà sostituita da una nuova avventura.`, 'Inizia da capo', start);
      }));
      r.querySelectorAll('.slotdel').forEach((b) => b.addEventListener('click', () => {
        const n = +b.dataset.n; this.audio.play('menu');
        ask(`Eliminare per sempre la Partita ${n}?`, 'Elimina', () => {
          try { localStorage.removeItem(slotKey(n)); } catch (e) {}
          this.album.forget(n); this.audio.play('back'); this.title.refresh();
          if (!this.latestSlot()) { this.ui.hide('menuModal'); this.title.select(0, false); return; }
          this.openSlots('load');
        });
      }));
    };
    this.ui.openModal(mode === 'new' ? 'Nuova partita' : 'Carica partita', this.slotsHTML(mode), bind);
  }
  bindMenus() {
    const $ = (id) => document.getElementById(id);
    $('b-new').addEventListener('click', () => {
      this.audio.init(); this.audio.play('select');
      if (!this.latestSlot()) { this.newGame(1); return; }
      this.openSlots('new');
    });
    $('b-load').addEventListener('click', () => { this.audio.init(); this.audio.play('select'); this.openSlots('load'); });
    $('b-continue').addEventListener('click', () => { this.audio.init(); this.audio.play('select'); this.continueGame(this.latestSlot()); });
    $('b-mondi').addEventListener('click', () => { this.audio.init(); this.audio.play('select'); this.mondi.open(); });
    $('b-pmondi').addEventListener('click', () => { this.audio.play('select'); this.mondi.open(); });
    $('b-controls').addEventListener('click', () => { this.audio.init(); this.audio.play('select'); this.ui.openModal('Comandi', this.ui.controlsHTML()); });
    $('b-options').addEventListener('click', () => { this.audio.init(); this.audio.play('select'); this.ui.openModal('Opzioni', this.ui.optionsHTML(), (r) => this.ui.bindOptions(r)); });
    $('b-mmclose').addEventListener('click', () => { this.audio.play('back'); this.ui.hide('menuModal'); });
    $('b-resume').addEventListener('click', () => this.resume());
    $('b-photo').addEventListener('click', () => this.photoMode(true));
    $('b-pgara').addEventListener('click', () => { this.resume(); if (this.transitioning) return; if (this.onda.on) this.onda.ancora(); else if (this.scarpe.on) this.scarpe.ancora(); else if (this.vaso.on) this.vaso.ancora(); else if (this.rigattiere.on) this.rigattiere.ancora(); else if (this.sportello.on) this.sportello.ancora(); else if (this.modellino.on) this.modellino.ancora(); else if (this.radio.on) this.radio.ancora(); else if (this.clessidra.on) this.clessidra.ancora(); else if (this.tinta.on) this.tinta.ancora(); else if (this.naso.on) this.naso.ancora(); else if (this.lastra.on) this.lastra.ancora(); else if (this.binari.on) this.binari.ancora(); else if (this.fili.on) this.fili.ancora(); else if (this.funivia.on) this.funivia.ancora(); else if (this.caduta.on) this.caduta.ancora(); else if (this.punta.on) this.punta.ancora(); else if (this.insonni.on) this.insonni.ancora(); else if (this.sapone.on) this.sapone.ancora(); else if (this.madre.on) this.madre.ancora(); else if (this.ago.on) this.ago.ancora(); else if (this.bacchetta.on) this.bacchetta.ancora(); else if (this.zucche.on) this.zucche.ancora(); else if (this.gomitolo.on) this.gomitolo.ancora(); else if (this.officina.on) this.officina.ancora(); else if (this.citta.on) this.citta.ancora(); else if (this.discesa.on) this.discesa.ancora(); else if (this.sospeso.on) this.sospeso.ancora(); else if (this.palazzo.on) this.palazzo.ancora(); else if (this.vicolo.on) this.vicolo.ancora(); else if (this.grotta.on) this.grotta.ancora(); else if (this.torta.on) this.torta.ancora(); else if (this.timidi.on) this.timidi.ancora(); else if (this.minuto.on) this.minuto.ancora(); else if (this.flipper.on) this.flipper.ancora(); else if (this.guardia.on) this.guardia.ancora(); else if (this.cena.on) this.cena.ancora(); else if (this.golf.on) this.golf.ancora(); else if (this.tasca.on) this.tasca.ancora(); else if (this.alba.on) this.alba.ancora(); else if (this.seta.on) this.seta.ancora(); else if (this.cuscini.on) this.cuscini.ancora(); else if (this.traslochi.on) this.traslochi.ancora(); else if (this.stormo.on) this.stormo.ancora(); else if (this.mazzo.on) this.mazzo.ancora(); else if (this.fila.on) this.fila.ancora(); else if (this.barchetta.on) this.barchetta.ancora(); else if (this.gregge.on) this.gregge.ancora(); else if (this.crepe.on) this.crepe.ancora(); else if (this.corda.on) this.corda.ancora(); else if (this.vespera.on) this.vespera.ancora(); else if (this.carillon.on) this.carillon.ancora(); else if (this.grinza.on) this.grinza.ancora(); else if (this.strappo.on) this.strappo.ancora(); else if (this.ponte.on) this.ponte.ancora(); else if (this.cortile.on) this.cortile.ancora(); else if (this.scacchi.on) this.scacchi.ancora(); else if (this.drago.on) this.drago.ancora(); else if (this.freccia.on) this.freccia.ancora(); else if (this.polvere.on) this.polvere.ancora(); });
    $('b-pvia').addEventListener('click', () => { this.resume(); if (this.transitioning) return; if (this.onda.on && !this.onda.busy) this.onda.leave(); else if (this.scarpe.on && !this.scarpe.busy) this.scarpe.leave(); else if (this.vaso.on && !this.vaso.busy) this.vaso.leave(); else if (this.rigattiere.on && !this.rigattiere.busy) this.rigattiere.leave(); else if (this.sportello.on && !this.sportello.busy) this.sportello.leave(); else if (this.modellino.on && !this.modellino.busy) this.modellino.leave(); else if (this.radio.on && !this.radio.busy) this.radio.leave(); else if (this.clessidra.on && !this.clessidra.busy) this.clessidra.leave(); else if (this.tinta.on && !this.tinta.busy) this.tinta.leave(); else if (this.naso.on && !this.naso.busy) this.naso.leave(); else if (this.lastra.on && !this.lastra.busy) this.lastra.leave(); else if (this.binari.on && !this.binari.busy) this.binari.leave(); else if (this.fili.on && !this.fili.busy) this.fili.leave(); else if (this.funivia.on && !this.funivia.busy) this.funivia.leave(); else if (this.caduta.on && !this.caduta.busy) this.caduta.leave(); else if (this.punta.on && !this.punta.busy) this.punta.leave(); else if (this.insonni.on && !this.insonni.busy) this.insonni.leave(); else if (this.sapone.on && !this.sapone.busy) this.sapone.leave(); else if (this.madre.on && !this.madre.busy) this.madre.leave(); else if (this.ago.on && !this.ago.busy) this.ago.leave(); else if (this.bacchetta.on && !this.bacchetta.busy) this.bacchetta.leave(); else if (this.zucche.on) this.zucche.leave(); else if (this.gomitolo.on && !this.gomitolo.busy) this.gomitolo.leave(); else if (this.officina.on && !this.officina.busy) this.officina.leave(); else if (this.citta.on && !this.citta.busy) this.citta.via(); else if (this.discesa.on && !this.discesa.busy) this.discesa.via(); else if (this.sospeso.on && !this.sospeso.busy) this.sospeso.via(); else if (this.palazzo.on && !this.palazzo.busy) this.palazzo.via(); else if (this.vicolo.on && !this.vicolo.busy) this.vicolo.via(); else if (this.grotta.on && !this.grotta.busy) this.grotta.via(); else if (this.torta.on && !this.torta.busy) this.torta.via(); else if (this.timidi.on && !this.timidi.busy) this.timidi.via(); else if (this.minuto.on && !this.minuto.busy) this.minuto.via(); else if (this.flipper.on && !this.flipper.busy) this.flipper.via(); else if (this.guardia.on && !this.guardia.busy) this.guardia.via(); else if (this.cena.on && !this.cena.busy) this.cena.via(); else if (this.golf.on && !this.golf.busy) this.golf.via(); else if (this.tasca.on && !this.tasca.busy) this.tasca.via(); else if (this.alba.on && !this.alba.busy) this.alba.via(); else if (this.seta.on && !this.seta.busy) this.seta.via(); else if (this.cuscini.on && !this.cuscini.busy) this.cuscini.via(); else if (this.traslochi.on && !this.traslochi.busy) this.traslochi.via(); else if (this.stormo.on && !this.stormo.busy) this.stormo.via(); else if (this.mazzo.on && !this.mazzo.busy) this.mazzo.via(); else if (this.fila.on && !this.fila.busy) this.fila.via(); else if (this.barchetta.on && !this.barchetta.busy) this.barchetta.via(); else if (this.gregge.on && !this.gregge.busy) this.gregge.via(); else if (this.crepe.on && !this.crepe.busy) this.crepe.via(); else if (this.corda.on && !this.corda.busy) this.corda.via(); else if (this.vespera.on && !this.vespera.busy) this.vespera.via(); else if (this.carillon.on && !this.carillon.busy) this.carillon.via(); else if (this.grinza.on && !this.grinza.busy) this.grinza.via(); else if (this.strappo.on && !this.strappo.busy) this.strappo.via(); else if (this.ponte.on && !this.ponte.busy) this.ponte.via(); else if (this.cortile.on && !this.cortile.busy) this.cortile.via(); else if (this.scacchi.on && !this.scacchi.busy) this.scacchi.via(); else if (this.drago.on && !this.drago.busy) this.drago.via(); else if (this.freccia.on && !this.freccia.busy) this.freccia.via(); else if (this.polvere.on && !this.polvere.busy) this.polvere.via(); });
    $('b-save').addEventListener('click', () => { this.saveGame(); this.ui.toast(this.lastSaveOk ? `Partita ${this.slot} salvata.` : 'Impossibile salvare in questo browser.'); });
    $('b-quit').addEventListener('click', () => { this.ui.hide('pause'); this.saveGame(); this.quitToTitle(); });
    // leaving the page (closing the tab or the window, switching app on a phone) keeps the game as it is
    addEventListener('pagehide', () => this.autoSave('uscita'));
    // switching to another window (Alt+Tab, a notification, the taskbar): the game waits in the pause menu
    addEventListener('blur', () => { if (this.mode === 'play' || this.mode === 'flute') this.pause(); this.autoSave('uscita'); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.autoSave('uscita'); });
    if (window.ventoraDesktop) {
      $('b-exit').style.display = ''; $('b-exitgame').style.display = '';
      $('b-exit').addEventListener('click', () => { this.audio.play('back'); this.ui.fade(true, 250); setTimeout(() => window.ventoraDesktop.quit(), 280); });
      $('b-exitgame').addEventListener('click', () => { this.saveGame(); this.audio.play('back'); this.ui.fade(true, 250); setTimeout(() => window.ventoraDesktop.quit(), 280); });
      try { const v = window.ventoraDesktop.version && window.ventoraDesktop.version(); if (v) $('t-ver').textContent = 'Ventora · versione ' + v; } catch (e) { /* older app */ }
      if (window.ventoraDesktop.onUpdateReady) window.ventoraDesktop.onUpdateReady((v) => {
        $('t-updtxt').textContent = `Nuova versione ${v} scaricata`; this.ui.show('t-upd');
        if (this.mode !== 'title') this.ui.toast('Nuova versione del gioco scaricata: sarà attiva al prossimo avvio.', 4000);
      });
      $('b-upd').addEventListener('click', () => { this.audio.play('back'); this.ui.fade(true, 250); setTimeout(() => window.ventoraDesktop.restart(), 280); });
    }
    $('b-retry').addEventListener('click', () => this.retry());
    $('b-gotitle').addEventListener('click', () => { this.ui.hide('gameover'); this.quitToTitle(); });
    // Enter or Space retries from the game-over card without reaching for the mouse (a focused button keeps its own action)
    addEventListener('keydown', (e) => {
      if (this.mode !== 'gameover' || e.repeat || !['Enter', 'NumpadEnter', 'Space'].includes(e.code) || $('gameover').classList.contains('hide')) return;
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#gameover button')) return;
      e.preventDefault(); this.audio.play('select'); this.retry();
    });
    $('b-credits').addEventListener('click', () => { this.ui.hide('credits'); this.ui.hide('pause'); this.audio.muteMusic(false); this.mode = 'play'; this.input.requestLock(); this.updateMusic(true); });
    $('ptabs').addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return;
      this.audio.play('menu');
      $('ptabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === t));
      for (const k of ['inv', 'quest', 'map', 'ach', 'beast', 'album', 'ctl', 'opt']) $('p-' + k).classList.toggle('hide', k !== t.dataset.t);
      if (t.dataset.t === 'ach') $('p-ach').innerHTML = this.ach.html();
      if (t.dataset.t === 'beast') $('p-beast').innerHTML = bestiaryHTML(this.save);
      if (t.dataset.t === 'album') { $('p-album').innerHTML = this.album.html(); this.album.bind($('p-album')); }
      if (t.dataset.t === 'quest') $('p-quest').innerHTML = this.ui.journalHTML();
      if (t.dataset.t === 'map') this.ui.drawWorldMap();
    });
    addEventListener('keydown', (e) => {
      const kc = this.input.norm(e);
      if (this.ui.capturing) return; // the options screen is waiting for a key to bind
      if ((e.code === 'Escape' || kc === 'KeyP') && this.mode === 'pause' && this.pauseOpenedAt && performance.now() - this.pauseOpenedAt > 250) this.resume(e.code === 'Escape');
      else if (kc === 'KeyP' && this.mode === 'play') this.pause();
      else if (e.code === 'Escape' && this.mode === 'play' && (this.input.lockFailed || !this.input.locked)) this.pause();
      if (e.code === 'Escape' && !document.getElementById('menuModal').classList.contains('hide')) this.ui.hide('menuModal');
    });
  }
  doReload() { location.reload(); } // (a test replaces it to look at the state right before the reload)
  async reloadFor(intent) {
    if (!this.sessionPlayed) return false;
    // the page is about to reload into another slot: no autosave from here on, or this game would land in that slot
    try { sessionStorage.setItem('ventora-intent', intent); } catch (e) { return false; }
    this.reloading = true;
    // a short fade and the music going quiet, instead of a flash
    this.audio.stopMusic(0.3);
    await Promise.race([this.ui.fade(true, 350), wait(600)]);
    this.doReload(); return true;
  }
  // from: the save of a finished adventure, for the Second Song
  async newGame(slot, from) {
    if (slot) this.setSlot(slot);
    if (from) try { sessionStorage.setItem('ventora-canto2', JSON.stringify(inherit(from))); } catch (e) { /* it starts as a first song */ }
    if (await this.reloadFor('new')) return;
    this.save = defaultSave(); this.album.forget(this.slot);
    try { const k = sessionStorage.getItem('ventora-canto2'); sessionStorage.removeItem('ventora-canto2'); if (k) Object.assign(this.save, JSON.parse(k)); } catch (e) { /* no matter */ }
    this.save.dungeon = { keys: 0, bigKey: false, flags: {}, visited: [] };
    this.save.dungeon2 = freshTemple(); this.save.dungeon3 = freshTemple(); this.save.dungeon4 = freshTemple();
    this.overworld.sky.time = 0.36;
    if (this.overworld.temple) { this.overworld.temple.userData.seal.visible = true; this.overworld.temple.userData.seal.position.y = 5.3; this.overworld.temple.userData.sealCol.enabled = true; this.overworld.temple.userData.rune.material.opacity = 1; }
    for (const e of this.overworld.entities) if (e.opened !== undefined && e.flag) { e.opened = false; e.lid.rotation.x = 0; }
    await this.startPlaying('home', false, true);
    this.saveGame(); // claim the chosen slot right away
    await wait(600);
    while (this.mode === 'pause' || this.mode === 'photo') await wait(200); // the opening never starts over a menu
    if (this.save.canto2) await this.say([{ s: '', t: 'Ogni canto, arrivato in fondo, ricomincia. Chi lo sa già a memoria, però, lo sente in un altro modo.' }, { s: '', t: 'La stessa valle, la stessa mattina. Eppure il fiume scorre dall\'altra parte.' }], { cinematic: true });
    await this.story.intro();
  }
  freshSave() { const s = defaultSave(); s.dungeon2 = freshTemple(); s.dungeon3 = freshTemple(); s.dungeon4 = freshTemple(); return s; }
  readSlot(n) { return loadJSON(slotKey(n)); }
  clearSlot(n) { try { localStorage.removeItem(slotKey(n)); } catch (e) { /* nothing kept */ } this.album.forget(n); }
  // a stored save becomes the current one, whatever its age
  adopt(s) {
    this.save = { ...defaultSave(), ...s, dungeon: { ...defaultSave().dungeon, ...(s.dungeon || {}) }, dungeon2: { ...defaultSave().dungeon2, ...(s.dungeon2 || {}) }, dungeon3: { ...defaultSave().dungeon3, ...(s.dungeon3 || {}) }, dungeon4: { ...defaultSave().dungeon4, ...(s.dungeon4 || {}) } };
    this.save.items = { ...defaultSave().items, ...(s.items || {}) }; this.save.songs = { ...defaultSave().songs, ...(s.songs || {}) };
    migrateSave(this.save);
  }
  async continueGame(slot) {
    if (slot) this.setSlot(slot);
    const s = loadJSON(slotKey(this.slot)); if (!s) return;
    if (await this.reloadFor('continue')) return;
    this.adopt(s);
    this.overworld.sky.time = s.time ?? 0.36;
    if (this.save.flags.templeOpen) this.overworld.openSeal(true);
    if (this.save.flags.ending) this.overworld.greatTree.userData.bloom();
    if (this.save.flags.windOpen) this.overworld.openWhirl(true);
    for (const e of this.overworld.entities) if (e.flag && e.lid) { e.opened = !!this.save.flags[e.flag]; e.lid.rotation.x = e.opened ? -1.9 : 0; }
    if (['dungeon', 'dungeon2', 'dungeon3', 'dungeon4'].includes(s.level)) { await this.startPlaying(null, true); await this.enterDungeon(true, s.level); return; }
    await this.startPlaying(s.pos ? 'saved' : 'home');
    this.ui.objective(this.save.objective);
  }
  async startPlaying(spawn, skipFade, opening) {
    this.sessionPlayed = true; this.ui.clearTips(); this.ui.resetHudAnim(); this.hurtNote = null;
    if (this.mode === 'title') this.title.leave();
    await this.ui.fade(true, 500);
    this.ui.hide('title');
    if (this.level !== this.overworld) this.setLevel(this.overworld);
    this.overworld.winter.set(!!this.save.flags.winter, true); this.snow.sync(); this.isles.sync(); this.sea.sync(); this.lenta.sync(); this.mercato.sync(); this.stagioni.sync(); this.desert.sync(); this.meadow.sync(); this.borgo.sync(); this.maestro.sync(); this.fuochi.sync(); this.ora.sync(); this.libro.sync(); this.teatro.sync(); this.gigante.sync(); this.lune.sync(); this.tela.sync(); this.treno.sync(); this.organo.sync(); this.giostre.sync(); this.occhio.sync(); this.zucche.sync(); this.hotel.sync(); this.ghiande.sync(); this.gomitolo.sync(); this.officina.sync(); this.citta.sync(); this.discesa.sync(); this.sospeso.sync(); this.palazzo.sync(); this.vicolo.sync(); this.grotta.sync(); this.torta.sync(); this.timidi.sync(); this.minuto.sync(); this.flipper.sync(); this.guardia.sync(); this.cena.sync(); this.golf.sync(); this.tasca.sync(); this.alba.sync(); this.seta.sync(); this.cuscini.sync(); this.traslochi.sync(); this.stormo.sync(); this.mazzo.sync(); this.fila.sync(); this.barchetta.sync(); this.gregge.sync(); this.crepe.sync(); this.corda.sync(); this.vespera.sync(); this.carillon.sync(); this.grinza.sync(); this.strappo.sync(); this.ponte.sync(); this.cortile.sync(); this.scacchi.sync(); this.drago.sync(); this.freccia.sync(); this.polvere.sync(); this.onda.sync(); this.scarpe.sync(); this.vaso.sync(); this.rigattiere.sync(); this.sportello.sync(); this.modellino.sync(); this.radio.sync(); this.clessidra.sync(); this.tinta.sync(); this.naso.sync(); this.lastra.sync(); this.binari.sync(); this.fili.sync(); this.funivia.sync(); this.caduta.sync(); this.punta.sync(); this.insonni.sync(); this.sapone.sync(); this.madre.sync(); this.ago.sync(); this.bacchetta.sync();
    let sp = this.overworld.playerSpawn(spawn === 'home' ? 'home' : spawn);
    if (spawn === 'saved' && this.save.pos) sp = { x: this.save.pos[0], y: this.save.pos[1], z: this.save.pos[2], yaw: this.save.pos[3] || 0 };
    if (spawn === 'home') sp.yaw = Math.atan2(-12 - sp.x, 57 - sp.z); // facing Orla, in front of the blue-roofed house
    const ow = this.overworld;
    // a save from deep water (older versions could store one) would drop Arin straight back into it
    if (spawn === 'saved' && ow.waterAt(sp.x, sp.z)) sp = ow.playerSpawn(TEMPLE_SPAWNS.includes(this.save.checkpoint) ? this.save.checkpoint : 'home');
    const sy = Number.isFinite(sp.y) ? ow.collision.heightAt(sp.x, sp.z, sp.y + 0.05) : ow.terrain.heightAt(sp.x, sp.z);
    this.player.setPos(sp.x, sy, sp.z, sp.yaw);
    this.player.state = 'normal'; this.player.obj.rotation.x = 0;
    this.camRig.snapBehind(this.player); this.camRig.pitch = 0.3;
    this.camRig.pivot.set(sp.x, this.player.pos.y + 1.5, sp.z); this.camRig.clearCut();
    this.overworld.respawnEnemies();
    this.attachMarkers();
    this.ui.show('hud'); this.ui.updateHud();
    this.ui.objective(this.save.objective);
    // the opening narration keeps the controls (and the area title) until it is over
    this.mode = opening ? 'cutscene' : 'play'; this.overworld.area = null;
    this.input.requestLock();
    this.updateMusic(true);
    this.audio.setAmbience('outdoor');
    if (!skipFade) await this.ui.fade(false, 700);
  }
  // unexpected errors: kept in a short list (and in localStorage) and shown discreetly, so a player can send a photo of it
  watchErrors() {
    const benign = /ResizeObserver|play\(\) (request|failed)|AbortError|NotAllowedError|The user aborted|Load failed|NetworkError|Failed to fetch/i;
    let last = 0; window.__errors = [];
    const note = (msg) => {
      msg = String(msg || '').slice(0, 300); if (!msg || benign.test(msg)) return;
      window.__errors.push(msg); if (window.__errors.length > 20) window.__errors.shift();
      try { localStorage.setItem('ventora-errori', JSON.stringify(window.__errors)); } catch (e) { /* full */ }
      const now = performance.now(); if (now - last < 8000) return; last = now;
      const el = document.getElementById('errnote'); if (!el) return;
      el.innerHTML = '<b>Si è verificato un errore</b> (il gioco prova a continuare). Se succede ancora, fai una foto a questo messaggio:<br>' + msg.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m]);
      el.classList.add('on'); clearTimeout(this.errT); this.errT = setTimeout(() => el.classList.remove('on'), 12000);
    };
    addEventListener('error', (e) => note(e.message + (e.filename ? ` (${String(e.filename).split('/').pop()}:${e.lineno})` : '')));
    addEventListener('unhandledrejection', (e) => note('Promessa: ' + (e.reason && (e.reason.message || e.reason))));
  }
  quitToTitle() {
    this.dream.cancel(); if (this.festa.dance) this.festa.stop(); this.festa.scatter(); this.snow.drop(); this.overworld.winter.set(false, true); this.overworld.seasons.set(null, true);
    this.input.exitLock();
    if (this.level !== this.overworld) this.setLevel(this.overworld);
    this.flute.close(); this.ui.closeDialogue(); this.ui.hide('hud'); this.ui.bossBar(null); this.ui.lockTarget(null); this.player.lockTarget = null;
    this.ui.fade(false, 300);
    this.titleScreen();
  }
  pause() {
    if (this.mode !== 'play' && this.mode !== 'flute') return;
    if (this.mode === 'flute') this.flute.close();
    this.mode = 'pause'; this.pauseOpenedAt = performance.now();
    this.input.exitLock(); this.input.clearAll();
    this.ui.openPause(); this.audio.muteMusic(true); this.audio.play('back');
  }
  // ---------------------------------------------------------------- photo mode
  photoMode(on) {
    const ph = document.getElementById('photohint');
    if (on) {
      if (this.mode !== 'pause') return;
      this.ui.hide('pause'); this.mode = 'photo'; document.body.classList.add('photo');
      this.photo = { yaw: this.camRig.yaw, pitch: 0.25, dist: 6, h: 1.4, t: 0 };
      ph.innerHTML = this.gamepad.active ? 'Modalità foto · <kbd>L</kbd><kbd>R</kbd> inquadra · <kbd>LB</kbd><kbd>RB</kbd> distanza · <kbd>A</kbd> scatta · <kbd>B</kbd> o <kbd>Start</kbd> esci' : 'Modalità foto · Mouse (tieni premuto) per ruotare · Rotellina per la distanza · <kbd>Q</kbd><kbd>E</kbd> altezza · <kbd>Invio</kbd> scatta · <kbd>Esc</kbd> esci';
      ph.classList.remove('hide', 'dim'); clearTimeout(this.photoHintT); this.photoHintT = setTimeout(() => ph.classList.add('dim'), 4000);
      this.input.clearAll();
    } else {
      document.body.classList.remove('photo'); ph.classList.add('hide'); this.camRig.clearCut();
      this.mode = 'pause'; this.ui.openPause(); this.input.clearAll();
    }
  }
  updatePhoto(dt, mouse) {
    const P = this.photo, inp = this.input, p = this.player, gp = this.gamepad;
    P.t += dt;
    if (inp.hit('Escape') || inp.hit('KeyP') || (gp.active && (gp.hit(1) || gp.hit(9)))) { this.photoMode(false); return; }
    const drag = inp.mDown(0) || inp.mDown(2) || this.input.locked;
    if (drag) { P.yaw -= mouse.dx * 0.004; P.pitch = Math.max(-0.4, Math.min(1.35, P.pitch + mouse.dy * 0.003)); }
    if (gp.active) { const pad = gp.pad(); if (pad) { const dz = (v) => (Math.abs(v) < 0.2 ? 0 : v); P.yaw -= (dz(pad.axes[2]) + dz(pad.axes[0])) * dt * 1.8; P.pitch = Math.max(-0.4, Math.min(1.35, P.pitch + (dz(pad.axes[3]) + dz(pad.axes[1])) * dt * 1.2)); if (gp.btn(4)) P.dist = Math.max(1.6, P.dist - dt * 5); if (gp.btn(5)) P.dist = Math.min(22, P.dist + dt * 5); } }
    if (mouse.wheel) P.dist = Math.max(1.6, Math.min(22, P.dist + mouse.wheel * 0.8));
    if (inp.down('KeyQ')) P.h = Math.max(0.3, P.h - dt * 2); if (inp.down('KeyE')) P.h = Math.min(6, P.h + dt * 2);
    const look = new THREE.Vector3(p.pos.x, p.pos.y + P.h, p.pos.z);
    const cp = Math.cos(P.pitch), pos = new THREE.Vector3(look.x + Math.sin(P.yaw) * cp * P.dist, look.y + Math.sin(P.pitch) * P.dist, look.z + Math.cos(P.yaw) * cp * P.dist);
    const lv = this.level; if (lv.cameraFloor) pos.y = Math.max(pos.y, lv.cameraFloor(pos.x, pos.z) + 0.3);
    this.camRig.setCut(pos, look, 12); this.camRig.update(dt, this, { dx: 0, dy: 0, wheel: 0 });
    if (P.t > 0.3 && (inp.hit('Enter') || inp.hit('NumpadEnter') || (gp.active && gp.hit(0)))) this.photoShot = true;
  }
  takePhoto() {
    this.photoShot = false; this.album.shoot(); this.album.drawn();
    try {
      this.secondo.picture().toBlob((b) => {
        if (!b) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(b);
        const d = new Date(), z = (n) => String(n).padStart(2, '0');
        a.download = `Ventora_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.png`;
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      }, 'image/png');
      this.audio.play('select'); this.ui.flash('#ffffff', 0.18); this.ui.toast(window.ventoraDesktop ? 'Foto salvata in Immagini › Ventora.' : 'Foto salvata nella cartella dei download.');
    } catch (e) { this.ui.toast('Non è stato possibile salvare la foto.'); }
  }
  resume(byEsc) {
    if (this.mode !== 'pause') return;
    this.ui.hide('pause'); this.mode = 'play'; this.audio.muteMusic(false); this.audio.play('select');
    if (!this.gamepad.active && !byEsc) this.input.requestLock();
    this.input.clearAll(); this.gamepad.releaseAll();
  }
  saveGame() {
    if (this.dream?.on) return true; // nothing of a dream is written: the waking game is already on disk
    const S = this.save;
    S.time = this.overworld.sky.time;
    S.level = this.level.home || ['silenzio', 'deep', 'torre', 'miniera', 'deserto', 'erba', 'orologio', 'libro', 'ombre', 'colosso', 'lune', 'tela', 'treno', 'organo', 'giostre', 'occhio', 'zucche', 'hotel', 'bosco', 'lana', 'rottami', 'citta', 'montagna', 'sospeso', 'palazzo', 'vicolo', 'grotta', 'torta', 'fiume', 'serra', 'flipper', 'guardia', 'cena', 'golf', 'tasca', 'locanda', 'seta', 'colombaia', 'traslochi', 'stormo', 'mazzo', 'fila', 'barchetta', 'gregge', 'crepe', 'corda', 'vespera', 'carillon', 'grinza', 'strappo', 'ponte', 'cortile', 'scacchi', 'drago', 'freccia', 'polvere', 'onda', 'scarpe', 'vaso', 'rigattiere', 'sportello', 'modellino', 'radio', 'clessidra', 'tinta', 'naso', 'lastra', 'binari', 'fili', 'funivia', 'caduta', 'punta', 'insonni', 'sapone', 'madre', 'ago', 'bacchetta'].includes(this.level.name) ? 'overworld' : this.level.name;
    if (this.level === this.overworld) {
      // mid-jump, mid-roll or wading out of reach: keep the last spot where Arin stood safely instead
      const p = this.player, q = p.onGround && p.state === 'normal' ? p.pos : p.lastSafe;
      S.pos = [q.x, q.y, q.z, p.yaw];
    }
    S.savedAt = Date.now();
    // a save made while Arin falls (a boss's last tornado can still strike) keeps a few hearts, never an empty bar
    this.lastSaveOk = saveJSON(slotKey(this.slot), S.hp > 0 ? S : { ...S, hp: Math.min(S.maxHp, 12) });
    this.autoT = 0; this.autoSig = this.saveSig();
    return this.lastSaveOk;
  }

  // ---------------------------------------------------------------- autosave
  // Besides the story checkpoints the game saves by itself: soon after anything worth keeping changes (a heart piece,
  // a chest, a song, a reward, a purchase, a caught fish), every 90 s of play, and when the page is hidden or closed.
  // Only from calm moments: never on the title, during a story scene, a transition, a fall or a game over.
  canAutoSave() {
    if (this.dream?.on || this.reloading || !this.sessionPlayed || this.transitioning || !this.save || !this.player) return false;
    if (!['play', 'pause', 'photo', 'fishing', 'flute'].includes(this.mode)) return false;
    return this.save.hp > 0 && this.player.state !== 'dead' && this.player.state !== 'fall';
  }
  autoSave(why = 'auto') {
    if (!this.canAutoSave()) return false;
    const ok = this.saveGame();
    if (ok && why !== 'uscita' && why !== 'chiusura') this.ui.saveNote();
    return ok;
  }
  // what a save must not lose: everything but the numbers that change all the time (position, clock, hearts, gems, arrows, kills)
  saveSig() {
    const { pos, time, playTime, hp, gems, arrows, savedAt, level, checkpoint, bestiary, flags, ...rest } = this.save || {};
    const { kills, ...F } = flags || {}, { t, ...food } = rest.food || {}; // the clocks of the pantry and of a meal run by themselves
    return JSON.stringify([{ ...rest, food, meal: rest.meal && rest.meal.id }, F]);
  }
  updateAutoSave(dt) {
    if (this.mode !== 'play') return;
    this.autoT = (this.autoT || 0) + dt; this.sigT = (this.sigT || 0) + dt;
    const p = this.player; if (!p.onGround || p.state !== 'normal') return;
    let due = this.autoT > 90;
    if (!due && this.sigT > 1 && this.autoT > 8) { this.sigT = 0; due = this.saveSig() !== this.autoSig; }
    if (due) this.autoSave('auto');
  }

  // ---------------------------------------------------------------- dialogue helpers
  async say(lines, opts = {}) {
    const prevMode = this.mode;
    if (this.mode === 'play') this.mode = 'dialog';
    const p = this.player; const prevState = p.state;
    if (['normal', 'charge'].includes(p.state)) p.state = 'talk';
    // a training dummy left locked would hold the camera on itself for the whole talk: a villager comes first
    if (opts.npc && p.lockTarget && !p.lockTarget.enemy) p.setLock(null);
    if (opts.npc) { opts.npc.talking = true; this.camRig.mode = 'talk'; this.camRig.talkTarget = opts.npc.pos; p.yaw = Math.atan2(opts.npc.pos.x - p.pos.x, opts.npc.pos.z - p.pos.z); }
    if (opts.cinematic) this.ui.cinematic(true);
    document.body.classList.add('talking');
    this.ui.prompt(null);
    for (let i = 0; i < lines.length; i++) { if (opts.onLine) opts.onLine(i); await this.ui.line(lines[i].s, lines[i].t, opts); }
    this.ui.closeDialogue(); document.body.classList.remove('talking');
    if (opts.cinematic) this.ui.cinematic(false);
    if (opts.npc) { opts.npc.talking = false; this.camRig.mode = 'free'; this.camRig.talkTarget = null; }
    if (p.state === 'talk') p.state = 'normal';
    if (this.mode === 'dialog') this.mode = prevMode === 'dialog' ? 'play' : prevMode;
    this.input.clearAll();
  }
  async choose(options, name) {
    const prev = this.mode; if (this.mode === 'play') this.mode = 'dialog';
    const r = await this.ui.choose(options, name);
    this.ui.closeDialogue(); this.mode = prev === 'dialog' ? 'play' : prev;
    this.input.clearAll();
    return r;
  }
  async cutscene(fn) {
    const prev = this.mode; this.mode = 'cutscene'; const ps = this.player.state; this.player.state = 'cutscene';
    this.ui.cinematic(true);
    try { await fn(); } finally {
      this.ui.cinematic(false); this.camRig.clearCut();
      if (this.player.state === 'cutscene') this.player.state = ps === 'cutscene' ? 'normal' : ['flute', 'talk', 'item'].includes(ps) ? 'normal' : ps;
      if (this.mode === 'cutscene') this.mode = prev === 'cutscene' ? 'play' : (prev === 'flute' ? 'play' : prev);
      this.input.clearAll();
    }
  }
  addTicker(f) { this.tickers.add(f); }
  removeTicker(f) { this.tickers.delete(f); }

  // ---------------------------------------------------------------- items
  itemGet(type, chest) { return this.itemGetAsync(type, false, chest); }
  async itemGetAsync(type, fromPickup = false, chest = null) {
    const info = ITEMS[type]; if (!info) return;
    const prev = this.mode; this.mode = 'cutscene';
    const p = this.player;
    if (chest) { await wait(700); }
    const model = makeItemModel(info.model || type); model.scale.setScalar(type === 'bow' ? 1 : 1.3);
    p.showItem(model);
    this.camRig.setCut(new THREE.Vector3(p.pos.x + Math.sin(p.yaw) * 4.2 + Math.cos(p.yaw) * 1.2, p.pos.y + 2.4, p.pos.z + Math.cos(p.yaw) * 4.2 - Math.sin(p.yaw) * 1.2), new THREE.Vector3(p.pos.x, p.pos.y + 1.7, p.pos.z), 4);
    if (info.big) { this.audio.duck(0.1, 2.5); this.audio.play('fanfare'); } else this.audio.play('smallItem');
    this.particles.magic(p.pos.x, p.pos.y + 2.4, p.pos.z, '#fff0b0', 30);
    info.apply(this.save);
    this.ui.updateHud();
    await wait(info.big ? 1300 : 500);
    this.mode = 'dialog';
    await this.say([{ s: '', t: this.keyText(typeof info.text === 'function' ? info.text(this.save) : info.text) }]);
    p.hideItem(); this.camRig.clearCut();
    this.mode = prev === 'cutscene' ? 'cutscene' : 'play';
    if (type === 'bigKey') this.ui.objective('Apri la grande porta a nord della Sala del Masso');
    if (type === 'bow' && !this.save.flags.bowHint) { this.save.flags.bowHint = true; this.ui.objective('Gli occhi di pietra si aprono con una freccia ben piazzata'); }
    if (type === 'seed') this.ui.objective('Porta il Seme di Luce all\'Albero Madre, a sud del villaggio');
  }
  usePotion() {
    const S = this.save;
    if (!S.potions) { this.ui.toast('Non hai pozioni. Bruno, al villaggio, ne vende.'); return; }
    if (S.hp >= S.maxHp) { this.ui.toast('La tua salute è già al massimo.'); return; }
    S.potions = Math.max(0, S.potions - 1); S.hp = S.maxHp; this.audio.play('potion'); this.player.did('potion');
    const p = this.player.pos; this.particles.magic(p.x, p.y + 1, p.z, '#ff8090', 40); this.ui.updateHud();
  }
  async teachSong(id, teacher) { await this.flute.teach(id, teacher); }
  openFlute() { this.flute.open(); }
  collectFirefly(ff) {
    const S = this.save; S.fireflies++; this.audio.play('firefly'); this.particles.magic(ff.pos.x, ff.pos.y, ff.pos.z, '#ffe070', 30);
    const total = S.fireflies;
    this.ui.toast(total >= 5 ? 'Hai tutte e 5 le lucciole dorate! Portale a Pia.' : `Lucciola dorata ${total}/5`);
  }

  // ---------------------------------------------------------------- songs
  async onSong(id) {
    const lv = this.level, S = this.save, p = this.player;
    if (lv.indoor) {
      for (const e of lv.entities) if (e.onSong && e.onSong(id)) return;
      if (id === 'sun') { this.ui.toast('Qui sotto la luce del sole non arriva...'); return; }
      this.ui.toast(lv.name === 'silenzio' ? 'La melodia esce dal flauto e scompare, come neve sull\'acqua.' : lv.name === 'dungeon4' ? 'L\'eco della melodia si scalda appena, poi si posa nella cenere.' : lv.name === 'dungeon3' ? 'L\'eco della melodia si posa sull\'acqua e affonda.' : lv.name === 'dungeon2' ? 'L\'eco della melodia rimbalza tra le pietre e si perde nel vento.' : 'L\'eco della melodia si perde tra le radici.'); return;
    }
    const ow = this.overworld;
    // a song stone close by listens first
    for (const e of ow.entities) if (e.onSong && e.onSong(id)) return;
    if (id === 'awake') {
      // anywhere on the temple plateau opens the seal; a little further out, the seal answers and asks to come closer
      const dSeal = p.pos.distanceTo(ow.templeDoor), dTree = Math.hypot(p.pos.x - L.tree[0], p.pos.z - L.tree[1]);
      if (!S.flags.templeOpen && dSeal < L.templeR) { await this.openTemple(); return; }
      if (S.flags.bossDead && !S.flags.ending && dTree < 22) { await this.ending(); return; }
      if (!S.flags.templeOpen && dSeal < 50) { this.ui.toast('Il sigillo del tempio vibra appena... Avvicinati alla porta e suona di nuovo.', 3400); return; }
      if (S.flags.bossDead && !S.flags.ending && dTree < 50) { this.ui.toast('Le radici dell\'Albero Madre fremono... Avvicinati e suona di nuovo.', 3400); return; }
      this.ui.toast('Una brezza leggera ti accarezza... ma non accade nulla.'); return;
    }
    if (id === 'breeze') {
      if (S.flags.ch2 && !S.flags.windOpen && ow.windDoor && p.pos.distanceTo(ow.windDoor) < 18) { await this.openWindTemple(); return; }
      if (S.flags.ch2 && !S.flags.windOpen && ow.windDoor && p.pos.distanceTo(ow.windDoor) < 48) { this.ui.toast('Il vortice risponde con un sibilo... Avvicinati alla porta del tempio e suona di nuovo.', 3400); return; }
      const nearMill = Math.hypot(p.pos.x - L.mill[0], p.pos.z - L.mill[1]) < 16;
      for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; this.particles.emit({ x: p.pos.x + Math.cos(a) * 1.5, y: p.pos.y + 0.5 + Math.random() * 2, z: p.pos.z + Math.sin(a) * 1.5, count: 1, vx: -Math.sin(a) * 4, vy: 1.5, vz: Math.cos(a) * 4, velSpread: 0.4, color: '#e8fff0', alpha: 0.6, alpha2: 0, size: 0.14, size1: 0.03, life: 1.2, drag: 1 }); }
      if (nearMill && S.flags.ending && !S.flags.windDone) { this.ui.toast(S.flags.windBossDead ? 'Le pale del mulino fremono... Porta il Cuore dei Venti a Gino.' : 'Le pale del mulino fremono appena, poi si fermano di nuovo.', 3200); return; }
      this.ui.toast('Una brezza gentile si alza e ti scompiglia i capelli.'); return;
    }
    if (id === 'tide') {
      const G = ow.seaTemple, d = Math.hypot(p.pos.x - G.shore.x, p.pos.z - G.shore.z);
      if (S.flags.tideQuest && !S.flags.tideOpen && d < 26) { await this.raiseSeaTemple(); return; }
      if (S.flags.tideQuest && !S.flags.tideOpen && d < 60) { this.ui.toast('Il mare risponde con un brivido... Avvicinati alla riva, davanti alla guglia, e suona di nuovo.', 3600); return; }
      this.ui.toast(d < 60 ? 'Le onde rallentano un istante, come in ascolto.' : 'Da lontano arriva il rumore del mare.'); return;
    }
    if (id === 'valley') return this.silence.song();
    if (id === 'snow') return this.snow.toggle();
    if (id === 'leaves') return this.stagioni.toggle('autumn');
    if (id === 'bloom') return this.stagioni.toggle('spring');
    if (id === 'whale') { if (p.pos.x < -176) { this.ui.toast('Zefira risponde da lontano: sopra il mare aperto non scende.', 3000); return; } return this.isles.song(); }
    if (id === 'gallop') { if (!S.flags.horse) { this.ui.toast('Da lontano arriva un nitrito...'); return; } if (!ow.mare.call()) this.ui.toast('Nuvola non riesce a raggiungerti fin qui. Prova in un posto più aperto.', 3200); return; }
    if (id === 'sun' && this.sea.sun()) return;
    if (id === 'sun' && S.flags.lensSet && !S.flags.lightDone) {
      const d = Math.hypot(p.pos.x - L.light[0], p.pos.z - L.light[1]);
      if (d < 17) { await this.lightFinale(); return; }
    }
    if (id === 'sun') {
      const night = ow.sky.isNight, first = !S.flags.usedSun; S.flags.usedSun = true;
      // after the first time the sky simply turns, without taking the controls away
      if (!first) {
        ow.sky.goTo(night ? 0.27 : 0.79, 1.6);
        this.ui.toast(night ? 'Il sole sorge…' : 'Il sole cala…', 1800);
        await wait(1800); if (this.mode === 'play' && this.level === this.overworld) this.updateMusic(true); return;
      }
      await this.cutscene(async () => {
        this.camRig.setCut(new THREE.Vector3(p.pos.x + 6, p.pos.y + 3, p.pos.z + 6), new THREE.Vector3(p.pos.x, p.pos.y + 9, p.pos.z), 1.2);
        ow.sky.goTo(night ? 0.27 : 0.79, 4.5);
        this.ui.toast(night ? 'Il sole sorge sulla valle…' : 'Il sole cala sulla valle…', 3000);
        await wait(4700);
      });
      this.updateMusic(true);
    }
  }
  async openWindTemple() {
    const ow = this.overworld;
    await this.cutscene(async () => {
      const d = ow.windDoor;
      this.camRig.setCut(new THREE.Vector3(d.x - 6, d.y + 3, d.z + 13), new THREE.Vector3(d.x, d.y + 4, d.z), 2);
      await wait(1200);
      this.audio.play('gust'); this.audio.play('secret'); this.particles.magic(d.x, d.y + 3, d.z + 0.5, '#a8f0c8', 70);
      ow.openWhirl(); this.save.flags.windOpen = true; this.camRig.shake(0.15, 2.5);
      await wait(1800);
      this.camRig.setCut(new THREE.Vector3(d.x + 10, d.y + 6, d.z + 18), new THREE.Vector3(d.x, d.y + 16, d.z - 6), 0.8);
      this.audio.play('fan');
      await wait(2600);
    });
    this.ui.objective('Entra nel Tempio dei Venti');
    this.saveGame();
  }
  // the sea opens: the drowned temple comes up with its road of stone
  // chapter 4: both bowls burn, the stone tongue goes down
  async openEmberGate() {
    const G = this.overworld.emberGate, d = G.door, y = G.y;
    await this.cutscene(async () => {
      this.audio.stopMusic(1); this.camRig.setCut(new THREE.Vector3(d.x - 13, y + 3.2, d.z + 7), new THREE.Vector3(d.x, y + 4, d.z), 1.6); await wait(1300);
      this.audio.play('secret'); await wait(900); G.sliding = true; this.audio.play('door'); this.audio.play('push', { pitch: 0.7 }); this.camRig.shake(0.14, 3); await wait(3300); this.audio.play('tortoise', { vol: 0.5, pitch: 0.8 }); await wait(1200);
    });
    this.ui.objective('Entra nel Tempio della Brace'); this.updateMusic(true); this.saveGame();
  }
  // chapter 4 finale: the heart goes back to the mountain, the fire comes up, the springs fill
  async emberFinale() {
    const ow = this.overworld, S = this.save, G = ow.emberGate, F = this.flame, V = (x, y, z) => new THREE.Vector3(x, y, z), T = G.top, [mx, mz] = [112, 104], [px, , ] = [G.pools[0].x], pz = G.pools[0].z; this.endingMusic = true; const p = this.player;
    await this.cutscene(async () => {
      this.audio.stopMusic(1); ow.weather.set('clear', true); this.camRig.setCut(V(T.x - 5.5, T.y + 1.6, T.z + 4.5), V(T.x, T.y, T.z), 1.2); const m = makeItemModel('emberHeart'), a = V(p.pos.x, p.pos.y + 1.7, p.pos.z), t0 = performance.now(); m.add(new VLight('#ff8a30', 9, 12)); ow.scene.add(m); F.goTo = V(T.x + 0.5, T.y + 0.7, T.z + 0.6);
      await new Promise((res) => { const tick = () => { const k = Math.min(1, (performance.now() - t0) / 2200), e = k * k * (3 - 2 * k); m.position.lerpVectors(a, T, e); m.position.y += Math.sin(e * Math.PI) * 0.8; m.rotation.y += 0.04; if (k < 1) requestAnimationFrame(tick); else res(); }; tick(); });
      this.audio.play('ignite'); this.audio.play('tortoise', { pitch: 0.7 }); this.particles.magic(T.x, T.y, T.z, '#ffb050', 70); await wait(1500); ow.scene.remove(m); S.items.emberHeart = false; S.flags.emberDone = true; S.flags.endTime4 = S.playTime; G.waking = true; this.camRig.shake(0.22, 4.5); this.audio.play('stomp', { pitch: 0.4 });
      this.camRig.setCut(V(mx - 58, 27, mz + 30), V(mx, 21, mz), 0.9); await wait(1400); this.audio.playMusic('ending', 1); this.ui.flash('#ffd8a0', 0.3); for (let i = 0; i < 4; i++) { this.particles.emit({ x: mx, y: G.cy + 3, z: mz, count: 60, spread: 3, velSpread: 5, vy: 11, gravity: 7, color: '#ffd070', color2: '#ff4a10', size: 0.7, size1: 0.1, life: 3 }); this.audio.play('ignite', { pitch: 0.6 }); await wait(750); }
      await wait(1200); this.camRig.setCut(V(px - 9, 10, pz + 9), V(px, 5.6, pz - 1), 0.8); this.audio.play('tide', { vol: 0.5, pitch: 1.3 }); await wait(3800); this.camRig.setCut(V(T.x - 5, T.y + 1.2, T.z - 4), V(p.pos.x, p.pos.y + 1.4, p.pos.z), 1); F.k = 1; F.hop = 1; F.goTo = V(p.pos.x + 0.5, p.pos.y + 1.1, p.pos.z + 0.4); await wait(1500); this.particles.magic(p.pos.x, p.pos.y + 1.2, p.pos.z, '#ffa040', 40); this.audio.play('ignite', { pitch: 1.3 }); await wait(700); F.goTo = null;
    });
    await this.itemGetAsync('emberBlade', true);
    await this.say([{ s: '', t: 'La montagna respira di nuovo. Giù al borgo, uno dopo l\'altro, i camini tornano a fumare.' }, { s: '', t: 'Favilla gira due volte intorno alla spada, soddisfatta. Poi torna sulla tua spalla: a quanto pare, ha deciso di restare.' }]);
    this.ui.objective('Il fuoco è tornato nella valle. Esplora in libertà'); this.saveGame(); this.showCredits(4); this.endingMusic = false;
  }
  async raiseSeaTemple() {
    const ow = this.overworld, G = ow.seaTemple, p = this.player;
    await this.cutscene(async () => {
      this.audio.stopMusic(1); this.camRig.setCut(new THREE.Vector3(G.shore.x + 5, 4.4, G.shore.z + 9), new THREE.Vector3(G.x, 5, G.z), 1.4); await wait(1300);
      this.audio.play('tide'); this.audio.play('stomp', { pitch: 0.4 }); this.camRig.shake(0.12, 5.6); G.rise(); await wait(3400);
      this.audio.play('tide', { pitch: 0.8 }); this.camRig.setCut(new THREE.Vector3(G.x + 17, 8.5, G.z - 15), new THREE.Vector3(G.x, 7.5, G.z), 0.7); await wait(3000);
      this.save.flags.tideOpen = true; this.audio.play('secret'); this.particles.magic(G.door.x, G.door.y + 2, G.door.z, '#7ff0ea', 70); this.camRig.setCut(new THREE.Vector3(G.door.x + 11, 3.8, G.door.z + 3.5), new THREE.Vector3(G.x, 4.4, G.z), 1.0); await wait(2200);
    });
    if (p.state === 'cutscene') p.state = 'normal';
    this.ui.objective('Percorri la strada di pietra ed entra nel Tempio delle Maree'); this.updateMusic(true); this.saveGame();
  }
  // chapter 3 finale: the pearl goes home to the lighthouse and the tide finds its breath again
  async tideFinale(cor) {
    const ow = this.overworld, S = this.save, U = ow.light.userData, x = U.x, z = U.z, top = U.y + 14.5, G = ow.seaTemple; this.endingMusic = true;
    await this.cutscene(async () => {
      this.audio.stopMusic(1); this.camRig.setCut(new THREE.Vector3(x + 14, U.y + 5, z + 12), new THREE.Vector3(x, U.y + 9, z), 1.1); ow.weather.set('clear', true); const m = makeItemModel('tidePearl'), P = this.player.pos, a = new THREE.Vector3(P.x, P.y + 1.8, P.z), b = new THREE.Vector3(x, top, z); m.position.copy(a); m.add(new VLight('#7ff0ea', 10, 12)); ow.scene.add(m); const t0 = performance.now();
      await new Promise((res) => { const tick = () => { const k = Math.min(1, (performance.now() - t0) / 3600), e = k * k * (3 - 2 * k); m.position.lerpVectors(a, b, e); m.position.x += Math.sin(e * Math.PI) * 5; m.rotation.y += 0.05; this.particles.emit({ x: m.position.x, y: m.position.y, z: m.position.z, count: 2, velSpread: 0.5, color: '#ffffff', color2: '#6fe8e4', size: 0.2, size1: 0, life: 0.9 }); if (k < 1) requestAnimationFrame(tick); else res(); }; tick(); });
      ow.scene.remove(m); S.flags.tideDone = true; S.items.tidePearl = false; S.flags.endTime3 = S.playTime; this.audio.play('heartContainer'); this.ui.flash('#c8fffa', 0.35); this.particles.magic(x, top, z, '#8ff4ee', 90); this.camRig.shake(0.1, 1.2); await wait(1500); this.audio.playMusic('ending', 1); this.audio.play('tide', { vol: 0.8 });
      this.camRig.setCut(new THREE.Vector3(x + 9, top + 3, z + 14), new THREE.Vector3(G.x, 2, G.z), 0.6); await wait(3800); this.camRig.setCut(new THREE.Vector3(G.shore.x + 8, 5, G.shore.z + 26), new THREE.Vector3(G.x - 10, 4, G.z), 0.5); await wait(3800);
    });
    await this.say([{ s: 'Corrado', t: 'Senti? Un\'onda, poi l\'altra, poi il silenzio in mezzo. È così che respira il mare.' }, { s: 'Corrado', t: 'Domani le barche usciranno di nuovo. E ogni volta che la luce gira, qualcuno laggiù dirà il tuo nome, Arin.' }], cor ? { npc: cor } : {});
    this.ui.objective('Il mare respira di nuovo. Esplora in libertà'); this.saveGame(); this.showCredits(3); this.endingMusic = false;
  }
  // the lighthouse wakes: night comes down on the sea and the beam starts turning
  async lightFinale() {
    const ow = this.overworld, S = this.save, U = ow.light.userData, x = U.x, z = U.z, top = U.y + 14.5, cor = ow.entities.find((e) => e.npc && e.name === 'Corrado');
    const wall = async (ms) => { await wait(ms); };
    await this.cutscene(async () => {
      this.audio.stopMusic(1.2); S.flags.usedSun = true;
      this.camRig.setCut(new THREE.Vector3(x + 15, U.y + 4, z + 13), new THREE.Vector3(x, U.y + 9, z), 1.1);
      if (!ow.sky.isNight) ow.sky.goTo(0.82, 3.6); ow.weather.set('clear', true);
      await wall(3400);
      this.camRig.setCut(new THREE.Vector3(x + 5.5, top + 1.2, z + 5), new THREE.Vector3(x, top, z), 1.6);
      await wall(1300);
      this.audio.play('secret'); this.particles.magic(x, top, z, '#ffd890', 70); S.flags.lightDone = true; this.audio.play('fanfare'); this.ui.flash('#ffe9b0', 0.3);
      await wall(2200);
      this.audio.playMusic('ending', 1);
      this.camRig.setCut(new THREE.Vector3(x + 34, U.y + 13, z - 46), new THREE.Vector3(x - 14, U.y + 9, z), 0.7);
      await wall(4200);
      this.camRig.setCut(new THREE.Vector3(x + 9, top + 4, z + 16), new THREE.Vector3(x - 90, 2, z - 26), 0.6);
      await wall(3600);
    });
    this.saveGame();
    await this.story.lightThanks(cor);
    this.updateMusic(true); this.saveGame();
  }
  // chapter 2 finale: the Cuore dei Venti goes back into the mill and the valley's wind starts turning again
  async windFinale() {
    const ow = this.overworld, p = this.player, S = this.save;
    this.endingMusic = true;
    await this.cutscene(async () => {
      this.audio.stopMusic(1);
      const hub = ow.mill.userData.hub; hub.updateMatrixWorld(true);
      const H = new THREE.Vector3(); hub.getWorldPosition(H);
      this.camRig.setCut(new THREE.Vector3(H.x + 10, H.y - 3, H.z + 14), new THREE.Vector3(H.x, H.y - 1.5, H.z), 1.2);
      const heart = makeItemModel('windHeart'); heart.position.set(p.pos.x, p.pos.y + 1.8, p.pos.z); ow.scene.add(heart);
      const light = new VLight('#a8f0c8', 10, 12); heart.add(light);
      const start = heart.position.clone(), end = H.clone().add(new THREE.Vector3(0, 0, 0.8));
      const t0 = performance.now();
      await new Promise((res) => { const tick = () => { const k = Math.min(1, (performance.now() - t0) / 3200); heart.position.lerpVectors(start, end, k); heart.position.y += Math.sin(k * Math.PI) * 3; heart.rotation.y += 0.06; this.particles.emit({ x: heart.position.x, y: heart.position.y, z: heart.position.z, count: 2, velSpread: 0.5, color: '#d8fff0', size: 0.22, size1: 0, life: 1 }); if (k >= 1) { this.removeTicker(tick); res(); } }; this.addTicker(tick); });
      this.audio.play('heartContainer'); this.audio.play('gust');
      ow.scene.remove(heart);
      S.flags.windDone = true; S.items.windHeart = false; S.flags.endTime2 = S.playTime;
      this.particles.magic(H.x, H.y, H.z + 0.6, '#a8f0c8', 80); this.camRig.shake(0.15, 1.5);
      ow.weather.set('clear', true);
      this.audio.playMusic('ending', 1);
      await wait(2600);
      this.camRig.setCut(new THREE.Vector3(H.x - 16, H.y + 2, H.z + 20), new THREE.Vector3(L.village[0], 4, L.village[1]), 0.5);
      await wait(4200);
    });
    await this.say([
      { s: 'Gino', t: 'Gira! Gira di nuovo! Senti che vento, Arin? Profuma di erba tagliata e di pane caldo.' },
      { s: 'Gino', t: 'Mio padre diceva che finché il mulino gira, la valle respira. Oggi respira grazie a te.' },
    ]);
    this.ui.objective('La valle respira di nuovo. Esplora in libertà');
    this.saveGame();
    this.showCredits(2);
    this.endingMusic = false;
  }
  showCredits(ch) {
    const T = ch === 6
      ? ['La Via della Seta', 'Mancava un metro. Ce l\'hanno messo tutti.', 'Fine del viaggio di Ventora. Grazie per ogni passo, ogni deviazione e ogni giro più lungo del necessario.', 'La festa continua: parla con chi vuoi, resta quanto vuoi. E sul telaio c\'è sempre un quadro che ti aspetta.']
      : ch === 5
      ? ['Il Canto della Valle', 'Quattro strofe e una pausa: adesso il canto è completo.', 'Sotto l\'Albero Madre c\'è qualcuno di piccolo e bianco che ascolta. Grazie, dal profondo del cuore, per aver giocato fino a qui.', 'La valle resta aperta: feste, voli, sogni dei Custodi, ricette e segreti ti aspettano. Ogni tanto, fermati ad ascoltare.']
      : ch === 4
      ? ['Fine del Capitolo 4', 'Il Monte Brace è di nuovo sveglio, e nessun camino della valle resterà spento.', 'Brontea sonnecchia al caldo sotto la montagna, con la sua fornace accesa. Grazie per aver giocato.', 'Le terme ti aspettano, e Favilla non si spegnerà più: frecce di fuoco ovunque tu vada.']
      : ch === 3
      ? ['Fine del Capitolo 3', 'La Perla delle Maree brilla nel faro, e il mare ha ritrovato il suo respiro.', 'Levania dorme sul fondo, senza più catene nel cuore. Grazie per aver giocato.', 'La valle è tutta tua: corse con Nuvola, tiro al bersaglio, pesca e segreti ti aspettano.']
      : ch === 2
      ? ['Fine del Capitolo 2', 'Il mulino gira di nuovo e il vento buono soffia su tutta la valle.', 'Strix è tornata una brezza tranquilla tra le Rupi. Grazie per aver giocato.', 'Puoi continuare a esplorare: pesca, lucciole, frammenti di cuore e forzieri nascosti ti aspettano.']
      : ['Fine del Capitolo 1', 'L\'Albero Madre è di nuovo in fiore.', 'Il vento è tornato a cantare tra i rami, e la valle respira. Ma da est soffia un vento inquieto...', 'Quando vuoi, torna dalla Maestra Orla: ha qualcosa da dirti.'];
    ['cr-ch', 'cr-a', 'cr-b', 'cr-c'].forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = T[i]; });
    this.mode = 'credits'; this.input.exitLock(); this.ui.show('credits');
  }
  async openTemple() {
    const ow = this.overworld;
    await this.cutscene(async () => {
      const d = ow.templeDoor;
      this.camRig.setCut(new THREE.Vector3(d.x + 4, d.y + 3, d.z + 12), new THREE.Vector3(d.x, d.y + 3.5, d.z), 2);
      await wait(1200);
      this.audio.play('secret'); this.particles.magic(d.x, d.y + 3, d.z + 0.5, '#7fe8ff', 60);
      ow.openSeal(); this.save.flags.templeOpen = true; this.camRig.shake(0.2, 3); this.audio.play('door');
      await wait(3800);
    });
    this.ui.objective('Entra nel Tempio delle Radici');
    this.saveGame();
  }

  // ---------------------------------------------------------------- spawning & combat
  addEntity(e) { this.level.entities.push(e); if (e.obj) this.level.scene.add(e.obj); return e; }
  spawnPickup(type, pos, o) { return this.addEntity(new Pickup(this, type, pos, o)); }
  spawnArrow(origin, dir, owner) { return this.addEntity(new Arrow(this, origin, dir, owner)); }
  spawnGust(origin, dir, o) { return this.addEntity(new Gust(this, origin, dir, o)); }
  spawnFireball(origin, dir, owner, o) { return this.addEntity(new Fireball(this, origin, dir, owner, o)); }
  damagePlayer(amount, from, opts) { if (this.libro.shield) { if (this.player.iframes <= 0) { this.audio.play('block', { vol: 0.7 }); this.player.iframes = 0.5; } return false; } return this.player.damage(amount, from, opts); }
  onEnemyKilled(e) { this.save.flags.kills = (this.save.flags.kills || 0) + 1; recordKill(this.save, e); this.tower.killed(e); this.secondo.killed(e); }
  // still water, on screen: cold light at the edges while the world holds its breath
  stillFx(dt) { const on = this.still > 0; if (!on && !(this.stillK > 0)) return; this.stillK = Math.max(0, Math.min(1, (this.stillK || 0) + (on ? dt * 6 : -dt * 3))); let el = this.stillEl; if (!el) { el = this.stillEl = document.createElement('div'); el.id = 'still'; el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse 75% 75% at 50% 50%,rgba(120,190,255,0) 45%,rgba(110,175,240,.34) 100%)'; document.body.appendChild(el); } el.style.opacity = this.stillK; }
  hitStop(t) { this.hitStopT = Math.max(this.hitStopT, t); }
  findLockTargets() {
    const p = this.player, f = this.camRig.forward();
    const list = [];
    for (const e of this.level.entities) {
      if (!e.alive || !e.targetable) continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z; const d = Math.hypot(dx, dz);
      if (d > 24) continue;
      const dot = d > 0.1 ? (dx * f.x + dz * f.z) / d : 1;
      if (dot < -0.2) continue;
      list.push({ e, s: d * (1.6 - dot) });
    }
    list.sort((a, b) => a.s - b.s);
    return list.map((x) => x.e);
  }
  onPlayerDeath() {
    if (this.duo.salva()) return; // whoever plays beside had a full lamp
    this.mondi.ko(); const p = this.player;
    p.state = 'dead'; p.t2 = 0; p.setLock(null);
    this.mode = 'dying'; this.audio.stopMusic(0.5); this.audio.play('gameOver');
    this.flute.close();
    if (this.dream.on) return void setTimeout(() => this.dream.wake(false), 1800);
    if (this.tower.on) return void setTimeout(() => this.tower.fall(), 1800);
    setTimeout(() => { this.mode = 'gameover'; this.input.exitLock(); this.ui.show('gameover'); }, 2200);
  }
  async retry() {
    this.ui.hide('gameover');
    await this.ui.fade(true, 400);
    const S = this.save; S.hp = Math.min(S.maxHp, 12);
    const p = this.player; p.state = 'normal'; p.obj.rotation.x = 0; p.iframes = 2;
    if (this.onda.on) this.onda.again(); else if (this.scarpe.on) this.scarpe.again(); else if (this.vaso.on) this.vaso.again(); else if (this.rigattiere.on) this.rigattiere.again(); else if (this.sportello.on) this.sportello.again(); else if (this.modellino.on) this.modellino.again(); else if (this.radio.on) this.radio.again(); else if (this.clessidra.on) this.clessidra.again(); else if (this.tinta.on) this.tinta.again(); else if (this.naso.on) this.naso.again(); else if (this.lastra.on) this.lastra.again(); else if (this.binari.on) this.binari.again(); else if (this.fili.on) this.fili.again(); else if (this.funivia.on) this.funivia.again(); else if (this.caduta.on) this.caduta.again(); else if (this.punta.on) this.punta.again(); else if (this.insonni.on) this.insonni.again(); else if (this.sapone.on) this.sapone.again(); else if (this.madre.on) this.madre.again(); else if (this.ago.on) this.ago.again(); else if (this.bacchetta.on) this.bacchetta.again(); else if (this.desert.on) this.desert.again(); else if (this.meadow.on) this.meadow.again(); else if (this.ora.on) this.ora.again(); else if (this.libro.on) this.libro.again(); else if (this.teatro.on) this.teatro.again(); else if (this.gigante.on) this.gigante.again(); else if (this.lune.on) this.lune.again(); else if (this.tela.on) this.tela.again(); else if (this.treno.on) this.treno.again(); else if (this.organo.on) this.organo.again(); else if (this.giostre.on) this.giostre.again(); else if (this.occhio.on) this.occhio.again(); else if (this.zucche.on) this.zucche.again(); else if (this.hotel.on) this.hotel.again(); else if (this.ghiande.on) this.ghiande.again(); else if (this.gomitolo.on) this.gomitolo.again(); else if (this.officina.on) this.officina.again(); else if (this.citta.on) this.citta.again(); else if (this.discesa.on) this.discesa.again(); else if (this.sospeso.on) this.sospeso.again(); else if (this.palazzo.on) this.palazzo.again(); else if (this.vicolo.on) this.vicolo.again(); else if (this.grotta.on) this.grotta.again(); else if (this.torta.on) this.torta.again(); else if (this.timidi.on) this.timidi.again(); else if (this.minuto.on) this.minuto.again(); else if (this.flipper.on) this.flipper.again(); else if (this.guardia.on) this.guardia.again(); else if (this.cena.on) this.cena.again(); else if (this.golf.on) this.golf.again(); else if (this.tasca.on) this.tasca.again(); else if (this.alba.on) this.alba.again(); else if (this.seta.on) this.seta.again(); else if (this.cuscini.on) this.cuscini.again(); else if (this.traslochi.on) this.traslochi.again(); else if (this.stormo.on) this.stormo.again(); else if (this.mazzo.on) this.mazzo.again(); else if (this.fila.on) this.fila.again(); else if (this.barchetta.on) this.barchetta.again(); else if (this.gregge.on) this.gregge.again(); else if (this.crepe.on) this.crepe.again(); else if (this.corda.on) this.corda.again(); else if (this.vespera.on) this.vespera.again(); else if (this.carillon.on) this.carillon.again(); else if (this.grinza.on) this.grinza.again(); else if (this.strappo.on) this.strappo.again(); else if (this.ponte.on) this.ponte.again(); else if (this.cortile.on) this.cortile.again(); else if (this.scacchi.on) this.scacchi.again(); else if (this.drago.on) this.drago.again(); else if (this.freccia.on) this.freccia.again(); else if (this.polvere.on) this.polvere.again();
    else if (this.level.indoor) {
      this.dungeon.bossOn = false; this.dungeon.arenaOn = false;
      this.setLevel(this.buildDungeon(this.level.name));
      const DS = this.dungeon.D;
      const sp = this.dungeon.playerSpawn(DS.flags.bossDoor && !DS.flags.bossDead ? 'boss' : 'entrance');
      p.setPos(sp.x, 0, sp.z, sp.yaw);
      this.audio.setAmbience('dungeon');
    } else {
      const sp = TEMPLE_SPAWNS.includes(S.checkpoint) ? this.overworld.playerSpawn(S.checkpoint) : this.overworld.playerSpawn('home');
      p.setPos(sp.x, sp.y ?? this.overworld.terrain.heightAt(sp.x, sp.z), sp.z, sp.yaw);
      this.overworld.respawnEnemies(); this.attachMarkers();
    }
    this.camRig.snapBehind(p); this.camRig.pivot.copy(p.pos);
    this.ui.updateHud(); this.mode = 'play'; this.input.requestLock(); this.updateMusic(true);
    this.ui.bossBar(null);
    await this.warmLevel();
    await this.ui.fade(false, 600);
  }
  // the shaders of the level compiled while the screen is still black: no hitch on the first frames
  async warmLevel() {
    const lv = this.level; if (!lv) return;
    try { await Promise.race([this.renderer.compileAsync(lv.scene, this.camera), wait(1500)]); } catch (e) { /* compiled at first sight instead */ }
    try { this.level.slots?.update(0, this.player.pos); this.composer.render(0); } catch (e) {} // the post effects too
  }
  // interaction prompt
  findInteractable() {
    const p = this.player; let best = null, bd = 1e9;
    for (const e of this.level.entities) {
      if (!e.interact || !e.alive) continue;
      const it = e.interact; if (!it.can()) continue;
      const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
      if (d > it.range || Math.abs(e.pos.y - p.pos.y) > (p.state === 'swim' ? 3.6 : 2.5)) continue;
      const dot = d > 0.01 ? ((e.pos.x - p.pos.x) * Math.sin(p.yaw) + (e.pos.z - p.pos.z) * Math.cos(p.yaw)) / d : 1;
      if (dot < 0.1 && d > 1.4) continue;
      const s = d - dot;
      if (s < bd) { bd = s; best = e; }
    }
    return best;
  }
  tryInteract() { const e = this.findInteractable(); if (e) { this.ui.prompt(null); e.interact.do(); } }

  // ---------------------------------------------------------------- areas & music
  onAreaChange(a) {
    const n = AREA_NAMES[a];
    this.lastAreaShown = this.lastAreaShown || {};
    if (n && (!this.lastAreaShown[a] || this.time - this.lastAreaShown[a] > 90)) { this.ui.areaTitle(n[0], n[1]); this.lastAreaShown[a] = this.time; }
    if (a === 'temple') this.save.checkpoint = 'temple';
    if (a === 'temple' && this.save.songs.awake && !this.save.flags.templeOpen) this.ui.objective('Sali i gradini e suona il Canto del Risveglio davanti al sigillo del tempio');
    if (a === 'cliffs') this.save.checkpoint = 'windTemple';
    if (a === 'coast' && this.save.flags.tideOpen) this.save.checkpoint = 'tideTemple';
    if (a === 'mount' && this.save.flags.emberOpen) this.save.checkpoint = 'emberTemple';
    if (a === 'village') this.save.checkpoint = 'village';
    this.updateMusic();
  }
  updateMusic(force = false) {
    if (this.endingMusic) return;
    let t;
    if (this.level.indoor) t = this.level.name === 'orologio' ? this.ora.music : this.level.name === 'libro' ? this.libro.music : this.level.name === 'ombre' ? this.teatro.music : this.level.name === 'lune' ? this.lune.music : this.level.name === 'tela' ? this.tela.music : this.level.name === 'treno' ? this.treno.music : this.level.name === 'organo' ? this.organo.music : this.level.name === 'giostre' ? this.giostre.music : this.level.name === 'occhio' ? this.occhio.music : this.level.name === 'zucche' ? this.zucche.music : this.level.name === 'hotel' ? this.hotel.music : this.level.name === 'bosco' ? this.ghiande.music : this.level.name === 'lana' ? this.gomitolo.music : this.level.name === 'rottami' ? this.officina.music : this.level.name === 'citta' ? this.citta.music : this.level.name === 'montagna' ? this.discesa.music : this.level.name === 'torre' ? 'torre' : this.level.name === 'miniera' ? (this.mine.B && !['over', 'gone', 'dizzy'].includes(this.mine.B.st) ? 'boss' : 'miniera') : this.dungeon.bossOn || this.dungeon.arenaOn ? (this.level.name === 'silenzio' ? 'silence' : 'boss') : this.level.home && this.silence.on ? this.silence.music : (this.dungeon.music || 'dungeon');
    else {
      const a = this.overworld.area; const night = this.overworld.sky.isNight;
      t = this.onda.on ? this.onda.music : this.scarpe.on ? this.scarpe.music : this.vaso.on ? this.vaso.music : this.rigattiere.on ? this.rigattiere.music : this.sportello.on ? this.sportello.music : this.modellino.on ? this.modellino.music : this.polvere.on ? this.polvere.music : this.freccia.on ? this.freccia.music : this.drago.on ? this.drago.music : this.scacchi.on ? this.scacchi.music : this.cortile.on ? this.cortile.music : this.ponte.on ? this.ponte.music : this.strappo.on ? this.strappo.music : this.grinza.on ? this.grinza.music : this.carillon.on ? this.carillon.music : this.vespera.on ? this.vespera.music : this.corda.on ? this.corda.music : this.crepe.on ? this.crepe.music : this.gregge.on ? this.gregge.music : this.barchetta.on ? this.barchetta.music : this.fila.on ? this.fila.music : this.mazzo.on ? this.mazzo.music : this.stormo.on ? this.stormo.music : this.traslochi.on ? this.traslochi.music : this.cuscini.on ? this.cuscini.music : this.seta.on ? this.seta.music : this.alba.on ? this.alba.music : this.tasca.on ? this.tasca.music : this.golf.on ? this.golf.music : this.cena.on ? this.cena.music : this.guardia.on ? this.guardia.music : this.flipper.on ? this.flipper.music : this.minuto.on ? this.minuto.music : this.timidi.on ? this.timidi.music : this.torta.on ? this.torta.music : this.grotta.on ? this.grotta.music : this.vicolo.on ? this.vicolo.music : this.palazzo.on ? this.palazzo.music : this.sospeso.on ? this.sospeso.music : this.discesa.on ? this.discesa.music : this.gigante.on ? this.gigante.music : this.desert.on ? this.desert.music : this.meadow.on ? this.meadow.music : this.festa.on || this.mode === 'dance' ? 'festa' : this.snow.waltz ? 'snow' : this.lenta.music ? this.lenta.music : this.mercato.music ? this.mercato.music : this.giornata.music ? this.giornata.music : this.isles.music ? this.isles.music : this.sea.music ? this.sea.music : this.sky.race || this.sky.music ? 'sky' : this.race.active ? 'race' : this.overworld.kingFight ? 'boss' : (this.overworld.winter.on || this.stagioni.music) && (a === 'village' || a === 'lake' || (!night && a !== 'forest' && a !== 'temple' && a !== 'cliffs' && a !== 'coast' && a !== 'mount')) ? (this.overworld.winter.on ? 'snow' : this.stagioni.music) : a === 'mount' && this.save.flags.emberQuest ? 'ember' : a === 'village' ? 'village' : a === 'forest' || a === 'temple' ? 'forest' : night ? 'night' : a === 'cliffs' ? 'cliffs' : 'field';
      if (a === 'tree' && this.save.flags.ending) t = 'ending';
      if (this.carillon.on && t === 'none') { if (this.audio.track) this.audio.stopMusic(0.8); return; }
      if (this.silence.on) { t = this.silence.music; if (t === 'none') { if (this.audio.track) this.audio.stopMusic(1.5); return; } }
    }
    if (this.radio.on && t === 'none') { if (this.audio.track) this.audio.stopMusic(0.8); return; }
    if (force || this.audio.track?.name !== t) { if (this.musicTimer === undefined || force || this.time - this.musicTimer > 2) { this.audio.playMusic(t, 2); this.musicTimer = this.time; } }
  }

  // ---------------------------------------------------------------- dungeon transitions
  buildDungeon(kind = 'dungeon') {
    if (this.dungeon) { this.disposeScene(this.dungeon.scene); }
    this.save.level = kind; // keys picked up from now on belong to this temple
    this.dungeon = kind === 'dungeon2' ? new WindTemple(this) : kind === 'dungeon3' ? new TideTemple(this) : kind === 'dungeon4' ? new EmberTemple(this) : kind === 'silenzio' ? new SilenceHall(this) : new Dungeon(this);
    this.dungeon.particles.setScale(innerHeight * this.renderer.getPixelRatio()); return this.dungeon;
  }
  // a temple left behind is freed for good: its geometry on the GPU, and its virtual lights, which would otherwise
  // keep the whole old scene alive through the global light set (Arin's own, if any, stay)
  disposeScene(scene) {
    if (this.flame && this.flame.obj) this.flame.obj.removeFromParent(); // Favilla goes on living
    const keep = new Set(); if (this.player && this.player.obj) this.player.obj.traverse((o) => keep.add(o));
    scene.traverse((o) => { if (o.geometry && !keep.has(o)) o.geometry.dispose(); if (o.isVLight && !keep.has(o)) VLIGHTS.delete(o); if (o.isSkinnedMesh && !keep.has(o)) o.skeleton.dispose(); if (o.isLight && o.shadow) o.dispose(); });
    if (scene.userData.free) scene.userData.free(); // textures only that level used
  }
  async enterDungeon(fromLoad = false, kind = 'dungeon') {
    if (this.transitioning) return; this.transitioning = true;
    this.mode = 'cutscene';
    await this.ui.fade(true, 600);
    this.player.setLock(null);
    this.setLevel(this.buildDungeon(kind));
    const sp = this.dungeon.playerSpawn('entrance');
    this.player.setPos(sp.x, 0, sp.z, sp.yaw); this.player.state = 'normal';
    this.camRig.snapBehind(this.player); this.camRig.pitch = 0.35; this.camRig.pivot.set(sp.x, 1.5, sp.z); this.camRig.clearCut();
    this.audio.setAmbience('dungeon'); this.audio.setReverb(0.55);
    this.ui.show('hud'); this.ui.updateHud();
    this.mode = 'play'; this.updateMusic(true);
    const D = this.dungeon;
    if (!this.save.flags[D.visitFlag]) { this.save.flags[D.visitFlag] = true; this.ui.objective(D.firstObjective); }
    this.saveGame();
    await this.warmLevel();
    await this.ui.fade(false, 700);
    this.ui.areaTitle(D.title, D.subtitle);
    this.transitioning = false;
    if (fromLoad) this.ui.objective(this.save.objective);
  }
  async exitDungeon() {
    if (this.dream.on) return this.dream.busy ? undefined : this.dream.wake(false);
    if (this.transitioning) return; this.transitioning = true;
    this.mode = 'cutscene';
    if (this.dungeon.D.flags.bossDead) this.audio.play('warp');
    await this.ui.fade(true, 700);
    this.player.setLock(null);
    const back = this.dungeon.exitSpawn || 'temple';
    this.setLevel(this.overworld);
    const sp = this.overworld.playerSpawn(back);
    this.player.setPos(sp.x, sp.y ?? this.overworld.terrain.heightAt(sp.x, sp.z), sp.z, sp.yaw); this.player.state = 'normal';
    this.camRig.snapBehind(this.player); this.camRig.pivot.copy(this.player.pos); this.camRig.clearCut();
    this.overworld.respawnEnemies(); this.attachMarkers();
    this.audio.setAmbience('outdoor'); this.audio.setReverb(0.25);
    this.ui.bossBar(null);
    this.mode = 'play'; this.overworld.area = null; this.save.level = 'overworld';
    { const S = this.save; if (S.flags.windBossDead && S.items.windHeart && !S.flags.windDone) this.ui.objective('Porta il Cuore dei Venti al mulino di Gino, a ovest del villaggio'); if (S.items.tidePearl && !S.flags.tideDone) this.ui.objective('Porta la Perla delle Maree a Corrado, al faro'); if (S.items.emberHeart && !S.flags.emberDone) this.ui.objective('Posa il Cuore di Brace nella conca davanti al tempio'); }
    this.saveGame();
    await this.warmLevel();
    await this.ui.fade(false, 800);
    this.transitioning = false;
  }

  // ---------------------------------------------------------------- boss
  async bossIntro(b) {
    // the full entrance once; after a game over the fight starts again in about a second
    const F = this.save.flags, seen = !!F.morvathIntro; F.morvathIntro = true;
    this.player.setLock(null);
    this.audio.stopMusic(seen ? 0.3 : 0.8);
    await this.cutscene(async () => {
      this.camRig.setCut(new THREE.Vector3(0, 3, -4), new THREE.Vector3(0, 2.5, -18), 2.5, { snap: seen });
      await wait(seen ? 300 : 1400);
      this.audio.play('roar'); this.camRig.shake(0.5, seen ? 0.6 : 1.2);
      b.rearV = 1; this.particles.dust(0, 0.2, -16, 30, '#8a7a6a');
      this.ui.areaTitle('Morvath', 'Custode delle Radici, corrotto dai rovi');
      await wait(seen ? 900 : 2600);
    });
    b.setState('idle');
    this.camRig.yaw = Math.atan2(this.player.pos.x - b.pos.x, this.player.pos.z - b.pos.z); this.camRig.pitch = 0.35;
    this.player.yaw = this.camRig.yaw + Math.PI;
    this.audio.playMusic('boss', 0.5);
    this.ui.bossBar(1, 'Morvath, Custode delle Radici');
    this.ui.objective('Colpisci l\'occhio di Morvath con una freccia quando si solleva, poi attacca il suo cuore');
  }
  onBossDefeated(b) {
    this.audio.stopMusic(0.3); this.audio.play('bossDie');
    this.ui.bossBar(0); this.camRig.shake(0.6, 2.5);
    this.hitStop(0.25);
    for (const e of this.level.entities) if (e.enemy && e !== b && e.alive) e.die();
  }
  async onBossGone(b) {
    if (this.dream.on) return this.dream.won();
    if (this.dungeon.onBossGone) return this.dungeon.onBossGone(b);
    const D = this.save.dungeon; D.flags.bossDead = true; this.save.flags.bossDead = true;
    this.ui.bossBar(null);
    this.dungeon.bossOn = false;
    this.dungeon.doors.d8.setOpen(true);
    await this.ui.whiteout(true, 300); await this.ui.whiteout(false, 1200);
    this.dungeon.spawnExit();
    this.audio.playMusic('title', 2);
    this.ui.objective('Raccogli il Seme di Luce e varca la luce per uscire');
    this.saveGame();
  }

  // ---------------------------------------------------------------- ending
  async ending() {
    const ow = this.overworld, p = this.player, tree = ow.greatTree;
    this.endingMusic = true; ow.weather.set('clear', true);
    await this.cutscene(async () => {
      this.audio.stopMusic(1);
      const T = new THREE.Vector3(L.tree[0], tree.position.y, L.tree[1]);
      this.camRig.setCut(new THREE.Vector3(T.x + 14, T.y + 6, T.z - 22), new THREE.Vector3(T.x, T.y + 10, T.z), 1.2);
      // seed rises from the player and flies to the trunk
      const seed = makeItemModel('seed'); seed.position.set(p.pos.x, p.pos.y + 1.8, p.pos.z); ow.scene.add(seed);
      const light = new VLight('#ffe8a0', 10, 12); seed.add(light);
      const start = seed.position.clone(), end = new THREE.Vector3(T.x, T.y + 6, T.z - 2.5);
      const t0 = performance.now();
      await new Promise((res) => { const tick = () => { const k = Math.min(1, (performance.now() - t0) / 3500); seed.position.lerpVectors(start, end, k); seed.position.y += Math.sin(k * Math.PI) * 4; seed.rotation.y += 0.05; this.particles.emit({ x: seed.position.x, y: seed.position.y, z: seed.position.z, count: 2, velSpread: 0.4, color: '#fff0b0', size: 0.25, size1: 0, life: 1 }); if (k >= 1) { this.removeTicker(tick); res(); } }; this.addTicker(tick); });
      this.audio.play('heartContainer');
      await this.ui.whiteout(true, 900);
      ow.scene.remove(seed);
      tree.userData.bloom();
      ow.sky.time = 0.3; ow.sky.goTo(0.33, 1);
      this.save.flags.ending = true; this.save.items.seed = false; this.save.flags.endTime = this.save.playTime;
      this.camRig.setCut(new THREE.Vector3(T.x - 18, T.y + 4, T.z - 26), new THREE.Vector3(T.x, T.y + 14, T.z), 0.6);
      this.audio.playMusic('ending', 1);
      await this.ui.whiteout(false, 1800);
      this.petals = true;
      await wait(5200);
      this.camRig.setCut(new THREE.Vector3(T.x + 22, T.y + 10, T.z - 14), new THREE.Vector3(T.x, T.y + 16, T.z), 0.4);
      await wait(4000);
    });
    this.ui.objective('Il vento canta di nuovo... ma da est soffia un vento inquieto. Parla con la Maestra Orla');
    this.saveGame();
    this.showCredits(1);
    this.endingMusic = false;
  }

  // ---------------------------------------------------------------- main loop
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const raw = (now - this.last) / 1000;
    let dt = Math.min(0.05, raw); this.last = now;
    if (document.hidden) return;
    // in the background a still menu redraws at ~10 fps (the music keeps its own clock): no fans spinning for a paused game
    if (!document.hasFocus() && ['pause', 'title', 'gameover', 'loading'].includes(this.mode)) { this.audio.update(); if (now - (this.bgT || 0) < 100) return; this.bgT = now; }
    this.perfTick(raw); // before drawing: a change of resolution empties the canvas, and done afterwards it would show one black frame
    this.frame(dt);
  }
  // adaptive resolution: keeps the frame rate up on weaker GPUs / browsers
  perfTick(raw) {
    if (!(raw > 0 && raw < 0.5)) return;
    const P = this.perf || (this.perf = { t: 0, n: 0, sum: 0, good: 0, fpsT: 0, fpsN: 0 });
    P.t += raw; P.n++; P.sum += raw; P.fpsT += raw; P.fpsN++;
    if (P.fpsT > 0.5) { const el = document.getElementById('fps'); if (el && !el.classList.contains('hide')) el.textContent = Math.round(P.fpsN / P.fpsT) + ' fps · ' + Math.round(this.resScale * 100) + '%'; P.fpsT = 0; P.fpsN = 0; }
    if (P.t < 1.5) return;
    const fps = P.n / P.sum; P.t = 0; P.n = 0; P.sum = 0;
    if (!this.settings.autoRes || !['play', 'title', 'dialog', 'cutscene', 'flute'].includes(this.mode)) return;
    let s = this.resScale;
    if (P.hold > 0) P.hold -= 1.5;
    // after a drop, the frame rate must rise; if it does not, the cap is the display or the browser (a 30 fps
    // power-saving cap, a 50 Hz screen), not the GPU: the resolution goes back and drops pause for a while
    if (P.drop) {
      if (fps >= P.drop.fps * 1.07) P.drop = null;
      else if (++P.drop.n >= 2) { s = P.drop.from; P.drop = null; P.holdN = (P.holdN || 0) + 1; P.hold = Math.min(600, 30 * 2 ** (P.holdN - 1)); }
    } else if (fps < 50 && s > 0.5 && !(P.hold > 0)) { const from = s; s = Math.max(0.5, s - (fps < 35 ? 0.15 : 0.08)); P.good = 0; P.drop = { from, fps, n: 0 }; }
    else if (fps > 58) { if (++P.good >= 3 && s < 1) { s = Math.min(1, s + 0.06); P.good = 0; } }
    else P.good = 0;
    if (Math.abs(s - this.resScale) > 0.001) { this.resScale = s; this.renderer.setPixelRatio(this.basePR * s); this.resize(); }
  }
  updateRays() {
    const R = this.rays, lv = this.level, sky = lv && lv.sky;
    let on = 0;
    if (this.aoPass.enabled && sky && lv === this.overworld && sky.sunDir.y > 0.02) {
      const cam = this.camera, v = this._rv || (this._rv = new THREE.Vector3());
      v.copy(sky.sunDir).multiplyScalar(900).add(cam.position).project(cam);
      const front = v.z < 1 && Math.abs(v.x) < 1.6 && Math.abs(v.y) < 1.6;
      if (front) {
        R.uniforms.uSun.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
        const edge = 1 - smoothstep(1.0, 1.6, Math.max(Math.abs(v.x), Math.abs(v.y)));
        // strongest low in the sky (morning, evening), dimmed by clouds and rain through the sun's intensity
        on = edge * smoothstep(0.02, 0.1, sky.sunDir.y) * (0.55 + 0.45 * (1 - smoothstep(0.3, 0.8, sky.sunDir.y))) * Math.min(1, sky.sun.intensity / 2.5) * 0.85;
        R.color.copy(sky.sun.color).lerp(this._warm || (this._warm = new THREE.Color(1, 0.8, 0.55)), 0.4);
      }
    }
    R.uniforms.uOn.value = on; R.enabled = on > 0.001;
    R.uniforms.uNear.value = this.camera.near; R.uniforms.uFar.value = this.camera.far; R.uniforms.uAspect.value = this.camera.aspect;
  }
  gpuInfo() {
    if (this._gpu) return this._gpu;
    let name = '';
    try { const gl = this.renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) {}
    name = String(name || 'sconosciuta').replace(/^ANGLE \((.*)\)$/, '$1');
    const soft = /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(name);
    return (this._gpu = { name, soft });
  }
  frame(dt) {
    const inp = this.input;
    this.time += dt; this.secondo.update();
    this.audio.update();
    this.duo.leggi(); this.gamepad.update(dt); // before the tickers: a flute lesson reads the pad's notes in one of them
    for (const f of [...this.tickers]) f(dt);
    this.ach.update(dt);
    this.ui.tipTick(dt);
    const mouse = inp.consumeMouse();
    if (this.mode === 'photo') this.updatePhoto(dt, mouse);
    if (this.mode === 'pause' && this.time - (this.mapT || 0) > 0.1 && !document.getElementById('p-map').classList.contains('hide')) { this.mapT = this.time; this.ui.drawWorldMap(); }
    if (this.mode === 'title') this.updateTitle(dt);
    else if (this.mode !== 'pause' && this.mode !== 'gameover' && this.mode !== 'loading' && this.mode !== 'photo') this.updateGame(dt, mouse);
    if (this.mode === 'dialog' || this.mode === 'cutscene' || this.mode === 'credits') this.ui.updateDialogue(dt);
    this.print.uniforms.uTime.value = this.time;
    this.updateRays();
    if (this.level && this.level.slots && this.player) this.level.slots.update(dt, this.player.pos);
    if (this.zucche.vera && this.zucche.doppio) this.zucche.disegna(dt); else if (!this.borgo.eye.full) this.composer.render(dt); this.disegnato = this.level;
    this.album.drawn(); this.timidi.drawn(); if (this.photoShot) this.takePhoto();
    inp.endFrame();
  }
  updateTitle(dt) {
    const ow = this.overworld;
    ow.update(dt);
    for (const e of ow.entities) if (e.npc) e.update(dt);
    this.particles.update(dt);
    this.audio.ambienceTick(dt, ow.sky.isNight, ow.area, ow.winter.k > 0.5);
    this.title.update(dt); this.fuochi.update(dt); this.silence.update(dt);
    // the brightness option previews live behind the title menu
    this.renderer.toneMappingExposure += ((this.settings.bright || 1) - this.renderer.toneMappingExposure) * Math.min(1, dt * 3);
  }
  updateGame(dt, mouse) {
    const g = this, p = this.player, lv = this.level;
    if (this.mode === 'play' || this.mode === 'flute' || this.mode === 'dying' || this.mode === 'fishing' || this.mode === 'dance') this.save.playTime += dt;
    this.updateAutoSave(dt);
    this.dream.update(dt);
    if (lv !== this.overworld) this.audio.setRain(lv.naso && lv.C.piove ? 0.85 : 0);
    let gdt = dt;
    if (this.hitStopT > 0) { this.hitStopT -= dt; gdt = dt * 0.05; }
    if (this.mode === 'flute') this.flute.update(dt);
    if (this.mode === 'fishing') this.fishing.update(dt);
    // gameplay update
    const frozen = this.mode === 'dialog' || (this.mode === 'cutscene' && !this.camRig.cut);
    p.obj.visible = true;
    p.update(gdt);
    // still water: for a breath everything but Arin slows down
    if (this.still > 0) { this.still = this.mode === 'play' ? this.still - gdt : 0; } const wdt = this.still > 0 ? gdt * 0.2 : gdt; this.stillFx(dt);
    lv.update(wdt);
    for (const e of lv.entities) if (!e.remove) {
      if ((this.mode === 'dialog') && e.enemy) continue;
      e.update(wdt);
    }
    // creatures and people too far away to be more than a dot are not drawn
    if (lv === this.overworld) { const c = this.camera.position; for (const e of lv.entities) if (e.obj && (e.enemy || e.npc) && !e.boss) { const r = 135 * Math.max(1, e.size || 1), far = (e.pos.x - c.x) ** 2 + (e.pos.z - c.z) ** 2 > r * r; if (far) { if (e.obj.visible) { e.obj.visible = false; e.far = true; } } else if (e.far) { e.far = false; e.obj.visible = true; } } }
    // separation
    for (const e of lv.entities) {
      if (!e.enemy || !e.alive || e.flying || Math.abs(p.pos.y - e.pos.y) > 3) continue;
      const dx = p.pos.x - e.pos.x, dz = p.pos.z - e.pos.z; const d = Math.hypot(dx, dz); const m = p.radius + e.radius;
      if (d < m && d > 0.001 && !(e instanceof Bat)) { const k = (m - d) / d; p.pos.x += dx * k * 0.5; p.pos.z += dz * k * 0.5; e.pos.x -= dx * k * 0.5; e.pos.z -= dz * k * 0.5; }
    }
    // cleanup
    if (lv.entities.some((e) => e.remove)) {
      for (const e of lv.entities) if (e.remove && e.obj) { lv.scene.remove(e.obj); }
      lv.entities = lv.entities.filter((e) => !e.remove);
    }
    this.festa.update(gdt); this.snow.update(gdt); this.sky.update(gdt); this.isles.update(gdt); this.sea.update(gdt); this.album.update(gdt); this.forge.update(gdt); this.tower.update(gdt); this.fox.update(gdt); this.mine.update(gdt); this.orto.update(gdt); this.lenta.update(gdt); this.mercato.update(gdt); this.giornata.update(gdt); this.stagioni.update(gdt); this.desert.update(gdt); this.meadow.update(gdt); this.borgo.update(gdt, mouse); this.maestro.update(gdt); this.ora.update(gdt); this.libro.update(gdt); this.teatro.update(gdt); this.gigante.update(gdt); this.lune.update(gdt); this.tela.update(gdt); this.treno.update(gdt); this.organo.update(gdt); this.giostre.update(gdt); this.occhio.update(gdt); this.zucche.update(gdt); this.hotel.update(gdt); this.ghiande.update(gdt); this.gomitolo.update(gdt); this.officina.update(gdt); this.citta.update(gdt); this.discesa.update(gdt); this.sospeso.update(gdt); this.palazzo.update(gdt); this.vicolo.update(gdt); this.grotta.update(gdt); this.torta.update(gdt); this.timidi.update(gdt); this.minuto.update(gdt); this.flipper.update(gdt); this.guardia.update(gdt); this.cena.update(gdt); this.golf.update(gdt); this.tasca.update(gdt); this.alba.update(gdt); this.seta.update(gdt); this.cuscini.update(gdt); this.traslochi.update(gdt); this.stormo.update(gdt); this.mazzo.update(gdt); this.fila.update(gdt); this.barchetta.update(gdt); this.gregge.update(gdt); this.crepe.update(gdt); this.corda.update(gdt); this.vespera.update(gdt); this.carillon.update(gdt); this.grinza.update(gdt); this.strappo.update(gdt); this.ponte.update(gdt); this.cortile.update(gdt); this.scacchi.update(gdt); this.drago.update(gdt); this.freccia.update(gdt); this.polvere.update(gdt); this.onda.update(gdt); this.scarpe.update(gdt); this.vaso.update(gdt); this.rigattiere.update(gdt); this.sportello.update(gdt); this.modellino.update(gdt); this.radio.update(gdt); this.clessidra.update(gdt); this.tinta.update(gdt); this.naso.update(gdt); this.lastra.update(gdt); this.binari.update(gdt); this.fili.update(gdt); this.funivia.update(gdt); this.caduta.update(gdt); this.punta.update(gdt); this.insonni.update(gdt); this.sapone.update(gdt); this.madre.update(gdt); this.ago.update(gdt); this.bacchetta.update(gdt); this.tempo.update(gdt); this.masks.update(gdt); this.cooking.update(gdt); this.flame.update(gdt); this.silence.update(gdt); this.duo.update(dt); this.mondi.update(gdt); this.fuochi.update(gdt);
    this.particles.update(gdt);
    // petals after ending
    if (this.petals && lv === this.overworld && rate(0.8, dt)) {
      const x = L.tree[0] + (Math.random() - 0.5) * 40, z = L.tree[1] + (Math.random() - 0.5) * 40;
      if (p.pos.distanceTo(new THREE.Vector3(x, p.pos.y, z)) < 70) this.particles.emit({ x, y: lv.terrain.heightAt(x, z) + 10 + Math.random() * 10, z, count: 1, velSpread: 0.5, vx: 0.8, vy: -0.6, color: '#ffc0d8', color2: '#ffe0ec', alpha: 1, alpha2: 0.6, size: 0.14, size1: 0.12, life: 8, drag: 0.3, gravity: 0.15, additive: false });
    }
    // eye adaptation: open up a little under the forest canopy and in the dungeon
    { const ow = lv === this.overworld; const tgt = (ow ? (lv.area === 'forest' && !lv.sky.isNight ? 1.28 : 1.0) : 1.12) * (this.settings.bright || 1);
      this.renderer.toneMappingExposure += (tgt - this.renderer.toneMappingExposure) * Math.min(1, dt * 1.2); }
    // camera
    this.camRig.update(dt, this, this.mode === 'play' || this.mode === 'flute' ? mouse : { dx: 0, dy: 0, wheel: 0 });
    // interaction prompt
    if (this.mode === 'play' && ['normal', 'charge', 'swim'].includes(p.state)) {
      const e = this.findInteractable();
      if (e || !p.hookAim) this.ui.prompt(e ? e.interact.label : this.tempo.hint, e || !this.tempo.hint ? undefined : this.rewKey); else this.ui.prompt(p.hookAim.enemy ? 'Tira a te' : 'Aggancia', this.hookKey);
    } else if (!this.citta.on && !this.discesa.on && !this.sospeso.on && !this.palazzo.on && !this.vicolo.on && !this.grotta.on && !this.torta.on && !this.timidi.on) this.ui.prompt(this.mode === 'play' && p.state === 'sail' ? p.seaHint : null);
    // NPC markers
    if (this.markers) for (const { e, m } of this.markers) {
      const show = this.mode === 'play' && !this.festa.on && lv.entities.includes(e) && e.marker(this);
      m.visible = !!show;
      if (show) {
        m.position.set(e.pos.x, e.pos.y + 2.35 + Math.sin(this.time * 3) * 0.1, e.pos.z); m.rotation.y += dt * 2;
        const k = Math.min(3.5, Math.max(1, this.camera.position.distanceTo(m.position) / 12)); m.scale.set(k, k * 1.6, k); // readable from afar
      }
    }
    // HUD
    this.ui.updateReticle(this.camera);
    this.ui.drawMinimap(lv, p);
    this.audio.ambienceTick(dt, lv.sky ? lv.sky.isNight : false, lv.area, !!lv.winter && lv.winter.k > 0.5);
    // click hint
    const needLock = this.mode === 'play' && !this.input.locked && !this.input.lockFailed && !this.gamepad.active;
    document.getElementById('clickhint').classList.toggle('hide', !needLock || performance.now() - this.input.lastLockLoss < 300);
    // contextual hints
    this.updateHints();
    this.updateTips();
    if (this.touch) this.touch.update();
  }
  glyphs() {
    const st = this.gamepad && this.gamepad.active ? this.gamepad.style : 'kb', k = (t, c = '') => `<kbd${c ? ` class="${c}"` : ''}>${t}</kbd>`;
    if (st === 'kb') {
      const L = (c) => this.input.label(c), mv = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(L);
      return { move: k(mv.every((x) => x.length === 1) ? mv.join('') : mv.join(' ')), run: k(L('ShiftLeft')), talk: k(L('KeyE')), atk: k('Clic sx'), shield: k('Clic dx'), lock: k(L('KeyQ')), roll: k(L('Space')), next: k(L('Tab')), shoot: k('Clic sx'), bow: k(L('KeyR')), gust: k(L('KeyG')), hook: k(L('KeyT')), flute: k(L('KeyF')), pause: k('Esc'), potion: k(L('KeyH')), spy: k(L('KeyC')), rew: k(L('KeyX')), left: k(L('KeyA')), right: k(L('KeyD')) };
    }
    const ps = st === 'ps', f = (x, p) => k(ps ? p : x, 'pb');
    return { left: k('L'), right: '', move: k('L'), run: k('L3'), talk: f('A', '✕'), atk: f('X', '□'), shield: k(ps ? 'R1' : 'RB'), lock: k(ps ? 'L1' : 'LB'), roll: f('B', '○'), next: k(this.save?.items?.gauntlet ? '◀' : '◀ ▶'), shoot: k(ps ? 'R2' : 'RT'), bow: f('Y', '△'), gust: k('▶'), hook: k('◀'), flute: k('▲'), pause: k(ps ? 'Options' : 'Start'), potion: k('▼'), spy: k('◀'), rew: k('R3') };
  }
  // {KeyF} in a text becomes the key the player bound to that action
  keyText(t) { return t.replace(/\{(Key[A-Z]|Digit\d|Space|ShiftLeft|Tab)\}/g, (m, c) => this.input.label(c)); }
  onInputStyle() {
    const K = this.glyphs(), strip = (h) => h.replace(/<[^>]+>/g, '');
    const set = (id, v) => { const b = document.querySelector('#' + id + ' b'); if (b) b.textContent = strip(v); };
    set('s-sword', K.atk); set('s-bow', K.bow); set('s-flute', K.flute); set('s-potion', K.potion);
    const pk = document.querySelector('#prompt kbd'); if (pk) pk.textContent = strip(K.talk); this.ui.talkKey = strip(K.talk); this.hookKey = strip(K.hook || 'T'); this.rewKey = strip(K.rew || 'X');
    this.hintT = -1; this.lastHint = null;
    if (this.ui.fluteRelabel) this.ui.fluteRelabel();
  }
  // the keys a tip names: keyboard, pad or the touch buttons by their label
  tipKeys() {
    if (!this.touch) return this.glyphs();
    const k = (t) => `<kbd>${t}</kbd>`;
    return { move: k('joystick'), run: k('joystick'), talk: k('Parla'), atk: k('Spada'), shield: k('Scudo'), lock: k('Mira'), roll: k('Capriola'), next: k('Mira'), shoot: k('Spada'), bow: k('Arco'), gust: k('Vento'), flute: k('Flauto'), pause: k('❚❚'), potion: k('Pozione'), left: '', right: '' };
  }
  // one-time tips at the moment they help: the first chase, the first time surrounded, low health with a
  // potion, the first hits taken, the first sight of each creature. A move the player already used is never explained.
  updateTips() {
    if (this.mode !== 'play' || this.time - (this.tipT || 0) < 0.25) return; this.tipT = this.time;
    this.story.trackMood();
    const S = this.save, F = S.flags, did = F.did || {}, T = F.tips || {}, p = this.player, lv = this.level, salta = lv.flat || lv.salto;
    if (!S.items.sword || p.state === 'dead') return;
    const K = this.tipKeys();
    let near = null, nd = 1e9, ring = 0;
    for (const e of lv.entities) {
      if (!e.enemy || !e.alive || e.targetable === false) continue;
      const d = e.pos.distanceTo(p.pos);
      if (d < 6 && e.state !== 'idle') ring++;
      if (e.state !== 'idle' && d < nd) { nd = d; near = e; }
      const id = e.bestiaryId;
      if (id && d < 13 && !T['beast:' + id] && !(S.bestiary && S.bestiary[id])) {
        const b = BEASTS.find((x) => x.id === id);
        if (b && !b.boss) { this.ui.tip('beast:' + id, `<small>Nuova creatura · nel bestiario</small><b>${b.name}</b> ${b.tip}`); return; }
      }
    }
    const H = this.hurtNote, fresh = H && this.time - H.t < 4;
    if (fresh && H.proj && !did.shield) this.ui.tip('shield', `Tieni premuto ${K.shield} per alzare lo <b>scudo</b>: para i colpi da davanti e rimanda indietro le sfere di fuoco.`, 7, () => !(this.save.flags.did || {}).shield);
    else if (fresh && !H.proj && !did.roll && !salta) this.ui.tip('roll', `Con ${K.roll} fai una <b>capriola</b>: per un attimo nessun colpo ti tocca.`, 7, () => !(this.save.flags.did || {}).roll);
    else if (near && nd < 8 && !did.lock && !p.lockTarget) this.ui.tip('lock', `Premi ${K.lock} per <b>agganciare</b> il nemico: Arin lo tiene di fronte e i colpi vanno a segno anche mentre ti muovi.`, 7, () => !(this.save.flags.did || {}).lock && !p.lockTarget);
    else if (ring >= 3 && !did.spin) this.ui.tip('spin', `Sei circondato: tieni premuto ${K.atk} e rilascia per il <b>fendente rotante</b>, che colpisce tutto attorno.`, 7, () => !(this.save.flags.did || {}).spin);
    else if (S.hp > 0 && S.hp <= 4 && S.potions > 0 && !did.potion) this.ui.tip('potion', `Salute bassa: premi ${K.potion} per bere la <b>pozione</b> e tornare in forze.`, 7, () => !(this.save.flags.did || {}).potion && S.hp > 0 && S.hp <= 6 && S.potions > 0);
  }
  // the corner hints only say what fits the moment: walking early on, the fight keys while a foe is close
  // (in the first half hour), the lock and bow keys while in use. Everything else is a one-time tip.
  updateHints() {
    if (this.time - (this.hintT || 0) < 0.5) return; this.hintT = this.time;
    const S = this.save, p = this.player, salta = this.level.flat || this.level.salto; const h = [];
    const K = this.glyphs();
    if (this.save.playTime < 240) h.push(`${K.move} muoviti · ${K.run} corri`, `${K.talk} parla / interagisci`);
    const foe = S.items.sword && S.playTime < 1800 && this.level.entities.some((e) => e.enemy && e.alive && e.state !== 'idle' && e.pos.distanceToSquared(p.pos) < 196);
    if (foe && !p.lockTarget) h.push(`${K.atk} spada · ${K.shield} scudo`, `${K.lock} aggancia · ${K.roll} ${salta ? 'salta' : 'capriola'}`);
    if (p.lockTarget) h.push(`${K.atk} spada · ${K.roll} ${salta ? 'salta' : 'capriola'}`, `${K.lock} sgancia · ${K.next} cambia bersaglio`);
    if (p.state === 'aim') h.push(`${K.shoot} scocca · ${K.bow} annulla`);
    if (this.officina.on) { h.length = 0; h.push(...this.officina.dritte()); } if (this.citta.on) { h.length = 0; h.push(...this.citta.dritte()); } if (this.discesa.on) { h.length = 0; h.push(...this.discesa.dritte()); } if (this.sospeso.on) { h.length = 0; h.push(...this.sospeso.dritte()); } if (this.palazzo.on) { h.length = 0; h.push(...this.palazzo.dritte()); } if (this.vicolo.on) { h.length = 0; h.push(...this.vicolo.dritte()); } if (this.grotta.on) { h.length = 0; h.push(...this.grotta.dritte()); } if (this.torta.on) { h.length = 0; h.push(...this.torta.dritte()); } if (this.timidi.on) { h.length = 0; h.push(...this.timidi.dritte()); } if (this.minuto.on) { h.length = 0; h.push(...this.minuto.dritte()); } if (this.flipper.on) { h.length = 0; h.push(...this.flipper.dritte()); } if (this.guardia.on) { h.length = 0; h.push(...this.guardia.dritte()); } if (this.cena.on) { h.length = 0; h.push(...this.cena.dritte()); } if (this.golf.on) { h.length = 0; h.push(...this.golf.dritte()); } if (this.tasca.on) { h.length = 0; h.push(...this.tasca.dritte()); } if (this.alba.on) { h.length = 0; h.push(...this.alba.dritte()); } if (this.seta.on) { h.length = 0; h.push(...this.seta.dritte()); } if (this.cuscini.on) { h.length = 0; h.push(...this.cuscini.dritte()); } if (this.traslochi.on || this.stormo.on || this.mazzo.on || this.fila.on || this.barchetta.on || this.gregge.on || this.crepe.on || this.corda.on || this.vespera.on || this.carillon.on || this.grinza.on || this.strappo.on || this.ponte.on || this.cortile.on || this.scacchi.on || this.drago.on || this.freccia.on || this.polvere.on) h.length = 0;
    if (this.radio.on || this.clessidra.on) h.length = 0;
    const html = h.join('<br>');
    if (html !== this.lastHint) { this.ui.hint(html); this.lastHint = html; }
  }
}

function start() {
  const fail = (msg) => { window.__bootError = msg; const t = document.getElementById('loadtxt'); if (t) t.textContent = msg; const b = document.getElementById('loadbar'); if (b) b.style.background = '#c04050'; };
  let game;
  Object.assign(Game.prototype, homeDoor); try { game = new Game(); } catch (e) {
    console.error(e);
    fail('Impossibile avviare la grafica 3D: questo browser o questo dispositivo non mette a disposizione WebGL. Prova ad attivare l\'accelerazione hardware o ad aprire il gioco in Chrome, Edge o Firefox aggiornati.');
    return;
  }
  game.boot().catch((e) => { console.error(e); fail('Errore durante il caricamento: ' + e.message); });
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start();
