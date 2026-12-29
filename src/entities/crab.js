// The crabs of the western beach. A Granchio di Marea lies buried with only its eyes out, circles sideways with its claws
// raised and lets nothing through from the front; its snap, caught on the shield, tips it over on its back. The Re Granchio
// is as big as a cart and carries the great lens of the lighthouse: it cannot be tipped, but a parried or missed blow of the
// claw leaves it open for a while.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { mat, sphere } from './character.js';
import { damp, dampAngle, clamp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { greatLens } from '../world/lighthouse.js';
import { bakeJoints } from '../world/bake.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
// one limb: a chain of tapering segments, each bending from the last
export function limb(m, lens, r0, r1) {
  const root = new THREE.Group(); let p = root; const joints = [];
  lens.forEach((L, i) => { const j = new THREE.Group(); if (i) j.position.x = lens[i - 1]; p.add(j); joints.push(j); const a = lerp(r0, r1, i / lens.length), b = lerp(r0, r1, (i + 1) / lens.length);
    const g = new THREE.CylinderGeometry(b, a, L, 12); g.rotateZ(-Math.PI / 2); g.translate(L / 2, 0, 0); j.add(new THREE.Mesh(g, m)); const k = new THREE.Mesh(new THREE.SphereGeometry(a * 1.15, 14, 10), m); j.add(k); p = j; });
  return { root, joints };
}
// a curved, tapering pincer along +z, bending towards -y, with blunt teeth on the inner edge
export function pincer(len, w, bend, m, tooth) {
  const N = 12, M = 12, pos = [], idx = [], g = new THREE.BufferGeometry(), at = (t) => { const a = t * bend; return [-Math.sin(a) * t * len * 0.42 + Math.sin(t * Math.PI) * len * 0.16, Math.sin(Math.min(1.45, t * 1.35)) * len * 0.92, a]; };
  for (let i = 0; i <= N; i++) { const t = i / N, [y, z, a] = at(t), R = w * (1 - Math.pow(t, 1.7)) * (0.86 + 0.32 * Math.sin(t * 2.6)) + 0.002;
    for (let j = 0; j < M; j++) { const q = (j / M) * Math.PI * 2, u = Math.cos(q) * R * 0.72, v = Math.sin(q) * R * (Math.sin(q) < 0 ? 0.72 : 1.12); pos.push(u, y + v * Math.cos(a), z + v * Math.sin(a)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const root = new THREE.Group(); root.add(new THREE.Mesh(g, m));
  for (let i = 0; i < 5; i++) { const t = 0.18 + i * 0.14, [y, z] = at(t), k = w * (0.3 - i * 0.03), c = new THREE.Mesh(new THREE.ConeGeometry(k, k * 1.7, 6), tooth); c.position.set(0, y - w * (1 - Math.pow(t, 1.7)) * 0.74, z); c.rotation.x = Math.PI; root.add(c); }
  return root;
}
function crabModel(o) {
  const body = new THREE.Group(), shellM = mat(o.shell, { r: 0.45 }), under = mat(o.under, { r: 0.7 }), dark = mat('#1a1418', { r: 0.25 });
  // a wide shell, domed above, with a rim of blunt spikes
  const dome = new THREE.Mesh(new THREE.LatheGeometry([V2(0.01, 0.42), V2(0.22, 0.4), V2(0.42, 0.32), V2(0.58, 0.19), V2(0.65, 0.05), V2(0.62, -0.02)].reverse(), 54), shellM); dome.scale.z = 0.76; body.add(dome);
  const belly = new THREE.Mesh(new THREE.LatheGeometry([V2(0.63, 0), V2(0.52, -0.12), V2(0.3, -0.19), V2(0.01, -0.21)].reverse(), 28), under); belly.scale.z = 0.76; body.add(belly);
  // the dome's height and slope at a distance r from the middle
  const PR = [[0, 0.42], [0.22, 0.4], [0.42, 0.32], [0.58, 0.19], [0.65, 0.05]], top = (r) => { for (let i = 1; i < PR.length; i++) if (r <= PR[i][0]) return lerp(PR[i - 1][1], PR[i][1], (r - PR[i - 1][0]) / (PR[i][0] - PR[i - 1][0])); return 0.05; };
  { const P = dome.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), k = 1 + 0.035 * Math.sin(Math.atan2(x, z) * 9) * clamp((r - 0.15) * 3, 0, 1) - 0.05 * Math.exp(-((Math.abs(x) - 0.2) ** 2) * 160) * clamp(r * 3, 0, 1); P.setXYZ(i, x * k, P.getY(i) * k, z * k); } dome.geometry.computeVertexNormals(); }
  for (let i = 0; i < 13; i++) { const a = ((i / 12) * 2 - 1) * 2.0; if (Math.abs(a) < 0.5) continue; const h = new THREE.Group(), c = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 9), shellM); h.position.set(Math.sin(a) * 0.62, 0.07, Math.cos(a) * 0.47); h.rotation.y = a; c.rotation.x = Math.PI / 2 - 0.35; c.position.z = 0.06; h.add(c); body.add(h); }
  const spotM = mat(o.spot, { r: 0.6 }); for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.1 + Math.sqrt(i / 17) * 0.47, b = sphere(0.03 + (i * 7 % 5) * 0.011, spotM, Math.sin(a) * r, top(r) - 0.004, Math.cos(a) * r * 0.76); b.scale.y = 0.55; b.rotation.set(Math.cos(a) * r * 1.3, 0, -Math.sin(a) * r * 1.3); body.add(b); }
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.17, 0.16, 0.44); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.26, 7), shellM); st.position.y = 0.13; e.add(st, sphere(0.075, mat('#fbf6e8', { r: 0.2 }), 0, 0.29, 0), sphere(0.043, dark, 0, 0.3, 0.048)); body.add(e); eyes.push(e); }
  for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.09, 3, 6), under); q.position.set(s * 0.06, -0.02, 0.5); body.add(q); }
  const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = limb(shellM, [0.3, 0.32, 0.26], 0.058, 0.012), h = new THREE.Group(); h.position.set(s * (0.46 - Math.abs(i - 1.4) * 0.05), -0.05, 0.2 - i * 0.17); h.rotation.y = s > 0 ? (i - 1.2) * 0.32 : Math.PI - (i - 1.2) * 0.32; h.add(l.root); body.add(h); legs.push({ ...l, h, s, i, y0: h.rotation.y }); }
  // claws: arm, fist, and a pincer whose upper jaw opens
  const claws = []; for (const s of [-1, 1]) { const k = s > 0 ? 1.15 : 0.9, sh = new THREE.Group(); sh.position.set(s * 0.42, 0.0, 0.34); const arm = limb(shellM, [0.24, 0.2], 0.075, 0.075); arm.root.rotation.y = -Math.PI / 2; sh.add(arm.root);
    const fist = new THREE.Group(); fist.position.x = 0.2; fist.rotation.y = Math.PI / 2; arm.joints[1].add(fist);
    const palm = new THREE.Mesh(new THREE.LatheGeometry([V2(0.001, -0.08), V2(0.07, -0.06), V2(0.13, 0.02), V2(0.185, 0.13), V2(0.19, 0.22), V2(0.15, 0.3), V2(0.08, 0.34), V2(0.001, 0.35)].map((v) => v.multiplyScalar(k)), 20), shellM); palm.rotation.x = Math.PI / 2; palm.scale.set(0.7, 1, 1); fist.add(palm);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.035 * k, 0.075 * k, 7), under); n.position.set(0, (0.15 + Math.sin(i * 1.05) * 0.045) * k, (0.03 + i * 0.075) * k); n.rotation.x = -0.35 + i * 0.12; fist.add(n); }
    const jaw = (up) => { const j = new THREE.Group(); j.position.set(0, up * 0.07 * k, 0.24 * k); const c = pincer(up > 0 ? 0.44 * k : 0.36 * k, (up > 0 ? 0.105 : 0.08) * k, up > 0 ? 1.15 : 0.95, up > 0 ? shellM : under, up > 0 ? under : shellM); if (up < 0) c.rotation.z = Math.PI; j.add(c); fist.add(j); return j; };
    claws.push({ s, sh, joints: arm.joints, up: jaw(1), low: jaw(-1) }); body.add(sh); }
  bakeJoints(body, [...eyes, ...legs.flatMap((l) => [l.h, ...l.joints]), ...claws.flatMap((c) => [c.sh, ...c.joints, c.up, c.low])]); // 127 pieces become about fifty
  return { body, eyes, legs, claws };
}

export class Crab extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.62, height: 0.8, aggro: 7, drops: [['gem', 0.5], ['heart', 0.3], ['arrows', 0.12]], ...o });
    this.bestiaryId = o.id || 'granchio'; this.deathColor = '#ffb090'; this.size = o.size || 1; this.crab = true;
    this.C = crabModel(o.look || { shell: '#d2603a', under: '#eec79c', spot: '#e98a58' }); this.C.body.scale.setScalar(this.size); this.C.body.position.y = 0.42 * this.size; this.obj.add(this.C.body);
    this.dug = 1; this.flip = 0; this.open = 0; this.raise = 0; this.side = Math.random() < 0.5 ? 1 : -1; this.gait = 0; this.targetable = false; this.setState('buried'); this.wait = 1;
    if (o.dress) o.dress(this);
    this.init();
  }
  get guardOpen() { return ['flipped', 'stuck', 'recover', 'hurt'].includes(this.state); }
  facing(dir) { return -(dir.x * Math.sin(this.yaw) + dir.z * Math.cos(this.yaw)) > 0.25; }
  hurt(dmg, info) {
    if (!this.alive || this.state === 'buried' || this.state === 'dig') return false;
    if (info && info.dir && info.kind !== 'spin' && !this.guardOpen && this.facing(info.dir)) { this.raise = 1.3; this.knock.set(info.dir.x, 0, info.dir.z).multiplyScalar(2); if (this.state === 'circle') this.wait = Math.min(this.wait, 0.25); this.tipOnce(); return 'blocked'; }
    return super.hurt(this.state === 'flipped' ? dmg * 1.5 : dmg, info);
  }
  tipOnce() { const g = this.game; if (g.ui.tip) g.ui.tip('crab', '<b>Parato!</b> Le chele fermano ogni colpo da davanti. Aspetta che attacchi e tieni alto lo scudo: il granchio finirà a pancia all\'aria.'); }
  onHurt() { this.game.audio.play('hitMetal', { vol: 0.35, pitch: 0.7 }); if (this.state !== 'flipped' && this.state !== 'stuck') this.setState('hurt'); }
  onGust(dir) { if (!this.alive || this.state === 'buried') return; this.knock.addScaledVector(dir, 6 / this.size); this.tipOver(); }
  tipOver() { this.setState('flipped'); this.game.audio.play('hitMetal', { vol: 0.5, pitch: 0.6 }); this.game.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 8, '#e8d8a8'); }
  sand(n = 14) { this.game.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, n, '#e8d8a8'); this.game.audio.play('grass', { vol: 0.5, pitch: 0.6 }); }
  scuttle(dt, d, want, speed) {
    const a = this.angleToPlayer(); this.yaw = dampAngle(this.yaw, a, 6, dt); const fx = Math.sin(a), fz = Math.cos(a), k = clamp((d - want) * 1.6, -2.2, 2.6);
    if (this.bumped) { this.side *= -1; this.bumped = false; }
    this.vel.x = damp(this.vel.x, fx * k + fz * this.side * speed, 6, dt); this.vel.z = damp(this.vel.z, fz * k - fx * this.side * speed, 6, dt);
  }
  strike(dmg, reach, arc = 0.3) {
    const g = this.game, p = this.player, d = this.distToPlayer(); if (this.hit || d > reach || Math.abs(p.pos.y - this.pos.y) > 1.6) return null;
    if (((p.pos.x - this.pos.x) * Math.sin(this.yaw) + (p.pos.z - this.pos.z) * Math.cos(this.yaw)) / Math.max(d, 0.1) < arc) return null;
    this.hit = true; return g.damagePlayer(dmg, this.pos, { knock: 7 });
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const d = this.distToPlayer(), g = this.game;
    switch (this.state) {
      case 'buried': this.dug = damp(this.dug, 1, 8, dt); this.targetable = false; if (d < this.aggro && g.mode === 'play' && g.player.state !== 'dead') { this.setState('rise'); this.sand(18); g.audio.play('slime', { pitch: 0.6, vol: 0.5 }); } break;
      case 'rise': this.targetable = true; this.dug = Math.max(0, 1 - this.st / 0.45); this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt); if (this.st > 0.6) { this.setState('circle'); this.wait = 0.9 + Math.random() * 0.8; } break;
      case 'circle': this.scuttle(dt, d, 2.5, 2.7); this.wait -= dt; if (this.wait < 0 && d < 3.2) { this.setState('wind'); g.audio.play('hitMetal', { vol: 0.2, pitch: 2.1 }); } if (d > this.aggro * 2.2) { this.setState('dig'); this.sand(); } break;
      case 'wind': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 9, dt); if (this.st > 0.55) { this.setState('snap'); this.hit = false; const s = 7.5; this.vel.x = Math.sin(this.yaw) * s; this.vel.z = Math.cos(this.yaw) * s; g.audio.play('swingBig', { vol: 0.5, pitch: 1.3 }); } break;
      case 'snap': { const r = this.strike(2, 1.5); if (r === 'blocked') { this.vel.multiplyScalar(-0.5); this.tipOver(); g.camRig.shake(0.06, 0.15); break; } if (this.st > 0.32) this.setState('recover'); break; }
      case 'recover': if (this.st > 0.55) { this.setState('circle'); this.wait = 1 + Math.random(); } break;
      case 'hurt': if (this.st > 0.35) { this.setState('circle'); this.wait = 0.5 + Math.random() * 0.6; if (Math.random() < 0.5) this.side *= -1; } break;
      case 'flipped': if (this.st > 2.6) { this.setState('circle'); this.wait = 0.8; this.sand(6); } break;
      case 'dig': this.dug = Math.min(1, this.st / 0.5); if (this.st > 0.6) this.setState('buried'); break;
    }
    if (['circle', 'wind'].includes(this.state) && d < this.radius + 0.5) this.touchPlayer(1, 5);
    this.move(dt); this.animate(dt);
  }
  animate(dt) {
    const C = this.C, st = this.state, S = this.size, sp = Math.hypot(this.vel.x, this.vel.z), flipped = st === 'flipped';
    this.flip = damp(this.flip, flipped && this.st < 2.3 ? 1 : 0, flipped ? 11 : 7, dt); this.gait += dt * (flipped ? 16 : 3.2 * sp / S + 0.5);
    const calm = st === 'buried' || st === 'dig', wind = st === 'wind' ? Math.min(1, this.st / 0.4) : st === 'snap' ? 1 - Math.min(1, this.st / 0.09) : 0;
    this.open = damp(this.open, wind > 0 ? 0.85 : flipped ? 0.45 : 0.18, 16, dt); this.raise = damp(this.raise, calm ? 0 : this.guardOpen ? -0.25 : 0.75, 7, dt);
    const b = C.body; b.position.y = S * (0.42 - this.dug * 0.62 + this.flip * 0.12) + Math.abs(Math.sin(this.gait * 2)) * 0.03 * S * Math.min(1, sp); b.rotation.set(0, 0, this.flip * Math.PI + Math.sin(this.gait) * 0.03 * Math.min(1, sp) + (flipped ? Math.sin(this.t * 13) * 0.07 : 0));
    for (const l of C.legs) { const ph = this.gait * 2 + l.i * 1.7 + (l.s > 0 ? Math.PI : 0), k = flipped ? 0.7 : Math.min(1, sp * 0.5), up = Math.max(0, Math.sin(ph)) * 0.42 * k; l.h.rotation.y = l.y0 + Math.cos(ph) * 0.16 * k; l.joints[0].rotation.z = 0.5 + up; l.joints[1].rotation.z = -0.95 + up * 0.2 + (flipped ? 0.4 : 0); l.joints[2].rotation.z = -0.62; }
    const lunge = st === 'snap' ? Math.min(1, this.st / 0.09) : st === 'recover' ? Math.max(0, 1 - this.st / 0.4) : 0;
    for (const c of C.claws) { c.sh.rotation.set(-this.raise * 0.75 + wind * -0.5 + lunge * 0.55, c.s * (0.42 - this.raise * 0.72 - lunge * 0.25), 0); c.sh.scale.set(1, 1, 1 + lunge * 0.45); c.joints[1].rotation.y = c.s * (0.55 + this.raise * 0.35 - lunge * 0.7); c.up.rotation.x = -this.open; c.low.rotation.x = this.open * 0.55; }
    C.eyes.forEach((e, i) => { e.rotation.z = Math.sin(this.t * 1.3 + i * 2) * 0.12; e.position.y = 0.16 + this.dug * 0.12; });
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}

// ---------------------------------------------------------------- RE GRANCHIO
export class KingCrab extends Crab {
  constructor(game, x, z) {
    super(game, x, z, { hp: 18, radius: 1.55, height: 2.0, size: 2.9, aggro: 11, id: 'regranchio', drops: [], look: { shell: '#8c2f3c', under: '#e0b48a', spot: '#c8595a' },
      dress: (me) => { const l = greatLens(0.62); l.position.set(0, 0.5, -0.1); l.rotation.x = -1.25; me.C.body.add(l); me.lens = l; } });
    this.king = true; this.boss = true; this.noFling = true; this.deathColor = '#ffd8a0'; this.combo = 0; this.name = 'Re Granchio';
  }
  init() { super.init(); if (this.lens) this.lens.traverse((c) => { if (c.isMesh && c.material.transparent) c.castShadow = false; }); }
  tipOver() { this.setState('stuck'); this.stuckFor = 2.4; this.game.audio.play('hitMetal', { vol: 0.6, pitch: 0.45 }); this.game.camRig.shake(0.12, 0.3); }
  onGust(dir) { if (this.state === 'wind' || this.state === 'slamUp') { this.tipOver(); return; } if (this.alive && this.state !== 'buried') this.game.audio.play('hitMetal', { vol: 0.3, pitch: 0.5 }); }
  get angry() { return this.hp <= this.maxHp / 2; }
  tipOnce() { const g = this.game; if (g.ui.tip) g.ui.tip('kingcrab', '<b>Parato!</b> Le chele del Re Granchio sono uno scudo. Para la sua chela o schiva quando la pianta nella sabbia: per un attimo resta scoperto.'); }
  hurt(dmg, info) { const r = super.hurt(dmg, info); if (r && r !== 'blocked' && this.alive) this.game.ui.bossBar(Math.max(0, this.hp / this.maxHp), this.name); return r; }
  update(dt) {
    if (!this.baseUpdate(dt)) return;
    const d = this.distToPlayer(), g = this.game, p = this.player, fast = this.angry ? 1.3 : 1, L = g.level;
    // it never leaves its beach: called back when Arin goes away, and healed once buried again
    const away = d > 30 || Math.hypot(p.pos.x - this.home.x, p.pos.z - this.home.z) > 34 || p.state === 'dead';
    switch (this.state) {
      case 'buried': this.targetable = false; this.dug = damp(this.dug, 1, 6, dt);
        if (this.awake && this.st > 0.8) { // under the sand it comes straight at Arin: the ground swells before it bursts out
          const a = this.angleToPlayer(), s = 6.5 * fast; this.vel.x = Math.sin(a) * s; this.vel.z = Math.cos(a) * s; if (rate(0.7, dt)) g.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 2, '#e8d8a8');
          if (away) { this.awake = false; g.overworld.kingFight = false; g.ui.bossBar(null); this.vel.set(0, 0, 0); } else if (d < 1.4 || this.st > 3.2) { this.setState('burst'); this.vel.set(0, 0, 0); }
        } else if (!this.awake) { if (this.hp < this.maxHp) { this.hp = this.maxHp; this.dove = false; } if (d < this.aggro && g.mode === 'play' && p.state !== 'dead') { this.awake = true; g.overworld.kingFight = true; this.setState('burst'); this.st = 0.35; g.audio.play('roar', { vol: 0.6 }); } }
        break;
      case 'burst': if (this.st > 0.55 && this.dug > 0.95) { this.sand(40); g.camRig.shake(0.25, 0.5); g.audio.play('hitMetal', { vol: 0.6, pitch: 0.35 }); if (d < 2.4) g.damagePlayer(3, this.pos, { knock: 10 }); this.dug = 0.94; } if (this.st > 0.55) this.dug = Math.max(0, this.dug - dt * 3); else if (rate(0.9, dt)) g.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 3, '#e8d8a8');
        if (this.st > 1.1) { this.targetable = true; this.setState('circle'); this.wait = 0.9; g.ui.bossBar(this.hp / this.maxHp, this.name); } break;
      case 'circle': this.scuttle(dt, d, 3.7, 3.1 * fast); this.wait -= dt; if (away) { this.setState('dig'); this.sand(24); break; }
        if (this.angry && !this.dove) { this.dove = true; this.setState('dig'); this.sand(24); g.audio.play('roar', { vol: 0.5, pitch: 1.2 }); break; }
        if (this.wait < 0) { const r = Math.random(); if (d > 6 || (this.angry && r < 0.22)) { this.setState('dig'); this.sand(24); } else if (d < 5) { this.setState(r < 0.62 ? 'wind' : 'slamUp'); this.combo = this.angry ? 2 : 1; g.audio.play('hitMetal', { vol: 0.35, pitch: 1.1 }); } } break;
      case 'wind': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 7, dt); if (this.st > 0.72 / fast) { this.setState('snap'); this.hit = false; const s = 10.5; this.vel.x = Math.sin(this.yaw) * s; this.vel.z = Math.cos(this.yaw) * s; g.audio.play('swingBig', { pitch: 0.7 }); } break;
      case 'snap': { const r = this.strike(4, 2.9); if (r === 'blocked') { this.vel.multiplyScalar(-0.35); this.tipOver(); break; } if (this.st > 0.4) { if (--this.combo > 0) { this.setState('wind'); this.st = 0.3; } else this.setState('recover'); } break; }
      // claws up high, then down: they stay planted in the sand
      case 'slamUp': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 5, dt); if (this.st > 0.95 / fast) { this.setState('stuck'); this.stuckFor = 1.7; this.slam = 0.35; this.sand(36); g.camRig.shake(0.3, 0.45); g.audio.play('hitMetal', { pitch: 0.35 });
        g.particles.ring(this.pos.x + Math.sin(this.yaw) * 2, this.pos.y + 0.2, this.pos.z + Math.cos(this.yaw) * 2, '#f0e0b0', 4.5, 40); if (d < 4.6 && p.onGround) g.damagePlayer(4, this.pos, { knock: 11 }); } break;
      case 'stuck': this.vel.x = damp(this.vel.x, 0, 8, dt); this.vel.z = damp(this.vel.z, 0, 8, dt); if (rate(0.25, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 2.4, z: this.pos.z, count: 1, spread: 0.7, velSpread: 0.3, color: '#ffffa0', size: 0.16, size1: 0, life: 0.5 }); if (this.st > this.stuckFor) { this.setState('circle'); this.wait = 0.8 / fast; } break;
      case 'recover': if (this.st > 0.9) { this.setState('circle'); this.wait = 1.1 / fast; } break;
      case 'hurt': if (this.st > 0.12) { this.setState('circle'); this.wait = 0.3; } break;
      case 'dig': this.dug = Math.min(1, this.st / 0.6); if (this.st > 0.8) { if (away) { this.awake = false; g.overworld.kingFight = false; g.ui.bossBar(null); } this.setState('buried'); } break;
    }
    // the beach is its realm: neither the sea nor the grass
    const hx = this.pos.x - this.home.x, hz = this.pos.z - this.home.z, hd = Math.hypot(hx, hz); if (hd > 22) { this.pos.x -= hx / hd * (hd - 22); this.pos.z -= hz / hd * (hd - 22); }
    this.move(dt); const h = L.terrain ? L.terrain.heightAt(this.pos.x, this.pos.z) : 0; if (h < 0.05) { this.pos.x += 3 * dt; }
    this.animate(dt); if (this.state === 'slamUp') for (const c of this.C.claws) c.sh.rotation.x = -1.9 * Math.min(1, this.st / 0.5); if (this.state === 'stuck') for (const c of this.C.claws) { c.sh.rotation.x = 0.55; c.sh.scale.z = 1.25; }
  }
  die() { super.die(); this.dying = 1.4; const g = this.game; g.ui.bossBar(null); g.story.kingCrabDown(this); }
}
