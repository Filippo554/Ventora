// Nuvola, the wild mare of the western meadows. She runs from anyone in a hurry and comes, step by step, to whoever stands
// still with a carrot. Once tamed she can be ridden, jumps fences, tramples small foes and answers the Canto del Galoppo.
import { noSnow } from '../engine/atmos.js';
import * as THREE from 'three';
import { mat, sphere } from './character.js';
import { damp, dampAngle, clamp, lerp, angleDiff } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// a closed tube through rings [y, z, half width, half height] lying in the middle plane of the animal
export function loft(rings, M = 18, tint) {
  const pos = [], col = [], idx = [], N = rings.length;
  for (let i = 0; i < N; i++) {
    const a = rings[Math.max(0, i - 1)], b = rings[Math.min(N - 1, i + 1)], [y, z, rx, ry, x = 0] = rings[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
    for (let j = 0; j < M; j++) { const q = (j / M) * Math.PI * 2, u = Math.cos(q) * rx, v = Math.sin(q) * ry, p = [x + u, y + v * tz, z - v * ty]; pos.push(...p); if (tint) col.push(...tint(p, i / (N - 1))); }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); }
  for (const [i, f] of [[0, 1], [N - 1, 0]]) { const c = pos.length / 3, [y, z, , , x = 0] = rings[i]; pos.push(x, y, z); if (tint) col.push(...tint([x, y, z], i / (N - 1))); for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; if (f) idx.push(c, b, a); else idx.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// smooth the few hand-set rings into many
export function smooth(K, n = 5) {
  const out = []; for (let i = 0; i < K.length - 1; i++) { const p = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) { const t = k / n; out.push(K[i].map((_, c) => { const [a, b, d, e] = p.map((q) => q[c]); return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); })); } }
  out.push(K[K.length - 1]); return out;
}
const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const COAT = rgb('#f1ece2'), GREY = rgb('#a9b0ba'), DARK = rgb('#7c8593'), NOSE = rgb('#c79c94'), MANE = '#8d9cb4';
// grey dapples on a white coat, darker towards the knees and the nose
const dapple = ([x, y, z]) => { let k = 0; for (const [a, b, c, r] of DAP) { const d = Math.hypot(Math.abs(x) - a, y - b, z - c) / r; if (d < 1) k = Math.max(k, 1 - d * d); } return mix(COAT, GREY, k * 0.95); };
const DAP = []; for (let i = 0; i < 26; i++) { const a = (i * 2.399) % 6.28, s = i / 26; DAP.push([0.3, 0.92 + Math.sin(a) * 0.24 * (0.4 + s), -0.62 + s * 0.62 + Math.cos(a) * 0.12, 0.075 + (i % 4) * 0.02]); }

export function mareModel() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const coat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), hair = mat(MANE, { r: 0.85 }), hoof = mat('#4c4650', { r: 0.5 }), black = mat('#17141a', { r: 0.15 }), leather = mat('#7a4426', { r: 0.6 }), cloth = mat('#c23b3b', { r: 0.9 }), gold = mat('#e2b04a', { m: 0.7, r: 0.3 });
  const add = (p, g, m) => { const o = new THREE.Mesh(g, m); p.add(o); return o; };
  // barrel: rump, back, belly, chest
  add(body, loft(smooth([[1.02, -0.86, 0.05, 0.06], [1.04, -0.8, 0.22, 0.24], [1.02, -0.62, 0.33, 0.34], [0.99, -0.3, 0.35, 0.34], [0.97, 0.05, 0.355, 0.335], [1.0, 0.36, 0.325, 0.35], [1.03, 0.58, 0.24, 0.29], [1.02, 0.7, 0.08, 0.1]]), 24, dapple), coat);
  // neck and head hang from the withers
  const neck = new THREE.Group(); neck.position.set(0, 1.12, 0.46); body.add(neck);
  add(neck, loft(smooth([[-0.16, -0.06, 0.2, 0.27], [0.06, 0.08, 0.19, 0.25], [0.3, 0.24, 0.145, 0.195], [0.54, 0.38, 0.12, 0.155], [0.68, 0.46, 0.1, 0.12]]), 20, () => COAT), coat);
  const head = new THREE.Group(); head.position.set(0, 0.66, 0.46); neck.add(head);
  add(head, loft(smooth([[0.07, -0.13, 0.05, 0.05], [0.06, -0.05, 0.14, 0.14], [0.0, 0.1, 0.155, 0.165], [-0.09, 0.26, 0.115, 0.125], [-0.17, 0.4, 0.095, 0.095], [-0.215, 0.5, 0.1, 0.09], [-0.24, 0.57, 0.06, 0.055]]), 20, (p, t) => mix(COAT, NOSE, clamp((t - 0.72) * 4, 0, 0.85))), coat);
  for (const s of [-1, 1]) {
    const e = sphere(0.043, black, s * 0.137, 0.045, 0.13); e.scale.set(0.6, 1.25, 1); head.add(e, sphere(0.012, new THREE.MeshBasicMaterial({ color: '#fff' }), s * 0.165, 0.07, 0.145));
    head.add(sphere(0.014, mat('#7a5450'), s * 0.062, -0.2, 0.535));
  }
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.085, 0.16, -0.04); e.rotation.set(-0.1, 0, -s * 0.2); const o = add(e, new THREE.ConeGeometry(0.047, 0.17, 10), coat); o.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(o.geometry.attributes.position.count).fill(COAT).flat(), 3)); o.position.y = 0.07; o.scale.z = 0.6; const i = add(e, new THREE.ConeGeometry(0.028, 0.12, 8), mat('#d9b3aa')); i.position.set(0, 0.06, 0.02); i.scale.z = 0.4; head.add(e); return e; });
  // mane: overlapping locks down one side of the crest, and a forelock between the ears
  const lock = (L, w) => loft(smooth([[0.03, 0, w * 0.35, 0.03], [-L * 0.25, 0.01, w, 0.045], [-L * 0.65, 0.0, w * 0.8, 0.035], [-L, -0.02, 0.008, 0.008]], 4), 9);
  const mane = []; for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { const t = (i + (s > 0 ? 0.5 : 0)) / 11, g = new THREE.Group(); g.position.set(s * 0.035, lerp(0.16, 0.8, t), lerp(-0.21, 0.3, t)); g.rotation.set(-0.12, 0, s * 0.52); g.userData.s = s; const o = add(g, lock(lerp(0.4, 0.3, t) + (i % 3) * 0.035, 0.085), hair); o.rotation.y = Math.PI / 2; neck.add(g); mane.push(g); }
  const fore = new THREE.Group(); fore.position.set(0, 0.17, 0.0); fore.rotation.x = -0.75; add(fore, lock(0.24, 0.06), hair); head.add(fore);
  // tail: a chain that streams out behind at speed
  const tail = []; let tp = body, at = V3(0, 1.16, -0.82); for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.copy(at); const w = [0.055, 0.085, 0.1, 0.085, 0.05][i], w2 = [0.085, 0.1, 0.085, 0.05, 0.01][i]; add(g, loft([[0.02, 0, w, w * 0.8], [-0.09, 0, (w + w2) / 2 * 1.06, (w + w2) / 2 * 0.85], [-0.2, 0, w2, w2 * 0.8]], 10), hair); tp.add(g); tail.push(g); tp = g; at = V3(0, -0.17, 0); }
  // legs: shoulder or hip, knee or hock, hoof with a tuft of hair
  const legs = []; for (const f of [1, 0]) for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * (f ? 0.19 : 0.2), f ? 0.92 : 0.95, f ? 0.44 : -0.58); body.add(hip);
    const U = f ? 0.42 : 0.45, tint = (p, t) => mix(COAT, DARK, clamp(t * 1.2 - 0.5, 0, 0.6));
    add(hip, loft(smooth(f ? [[0.16, -0.02, 0.1, 0.17], [-0.05, 0, 0.115, 0.15], [-0.26, 0.01, 0.075, 0.085], [-U, 0, 0.065, 0.07]] : [[0.18, 0.02, 0.1, 0.2], [-0.06, 0.03, 0.13, 0.2], [-0.27, -0.02, 0.085, 0.105], [-U, -0.07, 0.062, 0.072]]), 14, tint), coat);
    const knee = new THREE.Group(); knee.position.set(0, -U, f ? 0 : -0.07); hip.add(knee); const D = (f ? 0.92 : 0.95) - U;
    add(knee, loft(smooth([[0.03, 0, 0.06, 0.066], [-0.12, 0, 0.05, 0.054], [-D + 0.15, 0, 0.052, 0.056], [-D + 0.07, 0.015, 0.075, 0.08]]), 12, (p, t) => mix(COAT, DARK, 0.6 - t * 0.35)), coat);
    const tuft = add(knee, new THREE.CylinderGeometry(0.062, 0.1, 0.1, 12), hair); tuft.position.set(0, -D + 0.11, -0.005); const h = add(knee, new THREE.CylinderGeometry(0.075, 0.095, 0.09, 14), hoof); h.position.set(0, -D + 0.045, 0.015);
    legs.push({ hip, knee, f, s });
  }
  // tack, shown once she is tamed: blanket, saddle, girth, bridle and reins
  const tack = new THREE.Group(); body.add(tack);
  const wrap = (z0, z1, a, r, m) => { const g = new THREE.CylinderGeometry(1, 1, z1 - z0, 26, 1, true, -a, a * 2); g.rotateX(Math.PI / 2); const o = add(tack, g, m); o.material.side = THREE.DoubleSide; o.position.set(0, 0.975, (z0 + z1) / 2); o.scale.set(r, r * 0.97, 1); o.rotation.z = Math.PI; return o; };
  wrap(-0.38, 0.22, 1.75, 0.372, cloth); for (const z of [-0.37, 0.205]) wrap(z, z + 0.03, 1.76, 0.377, gold); wrap(-0.02, 0.07, Math.PI, 0.364, leather);
  const seat = add(tack, loft(smooth([[1.4, -0.33, 0.1, 0.04], [1.41, -0.28, 0.19, 0.075], [1.36, -0.1, 0.17, 0.06], [1.37, 0.06, 0.13, 0.06], [1.45, 0.14, 0.05, 0.04]]), 16), leather); seat.position.y = -0.02;
  for (const s of [-1, 1]) { const st = add(tack, new THREE.BoxGeometry(0.02, 0.32, 0.05), leather); st.position.set(s * 0.385, 0.98, 0.0); const ir = add(tack, new THREE.TorusGeometry(0.06, 0.012, 6, 14), gold); ir.position.set(s * 0.39, 0.79, 0); ir.rotation.y = Math.PI / 2; }
  const bridle = new THREE.Group(); head.add(bridle); for (const [y, z, r, rx] of [[-0.12, 0.31, 0.118, 0.45], [0.05, 0.0, 0.166, 0.1]]) { const o = add(bridle, new THREE.TorusGeometry(r, 0.012, 6, 24), leather); o.position.set(0, y, z); o.rotation.x = rx; o.scale.y = 1.07; }
  for (const s of [-1, 1]) { const o = add(bridle, new THREE.SphereGeometry(0.022, 8, 6), gold); o.position.set(s * 0.12, -0.12, 0.31); }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.scale.setScalar(1.22);
  return { root, body, neck, head, ears, mane, fore, tail, legs, tack, bridle, cloth, leather };
}

// one set of footfalls per gait: [offset of LF, RF, LH, RH], stride in metres, swing, knee
const GAIT = { walk: [[0.25, 0.75, 0, 0.5], 2.0, 0.38, 0.75], trot: [[0, 0.5, 0.5, 0], 3.2, 0.5, 1.05], gallop: [[0.5, 0.62, 0, 0.14], 6.1, 0.88, 1.35] };
export const HORSE_HOME = [-84, 60];

export class Horse {
  constructor(game) {
    this.game = game; this.alive = true; this.horse = true; this.name = 'Nuvola'; this.M = mareModel(); noSnow(this.M.root); this.obj = this.M.root;
    this.pos = V3(HORSE_HOME[0], 0, HORSE_HOME[1]); this.vel = V3(0, 0, 0); this.yaw = 2; this.speed = 0; this.t = Math.random() * 9; this.phase = 0; this.mixG = [1, 0, 0]; this.state = 'graze'; this.st = 0; this.wait = 3; this.goal = null;
    this.eat = 0; this.rear = 0; this.earT = 0; this.trust = 0; this.placed = false; this.radius = 0.7; this.height = 2.2;
    this.interact = { range: 2.9, label: '', can: () => this.canTouch(), do: () => this.touch() };
  }
  get S() { return this.game.save; }
  get tame() { return !!this.S.flags.horse; }
  get ridden() { return this.state === 'ridden'; }
  setState(s) { this.state = s; this.st = 0; }
  // ---------------------------------------------------------------- hands
  canTouch() {
    const F = this.S.flags; if (this.ridden || this.game.player.state !== 'normal') return false;
    if (this.tame) { this.interact.label = 'Monta in sella a Nuvola'; return this.state !== 'come' || this.speed < 2; }
    this.interact.label = 'Offri una carota'; return !!F.horseQuest && (this.S.carrots || 0) > 0 && (this.state === 'curious' || this.state === 'trusting');
  }
  touch() { if (this.tame) this.game.player.mountUp(this); else this.game.story.feedMare(this); }
  // a free, dry, gentle place near a point
  free(x, z) { const L = this.game.overworld, h = L.terrain.heightAt(x, z), T = L.terrain; return h > 0.7 && h < 16 && !L.isBlocked(x, z) && !L.waterAt(x, z) && !L.collision.resolve(x, z, 0.9, h, 1.8).hit && Math.abs(T.heightAt(x + 1, z) - h) < 0.55 && Math.abs(T.heightAt(x, z + 1) - h) < 0.55; }
  spotNear(x, z, r0, r1, keep) { for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), sx = x + Math.sin(a) * r, sz = z + Math.cos(a) * r; if (this.free(sx, sz) && (!keep || keep(sx, sz))) return [sx, sz]; } return null; }
  // can she walk straight from there to Arin? (no brook, no wall in between)
  open(x, z) { const L = this.game.overworld, p = this.game.player.pos, d = Math.hypot(p.x - x, p.z - z), n = Math.ceil(d); for (let i = 1; i < n - 1; i++) { const sx = lerp(x, p.x, i / n), sz = lerp(z, p.z, i / n), h = L.collision.heightAt(sx, sz, 40); if (h < -0.35 || L.isBlocked(sx, sz) || L.collision.resolve(sx, sz, 0.5, h, 1.6).hit) return false; } return true; }
  // the Canto del Galoppo: she comes out of sight behind the camera and gallops up
  call() {
    const g = this.game, p = g.player, f = g.camRig.forward(), d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); if (this.ridden) return true;
    if (d > 34) { const s = this.spotNear(p.pos.x, p.pos.z, 18, 30, (x, z) => (x - p.pos.x) * f.x + (z - p.pos.z) * f.z < -6 && this.open(x, z)) || this.spotNear(p.pos.x, p.pos.z, 8, 30, (x, z) => this.open(x, z)) || this.spotNear(p.pos.x, p.pos.z, 3, 20); if (!s) return false; this.pos.set(s[0], g.overworld.terrain.heightAt(...s), s[1]); this.speed = 9; this.yaw = Math.atan2(p.pos.x - s[0], p.pos.z - s[1]); }
    this.setState('come'); this.nearest = 1e9; this.stall = 0; this.tries = 0; g.audio.play('neigh', { pan: 0 }); return true;
  }
  // ---------------------------------------------------------------- moving on her own
  walkTo(dt, x, z, want, near = 0.6) {
    const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), off = Math.abs(angleDiff(this.yaw, a));
    if (d < near) { this.speed = damp(this.speed, 0, 8, dt); return true; }
    this.yaw = dampAngle(this.yaw, a + (this.veer || 0), want > 6 ? 3.4 : 2.6, dt); this.speed = damp(this.speed, Math.min(want, 1.2 + d * 1.6) * (off > 1.4 ? 0.35 : 1), 2.8, dt); return false;
  }
  step(dt) {
    const L = this.game.overworld, C = L.collision; this.veer = damp(this.veer || 0, 0, 1.2, dt);
    const nx = this.pos.x + Math.sin(this.yaw) * this.speed * dt, nz = this.pos.z + Math.cos(this.yaw) * this.speed * dt, h = C.heightAt(nx, nz, this.pos.y + 0.6), r = C.resolve(nx, nz, 0.62, Math.max(h, this.pos.y), 1.6);
    if (h < -0.4 || L.isBlocked(r.x, r.z) || h - this.pos.y > 0.7) { this.veer = (this.side = this.side || (Math.random() < 0.5 ? 1 : -1)) * 1.5; this.speed *= 0.9; this.stuck = (this.stuck || 0) + dt; }
    else { if (r.hit) { this.veer = (this.side = this.side || 1) * 0.9; this.stuck = (this.stuck || 0) + dt * 0.5; } else { this.stuck = Math.max(0, (this.stuck || 0) - dt); if (!this.stuck) this.side = 0; } this.pos.x = r.x; this.pos.z = r.z; }
    this.pos.y = damp(this.pos.y, C.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.6), 16, dt);
  }
  update(dt) {
    const g = this.game, p = g.player, F = this.S.flags; this.t += dt; this.st += dt;
    if (!this.placed) { this.placed = true; this.pos.y = g.overworld.terrain.heightAt(this.pos.x, this.pos.z); }
    this.M.tack.visible = this.M.bridle.visible = this.tame; if (!!this.S.items.goldTack !== !!this.gilt) { this.gilt = !!this.S.items.goldTack; this.M.cloth.color.set(this.gilt ? '#2a4a8c' : '#c23b3b'); this.M.leather.color.set(this.gilt ? '#e0b040' : '#7a4426'); this.M.leather.metalness = this.gilt ? 0.55 : 0; this.M.leather.roughness = this.gilt ? 0.34 : 0.6; } let graze = 0;
    if (this.ridden) { if (p.horse !== this) this.setState('stay'); }
    else {
      const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, d = Math.hypot(dx, dz), ps = Math.hypot(p.vel.x, p.vel.z), noisy = ps > 3.6 || ['attack', 'spin', 'roll', 'aim'].includes(p.state), live = g.mode === 'play' && g.level === g.overworld;
      if (live && !this.tame && this.state !== 'flee') {
        // she bolts from haste; from someone still she takes one step nearer, then another
        if (d < (F.horseQuest ? 8.5 : 11) && (noisy || !F.horseQuest) || (d < 13 && noisy && ps > 7)) { this.bolt(dx, dz); }
        else if (F.horseQuest && (this.S.carrots || 0) > 0 && d < 13 && !noisy && ['graze', 'stay', 'walk'].includes(this.state)) { this.calm = (this.calm || 0) + dt; if (this.calm > 1.3) this.setState('curious'); } else if (d > 14) this.calm = 0;
      }
      switch (this.state) {
        case 'graze': graze = this.st > 0.6 ? 1 : 0; this.speed = damp(this.speed, 0, 6, dt); this.wait -= dt; if (this.wait < 0) { const s = this.tame ? this.spotNear(this.pos.x, this.pos.z, 3, 7) : this.spotNear(HORSE_HOME[0], HORSE_HOME[1], 0, 12); if (s) { this.goal = s; this.setState('walk'); } this.wait = 5 + Math.random() * 6; } break;
        case 'walk': if (!this.goal || this.walkTo(dt, ...this.goal, 1.7) || this.st > 14) { this.setState('graze'); } break;
        case 'flee': if (!this.goal || this.walkTo(dt, ...this.goal, 12.5, 2) || this.st > 6 || this.stuck > 1.2) { this.calm = 0; this.setState('stay'); } else if (rate(0.5, dt)) g.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 1, '#a9c07a'); break;
        case 'curious': { const near = this.walkTo(dt, p.pos.x, p.pos.z, 1.5, 1.95); if (near) this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 3, dt); if (d > 15) this.setState('graze'); break; }
        case 'trusting': this.speed = damp(this.speed, 0, 6, dt); this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 3, dt); if (d > 2.6 && this.st > 1) this.setState(d > 13 && !this.game.save.flags.horse ? 'graze' : 'curious'); break;
        case 'come':
          // a fence, a brook or a wall in between: she finds the way round out of sight and turns up closer
          if (d < this.nearest - 0.3) { this.nearest = d; this.stall = 0; } else this.stall += dt;
          if (this.stall > 1.4 && ++this.tries > 3) { this.setState('stay'); break; } // Arin stands in the water: she waits on the bank
          if (this.stall > 1.4) { const f = g.camRig.forward(), n = this.spotNear(p.pos.x, p.pos.z, 5, 9, (x, z) => (x - p.pos.x) * f.x + (z - p.pos.z) * f.z < 0 && this.open(x, z)) || this.spotNear(p.pos.x, p.pos.z, 3, 9, (x, z) => this.open(x, z)) || this.spotNear(p.pos.x, p.pos.z, 2.4, 9); this.stuck = 0; this.stall = 0; this.nearest = 1e9; this.side = 0; if (n) { this.pos.set(n[0], g.overworld.terrain.heightAt(...n), n[1]); this.yaw = Math.atan2(p.pos.x - n[0], p.pos.z - n[1]); this.speed = 6; g.particles.dust(n[0], this.pos.y + 0.2, n[1], 8, '#c9d6a4'); } }
          if (this.walkTo(dt, p.pos.x, p.pos.z, 13.5, 2.3)) { this.setState('stay'); if (!this.greeted) { this.greeted = true; this.rear = 1; } } break;
        case 'stay': graze = this.st > 7 ? 1 : 0; this.speed = damp(this.speed, 0, 6, dt); if (this.st > 1.2 && d < 7 && this.st < 7) this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 1.6, dt); if (this.st > 24 && d > 12) { this.wait = 4; this.setState('graze'); } break;
      }
      this.step(dt);
    }
    this.eat = damp(this.eat, graze, 2.4, dt); this.animate(dt);
  }
  bolt(dx, dz) {
    const g = this.game, a = Math.atan2(-dx, -dz); let s = null; for (let i = 0; i < 24 && !s; i++) { const b = a + (Math.random() - 0.5) * (1 + i * 0.12), r = 15 + Math.random() * 7, x = this.pos.x + Math.sin(b) * r, z = this.pos.z + Math.cos(b) * r; if (this.free(x, z) && Math.hypot(x - HORSE_HOME[0], z - HORSE_HOME[1]) < 34) s = [x, z]; }
    this.goal = s || this.spotNear(HORSE_HOME[0], HORSE_HOME[1], 0, 14); this.setState('flee'); this.stuck = 0; this.calm = 0; g.audio.play('neigh', { vol: 0.7, pitch: 1.1 });
    if (this.S.flags.horseQuest && !(this.tipT > g.time)) { this.tipT = g.time + 25; g.ui.toast('Nuvola si è spaventata. Avvicinati piano, poi non muoverti e aspetta.', 3400); }
  }
  // ---------------------------------------------------------------- body
  animate(dt) {
    const M = this.M, sp = this.speed, air = this.ridden && !this.game.player.onGround, L = this.mixG, w = sp < 0.15 ? 0 : 1;
    const tw = clamp((3.4 - sp) / 1.4, 0, 1), tg = clamp((sp - 8.6) / 2.2, 0, 1); L[0] = damp(L[0], tw, 7, dt); L[1] = damp(L[1], (1 - tw) * (1 - tg), 7, dt); L[2] = damp(L[2], tg, 7, dt);
    const G = [GAIT.walk, GAIT.trot, GAIT.gallop], stride = G.reduce((s, q, i) => s + q[1] * L[i], 0) / (L[0] + L[1] + L[2]); const before = this.phase; this.phase += (sp / Math.max(1, stride)) * dt; this.move = damp(this.move || 0, w, 8, dt);
    M.legs.forEach((l) => {
      let hip = 0, knee = 0; const n = l.f ? (l.s < 0 ? 0 : 1) : (l.s < 0 ? 2 : 3);
      G.forEach((q, k) => { const ph = (this.phase + q[0][n]) * Math.PI * 2, sw = Math.max(0, Math.sin(ph)); hip += L[k] * (Math.cos(ph) * q[2] - (l.f ? 0.06 : -0.02)); knee += L[k] * (sw * q[3] + 0.04); });
      hip *= this.move; knee *= this.move; if (air) { hip = damp(l.hip.rotation.x, l.f ? -0.95 : 0.75, 14, dt); knee = damp(l.knee.rotation.x, l.f ? 1.7 : 0.7, 14, dt); }
      const r = this.rear; l.hip.rotation.x = hip + (l.f ? -r * 0.9 : r * 0.55) + (l.f ? 0 : 0.12); l.knee.rotation.x = (l.f ? knee + r * 1.5 : -0.12 + knee * 0.85);
    });
    this.rear = this.rear > 0 && this.rearHold > 0 ? this.rear : damp(this.rear, 0, 2.6, dt);
    const g2 = L[2] * this.move, bob = Math.sin(this.phase * Math.PI * 2 + 0.7), b = M.body; b.position.y = g2 * bob * 0.085 + L[1] * this.move * Math.abs(Math.sin(this.phase * Math.PI * 2)) * 0.06 + this.rear * 0.33;
    b.rotation.x = g2 * Math.cos(this.phase * Math.PI * 2 + 0.7) * 0.085 - this.rear * 0.62 + (air ? clamp(-this.game.player.vel.y * 0.035, -0.3, 0.3) : 0); b.rotation.z = Math.sin(this.phase * Math.PI * 2) * 0.02 * L[0] * this.move;
    // breath, neck reaching out at speed and down to the grass, a look around at rest
    const idle = 1 - this.move, look = Math.sin(this.t * 0.37) * Math.sin(this.t * 0.83) * idle * (1 - this.eat); M.neck.rotation.x = 0.1 + g2 * (0.32 - bob * 0.13) + L[0] * this.move * Math.sin(this.phase * Math.PI * 4) * 0.05 + this.eat * 1.62 + Math.sin(this.t * 1.4) * 0.012 + this.rear * 0.25; M.neck.rotation.y = look * 0.45;
    M.head.rotation.x = -0.05 - g2 * 0.3 - this.eat * 0.55 + (this.eat > 0.7 ? Math.sin(this.t * 7) * 0.05 : 0) + this.rear * 0.2; M.head.rotation.y = look * 0.35;
    this.earT -= dt; if (this.earT < 0) { this.earT = 0.8 + Math.random() * 2.5; this.earA = [Math.random() - 0.5, Math.random() - 0.5]; } M.ears.forEach((e, i) => { e.rotation.y = damp(e.rotation.y, (this.earA ? this.earA[i] : 0) * 1.4, 9, dt); e.rotation.x = damp(e.rotation.x, g2 > 0.5 || this.state === 'flee' ? -0.7 : -0.1, 6, dt); });
    const flow = Math.min(1, sp / 11); M.mane.forEach((m, i) => { m.rotation.x = -0.12 + flow * 0.95 + Math.sin(this.t * (2 + flow * 10) + i * 0.7) * (0.03 + flow * 0.14); m.rotation.z = m.userData.s * (0.52 + flow * 0.25 + Math.sin(this.t * (3 + flow * 8) + i) * 0.06 * flow); }); M.fore.rotation.x = -0.75 + flow * 1.3 + Math.sin(this.t * 6) * 0.08 * flow;
    M.tail.forEach((s, i) => { s.rotation.x = damp(s.rotation.x, (i ? 0.02 : 0.28) + flow * (i ? 0.13 : 0.85), 6, dt); s.rotation.z = Math.sin(this.t * (1.6 + flow * 7) - i * 0.6) * (0.09 + flow * 0.07) * (i ? 1 : 0.7); });
    // hoofbeats
    const beats = L[2] > 0.5 ? [0, 0.14, 0.5, 0.62] : L[1] > 0.5 ? [0, 0.5] : [0, 0.25, 0.5, 0.75]; if (this.move > 0.5 && !air) for (const q of beats) if (Math.floor(this.phase + q) !== Math.floor(before + q)) this.hoof(sp);
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  hoof(sp) {
    const g = this.game, L = g.overworld, d = this.ridden ? 0 : Math.hypot(g.player.pos.x - this.pos.x, g.player.pos.z - this.pos.z); if (g.level !== L || d > 30) return; const v = (0.55 + sp * 0.05) * Math.max(0, 1 - d / 30), wet = this.pos.y < -0.05 && !L.onBridge(this.pos.x, this.pos.z);
    if (wet) { g.audio.play('wade', { vol: v, pitch: 0.8 }); L.ripples.spawn(this.pos.x, 0, this.pos.z, 1.3, 1, 0.5); return; }
    g.audio.play('hoof', { vol: v, pitch: 0.92 + Math.random() * 0.16, s: L.surfaceAt ? L.surfaceAt(this.pos.x, this.pos.z, this.pos.y) : 'grass' });
    if (sp > 9 && Math.random() < 0.6) g.particles.dust(this.pos.x - Math.sin(this.yaw) * 0.6, this.pos.y + 0.05, this.pos.z - Math.cos(this.yaw) * 0.6, 1, L.dustColor);
  }
}
