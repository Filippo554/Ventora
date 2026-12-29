// Nonna Lenta, the snail with a hill on her back. She sleeps in the fields south of the village, shut in her shell, because
// three black thorns have grown on the road that winds up it. When the last one breaks she wakes, with Arin on her back, and
// from then on she walks a slow round of the southern fields: by day she goes, now and then she stops to graze, at night she
// sleeps. One climbs her tail and walks up the shell while she moves. save.flags: lentaSeen, spina0..2, lentaUp, lentaDono;
// save.lenta = { s: how far along her road, d: the day of the last gift, t: seconds spent on her back }
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { clamp, damp, lerp, smoothstep, dampAngle, angleDiff } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { lentaModel, thornModel, trailMesh, floorAt, wallAt, onLedge, topShape, lid, RING, RINGS, SEG, NOSE, TAIL, BASE, TOP_Y, SHELL_R, A1 } from '../entities/lenta.js';
import { Bat } from '../entities/enemies.js';
import { food, INGR } from './cooking.js';
import { glow } from './forge.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, STEP = 0.5, SPEED = 0.95, SINK = 1.02;
// her round, clockwise; she sleeps at the first point until Arin wakes her
export const ROAD = [[60, 109], [42, 105], [18, 109], [-8, 111], [-34, 118], [-56, 113], [-68, 122], [-54, 129], [-30, 132], [-8, 127], [8, 118], [26, 120], [46, 126], [63, 120]];
const SPINE = [3.1, 8.0, 14.9], RESTS = [0.24, 0.5, 0.79];
export const nearRoad = (x, z, w) => { for (let i = 0; i < ROAD.length; i++) { const a = ROAD[i], b = ROAD[(i + 1) % ROAD.length], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w) return true; } return false; };

class Spina {
  constructor(L, i) {
    this.L = L; this.i = i; this.game = L.game; this.enemy = true; this.noBestiary = true; this.alive = false; this.hp = 5; this.radius = 0.55; this.height = 1.9; this.pos = V(); this.local = onLedge(SPINE[i], 1.0); this.flash = 0; this.wob = 0; this.t = i;
    this.obj = thornModel(i + 3); this.obj.position.copy(this.local); this.obj.rotation.y = -SPINE[i] + 0.6; L.M.shell.add(this.obj);
  }
  get aimY() { return 0.9; }
  die() { } // rooted in the shell: a boss that falls elsewhere takes its followers along, not these
  hurt(d, info) {
    if (!this.alive || this.cool > 0) return false; this.cool = 0.16; const g = this.game; this.hp -= Math.max(1, d); this.flash = 1; this.wob = 1; g.audio.play('crystal', { vol: 0.9, pitch: 0.7 }); g.particles.shards(this.pos.x, this.pos.y + 1, this.pos.z, '#6a3aa0'); this.L.shiver = 1;
    if (this.hp <= 0) { this.alive = false; this.L.broken(this); } else if (this.hp < 3 && !this.bats) { this.bats = true; this.L.guard(this); } return true;
  }
  update(dt) { this.t += dt; this.cool = Math.max(0, (this.cool || 0) - dt); this.flash = damp(this.flash, 0, 9, dt); this.wob = damp(this.wob, 0, 6, dt); this.obj.rotation.z = Math.sin(this.t * 40) * 0.07 * this.wob; this.obj.userData.m.emissiveIntensity = 0.35 + 0.25 * Math.sin(this.t * 2.2) + this.flash * 2.2; if (rate(5, dt)) this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 1.2, z: this.pos.z, count: 1, spread: 0.4, velSpread: 0.25, vy: 0.5, color: '#8a4ad8', color2: '#1a0a2a', alpha: 0.7, alpha2: 0, size: 0.22, size1: 0.5, life: 1.6, additive: false }); }
}

export class Lenta {
  constructor(game) { this.game = game; this.s = 0; this.v = 0; this.sink = 1; this.t = 0; this.shy = 1; this.sleepy = 1; this.shiver = 0; this.aboard = false; this.air = 0; this.rest = 0; this.near = 999; this.hum = 0; this.ready = false; this.wave = 0; this.rise = 0; }
  get F() { return this.game.save.flags; }
  get S() { const s = this.game.save; return s.lenta || (s.lenta = { s: 0, d: -1, t: 0 }); }
  get up() { return !!this.game.save?.flags.lentaUp; }
  get left() { let n = 0; for (let i = 0; i < 3; i++) if (!this.F['spina' + i]) n++; return n; }
  get music() { return this.aboard && this.up && this.S.t > 3 ? 'lenta' : null; }

  build(ow) {
    const g = this.game, T = ow.terrain; this.ow = ow; this.T = T;
    // the road, one point every half metre: position, heading, height and side slope of the ground, all smoothed
    const n0 = ROAD.length, raw = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < n0; i++) { const q = [-1, 0, 1, 2].map((k) => ROAD[(i + k + n0) % n0]); for (let t = 0; t < 1; t += 0.01) raw.push([cr(q[0][0], q[1][0], q[2][0], q[3][0], t), cr(q[0][1], q[1][1], q[2][1], q[3][1], t)]); }
    let len = 0; const cum = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(len); } const N = this.N = Math.round(len / STEP); this.len = N * STEP; const P = this.P = []; for (let i = 0, k = 0; i < N; i++) { const d = i / N * len; while (cum[k + 1] < d) k++; const u = (d - cum[k]) / (cum[k + 1] - cum[k]), a = raw[k], b = raw[(k + 1) % raw.length]; P.push({ x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u) }); }
    for (let i = 0; i < N; i++) { const a = P[(i - 3 + N) % N], b = P[(i + 3) % N], p = P[i]; p.yaw = Math.atan2(b.x - a.x, b.z - a.z); } for (const p of P) { const c = Math.cos(p.yaw), s = -Math.sin(p.yaw), h = (k) => T.heightAt(p.x + c * k, p.z + s * k); p.h0 = (h(-1.2) + h(0) + h(1.2)) / 3; p.l0 = (h(2.4) - h(-2.4)) / 4.8; } for (let i = 0; i < N; i++) { let h = 0, l = 0, w = 0; for (let k = -4; k <= 4; k++) { const q = P[(i + k + N) % N], e = 5 - Math.abs(k); h += q.h0 * e; l += q.l0 * e; w += e; } P[i].h = h / w; P[i].sl = clamp(l / w, -0.4, 0.4); }
    const M = this.M = lentaModel(); ow.scene.add(M.root); this.rings = RING.map(() => ({ x: 0, y: 0, z: 0, yaw: 0, w: 0, t: 0, b: 0, sl: 0 })); this.mat = new THREE.Matrix4(); this.inv = new THREE.Matrix4(); this.old = new THREE.Matrix4(); this.pos = V();
    this.trail = trailMesh(P, 1.9); ow.scene.add(this.trail.o); this.halo = M.lamps.map((p) => { const q = glow('#ffb860', 0.9, 0); q.position.copy(p); M.shell.add(q); return q; }); this.lights = [new VLight('#ffb060', 0, 15, 1.5), new VLight('#ffc078', 0, 11, 1.5)]; M.shell.add(...this.lights); this.lights[1].position.set(0.6, TOP_Y + 2, -0.6);
    this.spine = SPINE.map((_, i) => new Spina(this, i)); const C = ow.collision; C.movers = C.movers || []; C.movers.push(this);
    const ent = (label, range, can, act, o = {}) => { const e = { pos: V(0, -99, 0), alive: true, update() {}, interact: { label, range, can, do: act }, ...o }; ow.staticEntities.push(e); if (!ow.entities.includes(e)) ow.entities.push(e); return e; };
    this.hand = ent('Posa la mano', 3.4, () => !this.up && !this.F.lentaSeen && g.save.flags.gotGear, () => this.touch()); this.face = ent('Accarezza', 3.6, () => this.up && this.shy < 0.75 && this.sleepy < 0.5 && !this.petT, () => this.pet());
    this.knock = M.doors.map((d, i) => ent('Bussa', 1.7, () => this.up && !this.talking, () => this.door(i))); this.ready = true; this.place(0); this.old.copy(this.mat);
  }
  // after a load or a new game
  sync() {
    if (!this.ready) return; const F = this.F; this.s = this.up ? (this.S.s || 0) % this.len : 0; this.v = 0; this.sink = this.up ? 0 : 1; this.sleepy = this.up ? 0 : 1; this.aboard = false; this.rest = 0; this.rise = 0; this.talking = false; this.petT = 0; this.trail.U.uK.value = this.up ? 1 : 0;
    this.spine.forEach((p, i) => { p.alive = !F['spina' + i] && !this.up; p.remove = false; p.hp = 5; p.bats = false; p.obj.visible = p.alive; const E = this.ow.entities; if (p.alive && !E.includes(p)) E.push(p); if (!p.alive) { const k = E.indexOf(p); if (k >= 0) E.splice(k, 1); } }); this.place(0); this.old.copy(this.mat);
  }
  P1(s) { const N = this.N, u = ((s / STEP) % N + N) % N, i = Math.floor(u), k = u - i, a = this.P[i], b = this.P[(i + 1) % N], o = this._p || (this._p = {}); o.x = lerp(a.x, b.x, k); o.z = lerp(a.z, b.z, k); o.h = lerp(a.h, b.h, k); o.sl = lerp(a.sl, b.sl, k); o.yaw = a.yaw + angleDiff(a.yaw, b.yaw) * k; return o; }

  // ---------------------------------------------------------------- where every part of her is
  place(dt) {
    const M = this.M, s = this.s, d = this.sink, sh = M.shell; let h = 0, sl = 0, w = 0; for (let k = -5; k <= 5; k += 1) { const p = this.P1(s + k), e = 6 - Math.abs(k); h += p.h * e; sl += p.sl * e; w += e; } h /= w; sl /= w; const f = this.P1(s + 5), fx = f.x, fz = f.z, fh = f.h, b = this.P1(s - 5), yaw = Math.atan2(fx - b.x, fz - b.z), slope = (fh - b.h) / 10, c = this.P1(s), breathe = Math.sin(this.t * (d > 0.5 ? 0.9 : 1.5)) * 0.035;
    this.pos.set(c.x, h - d * SINK + breathe + 0.05, c.z); this.yaw = yaw; M.root.position.set(this.pos.x, 0, this.pos.z); sh.position.set(0, this.pos.y, 0); const sway = this.v * 0.022; sh.rotation.set(-Math.atan(slope) * 0.85 + Math.sin(this.t * 1.7) * sway * 0.5, yaw + Math.sin(this.t * 40) * 0.004 * this.shiver, Math.atan(sl) * 0.8 + Math.sin(this.t * 0.85) * sway + Math.sin(this.t * 34) * 0.006 * this.shiver); M.root.updateMatrixWorld(true); this.mat.copy(sh.matrixWorld); this.inv.copy(this.mat).invert();
    // the rings of the body, each on its own point of the road; asleep, the front is drawn in under the shell
    const R = this.rings, squeeze = 1 - 0.1 * Math.max(0, Math.sin(this.wave)) * this.v; for (let i = 0; i < RINGS; i++) {
      let z = RING[i].z; const [pw, pt, pb] = RING[i].p, front = smoothstep(2, 6, z); if (z > 3) z = lerp(z, 3 + (z - 3) * 0.2, d); else if (z < -8) z = lerp(z, -8 + (z + 8) * 0.72, d); const p = this.P1(s + z * squeeze), o = R[i], und = Math.sin(this.wave * 1 - z * 1.15), hi = smoothstep(8.4, 11, RING[i].z), nod = hi * Math.sin(this.t * 0.8) * 0.09 - this.sleepy * hi * 1.35; o.x = p.x; o.z = p.z; o.yaw = p.yaw; o.sl = p.sl * (1 - hi * 0.7); o.w = pw * (1 + und * 0.035 * Math.min(1, this.v)) * (1 - d * front * 0.35); const base = p.h; o.t = base + pt * (1 - d * 0.42) + nod + und * 0.045 * Math.min(1, this.v) - d * front * 0.7; o.b = base + pb * (1 - this.sleepy * 0.9) + (pb > 0 ? nod * 0.3 : 0) - (pb > 0 ? 0 : 0.35);
      const root = smoothstep(-11.6, -7.6, RING[i].z) * smoothstep(-5, -6.5, RING[i].z); if (root > 0) { const q = V(0, 2.28, -Math.min(7.9, -Math.min(-1, RING[i].z))).applyMatrix4(this.mat); o.t = lerp(o.t, q.y - Math.max(0, -7.7 - RING[i].z) * 0.34, root); } }
    // the skin
    const G = M.body.geometry, A = G.attributes.position.array, NN = G.attributes.normal.array, ox = this.pos.x, oz = this.pos.z, S1 = SEG + 1; if (dt === 0 || this.near < 130) {
      for (let i = 0; i < RINGS; i++) { const o = R[i], cx = Math.cos(o.yaw), cz = -Math.sin(o.yaw), n = R[Math.min(RINGS - 1, i + 1)], p = R[Math.max(0, i - 1)], dz = Math.max(0.05, Math.hypot(n.x - p.x, n.z - p.z)), dw = (n.w - p.w) / dz, dtp = (n.t - p.t) / dz, fx2 = Math.sin(o.yaw), fz2 = Math.cos(o.yaw); for (let j = 0; j < S1; j++) {
        const a = j / SEG * TAU, ca = Math.cos(a), sa = Math.sin(a), q = (i * S1 + j) * 3; let x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.8) * o.w, y; if (sa >= 0) y = lerp(o.b + (o.t - o.b) * 0.12, o.t, topShape(x / Math.max(o.w, 0.01))); else { x *= 1 + 0.1 * smoothstep(-0.5, 0, sa); y = lerp(o.b + (o.t - o.b) * 0.12, o.b, Math.pow(-sa, 0.7)); } if (sa < 0.05 && sa > -0.4) x *= 1.05; y += o.sl * x;
        A[q] = o.x + cx * x - ox; A[q + 1] = y; A[q + 2] = o.z + cz * x - oz; const nx = ca * Math.abs(ca), ny = sa * (sa > 0 ? Math.max(0.35, o.w / Math.max(0.3, o.t - o.b)) : 1), nz = -(sa > 0 ? dtp * sa : 0) - dw * Math.abs(ca), l = 1 / Math.hypot(nx, ny, nz); NN[q] = (cx * nx + fx2 * nz) * l; NN[q + 1] = ny * l; NN[q + 2] = (cz * nx + fz2 * nz) * l; } }
      G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; }
    // the head rides on the ring behind the nose
    const k = R[RINGS - 9], H = M.head; H.position.set(k.x - ox, lerp(k.b, k.t, 0.62), k.z - oz); H.rotation.set(0, k.yaw + (this.turn || 0) * 0.25, -Math.atan(k.sl)); const vis = smoothstep(0.75, 0.3, d); H.visible = vis > 0.01; H.scale.setScalar(Math.max(0.01, vis));
  }
  eyes(dt) {
    const g = this.game, M = this.M, p = g.player.pos, H = M.head, w = H.getWorldPosition(this._h || (this._h = V())), dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz), rel = clamp(angleDiff(H.rotation.y, Math.atan2(dx, dz)), -1.3, 1.3), sees = d < 17 && this.sleepy < 0.4 && !this.aboard; this.turn = damp(this.turn || 0, sees && d > 4 ? rel : Math.sin(this.t * 0.31) * 0.5, 1.6, dt); const fast = Math.hypot(g.player.vel.x, g.player.vel.z) > 3.4;
    const scared = this.petT > 0 ? 0 : this.sleepy > 0.5 ? 1 : sees && d < 5 && fast ? 0.95 : 0; this.shy = damp(this.shy, scared, scared > this.shy ? 9 : 0.9, dt); this.blinkT = (this.blinkT ?? 3) - dt; if (this.blinkT < 0) this.blinkT = 2.5 + Math.random() * 5; const bl = this.blinkT < 0.22 ? Math.sin(this.blinkT / 0.22 * Math.PI) : 0;
    for (const e of M.eyes) { const c = 1 - this.shy * 0.82; e.root.rotation.set(0.2 + this.shy * 0.5, 0, -e.s * (0.26 + 0.05 * Math.sin(this.t * 0.9 + e.s))); e.links.forEach((l, i) => { l.scale.y = i ? 1 : 1; l.position.y = i ? 2.35 / 6 * c : 0; l.rotation.x = Math.sin(this.t * 1.3 - i * 0.5 + e.s) * 0.035 + (sees && d < 9 ? 0.07 : 0.0) * c; l.rotation.z = Math.sin(this.t * 0.8 - i * 0.6 + e.s * 2) * 0.04; }); e.tip.position.y = 2.35 / 6 * c;
      const B = e.ball; B.rotation.set(0, 0, 0); B.updateWorldMatrix(true, false); const at = sees ? V(p.x, p.y + 1.1, p.z) : V(0, 0, 9).applyEuler(new THREE.Euler(Math.sin(this.t * 0.4) * 0.2, H.rotation.y + this.turn, 0)).add(B.getWorldPosition(V())); const l = B.parent.worldToLocal(at).sub(B.position).normalize(); B.rotation.set(-Math.asin(clamp(l.y, -0.8, 0.8)), Math.atan2(l.x, Math.max(0.15, l.z)), 0); lid(e, Math.max(this.sleepy, this.petT > 0 ? 0.86 : 0, bl, this.shy * 0.5)); }
    for (const e of M.feelers) { e.root.rotation.set(1.35, 0, -e.s * 0.5); e.links.forEach((l, i) => { l.position.y = i ? 0.72 / 6 * (1 - this.shy * 0.6) : 0; l.rotation.x = Math.sin(this.t * 2.6 - i * 0.7 + e.s) * 0.1; l.rotation.z = Math.sin(this.t * 1.9 - i + e.s) * 0.07; }); }
  }

  // ---------------------------------------------------------------- a floor that moves
  far(x, z) { return Math.abs(x - this.pos.x) > 16 || Math.abs(z - this.pos.z) > 16; }
  // the part of the body beside a point: how far across, and between which rings
  beside(x, z) {
    const R = this.rings, o = this._b || (this._b = {}); let best = 1e9, k = 0; for (let i = 0; i < RINGS; i += 2) { const q = (R[i].x - x) ** 2 + (R[i].z - z) ** 2; if (q < best) { best = q; k = i; } } if (best > 30) return null; const fw = Math.sin(R[k].yaw) * (x - R[k].x) + Math.cos(R[k].yaw) * (z - R[k].z); const n = clamp(k + (fw > 0 ? 2 : -2), 0, RINGS - 1), a = R[Math.min(k, n)], b = R[Math.max(k, n)]; if (a === b) return null; const dx = b.x - a.x, dz = b.z - a.z, u = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz); if (u < -0.02 || u > 1.02) return null;
    const v = clamp(u, 0, 1), yaw = a.yaw + angleDiff(a.yaw, b.yaw) * v; o.w = lerp(a.w, b.w, v); o.t = lerp(a.t, b.t, v); o.b = lerp(a.b, b.b, v); o.sl = lerp(a.sl, b.sl, v); o.x = (x - lerp(a.x, b.x, v)) * Math.cos(yaw) - (z - lerp(a.z, b.z, v)) * Math.sin(yaw); o.cx = Math.cos(yaw); o.cz = -Math.sin(yaw); o.y = Math.abs(o.x) < o.w ? lerp(o.b + (o.t - o.b) * 0.12, o.t, topShape(o.x / o.w)) + o.sl * o.x : -1e9; return o;
  }
  // the shell is tilted: walk the point up and down until it sits on the floor of the shell
  shellTop(x, z, lim) { const q = this._q || (this._q = V()), w = this._w || (this._w = V()); let y = Math.min(lim, this.pos.y + 6), out = -1e9; for (let i = 0; i < 4; i++) { q.set(x, y, z).applyMatrix4(this.inv); const f = floorAt(q.x, q.z, lim - this.pos.y + 0.9); if (f < -1e8) return out; w.set(q.x, f, q.z).applyMatrix4(this.mat); if (w.y <= lim) out = w.y; else out = -1e9; if (Math.abs(w.y - y) < 0.004) break; y = w.y; } return out; }
  top(x, z, lim) { if (!this.ready || this.far(x, z) || this.game.player?.horse) return -1e9; let h = this.shellTop(x, z, lim); const b = this.beside(x, z); if (b && b.y <= lim && b.y > h) h = b.y; return h; }
  push(x, z, r, y, hgt) {
    if (!this.ready || this.far(x, z)) return null; let hit = false; const q = V(x, y, z).applyMatrix4(this.inv); if (this.pos.y + BASE < y + hgt) { const need = wallAt(q.x, q.z, q.y, r), d = Math.hypot(q.x, q.z); if (need > 0 && d > 1e-3) { q.x *= need / d; q.z *= need / d; q.applyMatrix4(this.mat); x = q.x; z = q.z; hit = true; } }
    const b = this.beside(x, z); if (b && Math.abs(b.x) < b.w + r && b.b < y + hgt) { const e = lerp(b.b, b.t, 0.55); if ((Math.abs(b.x) < b.w && b.y > y + 0.62) || (Math.abs(b.x) >= b.w && e > y + 0.62)) { const to = (b.x < 0 ? -1 : 1) * (b.w + r) - b.x; x += b.cx * to; z += b.cz * to; hit = true; } } return hit ? { x, z } : null;
  }
  // for the camera: where a line enters the shell
  ray(a, b) { if (!this.ready || this.near > 24) return 1; const p = V(), n = 16; for (let i = 1; i <= n; i++) { p.lerpVectors(a, b, i / n).applyMatrix4(this.inv); if (p.y < BASE || p.y > TOP_Y) continue; const f = floorAt(p.x, p.z), r = wallAt(p.x, p.z, p.y - 0.55, 0.25); if (r > 0 && f > p.y) return Math.max(0.02, (i - 1) / n); } return 1; }

  // ---------------------------------------------------------------- the story
  objective() { if (this.up || !this.F.lentaSeen) return; const n = this.left; this.game.ui.objective(n ? `Spezza le spine nere sul guscio (${3 - n} di 3)` : 'Guarda che cosa si muove sotto di te'); }
  markers(out) { if (!this.ready || !this.F.gotGear) return; if (!this.up) out.push({ x: this.pos.x, z: this.pos.z, color: this.F.lentaSeen ? '#c88aff' : '#a8d070', shape: this.F.lentaSeen ? 'star' : undefined }); else out.push({ x: this.pos.x, z: this.pos.z, color: '#ffd9a0' }); }
  async touch() {
    const g = this.game; this.F.lentaSeen = true; this.shiver = 1; g.audio.play('lenta', { vol: 0.7, pitch: 0.8 }); g.camRig.shake(0.08, 0.8);
    await g.say([{ s: '', t: 'Sembrava una collina. Invece è liscia, ed è tiepida. Sotto la mano, molto piano, qualcosa batte.' }, { s: '', t: 'È un guscio. Un guscio grande come una casa, con una strada che gli gira intorno fino in cima.' }, { s: '', t: 'Sulla strada sono cresciute delle spine nere. Ogni volta che il guscio respira, si stringono un po\' di più.' }]); this.objective(); g.saveGame();
  }
  guard(sp) { const g = this.game, n = sp.i ? 2 : 1; for (let k = 0; k < n; k++) { const b = new Bat(g, sp.pos.x + (k ? 1.5 : -1.5), sp.pos.z + 1.5, { flyH: Math.max(3.2, sp.pos.y - this.T.heightAt(sp.pos.x, sp.pos.z) + 1.9) }); b.pos.y = sp.pos.y + 2.4; b.lenta = true; g.addEntity(b); g.particles.death?.(b.pos.x, b.pos.y, b.pos.z, '#8a4ad8'); } g.audio.play('moth', { vol: 1.2 }); }
  broken(sp) {
    const g = this.game, p = sp.pos; this.F['spina' + sp.i] = true; this.F.lentaSeen = true; sp.obj.visible = false; g.player.setLock(null); g.audio.play('crystal', { vol: 1.2, pitch: 0.5 }); g.audio.play('secret', { vol: 0.8 }); for (const c of ['#6a3aa0', '#2a1a3a', '#a070e0']) g.particles.shards(p.x, p.y + 1, p.z, c); g.particles.magic(p.x, p.y + 1, p.z, '#c89aff', 60); g.hitStop(0.12); g.camRig.shake(0.3, 0.6); this.shiver = 1.6; const E = this.ow.entities, k = E.indexOf(sp); if (k >= 0) setTimeout(() => { const j = E.indexOf(sp); if (j >= 0) E.splice(j, 1); }, 0);
    this.objective(); g.saveGame(); if (this.left === 0) this.wake(); else { g.audio.play('lenta', { vol: 0.9, pitch: 0.9 }); g.ui.toast(this.left === 2 ? 'Il guscio trema. Da qualche parte, qualcuno ha sospirato.' : 'Il guscio si scalda. Manca una spina sola.', 3200); }
  }
  // she rises with Arin on her back
  async wake() {
    const g = this.game, W = (x, y, z) => V(x, y, z).applyMatrix4(this.mat); if (this.waking) return; this.waking = true; for (const e of this.ow.entities) if (e.lenta && e.alive) e.hurt(99, { dir: V(0, 0, 1), kind: 'sword' }); await wait(900);
    await g.cutscene(async () => {
      g.audio.stopMusic(1); const A = W(-15, 5, 17); g.camRig.setCut(A, W(0, 3.5, 0), 1, { snap: true, drift: V(0.5, 0.25, 0.2) }); g.camRig.shake(0.16, 7); g.audio.play('stomp', { pitch: 0.4 }); await wait(1500); this.rise = 1; g.audio.play('lenta', { vol: 1.2, pitch: 0.7 }); await wait(5200);
      const h = this.rings[RINGS - 9], fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); g.camRig.setCut(V(h.x + fx * 9 + fz * 3.5, h.t + 0.9, h.z + fz * 9 - fx * 3.5), V(h.x, h.t + 0.7, h.z), 1.2, { snap: true, drift: V(-fx * 0.35, 0.05, -fz * 0.35) }); await wait(1300); this.F.lentaUp = true; this.openEyes = true; await wait(2400); g.audio.play('lenta', { vol: 1.1, pitch: 1.1 }); g.ui.areaTitle('Nonna Lenta', 'La collina che cammina'); await wait(3600);
    });
    this.S.s = 0; this.waking = false; g.audio.play('fanfare'); g.ui.objective('Sali e scendi quando vuoi: Nonna Lenta fa il giro dei prati a sud'); g.saveGame(); g.updateMusic(true); g.ui.toast('Si sale dalla coda, anche mentre cammina. Sul guscio c\'è qualche porta: prova a bussare.', 5200);
  }
  async pet() { const g = this.game; this.petT = 3.2; g.audio.play('lenta', { vol: 0.9, pitch: 1.25 }); const h = this._h; for (let i = 0; i < 3; i++) { g.particles.emit({ x: h.x, y: h.y + 1.2, z: h.z, count: 6, spread: 0.7, velSpread: 0.5, vy: 1.2, color: '#ff9ab8', color2: '#ffd0a0', size: 0.16, size1: 0.03, life: 1.5 }); await wait(420); } if (!this.F.lentaPet) { this.F.lentaPet = true; g.ui.toast('Nonna Lenta chiude gli occhi. Le piaci.', 3000); g.saveGame(); } }
  async door(i) {
    const g = this.game, D = this.M.doors[i], S = this.S, day = S.n || 0; if (this.talking) return; this.talking = true; g.audio.play('knock', { vol: 0.8 }); await wait(650); D.want = 1; g.audio.play('door', { vol: 0.35, pitch: 1.8 }); await wait(500);
    if (!this.F.lentaDono) {
      await g.say([{ s: '', t: 'La porta si apre di un dito. Dentro c\'è un profumo di zuppa, e un omino alto come uno stivale.' }, { s: '', t: '«Ah, sei tu che hai tolto le spine! Da quando Nonna dormiva non si vedeva più un tramonto nuovo.»' }, { s: '', t: '«Abitiamo qui da sempre. La casa cammina, e noi stiamo comodi. Tieni: l\'abbiamo cucito in trenta. È venuto un po\' grande.»' }]); this.F.lentaDono = true; const D2 = g.save.dream || (g.save.dream = {}); (D2.cloaks = D2.cloaks || {}).lenta = true; D2.cloak = 'lenta'; g.player.setCloak('lenta'); g.audio.play('heartContainer'); g.particles.magic(g.player.pos.x, g.player.pos.y + 1, g.player.pos.z, '#ffd9a0', 50); await g.say([{ s: '', t: 'Hai ricevuto il <b>Manto della Chiocciola</b>! Lo ritrovi a casa, insieme agli altri.' }]); S.d = day; g.saveGame();
    } else if (S.d !== day && i === 1) { S.d = day; const K = Object.keys(INGR), k = K[(day * 7 + 3) % K.length]; g.cooking.give(k, 2); g.audio.play('smallItem'); await g.say([{ s: '', t: `«Oggi cuciniamo noi, ma ne è avanzato. Prendi, prendi!» Dalla porta escono due volte: ${INGR[k].name}.` }]); g.saveGame(); } else {
      const L = [['«Chi è? Se è il vento, siamo al completo.»', '«Hai pulito le scarpe? Il pianerottolo è appena lavato.»', '«Piano con quella spada: qui i vasi sono di famiglia.»'], ['«La zuppa è alle sette. Le sette nostre, non le tue.»', '«Ieri dalla finestra si vedeva il lago. Domani chissà.»', '«Mio nonno diceva: chi va piano vede due volte.»'], ['«Quassù si paga il panorama. Scherzo! Però una volta ci abbiamo pensato.»', '«Se senti russare, è lei. Se senti cantare, è mia zia.»', '«Occhio al gradino: si muove. Tutto si muove, qui.»']][i]; this.say1 = ((this.say1 ?? -1) + 1) % 3; await g.say([{ s: '', t: L[this.say1] }]); }
    D.want = 0; this.talking = false;
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    const g = this.game, ow = this.ow; if (!this.ready || !g.save) return; if (ow.sky.isNight) this.wasNight = true; else if (this.wasNight) { this.wasNight = false; if (this.up) this.S.n = (this.S.n || 0) + 1; } const p = g.player, here = g.level === ow, title = g.mode === 'title', night = ow.sky.isNight, M = this.M; M.root.visible = here; this.trail.o.visible = here && this.up; if (!here || !dt) return; this.t += dt; const d = this.near = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    this.shiver = damp(this.shiver, 0, 2.2, dt); this.petT = Math.max(0, (this.petT || 0) - dt); const awake = this.up || this.openEyes; if (this.up) this.openEyes = false;
    // walking, grazing, sleeping
    const F = this.s / this.len; if (this.up && this.rest <= 0) for (const r of RESTS) if (F >= r && F < r + 0.004 && this.lastRest !== r) { this.rest = 24; this.lastRest = r; } this.rest -= dt; const asleep = this.up && night && !this.aboard, go = this.up && !this.waking && !asleep && this.rest <= 0 && !(this.petT > 0) && !this.talking && this.shy < 0.8; this.v = damp(this.v, go ? SPEED : 0, 0.7, dt); this.s = (this.s + this.v * dt * (1 + 0.35 * Math.sin(this.wave))) % this.len; this.wave += dt * (0.8 + this.v * 1.6);
    const want = this.up || this.rise ? (asleep ? 0.35 : 0) : 1; this.sink += clamp(want - this.sink, -dt * 0.19, dt * 0.1); this.sleepy = damp(this.sleepy, !awake || asleep ? 1 : 0, 1.5, dt);
    this.old.copy(this.mat); const oldYaw = this.yaw; this.place(dt); if (d < 60 || title) this.eyes(dt);
    this.carry(dt, oldYaw);
    // what lives on her: thorns, doors, lanterns
    if (!this.up && (this.inT = (this.inT || 0) - dt) < 0) { this.inT = 0.5; for (const q of this.spine) if (q.alive && (q.remove || !ow.entities.includes(q))) { q.remove = false; if (!ow.entities.includes(q)) ow.entities.push(q); } } // the list of foes is emptied at every return to the valley
    for (const q of this.spine) if (q.obj.visible) q.pos.copy(q.local).applyMatrix4(this.mat); const X = V(); M.doors.forEach((D, i) => { this.knock[i].pos.copy(onLedge(D.a, 1.15)).applyMatrix4(this.mat); D.open = damp(D.open, D.want ? 1 : 0, 5, dt); D.leaf.rotation.y = -D.open * 1.25; if (d < 34 && this.up && rate(2.2, dt)) { X.copy(D.smoke); D.G.localToWorld(X); g.particles.emit({ x: X.x, y: X.y, z: X.z, count: 1, spread: 0.03, velSpread: 0.08, vy: 0.55, color: '#e8e4dc', color2: '#c8ccd0', alpha: 0.2, alpha2: 0, size: 0.1, size1: 0.5, life: 1.9, additive: false }); } });
    const tail = this.rings[3]; this.hand.pos.set(tail.x, tail.t, tail.z); if (this.near > 9 && !this.up) this.hand.pos.set(this.pos.x + (p.pos.x - this.pos.x) / Math.max(1, d) * SHELL_R, p.pos.y, this.pos.z + (p.pos.z - this.pos.z) / Math.max(1, d) * SHELL_R); const nose = this.rings[RINGS - 4]; this.face.pos.set(nose.x, p.pos.y, nose.z);
    const lit = this.up && (night || ow.sky.time < 0.27 || ow.sky.time > 0.73) ? 1 : this.up ? 0.12 : 0; this.lamp = damp(this.lamp || 0, lit, 1.2, dt); M.lampM.emissiveIntensity = this.lamp * 2.4; for (const h of this.halo) h.material.opacity = this.lamp * 0.4; let bi = 0, bd = 1e9; if (d < 40) M.lamps.forEach((l, i) => { const q = X.copy(l).applyMatrix4(this.mat).distanceToSquared(p.pos); if (q < bd) { bd = q; bi = i; } }); this.lights[0].position.copy(M.lamps[bi]).multiplyScalar(1.02).y += 0.75; this.lights[0].intensity = this.lamp * (d < 40 ? 4.2 : 0); this.lights[1].intensity = this.lamp * (d < 40 ? 6 : 0);
    const U = this.trail.U; U.uT.value = this.t; U.uS.value = (((this.s + TAIL + 1) / STEP) % this.N + this.N) % this.N; U.uK.value = damp(U.uK.value, this.up ? 1 : 0, 0.5, dt); U.uDay.value = damp(U.uDay.value, night ? 0.25 : 1, 1, dt);
    // sounds: a soft wet step, and now and then she hums
    if (d < 30 && this.v > 0.3) { const k = Math.floor(this.wave / TAU); if (k !== this.beat) { this.beat = k; g.audio.play('squelch', { vol: 0.5 * (1 - d / 30) }); const f = this.rings[RINGS - 18]; g.particles.dust(f.x, f.b + 0.35, f.z, 3, '#a8b070'); } } if (this.up && !asleep && (this.hum -= dt) < 0 && d < 45) { this.hum = 16 + Math.random() * 18; g.audio.play('lenta', { vol: 0.55 * (1 - d / 60), pitch: 1 }); } if ((!this.up || asleep) && d < 22 && (this.hum -= dt) < 0) { this.hum = 6.5; g.audio.play('snore', { vol: 0.4 * (1 - d / 22) }); }
    if (this.aboard && this.up) { this.S.t += dt; } if ((this.saveT = (this.saveT || 0) - dt) < 0) { this.saveT = 2; if (this.up) this.S.s = Math.round(this.s * 10) / 10; } const m = this.music; if (m !== this.mus) { this.mus = m; if (g.mode === 'play') g.updateMusic(true); }
  }
  // whoever stands on her goes where she goes
  carry(dt, oldYaw) {
    const p = this.game.player, g = this.game; if (this.near > 17 || p.horse || p.aboard || g.level !== this.ow) { this.aboard = false; this.air = 0; return; } const q = this._c || (this._c = V()), P = p.pos; const was = this.aboard; if (p.state === 'glide' || p.state === 'whale') { this.aboard = false; return; }
    q.copy(P).applyMatrix4(this.inv2 || this.inv); const t0 = this.lastTop ?? -1e9; if (was) { q.copy(P).applyMatrix4(this._oi.copy(this.old).invert()).applyMatrix4(this.mat); const dy = angleDiff(oldYaw, this.yaw); P.x = q.x; P.z = q.z; if (p.onGround) { const h = this.top(P.x, P.z, q.y + 0.55); if (h > -1e8 && Math.abs(h - q.y) < 0.6) P.y = h; else P.y = q.y; } else P.y += q.y - P.y; p.yaw += dy; g.camRig.yaw += dy; p.obj.position.copy(P); }
    else if (!this._oi) this._oi = new THREE.Matrix4(); const h = this.top(P.x, P.z, P.y + 0.4), on = p.onGround && h > -1e8 && Math.abs(h - P.y) < 0.3; if (on) { this.aboard = true; this.air = 0; } else if (this.aboard && (this.air += dt) > 1.1) this.aboard = false; if (this.aboard && p.onGround && !on) this.aboard = false; this.lastTop = t0;
    if (!this.aboard) { const r = this.push(P.x, P.z, p.radius, P.y, 1.6); if (r) { P.x = r.x; P.z = r.z; } }
  }
}
