// The company of the Shadow Theatre: cardboard figures on rods. Wolves of the wood, ravens, spiders on their thread, the tin-hatted
// puppet with a spear, and The Hands: the runaway shadow of the puppeteer, who can be a wolf, an eagle, a spider, all with ten fingers.
// Everything is flat, lives in the plane z = 0 and turns around by showing its back, the way puppets do.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { asta, curva, forma, ombra, sagoma, tondo } from '../world/ombre.js';
import { clamp, damp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, LUCE = '#ffeaa8', INK = '#0b0507';
const nodo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const met = (p, shapes, c = INK, a = 1, z = 0) => { const m = sagoma(shapes, ombra(c, a), z); p.add(m); return m; };
const sign = (v) => (v < 0 ? -1 : 1);

class Figura extends Enemy {
  constructor(game, x, y, o) { super(game, x, 0, o); this.pos.set(x, y, 0); this.home = this.pos.clone(); this.dir = -1; this.B = nodo(this.obj); this.deathColor = '#ff9a4a'; this.obj.position.copy(this.pos); this.game.secondo?.gild?.(this); }
  // the rod that holds the figure up, from below
  canna(x, y) { met(this.B, [asta(x, y, x - 0.7, y - 14, 0.05)], INK, 0.42, -0.06); }
  get dx() { return this.player.pos.x - this.pos.x; } get dy() { return this.player.pos.y - this.pos.y; }
  figura(dt) { this.B.rotation.y = damp(this.B.rotation.y, this.dir > 0 ? 0 : PI, 12, dt); this.obj.position.copy(this.pos); const f = this.flashT > 0; if (f !== !!this.lampo) { this.lampo = f; this.B.traverse((m) => { if (!m.isMesh) return; if (f) { m.userData.m = m.material; m.material = ombra('#fff2c8'); } else if (m.userData.m) m.material = m.userData.m; }); } }
  hurt(d, i) { const r = super.hurt(d, i); if (r) { this.game.level.clap = Math.min(1.4, (this.game.level.clap || 0) + 0.35); } return r; }
}

// ---------------------------------------------------------------- the wolf of the wood
export class LupoOmbra extends Figura {
  constructor(game, x, y, o = {}) {
    super(game, x, y, { hp: 3, radius: 0.8, height: 1.3, aggro: 10, drops: [['heart', 0.45], ['gem', 0.5]] }); this.bestiaryId = 'lupoombra'; this.range = o.range ?? 4; const B = this.B; this.canna(0, 0.9);
    met(B, [curva([[-1.0, 0.86], [-0.7, 1.16], [0, 1.08], [0.45, 1.3], [0.85, 1.28], [0.92, 0.75], [0.5, 0.5], [-0.25, 0.7], [-0.8, 0.52], [-1.05, 0.7]]), forma([[0.1, 1.06], [0.18, 1.42], [0.36, 1.2], [0.46, 1.52], [0.62, 1.24], [0.76, 1.46], [0.85, 1.1]])]); this.tail = nodo(B, -0.9, 0.9); met(this.tail, [curva([[0.1, 0.1], [-0.4, 0.2], [-1, 0.42], [-1.1, 0.24], [-0.6, -0.06], [0.05, -0.1]])]);
    met(B, [tondo(0.06, -0.55, 0.86), tondo(0.06, -0.3, 0.9), tondo(0.06, -0.05, 0.9), forma([[0.2, 0.84], [0.42, 0.98], [0.64, 0.84], [0.42, 0.72]])], '#ffd890', 0.7, 0.02); const H = this.H = nodo(B, 0.74, 1.12); met(H, [forma([[-0.34, -0.26], [-0.26, 0.24], [-0.02, 0.3], [0.02, 0.66], [0.2, 0.36], [0.36, 0.28], [0.98, 0.1], [1.02, 0], [0.9, -0.05], [0.32, -0.06], [0.2, -0.34]])]); this.eye = met(H, [forma([[0.22, 0.14], [0.4, 0.1], [0.26, 0.05]])], LUCE, 1, 0.03); this.J = nodo(H, 0.24, -0.06); met(this.J, [forma([[-0.06, 0], [0.62, -0.01], [0.6, -0.09], [0.1, -0.2]]), forma([[0.5, -0.02], [0.55, 0.09], [0.6, -0.02]])]);
    this.legs = [[-0.72, 0.68, 0.95], [-0.56, 0.66, 0.9], [0.52, 0.66, 1], [0.7, 0.68, 0.95]].map(([a, b]) => { const h = nodo(B, a, b), k = nodo(h, 0, -0.34); met(h, [asta(0, 0, 0, -0.34, 0.26, 0.15)]); met(k, [asta(0, 0, 0, -0.3, 0.13, 0.09), forma([[-0.07, -0.26], [0.17, -0.34], [-0.07, -0.34]])]); return [h, k]; }); this.w = 0;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) { this.figura(dt); return; } const dx = this.dx, near = Math.abs(dx) < 9.5 && Math.abs(this.dy) < 3 && this.game.mode === 'play'; let v = 0, crouch = 0, jaw = 0.12;
    if (!(this.dazeT > 0)) switch (this.state) {
      case 'idle': v = 1.3; if (Math.abs(this.pos.x - this.home.x) > this.range) this.dir = -sign(this.pos.x - this.home.x); if (this.bumped) { this.dir *= -1; this.bumped = false; } if (near) { this.setState('corre'); this.game.audio.play('growl', { vol: 0.5, pitch: 1.2 }); } break;
      case 'corre': this.dir = Math.abs(dx) > 0.5 ? sign(dx) : this.dir; v = 5; jaw = 0.35; if (Math.abs(dx) < 3.6 && this.grounded !== false) this.setState('punta'); else if (!near && this.st > 1.5) this.setState('idle'); break;
      case 'punta': crouch = 1; jaw = 0.5; if (this.st > 0.42) { this.setState('salta'); this.vy = 7.4; this.lv = this.dir * clamp(Math.abs(dx) * 1.9, 5, 8.6); this.game.audio.play('swing', { vol: 0.5, pitch: 0.8 }); } break;
      case 'salta': v = Math.abs(this.lv); jaw = 0.8; this.touchPlayer(2, 8); if (this.st > 0.2 && this.grounded) this.setState('ansima'); break;
      case 'ansima': jaw = 0.25 + Math.sin(this.t * 14) * 0.12; if (this.st > 0.85) this.setState(near ? 'corre' : 'idle'); break;
    }
    this.vel.x = Math.abs(this.knock.x) > 0.1 ? this.vel.x : this.dir * v; this.move(dt); this.w += dt * (2.5 + v * 2.2); const air = this.grounded === false; this.legs.forEach(([h, k], i) => { const a = Math.sin(this.w + [0, 2.6, 3.4, 0.7][i]) * Math.min(0.75, v * 0.17); h.rotation.z = damp(h.rotation.z, air ? (i > 1 ? 0.9 : -0.9) : crouch ? (i > 1 ? 0.5 : -0.3) : a, 18, dt); k.rotation.z = damp(k.rotation.z, air ? 0.2 : crouch ? -0.7 : -Math.max(0, -Math.cos(this.w + i)) * 0.6 * Math.min(1, v), 18, dt); }); this.B.position.y = damp(this.B.position.y, crouch ? -0.16 : Math.abs(Math.sin(this.w)) * 0.05 * Math.min(1, v), 16, dt); this.J.rotation.z = damp(this.J.rotation.z, -jaw, 16, dt); this.H.rotation.z = damp(this.H.rotation.z, crouch ? -0.25 : air ? 0.15 : 0.05, 9, dt); this.tail.rotation.z = Math.sin(this.t * 3) * 0.12 - (v > 3 ? 0.35 : 0); this.eye.scale.y = crouch ? 1.6 : 1; this.figura(dt);
  }
}

// ---------------------------------------------------------------- the raven
export class CorvoOmbra extends Figura {
  constructor(game, x, y, o = {}) {
    super(game, x, y, { hp: 1, radius: 0.55, height: 0.9, aggro: 9, drops: [['heart', 0.3], ['gem', 0.4]] }); this.bestiaryId = 'corvoombra'; this.flying = true; this.off = Math.random() * TAU; this.span = o.span ?? 3; const B = this.B; this.canna(0, 0.3);
    met(B, [curva([[-0.75, 0.38], [-0.3, 0.62], [0.35, 0.7], [0.62, 0.55], [0.4, 0.28], [-0.2, 0.2]]), tondo(0.24, 0.56, 0.68), forma([[0.72, 0.78], [1.18, 0.6], [0.74, 0.58]]), forma([[-0.6, 0.5], [-1.35, 0.52], [-1.2, 0.34], [-1.3, 0.2], [-0.55, 0.28]])]); this.eye = met(B, [tondo(0.055, 0.62, 0.74)], LUCE, 1, 0.03); this.W = [0, 1].map((i) => { const w = nodo(B, 0.02 - i * 0.12, 0.52, -0.02 * i); met(w, [forma([[-0.3, 0], [0.32, 0], [0.36, 0.5], [0.1, 1.15], [-0.36, 1.62], [-0.34, 1.2], [-0.62, 1.34], [-0.52, 0.92], [-0.8, 0.98], [-0.62, 0.5], [-0.82, 0.42]])]); met(w, [asta(0.12, 0.2, -0.1, 0.95, 0.05), asta(-0.12, 0.15, -0.36, 0.8, 0.05)], '#ffd890', 0.55, 0.02); return w; });
  }
  update(dt) {
    if (!this.baseUpdate(dt)) { this.figura(dt); return; } const p = this.player.pos, play = this.game.mode === 'play'; let fl = 7; if (!(this.dazeT > 0)) switch (this.state) {
      case 'idle': { const x = this.home.x + Math.sin(this.t * 0.7 + this.off) * this.span; this.dir = Math.cos(this.t * 0.7 + this.off) > 0 ? 1 : -1; this.pos.x = damp(this.pos.x, x, 3, dt); this.pos.y = damp(this.pos.y, this.home.y + Math.sin(this.t * 1.7 + this.off) * 0.4, 3, dt); if (play && this.st > 1.4 && Math.abs(this.dx) < 7.5 && this.dy < 1 && this.dy > -9) { this.setState('gracchia'); this.dir = sign(this.dx); this.game.audio.play('eagle', { vol: 0.35, pitch: 0.7 }); } break; }
      case 'gracchia': fl = 16; this.pos.y += dt * 1.2; if (this.st > 0.55) { this.setState('tuffo'); this.a = [this.pos.x, this.pos.y, p.x + sign(this.dx) * 0.4, p.y + 0.35]; } break;
      case 'tuffo': { fl = 0; const u = Math.min(1, this.st / 0.95), [x0, y0, x1, y1] = this.a; this.pos.x = lerp(x0, x1 + (x1 - x0), u); this.pos.y = y0 + (y1 - y0) * Math.sin(u * PI); this.touchPlayer(2, 6); if (u >= 1) this.setState('torna'); break; }
      case 'torna': fl = 12; this.dir = sign(this.home.x - this.pos.x); this.pos.x = damp(this.pos.x, this.home.x, 1.6, dt); this.pos.y = damp(this.pos.y, this.home.y, 2, dt); if (this.st > 1.8) this.setState('idle'); break;
    }
    this.W.forEach((w, i) => { w.scale.y = damp(w.scale.y, fl ? Math.sin(this.t * fl + this.off - i * 0.5) * 0.9 + 0.15 : 0.55, 22, dt); w.rotation.z = fl ? 0 : 0.9; }); this.B.rotation.z = damp(this.B.rotation.z, this.state === 'tuffo' ? -Math.cos(Math.min(1, this.st / 0.95) * PI) * 0.6 : 0, 10, dt); this.figura(dt);
  }
}

// ---------------------------------------------------------------- the spider on its thread
export class RagnoOmbra extends Figura {
  constructor(game, x, y, o = {}) {
    super(game, x, y, { hp: 2, radius: 0.6, height: 1, aggro: 5, drops: [['heart', 0.3], ['gem', 0.5]] }); this.bestiaryId = 'ragnoombra'; this.flying = true; this.low = o.low ?? 0.35; this.y0 = y; const B = this.B; met(this.obj, [asta(0, 0.6, 0, 40, 0.035)], INK, 0.75, -0.04); met(B, [tondo(0.52, 0, 0.6, 1.1), tondo(0.28, 0, 0.02)]); met(B, [forma([[0, 0.95], [0.14, 0.66], [0, 0.38], [-0.14, 0.66]]), tondo(0.05, -0.27, 0.7), tondo(0.05, 0.27, 0.7)], '#ffd890', 0.75, 0.02); this.eye = met(B, [-0.15, -0.05, 0.05, 0.15].map((q, i) => tondo(i % 3 ? 0.045 : 0.03, q, -0.04)), LUCE, 1, 0.03);
    this.legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = nodo(B, s * 0.24, 0.36 - i * 0.12), a = 0.75 - i * 0.42; met(h, [asta(0, 0, s * Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.09, 0.06), asta(s * Math.cos(a) * 0.8, Math.sin(a) * 0.8, s * (Math.cos(a) * 0.8 + 0.34), Math.sin(a) * 0.8 - 0.8, 0.06, 0.03)]); this.legs.push([h, s, i]); }
  }
  update(dt) {
    if (!this.baseUpdate(dt)) { this.figura(dt); return; } const ax = Math.abs(this.dx), play = this.game.mode === 'play'; let k = 1; if (!(this.dazeT > 0)) switch (this.state) {
      case 'idle': this.pos.y = damp(this.pos.y, this.y0 + Math.sin(this.t * 1.1) * 0.3, 2, dt); if (play && ax < 2.6 && this.dy < 0 && this.st > 0.6) { this.setState('trema'); this.game.audio.play('tic', { vol: 0.9, pitch: 1.6 }); } break;
      case 'trema': k = 6; this.obj.rotation.z = Math.sin(this.t * 50) * 0.04; if (this.st > 0.45) { this.obj.rotation.z = 0; this.setState('cala'); } break;
      case 'cala': k = 0.2; this.pos.y = Math.max(this.low + this.y1, this.pos.y - dt * 15); this.touchPlayer(2, 7); if (this.pos.y <= this.low + this.y1 + 0.01) { this.setState('giu'); this.game.audio.play('stomp', { vol: 0.35, pitch: 1.5 }); } break;
      case 'giu': k = 3; this.touchPlayer(1, 6); if (this.st > 1.5) this.setState('sale'); break;
      case 'sale': k = 2; this.pos.y += dt * 2.6; if (this.pos.y >= this.y0) this.setState('idle'); break;
    }
    for (const [h, s, i] of this.legs) h.rotation.z = s * Math.sin(this.t * 3.4 * k + i * 1.1) * 0.13 + (this.state === 'cala' ? s * 0.35 : 0); this.pos.x = this.home.x; this.figura(dt);
  }
  get y1() { return this.fy ??= Math.max(-50, this.game.level.piani?.top(this.home.x, 0, this.y0) ?? 0); }
}

// ---------------------------------------------------------------- the soldier: a shield in front, a spear above it
export class Burattino extends Figura {
  constructor(game, x, y, o = {}) {
    super(game, x, y, { hp: 4, radius: 0.55, height: 2, aggro: 8, drops: [['heart', 0.4], ['gem', 0.7]] }); this.bestiaryId = 'burattino'; this.range = o.range ?? 3; const B = this.B; this.canna(0, 1.1); this.legs = [-0.16, 0.16].map((q) => { const h = nodo(B, q, 0.86), k = nodo(h, 0, -0.42); met(h, [asta(0, 0, 0, -0.42, 0.22, 0.17)]); met(k, [asta(0, 0, 0, -0.34, 0.16, 0.14), forma([[-0.1, -0.3], [0.26, -0.44], [-0.1, -0.44]])]); return [h, k]; }); met(B, [forma([[-0.34, 0.78], [0.34, 0.78], [0.28, 1.55], [-0.28, 1.55]]), forma([[-0.42, 0.7], [0.42, 0.7], [0.34, 0.92], [-0.34, 0.92]])]); met(B, [tondo(0.045, 0, 1.0), tondo(0.045, 0, 1.18), tondo(0.045, 0, 1.36), asta(-0.24, 1.48, 0.2, 0.96, 0.05)], '#ffd890', 0.75, 0.02); const H = this.H = nodo(B, 0, 1.6); met(H, [tondo(0.26, 0.02, 0.24), forma([[0.22, 0.3], [0.5, 0.2], [0.22, 0.14]]), forma([[-0.3, 0.38], [0.32, 0.38], [0.28, 1.0], [-0.26, 1.0]]), forma([[0, 1.0], [0.04, 1.4], [-0.3, 1.3], [-0.12, 1]])]); met(H, [tondo(0.05, 0.12, 0.27), forma([[-0.18, 0.5], [0.2, 0.5], [0.2, 0.56], [-0.18, 0.56]])], LUCE, 1, 0.03);
    this.arm = nodo(B, 0.05, 1.42); met(this.arm, [asta(0, 0, 0.42, -0.2, 0.15), asta(-0.8, -0.16, 1.7, -0.16, 0.07), forma([[1.62, 0], [2.1, -0.16], [1.62, -0.32]])]); this.sh = nodo(B, 0.5, 1.02); met(this.sh, [curva([[-0.12, 0.72], [0.22, 0.72], [0.3, 0], [0.12, -0.78], [-0.1, -0.78], [-0.05, 0]])]); met(this.sh, [tondo(0.08, 0.1, 0.02), asta(0.08, 0.3, 0.1, 0.52, 0.05), asta(0.06, -0.25, 0.02, -0.5, 0.05)], '#ffd890', 0.75, 0.02); this.w = 0;
  }
  hurt(d, i) { const front = i?.from && sign(i.from.x - this.pos.x) === this.dir && !(this.dazeT > 0) && this.state !== 'affondo' && this.state !== 'fuori'; if (front && this.alive) { this.setState('para'); this.game.audio.play('block', { vol: 0.6, pitch: 1.3 }); return 'blocked'; } return super.hurt(d, i); }
  update(dt) {
    if (!this.baseUpdate(dt)) { this.figura(dt); return; } const dx = this.dx, near = Math.abs(dx) < 8 && Math.abs(this.dy) < 2.6 && this.game.mode === 'play'; let v = 0, arm = -0.05, ax = 0, sh = 0; if (!(this.dazeT > 0)) switch (this.state) {
      case 'idle': v = 0.9; if (Math.abs(this.pos.x - this.home.x) > this.range) this.dir = -sign(this.pos.x - this.home.x); if (this.bumped) { this.dir *= -1; this.bumped = false; } if (near) this.setState('marcia'); break;
      // it turns on its heel, but slowly: jump over it and there is a back to hit
      case 'marcia': if (sign(dx) !== this.dir) { this.back = (this.back || 0) + dt; if (this.back > 0.75) { this.dir = sign(dx); this.back = 0; } } else { this.back = 0; v = Math.abs(dx) > 2 ? 1.9 : 0; if (Math.abs(dx) < 2.5 && this.st > 0.7) this.setState('mira'); } if (!near && this.st > 2) this.setState('idle'); break;
      case 'mira': arm = 0.12; ax = -0.4; if (this.st > 0.5) { this.setState('affondo'); this.hit = false; this.game.audio.play('swing', { vol: 0.8, pitch: 0.9 }); } break;
      case 'affondo': ax = 0.75; sh = -0.35; if (!this.hit && this.st < 0.22 && dx * this.dir > 0 && dx * this.dir < 2.7 && Math.abs(this.dy) < 1.5) this.hit = this.game.damagePlayer(2, this.pos, { knock: 8 }) !== undefined; if (this.st > 0.3) this.setState('fuori'); break;
      case 'fuori': ax = 0.55; sh = -0.35; arm = -0.3; if (this.st > 0.75) this.setState('marcia'); break;
      case 'para': sh = 0.12; if (this.st > 0.35) this.setState('marcia'); break;
    }
    this.vel.x = Math.abs(this.knock.x) > 0.1 ? this.vel.x : this.dir * v; this.move(dt); this.w += dt * v * 3.2; this.legs.forEach(([h, k], i) => { const a = Math.sin(this.w + i * PI) * Math.min(1, v) * 0.5; h.rotation.z = damp(h.rotation.z, a, 16, dt); k.rotation.z = damp(k.rotation.z, -Math.max(0, -a) * 1.2, 16, dt); }); this.arm.rotation.z = damp(this.arm.rotation.z, arm, 16, dt); this.arm.position.x = damp(this.arm.position.x, 0.05 + ax, 24, dt); this.sh.rotation.z = damp(this.sh.rotation.z, sh * 2.2, 16, dt); this.sh.position.x = damp(this.sh.position.x, 0.5 + (sh < 0 ? -0.35 : sh), 16, dt); this.H.rotation.z = Math.sin(this.w * 2) * 0.05; this.B.position.y = Math.abs(Math.sin(this.w)) * 0.06; this.figura(dt);
  }
}

// ---------------------------------------------------------------- one hand: a palm, four fingers and a thumb, all joints
const DITA = [[-0.8, 1.02, [1.12, 0.78, 0.62], 0.55], [-0.27, 1.2, [1.26, 0.88, 0.66], 0.57], [0.27, 1.12, [1.16, 0.82, 0.62], 0.54], [0.77, 0.82, [0.92, 0.62, 0.52], 0.47], [-0.92, -0.42, [1.06, 0.92], 0.62]];
// r: turn of the wrist; f: for each finger (index to little finger, then the thumb) the angle at the root and at the two joints
const POSE = {
  aperta: { r: 0, f: [[0.24, 0.02, 0.02], [0.05, 0, 0], [-0.14, 0, 0], [-0.38, 0, 0], [0.95, -0.2]] },
  pugno: { r: 0, f: [[0.1, 2.3, 1.7], [0.05, 2.35, 1.7], [0, 2.4, 1.7], [-0.05, 2.45, 1.7], [0.2, -1.2]] },
  lupo: { r: -PI / 2 + 0.12, f: [[-0.06, -0.05, -0.12], [-0.02, -0.03, -0.08], [0.02, 0, -0.02], [-0.42, 0.06, 0.1], [1.12, -0.1]] },
  morso: { r: -PI / 2 - 0.05, f: [[-0.08, -0.06, -0.3], [-0.04, -0.04, -0.2], [0, 0, 0.02], [0.02, 0.06, 0.1], [0.98, 0]] },
  ala: { r: -1.08, f: [[0.16, -0.1, -0.16], [0.02, -0.1, -0.16], [-0.12, -0.1, -0.16], [-0.3, -0.12, -0.16], [0.62, 0.55]] },
  ragno: { r: PI, f: [[0.55, -0.75, -0.35], [0.2, -0.4, -0.3], [-0.2, 0.4, 0.3], [-0.55, 0.75, 0.35], [1.15, -0.95]] },
  inchino: { r: 0.9, f: [[0.15, 0.3, 0.3], [0.05, 0.4, 0.35], [-0.05, 0.5, 0.4], [-0.15, 0.6, 0.45], [0.5, 0.2]] },
};
export class Mano {
  constructor(parent, m = 1) { this.G = nodo(parent); this.F = nodo(this.G); this.F.scale.x = m; const P = this.P = nodo(this.F); met(P, [curva([[-1.12, -0.7], [-1.16, 0.3], [-1.02, 1.12], [-0.3, 1.42], [0.35, 1.36], [1.02, 0.98], [1.12, 0.1], [0.92, -0.85], [0.7, -1.5], [-0.7, -1.5]]), asta(0, -1.2, 0, -26, 1.32, 2.4)]); this.f = DITA.map(([x, y, l, w]) => { const J = []; let p = nodo(P, x, y); l.forEach((L, i) => { const k = 1 - i * 0.09; met(p, [asta(0, 0, 0, L, w * k, w * (k - 0.07))]); J.push(p); p = nodo(p, 0, L); }); return J; }); this.k = null; this.posa('aperta', 1); this.eye = met(P, [forma([[-0.86, 0.35], [-0.5, 0.85], [-0.44, 0.42]])], LUCE, 1, 0.05); this.eye.visible = false; }
  // k: how far towards the pose this frame (1: at once)
  posa(name, k, o = {}) { const Q = POSE[name]; const w = (o.r ?? 0) + Q.r; this.r = this.r === undefined ? w : lerp(this.r, w, k); this.P.rotation.z = this.r; this.f.forEach((J, i) => J.forEach((g, j) => { const t = Q.f[i][j] + (o.f?.[i]?.[j] || 0); g.rotation.z = lerp(g.rotation.z, t, k); })); if (this.eye) this.eye.visible = name === 'lupo' || name === 'morso'; }
}

// a feather, or a paper star: falls and hurts
class Penna { constructor(game, L, x, y, vx) { this.game = game; this.alive = true; this.pos = V(x, y, 0); this.vx = vx; this.obj = new THREE.Group(); met(this.obj, [curva([[0, -0.75], [0.17, -0.2], [0.14, 0.5], [0, 0.75], [-0.14, 0.5], [-0.17, -0.2]])]); met(this.obj, [asta(0, -0.5, 0, 0.5, 0.04)], '#ffd890', 0.8, 0.02); this.t = 0; L.add(this); }
  update(dt) { if (!this.alive) return; this.t += dt; const s = this.t < 0.6 ? 0.15 : 1; this.pos.y -= 8.5 * s * dt; this.pos.x += this.vx * s * dt; this.obj.position.copy(this.pos); this.obj.rotation.z = Math.atan2(this.vx, 8.5) + Math.sin(this.t * 8) * 0.12 * (1 - s + 0.2); const p = this.game.player.pos; if (Math.abs(p.x - this.pos.x) < 0.55 && this.pos.y - p.y < 1.9 && this.pos.y - p.y > -0.2) { this.game.damagePlayer(2, this.pos, { knock: 5, projectile: true }); this.pos.y = -99; } if (this.pos.y < 0.5) { this.alive = false; this.remove = true; this.game.particles.dust(this.pos.x, 0.2, 0, 4, '#5a2418'); } } }
// a wave along the boards: one each way, to be jumped
class Assito { constructor(game, L, x, d) { this.game = game; this.alive = true; this.pos = V(x, 0, 0); this.d = d; this.obj = new THREE.Group(); met(this.obj, [curva([[-0.7, 0], [-0.3, 0.42], [0.1, 0.95], [0.5, 1.05], [0.36, 0.7], [0.62, 0.3], [0.8, 0]])]); this.obj.scale.x = d; this.t = 0; L.add(this); }
  update(dt) { if (!this.alive) return; this.t += dt; this.pos.x += this.d * 9 * dt; this.obj.position.copy(this.pos); this.obj.scale.y = Math.min(1, this.t * 6) * (0.85 + Math.sin(this.t * 22) * 0.15); const p = this.game.player.pos; if (!this.hit && Math.abs(p.x - this.pos.x) < 0.6 && p.y < 0.75) { this.hit = true; this.game.damagePlayer(2, this.pos, { knock: 7, blockable: false }); } if (this.pos.x < -2 || this.pos.x > 33 || this.t > 4) { this.alive = false; this.remove = true; } } }

// ---------------------------------------------------------------- The Hands
export class Mani extends Enemy {
  constructor(game, L, x) {
    super(game, x, 0, { hp: 44, radius: 1.5, height: 2.6, aggro: 60, drops: [] }); this.L = L; this.pos.set(x, 9, 0); this.home = V(x, 0, 0); this.boss = this.noFling = this.noGold = this.stays = true; this.bestiaryId = 'lemani'; this.name = 'Le Mani'; this.A = new Mano(this.obj, 1); this.Z = new Mano(this.obj, -1); this.a = V(x + 9, -9, -0.3); this.z = V(x - 9, -9, -0.35); this.targetable = false; this.phase = 0; this.n = 0; this.dark = false; this.s = 1; this.setState('attesa'); this.mats = [];
  }
  get weak() { return this.state === 'presa' || this.state === 'abbaglio'; }
  hurt(d, i) { if (this.over || !this.awake) return false; if (!this.weak) return i?.kind === 'arrow' ? false : 'blocked'; const r = super.hurt(d, i); if (r) { this.lampo = 0.12; this.L.clap = Math.min(1.5, this.L.clap + 0.3); this.k = 0.5; const ph = this.hp > 30 ? 0 : this.hp > 15 ? 1 : 2; if (ph !== this.phase && this.hp > 0) { this.phase = ph; this.setState('cambio'); this.game.audio.play('piega', { vol: 1, pitch: 0.6 }); } } return r; }
  die() { if (this.over) return; this.hp = 0; this.over = true; this.setState('resa'); this.luce(true); this.targetable = false; this.game.teatro.vinto(); }
  luce(on) { this.dark = !on; this.L.litTo = on ? 1 : 0.07; }
  // the lantern lit all at once: ten fingers up in front of the light
  abbaglia() { this.luce(true); this.setState('abbaglio'); this.game.ui.flash('#fff0c0', 0.5); this.game.audio.play('light', { vol: 1 }); this.L.clap = 1; }
  update(dt) {
    this.t += dt; this.st += dt; this.invuln -= dt; const g = this.game, p = this.player.pos, play = g.mode === 'play', cx = this.home.x, a = this.a, z = this.z, go = (s) => this.setState(s); let pa = 'aperta', pz = 'aperta', oa = {}, oz = {}, ka = 9, ma = 7, mz = 7; const A = V(cx + 10, -8), Z = V(cx - 10, -8), s = this.state, j = Math.sin(this.t * 2.2);
    if (this.k > 0) this.k = Math.max(0, this.k - dt);
    switch (s) {
      case 'attesa': break;
      case 'entra': A.set(cx + 3.4, 4.6 + j * 0.2); Z.set(cx - 3.4, 4.6 - j * 0.2); oa = { r: -0.25 + j * 0.08 }; oz = { r: -0.25 - j * 0.08 }; break;
      // ten fingers, and it chooses
      case 'pensa': A.set(cx + 6.5 + j, 3.6); Z.set(cx - 7.5 - j, 3); if (!play) break; if (this.st > (this.phase === 2 ? 0.7 : 1)) { this.n++; go(this.phase === 0 ? (this.n % 2 ? 'mira' : 'alza') : this.phase === 1 ? ['vola', 'mira', 'alza'][this.n % 3] : ['buio', 'vola', 'alza'][this.n % 3]); this.side = p.x > cx ? -1 : 1; } break;
      // the wolf: the arm comes in from the wing, the snout looks for you
      case 'mira': { pa = 'lupo'; const q = this.side; A.set(clamp(p.x + q * 6.2, 1, 29), 2.1 + j * 0.15); oa = { f: [[0], [0], [0], [-0.1 - 0.16 * Math.sin(this.t * 9)]] }; Z.set(cx - q * 14, -6); if (this.st > 1.15) { this.tx = clamp(p.x, 1.5, 28.5); this.hit = false; go('morde'); g.audio.play('growl', { vol: 0.8, pitch: 0.7 }); } break; }
      case 'morde': { const q = this.side, u = this.st / 0.34; pa = this.st < 0.26 ? 'lupo' : 'morso'; ka = 26; A.set(this.tx + q * 2.1, 1.25); ma = 13; oa = this.st < 0.26 ? { f: [[0.14], [0.14], [0.12], [-0.4]] } : {}; if (u > 0.55 && u < 1.6 && !this.hit && Math.abs(p.x - this.tx) < 2 && p.y < 1.9) { this.hit = true; g.damagePlayer(3, V(this.tx + q * 3, 0, 0), { knock: 9 }); } if (this.st > 0.5) { g.audio.play('stomp', { vol: 1 }); g.camRig.shake(0.35, 0.3); g.particles.dust(this.tx, 0.2, 0, 10, '#5a2418'); go('presa'); this.how = 'morso'; } break; }
      // the fingers are in the boards: now
      case 'presa': pa = this.how; ma = 20; ka = 14; oa = { r: Math.sin(this.t * 30) * 0.03 }; if (this.how === 'morso') A.set(this.tx + this.side * 2.1, 1.25); else if (this.how === 'pugno') { A.set(this.tx, 1.5); oa.r += PI; } else { A.set(this.tx + 1.4, 1.6); Z.set(this.tx - 1.4, 1.6); pz = 'ala'; oa.r = oz.r = -0.5; } if (this.st > (this.phase === 2 ? 1.5 : 1.9)) go('pensa'); break;
      // the fist from above, and a wave each way
      case 'alza': pa = 'pugno'; oa = { r: PI }; A.set(clamp(p.x, 2, 28), 7.4 + Math.sin(this.t * 24) * 0.05 * this.st); ma = this.st < 0.8 ? 5 : 0.5; if (this.st > 1.05) { this.tx = a.x; go('pesta'); this.hit = false; } break;
      case 'pesta': pa = 'pugno'; oa = { r: PI }; A.set(this.tx, 1.5); ma = 24; if (this.st > 0.1 && !this.hit && Math.abs(p.x - this.tx) < 1.7 && p.y < 3) { this.hit = true; g.damagePlayer(4, V(this.tx, 0, 0), { knock: 9 }); } if (this.st > 0.24) { g.audio.play('stomp', { vol: 1.3 }); g.camRig.shake(0.55, 0.45); for (const d of [-1, 1]) new Assito(g, this.L, this.tx + d * 1.6, d); g.particles.dust(this.tx, 0.2, 0, 16, '#5a2418'); this.how = 'pugno'; go('presa'); } break;
      // the eagle: thumbs crossed
      case 'vola': { pa = pz = 'ala'; const f = Math.sin(this.t * 6.5) * 0.42, x = cx + Math.sin(this.st * 1.35 * (this.side || 1)) * 10; A.set(x + 1.3, 7.6 + Math.sin(this.t * 6.5) * 0.3); Z.set(x - 1.3, 7.6 + Math.sin(this.t * 6.5) * 0.3); oa = { r: f }; oz = { r: f }; ka = 16; if (play && this.st > 0.7 && rate(0.035 + this.phase * 0.012, dt)) new Penna(g, this.L, x + (Math.random() - 0.5) * 5, 7.5, (Math.random() - 0.5) * 4); if (this.st > 4.6) { this.tx = clamp(p.x, 3, 27); this.hit = false; go('cala'); g.audio.play('eagle', { vol: 0.8, pitch: 0.55 }); } break; }
      case 'cala': { pa = pz = 'ala'; const u = this.st < 0.55; oa = { r: u ? 0.7 : -0.5 }; oz = { ...oa }; A.set(this.tx + 1.3, u ? 9.3 : 1.6); Z.set(this.tx - 1.3, u ? 9.3 : 1.6); ma = mz = u ? 6 : 17; if (this.st > 0.66 && !this.hit && Math.abs(p.x - this.tx) < 2.4 && p.y < 2.4) { this.hit = true; g.damagePlayer(3, V(this.tx, 0, 0), { knock: 10 }); } if (this.st > 0.86) { g.audio.play('stomp', { vol: 1 }); g.camRig.shake(0.4, 0.35); this.how = 'ala'; go('presa'); } break; }
      // it pinches the wick. In the dark there is only the spider
      case 'buio': A.set(cx + 0.6, 6.2); Z.set(cx - 0.6, 6.2); pa = pz = 'pugno'; if (this.st > 0.7 && !this.dark) { this.luce(false); g.audio.play('gust', { vol: 0.7 }); g.teatro.buio(); this.a.x = this.side > 0 ? 29 : 1; this.a.y = 9; } if (this.st > 1.1) go('ragno'); break;
      case 'ragno': { pa = 'ragno'; ka = 18; const q = this.t * 9, D = sign(p.x - a.x); this.wx = (this.wx ?? a.x); if (this.st < dt * 1.5) this.wx = a.x; this.wx += D * 3.7 * dt; A.set(this.wx, 3.05 + Math.abs(Math.sin(q)) * 0.16); ma = 16; oa = { f: [0, 1, 2, 3, 4].map((i) => [Math.sin(q + i * 1.7) * 0.24, Math.cos(q + i * 1.7) * 0.2]) }; if (Math.abs(p.x - a.x) < 1.8 && p.y < 2.2) g.damagePlayer(2, V(a.x, 0, 0), { knock: 11 }); if (this.st > 14) { this.luce(true); go('pensa'); } break; }
      case 'abbaglio': pa = pz = 'aperta'; ma = 6; A.set(clamp(a.x, 5, 25), 1.9); Z.set(clamp(a.x, 5, 25) - 3.6, 2.6); oa = { r: Math.sin(this.t * 34) * 0.05 - 0.15, f: [0, 1, 2, 3, 4].map((i) => [Math.sin(this.t * 40 + i * 2) * 0.06]) }; oz = oa; if (this.st > 3.2) go('pensa'); break;
      case 'cambio': pa = pz = 'pugno'; A.set(cx + 2, 6 + Math.sin(this.t * 20) * 0.15); Z.set(cx - 2, 6 - Math.sin(this.t * 20) * 0.15); if (this.st > 1.5) { this.n = 0; go(this.phase === 1 ? 'vola' : 'buio'); this.side = p.x > cx ? -1 : 1; } break;
      case 'resa': pa = pz = 'inchino'; A.set(cx + 3, 1.9 + j * 0.08); Z.set(cx - 3, 1.9 - j * 0.08); ma = mz = 2.4; ka = 4; oa = oz = { r: j * 0.04 }; break;
      case 'via': pa = pz = 'aperta'; oa = { r: Math.sin(this.t * 7) * 0.25 - 0.2 }; oz = oa; ma = mz = 1.2; A.set(cx + 3, this.st < 2 ? 3.4 : -14); Z.set(cx - 3, this.st < 2 ? 3.4 : -14); break;
    }
    // the side the wolf comes from: the hand is turned over
    const fm = s === 'mira' || s === 'morde' || (s === 'presa' && this.how === 'morso') ? -this.side : 1; if (fm !== this.fm) { this.fm = fm; this.A.F.scale.x = fm; this.a.x = fm < 0 ? Math.max(a.x, 27) : s === 'mira' ? Math.min(a.x, 3) : a.x; }
    a.x = damp(a.x, A.x, ma, dt); a.y = damp(a.y, A.y, ma, dt); z.x = damp(z.x, Z.x, mz, dt); z.y = damp(z.y, Z.y, mz, dt); this.A.G.position.copy(a); this.Z.G.position.copy(z); const sc = 1 + (this.k || 0) * 0.12; this.A.G.scale.setScalar(sc); this.A.posa(pa, 1 - Math.exp(-ka * dt), oa); this.Z.posa(pz, 1 - Math.exp(-ka * dt), oz);
    if (this.lampo > 0 || this.lampoOn) { this.lampo -= dt; const on = this.lampo > 0; if (on !== !!this.lampoOn) { this.lampoOn = on; this.obj.traverse((m) => { if (!m.isMesh || m === this.A.eye || m === this.Z.eye) return; if (on) { m.userData.m = m.material; m.material = ombra('#fff2c8'); } else if (m.userData.m) m.material = m.userData.m; }); } }
    this.pos.set(s === 'presa' && this.how !== 'morso' ? this.tx : s === 'presa' ? this.tx + this.side * 0.8 : a.x, 0, 0); if (!this.weak) this.pos.y = Math.max(0, a.y - 1.4); this.targetable = this.weak; this.obj.position.set(0, 0, 0);
  }
}
