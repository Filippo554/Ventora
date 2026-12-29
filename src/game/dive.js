// Marena: the dive from Ottone's whirlpool, swimming, the five singing shells, the carillon and the lamps of the drowned
// village. The world is in world/deep.js, its creatures in entities/seafolk.js.
import * as THREE from 'three';
import { DeepLevel, SURF, RIM, START, SHELLS, PLAZA, TOWER, WELL, KELP, GARDEN, WRECK, shellModel } from '../world/deep.js';
import { makeBoat } from '../entities/boat.js';
import { clamp, lerp, damp, dampAngle, smoothstep, angleDiff } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NOTES = [0, 2, 4, 7, 9], pitchOf = (i) => Math.pow(2, NOTES[i] / 12);
// the lullaby of Marena, learnt a little at a time
export const TUNE = [2, 4, 3, 1, 0], ROUNDS = [3, 4, 5];
const PEARLS = [[-13.5, 1.1, -6], [15.8, 1.2, -20.5], [0.45, 19.4, -29], [-30, 1, 17], [44, 1.4, 14], [-45, 3, -16], [27, 1.2, -45], [12.4, 1.1, 21], [-6, 1.2, -46], [24, 2, 42]];

export class Dive {
  constructor(game) { this.game = game; this.on = false; }
  get F() { return this.game.save.flags; } get found() { return SHELLS.reduce((n, _, i) => n + (this.F['conch' + i] ? 1 : 0), 0); } get pearls() { return PEARLS.reduce((n, _, i) => n + (this.F['perl' + i] ? 1 : 0), 0); }
  // ---------------------------------------------------------------- down, and up again
  async enter() {
    const g = this.game, M = g.sea, p = g.player; if (g.transitioning || p.state !== 'sail') return; g.saveGame(); g.transitioning = true; g.mode = 'cutscene'; p.setLock(null); this.back = { x: M.pos.x, z: M.pos.z, yaw: M.yaw }; M.v = 0; g.particles.splash(M.pos.x + 1, 0.2, M.pos.z); g.audio.play('splash', { vol: 1 }); await g.ui.fade(true, 500);
    if (g.dungeon) g.disposeScene(g.dungeon.scene); const L = g.dungeon = new DeepLevel(g); L.particles.setScale(innerHeight * g.renderer.getPixelRatio()); this.build(L); g.setLevel(L); const sp = L.playerSpawn(); p.setPos(sp.x, sp.y, sp.z, sp.yaw); p.state = 'swim'; p.t2 = 0; p.swimV.set(0, -5, -1.5); p.iframes = 1; g.camRig.snapBehind(p); g.camRig.pitch = 0.3; g.camRig.pivot.set(sp.x, sp.y + 1, sp.z); g.camRig.clearCut(); L.update(0.01);
    g.audio.setAmbience('dungeon'); g.audio.setAmbience('deep'); g.audio.setReverb(0.75); g.ui.updateHud(); this.on = true; g.mode = 'play'; g.updateMusic(true); await g.warmLevel(); L.bubbles(sp.x, sp.y, sp.z, 40, 1.6); await g.ui.fade(false, 700); g.ui.areaTitle(L.title, L.subtitle); g.transitioning = false; if (!this.F.marena) this.meet(); else { this.objective(); }
  }
  async leave(faint = false) {
    const g = this.game, M = g.sea, p = g.player, B = this.back; if (g.transitioning) return; g.transitioning = true; g.mode = 'cutscene'; p.setLock(null); g.audio.play('splash', { vol: 0.8 }); await g.ui.fade(true, faint ? 700 : 450); this.on = false; g.setLevel(g.overworld); M.pos.set(B.x, 0, B.z); M.yaw = B.yaw; M.v = 0; M.octo.calm = 6; p.state = 'normal'; p.setPos(B.x, 0.5, B.z, B.yaw); p.obj.rotation.set(0, p.yaw, 0); p.board(); p.pos.set(B.x, 0.6, B.z); p.hopFrom.copy(p.pos); g.camRig.yaw = B.yaw + Math.PI; g.camRig.pitch = 0.25; g.camRig.pivot.copy(p.pos); g.camRig.clearCut(); g.attachMarkers(); g.audio.setAmbience('outdoor'); g.audio.setReverb(0.25); g.mode = 'play'; g.overworld.area = null; g.sea.objective(); g.saveGame(); g.updateMusic(true); await g.warmLevel(); await g.ui.fade(false, 600); g.transitioning = false; if (faint) { g.audio.play('delfino'); g.ui.toast('I delfini ti hanno riportato a galla. Riprendi fiato, e poi riprova.', 4200); }
  }
  faint() { if (this.fainting) return; this.fainting = true; const S = this.game.save; S.hp = Math.min(S.maxHp, 8); this.game.ui.updateHud(); this.leave(true).then(() => { this.fainting = false; }); }

  // ---------------------------------------------------------------- what Arin came to find
  build(L) {
    this.L = L; const g = this.game, F = this.F; this.shells = SHELLS.map((q, i) => { const o = shellModel(q.color), h = L.halo(q.color, 2.6); h.material.opacity = 0.5; o.add(h); L.scene.add(o); return { i, o, h, pos: V(), hum: i * 0.7, st: F.carillon || F.conchIn ? 'niche' : F['conch' + i] ? 'held' : 'wild', k: 0 }; }); const d = L.moray, f = (x, z, k) => V(x, L.floorAt(x, z) + k, z); this.home = [L.clam.seat, f(d.pos.x + Math.sin(d.yaw) * 2.3, d.pos.z + Math.cos(d.yaw) * 2.3, 0.75), L.wreckIn, V(), V(WELL[0], 0, WELL[1])]; if (F.conch0) L.clam.calm = true;
    const bm = new THREE.MeshPhysicalMaterial ? new THREE.MeshStandardMaterial({ color: '#d8f8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false }) : null; this.bubble = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 24), bm); this.bubble.visible = false; L.scene.add(this.bubble); this.bt = 0; const pm = new THREE.MeshStandardMaterial({ color: '#fbf4ff', roughness: 0.1, emissive: '#c8b8ff', emissiveIntensity: 0.5 }); this.pl = PEARLS.map(([x, y, z], i) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), pm), h = L.halo('#d8c8ff', 1.5); h.material.opacity = 0.55; o.add(h); const top = y > 10; o.position.set(x, top ? y : L.floorAt(x, z) + y, z); o.visible = !F['perl' + i]; L.scene.add(o); return { o, y: o.position.y }; });
    const b = makeBoat(); b.position.set(START[0], SURF, START[1]); b.rotation.y = 0.5; L.scene.add(b); this.hull = b; const up = { pos: V(START[0], SURF - 2, START[1]), alive: true, update() {} }; up.interact = { label: 'Torna a bordo', range: 4.5, can: () => g.mode === 'play' && g.player.state === 'swim' && g.player.pos.y > SURF - 5.5, do: () => this.leave() }; this.up = L.add(up); [...L.lamps].sort((a, c) => a.z - c.z).forEach((l, i) => { l.i = i; }); L.lampsOn = 0;
    L.niches.forEach((n) => L.add({ pos: V(n.pos.x, n.pos.y - 0.6, n.pos.z), alive: true, update() {}, interact: { label: 'Fai cantare la conchiglia', range: 2.5, can: () => g.mode === 'play' && g.player.state === 'swim' && F.conchIn && !this.show, do: () => this.touch(n.i) } })); this.seq = null; this.show = null; this.round = 0;
  }
  markers() {
    const out = [], F = this.F, L = this.L; if (!L) return out; const t = L.turtle.pos; out.push({ x: t.x, z: t.z, color: '#9fd86a', shape: 'dot', r: 7 }); if (this.found === 5 && !F.conchIn) out.push({ x: PLAZA[0], z: PLAZA[1], color: '#ffd24a', shape: 'star', r: 9 }); else if (F.marena) for (const s of this.shells) if (s.st === 'wild') out.push({ x: s.pos.x, z: s.pos.z, color: SHELLS[s.i].color, shape: 'star', r: 7, near: true }); return out;
  }
  objective() { const F = this.F, n = this.found; this.game.ui.objective(F.carillon ? 'Esplora in libertà: Marena è di nuovo accesa' : F.conchIn ? 'Ripeti la ninna nanna di Marena con le conchiglie' : n === 5 ? 'Porta le cinque conchiglie nella piazza di Marena' : F.marena ? `Trova le conchiglie canterine (${n} di 5)` : 'Esplora il borgo sotto il mare'); }
  async meet() {
    const g = this.game, L = this.L, T = L.turtle, p = g.player; T.goal.set(p.pos.x + 1.2, p.pos.y - 3, p.pos.z - 5.5); T.pos.set(p.pos.x + 7, p.pos.y - 8, p.pos.z - 18); T.pace = 5; g.mode = 'cutscene'; g.camRig.setCut(V(4.5, SURF - 6.5, START[1] + 7), V(0.4, SURF - 10, START[1] - 9), 0.9); await wait(2600); g.camRig.setCut(V(2, SURF - 9, START[1] + 1), V(0, 7, -20), 0.7); await wait(3000); g.camRig.clearCut(); g.mode = 'play';
    await g.say([
      { s: 'Teodora', t: 'Due gambe, due braccia e nessuna fretta. Era tanto che non ne vedevo, quaggiù. Io sono Teodora.' },
      { s: 'Teodora', t: 'E quello laggiù è Marena. Forni, finestre, panni stesi. Una notte il mare è salito, piano piano, senza cattiveria.' },
      { s: 'Teodora', t: 'La campana ha suonato per tempo. Sono saliti tutti sulle barche, e hanno seguito il fiume, su per la valle. Il tuo borgo l\'hanno fatto loro. Stessi tetti. Stesse finestre.' },
      { s: 'Teodora', t: 'Nella piazza, ogni sera, cinque conchiglie cantavano la ninna nanna. Adesso sono sparse per il fondale, e cantano da sole. Stonate, poverine.' },
      { s: 'Teodora', t: 'Riportale in piazza, e Marena si ricorderà di sé. Se ti perdi, ascolta. O chiedi a me.' },
    ]);
    this.F.marena = true; T.pace = 3; g.ui.toast('Nuova missione: La ninna nanna di Marena', 3400); this.objective(); g.saveGame(); setTimeout(() => { if (this.on) g.ui.toast(g.keyText('Nuota dove guardi con {KeyW} · {Space} per salire · {ShiftLeft} più veloce · clic o {KeyJ} per scattare'), 6500); }, 1500);
  }
  async talk(T) {
    const g = this.game, F = this.F, n = this.found; if (F.carillon) { const k = this.said = ((this.said ?? -1) + 1) % 3; return g.say([k === 0 ? { s: 'Teodora', t: 'Guarda i pesci, come girano intorno al campanile. Credono che sia tornato il sole.' } : k === 1 ? { s: 'Teodora', t: 'La campana? La ripescò un uomo con la barba e una barca a vela. Elio, si chiamava. La mise sul suo molo, perché suonasse ancora per qualcuno.' } : { s: 'Teodora', t: 'Ho duecento anni, sai? Le luci di Marena le ricordavo più piccole. O forse ero più piccola io.' }]); }
    if (F.conchIn) { await g.say([{ s: 'Teodora', t: 'Ascolta bene, e poi ripeti. Le conchiglie si accendono una alla volta.' }]); this.play(); return; } if (n === 5) return g.say([{ s: 'Teodora', t: 'Tutte e cinque! Portale in piazza, davanti al campanile. I loro posti le aspettano ancora.' }]);
    const w = this.shells.filter((s) => s.st === 'wild').sort((a, b) => a.pos.distanceTo(T.pos) - b.pos.distanceTo(T.pos))[0]; await g.say([[{ s: 'Teodora', t: 'Una dorme in bocca a un\'ostrica gigante, nel giardino di corallo. L\'ostrica russa. Entra quando apre, esci prima che chiuda.' }, { s: 'Teodora', t: 'Una è finita davanti alla tana della murena, nella foresta di alghe. La murena morde e poi si riposa. Tu passa quando si riposa.' }, { s: 'Teodora', t: 'Una è nella pancia della nave rotta. Le meduse le fanno la guardia. Sono belle da guardare, e basta.' }, { s: 'Teodora', t: 'Una viaggia sulla schiena della manta, intorno al campanile. Lei non si ferma mai. Dovrai scattare!' }, { s: 'Teodora', t: 'Una è caduta nel pozzo. Ogni tanto il pozzo fa una bolla, e la bolla se la porta su. Aspettala.' }][w.i]]); g.ui.toast('Segui Teodora!', 2400); this.lead = { s: w, t: 45 };
  }
  collect(s) {
    const g = this.game, F = this.F; if (F['conch' + s.i]) return; F['conch' + s.i] = true; s.st = 'held'; g.audio.play('conchiglia', { pitch: pitchOf(s.i), vol: 1 }); setTimeout(() => g.audio.play('secret'), 500); g.particles.magic(s.pos.x, s.pos.y, s.pos.z, SHELLS[s.i].color, 46); g.particles.ring(s.pos.x, s.pos.y, s.pos.z, SHELLS[s.i].color, 2.4, 30); if (s.i === 0) this.L.clam.calm = true; if (s.i === 3) this.L.manta.speed = 1; const n = this.found; g.ui.toast(n < 5 ? `Conchiglia canterina: ${n} di 5` : 'Le hai tutte e cinque! Adesso cantano piano, tutte insieme.', 3200); this.lead = null; this.objective(); g.saveGame();
  }
  // ---------------------------------------------------------------- the carillon
  async settle() {
    const g = this.game, F = this.F, L = this.L, p = g.player; F.conchIn = true; await g.cutscene(async () => { g.camRig.setCut(V(5.5, 6.2, PLAZA[1] + 8.5), V(0, 2.2, PLAZA[1] - 5), 1.4); await wait(900); for (const s of this.shells) { s.st = 'fly'; s.from = V(p.pos.x, p.pos.y + 1, p.pos.z); s.k = 0; await wait(620); g.audio.play('conchiglia', { pitch: pitchOf(s.i), vol: 0.9 }); L.sun[s.i].emissiveIntensity = 1.6; } await wait(900); });
    await g.say([{ s: 'Teodora', t: 'Eccole, ognuna al suo posto. Però la ninna nanna non se la ricordano più. Io sì. Ascolta bene, e poi ripeti.' }]); this.objective(); g.saveGame(); this.play();
  }
  // Teodora hums, the shells light up in turn: three notes, then four, then the whole lullaby
  async play() { const g = this.game, n = ROUNDS[this.round]; if (this.show || this.F.carillon) return; this.seq = null; this.show = { n }; await wait(700); for (let i = 0; i < n; i++) { if (!this.on) return; this.sing(TUNE[i]); await wait(680); } this.show = null; this.seq = 0; if (this.round === 0 && !this.told) { this.told = true; g.ui.toast(g.keyText('Tocca a te: avvicinati alle conchiglie e falle cantare con {KeyE}, nello stesso ordine'), 5200); } }
  sing(i, vol = 1) { const g = this.game, s = this.shells[i], c = SHELLS[i].color; s.glow = 1; g.audio.play('conchiglia', { pitch: pitchOf(i), vol }); g.particles.ring(s.pos.x, s.pos.y, s.pos.z, c, 1.6, 22); this.L.sun[i].emissiveIntensity = 3.4; }
  touch(i) {
    const g = this.game; if (this.F.carillon || this.seq === null) { this.sing(i); if (!this.F.carillon && !this.show) this.play(); return; } this.sing(i); if (TUNE[this.seq] !== i) { this.seq = null; setTimeout(() => { g.audio.play('error'); g.ui.toast('Non era quella. Teodora ricomincia, senza fretta.', 2600); this.play(); }, 700); return; } this.seq++; if (this.seq < ROUNDS[this.round]) return; this.seq = null; this.round++; if (this.round < 3) { setTimeout(() => { g.audio.play('secret'); g.ui.toast(this.round === 1 ? 'Giusto! Adesso un pezzetto in più.' : 'Ancora! Questa volta tutta intera.', 2400); this.play(); }, 900); } else setTimeout(() => this.finale(), 900);
  }
  async finale() {
    const g = this.game, F = this.F, L = this.L, T = L.turtle; if (F.carillon) return; g.audio.stopMusic(0.8); await g.cutscene(async () => {
      g.camRig.setCut(V(0, 3.4, PLAZA[1] + 9), V(0, 3, PLAZA[1] - 6), 1.2); await wait(900); for (const i of TUNE) { this.sing(i, 0.9); await wait(430); } await wait(500); g.audio.play('campana', { vol: 0.35, pitch: 0.75 }); g.camRig.setCut(V(9, 7.5, 24), V(-1, 3, -6), 0.75); for (let i = 1; i <= L.lamps.length; i++) { L.lampsOn = i; g.audio.play('conchiglia', { pitch: pitchOf(i % 5) * (i > 5 ? 2 : 1), vol: 0.4 }); await wait(260); } await wait(500);
      g.camRig.setCut(V(12, 12.5, -8), V(0, 14.5, TOWER[1]), 0.8); await wait(1300); L.lit = 1; F.carillon = true; g.audio.play('campana', { vol: 0.9 }); g.audio.play('fanfare'); g.particles.ring(L.towerTop.x, L.towerTop.y, L.towerTop.z, '#ffd890', 7, 60); this.party = 1; await wait(2600); g.updateMusic(true); g.camRig.setCut(V(-17, 17, 20), V(0, 6, -16), 0.5); await wait(4600); });
    T.goal.set(1.8, 3.4, PLAZA[1] + 2); T.pos.set(4, 5, PLAZA[1] + 5);
    await g.say([
      { s: 'Teodora', t: 'Oh. Eccola. Eccola, com\'era.' },
      { s: 'Teodora', t: 'Quando torni su, di\' ai tuoi che Marena non è mai stata triste. Si è addormentata, ecco tutto. E adesso ha di nuovo il lume acceso.' },
    ]);
    const S = g.save; S.dream = S.dream || {}; (S.dream.cloaks = S.dream.cloaks || {}).marena = true; await g.itemGetAsync('heartContainer'); g.player.state = 'swim'; g.ui.toast('Manto di Marena: un nuovo mantello per Arin. Indossalo dall\'inventario.', 4600); this.objective(); g.saveGame();
  }
  // ---------------------------------------------------------------- every frame, called by the level
  update(dt) {
    const g = this.game, L = this.L, p = g.player, F = this.F, t = L.t, c = _c.set(p.pos.x, p.pos.y + 0.85, p.pos.z), play = g.mode === 'play'; if (!this.shells) return; if (p.state === 'normal') p.state = 'swim'; const u = this.up.pos; if (p.pos.y > SURF - 2.4) u.copy(p.pos); else u.set(START[0], SURF - 2, START[1]); this.hull.position.y = SURF + Math.sin(t * 0.8) * 0.12; this.hull.rotation.z = Math.sin(t * 0.7) * 0.05;
    // the well breathes: the bubble goes up with the shell inside, bursts at the surface, and the shell sinks back
    const s4 = this.shells[4]; if (s4.st === 'wild') { const T = (this.bt = (this.bt + dt) % 15), y0 = L.wellY + 0.7, h = this.home[4]; const up = clamp((T - 3) / 8, 0, 1), by = lerp(y0, SURF - 1.2, up), sink = smoothstep(11.2, 15, T); h.set(WELL[0] + Math.sin(T * 1.3) * 0.7 * up, T < 3 ? y0 - 0.5 : T < 11.2 ? by : lerp(SURF - 1.2, y0 - 0.5, sink), WELL[1] + Math.cos(T * 1.1) * 0.6 * up); this.bubble.visible = T > 2.6 && T < 11.2; this.bubble.position.copy(h); const k = smoothstep(2.6, 3.6, T); this.bubble.scale.set(k * (1 + Math.sin(T * 5) * 0.05), k * (1 - Math.sin(T * 5) * 0.05), k); if (T >= 11.2 && T - dt < 11.2) { L.bubbles(h.x, h.y, h.z, 26, 1.3); if (p.pos.distanceTo(h) < 24) g.audio.play('wade', { vol: 0.6, pitch: 1.5 }); } if (T > 1.6 && T < 3 && rate(0.3, dt)) L.bubbles(WELL[0], y0, WELL[1], 2, 0.8); } else this.bubble.visible = false;
    const mp = L.manta.obj; mp.updateMatrixWorld(true); mp.localToWorld(this.home[3].set(0, 0.62, -0.1));
    for (const s of this.shells) {
      const o = s.o; s.glow = damp(s.glow || 0, 0, 2.4, dt); o.visible = s.st !== 'held'; if (s.st === 'wild') { s.pos.copy(this.home[s.i]); s.pos.y += s.i === 3 ? 0 : Math.sin(t * 1.4 + s.i) * 0.06; const d = s.pos.distanceTo(c); if (play && p.state === 'swim' && F.marena && d < (s.i === 3 ? 1.9 : s.i === 4 ? 1.5 : 1.25) && (s.i !== 0 || L.clam.open)) { this.collect(s); continue; } if (d < 26 && (s.hum -= dt) < 0) { s.hum = 2.4 + s.i * 0.17; s.glow = 0.7; g.audio.play('conchiglia', { pitch: pitchOf(s.i) * 0.995, vol: 0.55 * smoothstep(26, 4, d), pan: clamp(Math.sin(Math.atan2(s.pos.x - p.pos.x, s.pos.z - p.pos.z) - g.camRig.yaw + Math.PI) * -0.8, -0.8, 0.8) }); } }
      else if (s.st === 'fly') { s.k = Math.min(1, s.k + dt / 0.75); const n = L.niches[s.i].pos; s.pos.lerpVectors(s.from, n, smoothstep(0, 1, s.k)); s.pos.y += Math.sin(s.k * Math.PI) * 1.6; if (s.k >= 1) s.st = 'niche'; } else if (s.st === 'niche') { s.pos.copy(L.niches[s.i].pos); s.pos.y += Math.sin(t * 1.2 + s.i) * 0.05; const m = L.sun[s.i]; m.emissiveIntensity = damp(m.emissiveIntensity, 0.45 + L.lk * 0.7, 2.2, dt); }
      o.position.copy(s.pos); o.rotation.y = s.st === 'niche' ? L.niches[s.i].yaw + Math.sin(t * 0.7 + s.i) * 0.2 : t * 0.6 + s.i; const e = 1.15 + s.glow * 0.25; o.scale.setScalar(s.i === 3 && s.st === 'wild' ? 1.25 : e); o.userData.m.emissiveIntensity = 0.3 + s.glow * 1.6; s.h.material.opacity = 0.4 + s.glow * 0.55;
    }
    for (const [i, q] of this.pl.entries()) if (q.o.visible) { q.o.position.y = q.y + Math.sin(t * 1.3 + i) * 0.1; if (play && q.o.position.distanceTo(c) < 1.15) { q.o.visible = false; F['perl' + i] = true; const S = g.save; S.gems = Math.min(999, S.gems + 15); g.audio.play('gem', { vol: 1 }); g.ui.gemPlus(15); g.ui.updateHud(); g.particles.magic(q.o.position.x, q.o.position.y, q.o.position.z, '#d8c8ff', 26); const n = this.pearls; g.ui.toast(n < PEARLS.length ? `Perla di Marena: ${n} di ${PEARLS.length}` : 'Hai trovato tutte le perle di Marena!', 2400); } }
    if (play && F.marena && this.found === 5 && !F.conchIn && !g.transitioning && Math.hypot(p.pos.x - PLAZA[0], p.pos.z - PLAZA[1]) < 7.5 && p.pos.y < 6 && p.state === 'swim') this.settle();
    // Teodora: she waits near the gate, leads the way when asked, and sits by the square for the music
    const T = L.turtle, W = this.lead; if (W && (W.t -= dt) > 0 && W.s.st === 'wild') { const far = T.pos.distanceTo(p.pos) > 11, s = W.s.pos; T.pace = 5.2; if (far) T.goal.copy(T.pos); else { const dx = s.x - T.pos.x, dz = s.z - T.pos.z, d = Math.hypot(dx, dz) || 1, k = Math.min(d, 6); T.goal.set(d < 6 ? s.x - dx / d * 4 : T.pos.x + dx / d * k, Math.max(s.y + 2, d > 9 ? 9.5 : 0), d < 6 ? s.z - dz / d * 4 : T.pos.z + dz / d * k); } } else if (F.marena && play) { this.lead = null; T.pace = 2.6; if (F.conchIn) T.goal.set(5.2, 3.6, PLAZA[1] + 3.5); else T.goal.set(Math.sin(t * 0.06) * 9, 7.5, 12 + Math.cos(t * 0.06) * 12); }
    if (this.party && (this.party -= dt / 9) > 0 && rate(0.7, dt)) { const a = Math.random() * 6.283, r = 2 + Math.random() * 3; L.bubbles(TOWER[0] + Math.sin(a) * r, 12 + Math.random() * 5, TOWER[1] + Math.cos(a) * r, 3, 1); }
  }
}
const _c = V(), _d = V();

// ---------------------------------------------------------------- swimming (mixed into Player)
export const swimmer = {
  swimV: V(),
  // a touch of something that stings
  sting(dmg, from, msg) { const g = this.game; if (this.iframes > 0 || g.mode !== 'play' || this.damage(dmg, from) !== true) return false; if (!(this.stingT > g.time)) { this.stingT = g.time + 12; g.ui.toast(msg, 3400); } return true; },
  swim(dt, wish, ctl) {
    const g = this.game, R = g.camRig, inp = g.input, v = this.swimV; this.t2 += dt; const f = R.forward(), r = R.right(), fw = wish.x * f.x + wish.z * f.z, rt = wish.x * r.x + wish.z * r.z, cp = Math.cos(R.pitch), sp = Math.sin(R.pitch), up = ctl && inp.down('Space') ? 1 : 0; _d.set(f.x * cp * fw + r.x * rt, -sp * fw + up, f.z * cp * fw + r.z * rt); if (_d.lengthSq() > 1) _d.normalize(); const fast = ctl && inp.down('ShiftLeft'), go = _d.lengthSq() > 0.02; this.dashT = Math.max(0, (this.dashT || 0) - dt); if (ctl && inp.hit('KeyE')) g.tryInteract(); if (ctl && inp.hit('KeyH')) g.usePotion();
    if (ctl && this.atkBuf > 0 && this.dashT <= 0) { this.atkBuf = 0; this.dashT = 0.95; if (go) v.copy(_d).multiplyScalar(14); else v.set(f.x * cp * 14, -sp * 14, f.z * cp * 14); g.audio.play('swingBig', { vol: 0.55, pitch: 0.55 }); g.audio.play('wade', { vol: 0.7, pitch: 0.8 }); g.level.bubbles(this.pos.x, this.pos.y + 0.8, this.pos.z, 16, 0.9); }
    const s = (fast ? 7.4 : 5) * g.masks.swim; if (this.dashT < 0.55) { v.x = damp(v.x, _d.x * s, go ? 3 : 1.7, dt); v.y = damp(v.y, _d.y * s - (go ? 0 : 0.12), go ? 3 : 1.7, dt); v.z = damp(v.z, _d.z * s, go ? 3 : 1.7, dt); } else v.multiplyScalar(Math.exp(-1.6 * dt)); const h = Math.hypot(v.x, v.z); if (h > 0.6) this.yaw = dampAngle(this.yaw, Math.atan2(v.x, v.z), 6, dt); g.camRig.fovKick = damp(g.camRig.fovKick, this.dashT > 0.5 ? 9 : fast && go ? 4 : 0, 4, dt); this.stroke = (this.stroke || 0) + dt * (1.6 + v.length() * 0.62); const q = Math.floor(this.stroke / 6.283); if (q !== this.strokeN) { this.strokeN = q; if (v.length() > 2) { g.audio.play('wade', { vol: 0.28, pitch: 0.6 + Math.random() * 0.15 }); g.level.bubbles(this.pos.x + Math.sin(this.yaw) * 0.5, this.pos.y + 1, this.pos.z + Math.cos(this.yaw) * 0.5, 2, 0.5); } } if (rate(0.012, dt)) g.level.bubbles(this.pos.x, this.pos.y + 1.5, this.pos.z, 4, 0.55);
  },
  // no weight here: walls push back, floors and roofs hold
  swimPhysics(dt) {
    const g = this.game, C = g.level.collision, v = this.swimV, P = this.pos, R = 0.5, H = 1.1, st = this.state; if (st !== 'swim') v.multiplyScalar(Math.exp(-3 * dt)); if (st === 'hurt') { if (this.t2 > 0.3) this.state = 'swim'; } else if (st === 'normal') this.state = 'swim'; const n = Math.max(1, Math.ceil(v.length() * dt / 0.35)); for (let i = 0; i < n; i++) { const k = dt / n; const q = C.resolve(P.x + v.x * k, P.z + v.z * k, R, P.y + 0.3, H, this, 0, true); const far = Math.hypot(q.x, q.z), wall = far > RIM - 17 && far > Math.hypot(P.x, P.z) && (far > RIM + 1 || g.level.floorAt(q.x, q.z) > P.y + 0.45); if (wall) { const nx = q.x / far, nz = q.z / far, o = v.x * nx + v.z * nz; if (o > 0) { v.x -= nx * o; v.z -= nz * o; } P.x -= nx * 0.02; P.z -= nz * 0.02; } else if (Math.hypot(q.x - P.x, q.z - P.z) < 0.9) { P.x = q.x; P.z = q.z; } if (q.hit) { v.x *= 1 - 4 * k; v.z *= 1 - 4 * k; } const y = P.y + v.y * k, was = C.resolve(P.x, P.z, R * 0.8, P.y + 0.3, H, this, 0, true).hit; if (was || !C.resolve(P.x, P.z, R * 0.8, y + 0.3, H, this, 0, true).hit) P.y = y; else v.y *= 0.4; }
    const fl = C.heightAt(P.x, P.z, P.y + 0.4) + 0.12; if (P.y < fl) { P.y = fl; if (v.y < 0) v.y = 0; } if (P.y > SURF - 1.45) { P.y = damp(P.y, SURF - 1.45, 9, dt); if (v.y > 0) v.y *= 0.6; } this.vel.set(v.x, 0, v.z); this.onGround = false; this.obj.position.copy(P);
  },
  // the body lies along the way it goes; arms and legs draw a slow breaststroke over the clip
  swimPose(dt) {
    const v = this.swimV, sp = v.length(), h = Math.hypot(v.x, v.z), k = this.lay = damp(this.lay || 0, smoothstep(0.5, 3.2, sp), 4, dt), pit = Math.atan2(v.y, Math.max(h, 0.4)); this.dive2 = damp(this.dive2 || 0, sp > 0.8 ? clamp(pit, -1.25, 1.25) : 0, 5, dt); const turn = angleDiff(this.yawWas ?? this.yaw, this.yaw) / Math.max(dt, 1e-3); this.yawWas = this.yaw; this.bankS = damp(this.bankS || 0, clamp(-turn * 0.22, -0.7, 0.7), 4, dt); const a = k * (1.18 - this.dive2) + (1 - k) * 0.12, o = this.obj; o.rotation.order = 'YXZ'; o.rotation.set(a, this.yaw, this.bankS * k); const c = 0.85, sa = Math.sin(a), ca = Math.cos(a); o.position.set(this.pos.x - Math.sin(this.yaw) * sa * c, this.pos.y + 0.95 - ca * c + Math.sin(this.t * 1.3) * 0.06 * (1 - k), this.pos.z - Math.cos(this.yaw) * sa * c);
  },
  // the clips only write what changes: give every bone back as it was before the stroke, on land too
  swimUndo() { if (this.limbs) { for (const [b, q] of this.limbs) b.quaternion.copy(q); this.limbs = null; } },
  swimLimbs() {
    this.limbs = LIMBS.map((n) => this.model.bones[n]).filter(Boolean).map((b) => [b, b.quaternion.clone()]); const B = this.model.bones, k = this.lay || 0, w = ((this.stroke || 0) / 6.28318) % 1, t = this.t, dash = smoothstep(0.35, 0.75, this.dashT || 0); this.obj.updateMatrixWorld(true); const root = this.obj.quaternion;
    // point a bone along a direction given in the body's own frame: y towards the head, z out of the chest
    const aim = (n, x, y, z) => { const b = B[n], c = b && b.children[0]; if (!c) return; b.parent.getWorldQuaternion(_q).invert(); _a.set(x, y, z).normalize().applyQuaternion(root).applyQuaternion(_q); _b.copy(c.position).normalize(); b.quaternion.setFromUnitVectors(_b, _a); b.updateMatrixWorld(true); };
    // the stroke: glide, sweep wide down to the hips, gather at the chest, reach again; the frog kick comes with the reach
    const key = (K) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < w) i++; const A = K[i], C = K[i + 1], q = smoothstep(A[0], C[0], w); return [1, 2, 3].map((j) => lerp(A[j], C[j], q)); };
    const U = key(ARM), L = key(FORE), T = key(THIGH), S = key(SHIN);
    for (const [s, d] of [['l', 1], ['r', -1]]) {
      const i = Math.sin(t * 2.1 + (d > 0 ? 0 : 0.5)), c = Math.sin(t * 2.6 + d * 1.57), mix = (P, x, y, z, gx, gy, gz) => [lerp(lerp(x, P[0], k), gx, dash) * d, lerp(lerp(y, P[1], k), gy, dash), lerp(lerp(z, P[2], k), gz, dash)];
      aim('upperarm.' + s, ...mix(U, 0.95, -0.42 + i * 0.22, 0.3, 0.22, -1, 0.05)); aim('lowerarm.' + s, ...mix(L, 0.75, -0.2 - i * 0.3, 0.75, 0.12, -1, 0.12));
      aim('upperleg.' + s, ...mix(T, 0.16, -1, 0.28 + c * 0.42, 0.05, -1, 0)); aim('lowerleg.' + s, ...mix(S, 0.1, -1, -0.35 + c * 0.35, 0.05, -1, -0.05));
    }
    const h = B.head; if (h) { _q.setFromEuler(_e.set(-k * 0.75, 0, 0)); h.quaternion.multiply(_q); }
  },
};
// phase, then direction: out to the side, up to the head, out of the chest
const ARM = [[0, 0.2, 1, 0.12], [0.3, 0.2, 1, 0.12], [0.5, 1, 0.45, 0.15], [0.68, 0.75, -0.7, 0.3], [0.82, 0.35, -0.55, 0.75], [1, 0.2, 1, 0.12]], FORE = [[0, 0.02, 1, 0.1], [0.3, 0.02, 1, 0.1], [0.5, 0.9, 0.35, 0.45], [0.68, 0.1, -0.5, 0.8], [0.82, -0.35, 0.75, 0.55], [1, 0.02, 1, 0.1]];
const THIGH = [[0, 0.07, -1, -0.02], [0.55, 0.07, -1, -0.02], [0.8, 0.6, -0.6, 0.55], [0.92, 0.5, -0.9, 0.12], [1, 0.07, -1, -0.02]], SHIN = [[0, 0.03, -1, -0.12], [0.55, 0.03, -1, -0.12], [0.8, 0.25, -0.75, -0.75], [0.92, 0.55, -1, -0.1], [1, 0.03, -1, -0.12]];
const LIMBS = ['head', 'upperarm.l', 'upperarm.r', 'lowerarm.l', 'lowerarm.r', 'upperleg.l', 'upperleg.r', 'lowerleg.l', 'lowerleg.r'];
const _a = V(), _b = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(); void KELP; void GARDEN; void WRECK;
