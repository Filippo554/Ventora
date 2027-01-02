import { Grapnel, hookTarget } from './hook.js';
import * as THREE from 'three';
import { Humanoid, makeSword, makeShield, makeBow, makeFlute, mat } from './character.js';
import { Rig, rigsReady, prop, recolorTexture, modelSrc } from './rig.js';
import { CLOAKS } from '../game/dream.js';
import { dress } from './wear.js';
import { windUniforms } from '../world/vegetation.js';

export const HERO_LOOK = { recolor: { '0,1': '#3d63c0', '1,1': '#d0383c', '1,0': '#5a301b', '3,2': '#e0d4b8' }, scale: 0.8, iris: '#2f9a86' };
const ATK_CLIPS = [['1H_Melee_Attack_Slice_Diagonal', 0.12], ['1H_Melee_Attack_Slice_Horizontal', 0.14], ['1H_Melee_Attack_Chop', 0.12]];
import { damp, dampAngle, angleDiff, clamp, lerp, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { arrowFlight } from './projectiles.js';
import { flight } from '../game/glide.js';
import { surfer } from './surf.js';
import { mealGives } from '../game/cooking.js';
import { whaleback } from '../game/isles.js';
import { sailor } from '../game/sea.js';
import { swimmer } from '../game/dive.js';
import { tecnico, PARRY, DODGE, CHARGE2 } from './tecniche.js';

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export class SwordTrail {
  constructor(scene) {
    this.n = 14;
    this.pts = [];
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.n * 2 * 3); this.alpha = new Float32Array(this.n * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    const idx = []; for (let i = 0; i < this.n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(1.4, 1.6, 2.0) } },
      vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor, vA*0.55); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
    scene.add(this.mesh);
    this.active = false;
  }
  attach(scene) { scene.add(this.mesh); }
  // sampled at about 60 per second whatever the frame rate: between samples the newest point follows the blade,
  // and points fade with time, so the trail is as long at 144 Hz as at 60
  push(base, tip, on, dt = 1 / 60) {
    for (const p of this.pts) p[2] -= dt * 5.4;
    this.acc = (this.acc || 0) + dt;
    if (on) {
      if (!this.wasOn || !this.pts.length || this.acc >= 1 / 60) { this.pts.unshift([base.clone(), tip.clone(), 1]); this.acc = 0; }
      else { const h = this.pts[0]; h[0].copy(base); h[1].copy(tip); h[2] = 1; }
    }
    this.wasOn = on;
    while (this.pts.length > this.n || (this.pts.length && this.pts[this.pts.length - 1][2] <= 0)) this.pts.pop();
    for (let i = 0; i < this.n; i++) {
      const p = this.pts[Math.min(i, this.pts.length - 1)];
      if (!p) { this.alpha[i * 2] = this.alpha[i * 2 + 1] = 0; continue; }
      const a = i < this.pts.length ? Math.max(0, p[2]) * (1 - i / this.n) : 0;
      this.pos.set([p[0].x, p[0].y, p[0].z], i * 6); this.pos.set([p[1].x, p[1].y, p[1].z], i * 6 + 3);
      this.alpha[i * 2] = a * 0.2; this.alpha[i * 2 + 1] = a;
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.alpha.needsUpdate = true;
  }
}

const ATTACKS = [
  { name: 'slashA', dur: 0.34, hit: [0.12, 0.3], dmg: 1, lunge: 3.2, range: 2.35, stop: 0.06, shake: 0.14, knock: 6 },
  { name: 'slashB', dur: 0.32, hit: [0.1, 0.28], dmg: 1, lunge: 3.2, range: 2.35, stop: 0.065, shake: 0.17, knock: 7 },
  // the finisher lands heavier: longer freeze, bigger shake, a real shove
  { name: 'slashC', dur: 0.46, hit: [0.18, 0.36], dmg: 2, lunge: 4.2, range: 2.5, stop: 0.11, shake: 0.3, knock: 11 },
];
const SEAT = 0.5; // how high the seated pose holds the hips above the model's feet
const SPIN = { stop: 0.05, shake: 0.22, knock: 9 };

export class Player {
  constructor(game) {
    this.game = game;
    this.rigged = rigsReady();
    if (this.rigged) this.buildRig(); else this.buildLegacy();
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.yaw = 0;
    this.radius = 0.42; this.height = 1.75;
    this.state = 'normal'; this.t = 0;
    this.attackIdx = 0; this.queued = false; this.hitSet = new Set();
    this.iframes = 0; this.shieldT = 0; this.chargeT = 0; this.chargeReady = false;
    this.onGround = true; this.lastSafe = new THREE.Vector3(); this.safeTimer = 0; this.safeHistory = [];
    this.lockTarget = null;
    this.trail = null;
    this.stepPhase = 0;
    this.blinkT = 0;
    this.aimCooldown = 0;
    this.v3 = new THREE.Vector3();
    this.lowHpTimer = 0;
    this.pushT = 0;
    this.animKey = ''; this.animT2 = 0;
  }
  // the cloak Arin wears: another palette on the same model
  setCloak(id = 'rosso') {
    if (!CLOAKS[id]) id = 'rosso'; if (id === (this.cloak || 'rosso') || !this.model?.material?.map) return; this.cloak = id;
    const look = { ...HERO_LOOK.recolor, ...CLOAKS[id].look }; let src = null; modelSrc('Rogue').traverse((n) => { if (n.isMesh && !src && n.material.map) src = n.material.map; });
    this.scarfM?.color.set(CLOAKS[id].scarf); this.model.wear?.look(id, CLOAKS[id].look['1,1'] || CLOAKS[id].color, id === 'rosso' ? '#ffd890' : CLOAKS[id].scarf);
    if (src) { this.model.material.map = recolorTexture(src, look, 'Rogue' + JSON.stringify(look)); this.model.material.needsUpdate = true; }
  }
  // the hair and the cloak follow: the wind of the place, what is on the back, the water, the saddle
  wear(dt, st = 'normal', pack = false) {
    const W = this.model.wear, g = this.game, lv = g.level; if (!W) return; const out = lv && !lv.indoor && lv.name !== 'deep' && !lv.home, k = out ? windUniforms.uWind.value : 0, a = 0.9 + Math.sin(g.time * 0.13) * 0.5, q = k * 0.75 * (1.1 + 0.8 * Math.sin(g.time * 0.9) + 0.5 * Math.sin(g.time * 2.3 + 1)); this.air = (this.air || new THREE.Vector3()).set(Math.cos(a) * q, 0, Math.sin(a) * q); if (lv?.caduta === true) g.caduta.aria(this.air); else if (lv?.punta === true) g.punta.aria(this.air); else if (lv?.insonni === true) g.insonni.aria(this.air); else if (lv?.sapone === true) g.sapone.aria(this.air); else if (lv?.madre === true) g.madre.aria(this.air); else if (lv?.ago === true) g.ago.aria(this.air); else if (lv?.bacchetta === true) g.bacchetta.aria(this.air); W.update(dt, { wind: this.air, wet: lv?.name === 'deep' || st === 'swim', pack: pack || (this.shield.visible && this.shield.parent === this.shieldBack), floor: st === 'ride' && this.horse ? this.obj.position.y + SEAT - 0.12 : undefined });
  }
  buildRig() {
    const R = this.model = dress(new Rig('Rogue', HERO_LOOK));
    this.obj = R.root;
    this.sword = prop('sword_1handed'); R.attach('handslot.r', this.sword);
    const bb = new THREE.Box3().setFromObject(this.sword);
    this.sword.userData.tipLocal = new THREE.Vector3(0, bb.max.y * 0.98, 0); this.sword.userData.baseLocal = new THREE.Vector3(0, bb.max.y * 0.3, 0);
    this.shield = prop('shield_badge_color'); R.attach('handslot.l', this.shield);
    // back mounts (chest bone space)
    this.swordBack = new THREE.Group(); this.swordBack.position.set(0.18, 0.15, -0.32); this.swordBack.rotation.set(0, 0, 2.6); R.attach('chest', this.swordBack);
    this.shieldBack = new THREE.Group(); this.shieldBack.position.set(0, 0.3, -0.38); this.shieldBack.rotation.set(0, Math.PI, 0); R.attach('chest', this.shieldBack);
    this.quiver = prop('quiver') || new THREE.Group(); this.quiver.position.set(-0.22, 0.25, -0.3); this.quiver.rotation.set(-0.1, 0, 0.5); this.quiver.visible = false; R.attach('chest', this.quiver);
    this.bow = makeBow(); this.bow.visible = false; this.bow.scale.setScalar(1.25); R.attach('handslot.l', this.bow);
    this.flute = makeFlute(); this.flute.visible = false; this.flute.scale.setScalar(1.3); R.attach('handslot.r', this.flute);
    this.heldItem = new THREE.Group(); this.heldItem.position.y = 2.2; this.obj.add(this.heldItem);
    this.scarf = [];
  }
  buildLegacy() {
    this.model = new Humanoid({ skin: '#f2c9a2', hair: '#7a4426', hairStyle: 'hero', top: '#3657a8', bottom: '#e2d6ba', boots: '#6a4428', belt: '#5a3420', cuff: '#d23a3a', eyes: '#2a6a5a' });
    this.obj = this.model.root;
    this.obj.traverse((c) => { if (c.isMesh) c.castShadow = true; });
    // scarf
    const scarfM = this.scarfM = mat('#d23a3a', { r: 0.85, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.048, 10, 20), scarfM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.5; ring.scale.set(1, 1, 0.8); this.model.torso.add(ring);
    this.scarf = [];
    let parent = this.model.torso; let off = new THREE.Vector3(0.05, 0.48, -0.13);
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Group(); seg.position.copy(off);
      const sg = new THREE.CapsuleGeometry(0.058 - i * 0.004, 0.1, 4, 10); sg.rotateX(Math.PI / 2); sg.scale(1, 0.22, 1);
      const m = new THREE.Mesh(sg, scarfM); m.position.z = -0.07; m.castShadow = true; seg.add(m);
      if (i === 5) for (let f = 0; f < 5; f++) { const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.07, 4), scarfM); fr.rotation.x = Math.PI / 2; fr.position.set(-0.04 + f * 0.02, 0, -0.17); seg.add(fr); }
      parent.add(seg); this.scarf.push(seg); parent = seg; off = new THREE.Vector3(0, 0, -0.14);
    }
    // quiver on back (visible after bow)
    this.quiver = new THREE.Group();
    const q = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.5, 8), mat('#7a4a2a')); this.quiver.add(q);
    for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2), mat('#f0f0f0')); a.position.set(-0.03 + i * 0.02, 0.3, 0); this.quiver.add(a); }
    this.quiver.position.set(-0.12, 0.3, -0.18); this.quiver.rotation.z = 0.5; this.quiver.visible = false;
    this.model.torso.add(this.quiver);
    // weapons
    this.sword = makeSword(); this.sword.rotation.x = Math.PI / 2;
    this.model.arms[0].hand.add(this.sword);
    this.swordBack = new THREE.Group(); this.swordBack.position.set(0.1, 0.3, -0.2); this.swordBack.rotation.set(0, 0, 2.5); this.model.torso.add(this.swordBack);
    this.shield = makeShield();
    this.shieldMount = new THREE.Group(); this.model.torso.add(this.shieldMount); this.shieldMount.add(this.shield);
    this.bow = makeBow(); this.bow.visible = false; this.model.arms[1].hand.add(this.bow); this.bow.rotation.set(0, 0, 0);
    this.flute = makeFlute(); this.flute.visible = false; this.flute.position.set(0, 0.05, 0.24); this.model.head.add(this.flute);
    this.heldItem = new THREE.Group(); this.heldItem.position.y = 2.35; this.obj.add(this.heldItem);
    for (const a of this.model.arms) a.sh.rotation.order = 'YXZ';
  }
  attachTo(scene) { scene.add(this.obj); if (!this.trail) this.trail = new SwordTrail(scene); else this.trail.attach(scene); }
  setPos(x, y, z, yaw) { if (this.horse) this.dismount(true); if (this.aboard) { this.aboard = false; if (this.state === 'sail') this.state = 'normal'; } this.pos.set(x, y, z); this.vel.set(0, 0, 0); if (yaw !== undefined) this.yaw = yaw; this.lastSafe.copy(this.pos); this.safeHistory = []; this.obj.position.copy(this.pos); }
  get facing() { return this.v3.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  get busy() { return !['normal', 'charge'].includes(this.state); }
  // ---------------------------------------------------------------- in the saddle
  mountUp(h) {
    const g = this.game; this.setLock(null); this.horse = h; h.setState('ridden'); this.state = 'ride'; this.t2 = 0; this.rideV = 0; this.vel.set(0, 0, 0); this.jumpCd = 0.2; this.mountFrom = this.pos.clone(); this.mountYaw = this.yaw; this.pos.copy(h.pos); this.yaw = h.yaw; this.radius = 0.62; this.onGround = true; this.shieldT = 0;
    g.camRig.fovKick = 0; g.audio.play('step', { s: 'wood', vol: 1.2 }); g.audio.play('snort', { vol: 0.7 }); g.particles.dust(h.pos.x, h.pos.y + 0.1, h.pos.z, 5, g.level.dustColor);
    if (!((g.save.flags.did || {}).rode)) { this.did('rode'); g.ui.tip && g.ui.tip('ride', 'In sella! <b>' + g.input.label('ShiftLeft') + '</b> per galoppare, <b>' + g.input.label('Space') + '</b> per saltare, <b>' + g.input.label('KeyE') + '</b> per scendere. Al galoppo Nuvola travolge i nemici più piccoli.'); }
  }
  // down on the near side, or wherever there is room; anything that takes the controls away also ends the ride
  dismount(quiet) {
    const h = this.horse, g = this.game; if (!h) return; this.horse = null; this.radius = 0.42; h.pos.copy(this.pos); h.yaw = this.yaw; h.speed = 0; h.vel.set(0, 0, 0); h.setState('stay');
    if (this.state === 'ride') this.state = 'normal'; this.vel.set(0, Math.min(0, this.vel.y), 0); if (quiet) return;
    const L = g.level, C = L.collision; for (const [s, f] of [[-1, 0], [1, 0], [-1, -0.8], [1, -0.8], [0, -2], [0, 2.1]]) { const x = h.pos.x - Math.cos(h.yaw) * s * -1.2 + Math.sin(h.yaw) * f, z = h.pos.z + Math.sin(h.yaw) * s * -1.2 + Math.cos(h.yaw) * f, y = C.heightAt(x, z, h.pos.y + 0.6); if (L.isBlocked && L.isBlocked(x, z)) continue; if (y < -0.4 || Math.abs(y - h.pos.y) > 1 || C.resolve(x, z, 0.42, y, 1.7).hit) continue; this.pos.set(x, y, z); break; }
    this.onGround = true; this.lastSafe.copy(this.pos); this.safeHistory = [this.pos.clone()]; g.audio.play('land', { vol: 0.5, s: L.surfaceAt ? L.surfaceAt(this.pos.x, this.pos.z, this.pos.y) : 'grass' });
  }
  ride(dt, wish, ctl) {
    const g = this.game, inp = g.input, h = this.horse, R = g.race && g.race.active ? g.race : null; if (R && R.hold > 0) { ctl = false; wish.set(0, 0, 0); this.rollBuf = 0; } const want = wish.length(); this.t2 += dt; this.jumpCd -= dt;
    if (ctl && inp.hit('KeyE') && this.t2 > 0.35 && this.onGround) { this.dismount(); return; }
    if (ctl && inp.hit('KeyF')) { if (this.rideV < 3) { this.dismount(); g.openFlute(); return; } g.ui.toast('Rallenta, prima di suonare il flauto.'); }
    if (ctl && inp.hit('KeyH')) g.usePotion();
    const gallop = ctl && inp.down('ShiftLeft'); let target = want * (gallop ? 14.5 * (g.save.items.goldTack ? 1.07 : 1) * (R && R.boost > 0 ? 1.24 : 1) : 7.6);
    if (want > 0.05) { const a = Math.atan2(wish.x, wish.z), off = angleDiff(this.yaw, a); this.yaw += clamp(off, -1, 1) * Math.min(1, dt * (this.onGround ? lerp(5.2, 2.7, clamp(this.rideV / 14, 0, 1)) : 0.8)); target *= clamp(1.25 - Math.abs(off) * 0.55, 0.18, 1); this.lean = damp(this.lean || 0, clamp(off, -0.7, 0.7) * clamp(this.rideV / 12, 0, 1), 5, dt); } else this.lean = damp(this.lean || 0, 0, 5, dt);
    if (this.onGround) this.rideV = damp(this.rideV, target, target > this.rideV ? 1.7 : 2.6, dt); if (this.rideV < 0.05) this.rideV = 0;
    this.vel.x = Math.sin(this.yaw) * this.rideV; this.vel.z = Math.cos(this.yaw) * this.rideV;
    if (this.rollBuf > 0 && this.onGround && this.jumpCd <= 0) { this.rollBuf = 0; this.jumpCd = 0.35; const C = g.level.collision, up = C.heightAt(this.pos.x + Math.sin(this.yaw) * 0.8, this.pos.z + Math.cos(this.yaw) * 0.8, this.pos.y + 0.6) - this.pos.y; this.vel.y = 8.2 + this.rideV * 0.12 + clamp(up / 0.8, 0, 0.6) * this.rideV; this.onGround = false; this.pos.y += 0.02; g.audio.play('snort', { vol: 0.6 }); g.particles.dust(this.pos.x, this.pos.y, this.pos.z, 5, g.level.dustColor); }
    g.camRig.fovKick = damp(g.camRig.fovKick, clamp((this.rideV - 8) * 1.6, 0, 11), 3, dt);
    // at a gallop the mare runs small foes over
    if (this.rideV > 9) for (const e of g.level.entities) { if (!e.alive || !e.enemy || !e.hurt || e.targetable === false || (e.rideT || 0) > g.time) continue; const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz); if (d > 1.5 + (e.radius || 0.5) || (dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / Math.max(d, 0.1) < 0.2 || Math.abs(e.pos.y - this.pos.y) > 1.8) continue;
      e.rideT = g.time + 0.8; const r = e.hurt(e.boss ? 1 : 2, { from: this.pos, kind: 'horse', knock: 13, dir: new THREE.Vector3(dx, 0, dz).normalize() }); g.camRig.shake(0.2, 0.2); if (r === 'blocked' || e.boss) { g.audio.play('hitMetal'); this.rideV *= 0.25; h.rear = 0.8; } else if (r) { g.audio.play('hit'); g.particles.hit(e.pos.x, e.pos.y + 0.7, e.pos.z); g.hitStop(0.05); this.iframes = Math.max(this.iframes, 0.25); } }
  }
  has(item) { return !!this.game.save.items[item]; }

  // ---------------------------------------------------------------- update
  update(dt) {
    const g = this.game, inp = g.input, S = g.save;
    const ctl = g.mode === 'play';
    this.t += dt; this.iframes -= dt; this.aimCooldown -= dt;
    // movement wish
    let ix = 0, iz = 0;
    if (ctl) { if (inp.down('KeyW')) iz += 1; if (inp.down('KeyS')) iz -= 1; if (inp.down('KeyA')) ix -= 1; if (inp.down('KeyD')) ix += 1; if (inp.axis.on) { ix += inp.axis.x; iz += inp.axis.y; } }
    const flat = g.level.flat; if (flat) iz = 0; // seen from the side there is only left and right
    this.coyT = this.onGround ? 0.1 : (this.coyT || 0) - dt; if (this.hopping && (this.onGround || this.vel.y < 3)) this.hopping = false; if (this.hopping && !inp.down('Space')) { this.vel.y = Math.min(this.vel.y, 4.4); this.hopping = false; }
    const f = g.camRig.forward(), r = g.camRig.right();
    const wish = new THREE.Vector3().addScaledVector(f, iz).addScaledVector(r, ix);
    if (wish.lengthSq() > 1) wish.normalize();
    const atkHit = ctl && (inp.mHit(0) || inp.hit('KeyJ'));
    const atkDown = ctl && (inp.mDown(0) || inp.down('KeyJ'));
    // short input buffers: a press a moment too early is kept, not lost (the next hit of a combo, a roll
    // at the end of a swing, an attack at the end of a roll or a stagger)
    this.atkBuf = atkHit ? 0.2 : Math.max(0, (this.atkBuf || 0) - dt);
    this.rollBuf = ctl && inp.hit('Space') ? 0.2 : Math.max(0, (this.rollBuf || 0) - dt);
    const shieldDown = ctl && S.items.shield && !g.level.mantice && !g.level.ghiande && (inp.mDown(2) || inp.down('KeyK'));

    // leaving the aim any other way (a fall, deep water, a hit, a door) also takes the crosshair away
    if (this.xhairOn && this.state !== 'aim') { g.ui.crosshair(false); this.xhairOn = false; }
    // validate lock target
    if (this.lockTarget && (!this.lockTarget.alive || this.lockTarget.targetable === false || this.lockTarget.pos.distanceTo(this.pos) > 26)) this.setLock(null);
    if (ctl && !g.level.minuto && !g.level.flipper && !g.level.guardia && !g.level.cena && !g.level.golf && !g.level.tasca && !g.level.locanda && !g.level.seta && !g.level.colombaia && !g.level.traslochi && !g.level.stormo && !g.level.mazzo && !g.level.fila && g.level.barchetta !== true && !g.level.gregge && !g.level.crepe && g.level.corda !== true && !g.level.vespera && g.level.carillon !== true && !g.level.grinza && !g.level.strappo && g.level.ponte !== true && g.level.cortile !== true && !g.level.scacchi && !g.level.drago && g.level.freccia !== true && g.level.polvere !== true && g.level.onda !== true && g.level.scarpe !== true && !g.level.vaso && !g.level.rigattiere && !g.level.sportello && !g.level.modellino && !g.level.radio && !g.level.clessidra && g.level.tinta !== true && !g.level.naso && g.level.lastra !== true && g.level.binari !== true && g.level.fili !== true && g.level.funivia !== true && g.level.caduta !== true && g.level.punta !== true && g.level.insonni !== true && g.level.sapone !== true && g.level.madre !== true && g.level.ago !== true && g.level.bacchetta !== true && (inp.hit('KeyQ') || inp.mHit(1) || inp.hit('Tab') || inp.hit('LockPrev'))) this.toggleLock();
    // at sea, in the saddle, on the whale and under water the glass opens without stopping the journey
    if (S.items.spyglass) this.lensKeys(ctl); const spying = this.state === 'spy' || !!this.lens;
    if (spying !== !!this.spyOn) { this.spyOn = spying; document.getElementById('spyglass').classList.toggle('on', this.spyOn); g.camRig.mode = 'free'; }
    g.camRig.mode = spying ? 'spy' : this.state === 'aim' ? 'aim' : this.state === 'flute' ? 'flute' : (this.lockTarget ? 'lock' : (g.camRig.mode === 'talk' ? 'talk' : 'free'));

    this.guardTick(dt, !!shieldDown && this.state === 'normal');
    let speedTarget = 0;
    switch (this.state) {
      case 'normal': {
        if (ctl) {
          if (S.flags.surf && (inp.mHit(2) || inp.hit('KeyK')) && (!this.onGround || Math.hypot(this.vel.x, this.vel.z) > 7) && !this.lockTarget && this.canSurf()) { this.startSurf(); break; }
          // in the museum the hands stay in the pockets: it is the eye that takes
          if (g.level.radio) g.radio.comandi(this); else if (g.level.tinta === true) g.tinta.comandi(this); else if (g.level.naso) g.naso.comandi(this); else if (g.level.lastra === true) g.lastra.comandi(this); else if (g.level.binari === true) g.binari.comandi(this); else if (g.level.fili === true) g.fili.comandi(this); else if (g.level.funivia === true) g.funivia.comandi(this); else if (g.level.caduta === true) g.caduta.comandi(this); else if (g.level.punta === true) g.punta.comandi(this); else if (g.level.insonni === true) g.insonni.comandi(this); else if (g.level.sapone === true) g.sapone.comandi(this); else if (g.level.madre === true) g.madre.comandi(this); else if (g.level.ago === true) g.ago.comandi(this); else if (g.level.bacchetta === true) g.bacchetta.comandi(this); else if (g.level.occhiata) { if (this.atkBuf > 0) { this.atkBuf = 0; g.occhio.tocca(); } if (inp.hit('KeyR')) g.occhio.gira(); if (this.rollBuf > 0 && this.coyT > 0) this.hop(); if (inp.hit('KeyH')) g.usePotion(); if (inp.hit('KeyE')) g.tryInteract(); } else if (g.level.mantice) g.hotel.comandi(ctl, wish, inp); else if (g.level.ghiande) g.ghiande.comandi(ctl, wish, inp); else if (g.level.minuto) g.minuto.comandi(ctl, wish, inp); else if (g.level.flipper) g.flipper.comandi(ctl, wish, inp); else if (g.level.guardia) g.guardia.comandi(ctl, wish, inp); else if (g.level.locanda) g.alba.comandi(ctl, wish, inp); else if (g.level.seta) g.seta.comandi(ctl, wish, inp); else if (g.level.colombaia || g.level.traslochi || g.level.stormo || g.level.mazzo || g.level.fila || g.level.barchetta === true || g.level.gregge || g.level.crepe || g.level.corda === true || g.level.vespera || g.level.carillon === true || g.level.grinza || g.level.strappo || g.level.ponte === true || g.level.cortile === true || g.level.scacchi || g.level.drago || g.level.freccia === true) void 0; else {
          if (this.atkBuf > 0 && S.items.sword) { this.atkBuf = 0; if (!this.techAttack(wish, inp.down('ShiftLeft') && !this.lockTarget && this.shieldT < 0.3)) this.startAttack(0); break; }
          // an attack with empty hands says why (not for the click that captures the mouse)
          if (atkHit && !S.items.sword && (inp.locked || inp.lockFailed || inp.hit('KeyJ')) && !(this.noSwordT > g.time)) { this.noSwordT = g.time + 5; g.ui.toast('Ti serve una spada: la Maestra Orla ti aspetta.'); }
          if (this.rollBuf > 0 && (flat || g.level.salto)) { if (this.coyT > 0) this.hop(); } else if (this.rollBuf > 0 && !this.onGround && this.canGlide()) { this.rollBuf = 0; this.startGlide(false); break; }
          if (this.rollBuf > 0 && this.onGround && g.save.items.glider && g.level === g.overworld && g.sky.lift(this.pos) > 0.2) { this.rollBuf = 0; this.startGlide(true); break; }
          if (this.rollBuf > 0) { this.rollBuf = 0; this.startRoll(wish); break; }
          if (inp.hit('KeyR') && !g.level.home) { if (g.level.pittura) g.tela.lancia(); else { this.startAim(); break; } }
          if (inp.hit('KeyC') && S.items.spyglass) { this.state = 'spy'; this.setLock(null); g.camRig.yaw = this.yaw + Math.PI; g.camRig.pitch = 0.02; g.camRig.spyFov = 18; g.audio.play('unlock', { vol: 0.5 }); break; }
          if (inp.hit('KeyG') && !g.level.home) { this.startGust(); break; }
          if (inp.hit('KeyT') && S.items.hook && !g.level.home) { this.throwHook(); break; }
          if (inp.hit('KeyX') && S.items.cipolla && !g.level.home) g.tempo.press();
          if (inp.hit('KeyF')) { g.openFlute(); break; }
          if (inp.hit('KeyH')) { g.usePotion(); }
          if (inp.hit('KeyE')) g.tryInteract();
          }
        }
        this.shieldT = damp(this.shieldT, shieldDown ? 1 : 0, 18, dt);
        const sprint = ctl && inp.down('ShiftLeft') && !this.lockTarget && this.shieldT < 0.3;
        const base = (this.lockTarget ? 4.6 : sprint ? 9.2 : 6.2) * (mealGives(S, 'passo') ? 1.2 : 1) * g.tower.speed * g.masks.speed;
        const punta = (!!g.level.mantice && g.hotel.mirando) || (!!g.level.ghiande && g.ghiande.punta1); // the bellows in use: slower, and turned to where it points
        speedTarget = base * (1 - this.shieldT * 0.65) * (this.landT > 0 ? 0.4 : 1) * (g.level.mantice ? g.hotel.passo : g.level.ghiande && g.ghiande.punta1 ? 0.72 : 1);
        if (g.level.tinta === true) speedTarget = Math.min(speedTarget, 5.4); // on tiptoe
        this.locomotion(dt, wish, speedTarget, this.lockTarget || punta ? 0 : 14);
        g.camRig.fovKick = damp(g.camRig.fovKick, sprint && wish.lengthSq() > 0.1 ? 6 : 0, 4, dt);
        if (sprint && wish.lengthSq() > 0.1 && Math.random() < dt * 10 && this.onGround) g.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 1, g.level.dustColor);
        break;
      }
      case 'attack': {
        const A = ATTACKS[this.attackIdx];
        this.t2 += dt;
        const u = this.t2 / A.dur;
        if (this.atkBuf > 0 && u > 0.1) { this.queued = true; this.atkBuf = 0; }
        // a roll pressed during the swing starts as soon as the blade has passed
        if (this.rollBuf > 0 && u > 0.6) { this.rollBuf = 0; this.queued = false; this.startRoll(wish); break; }
        if (this.lockTarget) this.faceTarget(dt, 30);
        else if (u < 0.2 && wish.lengthSq() > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(wish.x, wish.z), 25, dt);
        const lunge = u < 0.45 ? A.lunge * (1 - u / 0.45) : 0;
        this.vel.x = damp(this.vel.x, this.facing.x * lunge, 20, dt); this.vel.z = damp(this.vel.z, this.facing.z * lunge, 20, dt);
        if (!this.waved && this.t2 >= A.hit[0]) { this.waved = true; g.forge.slash(this.attackIdx); }
        if (this.t2 >= A.hit[0] && this.t2 <= A.hit[1]) this.swingHits(A.range, Math.cos(1.3), A.dmg, 'sword', A);
        if (this.t2 >= A.dur) {
          if (this.queued && this.attackIdx < 2) this.startAttack(this.attackIdx + 1);
          else if (atkDown) { this.state = 'charge'; this.chargeT = 0; this.chargeReady = false; g.audio.play('charge'); }
          else this.state = 'normal';
        }
        break;
      }
      case 'charge': {
        this.chargeT += dt;
        if (this.chargeT > 0.55 && !this.chargeReady) { this.chargeReady = true; g.audio.play('chargeReady'); }
        if (this.chargeT > CHARGE2 && this.chargeT - dt <= CHARGE2 && this.tec(5)) { g.audio.play('chargeReady', { pitch: 1.5 }); g.audio.play('flap', { vol: 0.5, pitch: 1.5 }); this.feathers(12); this.did('charge2'); }
        if (this.chargeReady && rate(0.6, dt)) { const tip = this.swordTip(); g.particles.emit({ x: tip.x, y: tip.y, z: tip.z, count: 1, spread: 0.05, velSpread: 0.4, color: '#a0e0ff', color2: '#ffffff', size: 0.18, size1: 0, life: 0.35 }); }
        this.locomotion(dt, wish, 2.6, 0);
        if (this.lockTarget) this.faceTarget(dt, 12);
        if (!atkDown) { if (this.chargeT > CHARGE2 && this.tec(5) && this.startFlight()) break; if (this.chargeReady) this.startSpin(); else this.state = 'normal'; }
        if (this.rollBuf > 0) { this.rollBuf = 0; this.startRoll(wish); }
        break;
      }
      case 'spin': {
        this.t2 += dt; const u = this.t2 / 0.5;
        this.spinAngle = easeOut(Math.min(1, u)) * Math.PI * 2;
        this.vel.x = damp(this.vel.x, wish.x * 2, 8, dt); this.vel.z = damp(this.vel.z, wish.z * 2, 8, dt);
        if (u > 0.05 && u < 0.85) this.swingHits(2.9 + g.forge.spinReach, -1.1, 2, 'spin', SPIN);
        if (u >= 1) { this.state = 'normal'; this.spinAngle = 0; }
        break;
      }
      case 'roll': {
        this.t2 += dt; const u = this.t2 / 0.48;
        const sp = 11.5 * (1 - u * 0.6); g.masks.charge(this);
        this.vel.x = this.rollDir.x * sp; this.vel.z = this.rollDir.z * sp;
        if (atkHit && u > 0.12) this.rollCut = true;
        if (this.rollCut && u > 0.45 && S.items.sword && this.rollAnim !== 'back' && !g.level.home && this.tec(2)) { this.rollCut = false; this.atkBuf = 0; this.startThrust(); break; }
        if (u >= 1) { this.state = 'normal'; this.vel.multiplyScalar(0.4); }
        break;
      }
      case 'bonk': case 'hurt': {
        this.t2 += dt;
        this.vel.x = damp(this.vel.x, 0, 6, dt); this.vel.z = damp(this.vel.z, 0, 6, dt);
        if (this.t2 > (this.state === 'bonk' ? 0.4 : 0.38)) this.state = 'normal';
        break;
      }
      case 'ride': this.ride(dt, wish, ctl); break;
      case 'glide': if (this.atkBuf > 0 && S.items.sword && this.t2 > 0.3 && this.tec(3) && this.airborne() > 1.6) { this.atkBuf = 0; this.endGlide(); this.vel.y = 0; this.startDrop(false); } else this.glide(dt, wish, ctl); break;
      case 'thrust': this.thrust(dt); break;
      case 'drop': this.drop(dt); break;
      case 'flight': this.flight(dt); break;
      case 'surf': this.surf(dt, wish, ctl); break;
      case 'whale': this.rideWhale(dt, wish, ctl); break;
      case 'sail': this.sail(dt, wish, ctl); break;
      case 'cart': case 'seme': case 'scala': break;
      case 'swim': this.swim(dt, wish, ctl); break;
      case 'aim': {
        this.yaw = Math.atan2(g.camRig.forward().x, g.camRig.forward().z);
        this.locomotion(dt, wish, 2.4, 0);
        if (ctl && (inp.mHit(0) || inp.hit('KeyJ'))) this.shoot();
        if (ctl && (inp.hit('KeyR') || inp.mHit(2) || inp.hit('Escape'))) this.endAim();
        if (ctl && inp.hit('Space')) { this.endAim(); this.startRoll(wish); }
        break;
      }
      // the spyglass: Arin stands still and looks far; the wheel zooms, anything else puts it away
      case 'spy':
        this.yaw = g.camRig.yaw + Math.PI; this.vel.x = damp(this.vel.x, 0, 12, dt); this.vel.z = damp(this.vel.z, 0, 12, dt);
        if (g.album.on && (inp.mHit(0) || inp.hit('KeyJ'))) { g.album.shoot(); break; }
        if (!ctl || ['KeyC', 'KeyE', 'KeyR', 'KeyJ', 'KeyK', 'Space', 'Escape', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].some((k) => inp.hit(k)) || inp.mHit(0) || inp.mHit(2) || Math.hypot(wish.x, wish.z) > 0.3) { this.state = 'normal'; g.audio.play('unlock', { vol: 0.35, pitch: 0.8 }); }
        break;
      case 'hook': this.vel.set(0, 0, 0); if (this.grapnel.update(dt)) { this.state = 'normal'; this.safeTimer = 0; } break;
      case 'gust':
        this.t2 += dt;
        if (!this.gustFired && this.t2 > 0.14) { this.gustFired = true; this.fireGust(); }
        if (this.t2 > 0.42) this.state = 'normal';
        this.vel.x = damp(this.vel.x, 0, 10, dt); this.vel.z = damp(this.vel.z, 0, 10, dt);
        break;
      case 'frozenShot':
        this.t2 += dt; if (this.t2 > 0.28) this.state = 'normal';
        this.vel.x = damp(this.vel.x, 0, 10, dt); this.vel.z = damp(this.vel.z, 0, 10, dt);
        break;
      case 'flute': case 'talk': case 'cutscene': case 'item': case 'frozen': case 'fish':
        this.vel.x = damp(this.vel.x, 0, 10, dt); this.vel.z = damp(this.vel.z, 0, 10, dt);
        break;
      case 'dead':
        this.vel.set(0, this.vel.y, 0);
        this.t2 += dt;
        break;
      case 'fall':
        this.t2 += dt;
        this.vel.x *= 0.95; this.vel.z *= 0.95;
        if (this.t2 > 0.9) this.respawnSafe();
        break;
    }
    if (this.horse && this.state !== 'ride') this.dismount();
    const px = this.pos.x, pz = this.pos.z;
    if (this.aboard) { // a scene or a word at sea leaves Arin at the tiller
      if (this.state === 'normal') this.state = 'sail'; if (this.state !== 'sail') { this.vel.set(0, 0, 0); g.sea.seat(this.pos); this.yaw = g.sea.yaw; }
    }
    if (this.state === 'hook' && this.grapnel.phase === 'pull') { this.obj.position.copy(this.pos); this.onGround = false; } else if (g.level.name === 'deep') this.swimPhysics(dt); else if (this.state === 'cart' || this.state === 'seme' || this.state === 'scala') { this.onGround = true; this.vel.set(0, 0, 0); } else if (this.state === 'whale' || this.aboard) { this.onGround = true; this.obj.position.copy(this.pos); } else this.physics(dt);
    if (this.whale && this.state !== 'whale' && this.state !== 'cutscene') this.leapWhale(true);
    if (this.grapnel && this.grapnel.phase && this.state !== 'hook') this.grapnel.stop();
    if (S.items.hook) { if ((this.hookScan = (this.hookScan || 0) - dt) <= 0) { this.hookScan = 0.12; this.hookAim = ctl && this.state === 'normal' ? hookTarget(g) : null; } }
    if (this.state === 'ride') { // the mare is where Arin is: a wall takes the speed away, and she never enters deep water
      const h = this.horse, real = Math.hypot(this.pos.x - px, this.pos.z - pz) / Math.max(dt, 1e-4); if (this.onGround && real < this.rideV * 0.55 && this.rideV > 1) { if (this.rideV > 10) { h.rear = 0.9; g.audio.play('neigh', { vol: 0.6 }); g.camRig.shake(0.12, 0.2); } this.rideV = Math.max(real, this.rideV * 0.4); }
      h.pos.copy(this.pos); h.yaw = this.yaw; h.speed = this.rideV; h.vel.copy(this.vel);
    }
    if (this.state === 'surf') this.surfWall(px, pz, dt); this.surfTick(dt);
    this.animate(dt);
    // low health heartbeat
    // low-health beeps: endless, three per spell of danger, or none (options); a heal above 4 ends the spell
    if (S.hp > 4 || S.hp <= 0) this.lowHpN = 0;
    else if (g.mode === 'play') {
      const mode = g.settings.lowHpAlarm || 'loop';
      this.lowHpTimer -= dt;
      if (this.lowHpTimer < 0 && mode !== 'off' && (mode === 'loop' || (this.lowHpN || 0) < 3)) { g.audio.play('lowHp'); this.lowHpTimer = 1.6; this.lowHpN = (this.lowHpN || 0) + 1; }
    }
  }

  locomotion(dt, wish, speed, turnRate) {
    let tx = wish.x * speed, tz = wish.z * speed;
    // locked on, backing away is a walk: the backpedal clip would look like a moonwalk at full speed
    if (this.lockTarget) { const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), f = tx * fx + tz * fz; if (f < -3) { tx -= (f + 3) * fx; tz -= (f + 3) * fz; } }
    // on the frozen lake feet glide: slow to start, slow to stop, and faster once under way
    const L = this.game.level, ice = this.onGround && L.winter && L.winter.ice(this.pos.x, this.pos.z); if (ice) { tx *= 1.4; tz *= 1.4; }
    const acc = ice ? (wish.lengthSq() > 0.01 ? 2.3 : 0.9) : wish.lengthSq() > 0.01 ? 12 : 14;
    this.vel.x = damp(this.vel.x, tx, acc, dt); this.vel.z = damp(this.vel.z, tz, acc, dt);
    if (this.lockTarget) this.faceTarget(dt, 14);
    else if (turnRate && wish.lengthSq() > 0.01) this.yaw = dampAngle(this.yaw, Math.atan2(wish.x, wish.z), turnRate, dt);
  }
  faceTarget(dt, rate) { const t = this.lockTarget.pos; this.yaw = dampAngle(this.yaw, Math.atan2(t.x - this.pos.x, t.z - this.pos.z), rate, dt); }

  physics(dt) {
    const g = this.game, L = g.level, C = L.collision;
    const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt;
    // axis-separated move with slope/water blocking
    let x = this.pos.x, z = this.pos.z; const fly = this.state === 'glide';
    const tryMove = (tx, tz) => {
      if (!fly && L.isBlocked && L.isBlocked(tx, tz, this.pos.y, x, z)) return false;
      const hNew = C.heightAt(tx, tz, this.pos.y + 0.1);
      if (this.state === 'ride' && hNew < -0.45 && hNew < this.pos.y) return false;
      const d = Math.hypot(tx - x, tz - z);
      if (this.onGround && hNew - this.pos.y > 0.62) return false;
      if (d > 1e-4 && hNew - this.pos.y > 0.05 && (hNew - this.pos.y) / d > 1.25 && !C.onPlatform(tx, tz, hNew)) return false;
      return true;
    };
    let blocked = false;
    if (tryMove(nx, z)) x = nx; else { blocked = true; }
    if (tryMove(x, nz)) z = nz; else { blocked = true; }
    const res = C.resolve(x, z, this.radius, this.pos.y, this.height, this, 0.6, fly && this.pos.y > C.heightAt(x, z, this.pos.y) + 3);
    if (res.hit) blocked = true;
    x = res.x; z = res.z;
    if (!fly && L.isBlocked && L.isBlocked(x, z, this.pos.y, this.pos.x, this.pos.z)) { x = this.pos.x; z = this.pos.z; }
    if (blocked && this.state === 'roll' && this.t2 > 0.08) {
      const sp = Math.hypot(this.vel.x, this.vel.z);
      const moved = Math.hypot(x - this.pos.x, z - this.pos.z) / dt;
      if (moved < sp * 0.35) { this.state = 'bonk'; this.t2 = 0; this.vel.set(-this.rollDir.x * 3, 3, -this.rollDir.z * 3); this.onGround = false; g.audio.play('stomp', { vol: 0.4 }); g.camRig.shake(0.15, 0.2); }
    }
    this.pos.x = x; this.pos.z = z;
    // vertical
    const ground = C.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.05);
    if (fly) { this.flyT = g.time; if (blocked) this.gv = Math.min(this.gv, 3.5); } else this.vel.y -= (L.gravita ?? 28) * dt;
    this.pos.y += this.vel.y * dt;
    if (this.pos.y <= ground + 0.001) {
      if (!this.onGround && this.vel.y < -9) {
        const impact = -this.vel.y;
        if (L.ripples && ground < -0.05) { g.audio.play('wade', { vol: 1.6, pitch: 0.8 }); g.particles.splash(this.pos.x, 0.05, this.pos.z); L.ripples.spawn(this.pos.x, 0, this.pos.z, 2.2, 1.3, 0.6); L.ripples.spawn(this.pos.x, 0, this.pos.z, 1.2, 0.9, 0.4); }
        else { g.audio.play('land', { vol: Math.min(1.6, 0.4 + impact * 0.07), s: L.surfaceAt ? L.surfaceAt(this.pos.x, this.pos.z, ground) : 'stone' }); g.particles.dust(this.pos.x, ground + 0.05, this.pos.z, 6, L.dustColor); }
        // a real drop (about two metres) bends the knees: a short landing that slows Arin down
        if (impact > 11 && this.state === 'normal' && !L.flat && !L.salto) { this.landT = 0.22; g.camRig.dip = Math.min(0.25, (impact - 9) * 0.03); }
      }
      this.pos.y = ground; this.vel.y = 0; this.onGround = true;
    } else if (this.pos.y - ground > 0.35) this.onGround = false;
    else if (this.onGround && this.vel.y <= 0) { this.pos.y = ground; this.vel.y = 0; }
    // pits / void
    if (this.pos.y < (L.killY ?? -8) && this.state !== 'fall') { this.state = 'fall'; this.t2 = 0; g.audio.play('fall'); }
    // safe position history
    if (this.onGround && ground > -50 && this.state === 'normal' && !(L.isUnsafe && L.isUnsafe(this.pos.x, this.pos.z))) {
      this.safeTimer += dt;
      if (this.safeTimer > 0.25) { this.safeTimer = 0; this.safeHistory.push(this.pos.clone()); if (this.safeHistory.length > 6) this.safeHistory.shift(); this.lastSafe.copy(this.safeHistory[0]); }
    }
    // standing in shallow water: slow rings around the legs
    if (L.ripples && this.onGround && this.pos.y < -0.05 && g.mode === 'play') {
      this.rippleT = (this.rippleT || 0) - dt;
      if (this.rippleT <= 0) { this.rippleT = 1.0 + Math.random() * 0.7; if (Math.hypot(this.vel.x, this.vel.z) < 1) L.ripples.spawn(this.pos.x + (Math.random() - 0.5) * 0.2, 0, this.pos.z + (Math.random() - 0.5) * 0.2, 0.75, 1.6, 0.28); }
    }
    // water entry (overworld deep water)
    if (L.waterAt && L.waterAt(this.pos.x, this.pos.z) && this.pos.y < -0.6 && this.state !== 'fall') { g.particles.splash(this.pos.x, 0, this.pos.z); g.audio.play('splash'); this.state = 'fall'; this.t2 = 0.4; }
    this.obj.position.copy(this.pos);
  }
  // feet in shallow water (overworld shores): a wet footstep with splash and ripples instead of a dry one
  wading() { return !!this.game.level.ripples && this.onGround && this.pos.y < -0.05; }
  stepFx(sp) {
    const g = this.game, L = g.level;
    if (!this.wading()) {
      const surf = L.surfaceAt ? L.surfaceAt(this.pos.x, this.pos.z, this.pos.y) : 'stone';
      this.stepSide = -(this.stepSide || 1);
      g.audio.play('step', { vol: 0.6 + sp * 0.05, f: L.stepFreq || 700, s: surf, pan: this.stepSide * 0.08 });
      // running kicks up a little of the ground: pale sand, green bits of grass
      if (sp > 7 && (surf === 'sand' || surf === 'grass') && Math.random() < 0.5) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.05, z: this.pos.z, count: 2, spread: 0.15, velSpread: 0.8, vy: 1.2, color: surf === 'sand' ? '#e8d8a8' : '#6aa040', color2: surf === 'sand' ? '#d0c090' : '#8ac050', size: 0.06, size1: 0.02, life: 0.45, gravity: 8, additive: false });
      return;
    }
    g.audio.play('wade', { vol: 0.6 + sp * 0.05, pitch: 0.9 + Math.random() * 0.25 });
    L.ripples.spawn(this.pos.x, 0, this.pos.z, 0.8 + sp * 0.07, 0.95, 0.42);
    if (this.pos.y < -0.15) g.particles.emit({ x: this.pos.x, y: 0.06, z: this.pos.z, count: 4 + (sp > 6 ? 3 : 0), spread: 0.15, radial: 1.1, vy: 1.5, vyr: 1, color: '#e0f4ff', color2: '#ffffff', alpha: 0.8, alpha2: 0, size: 0.11, size1: 0.04, life: 0.45, gravity: 12, drag: 1, additive: false });
  }
  respawnSafe() {
    const g = this.game;
    this.pos.copy(this.lastSafe); this.vel.set(0, 0, 0); this.state = 'normal'; this.onGround = true;
    this.safeHistory = [this.lastSafe.clone()];
    if (!(g.time - (this.flyT ?? -99) < 5)) g.damagePlayer(2, null, true); // a landing in the water only wets the wings
    this.iframes = 1.2;
    g.ui.flash('#000', 0.3);
  }

  // ---------------------------------------------------------------- actions
  startAttack(i) {
    this.tempoK = this.game.level.alColpo?.(this);
    const g = this.game; if (g.level.home) return;
    this.state = 'attack'; this.attackIdx = i; this.waved = false; this.t2 = 0; this.queued = false; this.hitSet.clear();
    g.audio.play(i === 2 ? 'swingBig' : 'swing', { pitch: 0.9 + Math.random() * 0.2 });
    if (this.lockTarget) this.yaw = Math.atan2(this.lockTarget.pos.x - this.pos.x, this.lockTarget.pos.z - this.pos.z);
  }
  startSpin() { this.tempoK = this.game.level.alColpo?.(this); this.did('spin'); this.state = 'spin'; this.t2 = 0; this.game.forge.spin(); this.hitSet.clear(); this.game.audio.play('swingBig'); this.game.audio.play('swing', { delay: 0.15 }); this.chargeReady = false; }
  // only where the valley is seen from the side (the shadow theatre): a real jump, higher the longer the key is held
  hop() { const g = this.game; this.rollBuf = 0; this.coyT = 0; if (this.state !== 'normal') this.state = 'normal'; this.vel.y = 11.9; this.onGround = false; this.hopping = true; this.pos.y += 0.02; g.level.alSalto?.(this); g.audio.play('swing', { vol: 0.25, pitch: 1.5 }); g.particles.dust(this.pos.x, this.pos.y, this.pos.z, 3, g.level.dustColor); }
  startRoll(wish) {
    if (this.game.level.flat || this.game.level.salto) { if (this.onGround || this.coyT > 0) this.hop(); else this.state = 'normal'; return; }
    this.did('roll'); this.state = 'roll'; this.t2 = 0; this.rollCut = false;
    this.rollDir = wish.lengthSq() > 0.05 ? wish.clone().normalize() : this.facing.clone();
    if (!this.lockTarget) this.yaw = Math.atan2(this.rollDir.x, this.rollDir.z);
    // locked on, the body keeps facing the target: a roll back is a back-dodge, a roll aside turns the body for its length
    this.rollAnim = 'fwd';
    if (this.lockTarget) {
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), d = this.rollDir.x * fx + this.rollDir.z * fz, l = -this.rollDir.x * fz + this.rollDir.z * fx;
      this.rollAnim = d < -0.5 ? 'back' : Math.abs(l) > 0.6 ? 'side' : 'fwd';
      this.rollYaw = Math.atan2(this.rollDir.x, this.rollDir.z);
    }
    this.iframes = Math.max(this.iframes, 0.32);
    this.game.audio.play('roll');
    this.game.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 5, this.game.level.dustColor); this.game.masks.roll(this);
  }
  startAim() {
    const g = this.game;
    if (!g.save.items.bow) { g.ui.toast('Non hai ancora un arco.'); return; }
    if (this.lockTarget) { this.quickShot(); return; }
    this.state = 'aim'; g.camRig.mode = 'aim'; g.ui.crosshair(true); this.xhairOn = true; g.audio.play('bowDraw');
    g.camRig.pitch = Math.min(g.camRig.pitch, 0.3);
    g.camRig.yaw = this.yaw + Math.PI;
  }
  endAim() { this.state = 'normal'; this.game.ui.crosshair(false); this.xhairOn = false; this.game.camRig.mode = 'free'; this.game.camRig.snapBehind(this); }
  quickShot() {
    const t = this.lockTarget;
    const aim = new THREE.Vector3(t.pos.x, t.pos.y + (t.aimY ?? (t.height || 1.2) * 0.6), t.pos.z);
    this.yaw = Math.atan2(t.pos.x - this.pos.x, t.pos.z - this.pos.z);
    this.fireArrow(aim);
    this.state = 'frozenShot'; this.t2 = 0;
  }
  shoot() {
    const g = this.game;
    if (this.aimCooldown > 0) return;
    // aim point from camera centre
    const cam = g.camera; const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const from = cam.position.clone();
    let best = 80, near = 0.16, lead = 0;
    for (const e of g.level.entities) {
      if (!e.alive || !e.hurt) continue;
      const c = new THREE.Vector3(e.pos.x, e.pos.y + (e.aimY ?? (e.height || 1) * 0.5), e.pos.z);
      const t = c.clone().sub(from).dot(dir); if (t < 0) continue;
      const off = from.clone().addScaledVector(dir, t).distanceTo(c);
      if (off < (e.radius || 0.5) + 0.2 && t < best) best = t;
      // nothing under the crosshair yet, but something close to it: a shot that leads a moving target flies to its distance
      else if (t < 80 && off / Math.max(t, 4) < near) { near = off / Math.max(t, 4); lead = t; }
    }
    if (best === 80 && lead) best = lead;
    const wt = g.level.collision.raycast(from.x, from.y, from.z, from.x + dir.x * 80, from.y + dir.y * 80, from.z + dir.z * 80, (o) => o.cam || o.wall);
    best = Math.min(best, wt * 80);
    this.fireArrow(from.addScaledVector(dir, best));
  }
  fireArrow(aim) {
    const g = this.game, S = g.save;
    // at Tomas's range the challenge's own arrows fly, and the quiver is left alone
    const A = g.archery && g.archery.active ? g.archery : null;
    if (A ? !A.useArrow() : S.arrows <= 0) { g.audio.play('error'); g.ui.toast('Niente frecce!'); return; }
    if (!A) S.arrows--;
    this.aimCooldown = 0.35;
    const origin = new THREE.Vector3(); this.bow.getWorldPosition(origin);
    if (!this.bow.visible) origin.set(this.pos.x + this.facing.x * 0.5, this.pos.y + 1.4, this.pos.z + this.facing.z * 0.5);
    // the arrow drops on its way: aim that much higher, so that it lands where the crosshair (or the lock) points
    const { speed, grav } = arrowFlight(S), up = 0.5 * grav * (aim.distanceTo(origin) / speed) ** 2;
    const dir = aim.clone().setY(aim.y + up).sub(origin).normalize();
    g.spawnArrow(origin, dir, 'player');
    g.audio.play('bow');
    g.ui.updateHud();
  }
  // Guanto del Vento: a gust that pushes, spins fans and knocks flyers out of the air
  throwHook() {
    const g = this.game, e = hookTarget(g); if (!e) { g.audio.play('error', { vol: 0.5 }); g.ui.toast('Nessun appiglio a portata di rampino.', 1500); return; }
    this.grapnel = this.grapnel || new Grapnel(g); this.hookAim = null; this.yaw = Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z); this.state = 'hook'; this.vel.set(0, 0, 0); this.grapnel.throwAt(e);
  }
  lensKeys(ctl) {
    const g = this.game, inp = g.input, can = this.state === 'swim' || this.state === 'sail' || this.state === 'ride' || this.state === 'whale';
    if (!this.lens) { if (can && ctl && inp.hit('KeyC')) { this.lens = true; this.setLock(null); g.camRig.spyFov = 26; g.audio.play('unlock', { vol: 0.5 }); inp.pressed.delete('KeyC'); } return; }
    if (g.album.on && ctl && (inp.mHit(0) || inp.hit('KeyJ'))) g.album.shoot(); const shut = !can || !ctl || ['KeyC', 'KeyE', 'KeyR', 'KeyK', 'KeyQ', 'Space'].some((k) => inp.hit(k)) || inp.mHit(2) || (!g.album.on && (inp.mHit(0) || inp.hit('KeyJ')));
    for (const k of ['KeyJ', 'KeyC', 'KeyE', 'KeyR', 'KeyK', 'Space']) inp.pressed.delete(k); inp.mPressed.clear(); if (shut) { this.lens = false; g.audio.play('unlock', { vol: 0.35, pitch: 0.8 }); }
  }
  startGust() {
    const g = this.game;
    if (!g.save.items.gauntlet) return;
    if ((this.gustCd || 0) > g.time) return;
    this.gustCd = g.time + 0.55;
    if (this.lockTarget) this.yaw = Math.atan2(this.lockTarget.pos.x - this.pos.x, this.lockTarget.pos.z - this.pos.z);
    this.state = 'gust'; this.t2 = 0; this.gustFired = false;
    g.audio.play('gustCharge');
  }
  fireGust() {
    const g = this.game;
    const dir = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    if (this.lockTarget) { const t = this.lockTarget; dir.set(t.pos.x - this.pos.x, 0, t.pos.z - this.pos.z).normalize(); }
    const origin = new THREE.Vector3(this.pos.x + dir.x * 0.7, this.pos.y + 1.15, this.pos.z + dir.z * 0.7);
    g.audio.play('gust');
    // locked on: the gust flies straight at the target's middle, even a flying one
    if (this.lockTarget) { const t = this.lockTarget; const aim = new THREE.Vector3(t.pos.x, t.pos.y + (t.aimY ?? (t.height || 1) * 0.5), t.pos.z).sub(origin); if (aim.lengthSq() > 0.01) { g.spawnGust(origin, aim.normalize(), { free: true }); return; } }
    g.spawnGust(origin, dir);
  }
  toggleLock() {
    const g = this.game;
    const cands = g.findLockTargets();
    if (this.lockTarget) {
      // Tab (pad ▶) moves to the next target on the right, pad ◀ to the left, wrapping around
      const dir = g.input.hit('Tab') ? 1 : g.input.hit('LockPrev') ? -1 : 0;
      if (dir && this.cycleTarget(cands, dir)) return;
      this.setLock(null); return;
    }
    if (cands.length) this.setLock(cands[0]);
    else { g.camRig.snapBehind(this); }
  }
  cycleTarget(cands, dir) {
    const cam = this.game.camera, v = new THREE.Vector3();
    const list = cands.includes(this.lockTarget) ? cands.slice() : [...cands, this.lockTarget];
    if (list.length < 2) return false;
    const xs = list.map((e) => { v.set(e.pos.x, e.pos.y + (e.height || 1) * 0.5, e.pos.z).project(cam); v.x *= this.game.secondo.sign; return { e, x: v.z > 1 ? (v.x > 0 ? -9 : 9) : v.x }; }).sort((a, b) => a.x - b.x);
    const i = xs.findIndex((o) => o.e === this.lockTarget);
    this.setLock(xs[(i + dir + xs.length) % xs.length].e);
    return true;
  }
  // remembers that the player knows a move, so its tip is never shown (save.flags.did)
  did(k) { const F = this.game.save.flags; (F.did || (F.did = {}))[k] = 1; }
  setLock(t) {
    const g = this.game;
    if (t === this.lockTarget) return;
    if (t) this.did('lock');
    this.lockTarget = t;
    g.audio.play(t ? 'lockOn' : 'lockOff');
    g.ui.lockTarget(t);
  }
  swordTip() { const v = this.sword.userData.tipLocal.clone(); return this.sword.localToWorld(v); }
  swordBase() { const v = this.sword.userData.baseLocal.clone(); return this.sword.localToWorld(v); }
  swingHits(range, arcCos, dmg, kind, atk = SPIN) {
    if (mealGives(this.game.save, 'forza')) dmg++; if (this.game.save.items.emberBlade) dmg++; dmg += this.game.forge.bonus + this.game.tower.power;
    const g = this.game; const fwd = this.facing.clone(), rip = this.ripT > 0; if (rip) dmg *= 2; if (g.level.alColpo) dmg *= this.tempoK || 1;
    for (const e of g.level.entities) {
      if (!e.alive || !e.hurt || this.hitSet.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z; const d = Math.hypot(dx, dz);
      if (d > range + (e.radius || 0.5)) continue;
      const ey = e.pos.y + (e.height || 1) * 0.5;
      if (Math.abs(ey - (this.pos.y + 1)) > (e.height || 1) * 0.5 + 1.1) continue;
      const dot = d > 0.01 ? (dx * fwd.x + dz * fwd.z) / d : 1;
      if (dot < arcCos && d > (e.radius || 0.5) + 0.4) continue;
      this.hitSet.add(e);
      const res = e.hurt(dmg + g.duo.piu(e), { from: this.pos, kind, knock: atk.knock, dir: new THREE.Vector3(dx, 0, dz).normalize() });
      if (res === false) continue; if (rip && res !== 'soft' && res !== 'blocked') { this.ripT = 0; g.particles.ring(e.pos.x, ey, e.pos.z, '#ffe9a0', 1.8, 24); }
      const hp = new THREE.Vector3(e.pos.x - dx / Math.max(d, 0.01) * (e.radius || 0.5) * 0.8, ey, e.pos.z - dz / Math.max(d, 0.01) * (e.radius || 0.5) * 0.8);
      if (res === 'blocked') {
        g.audio.play('hitMetal'); g.particles.spark(hp.x, hp.y, hp.z);
        this.state = 'bonk'; this.t2 = 0.1; this.vel.set(-fwd.x * 5, 0, -fwd.z * 5);
        g.hitStop(0.06); g.camRig.shake(0.12, 0.15);
      } else if (res === 'soft') {
        // grass, pots etc.
      } else {
        g.audio.play('hit', { pitch: 0.9 + Math.random() * 0.2 });
        g.particles.hit(hp.x, hp.y, hp.z);
        // the blow that ends a fight weighs more: a longer freeze, a deeper thud, a harder shake
        const kill = !e.alive && !e.boss;
        if (kill) g.audio.play('kill');
        g.hitStop(kill ? atk.stop + 0.06 : atk.stop); g.camRig.shake(atk.shake + (kill ? 0.1 : 0), atk.shake > 0.2 || kill ? 0.22 : 0.15);
      }
    }
    // cut grass in the overworld
    if (g.level.cutGrassAt) {
      const tip = this.pos.clone().addScaledVector(fwd, 1.6);
      if (kind === 'spin') { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.level.cutGrassAt(this.pos.x + Math.cos(a) * 1.8, this.pos.z + Math.sin(a) * 1.8, g); } }
      else g.level.cutGrassAt(tip.x, tip.z, g);
    }
  }
  // returns true if damaged
  damage(amount, from, opts = {}) {
    const g = this.game;
    if (this.state === 'roll' && this.t2 < DODGE && from && !opts.projectile && g.mode === 'play' && this.tec(4)) { this.dodge(from); return false; }
    if (this.iframes > 0 || this.state === 'dead' || g.mode !== 'play' && !opts.force) return false;
    const sharp = this.guardT < PARRY && this.guardWas && this.tec(1);
    if (from && opts.blockable !== false && (this.shieldT > 0.6 || sharp) && this.state === 'normal') {
      const dx = from.x - this.pos.x, dz = from.z - this.pos.z; const d = Math.hypot(dx, dz) || 1;
      if ((dx * this.facing.x + dz * this.facing.z) / d > (sharp ? 0.1 : 0.35)) {
        if (sharp) return this.parry(from, opts);
        g.audio.play('block'); g.particles.spark(this.pos.x + this.facing.x * 0.5, this.pos.y + 1.1, this.pos.z + this.facing.z * 0.5);
        this.vel.x -= dx / d * 4; this.vel.z -= dz / d * 4; g.camRig.shake(0.08, 0.1);
        this.did('shield');
        return 'blocked';
      }
    }
    // a tap in a lesson: it stings the pride, not the hearts
    if (opts.soft) { if (this.state === 'aim') this.endAim(); const dx = this.pos.x - from.x, dz = this.pos.z - from.z, d = Math.hypot(dx, dz) || 1; this.vel.set(dx / d * 6, 3, dz / d * 6); this.onGround = false; this.iframes = 0.7; this.state = 'hurt'; this.t2 = 0; g.camRig.shake(0.12, 0.15); g.hitStop(0.05); return true; }
    const dm = ({ facile: 0.5, difficile: 1.5 }[g.settings.difficulty] || 1) * (g.secondo.on ? 1.35 : 1);
    amount = Math.max(1, Math.round(amount * dm * (mealGives(g.save, 'corazza') ? 0.5 : 1) * g.tower.hide)); g.tower.struck(from);
    g.save.hp = Math.max(0, g.save.hp - amount); if (opts.mercy && g.save.hp <= 0) { g.save.hp = 1; g.maestro.lost(); }
    this.iframes = 1.0;
    g.audio.play('hurt'); g.camRig.shake(0.3, 0.25); g.ui.updateHud(); g.ui.flash('#ff2a2a', 0.25);
    if (this.aboard) { if (from) g.hitStop(0.06); if (g.save.hp <= 0) { g.save.hp = 1; g.sea.octo.capsize(); } return true; } // at the tiller nobody falls: at worst the boat turns over
    if (g.level.name === 'deep') { if (from) { const dx = this.pos.x - from.x, dy = this.pos.y + 0.8 - from.y, dz = this.pos.z - from.z, d = Math.hypot(dx, dy, dz) || 1; this.swimV.set(dx / d * 8, dy / d * 6, dz / d * 8); g.hitStop(0.06); } if (g.save.hp <= 0) { g.save.hp = 1; g.dive.faint(); } else { this.state = 'hurt'; this.t2 = 0; } return true; } // below the sea nobody drowns: the dolphins see to it
    if (this.state === 'aim') this.endAim();
    if (this.state === 'ride') { // in the saddle a blow frightens the mare; only a heavy one throws Arin off
      this.rideV *= 0.35; this.horse.rear = 0.8; g.audio.play('neigh', { vol: 0.7 }); if ((opts.knock || 0) < 9 && g.save.hp > 0) { if (from) g.hitStop(0.06); return true; } this.dismount();
    }
    if (from) { const dx = this.pos.x - from.x, dz = this.pos.z - from.z; const d = Math.hypot(dx, dz) || 1; this.vel.set(dx / d * (opts.knock ?? 8), 4, dz / d * (opts.knock ?? 8)); this.onGround = false; }
    if (this.state !== 'fall') { this.state = 'hurt'; this.t2 = 0; }
    if (from) g.hurtNote = { t: g.time, proj: !!opts.projectile }; // read by the contextual tips
    if (from) g.hitStop(0.06); // a real blow (not a fall into water or a pit) lands with a short freeze
    if (g.save.hp <= 0) g.onPlayerDeath();
    return true;
  }
  showItem(model) {
    this.heldItem.clear(); if (model) this.heldItem.add(model);
    this.state = 'item'; this.t2 = 0;
  }
  hideItem() { this.heldItem.clear(); if (this.state === 'item') this.state = 'normal'; }

  // ---------------------------------------------------------------- animation
  animate(dt) {
    if (this.rigged) return this.animateRig(dt);
    const H = this.model, g = this.game;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    const st = this.state;
    const armsBusy = st !== 'normal' || this.shieldT > 0.05;
    H.locomote(dt, ['roll', 'attack', 'spin', 'flute', 'item', 'dead', 'talk'].includes(st) ? (st === 'attack' ? sp * 0.3 : 0) : sp, { noArms: true });
    const [R, Lf] = H.arms;
    // defaults
    let rx = -0.25 - Math.sin(H.phase) * 0.5 * Math.min(1, sp / 6), ry = 0, rz = 0.12, rel = -0.6, rhx = 0.1;
    let lx = -0.2 + Math.sin(H.phase) * 0.5 * Math.min(1, sp / 6), ly = 0, lz = -0.15, lel = -0.5;
    let torsoY = H.torso.rotation.y, torsoX = H.torso.rotation.x;
    this.obj.rotation.set(0, this.yaw, 0);
    H.body.rotation.set(0, 0, 0);
    const swordInHand = !['aim', 'flute', 'fish'].includes(st);
    // sword placement
    if (swordInHand && this.sword.parent !== R.hand) { R.hand.add(this.sword); this.sword.position.set(0, 0, 0); this.sword.rotation.set(Math.PI / 2, 0, 0); }
    if (!swordInHand && this.sword.parent !== this.swordBack) { this.swordBack.add(this.sword); this.sword.position.set(0, 0, 0); this.sword.rotation.set(0, 0, 0); }
    this.sword.visible = !!g.save.items.sword;
    this.shield.visible = !!g.save.items.shield;
    this.quiver.visible = !!g.save.items.bow;
    let trailOn = false;
    if (st === 'attack') {
      const A = ATTACKS[this.attackIdx]; const u = Math.min(1, this.t2 / A.dur);
      const k = ease(clamp((u - 0.05) / 0.6, 0, 1));
      trailOn = u > 0.1 && u < 0.7;
      if (A.name === 'slashA') { rx = -1.45; ry = lerp(-1.5, 1.1, k); rz = 0; rel = -0.2; rhx = 1.25; torsoY = lerp(-0.7, 0.75, k); }
      else if (A.name === 'slashB') { rx = -1.4; ry = lerp(1.0, -1.5, k); rz = 0; rel = -0.2; rhx = 1.25; torsoY = lerp(0.6, -0.75, k); }
      else { rx = lerp(-3.0, -0.55, k); ry = 0.1; rz = 0; rel = lerp(-0.6, -0.1, k); rhx = 1.1; torsoX = lerp(-0.2, 0.4, k); torsoY = 0.1; H.body.position.y -= k * 0.08; }
      lx = -0.6; lel = -1.0; lz = -0.25;
    } else if (st === 'charge') {
      rx = -0.9; ry = -1.4; rz = 0; rel = -0.2; rhx = 1.35; torsoY = -0.55; lx = -0.5; lel = -1.0;
      H.body.position.y -= 0.08;
    } else if (st === 'spin') {
      rx = -1.45; ry = -1.4; rz = 0; rel = -0.1; rhx = 1.35; torsoY = 0; trailOn = true;
      this.obj.rotation.y = this.yaw + (this.spinAngle || 0);
      H.body.position.y -= 0.1;
    } else if (st === 'roll') {
      const u = clamp(this.t2 / 0.48, 0, 1);
      H.body.rotation.x = easeOut(u) * Math.PI * 2;
      H.body.position.y = 0.55 + Math.sin(u * Math.PI) * 0.1;
      for (const l of H.legs) { l.leg.rotation.x = -1.4; l.knee.rotation.x = 2.0; }
      rx = -1.3; rel = -1.8; lx = -1.3; lel = -1.8; torsoX = 0.8;
    } else if (st === 'hurt' || st === 'bonk') {
      torsoX = -0.35; rx = -0.6; lx = -0.6; rz = 0.6; lz = -0.6;
    } else if (st === 'aim') {
      lx = -1.55; ly = -0.15; lz = 0; lel = 0;
      rx = -1.5; ry = 0.6; rel = -2.1; rhx = 0;
      torsoY = -0.3;
      this.bow.visible = true; this.bow.rotation.set(Math.PI / 2, 0, 0); this.bow.position.set(0, -0.02, 0);
    } else if (st === 'flute') {
      rx = -1.3; ry = 0.55; rel = -1.7; lx = -1.3; ly = -0.55; lel = -1.7;
      this.flute.visible = true;
      H.head.rotation.x = -0.1;
    } else if (st === 'item') {
      rx = -3.0; ry = 0.25; rel = -0.2; lx = -3.0; ly = -0.25; lel = -0.2; rz = 0.2; lz = -0.2;
      const u = clamp(this.t2 / 0.3, 0, 1); this.t2 += dt;
      this.heldItem.position.y = 1.9 + u * 0.4; this.heldItem.rotation.y += dt * 1.2;
    } else if (st === 'dead') {
      const u = clamp(this.t2 / 0.8, 0, 1);
      this.obj.rotation.x = -easeOut(u) * Math.PI / 2 * 0.95;
      rx = -0.3; lx = -0.3;
    } else if (st === 'fall') {
      rx = -2.6; lx = -2.6; rz = 0.4; lz = -0.4;
    }
    if (st !== 'aim') this.bow.visible = false;
    if (st !== 'flute') this.flute.visible = false;
    if (st !== 'dead') this.obj.rotation.x = 0;
    // shield pose
    const sT = st === 'normal' || st === 'charge' ? this.shieldT : 0;
    const showShieldFront = sT > 0.05;
    if (['aim', 'flute', 'item'].includes(st)) { this.shieldMount.position.set(0, 0.32, -0.22); this.shieldMount.rotation.set(0, Math.PI, 0); }
    else {
      this.shieldMount.position.set(lerp(0.3, 0.06, sT), lerp(0.16, 0.34, sT), lerp(0.02, 0.36, sT));
      this.shieldMount.rotation.set(0, lerp(Math.PI / 2 - 0.25, 0, sT), 0);
      if (showShieldFront) { lx = lerp(lx, -1.2, sT); ly = lerp(0, -0.6, sT); lel = lerp(lel, -0.9, sT); torsoY = lerp(torsoY, -0.15, sT); }
    }
    R.sh.rotation.set(rx, ry, rz); R.el.rotation.x = rel; R.hand.rotation.set(rhx, 0, 0);
    Lf.sh.rotation.set(lx, ly, lz); Lf.el.rotation.x = lel;
    H.torso.rotation.y = torsoY; H.torso.rotation.x = torsoX;
    // scarf physics-ish
    const wind = Math.min(1, sp / 7);
    for (let i = 0; i < this.scarf.length; i++) {
      const s = this.scarf[i];
      s.rotation.x = damp(s.rotation.x, -0.9 * (1 - wind) * (i === 0 ? 1 : 0.2) + wind * 0.08 + Math.sin(this.t * 6 + i * 0.9) * (0.08 + wind * 0.2), 10, dt);
      s.rotation.y = Math.sin(this.t * 4.3 + i * 0.7) * (0.1 + wind * 0.15);
    }
    // invulnerability blink
    this.obj.visible = !(this.iframes > 0 && this.state !== 'roll' && Math.floor(this.t * 20) % 2 === 0 && this.iframes < 0.98);
    if (this.iframes > 0 && this.state === 'roll') this.obj.visible = true;
    // footsteps
    if (this.onGround && sp > 1.5 && ['normal', 'charge', 'aim'].includes(st)) {
      const ph = Math.floor(H.phase / Math.PI);
      if (ph !== this.stepPhase) { this.stepPhase = ph; this.stepFx(sp); }
    }
    // trail
    if (this.trail) {
      this.obj.updateMatrixWorld(true);
      this.trail.push(this.swordBase(), this.swordTip(), trailOn, dt);
    }
  }

  mount(obj, parent) { if (obj.parent !== parent) { parent.add(obj); obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); } }
  animateRig(dt) {
    const R = this.model, g = this.game, S = g.save;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    const st = this.state;
    this.obj.rotation.set(0, st === 'roll' && this.rollAnim === 'side' ? this.rollYaw : this.yaw, 0);
    if (st === 'cart') (g.level.seat ? g.level.seat(this.obj) : g.mine.seat(this.obj)); else if (st === 'ride' && this.horse) { // Arin sits on the saddle and follows every move of the mare's back
      const M = this.horse.M, b = M.body, u = Math.min(1, this.t2 / 0.3), k = Math.min(1, this.rideV / 11); this.horse.obj.position.copy(this.pos); this.horse.obj.rotation.set(0, this.yaw, -(this.lean || 0) * 0.28); this.horse.obj.updateMatrixWorld(true); const v = this.v3.set(0, 1.36, -0.12).applyMatrix4(b.matrixWorld);
      this.obj.position.set(v.x, v.y - SEAT + (k > 0.8 ? 0.05 : 0), v.z); if (u < 1) { const e = easeOut(u); this.obj.position.lerpVectors(this.mountFrom, this.obj.position, e); this.obj.position.y += Math.sin(e * Math.PI) * 0.55; } this.obj.rotation.set(b.rotation.x * 0.55 + k * 0.22, this.yaw, -(this.lean || 0) * 0.35, 'YXZ');
    } else if (st === 'glide') { this.obj.rotation.order = 'YXZ'; this.obj.rotation.x = clamp((this.gv - 6) * 0.045, 0, 0.5); this.obj.rotation.z = -(this.bank || 0) * 0.55; } else if (st === 'whale' && this.whale) { const w = this.whale; this.obj.rotation.set(w.pitch * 0.6 + clamp((w.v - 9) * 0.02, 0, 0.16), w.yaw, w.roll * 0.35, 'YXZ'); } else if (st === 'surf') this.surfPose(dt); else if (st === 'sail') { const q = g.sea; this.obj.rotation.set(q.pitch * 0.7, q.yaw, q.roll * 0.45, 'YXZ'); } else this.obj.rotation.order = 'XYZ';
    if (g.level.name === 'deep' && st !== 'item') this.swimPose(dt);
    // detect (re)entry into an action state
    const key = st + (st === 'attack' ? this.attackIdx : '');
    const restarted = key === this.animKey && this.t2 !== undefined && this.t2 < this.animT2 - 1e-4;
    if (key !== this.animKey || restarted) {
      const prev = this.animKey; this.animKey = key;
      if (st === 'attack') { const [c, from] = ATK_CLIPS[this.attackIdx]; R.shot(c, { from, dur: ATTACKS[this.attackIdx].dur * 1.6, fade: 0.05 }); }
      else if (st === 'thrust') R.shot('1H_Melee_Attack_Stab', { from: 0.18, dur: 0.6, fade: 0.04 });
      else if (st === 'drop') R.shot('1H_Melee_Attack_Chop', { from: 0.02, dur: 1.3, fade: 0.08 });
      else if (st === 'flight') R.shot('2H_Melee_Attack_Spin', { from: 0.75, dur: 0.5, fade: 0.04 });
      else if (st === 'spin') R.shot('2H_Melee_Attack_Spin', { from: 0.75, dur: 0.6, fade: 0.05 });
      else if (st === 'roll') R.shot(this.rollAnim === 'back' ? 'Dodge_Backward' : 'Dodge_Forward', { dur: 0.5, fade: 0.04 });
      else if (st === 'hurt' || st === 'bonk') R.shot(st === 'bonk' ? 'Hit_B' : 'Hit_A', { dur: 0.42, fade: 0.04 });
      else if (st === 'dead') R.shot('Death_A', { dur: 0.9, fade: 0.1 });
      else if (st === 'item') R.shot('Cheer', { from: 0.25, dur: 0.6, fade: 0.15, clampEnd: true });
      else if (st === 'glide' || st === 'seme') R.shot('Cheer', { from: 0.25, dur: 0.45, fade: 0.15, clampEnd: true });
      else if (st === 'flute') R.shot('Use_Item', { from: 0.3, dur: 0.45, fade: 0.2, clampEnd: true });
      else if (st === 'frozenShot') R.shot('1H_Ranged_Shoot', { dur: 0.3, fade: 0.05 });
      else if (st === 'hook') R.shot('Spellcast_Shoot', { from: 0.1, dur: 0.3, fade: 0.05 });
    else if (st === 'gust') R.shot('Spellcast_Shoot', { from: 0.1, dur: 0.42, fade: 0.05 });
      else if (st === 'charge') { /* keep the end pose of the swing, overlay handles arms */ }
      else if (prev.startsWith('attack') && st === 'normal') R.stopShot(0.22);
      else R.stopShot(0.15);
    }
    this.animT2 = this.t2 ?? 0;
    if (this.landT > 0) { if (!this.landShot && st === 'normal' && !R.oneShot) { R.shot('Jump_Land', { dur: 0.3, fade: 0.05 }); this.landShot = true; } this.landT -= dt; if (this.landT <= 0) this.landShot = false; }
    // base layer
    if (st === 'fall' && g.level.name !== 'deep' || (!this.onGround && this.vel.y < -3 && st === 'normal')) R.play('Jump_Idle', { fade: 0.15 });
    else if (st === 'ride') R.play('Sit_Chair_Idle', { fade: 0.18 });
    else if (st === 'glide' || st === 'seme') R.play('Jump_Idle', { fade: 0.2 });
    else if (st === 'surf') R.play('2H_Melee_Idle', { fade: 0.18 });
    else if (g.level.name === 'deep' && st !== 'item') R.play('Idle', { fade: 0.25 });
    else if (['talk', 'cutscene', 'frozen', 'item', 'flute', 'fish', 'whale', 'sail', 'cart', 'scala'].includes(st)) { if (st === 'cart' && g.level.scarpe === true) g.scarpe.anima(R, dt); else if (st === 'cart' && g.level.vaso) g.vaso.anima(R, dt); else if (st === 'cart' && g.level.rigattiere) g.rigattiere.anima(R, dt); else if (st === 'cart' && g.level.sportello) g.sportello.anima(R, dt); else if (st === 'cart' && g.level.modellino) g.modellino.anima(R, dt); else if (st === 'cart' && g.level.radio) g.radio.anima(R, dt); else if (st === 'cart' && g.level.clessidra) g.clessidra.anima(R, dt); else if (st === 'cart' && g.level.tinta === true) g.tinta.anima(R, dt); else if (st === 'cart' && g.level.naso) g.naso.anima(R, dt); else if (st === 'cart' && g.level.lastra === true) g.lastra.anima(R, dt); else if (st === 'cart' && g.level.binari === true) g.binari.anima(R, dt); else if (st === 'cart' && g.level.fili === true) g.fili.anima(R, dt); else if (st === 'cart' && g.level.funivia === true) g.funivia.anima(R, dt); else if (st === 'cart' && g.level.caduta === true) g.caduta.anima(R, dt); else if (st === 'cart' && g.level.punta === true) g.punta.anima(R, dt); else if (st === 'cart' && g.level.insonni === true) g.insonni.anima(R, dt); else if (st === 'cart' && g.level.sapone === true) g.sapone.anima(R, dt); else if (st === 'cart' && g.level.madre === true) g.madre.anima(R, dt); else if (st === 'cart' && g.level.ago === true) g.ago.anima(R, dt); else if (st === 'cart' && g.level.bacchetta === true) g.bacchetta.anima(R, dt); else if (st === 'cart' && !this.sit && g.level.lana) R.locomote(dt, g.gomitolo.passo); else if (st === 'cart' && g.level.seta) R.locomote(dt, g.seta.passo); else if (st === 'cart' && g.level.barchetta === true) R.locomote(dt, (g.barchetta.passo || 0) * 1.35); else if (st === 'cart' && g.level.gregge) R.locomote(dt, (g.gregge.passo || 0) * 1.35); else if (st === 'cart' && (g.level.crepe || g.level.corda === true || g.level.vespera)) R.locomote(dt, 0); else if (st === 'cart' && g.level.carillon === true) R.locomote(dt, (g.carillon.passo || 0) * 1.35); else if (st === 'cart' && g.level.grinza) R.locomote(dt, (g.grinza.passo || 0) * 1.35); else if (st === 'cart' && g.level.strappo) R.locomote(dt, 0); else if (st === 'cart' && g.level.ponte === true) R.locomote(dt, (g.ponte.passo || 0) * 1.35); else if (st === 'cart' && g.level.cortile === true) R.locomote(dt, g.cortile.passo || 0); else if (st === 'cart' && g.level.scacchi) R.locomote(dt, 0); else if (st === 'cart' && g.level.freccia === true) R.locomote(dt, 0); else if (st === 'cart' && (g.level.drago || g.level.polvere === true)) R.play('Sit_Chair_Idle', { fade: 0.2 }); else if (st === 'cart' && g.level.fila) R.locomote(dt, g.fila.passo || 0); else if (st === 'cart' && g.level.mazzo) R.play('Idle', { fade: 0.2 }); else if (st === 'cart' && g.level.stormo) R.play('Sit_Chair_Idle', { fade: 0.2 }); else if (st === 'cart' && g.level.traslochi) R.play('Idle', { fade: 0.2 }); else if (st === 'cart' && g.level.colombaia) R.play(g.cuscini.base || '2H_Melee_Idle', { fade: 0.14 }); else if (st === 'cart' && g.level.flipper) R.locomote(dt, g.flipper.passo); else if (st === 'cart' && g.level.sospeso) { if (g.sospeso.X?.st === 'terra') R.locomote(dt, Math.hypot(this.vel.x, this.vel.z)); else R.play('Idle', { fade: 0.12 }); } else if (st === 'cart' && (g.level.grotta === true || g.level.torta === true) && !this.sit) { if (!this.onGround) R.play('Jump_Idle', { fade: 0.12 }); else R.locomote(dt, Math.hypot(this.vel.x, this.vel.z)); } else if (st === 'cart' && (g.level.citta || g.level.palazzo || (g.level.cena && !this.sit))) R.locomote(dt, Math.hypot(this.vel.x, this.vel.z)); else R.play(this.sit ? 'Sit_Chair_Idle' : 'Idle'); }
    else if (st === 'charge' || st === 'aim') R.locomoteDir(dt, this.vel.x, this.vel.z, this.yaw, { walk: sp > 0.3 ? 'Walking_A' : undefined, idle: st === 'aim' ? 'Idle' : '2H_Melee_Idle' });
    else if ((this.lockTarget || (g.level.mantice && g.hotel.mirando) || (g.level.ghiande && g.ghiande.punta1)) && st === 'normal') R.locomoteDir(dt, this.vel.x, this.vel.z, this.yaw);
    else R.locomote(dt, sp);
    // overlays
    const shieldW = (st === 'normal') ? this.shieldT : 0;
    R.overlay('Blocking@up', shieldW);
    if (g.level.mantice) this.manW = damp(this.manW || 0, g.save.hotel?.mantice && st === 'normal' ? (g.hotel.mirando ? 1 : 0.55) : 0, 12, dt); else if (g.level.ghiande) this.manW = damp(this.manW || 0, st === 'normal' && g.ghiande.punta1 ? 0.55 + (g.ghiande.br || 0) * 0.45 : 0, 16, dt); R.overlay('1H_Ranged_Aiming@up', st === 'aim' ? 1 : g.level.mantice || g.level.ghiande ? this.manW : 0);
    R.overlay('2H_Melee_Idle@up', st === 'charge' || st === 'fish' ? 1 : 0);
    if (st === 'charge' && R.oneShot) R.stopShot(0.15);
    R.eyes = ['hurt', 'bonk', 'dead', 'flute'].includes(st) || (st === 'cart' && g.level.rigattiere) ? 'shut' : st === 'item' ? 'happy' : null; this.swimUndo(); R.update(dt); if (g.level.montagna && st === 'cart') g.discesa.posa(dt); if (g.level.sospeso && st === 'cart') g.sospeso.posa(dt); if (g.level.torta === true && st === 'cart') g.torta.posa(dt); if (g.level.cena && st === 'cart') g.cena.posa(dt); if (g.level.golf && st === 'cart') g.golf.posa(dt); if (g.level.colombaia && st === 'cart') g.cuscini.posa(dt); if (g.level.traslochi && st === 'cart') g.traslochi.posa(dt); if (g.level.stormo && st === 'cart') g.stormo.posa(dt); if (g.level.mazzo && st === 'cart') g.mazzo.posa(dt); if (g.level.fila && st === 'cart') g.fila.posa(dt); if (g.level.barchetta === true && st === 'cart') g.barchetta.posa(dt); if (g.level.gregge && st === 'cart') g.gregge.posa(dt); if (g.level.crepe && st === 'cart') g.crepe.posa(dt); if (g.level.corda === true && st === 'cart') g.corda.posa(dt); if (g.level.vespera && st === 'cart') g.vespera.posa(dt); if (g.level.carillon === true && st === 'cart') g.carillon.posa(dt); if (g.level.grinza && st === 'cart') g.grinza.posa(dt); if (g.level.strappo && st === 'cart') g.strappo.posa(dt); if (g.level.ponte === true && st === 'cart') g.ponte.posa(dt); if (g.level.cortile === true && st === 'cart') g.cortile.posa(dt); if (g.level.scacchi && st === 'cart') g.scacchi.posa(dt); if (g.level.drago && st === 'cart') g.drago.posa(dt); if (g.level.freccia === true && st === 'cart') g.freccia.posa(dt); if (g.level.polvere === true && st === 'cart') g.polvere.posa(dt); if (g.level.onda === true && st === 'cart') g.onda.posa(dt); if (g.level.scarpe === true && st === 'cart') g.scarpe.posa(dt); if (g.level.vaso && st === 'cart') g.vaso.posa(dt); if (g.level.rigattiere && st === 'cart') g.rigattiere.posa(dt); if (g.level.sportello && st === 'cart') g.sportello.posa(dt); if (g.level.modellino) g.modellino.braccia(dt); if (g.level.name === 'deep' && st !== 'item') this.swimLimbs();
    // equipment
    const stow = ['aim', 'flute', 'item', 'frozenShot', 'fish', 'ride', 'glide', 'whale', 'sail', 'surf'].includes(st) || g.level.name === 'deep';
    this.mount(this.sword, stow ? this.swordBack : R.bones['handslot.r']);
    this.mount(this.shield, stow || !this.shieldInHand() ? this.shieldBack : R.bones['handslot.l']);
    const home = !!g.level.home; // at home the gear hangs on its hooks by the door
    this.sword.visible = !!S.items.sword && !home && !g.level.mantice && !g.level.ghiande && !g.level.lana && !g.level.rottami && !g.level.citta && !g.level.montagna && !g.level.sospeso && !g.level.palazzo && !g.level.vicolo && g.level.grotta !== true && g.level.torta !== true && !g.level.timidi && !g.level.minuto && !g.level.flipper && !g.level.guardia && !g.level.cena && !g.level.golf && !g.level.tasca && !g.level.locanda && !g.level.seta && !g.level.colombaia && !g.level.traslochi && !g.level.stormo && !g.level.mazzo && !g.level.fila && g.level.barchetta !== true && !g.level.gregge && !g.level.crepe && g.level.corda !== true && !g.level.vespera && g.level.carillon !== true && !g.level.grinza && !g.level.strappo && g.level.ponte !== true && g.level.cortile !== true && !g.level.scacchi && !g.level.drago && g.level.freccia !== true && g.level.polvere !== true && g.level.onda !== true && g.level.scarpe !== true && !g.level.vaso && !g.level.rigattiere && !g.level.sportello && !g.level.modellino && !g.level.radio && !g.level.clessidra && g.level.tinta !== true && !g.level.naso && g.level.lastra !== true && g.level.binari !== true && g.level.fili !== true && g.level.funivia !== true && g.level.caduta !== true && g.level.punta !== true && g.level.insonni !== true && g.level.sapone !== true && g.level.madre !== true && g.level.ago !== true && g.level.bacchetta !== true && st !== 'scala' && !g.fox.busy && !g.orto.busy;
    this.shield.visible = !!S.items.shield && !home && !g.level.mantice && !g.level.ghiande && !g.level.lana && !g.level.rottami && !g.level.citta && !g.level.montagna && !g.level.sospeso && !g.level.palazzo && !g.level.vicolo && g.level.grotta !== true && g.level.torta !== true && !g.level.timidi && !g.level.minuto && !g.level.flipper && !g.level.guardia && !g.level.cena && !g.level.golf && !g.level.tasca && !g.level.locanda && !g.level.seta && !g.level.colombaia && !g.level.traslochi && !g.level.stormo && !g.level.mazzo && !g.level.fila && g.level.barchetta !== true && !g.level.gregge && !g.level.crepe && g.level.corda !== true && !g.level.vespera && g.level.carillon !== true && !g.level.grinza && !g.level.strappo && g.level.ponte !== true && g.level.cortile !== true && !g.level.scacchi && !g.level.drago && g.level.freccia !== true && g.level.polvere !== true && g.level.onda !== true && g.level.scarpe !== true && !g.level.vaso && !g.level.rigattiere && !g.level.sportello && !g.level.modellino && !g.level.radio && !g.level.clessidra && g.level.tinta !== true && !g.level.naso && g.level.lastra !== true && g.level.binari !== true && g.level.fili !== true && g.level.funivia !== true && g.level.caduta !== true && g.level.punta !== true && g.level.insonni !== true && g.level.sapone !== true && g.level.madre !== true && g.level.ago !== true && g.level.bacchetta !== true && st !== 'surf' && st !== 'scala';
    this.quiver.visible = !!S.items.bow && !home && !g.level.mantice && !g.level.ghiande && !g.level.lana && !g.level.rottami && !g.level.citta && !g.level.montagna && !g.level.sospeso && !g.level.palazzo && !g.level.vicolo && g.level.grotta !== true && g.level.torta !== true && !g.level.timidi && !g.level.minuto && !g.level.flipper && !g.level.guardia && !g.level.cena && !g.level.golf && !g.level.tasca && !g.level.locanda && !g.level.seta && !g.level.colombaia && !g.level.traslochi && !g.level.stormo && !g.level.mazzo && !g.level.fila && g.level.barchetta !== true && !g.level.gregge && !g.level.crepe && g.level.corda !== true && !g.level.vespera && g.level.carillon !== true && !g.level.grinza && !g.level.strappo && g.level.ponte !== true && g.level.cortile !== true && !g.level.scacchi && !g.level.drago && g.level.freccia !== true && g.level.polvere !== true && g.level.onda !== true && g.level.scarpe !== true && !g.level.vaso && !g.level.rigattiere && !g.level.sportello && !g.level.modellino && !g.level.radio && !g.level.clessidra && g.level.tinta !== true && !g.level.naso && g.level.lastra !== true && g.level.binari !== true && g.level.fili !== true && g.level.funivia !== true && g.level.caduta !== true && g.level.punta !== true && g.level.insonni !== true && g.level.sapone !== true && g.level.madre !== true && g.level.ago !== true && g.level.bacchetta !== true;
    this.bow.visible = st === 'aim' || st === 'frozenShot';
    if (this.bow.visible) this.mount(this.bow, R.bones['handslot.r']);
    this.flute.visible = st === 'flute'; if (g.level.name !== 'deep') this.techPose(dt); this.wear(dt, st, stow);
    if (st === 'item') { const u = Math.min(1, (this.t2 = (this.t2 || 0) + dt) / 0.3); this.heldItem.position.y = 1.75 + u * 0.4; this.heldItem.rotation.y += dt * 1.2; }
    const trailOn = (st === 'attack' && this.t2 / ATTACKS[this.attackIdx].dur > 0.08 && this.t2 / ATTACKS[this.attackIdx].dur < 0.75) || st === 'spin' || (st === 'thrust' && this.t2 < 0.3) || (st === 'drop' && !!this.dropping) || st === 'flight';
    // invulnerability blink
    this.obj.visible = !(this.iframes > 0 && st !== 'roll' && st !== 'flight' && st !== 'drop' && st !== 'thrust' && Math.floor(this.t * 20) % 2 === 0 && this.iframes < 0.98);
    if (this.iframes > 0 && st === 'roll') this.obj.visible = true;
    // footsteps
    if (this.onGround && sp > 1.5 && ['normal', 'charge', 'aim'].includes(st)) {
      const ph = Math.floor(R.phase / Math.PI);
      if (ph !== this.stepPhase) { this.stepPhase = ph; this.stepFx(sp); }
    }
    if (this.trail) { this.obj.updateMatrixWorld(true); this.trail.push(this.swordBase(), this.swordTip(), trailOn && this.sword.visible, dt); }
  }
  shieldInHand() { return !!this.game.save.items.shield; }
}
Object.assign(Player.prototype, surfer, flight, whaleback, sailor, swimmer);
Object.assign(Player.prototype, tecnico);
