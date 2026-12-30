// What rides the Train of Lost Things. The Valigini are suitcases nobody came for: they have learnt to bite. The Forgetting is
// the fog behind the last carriage, and it eats the train from the tail. Fog cannot be hit: a memory burnt in the furnace
// lights it up, and for a while it has an outline, and a chin.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { Forma, noise3 } from '../engine/sdf.js';
import { ATMOS } from '../engine/atmos.js';
import { damp, dampAngle, lerp, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { Kit, FL, zc } from '../world/treno.js';
import { tinta } from '../world/tela.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const PELLI = [['#a8583a', '#7a3a28'], ['#3a6a8a', '#28465e'], ['#5a7a3a', '#3c5428'], ['#8a4a7a', '#5e3054'], ['#c89a4a', '#8a6428']];
const mat = (o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.defines = { ...m.defines, NOSNOW: '' }; return m; };

export class Valigino extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.5, height: 1, aggro: 3.4, drops: [['gem', 0.55], ['heart', 0.4]], ...o }); this.pos.y = FL; this.home.copy(this.pos); this.bestiaryId = 'valigino'; this.deathColor = '#e8c080'; this.yaw = o.yaw ?? 0; this.targetable = !o.finta; this.state = o.finta ? 'finta' : 'caccia'; this.cool = 0.6 + Math.random(); this.w = Math.random() * 9; this.a = 0; this.lato = Math.random() < 0.5 ? -1 : 1;
    const [c, c2] = PELLI[(o.i ?? Math.floor(Math.random() * 5)) % 5], M = { s: mat({ roughness: 0.85 }), o: mat({ roughness: 0.35, metalness: 0.6 }), b: mat({ roughness: 0.5 }) }, b = this.b = new THREE.Group(), K = new Kit(); this.obj.add(b);
    K.box('s', 1, 0.42, 0.64, c, 0, 0.42, 0, null, 0.07).box('s', 0.86, 0.05, 0.5, '#4a1c24', 0, 0.62, 0, null, 0.02); for (const x of [-0.3, 0.3]) K.box('o', 0.09, 0.44, 0.67, '#d8a848', x, 0.42, 0, null, 0.02); for (const x of [-0.45, 0.45]) for (const z of [-0.27, 0.27]) K.ball('o', 0.08, '#d8a848', x, 0.26, z); for (let i = 0; i < 7; i++) K.add('b', new THREE.ConeGeometry(0.05, 0.13, 4), '#fff4dc', -0.36 + i * 0.12, 0.68, 0.27); K.fino(M, b);
    // the lid, hinged at the back, with eyes under its rim
    const l = this.l = new THREE.Group(); l.position.set(0, 0.64, -0.3); b.add(l); K.box('s', 1, 0.34, 0.64, c, 0, 0.17, 0.3, null, 0.07).box('s', 0.86, 0.05, 0.5, '#7a2c34', 0, 0.02, 0.3, null, 0.02).box('b', 0.34, 0.2, 0.02, '#f0e4c8', 0.18, 0.2, 0.625, null, 0.01).box('b', 0.12, 0.12, 0.025, '#c83a3a', 0.27, 0.22, 0.63, null, 0.01); for (const x of [-0.3, 0.3]) K.box('o', 0.09, 0.36, 0.67, '#d8a848', x, 0.17, 0.3, null, 0.02); for (let i = 0; i < 6; i++) K.add('b', new THREE.ConeGeometry(0.05, 0.13, 4), '#fff4dc', -0.3 + i * 0.12, -0.03, 0.58, [PI, 0, 0]); K.toro('b', 0.14, 0.035, c2, 0, 0.34, 0.3, null, PI); K.fino(M, l);
    this.oc = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe060' })); e.position.set(s * 0.2, 0.02, 0.5); l.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), new THREE.MeshBasicMaterial({ color: '#1c1420' })); p.position.z = 0.055; e.add(p); return e; });
    this.pi = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8).scale(1, 0.62, 1.35), new THREE.MeshStandardMaterial({ color: c2, roughness: 0.8 })); f.position.set(s * 0.26, 0.09, 0.05); f.castShadow = true; this.obj.add(f); return f; }); this.init(); this.posa(0);
  }
  onHurt() { if (this.state === 'finta') this.sveglia(); else { this.setState('ahi'); this.cool = 0.7; } }
  sveglia() { if (this.state !== 'finta') return; this.targetable = true; this.setState('desta'); this.game.audio.play('clack', { vol: 0.8, pitch: 0.8 }); this.game.particles.dust(this.pos.x, this.pos.y + 0.2, this.pos.z, 8, '#c8a878'); }
  update(dt) {
    if (!this.baseUpdate(dt)) return; const g = this.game, p = this.player, d = this.distToPlayer(), dy = Math.abs(p.pos.y - this.pos.y), st = this.st, can = g.mode === 'play' && p.state !== 'dead'; let v = 0, a = 0; this.w += dt; this.cool -= dt;
    switch (this.state) {
      case 'finta': if (can && d < this.aggro && dy < 2) this.sveglia(); break;
      case 'desta': a = 1.1 * Math.sin(Math.min(1, st / 0.5) * PI); this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 7, dt); if (st > 0.65) this.setState('caccia'); break;
      // hops around, a little to the side: a suitcase has corners
      case 'caccia': { a = 0.14 + 0.1 * Math.sin(this.w * 11); const w = this.angleToPlayer(); this.yaw = dampAngle(this.yaw, w + (d < 4 && this.cool > 0 ? this.lato * 1.05 : 0), 6, dt); v = can && dy < 3 ? (d < 1.6 ? -1.5 : 3) : 0; if (can && d < 3.4 && dy < 1.3 && this.cool < 0) { this.setState('apre'); g.audio.play('creak', { vol: 0.6, pitch: 1.7 }); } break; }
      case 'apre': a = 1.25 * smoothstep(0, 0.4, st); this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 9, dt); if (st > 0.55) { this.setState('morde'); this.colpo = false; g.audio.play('swing', { vol: 0.5, pitch: 0.8 }); } break;
      case 'morde': v = 9.4 * smoothstep(0.42, 0.1, st); a = st < 0.2 ? 1.25 : 0; if (st > 0.2 && !this.sn) { this.sn = true; g.audio.play('clack', { vol: 0.9, pitch: 0.7 }); } if (!this.colpo && dy < 1.2 && d < 1.3) { const r = this.touchPlayer(1, 7); if (r) { this.colpo = true; if (r !== true) { this.setState('ribalta'); this.sn = false; break; } } } if (st > 0.62) { this.sn = false; this.setState('caccia'); this.cool = 1.3 + Math.random() * 0.8; this.lato *= -1; } break;
      // bit a shield: on its back, feet in the air
      case 'ribalta': a = 0.5 + 0.2 * Math.sin(this.w * 16); if (st > 1.7) { this.setState('caccia'); this.cool = 0.6; } break;
      case 'ahi': a = 0.7; if (st > 0.35) this.setState('caccia'); break;
    }
    if (v) { this.vel.x = Math.sin(this.yaw) * v; this.vel.z = Math.cos(this.yaw) * v; } else { this.vel.x *= 0.8; this.vel.z *= 0.8; } this.move(dt); this.a = damp(this.a, a, this.state === 'morde' && a === 0 ? 40 : 14, dt); this.posa(v);
  }
  posa(v) { const w = this.w, h = v && this.state !== 'morde' ? Math.abs(Math.sin(w * 8.5)) : 0, r = this.state === 'ribalta' ? smoothstep(0, 0.16, this.st) * smoothstep(1.7, 1.5, this.st) : 0, f = this.state === 'finta'; this.obj.position.copy(this.pos); this.obj.rotation.set(0, this.yaw, 0); this.b.position.y = f ? -0.2 : h * 0.26 + r * 0.8; this.b.rotation.set(-r * PI * 0.9 + (this.state === 'morde' ? 0.22 : 0), 0, Math.sin(w * 8.5) * (v ? 0.12 : 0)); this.l.rotation.x = -this.a; for (const e of this.oc) e.visible = this.a > 0.08; this.pi.forEach((q, i) => { q.visible = !f; q.position.y = 0.09 + (v ? Math.max(0, Math.sin(w * 8.5 + i * PI)) * 0.22 : 0) + r * 0.9; q.rotation.x = r * 2.4; }); }
}

// ---------------------------------------------------------------- the Forgetting
let G0 = null;
function geo() {
  if (G0) return G0; const e = (x, y, z, a, b = a, c = a, k = 0.8) => ({ t: 'e', p: [x, y, z], r: [a, b, c], k }), c = (a, b, r, r2, k = 0.35) => ({ t: 'c', a, b, r, r2, k }), r = (a, f) => (x, y, z) => noise3(x * f, y * f, z * f) * a, col = (g, y0, y1) => tinta(g, (q, x, y, z) => q.set('#4a4c86').lerp(new THREE.Color('#c8cdf4'), smoothstep(y0, y1, y + noise3(x * 0.9, y * 0.9, z * 0.9) * 0.9)));
  const testa = new Forma([e(0, 0.5, -0.6, 3.5, 2.9, 2.9), e(-2.2, 1.5, -0.5, 1.9, 1.7, 1.8), e(2.3, 1.3, -0.7, 2, 1.6, 1.8), e(0, 2.7, -0.7, 1.9, 1.2, 1.6), e(-1.2, 1.25, 1.5, 1.25, 0.6, 0.8, 0.5), e(1.2, 1.25, 1.5, 1.25, 0.6, 0.8, 0.5), e(-2.6, -0.9, 0, 1.5, 1.2, 1.5), e(2.6, -0.9, 0, 1.5, 1.2, 1.5)], { rough: r(0.3, 0.8), pad: 0.5 }).mesh(0.24, { ao: 1.2 });
  const mento = new Forma([e(0, 0, 0, 2.7, 0.8, 1.7), e(-1.4, -0.15, 0.7, 1.2, 0.7, 1), e(1.4, -0.15, 0.7, 1.2, 0.7, 1), e(0, -0.1, 1.2, 1.3, 0.66, 0.9)], { rough: r(0.16, 1.1), pad: 0.3 }).mesh(0.2, { ao: 0.8 });
  const mano = new Forma([e(0, 0.5, 0, 0.95, 0.5, 0.9, 0.3), ...[-0.62, -0.05, 0.5].map((x) => c([x, 0.5, 0.5], [x * 1.25, 0.22, 1.35], 0.34, 0.24)), c([0.7, 0.5, 0], [1.25, 0.24, 0.45], 0.32, 0.22), e(0, 0.9, -0.9, 0.7, 0.6, 0.9, 0.5), e(0, 1.5, -1.7, 0.6, 0.55, 0.8, 0.5)], { rough: r(0.08, 1.8), pad: 0.2 }).mesh(0.12, { ao: 0.6 });
  const sbuffo = new Forma([e(0, 0, 0, 2.6, 2.1, 2.3), e(1.7, 0.7, 0.4, 1.5, 1.3, 1.5), e(-1.6, 0.5, -0.4, 1.7, 1.4, 1.5), e(0.2, 1.4, 0, 1.6, 1.2, 1.4)], { rough: r(0.3, 0.8), pad: 0.4 }).mesh(0.36, { ao: 1 });
  return (G0 = { testa: col(testa, -2, 3), mento: col(mento, -1, 1), mano: col(mano, 0, 1.4), sbuffo: col(sbuffo, -2, 2.4) });
}
// uSol: 0 it is fog, full of holes; 1 it has been remembered, and is all there
export function nebbia() {
  const U = { uSol: { value: 0 }, uW: { value: 0 }, uVia: { value: 0 }, uPn: ATMOS.uCloudTex }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, defines: { STANDARD: '', NOSNOW: '' } }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uW, uSol;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * sin(position.x * 1.7 + uW * 2.1) * sin(position.y * 1.9 - uW * 1.7) * 0.11 * (1.0 - uSol * 0.7);').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uW, uSol, uVia; uniform sampler2D uPn;').replace('#include <opaque_fragment>', `
      float nb = texture2D(uPn, vWp.xy * 0.11 + vec2(uW * 0.05, vWp.z * 0.07)).r * 0.6 + texture2D(uPn, vWp.zy * 0.27 - uW * 0.08).r * 0.4; float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
      float op = mix(1.12 - fr * 0.95 - smoothstep(0.42, 0.62, nb) * 0.55, 1.4 - pow(fr, 6.0) * 0.8, uSol) - uVia * 1.5; float ig = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (op < ig) discard;
      outgoingLight = outgoingLight * mix(0.62, 1.0, uSol) + mix(vec3(0.10, 0.12, 0.32) * (0.4 + nb), vec3(0.95, 0.62, 0.30) * pow(fr, 2.0) * 0.85 + vec3(0.10, 0.07, 0.09), uSol);
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'nebbia'; return { U, m };
}
const FRASI = ['«Che cosa stavamo dicendo?»', '«Ti chiami... no. Mi è scappato.»', '«Non serve. Tanto dopo non c\'è più.»', '«Era importante? Allora l\'ho mangiato per primo.»', '«Hai chiuso la porta di casa? E il fuoco, l\'hai spento?»'];

// it hangs behind the tender: pos is the place of its chin when it is down
export class Dimenticanza extends Enemy {
  init() { this.mats = [this.n.m]; this.obj.position.set(0, 0, 0); }
  constructor(game, L, on = {}) {
    super(game, 0, zc(7) + 6.2, { hp: 18, radius: 1.5, height: 3.2, aggro: 99, drops: [] }); this.bestiaryId = 'dimenticanza'; this.boss = true; this.noFling = true; this.noGold = true; this.L = L; this.on = on; this.pos.set(0, FL, zc(7) + 6.2); this.n = nebbia(); const G = geo(), m = this.n.m; this.fase = 1; this.w = 0; this.cool = 2.6; this.targetable = false; this.onde = []; this.lanci = []; this.pa = { bocca: 0.25, giu: 0, occhi: 1 }; this.via = 0; this.nf = 0; this.state = 'idle'; this.zt = on.z ?? zc(7);
    const T = this.T = new THREE.Group(); this.obj.add(T); const me = (g, p) => { const q = new THREE.Mesh(g, m); q.castShadow = true; p.add(q); return q; }; this.te = me(G.testa, T); this.me = me(G.mento, T);
    this.go = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: '#0a0818' })); this.go.position.set(0, -1.3, 0.75); T.add(this.go); this.cu = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), new THREE.MeshBasicMaterial({ color: '#ffd890' })); this.cu.position.set(0, -1.3, 2.35); T.add(this.cu);
    this.oc = [-1, 1].map((s) => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16).scale(1, 1.15, 0.5), new THREE.MeshBasicMaterial({ color: '#f2f0ff' })), b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12).scale(1, 1.15, 0.5), new THREE.MeshBasicMaterial({ color: '#1a1638' })); b.position.z = 0.24; g.add(a, b); g.position.set(s * 1.25, 0.72, 2.12); T.add(g); g.userData.b = b; return g; });
    this.ma = [-1, 1].map((s) => { const g = new THREE.Group(), q = me(G.mano, g); q.scale.x = s; g.position.set(s * 3.6, 3, zc(7) + 9); this.obj.add(g); return g; }); this.sb = Array.from({ length: 13 }, (_, i) => { const q = me(G.sbuffo, this.obj); q.castShadow = false; q.userData.i = i; return q; });
    this.om = [0, 1].map(() => { const q = new THREE.Mesh(new THREE.CircleGeometry(1.35, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#100c28', transparent: true, opacity: 0, depthWrite: false })); this.obj.add(q); return q; }); this.obj.visible = false; this.init(); this.posa(0.01);
  }
  start() { this.obj.visible = true; this.setState('attende'); this.cool = 2; this.game.ui.bossBar(1, 'La Dimenticanza, che mangia i treni dalla coda'); }
  dice() { this.game.ui.toast(FRASI[this.nf++ % FRASI.length], 2600); }
  // a memory burns: it has an outline
  accendi() { if (!this.alive) return; this.setState('solida'); this.targetable = true; this.togli(); this.game.audio.play('voce', { vol: 0.7, pitch: 0.6 }); }
  hurt(d, info) {
    if (this.state !== 'solida' || this.pa.giu < 0.7) { if (!this.alive || this.invuln > 0) return false; this.invuln = 0.4; return false; } const r = super.hurt(d, info); this.knock.set(0, 0, 0); if (r && this.alive) { this.game.audio.play('hush', { vol: 0.8, pitch: 1.3 }); this.game.ui.bossBar(this.hp / this.maxHp); const q = this.maxHp * (1 - this.fase / 3); if (this.hp <= q) { this.hp = Math.max(this.hp, q - 0.5); this.fase++; this.torna(); this.on.fase?.(this.fase); } } return r;
  }
  torna() { this.setState('torna'); this.targetable = false; if (this.player.lockTarget === this) this.player.setLock(null); this.on.spenta?.(); }
  die() { if (!this.alive) return; this.alive = false; this.setState('vinta'); this.targetable = false; this.dying = undefined; const g = this.game; if (g.player.lockTarget === this) g.player.setLock(null); g.onEnemyKilled?.(this); this.togli(); this.on.vinto?.(); }
  togli() { for (const o of this.onde) this.L.scene.remove(o.m); for (const o of this.lanci) this.L.scene.remove(o.m); this.onde = []; this.lanci = []; for (const q of this.om) q.material.opacity = 0; this.mn = null; this.tira = 0; }
  update(dt) {
    this.w += dt; this.n.U.uW.value = this.w; if (this.state === 'vinta') { this.st += dt; this.posa(dt); return; } if (this.state === 'idle') { this.posa(dt); return; } if (!this.baseUpdate(dt)) return; this.pos.set(0, FL, zc(7) + 6.2);
    const g = this.game, p = this.player, st = this.st, F = this.fase, can = g.mode === 'play' && p.state !== 'dead'; let bocca = 0.25 + 0.06 * Math.sin(this.w * 1.6), giu = 0, sol = 0; this.tira = 0;
    switch (this.state) {
      case 'attende': if (can) this.cool -= dt; if (can && this.cool <= 0) { const k = this.ult = ((this.ult ?? -1) + 1) % (F + 1); this.setState(['mani', 'onda', 'risucchio', 'lancio'][k]); this.fatto = 0; if (Math.random() < 0.55) this.dice(); if (k === 2) g.audio.play('gust', { vol: 1, pitch: 0.5 }); } break;
      // two hands, one after the other, where Arin is
      case 'mani': { const n = F + 1, T = 1.15 - F * 0.1, i = Math.floor(st / T), u = st / T - i; if (i >= n) { this.mn = null; this.setState('attende'); this.cool = 1.7; break; } if (this.im !== i || !this.mn) { this.im = i; this.mn = { s: i % 2, x: p.pos.x, z: p.pos.z, y: p.pos.y }; this.giuM = false; } const q = this.mn; if (u < 0.42) { q.x = damp(q.x, Math.max(-2, Math.min(2, p.pos.x)), 9, dt); q.z = damp(q.z, p.pos.z, 9, dt); q.y = this.L.collision.heightAt(q.x, q.z, FL + 2); if (q.y < 0) q.y = FL; } q.u = u; if (u > 0.72 && !this.giuM) { this.giuM = true; g.audio.play('stomp', { vol: 0.9 }); g.camRig.shake(0.25, 0.3); g.particles.dust(q.x, q.y + 0.2, q.z, 18, '#a8b0e0'); if (Math.hypot(p.pos.x - q.x, p.pos.z - q.z) < 1.55 && p.pos.y - q.y < 1.2) g.damagePlayer(1, V(q.x, q.y, q.z), { knock: 9 }); } break; }
      // waves of fog along the floor: jump
      case 'onda': bocca = st < 0.7 ? 0.9 : 0.5; for (let i = 0; i < F + 1; i++) if (this.fatto === i && st > 0.75 + i * (1.05 - F * 0.1)) { this.fatto++; this.soffia(); } if (st > 1.6 + F * 0.95) { this.setState('attende'); this.cool = 1.6; } break;
      // breathes in: run the other way, and mind what comes flying
      case 'risucchio': bocca = 1.15; giu = 0.25; if (st > 0.7 && st < 4.4 && can) { this.tira = 4.3 * smoothstep(0.7, 1.2, st) * smoothstep(4.4, 4, st); if (this.fatto < 3 && st > 1.1 + this.fatto * 1) { this.fatto++; this.vola(true); } if (rate(0.9, dt)) g.particles.emit({ x: (Math.random() - 0.5) * 5, y: FL + Math.random() * 3, z: p.pos.z - 9 + Math.random() * 6, count: 1, vz: 17, color: '#c8d0ff', color2: '#8a90d0', size: 0.16, size1: 0.02, life: 0.9, gravity: 0, additive: true }); } if (st > 4.9) { this.setState('attende'); this.cool = 1.4; } break;
      case 'lancio': bocca = 0.8; if (this.fatto < 5 && st > 0.6 + this.fatto * 0.55) { this.fatto++; this.vola(false); } if (st > 4.4) { this.setState('attende'); this.cool = 1.3; } break;
      case 'solida': sol = 1; giu = smoothstep(0.1, 0.9, st); bocca = 0.75 + 0.1 * Math.sin(this.w * 5); if (st > 7.5) this.torna(); break;
      case 'torna': bocca = 0.6; if (st > 1.4) { this.setState('attende'); this.cool = 1; } break;
    }
    if (this.tira && p.state !== 'fall') { p.pos.z += this.tira * dt; if (p.pos.z > zc(7) + 7) this.mangia(); }
    this.ondeTick(dt); this.lanciTick(dt); const a = this.pa; a.bocca = damp(a.bocca, bocca, 7, dt); a.giu = damp(a.giu, giu, 5, dt); this.n.U.uSol.value = damp(this.n.U.uSol.value, sol, 5, dt); this.posa(dt);
  }
  mangia() { const g = this.game, p = this.player; if (this.mg > this.w) return; this.mg = this.w + 1.2; g.audio.play('gurgle', { vol: 1 }); p.setPos(0, FL, zc(7) + 1, PI); p.vel.set(0, 3, -7); g.damagePlayer(1, V(0, FL, zc(7) + 6), { knock: 6 }); this.setState('attende'); this.cool = 1.8; }
  soffia() { const K = new THREE.Mesh(this.og ||= new THREE.CapsuleGeometry(0.42, 4.9, 6, 18).rotateZ(PI / 2), this.n.m); K.position.set(0, FL + 0.35, zc(7) + 7.4); this.L.scene.add(K); this.onde.push({ m: K, hit: false }); this.game.audio.play('gust', { vol: 0.7, pitch: 0.9 }); }
  ondeTick(dt) { const p = this.player, g = this.game; for (const o of this.onde) { const q = o.m.position; q.z -= (8.2 + this.fase * 0.8) * dt; o.m.rotation.x -= dt * 9; if (rate(0.7, dt)) g.particles.emit({ x: (Math.random() - 0.5) * 5, y: FL + 0.4, z: q.z + 0.4, count: 1, velSpread: 0.6, vy: 0.7, color: '#a8b4ff', color2: '#4a4c86', size: 0.6, size1: 1.3, life: 0.6, gravity: 0, additive: false }); if (!o.hit && Math.abs(p.pos.z - q.z) < 0.62 && p.pos.y < FL + 0.62) { o.hit = true; g.damagePlayer(1, V(p.pos.x, q.y, q.z + 1), { knock: 8 }); } if (q.z < zc(7) - 7.2) { o.via = true; this.L.scene.remove(o.m); g.particles.dust(0, FL + 0.4, q.z, 12, '#a8b0e0'); } } this.onde = this.onde.filter((o) => !o.via); }
  // things nobody remembers, thrown out or sucked in; a sword sends them back
  vola(dentro) { const k = new Kit(), M = this.vm ||= { s: mat({ roughness: 0.8 }), o: mat({ roughness: 0.4, metalness: 0.5 }) }, i = this.nv = (this.nv || 0) + 1, [c] = PELLI[i % 5]; if (i % 3) { k.box('s', 0.8, 0.55, 0.34, c, 0, 0, 0, null, 0.05); for (const x of [-0.24, 0.24]) k.box('o', 0.07, 0.57, 0.36, '#d8a848', x, 0, 0, null, 0.02); } else k.ball('s', 0.36, c, 0, 0, 0).toro('o', 0.37, 0.04, '#d8a848', 0, 0, 0); const G = new THREE.Group(), p = this.player.pos; k.fino(M, G); if (dentro) G.position.set((Math.random() < 0.6 ? p.x : (Math.random() - 0.5) * 3), FL + 0.7, zc(7) - 7.4); else G.position.set((Math.random() - 0.5) * 2, FL + 2, zc(7) + 9); const v = dentro ? V(0, 0, 9.5) : (() => { const t = 1.05, d = V(p.x, p.y + 0.8, p.z).sub(G.position).divideScalar(t); d.y += 0.5 * 11 * t; return d; })(); this.L.scene.add(G); this.lanci.push({ m: G, v, g: dentro ? 0 : 11, t: 0 }); if (!dentro) this.game.audio.play('swingBig', { vol: 0.5 }); }
  lanciTick(dt) { const g = this.game, p = this.player; for (const o of this.lanci) { o.t += dt; o.v.y -= o.g * dt; const q = o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += dt * 7; o.m.rotation.y += dt * 3; if (!o.hit && Math.hypot(p.pos.x - q.x, p.pos.z - q.z) < 0.95 && Math.abs(p.pos.y + 0.8 - q.y) < 1.15) { o.hit = true; if (p.state === 'attack') { o.v.set((Math.random() - 0.5) * 4, 7, 9); o.g = 11; o.t = 0; g.audio.play('hitMetal', { vol: 0.7 }); g.particles.hit(q.x, q.y, q.z); } else { g.damagePlayer(1, V(q.x, q.y, q.z - Math.sign(o.v.z)), { knock: 6 }); o.fine = true; } } if (q.y < FL + 0.15 && o.g) o.fine = true; if (o.fine || o.t > 3.2) { o.via = true; this.L.scene.remove(o.m); if (o.fine) { g.particles.shards(q.x, q.y + 0.2, q.z, '#c89a5a'); g.audio.play('pot', { vol: 0.6 }); } } } this.lanci = this.lanci.filter((o) => !o.via); }
  posa(dt) {
    const w = this.w, a = this.pa, z = this.zb = damp(this.zb ?? this.zt, this.zt, 0.9, dt), k = this.via, T = this.T; T.position.set(Math.sin(w * 0.7) * 0.5 * (1 - a.giu), lerp(5.5 + Math.sin(w * 1.1) * 0.35, 3.75, a.giu), z + lerp(13.4, 9.6, a.giu) + k * 14); T.rotation.set(lerp(0.12, 0.3, a.giu), PI + Math.sin(w * 0.5) * 0.08, Math.sin(w * 0.8) * 0.05); const b = a.bocca; this.me.position.set(0, -2 - b * 1.05, 0.55); this.me.rotation.x = b * 0.24; this.go.scale.set(2.05, 0.35 + b * 1.05, 1.5); this.go.position.y = -1.35 - b * 0.35; this.cu.position.y = -1.35 - b * 0.5; const s = this.n.U.uSol.value; this.cu.visible = s > 0.08; this.cu.scale.setScalar(s * (1 + 0.1 * Math.sin(w * 7))); this.cu.rotation.y = w;
    const bl = Math.sin(w * 0.83) > 0.985 ? 0.08 : 1, p = this.player.pos; for (const e of this.oc) { e.scale.set(1, bl * lerp(1, 0.62, s) * a.occhi, 1); e.userData.b.position.set(Math.max(-0.22, Math.min(0.22, -p.x * 0.07)), -0.1 - a.giu * 0.12, 0.24); }
    this.ma.forEach((g, i) => { const S = i ? 1 : -1, q = this.mn && this.mn.s === i ? this.mn : null, o = this.om[i]; let x = S * (4.3 - a.giu * 0.8), y = 3.4 + Math.sin(w * 1.3 + i * 2) * 0.4 - a.giu * 1.4, zz = z + 9.4 - a.giu * 1.4 + k * 14; if (q && q.u !== undefined) { const u = q.u, su = smoothstep(0, 0.34, u) * smoothstep(1, 0.88, u); x = lerp(x, q.x, su); zz = lerp(zz, q.z, su); const h = u < 0.6 ? 3.6 + Math.sin(u * 5) * 0.4 : lerp(3.6, 0, smoothstep(0.6, 0.72, u)); y = lerp(y, q.y + h, su); o.position.set(q.x, q.y + 0.05, q.z); o.material.opacity = 0.62 * smoothstep(0.05, 0.4, u) * smoothstep(0.95, 0.8, u); } else o.material.opacity = 0; const f = q ? 30 : 6; g.position.set(damp(g.position.x, x, f, dt), damp(g.position.y, y, f, dt), damp(g.position.z, zz, f, dt)); g.rotation.set(0.1, PI + S * 0.2, S * 0.1); });
    for (const q of this.sb) { const i = q.userData.i, t = i * 0.9 + 1, s1 = 1 + i * 0.16; q.position.set(Math.sin(w * 0.5 + i * 2.1) * (1.5 + i * 0.35) + (i % 2 ? 1.8 : -1.8), 4.4 + Math.sin(w * 0.6 + i) * 1.2 + (i % 3) * 0.7, z + 15.5 + t * 4 + k * 22); q.rotation.set(Math.sin(w * 0.3 + i), i * 1.7 + w * 0.15, 0); q.scale.setScalar(s1 * (1 - k * 0.8)); } this.n.U.uVia.value = k;
  }
  pulisci() { this.togli(); this.remove = true; this.L.scene.remove(this.obj); }
}
