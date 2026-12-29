// "La rotta di Ponente": Corrado gives Arin the boat of his grandfather Elio, who left one evening for the west and never
// came back. Beyond the bay lie five islands; on them, five pages of his diary; behind the fog, the light he kept burning.
// save.boat = { n: name, x, z, yaw }; save.flags: boat, boatRode, pag0..4, btl0..7, tes0..5, testeOk, elioOpen, elioRead,
// elioLit, elioDone; cloak 'onde'.
import * as THREE from 'three';
import { wait } from './flute.js';
import { ISLETS, SEA, SEA_X, SEA_END, VOICES, seaY, seaHalf, swell, isletAt, buildArchipelago } from '../world/archipelago.js';
import { makeBoat, makeDolphin, makeGull, Wake, DECK } from '../entities/boat.js';
import { NightSkeleton } from '../entities/enemies.js';
import { Crab } from '../entities/crab.js';
import { Chest } from '../entities/props.js';
import { clamp, damp, angleDiff, dampAngle, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { Regatta, COURSE } from './regatta.js';
import { Octo, DEN } from './octo.js';
import { bellModel } from '../entities/octopus.js';

export const DOCK = { z: 40, x0: -155.5, x1: -169.5, y: 0.5 }, MOOR = [-171.6, 42.6, -Math.PI / 2];
export const BOAT_NAMES = ['Rondine', 'Stella Marina', 'Nonno Elio', 'Vento Buono'];
export const PAGES = [
  { s: 'Diario di Elio', t: 'Primo giorno. Vento buono. I gabbiani mi hanno rubato il pane, e io gliene ho lasciato dell\'altro. Ho detto a Corrado che torno per cena.' },
  { s: 'Diario di Elio', t: 'Quinto giorno. Ho trovato una nave più sfortunata di me. L\'equipaggio monta ancora la guardia. Qualcuno dovrebbe dire loro che possono riposare.' },
  { s: 'Diario di Elio', t: 'Nono giorno. Quattro pietre che cantano, ognuna con la sua voce. Ho cantato con loro. Eravamo stonati tutti e cinque.' },
  { s: 'Diario di Elio', t: 'Quattordicesimo giorno. Qui l\'acqua è così chiara che la barca sembra volare. Vorrei che Corrado la vedesse.' },
  { s: 'Diario di Elio', t: 'Ventesimo giorno. I delfini conoscono la strada nella nebbia. A ponente c\'è un\'isola senza faro. Un\'isola senza faro, capisci? Qualcuno deve pur restare ad accenderlo.' },
];
const BOTTLES = [[-214, 26], [-246, -22], [-286, 12], [-322, 44], [-336, -98], [-428, 78], [-436, -98], [-524, -52]];
const NOTES = ['«Cerco moglie, o in alternativa una barca più grande.»', '«Se trovi questa bottiglia, la partita a dadi l\'ho vinta io.»', '«Non è una mappa. Smetti di girarla.»', '«Caro mare, ti restituisco la scarpa. L\'altra l\'hai già tu.»', '«Oggi ho visto una balena in cielo. Nessuno mi crede.»', '«Ricetta della zuppa di pesce: pesce, zuppa.»', '«A chi legge: tutto bene, volevo solo salutare.»', '«Qui finisce il mondo. Mi sembra un bel posto.»'];
const SUNK = [[-232, 2, 20], [-270, -44, 30], [-332, 96, 40], [-352, 10, 30], [-430, -14, 50], [-512, 66, 60]];
const BARRELS = [[-226, 30], [-240, -36], [-282, 40], [-318, -4], [-346, -76], [-404, 6], [-446, 62], [-440, -40], [-500, -30], [-506, 78]];
const PATH = [[-344, 22], [-366, 34], [-402, 44], [-420, 28], [-427, 2]]; // where the dolphins lead
const E = ISLETS[4];
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function bottleModel(page) {
  const g = new THREE.Group(), gl = std({ color: page ? '#8fe0b0' : '#7fc0a0', roughness: 0.08, transparent: true, opacity: 0.62, emissive: page ? '#4ac890' : '#1c5040', emissiveIntensity: page ? 0.5 : 0.2 }), pr = [[0.001, -0.32], [0.13, -0.31], [0.15, -0.26], [0.15, 0.06], [0.12, 0.15], [0.055, 0.23], [0.05, 0.36], [0.06, 0.38]].map(([a, b]) => new THREE.Vector2(a, b)); g.add(mesh(new THREE.LatheGeometry(pr, 24), gl), mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.1, 10), std({ color: '#a87848', roughness: 0.9 }), 0, 0.4, 0), mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), std({ color: '#f4ead2', roughness: 0.9, emissive: '#6a5a38', emissiveIntensity: 0.3 }), 0, -0.1, 0)); g.scale.setScalar(1.7); return noSnow(g);
}

function barrelModel() { const g = new THREE.Group(), w = std({ color: '#a06a3a', roughness: 0.85 }), ir = std({ color: '#5a5450', metalness: 0.6, roughness: 0.5 }); g.add(mesh(new THREE.LatheGeometry([[0.001, -0.62], [0.36, -0.62], [0.44, -0.35], [0.48, 0], [0.44, 0.35], [0.36, 0.62], [0.001, 0.62]].map(([a, b]) => new THREE.Vector2(a, b)), 22), w)); for (const y of [-0.42, -0.14, 0.14, 0.42]) g.add(mesh(new THREE.TorusGeometry(0.475 - Math.abs(y) * 0.13, 0.022, 7, 26).rotateX(Math.PI / 2), ir, 0, y, 0)); return noSnow(g); }

export class Sea {
  constructor(game) { this.game = game; this.t = 0; this.wind = -1.4; this.v = 0; this.turn = 0; this.open = 0; this.fill = 0; this.pos = V3(MOOR[0], 0, MOOR[1]); this.yaw = MOOR[2]; this.pitch = 0; this.roll = 0; this.gusts = []; this.song = []; this.fogK = 1; this.reg = new Regatta(this); this.octo = new Octo(this); this.corks = []; this.cool = 0; }
  get F() { return this.game.save?.flags || {}; }
  get on() { return !!this.F.boat; }
  get sailing() { return !!this.game.player?.aboard; }
  get pages() { return [0, 1, 2, 3, 4].filter((i) => this.F['pag' + i]).length; }
  h(x, z) { return swell(x, z, this.clock); }
  get clock() { return this.game.overworld.water.material.uniforms.uTime.value; }
  build(ow, B, ctx) {
    const g = this.game, C = ow.collision; this.land = buildArchipelago(ow.scene, C, g.settings.quality, ctx); this.boat = makeBoat(); this.boat.visible = false; ow.scene.add(this.boat); this.wake = new Wake(ow.scene, (x, z) => this.h(x, z));
    // the jetty on the beach: it is there from the start, a few boards of it at least
    ow.scene.add(B.pier(DOCK.x1, DOCK.x0, DOCK.z, DOCK.y, 2.2, ctx)); const lan = B.lantern(DOCK.x0 + 0.4, ow.terrain.heightAt(DOCK.x0 + 0.4, DOCK.z + 1.7), DOCK.z + 1.7, ctx); ow.scene.add(lan); ow.lanterns.push(lan.userData.light);
    this.dolphins = [0, 1, 2].map((i) => { const o = makeDolphin(); o.scale.setScalar(1.05 - i * 0.12); o.rotation.order = 'YXZ'; o.visible = false; ow.scene.add(o); return { o, i, ph: i * 0.9, up: false }; });
    this.gulls = []; for (const [k, I] of ISLETS.entries()) for (let i = 0; i < [6, 3, 2, 4, 3][k]; i++) { const o = makeGull(); o.scale.setScalar(1.35); ow.scene.add(o); this.gulls.push({ o, I, r: I.r * (0.5 + i * 0.16), a: i * 1.3 + k, y: 9 + i * 1.6, d: i % 2 ? 1 : -1, ph: i * 2.1 }); }
    this.bottles = BOTTLES.map(([x, z], i) => { const o = bottleModel(false); ow.scene.add(o); return { o, x, z, i }; }); this.pageBottle = bottleModel(true); this.pageBottle.visible = false; ow.scene.add(this.pageBottle);
    this.sunk = SUNK.map(([x, z, n], i) => { const o = new THREE.Group(), cork = mesh(new THREE.SphereGeometry(0.3, 18, 12).scale(1, 0.8, 1), std({ color: '#c8542f', roughness: 0.6 })), pole = mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.3, 7), std({ color: '#6a4a2a' }), 0, 0.75, 0), fl = mesh(new THREE.PlaneGeometry(0.5, 0.32, 5, 1).translate(0.26, 0, 0), std({ color: '#ffd24a', side: THREE.DoubleSide, emissive: '#a86a10', emissiveIntensity: 0.35 }), 0, 1.22, 0); o.add(cork, pole, fl); noSnow(o); ow.scene.add(o); return { o, fl, x, z, n, i }; });
    const S = ow.staticEntities, spot = (x, y, z, label, range, can, fn) => { const e = { pos: V3(x, y, z), alive: true, update() {}, interact: { label, range, can, do: fn } }; S.push(e); return e; };
    spot(DOCK.x1 + 1.6, DOCK.y, DOCK.z - 0.4, 'Suona la campana', 1.8, () => this.F.campana && g.player.state === 'normal', () => this.ringDock());
    this.step = spot(MOOR[0], DOCK.y, MOOR[1], 'Sali a bordo', 3.6, () => this.on && g.player.state === 'normal' && !this.busy, () => g.player.board());
    const c = this.land.clam; spot(c.x + Math.sin(ISLETS[3].gap) * 1.3, c.y + 0.3, c.z + Math.cos(ISLETS[3].gap) * 1.3, 'Prendi la pagina', 1.7, () => !this.F.pag3 && g.player.state === 'normal', () => this.grab());
    const T = this.land.table.position; spot(T.x, T.y + 0.6, T.z, 'Leggi la pietra', 2.2, () => g.player.state === 'normal', () => this.table());
    const ch = this.land.chair; spot(ch.x, ch.y, ch.z, 'Leggi la lettera', 2.2, () => this.F.elioOpen && g.player.state === 'normal', () => this.letter());
    this.heads = this.land.heads.map((H) => { const e = { pos: V3(H.x, H.y, H.z), alive: true, enemy: false, radius: 1.1, height: 3, H, update() {}, hurt: () => { this.strike(H); return 'soft'; }, onArrow: () => this.strike(H) }; S.push(e); return e; });
    this.reg.build(ow); this.octo.build(ow);
    // barrels adrift: a cork is enough to open one
    this.barrels = BARRELS.map(([x, z], i) => { const o = barrelModel(); ow.scene.add(o); const b = { o, x, z, i, back: 0, aimY: 0, r: 1, pos: V3(x, 0, z), hit: () => this.burst(b) }; return b; });
    this.corkM = [0, 1, 2, 3].map(() => { const o = mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 14).rotateX(Math.PI / 2), std({ color: '#d09a60', roughness: 0.95 })); o.visible = false; ow.scene.add(noSnow(o)); return o; });
    // the frame on the pier, for the bell that will come back
    { const f = this.frame = new THREE.Group(), w = std({ color: '#7a5532', roughness: 0.9 }); f.position.set(DOCK.x1 + 1.6, DOCK.y, DOCK.z - 0.95); for (const s of [-1, 1]) f.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.5, 10), w, s * 0.62, 1.25, 0)); f.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 10).rotateZ(Math.PI / 2), w, 0, 2.45, 0)); this.dockBell = bellModel(0.5); this.dockBell.position.y = 1.5; f.add(this.dockBell); ow.scene.add(noSnow(f)); for (const d of [-0.62, 0.62]) C.addCircle(f.position.x + d, f.position.z, 0.12, 0, 3); }
    const cg = this.boat.userData.cargo, cb = bellModel(0.44); cb.rotation.z = 0.18; const bk = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 20, 1, true), std({ color: '#c8683a', metalness: 0.8, roughness: 0.34, side: THREE.DoubleSide }), 0.02, 0.15, 0); cg.add(cb, bk); this.cargo = [cb, bk];
    // chests: the page the gulls sit on, and the captain's
    this.chests = [new Chest(g, -259.5, 59, 0.6, 'pagina', 'pag0', {}), new Chest(g, ...this.land.deckAt(0, -5.2), 0.55, 'pagina', 'pag1', { big: true, y: this.land.deckY })]; for (const k of this.chests) { ow.entities.push(k); ow.scene.add(k.obj); }
  }
  // when a game is loaded
  sync() {
    const S = this.game.save, b = S.boat; this.busy = false; this.v = 0; this.open = 0; this.song = []; this.guide = null; if (!this.boat) return; this.moor(); if (b) { this.boat.userData.name(b.n); const I = S.pos && isletAt(S.pos[0], S.pos[2]); if (I && b.x !== undefined) { this.pos.set(b.x, 0, b.z); this.yaw = b.yaw; } }
    this.dress(); this.corks = []; for (const q of this.barrels) q.back = 0; if (this.reg.active) this.reg.stop(); this.octo.sync(); this.boat.visible = this.on; this.fogK = this.F.elioOpen ? 0 : 1; this.land.lamp.k = this.F.elioLit ? 1 : 0; this.pageBottle.visible = false; for (const h of this.land.heads) h.on = this.F.testeOk ? 1 : 0; this.crew = null;
  }
  dress() { this.boat?.userData.dress(this.game.save.boat?.sail || ''); }
  // ---------------------------------------------------------------- the little cannon
  // the nearest thing worth a cork, close to where the eyes look
  sight() { const f = this.game.camRig.forward(), L = [], a0 = Math.atan2(f.x, f.z); this.octo.targets(L); for (const b of this.barrels) if (b.o.visible && Math.hypot(b.x - this.pos.x, b.z - this.pos.z) < 34) L.push(b); let best = null, bk = 1; for (const q of L) { const dx = q.pos.x - this.pos.x, dz = q.pos.z - this.pos.z, d = Math.hypot(dx, dz); if (d > 58 || d < 1) continue; const k = Math.abs(angleDiff(a0, Math.atan2(dx, dz))) * 2.4 + d * 0.004 + (q === this.octo.belly && this.octo.st === 'play' ? 0.3 : 0); if (k < bk) { bk = k; best = q; } } return best; }
  shoot() {
    const g = this.game, U = this.boat.userData; if (this.cool > 0) return; this.cool = 0.5; const m = this.corkM.find((o) => !o.visible) || this.corkM[0], o = U.barrel.localToWorld(V3(0, 0, 0.75)), q = this.aim, G = 9, f = g.camRig.forward(), v = q ? null : V3(f.x * 30, 3.4, f.z * 30); this.corks = this.corks.filter((c) => c.m !== m); const c = { m, pos: o.clone(), vel: v, t: 0 }; if (q) { const d = o.distanceTo(q.pos), T = d / 34; c.vel = q.pos.clone().sub(o).divideScalar(T); c.vel.y += 0.5 * G * T; } this.corks.push(c); m.visible = true; m.position.copy(o); this.kick = 1; g.audio.play('sughero'); g.particles.emit({ x: o.x, y: o.y, z: o.z, vx: c.vel.x * 0.1, vy: 0.6, vz: c.vel.z * 0.1, count: 9, spread: 0.1, velSpread: 0.9, color: '#ffffff', additive: false, alpha: 0.6, alpha2: 0, size: 0.3, size1: 0.9, life: 0.6 });
  }
  gunner(dt, t, sail) {
    const g = this.game, U = this.boat.userData, has = !!this.F.sughero; U.gun.visible = has; this.cargo[0].visible = !!this.F.polpo && !this.F.campana; this.cargo[1].visible = !!this.F.campana && !this.F.secchio; this.dockBell.visible = this.frame.visible = !!this.F.campana; this.dong = Math.max(0, (this.dong || 0) - dt * 0.35); this.dockBell.rotation.z = Math.sin(this.t * 6) * 0.35 * this.dong; this.dockBell.userData.clapper.rotation.z = Math.sin(this.t * 6 - 0.8) * 0.8 * this.dong;
    this.cool = Math.max(0, this.cool - dt); this.kick = Math.max(0, (this.kick || 0) - dt * 4); const aim = has && sail && g.mode === 'play' ? this.sight() : null; if (aim !== this.aim) { this.aim = aim; g.ui.lockTarget(aim); } if (sail && has) { const f = g.camRig.forward(), a = aim ? Math.atan2(aim.pos.x - this.pos.x, aim.pos.z - this.pos.z) : Math.atan2(f.x, f.z), d = aim ? Math.hypot(aim.pos.x - this.pos.x, aim.pos.z - this.pos.z) : 30; this.gy = dampAngle(this.gy ?? 0, angleDiff(this.yaw, a), 12, dt); this.gp = damp(this.gp ?? 0, -0.1 - (aim ? Math.atan2(aim.pos.y - 1.2, d) : 0) - d * 0.004, 10, dt); } U.swivel.rotation.y = this.gy || 0; U.swivel.rotation.x = 0; U.barrel.rotation.x = this.gp || 0; U.barrel.position.z = -this.kick * 0.16;
    for (const b of this.barrels) { b.back = Math.max(0, b.back - dt); b.o.visible = this.on && has && b.back <= 0 && Math.hypot(b.x - this.pos.x, b.z - this.pos.z) < 140; if (!b.o.visible) continue; b.pos.y = this.h(b.x, b.z) + 0.1; b.o.position.copy(b.pos); b.o.rotation.set(Math.sin(this.t * 0.9 + b.i) * 0.25, b.i * 1.3 + this.t * 0.05, Math.PI / 2 + Math.sin(this.t * 1.1 + b.i) * 0.12, 'YXZ'); }
    if (!this.corks.length) return; const L = []; this.octo.targets(L); for (const b of this.barrels) if (b.o.visible) L.push(b);
    for (const c of this.corks) { c.t += dt; const a = c.pos.clone(); c.vel.y -= 9 * dt; c.pos.addScaledVector(c.vel, dt); c.m.position.copy(c.pos); c.m.lookAt(c.pos.x + c.vel.x, c.pos.y + c.vel.y, c.pos.z + c.vel.z); if (rate(0.6, dt)) g.particles.emit({ x: c.pos.x, y: c.pos.y, z: c.pos.z, count: 1, spread: 0.05, color: '#ffffff', additive: false, alpha: 0.4, alpha2: 0, size: 0.16, size1: 0.02, life: 0.35 });
      if (!c.off) { const ab = c.pos.clone().sub(a), l = Math.max(1e-6, ab.lengthSq()); for (const q of L) { const u = clamp(q.pos.clone().sub(a).dot(ab) / l, 0, 1); if (a.clone().addScaledVector(ab, u).distanceTo(q.pos) < q.r + 0.2) { q.hit(c); c.off = true; c.vel.multiplyScalar(-0.25); c.vel.y = 4.5; break; } } }
      const w = this.h(c.pos.x, c.pos.z); if (c.pos.y < w || c.t > 4) { c.dead = true; c.m.visible = false; g.particles.splash(c.pos.x, w, c.pos.z); g.audio.play('splash', { vol: 0.25, pitch: 1.6 }); } } this.corks = this.corks.filter((c) => !c.dead);
  }
  burst(b) { const g = this.game, S = g.save; b.back = 240; b.o.visible = false; g.audio.play('pot'); g.particles.shards(b.x, b.pos.y + 0.3, b.z); g.particles.splash(b.x, 0.2, b.z); if (S.hp < S.maxHp && b.i % 3 === 0) { S.hp = Math.min(S.maxHp, S.hp + 4); g.audio.play('heart'); g.particles.magic(b.x, 1, b.z, '#ff8a9a', 20); } else { S.gems = Math.min(999, S.gems + 5); g.audio.play('gem'); g.ui.gemPlus(5); g.particles.magic(b.x, 1, b.z, '#a8f0c8', 20); } g.ui.updateHud(); }
  // the bell of the pier: whoever rings it calls the boat home
  async ringDock() { const g = this.game, p = this.frame.position; if (this.dong > 0.6) return; this.dong = 1; g.audio.play('campana', { vol: 0.9 }); g.particles.ring(p.x, p.y + 1.8, p.z, '#ffd890', 3.4, 30); g.audio.play('gabbiano', { vol: 0.4, delay: 0.8 }); if (Math.hypot(this.pos.x - MOOR[0], this.pos.z - MOOR[1]) > 6) { await wait(900); this.moor(); g.particles.splash(this.pos.x, 0.3, this.pos.z); g.ui.toast('La barca ha sentito la campana ed è tornata al molo.', 3000); g.saveGame(); } }
  moor() { this.pos.set(MOOR[0], 0, MOOR[1]); this.yaw = MOOR[2]; this.v = 0; this.keep(); }
  keep() { const b = this.game.save?.boat; if (b) { b.x = +this.pos.x.toFixed(1); b.z = +this.pos.z.toFixed(1); b.yaw = +this.yaw.toFixed(2); } }
  objective() {
    const F = this.F, n = this.pages; if (F.sughero && !F.secchio) { this.game.ui.objective(F.campana ? 'Porta il secchio di rame a Ottone, nel gorgo' : F.polpo ? 'Riporta la campana a Corrado' : 'Cerca la campana del molo nel gorgo, a sud-ovest dell\'Atollo'); return; } if (F.secchio) { this.game.ui.objective(F.perla && !F.carillon ? 'Tuffati accanto a Ottone, nel gorgo' : 'Esplora in libertà: il mare di Ponente è tuo'); return; } if (!F.boat || F.elioDone) return; this.game.ui.objective(!F.boatRode ? 'Sali sulla barca, al molo della Costa dell\'Ovest' : F.elioLit ? 'Racconta a Corrado dell\'isola di suo nonno' : F.elioRead ? 'Riaccendi la lampada di Elio con il Canto del Sole' : F.elioOpen ? 'Raggiungi l\'isola di Elio, a ponente' : n < 4 ? `Cerca le pagine del diario di Elio, in mare (${n} di 5)` : 'Segui i delfini, in mezzo al mare');
  }
  // ---------------------------------------------------------------- Corrado
  async corrado(npc) {
    const g = this.game, F = this.F, S = g.save;
    if (F.elioLit && !F.elioDone) {
      await g.say([
        { s: 'Corrado', t: 'Una lampada, a ponente? Una sedia girata verso il mio faro?' },
        { s: 'Corrado', t: 'Per anni ho visto una stella bassa, laggiù, che si accendeva sempre un attimo dopo la mia luce. Credevo fosse un riflesso. Poi, una sera, non si è accesa più.' },
        { s: 'Corrado', t: 'Era lui. Era il nonno, che mi dava la buonanotte.' },
        { s: 'Corrado', t: 'Prendi la sua cerata, Arin. Gli stava larga, e non l\'ha mai ammesso. Con te, almeno, torna in mare.' },
      ], { npc });
      F.elioDone = true; S.dream = S.dream || {}; (S.dream.cloaks = S.dream.cloaks || {}).onde = true; g.audio.play('heartContainer'); { const q = (npc || g.player).pos; g.particles.magic(q.x, q.y + 1.4, q.z, '#8fd8e8', 50); } g.ui.toast('Cerata di Elio: un nuovo mantello per Arin. Indossala dall\'inventario.', 4600);
      await g.say([{ s: 'Corrado', t: 'Stasera accendo il faro un attimo prima. Così lui ha il tempo di rispondere.' }], { npc }); g.ui.objective('Esplora in libertà: il mare di Ponente è tuo'); g.saveGame(); return true;
    }
    if (F.elioDone && !F.sughero) {
      await g.say([
        { s: 'Corrado', t: 'Lo senti, questo silenzio sul molo? Una volta qui c\'era una campana. Il nonno la suonava per dire: la cena è pronta, tornate a casa.' },
        { s: 'Corrado', t: 'Poi una notte è sparita. I pescatori giurano di averla vista a sud-ovest, dove il mare gira in tondo. Galleggiava. Con sotto due occhi.' },
        { s: 'Corrado', t: 'Si chiama Ottone, dicono. Un polpo grande come una casa, innamorato di tutto ciò che è di bronzo.' },
        { s: 'Corrado', t: 'Non voglio che gli si faccia del male. Prendi questo: è un cannoncino a sughero. Al massimo gli farai il solletico.' },
      ], { npc });
      F.sughero = true; g.audio.play('fanfare'); g.ui.toast(g.keyText('Cannoncino a sughero! In barca, spara con il clic sinistro o {KeyJ}'), 5000); g.ui.toast('Nuova missione: La campana del molo', 3400); this.objective(); g.saveGame(); return true;
    }
    if (F.polpo && !F.campana) {
      await g.say([
        { s: 'Corrado', t: 'È lei! Ha ancora l\'ammaccatura di quando ci ho sbattuto la testa a sei anni.' },
        { s: 'Corrado', t: 'E quel povero polpo, adesso, che cosa si mette? No, no. Così non va.' },
        { s: 'Corrado', t: 'Tieni. È il mio secchio di rame migliore. Portaglielo. Un cappello è un cappello.' },
      ], { npc });
      F.campana = true; g.audio.play('campana'); this.dong = 1; this.objective(); await g.itemGetAsync('heartContainer'); g.ui.toast('La campana è di nuovo sul molo. Suonala, e la barca tornerà a casa da sola.', 4800); g.saveGame(); return true;
    }
    if (F.carillon && !F.marenaTold) {
      await g.say([
        { s: 'Corrado', t: 'Un borgo intero, sotto il mare? E la campana veniva da lì?' },
        { s: 'Corrado', t: 'Allora il nonno lo sapeva. Diceva sempre che quella campana aveva già salvato tutti, una volta. Io credevo fosse una favola.' },
        { s: 'Corrado', t: 'Stasera la suono due volte. Una per chi torna a casa. E una per chi la casa l\'ha lasciata laggiù.' },
      ], { npc }); F.marenaTold = true; g.audio.play('campana'); this.dong = 1; g.saveGame(); return true;
    }
    if (F.secchio && !F.secchioTold) { F.secchioTold = true; await g.say([{ s: 'Corrado', t: 'Con il secchio in testa? Storto? Ah, Arin. Il nonno avrebbe riso fino a domattina.' }], { npc }); return true; }
    if (F.tideDone && !F.boat && !g.silence.on) {
      await g.say([
        { s: 'Corrado', t: 'Arin, vieni a vedere, giù al molo. Mio nonno Elio aveva una barca a vela, e io l\'ho rimessa a nuovo. Asse per asse.' },
        { s: 'Corrado', t: 'Io non posso lasciare il faro. Ma una barca ferma è una barca triste, e tu hai il mare negli occhi. È tua.' },
        { s: 'Corrado', t: 'Le manca solo il nome. E il nome lo deve dare chi la porta al largo.' },
      ], { npc });
      let r = await g.choose(BOAT_NAMES, 'Come si chiama la barca?'); if (!(r >= 0)) r = 0; const n = BOAT_NAMES[r]; S.boat = { n }; F.boat = true; this.boat.userData.name(n); this.boat.visible = true; this.moor(); g.audio.play('fanfare'); g.ui.toast(`${n} ti aspetta al molo!`, 3600);
      await g.say([
        { s: 'Corrado', t: 'Un gran bel nome. Glielo dipingo a poppa prima di sera.' },
        { s: 'Corrado', t: 'Un\'altra cosa. Il nonno è salpato una sera, verso ponente, e non è più tornato. Affidava al mare le pagine del suo diario. Se ne trovi una... portamela.' },
      ], { npc });
      g.ui.toast('Nuova missione: La rotta di Ponente', 3400); this.objective(); g.saveGame(); return true;
    }
    if (F.boat && !F.elioDone) {
      const n = this.pages, seen = F.pagRead || 0; if (n > seen) { F.pagRead = n; await g.say([n < 5 ? { s: 'Corrado', t: 'Questa è la sua scrittura. Guarda come fa la erre! Leggila di nuovo, ti prego. Piano.' } : { s: 'Corrado', t: 'Un\'isola senza faro, a ponente. Testardo di un nonno. Vai, Arin: segui la rotta fino in fondo.' }], { npc }); return true; }
      if (!F.boatRode) { await g.say([{ s: 'Corrado', t: 'La barca è giù al molo, sulla spiaggia. Quando il vento la prende di spalle, tieniti forte!' }], { npc }); return true; }
    }
    return false;
  }
  marker() { const F = this.F; return (F.elioDone && !F.sughero) || (F.polpo && !F.campana) || (F.secchio && !F.secchioTold) || (F.carillon && !F.marenaTold) || (F.tideDone && !F.boat && !this.game.silence.on) || (F.elioLit && !F.elioDone) || (F.boat && !F.elioDone && this.pages > (F.pagRead || 0)); }
  // ---------------------------------------------------------------- the pages
  async page(i) {
    const g = this.game, F = this.F; if (F['pag' + i] && F['pagL' + i]) return; F['pag' + i] = true; F['pagL' + i] = true; g.audio.play('secret'); await g.say([PAGES[i]]); const n = this.pages; g.ui.toast(n < 5 ? `Diario di Elio: ${n} pagine su 5` : 'Il diario di Elio è completo!', 3200); this.objective(); g.saveGame(); if (n === 4 && !F.pag4) { await wait(500); if (g.mode === 'play') g.ui.toast('Al largo, tre pinne girano in cerchio. I delfini sembrano aspettare qualcuno.', 4200); } if (n === 5) await this.lift();
  }
  // the clam opens and closes on its own: too slow a hand gets pinched
  async grab() { const g = this.game, k = this.clamK; if (k < 0.55) { g.audio.play('block'); g.camRig.shake(0.12, 0.2); g.particles.dust(this.land.clam.x, this.land.clam.y + 0.6, this.land.clam.z, 6, '#e8dff0'); g.ui.toast('La conchiglia si è chiusa di scatto! Aspetta che si apra.', 2600); return; } g.particles.magic(this.land.clam.x, this.land.clam.y + 0.7, this.land.clam.z, '#ffe0f4', 40); g.save.gems = Math.min(999, g.save.gems + 50); g.ui.gemPlus(50); g.ui.updateHud(); await this.page(3); }
  // the four voices: from the lowest to the highest
  async table() { const g = this.game; await g.say([this.F.testeOk ? { s: 'Pietra incisa', t: '«Abbiamo cantato insieme. Adesso il vento sa le nostre voci.»' } : { s: 'Pietra incisa', t: '«Ascoltaci da vicino. Poi svegliaci con la spada: prima chi canta più in basso, ultimo chi canta più in alto. Bocca grande, voce profonda.»' }]); }
  strike(H) {
    const g = this.game; if (H.cool > this.t) return; H.cool = this.t + 0.5; H.ring = 1; this.hum(H, 1.1); g.particles.ring(H.x, H.y + 1.2, H.z, '#9ff0e0', 2.6, 26); if (this.F.testeOk) return; const order = VOICES.map((v) => v[1]).sort((a, b) => a - b); if (H.k === order[this.song.length]) { if (!this.song.includes(H.k)) this.song.push(H.k); H.on = 1; if (this.song.length === 4) this.choir(); } else if (!H.on) { this.song = []; setTimeout(() => { for (const q of this.land.heads) q.on = 0; g.audio.play('error'); }, 420); g.ui.toast('Le voci si confondono e tacciono. Si ricomincia, dalla più bassa.', 2800); }
  }
  hum(H, vol) { this.game.audio.play('voce', { vol, pitch: [0.5, 0.63, 0.75, 0.84, 1][H.k] }); }
  async choir() {
    const g = this.game, T = this.land.table.position; this.F.testeOk = true; await wait(700); for (const H of [...this.land.heads].sort((a, b) => a.k - b.k)) { H.ring = 1; this.hum(H, 0.9); await wait(260); } g.audio.play('unlock'); g.particles.magic(T.x, T.y + 1.4, T.z, '#9ff0e0', 60); await wait(900); for (let i = 0; i < 60 && g.mode !== 'play'; i++) await wait(200); if (g.level === g.overworld) await this.page(2);
  }
  // the fog over the last island lifts
  async lift() {
    const g = this.game, F = this.F, p = g.player; if (F.elioOpen) return; F.elioOpen = true; await g.cutscene(async () => { const a = Math.atan2(E.x - p.pos.x, E.z - p.pos.z); g.camRig.setCut(V3(p.pos.x - Math.sin(a) * 9 + 2, p.pos.y + 6, p.pos.z - Math.cos(a) * 9), V3(E.x, 9, E.z), 1.4); await wait(1400); g.audio.play('gust', { vol: 1.2 }); g.audio.play('secret'); this.lifting = true; await wait(3600); }); this.objective(); g.saveGame();
  }
  async letter() {
    const g = this.game, F = this.F, first = !F.elioRead; await g.say([
      { s: 'Diario di Elio', t: 'Per Corrado. Ho acceso questa lampada ogni sera, perché le barche perse la vedessero.' },
      { s: 'Diario di Elio', t: 'Ogni sera guardavo a levante, e ogni sera c\'era la tua. Ci siamo salutati così, per vent\'anni.' },
      { s: 'Diario di Elio', t: 'Non ero lontano, piccolo mio. Ero solo dall\'altra parte della stessa luce.' },
    ]); if (!first) return; F.elioRead = true; if (!F.elioLit) await g.say([{ s: '', t: 'La lampada della torretta è fredda. La sedia, però, guarda ancora a levante.' }]); this.objective(); g.saveGame();
  }
  // the Canto del Sole near the little tower; true = the song has found its place
  sun() { const p = this.game.player.pos, M = this.land?.lamp; if (!M || !this.F.elioOpen || Math.hypot(p.x - M.x, p.z - M.z) > 15) return false; if (this.F.elioLit) return false; this.light(); return true; }
  async light() {
    const g = this.game, F = this.F, M = this.land.lamp, ow = g.overworld; if (!F.elioRead) { g.ui.toast('La lampada trema, ma non si accende. Forse qui c\'è qualcosa da leggere, prima.', 3600); return; }
    F.elioLit = true; await g.cutscene(async () => {
      ow.weather.set('clear', true); ow.sky.transition = null; ow.sky.time = 0.765; g.camRig.setCut(V3(M.x + 9, M.y + 4, M.z + 7), V3(M.x, M.y + 5, M.z), 1.2); await wait(1100); g.audio.play('unlock'); this.lampOn = true; g.particles.magic(M.x, M.y + 5.8, M.z, '#ffd890', 70); g.ui.flash('#ffe2a0', 0.3); await wait(2600);
      g.camRig.setCut(V3(M.x - 7, M.y + 7.5, M.z + 3), V3(-150, 22, 50), 0.9); await wait(1500); g.audio.melody([0, 2, 4], 0.5); await wait(3400);
    }); await g.say([{ s: '', t: 'Lontano, a levante, il faro di Corrado gira. Per un istante le due luci si incontrano, a metà del mare.' }]); this.objective(); g.saveGame();
  }
  // ---------------------------------------------------------------- on the map
  markers(out) {
    const F = this.F, p = this.game.player.pos; if (!F.boat || !this.boat) return; const at = p.x < -120; if (!this.sailing) out.push({ x: this.pos.x, z: this.pos.z, color: '#5fd0e8', shape: 'star', r: 7, near: !at });
    if (!at) return; if (this.octo.quest || (F.campana && !F.secchio) || (F.secchio && !F.carillon)) out.push({ x: DEN[0], z: DEN[1], color: '#ff9a7a', shape: 'star', r: 8 }); if (this.reg.active) { const G = this.reg.gates[this.reg.next]; out.push({ x: G.x, z: G.z, color: '#ffd24a', r: 7 }); } else if (F.boatRode) out.push({ x: COURSE[0][0], z: COURSE[0][1], color: '#ffffff', shape: 'square', r: 4, near: true }); if (F.elioOpen && !F.elioDone) out.push({ x: E.x, z: E.z, color: '#ffd24a', shape: 'star', r: 8 }); else if (!F.elioDone) { for (const [i, k] of [[0, 0], [1, 1], [2, 2], [3, 3]]) if (!F['pag' + i]) out.push({ x: ISLETS[k].x, z: ISLETS[k].z, color: '#ffd24a', r: 6 }); if (this.pages === 4 && !F.pag4) out.push({ x: this.dolphins[0].x ?? PATH[0][0], z: this.dolphins[0].z ?? PATH[0][1], color: '#8fe8ff', shape: 'star', r: 8 }); }
    for (const b of this.bottles) if (!F['btl' + b.i]) out.push({ x: b.x, z: b.z, color: '#a8f0c8', shape: 'square', r: 4, near: true }); for (const s of this.sunk) if (!F['tes' + s.i]) out.push({ x: s.x, z: s.z, color: '#ffb03a', shape: 'square', r: 4.5, near: true });
  }
  chart(c, sc, p) { // the islands on the turning map, past the edge of the valley's own picture
    if (p.pos.x > -100) return; c.save(); c.fillStyle = '#1d4a63'; const X = (x) => (x - p.pos.x) * sc, Z = (z) => (z - p.pos.z) * sc; if (p.pos.x < -90) c.fillRect(X(-620), Z(-220), 430 * sc, 440 * sc);
    for (const I of ISLETS) { if (I.id === 'elio' && !this.F.elioOpen) { c.fillStyle = 'rgba(210,222,235,.55)'; c.beginPath(); c.arc(X(I.x), Z(I.z), I.r * 1.6 * sc, 0, 7); c.fill(); continue; } c.beginPath(); c.arc(X(I.x), Z(I.z), I.r * sc, 0, 7); if (I.id === 'atollo') c.arc(X(I.x), Z(I.z), (I.r - 14) * sc, 0, 7, true); c.fillStyle = '#d8c48c'; c.fill(); if (I.id !== 'relitto' && I.id !== 'atollo') { c.beginPath(); c.arc(X(I.x), Z(I.z), I.r * 0.68 * sc, 0, 7); c.fillStyle = '#6f9a48'; c.fill(); } } c.restore();
  }
  // ---------------------------------------------------------------- where the boat may go
  free(x, z) { if (x > -166) return false; const h = x < SEA_X ? seaY(x, z) : this.game.overworld.terrain.heightAt(x, z); return h < -0.62; }
  hullFree(x, z, yaw) { const sh = this.game.overworld.ship; if (sh?.visible && Math.hypot(sh.position.x - x, (sh.position.z - z) * 0.55) < 5.5) return false; const s = Math.sin(yaw), c = Math.cos(yaw), C = this.game.overworld.collision; for (const [a, b] of [[2.7, 0], [1.3, 0.8], [1.3, -0.8], [-1, 0.9], [-1, -0.9], [-2.5, 0]]) { const px = x + s * a + c * b, pz = z + c * a - s * b; if (!this.free(px, pz)) return false; if (Math.abs(pz - DOCK.z) < 1.5 && px > DOCK.x1 - 0.2) return false; for (const o of C.near(px, pz, 0.2)) if (o.yMin < 0.6 && o.yMax > -0.4 && (o.type === 'c' ? Math.hypot(px - o.x, pz - o.z) < o.r : C.inBox(o, px, pz))) return false; } return true; }
  // a dry place to step on, near the boat
  shore() { const C = this.game.overworld.collision; let best = null; for (let i = 0; i < 28; i++) for (const r of [2.2, 3.2, 4.4, 5.8, 7.2, 8.6]) { const a = i / 28 * 6.283, x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r, h = C.heightAt(x, z, 1.3); if (h < -0.35 || h > 1.5) continue; if (C.resolve(x, z, 0.45, h, 1.6).hit) continue; const k = r + (h < 0.05 ? 1.2 : 0); if (!best || k < best.k) best = { k, x, y: h, z }; } return best; }
  update(dt) {
    const g = this.game, ow = g.overworld, p = g.player; if (!this.boat || !p) return; const here = g.level === ow, title = g.mode === 'title'; this.t += dt; const sail = this.sailing && here, px = title ? 0 : p.pos.x;
    // the islands exist only for whoever looks out over the sea
    const near = here && !title && px < -70; this.land.root.visible = near; for (const [k, I] of ISLETS.entries()) this.land.isles[I.id].visible = near && Math.hypot(px - I.x, p.pos.z - I.z) < 330; for (const q of this.gulls) q.o.visible = near && Math.hypot(px - q.I.x, p.pos.z - q.I.z) < 150; this.boat.visible = here && this.on && !title && px < -60; const F = this.F;
    for (const b of this.bottles) { b.o.visible = near && this.on && !F['btl' + b.i] && Math.hypot(px - b.x, p.pos.z - b.z) < 130; } for (const s of this.sunk) s.o.visible = near && this.on && !F['tes' + s.i] && Math.hypot(px - s.x, p.pos.z - s.z) < 170;
    if (!near) { if (this.aim) { this.aim = null; g.ui.lockTarget(null); } if (this.reg.active) this.reg.stop(); this.reg.start0.visible = false; if (this.octo.on) this.octo.update(dt, 0, false); this.octo.root.visible = false; for (const b of this.barrels) b.o.visible = false; if (this.music) { this.music = null; g.updateMusic(true); } if (this.wake) this.wake.o.visible = false; if (this.on && here && !title && this.pos.x < -190 && !sail) this.moor(); return; }
    // the wind turns slowly, and gusts run over the water ahead of the boat
    this.wind += Math.sin(this.t * 0.05) * 0.05 * dt; SEA.value = damp(SEA.value, 1 + 0.6 * ow.weather.w + 0.7 * ow.weather.storm, 0.4, dt); const t = this.clock;
    if (!sail) this.v = damp(this.v, 0, 1.2, dt), this.open = damp(this.open, 0, 2, dt);
    this.float(dt, t); this.wake.update(dt, this.pos.x, this.pos.z, this.yaw, this.v, sail); this.wake.mat.uniforms.uC.value.copy(ow.water.material.uniforms.uAmb.value).multiplyScalar(0.95);
    this.life(dt, t, sail); this.scenes(dt, t); this.reg.update(dt, sail); this.octo.update(dt, t, sail); this.gunner(dt, t, sail);
    const I = isletAt(px, p.pos.z), m = this.octo.on ? 'boss' : this.reg.active ? 'race' : sail || (px < SEA_X && !!I) ? 'mare' : null; if (m !== this.music && g.mode !== 'cutscene') { this.music = m; g.updateMusic(true); }
    if (px < SEA_X && g.mode === 'play' && this.isle !== I) { this.isle = I; if (I && (I.id !== 'elio' || F.elioOpen) && !(I.seen > this.t)) { I.seen = this.t + 120; g.ui.areaTitle(I.name, I.sub); } }
    // the crew of the wreck stands watch until the page is found
    if (g.mode === 'play' && I === ISLETS[1] && !this.crew && !F.pag1 && !sail) { this.crew = [[0, 1.5], [0.6, -2], [-0.5, -3.6]].map(([a, b]) => { const [x, z] = this.land.deckAt(a, b), e = new NightSkeleton(g, x, z, {}); e.nightSkeleton = false; e.pos.y = this.land.deckY; g.addEntity(e); return e; }); this.crew.push(...[[4, 5], [-6, 4]].map(([a, b]) => { const e = new Crab(g, ISLETS[1].x + a, ISLETS[1].z + b); g.addEntity(e); return e; })); }
    if (this.crew && (!I || I !== ISLETS[1]) && Math.hypot(px - ISLETS[1].x, p.pos.z - ISLETS[1].z) > 70) { for (const e of this.crew) if (e.alive) { e.remove = true; ow.scene.remove(e.obj); } ow.entities = ow.entities.filter((e) => !this.crew.includes(e) || e.alive === false); this.crew = null; }
  }
  // the boat on the water: height and tilt from the swell under bow, stern and sides
  float(dt, t) {
    const B = this.boat, U = B.userData, x = this.pos.x, z = this.pos.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw), H = (a, b) => swell(x + s * a + c * b, z + c * a - s * b, t), f = H(2.2, 0), k = H(-2.2, 0), l = H(0, 1.1), r = H(0, -1.1), rel = angleDiff(this.yaw, this.wind); this.pos.y = damp(this.pos.y, (f + k + l + r) / 4 + Math.sin(t * 1.3) * 0.02, 9, dt);
    this.fill = damp(this.fill, this.open * (0.35 + 0.65 * clamp(0.55 + 0.5 * Math.cos(rel), 0, 1)), 2, dt); const sp = this.v / 13; this.pitch = damp(this.pitch, Math.atan2(k - f, 4.4) - sp * 0.05 + Math.sin(t * 2.1) * 0.012, 6, dt); this.roll = damp(this.roll, Math.atan2(r - l, 2.2) * 0.8 + this.turn * sp * 0.24 - Math.sin(rel) * this.fill * 0.13 + Math.sin(t * 1.1) * 0.02, 5, dt);
    B.position.copy(this.pos); B.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ'); U.tiller.rotation.y = damp(U.tiller.rotation.y, this.turn * 0.55, 6, dt); U.sails(t, rel, this.fill, this.open, dt); const dark = this.game.overworld.sky.isNight ? 1 : 0; U.lamp.emissiveIntensity = damp(U.lamp.emissiveIntensity, dark * 2.4, 2, dt); U.light.intensity = damp(U.light.intensity, dark * 7, 2, dt);
    B.updateMatrixWorld(true); const e = this.step.pos, q = V3(0, DECK, 0).applyMatrix4(B.matrixWorld); e.set(q.x, 0.5, q.z);
  }
  seat(out) { return out.set(0, DECK + 0.02, -1.55).applyMatrix4(this.boat.matrixWorld); }
  life(dt, t, sail) {
    const g = this.game, ow = g.overworld, p = g.player, F = this.F, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    for (const q of this.gulls) { if (!q.o.visible) continue; q.a += q.d * dt * 0.32; const x = q.I.x + Math.sin(q.a) * q.r, z = q.I.z + Math.cos(q.a) * q.r; q.o.position.set(x, q.y + Math.sin(this.t * 0.5 + q.ph) * 1.4, z); q.o.rotation.set(0, q.a + (q.d > 0 ? Math.PI / 2 : -Math.PI / 2), -q.d * 0.35, 'YXZ'); q.o.userData.flap(this.t * 7 + q.ph, Math.max(0, Math.sin(this.t * 0.45 + q.ph * 3)) * 0.9 + 0.08); if (rate(0.0025, dt) && Math.hypot(p.pos.x - x, p.pos.z - z) < 45) g.audio.play('gabbiano', { vol: 0.5, pitch: 0.9 + Math.random() * 0.3 }); }
    // gusts: streaks of foam running with the wind; inside one, the sail fills to the brim
    if (sail && !this.reg.active && !this.octo.on && this.gusts.length < 3 && rate(0.02, dt)) { const a = this.yaw + (Math.random() - 0.5) * 1.5, r = 45 + Math.random() * 40; this.gusts.push({ x: this.pos.x + Math.sin(a) * r, z: this.pos.z + Math.cos(a) * r, t: 0 }); } this.boost = Math.max(0, (this.boost || 0) - dt); const wx = Math.sin(this.wind), wz = Math.cos(this.wind);
    for (const q of this.gusts) { q.t += dt; q.x += wx * 5 * dt; q.z += wz * 5 * dt; for (let i = 0; i < 2; i++) if (rate(0.55, dt)) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 8, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; g.particles.emit({ x, y: this.h(x, z) + 0.35, z, vx: wx * 9, vz: wz * 9, count: 1, velSpread: 0.4, color: '#ffffff', alpha: 0.55, alpha2: 0, size: 0.2, size1: 0.05, life: 1.1 }); } if (sail && Math.hypot(q.x - this.pos.x, q.z - this.pos.z) < 8.5 && !(this.boost > 1)) { this.boost = 3.2; q.t = 99; g.audio.play('gust', { vol: 0.9 }); g.audio.play('sail', { vol: 1.6 }); } } this.gusts = this.gusts.filter((q) => q.t < 24 && Math.hypot(q.x - this.pos.x, q.z - this.pos.z) < 130);
    if (sail && this.v > 5) { const k = this.v / 13; for (const d of [-1, 1]) if (rate(0.5 * k, dt)) g.particles.emit({ x: this.pos.x + s * 2.5 + c * d * 0.45, y: this.pos.y + 0.25, z: this.pos.z + c * 2.5 - s * d * 0.45, vx: c * d * 2.2 + s * 2, vz: -s * d * 2.2 + c * 2, vy: 1.6 + k * 1.6, count: 2, velSpread: 0.7, gravity: 7, color: '#ffffff', alpha: 0.75, alpha2: 0, size: 0.16, size1: 0.05, life: 0.7 }); if (rate(0.012, dt)) g.audio.play('splash', { vol: 0.16 + k * 0.12, pitch: 0.8 + Math.random() * 0.3 }); }
    // dolphins: now and then they come and play at the bow; with four pages found they show the way
    const lead = sail && this.pages === 4 && !F.pag4; if (lead && !this.guide) this.guide = { n: 0 }; if (!lead) this.guide = null; if (sail && !lead && this.v > 8 && !this.octo.on && !(this.play > 0) && (this.playT = (this.playT ?? 14) - dt) < 0) { this.play = 15; this.playT = 35 + Math.random() * 30; g.audio.play('delfino', { vol: 0.8 }); } this.play = Math.max(0, (this.play || 0) - dt); if (!sail || this.octo.on) this.play = 0;
    const waits = this.pages === 4 && !F.pag4;
    if (this.guide) { const G = this.guide, [gx, gz] = PATH[G.n], D = this.dolphins[0]; if (D.x === undefined) { D.x = PATH[0][0]; D.z = PATH[0][1]; } const d = Math.hypot(this.pos.x - D.x, this.pos.z - D.z), togo = Math.hypot(gx - D.x, gz - D.z), v = d < 26 ? Math.max(6, this.v + (d < 14 ? 3 : 0)) : 0; if (G.n > 0 || d < 24) { if (togo > 1.5) { const a = Math.atan2(gx - D.x, gz - D.z); D.yaw = dampAngle(D.yaw ?? a, a, 3, dt); D.x += Math.sin(D.yaw) * v * dt; D.z += Math.cos(D.yaw) * v * dt; if (togo < 5) G.n = Math.min(G.n + 1, PATH.length - 1); } } if (!G.said && d < 24) { G.said = true; if (!G.n) G.n = 1; g.audio.play('delfino', { vol: 1 }); g.ui.toast('I delfini saltano verso ponente. Seguili!', 3200); } if (G.n === PATH.length - 1 && togo < 5) this.pageBottle.visible = true; }
    for (const D of this.dolphins) { const act = this.play > 0 || waits; D.o.visible = false; if (!act) { if (D.i) D.x = undefined; continue; } const T = 2.5; D.ph += dt; const u = (D.ph % T) / T, jump = u < 0.42, q = u / 0.42; let bx, bz, yaw; if (waits) { const M = this.dolphins[0], a0 = M.yaw ?? 0; if (M.x === undefined) { M.x = PATH[0][0]; M.z = PATH[0][1]; } if (!this.guide || !this.guide.n) { const a = this.t * 0.55 + D.i * 2.09; bx = M.x + Math.sin(a) * 6; bz = M.z + Math.cos(a) * 6; yaw = a + Math.PI / 2; } else { bx = M.x + Math.cos(a0) * (D.i - 1) * 2.6 - Math.sin(a0) * Math.abs(D.i - 1) * 1.5; bz = M.z - Math.sin(a0) * (D.i - 1) * 2.6 - Math.cos(a0) * Math.abs(D.i - 1) * 1.5; yaw = a0; } } else { const sd = [3.6, -3.9, 5.2][D.i], ah = [5.5, 3.6, 0.5][D.i], out = 1 + 6 * smoothstep(1.5, 0, this.play) + 6 * smoothstep(13.5, 15, this.play); bx = this.pos.x + s * ah + c * sd * out; bz = this.pos.z + c * ah - s * sd * out; yaw = this.yaw; }
      if (seaY(bx, bz) > -1.6 && bx < SEA_X) continue; const w = this.h(bx, bz), y = jump ? w - 0.35 + Math.sin(q * Math.PI) * 1.75 : w - 0.9; D.o.visible = jump || u < 0.5 || u > 0.94; D.o.position.set(bx, y, bz); D.o.rotation.set(jump ? -Math.cos(q * Math.PI) * 0.85 : 0.35, yaw, 0); D.o.userData.tail.rotation.x = Math.sin(D.ph * 9) * 0.45; if (jump !== D.up) { D.up = jump; if (Math.hypot(p.pos.x - bx, p.pos.z - bz) < 40) { g.particles.splash(bx, w, bz); ow.ripples.spawn(bx, w, bz, 1.8, 1, 0.5); if (Math.random() < 0.6) g.audio.play('splash', { vol: 0.22, pitch: 1.3 }); } } }
    // bottles, page, sunken chests
    const take = (x, z, r) => sail && g.mode === 'play' && Math.hypot(x - this.pos.x, z - this.pos.z) < r; for (const b of this.bottles) if (b.o.visible) { b.o.position.set(b.x, this.h(b.x, b.z) + 0.12, b.z); b.o.rotation.set(0.9 + Math.sin(this.t * 1.2 + b.i) * 0.25, b.i, Math.sin(this.t * 0.9 + b.i) * 0.3); if (rate(0.04, dt)) g.particles.emit({ x: b.x, y: 0.7, z: b.z, count: 1, spread: 0.4, color: '#c8ffe0', alpha: 0.9, alpha2: 0, size: 0.13, size1: 0, life: 0.8 }); if (take(b.x, b.z, 3.1)) this.open1(b); }
    if (this.pageBottle.visible) { const [x, z] = PATH[PATH.length - 1], o = this.pageBottle; if (F.pag4) o.visible = false; else { o.position.set(x, this.h(x, z) + 0.16, z); o.rotation.set(0.8 + Math.sin(this.t) * 0.2, this.t * 0.4, 0.2); if (rate(0.3, dt)) g.particles.emit({ x, y: 1 + Math.random() * 1.6, z, count: 1, spread: 0.6, color: '#ffe8a0', alpha: 0.9, alpha2: 0, size: 0.2, size1: 0, life: 1 }); if (take(x, z, 3.4)) { o.visible = false; this.v *= 0.4; this.page(4); } } }
    this.haul = null; for (const q of this.sunk) if (q.o.visible) { q.o.position.set(q.x, this.h(q.x, q.z) + 0.05, q.z); q.o.rotation.set(Math.sin(this.t * 1.1 + q.i) * 0.13, 0, Math.cos(this.t * 0.9 + q.i) * 0.13); const fp = q.fl.geometry.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(this.t * 7 - fp.getX(i) * 8) * 0.07 * fp.getX(i) * 2); fp.needsUpdate = true; q.fl.rotation.y = this.wind - Math.PI / 2; if (rate(0.05, dt)) g.particles.emit({ x: q.x, y: 0.1, z: q.z, count: 1, spread: 0.8, vy: 0.5, color: '#ffe6a0', alpha: 0.8, alpha2: 0, size: 0.14, size1: 0, life: 1 }); if (take(q.x, q.z, 5)) this.haul = q; }
  }
  async open1(b) { const g = this.game, S = g.save; this.F['btl' + b.i] = true; g.audio.play('gem', { pitch: 1.2 }); S.gems = Math.min(999, S.gems + 10); g.ui.gemPlus(10); g.ui.updateHud(); g.particles.magic(b.x, 0.8, b.z, '#a8f0c8', 24); const n = BOTTLES.filter((_, i) => this.F['btl' + i]).length; g.ui.toast(`Messaggio in bottiglia (${n} di 8): ${NOTES[b.i]}`, 5200); if (n === 8) g.saveGame(); }
  async raise(q) { const g = this.game, S = g.save; if (this.F['tes' + q.i]) return; this.F['tes' + q.i] = true; g.audio.play('winch'); g.particles.splash(q.x, 0.1, q.z); await wait(500); g.particles.splash(q.x, 0.2, q.z); g.particles.magic(q.x, 0.9, q.z, '#ffd860', 40); S.gems = Math.min(999, S.gems + q.n); g.ui.gemPlus(q.n); g.ui.updateHud(); g.audio.play('chestOpen'); const n = SUNK.filter((_, i) => this.F['tes' + i]).length; g.ui.toast(n < 6 ? `Cassa ripescata: ${q.n} gemme! (${n} di 6)` : 'Ultima cassa ripescata! Il fondale è più leggero, la barca anche.', 3400); g.saveGame(); }
  scenes(dt, t) {
    const g = this.game, p = g.player, F = this.F, A = this.land; A.fog.material.uniforms.uT.value = this.t; if (this.lifting || F.elioOpen) this.fogK = Math.max(0, this.fogK - dt / 4); const W = A.fog.material.uniforms, am = g.overworld.water.material.uniforms.uAmb.value; const fc = g.overworld.scene.fog.color; W.uA.value = 0.72 * this.fogK; W.uLit.value.copy(fc).lerp(am, 0.25).multiplyScalar(0.95); W.uShade.value.copy(fc).multiplyScalar(0.78); A.fog.visible = this.fogK > 0.01; A.isles.elio.visible = A.isles.elio.visible && this.fogK < 0.98;
    const M = A.lamp; if (F.elioLit || this.lampOn) M.k = damp(M.k, 1, 1.4, dt); M.lens.emissiveIntensity = M.k * (2.6 + Math.sin(this.t * 7) * 0.25); M.light.intensity = M.k * 16;
    // the clam: slowly open, a moment still, then shut
    const u = (this.t % 5.2) / 5.2; this.clamK = u < 0.3 ? smoothstep(0, 0.3, u) : u < 0.72 ? 1 : 1 - smoothstep(0.72, 0.78, u); if (F.pag3) this.clamK = 0.85; A.clam.up.rotation.x = -0.05 - this.clamK * 0.95; if (!F.pag3 && u > 0.76 && !this.shut) { this.shut = true; if (Math.hypot(p.pos.x - A.clam.x, p.pos.z - A.clam.z) < 14) g.audio.play('block', { vol: 0.35, pitch: 0.7 }); } if (u < 0.5) this.shut = false;
    for (const H of A.heads) { const d = Math.hypot(p.pos.x - H.x, p.pos.z - H.z); H.ring = Math.max(0, (H.ring || 0) - dt * 0.8); const w = 1 + H.ring * 0.22 * Math.sin(this.t * 40) * H.ring; H.o.userData.mouth.scale.set(w, 1 + H.ring * 0.35, 1); const gl = H.o.userData.glow; gl.emissiveIntensity = damp(gl.emissiveIntensity, (H.on ? 1.8 : 0) + H.ring * 1.6 + (d < 5 ? 0.35 : 0), 6, dt); if (!F.testeOk && d < 4.6 && g.mode === 'play' && !(H.sing > this.t)) { H.sing = this.t + 3.2; H.ring = 0.7; this.hum(H, 0.7); } }
    const r = A.rag; r.rotation.x = Math.sin(this.t * 1.4) * 0.12;
    // a page taken from a chest is read once Arin has put it away
    for (const i of [0, 1]) if (F['pag' + i] && !F['pagL' + i] && g.mode === 'play' && p.state === 'normal') this.page(i);
  }
}

// ---------------------------------------------------------------- Arin at the tiller (mixed into Player)
export const sailor = {
  board() {
    const g = this.game, S = g.sea, F = g.save.flags; if (this.horse) this.dismount(true); this.setLock(null); this.state = 'sail'; this.aboard = true; this.t2 = 0; this.vel.set(0, 0, 0); this.hopFrom = this.pos.clone(); g.audio.play('jump'); g.audio.play('sail', { vol: 1.6 }); S.v = 0; S.turn = 0; g.camRig.snapBehind({ yaw: S.yaw }); g.camRig.pitch = 0.32;
    if (!F.boatRode) { F.boatRode = true; S.objective(); g.saveGame(); } g.ui.toast(g.keyText('{KeyW} vele al vento · {KeyA} {KeyD} per virare · {KeyS} ammaina · {KeyE} per scendere, vicino a riva'), 6000);
  },
  sail(dt, wish, ctl) {
    const g = this.game, S = g.sea, inp = g.input; this.t2 += dt; if (!S.on || !this.aboard) { this.aboard = false; this.state = 'normal'; return; } const f = g.camRig.forward(), fw = wish.x * f.x + wish.z * f.z, W = Math.hypot(wish.x, wish.z), go = ctl && W > 0.15 && fw > -0.35, back = ctl && fw < -0.35;
    if (S.reg.hold > 0) { S.v = 0; S.turn = 0; } if (ctl && S.F.sughero && this.t2 > 0.7 && !(S.reg.hold > 0) && (inp.mHit(0) || inp.hit('KeyJ'))) S.shoot();
    let off = 0; if (go) off = clamp(angleDiff(S.yaw, Math.atan2(wish.x, wish.z)), -1, 1); const rel = angleDiff(S.yaw, S.wind), pull = 0.72 + 0.28 * Math.cos(rel); S.open = damp(S.open, go ? 1 : back ? 0 : 0.8, go ? 1.6 : 1.1, dt); const want = S.reg.hold > 0 ? 0 : back ? -1.4 : (S.boost > 0 ? 17 : 11.5) * pull * S.open * (go ? 1 : 0.35);
    S.v = damp(S.v, want, back ? 1.3 : S.boost > 0 ? 1.4 : 0.55, dt); S.turn = damp(S.turn, off, 3, dt); S.yaw += S.turn * dt * (0.45 + 0.75 * clamp(Math.abs(S.v) / 6, 0, 1));
    let nx = S.pos.x + Math.sin(S.yaw) * S.v * dt, nz = S.pos.z + Math.cos(S.yaw) * S.v * dt; const say = (t) => { if (!(this.seaSay > g.time)) { this.seaSay = g.time + 7; g.ui.toast(t, 2800); } };
    // the mountains, the open ocean and the fog all send the boat gently back
    const lim = seaHalf(nx), dz = nz - 10; if (nx < -176 && Math.abs(dz) > lim) { nz -= Math.sign(dz) * Math.min(14, (Math.abs(dz) - lim) * 3) * dt; if (Math.abs(dz) > lim + 5) nz = 10 + Math.sign(dz) * (lim + 5); say('La corrente sotto gli scogli ti spinge al largo.'); } if (nx < SEA_END) { nx += Math.min(16, (SEA_END - nx) * 3) * dt; nx = Math.max(nx, SEA_END - 5); say('Oltre c\'è solo l\'oceano. Il vento ti riporta indietro.'); }
    if (!S.F.elioOpen) { const ex = nx - E.x, ez = nz - E.z, d = Math.hypot(ex, ez), R = E.r + 17; if (d < R) { nx = E.x + ex / d * R; nz = E.z + ez / d * R; S.v = Math.min(S.v, 4); say('La nebbia è troppo fitta: si gira in tondo. Forse il diario di Elio conosce la strada.'); } }
    if (S.hullFree(nx, nz, S.yaw)) { S.pos.x = nx; S.pos.z = nz; this.bumpT = 0; } else if (!S.hullFree(S.pos.x, S.pos.z, S.yaw)) { let b = null; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; for (const r of [0.5, 1.2, 2.4, 4]) { const x = S.pos.x + Math.sin(a) * r, z = S.pos.z + Math.cos(a) * r; if (S.hullFree(x, z, S.yaw) && (!b || r < b[2])) b = [x, z, r]; } } if (b) { S.pos.x = damp(S.pos.x, b[0], 5, dt); S.pos.z = damp(S.pos.z, b[1], 5, dt); } S.v = damp(S.v, 0, 4, dt); } else { if (S.v > 4) { g.audio.play('stomp', { vol: 0.5 }); g.camRig.shake(0.15, 0.25); } S.v = S.v > 0 ? -Math.min(1.6, S.v * 0.3) : 0; }
    const top = this.pos; S.boat.position.copy(S.pos); S.boat.rotation.y = S.yaw; S.boat.updateMatrixWorld(true); S.seat(top); this.yaw = S.yaw; this.vel.set(Math.sin(S.yaw) * S.v, 0, Math.cos(S.yaw) * S.v); this.onGround = true; const u = Math.min(1, this.t2 / 0.6); if (u < 1) { const q = top.clone(); top.lerpVectors(this.hopFrom, q, u); top.y += Math.sin(u * Math.PI) * 1.1; }
    g.camRig.fovKick = damp(g.camRig.fovKick, clamp((S.v - 8) * 1.3, 0, 11), 2, dt);
    // what the key does here: haul up a chest, or step ashore
    const land = !S.haul && Math.abs(S.v) < 6 && (this.shoreT = (this.shoreT || 0) - dt) < 0 ? (this.shoreT = 0.2, this.ashore = S.shore()) : this.ashore; const deep = !S.haul && S.octo.deep(); const gate = !S.haul && S.reg.near(); this.seaHint = S.haul ? 'Issa la cassa' : deep ? 'Tuffati' : gate ? 'Regata di Ponente' : land && Math.abs(S.v) < 6 && Math.hypot(land.x - S.pos.x, land.z - S.pos.z) < 10 ? 'Scendi a terra' : null;
    if (ctl && this.t2 > 0.8 && inp.hit('KeyE')) { if (S.haul) S.raise(S.haul); else if (deep) g.dive.enter(); else if (gate) S.reg.offer(); else if (this.seaHint) this.leaveBoat(land); else say('Qui l\'acqua è troppo profonda. Avvicinati a una riva.'); }
  },
  leaveBoat(land) { const g = this.game, S = g.sea; this.state = 'normal'; this.aboard = false; this.seaHint = null; this.ashore = null; this.vel.set(0, 0, 0); g.camRig.fovKick = 0; S.v = 0; if (land) { this.pos.set(land.x, land.y + 0.7, land.z); this.yaw = Math.atan2(land.x - S.pos.x, land.z - S.pos.z); this.onGround = false; this.lastSafe.set(land.x, land.y, land.z); this.safeHistory = []; g.audio.play('jump'); } S.keep(); if (land) g.saveGame(); },
};
