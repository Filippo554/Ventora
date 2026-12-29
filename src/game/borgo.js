// The village grows. After the feast of the first chapter Mastro Cirillo sets up a table of plans in the square; Arin chooses what
// comes next and brings the gems, the scaffolding goes up, and after a while the canvas falls: a bakery (a warm loaf every day), a
// glasshouse (the garden grows twice as fast), a clock tower to climb (its bells call the hour you like), an observatory (six
// constellations, game/stelle.js). When all four stand, the table makes room for somebody in bronze.
// save.borgo = { on: the work under way, t: seconds of work, done: {}, stars: {}, loaf: eaten today }; flags: cirillo, statua
import * as THREE from 'three';
import { PLOTS, TAVOLO, forno, serra, torre, osservatorio, cantiere, tavolo, piedistallo } from '../world/borgo.js';
import { FIGURES, Telescopio, Cielo } from './stelle.js';
import { NPC } from '../entities/props.js';
import { Rig, prop, rigsReady } from '../entities/rig.js';
import { HERO_LOOK } from '../entities/player.js';
import { dress } from '../entities/wear.js';
import { noSnow } from '../engine/atmos.js';
import { clamp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { LOAVES } from './cooking.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WORK = 210;
export const OPERE = [
  { id: 'forno', name: 'Il forno', cost: 120, what: { s: 'Mastro Cirillo', t: 'Il forno! Mattoni buoni, bocca larga, legna di quercia. C\'è una fornaia che gira il mondo con una pala in spalla e nessun posto dove usarla.' }, end: [{ s: 'Zelia', t: 'È bellissimo. Aspettate, non piango: è la farina. Va bene, piango, ma anche la farina.' }, { s: 'Zelia', t: 'Sono Zelia. Ogni giorno, per te, c\'è una pagnotta calda. E non si paga: il primo mattone l\'hai messo tu.' }] },
  { id: 'serra', name: 'La serra', cost: 180, what: { s: 'Mastro Cirillo', t: 'Una serra, vicino al tuo orto. Ferro bianco e vetro, sottile come il ghiaccio. Le piante credono che sia sempre primavera, e nessuno le smentisce.' }, end: [{ s: 'Mastro Cirillo', t: 'Centododici vetri, e ne ho rotto solo uno. Con il naso. Non chiedere.' }, { s: 'Mastro Cirillo', t: 'Con questo tepore a due passi, il tuo orto crescerà nella metà del tempo. E passa di notte: in mezzo c\'è un fiore che di giorno si vergogna.' }] },
  { id: 'torre', name: 'La torre dell\'orologio', cost: 260, what: { s: 'Mastro Cirillo', t: 'La torre. Ce l\'ho in testa da quando ero piccolo così. Una scala che ci gira intorno, quattro quadranti, una campana. E da lassù si vede il mare.' }, end: [{ s: 'Mastro Cirillo', t: 'Segna l\'ora giusta da tutti e quattro i lati. Il gallo in cima no, il gallo fa quello che vuole.' }, { s: 'Mastro Cirillo', t: 'Sali fino al balcone e tira la corda: qui l\'ora la decide chi suona. È un segreto dei campanari, quindi adesso lo sanno tutti.' }] },
  { id: 'osservatorio', name: 'L\'osservatorio', cost: 320, what: { s: 'Mastro Cirillo', t: 'Una cupola di rame che gira, con dentro un cannocchiale grande come un tronco. Me l\'ha chiesto un signore che guarda sempre in su. Inciampa spesso.' }, end: [{ s: 'Elpidio', t: 'Si apre! Gira! Non cigola! Cioè, cigola, ma in modo scientifico.' }, { s: 'Elpidio', t: 'Mi chiamo Elpidio e conto le stelle. Ero arrivato a novemila e qualcosa, poi mi hanno salutato e ho perso il segno. Vieni a trovarmi di notte!' }] },
];
const BELLS = [['L\'alba', 0.262], ['Il mezzogiorno', 0.5], ['Il tramonto', 0.722], ['La notte fonda', 0.86]];
const LOOK = {
  cirillo: { rig: { model: 'Barbarian', hide: ['Barbarian_Hat', 'Barbarian_Cape'], recolor: { '6,0': '#c8743a', '2,1': '#e0c070', '1,0': '#5a4a3a', '7,0': '#4a3a2c' }, scale: 0.72, iris: '#3f6a8a', hair: ['bruno', '#e4ddd0'] }, look: { hair: '#e4ddd0', top: '#e0c070', bottom: '#5a4a3a', scale: 0.9 } },
  zelia: { rig: { model: 'Rogue', hide: ['Rogue_Cape'], recolor: { '0,1': '#f3ead8', '1,1': '#c8543a', '1,0': '#8a4a2c', '3,2': '#e8d8b8' }, scale: 0.78, iris: '#7a5a2a', hair: ['pia', '#8a3a20'] }, look: { hair: '#8a3a20', top: '#f3ead8', bottom: '#c8543a', scale: 0.98 } },
  elpidio: { rig: { model: 'Mage', recolor: { '1,0': '#2b3a80', '0,1': '#d8b04a' }, scale: 0.8, iris: '#6a5ab0', idle: 'Idle_B' }, look: { hair: '#c8c8d8', top: '#2b3a80', bottom: '#2b3a80', scale: 1 } },
};

export class Borgo {
  constructor(game) { this.game = game; this.t = 0; this.busy = false; this.eye = new Telescopio(game, () => this.S); this.tm = null; }
  get F() { return this.game.save?.flags || {}; }
  get S() { const s = this.game.save; if (!s.borgo) s.borgo = { on: null, t: 0, done: {}, stars: {}, loaf: false }; return s.borgo; }
  get open() { const F = this.F; return !!F.ending && !this.game.silence?.on; }
  get n() { return OPERE.filter((o) => this.S.done[o.id]).length; }
  get ready() { const S = this.S; return !!S.on && S.t >= WORK; }
  has(id) { return !!this.game.save?.borgo?.done[id]; }

  // ---------------------------------------------------------------- all that can stand there, asleep
  build(ow) {
    this.ow = ow; const g = this.game; this.B = { forno: forno(ow), serra: serra(ow), torre: torre(ow), osservatorio: osservatorio(ow) }; this.C = {}; for (const id in PLOTS) this.C[id] = cantiere(ow, id); this.table = tavolo(ow); this.base = piedistallo(ow); this.sky = new Cielo(ow.scene, () => this.S); this.hero = null;
    const { torre: T, osservatorio: O, forno: Fo } = this.B, tx = Math.sin(TAVOLO.rot), tz = Math.cos(TAVOLO.rot), who = (id, name, x, z, yaw, y, talk, marker) => { const n = new NPC(g, x, z, { id, name, yaw, ...LOOK[id], talk, marker }); if (y !== undefined) { n.pos.y = y; n.obj.position.copy(n.pos); } n.collider.enabled = false; return n; };
    this.home = [TAVOLO.x - tx * 1.0, TAVOLO.z - tz * 1.0, TAVOLO.rot]; this.cirillo = who('cirillo', 'Mastro Cirillo', ...this.home, undefined, () => this.talk(), () => this.open && (!this.F.cirillo || this.ready || (this.n === 4 && !this.F.statua))); this.cirillo.interact.label = 'Parla con Mastro Cirillo';
    { const a = Fo.w(-0.2, 0, 3.9); this.zelia = who('zelia', 'Zelia', a.x, a.z, PLOTS.forno.rot, undefined, () => this.bread(), () => this.has('forno') && !this.S.loaf && !this.F.pane); const b = O.w(2.2, 0, 4.7); this.elpidio = who('elpidio', 'Elpidio', b.x, b.z, PLOTS.osservatorio.rot, undefined, () => this.stars(), () => this.has('osservatorio') && ow.sky.isNight && this.eye.found < FIGURES.length); }
    const spot = (pos, label, range, can, act) => ow.staticEntities.push({ pos, alive: true, update() {}, interact: { label, range, can: () => g.mode === 'play' && g.player.state === 'normal' && !this.busy && can(), do: act } }), up = () => Math.abs(g.player.pos.y - (T.y + T.deck)) < 1.2;
    spot(T.w(0, T.deck, 2.7), 'Suona le campane', 1.7, () => this.has('torre') && up() && !g.festa.on && !g.race.active, () => this.ring()); spot(O.w(0, 0.4, 4.0), 'Guarda nel telescopio', 1.7, () => this.has('osservatorio') && ow.sky.isNight, () => this.look()); this.sync();
  }
  // the air that rises by the balcony (the sky lays its own columns after the village is up)
  air() { const T = this.B.torre, q = T.w(3.1, T.deck, 4.9); this.game.sky.addDraft(this.ow, q.x, q.z, q.y, T.y + 24, () => this.has('torre'), false); }
  // everything in its place after a load
  sync() {
    if (!this.B || !this.game.save) return; this.busy = false; this.eye.close(); const S = this.S, H = this.ow.houses, h = this.B.forno.house; for (const id in PLOTS) { this.B[id].set(!!S.done[id]); this.C[id].show(this.stage(id)); } const i = H.indexOf(h); if (S.done.forno && i < 0) { h.updateMatrixWorld(true); h.userData.id = 'forno'; h.userData.w = 6.6; h.userData.d = 5.4; h.userData.smokeWorld = this.B.forno.G.localToWorld(this.B.forno.chimney.clone()); H.push(h); this.map(); } else if (!S.done.forno && i >= 0) { H.splice(i, 1); this.map(); }
    this.people(); this.statue(!!this.F.statua); this.last = this.ow.sky.time; if (this.game.giornata) this.game.giornata.grid = null;
  }
  // the forno is a house like the others also on the map, at its own place (its group is what stands in the world)
  map() { const ow = this.ow, h = this.B.forno.house, p = h.position.clone(), r = h.rotation.y, i = ow.houses.indexOf(h); if (!ow.mapGreen) return; if (i >= 0) { const w = this.B.forno.w(-1.2, 0, -0.5); h.position.set(w.x, w.y, w.z); h.rotation.y = PLOTS.forno.rot; } try { ow.buildMapImage(); ow.mapSnow = null; if (ow.wildlife?.winter) ow.winterMap(true); } finally { h.position.copy(p); h.rotation.y = r; } }
  stage(id) { const S = this.S; return S.done[id] ? 0 : S.on === id ? 2 : this.open && this.F.cirillo ? 1 : 0; }
  put(n, on) { const E = this.ow.entities, i = E.indexOf(n); n.collider.enabled = on; if (on && i < 0) { E.push(n); this.ow.scene.add(n.obj); n.obj.visible = true; n.far = false; if (this.game.level === this.ow) this.game.attachMarkers?.(); } else if (!on && i >= 0) { E.splice(i, 1); this.ow.scene.remove(n.obj); } }
  people() {
    const o = this.open, S = this.S, n = this.cirillo; this.put(this.zelia, o && this.has('forno')); this.put(this.elpidio, o && this.has('osservatorio')); let [x, z, yaw] = this.home; if (S.on) { const P = PLOTS[S.on], q = this.C[S.on].w(-P.hx * 0.45, 0, P.hz + 1.5); x = q.x; z = q.z; yaw = P.rot + (this.ready ? 0 : Math.PI); } else if (this.F.statua) { x = TAVOLO.x + Math.cos(TAVOLO.rot) * 2.4; z = TAVOLO.z - Math.sin(TAVOLO.rot) * 2.4; }
    n.pos.set(x, this.ow.terrain.heightAt(x, z), z); n.yaw = n.baseYaw = yaw; n.obj.position.copy(n.pos); this.ow.collision.remove?.(n.collider); n.collider = this.ow.collision.addCircle(x, z, 0.45, n.pos.y - 1, n.pos.y + 2, { dynamic: true, owner: n }); this.put(n, o); this.table.set(o && !this.F.statua); this.was = o;
  }
  markers(out) {
    if (!this.open || !this.B) return; const S = this.S, n = this.cirillo.pos; if (!this.F.cirillo || this.ready || (this.n === 4 && !this.F.statua)) out.push({ x: n.x, z: n.z, color: '#ffb45a', shape: 'star', r: 8 }); else if (S.on) out.push({ x: n.x, z: n.z, color: '#ffb45a' }); if (this.has('osservatorio') && this.eye.found < FIGURES.length) out.push({ x: PLOTS.osservatorio.x, z: PLOTS.osservatorio.z, color: '#a8c4ff', shape: this.ow.sky.isNight ? 'star' : undefined, r: 7 });
  }

  // ---------------------------------------------------------------- Mastro Cirillo
  async talk() {
    const g = this.game, S = this.S, npc = this.cirillo; if (this.busy) return; if (!this.F.cirillo) {
      await g.say([{ s: 'Mastro Cirillo', t: 'Piano, piano, non toccare: l\'inchiostro è fresco e le idee pure. Mastro Cirillo, capomastro. Costruisco cose che poi restano in piedi.' }, { s: 'Mastro Cirillo', t: 'Una valle che si sveglia ha bisogno di spazio. Ho segnato quattro terreni, con i paletti e le bandierine. Le bandierine sono la parte difficile.' }, { s: 'Mastro Cirillo', t: 'Tu scegli da dove si comincia e porti le gemme. Al resto pensiamo noi. Un cantiere alla volta, che le mani sono due.' }], { npc }); this.F.cirillo = true; for (const id in PLOTS) this.C[id].show(this.stage(id)); g.saveGame();
    }
    if (this.ready) return this.unveil(S.on); if (S.on) { const k = S.t / WORK; await g.say([k < 0.35 ? { s: 'Mastro Cirillo', t: 'Siamo alle fondamenta. È la parte che nessuno guarda e che regge tutto il resto. Come i nonni.' } : k < 0.75 ? { s: 'Mastro Cirillo', t: 'Cresce, cresce. Non sbirciare sotto i teloni, che porta male. E poi c\'è la mia merenda.' } : { s: 'Mastro Cirillo', t: 'Manca poco! Stiamo litigando sul colore. Vinco io, ma con calma.' }], { npc }); return; }
    if (this.n === 4) return this.F.statua ? g.say([{ s: 'Mastro Cirillo', t: 'Quattro opere, e nessuna pende. Quella un po\' storta è la mia schiena. Adesso ascolto le campane e non faccio niente. Lo faccio benissimo.' }], { npc }) : this.finale();
    const L = OPERE.filter((o) => !S.done[o.id]), r = await g.choose([...L.map((o) => `${o.name} · ${o.cost} gemme`), 'Ci penso su'], 'Che cosa costruiamo?'); const o = L[r]; if (!o) return; await g.say([o.what], { npc }); if (g.save.gems < o.cost) { g.audio.play('error'); await g.say([{ s: 'Mastro Cirillo', t: 'Per questa le gemme non bastano ancora. I paletti non scappano: torna quando vuoi.' }], { npc }); return; }
    if (await g.choose(['Cominciamo!', 'Non ancora'], `${o.name} · ${o.cost} gemme`) !== 0) return; g.save.gems -= o.cost; g.audio.play('buy'); g.ui.updateHud(); await this.begin(o.id);
  }
  async begin(id) {
    const g = this.game, S = this.S, P = PLOTS[id], C = this.C[id]; this.busy = true; try { await g.cutscene(async () => { await g.ui.fade(true, 450); S.on = id; S.t = 0; this.people(); C.show(2); g.giornata.grid = null; const p = g.player, q = C.w(P.hx * 0.35, 0, P.hz + 3.4); p.setLock(null); p.setPos(q.x, this.ow.collision.heightAt(q.x, q.z), q.z, P.rot + Math.PI); const D = Math.max(P.hx, P.h) * 1.35 + 5; g.camRig.setCut(C.w(D * 0.62, 3.4, P.hz + D), C.w(0, P.h * 0.45, 0), 1, { snap: true, drift: V(0.05, 0.04, 0) }); for (let i = 0; i < 6; i++) this.puff(id, 0.2); await g.ui.fade(false, 600); for (let i = 0; i < 7; i++) { g.audio.play('chop', { vol: 0.5, pitch: 1.1 + (i % 3) * 0.12 }); this.puff(id, 0.7); await wait(230); } }); g.camRig.snapBehind(g.player); await g.say([{ s: 'Mastro Cirillo', t: 'Teloni su, martelli giù! Fatti un giro, o una dormita. Quando è tutto pronto ti aspetto qui.' }], { npc: this.cirillo }); g.ui.objective('Il cantiere è aperto. Torna da Mastro Cirillo più tardi'); g.saveGame(); } finally { this.busy = false; }
  }
  puff(id, h) { const C = this.C[id], P = C.P, a = Math.random() * 4 | 0, u = Math.random() * 2 - 1, q = C.w(a < 2 ? u * P.hx : (a === 2 ? 1 : -1) * P.hx, h, a < 2 ? (a ? 1 : -1) * P.hz : u * P.hz); this.game.particles.smoke(q.x, q.y, q.z); }
  // work goes on while time passes, awake or asleep
  pass(s) { const S = this.S; S.loaf = false; if (S.on) { S.t = Math.min(WORK, S.t + s); this.tell(); } }
  tell() { if (!this.ready || this.told === this.S.on) return; this.told = this.S.on; const g = this.game; if (g.level !== this.ow) return; g.ui.toast('Il cantiere ha finito. Mastro Cirillo aspetta te per togliere i teloni.', 5200); g.audio.play('campana', { vol: 0.25, pitch: 1.4 }); this.people(); }
  async unveil(id) {
    const g = this.game, S = this.S, o = OPERE.find((q) => q.id === id), P = PLOTS[id], C = this.C[id], B = this.B[id], D = Math.max(P.hx, P.h) * 1.3 + 4.5, p = g.player; if (this.busy) return; this.busy = true; try {
      await g.say([{ s: 'Mastro Cirillo', t: 'Eccoti! Non volevamo cominciare senza di te. Fai un passo indietro, trattieni il fiato e... giù i teloni!' }], { npc: this.cirillo });
      await g.cutscene(async () => {
        const q = C.w(P.hx * 0.3, 0, P.hz + 3.6); p.setLock(null); p.setPos(q.x, this.ow.collision.heightAt(q.x, q.z), q.z, P.rot + Math.PI); g.camRig.setCut(C.w(-D * 0.55, 2.2, P.hz + D * 0.95), C.w(0, P.h * 0.5, 0), 1.4, { drift: V(0.12, 0.05, 0) }); await wait(1100); B.set(true); g.audio.play('sail', { vol: 0.8 }); g.audio.play('cloth', { vol: 0.8 }); for (let i = 0; i <= 40; i++) { C.drop(i / 40); if (i % 3 === 0) this.puff(id, 0.2 + (1 - i / 40) * P.h * 0.5); if (i === 22) g.audio.play('stomp', { vol: 0.35 }); await wait(34); } S.done[id] = true; S.on = null; S.t = 0; this.told = null; C.show(0); g.audio.play('fanfare'); const w = C.w(0, P.h * 0.7, P.hz); for (let i = 0; i < 5; i++) g.particles.magic(w.x + (Math.random() - 0.5) * P.hx * 2, w.y + Math.random() * 2, w.z + (Math.random() - 0.5) * 2, ['#ffd860', '#ff8a6a', '#8fd8ff', '#b8f08a', '#ffb0e0'][i], 44); p.shot?.('Cheer'); await wait(1500);
        g.camRig.setCut(C.w(D * 0.6, P.h * 0.75, P.hz + D * 0.75), C.w(0, P.h * 0.45, 0), 1.1, { drift: V(-0.08, 0.02, 0) }); await wait(1900); this.sync(); this.busy = true;
      }); g.camRig.snapBehind(p); g.ui.areaTitle(o.name, 'Il borgo cresce'); await g.say(o.end, { npc: id === 'forno' ? this.zelia : id === 'osservatorio' ? this.elpidio : this.cirillo }); if (this.n === 4) await g.say([{ s: 'Mastro Cirillo', t: 'E con questa sono quattro. Vieni al mio tavolo, in piazza: c\'è ancora una cosa, piccola. Cioè, pesa, ma è piccola.' }], { npc: this.cirillo }); g.saveGame();
    } finally { this.busy = false; }
  }

  // ---------------------------------------------------------------- bread, bells, stars
  async bread() {
    const g = this.game, S = this.S, npc = this.zelia; if (S.loaf) return g.say([{ s: 'Zelia', t: 'Il pane di oggi è finito, e tu hai ancora le briciole addosso. Torna domattina: il profumo ti sveglierà prima del gallo.' }], { npc });
    if (!this.F.pane) { await g.say([{ s: 'Zelia', t: 'Appena sfornato! Scegli con calma. Il pane, a differenza delle persone, aspetta solo cinque minuti.' }], { npc }); this.F.pane = true; } const K = Object.keys(LOAVES), r = await g.choose([...K.map((k) => `${LOAVES[k].name} · ${LOAVES[k].what}`), 'Magari dopo'], 'Il pane del giorno'); const L = LOAVES[K[r]]; if (!L) return;
    S.loaf = true; g.save.meal = { id: K[r], t: L.time }; g.save.hp = Math.min(g.save.maxHp, g.save.hp + 12); g.audio.play('heal'); g.ui.updateHud(); g.particles.magic(g.player.pos.x, g.player.pos.y + 1.2, g.player.pos.z, L.color, 26); await g.say([L.line], { npc }); g.saveGame();
  }
  async ring() {
    const g = this.game, ow = this.ow, T = this.B.torre; if (this.busy) return; const r = await g.choose([...BELLS.map((b) => b[0]), 'Lascia la corda'], 'Quale ora vuoi chiamare?'); if (!BELLS[r]) return; this.busy = true; try { await g.cutscene(async () => { g.player.setLock(null); const to = BELLS[r][1], a = ow.sky.time; let d = to - a; if (d < 0.02) d += 1; g.camRig.setCut(T.w(5.5, T.deck + 3.4, 11.5), T.w(0, T.deck + 3.3, 0), 1.2, { drift: V(-0.05, 0.03, 0) }); ow.sky.transition = null; for (let i = 0; i < 3; i++) { T.swing = 0.85; g.audio.play('campana', { vol: 0.75, pitch: i === 2 ? 0.75 : 1 }); await wait(620); } const n = 90; for (let i = 1; i <= n; i++) { const u = i / n, e = u * u * (3 - 2 * u); ow.sky.time = (a + d * e) % 1; await wait(34); } ow.sky.time = to; g.orto.sleep(a, to); this.pass(d * 300); this.last = to; g.audio.play('campana', { vol: 0.6, pitch: 0.75 }); await wait(700); }); g.camRig.snapBehind(g.player); g.ui.toast(['Il gallo canta. È l\'alba.', 'Mezzogiorno in punto.', 'Il sole scende sul mare.', 'È notte fonda. Le stelle ci sono tutte.'][r], 3200); g.updateMusic(); } finally { this.busy = false; }
  }
  async stars() {
    const g = this.game, ow = this.ow, npc = this.elpidio, n = this.eye.found; if (!ow.sky.isNight) { await g.say([{ s: 'Elpidio', t: 'Di giorno le stelle ci sono lo stesso, ma fanno finta di niente. Torna quando è buio.' }], { npc }); if (await g.choose(['Aspetta la notte', 'Torno più tardi'], 'Mancano ancora le stelle') !== 0) return; this.busy = true; try { g.mode = 'cutscene'; await g.ui.fade(true, 700); const a = ow.sky.time; ow.sky.transition = null; ow.sky.time = 0.86; g.orto.sleep(a, 0.86); this.pass(((0.86 - a + 1) % 1) * 300); this.last = 0.86; await wait(400); await g.ui.fade(false, 900); g.mode = 'play'; } finally { this.busy = false; } return this.look(); }
    if (n === FIGURES.length) { await g.say([{ s: 'Elpidio', t: 'Sei su sei! Adesso quando alzi gli occhi le vedi anche senza telescopio. È questo il trucco: una volta che le conosci, non si spengono più.' }], { npc }); if (await g.choose(['Guarda ancora', 'Buonanotte'], 'Il telescopio') === 0) this.look(); return; } if (!this.F.stelleViste) { await g.say([{ s: 'Elpidio', t: 'Sul mio taccuino ci sono sei disegni. In cielo ci sono sei figure. Il problema è metterli d\'accordo.' }, { s: 'Elpidio', t: 'Cerca lo stesso disegno tra le stelle, e uniscile una alla volta, seguendo le righe. Senza fretta: sono lì da prima di noi.' }], { npc }); this.F.stelleViste = true; } return this.look();
  }
  look() { if (this.eye.on) return; const g = this.game, n = this.eye.found, O = this.B.osservatorio; g.camRig.setCut(O.w(2, 7.5, 9), O.w(0, 6, 0), 1, { snap: true }); this.eye.open(() => { g.camRig.clearCut(); g.camRig.snapBehind(g.player); this.after(n); }); }
  async after(n0) {
    const g = this.game, n = this.eye.found; if (n > n0) { const q = (n - n0) * 30; g.save.gems = Math.min(999, g.save.gems + q); g.audio.play('gem', { pitch: 1.2 }); g.ui.gemPlus(q); g.ui.updateHud(); } if (n > n0 && n < FIGURES.length) g.ui.toast(`Costellazioni: ${n} di ${FIGURES.length}. Adesso brillano anche sopra la valle.`, 4200); if (n === FIGURES.length && !this.F.stelle) { this.F.stelle = true; const D = g.save.dream ||= {}; (D.cloaks ||= {}).stelle = true; await g.say([{ s: 'Elpidio', t: 'Tutte e sei. In una vita intera non ci era riuscito nessuno, e tu l\'hai fatto senza nemmeno inciampare.' }, { s: 'Elpidio', t: 'Prendi. L\'ho cucito nelle notti di nuvole, quando non avevo niente da contare. È blu come il cielo tra una stella e l\'altra.' }, { s: '', t: 'Hai ottenuto il Manto delle Stelle.\nPuoi indossarlo dall\'inventario.' }], { npc: this.elpidio }); g.audio.play('fanfare'); } g.saveGame();
  }

  // ---------------------------------------------------------------- somebody in bronze
  statue(on) { this.base.set(on); if (!on || this.hero || !rigsReady()) { if (this.hero) this.hero.visible = on; return; } const G = this.hero = new THREE.Group(), R = dress(new Rig('Rogue', HERO_LOOK)), m = new THREE.MeshStandardMaterial({ color: '#a87a42', roughness: 0.36, metalness: 0.82 }), s = prop('sword_1handed'); (R.handR || R.root).add(s); s.position.set(0, 0, 0); s.rotation.set(Math.PI / 2, 0, 0); R.locomote(0.1, 0, { idle: 'Idle' }); for (let i = 0; i < 12; i++) R.update(1 / 30); R.root.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = true; } if (o.isSprite) o.visible = false; }); R.root.scale.setScalar(1.55); G.add(R.root); G.position.set(TAVOLO.x, this.base.y + 1.62, TAVOLO.z); G.rotation.y = TAVOLO.rot; noSnow(G); this.ow.scene.add(G); }
  async finale() {
    const g = this.game, p = g.player, y = this.table.y; if (this.busy) return; this.busy = true; try {
      await g.say([{ s: 'Mastro Cirillo', t: 'Il tavolo non serve più, e un angolo di piazza vuoto mi mette tristezza. Così ci siamo messi d\'accordo, tutti quanti, senza dirti niente.' }, { s: 'Pia', t: 'Io lo sapevo da SEI GIORNI e non l\'ho detto a nessuno! Solo a Nuvola. E a Lena. E un pochino a tutti.' }, { s: 'Brando', t: 'Il bronzo l\'ho fuso io. Tre notti. Il naso l\'ho rifatto due volte.' }], { npc: this.cirillo });
      await g.cutscene(async () => { const c = Math.cos(TAVOLO.rot), s = Math.sin(TAVOLO.rot), at = (x, h, z) => V(TAVOLO.x + x * c + z * s, y + h, TAVOLO.z - x * s + z * c); await g.ui.fade(true, 600); this.F.statua = true; this.people(); this.statue(true); const q = at(-1.2, 0, 4.2); p.setLock(null); p.setPos(q.x, this.ow.collision.heightAt(q.x, q.z), q.z, TAVOLO.rot + Math.PI); g.camRig.setCut(at(2.6, 1.3, 6.6), at(0, 2.3, 0), 1, { snap: true, drift: V(0.04, 0.1, 0) }); await wait(300); await g.ui.fade(false, 900); g.audio.play('fanfare'); for (let i = 0; i < 6; i++) { const w = at((i % 3 - 1) * 1.4, 2 + i * 0.3, 0.5); g.particles.magic(w.x, w.y, w.z, ['#ffd860', '#ffb45a', '#fff0b0'][i % 3], 40); await wait(260); } if (this.has('torre')) { this.B.torre.swing = 0.9; g.audio.play('campana', { vol: 0.5 }); } g.camRig.setCut(at(0.4, 1.15, 2.6), at(0, 1.0, 0), 1, { drift: V(0, 0.02, 0) }); await wait(2600); }); g.camRig.snapBehind(p);
      await g.say([{ s: 'Maestra Orla', t: '«Ha svegliato la valle. Il resto l\'abbiamo fatto insieme.» La frase l\'ho scelta io. Le statue servono a questo: a ricordare chi eravamo il giorno in cui abbiamo smesso di avere paura.' }]); await g.itemGetAsync('heartContainer'); g.saveGame();
    } finally { this.busy = false; }
  }

  // ---------------------------------------------------------------- frame by frame
  update(dt, mouse) {
    const g = this.game, ow = this.ow; if (!g.save || !this.B || g.mode === 'title') return; if (this.ref !== g.save) { this.ref = g.save; this.told = null; this.sync(); } this.t += dt; this.eye.update(dt, mouse); const S = this.S; if (S.on && S.t < WORK && ['play', 'flute', 'fishing', 'dance'].includes(g.mode)) { S.t = Math.min(WORK, S.t + dt); this.tell(); } if (g.level !== ow) return; if (this.was !== this.open && !this.busy && g.mode === 'play') { this.sync(); }
    if (this.ready && this.told !== S.on && g.mode === 'play' && !this.busy) this.tell(); const c = g.camera.position, sky = ow.sky, night = sky.isNight, T = sky.time, far = !!(g.dream?.on && g.dream.far);
    for (const id in PLOTS) { const P = PLOTS[id], d = Math.hypot(c.x - P.x, c.z - P.z), B = this.B[id], C = this.C[id]; if (S.done[id]) { B.G.visible = !far && d < (id === 'torre' ? 400 : 210); if (B.G.visible) B.tick(this.t, night, dt, T); } if (C.st) { C.G.visible = !far && d < 190; if (C.st === 2 && C.G.visible) { C.tick(this.t); if (d < 70 && !this.busy && !this.ready && !night) { if (rate(1.3, dt)) this.puff(id, 0.3 + Math.random() * P.h * 0.6); if (rate(1.5, dt)) g.audio.play('chop', { vol: 0.3 * clamp(1 - d / 45, 0, 1), pitch: 1 + Math.random() * 0.4 }); } } } }
    // the oven smokes; the clock strikes the four hours of the bell-ringers
    if (S.done.forno && rate(5, dt)) { const q = this.B.forno.oven; if (Math.hypot(c.x - PLOTS.forno.x, c.z - PLOTS.forno.z) < 90) { const w = this.B.forno.w(q.x, q.y, q.z); g.particles.smoke(w.x, w.y, w.z); } } const L = this.last ?? T, cross = (h) => (L < h && T >= h && T - L < 0.05) || (h === 0 && L > 0.95 && T < 0.05); if (!this.busy) { if (cross(0.25)) S.loaf = false; if (S.done.torre && g.mode === 'play' && [0, 0.25, 0.5, 0.75].some(cross)) { const z = (T < 0.05 && g.ora.strokes()) || 0; this.strike = { n: z || 3, t: 0 }; if (!z) this.strike.sing = true; } } this.last = T;
    if (this.strike) { this.strike.t -= dt; if (this.strike.t <= 0) { const d = Math.hypot(c.x - PLOTS.torre.x, c.z - PLOTS.torre.z); this.B.torre.swing = 0.7; if (d < 160) g.audio.play('campana', { vol: 0.42 * clamp(1 - d / 160, 0, 1) }); this.strike.t = 1.5; if (--this.strike.n <= 0) { if (this.strike.sing) g.ora.sing(); this.strike = null; } } } if (this.hero) this.hero.visible = !!this.F.statua && !far && Math.hypot(c.x - TAVOLO.x, c.z - TAVOLO.z) < 150; const n = this.eye.found ? sky.uniforms.uStars.value : 0; this.sky.update(c, far ? 0 : n, 1 - 0.95 * clamp(ow.weather?.w || 0, 0, 1));
    if (this.cirillo.obj.visible && S.on && !this.ready && !this.cirillo.talking && rate(0.5, dt)) this.cirillo.H.shot?.('1H_Melee_Attack_Chop', { dur: 0.9, fade: 0.15 });
  }
}
