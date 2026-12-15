import { rate } from '../engine/particles.js';
// Tempio dei Venti — second temple (chapter 2). Reuses the temple shell (rooms, doors, walls) of the first one
// with its own rooms, puzzles built around the Guanto del Vento, the Stone Sentinel and Strix.
import * as THREE from 'three';
import { triplanarMaterial } from '../engine/triplanar.js';
import { clamp, damp, mulberry32 } from '../engine/noise.js';
import { mat, mesh } from '../entities/character.js';
import { Chest, Pot, CrystalSwitch, Pickup, Portal } from '../entities/props.js';
import { Dungeon, Door, H } from './dungeon.js';
import { Dresser, dressDungeon } from './dressing.js';
import { buildTempleArchitecture } from './templearch.js';
import { Gusts, gustSound } from './gusts.js';
import { Wisp, StoneSentinel, Strix, Tornado } from '../entities/enemies2.js';

// Rooms (x0,x1,z0,z1) in metres, multiples of 3. Same footprint as the first temple where it suits, new content.
export const ROOMS2 = {
  C0: { r: [-3, 3, 84, 90], c: true },
  R1: { r: [-12, 12, 60, 84], name: 'Vestibolo dei Venti' },
  C1: { r: [-3, 3, 48, 60], c: true },
  R2: { r: [-15, 15, 18, 48], name: 'Sala della Sentinella' },
  C2: { r: [15, 21, 30, 36], c: true },
  R3: { r: [21, 45, 21, 45], name: 'Sala delle Pale' },
  C3: { r: [-21, -15, 30, 36], c: true },
  R4: { r: [-51, -21, 15, 51], name: 'Sala della Sfera', pit: [-45, -36, 15, 51] },
  C6: { r: [-3, 3, 6, 18], c: true },
  R7: { r: [-18, 18, -30, 6], name: 'Nido della Tempesta' },
};

// ---------------------------------------------------------------- wall fan: a rotor that spins when hit by a gust
class FanSwitch {
  constructor(level, x, y, z, rotY, onSpin, o = {}) {
    this.level = level; this.game = level.game; this.alive = true; this.onSpin = onSpin; this.timed = o.timed || 0;
    this.pos = new THREE.Vector3(x, y - 1.2, z); this.aimY = 1.2; this.radius = 1.0; this.gustRadius = 1.2; this.height = 2.4;
    this.obj = new THREE.Group(); this.obj.position.set(x, y, z); this.obj.rotation.y = rotY;
    const M = level.M;
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 28), M.frame); this.obj.add(frame);
    this.obj.add(mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 28), mat('#2a3440', { r: 0.9 }), 0, 0, -0.1)).children.at(-1).rotation.x = Math.PI / 2;
    this.rotor = new THREE.Group(); this.rotor.position.z = 0.08; this.obj.add(this.rotor);
    const bladeM = mat('#d8dcd0', { r: 0.6, m: 0.2 });
    for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.34, 0.95, 0.05), bladeM, 0, 0.5, 0); b.rotation.y = 0.45; const piv = new THREE.Group(); piv.rotation.z = i * Math.PI / 2; piv.add(b); this.rotor.add(piv); }
    this.hub = mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial({ color: '#9fe0ff', emissive: '#40a8ff', emissiveIntensity: 0.4 }), 0, 0, 0.05); this.rotor.add(this.hub);
    this.spin = 0; this.active = !!o.on; this.t = 0;
    if (this.active) this.spin = 9;
  }
  onGust() {
    const g = this.game;
    this.spin = 14; this.t = this.timed;
    g.audio.play('fan');
    if (!this.active || this.timed) { this.active = true; this.onSpin && this.onSpin(this); }
    return 'stop';
  }
  get spinning() { return this.active && (!this.timed || this.t > 0); }
  update(dt) {
    if (this.timed && this.t > 0) { this.t -= dt; if (this.t <= 0) { this.active = false; this.game.audio.play('switch', { vol: 0.4 }); } }
    const want = this.spinning ? (this.timed ? 6 + 8 * clamp(this.t / this.timed, 0, 1) : 9) : 0;
    this.spin = damp(this.spin, want, this.spinning ? 1.5 : 0.8, dt);
    this.rotor.rotation.z -= this.spin * dt;
    this.hub.material.emissiveIntensity = 0.4 + Math.min(1, this.spin / 8) * 2.2;
  }
}

// ---------------------------------------------------------------- stone sphere rolled by gusts on a 3 m grid
class WindBall {
  constructor(level, cx, cz) {
    this.level = level; this.game = level.game; this.alive = true; this.start = [cx, cz];
    this.pos = new THREE.Vector3(cx, 0, cz); this.radius = 1.2; this.gustRadius = 1.3; this.height = 2.4; this.aimY = 1.2;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 3), level.M.block); this.ball.position.y = 1.2; this.ball.castShadow = true; this.obj.add(this.ball);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.06, 6, 32), new THREE.MeshStandardMaterial({ color: '#9fe0ff', emissive: '#40a8ff', emissiveIntensity: 1.2 })); this.ball.add(band);
    this.collider = level.collision.addCircle(cx, cz, 1.15, -1, 2.4, { dynamic: true, wall: true, cam: false });
    this.move = null; this.fallT = undefined;
  }
  onGust(dir) {
    if (this.move || this.locked || this.fallT !== undefined) return 'stop';
    const ax = Math.abs(dir.x) > Math.abs(dir.z);
    const d = ax ? [Math.sign(dir.x), 0] : [0, Math.sign(dir.z)];
    const path = this.level.ballPath(this, d);
    if (!path.cells.length && !path.fall) { this.game.audio.play('stomp', { vol: 0.3 }); return 'stop'; }
    this.move = { d, cells: path.cells, fall: path.fall, i: 0, t: 0, from: [this.pos.x, this.pos.z] };
    this.game.audio.play('roll2');
    return 'stop';
  }
  update(dt) {
    const g = this.game, L = this.level;
    if (this.fallT !== undefined) {
      this.fallT += dt; this.obj.position.y = -this.fallT * this.fallT * 9;
      if (this.fallT > 1.3) { this.fallT = undefined; this.pos.set(this.start[0], 0, this.start[1]); this.obj.position.copy(this.pos); this.collider.x = this.pos.x; this.collider.z = this.pos.z; this.collider.enabled = true; g.particles.magic(this.pos.x, 1.2, this.pos.z, '#9fe0ff', 30); g.audio.play('secret'); }
      return;
    }
    const m = this.move; if (!m) return;
    m.t += dt * 6.5; // cells per second
    const target = m.i < m.cells.length ? m.cells[m.i] : null;
    if (target) {
      const k = Math.min(1, m.t);
      const fx = m.i === 0 ? m.from[0] : m.cells[m.i - 1][0], fz = m.i === 0 ? m.from[1] : m.cells[m.i - 1][1];
      this.pos.x = fx + (target[0] - fx) * k; this.pos.z = fz + (target[1] - fz) * k;
      if (k >= 1) { m.i++; m.t = 0; }
    } else if (m.fall) {
      this.move = null; this.fallT = 0; this.collider.enabled = false; g.audio.play('fall'); g.ui.toast('La sfera precipita nel baratro... e ricompare al suo posto.', 2400);
      return;
    } else {
      this.move = null; g.audio.play('stomp', { vol: 0.5 }); g.camRig.shake(0.08, 0.15);
      L.onBallStop(this);
    }
    // roll the mesh about the axis perpendicular to motion
    const dist = (this.move ? 6.5 * dt : 0) * 3;
    if (this.move) { if (m.d[0]) this.ball.rotation.z -= m.d[0] * dist / 1.2; else this.ball.rotation.x += m.d[1] * dist / 1.2; }
    if (rate(0.4, dt) && this.move) g.particles.dust(this.pos.x, 0.1, this.pos.z, 1, '#b8b0a0');
    this.obj.position.set(this.pos.x, 0, this.pos.z);
    this.collider.x = this.pos.x; this.collider.z = this.pos.z;
  }
}

// ---------------------------------------------------------------- floor rune that puts the sphere back at the start
class ResetRune {
  constructor(level, x, z, onUse) {
    this.level = level; this.game = level.game; this.alive = true; this.pos = new THREE.Vector3(x, 0, z);
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.obj.add(mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.16, 16), level.M.frame, 0, 0.08, 0));
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: level.runeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#9fe0ff' }));
    this.glow.rotation.x = -Math.PI / 2; this.glow.position.y = 0.18; this.obj.add(this.glow);
    this.interact = { label: 'Riporta la sfera al suo posto', range: 1.8, can: () => !level.ballDone, do: onUse };
  }
  update(dt) { this.glow.rotation.z += dt * 0.6; this.glow.material.opacity = this.level.ballDone ? 0.15 : 0.7 + Math.sin(this.game.time * 3) * 0.2; }
}

// ---------------------------------------------------------------- iron cage around a chest; lifts when opened
class Cage {
  constructor(level, x, z, open) {
    this.level = level; this.game = level.game; this.alive = true; this.pos = new THREE.Vector3(x, 0, z);
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    const M = level.M;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; this.obj.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), M.iron, Math.cos(a) * 1.9, 1.6, Math.sin(a) * 1.9)); }
    for (const y of [0.3, 3.1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.08, 6, 32), M.iron); r.rotation.x = Math.PI / 2; r.position.y = y; this.obj.add(r); }
    const top = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.0, 16, 1, true), M.iron); top.position.y = 3.6; this.obj.add(top);
    this.collider = level.collision.addCircle(x, z, 2.05, -1, 4, { dynamic: true, wall: true, cam: false });
    this.open = false; this.k = 0;
    if (open) { this.open = true; this.k = 1; this.collider.enabled = false; this.obj.visible = false; }
  }
  lift() { if (this.open) return; this.open = true; this.collider.enabled = false; this.game.audio.play('door'); }
  update(dt) {
    if (this.open && this.k < 1) { this.k = Math.min(1, this.k + dt * 0.5); this.obj.position.y = this.k * 5; if (this.k >= 1) this.obj.visible = false; }
  }
}

export class WindTemple extends Dungeon {
  get R() { return ROOMS2; }
  get saveKey() { return 'dungeon2'; }
  get visitFlag() { return 'windTempleVisited'; }
  get firstObjective() { return 'Raggiungi la vetta del Tempio dei Venti'; }
  get title() { return 'Tempio dei Venti'; }
  get subtitle() { return 'Dove il vento impara a cantare'; }
  get bigKeyName() { return 'Chiave dei Venti'; }
  get exitSpawn() { return 'windTemple'; }
  get music() { return 'wind'; }
  constructor(game) {
    super(game);
    this.name = 'dungeon2';
    this.dustColor = '#b8b0a0'; this.stepFreq = 1300;
    this.pool.forEach((l) => l.color.set('#ffb070'));
  }
  tweakMaterials() {
    this.scene.background = new THREE.Color('#0b1018');
    this.scene.fog = new THREE.Fog('#121a26', 16, 70);
    const T = (k, sc, o) => triplanarMaterial(k, sc, o); const rep = (n, m) => { if (m) this.M[n] = m; };
    rep('wall', T('dstone', 0.36, { color: '#9a98a0', roughness: 0.88 }));
    rep('floor', T('cobble', 0.42, { color: '#8a8a92', roughness: 0.85 }));
    rep('doorStone', T('dstone', 0.5, { color: '#b8bcc8', roughness: 0.8 }));
    rep('block', T('stone', 0.55, { color: '#c8c0ac', roughness: 0.8 }));
    rep('frame', T('stone', 0.5, { color: '#a0a4b0', roughness: 0.85 }));
    this.M.bossDoor = new THREE.MeshStandardMaterial({ color: '#28445a', roughness: 0.5, metalness: 0.3 });
    this.M.cap.color.set('#5a6070');
  }
  // ---------------------------------------------------------------- build
  build() {
    this.buildShell({ roots: false, seed: 57 });
    const rnd = this.shellRnd;
    // pit of the sphere room
    const p = this.R.R4.pit;
    const voidM = new THREE.Mesh(new THREE.PlaneGeometry(p[1] - p[0], p[3] - p[2]), new THREE.MeshBasicMaterial({ color: '#03050a' })); voidM.rotation.x = -Math.PI / 2; voidM.position.set((p[0] + p[1]) / 2, -14, (p[2] + p[3]) / 2); this.scene.add(voidM);
    for (const sx of [p[0], p[1]]) { const cliff = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, p[3] - p[2]), this.M.wall); cliff.position.set(sx + (sx === p[0] ? 0.2 : -0.2), -7, (p[2] + p[3]) / 2); this.scene.add(cliff); }
    // low curb along the east lip (the sphere stops on it), open where the bridge will be
    for (const [z0, z1] of [[15, 31], [35, 51]]) { const c = mesh(new THREE.BoxGeometry(0.5, 0.45, z1 - z0), this.M.frame, p[1] + 0.25, 0.22, (z0 + z1) / 2); c.castShadow = true; this.scene.add(c); this.collision.addBox(p[1] + 0.25, (z0 + z1) / 2, 0.25, (z1 - z0) / 2, 0, -1, 0.45, { wall: true }); }
    // bridge (raised by the sphere puzzle)
    this.bridge = new THREE.Group();
    const plankM = new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: 0.85 });
    const n = Math.round((p[1] - p[0]) / 0.75);
    for (let i = 0; i < n; i++) { const pl = mesh(new THREE.BoxGeometry(0.72, 0.2, 3.4), plankM, p[0] + 0.375 + i * 0.75, -0.1, 33); pl.userData.i = i; this.bridge.add(pl); }
    for (const s of [-1, 1]) this.bridge.add(mesh(new THREE.BoxGeometry(p[1] - p[0], 0.1, 0.1), this.M.iron, (p[0] + p[1]) / 2, 0.9, 33 + s * 1.7));
    this.bridgeN = n; this.scene.add(this.bridge);
    // sphere grid: obstacle blocks and the socket
    this.ballBlocks = [[-28.5, 37.5], [-22.5, 40.5], [-25.5, 22.5], [-31.5, 25.5]];
    this.socket = [-28.5, 19.5];
    for (const [x, z] of this.ballBlocks) {
      const b = mesh(new THREE.BoxGeometry(2.9, 1.6, 2.9), this.M.block, x, 0.8, z); b.castShadow = true; b.receiveShadow = true; this.scene.add(b);
      this.scene.add(mesh(new THREE.BoxGeometry(3.0, 0.2, 3.0), this.M.frame, x, 1.7, z));
      this.collision.addBox(x, z, 1.45, 1.45, 0, -1, 1.8, { wall: true, top: true });
    }
    { const [x, z] = this.socket; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.16, 8, 32), this.M.frame); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.12, z); this.scene.add(ring);
      this.socketGlow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: '#40a8ff', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); this.socketGlow.rotation.x = -Math.PI / 2; this.socketGlow.position.set(x, 0.05, z); this.scene.add(this.socketGlow); }
    // pillars
    const pillars = [[-7, 66], [7, 66], [-7, 78], [7, 78], [-9, 24], [9, 24], [-9, 42], [9, 42]];
    for (const [x, z] of pillars) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, H, 12), this.M.wall); c.position.set(x, H / 2, z); c.castShadow = true; c.receiveShadow = true; this.scene.add(c);
      this.scene.add(mesh(new THREE.BoxGeometry(2.3, 0.6, 2.3), this.M.frame, x, 0.3, z));
      this.collision.addCircle(x, z, 1.0, -1, H, { cam: true, wall: true });
    }
    // boss nest: a ring of broken columns around a round dais, open to the storm above
    { const [x0, x1, z0, z1] = this.R.R7.r; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const dais = mesh(new THREE.CylinderGeometry(9, 9.4, 0.3, 40), this.M.frame, cx, 0.15, cz); dais.receiveShadow = true; this.scene.add(dais);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; const r = 13; const hh = 2 + rnd() * 4;
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.95; if (Math.abs(x) < 4 && z > 0) continue;
        const col = mesh(new THREE.CylinderGeometry(0.8, 0.9, hh, 10), this.M.wall, x, hh / 2, z); col.castShadow = true; this.scene.add(col);
        this.collision.addCircle(x, z, 0.95, -1, hh, { cam: true, wall: true }); }
      // nest of branches and feathers on the dais
      const twig = mat('#6a5038', { r: 0.95 });
      for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = 2.5 + rnd() * 1.6; const tw = mesh(new THREE.CylinderGeometry(0.06, 0.08, 2 + rnd() * 1.5, 5), twig, cx + Math.cos(a) * r, 0.4 + rnd() * 0.3, cz - 6 + Math.sin(a) * r); tw.rotation.set(Math.PI / 2 + (rnd() - 0.5) * 0.6, a + Math.PI / 2 + (rnd() - 0.5), 0); this.scene.add(tw); } }
    // light shafts
    const shaftM = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(0.6, 0.75, 0.95) }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 2.2); float v = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)); float streak = 0.75 + 0.25 * sin(vUv.x * 40.0 + uTime * 1.6) * sin(vUv.x * 13.0 - uTime * 0.9); gl_FragColor = vec4(uCol * edge * v * streak * 0.34, 1.0); }',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.shaftM = shaftM;
    for (const [x, z] of [[0, 33], [0, -12], [0, 72], [33, 33]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 4, 12, 20, 1, true), shaftM); s.position.set(x, 6, z); this.scene.add(s); }
    // decorative fans turning slowly on the long walls (the temple breathes)
    this.decoFans = [];
    for (const [x, z, r] of [[-11.4, 72, Math.PI / 2], [11.4, 72, -Math.PI / 2], [0, 47.4, Math.PI], [-17.4, -12, Math.PI / 2], [17.4, -12, -Math.PI / 2]]) {
      const g = new THREE.Group(); g.position.set(x, 4.6, z); g.rotation.y = r; this.scene.add(g);
      const fr = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.1, 6, 24), this.M.frame); g.add(fr);
      const rot = new THREE.Group(); g.add(rot);
      for (let i = 0; i < 3; i++) { const b = mesh(new THREE.BoxGeometry(0.26, 0.8, 0.04), mat('#b8bcc0', { r: 0.6 }), 0, 0.42, 0); b.rotation.y = 0.4; const pv = new THREE.Group(); pv.rotation.z = i * 2.094; pv.add(b); rot.add(pv); }
      this.decoFans.push(rot);
    }
    this.gusts = new Gusts(this.scene, 8, { onSpawn: (pos) => gustSound(this.game, pos) });
    // exit light at the entrance
    const exitM = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.9, 3.2) })); exitM.position.set(0, 3.5, 90); exitM.rotation.y = Math.PI; this.scene.add(exitM);
    const el = new THREE.PointLight('#e0f0ff', 30, 20, 1.5); el.position.set(0, 3, 87); this.scene.add(el);
    // banners and clutter
    const D = new Dresser(this.scene, this.collision, () => 0);
    if (D.ok()) {
      const avoid = [[0, 69, 2], [0, 60, 3], [15, 33, 3], [-15, 33, 3], [0, 18, 3], [0, 6, 3], [0, 87, 4], [0, 30, 6], [0, 24, 3], [-14, 40, 2], [33, 33, 4], [44, 39, 2], [33, 21.6, 2],
        [-48, 45, 2.5], [-24, 33, 3], [-22.5, 46.5, 2], [-28.5, 46.5, 4], [-25.5, 30, 6], [-28.5, 19.5, 3], [-33, 33, 3], [-10, 64, 1], [10, 64, 1], [-10, 82, 1], [10, 82, 1], [-50, 20, 1], [-50, 49, 1], [-12, 20, 1], [12, 20, 1], [-16, 4, 1], [16, 4, 1]];
      dressDungeon(D, this.R, this.wallSegs, avoid, { skipFloor: ['R2', 'R4', 'R7', 'R3'], banners: { R1: 'banner_thin_blue', R2: 'banner_shield_blue', R3: 'banner_patternA_blue', R4: 'banner_thin_blue', R7: 'banner_patternA_blue' } });
      this.dressMeshes = D.finish();
    }
    buildTempleArchitecture(this.scene, this.M, this.R, this.wallSegs, H, [[0, 33], [0, -12], [0, 72], [33, 33]]);
  }
  bridged(x, z) { return this.bridgeOut && z > 31.2 && z < 34.8; }
  setBridge(on, instant = false) {
    this.bridgeOut = on; this.bridgeT = instant ? 1 : 0;
    const p = this.R.R4.pit, cx = (p[0] + p[1]) / 2, hw = (p[1] - p[0]) / 2;
    this.collision.addBox(cx, 30.9, hw, 0.1, 0, -1, 1.2, { wall: false });
    this.collision.addBox(cx, 35.1, hw, 0.1, 0, -1, 1.2, { wall: false });
  }
  // ---------------------------------------------------------------- sphere logic
  ballCellFree(x, z) {
    if (x < -34.6 || x > -22.4 || z < 16.4 || z > 49.6) return false;
    if (this.ballBlocks.some(([bx, bz]) => Math.abs(bx - x) < 0.1 && Math.abs(bz - z) < 0.1)) return false;
    return true;
  }
  ballPath(ball, d) {
    const cells = []; let x = ball.pos.x, z = ball.pos.z, fall = false;
    for (let i = 0; i < 14; i++) {
      const nx = x + d[0] * 3, nz = z + d[1] * 3;
      if (Math.abs(this.socket[0] - x) < 0.1 && Math.abs(this.socket[1] - z) < 0.1 && cells.length) break;
      if (nx < -36 && d[0] < 0) { if (nz > 30 && nz < 36) { cells.push([nx, nz]); fall = true; } break; } // over the lip only at the gap
      if (!this.ballCellFree(nx, nz)) break;
      cells.push([nx, nz]); x = nx; z = nz;
      if (Math.abs(this.socket[0] - x) < 0.1 && Math.abs(this.socket[1] - z) < 0.1) break;
    }
    return { cells, fall };
  }
  onBallStop(b) {
    if (Math.abs(b.pos.x - this.socket[0]) < 0.1 && Math.abs(b.pos.z - this.socket[1]) < 0.1 && !this.ballDone) {
      const g = this.game; this.ballDone = true; b.locked = true; this.D.flags.ball = true;
      g.audio.play('switch'); this.socketGlow.material.color.set('#80ffc0');
      this.later(0.4, () => { g.audio.play('secret'); this.setBridge(true); });
      this.cutTo(new THREE.Vector3(-30, 8, 40), new THREE.Vector3(-40, 0, 33), 3);
    }
  }
  // game-time delays (paused with the game, unlike setTimeout)
  later(t, fn) { (this.timers || (this.timers = [])).push({ t, fn }); }
  resetBall() { const b = this.ball; if (!b || b.move || this.ballDone) return; b.fallT = 1.25; b.collider.enabled = false; }
  // ---------------------------------------------------------------- entities
  populate() {
    const g = this.game, F = this.D.flags;
    this.doors = {
      d1: this.add(new Door(this, 0, 60, 'x', 'bars', { open: F.d1 })),
      d2: this.add(new Door(this, 15, 33, 'z', 'locked', { open: F.keyDoor, flag: 'keyDoor' })),
      d3: this.add(new Door(this, -15, 33, 'z', 'bars', { open: F.fanW })),
      d7: this.add(new Door(this, 0, 18, 'x', 'boss', { open: F.bossDoor, flag: 'bossDoor' })),
      d8: this.add(new Door(this, 0, 6, 'x', 'bars', { open: true })),
    };
    // R1: crystal switch opens the way, wisps guard the hall
    this.add(new CrystalSwitch(g, 0, 69, () => { if (!this.doors.d1.open) { this.doors.d1.setOpen(true); F.d1 = true; g.audio.play('secret'); this.cutTo(new THREE.Vector3(0, 4, 66), new THREE.Vector3(0, 2, 60), 1.6); } }));
    for (const [x, z] of [[-10, 64], [10, 64], [-10, 82], [10, 82]]) this.add(new Pot(g, x, z, { color: '#8a9aaa' }));
    // R2: sentinel, gauntlet chest, west fan
    this.gauntletChest = this.add(new Chest(g, 0, 24, 0, 'gauntlet', 'wChestGauntlet', { big: true, hidden: !F.sentinel }));
    if (!F.sentinel) { this.sentinel = this.add(new StoneSentinel(g, 0, 30)); this.sentinel.yaw = 0; }
    this.add(new FanSwitch(this, -14.35, 2.5, 40, Math.PI / 2, () => { if (!this.doors.d3.open) { F.fanW = true; this.doors.d3.setOpen(true); g.audio.play('secret'); this.cutTo(new THREE.Vector3(-8, 5, 38), new THREE.Vector3(-15, 2, 33), 2); } }, { on: F.fanW }));
    for (const [x, z] of [[-12, 20], [12, 20]]) this.add(new Pot(g, x, z, { color: '#8a9aaa', drop: 'heart' }));
    // R3: two timed fans lift the cage of the big chest
    this.cage = this.add(new Cage(this, 33, 33, F.cage));
    this.add(new Chest(g, 33, 33, 0, 'bigKey2', 'wChestBig', { big: true }));
    this.fansR3 = [
      this.add(new FanSwitch(this, 44.35, 2.5, 39, -Math.PI / 2, () => this.checkFans(), { timed: 6, on: F.cage })),
      this.add(new FanSwitch(this, 27, 2.5, 21.65, 0, () => this.checkFans(), { timed: 6, on: F.cage })),
    ];
    for (const [x, z] of [[23, 43], [43, 23], [23, 23]]) this.add(new Pot(g, x, z, { color: '#8a9aaa', drop: 'arrows' }));
    // R4: sphere, reset rune, small key across the chasm
    if (F.ball) { this.ballDone = true; this.setBridge(true, true); this.socketGlow.material.color.set('#80ffc0'); }
    this.ball = this.add(new WindBall(this, F.ball ? this.socket[0] : -28.5, F.ball ? this.socket[1] : 46.5));
    if (F.ball) this.ball.locked = true;
    this.add(new ResetRune(this, -24, 46.5, () => { this.resetBall(); g.ui.toast('La sfera torna al suo posto.'); }));
    this.add(new Chest(g, -48, 45, Math.PI / 2, 'smallKey', 'wChestKey'));
    for (const [x, z] of [[-50, 20], [-50, 49]]) this.add(new Pot(g, x, z, { color: '#8a9aaa', drop: 'gem' }));
    // R7 pots
    for (const [x, z] of [[-16, 4], [16, 4]]) this.add(new Pot(g, x, z, { color: '#8a9aaa', drop: () => (g.save.items.bow && g.save.arrows < 10 ? 'arrows' : 'heart') }));
    this.spawnEnemies();
    if (F.bossDead) this.spawnExit();
  }
  spawnEnemies() {
    const g = this.game;
    const list = [new Wisp(g, -6, 74), new Wisp(g, 6, 70), new Wisp(g, -27, 42, { flyH: 2.6 }), new Wisp(g, -48, 30, { flyH: 2.6 }), new Wisp(g, 28, 40), new Wisp(g, 38, 26)];
    for (const e of list) this.add(e);
  }
  checkFans() {
    const g = this.game, F = this.D.flags;
    if (F.cage) return;
    if (this.fansR3.every((f) => f.spinning)) {
      F.cage = true; g.audio.play('secret'); this.cage.lift();
      this.fansR3.forEach((f) => { f.timed = 0; f.active = true; });
      this.cutTo(new THREE.Vector3(26, 6, 40), new THREE.Vector3(33, 1.5, 33), 2.4);
    } else if (!this.fanHint) { this.fanHint = true; g.ui.toast('La pala gira... ma da sola non basta.', 2400); }
  }
  onSentinelDead() {
    const g = this.game, F = this.D.flags;
    F.sentinel = true; this.sentinel = null; this.sentinelOn = false;
    this.later(1.6, () => { this.gauntletChest.reveal(); g.audio.play('secret'); this.doors.d1.setOpen(true); this.arenaOn = false; g.updateMusic(true); });
  }
  startSentinel() {
    if (this.sentinelOn || !this.sentinel) return;
    const g = this.game; this.sentinelOn = true; this.arenaOn = true;
    this.doors.d1.setOpen(false);
    g.audio.playMusic('boss'); g.ui.toast('Le porte si chiudono!');
    this.sentinel.wake();
    g.ui.areaTitle('Sentinella di Pietra', 'Guardiana della Sala');
  }
  // ---------------------------------------------------------------- boss
  startBoss() {
    const g = this.game, F = this.D.flags;
    if (F.bossDead || this.bossOn) return;
    this.bossOn = true; this.doors.d8.setOpen(false);
    const A = { minX: -18, maxX: 18, minZ: -30, maxZ: 6 };
    const b = new Strix(g, 0, -18, { arena: A }); b.yaw = 0; this.boss = b; this.add(b);
    this.bossIntro(b);
  }
  async bossIntro(b) {
    const g = this.game;
    // the full entrance once; after a game over the fight starts again in about a second
    const F = g.save.flags, seen = !!F.strixIntro; F.strixIntro = true;
    g.player.setLock(null); g.audio.stopMusic(seen ? 0.3 : 0.8);
    await g.cutscene(async () => {
      g.camRig.setCut(new THREE.Vector3(0, 3, -6), new THREE.Vector3(0, 3, -18), 2.5, { snap: seen });
      await new Promise((r) => setTimeout(r, seen ? 300 : 1300));
      g.audio.play('screech'); g.camRig.shake(0.4, seen ? 0.5 : 1);
      b.setState('takeoff');
      g.ui.areaTitle('Strix', 'Signora della Tempesta');
      await new Promise((r) => setTimeout(r, seen ? 900 : 2400));
    });
    g.camRig.yaw = Math.atan2(g.player.pos.x - b.pos.x, g.player.pos.z - b.pos.z); g.camRig.pitch = 0.3;
    g.audio.playMusic('boss', 0.5);
    g.ui.bossBar(1, 'Strix, Signora della Tempesta');
    g.ui.objective('Quando Strix raccoglie la tempesta, colpiscila con il Guanto del Vento. Poi attacca!');
  }
  async onBossGone(b) {
    const g = this.game, D = this.D; D.flags.bossDead = true; g.save.flags.windBossDead = true;
    g.ui.bossBar(null);
    this.bossOn = false; this.doors.d8.setOpen(true);
    for (const e of this.entities) if (e instanceof Tornado) e.life = Math.min(e.life, 1);
    await g.ui.whiteout(true, 300); await g.ui.whiteout(false, 1200);
    this.spawnExit();
    g.audio.playMusic('title', 2);
    g.ui.objective('Raccogli il Cuore dei Venti e varca la luce per uscire');
    g.saveGame();
  }
  // the boss's rewards wait in the hall until they are picked up, even after leaving the temple, reloading or a game over
  spawnExit() {
    const g = this.game, S = g.save, D = this.D;
    this.add(new Portal(g, 0, 0, -16, () => g.exitDungeon()));
    if (!D.flags.heartTaken) {
      const hc = new Pickup(g, 'heartContainer', new THREE.Vector3(-5, 1.4, -12), { persistent: true, onPick: () => { D.flags.heartTaken = true; return g.itemGetAsync('heartContainer', true); } });
      hc.collect = () => { hc.remove = true; hc.onPick(); }; this.add(hc);
    }
    if (!S.items.windHeart && !S.flags.windDone) {
      const wh = new Pickup(g, 'windHeart', new THREE.Vector3(5, 1.4, -12), { persistent: true, onPick: () => g.itemGetAsync('windHeart', true) });
      wh.collect = () => { wh.remove = true; wh.onPick(); }; this.add(wh);
    }
  }
  mapMarkers() {
    const out = [];
    for (const e of this.entities) {
      if (e instanceof Chest && e.visible && !e.opened && this.visited.has(this.roomOf(e.pos))) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', r: 6, shape: 'square' });
      if (e instanceof Door && !e.open) out.push({ x: e.pos.x, z: e.pos.z, color: e.kind === 'boss' ? '#40c0ff' : e.kind === 'locked' ? '#d0d4dc' : '#7a7f8c', r: 5, shape: 'tri' });
    }
    if (!this.D.flags.bossDead) out.push({ x: 0, z: -12, color: '#40c0ff', shape: 'star' });
    return out;
  }
  // ---------------------------------------------------------------- per-frame
  update(dt) {
    const g = this.game, p = g.player;
    if (this.timers && this.timers.length) { for (const T of this.timers) T.t -= dt; const due = this.timers.filter((T) => T.t <= 0); this.timers = this.timers.filter((T) => T.t > 0); for (const T of due) T.fn(); }
    this.moon.target.position.set(p.pos.x, 0, p.pos.z); this.moon.position.set(p.pos.x + 8, 30, p.pos.z + 12);
    const ts = this.torches.slice().sort((a, b) => a.pos.distanceToSquared(p.pos) - b.pos.distanceToSquared(p.pos));
    this.pool.forEach((l, i) => { const t = ts[i]; if (t) { l.position.copy(t.pos); l.intensity = 22 + Math.sin(g.time * 13 + i * 3) * 3 + Math.sin(g.time * 7.3 + i) * 2; } });
    for (const t of ts.slice(0, 14)) { if (rate(0.7, dt)) this.particles.fire(t.pos.x, t.pos.y, t.pos.z, 0.7); t.flame.scale.y = 1.6 + Math.sin(g.time * 20 + t.pos.x) * 0.2; }
    // wind streaks drifting through the halls
    if (this.gusts) this.gusts.update(dt, p.pos, (x, z) => { const r = this.roomOf({ x, z }); return r && !this.R[r].c; });
    if (Math.random() < dt * 7) { const a = g.time * 0.05; this.particles.emit({ x: p.pos.x + (Math.random() - 0.5) * 18, y: 0.4 + Math.random() * 5, z: p.pos.z + (Math.random() - 0.5) * 18, count: 1, vx: Math.cos(a) * 2.2, vy: 0.1, vz: Math.sin(a) * 2.2, velSpread: 0.15, color: '#e0f0ff', alpha: 0.35, alpha2: 0, size: 0.06, size1: 0.02, life: 3, drag: 0.05 }); }
    for (const f of this.decoFans) f.rotation.z -= dt * 1.2;
    // bridge animation
    if (this.bridgeOut && this.bridgeT < 1) this.bridgeT = Math.min(1, this.bridgeT + dt * 0.8);
    this.bridge.children.forEach((c) => { if (c.userData.i === undefined) { c.visible = this.bridgeT > 0.95; return; } const k = clamp(this.bridgeT * this.bridgeN - c.userData.i, 0, 1); c.visible = this.bridgeOut && k > 0; c.position.y = -0.1 - (1 - k) * 3; });
    if (this.socketGlow) this.socketGlow.material.opacity = this.ballDone ? 0.6 : 0.25 + Math.sin(g.time * 2.5) * 0.12;
    // room tracking
    const r = this.roomOf(p.pos);
    if (r && r !== this.room) {
      this.room = r;
      if (!this.visited.has(r)) { this.visited.add(r); this.D.visited = [...this.visited]; if (this.R[r].name && g.mode === 'play') g.ui.toast(this.R[r].name, 1800); }
    }
    if (r === 'R2' && p.pos.z < 45 && this.sentinel && !this.sentinelOn && g.mode === 'play') this.startSentinel();
    if (this.sentinelOn && this.sentinel && !this.sentinel.alive) this.arenaOn = false;
    if (r === 'R7' && p.pos.z < -1) this.startBoss();
    this.shaftM.uniforms.uTime.value += dt;
    if (g.mode === 'play' && p.pos.z > 87.5) g.exitDungeon();
  }
  playerSpawn(kind) {
    if (kind === 'boss') return { x: 0, z: 12, yaw: Math.PI };
    return { x: 0, z: 84, yaw: Math.PI };
  }
}
