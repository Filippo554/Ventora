import { SMITH, YAW } from './forge.js';
import { MAGE_ON } from './features.js';
import * as THREE from 'three';
import { L } from '../world/terrain.js';
import { SONGS, wait } from './flute.js';
import { MEDALS, fmt } from './race.js';
import { DANCE_MEDALS } from './festa.js';
import { ICE_MEDALS, frostN } from './snow.js';
import { SKY_MEDALS, featherN } from './glide.js';
import { bellN } from './isles.js';
import { lettersFound, LETTER_N } from '../entities/letters.js';

// Non-player characters of Borgo di Ventora. Dialogue uses gender-neutral phrasing for the hero (Arin).
export const NPCS = [
  {
    id: 'orla', name: 'Maestra Orla', x: -12, z: 57, yaw: 0.2,
    rig: { model: 'Mage', recolor: { '1,0': '#ece8e0' }, show: ['2H_Staff'], scale: 0.78, iris: '#7a98c8', hair: ['orla', '#f4efe6'] },
    look: { skin: '#e8c0a0', hair: '#e8e4dc', hairStyle: 'bun', top: '#6a4a9a', bottom: '#4a3070', boots: '#3a2a20', belt: '#d8b040', dress: true, dressW: 1.1, scale: 0.95, eyes: '#4a6a8a' },
    talk: (npc) => npc.game.story.orla(npc),
    marker: (g) => (g.save.items.glider && g.save.flags.windDone && (!g.save.flags.skyQuest || (g.save.songs.whale && !g.save.flags.orlaWhale))) || (g.save.flags.tideDone && !g.save.flags.festa) || !g.save.flags.gotGear || (g.save.flags.bossDead && !g.save.flags.ending) || (g.save.flags.ending && !g.save.flags.ch2),
    extra: (npc) => { // staff
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.7, 6), new THREE.MeshStandardMaterial({ color: '#6a4a2a' })); s.position.y = -0.55; npc.H.arms[1].hand.add(s);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshStandardMaterial({ color: '#80e0ff', emissive: '#40a0ff', emissiveIntensity: 1.5 })); gem.position.y = 0.35; npc.H.arms[1].hand.add(gem);
      npc.pose = (n) => { n.H.arms[1].sh.rotation.set(-0.25, 0, -0.15); n.H.arms[1].el.rotation.x = -1.2; n.H.arms[0].sh.rotation.set(0.05, 0, 0.1); n.H.arms[0].el.rotation.x = -0.3; };
    },
  },
  {
    id: 'pia', name: 'Pia', x: 7.5, z: 41, yaw: -1.2,
    rig: { model: 'Rogue', recolor: { '0,1': '#f08a3a', '1,1': '#f6c860', '1,0': '#b85a20', '3,2': '#8a5a3a' }, scale: 0.56, idle: 'Idle_B', iris: '#4f9a4a', hair: ['pia', '#ee7a2c'] },
    look: { skin: '#f4d0b0', hair: '#c86a2a', hairStyle: 'pigtails', top: '#f08a3a', bottom: '#f08a3a', boots: '#7a4a2a', dress: true, scale: 0.72, eyes: '#3a7a3a' },
    talk: (npc) => npc.game.story.pia(npc),
    marker: (g) => { const F = g.save.flags; return g.album.marker() || (F.fireflyReward ? !!F.ending && (!F.snowQuest || (F.snowSeen && !F.manQuest) || F.snowman === 1) : g.save.fireflies >= 5); },
  },
  {
    id: 'bruno', name: 'Bruno', x: 15, z: 37.2, yaw: Math.PI + 0.5,
    rig: { model: 'Barbarian', hide: ['Barbarian_Hat', 'Barbarian_Cape'], recolor: { '6,0': '#e8e0d0', '2,1': '#7a9a5a' }, scale: 0.8, iris: '#6a4a2a', hair: ['bruno', '#b8a690'] },
    look: { skin: '#e0b090', hair: '#3a2a1a', hairStyle: 'short', beard: '#3a2a1a', top: '#7a9a5a', bottom: '#5a4a3a', apron: '#e8e0d0', belly: 1.35, scale: 1.05 },
    talk: (npc) => npc.game.story.shop(npc),
    label: 'Compra',
  },
  {
    id: 'tomas', name: 'Tomas', x: 4.2, z: 6.5, yaw: Math.PI,
    rig: { model: 'Knight', show: ['1H_Sword', 'Round_Shield'], recolor: { '0,1': '#9a2a2a' }, scale: 0.82, idle: 'Idle_Combat', iris: '#3f7ac0' },
    look: { skin: '#d8a880', hair: '#2a1a10', top: '#8a2a2a', bottom: '#4a4a52', boots: '#2a2a2a', armor: '#9aa0a8', hat: 'helmet', scale: 1.08 },
    talk: (npc) => npc.game.story.tomas(npc),
    extra: (npc) => { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), new THREE.MeshStandardMaterial({ color: '#5a3a22' })); sp.rotation.x = Math.PI / 2; sp.position.z = 0.3; npc.H.arms[0].hand.add(sp); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), new THREE.MeshStandardMaterial({ color: '#c0c8d0', metalness: 0.8, roughness: 0.3 })); tip.rotation.x = Math.PI / 2; tip.position.z = 1.6; npc.H.arms[0].hand.add(tip); npc.pose = (n) => { n.H.arms[0].sh.rotation.set(-0.3, 0, 0.1); n.H.arms[0].el.rotation.x = -1.2; n.H.arms[0].hand.rotation.x = -1.3; n.H.arms[1].sh.rotation.set(0, 0, -0.1); n.H.arms[1].el.rotation.x = -0.2; }; },
  },
  {
    id: 'lena', name: 'Lena', x: -6, z: 30, speed: 1.3,
    rig: { model: 'Rogue', recolor: { '0,1': '#3a8a8a', '1,1': '#2a5a6a', '1,0': '#2a1a14', '3,2': '#4a5a6a' }, scale: 0.76, hide: ['Rogue_Cape'], iris: '#8a5ab0', hair: ['lena', '#4a2c22'] },
    path: [[-6, 30], [-8, 46], [6, 50], [9, 30]],
    look: { skin: '#c89070', hair: '#1a1a1a', hairStyle: 'long', top: '#3a8a8a', bottom: '#2a5a6a', dress: true, scale: 0.98, eyes: '#3a2a1a' },
    talk: (npc) => npc.game.story.lena(npc),
    // from chapter two she has lost her letters to the wind; the marker comes back when all four are found
    marker: (g) => { const F = g.save.flags; return !!F.ch2 && (!F.lenaQuest || (!F.lenaDone && lettersFound(F) >= LETTER_N)); },
  },
  {
    id: 'brando', name: 'Brando', x: SMITH[0], z: SMITH[1], yaw: YAW,
    rig: { model: 'Barbarian', hide: ['Barbarian_Hat', 'Barbarian_Cape'], recolor: { '6,0': '#5a4032', '2,1': '#7a3228', '1,0': '#4a2a1c', '7,0': '#3a2a22' }, iris: '#b0702a', hair: ['brando', '#6a3c22'], scale: 0.86, show: ['1H_Axe'] },
    look: { skin: '#c98f6a', hair: '#4a2a1c', hairStyle: 'short', beard: '#4a2a1c', top: '#7a3228', bottom: '#3a2a22', apron: '#5a4032', belly: 1.2, scale: 1.1 },
    talk: (npc) => npc.game.forge.talk(npc), marker: (g) => g.forge.marker(),
  },
  {
    id: 'gino', name: 'Gino', x: -38, z: 56, yaw: 1.2,
    rig: { model: 'Barbarian', hide: ['Barbarian_Hat'], recolor: { '1,0': '#a8a8a8', '6,0': '#b8a060', '2,1': '#5a5a7a', '7,0': '#8a6a3a' }, iris: '#5a8a8a', hair: ['gino', '#c4c2bc'], scale: 0.78, idle: 'Idle_B' },
    look: { skin: '#e8b890', hair: '#8a8a8a', hairStyle: 'short', top: '#b8a060', bottom: '#5a5a7a', hat: 'straw', beard: '#9a9a9a' },
    talk: (npc) => npc.game.story.gino(npc),
    // the hens' errand starts outside chapter 2 (Gino has other worries then), but the hens can be handed in any time
    marker: (g) => { const S = g.save, F = S.flags, busy = F.ch2 && !F.windDone;
      if (F.windDone && F.ginoDone && (!S.items.glider || (!F.skyCloak && featherN(F) === 12))) return true;
      return (F.ch2 && !S.songs.breeze) || (S.items.windHeart && !F.windDone) || (F.gotGear && ((!F.ginoQuest && !busy) || (F.ginoQuest && !F.ginoDone && [0, 1, 2, 3, 4].every((i) => F['chick' + i])))); },
  },
  {
    id: 'marta', name: 'Marta', x: 74.6, z: 31.0, yaw: 1.6,
    rig: { model: 'Rogue_Hooded', recolor: { '0,1': '#4a6a9a', '1,1': '#c8a860', '3,2': '#3a3a5a' }, iris: '#3a8a9a', scale: 0.76 },
    look: { skin: '#d8a078', hair: '#5a3a2a', hairStyle: 'bun', top: '#4a6a9a', bottom: '#3a3a5a', boots: '#3a2a20', hat: 'straw' },
    talk: (npc) => npc.game.story.marta(npc),
    marker: (g) => g.save.flags.gotGear && !g.save.flags.martaMet,
    extra: (npc) => { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 2.6, 5), new THREE.MeshStandardMaterial({ color: '#7a5a3a' })); rod.rotation.x = Math.PI / 2 - 0.6; rod.position.z = 1.0; npc.H.arms[0].hand.add(rod); npc.pose = (n) => { n.H.arms[0].sh.rotation.set(-0.8, 0.3, 0); n.H.arms[0].el.rotation.x = -0.6; n.H.arms[1].sh.rotation.set(-0.8, -0.3, 0); n.H.arms[1].el.rotation.x = -0.8; }; },
  },
  {
    id: 'corrado', name: 'Corrado', x: L.light[0] + 6.2, z: L.light[1] - 1.6, yaw: 1.3,
    rig: { model: 'Barbarian', hide: ['Barbarian_Hat', 'Barbarian_Cape'], recolor: { '1,0': '#eeeae0', '6,0': '#2f4f74', '2,1': '#d8d2c4', '7,0': '#5a3a24' }, iris: '#4a90b8', hair: ['corrado', '#f6f2ea'], scale: 0.8, idle: 'Idle_B' },
    look: { skin: '#d8a078', hair: '#eeeae0', hairStyle: 'short', top: '#2f4f74', bottom: '#d8d2c4', beard: '#eeeae0' },
    talk: (npc) => npc.game.story.corrado(npc),
    marker: (g) => { const S = g.save, F = S.flags; return F.gotGear && (!F.lightQuest || !!S.items.lens || (F.lightDone && F.windDone && !F.tideQuest) || !!S.items.tidePearl || g.sea.marker()); },
  },
];

const SHOP = [
  { id: 'arrows', name: 'Frecce ×10', price: 20, need: 'bow' },
  { id: 'potion', name: 'Pozione rossa', price: 40 },
  { id: 'gemBag', name: 'Borsa grande (+20 frecce)', price: 120, need: 'bow', once: 'bigQuiver' },
  // new goods arrive with the story; each is bought once and kept among the items
  { id: 'belt', name: 'Cintura da viaggio (2 pozioni)', price: 100, item: true, after: 'bossDead' },
  { id: 'lure', name: 'Esca dorata (pesca)', price: 30, item: true, after: 'martaMet' },
  { id: 'map', name: 'Mappa del cercatore', price: 150, item: true, after: 'windDone' },
  { id: 'seme_fragola', name: 'Semi di fragola', price: 20, item: true, after: 'ortoOn' }, { id: 'seme_pomodoro', name: 'Semi di pomodoro', price: 25, item: true, after: 'ortoOn' }, { id: 'seme_girasole', name: 'Semi di girasole', price: 30, item: true, after: 'ortoOn' }, { id: 'seme_cavolo', name: 'Semi di cavolo', price: 30, item: true, after: 'ortoOn' },
];

// What a villager says first when it rains, after the rain (a rainbow) or at night: one line per mood,
// once per spell of that weather or night (save.flags.mood.seen, cleared when the mood changes).
// Written as static literals so that the voice tools find them.
function moodLine(who, m) {
  if (who === 'pia') return { s: 'Pia', t: m === 'autumn' ? 'Ho fatto un mucchio di foglie grande come me! Poi ci sono saltata dentro. Poi un altro mucchio.'
    : m === 'spring' ? 'Guarda, nevica rosa! E questa non è nemmeno fredda!'
    : m === 'snow' ? 'Se tiri fuori la lingua, la neve ti cade dentro! Sa di... niente. Però è freddissima!'
    : m === 'rain' ? 'Piove! Quando piove le lucciole si nascondono sotto le foglie. E io sotto la tettoia, guarda!'
    : m === 'rainbow' ? 'Un arcobaleno! La nonna dice che dove tocca terra il vento lascia un regalo. Corri a vedere!'
      : 'La mamma dice che di notte dovrei dormire... ma le lucciole dorate si vedono solo adesso!' };
  if (who === 'bruno') return { s: 'Bruno', t: m === 'autumn' ? 'Le foglie mi entrano in bottega senza comprare niente. Io spazzo, il vento ride.'
    : m === 'spring' ? 'Con tutti questi fiori starnutisco dalla mattina alla sera. Però che belli, eh? Etciù!'
    : m === 'snow' ? 'Neve! E io che ho in magazzino solo cappelli di paglia. Ti serve una pozione, almeno? Scalda le mani.'
    : m === 'rain' ? 'Con questa pioggia la bottega si riempie di gente che non compra niente. Tu almeno qualcosa la prendi, vero?'
    : m === 'rainbow' ? 'Hai visto l\'arcobaleno? Mia nonna diceva che porta fortuna ai mercanti. Speriamo che avesse ragione!'
      : 'Sì, sì, la bottega è aperta anche di notte. Il sonno non paga le frecce!' };
  if (who === 'lena') return { s: 'Lena', t: m === 'autumn' ? 'Ho trovato una foglia tra le lettere. L\'ho consegnata lo stesso: è piaciuta molto.'
    : m === 'spring' ? 'Oggi la borsa profuma. Hanno scritto tutti a qualcuno: è la primavera, dico io.'
    : m === 'snow' ? 'Oggi consegno la posta seguendo le mie orme di ieri. Almeno non mi perdo!'
    : m === 'rain' ? 'Che acquazzone! E io che avevo steso il bucato proprio stamattina... vabbè, si lava due volte.'
    : m === 'rainbow' ? 'Guarda che colori! Da bambini correvamo tutti a cercarne la fine, giù verso il lago.'
      : 'Di notte il borgo è così tranquillo... ma nei campi tieni gli occhi aperti: le ossa non dormono.' };
  if (who === 'gino') return { s: 'Gino', t: m === 'autumn' ? 'Rosso di bosco, funghi nel cesto, diceva mio padre. Va\' nella selva, adesso ne spuntano il doppio!'
    : m === 'spring' ? 'Con quest\'aria le galline fanno due uova al giorno e si danno pure delle arie.'
    : m === 'snow' ? 'Sotto la neve, pane, diceva mio padre. Le galline invece dicono altro, e non si può ripetere.'
    : m === 'rain' ? 'Pioggia sul grano, pane sul tavolo, diceva mio padre. Speriamo che avesse ragione!'
    : m === 'rainbow' ? 'Un arcobaleno! Mio padre diceva che il giorno dopo porta sempre il vento buono.'
      : 'Di notte la valle è così quieta che si sentono le pecore dall\'altra parte del ponte.' };
  if (who === 'marta') return { s: 'Marta', t: m === 'autumn' ? 'Il lago pieno di foglie sembra un tappeto. I pesci ci stanno sotto a chiacchierare.'
    : m === 'spring' ? 'I petali sull\'acqua ingannano le trote: credono che siano moscerini. Poverine.'
    : m === 'snow' ? 'Il lago è diventato un pavimento! Niente pesca, finché dura: anche i pesci hanno diritto a una dormita.'
    : m === 'rain' ? 'Con la pioggia i pesci abboccano più spesso: guarda come bolle il lago! Prendi la canna, presto.'
    : m === 'rainbow' ? 'Un arcobaleno sul Lago Specchio... il nonno giurava che proprio allora il Baffo d\'Argento sale a guardarlo.'
      : 'Di notte esce il luccio, il più furbo del lago. Se vuoi prenderlo, questo è il momento.' };
  return null;
}

// what the village says of the cold fires (chapter 4) and of the mountain awake
const EMBER_NEWS = {
  pia: [{ s: 'Pia', t: 'Ho soffiato sul camino, ma le fiamme mi hanno fatto venire i brividi. Il fuoco non dovrebbe essere freddo, vero?' }, { s: 'Pia', t: 'Hai visto il monte? Di notte sembra una torta con le candeline! Posso conoscere Favilla? Le presento le mie lucciole!' }, { s: 'Pia', t: 'Ho portato una coperta al piccolino bianco. Non ha detto niente, però ha chiuso gli occhi più forte. Vuol dire grazie, lo so.' }],
  gino: [{ s: 'Gino', t: 'Tre ore in forno, e il pane è uscito crudo e gelato. Crudo e gelato, Arin! In quarant\'anni non mi era mai successo.' }, { s: 'Gino', t: 'Il forno ruggisce come un leone! Stamattina ho sfornato tanto pane che le galline non sanno più da dove cominciare.' }, { s: 'Gino', t: 'Sai che faccio adesso, tra un sacco e l\'altro? Fermo le mani e ascolto le pale. Quarant\'anni di mulino, e non le avevo mai sentite davvero.' }],
  bruno: [{ s: 'Bruno', t: 'Vendo candele che non scaldano e lanterne che fanno i ghiaccioli. Non è proprio il mio periodo migliore.' }, { s: 'Bruno', t: 'Terme calde ai piedi del monte! Sai quanti asciugamani potrei vendere, laggiù?' }, { s: 'Bruno', t: 'Tre ore senza poter dire una parola, e ho venduto più del solito. Sto riflettendo sul significato di questa cosa.' }],
  marta: [{ s: 'Marta', t: 'Il falò sulla strada del lago fa una luce strana. E la scintilla che ci abita trema. Le scintille non dovrebbero tremare.' }, { s: 'Marta', t: 'Sono stata alle terme, sotto il monte. Un\'ora a mollo, e la schiena non mi fa più male. Meglio della pesca, ma non dirlo ai pesci.' }, { s: 'Marta', t: 'Io l\'ho sempre saputo, che il silenzio è una buona compagnia. Vado a pesca con lui da vent\'anni.' }],
  lena: [{ s: 'Lena', t: 'Ho le dita così gelate che ieri ho infilato due lettere nella stessa cassetta. Mi scaldo al falò, ma è come scaldarsi alla luna.' }, { s: 'Lena', t: 'Oggi ho consegnato la posta senza guanti! E ho visto una nuvoletta di vapore, laggiù: sono terme vere, Arin. Domani mi prendo un giorno di riposo.' }, { s: 'Lena', t: 'Le parole sono tornate tutte nelle lettere! Una, però, è rimasta bianca. L\'ho consegnata lo stesso, sotto l\'Albero Madre.' }],
  tomas: [{ s: 'Tomas', t: 'Le torce di guardia bruciano, ma le mani restano gelate. Se è colpa del Monte Brace, laggiù porta l\'arco: quello che non puoi toccare, puoi sempre colpirlo.' }, { s: 'Tomas', t: 'Ho sentito tremare la terra e ho impugnato la lancia. Poi ho visto il monte acceso, e l\'ho posata. Bel lavoro, Arin.' }, { s: 'Tomas', t: 'Un soldato conosce due silenzi: quello prima della battaglia, e quello dopo. Tu ce ne hai fatto trovare un terzo, Arin. È il migliore.' }],
  corrado: [{ s: 'Corrado', t: 'La lampada del faro fa luce, ma il vetro è coperto di brina. Da dentro! Mio nonno non ha mai scritto niente del genere.' }, { s: 'Corrado', t: 'Adesso le barche hanno due fari: il mio, e il monte. Il mio, però, resta il più elegante.' }, { s: 'Corrado', t: 'Stanotte ho posato il cannocchiale e ho ascoltato le onde. Tra un\'onda e l\'altra c\'è un respiro. Mio nonno, questo, l\'aveva scritto.' }],
};

// what they say of the sea: once the west is open, once the bell is back, once Marena is lit again
const SEA_NEWS = {
  pia: [{ s: 'Pia', t: 'Hai una barca vera? Con la vela e tutto? Io mi alleno nella tinozza. Ho già affondato due volte!' }, { s: 'Pia', t: 'Un polpo con il secchio in testa! Lo sto disegnando. Mi manca il viola, però. Dici che Ottone sarebbe contento anche verde?' }, { s: 'Pia', t: 'C\'è un borgo sotto il mare? Con le finestre accese? Allora stasera lascio accesa anche la mia. Così si salutano.' }],
  gino: [{ s: 'Gino', t: 'Dicono che sull\'isola dei gabbiani tiri un vento da far girare tre mulini. Tre! Io faccio già fatica con uno.' }, { s: 'Gino', t: 'Corrado suona quella campana ogni sera, e le galline adesso vanno a dormire da sole. Quarant\'anni che ci provo io!' }, { s: 'Gino', t: 'Una casa con il tetto rosso e il forno accanto alla porta, laggiù? Arin... è uguale alla mia. Mio nonno diceva sempre: il pane, lo abbiamo portato in barca.' }],
  bruno: [{ s: 'Bruno', t: 'Il mare di Ponente aperto! Sto già ordinando reti, corde e pastiglie per il mal di mare. Quelle le provo prima io.' }, { s: 'Bruno', t: 'Ho sentito che un polpo ha un secchio di rame del mio negozio. Gli dici che si può cambiare entro trenta giorni?' }, { s: 'Bruno', t: 'Perle, sul fondo del mare? E tu le raccogli così, nuotando? Io qui vendo carote, Arin. Carote.' }],
  marta: [{ s: 'Marta', t: 'Il mare è un lago che non sa dove fermarsi. Io resto qui, grazie. Però raccontami che pesci hai visto.' }, { s: 'Marta', t: 'Ottone, il Vecchio Polpo... mio padre lo agganciò una volta, sai? Fu Ottone a tirare dentro lui.' }, { s: 'Marta', t: 'Una tartaruga di duecento anni che ti parla. E tu l\'hai ascoltata. Brava gente, le tartarughe: mai una che abbia fretta.' }],
  lena: [{ s: 'Lena', t: 'Isole! Sai quante lettere non ho mai potuto consegnare, a ponente? Una dice soltanto: per chi abita dove finisce il mare.' }, { s: 'Lena', t: 'Il campanellino della mia borsa e la campana del molo fanno la stessa nota. L\'ho scoperto stamattina. Ho suonato per un\'ora.' }, { s: 'Lena', t: 'Nell\'archivio ho trovato una busta vecchissima, tutta macchiata di sale. L\'indirizzo dice: Marena, casa con la porta blu. Non è mai tornata indietro.' }],
  tomas: [{ s: 'Tomas', t: 'In mare lo scudo non serve a molto. Serve saper leggere le onde. E, in barca, non stare mai in piedi per farsi belli.' }, { s: 'Tomas', t: 'Un cannoncino a sughero contro un polpo gigante. Ho visto battaglie vinte con meno, e perse con molto di più.' }, { s: 'Tomas', t: 'Quella notte qualcuno è rimasto a suonare la campana fino all\'ultima barca. Non sappiamo il suo nome. A me, da soldato, basta sapere che c\'era.' }],
};

export class Story {
  constructor(game) { this.game = game; }
  get S() { return this.game.save; }
  get F() { return this.game.save.flags; }

  async intro() {
    const g = this.game, T = g.overworld.terrain, p = g.player, V = (x, y, z) => new THREE.Vector3(x, y, z);
    const h = (x, z) => T.heightAt(x, z);
    // the opening narration is told over the valley: the singing tree, the temple in thorns, then home
    const shots = [
      () => g.camRig.setCut(V(-34, h(-34, 18) + 20, 18), V(0, h(0, 92) + 14, 92), 3, { snap: true, drift: V(2.2, 0.15, 1.2), lookDrift: V(0.4, 0, 0) }),
      () => g.camRig.setCut(V(9, h(9, -113) + 12, -113), V(0, h(0, -146) + 6, -146), 3, { snap: true, drift: V(-0.6, -0.1, -1.4), lookDrift: V(0, 0.05, 0) }),
      () => { const s = Math.sin(p.yaw), c = Math.cos(p.yaw); g.camRig.setCut(V(p.pos.x + s * 9 - c * 3, p.pos.y + 4.5, p.pos.z + c * 9 + s * 3), V(p.pos.x, p.pos.y + 1.4, p.pos.z), 3, { snap: true, drift: V(-s * 1.1, -0.25, -c * 1.1) }); },
    ];
    await g.say([
      { s: '', t: 'Nella Valle di Ventora il vento portava canzoni. Ogni mattina l\'Albero Madre rispondeva con un fruscio di foglie.' },
      { s: '', t: 'Ma da quando il Custode del Tempio delle Radici è stato avvolto dai rovi, l\'Albero tace e le sue foglie ingrigiscono.' },
      { s: '', t: 'Questa mattina, Arin, la Maestra Orla ti ha fatto chiamare.' },
    ], { cinematic: true, onLine: (i) => shots[i] && shots[i]() });
    await g.ui.fade(true, 350);
    g.camRig.clearCut(); g.camRig.snapBehind(p); g.camRig.pitch = 0.3; g.camRig.pivot.set(p.pos.x, p.pos.y + 1.5, p.pos.z);
    await g.ui.fade(false, 600);
    if (g.mode === 'cutscene') { g.mode = 'play'; g.updateMusic(true); }
    g.ui.objective('Parla con la Maestra Orla nella casa dal tetto blu');
  }

  async orla(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (!F.gotGear) {
      await g.say([
        { s: 'Maestra Orla', t: 'Eccoti, Arin. Lo senti anche tu? Il vento non canta più tra le foglie dell\'Albero Madre.' },
        { s: 'Maestra Orla', t: 'Nel Tempio delle Radici, oltre la Selva Antica, dimora il Custode che protegge il Cuore della Selva. Qualcosa lo ha corrotto: ora è un groviglio di rovi e rabbia.' },
        { s: 'Maestra Orla', t: 'Qualcuno deve andare. E il vento, da giorni, sussurra il tuo nome.' },
        { s: 'Maestra Orla', t: 'Prendi queste. Appartenevano a chi difendeva la valle prima di te.' },
      ], { npc });
      await g.itemGetAsync('gear');
      await g.say([{ s: 'Maestra Orla', t: 'E questo è il Flauto del Vento. Le antiche porte della valle non si aprono con le chiavi, ma con le melodie.' }], { npc });
      await g.itemGetAsync('flute');
      await g.say([{ s: 'Maestra Orla', t: 'Ascolta con attenzione. Questo è il Canto del Risveglio. Poi suonalo tu, con i tasti da 1 a 5.' }], { npc });
      await g.teachSong('awake', 'Maestra Orla');
      F.gotGear = true;
      g.overworld.respawnEnemies(); g.attachMarkers(); // the two slimes on the path north appear now
      await g.say([
        { s: 'Maestra Orla', t: 'Perfetto. Il sigillo del tempio risponde a questo canto.' },
        { s: 'Maestra Orla', t: 'Va\' a nord, oltre il ponte e attraverso la Selva Antica. Tomas, al cancello, ti lascerà passare.' },
        { s: 'Maestra Orla', t: 'Un consiglio: con Q puoi fissare lo sguardo su un nemico. Così i tuoi colpi non andranno a vuoto.' },
      ], { npc });
      g.ui.objective('Raggiungi il Tempio delle Radici, a nord oltre la Selva Antica');
      g.saveGame();
      return;
    }
    if (F.tideDone && !F.festa) {
      await g.say([
        { s: 'Maestra Orla', t: 'Le radici, il vento, il mare. Tre respiri, e adesso vanno insieme. Lo senti, Arin? Non succedeva da quando ero bambina.' },
        { s: 'Maestra Orla', t: 'Allora, in notti così, il borgo accendeva le lanterne. Bruno ne ha trovate due casse in soffitta, e Pia non parla d\'altro da giorni.' },
      ], { npc });
      const r = await g.choose(['Accendiamole stasera!', 'Non ancora'], 'La Festa delle Lanterne');
      if (r !== 0) return g.say([{ s: 'Maestra Orla', t: 'Quando vuoi. Le lanterne hanno aspettato tanto, sanno aspettare ancora un poco.' }], { npc });
      return g.festa.open();
    }
    if (F.tideDone && F.festa === 2 && await this.orlaEmber(npc)) return;
    if (F.silQ && !F.silOn) return g.say([{ s: 'Maestra Orla', t: 'L\'Albero Madre ti aspetta, a sud del borgo. Va\' con il cuore aperto.' }], { npc });
    if (F.emberDone && await g.silence.quest(npc)) return;
    if (F.silDone) return g.say([{ s: 'Maestra Orla', t: 'Ogni sera vado a sedermi accanto a quel piccolino. Non ci diciamo niente. È la conversazione più bella della giornata.' }], { npc });
    if (F.windDone && S.items.glider && await this.orlaSky(npc)) return;
    if (F.windDone) return g.say([{ s: 'Maestra Orla', t: 'L\'Albero in fiore, il mulino che gira, la Signora della Tempesta in pace. La valle ha trovato in te la sua voce, Arin.' }], { npc });
    if (F.ending && !F.ch2) {
      await g.say([
        { s: 'Maestra Orla', t: 'Senti? Il vento canta di nuovo tra i rami. Grazie, Arin. La valle non lo dimenticherà.' },
        { s: 'Maestra Orla', t: 'Eppure... ascolta bene. Da est arriva un vento storto, che graffia invece di cantare.' },
        { s: 'Maestra Orla', t: 'Sulle Rupi del Vento sorge il Tempio dei Venti. Lì dimora Strix, la Signora della Tempesta, che custodisce il Cuore dei Venti.' },
        { s: 'Maestra Orla', t: 'Qualcosa l\'ha svegliata, e ora trattiene il vento buono tutto per sé. Persino il mulino di Gino si è fermato.' },
        { s: 'Maestra Orla', t: 'Il vecchio Gino conosce una melodia che il vento buono ascolta. Va\' da lui, al mulino a ovest del villaggio.' },
      ], { npc });
      F.ch2 = true; g.ui.objective('Parla con Gino, al mulino a ovest del villaggio'); g.saveGame();
      return;
    }
    if (F.ch2 && F.windBossDead) return g.say([{ s: 'Maestra Orla', t: 'Lo sento: il Cuore dei Venti è con te. Riportalo al mulino di Gino, e il vento buono tornerà a girare per la valle.' }], { npc });
    if (F.ch2) return g.say([{ s: 'Maestra Orla', t: S.items.gauntlet ? 'Il Guanto del Vento ti sta bene. Ricorda: Strix non teme le spade, ma il vento che sa colpire al momento giusto.' : 'Le Rupi del Vento sono a est, oltre il margine della Selva. Segui il sentiero che sale verso le scogliere.' }], { npc });
    if (F.ending) return g.say([{ s: 'Maestra Orla', t: 'Senti? Il vento canta di nuovo. Grazie, Arin. La valle non lo dimenticherà.' }], { npc });
    if (F.bossDead) return g.say([
      { s: 'Maestra Orla', t: 'Il Seme di Luce... Ce l\'hai fatta! Il Custode è libero.' },
      { s: 'Maestra Orla', t: 'Ora va\' dall\'Albero Madre, a sud del villaggio. Suona il Canto del Risveglio davanti alle sue radici.' },
    ], { npc });
    const tips = [
      'Il tempio è a nord, oltre la Selva Antica. Segui il sentiero di terra battuta.',
      'Tieni premuto il tasto sinistro del mouse per caricare il fendente rotante. Funziona anche contro i nemici con lo scudo.',
      'Se ti senti in pericolo, para con il tasto destro e rotola con la barra spaziatrice.',
      'Nelle Rovine del Sole, a ovest, c\'è una tavola di pietra con una melodia antica. Forse dovresti darle un\'occhiata.',
      'Certe pietre della valle ricordano una melodia: le sue note sono incise nella roccia. Suona loro il canto giusto, e ti mostreranno quello che custodiscono.',
    ];
    this.tipI = ((this.tipI ?? -1) + 1) % tips.length;
    return g.say([{ s: 'Maestra Orla', t: tips[this.tipI] }], { npc });
  }

  // the current mood of the valley, for the villagers' first words
  mood() {
    const g = this.game, ow = g.overworld;
    if (!ow || g.level !== ow) return null;
    if (ow.winter && ow.winter.k > 0.6) return 'snow';
    if (ow.weather && ow.weather.enabled !== false && ow.weather.rainbow > 0.25) return 'rainbow';
    if (ow.weather && ow.weather.enabled !== false && ow.weather.raining) return 'rain';
    if (ow.sky && ow.sky.isNight) return 'night';
    if (ow.seasons && ow.seasons.now) return ow.seasons.now;
    return null;
  }
  // called a few times a second: a new spell of weather or night lets everyone comment on it again
  trackMood() {
    const m = this.mood(), M = this.F.mood || (this.F.mood = { cur: null, seen: {} });
    if (m !== M.cur) { M.cur = m; M.seen = {}; }
  }
  // the news of the mountain, once each: while the fires go cold, and again when they are back
  async emberFirst(who, npc) {
    const F = this.F, when = F.silDone ? 2 : F.emberDone ? 1 : F.emberQuest ? 0 : -1; if (when < 0) return;
    const N = F.emberNews || (F.emberNews = {}), k = who + when; if (N[k]) return; N[k] = true;
    const l = EMBER_NEWS[who]; if (l && l[when]) await this.game.say([l[when]], { npc });
  }
  async seaFirst(who, npc) {
    const F = this.F, when = F.carillon ? 2 : F.secchio ? 1 : F.elioDone ? 0 : -1; if (when < 0) return;
    const N = F.seaNews || (F.seaNews = {}), k = who + when; if (N[k]) return; N[k] = true;
    const l = SEA_NEWS[who]; if (l && l[when]) await this.game.say([l[when]], { npc });
  }
  async moodFirst(who, npc) {
    await this.emberFirst(who, npc); await this.seaFirst(who, npc);
    const m = this.mood(); if (!m) return;
    const M = this.F.mood || (this.F.mood = { cur: m, seen: {} });
    if (M.cur !== m) { M.cur = m; M.seen = {}; }
    if (M.seen[who]) return;
    M.seen[who] = 1;
    const line = moodLine(who, m);
    if (line) await this.game.say([line], { npc });
  }
  async pia(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (F.ending && F.fireflyReward && await this.piaNeve(npc)) return;
    await this.moodFirst('pia', npc);
    if (F.fireflyReward && await g.album.pia(npc)) return;
    if (F.fireflyReward) {
      return g.say([{ s: 'Pia', t: F.windDone ? 'Dal mulino arriva profumo di focacce! Gino dice che col vento buono la pasta lievita meglio.'
        : F.ch2 ? 'Il mulino si è fermato e Gino è tristissimo. Tu lo aiuti, vero? Io ti aspetto qui con le mie lucciole.'
          : 'Le lucciole dorate dormono nel mio barattolo. Di notte fanno più luce di una lanterna!' }], { npc });
    }
    if (S.fireflies >= 5) {
      await g.say([{ s: 'Pia', t: 'Cinque! Le hai trovate tutte! Sono bellissime...' }, { s: 'Pia', t: 'Una promessa è una promessa. Ecco il mio tesoro: l\'ho trovato vicino all\'Albero Madre.' }], { npc });
      S.fireflies = 0; F.fireflyReward = true;
      await g.itemGetAsync('heartContainer');
      return;
    }
    if (!F.fireflyQuest) {
      F.fireflyQuest = true;
      return g.say([
        { s: 'Pia', t: 'Lo sai? Di notte, nella valle, volano cinque lucciole dorate. Brillano più delle stelle!' },
        { s: 'Pia', t: 'Me le porti? Se le trovi tutte e cinque ti do il mio tesoro segreto.' },
        { s: 'Pia', t: 'La nonna dice che una volta bastava una canzone per far arrivare la notte... chissà cosa voleva dire.' },
      ], { npc });
    }
    return g.say([{ s: 'Pia', t: S.fireflies ? `Finora hai trovato ${S.fireflies === 1 ? 'una lucciola dorata' : S.fireflies + ' lucciole dorate'} su 5. Si fanno vedere solo di notte!` : 'Non hai ancora trovato nessuna lucciola dorata. Si fanno vedere solo di notte!' }], { npc });
  }

  async shop(npc) {
    const g = this.game, S = this.S;
    await this.moodFirst('bruno', npc);
    await g.say([{ s: 'Bruno', t: this.F.windDone ? 'Ecco chi ha rimesso in moto il mulino! La bottega è tutta per te: cosa ti serve?'
      : this.F.ch2 ? 'Senza il mulino di Gino niente farina, e senza farina niente pane. Almeno le frecce non mancano! Cosa ti serve?'
        : 'Ti do il benvenuto alla bottega di Bruno! Merce fresca, prezzi onesti. Cosa ti serve?' }], { npc });
    // goods never seen on the counter are announced once, and marked in the list until bought
    const seen = this.F.shopSeen || (this.F.shopSeen = {});
    const fresh = SHOP.filter((i) => i.after && this.F[i.after] && !S.items[i.id] && !seen[i.id]);
    if (fresh.length) {
      await g.say([{ s: 'Bruno', t: 'Guarda qui: ho appena sistemato della merce nuova sul banco!' }], { npc });
      for (const i of fresh) seen[i.id] = 1;
    }
    for (;;) {
      const list = SHOP.filter((i) => (!i.once || !this.F[i.once]) && (!i.item || !S.items[i.id]) && (!i.after || this.F[i.after]));
      const opts = list.map((i) => `${i.after && !S.items[i.id] ? 'Novità! ' : ''}${i.name} — ${i.price} gemme`);
      opts.push('Niente, grazie');
      const c = await g.choose(opts, 'Bruno');
      if (c >= list.length || c < 0) { await g.say([{ s: 'Bruno', t: 'Torna quando vuoi!' }], { npc }); return; }
      const it = list[c];
      if (it.need && !S.items[it.need]) { g.audio.play('error'); await g.say([{ s: 'Bruno', t: 'Senza un arco, a cosa ti servirebbero?' }], { npc }); continue; }
      if (S.gems < it.price) { g.audio.play('error'); await g.say([{ s: 'Bruno', t: 'Mi dispiace, non hai abbastanza gemme.' }], { npc }); continue; }
      if (it.id === 'potion' && S.potions >= (S.maxPotions || 1)) { await g.say([{ s: 'Bruno', t: (S.maxPotions || 1) > 1 ? 'Hai già due pozioni: la cintura è piena!' : 'Hai già una pozione. Una boccetta alla volta!' }], { npc }); continue; }
      if (it.id === 'arrows' && S.arrows >= S.maxArrows) { await g.say([{ s: 'Bruno', t: 'La tua faretra è già piena!' }], { npc }); continue; }
      S.gems -= it.price; g.audio.play('buy');
      if (it.id === 'arrows') S.arrows = Math.min(S.maxArrows, S.arrows + 10);
      if (it.id === 'potion') S.potions = Math.min(S.maxPotions || 1, (S.potions || 0) + 1);
      if (it.id === 'gemBag') { this.F.bigQuiver = true; S.maxArrows += 20; }
      if (it.item) S.items[it.id] = true;
      if (it.id === 'belt') S.maxPotions = 2;
      g.ui.updateHud();
      if (it.id === 'belt') await g.say([{ s: 'Bruno', t: 'Una cintura con due tasche imbottite: adesso porti due pozioni alla volta. Comprane un\'altra, già che ci sei!' }], { npc });
      else if (it.id === 'lure') await g.say([{ s: 'Bruno', t: 'L\'esca dorata: i pesci grossi la vedono da lontano. Non dirlo a Marta, ma funziona meglio della sua!' }], { npc });
      else if (it.id === 'map') await g.say([{ s: 'Bruno', t: 'L\'ha disegnata un vecchio cercatore: segna i forzieri e i frammenti di cuore che la valle nasconde ancora. Guardala nel menu, alla voce Mappa.' }], { npc });
      else if (it.id.startsWith('seme_')) await g.say([{ s: 'Bruno', t: 'Semi freschi, garantiti! Terra, acqua e pazienza. La pazienza però non la vendo.' }], { npc });
      else await g.say([{ s: 'Bruno', t: 'Affare fatto! Grazie mille.' }], { npc });
    }
  }

  async tomas(npc) {
    const g = this.game; await this.emberFirst('tomas', npc);
    if (!this.F.gotGear) return g.say([{ s: 'Tomas', t: 'La Selva Antica è piena di creature di rovo. Senza un\'arma non ti lascio passare.' }, { s: 'Tomas', t: 'Parla prima con la Maestra Orla.' }], { npc });
    if (!this.F.templeOpen && !this.F.bossDead && !this.F.tomasDummy) { this.F.tomasDummy = true; return g.say([{ s: 'Tomas', t: 'Prima di entrare nella Selva, sfoga il braccio sui fantocci vicino al cartello del bivio. Loro almeno non si lamentano!' }], { npc }); }
    if (MAGE_ON && this.F.ch2 && !this.F.tomasMage) { this.F.tomasMage = true; return g.say([{ s: 'Tomas', t: 'Stanotte, verso le Rovine, ho visto uno scheletro con un bastone. Non si avvicina: ti scaglia contro sfere di fuoco viola.' }, { s: 'Tomas', t: 'Alza lo scudo quando la sfera parte. Tornerà indietro, dritta verso di lui!' }], { npc }); }
    // the shooting range, once Arin has a bow: Tomas offers a round first, the news come after
    if (this.S.items.bow) {
      if (!this.F.rangeIntro) { this.F.rangeIntro = true; await g.say([{ s: 'Tomas', t: 'Ehi, hai un arco! Ho piantato dei bersagli di paglia oltre il fiume, per allenare le guardie. Vuoi provare?' }], { npc }); }
      else await g.say([{ s: 'Tomas', t: 'Una gara al bersaglio? Dieci gemme, venti frecce e quarantacinque secondi. Il centro dorato vale di più!' }], { npc });
      if (await g.choose(['Gareggia (10 gemme)', 'Parliamo d\'altro'], 'Tomas') === 0) return this.rangeStart(npc);
    }
    if (this.F.ch2 && !this.F.windDone) return g.say([{ s: 'Tomas', t: 'Dalle Rupi del Vento scendono strane creature: sfere di vento con un occhio solo. Le frecce le prendono male, ma un colpo di vento le butta giù.' }], { npc });
    if (this.F.windDone) return g.say([{ s: 'Tomas', t: 'Le sfere di vento non scendono più dalle Rupi. Ma di notte, nei campi, gli scheletri si rialzano ancora: tieni lo scudo a portata di mano.' }], { npc });
    if (this.F.bossDead) return g.say([{ s: 'Tomas', t: 'Le creature della selva sono più tranquille da quando hai affrontato il tempio. Ottimo lavoro!' }], { npc });
    return g.say([{ s: 'Tomas', t: 'Buona fortuna, Arin. Che il vento ti accompagni.' }, { s: 'Tomas', t: 'Se trovi dei vasi, rompili: spesso contengono gemme o cuori.' }], { npc });
  }
  async rangeStart(npc) {
    const g = this.game, S = this.S;
    if (S.gems < 10) { g.audio.play('error'); return g.say([{ s: 'Tomas', t: 'Ti servono dieci gemme per la gara. Torna quando ne hai!' }], { npc }); }
    S.gems -= 10; g.ui.updateHud(); g.audio.play('buy');
    await g.say([{ s: 'Tomas', t: 'Resta dietro la staccionata e tira appena i bersagli si alzano. Pronti... via!' }], { npc });
    g.archery.start();
  }
  // the end of a round at the range: Tomas's verdict, the record and, once each, two prizes
  async rangeResult(r) {
    const g = this.game, S = this.S, F = this.F, npc = g.overworld && g.overworld.entities.find((e) => e.npc && e.name === 'Tomas');
    const best = F.rangeBest || 0, rec = r.points > best;
    if (rec) F.rangeBest = r.points;
    g.ui.toast(`Punteggio: ${r.points}${rec ? ' · nuovo record!' : ' · record ' + best}`, 4000);
    if (r.why === 'line') await g.say([{ s: 'Tomas', t: 'Ehi, la gara si fa dalla linea di tiro! La prossima volta resta dietro la staccionata.' }], { npc });
    if (r.points >= 30) await g.say([{ s: 'Tomas', t: 'Incredibile! Non ho mai visto nessuno tirare così. Nemmeno io ci riesco!' }], { npc });
    else if (r.points >= 20) await g.say([{ s: 'Tomas', t: 'Ottimo tiro! Pochi al villaggio fanno meglio di così.' }], { npc });
    else if (r.points >= 10) await g.say([{ s: 'Tomas', t: 'Niente male! Ancora un po\' di pratica e le frecce andranno dove vuoi tu.' }], { npc });
    else await g.say([{ s: 'Tomas', t: 'Il vento ti ha fatto qualche scherzo, eh? Ci vuole pratica.' }], { npc });
    if (r.points >= 15 && !F.range15) {
      F.range15 = true;
      await g.say([{ s: 'Tomas', t: 'Tieni, ecco il premio per la tua prima bella gara.' }], { npc });
      S.gems = Math.min(999, S.gems + 30); g.audio.play('gem', { pitch: 1.25 }); g.ui.gemPlus(30); g.ui.updateHud();
    }
    if (r.points >= 30 && !F.range30) {
      F.range30 = true;
      await g.say([{ s: 'Tomas', t: 'E questa è per te: la corda del mio arco da caccia. Con lei le frecce volano più veloci e più dritte!' }], { npc });
      await g.itemGetAsync('bowString');
    }
  }
  async lena(npc) {
    const g = this.game, F = this.F;
    await this.moodFirst('lena', npc);
    // chapter two: the wild wind has torn four letters out of her bag
    if (F.ch2 && !F.lenaQuest) {
      await g.say([
        { s: 'Lena', t: 'Arin, aiuto! Stamattina il vento impazzito mi ha strappato la borsa della posta e ha sparpagliato le lettere per tutta la valle!' },
        { s: 'Lena', t: 'Una è volata verso il mulino di Gino, una è finita sul grande albero a est del villaggio, una fino alle Rovine del Sole e l\'ultima... è caduta nel Lago Specchio, vicino al pontile di Marta!' },
        { s: 'Lena', t: 'Quelle rimaste impigliate in alto io non le raggiungo di certo. Con il tuo arco, forse... Me le riporti? Sono lettere importanti!' },
      ], { npc });
      F.lenaQuest = true; g.audio.play('tip'); g.ui.toast('Nuova missione: Le lettere di Lena');
      return;
    }
    if (F.lenaQuest && !F.lenaDone) {
      if (lettersFound(F) < LETTER_N) {
        return g.say([{ s: 'Lena', t: lettersFound(F) ? 'Ne hai già trovata qualcuna? Grazie, Arin! Le altre sono ancora là fuori: guarda bene anche in alto, tra i rami e sulle pietre.'
          : 'Ricordi? Una verso il mulino, una sul grande albero a est del villaggio, una alle Rovine del Sole e una nel Lago Specchio.' }], { npc });
      }
      await g.say([
        { s: 'Lena', t: 'Le mie lettere! Tutte e quattro, e nemmeno tanto bagnate... Quella del lago la metto ad asciugare al sole.' },
        { s: 'Lena', t: 'Tieni, prendi la mia borsa di scorta. È robusta e capiente: ci stanno un bel po\' di frecce in più. Una persona come te ne ha più bisogno di me!' },
      ], { npc });
      F.lenaDone = true;
      await g.itemGetAsync('postBag');
      return g.say([{ s: 'Lena', t: 'Adesso corro a consegnarle. La Maestra Orla aspetta la sua da una settimana!' }], { npc });
    }
    if (F.lenaDone && !F.lenaThanks) { F.lenaThanks = true; return g.say([{ s: 'Lena', t: 'Sai cosa c\'era nella lettera per Orla? La ricetta delle focacce di Gino. Ha riso per mezz\'ora!' }], { npc }); }
    if (F.ch2 && !F.windDone) return g.say([{ s: 'Lena', t: 'Il mulino di Gino si è fermato. Non era mai successo, nemmeno nelle notti di tempesta. Il pane di domani lo impastiamo con le mani!' }], { npc });
    if (F.windDone) return g.say([{ s: 'Lena', t: 'Hai sentito? Il mulino gira di nuovo! Stasera tutto il borgo festeggia con le focacce di Gino.' }], { npc });
    const lines = [
      'Il mulino di Gino non si è mai fermato, nemmeno nelle notti di tempesta.',
      'Dicono che i cespugli della valle nascondano gemme. Prova a tagliarli con la spada!',
      'Hai visto l\'Albero Madre? Una volta i suoi fiori coprivano tutto il villaggio di rosa.',
    ];
    this.lenaI = ((this.lenaI ?? -1) + 1) % lines.length;
    return g.say([{ s: 'Lena', t: lines[this.lenaI] }], { npc });
  }
  // ---------------------------------------------------------------- Nuvola, the wild mare
  async ginoMare(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (!F.horseQuest) {
      await g.say([
        { s: 'Gino', t: 'Senti, tu che ci sai fare con gli animali... nei prati qui a ovest pascola una cavalla bianca. Selvaggia come il vento.' },
        { s: 'Gino', t: 'La chiamo Nuvola. Nessuno è mai riuscito ad avvicinarla: se corri, scappa. Ma va matta per le mie carote!' },
        { s: 'Gino', t: 'Tieni, prendine tre. Vai piano, poi non muoverti più e lascia che sia lei a venire da te.' },
      ], { npc });
      F.horseQuest = true; S.carrots = 3; g.audio.play('tip'); g.ui.toast('Hai ricevuto 3 carote. Nuova missione: Nuvola'); g.saveGame(); return true;
    }
    if (F.horse && !S.songs.gallop) {
      await g.say([
        { s: 'Gino', t: 'Non ci credo... Nuvola ti ha lasciato salire in sella? Allora ti ha scelto lei, sai.' },
        { s: 'Gino', t: 'Mia madre chiamava i cavalli con una melodia. Ascolta il ritmo: sembrano zoccoli sul prato.' },
      ], { npc });
      await g.teachSong('gallop', 'Gino');
      await g.say([{ s: 'Gino', t: 'Suonala dove vuoi, all\'aperto, e lei ti troverà. E ogni tanto portale una carota da parte mia!' }], { npc });
      g.saveGame(); return true;
    }
    if (!F.horse && (S.carrots || 0) <= 0) { S.carrots = 3; await g.say([{ s: 'Gino', t: 'Finite le carote? Eccone altre tre. Con calma, mi raccomando: niente corse!' }], { npc }); return true; }
    return false;
  }
  // the race of the meadows: the sign by the start gate
  // the night of the party: everybody has something else to say
  festaTalk(npc) {
    const T = { 'Maestra Orla': 'Guarda che luci. Da bambina credevo che le stelle fossero lanterne partite tanto tempo fa. Forse avevo ragione.', Pia: 'Ho contato le lanterne: sono più di ottanta! E una la porto a dormire con me. Non dirlo a Bruno.', Bruno: 'Stasera niente conti e niente bottega. Mangia, balla, e se ti cade qualcosa ci pensa Pia.', Tomas: 'Il cancello può restare aperto, per una notte. Se qualcuno te lo chiede, io non ho mai ballato.', Lena: 'Ho portato gli inviti fino alla costa, di corsa! E adesso le gambe vogliono ballare da sole.', Gino: 'Le galline dormono, Nuvola bruca, il mulino gira. E io, dopo vent\'anni, ho rimesso le scarpe buone.', Marta: 'Dal lago si vedevano le luci riflesse nell\'acqua. Per una sera i pesci possono stare tranquilli.', Corrado: 'Ho lasciato il faro acceso e sono sceso a piedi. Laggiù, in mare, stanotte ci invidiano tutti.' };
    return this.game.say([{ s: npc.name, t: T[npc.name] || 'Che bella serata!' }], { npc });
  }
  async danceOffer() {
    const g = this.game, S = this.S, b = S.danceBest, r = await g.choose([b ? `Balla! (migliore ${Math.round(b * 100)}%)` : 'Balla!', 'Come si balla?', 'Un\'altra volta'], 'Il Ballo della Valle');
    if (r === 1) { await g.say([{ s: '', t: 'Le frecce scendono a tempo con la musica. Quando una freccia arriva sulla sua sagoma, premi la direzione giusta: ' + (g.gamepad?.active ? 'la croce direzionale o i quattro tasti.' : 'A, S, W, D oppure le frecce della tastiera.') }, { s: '', t: `Più preciso è il passo, più punti prendi. Bronzo ${DANCE_MEDALS[1] * 100}%, argento ${DANCE_MEDALS[2] * 100}%, oro ${DANCE_MEDALS[3] * 100}%.` }]); return this.danceOffer(); }
    if (r === 0) { await g.ui.fade(true, 260); g.festa.start(); await g.ui.fade(false, 260); }
  }
  // ---------------------------------------------------------------- the glider
  async ginoSky(npc) {
    const g = this.game, F = this.F, S = this.S, n = featherN(F);
    if (!S.items.glider) {
      await g.say([
        { s: 'Gino', t: 'Arin, guarda in su! Da quando il vento buono è tornato, l\'aria calda sale a colonne in tutta la valle. Le galline non osano avvicinarsi.' },
        { s: 'Gino', t: 'E io ho pensato: con una vecchia pala del mulino, due stecche e un po\' di coraggio... si vola!' },
        { s: 'Gino', t: 'Le stecche ce le ho messe io. Il coraggio, se permetti, ce lo metti tu.' },
      ], { npc });
      await g.itemGetAsync('glider');
      await g.say([
        { s: 'Gino', t: 'C\'è una corrente proprio qui, accanto al mulino. Entraci, apri la vela e lasciati portare.' },
        { s: 'Gino', t: 'Ah, un\'altra cosa. Quando Strix si è calmata, ha perso dodici piume d\'oro. Sono rimaste lassù, appese al vento. Se le trovi tutte, ti cucio qualcosa di speciale.' },
      ], { npc });
      g.ui.objective('Entra nella colonna d\'aria accanto al mulino e spicca il volo'); g.saveGame(); return true;
    }
    if (n === 12 && !F.skyCloak) {
      await g.say([{ s: 'Gino', t: 'Dodici piume! Tutte e dodici! Fammi prendere ago e filo, e non sbirciare.' }], { npc });
      await g.ui.fade(true, 350); await wait(700); F.skyCloak = true; const D = S.dream || (S.dream = {}); D.best = D.best || {}; D.cloaks = D.cloaks || {}; D.cloaks.strix = true; D.cloak = 'strix'; g.player.setCloak('strix'); await g.ui.fade(false, 350); g.audio.play('heartContainer');
      await g.say([{ s: '', t: 'Hai ricevuto il Manto di Strix!\nLa vela plana più a lungo. Puoi cambiare mantello dall\'inventario.' }, { s: 'Gino', t: 'Con quello addosso resti in aria anche solo pensandoci. Ma guarda dove atterri, eh!' }], { npc }); g.ui.objective('La valle dorme serena. Esplora in libertà'); g.saveGame(); return true;
    }
    if (!F.flown) { await g.say([{ s: 'Gino', t: 'La corrente è quella colonna di luce accanto al mulino. Ci entri, apri la vela, e su!' }], { npc }); return true; }
    if ((this.skyI = (this.skyI || 0) + 1) % 2) { await g.say([F.skyCloak ? { s: 'Gino', t: 'Ieri ho provato la vela anch\'io. Tre metri! Poi il fienile. Però che tre metri!' } : { s: 'Gino', t: n ? 'Già qualche piuma? Bene! Guarda dal cannocchiale, se le altre si nascondono: luccicano anche da lontano.' : 'Le piume d\'oro stanno sopra le cose alte: il mulino, il faro, l\'Albero Madre. Prova da lì.' }], { npc }); return true; }
    return false;
  }
  async skyOffer() {
    const g = this.game, S = this.S;
    const pick = await g.choose([S.skyBest ? `Vola! (record ${S.skyBest.toFixed(1).replace('.', ',')} s)` : 'Vola!', 'Medaglie', 'Un\'altra volta'], 'Giro del cielo');
    if (pick === 1) return g.say([{ s: '', t: `Oro: ${SKY_MEDALS[3]} secondi. Argento: ${SKY_MEDALS[2]}. Bronzo: ${SKY_MEDALS[1]}.\nIn picchiata si prende velocità, e la velocità ti riporta su. Le colonne d'aria fanno il resto.` }]);
    if (pick === 0) { await g.ui.fade(true, 260); g.sky.start(); await g.ui.fade(false, 260); }
  }
  async skyResult(t) {
    const g = this.game, S = this.S, F = this.F, medal = t <= SKY_MEDALS[3] ? 3 : t <= SKY_MEDALS[2] ? 2 : t <= SKY_MEDALS[1] ? 1 : 0, rec = !S.skyBest || t < S.skyBest, won = F.skyMedal || 0; if (rec) S.skyBest = +t.toFixed(2);
    if (medal > won) F.skyMedal = medal; g.audio.play(medal ? 'fanfare' : 'smallItem'); g.ui.toast(`${t.toFixed(1).replace('.', ',')} secondi${medal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][medal] : ''}${rec ? ' · nuovo record!' : ''}`, 4200);
    if (medal > won) { const n = [0, 30, 60, 120][medal]; S.gems = Math.min(999, S.gems + n); g.ui.gemPlus(n); g.ui.updateHud(); } g.saveGame();
  }
  // ---------------------------------------------------------------- the islands in the sky
  // chapter 4: the fires of the valley are going out
  async orlaEmber(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (F.emberDone) {
      if (F.orlaEmberEnd) return false; F.orlaEmberEnd = true;
      await g.say([
        { s: 'Maestra Orla', t: 'Vieni, siediti. Senti che tepore? Stamattina il camino si è acceso al primo colpo, come se non aspettasse altro.' },
        { s: 'Maestra Orla', t: 'Radici, vento, mare, fuoco. Mia nonna diceva che la valle è una casa con quattro stanze. Tu le hai aperte tutte, Arin.' },
      ], { npc }); g.saveGame(); return true;
    }
    if (!F.emberQuest) {
      await g.say([
        { s: 'Maestra Orla', t: 'Avvicinati, Arin, ma tieni il mantello. Da qualche notte il fuoco nel mio camino non scalda più. Brucia, eppure è freddo.' },
        { s: 'Maestra Orla', t: 'Tutti i fuochi della valle sono figli del Monte Brace. Là sotto vive Brontea, la testuggine che porta sul dorso la fornace del mondo.' },
        { s: 'Maestra Orla', t: 'Se la sua fornace si è spenta, un camino dopo l\'altro si spegnerà anche il nostro. Prima dell\'inverno saremo tutti al buio.' },
        { s: 'Maestra Orla', t: 'Marta dice che nel falò sulla strada del lago c\'è una scintilla che si muove da sola. E che, quando si avvicina qualcuno, si nasconde. Va\' a vedere, con passo leggero.' },
      ], { npc });
      F.emberQuest = true; g.ui.objective('Cerca la scintilla nel falò sulla strada del lago, a est del borgo'); g.attachMarkers(); g.saveGame(); return true;
    }
    this.emberTurn = !this.emberTurn; if (!this.emberTurn) return false;
    await g.say(S.items.emberHeart ? [{ s: 'Maestra Orla', t: 'Quello che porti con te lo sento fin da qui. Riportalo alla montagna: c\'è una conca di bronzo, davanti al portale.' }]
      : S.items.favilla ? [{ s: 'Maestra Orla', t: 'Una figlia della montagna! Tienila vicina ai fuochi, che è piccina. Il Monte Brace è a sud-est: il sentiero parte dalla strada del lago.' }]
        : [{ s: 'Maestra Orla', t: 'Il falò è lungo la strada che porta al lago. Se vedi una scintilla con gli occhi, non spaventarla.' }], { npc }); return true;
  }
  // the last spark of the mountain, shivering in a camp fire
  async favilla() {
    const g = this.game;
    await g.say([
      { s: '', t: 'Tra le braci c\'è una fiammella che trema. Ha due occhi piccoli e lucidi, e ti fissa trattenendo il respiro.' },
      { s: '', t: 'Allunghi una mano. Lei annusa il calore delle tue dita, ci pensa un momento, e ci salta sopra.' },
    ]);
    await g.itemGetAsync('favilla');
    await g.say([{ s: '', t: 'La fiammella si volta verso sud-est, dove la cima del Monte Brace è nera contro il cielo. Poi si stringe alla tua spalla. Vuole tornare a casa.' }]);
    g.ui.objective('Porta Favilla al portale del Monte Brace, a sud-est, e accendi i due bracieri'); g.saveGame();
  }
  async orlaSky(npc) {
    const g = this.game, F = this.F, S = this.S, n = bellN(F);
    if (S.songs.whale) {
      if (F.orlaWhale) return false; F.orlaWhale = true;
      await g.say([
        { s: 'Maestra Orla', t: 'L\'ho sentita, Arin. Ero sulla porta, e ho sentito la sua voce sopra i tetti. Come quando ero bambina.' },
        { s: 'Maestra Orla', t: 'Credevo di averla sognata. Grazie. Certe cose, alla mia età, è bello sapere che sono vere.' },
      ], { npc }); g.saveGame(); return true;
    }
    if (!F.skyQuest) {
      await g.say([
        { s: 'Maestra Orla', t: 'Dunque Gino ha rimesso le ali a qualcuno. Allora posso raccontarti di quelle isole lassù.' },
        { s: 'Maestra Orla', t: 'Ci viveva il popolo delle nuvole. Avevano quattro campane, e quando suonavano insieme arrivava Zefira, la balena del cielo.' },
        { s: 'Maestra Orla', t: 'Poi le campane hanno taciuto. Lei le ha aspettate a lungo, girando in tondo. Un giorno non è più tornata.' },
        { s: 'Maestra Orla', t: 'Sulla riva a ovest del mulino c\'è una girandola di pietra. Il popolo delle nuvole la faceva girare con la Brezza, per salire a casa.' },
      ], { npc });
      F.skyQuest = true; g.isles.objective(); g.saveGame(); return true;
    }
    await g.say([{ s: 'Maestra Orla', t: !F.skyOpen ? 'La girandola di pietra è a ovest del mulino, vicino al fiume. Suonale il Canto della Brezza, e tieni pronta la vela.' : n < 4 ? 'Quattro campane, su quattro isole. Una chiede la spada, una il coraggio, una l\'arco. E una soltanto il vento.' : 'Le ho sentite, tutte e quattro! Sali al santuario, sull\'isola più alta. L\'altare si ricorderà il resto.' }], { npc }); return true;
  }
  // ---------------------------------------------------------------- the first snow
  async piaNeve(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (!F.snowQuest) {
      F.snowQuest = true;
      await g.say([
        { s: 'Pia', t: 'Ti dico un segreto? La nonna, da piccola, ha visto la neve. Qui, nella valle!' },
        { s: 'Pia', t: 'Arrivava con una canzone. Ma adesso nessuno se la ricorda più tutta intera.' },
        { s: 'Pia', t: 'Se la ricordano solo tre bucaneve di ghiaccio. Uno è vicino al tempio della selva, uno alle Rupi del Vento, uno sulla riva lontana del lago.' },
        { s: 'Pia', t: 'Se li ascolti tutti e tre, hai la canzone! Dai, ti prego: io la neve non l\'ho vista mai.' },
      ], { npc });
      g.ui.objective('Ascolta i tre bucaneve di ghiaccio'); g.saveGame(); return true;
    }
    if (!S.songs.snow) { await g.say([frostN(F) ? { s: 'Pia', t: 'Hai già qualche nota? Fammela sentire! No, anzi, aspetta: prima trovale tutte.' } : { s: 'Pia', t: 'I bucaneve di ghiaccio cantano piano piano. Se ti avvicini, li senti prima di vederli.' }], { npc }); return true; }
    if (!F.snowSeen) { await g.say([{ s: 'Pia', t: 'La sai tutta? Allora suonala! Qui, adesso, sotto il cielo!' }], { npc }); return true; }
    if (F.snowman === 1) { await this.snowmanDone(); return true; }
    if (F.snowman) {
      if (!F.winter) { await g.say([{ s: 'Pia', t: 'Brinetto è andato a dormire con la neve. Ma tu sai la canzone per svegliarlo, vero?' }], { npc }); return true; }
      if ((this.neveN = (this.neveN || 0) + 1) % 2) { await g.say([{ s: 'Pia', t: 'Ho chiesto a Brinetto di non sciogliersi. Non ha detto di no.' }], { npc }); return true; }
      return false;
    }
    if (!F.winter) { await g.say([{ s: 'Pia', t: 'Oh no, la neve è già andata via! Suona ancora la canzone, così finiamo il pupazzo.' }], { npc }); return true; }
    if (!F.manQuest) {
      F.manQuest = true;
      await g.say([
        { s: 'Pia', t: 'È bianco! È tutto, tutto bianco! È stata la tua musica: l\'ho sentita dalla finestra!' },
        { s: 'Pia', t: 'Facciamo un pupazzo? Tu fai le palle di neve, io cerco un naso.' },
        { s: 'Pia', t: 'Una grande, una media e una piccola. Se le spingi in giro crescono da sole. Poi portale nel cerchio che ho disegnato!' },
      ], { npc });
      g.ui.objective('Fai rotolare tre palle di neve nel cerchio di Pia'); g.saveGame(); return true;
    }
    await g.say([{ s: 'Pia', t: 'Il cerchio è lì, vicino a casa. Fai la palla di neve lì dentro, poi portala a spasso finché non cresce!' }], { npc }); return true;
  }
  async snowmanDone() {
    const g = this.game, F = this.F, S = this.S, M = g.snow.man.position, pia = g.overworld.entities.find((e) => e.npc && e.name === 'Pia');
    const V = (x, y, z) => new THREE.Vector3(x, y, z), yaw = g.snow.man.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw);
    await g.cutscene(async () => {
      g.camRig.setCut(V(M.x + fx * 4.2 + fz * 1.6, M.y + 1.5, M.z + fz * 4.2 - fx * 1.6), V(M.x, M.y + 0.95, M.z), 1.6); await wait(1500);
      await g.ui.fade(true, 350); F.snowman = 2; const p = g.player; p.setPos(M.x + fx * 2.1 + fz * 1.5, g.overworld.terrain.heightAt(M.x + fx * 2.1 + fz * 1.5, M.z + fz * 2.1 - fx * 1.5), M.z + fz * 2.1 - fx * 1.5, yaw + Math.PI + 0.5);
      if (pia) { const x = M.x + fx * 1.4 - fz * 1.15, z = M.z + fz * 1.4 + fx * 1.15; pia.pos.set(x, g.overworld.terrain.heightAt(x, z), z); pia.obj.position.copy(pia.pos); pia.yaw = pia.baseYaw = yaw + 0.5; if (pia.collider) { pia.collider.x = x; pia.collider.z = z; } }
      g.camRig.setCut(V(M.x + fx * 4.4, M.y + 1.45, M.z + fz * 4.4), V(M.x, M.y + 0.85, M.z), 3, { snap: true, drift: V(fz * 0.12, 0, -fx * 0.12) }); await g.ui.fade(false, 350); g.audio.play('fanfare'); g.particles.magic(M.x, M.y + 1.6, M.z, '#e8f4ff', 40); await wait(1900);
    });
    await g.say([
      { s: 'Pia', t: 'Naso di carota, occhi di carbone e il cappello vecchio di Bruno. È perfetto!' },
      { s: 'Pia', t: 'Si chiama Brinetto. E questo è per te: la nonna l\'ha cucito guardando la neve dalla finestra.' },
    ], { npc: pia });
    const D = S.dream || (S.dream = {}); D.best = D.best || {}; D.cloaks = D.cloaks || {}; D.cloaks.neve = true; D.cloak = 'neve'; g.player.setCloak('neve'); g.audio.play('heartContainer');
    await g.say([{ s: '', t: 'Hai ricevuto il Manto d\'Inverno!\nPuoi cambiare mantello dall\'inventario.' }, { s: 'Pia', t: 'Lo sai che anche il lago è ghiacciato? Ho visto un fiocco d\'oro che ci gira sopra. Secondo me vuole ballare!' }], { npc: pia });
    g.ui.objective('Raggiungi il fiocco d\'oro sul lago ghiacciato'); g.saveGame();
  }
  async waltzOffer() {
    const g = this.game, S = this.S, F = this.F;
    const pick = await g.choose([S.iceBest ? `Pattina! (record ${S.iceBest.toFixed(1).replace('.', ',')} s)` : 'Pattina!', 'Medaglie', 'Un\'altra volta'], 'Valzer sul ghiaccio');
    if (pick === 1) return g.say([{ s: '', t: `Oro: ${ICE_MEDALS[3]} secondi. Argento: ${ICE_MEDALS[2]}. Bronzo: ${ICE_MEDALS[1]}.\nSul ghiaccio conviene curvare larghi: si parte piano e ci si ferma tardi.` }]);
    if (pick === 0) { if (this.S.objective && /fiocco d'oro/.test(this.S.objective)) g.ui.objective('La valle dorme serena. Esplora in libertà'); g.snow.startWaltz(); g.updateMusic(true); F.waltzed = true; }
  }
  async waltzResult(t) {
    const g = this.game, S = this.S, F = this.F, medal = t <= ICE_MEDALS[3] ? 3 : t <= ICE_MEDALS[2] ? 2 : t <= ICE_MEDALS[1] ? 1 : 0, rec = !S.iceBest || t < S.iceBest, won = F.iceMedal || 0; if (rec) S.iceBest = t;
    if (medal > won) F.iceMedal = medal; g.audio.play(medal ? 'fanfare' : 'smallItem'); g.ui.toast(`${t.toFixed(1).replace('.', ',')} secondi${medal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][medal] : ''}${rec ? ' · nuovo record!' : ''}`, 4200);
    if (medal > won) { const n = [0, 20, 40, 100][medal]; S.gems = Math.min(999, S.gems + n); g.ui.gemPlus(n); g.ui.updateHud(); } g.saveGame();
  }
  async danceResult(r) {
    const g = this.game, F = this.F, S = this.S, first = F.festa === 1, rec = !(S.danceBest >= r.share), won = F.danceMedal || 0; if (rec) S.danceBest = r.share; if (r.medal > won) F.danceMedal = r.medal; F.danced = true;
    g.audio.play(r.medal ? 'fanfare' : 'smallItem'); g.ui.toast(`${Math.round(r.share * 100)}% · ${r.top} perfetti · ${r.best} di fila${rec && !first ? ' · nuovo record!' : ''}`, 4200); await wait(1300);
    await g.say([{ s: '', t: r.medal === 3 ? 'Medaglia d\'oro! La piazza intera batte le mani a tempo, e qualcuno lancia in aria il cappello.' : r.medal ? `Medaglia ${r.medal === 2 ? 'd\'argento' : 'di bronzo'}! La piazza applaude e chiede il bis.` : 'Qualche piede pestato, tante risate. Si balla anche per questo.' }]);
    if (r.medal > won) { const n = [0, 20, 40, 100][r.medal]; S.gems = Math.min(999, S.gems + n); g.ui.gemPlus(n); g.ui.updateHud(); }
    if (r.medal === 3 && won < 3) { const D = S.dream || (S.dream = {}); D.best = D.best || {}; D.cloaks = D.cloaks || {}; D.cloaks.festa = true; D.cloak = 'festa'; g.player.setCloak('festa'); await g.say([{ s: '', t: 'Bruno ti mette sulle spalle il Manto della Festa: «Chi balla così se lo merita!»\nPuoi cambiare mantello dall\'inventario.' }]); }
    if (first) return g.festa.finale(); g.saveGame(); g.updateMusic(true);
  }
  async raceOffer() {
    const g = this.game, F = this.F, S = this.S, b = S.raceBest;
    if (!F.raceTold) {
      F.raceTold = true;
      await g.say([
        { s: '', t: 'Corsa dei prati. Due giri tra le bandierine, in sella e di gran carriera!' },
        { s: '', t: 'Salta gli ostacoli, prendi al volo le carote per uno scatto e segui la luce dorata fino alla porta successiva.' },
      ]);
    }
    const pick = await g.choose([b ? `Corri! (record ${fmt(b.t)})` : 'Corri!', 'Medaglie', 'Un\'altra volta'], 'Corsa dei prati');
    if (pick === 1) { const m = F.raceMedal || 0; return g.say([{ s: '', t: `Oro: ${fmt(MEDALS[3])}. Argento: ${fmt(MEDALS[2])}. Bronzo: ${fmt(MEDALS[1])}.\n${m ? 'La tua medaglia: ' + ['', 'bronzo', 'argento', 'oro'][m] + '.' : 'Non hai ancora una medaglia.'}` }]); }
    if (pick === 0) { await g.ui.fade(true, 260); g.race.start(); await g.ui.fade(false, 260); }
  }
  async raceResult(r) {
    const g = this.game, F = this.F, S = this.S, b = S.raceBest, rec = r.why === 'done' && (!b || r.t < b.t);
    if (r.why === 'foot') { g.ui.toast('Corsa interrotta: Nuvola è rimasta senza chi la guida.', 3600); return; }
    if (r.why === 'lost') { g.ui.toast('Corsa interrotta. Il cartello della partenza ti aspetta quando vuoi.', 3600); return; }
    if (rec) S.raceBest = { t: r.t, splits: r.splits, ghost: r.trail };
    g.ui.toast(`Tempo: ${fmt(r.t)}${rec ? ' · nuovo record!' : ' · record ' + fmt(b.t)}`, 5000); g.audio.play(r.medal ? 'fanfare' : 'smallItem');
    const won = F.raceMedal || 0; if (r.medal > won) F.raceMedal = r.medal;
    await wait(900); // she slows down past the line
    const prize = (n) => { S.gems = Math.min(999, S.gems + n); g.audio.play('gem', { pitch: 1.25 }); g.ui.gemPlus(n); g.ui.updateHud(); };
    if (!r.medal) await g.say([{ s: '', t: 'Nuvola scuote la criniera: può fare molto meglio di così. Prova a galoppare fino in fondo e a prendere tutte le carote!' }]);
    else {
      await g.say([{ s: '', t: r.medal === 3 ? 'Medaglia d\'oro! Nessuno ha mai corso così sui prati della valle.' : r.medal === 2 ? 'Medaglia d\'argento! Nuvola nitrisce felice: l\'oro è a un soffio.' : 'Medaglia di bronzo! Nuvola ha ancora tanta voglia di correre.' }]);
      if (won < 1) prize(20); if (won < 2 && r.medal >= 2) prize(50);
      if (won < 3 && r.medal === 3) { const p = g.player; if (p.horse) p.dismount(true); await g.itemGetAsync('goldTack'); }
    }
    g.saveGame();
  }
  // she eats from the hand: the first carrot wins her ear, the second her back
  async feedMare(m) {
    const g = this.game, F = this.F, S = this.S, p = g.player; S.carrots--; F.mareFed = (F.mareFed || 0) + 1;
    p.yaw = Math.atan2(m.pos.x - p.pos.x, m.pos.z - p.pos.z); m.setState('trusting'); g.audio.play('snort'); g.particles.emit({ x: m.pos.x, y: m.pos.y + 2.2, z: m.pos.z, count: 7, spread: 0.4, vy: 1, velSpread: 0.5, color: '#ff9ab0', color2: '#ffd0dc', size: 0.22, size1: 0, life: 1.1 });
    if (F.mareFed < 2) return g.say([{ s: '', t: 'Nuvola annusa la carota, la prende piano dalla tua mano e scuote la criniera. Forse ne vorrebbe un\'altra.' }]);
    F.horse = true; m.setState('stay'); m.rear = 1; g.audio.play('neigh'); g.audio.play('fanfare', { delay: 0.5 });
    await g.say([{ s: '', t: 'Nuvola appoggia il muso sulla tua spalla. Adesso si fida di te!\nVai al suo fianco e monta in sella.' }]);
    g.saveGame();
  }
  // ---------------------------------------------------------------- the dark lighthouse
  async corrado(npc) {
    const g = this.game, F = this.F, S = this.S; if (F.lightDone) await this.emberFirst('corrado', npc);
    if (!F.gotGear) return g.say([{ s: 'Corrado', t: 'Il mare, oggi, non mi piace. E tu non hai nemmeno una spada: torna al borgo e parla con Orla.' }], { npc });
    if (!F.lightQuest) {
      await g.say([
        { s: 'Corrado', t: 'Una faccia nuova! Io sono Corrado, custode del faro. Custode di un faro spento, a dire il vero.' },
        { s: 'Corrado', t: 'Tre notti fa un granchio grande come un carro è salito fin quassù e si è portato via la lente. Gli piace tutto quello che luccica!' },
        { s: 'Corrado', t: 'Ora dorme sotto la sabbia della spiaggia, qui a nord, con la mia lente sulla schiena. Senza luce, nessuna barca torna più a casa.' },
        { s: 'Corrado', t: 'Se te la senti, tieni alto lo scudo: quando la chela ci sbatte contro, il bestione resta scoperto.' },
      ], { npc });
      F.lightQuest = true; g.audio.play('tip'); g.ui.toast('Nuova missione: Il faro spento'); g.overworld.wakeKing();
      return;
    }
    if (S.items.lens) {
      await g.say([{ s: 'Corrado', t: 'La mia lente! E nemmeno un graffio. Dammi una mano, la rimettiamo al suo posto.' }], { npc });
      S.items.lens = false; F.lensSet = true; g.audio.play('unlock'); const U = g.overworld.light.userData; g.particles.magic(U.x, U.y + 14.5, U.z, '#cfeef2', 40); g.saveGame();
      await g.say([{ s: 'Corrado', t: 'Ecco fatto. Ma l\'olio da solo non basta: mio nonno diceva che questa fiamma si accende con una melodia, quella che chiama il sole.' }], { npc });
      if (S.songs.sun) return g.say([{ s: 'Corrado', t: 'La conosci? Allora suonala qui, ai piedi della torre!' }], { npc });
      return g.say([{ s: 'Corrado', t: 'Dicono che sia incisa su una pietra, alle Rovine del Sole. Quando la sai suonare, torna qui.' }], { npc });
    }
    if (F.lensSet && !F.lightDone) return g.say([S.songs.sun ? { s: 'Corrado', t: 'Il Canto del Sole, qui, ai piedi della torre. Sono anni che aspetto di sentirlo.' } : { s: 'Corrado', t: 'Cerca la melodia del sole alle Rovine, poco più a est lungo il fiume. Io tengo pronta la lampada.' }], { npc });
    if (S.items.tidePearl && !F.tideDone) {
      await g.say([{ s: 'Corrado', t: 'Quella perla... Mio nonno la disegnava sui margini del diario. Diceva che un tempo stava qui, dentro la lampada.' }, { s: 'Corrado', t: 'Lasciala andare, Arin. Conosce la strada.' }], { npc });
      return g.tideFinale(npc);
    }
    if (F.lightDone && F.windDone && !F.tideQuest) {
      await g.say([
        { s: 'Corrado', t: 'Arin, guarda bene il mare. Non sale e non scende da tre giorni. È come se trattenesse il respiro.' },
        { s: 'Corrado', t: 'E da quando il faro è acceso, davanti alla spiaggia si vede una guglia di pietra che spunta dalle onde. Prima non la vedevo.' },
        { s: 'Corrado', t: 'Mio nonno la chiamava la Porta delle Maree. Si apriva con una melodia da marinai: su, piano, e poi giù, come un\'onda.' },
        { s: 'Corrado', t: 'Me la fischiava ogni sera. Ascolta, e suonala con me.' },
      ], { npc });
      F.tideQuest = true; await g.teachSong('tide', 'Corrado'); S.songs.tide = true; g.ui.toast('Capitolo 3: Il Respiro del Mare', 3200);
      await g.say([{ s: 'Corrado', t: 'Proprio così! Scendi alla spiaggia, qui sotto, e suonala guardando la guglia. E tieni i piedi all\'asciutto.' }], { npc });
      g.ui.objective('Suona il Canto delle Maree sulla spiaggia, davanti alla guglia nel mare'); g.saveGame(); return;
    }
    if (F.tideQuest && !F.tideDone) return g.say([F.tideOpen ? { s: 'Corrado', t: 'Un tempio intero, sotto il mare! Mio nonno non raccontava storie. Se qualcosa laggiù trattiene la marea, solo tu puoi parlarle.' } : { s: 'Corrado', t: 'La guglia è davanti alla spiaggia, qui a nord. Suona la melodia dalla riva, senza fretta.' }], { npc });
    if (F.tideDone && await g.sea.corrado(npc)) return;
    if (F.lightDone) {
      const lines = g.overworld.sky.isNight
        ? [{ s: 'Corrado', t: 'Guardala come gira! Da laggiù, in mezzo al mare, la vedono fino all\'alba.' }, { s: 'Corrado', t: 'Di notte il fascio arriva fino al borgo. Pia dice che è una lucciola gigante.' }]
        : [{ s: 'Corrado', t: 'Hai visto quella vela? È la prima da un mese. Punta il cannocchiale verso l\'orizzonte!' }, { s: 'Corrado', t: 'I granchi sono ancora sulla spiaggia, ma senza il loro re litigano per i sassi.' }];
      this.corI = ((this.corI ?? -1) + 1) % lines.length; return g.say([lines[this.corI]], { npc });
    }
    return g.say([{ s: 'Corrado', t: 'Il Re Granchio è giù alla spiaggia, sotto la sabbia. Quando alza tutte e due le chele, allontanati in fretta!' }], { npc });
  }
  // the king is beaten: the lens rolls free
  async kingCrabDown(k) {
    const g = this.game; g.overworld.kingFight = false; await wait(1700);
    for (let i = 0; i < 100 && g.mode !== 'play'; i++) await wait(200);
    if (g.level !== g.overworld || this.F.kingCrab || g.save.hp <= 0) return;
    await g.itemGetAsync('lens'); g.updateMusic(true); g.saveGame();
  }
  async lightThanks(npc) {
    const g = this.game;
    await g.say([
      { s: 'Corrado', t: 'Gira... Gira di nuovo! Tutto il mare può vederla. Mio nonno aveva ragione.' },
      { s: 'Corrado', t: 'Prendi il mio cannocchiale. Da stanotte guardo il mare con gli occhi, come si faceva una volta.' },
    ], npc ? { npc } : {});
    await g.itemGetAsync('spyglass');
  }
  async gino(npc) {
    const g = this.game, F = this.F, S = this.S;
    await this.moodFirst('gino', npc);
    const n = [0, 1, 2, 3, 4].filter((i) => F['chick' + i]).length;
    if (F.windDone && F.ginoDone && (!S.items.glider || (!F.skyCloak && featherN(F) === 12)) && await this.ginoSky(npc)) return;
    if (F.ginoDone && !(F.ch2 && !F.windDone && (S.items.windHeart || !S.songs.breeze)) && await this.ginoMare(npc)) return;
    if (F.ch2 && !F.windDone) {
      if (S.items.windHeart) {
        await g.say([{ s: 'Gino', t: 'Quella luce... è il Cuore dei Venti! Arin, ce l\'hai fatta davvero!' }, { s: 'Gino', t: 'Su, avvicinalo alle pale. Vediamo se il vecchio mulino si ricorda come si fa.' }], { npc });
        return g.windFinale();
      }
      if (!S.songs.breeze) {
        await g.say([
          { s: 'Gino', t: 'Arin... guarda le mie pale. Ferme. Il vento buono se n\'è andato, e senza vento niente farina.' },
          { s: 'Gino', t: 'La Maestra ti manda per il canto, vero? Mio padre me lo insegnò quando ero alto come una gallina.' },
          { s: 'Gino', t: 'Si chiama Canto della Brezza. Ascolta bene: è leggero, come una foglia che vola.' },
        ], { npc });
        await g.teachSong('breeze', 'Gino');
        await g.say([
          { s: 'Gino', t: 'Bene così! Suonalo davanti al vortice che sbarra la porta del Tempio dei Venti, sulle Rupi a est. Il vento buono riconoscerà la sua canzone.' },
          { s: 'Gino', t: 'E sta\' attento a Strix. Dicono che quando raccoglie la tempesta, perfino le aquile scendono a terra.' },
        ], { npc });
        g.ui.objective('Raggiungi le Rupi del Vento, a est, e suona il Canto della Brezza davanti al vortice');
        g.saveGame();
        return;
      }
      // all five hens back in the pen: the reward below still waits for Arin, chapter or not
      if (!(F.ginoQuest && !F.ginoDone && n === 5)) return g.say([{ s: 'Gino', t: F.windBossDead ? 'Il Cuore dei Venti... non ce l\'hai più? Torna al tempio, dev\'essere rimasto lassù.' : 'Le Rupi del Vento sono a est, oltre il margine della Selva. Suona il Canto della Brezza davanti al vortice!' }], { npc });
    }
    if (F.windDone && F.ginoDone) {
      if (await this.ginoSky(npc)) return;
      // while the stone on the Mother Tree's hill still sleeps, Gino's grandfather's tale comes first
      if (!F.stoneBreeze && !F.ginoStoneHint) { F.ginoStoneHint = true; return g.say([{ s: 'Gino', t: 'Mio nonno diceva che sulla collina dell\'Albero Madre c\'è una pietra con le foglie scolpite, che aspetta il vento. Io ci ho fischiato sopra per anni: niente!' }], { npc }); }
      const i = this.ginoI = ((this.ginoI ?? -1) + 1) % 3;
      return g.say([{ s: 'Gino', t: i === 0 ? 'Senti come cantano le pale? Da quando il Cuore dei Venti è tornato, il mulino non si ferma più.'
        : i === 1 ? 'Le galline stanno benone. Col mulino che gira hanno ripreso a fare le uova, e io ho ripreso a fare le focacce!'
          : 'Ah, i cavalieri di rovo! Si riparano sempre dietro quello scudo di corteccia. Para il colpo e, quando abbassano la guardia... zac!' }], { npc });
    }
    if (!F.ginoQuest) {
      await g.say([{ s: 'Gino', t: 'Arin! Proprio tu! Stamattina il vento ha spalancato il recinto e le mie cinque galline sono scappate sulla collina del mulino.' },
        { s: 'Gino', t: 'Sono veloci, ma si stancano presto: corri loro dietro finché non si fermano col fiato corto, poi acchiappale! Il recinto è qui accanto, a est.' }], { npc });
      F.ginoQuest = true; g.ui.toast('Riporta le 5 galline di Gino nel recinto');
      return;
    }
    if (n < 5) return g.say([{ s: 'Gino', t: n ? `${n === 4 ? 'Ne manca ancora una' : 'Ne mancano ancora ' + (5 - n)}. Le ho viste razzolare sulla collina, dietro il mulino.` : 'Le mie galline sono ancora sparse sulla collina, dietro il mulino. Le senti chiocciare?' }], { npc });
    if (!F.ginoDone) {
      F.ginoDone = true;
      await g.say([{ s: 'Gino', t: 'Tutte e cinque, sane e salve! Sei una benedizione. Tieni, è poco, ma te lo meriti.' }], { npc });
      S.gems = Math.min(999, S.gems + 60); g.audio.play('gem', { pitch: 1.25 }); g.ui.updateHud();
      return g.say([{ s: '', t: 'Gino ti dà 60 gemme!' }, { s: 'Gino', t: 'E ricorda: i cavalieri di rovo si riparano dietro quello scudo di corteccia. Para il colpo e, quando abbassano la guardia... zac!' }], { npc });
    }
    return g.say([
      { s: 'Gino', t: 'Ah, i cavalieri di rovo! Li ho visti dal mulino. Si riparano sempre dietro quello scudo di corteccia.' },
      { s: 'Gino', t: 'Aspetta che attacchino, para il colpo, e quando abbassano la guardia... zac! Oppure girati attorno e colpiscili alle spalle.' },
    ], { npc });
  }
  async marta(npc) {
    const g = this.game, F = this.F, S = this.S;
    if (F.martaMet) await this.moodFirst('marta', npc);
    if (g.overworld.winter.frozen) return g.say([{ s: 'Marta', t: 'Il Baffo d\'Argento dorme sotto il ghiaccio. Torna con la canna quando la neve si scioglie. Intanto, perché non pattini un po\'?' }], { npc });
    if (!F.martaMet) {
      F.martaMet = true;
      await g.say([{ s: 'Marta', t: 'Ehi, piano con i passi: mi spaventi i pesci! Io sono Marta, e questo lago lo conosco meglio delle mie tasche.' },
        { s: 'Marta', t: 'Laggiù, dove l\'acqua si fa scura, nuota il Baffo d\'Argento. Mio nonno gli ha dato la caccia per tutta la vita. Vuoi provarci? La canna te la presto io.' }], { npc });
    } else {
      // once Arin has the bow, her grandfather's tale of the column that watches at the Ruins (told once)
      const lines = S.items.bow && !F.eyeRuins && !F.martaEyeHint ? (F.martaEyeHint = true, [{ s: 'Marta', t: 'Sai che mio nonno giurava di aver visto un occhio di pietra anche fuori dal tempio? Su una colonna delle Rovine del Sole, quella che guarda il sentiero. Una freccia, e chissà!' }])
        : F.gotGear && !F.lightQuest && !F.martaLight ? (F.martaLight = true, [{ s: 'Marta', t: 'Hai mai seguito il sentiero oltre il mulino, fino al mare? C\'è un vecchio faro, laggiù. Da qualche notte non fa più luce, e la cosa non mi piace.' }])
        : F.windDone ? [{ s: 'Marta', t: 'Da quando il vento è tornato, il lago respira di nuovo. Lo vedi come luccica?' }]
        : F.ch2 ? [{ s: 'Marta', t: 'Il lago è piatto come uno specchio: senza vento, nemmeno un\'increspatura. Non mi piace per niente.' }]
          : F.bossDead ? [{ s: 'Marta', t: 'I pesci sono tornati a saltare. È merito tuo, vero?' }]
        : [{ s: 'Marta', t: Math.random() < 0.5 ? 'Mio nonno entrò nel tempio da giovane. Raccontava di occhi di pietra sulle pareti, che si aprivano solo con una freccia ben piazzata.' : 'E diceva che le palle di fuoco si possono rispedire indietro con uno scudo ben piantato!' }];
      await g.say(lines, { npc });
    }
    let c;
    while ((c = await g.choose(['Pescare un po\'', 'Come si pesca?', 'Alla prossima'], 'Marta')) === 1) {
      await g.say([{ s: 'Marta', t: 'Tieni premuto per caricare il lancio e lascia andare. Poi guarda il galleggiante: se trema è solo un assaggio, aspetta che vada giù del tutto e allora tira!' },
        { s: 'Marta', t: 'Quando abbocca, riavvolgi ma senza esagerare: se il filo è troppo teso si spezza. Quando il pesce scatta, molla un attimo e asseconda la sua corsa.' },
        { s: 'Marta', t: 'Ah, e un\'esca che si muove piano attira più pesci di una ferma. Di notte escono i lucci, che tirano come muli. E quando piove, abboccano tutti!' }], { npc });
    }
    if (c === 0) {
      await g.say([{ s: 'Marta', t: S.fish && S.fish.caught ? `Ancora voglia di pescare? Finora hai preso ${S.fish.caught === 1 ? 'un pesce' : S.fish.caught + ' pesci'}.` : 'Ecco la canna. Buona fortuna!' }], { npc });
      g.fishing.start(npc);
    }
  }

  async tablet() {
    const g = this.game;
    if (this.S.songs.sun) {
      return g.say([{ s: 'Tavola del Sole', t: 'Il Canto del Sole è inciso nella pietra.\nSuonalo per far scorrere il tempo fino all\'alba o al tramonto.' }]);
    }
    await g.say([{ s: 'Tavola del Sole', t: 'Sulla pietra è inciso un sole e, sotto, una fila di note.\n«Chi canta al sole, chiama il giorno. Chi canta alla luna, chiama la notte.»' }]);
    if (!this.S.items.flute) return g.say([{ s: '', t: 'Senza uno strumento non puoi suonare queste note.' }]);
    await g.teachSong('sun', 'Tavola del Sole');
    g.saveGame();
  }
  async seal() {
    const g = this.game;
    await g.say([{ s: '', t: 'Un sigillo di pietra, stretto da radici antiche, sbarra la porta del tempio. Al centro brilla una runa a forma di foglia.' }]);
    if (!this.S.songs.awake) return g.say([{ s: '', t: 'La runa sembra attendere qualcosa... forse una melodia.' }]);
    return g.say([{ s: '', t: 'La runa sembra attendere una melodia. Suona il Canto del Risveglio con il flauto. (Premi ' + g.input.label('KeyF') + ')' }]);
  }
  async greatTree() {
    const g = this.game;
    if (this.F.ending) return g.dream.ask();
    if (this.F.bossDead) return g.say([{ s: '', t: 'Il Seme di Luce vibra nella tua borsa. Suona il Canto del Risveglio qui, davanti alle radici. (Premi ' + g.input.label('KeyF') + ')' }]);
    return g.say([{ s: '', t: 'L\'Albero Madre. Le sue foglie sono grigie e secche, e il vento tra i rami non canta più.' }]);
  }
}
export { SONGS };
