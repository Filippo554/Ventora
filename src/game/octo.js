// The lost bell of the pier. Out where the sea turns in a circle floats a bell: it is the hat of Ottone, the Vecchio
// Polpo. His arms rise from the water and slam down; a cork on a raised arm makes him cross, and after enough of them he
// lifts his head to have a better look: that is the moment to ring the bell. Nine strokes, and he gives it back.
// save.flags: sughero (the little cannon), polpo (beaten), campana (the bell hangs on the pier), secchio (his new hat).
import * as THREE from 'three';
import { wait } from './flute.js';
import { Arm, octoMats, octoHead, bellModel } from '../entities/octopus.js';
import { SWELL_GLSL, SEA } from '../world/archipelago.js';
import { clamp, damp, dampAngle, lerp, smoothstep, angleDiff } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';

export const DEN = [-470, -74], NAME = 'Ottone, il Vecchio Polpo';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), NEED = [3, 4, 5], LEN = 11.5;
const std = (o) => new THREE.MeshStandardMaterial(o);

// foam turning in a spiral around the den, riding the same swell as the water
function whirl(W) {
  const N = 44, M = 96, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = j / M * 6.28318, r = 3 + Math.pow(i / N, 1.2) * 31; pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBed: W.uBed, uSea: SEA, uTime: W.uTime, uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `${SWELL_GLSL} uniform float uTime; varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); w.y += swell(w.xz, uTime).x * swellK(w.xz) + 0.07; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uA; uniform vec3 uC; varying vec2 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float r = length(vP), an = atan(vP.x, vP.y), wv = n(vP * 0.16 + uT * 0.05), tw = 2.3 * log(r + 1.5) + uT * (0.35 + 3.2 / (r + 4.0)) + (wv - 0.5) * 0.7; float c = cos(tw), s = sin(tw); vec2 q = mat2(c, -s, s, c) * vP; float f = n(q * 0.75) * 0.5 + n(q * 1.9 + 7.0) * 0.3 + n(q * 4.6) * 0.2, arm = pow(0.5 + 0.5 * sin(an * 4.0 + tw * 1.9), 1.6);
  float a = (smoothstep(0.42, 0.72, f * 0.62 + arm * 0.42) * 0.75 + smoothstep(0.6, 0.72, f) * 0.35) * smoothstep(33.0, 12.0, r) * smoothstep(2.0, 6.0, r); gl_FragColor = vec4(uC, a * uA * 0.6); }` });
  const o = new THREE.Mesh(g, m); o.position.set(DEN[0], 0, DEN[1]); o.frustumCulled = false; o.renderOrder = 2; return o;
}
// a dark patch on the water: where a blow or a jet of ink is about to land
const shadow = (geo) => { const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#1a0a1e') } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uA; uniform vec3 uC; varying vec2 vUv; void main(){ vec2 p = abs(vUv * 2.0 - 1.0); float e = 1.0 - smoothstep(0.55, 1.0, max(p.x, length(p * vec2(0.9, 0.82)))); gl_FragColor = vec4(uC, e * uA); }' })); o.renderOrder = 3; o.visible = false; return o; };
function bucket() { const g = new THREE.Group(), cu = std({ color: '#c8683a', metalness: 0.8, roughness: 0.34, side: THREE.DoubleSide }), b = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 1.7], [0.92, 1.7], [0.95, 1.66], [1.28, 0], [1.34, -0.04], [1.34, 0.06]].map(([a, c]) => new THREE.Vector2(a, c)), 44), cu), h = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.045, 8, 40, Math.PI), std({ color: '#6a5a4a', metalness: 0.6, roughness: 0.5 })); h.rotation.x = 1.15; h.position.y = 0.1; g.add(b, h); g.traverse((o) => { o.castShadow = true; }); return noSnow(g); }

export class Octo {
  constructor(sea) { this.sea = sea; this.st = 'off'; this.t = 0; this.up = 0; this.rung = 0; this.ouch = 0; this.phase = 0; this.wantUp = 0; this.pull = 0; this.dizzy = 0; this.arms = []; this.ink = []; this.pools = []; this.mood = 0; this.open = 1; this.swing = 0; this.wave = 0; }
  get game() { return this.sea.game; }
  get F() { return this.sea.F; }
  get on() { return ['play', 'raised'].includes(this.st); }
  get quest() { return !!this.F.sughero && !this.F.polpo; }
  build(ow) {
    const mats = octoMats(), W = ow.water.material.uniforms; this.root = new THREE.Group(); this.root.name = 'ottone'; this.root.visible = false; ow.scene.add(this.root); this.head = octoHead(mats); this.root.add(this.head.root); this.whirl = whirl(W); this.root.add(this.whirl);
    this.hat = bucket(); this.hat.position.copy(this.head.bell.position); this.hat.rotation.set(-0.2, 0.4, 0.14); this.hat.visible = false; this.head.root.add(this.hat);
    this.base = Array.from({ length: 8 }, (_, i) => { const a = new Arm(9.4 + (i % 3) * 0.9, 0.85, mats); this.root.add(a.o); return { a, yaw: i / 8 * 6.283 + 0.2, ph: i * 1.7 }; });
    const strip = new THREE.PlaneGeometry(3.4, LEN, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, LEN / 2 - 0.4), disc = new THREE.PlaneGeometry(5.6, 5.6).rotateX(-Math.PI / 2);
    this.blows = [0, 1, 2].map((i) => { const a = new Arm(LEN, 0.92, mats); a.o.visible = false; const sh = shadow(strip); this.root.add(a.o, sh); return { a, sh, st: 'idle', t: 0, x: 0, z: 0, yaw: 0, i, L: 0, K: 1, y: -LEN }; });
    this.disc = shadow(disc); this.root.add(this.disc); this.blob = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), std({ color: '#1c0f24', roughness: 0.12 })); this.blob.visible = false; this.root.add(this.blob); this.pool = shadow(disc.clone().scale(1.35, 1, 1.35)); this.root.add(this.pool);
    this.belly = { pos: V3(0, 0, 0), aimY: 0, r: 2.1, hit: (c) => this.ring(c) };
  }
  sync() { this.st = 'off'; this.up = 0; this.reset(0); this.quiet(); }
  quiet() { if (this.barOn) { this.barOn = false; this.game.ui.bossBar(null); } }
  reset(ph) { this.phase = ph; this.rung = ph * 3; this.ouch = 0; this.next = 1.6; this.ink = []; if (this.blob) { this.blob.visible = this.disc.visible = false; for (const b of this.blows) { b.st = 'idle'; b.a.o.visible = b.sh.visible = false; } } }
  bar() { this.barOn = true; this.game.ui.bossBar(1 - this.rung / 9, NAME); }
  // what a cork may hit right now
  targets(out) {
    if (!this.root?.visible) return; for (const b of this.blows) if (['up', 'hold', 'down'].includes(b.st)) { const p = b.a.pts[11]; out.push(b.T = Object.assign(b.T || { aimY: 0, r: 1.5, hit: () => this.hurtArm(b) }, { pos: p })); } if (this.on || this.st === 'bell') out.push(this.belly);
  }
  hurtArm(b) {
    const g = this.game, p = b.a.pts[11]; b.st = 'ouch'; b.t = 0; this.ouch++; g.audio.play('slime', { vol: 1.6, pitch: 0.7 }); g.particles.hit(p.x, p.y, p.z, '#ffb0a0'); g.particles.splash(b.x, 0.2, b.z); this.mood = -1; this.angry = 1.2;
    if (this.st === 'play') { if (this.ouch >= NEED[this.phase]) this.raise(); else if (this.ouch === 1 && !this.phase) g.ui.toast('Ahi! Ottone tiene alla campana: finché resta basso, la protegge.', 3200); }
  }
  raise() { const g = this.game; this.st = 'raised'; this.t = 0; this.hits = 0; this.spit = 1.6; g.audio.play('tide', { vol: 1 }); g.camRig.shake(0.3, 0.7); g.ui.toast('Ha alzato la testa! Suonagli la campana!', 2800); for (const b of this.blows) if (b.st !== 'idle') { b.st = 'sink'; b.t = 0; } }
  ring(c) {
    const g = this.game, q = this.belly.pos; this.swing = 1; if (this.st !== 'raised') { g.audio.play('campana', { vol: 0.35, pitch: 1.5 }); g.particles.spark(q.x, q.y, q.z); if (this.st === 'play' && !(this.saidT > g.time)) { this.saidT = g.time + 9; g.ui.toast('Un braccio copre la campana. Prima colpisci quelli che escono dall\'acqua!', 3000); } return; }
    if (this.dizzy > 0.15) return; this.rung++; this.hits++; this.dizzy = 1; g.audio.play('campana', { vol: 1.1, pitch: 1 - this.rung * 0.02 }); g.hitStop(0.07); g.camRig.shake(0.35, 0.4); g.particles.ring(q.x, q.y, q.z, '#ffd890', 5, 46); g.ui.flash('#ffe6b0', 0.16); this.bar();
    if (this.rung >= 9) { this.win(); return; } if (this.hits >= 3) { this.phase++; this.ouch = 0; this.st = 'play'; this.next = 2.6; setTimeout(() => { if (this.on) { g.audio.play('tide', { vol: 1 }); this.mood = -1; this.angry = 3; g.ui.toast(this.phase === 1 ? 'Ottone si offende, e adesso sputa inchiostro!' : 'L\'acqua gira sempre più forte: non farti trascinare al centro!', 3400); } }, 900); }
  }
  // a blow on the boat: the hull rolls, nobody falls in
  bump(dmg, x, z) { const g = this.game, S = this.sea, p = g.player; if (!S.sailing || g.mode !== 'play') return; const a = Math.atan2(S.pos.x - x, S.pos.z - z); if (p.damage(dmg, null) !== true) return; S.roll += 0.5 * Math.sign(Math.sin(a - S.yaw) || 1); S.v *= 0.3; const nx = S.pos.x + Math.sin(a) * 1.6, nz = S.pos.z + Math.cos(a) * 1.6; if (S.hullFree(nx, nz, S.yaw)) { S.pos.x = nx; S.pos.z = nz; } }
  // too many blows: the boat turns over, and the dolphins set it right again
  async capsize() {
    const g = this.game, S = this.sea; if (this.over) return; this.over = true; g.save.hp = Math.min(g.save.maxHp, 8); const ph = this.phase; this.st = 'bell'; this.reset(ph); g.audio.play('splash', { vol: 1 }); await g.ui.fade(true, 500); g.ui.updateHud(); S.pos.set(DEN[0] + 27, 0, DEN[1] + 42); S.yaw = Math.atan2(DEN[0] - S.pos.x, DEN[1] - S.pos.z); S.v = 0; S.boost = 0; this.quiet(); this.calm = 5; g.camRig.snapBehind({ yaw: S.yaw }); await wait(400); await g.ui.fade(false, 500); g.audio.play('delfino'); g.ui.toast('La barca si è rovesciata! I delfini l\'hanno raddrizzata. Ottone, laggiù, sembra divertirsi un mondo.', 4600); this.over = false;
  }
  async intro() {
    const g = this.game, S = this.sea; this.st = 'intro'; const H = V3(DEN[0], 3, DEN[1]), a = Math.atan2(S.pos.x - DEN[0], S.pos.z - DEN[1]); await g.cutscene(async () => {
      S.v *= 0.3; g.camRig.setCut(V3(H.x + Math.sin(a + 0.35) * 13, 3.4, H.z + Math.cos(a + 0.35) * 13), V3(H.x, 1.6, H.z), 1.2); await wait(1500); this.swing = 1; g.audio.play('campana', { vol: 0.7, pitch: 1.2 }); await wait(1100); this.wantUp = 0.32; this.open = 0.25; g.audio.play('wade', { vol: 1 }); await wait(1500); this.open = 1; this.mood = 1; await wait(900);
      g.camRig.setCut(V3(H.x + Math.sin(a - 0.4) * 21, 4.5, H.z + Math.cos(a - 0.4) * 21), V3(H.x, 5, H.z), 1.3); this.wantUp = 1; this.mood = -1; this.angry = 4; g.audio.play('tide'); g.camRig.shake(0.35, 1.4); for (let i = 0; i < 5; i++) { const q = i / 5 * 6.283; g.particles.splash(H.x + Math.sin(q) * 4, 0.3, H.z + Math.cos(q) * 4); } await wait(2300); });
    this.st = 'play'; this.reset(this.phase); this.bar(); g.ui.toast(g.keyText('Mira con il mouse e spara con il clic sinistro o {KeyJ}. Tieniti in movimento!'), 5200); g.updateMusic(true);
  }
  async win() {
    const g = this.game, S = this.sea, F = this.F; this.st = 'beaten'; for (const b of this.blows) if (b.st !== 'idle') { b.st = 'sink'; b.t = 0; } this.blob.visible = this.disc.visible = false; this.ink = []; await wait(700); this.quiet(); const a = Math.atan2(S.pos.x - DEN[0], S.pos.z - DEN[1]); g.updateMusic(true);
    await g.cutscene(async () => { S.v = 0; g.camRig.setCut(V3(DEN[0] + Math.sin(a + 0.3) * 17, 5.5, DEN[1] + Math.cos(a + 0.3) * 17), V3(DEN[0], 4.4, DEN[1]), 1.1); this.dizzy = 1; this.mood = 1; await wait(2400); this.dizzy = 0; this.open = 0.55; this.mood = 0.4; this.wantUp = 0.62; await wait(1300);
      const from = this.head.bell.getWorldPosition(V3(0, 0, 0)), to = V3(S.pos.x, 0.9, S.pos.z); this.head.bell.visible = false; const f = this.flying = bellModel(1.75); noSnow(f); this.root.add(f); g.audio.play('swingBig'); g.camRig.setCut(V3(S.pos.x + Math.sin(a + 0.8) * 9, 4.4, S.pos.z + Math.cos(a + 0.8) * 9), V3(S.pos.x, 1.4, S.pos.z), 0.9);
      for (let i = 0; i <= 30; i++) { const u = i / 30; f.position.lerpVectors(from, to, u); f.position.y += Math.sin(u * Math.PI) * 6; f.rotation.set(u * 6.283, u * 3, 0); f.scale.setScalar(lerp(1.75, 0.62, u)); await wait(36); } this.root.remove(f); this.flying = null; F.polpo = true; g.audio.play('campana', { vol: 0.8, pitch: 1.6 }); S.roll += 0.3; g.particles.splash(S.pos.x, 0.3, S.pos.z); await wait(1300); });
    await g.say([{ s: '', t: 'Ottone si toglie la campana, la guarda a lungo, e la posa sulla tua barca. Senza cappello sembra molto più piccolo.' }]); g.audio.play('fanfare'); g.ui.toast('Hai ritrovato la campana del molo!', 3600); this.st = 'bye'; this.t = 0; this.wave = 1; this.sea.objective(); g.saveGame();
  }
  // a friend's gift: a breath of air to go and see what he guards down there
  deep() { const S = this.sea, F = this.F; return !!F.perla && this.st === 'friend' && !this.on && Math.abs(S.v) < 7 && Math.hypot(S.pos.x - DEN[0], S.pos.z - DEN[1]) < 27; }
  async pearlGift() {
    const g = this.game, F = this.F; F.perla = true; this.wave = 1; await g.say([{ s: '', t: 'Ottone sparisce sott\'acqua. Risale con un braccio teso, e sulla punta c\'è una perla grande come una mela. Dentro gira una bolla d\'aria.' }, { s: '', t: 'È la Perla del Respiro. Chi la porta con sé respira anche sotto il mare. E Ottone indica il fondo, con sei braccia su otto.' }]); g.audio.play('fanfare'); g.particles.magic(this.sea.pos.x, 1.4, this.sea.pos.z, '#c8b8ff', 50); g.ui.toast(g.keyText('Perla del Respiro! Accanto a Ottone, premi {KeyE} per tuffarti'), 5200); this.sea.objective(); g.saveGame();
  }
  async hatGift() {
    const g = this.game, F = this.F; F.secchio = true; this.st = 'friend'; await g.say([{ s: '', t: 'Porgi a Ottone il secchio di rame. Lui lo gira, lo annusa con la punta di un braccio, e se lo mette in testa. Storto.' }]); this.hat.visible = true; this.mood = 1; g.audio.play('secret'); const S = g.save; S.gems = Math.min(999, S.gems + 100); g.ui.gemPlus(100); g.ui.updateHud(); g.particles.magic(this.sea.pos.x, 1.4, this.sea.pos.z, '#ffd860', 50); g.ui.toast('Ottone è così felice che ti riempie la barca di gemme!', 3800); this.wave = 1; this.sea.objective(); g.saveGame();
  }
  update(dt, t, sail) {
    const g = this.game, S = this.sea, F = this.F, p = g.player, R = this.root; if (!R) return; const dx = p.pos.x - DEN[0], dz = p.pos.z - DEN[1], d = Math.hypot(dx, dz), some = this.quest || F.polpo; R.visible = some && d < 190; if (!R.visible) { if (this.st !== 'off') this.sync(); return; }
    this.t += dt; const H = this.head; this.calm = Math.max(0, (this.calm || 0) - dt); this.angry = Math.max(0, (this.angry || 0) - dt); this.dizzy = Math.max(0, this.dizzy - dt * 0.9); this.swing = Math.max(0, this.swing - dt * 0.45);
    if (this.st === 'off') this.st = F.polpo ? 'friend' : 'bell';
    // ---------- what he is up to
    if (this.st === 'bell') { this.wantUp = 0; this.pull = damp(this.pull, 0.25, 1, dt); if (sail && d < 36 && g.mode === 'play' && !this.over && this.calm <= 0 && !S.reg.active) this.intro(); }
    else if (this.st === 'play' || this.st === 'raised') {
      if (!sail || d > 92) { this.st = 'bell'; this.reset(0); this.quiet(); g.updateMusic(true); if (sail) g.ui.toast('Ottone ti guarda andare via e si rimette comodo sotto la campana.', 3200); }
      else if (g.mode === 'play') this.fight(dt, d, dx, dz);
    } else if (this.st === 'bye') { this.wantUp = this.t < 3.2 ? 0.55 : 0; this.pull = damp(this.pull, 0, 0.6, dt); this.open = 0.8; if (this.t > 6) this.st = 'friend'; }
    else if (this.st === 'friend') { this.pull = damp(this.pull, 0.1, 1, dt); const near = sail && d < 42; this.wantUp = near ? 0.58 : 0; this.mood = near ? (F.secchio ? 0.6 : 0) : 0; this.open = F.secchio ? 1 : 0.6; if (near && !(this.wave > 0) && F.secchio && rate(0.006, dt)) this.wave = 1; if (near && d < 24 && F.campana && !F.secchio && g.mode === 'play' && this.up > 0.4) { this.hatGift(); this.gifted = this.t; } if (near && d < 24 && F.secchio && !F.perla && g.mode === 'play' && this.up > 0.4 && !g.transitioning && this.t - (this.gifted ?? -99) > 7) this.pearlGift(); }
    this.wave = Math.max(0, this.wave - dt / 4);
    // ---------- the pull of the whirlpool on the boat
    if (sail && this.on && this.phase === 2 && d > 9 && g.mode === 'play') { const k = 2.6 * smoothstep(46, 24, d) * dt, nx = S.pos.x - dx / d * k + dz / d * k * 0.9, nz = S.pos.z - dz / d * k - dx / d * k * 0.9; if (S.hullFree(nx, nz, S.yaw)) { S.pos.x = nx; S.pos.z = nz; } }
    // ---------- his body
    this.up = damp(this.up, this.wantUp, this.wantUp > this.up ? 1.9 : 1.4, dt); const w = S.h(DEN[0], DEN[1]), yaw = Math.atan2(dx, dz); this.yaw = dampAngle(this.yaw ?? yaw, yaw, 2, dt); H.root.position.set(DEN[0], w + lerp(-7.55, -0.9, this.up) + Math.sin(this.t * 1.1) * 0.12, DEN[1]); const wob = this.dizzy * Math.sin(this.t * 14); H.root.rotation.set(Math.sin(this.t * 0.7) * 0.03 + wob * 0.05, this.yaw, Math.sin(this.t * 0.9) * 0.04 + wob * 0.09, 'YXZ'); const br = 1 + Math.sin(this.t * 1.6) * 0.014; H.body.scale.set(br, 2 - br, br);
    H.bell.visible = !F.polpo && !this.flying; this.hat.visible = !!F.secchio; H.bell.userData.clapper.rotation.set(Math.sin(this.t * 9) * this.swing * 0.5, 0, Math.cos(this.t * 8) * this.swing * 0.4); H.bell.rotation.z = 0.1 + Math.sin(this.t * 7) * this.swing * 0.16; H.bell.getWorldPosition(this.belly.pos); this.belly.pos.y += 1.2;
    const mood = this.angry > 0 ? -1 : this.on ? -0.45 : this.mood; this.mk = damp(this.mk ?? 0, this.dizzy > 0.2 ? 1 : mood, 6, dt); const blink = (this.t % 4.3) < 0.14 ? 0 : 1; this.ok = damp(this.ok ?? 1, this.open * blink * (this.on ? 0.92 : 1), 22, dt); H.look(this.ok, this.mk, this.dizzy > 0.2 ? Math.sin(this.t * 11) : Math.sin(this.t * 0.6) * 0.4);
    if (this.dizzy > 0.3 && rate(0.4, dt)) { const a = this.t * 6; g.particles.emit({ x: this.belly.pos.x + Math.sin(a) * 2.6, y: this.belly.pos.y + 1.6, z: this.belly.pos.z + Math.cos(a) * 2.6, count: 1, spread: 0.1, color: '#ffe070', alpha: 1, alpha2: 0, size: 0.4, size1: 0, life: 0.7 }); }
    // the eight arms around him: out of the water, over, and up again at the tips
    for (const [i, b] of this.base.entries()) { const y = this.yaw + b.yaw, k = this.up, l = Math.sin(this.t * 0.8 + b.ph), wv = i === 0 && this.wave > 0 ? Math.sin(clamp(this.wave, 0, 1) * Math.PI) : 0; b.a.o.visible = k > 0.12; if (!b.a.o.visible) continue; const x = DEN[0] + Math.sin(y) * 1.5, z = DEN[1] + Math.cos(y) * 1.5, gr = 0.62 + 0.15 * (i % 2); b.a.shape(x, w - 4.2 + k * 3.1, z, y, (s) => lerp(gr + Math.sin(Math.pow(s, 0.9) * Math.PI) * 1.35 - s * s * s * (2.2 + l * 0.9), 0.12 + s * s * 0.5 + Math.sin(this.t * 5 - s * 3) * 0.28 * s, wv), (s) => Math.sin(this.t * 1.1 + b.ph + s * 4) * 0.35 * s); }
    for (const b of this.blows) this.blow(b, dt);
    const U = this.whirl.material.uniforms; U.uT.value = this.t; const hot = this.on ? 0.55 + this.phase * 0.22 : 0; U.uA.value = damp(U.uA.value, Math.max(this.pull, hot), 1.2, dt); U.uC.value.copy(g.overworld.water.material.uniforms.uAmb.value).multiplyScalar(0.95); this.whirl.visible = U.uA.value > 0.02; if (this.up > 0.1 && rate(0.12, dt)) { const a = Math.random() * 6.283; g.particles.emit({ x: DEN[0] + Math.sin(a) * 3.1, y: w + 0.2, z: DEN[1] + Math.cos(a) * 3.1, count: 2, velSpread: 0.6, vy: 0.9, gravity: 5, color: '#ffffff', alpha: 0.6, alpha2: 0, size: 0.24, size1: 0.05, life: 0.7 }); }
    this.jets(dt);
  }
  fight(dt, d, dx, dz) {
    const S = this.sea, g = this.game; this.pull = 0.6; this.open = 1;
    if (this.st === 'raised') { this.wantUp = 1; if (this.phase > 0 && (this.spit -= dt) < 0) { this.spit = this.phase === 2 ? 1.7 : 2.3; this.squirt(); } if (this.t > 9.5) { this.st = 'play'; this.ouch = Math.max(0, NEED[this.phase] - 2); this.next = 1.4; g.ui.toast('Ottone è tornato giù, sotto la sua campana.', 2400); } return; }
    this.wantUp = 0.34; if ((this.next -= dt) > 0) return; const free = this.blows.filter((b) => b.st === 'idle'); if (!free.length) { this.next = 0.3; return; } const n = this.phase === 2 ? 2 : 1; for (const b of free.slice(0, n)) this.launch(b, b !== free[0]); this.next = [2.5, 2.1, 2.3][this.phase]; if (this.phase === 1 && Math.random() < 0.4) this.squirt();
  }
  // an arm comes up beside the place where the boat is going to be
  launch(b, other) {
    const S = this.sea, T = 1.75, a = S.yaw + S.turn * 0.5, lead = clamp(S.v, 0, 13) * T * 0.82, qx = S.pos.x + Math.sin(a) * lead, qz = S.pos.z + Math.cos(a) * lead, side = (Math.random() < 0.5 ? 1 : -1) * (other ? -1 : 1), y = a + side * (1.2 + Math.random() * 0.5) + (other ? Math.PI * 0.12 : 0); b.x = qx + Math.sin(y) * 6.2; b.z = qz + Math.cos(y) * 6.2; const ex = b.x - DEN[0], ez = b.z - DEN[1], ed = Math.hypot(ex, ez); if (ed < 6.5) { b.x = DEN[0] + ex / (ed || 1) * 6.5; b.z = DEN[1] + ez / (ed || 1) * 6.5; }
    b.yaw = Math.atan2(qx - b.x, qz - b.z); b.st = 'warn'; b.t = 0; b.done = false; this.game.audio.play('wade', { vol: 0.9, pitch: 0.6 });
  }
  blow(b, dt) {
    const g = this.game, S = this.sea; if (b.st === 'idle') return; b.t += dt; const w = S.h(b.x, b.z), fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), go = (s) => { b.st = s; b.t = 0; }; let L = b.L, K = b.K, y = b.y, k = 9;
    if (b.st === 'warn') { L = 0; K = 0.5; y = -LEN; if (rate(0.6, dt)) g.particles.emit({ x: b.x, y: w + 0.1, z: b.z, count: 3, spread: 1.1, velSpread: 0.4, vy: 1.4, gravity: 4, color: '#ffffff', alpha: 0.7, alpha2: 0, size: 0.26, size1: 0.06, life: 0.6 }); if (b.t > 0.75) { go('up'); g.particles.splash(b.x, w + 0.2, b.z); g.audio.play('splash', { vol: 0.7, pitch: 0.7 }); } }
    else if (b.st === 'up') { L = -0.3; K = 1.9; y = -0.9; k = 7; if (b.t > 0.85) go('slam'); }
    else if (b.st === 'slam') { L = 1.5; K = 0.1; y = -0.35; k = 17; if (b.t > 0.2 && !b.done) { b.done = true; for (let i = 1; i < 8; i++) g.particles.splash(b.x + fx * i * 1.4, w + 0.1, b.z + fz * i * 1.4); g.audio.play('stomp', { vol: 0.9, pitch: 0.7 }); g.audio.play('splash', { vol: 1 }); g.camRig.shake(0.22, 0.3); const px = S.pos.x - b.x, pz = S.pos.z - b.z, u = clamp(px * fx + pz * fz, 0, LEN - 0.8); if (Math.hypot(px - fx * u, pz - fz * u) < 2.1) this.bump(3, b.x + fx * u - fz * 0.1, b.z + fz * u); go('down'); } }
    else if (b.st === 'down') { L = 1.45; K = 0.12 + Math.sin(b.t * 6) * 0.05; y = -0.35; if (b.t > 1.5) go('sink'); }
    else if (b.st === 'ouch') { L = -0.2; K = 3.6 + Math.sin(b.t * 30) * 0.4; y = -1.2; k = 13; if (b.t > 0.5) go('sink'); }
    else if (b.st === 'sink') { L = 0.1; K = 1; y = -LEN - 1; k = 3; if (b.t > 1.4) { b.st = 'idle'; b.a.o.visible = b.sh.visible = false; b.L = 0; b.K = 1; b.y = -LEN; return; } }
    b.L = damp(b.L, L, k, dt); b.K = damp(b.K, K, k, dt); b.y = damp(b.y, y, b.st === 'up' ? 8 : k, dt); b.a.o.visible = b.st !== 'warn'; if (b.a.o.visible) b.a.shape(b.x, w + b.y, b.z, b.yaw, (s) => b.L + b.K * s * s + (b.st === 'up' ? 0.55 * Math.sin(s * 6.283 + b.t * 3) * s : 0), (s) => Math.sin(b.t * 5 + s * 4) * 0.16 * s);
    b.sh.visible = b.st === 'warn' || b.st === 'up'; if (b.sh.visible) { b.sh.position.set(b.x, w + 0.32, b.z); b.sh.rotation.y = b.yaw; b.sh.material.uniforms.uA.value = b.st === 'warn' ? 0.4 * Math.min(1, b.t * 2) : 0.5 + 0.12 * Math.sin(b.t * 22); }
  }
  squirt() { const S = this.sea, g = this.game; if (this.ink.length) return; const T = 1.55, a = S.yaw + S.turn * 0.4, l = clamp(S.v, 0, 13) * T * 0.8, o = V3(DEN[0] + Math.sin(this.yaw) * 3, this.head.root.position.y + 1.6, DEN[1] + Math.cos(this.yaw) * 3); this.ink.push({ o, x: S.pos.x + Math.sin(a) * l, z: S.pos.z + Math.cos(a) * l, t: 0, T }); g.audio.play('slime', { vol: 1.4, pitch: 0.45 }); }
  jets(dt) {
    const g = this.game, S = this.sea; for (const q of this.ink) { q.t += dt; const u = Math.min(1, q.t / q.T), y = lerp(q.o.y, S.h(q.x, q.z), u) + Math.sin(u * Math.PI) * 7; this.blob.visible = this.disc.visible = true; this.blob.position.set(lerp(q.o.x, q.x, u), y, lerp(q.o.z, q.z, u)); this.blob.scale.set(1, 1 + Math.sin(q.t * 20) * 0.15, 1); this.disc.position.set(q.x, S.h(q.x, q.z) + 0.3, q.z); this.disc.material.uniforms.uA.value = 0.25 + 0.4 * u; if (rate(0.7, dt)) g.particles.emit({ x: this.blob.position.x, y, z: this.blob.position.z, count: 1, spread: 0.2, color: '#2a1434', additive: false, alpha: 0.7, alpha2: 0, size: 0.4, size1: 0.1, life: 0.5 });
      if (u >= 1) { q.done = true; this.blob.visible = this.disc.visible = false; g.audio.play('splash', { vol: 0.6, pitch: 0.6 }); this.pools = [{ x: q.x, z: q.z, t: 0 }]; g.particles.emit({ x: q.x, y: 0.4, z: q.z, count: 26, spread: 0.8, radial: 3, vy: 3, gravity: 9, color: '#2a1434', additive: false, alpha: 0.85, alpha2: 0, size: 0.4, size1: 0.1, life: 0.8 }); if (Math.hypot(S.pos.x - q.x, S.pos.z - q.z) < 2.9) { this.bump(2, q.x, q.z); g.ui.flash('#150a1c', 0.7); } } } this.ink = this.ink.filter((q) => !q.done);
    const o = this.pools[0]; this.pool.visible = !!o; if (o) { o.t += dt; this.pool.position.set(o.x, S.h(o.x, o.z) + 0.28, o.z); this.pool.material.uniforms.uA.value = 0.62 * smoothstep(6, 3.5, o.t); if (S.sailing && Math.hypot(S.pos.x - o.x, S.pos.z - o.z) < 3.4) S.v = damp(S.v, Math.min(S.v, 4), 3, dt); if (o.t > 6) this.pools = []; }
  }
}
