import { chunkInstances } from './chunk.js';
import * as THREE from 'three';
import { CollisionWorld } from '../engine/collision.js';
import { Particles } from '../engine/particles.js';
import { mulberry32, distPolyline, smoothstep, clamp, damp } from '../engine/noise.js';
import { Terrain, L, WORLD, HALF, slopeAt } from './terrain.js';
import { Sky } from './sky.js';
import { createWater } from './water.js';
import { Ripples } from './ripples.js';
import { SeaTemple } from './seatemple.js';
import { EmberGate } from './embertemple.js';
import { createRocks, windUniforms } from './vegetation.js';
import { createGrass, createFlowers, createReeds } from './meadow.js';
import { groundUniforms } from './ground.js';
import { createForest, treeLod, TREE_LOD } from './trees.js';
import { createWoods } from './woods.js';
import { raw } from '../engine/assets.js';
import { createDecor } from './decor.js';
import { Wildlife, FishJumps } from './life.js';
import * as B from './buildings.js';
import { bakeStatic } from './bake.js';
import { Dresser, dressVillage } from './dressing.js';
import { Slime, BrambleKnight, Bat, NightSkeleton, SkeletonMage } from '../entities/enemies.js';
import { MAGE_ON } from '../game/features.js';
import { Weather } from './weather.js';
import { Winter, ICE_Y } from './winter.js';
import { Seasons } from './seasons.js';
import { FROST, MAN } from '../game/snow.js';
import { RINGS } from '../game/glide.js';
import { Wisp } from '../entities/enemies2.js';
import { Gusts, gustSound } from './gusts.js';
import { Chicken, PEN } from '../entities/chicken.js';
import { WindLetter } from '../entities/letters.js';
import { Chest, Pot, Bush, NPC, Readable, GoldenFirefly, Pickup, HeartPiece, TrainingDummy, ValleyEye, SongStone } from '../entities/props.js';
import { SONGS } from '../game/flute.js';
import { isleTrees, isleAt, isleY, SKY_Y } from './isles.js';
import { seaY, SEA_X } from './archipelago.js';
import { WHEEL } from '../game/isles.js';
import { CAMPS } from '../game/cooking.js';

import { Crab, KingCrab } from '../entities/crab.js';
import { Horse, HORSE_HOME } from '../entities/horse.js';
import { lighthouse, updateLighthouse, keeperYard, rowboat, sailShip } from './lighthouse.js';
import { NPCS } from '../game/story.js';
import { RANGE } from '../game/archery.js';
import { RacePost } from '../game/race.js';
import { nearRoad } from '../game/lenta.js';
import { STALLS } from '../game/mercato.js';
import { CANNE } from '../game/organo.js';
import { CANCELLO } from '../game/giostre.js';
import { TAVOLO } from '../game/occhio.js';
import { RIMESSA } from '../game/zucche.js';
import { PORTONE } from '../game/hotel.js';
import { GUSCIO } from '../game/ghiande.js';
import { CESTO } from '../game/gomitolo.js';
import { BOTTEGA } from '../game/officina.js';
import { SOGLIA } from '../game/citta.js';
import { FERMO } from '../game/discesa.js';
import { GANCIO } from '../game/sospeso.js';
import { FOGLIO } from '../game/palazzo.js';
import { ARCO } from '../game/vicolo.js';
import { POZZA } from '../game/grotta.js';
import { CAMPANA } from '../game/torta.js';
import { RIVA as RIVAT } from '../game/timidi.js';
import { GLOBO } from '../game/minuto.js';
import { FLIP } from '../game/flipper.js';
import { GUANCIALE } from '../game/guardia.js';
import { OSTERIA } from '../game/cena.js';
import { PRATO } from '../game/golf.js';
import { TENDA } from '../game/tasca.js';
import { SALITA } from '../game/alba.js';
import { PORTA } from '../game/seta.js';
import { TORRE as TORRETTA } from '../game/cuscini.js';
import { GUSCIO as CONCHIGLIA } from '../game/traslochi.js';
import { GRU } from '../game/stormo.js';
import { TAVOLINO } from '../game/mazzo.js';
import { TESSERA } from '../game/fila.js';
import { FONTANA } from '../game/barchetta.js';
import { LETTO } from '../game/gregge.js';
import { TORNIO } from '../game/crepe.js';
import { MASSO } from '../game/corda.js';
import { LAMPIONE } from '../game/vespera.js';
import { CEPPO } from '../game/carillon.js';
import { BUCA } from '../game/lettera.js';
import { SPILLO } from '../game/strappo.js';
import { CARTELLO } from '../game/interprete.js';
import { DISCHETTO } from '../game/campionato.js';
import { TAVOLINO as GIOVEDI } from '../game/giovedi.js';
import { GOCCIA } from '../game/freccia.js';
import { BAGNI } from '../game/polvere.js';
import { LIDO } from '../game/onda.js'; import { STIVALE } from '../game/scarpe.js'; import { SERRA } from '../game/vaso.js'; import { RIGA } from '../game/rigattiere.js'; import { DOGANA } from '../game/sportello.js'; import { MODELLO } from '../game/modellino.js'; import { RADIO } from '../game/radio.js'; import { CLESSIDRA } from '../game/clessidra.js'; import { TINTA } from '../game/tinta.js'; import { NASO } from '../game/naso.js'; import { LASTRA } from '../game/lastra.js'; import { BINARI } from '../game/binari.js'; import { FILI } from '../game/fili.js'; import { FUNI } from '../game/funivia.js'; import { CASA } from '../game/caduta.js'; import { ORME } from '../game/punta.js'; import { PORTONE9 } from '../game/insonni.js'; import { CALDERONE } from '../game/sapone.js'; import { FORNINO } from '../game/madre.js'; import { CHIESUOLA } from '../game/ago.js'; import { PALCHETTO } from '../game/bacchetta.js';
import { BRUCIATA } from '../game/nottidrago.js';

const _pr = new THREE.Vector3();
// what a song stone says when examined (static literals, so that the voice tools find them)
const SONG_LINES = {
  stoneSun: [{ s: 'Pietra del canto', t: 'Una pietra fredda, coperta di muschio. Sotto una runa spenta sono incise sei note: sembra sognare una luce che qui, tra gli alberi, non arriva mai.' }],
  stoneBreeze: [{ s: 'Pietra del canto', t: 'Sulla pietra sono scolpite foglie in volo e sei note incise. È immobile, come se aspettasse un soffio di vento.' }],
};
export const FIREFLIES = [[62, -28], [-64, 18], [92, 52], [-32, -82], [44, 84]];
// heart pieces hidden around the valley: four make a full heart
// (the eighth is Marta's reward for landing the legendary fish at the lake)
// the valley's secrets: two stone eyes for the bow and two song stones for the flute, each hiding a heart piece
// in a chest that appears when the secret is found (with the seven loose pieces and Marta's: HEART_TOTAL, twelve)
export const SECRETS = {
  eyeRuins: { eye: [L.ruins[0] + 11, L.ruins[1], Math.PI / 2, 2.6, -0.2], chest: [L.ruins[0] + 4, L.ruins[1] + 4, Math.PI / 2] },
  eyeCliffs: { eye: [L.windTemple[0] - 16, L.windTemple[1] - 2, 0.56, 3.3, 0], chest: [L.windTemple[0] - 12, L.windTemple[1] + 2, -2.36] },
  stoneSun: { stone: [4.6, -86.1, -1.26], song: 'sun', chest: [3.9, -88.6, -1.26] },
  stoneBreeze: { stone: [-12.5, 96.5, -1.2], song: 'breeze', chest: [-11.6, 99.4, -1.2] },
};
// Lena's letters (chapter two): one runs off with the wind, two are caught up high (a broad tree east of the village,
// a pillar of the ruins), one floats on the lake; 'high' ones carry their height above the ground
export const LETTERS = [
  { kind: 'run', at: [-20, 70] },
  { kind: 'high', at: [38, 38.1, 3.9], yaw: Math.PI, tilt: 1.0 },
  { kind: 'high', at: [L.ruins[0] - 10.4, L.ruins[1], 5.0], yaw: Math.PI / 2, tilt: 1.25 },
  { kind: 'float', at: [80, 40] },
];
export const HEART_PIECES = [[-52, 66], [-112, -26], [-6, 106], [17, -152], [-120, 60], [148, -50], [-60, -100]];

// resolves once the page has painted a frame (or after 60 ms when the tab is hidden and frames do not come)
const paintFrame = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 60); });

const L_SEA = -165; // on the stone road, in front of the third temple
export class Overworld {
  constructor(game, onProgress = () => {}) {
    this.game = game; this.name = 'overworld'; game.level = this; this.report = onProgress;
  }
  // built in steps: between them the page gets to paint, so the loading bar really moves
  async build() {
    const game = this.game;
    const onProgress = async (k, label) => { this.report(k, label); await paintFrame(); };
    this.scene = new THREE.Scene();
    this.collision = new CollisionWorld(8);
    await onProgress(0.05, 'Modellazione del terreno');
    this.terrain = new Terrain();
    this.terrain.far = seaY; // past the edge of the map, to the west: the open sea and its islands
    this.collision.ground = (x, z) => (this.winter && this.winter.ice(x, z) ? ICE_Y : this.terrain.heightAt(x, z));
    this.terrain.renderer = game.renderer;
    this.scene.add(this.terrain.mesh, this.terrain.outer);
    this.dustColor = '#c8b48a'; this.stepFreq = 650;
    this.entities = [];
    this.particles = new Particles(this.scene);
    await onProgress(0.2, 'Cielo e acqua');
    this.sky = new Sky(this.scene, game.renderer);
    this.weather = new Weather(game, this.scene, this.sky); this.winter = new Winter(game, this); this.seasons = new Seasons(game, this);
    this.ripples = new Ripples(this.scene);
    await onProgress(0.3, 'Alberi e rocce');
    this.buildNature();
    // how tall the woods are around a point, for what the water mirrors
    const crowns = new Uint8Array(96 * 96), cell = (v) => clamp(Math.floor(((v + HALF) / WORLD) * 96), 0, 95);
    for (const t of this.treeList) { if (t.sky) continue; const k = cell(t.z) * 96 + cell(t.x); crowns[k] = Math.max(crowns[k], (t.type === 'pine' ? 9 : 6.5) * t.s); }
    this.terrain.treeline = (x, z) => crowns[cell(z) * 96 + cell(x)];
    this.water = createWater(this.terrain, WORLD, 0, this.sky);
    this.scene.add(this.water);
    await onProgress(0.65, 'Villaggio');
    this.buildVillage();
    this.buildLandmarks();
    this.wildlife = new Wildlife(this.scene, (x, z) => this.terrain.heightAt(x, z), { meadows: [[-12, 30], [12, 50], [-24, 60], [30, 10], [-30, 8], [40, 30], [0, 84], [-50, 50], [60, 50], [8, 60]] });
    this.fishJumps = new FishJumps(this, game);
    await onProgress(0.8, 'Abitanti');
    this.spawnPeople();
    this.respawnEnemies();
    this.lightPool = [];
    for (let i = 0; i < 6; i++) { const l = new THREE.PointLight('#ffb060', 0, 14, 1.6); this.scene.add(l); this.lightPool.push(l); }
    this.area = null;
    this.killY = -30;
    await onProgress(0.9, 'Erba attorno agli edifici');
    this.clearGrassUnderStructures();
    this.shadeGround();
    await onProgress(0.91, 'Erba e fiori');
    const T = this.terrain, dry = (x, z) => this.collision.onPlatform(x, z, 1.5) || this.onBridge(x, z);
    this.setGrass(game.settings.quality);
    this.flowers = createFlowers(T, groundUniforms, game.settings.quality); this.reeds = createReeds(T, groundUniforms, dry);
    this.scene.add(this.flowers, this.reeds);
    await onProgress(0.92, 'Mappa');
    this.buildMapImage();
    await onProgress(0.95, 'Ultimi ritocchi');
    this.culler = chunkInstances(this.scene);
    this.setReach(game.settings.quality);
  }
  clearGrassUnderStructures() {
    const seen = new Set();
    const T = this.terrain;
    for (const list of this.collision.grid.values()) for (const o of list) {
      if (seen.has(o)) continue; seen.add(o);
      if (o.tree || o.ghost || o.yMin > SKY_Y - 20 || o.isle) continue;
      if (o.type === 'c' && o.r > 12) continue;
      T.clearFootprint(o, o.rock ? 0.25 : 0.45);
    }
    T.clearGrass(GOCCIA[0], GOCCIA[1], 1.9); T.clearGrass(BAGNI[0], BAGNI[1], 2.6); T.clearGrass(LIDO[0], LIDO[1], 3.4); T.clearGrass(STIVALE[0], STIVALE[1], 6.2); T.clearGrass(SERRA[0], SERRA[1], 4.1); T.clearGrass(RIGA[0], RIGA[1], 5.2); T.clearGrass(DOGANA[0], DOGANA[1], 3.6); T.clearGrass(MODELLO[0], MODELLO[1], 3.4); T.clearGrass(RADIO[0], RADIO[1], 3.4); T.clearGrass(CLESSIDRA[0], CLESSIDRA[1], 3.6); T.clearGrass(TINTA[0], TINTA[1], 2.6); T.clearGrass(NASO[0], NASO[1], 2.4); T.clearGrass(LASTRA[0], LASTRA[1], 3.2); T.clearGrass(BINARI[0], BINARI[1], 4.6); T.clearGrass(FILI[0], FILI[1], 3.4); T.clearGrass(FUNI[0], FUNI[1], 6.2); T.clearGrass(CASA[0], CASA[1], 3.6); T.clearGrass(PORTONE9[0], PORTONE9[1], 3.2); T.clearGrass(CALDERONE[0], CALDERONE[1], 3.2); T.clearGrass(FORNINO[0], FORNINO[1], 4.4); T.clearGrass(CHIESUOLA[0], CHIESUOLA[1], 4.2); T.clearGrass(PALCHETTO[0], PALCHETTO[1], 3.6); for (const [a, b] of [[-2.5, -3.8], [2.5, -3.8], [-2.5, 3.8], [2.5, 3.8]]) T.clearGrass(ORME[0] + Math.cos(ORME[2]) * a + Math.sin(ORME[2]) * b, ORME[1] - Math.sin(ORME[2]) * a + Math.cos(ORME[2]) * b, 1.3); T.clearGrass(FILI[0] + 4.6, FILI[1] + 0.5, 2.8);
    T.clearGrass(BRUCIATA[0], BRUCIATA[1], 4); // burnt: something fell here
    for (const [a, b, r] of [[0, 0, 1.3], [-1.1, 0, 1.2], [1.1, 0, 1.2], [0, 1.2, 1], [0, -1.2, 1]]) T.clearGrass(GIOVEDI[0] + Math.cos(GIOVEDI[2]) * a + Math.sin(GIOVEDI[2]) * b, GIOVEDI[1] - Math.sin(GIOVEDI[2]) * a + Math.cos(GIOVEDI[2]) * b, r); // the table under the wisteria
    for (const [a, b, r] of [[0, 0, 1.3], [-1.3, -0.9, 1.2], [1.3, -0.9, 1.2], [0, -1.6, 1.3], [2.9, 0.1, 1.2], [-2.5, 0.2, 0.6], [0, 1.4, 1.2]]) T.clearGrass(DISCHETTO[0] + Math.cos(DISCHETTO[2]) * a + Math.sin(DISCHETTO[2]) * b, DISCHETTO[1] - Math.sin(DISCHETTO[2]) * a + Math.cos(DISCHETTO[2]) * b, r); // the crooked goal and the bench
    for (const [a, b, r] of [[0, 0, 0.9], [0, 0.9, 0.9], [1.1, 0.4, 0.9]]) T.clearGrass(CARTELLO[0] + Math.cos(CARTELLO[2]) * a + Math.sin(CARTELLO[2]) * b, CARTELLO[1] - Math.sin(CARTELLO[2]) * a + Math.cos(CARTELLO[2]) * b, r); // the signpost
    for (const [a, b, r] of [[0, 0, 0.9], [0, 0.9, 0.9], [1.25, 0.2, 0.8], [-1.1, 0.1, 0.7]]) T.clearGrass(SPILLO[0] + Math.cos(SPILLO[2]) * a + Math.sin(SPILLO[2]) * b, SPILLO[1] - Math.sin(SPILLO[2]) * a + Math.cos(SPILLO[2]) * b, r); // the pincushion and the basket
    for (const [a, b, r] of [[-1.25, 0, 0.8], [0.45, 0, 1.3], [-0.6, 1.0, 1.0], [0.5, 1.0, 0.9]]) T.clearGrass(BUCA[0] + Math.cos(BUCA[2]) * a + Math.sin(BUCA[2]) * b, BUCA[1] - Math.sin(BUCA[2]) * a + Math.cos(BUCA[2]) * b, r); // the letter box and the desk
    for (const [a, b, r] of [[0, 0, 1.7], [0, 1.2, 1.2], [1.4, 0.4, 0.7], [-1.4, 0.5, 0.6]]) T.clearGrass(CEPPO[0] + Math.cos(CEPPO[2]) * a + Math.sin(CEPPO[2]) * b, CEPPO[1] - Math.sin(CEPPO[2]) * a + Math.cos(CEPPO[2]) * b, r); // the stump with the music box
    for (const [a, b, r] of [[-0.9, 0, 1.0], [0.3, 0, 1.0], [1.0, -0.3, 0.8], [-1.95, 0.6, 1.0], [-0.3, 1.0, 1.1]]) T.clearGrass(LAMPIONE[0] + Math.cos(LAMPIONE[2]) * a + Math.sin(LAMPIONE[2]) * b, LAMPIONE[1] - Math.sin(LAMPIONE[2]) * a + Math.cos(LAMPIONE[2]) * b, r); // the lamp that is out
    for (const [a, b, r] of [[0, -0.4, 1.9], [-1.75, 0.3, 1.0], [1.5, 0.6, 1.1], [0, 1.2, 1.3]]) T.clearGrass(MASSO[0] + Math.cos(MASSO[2]) * a + Math.sin(MASSO[2]) * b, MASSO[1] - Math.sin(MASSO[2]) * a + Math.cos(MASSO[2]) * b, r); // the gecko's boulder
    for (const [a, b, r] of [[0, 0, 1.9], [-1.4, 0, 1.5], [1.4, 0, 1.5], [-2.75, -0.3, 1.2], [1.15, 1.75, 0.8], [0, 1.5, 1.3]]) T.clearGrass(TORNIO[0] + Math.cos(TORNIO[2]) * a + Math.sin(TORNIO[2]) * b, TORNIO[1] - Math.sin(TORNIO[2]) * a + Math.cos(TORNIO[2]) * b, r); // the potter's floor
    for (const [a, b, r] of [[0, 0, 1.5], [-1.1, 1.2, 0.8], [0.1, 1.95, 0.7], [-1, 2.2, 0.8], [1.6, 0.9, 0.8]]) T.clearGrass(LETTO[0] + Math.cos(LETTO[2]) * a + Math.sin(LETTO[2]) * b, LETTO[1] - Math.sin(LETTO[2]) * a + Math.cos(LETTO[2]) * b, r); // the bed in the meadow
    for (const [a, b] of [[-1.8, 0], [0, 0], [1.8, 0], [0, 1], [0, -1]]) T.clearGrass(PRATO[0] + a, PRATO[1] + b, 2.3); // Pertugio's green
    for (const [a, b, r] of [[0, -0.2, 2.7], [0, 2, 1.7], [-2.9, 0.8, 1.3], [0, 4, 1.2]]) T.clearGrass(CONCHIGLIA[0] + Math.cos(CONCHIGLIA[2]) * a + Math.sin(CONCHIGLIA[2]) * b, CONCHIGLIA[1] - Math.sin(CONCHIGLIA[2]) * a + Math.cos(CONCHIGLIA[2]) * b, r);
    for (const [a, b, r] of [[0, 0, 2.6], [0, 2.6, 1.6], [1.5, 3.2, 1.1], [2.8, -0.4, 0.8]]) T.clearGrass(TORRETTA[0] + Math.cos(TORRETTA[2]) * a + Math.sin(TORRETTA[2]) * b, TORRETTA[1] - Math.sin(TORRETTA[2]) * a + Math.cos(TORRETTA[2]) * b, r); // the dovecote
    for (const [a, b] of [[0, 0], [-0.5, 2], [0.5, -1.5], [-1.4, 3.8], [1.2, 1.2]]) T.clearGrass(PORTA[0] + a, PORTA[1] + b, 2.4); // where the silk ribbon waits
    for (const [a, b, r] of [[0, 0, 1.3], [2.7, 0.7, 1.2], [-0.6, -4.4, 2.6], [-0.5, -1.4, 1]]) T.clearGrass(TENDA[0] + Math.cos(TENDA[2]) * a + Math.sin(TENDA[2]) * b, TENDA[1] - Math.sin(TENDA[2]) * a + Math.cos(TENDA[2]) * b, r); // the surveyor's table, his suitcase and his house
    for (const o of this.collision.dynamic) if (o.type === 'b') T.clearFootprint(o, 0.3);
  }
  // the grass depends on the quality of the picture: laid out again when it changes
  setGrass(quality) {
    if (this.grass) { if (this.grassQ === quality) return; this.scene.remove(this.grass); for (const m of this.grass.children) m.geometry.dispose(); this.grass.children[0].material.dispose(); }
    this.grassQ = quality; this.grass = createGrass(this.terrain, groundUniforms, quality); this.grass.survey(); this.scene.add(this.grass);
  }
  // how far the real models of the trees and the small things go
  setReach(quality) { const d = TREE_LOD[quality] || TREE_LOD.alta; treeLod.value.set(...d); if (this.culler) { this.culler.trees = d[1]; this.culler.far = quality === 'ultra' ? 160 : 95; } }
  // soft shade on the ground under the crowns, along the walls and around boulders
  shadeGround() {
    const T = this.terrain, seen = new Set();
    for (const t of this.treeList) if (!t.gone && !t.sky) T.shadeSpot(t.x, t.z, (t.type === 'broad' ? 4.3 : t.type === 'pine' ? 2.7 : 2.6) * t.s, t.type === 'birch' ? 0.34 : 0.5, 0.12);
    for (const list of this.collision.grid.values()) for (const o of list) { if (seen.has(o)) continue; seen.add(o); if (o.tree || o.ghost || o.isle || o.yMin > SKY_Y - 20 || (o.type === 'c' && o.r > 12)) continue; if (o.rock) { T.shadeSpot(o.x, o.z, o.r * 1.15, 0.3, 0.6); continue; } const tall = o.yMax - o.yMin; T.shadeWall(o, tall > 50 ? 0.5 : 0.35 + Math.min(3.8, tall) * 0.35, 0.5); }
    T.shadeSpot(L.tree[0], L.tree[1], 15, 0.5, 0.35);
    T.maskTex.needsUpdate = true;
  }
  // just before a frame is drawn, when the camera is in its place
  beforeDraw(cam) { if (this.grass) { this.grass.aim(cam); this.flowers.aim(cam); this.reeds.aim(cam); } }
  buildMapImage() {
    const T = this.terrain, N = T.N, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const ctx = cv.getContext('2d'); const img = ctx.createImageData(N, N);
    const col = T.mapCol;
    const toS = (v) => Math.round(255 * Math.min(1, Math.pow(Math.max(0, v), 1 / 2.2)));
    for (let k = 0; k < N * N; k++) {
      const h = T.h[k]; let r = toS(col[k * 3]), gg = toS(col[k * 3 + 1]), b = toS(col[k * 3 + 2]);
      if (h < -0.05) { const d = Math.min(1, -h / 4); r = 60 - d * 30; gg = 130 - d * 40; b = 190 - d * 30; }
      // hill shading
      const i = k % N, j = (k / N) | 0; const hx = T.h[j * N + Math.min(N - 1, i + 1)] - h, hz = T.h[Math.min(N - 1, j + 1) * N + i] - h;
      const sh = Math.max(0.6, Math.min(1.25, 1 - (hx + hz) * 0.25));
      img.data[k * 4] = r * sh; img.data[k * 4 + 1] = gg * sh; img.data[k * 4 + 2] = b * sh; img.data[k * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const k = N / WORLD; ctx.fillStyle = '#7a4a32'; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 0.6;
    for (const h of this.houses || []) { ctx.save(); ctx.translate((h.position.x + HALF) * k, (h.position.z + HALF) * k); ctx.rotate(-h.rotation.y); ctx.fillRect(-3.2 * k, -2.6 * k, 6.4 * k, 5.2 * k); ctx.strokeRect(-3.2 * k, -2.6 * k, 6.4 * k, 5.2 * k); ctx.restore(); }
    // upscale for smoother drawing
    const big = document.createElement('canvas'); big.width = big.height = 1024; const bc = big.getContext('2d');
    bc.imageSmoothingEnabled = true; bc.drawImage(cv, 0, 0, 1024, 1024);
    this.mapImage = this.mapGreen = big; this.mapSize = WORLD;
  }
  // the same map under the snow, drawn the first time it is needed
  winterMap(on) {
    if (on && !this.mapSnow) { const s = this.mapSnow = document.createElement('canvas'); s.width = s.height = this.mapGreen.width; const c = s.getContext('2d'); c.filter = 'saturate(0.45) brightness(1.15)'; c.drawImage(this.mapGreen, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'screen'; c.fillStyle = '#7f8ea6'; c.fillRect(0, 0, s.width, s.height); }
    this.mapImage = on ? this.mapSnow : this.mapGreen;
  }
  mapMarkers() {
    const S = this.game.save, out = [];
    if (!S.flags.bossDead) out.push({ x: L.temple[0], z: L.temple[1] + 8, color: S.songs.awake ? '#7fe8ff' : '#8a96a8', shape: S.songs.awake ? 'star' : null, r: 8 });
    else if (!S.flags.ending) out.push({ x: L.tree[0], z: L.tree[1], color: '#ffe070', shape: 'star' });
    else if (S.flags.ch2 && !S.flags.windBossDead) out.push({ x: L.windTemple[0], z: L.windTemple[1] + 4, color: S.songs.breeze ? '#a8f0c8' : '#8a96a8', shape: S.songs.breeze ? 'star' : null, r: 8 });
    else if (S.flags.windBossDead && !S.flags.windDone) out.push({ x: L.mill[0], z: L.mill[1], color: '#a8f0c8', shape: 'star' });
    if (S.flags.tideQuest && !S.flags.tideBossDead) out.push({ x: S.flags.tideOpen ? this.seaTemple.x : this.seaTemple.shore.x, z: this.seaTemple.z, color: '#7ff0ea', shape: 'star', r: 8 });
    if (S.flags.emberQuest && !S.flags.emberDone) { const c = CAMPS[2], a = S.items.favilla ? L.ember : c; out.push({ x: a[0], z: a[1], color: '#ff9a48', shape: 'star', r: 8 }); }
    this.game.silence.markers(out); this.game.fuochi.valleyMarkers(out); this.game.stagioni.markers(out); this.game.desert.valleyMarkers(out); this.game.meadow.valleyMarkers(out); this.game.ora.valleyMarkers(out); this.game.libro.valleyMarkers(out); this.game.teatro.valleyMarkers(out); this.game.gigante.valleyMarkers(out); this.game.lune.valleyMarkers(out); this.game.tela.valleyMarkers(out); this.game.treno.valleyMarkers(out); this.game.giostre.valleyMarkers(out); this.game.occhio.valleyMarkers(out); this.game.zucche.valleyMarkers(out); this.game.hotel.valleyMarkers(out); this.game.ghiande.valleyMarkers(out); this.game.gomitolo.valleyMarkers(out); this.game.officina.valleyMarkers(out); this.game.citta.valleyMarkers(out); this.game.discesa.valleyMarkers(out); this.game.sospeso.valleyMarkers(out); this.game.palazzo.valleyMarkers(out); this.game.vicolo.valleyMarkers(out); this.game.grotta.valleyMarkers(out); this.game.torta.valleyMarkers(out); this.game.timidi.valleyMarkers(out); this.game.minuto.valleyMarkers(out); this.game.flipper.valleyMarkers(out); this.game.guardia.valleyMarkers(out); this.game.cena.valleyMarkers(out); this.game.golf.valleyMarkers(out); this.game.tasca.valleyMarkers(out); this.game.alba.valleyMarkers(out); this.game.seta.valleyMarkers(out); this.game.cuscini.valleyMarkers(out); this.game.traslochi.valleyMarkers(out); this.game.stormo.valleyMarkers(out); this.game.mazzo.valleyMarkers(out); this.game.fila.valleyMarkers(out); this.game.barchetta.valleyMarkers(out); this.game.gregge.valleyMarkers(out); this.game.crepe.valleyMarkers(out); this.game.corda.valleyMarkers(out); this.game.vespera.valleyMarkers(out); this.game.carillon.valleyMarkers(out); this.game.grinza.valleyMarkers(out); this.game.strappo.valleyMarkers(out); this.game.ponte.valleyMarkers(out); this.game.cortile.valleyMarkers(out); this.game.scacchi.valleyMarkers(out); this.game.drago.valleyMarkers(out); this.game.freccia.valleyMarkers(out); this.game.polvere.valleyMarkers(out); this.game.onda.valleyMarkers(out); this.game.scarpe.valleyMarkers(out); this.game.vaso.valleyMarkers(out); this.game.rigattiere.valleyMarkers(out); this.game.sportello.valleyMarkers(out); this.game.modellino.valleyMarkers(out); this.game.radio.valleyMarkers(out); this.game.clessidra.valleyMarkers(out); this.game.tinta.valleyMarkers(out); this.game.naso.valleyMarkers(out); this.game.lastra.valleyMarkers(out); this.game.binari.valleyMarkers(out); this.game.fili.valleyMarkers(out); this.game.funivia.valleyMarkers(out); this.game.caduta.valleyMarkers(out); this.game.punta.valleyMarkers(out); this.game.insonni.valleyMarkers(out); this.game.sapone.valleyMarkers(out); this.game.madre.valleyMarkers(out); this.game.ago.valleyMarkers(out); this.game.bacchetta.valleyMarkers(out); this.game.organo.valleyMarkers(out); this.game.sea.markers(out); this.game.forge.markers(out); this.game.tower.markers(out); this.game.fox.markers(out); this.game.mine.markers(out); this.game.orto.markers(out); this.game.lenta.markers(out); this.game.mercato.markers(out); this.game.masks.markers(out); this.game.borgo.markers(out); this.game.maestro.markers(out);
    if (this.mare && (S.flags.horse || S.flags.horseQuest)) out.push({ x: S.flags.horse ? this.mare.pos.x : HORSE_HOME[0], z: S.flags.horse ? this.mare.pos.z : HORSE_HOME[1], color: '#f4f0e6', r: 5 });
    if (this.game.festa?.on && !S.flags.danced) out.push({ x: -4.6, z: 36.2, color: '#ffb040', shape: 'star' });
    const SN = this.game.snow, F = S.flags;
    if (F.snowQuest && !S.songs.snow) FROST.forEach(([x, z], i) => { if (!F['frost' + i]) out.push({ x, z, color: '#bfe4ff', shape: 'star', r: 7 }); });
    const SK = this.game.sky, IS = this.game.isles, p0 = this.game.player.pos;
    for (const c of CAMPS) out.push({ x: c[0], z: c[1], color: '#ff9a48', r: 4 });
    if (F.skyQuest && !F.skyOpen) out.push({ x: WHEEL[0], z: WHEEL[1], color: '#a8f0c8', shape: 'star', r: 8 });
    if (F.skyOpen && !S.songs.whale) for (const b of IS.bells) if (!b.done) out.push({ x: b.base.x, z: b.base.z, color: '#ffd98a', shape: 'star', r: 7, near: p0.y < SKY_Y });
    if (F.skyOpen && !S.songs.whale && IS.bells.every((b) => b.done)) out.push({ x: IS.land.altar.x, z: IS.land.altar.z, color: '#a8e4ff', shape: 'star', r: 8 });
    if (SK.on) for (const d of SK.drafts) if (d.high ? p0.y > SKY_Y && d.when() : !d.when || d.when()) out.push({ x: d.x, z: d.z, color: '#a8f0ff', r: 4.5 });
    if (SK.race) { const R = RINGS[SK.race.n]; out.push({ x: R[0], z: R[2], color: '#ffd24a', shape: 'star', r: 8 }); }
    else if (SK.on) for (const f of SK.feathers) if (!F['piuma' + f.i]) out.push({ x: f.x, z: f.z, color: '#ffc830', shape: 'square', r: 4.5, near: true });
    if (SN.building) out.push({ x: MAN[0], z: MAN[1], color: '#d8ecff', shape: 'star' });
    if (SN.star && SN.star.visible) out.push({ x: SN.star.position.x, z: SN.star.position.z, color: '#ffe070', shape: 'star', r: 6, near: !SN.waltz });
    if (this.game.race.active) { const G = this.game.race.gates[this.game.race.next]; out.push({ x: G.x, z: G.z, color: '#ffd24a', shape: 'star', r: 8 }); }
    if (S.flags.lightQuest && !S.flags.kingCrab) out.push({ x: L.crabKing[0], z: L.crabKing[1], color: '#ff9a70', r: 6 });
    for (const e of this.entities) if (e.npc && e.marker && e.marker(this.game)) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', r: 6 });
    // Lena's letters still out there show on the minimap once close by
    if (S.flags.lenaQuest && !S.flags.lenaDone) for (const e of this.entities) if (e.letter && !S.flags['letter' + e.id]) out.push({ x: e.pos.x, z: e.pos.z, color: '#f4ead2', shape: 'square', r: 4.5, near: true });
    // the prospector's map: heart pieces and chests still waiting (only shown on the minimap when close)
    if (S.items.map) for (const e of this.entities) {
      if (e.heartPiece && !S.flags['hp' + e.id]) out.push({ x: e.pos.x, z: e.pos.z, color: '#ff6078', shape: 'heart', r: 6, near: true });
      else if (e.lid && e.flag && !S.flags[e.flag]) out.push({ x: e.pos.x, z: e.pos.z, color: '#e8b04a', shape: 'square', r: 5.5, near: true });
    }
    return out;
  }
  // ---------------------------------------------------------------- queries
  isBlocked(x, z, y = 0) {
    if (x > HALF - 12 || Math.abs(z) > HALF - 12 || (x < 12 - HALF && x > SEA_X)) return true; if (y > SKY_Y) return false;
    const h = this.terrain.heightAt(x, z);
    if (h < -0.75 && !this.winter.ice(x, z) && !this.collision.onPlatform(x, z, 1)) { if (!this.onBridge(x, z)) return true; }
    return false;
  }
  onBridge(x, z) { return Math.abs(x - this.bridgePos[0]) < 1.8 && Math.abs(z - this.bridgePos[1]) < 11.5; }
  inPace(p) { return !!this.game.fili?.open && Math.hypot(p.x - FILI[0] - 3, p.z - FILI[1]) < 8; } // nobody gets bitten while watching a puppet show
  isUnsafe(x, z) { return this.winter.ice(x, z); } // the ice is no place to come back to: it may melt
  waterAt(x, z, y = 0) { return y < SKY_Y && this.terrain.heightAt(x, z) < -0.75 && !this.onBridge(x, z) && !this.winter.ice(x, z); }
  cameraFloor(x, z) { const h = Math.max(this.terrain.heightAt(x, z), 0.2), y = this.game.player ? this.game.player.pos.y : 0; if (y < SKY_Y) return h; const q = isleY(x, z); return q < y + 1.5 ? Math.max(h, q) : h; }
  // what Arin walks on, for the footsteps: planks of the bridges and the pier, stone steps, else the terrain's layers
  surfaceAt(x, z, y) { const o = this.collision.onPlatform(x, z, y); return o ? o.surf || 'stone' : y > SKY_Y ? (this.winter.k > 0.6 ? 'snow' : 'grass') : this.winter.ice(x, z) ? 'ice' : this.winter.k > 0.6 ? 'snow' : this.terrain.surfaceAt(x, z); }
  cutGrassAt(x, z, g) {
    const N = this.terrain.N, s = this.terrain.step;
    const i = Math.round((x + HALF) / s), j = Math.round((z + HALF) / s);
    if (i < 0 || j < 0 || i >= N || j >= N) return;
    const v = this.terrain.grassMask[(j * N + i) * 4];
    if (v < 110) return;
    this.terrain.clearGrass(x, z, 1.3);
    const y = this.terrain.heightAt(x, z);
    g.particles.leaves(x, y + 0.3, z, 10, '#7ab84a');
    g.audio.play('grass', { vol: 0.6 });
    const r = Math.random();
    if (r < 0.12) g.spawnPickup('gem', new THREE.Vector3(x, y + 0.4, z));
    else if (r < 0.16 && g.save.hp < g.save.maxHp) g.spawnPickup('heart', new THREE.Vector3(x, y + 0.4, z));
  }
  // the places Arin can hear: the river's babble along its course, the lake lapping at its shore, the mill's sails
  // sweeping past, the wind blowing harder up high and by the cliffs; each panned to where it lies on screen
  placeSounds(dt, lp) {
    const g = this.game, A = g.audio; if (!A) return;
    const cam = g.camera; _pr.set(1, 0, 0).applyQuaternion(cam.quaternion);
    const pan = (x, z) => { const vx = x - cam.position.x, vz = z - cam.position.z; return clamp((vx * _pr.x + vz * _pr.z) / Math.max(6, Math.hypot(vx, vz)), -0.85, 0.85); };
    let best = 1e9, bx = 0, bz = 0; const R = L.river;
    for (let i = 0; i < R.length - 1; i++) {
      const [ax, az] = R[i], [cx, cz] = R[i + 1], dx = cx - ax, dz = cz - az;
      const u = clamp(((lp.x - ax) * dx + (lp.z - az) * dz) / (dx * dx + dz * dz), 0, 1), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(lp.x - px, lp.z - pz);
      if (d < best) { best = d; bx = px; bz = pz; }
    }
    const rk = clamp(1 - (best - 5) / 32, 0, 1), rv = rk * rk * 0.16;
    const ex = (lp.x - L.lake[0]) * 0.85, ez = lp.z - L.lake[1], de = Math.hypot(ex, ez) || 1, shore = de - L.lakeR;
    const lk = clamp(1 - Math.max(0, shore) / 30, 0, 1), sea = clamp(1 - Math.max(0, lp.x + 157) / 42, 0, 1) * (lp.x < SEA_X ? 1 : clamp((78 - Math.abs(lp.z - 18)) / 20, 0, 1)), swell = 0.75 + 0.45 * Math.sin((this.seaT = (this.seaT || 0) + dt) * 0.9), lv = Math.max(lk * lk * 0.12, sea * sea * 0.22 * swell);
    const sx = L.lake[0] + ex / de * L.lakeR / 0.85, sz = L.lake[1] + ez / de * L.lakeR;
    const cliff = Math.hypot(lp.x - L.windTemple[0], lp.z - L.windTemple[1]);
    const w = clamp(Math.max((lp.y - 7) / 10, 1 - (cliff - 25) / 45), 0, 1);
    const up = clamp(1 - (lp.y - 14) / 34, 0.02, 1); A.setPlaces({ river: [rv * up, pan(bx, bz)], lake: [lv * up, lp.x < SEA_X ? 0 : sea > 0.05 ? pan(-165, lp.z) : shore < 0 ? pan(L.lake[0], L.lake[1]) * 0.3 : pan(sx, sz)], wind: w });
    if (rv > 0.03 && Math.random() < dt * 4 * rv / 0.16) A.play('gurgle', { vol: rv / 0.16, pan: pan(bx + (Math.random() - 0.5) * 6, bz + (Math.random() - 0.5) * 6), pitch: 0.8 + Math.random() * 0.5 });
    // a sail sweeps down every quarter turn of the hub; the timber creaks now and then
    const md = Math.hypot(lp.x - L.mill[0], lp.z - L.mill[1]), mk = clamp(1 - md / 38, 0, 1) * clamp(1 - (lp.y - 24) / 26, 0, 1);
    this.millPh = (this.millPh || 0) + dt * (this.millSpin || 0);
    if (this.millPh > Math.PI / 2) { this.millPh -= Math.PI / 2; if (mk > 0.05) A.play('sail', { vol: mk * mk * 1.4, pan: pan(L.mill[0], L.mill[1]) }); }
    if (mk > 0.15 && this.millSpin > 0.1 && Math.random() < dt * 0.15) A.play('creak', { vol: mk * mk * 1.5, pan: pan(L.mill[0], L.mill[1]), pitch: 0.85 + Math.random() * 0.3 });
    this.placeVol = { river: rv, lake: lv, wind: w, mill: mk };
  }
  drawMap(c, scale, player) { this.game.sea.chart(c, scale, player); }
  areaAt(x, z) {
    if (x < SEA_X) return 'sea';
    const d = (p) => Math.hypot(x - p[0], z - p[1]);
    if (d(L.village) < L.villageR + 4) return 'village';
    if (d(L.tree) < 24) return 'tree';
    if (d(L.ruins) < L.ruinsR + 8) return 'ruins';
    if (Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]) < L.lakeR + 10) return 'lake';
    if (z < -122) return 'temple';
    if (x < -126 && z > 5 && z < 84) return 'coast';
    if (Math.hypot(x - L.windTemple[0], z - L.windTemple[1]) < L.windR + 34) return 'cliffs';
    if (Math.hypot(x - L.mount[0] + 6, z - L.mount[1]) < 46) return 'mount';
    if (z < -38) return 'forest';
    return 'field';
  }
  // where a flame can drink: the camps, and the bowls of the ember gate
  fires() { return [...this.game.cooking.camps.map((c) => ({ x: c.x, y: c.y + 0.5, z: c.z, r: 2.4 })), ...this.emberGate.bowls.filter((b) => b.lit).map((b) => ({ x: b.pos.x, y: b.pos.y + 1.4, z: b.pos.z, r: 2.7 }))]; }
  // ---------------------------------------------------------------- nature
  buildNature() {
    const r = mulberry32(2024);
    const trees = []; const occ = new Map();
    const key = (x, z) => Math.floor(x / 3) + ',' + Math.floor(z / 3);
    const near = (x, z, rad) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = occ.get((Math.floor(x / 3) + i) + ',' + (Math.floor(z / 3) + j)); if (a) for (const p of a) if (Math.hypot(p[0] - x, p[1] - z) < rad) return true; } return false; };
    const paths = [L.path, L.pathRuins, L.pathLake, L.pathMill, L.pathWind];
    // the rim of the valley has changed shape since: what would now hang from a cliff or stand in the sea is left out
    const moved = (x, z) => x < -108 || (x > 50 && z > 58) || Math.max(Math.abs(x) * 0.95, Math.abs(z)) > 134;
    const unfit = (x, z, lo, steep) => this.terrain.heightAt(x, z) < lo || slopeAt(x, z) > steep;
    const excluded = (x, z, pad = 0) => {
      for (const p of paths) if (distPolyline(x, z, p) < 4.5 + pad) return true;
      if (Math.hypot(x - L.village[0], z - L.village[1]) < L.villageR + 3) return true;
      if (Math.hypot(x - L.tree[0], z - L.tree[1]) < 17) return true;
      if (Math.hypot(x - L.ruins[0], z - L.ruins[1]) < L.ruinsR + 1) return true;
      if (Math.hypot((x - L.temple[0]) * 0.9, z - L.temple[1]) < L.templeR + 6) return true;
      if (distPolyline(x, z, L.river) < 9) return true;
      if (Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]) < L.lakeR + 5) return true;
      if (Math.hypot(x - L.mill[0], z - L.mill[1]) < 9) return true;
      if (Math.hypot(x - L.windTemple[0], z - L.windTemple[1]) < L.windR + 4) return true;
      return false;
    };
    for (let i = 0; i < 12000 && trees.length < 1350; i++) {
      const x = (r() * 2 - 1) * 172, z = (r() * 2 - 1) * 172;
      const forest = z < -36 && z > -132 && Math.abs(x) < 125;
      const edge = Math.max(Math.abs(x), Math.abs(z)) > 140;
      let p = forest ? 0.95 : edge ? 0.38 : Math.abs(x) > 60 ? 0.2 : 0.06;
      if (r() > p) continue;
      if (excluded(x, z, forest ? 0 : 2)) continue;
      const h = this.terrain.heightAt0(x, z);
      if (h > 26 || h < 0.6) continue;
      if (slopeAt(x, z, true) > 0.95) continue;
      const spacing = forest ? 3.0 : 5;
      if (near(x, z, spacing)) continue;
      const t = r();
      const type = h > 14 || (forest && t < 0.35) ? 'pine' : t < 0.82 ? 'broad' : 'birch';
      const s = (forest ? 1.0 : 0.85) + r() * 0.55;
      const autumn = !forest && type === 'broad' && r() < 0.15;
      const lost = moved(x, z) && unfit(x, z, 0.6, 1.0);
      trees.push({ x, y: this.terrain.heightAt(x, z), gone: lost, z, s, rot: r() * 6.28, type, hs: r() * 0.2, tint: autumn ? '#ffb060' : forest && r() < 0.2 ? '#c8e0a0' : null });
      const k = key(x, z); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([x, z]);
    }
    // a few hand-placed trees around village
    for (const [x, z] of [[-30, 30], [30, 22], [-34, 60], [34, 64], [-6, 82], [10, 80], [-40, 40], [38, 40]]) trees.push({ x, y: this.terrain.heightAt(x, z), z, s: 1.1, rot: x, type: 'broad', tint: null });
    // the lighthouse and its path came after the woods were sown: what grew there is taken away, nothing else moves
    const lap = [...L.race, L.race[0]], cleared = (x, z, w) => nearRoad(x, z, w + 4.4) || Math.hypot(x - CASA[0], z - CASA[1]) < w + 4.6 || Math.hypot(x - CASA[0] - 5.5, z - CASA[1]) < w + 2.6 || Math.hypot(x - FUNI[0] - 3.2, z - FUNI[1] - 0.4) < w + 5.2 || Math.hypot(x - FUNI[0] + 0.8, z - FUNI[1] - 7.5) < w + 2.4 || Math.hypot(x - CANNE[0], z - CANNE[1]) < w + 6.5 || Math.hypot(x - TORRETTA[0], z - TORRETTA[1]) < w + 3.4 || Math.hypot(x - CONCHIGLIA[0], z - CONCHIGLIA[1]) < w + 4 || Math.hypot(x - CANCELLO[0], z - CANCELLO[1]) < w + 7.5 || Math.hypot(x - TAVOLO[0], z - TAVOLO[1]) < w + 3.6 || Math.hypot(x - RIMESSA[0], z - RIMESSA[1]) < w + 7.5 || Math.hypot(x - PORTONE[0] - 0.7, z - PORTONE[1] - 1.8) < w + 4.6 || Math.hypot(x - GUSCIO[0] - 1, z - GUSCIO[1] + 0.9) < w + 3.8 || Math.hypot(x - CESTO[0], z - CESTO[1]) < w + 4.4 || Math.hypot(x - BOTTEGA[0] - 0.4, z - BOTTEGA[1] + 1.9) < w + 6.6 || Math.hypot(x - SOGLIA[0], z - SOGLIA[1]) < w + 4.2 || Math.hypot(x - FERMO[0], z - FERMO[1]) < w + 4.8 || Math.hypot(x - GANCIO[0], z - GANCIO[1]) < w + 4.2 || Math.hypot(x - FOGLIO[0] - 1.4, z - FOGLIO[1] + 0.7) < w + 4.4 || Math.hypot(x - ARCO[0], z - ARCO[1]) < w + 2.6 || Math.hypot(x - POZZA[0], z - POZZA[1]) < w + 4 || Math.hypot(x - CAMPANA[0], z - CAMPANA[1]) < w + 4.2 || Math.hypot(x - RIVAT[0], z - RIVAT[1]) < w + 4 || Math.hypot(x - GLOBO[0], z - GLOBO[1]) < w + 2.8 || Math.hypot(x - FLIP[0], z - FLIP[1]) < w + 3.8 || Math.hypot(x - GUANCIALE[0] - 0.6, z - GUANCIALE[1] + 1) < w + 4 || Math.hypot(x - OSTERIA[0] - 0.6, z - OSTERIA[1] - 1.4) < w + 6 || Math.hypot(x - PRATO[0], z - PRATO[1]) < w + 5 || Math.hypot(x - TENDA[0], z - TENDA[1]) < w + 6 || Math.hypot(x - SALITA[0], z - SALITA[1]) < w + 3.4 || Math.hypot(x - PORTA[0], z - PORTA[1]) < w + 4.6 || STALLS.some((q) => Math.hypot(x - q[0], z - q[1]) < w + 0.7) || distPolyline(x, z, L.pathLight) < w || distPolyline(x, z, L.pathEmber) < w || distPolyline(x, z, L.pathTower) < w - 0.6 || Math.hypot(x - L.tower[0], z - L.tower[1]) < w + 5.6 || Math.hypot(x - L.den[0], z - L.den[1]) < w + 3.4 || (Math.abs(x - L.orto[0]) < w + 5.6 && Math.abs(z - L.orto[1]) < w + 4) || Math.hypot(x - L.mine[0] + 1.5, z - L.mine[1]) < w + 4.6 || Math.hypot(x - L.mine[0] + 6, z - L.mine[1]) < w + 2.6 || Math.hypot(x - L.den[0] + 3.4, z - L.den[1]) < w + 2.4 || Math.hypot(x - L.mount[0], z - L.mount[1]) < 27 + w || Math.hypot(x - L.ember[0], z - L.ember[1]) < L.emberR + w || L.pools.some((c) => Math.hypot(x - c[0], z - c[1]) < c[2] + 4 + w) || Math.hypot(x - L.forge[0], z - L.forge[1]) < w + 3.4 || CAMPS.some((c) => Math.hypot(x - c[0], z - c[1]) < w + 1.9) || distPolyline(x, z, lap) < w + 0.6 || Math.hypot(x - L.coast[0], z - L.coast[1]) < L.coastR + 2 || Math.hypot(x - L.crabKing[0], z - L.crabKing[1]) < 17;
    this.treeList = trees.filter((t) => !t.gone && !cleared(t.x, t.z, 3.6) && Math.hypot(t.x - WHEEL[0], t.z - WHEEL[1]) > 11); this.treeList.push(...isleTrees());
    this.trees = createForest(this.treeList, this.scene, this.collision);
    this.woods = createWoods(this.game.renderer, this.treeList, raw('bark'), this.game.settings.quality); this.scene.add(this.woods);
    // rocks
    const rocks = [];
    for (let i = 0; i < 900 && rocks.length < 260; i++) {
      const x = (r() * 2 - 1) * 175, z = (r() * 2 - 1) * 175;
      const h = this.terrain.heightAt0(x, z);
      const edge = Math.max(Math.abs(x), Math.abs(z)) > 135;
      const bank = distPolyline(x, z, L.river) < 12;
      if (!edge && !bank && r() > 0.25) continue;
      if (excluded(x, z, 1) && !bank) continue;
      if (bank && distPolyline(x, z, L.path) < 6) continue;
      const s = edge ? 1.5 + r() * 4 : 0.4 + r() * 1.2;
      // sit the rock on the lowest ground around it so it never hangs off a slope
      let lo = h; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; lo = Math.min(lo, this.terrain.heightAt0(x + Math.cos(a) * s * 0.9, z + Math.sin(a) * s * 0.9)); }
      if (h - lo > s * 1.6) continue;
      const rock = { x, y: Math.min(h - s * 0.15, lo + s * 0.1), z, s, rot: r() * 6.28, tilt: (r() - 0.5) * 0.4, sx: 0.8 + r() * 0.6, sy: 0.7 + r() * 0.5 };
      if (moved(x, z)) {
        // big boulders only where the slope can hold them, and sunk into it
        const T = this.terrain, h1 = T.heightAt(x, z); let l1 = h1; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; l1 = Math.min(l1, T.heightAt(x + Math.cos(a) * s * 0.9, z + Math.sin(a) * s * 0.9)); }
        if (slopeAt(x, z) > 0.7 || h1 - l1 > s * 0.9 || h1 < -1.5) rock.gone = true; rock.y = l1 - s * 0.12;
      }
      rocks.push(rock);
    }
    // ruins rubble
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 6 + r() * 12; const x = L.ruins[0] + Math.cos(a) * d, z = L.ruins[1] + Math.sin(a) * d; rocks.push({ x, y: this.terrain.heightAt(x, z) - 0.1, z, s: 0.5 + r() * 0.6, rot: r() * 6, sx: 1.3, sy: 0.6 }); }
    this.rocks = createRocks(rocks.filter((o) => !o.gone && !cleared(o.x, o.z, 2.2 + o.s)), this.scene, this.collision);
    // bushes along paths and village edge (entities)
    this.bushSpots = [];
    const nearNPC = (x, z, rad) => NPCS.some((n) => Math.hypot(n.x - x, n.z - z) < rad);
    for (let i = 0; i < 2000 && this.bushSpots.length < 110; i++) {
      const x = (r() * 2 - 1) * 150, z = (r() * 2 - 1) * 150;
      const dp = Math.min(...paths.map((p) => distPolyline(x, z, p)));
      const dv = Math.hypot(x - L.village[0], z - L.village[1]);
      const ok = (dp > 4 && dp < 8) || (dv > L.villageR - 2 && dv < L.villageR + 6) || (z < -38 && z > -125 && r() < 0.2);
      if (!ok) continue;
      if (distPolyline(x, z, L.river) < 9 || Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]) < L.lakeR + 2) continue;
      if (dv < L.villageR - 3) continue;
      if (Math.hypot((x - L.temple[0]) * 0.9, z - L.temple[1]) < L.templeR + 4) continue;
      if (this.terrain.heightAt0(x, z) > 14 || slopeAt(x, z, true) > 0.7) continue;
      if (near(x, z, 2) || nearNPC(x, z, 3.5)) continue;
      this.bushSpots.push([x, z, r() < 0.2]);
    }
    this.bushSpots = this.bushSpots.filter(([x, z]) => (!moved(x, z) || !unfit(x, z, 0.6, 0.8)) && !cleared(x, z, 3));
    // ground decor: ferns, shrub clumps, logs, stumps, mushrooms
    const spots = { ferns: [], bushes: [], logs: [], stumps: [], shrooms: [] };
    const okGround = (x, z, pad = 0) => { const h = this.terrain.heightAt0(x, z); return h > 0.5 && h < 22 && slopeAt(x, z, true) < 0.8 && !excluded(x, z, pad) && !nearNPC(x, z, 2.5); };
    for (let i = 0; i < 26000; i++) {
      const x = (r() * 2 - 1) * 165, z = (r() * 2 - 1) * 165;
      const forest = z < -36 && z > -132 && Math.abs(x) < 125;
      const u = r();
      if (forest) {
        if (spots.ferns.length < 1100 && u < 0.5) { if (okGround(x, z, -2)) spots.ferns.push([x, z, 0.8 + r() * 0.7, r() * 6.28]); }
        else if (spots.shrooms.length < 170 && u < 0.58) { if (okGround(x, z, -1) && near(x, z, 3.5)) spots.shrooms.push([x, z]); }
        else if (spots.logs.length < 50 && u < 0.6) { if (okGround(x, z, 1) && !near(x, z, 3.2)) { spots.logs.push([x, z, r() * 6.28]); const k = key(x, z); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([x, z]); } }
        else if (spots.stumps.length < 55 && u < 0.62) { if (okGround(x, z, 0) && !near(x, z, 2)) spots.stumps.push([x, z]); }
        else if (spots.bushes.length < 520 && u < 0.7) { if (okGround(x, z, -1) && !near(x, z, 1.5)) spots.bushes.push([x, z, 0.8 + r() * 0.6, r() * 6.28]); }
      } else {
        const nearTree = near(x, z, 6);
        if (spots.bushes.length < 520 && u < (nearTree ? 0.35 : 0.06)) { if (okGround(x, z, 0) && !near(x, z, 1.6)) spots.bushes.push([x, z, 0.7 + r() * 0.7, r() * 6.28]); }
        else if (spots.ferns.length < 1500 && u < (nearTree ? 0.6 : 0.08)) { if (okGround(x, z, 0)) spots.ferns.push([x, z, 0.6 + r() * 0.5, r() * 6.28]); }
        else if (spots.stumps.length < 80 && u < 0.62 && nearTree) { if (okGround(x, z, 1) && !near(x, z, 2)) spots.stumps.push([x, z]); }
        else if (spots.logs.length < 70 && u < 0.625 && nearTree) { if (okGround(x, z, 2) && !near(x, z, 3.2)) spots.logs.push([x, z, r() * 6.28]); }
      }
    }
    for (const k in spots) spots[k] = spots[k].filter(([x, z]) => (!moved(x, z) || !unfit(x, z, 0.6, 0.9)) && !cleared(x, z, 2.6));
    this.decor = createDecor(spots, (x, z) => this.terrain.heightAt(x, z), this.scene, this.collision);
    this.decorCounts = Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.length]));
  }
  // ---------------------------------------------------------------- village
  buildVillage() {
    const ctx = { collision: this.collision };
    const g = (x, z) => this.terrain.heightAt(x, z);
    this.houses = []; const V = new THREE.Group(); V.name = 'villageStatic'; this.scene.add(V);
    const face = (x, z) => Math.atan2(L.village[0] - x, L.village[1] - z);
    const H = [
      { id: 'home', x: -20, z: 32, w: 7, d: 6, seed: 1 },
      { id: 'orla', x: -14, z: 63, w: 9, d: 7, h: 3.8, roof: 'roofBlue', rh: 3.2, seed: 2 },
      { id: 'shop', x: 20, z: 30, w: 8, d: 6, seed: 3, roof: 'roofMoss' },
      { x: 22, z: 52, w: 6.5, d: 5.5, seed: 4 },
      { x: -26, z: 47, w: 6, d: 6, seed: 5, roof: 'roofMoss' },
      { x: 13, z: 66, w: 6, d: 5, seed: 6 },
      { x: -13, z: 15, w: 6, d: 5.5, seed: 7 }, // only Orla's house has a blue roof (the first objective names it)
      { x: 14, z: 13, w: 6.5, d: 5, seed: 8 },
    ];
    for (const h of H) {
      const rot = face(h.x, h.z); const y = Math.min(g(h.x - 3, h.z - 3), g(h.x + 3, h.z + 3), g(h.x, h.z)) - 0.1;
      const m = B.house({ ...h, y, rot }, ctx); V.add(m);
      m.userData.id = h.id; m.userData.w = h.w; m.userData.d = h.d; this.houses.push(m);
      m.updateMatrixWorld(true);
      m.userData.smokeWorld = m.localToWorld(m.userData.chimney.clone());
    }
    this.well = B.well(5, g(5, 38), 38, ctx); V.add(this.well);
    // stalls
    V.add(B.stall(15, g(15, 35), 35, face(15, 35), ctx, 'cloth'));
    V.add(B.stall(-7, g(-7, 47), 47, face(-7, 47), ctx, 'clothB'));
    // lanterns along main street
    this.lanterns = [];
    for (const [x, z] of [[-3.5, 24], [3.5, 30], [-3.5, 52], [3.5, 58], [8, 44], [-9, 36], [-3.5, 10], [3.5, 6], [-17, 26], [17, 25], [-10, 58], [-3, 76]]) {
      const l = B.lantern(x, g(x, z), z, ctx); V.add(l); this.lanterns.push(l.userData.light);
    }
    // barrels, crates and everyday clutter
    const D = new Dresser(this.scene, this.collision, g);
    if (D.ok()) {
      const shop = this.houses.find((h) => h.userData.id === 'shop');
      dressVillage(D, this.houses, { stalls: [[15, 35], [-7, 47]], shop: shop && [shop.position.x, shop.position.z, shop.rotation.y], training: [12, 5], farms: [[-31, 13], [31, 15], [-42, 64]], camp: [46, 18, 0.8], gate: [0, 4] });
      this.dressMeshes = D.finish();
    } else {
      for (const [x, z] of [[24.5, 27], [25, 28.5], [-24, 30], [-16.5, 66], [17, 68], [-28, 50]]) V.add(B.barrel(x, g(x, z), z, ctx));
      for (const [x, z, s] of [[24, 33, 1], [23.5, 34.3, 0.7], [-30, 44, 1], [9, 63, 1]]) V.add(B.crate(x, g(x, z), z, s, x * 0.3, ctx));
    }
    // fences around fields
    const fences = [[[-36, 20], [-36, 8]], [[-36, 8], [-22, 2]], [[22, 2], [36, 8]], [[36, 8], [36, 22]], [[30, 70], [20, 78]], [[-20, 78], [-30, 70]]];
    for (const [a, b] of fences) V.add(B.fence(a[0], a[1], b[0], b[1], g, ctx));
    // training dummies
    // (the training dummies are entities of their own: they wobble when hit, so they stay out of the baked village)
    this.dummyObjs = [[10, 6], [14, 4]].map(([x, z]) => B.dummy(x, g(x, z), z, ctx));
    // Tomas's shooting line: a low rail towards the river, straw bales on either side, a painted sign
    {
      const [sx, sz] = RANGE.stand;
      V.add(B.fence(sx - 1.1, sz - 1.75, sx + 3.1, sz - 1.75, g, ctx));
      V.add(B.strawBale(sx + 4.1, g(sx + 4.1, sz - 1.7), sz - 1.7, 0.35, ctx));
      V.add(B.strawBale(sx + 4.3, g(sx + 4.3, sz - 0.3), sz - 0.3, 1.5, ctx));
      V.add(B.signpost(sx + 5.8, g(sx + 5.8, sz + 0.4), sz + 0.4, -0.75, ['Tiro al', 'bersaglio'], ctx));
    }
    // village gate arch north
    {
      const m = B.mats(); const gy = g(0, 4);
      for (const s of [-1, 1]) { const p = B.box(0.5, 4.2, 0.5, m.beam, s * 4, gy + 2.1, 4); V.add(p); this.collision.addCircle(s * 4, 4, 0.35, gy - 1, gy + 4); }
      V.add(B.box(9.2, 0.4, 0.5, m.beam, 0, gy + 4.1, 4));
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#7a3a2a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#f0e0c0'; x.font = 'bold 64px Georgia, serif'; x.textAlign = 'center'; x.fillText('VENTORA', 256, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), side: THREE.DoubleSide }));
      banner.position.set(0, gy + 3.5, 4.1); V.add(banner);
    }
    this.mill = B.windmill(L.mill[0], g(L.mill[0], L.mill[1]) - 0.2, L.mill[1], ctx); this.scene.add(this.mill);
    // bridge over river on main path
    const by = 0.9; this.bridgePos = [0, -9.5];
    V.add(B.bridge(0, by, -9.5, 23, 3.2, 0, ctx));
    // Gino's hen pen
    { const P = PEN, r = 2.6, c = [[P.x - r, P.z - r], [P.x + r, P.z - r], [P.x + r, P.z + r], [P.x - r, P.z + r]];
      for (let i = 0; i < 4; i++) V.add(B.fence(c[i][0], c[i][1], c[(i + 1) % 4][0], c[(i + 1) % 4][1], g, ctx)); }
    // fishing pier on the west shore of the lake
    V.add(B.pier(51, 76.5, 30, 0.45, 3.0, ctx));
    { const l = B.lantern(75.7, 0.45, 28.75, ctx); V.add(l); this.lanterns && this.lanterns.push(l.userData.light); }
    // the lighthouse on the western headland, the keeper's cottage and a boat pulled up on the beach
    { const [lx, lz] = L.light; this.light = lighthouse(lx, L.coastY - 0.15, lz, 1.2, ctx); this.scene.add(this.light);
      const yard = keeperYard(-141.4, 67, g, ctx); V.add(yard); const home = yard.children[0]; home.userData.w = 5.2; home.userData.d = 4.6; this.houses.push(home); yard.updateMatrixWorld(true); home.userData.smokeWorld = home.localToWorld(home.userData.chimney.clone());
      const l = B.lantern(-140.6, g(-140.6, 54.2), 54.2, ctx); V.add(l); this.lanterns.push(l.userData.light);
      const by2 = g(-153.4, 39); this.scene.add(rowboat(-153.4, by2 - 0.02, 39, 1.9, 0.16)); this.collision.addBox(-153.4, 39, 0.7, 1.7, 1.9, by2 - 1, by2 + 0.7);
      V.add(B.signpost(-33.5, g(-33.5, 51.5), 51.5, 0.9, ['Faro', '← Costa'], ctx));
      this.ship = sailShip(); this.ship.visible = false; this.scene.add(this.ship); }
    // signposts
    V.add(B.signpost(4.5, g(4.5, 0), 0, 0.3, ['Selva Antica', 'Tempio ↑'], ctx));
    V.add(B.signpost(-8, g(-8, -28), -28, -0.8, ['← Rovine', 'del Sole'], ctx));
    V.add(B.signpost(9, g(9, 27), 27, -1.2, ['Lago', 'Specchio →'], ctx));
    bakeStatic(V);
  }
  buildLandmarks() {
    const ctx = { collision: this.collision };
    const g = (x, z) => this.terrain.heightAt(x, z);
    this.greatTree = B.greatTree(L.tree[0], g(L.tree[0], L.tree[1]) - 0.3, L.tree[1], ctx); this.scene.add(this.greatTree);
    // ruins
    const [rx, rz] = L.ruins; const R = new THREE.Group(); this.scene.add(R);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const x = rx + Math.cos(a) * 11, z = rz + Math.sin(a) * 11; R.add(B.pillar(x, g(x, z) - 0.2, z, 3 + (i % 3) * 1.5, i % 3 !== 0, i, ctx)); }
    this.tablet = B.tablet(rx, g(rx, rz), rz - 3, 0, ctx); this.scene.add(this.tablet);
    // temple
    const [tx, tz] = L.temple;
    this.temple = B.templeExterior(tx, g(tx, tz - 2), tz + 4, ctx); this.scene.add(this.temple);
    this.templeDoor = new THREE.Vector3(tx, g(tx, tz - 2) + 2.1, tz + 4 - 2.2);
    // stone lanterns on plateau
    for (const [x, z] of [[-8, -124], [8, -124]]) R.add(B.pillar(x, g(x, z), z, 2, false, 3, ctx));
    // wind temple on the eastern cliffs
    { const [wx, wz] = L.windTemple; const wy = g(wx, wz + 2);
      this.windTemple = B.windTempleExterior(wx, wy, wz + 2, ctx); this.scene.add(this.windTemple);
      { const U = this.windTemple.userData; bakeStatic(this.windTemple, [U.vanes, U.whirl, U.rune]); }
      this.windDoor = new THREE.Vector3(wx, wy + 2.1, wz + 2 + 1.6);
      for (const [x, z, h] of [[wx - 13, wz + 12, 3.5], [wx + 13, wz + 12, 2.5], [wx - 16, wz - 2, 4.5]]) R.add(B.pillar(x, g(x, z), z, h, h < 3, 5, ctx));
      if (this.game.save.flags.windOpen) this.openWhirl(true); }
    this.seaTemple = new SeaTemple(this); this.emberGate = new EmberGate(this);
    bakeStatic(R);
    if (this.game.save.flags.templeOpen) this.openSeal(true);
    if (this.game.save.flags.ending) this.greatTree.userData.bloom();
  }
  openWhirl(instant = false) {
    const w = this.windTemple.userData.whirl;
    this.windTemple.userData.whirlCol.enabled = false;
    if (instant) { w.visible = false; return; }
    this.whirlAnim = 0;
  }
  openSeal(instant = false) {
    const s = this.temple.userData.seal;
    this.temple.userData.sealCol.enabled = false;
    if (instant) { s.visible = false; return; }
    this.sealAnim = 0;
  }
  // ---------------------------------------------------------------- inhabitants
  spawnPeople() {
    const g = this.game;
    this.staticEntities = [];
    for (const [x, z, berries] of this.bushSpots) this.staticEntities.push(new Bush(g, x, z, { berries, color: berries ? '#3f7a30' : '#4f8a34' }));
    for (const [x, z] of [[-16, 36], [-15, 37.5], [24, 37], [-22, 56], [17, 47], [-9, 66], [9, 17], [-18, 20], [25.5, 31.5]]) this.staticEntities.push(new Pot(g, x, z));
    g.forge.build(this); g.tower.build(this); g.fox.build(this); g.mine.build(this); g.orto.build(this); g.lenta.build(this); g.mercato.build(this); g.borgo.build(this); g.maestro.build(this); g.fuochi.build(this); g.ora.build(this); g.libro.build(this); g.teatro.build(this); g.gigante.build(this); g.lune.build(this); g.tela.build(this); g.treno.build(this); g.organo.build(this); g.giostre.build(this); g.occhio.build(this); g.zucche.build(this); g.hotel.build(this); g.ghiande.build(this); g.gomitolo.build(this); g.officina.build(this); g.citta.build(this); g.discesa.build(this); g.sospeso.build(this); g.palazzo.build(this); g.vicolo.build(this); g.grotta.build(this); g.torta.build(this); g.timidi.build(this); g.minuto.build(this); g.flipper.build(this); g.guardia.build(this); g.cena.build(this); g.golf.build(this); g.tasca.build(this); g.alba.build(this); g.seta.build(this); g.cuscini.build(this); g.traslochi.build(this); g.stormo.build(this); g.mazzo.build(this); g.fila.build(this); g.barchetta.build(this); g.gregge.build(this); g.crepe.build(this); g.corda.build(this); g.vespera.build(this); g.carillon.build(this); g.grinza.build(this); g.strappo.build(this); g.ponte.build(this); g.cortile.build(this); g.scacchi.build(this); g.drago.build(this); g.freccia.build(this); g.polvere.build(this); g.onda.build(this); g.scarpe.build(this); g.vaso.build(this); g.rigattiere.build(this); g.sportello.build(this); g.modellino.build(this); g.radio.build(this); g.clessidra.build(this); g.tinta.build(this); g.naso.build(this); g.lastra.build(this); g.binari.build(this); g.fili.build(this); g.funivia.build(this); g.caduta.build(this); g.punta.build(this); g.insonni.build(this); g.sapone.build(this); g.madre.build(this); g.ago.build(this); g.bacchetta.build(this);
    for (const def of NPCS) this.staticEntities.push(new NPC(g, def.x, def.z, def));
    g.giornata.build(this);
    // readable things
    this.staticEntities.push(new Readable(g, 4.5, 0.8, [{ s: 'Cartello', t: 'Nord: Selva Antica e Tempio delle Radici.\nSud: l\'Albero Madre.' }]));
    this.staticEntities.push(new Readable(g, -8, -27.2, [{ s: 'Cartello', t: 'Ovest: Rovine del Sole.\nUn tempo qui si cantava al sorgere del giorno.' }]));
    this.staticEntities.push(new Readable(g, 9, 27.8, [{ s: 'Cartello', t: 'Est: Lago Specchio.\nAttenti: l\'acqua è profonda!' }]));
    this.tabletEnt = new Readable(g, L.ruins[0], L.ruins[1] - 1.6, [], { label: 'Esamina' });
    this.tabletEnt.interact.do = () => g.story.tablet();
    this.staticEntities.push(this.tabletEnt);
    // the seal on the temple door can be examined until it opens
    this.sealEnt = new Readable(g, this.templeDoor.x, this.templeDoor.z + 1.6, [], { label: 'Esamina' });
    this.sealEnt.interact.can = () => !g.save.flags.templeOpen; this.sealEnt.interact.do = () => g.story.seal();
    this.staticEntities.push(this.sealEnt);
    this.treeEnt = new Readable(g, L.tree[0], L.tree[1] - 6.5, [], { label: 'Osserva' });
    this.treeEnt.interact.range = 4; this.treeEnt.interact.do = () => g.story.greatTree();
    this.staticEntities.push(this.treeEnt);
    // chests
    this.staticEntities.push(new Chest(g, L.ruins[0] - 13, L.ruins[1] + 6, Math.PI / 2, 'gem20', 'chestRuins'));
    this.staticEntities.push(new Chest(g, L.mill[0] + 4, L.mill[1] + 3.5, 0.6, 'gem20', 'chestMill'));
    this.staticEntities.push(new Chest(g, 128, 40, -Math.PI / 2, 'arrows10', 'chestLake'));
    for (const [id, S] of Object.entries(SECRETS)) {
      const [cx, cz, cy] = S.chest, flag = 'chest' + id[0].toUpperCase() + id.slice(1);
      const chest = new Chest(g, cx, cz, cy, 'heartPiece', flag, { hidden: true, revealFlag: flag + 'Seen' }); this.staticEntities.push(chest);
      if (S.eye) { const [ex, ez, yaw, up, sink] = S.eye, gy = this.terrain.heightAt(ex, ez) + sink;
        this.staticEntities.push(new ValleyEye(g, ex + Math.sin(yaw) * 0.78, gy + up, ez + Math.cos(yaw) * 0.78, yaw, id, chest)); }
      else { const [sx, sz, yaw] = S.stone; this.staticEntities.push(new SongStone(g, sx, sz, yaw, S.song, id, chest, SONG_LINES[id], SONGS)); }
    }
    FIREFLIES.forEach(([x, z], i) => this.staticEntities.push(new GoldenFirefly(g, x, z, i)));
    HEART_PIECES.forEach(([x, z], i) => this.staticEntities.push(new HeartPiece(g, x, z, i)));
    LETTERS.forEach((d, i) => this.staticEntities.push(new WindLetter(g, i, d)));
    for (let i = 0; i < 5; i++) this.staticEntities.push(new Chicken(g, i));
    this.staticEntities.push(this.mare = new Horse(g), new RacePost(g)); { const h = this.houses.find((q) => q.userData.id === 'home'), d = h.localToWorld(new THREE.Vector3(0, 0.4, 3.9)); this.staticEntities.push({ pos: d, alive: true, update() {}, interact: { label: 'Entra in casa', range: 1.9, can: () => g.player.state === 'normal', do: () => g.goHome() } }); }
    g.snow.build(this); g.stagioni.build(this); g.desert.build(this); g.meadow.build(this); g.sky.build(this); g.borgo.air(); g.isles.build(this, g.settings.quality); g.cooking.build(this); g.sea.build(this, B, { collision: this.collision });
    // walls and fences without a top of their own end well below the islands
    for (const l of [...this.collision.grid.values(), this.collision.dynamic]) for (const o of l) if (o.yMax >= 100 && !o.isle && o.yMin < 30) o.yMax = 45;
    for (const o of this.dummyObjs || []) this.staticEntities.push(new TrainingDummy(g, o));
    this.staticEntities.push(...this.emberGate.ents);
    for (const e of this.staticEntities) { this.entities.push(e); if (e.obj) this.scene.add(e.obj); }
  }
  wakeKing() { if (this.entities.some((e) => e.king && e.alive)) return; this.game.addEntity(new KingCrab(this.game, ...L.crabKing)); }
  respawnEnemies() {
    const g = this.game;
    // remove old enemies
    // enemies, their shots and loose drops all go (a dropped gem must not stay in the scene with no update)
    for (const e of this.entities) if ((e.enemy && !e.stays) || e.projectile || e.pickup) { if (e.obj) this.scene.remove(e.obj); if (e.dispose) e.dispose(); e.remove = true; }
    this.entities = this.entities.filter((e) => (!e.enemy || e.stays) && !e.projectile && !e.pickup);
    const list = [];
    // ground spawns never start in water: step outward until dry land
    const dry = ([x, z]) => { for (let r = 0; r < 20; r += 1.5) for (let a = 0; a < 6.28; a += 0.8) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (this.terrain.heightAt(px, pz) > 0.6) return [px, pz]; } return [x, z]; };
    for (const [x, z] of [[26, -12], [32, -24], [-24, -16], [56, 12], [-56, -12], [70, -32], [-70, -40], [48, 60], [-6, -118]].filter(([x]) => (![48, 56, 32, 26].includes(x)) || !g.save?.flags?.ending).map(dry)) list.push(new Slime(g, x, z));
    // a first, easy fight on the way north, right after Orla's lesson
    if (g.save && g.save.flags.gotGear) for (const [x, z] of [[3, -18], [-4, -31]].map(dry)) list.push(new Slime(g, x, z));
    for (const [x, z] of [[25, -66], [-16, -86], [12, -102], g.save?.flags?.ending ? [-62, -84] : [-40, -60]].map(dry)) list.push(new BrambleKnight(g, x, z));
    for (const [x, z] of [[-28, -76], [22, -84], [-30, -100]]) list.push(new Bat(g, x, z));
    // wind wisps drift down from the cliffs while Strix holds the wind
    const F = g.save && g.save.flags;
    if (F && F.ch2 && !F.windBossDead) for (const [x, z] of [[96, -50], [112, -58], [122, -66], [140, -66]]) list.push(new Wisp(g, x, z, { flyH: 2.6 }));
    // the crabs of the western beach; their king only while the lighthouse is missing its lens
    this.kingFight = false;
    if (g.save && g.save.flags.gotGear) for (const [x, z] of [[-150, 13], [-146, 20], [-147, 38], [-152, 45]]) list.push(new Crab(g, x, z));
    if (F && F.lightQuest && !F.kingCrab) list.push(new KingCrab(g, ...L.crabKing));
    if (F && F.skyOpen) list.push(...g.isles.foes());
    // nobody bothers a heron while he fishes
    for (const e of list) if (!g.maestro.quiet(e)) { this.entities.push(e); this.scene.add(e.obj); } else e.dispose?.();
  }
  // ---------------------------------------------------------------- per-frame
  update(dt) {
    const g = this.game, p = g.player;
    const fp = g.mode === 'title' ? g.camera.position : p.pos;
    // the clock stands still while someone talks or a scene plays; and before the first temple the valley keeps a long,
    // golden afternoon: the sun stops low and warm at 0.67 until the temple opens or the Canto del Sole moves the day
    const F = g.save && g.save.flags;
    const hold = g.mode !== 'title' && F && !F.templeOpen && !F.usedSun && this.sky.time >= 0.665 && this.sky.time < 0.68;
    this.sky.update(dt, fp, g.mode === 'dialog' || g.mode === 'cutscene' || hold);
    this.weather.update(dt, g.camera, g.mode !== 'title' && g.level === this);
    this.winter.update(dt, g.camera, g.mode !== 'title' && g.level === this); this.seasons.update(dt, g.camera);
    if (this.culler) this.culler.update(dt, g.camera);
    this.water.update(dt, this.sky);
    this.ripples.update(dt);
    windUniforms.uTime.value += dt; windUniforms.uPlayer.value.copy(p.pos);
    groundUniforms.uShadowR.value = this.sky.shadowHalf || 42; groundUniforms.uRain.value = damp(groundUniforms.uRain.value, this.weather.w || 0, 0.4, dt);
    const tf = this.trees && this.trees.userData.fade;
    if (tf) { if (g.mode === 'title') tf.update(g.camera.position, g.camera.position, dt); else { this._head = this._head || { x: 0, y: 0, z: 0 }; this._head.x = p.pos.x; this._head.y = p.pos.y + 1.4; this._head.z = p.pos.z; tf.update(g.camera.position, this._head, dt); } }
    // windmill
    { const S = g.save; const still = S && S.flags.ending && !S.flags.windDone && g.mode !== 'title';
      this.millSpin = damp(this.millSpin ?? 0.6, still ? 0 : 0.6, 0.6, dt);
      if (this.mill.userData.hub) this.mill.userData.hub.rotation.z += dt * this.millSpin; }
    this.placeSounds(dt, fp);
    // the temple's thorns wither once its Keeper is freed
    if (this.temple && this.temple.userData.brambles) {
      const T = this.temple.userData.brambles, gone = !!(g.save && g.save.flags.bossDead);
      if (g.mode !== 'play' && g.mode !== 'cutscene' && g.mode !== 'dialog') T.scale.setScalar(gone ? 0.001 : 1);
      else T.scale.setScalar(damp(T.scale.x, gone ? 0.001 : 1, 1.2, dt));
      T.visible = T.scale.x > 0.01;
      const D = T.userData.door, shut = !(g.save && g.save.flags.templeOpen);
      if (g.mode !== 'play' && g.mode !== 'cutscene' && g.mode !== 'dialog') D.scale.set(shut ? 1 : 0.001, 1, 1);
      else D.scale.set(damp(D.scale.x, shut ? 1 : 0.001, 1.5, dt), 1, 1);
      D.visible = D.scale.x > 0.01;
    }
    // wind temple: vanes turn faster once the door is open, the whirlwind spins
    if (this.windTemple) {
      const U = this.windTemple.userData, open = g.save && g.save.flags.windOpen;
      U.vanes.rotation.z -= dt * (open ? 0.9 : 0.25);
      // gusts sweep the cliffs (only near them: elsewhere the ribbons stay hidden)
      const near = Math.hypot(p.pos.x - L.windTemple[0], p.pos.z - L.windTemple[1]) < 75;
      if (near && !this.gusts) this.gusts = new Gusts(this.scene, 7, { yMin: 0.6, yMax: 5, spread: 14, dir: -0.5, alpha: 0.85, onSpawn: (pos) => gustSound(g, pos) });
      if (this.gusts) { if (near) this.gusts.update(dt, p.pos); else for (const s of this.gusts.list) s.mesh.visible = false; }
      U.rune.rotation.z += dt * 0.3;
      if (U.whirl.visible) { const wm = U.whirl.userData.mat; wm.uniforms.uTime.value += dt; U.whirl.rotation.y += dt * 2.5;
        if (this.whirlAnim !== undefined) { this.whirlAnim += dt; wm.uniforms.uOp.value = Math.max(0, 1 - this.whirlAnim / 2.5); U.whirl.scale.setScalar(1 + this.whirlAnim * 0.5); if (this.whirlAnim > 2.5) { U.whirl.visible = false; this.whirlAnim = undefined; } }
        else if (Math.random() < dt * 20 && p.pos.distanceToSquared(this.windDoor) < 900) { const a = Math.random() * 6.28, r = 1 + Math.random() * 2.4; this.particles.emit({ x: this.windDoor.x + Math.cos(a) * r, y: this.windDoor.y + Math.random() * 6, z: this.windDoor.z + 0.4 + Math.sin(a) * r, count: 1, vx: -Math.sin(a) * 4, vy: 1.2, vz: Math.cos(a) * 4, velSpread: 0.3, color: '#e8f4ff', alpha: 0.5, alpha2: 0, size: 0.12, size1: 0.04, life: 0.9, drag: 0.5 }); } }
    }
    // night lights
    const night = smoothstep(0.73, 0.79, this.sky.time) + smoothstep(0.27, 0.21, this.sky.time);
    if (this.light) { const S = g.save && g.save.flags || {}; updateLighthouse(this.light, dt, { lit: !!S.lightDone && g.mode !== 'title' || g.mode === 'title', hasLens: !!S.lensSet || g.mode === 'title', night });
      if (this.ship) { const t = (this.shipT = (this.shipT || 0) + dt) * 0.012; this.ship.visible = !!S.lightDone && g.mode !== 'title'; this.ship.position.set(-222 + Math.sin(t * 1.3) * 7, 0.1 + Math.sin(this.shipT * 0.8) * 0.12, 4 + Math.sin(t) * 52); this.ship.rotation.set(Math.sin(this.shipT * 0.7) * 0.03, Math.cos(t) > 0 ? 0 : Math.PI, 0.05 + Math.sin(this.shipT * 0.9) * 0.03); } }
    for (const m of B.nightGlow) m.emissiveIntensity = 0.05 + night * 2.2;
    const focus = g.mode === 'title' ? g.camera.position : p.pos;
    const ls = this.lanterns.slice().sort((a, b) => a.distanceToSquared(focus) - b.distanceToSquared(focus));
    this.lightPool.forEach((l, i) => { const s = ls[i]; if (s) { l.position.copy(s); l.intensity = night * 14; } });
    this.wildlife.winter = this.winter.k > 0.3; if (this.mapGreen && this.wildlife.winter !== (this.mapImage === this.mapSnow)) this.winterMap(this.wildlife.winter); this.wildlife.update(dt, night > 0.5, focus);
    this.fishJumps.update(dt, night > 0.5);
    this.updateNightFoes(dt, night);
    // chimney smoke
    for (const h of this.houses) if (Math.random() < dt * 3) { const s = h.userData.smokeWorld; if (s.distanceToSquared(focus) < 120 * 120) this.particles.smoke(s.x, s.y, s.z); }
    // fireflies ambience at night near player
    if (night > 0.5 && Math.random() < dt * 6) { const a = Math.random() * 6.28, r = 4 + Math.random() * 14; const x = focus.x + Math.cos(a) * r, z = focus.z + Math.sin(a) * r; this.particles.emit({ x, y: this.terrain.heightAt(x, z) + 0.5 + Math.random() * 1.5, z, count: 1, velSpread: 0.25, color: '#c8ff60', color2: '#80ff40', alpha: 1, alpha2: 0, size: 0.15, size1: 0.1, life: 3, drag: 0.5 }); }
    // pollen by day
    if (night < 0.3 && Math.random() < dt * 5) { const a = Math.random() * 6.28, r = 2 + Math.random() * 10; const x = focus.x + Math.cos(a) * r, z = focus.z + Math.sin(a) * r; this.particles.emit({ x, y: this.terrain.heightAt(x, z) + 1 + Math.random() * 2, z, count: 1, velSpread: 0.15, vx: 0.3, color: '#fff8d0', alpha: 0.6, alpha2: 0, size: 0.06, size1: 0.06, life: 4, drag: 0.2, additive: true }); }
    // seal animation
    if (this.sealAnim !== undefined) {
      this.sealAnim += dt; const s = this.temple.userData.seal;
      this.temple.userData.rune.material.opacity = Math.max(0, 1 - this.sealAnim / 2);
      if (this.sealAnim > 1.5) s.position.y = 5.3 - (this.sealAnim - 1.5) * 3;
      if (this.sealAnim > 4) { s.visible = false; this.sealAnim = undefined; }
    }
    // rune pulse
    this.temple.userData.rune.rotation.z += dt * 0.2;
    // area
    const a = p.pos.y > SKY_Y && isleAt(p.pos.x, p.pos.z, 4) ? 'isles' : this.areaAt(p.pos.x, p.pos.z);
    if (g.mode === 'play' && a !== this.area) { this.area = a; g.onAreaChange(a); }
    // music day/night switching
    if (g.mode === 'play') g.updateMusic();
    // temple entrance
    if (g.mode === 'play' && g.save.flags.templeOpen && p.pos.distanceTo(this.templeDoor) < 2.2) g.enterDungeon();
    this.seaTemple.update(dt); this.emberGate.update(dt);
    if (g.mode === 'play' && g.save.flags.windOpen && this.windDoor && p.pos.distanceTo(this.windDoor) < 2.2) g.enterDungeon(false, 'dungeon2');
  }
  // skeletons crawl out of the open fields after dark (never in the village), crumble at dawn
  updateNightFoes(dt, night) {
    const g = this.game, p = g.player, S = g.save;
    if (g.mode === 'title') { if (this.entities.some((e) => e.nightSkeleton)) { for (const e of this.entities) if (e.nightSkeleton) this.scene.remove(e.obj); this.entities = this.entities.filter((e) => !e.nightSkeleton); } return; }
    const live = this.entities.filter((e) => e.nightSkeleton && e.alive && e.state !== 'sink');
    if (night < 0.5) { for (const e of live) e.crumble(); return; }
    for (const e of live) if (this.areaAt(e.pos.x, e.pos.z) === 'village') e.crumble();
    // no bones in the fields before the first temple: the first fights belong to the forest
    if (g.mode !== 'play' || (g.archery && g.archery.active) || (g.race && g.race.active) || g.mercato.near || !S || !S.items.sword || !S.flags.dungeonVisited || night < 0.85 || g.settings.nightFoes === false) return;
    this.nightT = (this.nightT ?? 2.5) - dt;
    if (this.nightT > 0) return;
    this.nightT = 4 + Math.random() * 5;
    const area = this.areaAt(p.pos.x, p.pos.z);
    if (area !== 'field' && area !== 'ruins') return;
    const max = { facile: 2, difficile: 4 }[g.settings.difficulty] || 3;
    if (live.length >= max) return;
    const T = this.terrain, C = this.collision;
    // from the second chapter on, one of them may be a Scheletro Stregone (likelier among the ruins); it rises farther off
    const mage = MAGE_ON && !!S.flags.ch2 && !live.some((e) => e.mage) && Math.random() < (area === 'ruins' ? 0.45 : 0.25);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = mage ? 12 + Math.random() * 5 : 8 + Math.random() * 8;
      const x = p.pos.x + Math.cos(a) * r, z = p.pos.z + Math.sin(a) * r;
      const h = T.heightAt(x, z);
      if (h < 0.6 || this.waterAt(x, z) || this.isBlocked(x, z)) continue;
      const ar = this.areaAt(x, z); if (ar !== 'field' && ar !== 'ruins') continue;
      if (Math.abs(C.heightAt(x, z, h + 2) - h) > 0.25) continue;
      if (Math.abs(T.heightAt(x + 1, z) - h) + Math.abs(T.heightAt(x, z + 1) - h) > 0.9) continue;
      { const rr = C.resolve(x, z, 0.7, h, 1.7); if (rr.hit) continue; }
      if (live.some((e) => Math.hypot(e.pos.x - x, e.pos.z - z) < 3)) continue;
      this.spawnNightFoe(x, z, mage);
      return;
    }
  }
  spawnNightFoe(x, z, mage) { return this.game.addEntity(mage ? new SkeletonMage(this.game, x, z) : new NightSkeleton(this.game, x, z)); }
  playerSpawn(kind) {
    if (kind === 'temple') return { x: this.templeDoor.x, z: this.templeDoor.z + 4.5, yaw: 0 };
    if (kind === 'windTemple') return { x: this.windDoor.x, z: this.windDoor.z + 4.5, yaw: 0 };
    if (kind === 'tideTemple') return { x: L_SEA, z: 16, y: 0.42, yaw: Math.PI / 2 };
    if (kind === 'emberTemple') return { x: L.ember[0] + 2, z: L.ember[1], yaw: -Math.PI / 2 };
    if (kind === 'treeEnd') return { x: 0, z: L.tree[1] - 12, yaw: 0 };
    return { x: -20, z: 38.5, yaw: 1.5 };
  }
}
