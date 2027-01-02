import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { Humanoid, mat, mesh, sphere, capsule } from './character.js';
import { Rig, rigsReady, prop } from './rig.js';
import { bakeStatic } from '../world/bake.js';
import { damp, dampAngle, angleDiff, clamp, lerp, mulberry32 } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

function ownMaterials(obj) {
  const list = [];
  obj.traverse((c) => { if (c.isMesh) { c.material = c.material.clone(); list.push(c.material); c.castShadow = true; } });
  return list;
}

export class Enemy {
  constructor(game, x, z, o = {}) {
    this.game = game;
    this.obj = new THREE.Group();
    this.pos = new THREE.Vector3(x, game.level.collision.heightAt(x, z), z);
    this.home = this.pos.clone();
    this.vel = new THREE.Vector3(); this.yaw = Math.random() * 6.28;
    this.alive = true; this.targetable = true; this.enemy = true;
    this.hp = o.hp || 2; this.maxHp = this.hp;
    this.radius = o.radius || 0.6; this.height = o.height || 1;
    this.state = 'idle'; this.t = 0; this.st = 0; this.flashT = 0; this.mats = [];
    this.knock = new THREE.Vector3();
    this.dropTable = o.drops || [['gem', 0.5], ['heart', 0.25]];
    this.aggro = o.aggro || 14;
    this.contactDmg = o.contactDmg || 0;
  }
  init() { this.mats = ownMaterials(this.obj); this.obj.position.copy(this.pos); this.game.secondo?.gild(this); }
  get player() { return this.game.player; }
  // whoever flies high above, or stands on an island in the sky, is out of reach
  distToPlayer() { return Math.abs(this.player.pos.y - this.pos.y) > 13 || this.game.level?.inPace?.(this.player.pos) ? 999 : Math.hypot(this.player.pos.x - this.pos.x, this.player.pos.z - this.pos.z); }
  angleToPlayer() { return Math.atan2(this.player.pos.x - this.pos.x, this.player.pos.z - this.pos.z); }
  setState(s) { this.state = s; this.st = 0; }
  hurt(dmg, info) {
    if (!this.alive || this.invuln > 0) return false;
    this.hp -= dmg / (this.game.secondo ? this.game.secondo.tough * (this.gold ? 1.6 : 1) : 1); this.flashT = 0.14; this.invuln = 0.18;
    if (info && info.dir) { this.knock.set(info.dir.x, 0, info.dir.z).multiplyScalar(info.kind === 'arrow' ? 3 : (info.knock ?? 7)); }
    if (this.hp <= 0) this.die(); else this.onHurt && this.onHurt(info);
    return true;
  }
  die() {
    const g = this.game;
    this.alive = false; this.dying = 0.35;
    g.save.kills = (g.save.kills || 0) + 1;
    if (g.player.lockTarget === this) g.player.setLock(null);
    // the finishing blow throws the body back with a white flash; the puff, the sound and the drop come where it
    // lands (stone eyes and the big foes keep their own deaths)
    if (this.noFling) this.popDeath();
    else {
      const k = this.knock, h = this.R ? 0.55 : 0.9;
      this.dying = this.R ? 1.1 : 0.6; this.flashT = 0.12;
      this.deathVel = new THREE.Vector3(k.x * h, this.flying ? 0.5 : this.R ? 1.2 : 3.4, k.z * h);
      this.deathSpin = this.R ? null : [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8];
    }
    g.onEnemyKilled && g.onEnemyKilled(this);
  }
  popDeath() {
    if (this.popped) return; this.popped = true;
    const g = this.game;
    g.particles.death(this.pos.x, this.pos.y + this.height * 0.5, this.pos.z, this.deathColor || '#b070ff');
    g.audio.play('enemyDie');
    for (const [type, p] of this.dropTable) if (Math.random() < p) { g.spawnPickup(type, this.pos.clone().add(new THREE.Vector3((Math.random() - 0.5), 0.5, (Math.random() - 0.5)))); break; }
  }
  // the body flies along the blow, falls, slides to a stop; never over a pit, into water or through a wall
  deathFlight(dt) {
    const dv = this.deathVel, L = this.game.level, C = L.collision;
    let nx = this.pos.x + dv.x * dt, nz = this.pos.z + dv.z * dt;
    const h = C.heightAt(nx, nz, this.pos.y + 0.3);
    if (h < -40 || (h < this.pos.y - 1.2 && !this.flying) || h - this.pos.y > 0.6 || (L.waterAt && L.waterAt(nx, nz, this.pos.y))) { nx = this.pos.x; nz = this.pos.z; dv.x = 0; dv.z = 0; }
    const r = C.resolve(nx, nz, this.radius, this.pos.y, this.height, this); this.pos.x = r.x; this.pos.z = r.z;
    const ground = C.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.3);
    if (ground < -40) dv.y = 0; else { dv.y -= 22 * dt; this.pos.y += dv.y * dt; }
    if (ground > -40 && this.pos.y <= ground) { this.pos.y = ground; dv.y = 0; const f = Math.max(0, 1 - 9 * dt); dv.x *= f; dv.z *= f; }
    if (this.deathSpin) { this.obj.rotation.x += this.deathSpin[0] * dt; this.obj.rotation.z += this.deathSpin[1] * dt; }
  }
  move(dt, speed = null) {
    const L = this.game.level, C = L.collision;
    this.vel.x += this.knock.x; this.vel.z += this.knock.z; this.knock.multiplyScalar(0);
    let nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt;
    const ok = (x, z) => {
      if (L.isBlocked && L.isBlocked(x, z, this.pos.y, this.pos.x, this.pos.z)) return false;
      const h = C.heightAt(x, z, this.pos.y + 0.1);
      if (h < this.pos.y - 1.2 && !this.flying) return false; // don't walk into pits
      if (h - this.pos.y > 0.6) return false;
      if (L.waterAt && L.waterAt(x, z, this.pos.y) && !this.flying) return false;
      return true;
    };
    if (!ok(nx, this.pos.z)) { nx = this.pos.x; this.vel.x *= -0.3; this.bumped = true; }
    if (!ok(nx, nz)) { nz = this.pos.z; this.vel.z *= -0.3; this.bumped = true; }
    const r = C.resolve(nx, nz, this.radius, this.pos.y, this.height, this);
    if (r.hit) this.bumped = true;
    this.pos.x = r.x; this.pos.z = r.z;
    const ground = C.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.2);
    // over a chasm a flyer keeps the height of the last floor it crossed instead of sinking into the dark
    if (this.flying) { if (ground > -40) this.flyGround = ground; this.pos.y = damp(this.pos.y, (ground > -40 ? ground : this.flyGround ?? 0) + (this.flyH ?? 3), 2.5, dt); }
    else {
      this.vy = (this.vy || 0) - 25 * dt; this.pos.y += this.vy * dt;
      if (this.pos.y <= ground) { this.pos.y = ground; if (this.vy < -6 && this.onLand) this.onLand(); this.vy = 0; this.grounded = true; } else this.grounded = false;
    }
    this.vel.x = damp(this.vel.x, 0, 4, dt); this.vel.z = damp(this.vel.z, 0, 4, dt);
  }
  baseUpdate(dt) {
    this.t += dt; this.st += dt; this.invuln -= dt;
    if (this.flashT > 0) {
      this.flashT -= dt;
      const on = this.flashT > 0;
      for (const m of this.mats) { if (m.emissive) { if (m.userData.e0 === undefined) { m.userData.e0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity; } if (on) { m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = this.flashK || 1.5; } else { m.emissive.copy(m.userData.e0); m.emissiveIntensity = m.userData.ei0; } } }
    }
    // reeling after a perfect parry: open to anything
    if (this.dazeT > 0 && this.dying === undefined) { this.dazeT -= dt; this.obj.position.copy(this.pos); this.obj.rotation.z = this.dazeT > 0 ? Math.sin(this.t * 16) * 0.13 * Math.min(1, this.dazeT * 2) : 0; if (rate(0.12, dt)) this.game.particles.emit({ x: this.pos.x + Math.sin(this.t * 6) * 0.4, y: this.pos.y + this.height + 0.25, z: this.pos.z + Math.cos(this.t * 6) * 0.4, count: 1, velSpread: 0.1, color: '#fff2a0', size: 0.2, size1: 0, life: 0.5 }); return false; }
    if (this.dying !== undefined) {
      this.dying -= dt;
      if (this.deathVel) this.deathFlight(dt);
      // full size while it flies, then a quick shrink into the puff
      const win = this.R ? 0.35 : 0.15, s = Math.max(0, Math.min(1, this.dying / win));
      if (this.R) this.R.update(dt);
      this.obj.scale.setScalar(s); this.obj.position.copy(this.pos);
      if (this.dying <= 0) { this.popDeath(); this.remove = true; }
      return false;
    }
    return true;
  }
  touchPlayer(dmg, knock = 7) {
    const p = this.player;
    if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < this.radius + p.radius + 0.1 && Math.abs(p.pos.y - this.pos.y) < this.height + 0.5) {
      return this.game.damagePlayer(dmg, this.pos, { knock });
    }
    return false;
  }
}

// ---------------------------------------------------------------- SLIME
export class Slime extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 2, radius: 0.6, height: 0.9, ...o });
    this.bestiaryId = 'gelatina';
    const color = o.color || '#62c85a';
    this.deathColor = color;
    const prof = [[0, 0.02], [0.42, 0], [0.62, 0.06], [0.72, 0.22], [0.7, 0.4], [0.6, 0.62], [0.44, 0.84], [0.26, 1.0], [0.12, 1.12], [0.03, 1.2], [0, 1.21]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshPhysicalMaterial({ defines: { STANDARD: '', PHYSICAL: '', NOSNOW: '' }, color, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15, emissive: color, emissiveIntensity: 0.18, transparent: true, opacity: 0.72, depthWrite: false, sheen: 0.4, sheenColor: '#ffffff' }));
    this.body = body; this.jelly = { value: Math.random() * 10 };
    const core = sphere(0.24, mat(o.core || '#2a6a30', { e: o.core || '#2a6a30', ei: 0.55 }), 0.05, 0.42, -0.12); core.scale.set(1, 0.85, 1); body.add(core);
    const bub = mat('#ffffff', { r: 0.1, t: true, o: 0.45, e: '#ffffff', ei: 0.2 });
    for (const [bx, by, bz, br] of [[-0.25, 0.3, 0.1, 0.06], [0.3, 0.55, -0.05, 0.045], [-0.1, 0.72, -0.15, 0.035], [0.2, 0.22, 0.25, 0.05], [-0.32, 0.5, -0.2, 0.04]]) body.add(sphere(br, bub, bx, by, bz));
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.035, 6, 10, Math.PI * 1.3), body.material); curl.position.set(0.05, 1.22, 0); curl.rotation.z = 0.4; body.add(curl);
    for (const s of [-1, 1]) {
      const e = sphere(0.12, mat('#ffffff', { r: 0.15 }), s * 0.21, 0.64, 0.585); e.scale.set(0.9, 1.15, 0.55); body.add(e);
      const p = sphere(0.065, mat('#111111', { r: 0.15 }), s * 0.2, 0.62, 0.645); p.scale.set(0.9, 1.3, 0.5); body.add(p);
      const hl = sphere(0.022, mat('#ffffff', { e: '#ffffff', ei: 1 }), s * 0.18 + 0.02, 0.67, 0.675); body.add(hl);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.05), mat('#103010', { r: 0.6 })); brow.position.set(s * 0.21, 0.79, 0.56); brow.rotation.z = s * -0.35; body.add(brow);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 5, 10, Math.PI), mat('#1a2a14', { r: 0.6 })); mouth.position.set(0, 0.44, 0.7); mouth.rotation.z = Math.PI; mouth.rotation.x = -0.25; body.add(mouth);
    if (o.crown) { for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 5), mat('#e0b040', { m: 0.7, r: 0.3 })); c.position.set(Math.cos(i * 1.256) * 0.22, 1.1, Math.sin(i * 1.256) * 0.22); body.add(c); } }
    this.obj.add(body);
    this.squash = 0; this.hopT = Math.random() * 2;
    body.userData.keep = true; body.traverse((c) => { if (c.isMesh) c.castShadow = true; }); bakeStatic(body);
    this.init();
    const J = this.jelly; this.body.material.onBeforeCompile = (sh) => { sh.uniforms.uJ = J; sh.vertexShader = 'uniform float uJ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float jh = clamp(position.y, 0.0, 1.3); transformed.x += sin(uJ * 5.0 + position.y * 4.0) * 0.045 * jh; transformed.z += cos(uJ * 4.3 + position.y * 3.5) * 0.04 * jh; transformed.xz *= 1.0 + sin(uJ * 7.0 - position.y * 6.0) * 0.025;'); }; this.body.material.customProgramCacheKey = () => 'jelly';
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const d = this.distToPlayer();
    const g = this.game;
    switch (this.state) {
      case 'idle': {
        this.hopT -= dt;
        if (this.hopT < 0 && this.grounded) {
          this.hopT = 1.2 + Math.random();
          const toHome = Math.hypot(this.home.x - this.pos.x, this.home.z - this.pos.z);
          const a = toHome > 5 ? Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z) : Math.random() * 6.28;
          this.yaw = a; this.vel.x = Math.sin(a) * 2.5; this.vel.z = Math.cos(a) * 2.5; this.vy = 5; this.grounded = false; this.squash = 0.3;
        }
        if (d < this.aggro && g.player.state !== 'dead') this.setState('chase');
        break;
      }
      case 'chase': {
        this.hopT -= dt;
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt);
        if (this.hopT < 0 && this.grounded) {
          this.hopT = 0.5 + Math.random() * 0.3;
          const a = this.angleToPlayer() + (Math.random() - 0.5) * 0.6;
          this.vel.x = Math.sin(a) * 3.6; this.vel.z = Math.cos(a) * 3.6; this.vy = 5.5; this.grounded = false; this.squash = 0.3;
          g.audio.play('slime', { vol: 0.4, pitch: 0.9 + Math.random() * 0.3 });
        }
        if (d < 3.2 && this.grounded) this.setState('wind');
        if (d > this.aggro * 1.6) this.setState('idle');
        break;
      }
      case 'wind': {
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 10, dt);
        this.squash = -0.35 * Math.min(1, this.st / 0.45);
        if (this.st > 0.5) {
          const a = this.yaw; this.vel.x = Math.sin(a) * 9; this.vel.z = Math.cos(a) * 9; this.vy = 6; this.grounded = false; this.squash = 0.4;
          g.audio.play('slime', { pitch: 1.3 }); this.setState('leap');
        }
        break;
      }
      case 'leap': {
        if (this.touchPlayer(2, 6) === 'blocked') { this.vel.multiplyScalar(-0.6); this.knock.set(0, 0, 0); }
        if (this.st > 0.2 && this.grounded) this.setState('recover');
        break;
      }
      case 'recover': if (this.st > 0.8) this.setState('chase'); break;
      case 'hurt': if (this.st > 0.3) this.setState('chase'); break;
    }
    if (this.state !== 'leap') this.touchPlayer(1, 5);
    this.move(dt);
    this.squash = damp(this.squash, this.grounded ? 0 : 0.15, 8, dt);
    const s = this.squash;
    this.body.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5);
    this.body.rotation.y = 0; this.jelly.value += dt * (this.state === 'chase' || this.state === 'wind' ? 2 : 1);
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  onHurt() { this.setState('hurt'); this.game.audio.play('slime', { pitch: 1.6 }); }
  onLand() { this.squash = -0.3; }
}

// ---------------------------------------------------------------- BRAMBLE KNIGHT
export class BrambleKnight extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 6, radius: 0.55, height: 2.0, aggro: 13, drops: [['gem5', 0.6], ['heart', 0.4]], ...o });
    this.bestiaryId = 'cavaliere';
    this.deathColor = '#a040ff';
    if (rigsReady()) { this.buildRig(); this.guard = true; this.init(); return; }
    const H = new Humanoid({ skin: '#3a2a36', top: '#4a3a2a', bottom: '#2e2420', boots: '#1e1814', hair: '#2a3a1a', hairStyle: 'bald', belt: '#5a2a5a', cuff: '#5a2a5a', scale: 1.18, armor: '#5a4a52' });
    this.H = H; this.obj.add(H.root);
    // glowing eyes
    for (const e of H.eyes) e.traverse((c) => { if (c.isMesh) c.material = mat('#ff4030', { e: '#ff3020', ei: 2.5 }); });
    // thorns
    const th = mat('#3a2a1a', { r: 0.8 });
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 5), th); const a = i * 0.7; c.position.set(Math.cos(a) * 0.16, 0.25 + (i % 3) * 0.1, Math.sin(a) * 0.16); c.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); H.head.add(c); }
    for (const a of H.arms) for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 5), th); c.position.set(0, -0.05 - i * 0.07, -0.05); c.rotation.x = -1.2; a.sh.add(c); }
    // horned helm
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), mat('#d8d0b8')); h.position.set(s * 0.15, 0.3, 0); h.rotation.z = -s * 0.7; H.head.add(h); }
    // club
    const club = new THREE.Group();
    club.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.95, 7), mat('#4a3020')));
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 4), mat('#b8b0a0')); const a = i * 1.1; c.position.set(Math.cos(a) * 0.1, 0.2 + i * 0.05, Math.sin(a) * 0.1); c.rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); club.add(c); }
    club.children.forEach((c) => (c.position.y += 0.45)); club.rotation.x = Math.PI / 2;
    H.arms[0].hand.add(club); this.club = club;
    // bark shield
    const sh = new THREE.Group();
    const sm = mesh(new THREE.BoxGeometry(0.62, 0.8, 0.08), mat('#5a3a22')); sh.add(sm);
    for (let i = 0; i < 3; i++) sh.add(mesh(new THREE.BoxGeometry(0.66, 0.06, 0.1), mat('#2a1a10'), 0, -0.3 + i * 0.3, 0.01));
    const eye = sphere(0.06, mat('#ff5030', { e: '#ff3010', ei: 2 }), 0, 0, 0.06); sh.add(eye);
    sh.position.set(0.32, 0.22, 0.34); H.torso.add(sh); this.shield = sh;
    for (const a of H.arms) a.sh.rotation.order = 'YXZ';
    this.guard = true;
    this.init();
  }
  buildRig() {
    const R = this.R = new Rig('Skeleton_Warrior', { scale: 0.9, eyeGlow: '#ff5a30', recolor: { '6,1': '#4a2a5a' } });
    this.obj.add(R.root);
    this.club = prop('Skeleton_Blade'); R.attach('handslot.r', this.club);
    this.shield = prop('Skeleton_Shield_Large_A'); R.attach('handslot.l', this.shield);
    R.locoSpeeds = { walk: 1.6, run: 4.5 };
    this.eyeLight = new VLight('#ff5030', 1.2, 3); this.eyeLight.position.set(0, 1.9, 0.3); this.obj.add(this.eyeLight);
    this.animKey = '';
  }
  die() {
    super.die();
    if (this.R) { this.dying = 1.1; this.R.shot('Death_C_Skeletons', { dur: 0.9, fade: 0.05 }); }
  }
  animateRig(dt, speed) {
    const R = this.R, st = this.state;
    if (st !== this.animKey) {
      this.animKey = st;
      if (st === 'wind') R.shot('1H_Melee_Attack_Chop', { dur: 1.25, fade: 0.1 });
      else if (st === 'counter') R.shot('Block_Hit', { dur: 0.35, fade: 0.05 });
      else if (st === 'stagger') R.shot('Hit_B', { dur: 0.55, fade: 0.05 });
      else if (st === 'swing') { /* continue chop */ }
      else R.stopShot(0.25);
    }
    R.locomoteDir(dt, this.vel.x, this.vel.z, this.yaw, { idle: 'Idle_Combat', walk: 'Walking_D_Skeletons', run: 'Running_C' });
    const guardUp = this.guard && (st === 'approach' || st === 'idle');
    this.guardW = damp(this.guardW || 0, guardUp && this.distToPlayer() < 6 ? 1 : 0, 8, dt);
    R.overlay('Blocking@up', this.guardW);
    // the shield glints for a moment when the guard drops: the cue to strike
    const open = this.guardOpen;
    if (open && !this.wasOpen) this.glint = 0.35;
    this.wasOpen = open;
    if (this.shield && (this.glint > 0 || this.glintOn) && !(this.flashT > 0)) {
      this.glint = Math.max(0, (this.glint || 0) - dt);
      const k = this.glint / 0.35;
      this.shield.traverse((c) => {
        const m = c.isMesh && c.material; if (!m || !m.emissive) return;
        if (m.userData.e0 === undefined) { m.userData.e0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity; } // shared with the hit flash
        if (k > 0) { m.emissive.setRGB(1, 0.8, 0.3); m.emissiveIntensity = k * 1.6; } else { m.emissive.copy(m.userData.e0); m.emissiveIntensity = m.userData.ei0; }
      });
      this.glintOn = k > 0;
    }
    R.update(dt);
    this.eyeLight.intensity = 1.2 + Math.sin(this.t * 7) * 0.3;
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  // the moments a frontal blow gets through: after its own blow was parried or missed, or while staggered
  get guardOpen() { return this.alive && (this.dazeT > 0 || !this.guard || ['recover', 'hurt', 'stagger'].includes(this.state)); }
  hurt(dmg, info) {
    if (!this.alive) return false;
    if (info && info.dir && !['spin', 'thrust', 'volo', 'plunge'].includes(info.kind) && !this.guardOpen) {
      // frontal block
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      if (-(info.dir.x * fx + info.dir.z * fz) > 0.3) {
        this.blockFlash = 0.2; this.setState('counter');
        const g = this.game, did = (g.save.flags && g.save.flags.did) || {};
        if (!did.spin) { const K = g.tipKeys(); g.ui.tip('blocked', `<b>Parato!</b> Il cavaliere si difende da davanti: giragli attorno, oppure tieni premuto ${K.atk} e rilascia per il fendente rotante.`); }
        return 'blocked';
      }
    }
    const r = super.hurt(dmg, info);
    if (r && this.alive) this.setState('stagger');
    return r;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, d = this.distToPlayer(), H = this.H;
    let speed = 0;
    switch (this.state) {
      case 'idle':
        this.guard = true;
        if (this.st > 2) { this.st = 0; this.wander = Math.random() * 6.28; }
        if (this.wander !== undefined) { this.yaw = dampAngle(this.yaw, this.wander, 3, dt); speed = 1.2; this.vel.x = Math.sin(this.yaw) * speed; this.vel.z = Math.cos(this.yaw) * speed; }
        if (Math.hypot(this.home.x - this.pos.x, this.home.z - this.pos.z) > 6) this.wander = Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z);
        if (d < this.aggro) this.setState('approach');
        break;
      case 'approach': {
        this.guard = true;
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 5, dt);
        const want = d > 2.3 ? 2.8 : d < 1.6 ? -1.5 : 0;
        // circle strafe
        const side = Math.sin(this.t * 0.7) > 0 ? 1 : -1;
        const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
        this.vel.x = fx * want + fz * side * 1.1; this.vel.z = fz * want - fx * side * 1.1;
        speed = Math.hypot(this.vel.x, this.vel.z);
        if (d < 2.7 && this.st > 0.8) this.setState('wind');
        if (d > this.aggro * 1.6) this.setState('idle');
        break;
      }
      case 'wind':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 8, dt);
        if (this.st > 0.65) { this.setState('swing'); g.audio.play('swingBig', { pitch: 0.6 }); this.hit = false; }
        break;
      case 'swing': {
        const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
        this.vel.x = fx * 3; this.vel.z = fz * 3;
        if (!this.hit && this.st > 0.08 && this.st < 0.25 && d < 2.6) {
          const p = this.player; const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
          if ((dx * fx + dz * fz) / Math.max(d, 0.1) > 0.3) { this.hit = true; const r = g.damagePlayer(4, this.pos, { knock: 9 }); if (r === 'blocked') { this.setState('recover'); this.st = -0.3; g.audio.play('hitMetal'); } }
        }
        if (this.st > 0.4) this.setState('recover');
        break;
      }
      case 'recover': this.guard = false; if (this.st > 1.0) { this.guard = true; this.setState('approach'); } break;
      case 'counter': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 8, dt); if (this.st > 0.35) this.setState(d < 2.8 ? 'wind' : 'approach'); break;
      case 'stagger': this.guard = false; if (this.st > 0.55) { this.guard = true; this.setState('approach'); } break;
    }
    this.move(dt);
    if (this.R) return this.animateRig(dt, speed);
    // animation
    H.locomote(dt, speed, { noArms: true });
    const [R, Lf] = H.arms;
    let rx = -0.4, ry = 0, rel = -0.6, lx = -0.9, lel = -1.2;
    if (this.state === 'wind') { const k = Math.min(1, this.st / 0.5); rx = lerp(-0.4, -2.9, k); rel = -0.8; H.torso.rotation.x = -0.15 * k; }
    else if (this.state === 'swing') { const k = Math.min(1, this.st / 0.18); rx = lerp(-2.9, -0.3, k); rel = -0.2; H.torso.rotation.x = 0.35 * k; }
    else if (this.state === 'recover' || this.state === 'stagger') { rx = -0.2; lx = -0.2; lel = -0.3; H.torso.rotation.x = this.state === 'stagger' ? -0.3 : 0.25; }
    R.sh.rotation.set(rx, ry, 0.1); R.el.rotation.x = rel; R.hand.rotation.x = 0.5;
    Lf.sh.rotation.set(lx, -0.4, -0.1); Lf.el.rotation.x = lel;
    const guardUp = this.guard && this.state !== 'swing' && this.state !== 'wind';
    this.shield.position.set(guardUp ? 0.12 : 0.32, guardUp ? 0.3 : 0.15, guardUp ? 0.4 : 0.2);
    this.shield.rotation.y = guardUp ? 0 : 1.2;
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}

// ---------------------------------------------------------------- BAT
export class Bat extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 1, radius: 0.5, height: 0.6, aggro: 15, drops: [['gem', 0.4], ['arrows', 0.25], ['heart', 0.2]], ...o });
    this.bestiaryId = 'pipistrello';
    this.flying = true; this.flyH = o.flyH ?? 3.2;
    this.deathColor = '#6040a0';
    const fur = mat('#3b2a40', { r: 0.95, rim: 0.5 }), furL = mat('#5a4458', { r: 0.95 }), skin = mat('#2a1724', { r: 0.6 }), pink = mat('#a06070', { r: 0.6 });
    const memb = mat('#3a1e34', { r: 0.7, side: THREE.DoubleSide, e: '#3a0818', ei: 0.35 });
    const B = new THREE.Group(); this.obj.add(B); this.batBody = B;
    const torso = sphere(0.24, fur, 0, 0, -0.02); torso.scale.set(0.95, 0.85, 1.25); B.add(torso);
    const belly = sphere(0.18, furL, 0, -0.06, 0.04); belly.scale.set(0.9, 0.8, 1.2); B.add(belly);
    const ruff = sphere(0.19, furL, 0, 0.04, 0.17); ruff.scale.set(1.2, 0.9, 0.7); B.add(ruff);
    const head = new THREE.Group(); head.position.set(0, 0.08, 0.27); B.add(head); this.batHead = head;
    const hd = sphere(0.15, fur, 0, 0, 0); hd.scale.set(1.05, 0.95, 1); head.add(hd);
    const snout = sphere(0.075, skin, 0, -0.03, 0.12); snout.scale.set(1.1, 0.8, 1); head.add(snout);
    const nose = sphere(0.035, pink, 0, -0.005, 0.18); nose.scale.set(1.4, 0.7, 0.6); head.add(nose);
    for (const s of [-1, 1]) {
      const e = sphere(0.04, mat('#ffcc30', { e: '#ff8a00', ei: 2.6 }), s * 0.07, 0.04, 0.12); head.add(e);
      const pu = sphere(0.018, mat('#100000', { r: 0.2 }), s * 0.075, 0.042, 0.155); pu.scale.set(0.6, 1.4, 0.6); head.add(pu);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 6), fur); ear.position.set(s * 0.09, 0.2, -0.02); ear.rotation.z = -s * 0.32; ear.rotation.x = -0.15; ear.scale.z = 0.5; head.add(ear);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 5), pink); inner.position.set(s * 0.093, 0.19, 0.01); inner.rotation.copy(ear.rotation); inner.scale.z = 0.35; head.add(inner);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.07, 4), mat('#f4efe0', { r: 0.3 })); fang.position.set(s * 0.03, -0.1, 0.15); fang.rotation.x = Math.PI; head.add(fang);
      // little clawed feet tucked under
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.16, 4), skin); leg.position.set(s * 0.08, -0.2, -0.18); leg.rotation.x = 0.7; B.add(leg);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 5), skin); tail.position.set(0, -0.04, -0.34); tail.rotation.x = -Math.PI / 2 - 0.3; B.add(tail);
    // articulated wings: arm + hand segments, finger bones and scalloped membrane
    const fan = (pts) => { const v = []; for (let i = 0; i < pts.length - 1; i++) v.push(0, 0, 0, ...pts[i], ...pts[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    const bone = (grp, ax, az, bx, bz, r) => { const L = Math.hypot(bx - ax, bz - az); const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, L, 5), skin); c.position.set((ax + bx) / 2, 0.005, (az + bz) / 2); c.rotation.z = Math.PI / 2; c.rotation.y = -Math.atan2(bz - az, bx - ax); grp.add(c); };
    this.wings = [];
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(s * 0.17, 0.06, 0.04); B.add(arm);
      arm.add(new THREE.Mesh(fan([[0, 0, -0.42], [s * 0.2, 0, -0.36], [s * 0.42, 0, -0.26], [s * 0.48, 0, 0.06], [0, 0, 0.06]].reverse()), memb));
      bone(arm, 0, 0.04, s * 0.48, 0.06, 0.028);
      const hand = new THREE.Group(); hand.position.set(s * 0.48, 0, 0.06); arm.add(hand);
      const tips = [[s * 0.62, 0.16], [s * 0.6, -0.14], [s * 0.36, -0.4]];
      const outline = [[0, 0, 0.02], [tips[0][0], 0, tips[0][1]], [s * 0.42, 0, 0.0], [tips[1][0], 0, tips[1][1]], [s * 0.34, 0, -0.2], [tips[2][0], 0, tips[2][1]], [s * 0.1, 0, -0.28], [-s * 0.04, 0, -0.32]];
      hand.add(new THREE.Mesh(fan(outline), memb));
      for (const [tx, tz] of tips) bone(hand, 0, 0, tx, tz, 0.016);
      const thumb = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.08, 4), skin); thumb.position.set(0, 0.02, 0.09); thumb.rotation.x = Math.PI / 2; hand.add(thumb);
      this.wings.push({ arm, hand, s });
    }
    this.obj.traverse((c) => { if (c.isMesh) c.castShadow = true; });
    bakeStatic(head); for (const w of this.wings) bakeStatic(w.hand); bakeStatic(B, [head, ...this.wings.map((w) => w.arm)]);
    this.circleA = Math.random() * 6.28;
    this.pos.y += this.flyH;
    this.init();
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, p = this.player, d = this.distToPlayer();
    this.flapPh = (this.flapPh || 0) + dt * (this.state === 'swoop' ? (this.st < 0.3 ? 26 : 8) : this.state === 'retreat' ? 22 : 15);
    const flap = Math.sin(this.flapPh), lag = Math.sin(this.flapPh - 0.9);
    const glide = this.state === 'swoop' && this.st > 0.3;
    for (const { arm, hand, s } of this.wings) {
      arm.rotation.z = s * (glide ? 0.15 : flap * 0.75 + 0.1);
      hand.rotation.z = s * (glide ? 0.05 : lag * 0.6 + 0.15);
      hand.rotation.y = s * (glide ? 0 : Math.max(0, -flap) * 0.5);
    }
    this.batBody.position.y = -flap * 0.06;
    this.batBody.rotation.x = glide ? 0.45 : 0.15 - flap * 0.08;
    this.batHead.rotation.y = Math.sin(this.t * 2.3) * 0.25;
    if (Math.random() < dt * 2) g.audio.play('flap', { vol: Math.max(0, 1 - d / 15) });
    switch (this.state) {
      case 'idle': {
        this.circleA += dt * 0.8;
        const tx = this.home.x + Math.cos(this.circleA) * 3, tz = this.home.z + Math.sin(this.circleA) * 3;
        this.vel.x = (tx - this.pos.x) * 1.5; this.vel.z = (tz - this.pos.z) * 1.5; this.flyH = 3.2;
        if (d < this.aggro) this.setState('circle');
        break;
      }
      case 'circle': {
        this.circleA += dt * 1.3;
        const tx = p.pos.x + Math.cos(this.circleA) * 5, tz = p.pos.z + Math.sin(this.circleA) * 5;
        this.vel.x = (tx - this.pos.x) * 2; this.vel.z = (tz - this.pos.z) * 2; this.flyH = 3.2;
        if (this.st > 2 + Math.random() * 2) this.setState('swoop');
        if (d > this.aggro * 1.8) this.setState('idle');
        break;
      }
      case 'swoop': {
        const a = this.angleToPlayer(); const sp = this.st < 0.3 ? 2 : 9;
        this.vel.x = Math.sin(a) * sp; this.vel.z = Math.cos(a) * sp; this.flyH = this.st < 0.3 ? 3.6 : 1.0;
        if (this.st > 0.3) { const dy = Math.abs(p.pos.y + 1.1 - this.pos.y); if (d < 0.9 && dy < 1) { const r = g.damagePlayer(2, this.pos, { knock: 5 }); this.setState('retreat'); if (r === 'blocked') this.hurt(1, { dir: new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a)), kind: 'shield' }); } }
        if (this.st > 1.6) this.setState('retreat');
        break;
      }
      case 'retreat': this.flyH = 3.4; this.vel.x *= 0.98; this.vel.z *= 0.98; if (this.st > 1) this.setState('circle'); break;
    }
    this.move(dt);
    this.yaw = Math.atan2(this.vel.x, this.vel.z);
    this.obj.position.copy(this.pos); this.obj.position.y += Math.sin(this.t * 3) * 0.12; this.obj.rotation.y = dampAngle(this.obj.rotation.y, this.yaw, 8, dt);
  }
}

// ---------------------------------------------------------------- STONE EYE TURRET
export class Turret extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.9, height: 2.4, aggro: 24, drops: [['arrows', 0.5], ['heart', 0.5]], ...o });
    this.bestiaryId = 'occhio';
    this.deathColor = '#ff8040'; this.noFling = true;
    const st = mat('#6a6872', { r: 0.9 });
    this.obj.add(mesh(new THREE.CylinderGeometry(0.8, 1, 1.4, 8), st, 0, 0.7, 0));
    this.head = new THREE.Group(); this.head.position.y = 1.75; this.obj.add(this.head);
    this.head.add(mesh(new THREE.SphereGeometry(0.62, 12, 10), st));
    this.eye = sphere(0.36, mat('#fff4d0', { e: '#ff6020', ei: 0.4 }), 0, 0, 0.38); this.head.add(this.eye);
    this.pupil = sphere(0.16, mat('#200000', { e: '#ff2000', ei: 1.5 }), 0, 0, 0.62); this.head.add(this.pupil);
    this.lid = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), st); this.lid.rotation.x = Math.PI / 2; this.head.add(this.lid);
    this.open = 0; this.cool = 1 + Math.random() * 2;
    this.init();
    this.collider = game.level.collision.addCircle(x, z, 0.95, this.pos.y - 1, this.pos.y + 2.4, { dynamic: true, owner: this });
    this.aimY = 1.75;
  }
  hurt(dmg, info) {
    if (this.open < 0.5 && info && info.kind !== 'reflect') return 'blocked';
    const r = super.hurt(dmg, info);
    if (!this.alive) this.collider.enabled = false;
    return r;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, d = this.distToPlayer();
    this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 3, dt);
    this.head.rotation.y = 0; this.obj.rotation.y = this.yaw;
    const active = d < this.aggro && (!g.level.roomOf || g.level.roomOf(this.pos) === g.level.roomOf(g.player.pos));
    if (active) {
      this.cool -= dt;
      if (this.cool < 1.1) this.open = damp(this.open, 1, 8, dt);
      if (this.cool <= 0) {
        this.cool = 2.8 + Math.random();
        const from = new THREE.Vector3(this.pos.x + Math.sin(this.yaw) * 0.9, this.pos.y + 1.75, this.pos.z + Math.cos(this.yaw) * 0.9);
        const to = new THREE.Vector3(g.player.pos.x, g.player.pos.y + 1.0, g.player.pos.z);
        g.spawnFireball(from, to.sub(from).normalize(), this);
      }
      if (this.cool > 2.2) this.open = damp(this.open, 0, 4, dt);
    } else this.open = damp(this.open, 0, 4, dt);
    this.lid.rotation.x = Math.PI / 2 - this.open * 1.4;
    this.pupil.scale.setScalar(0.6 + this.open * 0.6);
    this.obj.position.copy(this.pos);
  }
}

// ---------------------------------------------------------------- BOSS: Morvath
export class Boss extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 14, radius: 2.3, height: 3.2, aggro: 60, drops: [], ...o });
    this.bestiaryId = 'morvath';
    this.deathColor = '#c050ff';
    this.arena = o.arena; // {minX,maxX,minZ,maxZ}
    const shellM = new THREE.MeshStandardMaterial({ color: '#3a2440', roughness: 0.35, metalness: 0.25 });
    const barkM = new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 0.9 });
    this.root = new THREE.Group(); this.obj.add(this.root);
    this.bodyG = new THREE.Group(); this.bodyG.position.y = 1.6; this.root.add(this.bodyG);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(2.2, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), shellM); shell.scale.set(1, 0.75, 1.3); shell.castShadow = true; this.bodyG.add(shell);
    // shell ridges
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.0 - i * 0.05, 0.08, 6, 30, Math.PI), new THREE.MeshStandardMaterial({ color: '#5a3a60', roughness: 0.4, metalness: 0.3 })); r.rotation.y = Math.PI / 2; r.position.z = -1.6 + i * 0.8; r.scale.set(1, 0.75 * (1 - Math.abs(i - 2) * 0.12), 1); this.bodyG.add(r); }
    // thorns / brambles on shell
    const rnd = mulberry32(5);
    for (let i = 0; i < 40; i++) {
      const a = rnd() * Math.PI * 2, b = rnd() * 1.2; const v = new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b));
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6 + rnd() * 0.5, 5), barkM);
      c.position.set(v.x * 2.15, v.y * 1.6, v.z * 2.8); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); c.castShadow = true; this.bodyG.add(c);
    }
    // glowing pustules and moss on the shell
    const glowM = new THREE.MeshStandardMaterial({ color: '#ffc0e0', emissive: '#ff2f86', emissiveIntensity: 1.5, roughness: 0.25 }); glowM.name = 'bossGlow';
    const mossM = new THREE.MeshStandardMaterial({ color: '#3e5a26', roughness: 1 });
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, b = 0.25 + rnd() * 1.05; const v = new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b));
      const glow = i < 12; const r = glow ? 0.12 + rnd() * 0.12 : 0.35 + rnd() * 0.3;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 9), glow ? glowM : mossM); m.position.set(v.x * 2.18, v.y * 1.63, v.z * 2.83); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); m.scale.set(1, glow ? 0.7 : 0.25, 1); this.bodyG.add(m);
    }
    // underbelly
    const belly = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.25), new THREE.MeshStandardMaterial({ color: '#2a1a20', roughness: 0.8 })); belly.scale.set(1, 0.5, 1.25); this.bodyG.add(belly);
    this.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ color: '#ff3050', emissive: '#ff1040', emissiveIntensity: 1.2, roughness: 0.2 }));
    this.core.position.y = -0.7; this.core.scale.set(1, 0.7, 1); this.bodyG.add(this.core);
    // head
    this.headG = new THREE.Group(); this.headG.position.set(0, 0.3, 2.6); this.bodyG.add(this.headG);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), shellM); head.scale.set(1.1, 0.8, 1); head.castShadow = true; this.headG.add(head);
    this.eye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffe080', emissive: '#ffa020', emissiveIntensity: 2.0, roughness: 0.2 }));
    this.eye.position.set(0, 0.15, 0.78); this.headG.add(this.eye);
    this.pupil = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: '#100000' })); this.pupil.position.set(0, 0.15, 1.12); this.pupil.scale.set(0.5, 1.4, 0.5); this.headG.add(this.pupil);
    this.lid = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), shellM); this.lid.position.copy(this.eye.position); this.lid.rotation.x = Math.PI / 2; this.headG.add(this.lid);
    // mandibles
    this.mand = [];
    for (const s of [-1, 1]) { const m = new THREE.Group(); m.position.set(s * 0.6, -0.35, 0.8); const p = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 6), new THREE.MeshStandardMaterial({ color: '#d8c8a8', roughness: 0.5 })); p.rotation.x = Math.PI / 2; p.position.z = 0.55; p.rotation.z = s * 0.3; m.add(p); this.headG.add(m); this.mand.push(m); }
    // horns
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 7), barkM); h.position.set(s * 0.7, 0.9, 0.1); h.rotation.set(-0.5, 0, -s * 0.5); this.headG.add(h); }
    // legs
    this.legsArr = [];
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? -1 : 1; const k = i % 3;
      const hip = new THREE.Group(); hip.position.set(s * 1.7, -0.3, -1.2 + k * 1.2); this.bodyG.add(hip);
      hip.add(sphere(0.34, barkM, 0, 0, 0)); const up = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.6, 8), barkM); up.position.set(s * 0.6, 0.3, 0); up.rotation.z = s * 1.0; up.castShadow = true; hip.add(up);
      const knee = new THREE.Group(); knee.position.set(s * 1.25, 0.7, 0); hip.add(knee);
      knee.add(sphere(0.27, barkM, 0, 0, 0)); for (let q = 0; q < 2; q++) { const th = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 5), barkM); th.position.set(s * 0.12, 0.12 - q * 0.6, 0); th.rotation.z = -s * 1.1; knee.add(th); } const claw = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 6), mat('#d8c8a8', { r: 0.45 })); claw.position.set(0, -2.0, 0); claw.rotation.x = Math.PI; knee.add(claw); const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.0, 8), barkM); lo.position.set(s * 0.25, -0.9, 0); lo.rotation.z = -s * 0.25; lo.castShadow = true; knee.add(lo);
      this.legsArr.push({ hip, s, k });
    }
    bakeStatic(this.bodyG, [this.headG, this.core, ...this.legsArr.map((l) => l.hip)]);
    this.init();
    this.glowMats = this.mats.filter((m) => m.name === 'bossGlow');
    this.core.material = this.core.material; // keep emissive
    this.phase = 1; this.eyeOpen = 0; this.stunHits = 0; this.atkCount = 0;
    this.shock = null; this.spikes = [];
    this.setState('intro');
    this.targetable = true;
    this.aimY = 2.0;
  }
  get eyeWorld() { const v = new THREE.Vector3(); this.eye.getWorldPosition(v); return v; }
  hurt(dmg, info) {
    const g = this.game;
    if (!this.alive || this.state === 'intro') return false;
    if (info && info.kind === 'arrow') {
      if (this.eyeOpen > 0.5 && this.state !== 'stunned') { this.flashT = 0.2; g.audio.play('roar'); this.startStun(); return true; }
      return 'blocked';
    }
    if (this.state === 'stunned') {
      if (this.invuln > 0) return false;
      this.hp -= dmg; this.flashT = 0.15; this.invuln = 0.2; this.stunHits++;
      g.ui.bossBar(this.hp / this.maxHp);
      g.particles.emit({ x: this.pos.x, y: this.pos.y + 1, z: this.pos.z, count: 20, velSpread: 4, color: '#ff4060', color2: '#400010', size: 0.4, size1: 0, life: 0.6 });
      if (this.hp <= 0) { this.die(); return true; }
      if (this.hp <= this.maxHp / 2 && this.phase === 1) this.phase = 2;
      if (this.stunHits >= 5) this.recover();
      return true;
    }
    return 'blocked';
  }
  startStun() { this.setState('stunned'); this.stunHits = 0; this.vel.set(0, 0, 0); this.game.camRig.shake(0.4, 0.4); this.game.audio.play('stomp'); }
  recover() { this.setState('rise'); this.game.audio.play('roar'); }
  die() {
    const g = this.game;
    this.alive = false; this.setState('dying');
    if (g.player.lockTarget === this) g.player.setLock(null);
    g.onBossDefeated && g.onBossDefeated(this);
  }
  update(dt) {
    this.t += dt; this.st += dt; this.invuln -= dt;
    const g = this.game, p = this.player, d = this.distToPlayer();
    if (this.flashT > 0) { this.flashT -= dt; for (const m of this.mats) if (m.emissive && m !== this.core.material && m !== this.eye.material) { if (m.userData.e0 === undefined) m.userData.e0 = m.emissive.clone(); m.emissive.copy(this.flashT > 0 ? new THREE.Color(0.8, 0.8, 0.8) : m.userData.e0); } }
    let walk = 0; let targetEye = 0; let rear = 0; let flip = 0;
    switch (this.state) {
      case 'intro': walk = 0; if (this.st > 0.1 && !this.roared) { this.roared = true; } break;
      case 'idle': {
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 2.5, dt);
        const sp = this.phase === 2 ? 3.6 : 2.6;
        if (d > 5) { this.vel.x = Math.sin(this.yaw) * sp; this.vel.z = Math.cos(this.yaw) * sp; walk = sp; }
        if (this.st > (this.phase === 2 ? 1.3 : 2.0)) this.chooseAttack(d);
        break;
      }
      case 'prepCharge': {
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 4, dt);
        rear = Math.min(1, this.st / 0.4); targetEye = 1;
        if (this.st > 1.35) { this.setState('charge'); g.audio.play('roar'); this.chargeDir = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
        break;
      }
      case 'charge': {
        const sp = this.phase === 2 ? 17 : 14;
        this.vel.x = this.chargeDir.x * sp; this.vel.z = this.chargeDir.z * sp; walk = sp;
        targetEye = 0.3;
        this.touchPlayer(6, 12);
        const a = this.arena;
        if (a && (this.pos.x < a.minX + this.radius + 0.3 || this.pos.x > a.maxX - this.radius - 0.3 || this.pos.z < a.minZ + this.radius + 0.3 || this.pos.z > a.maxZ - this.radius - 0.3) || this.st > 2.2) {
          this.vel.set(-this.chargeDir.x * 4, 0, -this.chargeDir.z * 4);
          g.camRig.shake(0.6, 0.5); g.audio.play('stomp'); g.particles.dust(this.pos.x + this.chargeDir.x * 2, this.pos.y + 0.3, this.pos.z + this.chargeDir.z * 2, 20, '#8a7a6a');
          // debris falls
          for (let i = 0; i < (this.phase === 2 ? 4 : 2); i++) this.spawnSpike(p.pos.x + (Math.random() - 0.5) * 8, p.pos.z + (Math.random() - 0.5) * 8);
          this.setState('dazed');
        }
        break;
      }
      case 'dazed': targetEye = 0; if (this.st > 1.2) this.setState('idle'); break;
      case 'prepStomp': rear = Math.min(1, this.st / 0.5) * 1.3; if (this.st > 0.7) { this.setState('stomp'); } break;
      case 'stomp': {
        rear = Math.max(0, 1.3 - this.st * 8);
        if (!this.stomped && this.st > 0.12) {
          this.stomped = true; g.audio.play('stomp'); g.audio.play('shock'); g.camRig.shake(0.5, 0.4);
          this.shock = { r: 0.5, x: this.pos.x, z: this.pos.z, hit: false, t: 0 };
          this.shockMesh.visible = true;
        }
        if (this.st > 0.9) { this.stomped = false; this.setState('idle'); }
        break;
      }
      case 'thorns': {
        rear = 0.3; targetEye = 0.4;
        if (this.st > 0.2 && !this.spawnedThorns) { this.spawnedThorns = true; g.audio.play('roar'); for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, r = i === 0 ? 0 : 2 + Math.random() * 4; this.spawnSpike(p.pos.x + Math.cos(a) * r, p.pos.z + Math.sin(a) * r, i * 0.15); } }
        if (this.st > 1.4) { this.spawnedThorns = false; this.setState('idle'); }
        break;
      }
      case 'summon': {
        rear = 0.5;
        if (this.st > 0.4 && !this.summoned) {
          this.summoned = true; g.audio.play('roar');
          const alive = g.level.entities.filter((e) => e instanceof Slime && e.alive).length;
          for (let i = 0; i < Math.min(2, 3 - alive); i++) { const a = this.yaw + (i ? 1 : -1) * 1.2; const s = new Slime(g, this.pos.x + Math.sin(a) * 4, this.pos.z + Math.cos(a) * 4, { color: '#a050e0', core: '#401060', drops: [['heart', 0.5], ['arrows', 0.5]] }); s.setState('chase'); g.addEntity(s); g.particles.magic(s.pos.x, s.pos.y + 0.5, s.pos.z, '#c080ff', 20); }
        }
        if (this.st > 1.2) { this.summoned = false; this.setState('idle'); }
        break;
      }
      case 'stunned': {
        flip = Math.min(1, this.st / 0.35); targetEye = 0;
        this.core.material.emissiveIntensity = 2 + Math.sin(this.t * 10) * 1;
        if (this.st > 5.5) this.recover();
        break;
      }
      case 'rise': {
        flip = Math.max(0, 1 - this.st / 0.5);
        if (this.st > 0.5 && !this.stomped) { this.stomped = true; g.audio.play('stomp'); g.camRig.shake(0.5, 0.4); this.shock = { r: 0.5, x: this.pos.x, z: this.pos.z, hit: false, t: 0 }; this.shockMesh.visible = true; }
        if (this.st > 1.1) { this.stomped = false; this.setState('idle'); this.core.material.emissiveIntensity = 1.2; }
        break;
      }
      case 'dying': {
        flip = 0.4; this.root.position.x = (Math.random() - 0.5) * 0.3;
        if (Math.random() < dt * 8) { const v = this.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3, (Math.random() - 0.5) * 4)); g.particles.death(v.x, v.y, v.z, '#ff60a0'); g.audio.play('explode', { vol: 0.5 }); }
        this.obj.scale.setScalar(Math.max(0.01, 1 - Math.max(0, this.st - 2.2) / 0.6));
        if (this.st > 2.8 && !this.remove) { this.remove = true; g.particles.ring(this.pos.x, this.pos.y + 1, this.pos.z, '#ffffff', 6, 80); g.particles.magic(this.pos.x, this.pos.y + 1.5, this.pos.z, '#ffd0ff', 80); g.audio.play('explode'); g.onBossGone && g.onBossGone(this); }
        break;
      }
    }
    // shockwave
    if (this.shock) {
      const s = this.shock; s.t += dt; s.r += dt * 11;
      this.shockMesh.position.set(s.x, this.pos.y + 0.15, s.z); this.shockMesh.scale.setScalar(s.r); this.shockMesh.material.opacity = Math.max(0, 1 - s.r / 16);
      const pd = Math.hypot(p.pos.x - s.x, p.pos.z - s.z);
      if (!s.hit && Math.abs(pd - s.r) < 0.7 && p.onGround) { s.hit = true; g.damagePlayer(4, new THREE.Vector3(s.x, 0, s.z), { knock: 10, blockable: false }); }
      if (s.r > 16) { this.shock = null; this.shockMesh.visible = false; }
    }
    // spikes
    for (const sp of this.spikes) {
      sp.t += dt;
      if (sp.t < sp.delay) { sp.mark.visible = false; continue; }
      const tt = sp.t - sp.delay;
      sp.mark.visible = tt < 0.9; sp.mark.material.opacity = 0.3 + Math.sin(tt * 20) * 0.2;
      if (tt > 0.9 && !sp.up) { sp.up = true; this.game.audio.play('spike', { vol: 0.6 }); sp.mesh.visible = true; if (Math.hypot(p.pos.x - sp.x, p.pos.z - sp.z) < 1.2) g.damagePlayer(4, new THREE.Vector3(sp.x, 0, sp.z), { knock: 8, blockable: false }); }
      if (sp.up) { const k = Math.min(1, (tt - 0.9) / 0.1) * Math.max(0, Math.min(1, (2.0 - tt) / 0.3)); sp.mesh.scale.set(1, Math.max(0.01, k), 1); }
      if (tt > 2.0) { sp.done = true; sp.mesh.parent.remove(sp.mesh); sp.mark.parent.remove(sp.mark); }
    }
    this.spikes = this.spikes.filter((s) => !s.done);
    if (this.state !== 'stunned' && this.state !== 'dying' && this.state !== 'charge' && this.state !== 'intro') this.touchPlayer(4, 9);
    if (this.state !== 'dying') this.move(dt);
    // keep inside arena
    if (this.arena) { const a = this.arena; this.pos.x = clamp(this.pos.x, a.minX + this.radius, a.maxX - this.radius); this.pos.z = clamp(this.pos.z, a.minZ + this.radius, a.maxZ - this.radius); }
    // animation
    this.eyeOpen = damp(this.eyeOpen, targetEye, 8, dt);
    this.lid.rotation.x = Math.PI / 2 - this.eyeOpen * 1.6;
    this.rearV = damp(this.rearV || 0, rear, 8, dt);
    this.flipV = damp(this.flipV || 0, flip, 10, dt);
    this.bodyG.rotation.x = -this.rearV * 0.35;
    this.bodyG.rotation.z = this.flipV * Math.PI * 0.9;
    this.bodyG.position.y = 1.6 + this.rearV * 0.6 + this.flipV * 0.6;
    this.headG.rotation.x = Math.sin(this.t * 2) * 0.05 - this.rearV * 0.2;
    for (const m of this.mand) m.rotation.y = (m.position.x > 0 ? -1 : 1) * (0.2 + Math.sin(this.t * (this.state === 'charge' ? 20 : 4)) * 0.2);
    for (const gm of this.glowMats) { gm.emissiveIntensity = 1.2 + Math.sin(this.t * (this.phase === 2 ? 6 : 2.5)) * 0.8; if (this.phase === 2) gm.emissive.setRGB(1, 0.25, 0.12); }
    this.gait = (this.gait || 0) + dt * (2 + walk * 1.5);
    for (const L of this.legsArr) {
      const ph = this.gait + L.k * 2.1 + (L.s > 0 ? Math.PI : 0);
      L.hip.rotation.y = Math.sin(ph) * 0.35 * Math.min(1, walk / 2 + 0.1);
      L.hip.rotation.z = L.s * (Math.max(0, Math.cos(ph)) * 0.25 * Math.min(1, walk / 2)) + (this.flipV * L.s * 0.8 * Math.sin(this.t * 14 + L.k));
    }
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  chooseAttack(d) {
    this.atkCount++;
    const ph2 = this.phase === 2;
    const r = Math.random();
    if (ph2 && this.atkCount % 4 === 0) { this.setState('summon'); return; }
    if (d < 6 && r < 0.6) { this.setState('prepStomp'); return; }
    if (ph2 && r < 0.45) { this.setState('thorns'); return; }
    this.setState('prepCharge');
  }
  spawnSpike(x, z, delay = 0) {
    const g = this.game;
    const mark = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.1, 24), new THREE.MeshBasicMaterial({ color: '#ff3050', transparent: true, opacity: 0.4, depthWrite: false }));
    mark.rotation.x = -Math.PI / 2; mark.position.set(x, this.pos.y + 0.06, z); g.level.scene.add(mark);
    const sp = new THREE.Group();
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.8 + Math.random() * 0.6, 5), new THREE.MeshStandardMaterial({ color: '#5a3a2a', roughness: 0.8 })); c.geometry.translate(0, 0.9, 0); c.position.set(Math.cos(i * 1.25) * 0.45 * (i ? 1 : 0), 0, Math.sin(i * 1.25) * 0.45 * (i ? 1 : 0)); c.rotation.z = (i ? 0.25 : 0) * Math.cos(i * 1.25); c.rotation.x = (i ? 0.25 : 0) * Math.sin(i * 1.25); c.castShadow = true; sp.add(c); }
    sp.position.set(x, this.pos.y, z); sp.visible = false; sp.scale.set(1, 0.01, 1); g.level.scene.add(sp);
    this.spikes.push({ x, z, t: 0, delay, mark, mesh: sp, up: false });
  }
  buildShock(scene) {
    this.shockMesh = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#ffb080', transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.shockMesh.rotation.x = -Math.PI / 2; this.shockMesh.visible = false; scene.add(this.shockMesh);
  }
}

// ---------------------------------------------------------------- NIGHT SKELETON ("Ossuto")
// Crawls out of the ground in the open fields after dark, crumbles back at dawn or when left behind.
export class NightSkeleton extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.5, height: 1.7, aggro: 30, drops: [['gem5', 0.35], ['gem', 0.4], ['heart', 0.25]], ...o });
    this.bestiaryId = o.bestiaryId || 'scheletro';
    this.deathColor = o.deathColor || '#c8d8ff'; this.nightSkeleton = true;
    const eye = o.eye || '#7fd8ff';
    const R = this.R = new Rig(o.model || 'Skeleton_Minion', { scale: 0.82, eyeGlow: eye });
    this.obj.add(R.root);
    this.axe = prop(o.weapon || 'Skeleton_Axe'); if (this.axe) R.attach('handslot.r', this.axe);
    R.locoSpeeds = { walk: 1.5, run: 4.2 };
    this.eyeLight = new VLight(eye, 0, 3.5); this.eyeLight.position.set(0, 1.6, 0.25); this.obj.add(this.eyeLight);
    this.yaw = this.angleToPlayer();
    this.targetable = false; this.state = 'rise'; this.animKey = '';
    R.shot('Spawn_Ground_Skeletons', { dur: 1.9, fade: 0 });
    this.speedMul = 0.9 + Math.random() * 0.25;
    this.init();
    game.particles.emit({ x, y: this.pos.y + 0.1, z, count: 22, velSpread: 1.6, vy: 2.2, color: '#5a4a3a', color2: '#2a2018', alpha: 0.9, alpha2: 0, size: 0.22, size1: 0.45, life: 1.2, drag: 2, additive: false });
    game.audio.play('stomp', { vol: 0.35, pitch: 1.6 });
  }
  crumble() { if (this.state !== 'sink' && this.alive) { this.setState('sink'); this.targetable = false; if (this.player.lockTarget === this) this.player.setLock(null); this.R.shot('Death_C_Skeletons', { dur: 1.1, fade: 0.1 }); } }
  die() {
    super.die();
    const S = this.game.save; S.flags.bones = (S.flags.bones || 0) + 1;
    this.dying = 1.1; this.R.shot('Death_C_Skeletons', { dur: 0.9, fade: 0.05 });
    this.game.audio.play('hitMetal', { pitch: 0.6, vol: 0.5 });
  }
  hurt(dmg, info) {
    if (!this.alive || !this.targetable) return false;
    const r = super.hurt(dmg, info);
    if (r && this.alive) { this.setState('stagger'); this.game.audio.play('hitMetal', { pitch: 1.4, vol: 0.4 }); }
    return r;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, d = this.distToPlayer();
    let speed = 0;
    switch (this.state) {
      case 'rise':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 2, dt);
        if (Math.random() < dt * 14) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5), y: this.pos.y + 0.05, z: this.pos.z + (Math.random() - 0.5), count: 1, velSpread: 0.6, vy: 1, color: '#4a3c2e', alpha: 0.8, alpha2: 0, size: 0.18, size1: 0.3, life: 0.8, drag: 2, additive: false });
        if (this.st > 1.9) { this.targetable = true; this.setState('chase'); }
        break;
      case 'chase': {
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 4.5, dt);
        const sp = (d > 6 ? 3.4 : 2.4) * this.speedMul;
        if (d > 1.7) { this.vel.x = Math.sin(this.yaw) * sp; this.vel.z = Math.cos(this.yaw) * sp; speed = sp; }
        if (d < 2.3 && this.st > 0.5) this.setState('wind');
        if (d > 42) this.crumble();
        break;
      }
      case 'wind':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 7, dt);
        if (this.st > 0.55) { this.setState('swing'); g.audio.play('swing', { pitch: 0.75 }); this.hit = false; }
        break;
      case 'swing': {
        const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
        this.vel.x = fx * 2.4; this.vel.z = fz * 2.4;
        if (!this.hit && this.st > 0.06 && this.st < 0.22 && d < 2.2) {
          const p = this.player, dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
          if ((dx * fx + dz * fz) / Math.max(d, 0.1) > 0.25) { this.hit = true; const r = g.damagePlayer(2, this.pos, { knock: 7 }); if (r === 'blocked') { this.setState('stagger'); g.audio.play('hitMetal'); } }
        }
        if (this.st > 0.35) this.setState('recover');
        break;
      }
      case 'recover': if (this.st > 0.9) this.setState('chase'); break;
      case 'stagger': if (this.st > 0.5) this.setState('chase'); break;
      case 'sink':
        if (this.st > 0.9) { this.pos.y -= dt * 1.6; if (Math.random() < dt * 10) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.6, z: this.pos.z, count: 1, velSpread: 0.8, vy: 1.2, color: '#c8d8ff', alpha: 0.6, alpha2: 0, size: 0.15, size1: 0.05, life: 0.8, additive: true }); }
        if (this.st > 2.2) { this.alive = false; this.remove = true; }
        break;
    }
    if (this.state !== 'sink') this.move(dt);
    const R = this.R, st = this.state;
    if (st !== this.animKey) {
      this.animKey = st;
      if (st === 'wind') R.shot('1H_Melee_Attack_Chop', { dur: 0.95, fade: 0.1 });
      else if (st === 'stagger') R.shot('Hit_A', { dur: 0.45, fade: 0.05 });
      else if (st === 'chase' || st === 'recover') R.stopShot(0.25);
    }
    R.locomoteDir(dt, this.vel.x, this.vel.z, this.yaw, { idle: 'Idle_Combat', walk: 'Walking_D_Skeletons', run: 'Running_C' });
    R.update(dt);
    this.eyeLight.intensity = this.state === 'rise' ? Math.min(1, this.st) * 1.4 : this.state === 'sink' ? Math.max(0, 1.4 - this.st) : 1.3 + Math.sin(this.t * 6) * 0.3;
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}

// ---------------------------------------------------------------- Scheletro Stregone
// a night skeleton that still remembers a spell: keeps 8-13 m away, backs off when Arin closes in, gathers a violet
// orb on the tip of its staff and throws it. A raised shield sends the orb straight back at it.
const ORB_COL = new THREE.Color(2.2, 0.8, 3.2), orbGeo = new THREE.SphereGeometry(0.2, 12, 10);
export class SkeletonMage extends NightSkeleton {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { model: 'Skeleton_Mage', weapon: 'Skeleton_Staff', eye: '#d590ff', deathColor: '#e2c4ff', bestiaryId: 'stregone', aggro: 34, drops: [['gem5', 0.5], ['arrows', 0.3], ['heart', 0.2]], ...o });
    this.mage = true; this.aimY = 1.15; this.speedMul = 1;
    this.castCd = 1.4 + Math.random() * 0.8; this.side = Math.random() < 0.5 ? 1 : -1; this.sideT = 2 + Math.random() * 2;
    // the orb sits on the staff's far end (measured on the bare staff, which prop() leaves unscaled at the origin)
    this.orb = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: ORB_COL, transparent: true, opacity: 0.95, toneMapped: false }));
    this.orb.visible = false;
    const s = this.axe;
    if (s) {
      const par = s.parent; if (par) par.remove(s);
      s.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(s), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const ax = size.x > size.y && size.x > size.z ? 'x' : size.z > size.y ? 'z' : 'y';
      c[ax] = Math.abs(box.max[ax]) >= Math.abs(box.min[ax]) ? box.max[ax] : box.min[ax];
      this.orb.position.copy(c); s.add(this.orb);
      if (par) par.add(s);
    } else { this.orb.position.set(0.3, 1.9, 0.3); this.obj.add(this.orb); }
    this.orbLight = new VLight('#c070ff', 0, 4); this.orb.add(this.orbLight);
  }
  hurt(dmg, info) {
    if (!this.alive || !this.targetable) return false;
    this.lastKind = info && info.kind;
    return super.hurt(dmg, info);
  }
  die() {
    if (this.lastKind === 'reflect') this.game.save.flags.mageReflect = true;
    this.orb.visible = false; this.orbLight.intensity = 0;
    super.die();
  }
  orbWorld() { return this.orb.getWorldPosition(new THREE.Vector3()); }
  canSee() {
    const g = this.game, p = this.player, C = g.level.collision, a = this.orbWorld();
    return C.raycast(a.x, a.y, a.z, p.pos.x, p.pos.y + 1, p.pos.z, (o) => (o.cam || o.wall) && o.owner !== this) >= 1;
  }
  // a step this way stays on dry, walkable ground
  stepOk(dx, dz) {
    const L = this.game.level, x = this.pos.x + dx * 1.5, z = this.pos.z + dz * 1.5;
    if (L.waterAt && L.waterAt(x, z)) return false;
    if (L.isBlocked && L.isBlocked(x, z, this.pos.y, this.pos.x, this.pos.z)) return false;
    return Math.abs(L.collision.heightAt(x, z, this.pos.y + 0.5) - this.pos.y) < 0.8;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const g = this.game, d = this.distToPlayer(), R = this.R;
    let charge = 0;
    switch (this.state) {
      case 'rise':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 2, dt);
        if (Math.random() < dt * 14) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5), y: this.pos.y + 0.05, z: this.pos.z + (Math.random() - 0.5), count: 1, velSpread: 0.6, vy: 1, color: '#4a3c2e', alpha: 0.8, alpha2: 0, size: 0.18, size1: 0.3, life: 0.8, drag: 2, additive: false });
        if (this.st > 1.9) { this.targetable = true; this.setState('keep'); }
        break;
      case 'keep': {
        const a = this.angleToPlayer(); this.yaw = dampAngle(this.yaw, a, 5, dt);
        const fx = Math.sin(a), fz = Math.cos(a), lx = fz, lz = -fx;
        this.sideT -= dt; if (this.sideT < 0) { this.side = -this.side; this.sideT = 1.8 + Math.random() * 2.2; }
        let vx = 0, vz = 0;
        if (d < 7.5) { const sp = d < 4 ? 3.2 : 2.5; vx = -fx * sp; vz = -fz * sp; }
        else if (d > 13) { vx = fx * 2.8; vz = fz * 2.8; }
        if (d > 5) { vx += lx * this.side * 1.2; vz += lz * this.side * 1.2; }
        const n = Math.hypot(vx, vz);
        if (n > 0.1 && !this.stepOk(vx / n, vz / n)) {
          // something in the way: back off at an angle, else slide sideways, else turn the strafe round
          const bx = vx / n, bz = vz / n, s = this.side, k = Math.SQRT1_2;
          const ways = [[(bx + lx * s) * k, (bz + lz * s) * k], [(bx - lx * s) * k, (bz - lz * s) * k], [lx * s, lz * s], [-lx * s, -lz * s]];
          const w = ways.find(([x, z]) => this.stepOk(x, z)), sp = Math.max(2.4, n);
          if (w) { vx = w[0] * sp; vz = w[1] * sp; if (w === ways[3]) this.side = -s; } else { this.side = -s; vx = 0; vz = 0; }
        }
        this.vel.x = vx; this.vel.z = vz;
        this.castCd -= dt;
        if (d < 2.4 && this.st > 0.4) this.setState('wind');
        else if (this.castCd <= 0 && d < 21 && d > 3.5) { if (this.canSee()) this.setState('cast'); else this.castCd = 0.5; }
        if (d > 44) this.crumble();
        break;
      }
      case 'cast':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt);
        charge = Math.min(1, this.st / 1.0);
        if (rate(0.5, dt)) { const o = this.orbWorld(), a = Math.random() * 6.28, r = 0.7 * (1 - charge) + 0.25; g.particles.emit({ x: o.x + Math.cos(a) * r, y: o.y + (Math.random() - 0.5) * r, z: o.z + Math.sin(a) * r, count: 1, vx: -Math.cos(a) * r * 2, vz: -Math.sin(a) * r * 2, color: '#e0a0ff', color2: '#6020c0', size: 0.14, size1: 0.02, life: 0.4 }); }
        if (this.st > 1.0) { this.setState('shoot'); this.shot = false; }
        break;
      case 'shoot':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt);
        charge = this.shot ? 0 : 1;
        if (!this.shot && this.st > 0.16) {
          this.shot = true;
          const p = this.player, o = this.orbWorld(), lead = 0.25;
          const tgt = new THREE.Vector3(p.pos.x + p.vel.x * lead, p.pos.y + 1.0, p.pos.z + p.vel.z * lead);
          g.spawnFireball(o, tgt.sub(o).normalize(), this, { speed: 9, dmg: 2, color: ORB_COL, trail: '#c080ff', trail2: '#5010a0', pitch: 1.35 });
        }
        if (this.st > 0.75) { this.setState('keep'); this.castCd = 2.4 + Math.random() * 1.6; }
        break;
      case 'wind':
        this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 7, dt);
        if (this.st > 0.5) { this.setState('swing'); g.audio.play('swing', { pitch: 0.85 }); this.hit = false; }
        break;
      case 'swing': {
        const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
        this.vel.x = fx * 1.8; this.vel.z = fz * 1.8;
        if (!this.hit && this.st > 0.06 && this.st < 0.22 && d < 2.3) {
          const p = this.player, dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z;
          if ((dx * fx + dz * fz) / Math.max(d, 0.1) > 0.25) { this.hit = true; const r = g.damagePlayer(1, this.pos, { knock: 10 }); if (r === 'blocked') { this.setState('stagger'); g.audio.play('hitMetal'); } }
        }
        if (this.st > 0.35) this.setState('recover');
        break;
      }
      case 'recover': if (this.st > 0.7) this.setState('keep'); break;
      case 'stagger': if (this.st > 0.55) { this.setState('keep'); this.castCd = Math.max(this.castCd, 1.2); } break;
      case 'sink':
        if (this.st > 0.9) { this.pos.y -= dt * 1.6; if (Math.random() < dt * 10) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.6, z: this.pos.z, count: 1, velSpread: 0.8, vy: 1.2, color: '#e2c4ff', alpha: 0.6, alpha2: 0, size: 0.15, size1: 0.05, life: 0.8, additive: true }); }
        if (this.st > 2.2) { this.alive = false; this.remove = true; }
        break;
    }
    if (this.state !== 'sink') this.move(dt);
    const st = this.state;
    if (st !== this.animKey) {
      this.animKey = st;
      if (st === 'cast') { R.shot('Spellcasting', { dur: 1.05, fade: 0.15 }); g.audio.play('cast', { vol: 0.4, pitch: 0.8 }); }
      else if (st === 'shoot') R.shot('Spellcast_Shoot', { dur: 0.75, fade: 0.08 });
      else if (st === 'wind') R.shot('1H_Melee_Attack_Chop', { dur: 0.9, fade: 0.1 });
      else if (st === 'stagger') R.shot('Hit_A', { dur: 0.45, fade: 0.05 });
      else if (st === 'keep' || st === 'recover') R.stopShot(0.25);
    }
    R.locomoteDir(dt, this.vel.x, this.vel.z, this.yaw, { idle: 'Idle_Combat', walk: 'Walking_D_Skeletons', run: 'Running_C' });
    R.update(dt);
    this.orb.visible = charge > 0.02;
    if (this.orb.visible) this.orb.scale.setScalar(0.3 + charge * 0.9 + Math.sin(this.t * 30) * 0.06 * charge);
    this.orbLight.intensity = charge * 1.6;
    this.eyeLight.intensity = this.state === 'rise' ? Math.min(1, this.st) * 1.4 : this.state === 'sink' ? Math.max(0, 1.4 - this.st) : 1.3 + Math.sin(this.t * 6) * 0.3;
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}
