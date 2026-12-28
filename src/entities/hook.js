// Corrado's grapnel: T throws a hook on a chain at the best ring in view and pulls Arin across. Rings glint when they are
// within reach. Anything with onHook(player) can be caught: a ring ('pull': Arin flies to it) or a creature ('reel').
import * as THREE from 'three';
import { clamp } from '../engine/noise.js';

export const HOOK_RANGE = 24;
const V = () => new THREE.Vector3();
const M = {}; const mats = () => (M.iron ? M : Object.assign(M, { iron: new THREE.MeshStandardMaterial({ color: '#8a93a0', roughness: 0.35, metalness: 0.85 }), brass: new THREE.MeshStandardMaterial({ color: '#d8a83e', roughness: 0.3, metalness: 0.8 }), wood: new THREE.MeshStandardMaterial({ color: '#7a5532', roughness: 0.85 }) }));

// a ring hung on a bracket; o.land = [x, y, z] where Arin comes to rest
export class HookRing {
  constructor(game, x, y, z, yaw, land, o = {}) {
    this.game = game; this.alive = true; this.hookable = true; this.pos = new THREE.Vector3(x, y, z); this.land = new THREE.Vector3(...land); this.when = o.when || null;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = yaw; const m = mats();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.18, 20), m.iron); plate.rotation.x = Math.PI / 2; plate.position.z = -0.32; const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.5, 10), m.iron); arm.rotation.x = Math.PI / 2; arm.position.z = -0.1;
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.085, 10, 28), m.brass); this.ring.position.set(0, -0.3, 0.14); for (const q of [plate, arm, this.ring]) { q.castShadow = true; this.obj.add(q); }
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), m.brass); b.position.set(Math.cos(i * 1.047) * 0.37, Math.sin(i * 1.047) * 0.37, -0.22); this.obj.add(b); }
    this.halo = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 36), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); this.halo.position.set(0, -0.3, 0.2); this.obj.add(this.halo); this.swing = 0; this.lit = 0;
  }
  hookPoint(out) { return out.set(this.pos.x, this.pos.y - 0.3, this.pos.z); }
  hookOK() { return !this.when || this.when(); }
  onHook() { this.swing = 1; return 'pull'; }
  update(dt) {
    const g = this.game, on = g.player.hookAim === this; this.lit += ((on ? 1 : 0) - this.lit) * Math.min(1, dt * 9); this.halo.material.opacity = this.lit * (0.65 + Math.sin(g.time * 6) * 0.25); this.halo.scale.setScalar(1.25 - this.lit * 0.2 + Math.sin(g.time * 6) * 0.05);
    this.swing = Math.max(0, this.swing - dt * 0.8); this.ring.rotation.x = Math.sin(g.time * 13) * 0.5 * this.swing + Math.sin(g.time * 1.3 + this.pos.x) * 0.05;
  }
}

// the best thing to catch: near the middle of the view, within reach and with nothing solid in between
export function hookTarget(game) {
  const p = game.player, cam = game.camera, o = V().set(p.pos.x, p.pos.y + 1.25, p.pos.z), dir = V(); cam.getWorldDirection(dir); let best = null, score = 1e9; const c = V();
  for (const e of game.level.entities) {
    if (!e.alive || !e.onHook || (e.hookOK && !e.hookOK())) continue; if (e.hookPoint) e.hookPoint(c); else c.set(e.pos.x, e.pos.y + (e.height || 1) * 0.55, e.pos.z);
    const d = c.distanceTo(o); if (d > HOOK_RANGE || d < (e.hookPoint && !e.enemy ? 3.6 : 2.2)) continue; const v = c.clone().sub(cam.position).normalize(), a = Math.acos(clamp(v.dot(dir), -1, 1)); if (a > (p.lockTarget === e ? 1.2 : 0.62)) continue;
    const k = 1 - 0.7 / d; if (game.level.collision.raycast(o.x, o.y, o.z, o.x + (c.x - o.x) * k, o.y + (c.y - o.y) * k, o.z + (c.z - o.z) * k, (q) => (q.cam || q.wall) && q !== e.collider) < 1) continue;
    const s = a * 26 + d * 0.35 - (p.lockTarget === e ? 20 : 0); if (s < score) { score = s; best = e; }
  }
  return best;
}

// hook, chain and flight: driven by the player while state is 'hook'
export class Grapnel {
  constructor(game) {
    this.game = game; const m = mats(); this.obj = new THREE.Group(); this.head = new THREE.Group(); this.obj.add(this.head);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 8), m.iron); shank.rotation.x = Math.PI / 2; this.head.add(shank); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.026, 7, 12, Math.PI * 0.95), m.iron); const h = new THREE.Group(); h.rotation.z = i * 2.094; c.position.set(0, 0.13, 0.13); c.rotation.set(0, Math.PI / 2, 0); h.add(c); this.head.add(h); }
    const link = new THREE.TorusGeometry(0.06, 0.017, 5, 10); link.scale(1, 1.55, 1); this.chain = new THREE.InstancedMesh(link, m.iron, 150); this.chain.frustumCulled = false; this.obj.add(this.chain); this.tmp = new THREE.Object3D(); this.at = V(); this.obj.visible = false;
  }
  throwAt(e) {
    const g = this.game, p = g.player; this.e = e; this.phase = 'out'; this.t = 0; this.to = V(); this.point(); this.from = V().set(p.pos.x + Math.sin(p.yaw) * 0.5, p.pos.y + 1.25, p.pos.z + Math.cos(p.yaw) * 0.5); this.at.copy(this.from); this.obj.visible = true; if (this.obj.parent !== g.level.scene) g.level.scene.add(this.obj);
    g.audio.play('bowDraw', { pitch: 1.5 }); g.audio.play('swing', { pitch: 0.7 });
  }
  point() { const e = this.e; return e.hookPoint ? e.hookPoint(this.to) : this.to.set(e.pos.x, e.pos.y + (e.height || 1) * 0.55, e.pos.z); }
  stop() { this.obj.visible = false; this.phase = null; this.e = null; }
  // returns true when it is over
  update(dt) {
    const g = this.game, p = g.player, e = this.e; this.t += dt; const hand = V().set(p.pos.x + Math.sin(p.yaw) * 0.45, p.pos.y + 1.25, p.pos.z + Math.cos(p.yaw) * 0.45); let done = false;
    if (this.phase === 'out') {
      this.point(); const v = this.to.clone().sub(this.at), d = v.length(), s = 52 * dt; if (d <= s) { this.at.copy(this.to); const r = e.alive ? e.onHook(p) : false; g.audio.play('hitMetal', { pitch: 1.3 }); g.particles.spark(this.at.x, this.at.y, this.at.z);
        if (r === 'pull') { this.phase = 'pull'; this.start = p.pos.clone(); this.len = Math.max(0.1, this.start.distanceTo(e.land)); this.k = 0; p.iframes = Math.max(p.iframes, 0.5); g.audio.play('winch'); } else if (r === 'reel') { this.phase = 'reel'; this.t = 0; g.audio.play('reel'); } else this.phase = 'back'; } else this.at.addScaledVector(v, s / d);
      if (this.t > 1.2) this.phase = 'back';
    } else if (this.phase === 'pull') { // along the chain, with a little arc, to the resting place
      this.v = Math.min(19, (this.v || 6) + dt * 60); this.k = Math.min(1, this.k + this.v * dt / this.len); const k = this.k, L = e.land; p.pos.lerpVectors(this.start, L, k); p.pos.y += Math.sin(k * Math.PI) * Math.min(1.4, this.len * 0.08); p.vel.set(0, 0, 0); p.iframes = Math.max(p.iframes, 0.12);
      if (k >= 1) { this.v = 0; p.pos.copy(L); p.onGround = true; g.audio.play('land', { s: 'stone' }); g.particles.dust(L.x, L.y + 0.05, L.z, 6, g.level.dustColor); g.camRig.shake(0.08, 0.12); done = true; }
    } else if (this.phase === 'reel') { this.at.copy(this.point()); if (this.t > 0.55 || !e.alive) done = true; }
    else { const v = hand.clone().sub(this.at), d = v.length(), s = 60 * dt; if (d <= s) done = true; else this.at.addScaledVector(v, s / d); }
    // links from the hand to the hook
    const d = this.at.clone().sub(hand), L = d.length(), n = Math.min(150, Math.floor(L / 0.17)); this.tmp.up.set(0, 1, 0); for (let i = 0; i < n; i++) { const q = this.tmp; q.position.copy(hand).addScaledVector(d, i / Math.max(1, n)); q.position.y -= Math.sin(i / Math.max(1, n) * Math.PI) * (this.phase === 'back' ? 0.5 : 0.05); q.lookAt(this.at); q.rotateX(Math.PI / 2); q.rotateY(i % 2 ? Math.PI / 2 : 0); q.updateMatrix(); this.chain.setMatrixAt(i, q.matrix); } this.chain.count = n; this.chain.instanceMatrix.needsUpdate = true;
    this.head.position.copy(this.at); this.head.lookAt(this.at.clone().add(d)); if (done) this.stop(); return done;
  }
}
// the tool in Arin's hands, for the item scene and the inventory portrait
export function grapnelModel(k = 1) { const m = mats(), g = new THREE.Group(); const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.5, 12), m.wood); g.add(gun); for (const y of [-0.24, 0.05, 0.24]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 7, 18), m.brass); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.26, 8), m.iron); sh.position.y = 0.37; g.add(sh); for (let i = 0; i < 3; i++) { const h = new THREE.Group(), c = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 7, 14, Math.PI * 0.9), m.iron); h.position.y = 0.5; h.rotation.y = i * 2.094; c.position.x = 0.13; c.rotation.z = Math.PI; h.add(c); g.add(h); } g.scale.setScalar(k); return g; }
