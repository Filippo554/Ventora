// The Way of the Heron. A heron with a straw hat has been fishing for three days; he teaches five techniques (entities/tecniche.js)
// in five places by the water, one after the other, and the last lesson is a duel. After each he spreads his wings and leaves.
// save.tec (0..5 techniques known), save.duels (rematches won); flags airone (met), aironeFine (the duel won)
import * as THREE from 'three';
import { Airone } from '../entities/airone.js';
import { TECNICHE } from '../entities/tecniche.js';
import { noSnow } from '../engine/atmos.js';
import { horn } from '../entities/sandfolk.js';
import { bakeStatic } from '../world/bake.js';
import { clamp, damp, mulberry32 } from '../engine/noise.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M = 'Maestro Airone', R = 6, GOAL = 3;
// where he fishes: centre of the clearing [x, z], and the direction of the water
export const SITES = [[-28, -18, 0], [80, 58, 2.52], [75, 95, -0.18], [-98, 8, Math.PI], [-150, 9, -Math.PI / 2]];
export const WHERE = ['vicino al ponte, a nord del borgo', 'in riva al Lago Specchio', 'alle fonti calde di Monte Brace', 'sulla riva del fiume, di fronte alle Rovine', 'sulla spiaggia, a sud del faro'];

const SAY = {
  arriva: [
    [{ s: 'Maestro Airone', t: 'Fai molto rumore con i piedi. Il pesce mi ha appena chiesto chi sei.' }, { s: 'Maestro Airone', t: 'Sto qui da tre giorni. Lui ha molta pazienza. Io ne ho un po\' di più, credo.' }, { s: 'Maestro Airone', t: 'Hai uno scudo. Lo usi come una porta: chiusa, e poi si spera. Ma uno scudo è una finestra: si chiude all\'ultimo, sul naso di chi entra.' }],
    [{ s: 'Maestro Airone', t: 'Oh, ci sei. Il pesce, invece, no. Dicono che qui ce ne siano di più. Lo dicono i pesci.' }, { s: 'Maestro Airone', t: 'Oggi parliamo di chi sta fermo dietro una guardia. L\'acqua non spinge la pietra: trova la fessura, e passa.' }],
    [{ s: 'Maestro Airone', t: 'Acqua calda. Un airone con i piedi caldi è un airone felice. Dal muso non si vede. Non abbiamo un muso.' }, { s: 'Maestro Airone', t: 'Guarda la goccia che cade dalla roccia. Colpisce sempre il punto giusto. Non perché è brava: perché non cambia idea a metà strada.' }],
    [{ s: 'Maestro Airone', t: 'Tutti guardano la spada. Quasi nessuno guarda l\'attimo prima. Eppure è lì che succede tutto.' }, { s: 'Maestro Airone', t: 'L\'acqua ferma vede ogni cosa in anticipo. Oggi non colpirai nessuno. È la lezione più difficile, si annoiano tutti.' }],
    [{ s: 'Maestro Airone', t: 'Qui l\'acqua finisce. Cioè, comincia. Dipende da dove guardi.' }, { s: 'Maestro Airone', t: 'Le cose da insegnare le ho finite. Ne resta una, ma quella non si spiega. Si combatte, e dopo la sai.' }, { s: 'Maestro Airone', t: 'Ti avverto: non perdo un duello da undici anni. L\'ultima volta è stata una rana. Era molto brava.' }],
  ],
  via: [
    [{ s: 'Maestro Airone', t: 'Io colpisco, tu pari. Quando la punta della canna brilla di bianco, conta un battito e alza lo scudo. Non prima. Prima è paura.' }],
    [{ s: 'Maestro Airone', t: 'La mia guardia è chiusa. Un colpo normale ci rimbalza. Fai una capriola verso di me, e colpisci mentre rotoli. Il corpo arriva, la lama è già lì.' }],
    [{ s: 'Maestro Airone', t: 'Corri verso di me e colpisci senza fermarti. Davanti la guardia è perfetta. Sopra, invece, ho soltanto un cappello.' }],
    [{ s: 'Maestro Airone', t: 'Quando la punta brilla di rosso, nessuno scudo tiene. Rotola via, ma tardi. No: più tardi di così.' }],
    [{ s: 'Maestro Airone', t: 'Bianco si para. Rosso si schiva. Il resto te l\'ho già insegnato, quindi se perdo è anche un po\' merito mio.' }],
  ],
  fatto: [
    [{ s: 'Maestro Airone', t: 'Tre. Una poteva essere fortuna, due coraggio. Tre comincia a darmi fastidio.' }, { s: 'Maestro Airone', t: 'Si chiama Parata del Canneto. Le canne non sono forti. Sono puntuali.' }, { s: 'Maestro Airone', t: 'Vado dove l\'acqua è più larga. Finisci quello che hai cominciato nella Selva, poi vieni a cercarmi al lago.' }],
    [{ s: 'Maestro Airone', t: 'Il terzo l\'ho sentito fino alla coda. L\'Affondo della Canna: corto da spiegare, lungo da dimenticare.' }, { s: 'Maestro Airone', t: 'Mi si sono raffreddati i piedi. Conosco un posto, su, verso il Monte Brace. Seguimi con calma.' }],
    [{ s: 'Maestro Airone', t: 'Il cappello è salvo. L\'orgoglio, un po\' meno. Questa è la Caduta della Goccia.' }, { s: 'Maestro Airone', t: 'Funziona anche da molto in alto. Più cadi, più la terra se ne ricorda. Ci vediamo di fronte alle Rovine: lì il fiume non ha fretta.' }],
    [{ s: 'Maestro Airone', t: 'L\'hai visto? Il mondo ha rallentato per educazione. Lo fa sempre, con chi sa aspettare.' }, { s: 'Maestro Airone', t: 'Questa è l\'Acqua Ferma. Adesso ne sai quasi quanto me. È un po\' irritante, e molto bello.' }, { s: 'Maestro Airone', t: 'Ti aspetto sulla spiaggia, da qualche parte sotto il faro. Porta la spada. E una buona colazione.' }],
  ],
  vinto: [{ s: 'Maestro Airone', t: 'Bene.' }, { s: 'Maestro Airone', t: 'Ho detto «bene». Non lo dico quasi mai. Una volta l\'ho detto a un tramonto, e si è montato la testa.' }, { s: 'Maestro Airone', t: 'L\'ultima tecnica è il Volo. Carica la spada oltre la prima luce, fino alla seconda. Poi lascia andare, e attraversa tutto senza fermarti a salutare.' }, { s: 'Maestro Airone', t: 'E prendi questo mantello. Era del mio maestro. A me sta corto da quando ho le ali.' }],
};
const DOPO = [
  [{ s: 'Maestro Airone', t: 'L\'ho preso, sai? Il pesce. Ieri, verso sera. L\'ho rimesso in acqua: altrimenti oggi che cosa facevo?' }],
  [{ s: 'Maestro Airone', t: 'Una spada è un modo molto rumoroso di stare attenti. La canna da pesca fa meno rumore, ma rende uguale.' }],
  [{ s: 'Maestro Airone', t: 'Ho incontrato una mantide con il cappello, una volta. Abbiamo fatto un inchino così lungo che si è fatta notte.' }],
];
const TIPS = [
  '<b>Parata del Canneto.</b> Aspetta il lampo <b>bianco</b> sulla canna, poi alza lo scudo ({shield}) un attimo prima del colpo.', '<b>Affondo della Canna.</b> Capriola ({roll}) verso il Maestro e, mentre rotoli, attacca ({atk}).', '<b>Caduta della Goccia.</b> Corri ({run}) verso il Maestro e attacca ({atk}) senza fermarti.', '<b>Acqua Ferma.</b> Quando la canna brilla di <b>rosso</b>, aspetta che giri e schiva ({roll}) all\'ultimo istante.', '<b>Bianco: para. Rosso: schiva.</b> Quando la guardia è chiusa, usa l\'affondo o la caduta.',
];

// his camp: a rod on a forked stick, a kettle on three stones, a bucket with no fish, and pebbles set in a ring
function camp(ow, i) {
  const [x, z, w] = SITES[i], C = ow.collision, G = new THREE.Group(), y0 = C.heightAt(x, z), r = mulberry32(40 + i), std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o }), wood = std('#7a5a36'), cane = std('#a8a058', { roughness: 0.6 }), iron = std('#2c2c34', { roughness: 0.45, metalness: 0.6 }), stone = std('#a9a396'), red = std('#a8362f'), at = (a, q) => { const X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; return V(X - x, C.heightAt(X, Z) - y0, Z - z); }, add = (g, m, p, f) => { const o = new THREE.Mesh(g, m); o.position.copy(p); o.castShadow = o.receiveShadow = true; if (f) f(o); G.add(o); return o; };
  { const p = at(w + 0.12, R + 0.9), s = Math.sin(w), c = Math.cos(w); for (const q of [-1, 1]) G.add(horn([[p.x, p.y - 0.1, p.z], [p.x, p.y + 0.55, p.z], [p.x + q * 0.09 * c, p.y + 0.75, p.z - q * 0.09 * s]], 0.024, 0.014, wood, 10, 6)); G.add(horn([[p.x - s * 0.9, p.y + 0.12, p.z - c * 0.9], [p.x, p.y + 0.62, p.z], [p.x + s * 1.3, p.y + 1.35, p.z + c * 1.3], [p.x + s * 2.6, p.y + 1.7, p.z + c * 2.6]], 0.022, 0.006, cane, 26, 7)); G.add(horn([[p.x + s * 2.6, p.y + 1.7, p.z + c * 2.6], [p.x + s * 2.66, p.y + 0.8, p.z + c * 2.66], [p.x + s * 2.6, p.y - 0.4, p.z + c * 2.6]], 0.004, 0.004, std('#f2efe4'), 8, 4)); }
  { const p = at(w + 0.42, R + 0.7); add(new THREE.CylinderGeometry(0.19, 0.15, 0.3, 20, 1, true), std('#8a6a40', { side: THREE.DoubleSide }), p.clone().add(V(0, 0.15, 0))); add(new THREE.CircleGeometry(0.17, 20).rotateX(-Math.PI / 2), std('#3a5a68', { roughness: 0.1 }), p.clone().add(V(0, 0.2, 0))); for (const h of [0.06, 0.25]) add(new THREE.TorusGeometry(0.165 + h * 0.13, 0.009, 6, 24).rotateX(Math.PI / 2), iron, p.clone().add(V(0, h, 0))); }
  { const p = at(w - 0.5, R + 0.8); for (let k = 0; k < 3; k++) { const a = k * 2.1; add(new THREE.IcosahedronGeometry(0.13, 1), stone, p.clone().add(V(Math.sin(a) * 0.17, 0.05, Math.cos(a) * 0.17)), (o) => o.scale.set(1, 0.75, 1)); } add(new THREE.SphereGeometry(0.17, 22, 16), iron, p.clone().add(V(0, 0.27, 0)), (o) => o.scale.set(1, 0.78, 1)); add(new THREE.SphereGeometry(0.025, 10, 8), red, p.clone().add(V(0, 0.42, 0))); G.add(horn([[p.x + 0.14, p.y + 0.27, p.z], [p.x + 0.24, p.y + 0.3, p.z], [p.x + 0.28, p.y + 0.4, p.z]], 0.026, 0.014, iron, 10, 7)); add(new THREE.TorusGeometry(0.13, 0.01, 6, 20, Math.PI), iron, p.clone().add(V(0, 0.36, 0))); }
  if (i === 2) { // a stone basin of hot water, just wide enough for two feet
    const p = at(w, R - 0.4), q = r; add(new THREE.CircleGeometry(0.95, 36).rotateX(-Math.PI / 2), std('#5fb8b4', { roughness: 0.06, metalness: 0.1, emissive: '#1f6a68', emissiveIntensity: 0.25, transparent: true, opacity: 0.86 }), p.clone().add(V(0, 0.13, 0))); for (let k = 0; k < 17; k++) { const a = k / 17 * 6.283, s = 0.19 + q() * 0.07; add(new THREE.IcosahedronGeometry(s, 2), stone, p.clone().add(V(Math.sin(a) * 1.05, 0.05, Math.cos(a) * 1.05)), (o) => { o.scale.set(1.1, 0.75, 0.9); o.rotation.y = a; }); }
  }
  for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283 + r() * 0.04, s = 0.07 + r() * 0.06, p = at(a, R + (r() - 0.5) * 0.16); add(new THREE.IcosahedronGeometry(s, 1), stone, p.add(V(0, s * 0.3, 0)), (o) => { o.scale.set(1, 0.6, 0.8 + r() * 0.4); o.rotation.y = r() * 6; }); }
  G.position.set(x, y0, z); bakeStatic(G); noSnow(G); G.visible = false; ow.scene.add(G); return G;
}

export class Maestro {
  constructor(game) { this.game = game; this.trial = 0; this.n = 0; this.busy = false; this.t = 0; this.talkN = -1; }
  get S() { return this.game.save; }
  get F() { return this.S?.flags || {}; }
  get tec() { return this.S?.tec || 0; }
  get at() { return Math.min(4, this.tec); }
  // he waits by the river from the day Arin has a sword and a shield
  get here() { const S = this.S; return !!(S && S.items.sword && S.items.shield) && !this.game.dream?.on; }
  // the second lesson waits for the end of the first temple
  get ripe() { return this.at !== 1 || !!this.F.bossDead; }

  build(ow) {
    this.ow = ow; const g = this.game, prev = g.level; if (!g.level) g.level = ow; this.camps = SITES.map((_, i) => camp(ow, i)); this.A = new Airone(g, ...SITES[0]); g.level = prev; this.A.interact = { label: 'Parla con il Maestro Airone', range: 3, can: () => g.mode === 'play' && g.player.state === 'normal' && !this.busy && !this.trial, do: () => this.talk() }; ow.entities.push(this.A); ow.scene.add(this.A.obj); this.col = ow.collision.addCircle(0, 0, 0.4, -50, 80, { dynamic: true, owner: this.A }); this.sync();
  }
  sync() { if (!this.A || !this.S) return; this.trial = 0; this.busy = false; this.fly = null; this.A.rest(); this.place(); }
  // standing on one leg at the edge of the ring, beside the rod
  place() { const A = this.A, [x, z, w] = SITES[this.at], C = this.ow.collision, px = x + Math.sin(w) * (R - 0.4), pz = z + Math.cos(w) * (R - 0.4); A.center.set(x, 0, z); A.R0 = R + 0.6; A.pos.set(px, C.heightAt(px, pz), pz); A.yaw = w + Math.PI; A.lift = 0; this.show(); }
  quiet(e) { if (!this.here || e === this.A || e.king) return false; const [x, z] = SITES[this.at]; return Math.hypot(e.pos.x - x, e.pos.z - z) < 17 && e.pos.y - this.ow.terrain.heightAt(x, z) < 12; } // not the ones on an island overhead
  hush() { for (const e of this.ow.entities) if (e.enemy && !e.stays && e.alive && this.quiet(e)) { e.alive = false; e.remove = true; if (this.game.player.lockTarget === e) this.game.player.setLock(null); } }
  show() { const on = this.here; this.camps.forEach((c, i) => { c.visible = on && i === this.at; }); this.A.obj.visible = on; this.A.gone = !on; this.col.enabled = on; this.A.interact.range = on ? 3 : 0; this.was = on; if (on) { const [x, z] = SITES[this.at]; if (this.mown !== this.at) { this.mown = this.at; this.ow.terrain.clearGrass(x, z, R * 0.72); } } }
  markers(out) { if (this.here && this.F.airone && this.tec < 5 && this.ripe) { const [x, z] = SITES[this.at]; out.push({ x, z, color: '#a9c6ea', shape: 'star', r: 7 }); } }
  tip(i, secs = 12) { const K = this.game.tipKeys(); this.game.ui.tip('airone' + i, TIPS[i].replace(/\{(\w+)\}/g, (m, k) => K[k] || m), secs); }

  // ---------------------------------------------------------------- words
  async say(lines) { const A = this.A; A.talking = true; try { await this.game.say(lines, { npc: A }); } finally { A.talking = false; } }
  async talk() {
    const g = this.game, F = this.F, i = this.at; if (this.busy) return; this.busy = true;
    try {
      if (F.aironeFine) { this.talkN = (this.talkN + 1) % DOPO.length; await this.say(DOPO[this.talkN]); if (await g.choose(['Un altro duello', 'Alla prossima'], M) === 0) { await this.say([{ s: 'Maestro Airone', t: 'Volentieri. Il pesce può aspettare. Ormai ci conosciamo.' }]); await this.begin(4); } return; }
      if (!this.ripe) { await this.say([{ s: 'Maestro Airone', t: 'Hai lasciato una porta aperta, nella Selva. Fa corrente. Chiudila, e poi parliamo.' }]); return; }
      if (F['airone' + i + 'v']) await this.say([[{ s: 'Maestro Airone', t: 'Riproviamo? Io non ho impegni. Ho un pesce.' }], [{ s: 'Maestro Airone', t: 'Sei tornato indietro. Anche l\'onda lo fa, ed è così che spiana la roccia.' }]][(this.again = (this.again || 0) + 1) % 2]); else { await this.say(SAY.arriva[i]); F.airone = true; F['airone' + i + 'v'] = true; }
      if (await g.choose([i === 4 ? 'In guardia!' : 'Insegnami', 'Non adesso'], M) !== 0) { await this.say([{ s: 'Maestro Airone', t: 'Giusto. Le cose fatte in fretta vengono su storte. Io resto qui.' }]); return; }
      await this.say(SAY.via[i]); await this.begin(i);
    } finally { this.busy = false; }
  }
  async begin(i) {
    const g = this.game, A = this.A, p = g.player, [x, z, w] = SITES[this.at], C = this.ow.collision, s = Math.sin(w), c = Math.cos(w); this.n = 0; this.trial = i === 4 ? 0 : i + 1; this.lesson = i; this.on = true; this.hits = 0;
    await g.cutscene(async () => { await g.ui.fade(true, 350); const X = x - s * 2.6, Z = z - c * 2.6; p.setPos(X, C.heightAt(X, Z), Z, w); A.pos.set(x + s * 1.4, 0, z + c * 1.4); A.pos.y = C.heightAt(A.pos.x, A.pos.z); A.yaw = w + Math.PI; A.setState('inchino'); const y = A.pos.y, cx = x + c * 5.4 - s * 0.8, cz = z - s * 5.4 - c * 0.8; g.camRig.setCut(V(cx, Math.max(y, C.heightAt(cx, cz)) + 1.3, cz), V(x, y + 1.15, z), 3, { snap: true, drift: V(-0.15 * c, 0.05, 0.15 * s) }); await g.ui.fade(false, 350); await wait(1500); A.setState('guardia'); g.audio.play('swing', { pitch: 0.8 }); g.audio.play('taiko', { vol: 0.6 }); await wait(650); });
    g.camRig.snapBehind(p); p.state = 'normal'; if (!this.on) return; A.start(i, i === 2 ? 'testa' : 'guardia'); g.save.hp = Math.max(g.save.hp, Math.min(g.save.maxHp, 8)); g.ui.updateHud(); this.keep = this.S.objective; if (i === 4) { g.ui.bossBar(1, M); g.updateMusic(true); g.ui.objective('Vinci il duello con il Maestro Airone'); } else this.count(); this.tip(i, 14);
  }
  count() { this.game.ui.objective(`${TECNICHE[this.lesson].name}: ${this.n} di ${GOAL}`); }

  // ---------------------------------------------------------------- what the heron and Arin tell us
  parried() { if (this.on && this.lesson === 0) this.good(); }
  dodged() { if (this.on && this.lesson === 3) this.good(); }
  good() {
    const g = this.game; if (!this.on || this.lesson === 4) return; this.n++; this.miss = 0; this.count(); g.audio.fluteNote?.(this.n, 0.3, 0.6); g.audio.play('chargeReady', { pitch: 1 + this.n * 0.15 }); if (this.lesson) g.race.pop(`${this.n} di ${GOAL}`, 'ok'); if (this.n >= GOAL) { this.on = false; this.end = 0.9; }
  }
  // a blow of the wrong kind: he parries it, and after a few he says it again
  wrong() { const g = this.game; g.audio.play('clack', { vol: 0.9, pitch: 1.1 + Math.random() * 0.2 }); this.miss = (this.miss || 0) + 1; if (this.miss === 3) { this.miss = 0; delete g.save.flags.tips?.['airone' + this.lesson]; this.tip(this.lesson, 9); } }
  lost() { if (!this.on) return; this.on = false; this.beaten = 0.7; }
  won() { this.on = false; this.end = 0.9; }
  stop(text) { const g = this.game, A = this.A; this.on = false; this.trial = 0; A.rest(); this.place(); g.ui.bossBar(null); g.updateMusic(true); g.ui.objective(this.keep || ''); if (text) g.ui.toast(text, 3400); }

  async finish() {
    const g = this.game, S = this.S, F = this.F, A = this.A, p = g.player, i = this.lesson, again = F.aironeFine; this.busy = true; A.awake = false; A.targetable = false; if (p.lockTarget === A) p.setLock(null); g.ui.bossBar(null); g.ui.objective(this.keep || ''); g.still = 0; if (i === 4) { g.audio.stopMusic(0.5); S.hp = S.maxHp; } A.setState('fine');
    try {
      const a = Math.atan2(p.pos.x - A.pos.x, p.pos.z - A.pos.z); p.yaw = a + Math.PI; await g.cutscene(async () => { const q = a + 1.15, C = this.ow.collision, X = A.pos.x + Math.sin(q) * 4.6, Z = A.pos.z + Math.cos(q) * 4.6; g.camRig.setCut(V(X, Math.max(A.pos.y, C.heightAt(X, Z)) + 1.5, Z), V(A.pos.x + Math.sin(a) * 0.7, A.pos.y + 1.3, A.pos.z + Math.cos(a) * 0.7), 3, { snap: true }); await wait(1300); }); A.setState('attesa');
      if (again) { S.duels = (S.duels || 0) + 1; S.gems = Math.min(999, S.gems + 20); g.ui.gemPlus(20); g.ui.updateHud(); await this.say([[{ s: 'Maestro Airone', t: 'Ancora «bene». Comincio a usarlo troppo.' }], [{ s: 'Maestro Airone', t: 'Hai vinto tu. Il pesce ha fatto il tifo, l\'ho sentito.' }]][S.duels % 2]); this.trial = 0; this.place(); g.updateMusic(true); g.saveGame(); return; }
      await this.say(i === 4 ? SAY.vinto : SAY.fatto[i]); S.tec = i + 1; this.trial = 0; const T = TECNICHE[i], K = g.tipKeys(), key = T.key(K); if (i === 4) { F.aironeFine = true; const D = S.dream ||= {}; (D.cloaks ||= {}).airone = true; }
      g.audio.play('fanfare'); this.banner(T, key); await wait(2600); if (i === 4) { await g.say([{ s: '', t: 'Hai ottenuto il Manto dell\'Airone.\nPuoi indossarlo dall\'inventario.' }]); this.place(); g.updateMusic(true); g.saveGame(); return; }
      await this.leave(); g.saveGame(); g.ui.toast(`Il Maestro ti aspetta ${WHERE[i + 1]}.`, 5200);
    } finally { this.busy = false; this.trial = 0; }
  }
  // the name of the technique, brushed across the sky
  banner(T, key) {
    let el = this.el; if (!el) { el = this.el = document.createElement('div'); el.id = 'tecnica'; el.style.cssText = 'position:fixed;left:50%;top:24%;transform:translate(-50%,-50%);z-index:12;pointer-events:none;text-align:center;opacity:0;transition:opacity .6s;color:#f4f8ff;text-shadow:0 2px 10px #000,0 0 26px rgba(120,170,240,.7);width:min(760px,92vw)'; document.body.appendChild(el); }
    el.innerHTML = `<div style="font:400 calc(44px * var(--txt,1)) 'Marcellus SC',Cinzel,serif;letter-spacing:.03em">${T.name}</div><div style="font:400 calc(19px * var(--txt,1))/1.5 Spectral,Georgia,serif;margin-top:8px">${T.how}</div><div style="margin-top:10px;font:400 calc(18px * var(--txt,1)) Spectral,Georgia,serif">${key}</div>`; el.style.opacity = 1; clearTimeout(this.elT); this.elT = setTimeout(() => (el.style.opacity = 0), 6500);
  }
  // he opens his wings, and goes where the water is
  async leave() {
    const g = this.game, A = this.A, n = SITES[Math.min(4, this.tec)], a = Math.atan2(n[0] - A.pos.x, n[1] - A.pos.z), p = g.player; await g.cutscene(async () => { const q = a + Math.PI * 0.82, X = A.pos.x + Math.sin(q) * 6.5, Z = A.pos.z + Math.cos(q) * 6.5, C = this.ow.collision; p.yaw = Math.atan2(A.pos.x - p.pos.x, A.pos.z - p.pos.z); g.camRig.setCut(V(X, Math.max(A.pos.y, C.heightAt(X, Z)) + 1.2, Z), V(A.pos.x, A.pos.y + 1.6, A.pos.z), 4, { snap: true }); await wait(500); this.fly = { t: 0, a, x: A.pos.x, y: A.pos.y, z: A.pos.z }; A.setState('salto'); A.plumes(14); g.audio.play('flap', { vol: 1.2, pitch: 0.8 }); for (let k = 0; k < 7; k++) { await wait(420); if (k < 5) g.audio.play('flap', { vol: 0.9 - k * 0.15, pitch: 0.8 }); } this.fly = null; }); A.setState('attesa'); this.place();
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    const g = this.game; if (!this.A || !this.S) return; this.t += dt; if (g.level !== this.ow) { if (this.on || this.trial) { this.on = false; this.trial = 0; this.A.rest(); this.place(); } return; } if (this.here !== this.was) this.show(); if (!this.was) return; if ((this.hT = (this.hT || 0) - dt) < 0) { this.hT = 1; this.hush(); } const A = this.A, p = g.player;
    if (this.fly) { const f = this.fly, u = (f.t += dt), k = Math.min(1, u / 0.5), q = Math.max(0, u - 0.35); A.yaw = f.a; A.pos.set(f.x + Math.sin(f.a) * q * q * 2.6, f.y + k * 0.4 + q * 2.1 + q * q * 0.5, f.z + Math.cos(f.a) * q * q * 2.6); if (g.camRig.cut) g.camRig.cut.look?.set?.(A.pos.x, A.pos.y + 1.2, A.pos.z); }
    if (this.at === 2 && !this.on && Math.random() < dt * 7 && Math.hypot(p.pos.x - A.pos.x, p.pos.z - A.pos.z) < 45) { const c = this.camps[2], [X, Z, w] = SITES[2]; g.particles.emit({ x: X + Math.sin(w) * (R - 0.4), y: c.position.y + 0.3, z: Z + Math.cos(w) * (R - 0.4), count: 1, spread: 0.7, velSpread: 0.12, vy: 0.55, color: '#ffffff', color2: '#dff0f0', alpha: 0.2, alpha2: 0, size: 0.5, size1: 1.3, life: 2.4, additive: false }); }
    this.col.x = A.pos.x; this.col.z = A.pos.z; this.col.enabled = !this.fly && A.state !== 'balzo' && p.state !== 'flight';
    if (this.end > 0 && g.mode === 'play') { this.end -= dt; if (this.end <= 0) this.finish(); } if (this.beaten > 0 && g.mode === 'play') { this.beaten -= dt; if (this.beaten <= 0) this.fall(); }
    if (this.on && g.mode === 'play' && Math.hypot(p.pos.x - A.center.x, p.pos.z - A.center.z) > R + 9) this.stop('Il Maestro riprende la canna da pesca. Quando vuoi, è lì.');
  }
  async fall() { const g = this.game, S = this.S; this.busy = true; this.A.awake = false; this.A.targetable = false; g.player.setLock(null); this.A.setState('attesa'); try { await this.say([{ s: 'Maestro Airone', t: 'Fermiamoci. Respira. Una spada stanca fa solo vento.' }]); S.hp = S.maxHp; g.audio.play('heart'); g.ui.updateHud(); this.stop(); } finally { this.busy = false; } }
}
