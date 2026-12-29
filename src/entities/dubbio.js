// Things made of blank canvas. The Gommini rub out whatever colour they walk on; the Doubt has rubbed out everything.
// They are white in a white world: two black dots where the eyes are, and the trail of what they are erasing. Paint sticks to
// them for a while, and only then they can really be seen.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { Forma, noise3 } from '../engine/sdf.js';
import { ATMOS } from '../engine/atmos.js';
import { clamp, damp, dampAngle, lerp, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { BIANCO, HUES } from '../world/tela.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const el = (x, y, z, a, b = a, c = a, k = 0.2, o) => ({ t: 'e', p: [x, y, z], r: [a, b, c], k, ...o }), cp = (a, b, r, r2 = r, k = 0.2) => ({ t: 'c', a, b, r, r2, k });

// white, with up to n stains of paint in the frame of the whole creature
function gesso(n, uP) {
  const U = { uS: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)) }, uC: { value: Array.from({ length: n }, () => new THREE.Color()) }, uPn: ATMOS.uCloudTex, uBia: { value: new THREE.Color(BIANCO) }, uInv: { value: new THREE.Matrix4() }, uArin: uP, uCol: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, defines: { STANDARD: '', NOSNOW: '' } }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; uniform vec4 uS[${n}]; uniform vec3 uC[${n}]; uniform sampler2D uPn; uniform vec3 uBia, uArin; uniform mat4 uInv; uniform float uCol;`).replace('#include <opaque_fragment>', `
    { vec3 q = (uInv * vec4(vWp, 1.0)).xyz; float a = texture2D(uPn, q.xy * 0.21 + q.z * 0.13).r, b = texture2D(uPn, q.zy * 0.83 + q.x * 0.4).r, k = 0.0; vec3 c = vec3(0.0); for (int i = 0; i < ${n}; i++) { float d = uS[i].w - distance(q, uS[i].xyz) + (a - 0.45) * 0.9 * min(1.0, uS[i].w) + (b - 0.45) * 0.45 * min(1.0, uS[i].w), e = smoothstep(-0.02, 0.02, d); if (uS[i].w > 0.01) { c = mix(c, uC[i], e); k = max(k, e); } }
      float dn = distance(vWp, uArin), nv = abs(dot(normalize(vViewPosition), normal)), ma = smoothstep(0.5, 0.05, nv + (b - 0.5) * 0.3) * smoothstep(9.0, 2.5, dn); vec3 bi = uBia * (0.955 + 0.07 * b) * (1.0 - 0.30 * ma); float lu = dot(outgoingLight, vec3(0.33)); c *= 0.35 + 0.85 * lu; c += pow(max(lu - 0.75, 0.0), 2.0) * 0.6; outgoingLight = mix(mix(bi, outgoingLight * vec3(0.95, 0.88, 0.72), uCol), c, k); }
    #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'gesso' + n; return { m, U };
}
let G0 = null;
function geo() {
  if (G0) return G0; const r = (a, f) => (x, y, z) => noise3(x * f, y * f, z * f) * a;
  const gommino = new Forma([{ t: 'b', p: [0, 0.52, 0], r: [0.42, 0.46, 0.36], q: 0.2, k: 0.2 }, ...[-1, 1].map((s) => cp([s * 0.2, 0.16, 0.04], [s * 0.22, 0.06, 0.12], 0.12, 0.11, 0.1)), ...[-1, 1].map((s) => cp([s * 0.42, 0.56, 0.02], [s * 0.58, 0.36, 0.12], 0.1, 0.12, 0.1)), cp([0.08, 0.95, 0], [0.24, 1.12, -0.04], 0.08, 0.05, 0.12)], { rough: r(0.02, 5), pad: 0.05 }).mesh(0.06, { ao: 0.2 });
  // the Doubt: stooped, heavy at the bottom, a head that hangs forward
  const corpo = new Forma([el(0, 1.5, -0.1, 1.45, 1.5, 1.2, 0.5), el(0, 2.7, -0.15, 1.15, 1.1, 0.95, 0.7), el(0, 3.55, 0.35, 0.92, 0.86, 0.86, 0.5), cp([-0.6, 0.5, 0.1], [-0.75, 0.2, 0.35], 0.5, 0.48, 0.4), cp([0.6, 0.5, 0.1], [0.75, 0.2, 0.35], 0.5, 0.48, 0.4), ...[[-0.9, 0.9, 0.7], [0.3, 0.7, 1], [1, 1, 0.3]].map(([x, y, z]) => cp([x, y, z], [x * 1.04, y - 0.7, z * 1.04], 0.24, 0.12, 0.4))], { rough: r(0.09, 1.3), pad: 0.2 }).mesh(0.15, { ao: 0.8 });
  const braccio = new Forma([cp([0, 0, 0], [0.35, -1.2, 0.25], 0.42, 0.3, 0.3), cp([0.35, -1.2, 0.25], [0.3, -2.1, 0.6], 0.3, 0.34, 0.25), { t: 'b', p: [0.3, -2.35, 0.68], r: [0.5, 0.42, 0.62], q: 0.16, k: 0.3 }], { rough: r(0.05, 1.8), pad: 0.1 }).mesh(0.12, { ao: 0.5 });
  return (G0 = { gommino, corpo, braccio, occhio: new THREE.SphereGeometry(1, 18, 14), gomma: new THREE.BoxGeometry(1.1, 0.7, 0.8, 2, 2, 2) });
}
const nero = () => new THREE.MeshBasicMaterial({ color: '#17151c' });
// stains: put, fade
const chiazza = (o, p, hue, r) => { const U = o.g.U, i = o.nS++ % U.uS.value.length, q = V().copy(p).applyMatrix4(U.uInv.value); U.uS.value[i].set(q.x, q.y, q.z, 0.02); U.uC.value[i].set(HUES[hue] || hue); o.St[i] = { r, t: 0, life: o.vita }; };
const asciuga = (o, dt) => { let n = 0; o.St.forEach((s, i) => { if (!s) return; s.t += dt; const w = o.g.U.uS.value[i]; w.w = s.r * smoothstep(0, 0.16, s.t) * smoothstep(s.life, s.life - 1.2, s.t); if (s.t > s.life) { o.St[i] = null; w.w = 0; } else n++; }); return n; };

// the material is the creature: it must not be cloned
const proprio = (o) => { o.mats = [o.g.m]; o.obj.position.copy(o.pos); };
export class Gommino extends Enemy {
  init() { proprio(this); }
  constructor(game, L, x, z, y, o = {}) {
    super(game, x, z, { hp: 2, radius: 0.5, height: 1.1, aggro: 8.5, drops: [['gem', 0.5], ['heart', 0.45]], ...o }); this.bestiaryId = 'gommino'; this.deathColor = '#ffffff'; this.noFling = true; this.noGold = true; this.L = L; const h = L.top(x, z, y + 1.2); this.pos.y = h; this.home.copy(this.pos); this.vita = 13; this.nS = 0; this.St = []; const G = geo();
    this.g = gesso(4, L.U.uArin); this.b = new THREE.Group(); const m = new THREE.Mesh(G.gommino, this.g.m); m.castShadow = true; this.b.add(m); this.oc = [-1, 1].map((s) => { const e = new THREE.Mesh(G.occhio, nero()); e.scale.set(0.055, 0.085, 0.03); e.position.set(s * 0.14, 0.66, 0.37); this.b.add(e); return e; }); this.obj.add(this.b); this.w = Math.random() * 9; this.cool = 1; this.giro = 0; this.init();
  }
  get visto() { return this.St.some(Boolean); }
  dipingi(p, hue) { chiazza(this, p, hue, 0.75); if (this.alive && !this.visto1) { this.visto1 = true; this.game.audio.play('gomma', { vol: 0.7, pitch: 1.5 }); } if (this.state !== 'balzo') { this.setState('ahi'); this.cool = 0.5; } }
  update(dt) {
    asciuga(this, dt); this.g.U.uInv.value.copy(this.obj.matrixWorld).invert(); if (!this.baseUpdate(dt)) return; const g = this.game, p = this.player, d = this.distToPlayer(), dy = Math.abs(p.pos.y - this.pos.y), st = this.st, can = g.mode === 'play' && p.state !== 'dead'; let v = 0; this.w += dt; this.cool -= dt;
    switch (this.state) {
      case 'idle': this.setState('gira'); break;
      case 'gira': this.giro -= dt; if (this.giro < 0) { this.giro = 1.2 + Math.random() * 1.8; this.ty = Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 4 ? Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z) : Math.random() * TAU; } v = 1.5; this.yaw = dampAngle(this.yaw, this.ty, 4, dt); if (can && d < this.aggro && dy < 2.5) this.setState('caccia'); break;
      case 'caccia': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt); v = 2.9; if (d < 3 && this.cool < 0) { this.setState('carica'); g.audio.play('gomma', { vol: 0.6 }); } if (!can || d > this.aggro * 1.7 || dy > 3) this.setState('gira'); break;
      case 'carica': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 8, dt); if (st > 0.55) { this.setState('balzo'); this.colpo = false; } break;
      case 'balzo': v = 8.5 * smoothstep(0.55, 0.1, st); if (!this.colpo && d < 1.25 && dy < 1.2) { const r = this.touchPlayer(1, 7); if (r) { this.colpo = true; if (r === 'blocked' || r !== true) { this.setState('ahi'); this.cool = 1.4; } } } if (st > 0.6) { this.setState('caccia'); this.cool = 1.4; } break;
      case 'ahi': if (st > 0.5) this.setState('caccia'); break;
    }
    if (v) { this.vel.x = Math.sin(this.yaw) * v; this.vel.z = Math.cos(this.yaw) * v; } this.move(dt); this.s2 = (this.s2 || 0) + Math.hypot(this.vel.x, this.vel.z) * dt; if (this.s2 > 0.55 && this.L.copre(V(this.pos.x, this.pos.y + 0.1, this.pos.z)) > 0.3) { this.s2 = 0; this.L.macchia(this.pos, 0.55, null, 0.16); if (rate(0.6, dt * 20)) g.particles.dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 2, '#ffffff'); }
    const w = this.w, hop = v ? Math.abs(Math.sin(w * 9)) : 0, sq = this.state === 'carica' ? smoothstep(0, 0.4, st) : 0; this.obj.position.copy(this.pos); this.obj.rotation.set(0, this.yaw, 0); this.b.position.y = hop * 0.12; this.b.scale.set(1 + sq * 0.18, 1 - sq * 0.28 + hop * 0.05, 1 + sq * 0.1); this.b.rotation.set(this.state === 'balzo' ? 0.4 : this.state === 'ahi' ? -0.35 * smoothstep(0.5, 0, st) : 0, 0, Math.sin(w * 9) * (v ? 0.09 : 0.02)); const bl = Math.sin(w * 1.3) > 0.985 ? 0.12 : 1; for (const e of this.oc) e.scale.y = 0.085 * bl;
  }
}

// one figure of the Doubt; the copies are the same thing with nobody inside
function figura(U) {
  const G = geo(), g = gesso(9, U), root = new THREE.Group(), b = new THREE.Group(); root.add(b); const c = new THREE.Mesh(G.corpo, g.m); c.castShadow = true; b.add(c); const br = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.05, 2.95, 0); const m = new THREE.Mesh(G.braccio, g.m); m.castShadow = true; m.scale.x = s; p.add(m); b.add(p); return p; }); const oc = [-1, 1].map((s) => { const e = new THREE.Mesh(G.occhio, nero()); e.position.set(s * 0.34, 3.62, 1.15); e.userData.s = s < 0 ? 0.13 : 0.17; e.scale.set(e.userData.s, e.userData.s * 1.2, 0.07); b.add(e); return e; }); return { root, b, br, oc, g };
}
const FRASI = ['«È storto.»', '«Si può fare meglio.»', '«Tanto vale rifarlo da capo.»', '«A chi vuoi che piaccia?»', '«Mancava così poco, e l\'hai rovinato.»', '«Qualcuno l\'ha già fatto. Meglio.»'];

export class Dubbio extends Enemy {
  init() { proprio(this); }
  constructor(game, L, x, y, z, on = {}) {
    super(game, x, z, { hp: 12, radius: 1.25, height: 4.2, aggro: 99, drops: [] }); this.bestiaryId = 'dubbio'; this.boss = true; this.noFling = true; this.noGold = true; this.L = L; this.on = on; this.pos.y = y; this.home.copy(this.pos); this.f = figura(L.U.uArin); this.g = this.f.g; this.nS = 0; this.St = []; this.vita = 14; this.obj.add(this.f.root); this.w = 0; this.fase = 1; this.cool = 2; this.onde = []; this.copie = []; this.pezzi = []; this.pa = { mano: [0, 0], chino: 0, occhi: 1, copri: 0 }; this.targetable = false; this.yaw = 0; this.init(); this.nf = 0;
    const dash = document.createElement('canvas'); dash.width = 16; dash.height = 64; const q = dash.getContext('2d'); q.fillStyle = '#5a5866'; q.fillRect(5, 6, 6, 40); const T = this.trT = new THREE.CanvasTexture(dash); T.wrapT = THREE.RepeatWrapping; T.repeat.set(1, 14); this.tratto = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 20).rotateX(-PI / 2).translate(s * 1.3, 0, 10), new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false })); this.tratto.add(m); } this.tratto.visible = false; L.scene.add(this.tratto);
    this.ring = new THREE.RingGeometry(0.93, 1, 72, 1).rotateX(-PI / 2); this.cerchi = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(this.ring, new THREE.MeshBasicMaterial({ color: '#5a5866', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; L.scene.add(m); return m; });
  }
  start() { this.setState('cammina'); this.targetable = false; this.game.ui.bossBar(1, 'Il Dubbio, Colui che cancella'); }
  get nMac() { return this.St.filter(Boolean).length; }
  dipingi(p, hue) {
    if (!this.alive || ['idle', 'scrolla', 'vinto'].includes(this.state)) return false; chiazza(this, p, hue, 1.05); this.game.audio.play('gomma', { vol: 0.9, pitch: 0.6 }); const n = this.nMac; if (this.state !== 'visto' && n >= (this.fase > 1 ? 4 : 3)) { this.setState('visto'); this.targetable = true; this.tratto.visible = false; this.game.audio.play('dubbio', { vol: 1, pitch: 1.25 }); this.vita0 = this.hp; for (const s of this.St) if (s) s.t = Math.min(s.t, 2); if (!this.tip) { this.tip = true; this.game.ui.toast('Il Dubbio si è visto! Adesso la spada lo tocca.', 3400); } } return true;
  }
  hurt(d, info) {
    if (this.state !== 'visto') { if (!this.alive || this.invuln > 0) return false; this.invuln = 0.4; this.game.particles.dust(this.pos.x + (this.player.pos.x - this.pos.x) * 0.5, this.pos.y + 1.4, this.pos.z + (this.player.pos.z - this.pos.z) * 0.5, 5, '#ffffff'); if (!this.tip2 && info?.kind !== 'arrow') { this.tip2 = true; this.game.ui.toast('La spada passa nel bianco. Prima bisogna vederlo.', 3400); } return info?.kind === 'arrow' ? false : 'blocked'; }
    const r = super.hurt(d, info); this.knock.set(0, 0, 0); if (r && this.alive) { this.game.audio.play('dubbio', { vol: 0.8, pitch: 1.5 }); this.game.ui.bossBar(this.hp / this.maxHp); const q = this.maxHp * (1 - this.fase / 3); if (this.hp <= q) { this.hp = Math.max(this.hp, q - 0.5); this.fase++; this.scrolla(); this.on.fase?.(this.fase); } } return r;
  }
  die() { if (!this.alive) return; this.alive = false; this.setState('vinto'); this.targetable = false; this.dying = undefined; const g = this.game; if (g.player.lockTarget === this) g.player.setLock(null); g.onEnemyKilled?.(this); this.togli(); this.on.vinto?.(); }
  togli() { for (const c of this.copie) { this.L.scene.remove(c.root); } this.copie = []; this.onde = []; this.tratto.visible = false; for (const c of this.cerchi) c.visible = false; for (const q of this.pezzi) this.L.scene.remove(q.o); this.pezzi = []; }
  scrolla() { this.setState('scrolla'); this.targetable = false; if (this.player.lockTarget === this) this.player.setLock(null); this.game.audio.play('dubbio', { vol: 1, pitch: 0.8 }); }
  dice() { this.game.ui.toast(FRASI[this.nf++ % FRASI.length], 2600); }
  colpo(n, k) { return this.game.damagePlayer(n, this.pos.clone(), { knock: k }); }
  update(dt) {
    if (this.alive) asciuga(this, dt); this.f.root.updateMatrixWorld(true); this.g.U.uInv.value.copy(this.f.root.matrixWorld).invert(); if (this.state === 'vinto') { this.st += dt; this.posa(dt); return; } if (!this.baseUpdate(dt)) return;
    const g = this.game, p = this.player, L = this.L, d = this.distToPlayer(), st = this.st, F = this.fase, can = g.mode === 'play' && p.state !== 'dead'; let v = 0; this.w += dt; const a = this.pa; let m0 = 0, m1 = 0, chino = 0.1, occhi = 1, copri = 0;
    switch (this.state) {
      case 'cammina': this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 2.6, dt); v = can && d > 2.6 ? 2 + F * 0.4 : 0; this.cool -= dt; if (can && this.cool <= 0) { const k = this.ult = ((this.ult ?? -1) + 1) % (F > 2 ? 3 : 2); this.setState(k === 2 ? 'pioggia' : (k === 0) === (d < 6) ? 'schiaffo' : 'tratto'); if (this.nf % 2 === 0 || Math.random() < 0.4) this.dice(); else this.nf++; g.audio.play('dubbio', { vol: 0.8, pitch: 0.9 }); this.fatto = false; if (this.state === 'tratto') { this.dir = this.angleToPlayer(); this.tratto.visible = true; } if (this.state === 'pioggia') this.piovi(); } break;
      case 'schiaffo': { const c = 1 - F * 0.1; if (st < c) this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 3, dt); m0 = m1 = st < c ? -2.6 * smoothstep(0, c * 0.8, st) : lerp(-2.6, 0.45, smoothstep(c, c + 0.13, st)); chino = st < c ? -0.18 : 0.42; occhi = 1.35; if (!this.fatto && st > c + 0.11) { this.fatto = true; const q = V(this.pos.x + Math.sin(this.yaw) * 2, this.pos.y, this.pos.z + Math.cos(this.yaw) * 2); this.onde.push({ q, r: 0.8, hit: false }); if (F > 2) this.dopo = st + 0.55; L.macchia(q, 2.6, null, 0.2); g.audio.play('stomp', { vol: 1 }); g.camRig.shake(0.35, 0.4); g.particles.dust(q.x, q.y + 0.2, q.z, 26, '#ffffff'); if (Math.hypot(p.pos.x - q.x, p.pos.z - q.z) < 1.9 && Math.abs(p.pos.y - this.pos.y) < 1.4) this.colpo(2, 11); } if (this.dopo && st > this.dopo) { this.dopo = 0; this.onde.push({ q: V(this.pos.x + Math.sin(this.yaw) * 2, this.pos.y, this.pos.z + Math.cos(this.yaw) * 2), r: 0.8, hit: false }); } if (st > c + 1.1) { this.setState('cammina'); this.cool = 2.1 - F * 0.3; } break; }
      case 'tratto': { const c = 1.05 - F * 0.1; if (st < c * 0.75) this.dir = dampAngle(this.dir, this.angleToPlayer(), 5, dt); this.yaw = dampAngle(this.yaw, this.dir, 10, dt); this.tratto.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z); this.tratto.rotation.y = this.dir; this.trT.offset.y = -this.w * 1.6; m0 = m1 = -1.35; chino = st < c ? -0.1 : 0.55; if (st > c && st < c + 0.85) { v = 17; this.tratto.visible = false; if (!this.fatto && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.95 && Math.abs(p.pos.y - this.pos.y) < 1.7) { const r = this.colpo(2, 13); if (r) this.fatto = true; } if (rate(0.7, dt * 20)) g.particles.dust(this.pos.x, this.pos.y + 0.2, this.pos.z, 4, '#ffffff'); if (!this.sfr || this.sfr < st - 0.2) { this.sfr = st; g.audio.play('gomma', { vol: 0.8, pitch: 0.5 }); } } if (st > c + 1.4) { this.sfr = 0; this.setState('cammina'); this.cool = 1.8 - F * 0.3; } break; }
      case 'pioggia': m0 = m1 = -2.9; chino = -0.25; occhi = 1.3; if (st > 2.4) { this.setState('cammina'); this.cool = 1.5; } break;
      // seen: it covers its eyes and hopes to be let alone
      case 'visto': copri = smoothstep(0, 0.35, st); chino = 0.35; occhi = 0.5; if (st > 5.2) this.scrolla(); break;
      case 'scrolla': chino = 0.2; m0 = m1 = -0.7; if (st > 0.5 && !this.fatto2) { this.fatto2 = true; const B = this.g.U; this.St.forEach((s, i) => { if (s) { s.t = s.life - 0.5; const h = B.uC.value[i].getHexString(); for (let j = 0; j < 2; j++) { const an = Math.random() * TAU, q = V(this.pos.x + Math.cos(an) * (2 + Math.random() * 3), this.pos.y + 0.1, this.pos.z + Math.sin(an) * (2 + Math.random() * 3)); L.macchia(q, 1 + Math.random() * 0.6, '#' + h); g.particles.magic(q.x, q.y + 0.6, q.z, '#' + h, 8); } } }); if (d < 3.6) this.colpo(1, 12); g.audio.play('splash', { vol: 1 }); if (F > 1) this.sdoppia(); } if (st > 1.3) { this.fatto2 = false; this.setState('cammina'); this.cool = 1.2; } break;
    }
    if (v) { const nx = this.pos.x + Math.sin(this.state === 'tratto' ? this.dir : this.yaw) * v * dt, nz = this.pos.z + Math.cos(this.state === 'tratto' ? this.dir : this.yaw) * v * dt, h = this.home, r = Math.hypot(nx - h.x, nz - h.z); if (r < 10.6) { this.pos.x = nx; this.pos.z = nz; } else if (this.state === 'tratto') { this.st = Math.max(st, 2); } const y = L.top(this.pos.x, this.pos.z, this.pos.y + 1.2); if (y > -50) this.pos.y = damp(this.pos.y, y, 12, dt); this.s2 = (this.s2 || 0) + v * dt; if (this.s2 > 0.9) { this.s2 = 0; L.macchia(this.pos, 1.7, null, 0.2); } }
    if (this.state !== 'visto' && this.state !== 'scrolla' && can && d < 1.7 && Math.abs(p.pos.y - this.pos.y) < 2) this.colpo(1, 9);
    this.ondeTick(dt); this.pioggiaTick(dt); this.copieTick(dt); const w = this.w; a.mano[0] = damp(a.mano[0], m0, 14, dt); a.mano[1] = damp(a.mano[1], m1, 14, dt); a.chino = damp(a.chino, chino, 8, dt); a.occhi = damp(a.occhi, occhi, 8, dt); a.copri = damp(a.copri, copri, 9, dt); this.pv = v; void w; this.posa(dt);
  }
  posa() { this.obj.position.copy(this.pos); this.obj.rotation.set(0, this.yaw, 0); this.muovi(this.f, this.w, this.pa, this.pv > 0.5, this.state === 'scrolla' ? Math.sin(this.st * 40) * 0.22 * smoothstep(1.2, 0.2, this.st) : 0); }
  muovi(f, w, a, cam, sh) { const s = cam ? Math.sin(w * 5) : 0, br = Math.sin(w * 1.7) * 0.02; f.b.rotation.set(a.chino * 0.7, sh, s * 0.06); f.b.position.y = Math.abs(s) * 0.12; f.b.scale.set(1 - br, 1 + br, 1 - br); f.br.forEach((q, i) => { const k = i ? 1 : -1, c = a.copri; q.rotation.set(lerp(a.mano[i] + (cam ? s * k * 0.3 : 0) + 0.08 * Math.sin(w * 1.7 + i), -2.55, c), 0, lerp(k * 0.12, k * -0.62, c), 'XYZ'); }); const bl = Math.sin(w * 0.9) > 0.99 ? 0.1 : 1; for (const e of f.oc) { const z = e.userData.s * a.occhi; e.scale.set(z, z * 1.2 * bl, 0.07); } }
  ondeTick(dt) { const g = this.game, p = this.player; for (const o of this.onde) { o.r += 8.6 * dt; o.e = (o.e || 0) + dt; if (o.e > 0.09) { o.e = 0; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + o.r, x = o.q.x + Math.cos(an) * o.r, z = o.q.z + Math.sin(an) * o.r; g.particles.dust(x, o.q.y + 0.15, z, 1, '#ffffff'); } } if (!o.m) { o.m = new THREE.Mesh(this.ring, new THREE.MeshBasicMaterial({ color: '#4a4858', transparent: true, opacity: 0.8, depthWrite: false })); this.L.scene.add(o.m); } o.m.position.set(o.q.x, o.q.y + 0.12, o.q.z); o.m.scale.setScalar(o.r); o.m.material.opacity = 0.8 * smoothstep(13, 8, o.r); const d = Math.hypot(p.pos.x - o.q.x, p.pos.z - o.q.z); if (!o.hit && Math.abs(d - o.r) < 0.5 && p.pos.y - o.q.y < 0.55 && p.pos.y - o.q.y > -1.2) { o.hit = true; this.colpo(1, 8); } if (o.r > 13) { o.via = true; this.L.scene.remove(o.m); } } this.onde = this.onde.filter((o) => !o.via); }
  piovi() { const p = this.player.pos, G = geo(); for (let i = 0; i < 6; i++) { const an = i * 2.4 + this.w, r = i ? 2.2 + (i % 3) * 1.9 : 0, x = p.x + Math.cos(an) * r, z = p.z + Math.sin(an) * r, y = this.L.top(x, z, this.pos.y + 1.5); if (y < -50) continue; const o = new THREE.Mesh(G.gomma, new THREE.MeshBasicMaterial({ color: '#c9c6cf' })); o.position.set(x, y + 16, z); o.rotation.set(i, i * 2, i * 3); this.L.scene.add(o); this.pezzi.push({ o, x, y, z, t: -0.8 - i * 0.18, c: this.cerchi[i] }); } }
  pioggiaTick(dt) { const g = this.game, p = this.player; for (const q of this.pezzi) { q.t += dt; const c = q.c; c.visible = q.t < 0.45; c.position.set(q.x, q.y + 0.07, q.z); c.scale.setScalar(1.45); c.material.opacity = 0.85 * smoothstep(-1.4, -0.8, q.t); if (q.t > 0) { const k = Math.min(1, q.t / 0.42); q.o.position.y = q.y + 0.3 + 16 * (1 - k * k); q.o.rotation.x += dt * 5; if (k >= 1 && !q.giu) { q.giu = true; this.L.macchia(V(q.x, q.y, q.z), 1.8, null, 0.18); g.audio.play('stomp', { vol: 0.5, pitch: 1.5 }); g.particles.dust(q.x, q.y + 0.2, q.z, 12, '#ffffff'); if (Math.hypot(p.pos.x - q.x, p.pos.z - q.z) < 1.5 && Math.abs(p.pos.y - q.y) < 1.3) this.colpo(1, 8); } if (q.t > 0.9) { q.via = true; c.visible = false; this.L.scene.remove(q.o); } } } this.pezzi = this.pezzi.filter((q) => !q.via); }
  // «e se fosse quell'altro?»: copies that leave no trail
  sdoppia() { if (this.copie.length) return; for (let i = 0; i < 2; i++) { const f = figura(this.L.U.uArin), an = this.yaw + (i ? 2.1 : -2.1); f.pos = V(this.home.x + Math.sin(an) * 6.5, this.pos.y, this.home.z + Math.cos(an) * 6.5); f.yaw = 0; f.w = i * 2; f.pa = { mano: [0, 0], chino: 0.1, occhi: 1, copri: 0 }; f.root.position.copy(f.pos); this.L.scene.add(f.root); this.copie.push(f); } this.game.ui.toast('«E se fosse quell\'altro?» Quello vero lascia la scia.', 3600); }
  copieTick(dt) { const p = this.player; for (const f of this.copie) { f.w += dt; const an = Math.atan2(p.pos.x - f.pos.x, p.pos.z - f.pos.z), d = Math.hypot(p.pos.x - f.pos.x, p.pos.z - f.pos.z); f.yaw = dampAngle(f.yaw, an, 2, dt); const v = d > 4 ? 1.7 : 0; f.pos.x += Math.sin(f.yaw) * v * dt; f.pos.z += Math.cos(f.yaw) * v * dt; const y = this.L.top(f.pos.x, f.pos.z, f.pos.y + 1.2); if (y > -50) f.pos.y = y; f.root.position.copy(f.pos); f.root.rotation.y = f.yaw; this.muovi(f, f.w, f.pa, v > 0, 0); } }
  via(f, hue) { const g = this.game; this.copie = this.copie.filter((x) => x !== f); this.L.scene.remove(f.root); for (let i = 0; i < 3; i++) g.particles.magic(f.pos.x, f.pos.y + 1 + i, f.pos.z, HUES[hue] || '#ffffff', 16); g.particles.dust(f.pos.x, f.pos.y + 1, f.pos.z, 20, '#ffffff'); g.audio.play('gomma', { vol: 0.9, pitch: 1.2 }); }
  pulisci() { this.togli(); this.remove = true; this.L.scene.remove(this.obj); }
}
void clamp;
