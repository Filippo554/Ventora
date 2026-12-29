import { rate } from '../engine/particles.js';
// Enemies of the Tempio dei Venti: wind wisps, the stone sentinel (mini-boss), tornadoes and Strix (boss).
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { Enemy } from './enemies.js';
import { mat, mesh, sphere } from './character.js';
import { Rig, rigsReady, prop } from './rig.js';
import { damp, dampAngle, clamp } from '../engine/noise.js';

const tmp = new THREE.Vector3();
function segPointDist(a, b, p) {
  const ab = tmp.copy(b).sub(a); const t = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-6, ab.lengthSq()), 0, 1);
  return a.clone().addScaledVector(ab, t).distanceTo(p);
}
const additive = (c, o = 0.5) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

// ---------------------------------------------------------------- a ring of wind thrown by wisps: pushes, barely hurts
export class WindPush {
  constructor(game, origin, dir, o = {}) {
    this.game = game; this.projectile = true; this.alive = true;
    this.pos = origin.clone(); this.vel = dir.clone().multiplyScalar(o.speed || 8.5); this.life = o.life || 1.8; this.dmg = o.dmg ?? 1; this.knock = o.knock || 11;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 20), additive(new THREE.Color(1.1, 1.4, 1.6), 0.55));
    this.obj.add(this.ring); this.obj.lookAt(this.pos.clone().add(this.vel));
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.life -= dt; if (this.life <= 0) { this.remove = true; return; }
    const prev = this.pos.clone(); this.pos.addScaledVector(this.vel, dt);
    this.ring.rotation.z += dt * 9; this.ring.scale.setScalar(1 + (1.8 - this.life) * 0.5); this.ring.material.opacity = Math.min(0.55, this.life);
    if (rate(0.6, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, spread: 0.3, velSpread: 0.4, color: '#ffffff', color2: '#a0d8ff', alpha: 0.4, size: 0.14, size1: 0, life: 0.4 });
    const c = new THREE.Vector3(p.pos.x, p.pos.y + 1, p.pos.z);
    if (segPointDist(prev, this.pos, c) < 0.9) {
      const r = g.damagePlayer(this.dmg, this.pos.clone().sub(this.vel), { knock: this.knock });
      if (r === 'blocked') g.audio.play('block');
      if (r) { this.remove = true; g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 12, velSpread: 2.5, color: '#ffffff', color2: '#a0d8ff', alpha: 0.6, size: 0.2, size1: 0, life: 0.4, drag: 3 }); return; }
    }
    const C = g.level.collision;
    if (C.raycast(prev.x, prev.y, prev.z, this.pos.x, this.pos.y, this.pos.z, (o) => o.wall || o.cam) < 1) { this.remove = true; return; }
    this.obj.position.copy(this.pos);
  }
}

// ---------------------------------------------------------------- FOLLETTO DEL VENTO (wind wisp)
export class Wisp extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 2, radius: 0.55, height: 0.9, aggro: 16, drops: [['gem', 0.45], ['heart', 0.25], ['arrows', 0.15]], ...o });
    this.bestiaryId = 'folletto';
    this.flying = true; this.flyH = o.flyH ?? 2.4; this.baseH = this.flyH; this.aimY = 0.45;
    this.deathColor = '#bfe8ff';
    const core = sphere(0.3, mat('#f2fbff', { e: '#8fd8ff', ei: 1.6, r: 0.3 }), 0, 0.45, 0); this.obj.add(core); this.core = core;
    const face = new THREE.Group(); face.position.set(0, 0.47, 0.25); this.obj.add(face); this.face = face;
    for (const s of [-1, 1]) { const e = sphere(0.055, mat('#183048', { r: 0.4 }), s * 0.1, 0.03, 0); e.scale.set(1, 1.5, 0.5); face.add(e); }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 5, 10, Math.PI), mat('#183048')); mouth.position.set(0, -0.08, 0); mouth.rotation.z = Math.PI; face.add(mouth);
    this.puffs = [];
    const puffM = mat('#dff3ff', { e: '#6fc0f0', ei: 0.5, r: 0.9 });
    for (let i = 0; i < 6; i++) { const pf = sphere(0.14 + (i % 3) * 0.03, puffM, 0, 0.45, 0); this.obj.add(pf); this.puffs.push(pf); }
    // a curling trail of fading puffs instead of a solid tail
    this.tail = new THREE.Group(); this.obj.add(this.tail); this.trail = [];
    for (let i = 0; i < 5; i++) { const tp = new THREE.Mesh(new THREE.SphereGeometry(0.13 - i * 0.022, 10, 8), additive(new THREE.Color(0.75, 1.0, 1.25), 0.42 - i * 0.07)); this.tail.add(tp); this.trail.push(tp); }
    this.light = new VLight('#9fdcff', 1.2, 5); this.light.position.y = 0.45; this.obj.add(this.light);
    this.orbitA = Math.random() * 6.28; this.blowT = 1.5 + Math.random() * 2;
    this.pos.y += this.flyH;
    this.init();
  }
  onGust(dir) {
    if (!this.alive) return;
    this.knock.addScaledVector(dir, 8);
    this.hurt(1, { kind: 'gust', dir });
    if (this.alive) { this.setState('stunned'); this.flyH = 0.35; this.game.audio.play('hitMetal', { vol: 0.3, pitch: 1.6 }); }
  }
  hurt(dmg, info) {
    const r = super.hurt(dmg, info);
    if (r && this.alive && info && info.kind !== 'gust' && this.state !== 'stunned') this.setState('flee');
    return r;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, p = this.player, d = this.distToPlayer();
    const spin = this.state === 'charge' ? 9 : this.state === 'stunned' ? 1.5 : 3.2;
    this.puffs.forEach((pf, i) => { const a = this.t * spin + i * 1.047; const r = 0.32 + Math.sin(this.t * 2 + i) * 0.05; pf.position.set(Math.cos(a) * r, 0.45 + Math.sin(a * 2 + i) * 0.12, Math.sin(a) * r); });
    this.core.scale.setScalar(this.state === 'charge' ? 1 + this.st * 0.35 : 1);
    this.light.intensity = this.state === 'charge' ? 2 + this.st * 3 : 1.2;
    this.trail.forEach((tp, i) => { const a = this.t * 5 - i * 0.9, r = 0.05 + i * 0.035; tp.position.set(Math.cos(a) * r, 0.22 - i * 0.12, Math.sin(a) * r); });
    switch (this.state) {
      case 'idle': {
        this.orbitA += dt * 0.7;
        const tx = this.home.x + Math.cos(this.orbitA) * 2.5, tz = this.home.z + Math.sin(this.orbitA) * 2.5;
        this.vel.x = (tx - this.pos.x) * 1.2; this.vel.z = (tz - this.pos.z) * 1.2; this.flyH = this.baseH;
        if (d < this.aggro) this.setState('drift');
        break;
      }
      case 'drift': {
        // keep 6-8 m from the player, circling slowly
        this.orbitA += dt * 0.55;
        const want = 7, a = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z) + dt * 0.5;
        const tx = p.pos.x + Math.sin(a) * want, tz = p.pos.z + Math.cos(a) * want;
        this.vel.x = damp(this.vel.x, (tx - this.pos.x) * 1.4, 3, dt); this.vel.z = damp(this.vel.z, (tz - this.pos.z) * 1.4, 3, dt);
        this.flyH = this.baseH + Math.sin(this.t * 1.7) * 0.3;
        this.blowT -= dt;
        if (this.blowT <= 0 && d < 13) this.setState('charge');
        if (d > this.aggro * 1.8) this.setState('idle');
        break;
      }
      case 'charge':
        this.vel.x = damp(this.vel.x, 0, 6, dt); this.vel.z = damp(this.vel.z, 0, 6, dt);
        if (rate(0.7, dt)) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 2, y: this.pos.y + 0.45 + (Math.random() - 0.5) * 2, z: this.pos.z + (Math.random() - 0.5) * 2, count: 1, vx: 0, vy: 0, vz: 0, velSpread: 0.1, color: '#ffffff', color2: '#80d0ff', alpha: 0.6, size: 0.1, size1: 0, life: 0.35 });
        if (this.st > 0.85) {
          const o = new THREE.Vector3(this.pos.x, this.pos.y + 0.45, this.pos.z);
          const dir = new THREE.Vector3(p.pos.x, p.pos.y + 1, p.pos.z).sub(o).normalize();
          g.addEntity(new WindPush(g, o, dir));
          g.audio.play('gust', { vol: 0.5, pitch: 1.4 });
          this.blowT = 2.6 + Math.random() * 1.8; this.setState('drift');
        }
        break;
      case 'stunned':
        this.vel.x = damp(this.vel.x, 0, 3, dt); this.vel.z = damp(this.vel.z, 0, 3, dt);
        if (rate(0.3, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.9, z: this.pos.z, count: 1, velSpread: 0.3, color: '#ffffa0', alpha: 0.8, size: 0.1, size1: 0, life: 0.5 });
        if (this.st > 2.6) { this.flyH = this.baseH; this.setState('drift'); }
        break;
      case 'flee': {
        const a = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z);
        this.vel.x = Math.sin(a) * 6; this.vel.z = Math.cos(a) * 6; this.flyH = this.baseH + 0.6;
        if (this.st > 0.8) this.setState('drift');
        break;
      }
    }
    this.move(dt);
    this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 4, dt);
    this.obj.position.copy(this.pos); this.obj.position.y += Math.sin(this.t * 2.4) * 0.1; this.obj.rotation.y = this.yaw;
  }
}

// ---------------------------------------------------------------- SENTINELLA DI PIETRA (mini-boss)
export class StoneSentinel extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 12, radius: 1.0, height: 3.1, aggro: 30, drops: [], ...o });
    this.bestiaryId = 'sentinella';
    this.deathColor = '#c8d8e8'; this.noFling = true; this.guard = true; this.boss = true; this.title = 'Sentinella di Pietra';
    if (rigsReady()) {
      const R = this.R = new Rig('Skeleton_Warrior', { scale: 1.55, eyeGlow: '#60d0ff', tint: '#c8ccd4' });
      this.obj.add(R.root);
      this.axe = prop('Skeleton_Axe', 1.2); R.attach('handslot.r', this.axe);
      this.shield = prop('Skeleton_Shield_Large_A', 1.1); R.attach('handslot.l', this.shield);
      R.locoSpeeds = { walk: 1.4, run: 4 };
    } else {
      const body = mesh(new THREE.BoxGeometry(1.4, 2.4, 1), mat('#8a909c'), 0, 1.6, 0); this.obj.add(body);
    }
    // moss and runes: a carved stone guardian
    const rune = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), additive('#60d0ff', 0.8)); rune.position.set(0, 2.1, 0.42); this.obj.add(rune); this.rune = rune;
    this.light = new VLight('#60d0ff', 2, 6); this.light.position.set(0, 2.6, 0.5); this.obj.add(this.light);
    this.animKey = ''; this.setState('dormant');
    this.init();
  }
  wake() { if (this.state === 'dormant') { this.setState('awaken'); this.game.audio.play('roar', { pitch: 0.7 }); this.game.camRig.shake(0.3, 0.6); } }
  // stuck after a charge, dizzy or staggered: the front is open (the reticle turns gold)
  get guardOpen() { return this.alive && ['stuck', 'dizzy', 'stagger'].includes(this.state); }
  hurt(dmg, info) {
    if (!this.alive || this.state === 'dormant' || this.state === 'awaken') return false;
    const open = this.guardOpen;
    if (info && info.dir && !['spin', 'thrust', 'volo', 'plunge'].includes(info.kind) && !open) {
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      if (-(info.dir.x * fx + info.dir.z * fz) > 0.2) { this.blockT = 0.25; this.game.audio.play('hitMetal', { vol: 0.5 }); return 'blocked'; }
    }
    if (info && info.kind === 'gust') { this.knock.addScaledVector(info.dir, 3); return 'blocked'; }
    const r = super.hurt(dmg, info);
    this.knock.multiplyScalar(0.2);
    this.game.ui.bossBar(Math.max(0, this.hp / this.maxHp), this.title);
    if (r && this.alive && this.state !== 'stuck' && this.state !== 'dizzy') this.setState('stagger');
    return r;
  }
  die() {
    super.die();
    if (this.R) { this.dying = 1.6; this.R.shot('Death_C_Skeletons', { dur: 1.3, fade: 0.05 }); }
    this.game.ui.bossBar(null); this.game.camRig.shake(0.4, 1);
    this.game.level.onSentinelDead && this.game.level.onSentinelDead(this);
  }
  animate(speed, dt) {
    const R = this.R; if (!R) return;
    const st = this.state;
    if (st !== this.animKey) {
      this.animKey = st;
      if (st === 'dormant') R.shot('Skeleton_Inactive_Standing_Pose', { dur: 1, fade: 0.01, clampEnd: true });
      else if (st === 'awaken') R.shot('Skeletons_Awaken_Standing', { dur: 1.6, fade: 0.1 });
      else if (st === 'wind') R.shot('2H_Melee_Attack_Chop', { dur: 1.5, fade: 0.1 });
      else if (st === 'stuck') { /* hold the end of the chop */ }
      else if (st === 'stagger') R.shot('Hit_B', { dur: 0.5, fade: 0.05 });
      else if (st === 'spin') { const a = R.shot('2H_Melee_Attack_Spinning', { dur: 0.9, fade: 0.1 }); if (a) a.setLoop(THREE.LoopRepeat); }
      else if (st === 'dizzy') R.shot('Taunt', { dur: 1.6, fade: 0.2 });
      else R.stopShot(0.25);
    }
    R.locomote(dt, speed);
  }
  update(dt) {
    if (!this.baseUpdate(dt)) { if (this.R) this.R.update(dt); return; }
    const g = this.game, p = this.player, d = this.distToPlayer();
    this.blockT = Math.max(0, (this.blockT || 0) - dt);
    const face = (k = 4) => { this.yaw = dampAngle(this.yaw, this.angleToPlayer(), k, dt); };
    let speed = 0;
    const enraged = this.hp <= this.maxHp / 2;
    switch (this.state) {
      case 'dormant': break;
      case 'awaken': if (this.st > 1.6) { this.setState('approach'); g.ui.bossBar(1, this.title); } break;
      case 'approach': {
        face(3.5); speed = enraged ? 2.3 : 1.7;
        this.vel.x = Math.sin(this.yaw) * speed; this.vel.z = Math.cos(this.yaw) * speed;
        if (d < 3.4) this.setState(enraged && Math.random() < 0.4 ? 'spin' : 'wind');
        if (enraged && this.st > 3 && d > 6) this.setState('spin');
        break;
      }
      case 'wind':
        face(this.st < 0.7 ? 5 : 0.5); this.vel.multiplyScalar(0.8);
        if (this.st > 0.95 && !this.slammed) {
          this.slammed = true; g.audio.play('stomp'); g.camRig.shake(0.45, 0.4);
          const fx = this.pos.x + Math.sin(this.yaw) * 2.4, fz = this.pos.z + Math.cos(this.yaw) * 2.4;
          g.particles.dust(fx, 0.2, fz, 26, '#a8a49a'); g.particles.ring && g.particles.ring(fx, 0.3, fz, '#c8d8ff', 3.5, 40);
          if (Math.hypot(p.pos.x - fx, p.pos.z - fz) < 2.6 && p.pos.y < this.pos.y + 1.5) g.damagePlayer(4, new THREE.Vector3(fx, 0, fz), { knock: 9 });
        }
        if (this.st > 1.15) { this.slammed = false; this.setState('stuck'); }
        break;
      case 'stuck':
        this.vel.multiplyScalar(0.5);
        if (rate(0.2, dt)) g.particles.dust(this.pos.x + Math.sin(this.yaw) * 2.4, 0.2, this.pos.z + Math.cos(this.yaw) * 2.4, 1, '#a8a49a');
        if (this.st > 1.9) this.setState('approach');
        break;
      case 'stagger': this.vel.multiplyScalar(0.7); if (this.st > 0.5) this.setState(d < 3 ? 'wind' : 'approach'); break;
      case 'spin': {
        face(1.6); speed = 3.2;
        this.vel.x = Math.sin(this.yaw) * speed; this.vel.z = Math.cos(this.yaw) * speed;
        if (rate(0.5, dt)) g.particles.dust(this.pos.x, 0.2, this.pos.z, 1, '#a8a49a');
        if (this.st % 0.3 < dt) g.audio.play('swingBig', { vol: 0.6 });
        this.touchPlayer(2, 9);
        if (this.st > 2.6) this.setState('dizzy');
        break;
      }
      case 'dizzy': this.vel.multiplyScalar(0.6); if (rate(0.15, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 3.4, z: this.pos.z, count: 1, velSpread: 0.4, color: '#ffffa0', size: 0.15, size1: 0, life: 0.6 }); if (this.st > 1.8) this.setState('approach'); break;
    }
    if (this.state !== 'dormant' && this.state !== 'awaken') this.move(dt);
    this.rune.material.opacity = this.state === 'dormant' ? 0.2 : 0.6 + Math.sin(this.t * 4) * 0.2;
    this.light.intensity = this.state === 'dormant' ? 0.3 : 2;
    this.animate(this.state === 'approach' ? speed : 0, dt);
    if (this.R) this.R.update(dt);
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.state === 'spin' ? this.obj.rotation.y : this.yaw;
  }
}

// ---------------------------------------------------------------- TROMBA D'ARIA (tornado hazard)
export class Tornado {
  constructor(game, x, z, o = {}) {
    this.game = game; this.alive = true; this.pos = new THREE.Vector3(x, 0, z); this.life = o.life || 14; this.bounds = o.bounds;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.bands = [];
    for (let i = 0; i < 6; i++) {
      const r0 = 0.5 + i * 0.32, h = 0.9;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 0.32, r0, h, 18, 1, true), additive(new THREE.Color(0.9, 1.05, 1.2), 0.18));
      m.position.y = i * 0.85 + 0.45; this.obj.add(m); this.bands.push(m);
    }
    this.dir = Math.random() * 6.28; this.cool = 0; this.age = 0;
    game.audio.play('gust', { vol: 0.4, pitch: 0.6 });
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.age += dt; this.life -= dt; this.cool -= dt;
    const k = clamp(Math.min(this.age, this.life), 0, 1);
    this.obj.scale.set(k, k, k);
    if (this.life <= 0) { this.remove = true; return; }
    // wander, slightly drawn to the player
    const a = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    this.dir = dampAngle(this.dir, a, 0.35, dt) + Math.sin(this.age * 1.3) * dt * 0.8;
    this.pos.x += Math.sin(this.dir) * 2.6 * dt; this.pos.z += Math.cos(this.dir) * 2.6 * dt;
    const B = this.bounds; if (B) { this.pos.x = clamp(this.pos.x, B.minX + 2, B.maxX - 2); this.pos.z = clamp(this.pos.z, B.minZ + 2, B.maxZ - 2); }
    this.bands.forEach((b, i) => { b.rotation.y += dt * (5 + i); b.position.x = Math.sin(this.age * 3 + i * 0.6) * 0.15 * i; });
    if (rate(0.9, dt)) g.particles.emit({ x: this.pos.x, y: 0.2, z: this.pos.z, count: 2, radial: 2.5, vy: 2.5, vyr: 2, color: '#d8d0c0', color2: '#ffffff', alpha: 0.4, size: 0.25, size1: 0.05, life: 0.9, drag: 1 });
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    if (d < 1.7 && this.cool <= 0 && p.pos.y < 3) { this.cool = 1; g.damagePlayer(2, this.pos.clone(), { knock: 13 }); }
    this.obj.position.copy(this.pos);
  }
}

// ---------------------------------------------------------------- feather dart (blockable with the shield)
class Feather {
  constructor(game, origin, dir) {
    this.game = game; this.projectile = true; this.alive = true; this.pos = origin.clone(); this.vel = dir.clone().multiplyScalar(15); this.life = 3;
    this.obj = new THREE.Group();
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.9, 5), mat('#cfe0ee', { e: '#60b8ff', ei: 1.2 })); f.rotation.x = Math.PI / 2; this.obj.add(f);
    this.obj.position.copy(this.pos); this.obj.lookAt(this.pos.clone().add(this.vel));
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.life -= dt; if (this.life <= 0) { this.remove = true; return; }
    const prev = this.pos.clone(); this.pos.addScaledVector(this.vel, dt);
    if (this.dead) { this.vel.y -= 20 * dt; if (this.pos.y < 0) this.remove = true; this.obj.position.copy(this.pos); this.obj.rotation.x += dt * 12; return; }
    const c = new THREE.Vector3(p.pos.x, p.pos.y + 1, p.pos.z);
    if (segPointDist(prev, this.pos, c) < 0.6) {
      const r = g.damagePlayer(2, this.pos.clone().sub(this.vel), { knock: 5 });
      if (r === 'blocked') { g.audio.play('block'); g.particles.spark(this.pos.x, this.pos.y, this.pos.z); this.dead = true; this.vel.multiplyScalar(-0.15); this.vel.y = 4; return; }
      if (r) { this.remove = true; return; }
    }
    if (this.pos.y < 0.05 || g.level.collision.raycast(prev.x, prev.y, prev.z, this.pos.x, this.pos.y, this.pos.z, (o) => o.wall || o.cam) < 1) { this.remove = true; g.particles.dust(this.pos.x, Math.max(0.1, this.pos.y), this.pos.z, 3, '#c8d0d8'); return; }
    this.obj.position.copy(this.pos);
  }
}

// ---------------------------------------------------------------- STRIX, Signora della Tempesta (boss)
export class Strix extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 16, radius: 2.0, height: 2.6, aggro: 80, drops: [], ...o });
    this.bestiaryId = 'strix';
    this.flying = true; this.boss = true; this.arena = o.arena; this.center = new THREE.Vector3((o.arena.minX + o.arena.maxX) / 2, 0, (o.arena.minZ + o.arena.maxZ) / 2);
    this.deathColor = '#c8ecff'; this.title = 'Strix, Signora della Tempesta'; this.aimY = 1.3; this.arrowRadius = 1.6; this.gustRadius = 2.2;
    this.build();
    this.pos.y = 0.2; this.circA = 0; this.actions = 0; this.setState('perched');
    this.init();
  }
  build() {
    const F = mat('#6c82a0', { r: 0.8, rim: 0.5 }), FL = mat('#c4d0dc', { r: 0.85 }), FD = mat('#3a4759', { r: 0.9 }), horn = mat('#d8c89a', { r: 0.4 }), glow = mat('#c8f0ff', { e: '#40b8ff', ei: 2.4 });
    const B = this.body = new THREE.Group(); B.position.y = 1.6; this.obj.add(B);
    // teardrop body (lathe along z): full breast in front, tapering to the tail
    const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new THREE.Vector2(Math.max(0.02, Math.sin(Math.PI * Math.pow(t, 0.8)) * (0.95 - t * 0.25)), (t - 0.5) * 2.8)); }
    const torsoG = new THREE.LatheGeometry(prof, 20); torsoG.rotateX(-Math.PI / 2); torsoG.scale(1.1, 0.95, 1);
    const torso = new THREE.Mesh(torsoG, F); torso.position.z = -0.1; torso.castShadow = true; B.add(torso);
    const chest = sphere(0.8, FL, 0, -0.2, 0.55); chest.scale.set(0.95, 1.05, 0.8); B.add(chest);
    // overlapping contour feathers on the back and flanks, lighter edged
    const scaleG = new THREE.SphereGeometry(0.32, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2); scaleG.scale(1, 0.35, 1.5);
    for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) {
      const a2 = c * 0.38, z = 0.7 - r * 0.42, rad = 0.92 - r * 0.07;
      const sc = new THREE.Mesh(scaleG, (r + c) % 2 ? F : FD); sc.position.set(Math.sin(a2) * rad, Math.cos(a2) * rad * 0.9 - 0.05, z); sc.rotation.set(-0.25, 0, -a2); B.add(sc);
    }
    for (let i = 0; i < 7; i++) { const sc = new THREE.Mesh(scaleG, i % 2 ? FL : mat('#aab8c8', { r: 0.85 })); sc.position.set((i - 3) * 0.2, -0.5 - Math.abs(i - 3) * 0.04, 0.95 - Math.abs(i - 3) * 0.08); sc.rotation.set(Math.PI - 0.6, 0, 0); sc.scale.setScalar(0.7); B.add(sc); }
    for (let i = 0; i < 5; i++) { const st = mesh(new THREE.TorusGeometry(0.55 - i * 0.05, 0.03, 4, 14, Math.PI), FD, 0, -0.1 - i * 0.18, 0.95 - i * 0.05); st.rotation.set(Math.PI / 2 + 0.3, 0, Math.PI); B.add(st); }
    const core = sphere(0.22, glow, 0, 0.05, 1.18); B.add(core); this.coreMesh = core;
    // head
    const H = this.head = new THREE.Group(); H.position.set(0, 0.75, 1.2); B.add(H);
    const hd = sphere(0.62, F, 0, 0, 0); hd.scale.set(1.15, 1, 1); H.add(hd);
    const disc = sphere(0.5, FL, 0, -0.02, 0.3); disc.scale.set(1.25, 1, 0.45); H.add(disc);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 6), horn); beak.position.set(0, -0.12, 0.6); beak.rotation.x = Math.PI / 2 + 0.5; H.add(beak);
    this.eyes = [];
    for (const s of [-1, 1]) {
      const ring = sphere(0.2, FD, s * 0.25, 0.08, 0.42); ring.scale.set(1, 1, 0.4); H.add(ring);
      const e = sphere(0.13, glow, s * 0.25, 0.08, 0.5); H.add(e); this.eyes.push(e);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 5), FD); tuft.position.set(s * 0.42, 0.62, -0.05); tuft.rotation.z = -s * 0.45; tuft.rotation.x = -0.35; H.add(tuft);
    }
    // wings: arm + hand, each with layered feathers; runes glow along the leading edge
    this.wings = [];
    const feather = (len, w, m) => { const g = new THREE.BoxGeometry(w, 0.05, len); g.translate(0, 0, -len / 2); return new THREE.Mesh(g, m); };
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(s * 0.85, 0.35, 0.2); B.add(arm);
      const bone1 = mesh(new THREE.BoxGeometry(2.2, 0.22, 0.5), F, s * 1.1, 0, 0); arm.add(bone1);
      for (let i = 0; i < 6; i++) { const f = feather(1.3 + i * 0.12, 0.42, i % 2 ? F : FD); f.position.set(s * (0.25 + i * 0.36), -0.02, 0.05); f.rotation.y = s * (0.05 + i * 0.03); arm.add(f); }
      const hand = new THREE.Group(); hand.position.set(s * 2.2, 0, 0); arm.add(hand);
      hand.add(mesh(new THREE.BoxGeometry(1.8, 0.16, 0.36), F, s * 0.9, 0, 0));
      for (let i = 0; i < 7; i++) { const f = feather(1.5 + i * 0.25, 0.36, i % 2 ? FD : F); f.position.set(s * (0.15 + i * 0.27), -0.02, 0.05); f.rotation.y = s * (0.1 + i * 0.13); hand.add(f); }
      for (let i = 0; i < 4; i++) { const rn = mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), glow, s * (0.4 + i * 0.8), 0.1, 0.2); arm.add(rn); }
      this.wings.push({ arm, hand, s });
    }
    // tail fan
    const tail = this.tail = new THREE.Group(); tail.position.set(0, 0.1, -1.4); B.add(tail);
    for (let i = 0; i < 7; i++) { const f = feather(1.8 - Math.abs(i - 3) * 0.15, 0.32, i % 2 ? F : FD); f.rotation.y = (i - 3) * 0.17; tail.add(f); }
    // talons
    this.legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(s * 0.45, -0.85, 0.2); B.add(leg);
      leg.add(mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.8, 6), FD, 0, -0.35, 0));
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 5), horn); c.position.set((i - 1) * 0.12, -0.8, 0.15); c.rotation.x = Math.PI / 2 + 0.6; leg.add(c); }
      B.add(leg); this.legs.push(leg);
    }
    this.light = new VLight('#80d0ff', 8, 16, 1.5); this.light.position.set(0, 2, 1); this.obj.add(this.light);
    this.obj.scale.setScalar(1.15);
  }
  // ---- damage rules: armour of wind unless stunned; gust or arrow while she gathers the storm knocks her down
  onGust(dir) {
    if (this.state === 'hover' || this.state === 'storm') { this.knockDown(); return 'stop'; }
    if (this.state === 'stunned') return;
    this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 1.5, z: this.pos.z, count: 10, velSpread: 3, color: '#ffffff', alpha: 0.5, size: 0.3, size1: 0, life: 0.4 });
    return 'stop';
  }
  hurt(dmg, info) {
    if (!this.alive) return false;
    if (this.state === 'hover' && info && info.kind === 'arrow') { this.knockDown(); return true; }
    if (this.state !== 'stunned') { if (info && info.kind !== 'gust') { this.game.audio.play('hitMetal', { vol: 0.4 }); } return 'blocked'; }
    this.hp -= dmg; this.flashT = 0.14; this.invuln = 0.15; this.hitsThisStun = (this.hitsThisStun || 0) + dmg;
    this.game.ui.bossBar(Math.max(0, this.hp / this.maxHp), this.title);
    this.game.audio.play('screech', { vol: 0.5, pitch: 1.3 });
    if (this.hp <= 0) { this.die(); return true; }
    if (this.hitsThisStun >= 5) this.setState('recover');
    return true;
  }
  knockDown() {
    const g = this.game;
    this.setState('stunned'); this.hitsThisStun = 0;
    g.audio.play('screech'); g.audio.play('stomp', { delay: 0.5 }); g.camRig.shake(0.35, 0.5);
    g.particles.emit({ x: this.pos.x, y: this.pos.y + 1.5, z: this.pos.z, count: 40, velSpread: 4, color: '#ffffff', color2: '#80c8ff', alpha: 0.8, size: 0.35, size1: 0, life: 0.8, drag: 2 });
    g.ui.toast('Strix è a terra: colpiscila!', 1600);
  }
  die() {
    const g = this.game;
    this.alive = false; this.dying = undefined; this.setState('dead'); this.targetable = false;
    if (g.player.lockTarget === this) g.player.setLock(null);
    g.onBossDefeated && g.onBossDefeated(this);
  }
  pick() {
    this.actions++;
    const phase2 = this.hp <= this.maxHp / 2;
    if (this.actions % 3 === 0) return this.setState('hover');
    this.setState(Math.random() < (phase2 ? 0.55 : 0.6) ? 'diveWind' : 'feathers');
  }
  inArena(v) { const A = this.arena; v.x = clamp(v.x, A.minX + 2.5, A.maxX - 2.5); v.z = clamp(v.z, A.minZ + 2.5, A.maxZ - 2.5); return v; }
  spread(open, fl = 0, lag = 0, flap = false) {
    for (const { arm, hand, s } of this.wings) {
      arm.rotation.z = s * (flap ? fl * 0.6 + 0.1 : (1 - open) * -1.1 + 0.05);
      hand.rotation.z = s * (flap ? lag * 0.5 + 0.1 : (1 - open) * -1.6);
      arm.rotation.y = s * (1 - open) * 0.9;
    }
  }
  update(dt) {
    const g = this.game, p = this.player;
    this.t += dt; this.st += dt; this.invuln -= dt;
    if (this.flashT > 0) { this.flashT -= dt; }
    const phase2 = this.hp <= this.maxHp / 2, sp = phase2 ? 1.25 : 1;
    let flap = 7, wingOpen = 1, target = null, hgt = 7.5, turn = 3;
    switch (this.state) {
      case 'perched': flap = 0; wingOpen = 0.15; hgt = 0.2; break;
      case 'takeoff': flap = 9; hgt = 7.5; target = this.pos.clone().setY(0); if (this.st > 1.6) this.setState('circle'); break;
      case 'circle': {
        this.circA += dt * 0.55 * sp;
        target = this.center.clone().add(new THREE.Vector3(Math.cos(this.circA) * 10, 0, Math.sin(this.circA) * 9));
        if (this.st > (phase2 ? 2.2 : 3.2)) this.pick();
        break;
      }
      case 'diveWind': // telegraph: stop, glare, screech
        flap = 10; target = this.pos.clone().setY(0); hgt = 6.5; turn = 8;
        if (this.st < dt * 1.5) g.audio.play('screech');
        if (this.st > 0.85 / sp) { this.diveFrom = this.pos.clone(); const to = p.pos.clone(); const dir = to.clone().sub(this.pos).setY(0).normalize(); this.diveDir = dir; this.diveTo = this.inArena(to.addScaledVector(dir, 7)); this.setState('dive'); }
        break;
      case 'dive': {
        flap = 0; wingOpen = 0.55; turn = 0;
        const v = 21 * sp; this.pos.x += this.diveDir.x * v * dt; this.pos.z += this.diveDir.z * v * dt;
        this.pos.y = damp(this.pos.y, 1.0, 9, dt);
        if (rate(0.8, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 1, z: this.pos.z, count: 2, spread: 1.2, velSpread: 0.5, color: '#ffffff', color2: '#a8d8ff', alpha: 0.4, size: 0.3, size1: 0, life: 0.5 });
        if (!this.diveHit && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 2.0 && Math.abs(p.pos.y + 1 - (this.pos.y + 1.5)) < 2) { this.diveHit = true; g.damagePlayer(4, this.pos.clone(), { knock: 12 }); }
        const A = this.arena, out = this.pos.x < A.minX + 2 || this.pos.x > A.maxX - 2 || this.pos.z < A.minZ + 2 || this.pos.z > A.maxZ - 2;
        if (this.st > 1.6 || out || this.pos.distanceTo(this.diveTo.clone().setY(this.pos.y)) < 1) { this.diveHit = false; this.setState('circle'); }
        break;
      }
      case 'feathers': {
        flap = 8; target = this.pos.clone().setY(0); hgt = 6; turn = 7;
        const n = phase2 ? 7 : 5;
        if (this.st > 0.7 && !this.fired) {
          this.fired = true; g.audio.play('screech', { vol: 0.6, pitch: 1.2 });
          const o = new THREE.Vector3(this.pos.x, this.pos.y + 1.6, this.pos.z);
          const base = new THREE.Vector3(p.pos.x, p.pos.y + 1, p.pos.z).sub(o).normalize();
          for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.16; const d = base.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a); g.addEntity(new Feather(g, o, d)); }
        }
        if (this.st > 1.5) { this.fired = false; this.setState('circle'); }
        break;
      }
      case 'hover': {
        // gathers a storm at low height: the moment to strike her with the gust (or an arrow)
        flap = 12; hgt = 2.1; turn = 6; // low enough for the gauntlet's gust (it flies about a metre above the ground)
        target = this.center.clone();
        if (rate(0.9, dt)) { const a = Math.random() * 6.28, r = 5 + Math.random() * 3; g.particles.emit({ x: this.pos.x + Math.cos(a) * r, y: this.pos.y + 1.5 + (Math.random() - 0.5) * 3, z: this.pos.z + Math.sin(a) * r, count: 1, vx: -Math.cos(a) * r * 1.6, vy: 0, vz: -Math.sin(a) * r * 1.6, velSpread: 0.1, color: '#ffffff', color2: '#80c8ff', alpha: 0.6, size: 0.2, size1: 0, life: 0.6, drag: 0 }); }
        if (this.st < dt * 1.5) { g.audio.play('gustCharge', { vol: 1 }); if (!g.save.flags.strixHint) { g.save.flags.strixHint = true; g.ui.toast('Strix raccoglie la tempesta: è il momento del Guanto del Vento!', 3000); } }
        if (this.st > 3.6 / sp) this.setState('storm');
        break;
      }
      case 'storm': {
        flap = 14; hgt = 2.3; turn = 2;
        if (!this.blasted) {
          this.blasted = true; g.audio.play('gust', { vol: 1, pitch: 0.7 }); g.camRig.shake(0.4, 0.6);
          g.particles.ring && g.particles.ring(this.pos.x, 0.5, this.pos.z, '#c8ecff', 14, 90);
          const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
          if (d < 12 && p.state !== 'roll') g.damagePlayer(2, this.pos.clone().setY(0), { knock: 16 });
          if (phase2) { const tw = g.level.entities.filter((e) => e instanceof Tornado && e.alive).length; if (tw < 2) g.level.add(new Tornado(g, this.pos.x + (Math.random() - 0.5) * 6, this.pos.z + (Math.random() - 0.5) * 6, { bounds: this.arena })); }
        }
        if (this.st > 0.9) { this.blasted = false; this.setState('circle'); }
        break;
      }
      case 'stunned': {
        flap = 0; wingOpen = 0.35; hgt = 0.15; turn = 0;
        if (rate(0.2, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 3.6, z: this.pos.z, count: 1, velSpread: 0.5, color: '#ffffa0', size: 0.2, size1: 0, life: 0.6 });
        if (this.st > 5) this.setState('recover');
        break;
      }
      case 'recover': flap = 11; hgt = 7.5; if (this.st < dt * 1.5) g.audio.play('screech', { pitch: 0.9 }); if (this.st > 1.2) this.setState('circle'); break;
      case 'dead': {
        flap = 0; wingOpen = 0.2; hgt = 0.1;
        this.body.rotation.z = damp(this.body.rotation.z, 1.2, 2, dt);
        if (rate(0.6, dt)) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 4, y: this.pos.y + 1 + Math.random() * 2, z: this.pos.z + (Math.random() - 0.5) * 4, count: 2, velSpread: 1.5, vy: 2, color: '#ffffff', color2: '#80c8ff', size: 0.3, size1: 0, life: 1 });
        if (this.st > 2.8 && !this.remove) { this.remove = true; g.particles.magic(this.pos.x, this.pos.y + 1.5, this.pos.z, '#c8f0ff', 90); g.audio.play('explode'); g.onBossGone && g.onBossGone(this); }
        break;
      }
    }
    // movement toward target point at the wanted height
    if (target && this.state !== 'dive') {
      const k = this.state === 'circle' ? 1.6 : 2.4;
      this.pos.x = damp(this.pos.x, target.x, k, dt); this.pos.z = damp(this.pos.z, target.z, k, dt);
    }
    if (this.state !== 'dive') this.pos.y = damp(this.pos.y, hgt, this.state === 'stunned' ? 4 : 1.8, dt);
    // facing
    let want = this.angleToPlayer();
    if (this.state === 'circle') want = Math.atan2(-Math.sin(this.circA), Math.cos(this.circA)) + Math.PI;
    if (this.state === 'dive') want = Math.atan2(this.diveDir.x, this.diveDir.z);
    if (turn) this.yaw = dampAngle(this.yaw, want, turn, dt);
    // wings
    this.flapPh = (this.flapPh || 0) + dt * flap;
    const fl = Math.sin(this.flapPh), lag = Math.sin(this.flapPh - 0.8);
    this.spread(wingOpen, flap ? fl : 0, lag, !!flap);
    this.tail.rotation.x = Math.sin(this.t * 2) * 0.1 + (this.state === 'dive' ? -0.3 : 0);
    this.body.rotation.x = this.state === 'dive' ? 0.35 : this.state === 'perched' || this.state === 'stunned' ? -0.15 : 0.08;
    this.body.position.y = 1.6 + (flap ? -fl * 0.15 : 0);
    this.head.rotation.y = Math.sin(this.t * 1.3) * 0.2;
    const eg = this.state === 'hover' || this.state === 'diveWind' ? 4 : this.state === 'stunned' ? 0.4 : 2.4;
    for (const e of this.eyes) e.material.emissiveIntensity = eg;
    this.coreMesh.material.emissiveIntensity = this.state === 'hover' ? 2 + this.st * 1.5 : 2;
    this.light.intensity = this.state === 'hover' ? 8 + this.st * 4 : 6;
    if (this.flashT > 0) this.coreMesh.material.emissiveIntensity = 6;
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
    if (flap && Math.random() < dt * flap * 0.25) g.audio.play('flap', { vol: 0.9, pitch: 0.5 });
    if (this.state !== 'dead' && this.state !== 'perched' && Math.random() < dt * 3) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 6, y: this.pos.y + 1.5, z: this.pos.z + (Math.random() - 0.5) * 6, count: 1, velSpread: 0.6, color: '#d8eeff', alpha: 0.35, size: 0.4, size1: 0, life: 1 });
  }
}
