// The Heart of the Silence: a disc of pale stone afloat in nothing, with the five lines of a stave cut in its floor. Around it,
// grey and still, hang the things the Silence took from the valley. Every verse that is won back lights a line and gives one
// of them its colours again.
import * as THREE from 'three';
import { CollisionWorld } from '../engine/collision.js';
import { Particles, rate } from '../engine/particles.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { damp, lerp, clamp, mulberry32 } from '../engine/noise.js';
import { mats } from './buildings.js';
import { Brazier } from '../entities/fire.js';
import { Silenzio, PHASES } from '../entities/enemies5.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const HALL_R = 16.5, LINES = [3.4, 6.3, 9.2, 12.1, 15];
// ring upon ring of slabs, worn smooth: drawn once, seen from above
function pavement() {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = mulberry32(5), R = N / 2, rows = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]; g.fillStyle = '#4a4756'; g.fillRect(0, 0, N, N);
  for (let i = 0; i + 1 < rows.length; i++) { const n = Math.max(1, Math.round(6 + i * 5.2)), off = r() * 6; for (let k = 0; k < n; k++) { const a0 = off + k / n * 6.2832, a1 = off + (k + 1) / n * 6.2832, r0 = rows[i] * R + 1.6, r1 = rows[i + 1] * R - 1.6, e0 = 1.8 / Math.max(r0, 30), e1 = 1.8 / r1, v = 118 + r() * 34; g.beginPath(); g.arc(R, R, r1, a0 + e1, a1 - e1); g.arc(R, R, Math.max(r0, 0.1), a1 - e0, a0 + e0, true); g.closePath(); const gr = g.createRadialGradient(R, R, r0, R, R, r1); gr.addColorStop(0, `rgb(${v - 10},${v - 12},${v + 2})`); gr.addColorStop(0.5, `rgb(${v + 6},${v + 4},${v + 16})`); gr.addColorStop(1, `rgb(${v - 8},${v - 10},${v + 4})`); g.fillStyle = gr; g.fill(); } }
  // veins, wear, a paler path where someone has walked round and round
  for (let i = 0; i < 90; i++) { let x = r() * N, y = r() * N, a = r() * 6.28; g.strokeStyle = r() < 0.5 ? 'rgba(235,232,246,.10)' : 'rgba(30,28,42,.16)'; g.lineWidth = 0.6 + r() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 22; y += Math.sin(a) * 22; g.lineTo(x, y); } g.stroke(); }
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < d.length; i += 4) { const q = (r() - 0.5) * 12; d[i] += q; d[i + 1] += q; d[i + 2] += q; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const LINE_COL = [...PHASES.map((p) => p.color), '#fff4d8'];

export class SilenceHall {
  constructor(game) {
    const g = this.game = game; this.name = 'silenzio'; g.level = this; this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog('#c9c8d2', 26, 120); this.collision = new CollisionWorld(4); this.collision.ground = (x, z) => (Math.hypot(x, z) < HALL_R + 1.2 ? 0 : -100); this.entities = []; this.particles = new Particles(this.scene); this.dustColor = '#dcdae4'; this.stepFreq = 1150; this.killY = -14; this.t = 0; this.dark = 0; this.dk = 0; this.rings = [0, 0, 0, 0, 0]; this.lit = [0, 0, 0, 0, 0]; this.shown = [];
    if (!g.save.silence) g.save.silence = { keys: 0, flags: { bossDoor: true }, visited: [] };
    const m = mats(), T = triplanarMaterial; this.M = { ...m, stone: T('plaster', 0.3, { color: '#a5a1b2', roughness: 0.7, normalStrength: 0.5 }) || new THREE.MeshStandardMaterial({ color: '#a5a1b2' }), frame: T('rock', 0.3, { color: '#8d899b', roughness: 0.85 }) || new THREE.MeshStandardMaterial({ color: '#8d899b' }), bronze: new THREE.MeshStandardMaterial({ color: '#8f8a9a', roughness: 0.4, metalness: 0.75 }) };
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, r = HALL_R + 0.7; this.collision.addBox(Math.sin(a) * r, Math.cos(a) * r, 1.35, 0.5, a, -2, 9, { cam: false, wall: true }); }
    this.heavens(); this.floor(); this.vistas(); this.lights(); this.braziers = [0, 1, 2, 3].map((i) => { const a = Math.PI / 4 + i * Math.PI / 2, b = new Brazier(this, Math.sin(a) * 13.4, Math.cos(a) * 13.4, { size: 0.95 }), can = b.interact.can; b.interact.can = () => this.boss && this.boss.phase === 3 && this.boss.state === 'dark' && can(); this.add(b); return b; });
    const B = this.boss = new Silenzio(g, 0, 0, { R: HALL_R - 0.6, hall: this }); B.onKneel = () => g.silence.kneel(); B.onFree = () => g.silence.finale(); this.add(B); this.add(B.hand);
  }
  get indoor() { return true; } get D() { return this.game.save.silence; } get title() { return 'Il Cuore del Silenzio'; } get subtitle() { return 'Tra una nota e l\'altra'; } get music() { return 'hush'; } get visitFlag() { return 'silenceVisited'; } get firstObjective() { return 'Avvicinati al Silenzio'; } get exitSpawn() { return 'treeEnd'; }
  surfaceAt() { return 'stone'; } isUnsafe() { return false; } cameraFloor() { return 0.25; } isBlocked() { return false; } cutGrassAt() {} add(e) { this.entities.push(e); if (e.obj) this.scene.add(e.obj); return e; }
  fires() { return this.braziers.filter((b) => b.lit).map((b) => ({ x: b.pos.x, y: b.pos.y + b.top + 0.3, z: b.pos.z, r: 2.7 })); }
  playerSpawn() { return { x: 0, z: 12.6, yaw: Math.PI }; }
  drawMap(c, k, p) { k *= 2.1; c.beginPath(); c.arc(-p.pos.x * k, -p.pos.z * k, HALL_R * k, 0, 6.283); c.fillStyle = '#8a8896'; c.fill(); LINES.forEach((r, i) => { c.beginPath(); c.arc(-p.pos.x * k, -p.pos.z * k, r * k, 0, 6.283); c.strokeStyle = this.lit[i] ? LINE_COL[i] : '#6a6876'; c.lineWidth = 1.5; c.stroke(); }); } mapMarkers() { return []; }

  heavens() {
    this.skyU = { uT: { value: 0 }, uDark: { value: 0 }, uA: { value: this.lit.map(() => 0) } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }', fragmentShader: `
      varying vec3 vD; uniform float uT; uniform float uDark; uniform float uA[5];
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n2(p); p = p * 2.03 + 3.7; a *= 0.5; } return s; }
      vec3 band(vec3 c, float y, float w, float off){ vec2 q = normalize(vD.xz); float e = y + (fb(q * 1.9 + vec2(uT * 0.03 + off * 5.0, off * 3.0)) - 0.5) * 0.34, d = vD.y - e, s = exp(-pow(max(d, 0.0) / w, 1.3)) * smoothstep(-0.02, 0.012, d); return c * s * (0.45 + 0.75 * n2(q * 34.0 + vec2(off * 9.0, uT * 0.25))); }
      void main(){
        float y = vD.y; vec3 lo = vec3(0.40, 0.39, 0.47), mid = vec3(0.19, 0.185, 0.25), hi = vec3(0.045, 0.042, 0.075), c = mix(lo, mid, smoothstep(0.0, 0.28, y)); c = mix(c, hi, smoothstep(0.22, 0.85, y)); c = mix(c, lo * 1.12, smoothstep(0.0, -0.35, y));
        float m = fb(normalize(vD.xz) * 2.4 + vec2(uT * 0.01, y * 6.0)); c *= 0.86 + 0.3 * m; c = mix(c, vec3(0.012, 0.011, 0.02) + 0.02 * m, uDark);
        c += band(vec3(0.34, 1.0, 0.28), 0.16, 0.2, 1.0) * uA[0] * 0.8 + band(vec3(0.5, 0.6, 1.3), 0.3, 0.22, 2.0) * uA[1] * 0.8 + band(vec3(0.15, 1.05, 1.0), 0.09, 0.17, 3.0) * uA[2] * 0.8 + band(vec3(1.3, 0.5, 0.18), 0.22, 0.2, 4.0) * uA[3] * 0.85;
        vec2 g = vec2(atan(vD.x, vD.z) * 60.0, y * 70.0); float st = step(0.985, h2(floor(g))) * smoothstep(0.45, 0.0, length(fract(g) - 0.5)); c += st * smoothstep(0.25, 0.6, y) * (0.35 + uA[4]); gl_FragColor = vec4(c, 1.0);
      }` });
    const s = this.dome = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; this.scene.add(s);
  }
  floor() {
    const slab = new THREE.MeshStandardMaterial({ map: pavement(), roughness: 0.46, metalness: 0.05 }), S = this.scene, M = this.M, r = mulberry32(77), d = new THREE.Mesh(new THREE.CylinderGeometry(HALL_R + 0.6, HALL_R - 1.2, 1.3, 96, 1).translate(0, -0.65, 0), [M.frame, slab, M.frame]); d.receiveShadow = true; S.add(d); const lip = new THREE.Mesh(new THREE.TorusGeometry(HALL_R + 0.45, 0.17, 10, 120).rotateX(Math.PI / 2), M.frame); lip.position.y = 0.02; lip.receiveShadow = true; S.add(lip);
    // the five lines, and the notes that were written on them
    this.lineM = LINES.map((R, i) => { const m = new THREE.MeshStandardMaterial({ color: '#2c2937', roughness: 0.4, emissive: LINE_COL[i], emissiveIntensity: 0 }), q = new THREE.Mesh(new THREE.RingGeometry(R - 0.055, R + 0.055, 160).rotateX(-Math.PI / 2), m); q.position.y = 0.012; q.receiveShadow = true; S.add(q); return m; });
    const N = [0, 2, 4, 3, 1, 2, 3, 4], head = new THREE.CylinderGeometry(0.34, 0.34, 0.03, 28).scale(1.25, 1, 0.85); this.notes = N.map((n, i) => { const R = LINES[n], a = i / 8 * Math.PI * 2 + 0.2, m = this.lineM[n], g = new THREE.Group(); g.position.set(Math.sin(a) * R, 0.012, Math.cos(a) * R); g.rotation.y = a; const h = new THREE.Mesh(head, m); h.rotation.y = 0.35; g.add(h); const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 1.5), m); st.position.set(0.38, 0, -0.8); g.add(st); S.add(g); return g; });
    // the underside: hanging rock, and crumbs that never fell
    const g = new THREE.IcosahedronGeometry(1, 1), I = new THREE.InstancedMesh(g, M.frame, 150), o = new THREE.Object3D(); for (let i = 0; i < 150; i++) { const a = r() * 6.283, far = i > 95, R = far ? HALL_R + 1 + r() * 9 : Math.sqrt(r()) * (HALL_R - 0.6), k = far ? 0.12 + r() * 0.5 : 0.8 + r() * 1.9; o.position.set(Math.sin(a) * R, far ? -2 + r() * 5 - 2 : -0.7 - k * 1.5 - (1 - R / HALL_R) * (1.6 + r() * 6), Math.cos(a) * R); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(k, k * (far ? 1 : 1.5), k); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.castShadow = false; S.add(I);
    // broken pillars around the rim, like a choir that has left
    const col = new THREE.CylinderGeometry(0.42, 0.5, 1, 64, 1); { const P = col.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), k = 1 - 0.075 * Math.pow(Math.abs(Math.sin(a * 8)), 0.6); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } col.computeVertexNormals(); } for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, h = 1.2 + r() * 4.2, R = HALL_R - 0.05, x = Math.sin(a) * R, z = Math.cos(a) * R; if (i === 0) continue; const q = new THREE.Mesh(col, M.stone); q.scale.y = h; q.position.set(x, h / 2, z); q.castShadow = q.receiveShadow = true; S.add(q); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.35, 20), M.frame); b.position.set(x, 0.17, z); b.castShadow = true; S.add(b); const t = new THREE.Mesh(g, M.stone); t.scale.set(0.42, 0.22, 0.42); t.position.set(x, h, z); t.rotation.y = r() * 6; S.add(t); this.collision.addCircle(x, z, 0.65, -1, h, { cam: false, wall: true }); }
  }
  // the tree, the mill, the lighthouse, the mountain: as the Silence remembers them
  vistas() {
    // a smooth noise that gives rock and leaves an uneven skin
    const rough = (geo, amp, f) => { const P = geo.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), n = Math.sin(x * f * 1.7 + z * f) * Math.cos(z * f * 1.9 - y * f * 1.3) * 0.6 + Math.sin(x * f * 3.9 + y * f * 3.1) * Math.cos(z * f * 4.3) * 0.4, q = 1 + n * amp; P.setXYZ(k, x * q, y * (1 + n * amp * 0.3), z * q); } geo.computeVertexNormals(); return geo; };
    this.vis = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(), a = Math.PI + (i - 1.5) * 0.82, R = 44; g.position.set(Math.sin(a) * R, 1 + (i % 2) * 4, Math.cos(a) * R); g.rotation.y = a + Math.PI; this.scene.add(g); return { g, m: [], a, R }; });
    const mk = (i, geo, col, x, y, z, e = 0) => { const m = new THREE.MeshStandardMaterial({ color: '#9b99a6', roughness: 0.85, emissive: col, emissiveIntensity: 0 }); m.userData = { to: new THREE.Color(col), from: new THREE.Color('#9b99a6'), e }; const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); this.vis[i].g.add(q); this.vis[i].m.push(m); return q; };
    const isle = (i, w) => { const c = rough(new THREE.ConeGeometry(w, w * 1.25, 40, 14), 0.3, 1.1); const q = mk(i, c, '#8a6a4a', 0, -w * 0.62, 0); q.rotation.x = Math.PI; mk(i, rough(new THREE.SphereGeometry(w * 1.03, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.16, 1), 0.09, 1.4), '#6fae4a', 0, -0.35, 0); for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, d = w * (0.55 + (k % 3) * 0.14); mk(i, rough(new THREE.IcosahedronGeometry(0.3 + (k % 4) * 0.12, 2), 0.3, 3), k % 3 ? '#4f8a3a' : '#8a8478', Math.sin(a) * d, 0.35, Math.cos(a) * d); } }, r = mulberry32(12);
    isle(0, 6); mk(0, rough(new THREE.CylinderGeometry(0.7, 1.5, 7, 28, 10), 0.12, 1.6), '#7a5638', 0, 3.8, 0); for (let k = 0; k < 9; k++) { const a = k * 2.4, d = k ? 2.4 : 0; mk(0, rough(new THREE.IcosahedronGeometry(2.3 - k * 0.09, 5), 0.16, 1.5), k % 3 ? '#5fae48' : '#f0b8cc', Math.sin(a) * d, 8 + (k % 3) * 1.1, Math.cos(a) * d, 0.15); }
    isle(1, 5.5); mk(1, new THREE.CylinderGeometry(1.5, 2.3, 7, 36), '#efe4cc', 0, 3.8, 0); mk(1, new THREE.ConeGeometry(2, 2.2, 36), '#b8482e', 0, 8.4, 0); const hub = this.hub = new THREE.Group(); hub.position.set(0, 6.6, 2.1); this.vis[1].g.add(hub); for (let k = 0; k < 4; k++) { const q = mk(1, new THREE.BoxGeometry(1.1, 4.4, 0.1).translate(0, 2.7, 0), '#f6efe0', 0, 0, 0); hub.add(q); q.rotation.z = k * Math.PI / 2; }
    isle(2, 5); mk(2, new THREE.CylinderGeometry(1.1, 1.7, 9, 36), '#f2f2ee', 0, 4.8, 0); for (const y of [2.6, 6]) mk(2, new THREE.CylinderGeometry(1.53 - y * 0.067, 1.62 - y * 0.067, 1.3, 36), '#c8483c', 0, y, 0); mk(2, new THREE.CylinderGeometry(0.85, 0.85, 1.4, 24), '#ffe8a0', 0, 10, 0, 1.6); mk(2, new THREE.ConeGeometry(1.3, 1.2, 28), '#c8483c', 0, 11.3, 0);
    { const c = new THREE.ConeGeometry(6.4, 9, 64, 26, true).translate(0, 4.5, 0), P = c.attributes.position; for (let k = 0; k < P.count; k++) { const y = Math.min(P.getY(k), 6.6), s = P.getY(k) > 6.6 ? 1.9 / Math.max(0.6, 6.4 * (1 - P.getY(k) / 9)) : 1; const a = Math.atan2(P.getX(k), P.getZ(k)), q = Math.min(s, 1.4) * (1 + 0.09 * Math.sin(a * 9 + y) + 0.05 * Math.sin(a * 23 + y * 2)); P.setXYZ(k, P.getX(k) * q, y, P.getZ(k) * q); } c.computeVertexNormals(); isle(3, 6.6); mk(3, c, '#5a4a4c', 0, 0.2, 0); mk(3, new THREE.CylinderGeometry(1.5, 1.4, 0.5, 14), '#ff8a30', 0, 6.4, 0, 2.6); for (let k = 0; k < 3; k++) { const q = mk(3, new THREE.CylinderGeometry(0.16, 0.3, 7, 7), '#ff7a20', 0, 0, 0, 2.2); q.position.set(Math.sin(k - 1) * 3.6, 3.4, Math.cos(k - 1) * 3.6); q.rotation.set(-0.62 * Math.cos(k - 1), 0, 0.62 * Math.sin(k - 1)); } }
  }
  lights() {
    this.hemi = new THREE.HemisphereLight('#eceaf6', '#8a8798', 1.25); this.scene.add(this.hemi); const k = this.key = new THREE.DirectionalLight('#ffffff', 2.4); k.position.set(9, 26, 12); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = c.bottom = -19; c.right = c.top = 19; c.near = 2; c.far = 60; k.shadow.bias = -0.0004; k.shadow.normalBias = 0.04; k.shadow.radius = 4; this.scene.add(k, k.target);
    const b = this.back = new THREE.DirectionalLight('#b8c0ff', 0.9); b.position.set(-10, 12, -18); this.scene.add(b);
  }
  // after a defeat the fight goes on from the verse already won, not from the beginning
  resume() { const n = this.game.silence.reached || 0, B = this.boss; for (let i = 0; i < n; i++) { this.rings[i] = 1; B.cracks[i].visible = true; B.U.uV.value[i].set(PHASES[i].color).multiplyScalar(1.6); } B.hp = B.maxHp * (1 - n / 4); this.game.ui.bossBar(B.hp / B.maxHp, B.title); }
  lightRing(i) { this.rings[i] = 1; this.particles.ring(0, 0.3, 0, LINE_COL[i], LINES[i], 90); }
  // the Silence is asleep, or thinks it is alone, until Arin steps over the third line
  async start() {
    const g = this.game, B = this.boss, F = g.save.flags, seen = !!F.silenceIntro; this.bossOn = true; F.silenceIntro = true; g.player.setLock(null); g.audio.stopMusic(0.4);
    await g.cutscene(async () => {
      g.camRig.setCut(V(4.6, 2.2, 11.5), V(0, 4, 0), 2, { snap: true }); await wait(seen ? 200 : 1100); B.setState('intro'); g.audio.play('hush', { pitch: 0.7 }); await wait(seen ? 500 : 2100); g.camRig.setCut(V(0.6, 5.6, 6.4), V(0, 5.2, 0), 1.1); if (!seen) g.ui.areaTitle('Il Silenzio', 'Più antico della valle'); await wait(seen ? 900 : 3000);
    });
    g.camRig.yaw = Math.atan2(g.player.pos.x, g.player.pos.z); g.camRig.pitch = 0.26; g.audio.playMusic('silence', 0.6); g.ui.bossBar(1, B.title); this.resume(); B.start(g.silence.reached || 0);
  }
  update(dt) {
    const g = this.game, t = (this.t += dt), p = g.player, dk = this.dk = damp(this.dk, this.dark, 2.2, dt), n = this.lit.reduce((a, b) => a + b, 0); if (!this.bossOn && !this.done && g.mode === 'play' && !g.transitioning && Math.hypot(p.pos.x, p.pos.z) < 9.6) this.start();
    this.rings.forEach((r, i) => { this.lit[i] = damp(this.lit[i], r, 1.4, dt); this.lineM[i].emissiveIntensity = this.lit[i] * (1.5 + Math.sin(t * 2 + i) * 0.25); this.skyU.uA.value[i] = this.lit[i]; }); this.skyU.uT.value = t; this.skyU.uDark.value = dk * 0.96; this.dome.position.copy(g.camera.position); this.dome.position.y *= 0.2;
    this.hemi.intensity = lerp(0.7 + n * 0.09, 0.09, dk); this.key.intensity = lerp(2.1, 0.05, dk); this.back.intensity = lerp(0.9, 0.12, dk); this.scene.fog.color.setRGB(lerp(0.36, 0.01, dk), lerp(0.35, 0.01, dk), lerp(0.43, 0.02, dk));
    this.vis.forEach((v, i) => { v.g.position.y = 1 + (i % 2) * 4 + Math.sin(t * 0.35 + i * 1.9) * 0.9; const k = this.lit[i]; for (const m of v.m) { m.color.copy(m.userData.from).lerp(m.userData.to, k); m.emissiveIntensity = k * m.userData.e; } }); this.hub.rotation.z += dt * this.lit[1] * 0.8;
    if (rate(0.35, dt)) { const a = Math.random() * 6.283, r = Math.random() * 20, c = n > 0.5 ? LINE_COL[(Math.random() * Math.min(4, Math.round(n))) | 0] : '#ffffff'; this.particles.emit({ x: Math.sin(a) * r, y: Math.random() * 7, z: Math.cos(a) * r, count: 1, velSpread: 0.12, vy: 0.12, color: c, alpha: 0.7 - dk * 0.4, alpha2: 0, size: 0.05 + Math.random() * 0.05, size1: 0.02, life: 4 }); }
  }
}
