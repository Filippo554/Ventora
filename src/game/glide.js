// "La vela di Gino": once the good wind is back, columns of warm air rise over the valley and Gino sews a glider from an
// old sail of the mill. This file holds the glider itself, the updrafts, the twelve golden feathers left in the sky by
// the storm owl, and the race through the rings from the mill to the lighthouse.
// save.items.glider; save.flags: skyMedal, skyCloak, piuma0..11, flown; save.skyBest.
import { mealGives } from './cooking.js';
import * as THREE from 'three';
import { L, HALF } from '../world/terrain.js';
import { clamp, damp, lerp, angleDiff, mulberry32 } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';

export const TOP = 46; // the height at which an updraft dies out
export const DRAFTS = [[-39, 68], [16, 101], [66, 47], [-46, -26], [-90, -36], [18, -106], [112, -56], [-137, 47]];
const DR = 4.4;
// golden feathers: [x, height above the ground or water, z]
export const FEATHERS = [[-48, 20, 60], [0, 33, 92], [2, 17, 40], [104, 14, 28], [0, 26, -146], [-98, 12, -18], [120, 22, -66], [-150, 23, 57], [0, 9, -12], [-86, 20, 78], [58, 24, -44], [-30, 26, -70]];
// the rings of the sky race, in order: from the column by the mill to the lighthouse; the climbs are in the columns
export const RINGS = [[-18, 39, 60], [9, 34, 48], [36, 29, 42], [66, 38, 47], [96, 34, 28], [88, 28, -4], [58, 22, -20], [26, 17, -15], [-4, 13, -13], [-28, 10, -20], [-46, 39, -26], [-74, 34, -14], [-100, 28, 4], [-120, 22, 26], [-137, 17, 46]];
export const SKY_MEDALS = [0, 90, 68, 56], RING_R = 3.4;
export const featherN = (F) => FEATHERS.filter((_, i) => F['piuma' + i]).length;

const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };

// the sail: cream cloth from the mill with a red border and the sun of Ventora, on a bent wooden frame
function sailTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#efe2c0'; q.fillRect(0, 0, 512, 256);
  const r = mulberry32(3); for (let i = 0; i < 2600; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '120,90,50' : '255,250,230'},${0.03 + r() * 0.05})`; q.fillRect(r() * 512, r() * 256, 1 + r() * 26, 1); }
  q.fillStyle = '#c23b3b'; q.fillRect(0, 0, 512, 22); q.fillRect(0, 226, 512, 30); q.fillStyle = '#e8b830'; q.fillRect(0, 22, 512, 6); q.fillRect(0, 220, 512, 6);
  for (const x of [96, 416]) { q.fillStyle = '#2f7f8a'; q.beginPath(); q.moveTo(x - 34, 34); q.lineTo(x + 34, 34); q.lineTo(x, 214); q.fill(); }
  q.translate(256, 122); q.fillStyle = '#d8742a'; for (let i = 0; i < 12; i++) { q.rotate(Math.PI / 6); q.beginPath(); q.moveTo(-9, -44); q.lineTo(9, -44); q.lineTo(0, -76); q.fill(); } q.beginPath(); q.arc(0, 0, 36, 0, 7); q.fill(); q.fillStyle = '#f4c84a'; q.beginPath(); q.arc(0, 0, 27, 0, 7); q.fill();
  q.setTransform(1, 0, 0, 1, 0, 0); q.strokeStyle = 'rgba(90,60,30,.55)'; q.lineWidth = 2; q.setLineDash([7, 5]); for (const x of [170, 342]) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 256); q.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const NX = 16, NZ = 6, SPAN = 3.5, CH = 1.35;
export function makeGlider() {
  const g = new THREE.Group(), wood = std({ color: '#7a5230', roughness: 0.75 }), rope = std({ color: '#c8b080', roughness: 0.95 });
  const geo = new THREE.PlaneGeometry(1, 1, NX, NZ), cloth = mesh(geo, std({ map: sailTexture(), side: THREE.DoubleSide, roughness: 0.85, emissive: '#6a5a38', emissiveIntensity: 0.12 })); cloth.receiveShadow = true; g.add(cloth);
  const spar = (u) => new THREE.Vector3((u - 0.5) * SPAN, 0.62 - Math.pow(Math.abs(u - 0.5) * 2, 2) * 0.62, 0); const pts = []; for (let i = 0; i <= 12; i++) pts.push(spar(i / 12).setZ(CH * 0.42 - Math.pow(Math.abs(i / 12 - 0.5) * 2, 2) * 0.35));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.035, 7), wood)); const keel = mesh(new THREE.CylinderGeometry(0.028, 0.028, CH * 1.05, 7).rotateX(Math.PI / 2), wood, 0, 0.6, -0.06); g.add(keel);
  const bar = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 8).rotateZ(Math.PI / 2), wood, 0, -0.02, 0.1); g.add(bar);
  for (const s of [-1, 1]) for (const [x, y, z] of [[0, 0.6, 0.4], [1.35 * s, 0.25, 0.15], [0, 0.6, -0.6]]) { const a = new THREE.Vector3(0.38 * s, -0.02, 0.1), b = new THREE.Vector3(x, y, z), d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(0.01, 0.01, d.length(), 5), rope); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); }
  // two streamers at the tips
  const red = std({ color: '#c23b3b', side: THREE.DoubleSide, roughness: 0.9 }); g.userData.tails = [-1, 1].map((s) => { const t = mesh(new THREE.PlaneGeometry(0.1, 1.1, 1, 8).translate(0, -0.55, 0).rotateX(-Math.PI / 2 * -1), red, s * SPAN * 0.5, 0.02, -0.1); g.add(t); return t; });
  g.userData.cloth = cloth; g.userData.shape = (t, wind, open) => {
    const p = geo.attributes.position; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX, v = j / NZ, e = Math.abs(u - 0.5) * 2, w = 1 - e * e * 0.55, belly = Math.sin(v * Math.PI) * 0.16 * w, fl = Math.sin(t * 9 + u * 9 + v * 4) * 0.02 * wind * v + Math.sin(t * 15 + u * 23) * 0.025 * wind * v * v;
      p.setXYZ(j * (NX + 1) + i, (u - 0.5) * SPAN * open, 0.64 - e * e * 0.62 + belly + fl + (1 - open) * e * 0.5, CH * 0.42 - e * e * 0.35 - v * CH * w);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  g.userData.shape(0, 0, 1); return noSnow(g);
}
function featherModel() {
  const g = new THREE.Group(), gold = std({ color: '#ffd24a', emissive: '#ff9a10', emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide }), s = new THREE.Shape(); s.moveTo(0, -0.6); s.bezierCurveTo(0.34, -0.25, 0.3, 0.35, 0.02, 0.72); s.bezierCurveTo(-0.26, 0.4, -0.3, -0.2, 0, -0.6);
  const geo = new THREE.ShapeGeometry(s, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * 0.45 + p.getY(i) * p.getY(i) * 0.18); geo.computeVertexNormals(); g.add(mesh(geo, gold), mesh(new THREE.CylinderGeometry(0.018, 0.028, 1.5, 6), std({ color: '#fff0c0', roughness: 0.4 }), 0, -0.08, 0.02)); return noSnow(g);
}

// a column of rising air: threads of light that climb and turn, faint enough to read as wind
const DVS = 'varying vec2 vUv; varying vec3 vN, vV; varying float vD; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vD = length(m.xyz); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }';
const DFS = `uniform float uT, uA; varying vec2 vUv; varying vec3 vN, vV; varying float vD;
void main(){ float e = abs(dot(normalize(vN), normalize(vV))), y = vUv.y, a = 0.0;
  for (int i = 0; i < 3; i++) { float f = float(i), k = 3.0 + f * 2.0, u = vUv.x * k - y * (2.6 + f) + uT * (0.10 + f * 0.05), l = fract(u) - 0.5, id = floor(u); float dash = fract(y * (2.2 + f * 0.9) - uT * (0.34 + f * 0.09) + fract(sin((id + f * 7.0) * 78.23) * 437.5)); a += smoothstep(0.045, 0.0, abs(l)) * smoothstep(0.0, 0.55, dash) * smoothstep(1.0, 0.72, dash) * (0.75 - f * 0.17); }
  a = (a + 0.07 * (1.0 - e)) * smoothstep(0.0, 0.22, y) * smoothstep(1.0, 0.72, y) * uA * smoothstep(0.02, 0.4, e) * smoothstep(1.5, 16.0, vD) * 0.72;
  gl_FragColor = vec4(vec3(0.78, 0.95, 1.0) * a, 1.0); }`;

export class Sky {
  constructor(game) { this.game = game; this.race = null; this.open = 0; this.t = 0; }
  get F() { return this.game.save?.flags || {}; }
  get on() { return !!this.game.save?.items?.glider; }
  build(ow) {
    const g = this.game, T = ow.terrain; this.U = { uT: { value: 0 }, uA: { value: 1 } };
    const mat = this.mat = new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: DVS, fragmentShader: DFS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    this.drafts = DRAFTS.map(([x, z], i) => { const y = Math.max(0, T.heightAt(x, z)), h = TOP - y, o = new THREE.Mesh(new THREE.CylinderGeometry(DR * 1.25, DR * 0.8, h, 40, 1, true).translate(0, h / 2, 0), mat); o.position.set(x, y, z); o.renderOrder = 6; o.visible = false; ow.scene.add(o);
      const e = { pos: new THREE.Vector3(x, y, z), alive: true, draft: true, id: i, update() {}, interact: { label: 'Spicca il volo', range: 3, can: () => this.on && g.player.onGround && g.player.state === 'normal', do: () => g.player.startGlide(true) } }; ow.staticEntities.push(e); return { x, y, z, o }; });
    this.feathers = FEATHERS.map(([x, up, z], i) => { const o = featherModel(), y = Math.max(0, T.heightAt(x, z)) + up; o.position.set(x, y, z); o.scale.setScalar(1.25); o.visible = false; ow.scene.add(o); return { x, y, z, o, i }; });
    this.kite = makeGlider(); this.kite.visible = false; ow.scene.add(this.kite);
    // the sign beside the mill
    const s = this.sign = new THREE.Group(), wood = std({ color: '#7a5532', roughness: 0.9 }), c = document.createElement('canvas'); c.width = 256; c.height = 148; const q = c.getContext('2d'); q.fillStyle = '#e8d8ae'; q.fillRect(0, 0, 256, 148); q.strokeStyle = '#6a4a2a'; q.lineWidth = 8; q.strokeRect(6, 6, 244, 136);
    q.fillStyle = '#c23b3b'; q.beginPath(); q.moveTo(22, 74); q.quadraticCurveTo(66, 22, 110, 74); q.quadraticCurveTo(66, 56, 22, 74); q.fill(); q.strokeStyle = '#5a2c18'; q.lineWidth = 3; q.beginPath(); q.moveTo(30, 72); q.lineTo(66, 104); q.lineTo(102, 72); q.stroke(); q.fillStyle = '#5a2c18'; q.font = '700 30px Georgia,serif'; q.textAlign = 'center'; q.fillText('GIRO', 176, 66); q.font = '700 24px Georgia,serif'; q.fillText('DEL CIELO', 176, 98);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; s.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.7, 9), wood, 0, 0.85, -0.06), mesh(new THREE.BoxGeometry(1.25, 0.72, 0.08), wood, 0, 1.55, 0)); const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.63), std({ map: tx, roughness: 0.9 })); face.position.set(0, 1.55, 0.045); s.add(face);
    const sx = DRAFTS[0][0] + 5.2, sz = DRAFTS[0][1] - 1.5; s.position.set(sx, T.heightAt(sx, sz), sz); s.rotation.y = 0.5; s.visible = false; ow.scene.add(s);
    ow.staticEntities.push({ pos: s.position, alive: true, update() {}, interact: { label: 'Giro del cielo', range: 2.4, can: () => this.on && !this.race, do: () => g.story.skyOffer() } });
  }
  // one more column: from a base height up to its own top, there only when the story has opened it. The point where Arin
  // takes off is where the column stands (on the rim of an island, or on the ground)
  addDraft(ow, x, z, y, top, when, ground = true) {
    const g = this.game, y0 = ground ? y : y - 7, h = top - y0, o = new THREE.Mesh(new THREE.CylinderGeometry(DR * 1.25, DR * 0.8, h, 40, 1, true).translate(0, h / 2, 0), this.mat); o.position.set(x, y0, z); o.renderOrder = 6; o.visible = false; ow.scene.add(o);
    ow.staticEntities.push({ pos: new THREE.Vector3(x, y, z), alive: true, draft: true, update() {}, interact: { label: 'Spicca il volo', range: 3, can: () => this.on && when() && g.player.onGround && g.player.state === 'normal', do: () => g.player.startGlide(true) } }); this.drafts.push({ x, y: y0, z, o, top, when, high: !ground });
  }
  // how strongly the air rises at a point, 0..1
  lift(p) { this.near = null; if (!this.on || !this.drafts) return 0; for (const d of this.drafts) { const r = Math.hypot(p.x - d.x, p.z - d.z); const top = d.top || TOP; if (r < DR && p.y < top && p.y > d.y - 1 && (!d.when || d.when())) { this.near = d; return clamp((DR - r) / 1.2, 0, 1) * clamp((top - p.y) / 4, 0, 1); } } return 0; }

  // ---------------------------------------------------------------- the race through the rings
  start() {
    const g = this.game, ow = g.overworld, p = g.player; if (!this.rings) {
      this.mIdle = std({ color: '#c8d8e8', emissive: '#4a6a90', emissiveIntensity: 0.4, roughness: 0.4, transparent: true, opacity: 0.55 }); this.mNext = std({ color: '#ffd24a', emissive: '#ffa020', emissiveIntensity: 1.3, roughness: 0.35 });
      const geo = new THREE.TorusGeometry(RING_R, 0.16, 12, 48); this.rings = RINGS.map((R, i) => { const a = RINGS[Math.max(0, i - 1)], b = RINGS[Math.min(RINGS.length - 1, i + 1)], o = new THREE.Mesh(geo, this.mIdle); o.position.set(...R); o.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); ow.scene.add(o); return o; }); noSnow(this.rings[0]);
    }
    if (p.horse) p.dismount(true); const [x, z] = DRAFTS[0], yaw = Math.atan2(RINGS[0][0] - x, RINGS[0][2] - z); p.setPos(x, TOP - 3, z, yaw); p.lastSafe.set(x, this.drafts[0].y, z); g.camRig.snapBehind(p); g.camRig.pitch = 0.3; g.camRig.pivot.set(x, TOP - 1.5, z); p.startGlide(false); this.race = { n: 0, t: 0, down: 0, last: p.pos.clone() }; this.lit(); this.hud(); g.updateMusic(true); g.audio.play('secret'); g.ui.toast('Attraversa gli anelli d\'oro, uno dopo l\'altro!', 2800);
  }
  lit() { const n = this.race ? this.race.n : 99; this.rings.forEach((o, i) => { o.visible = !!this.race && i >= n && i < n + 4; o.material = i === n ? this.mNext : this.mIdle; }); }
  stop(why) { const g = this.game, R = this.race; if (!R) return; this.race = null; this.lit(); document.getElementById('rangehud')?.classList.remove('on'); g.updateMusic(true); if (why === 'done') g.story.skyResult(R.t); else if (why) { g.audio.play('error'); g.ui.toast('Volo interrotto. Il cartello accanto al mulino ti aspetta.', 3400); } }
  hud() { let el = document.getElementById('rangehud'); if (!el) { el = document.createElement('div'); el.id = 'rangehud'; document.body.appendChild(el); } const R = this.race, h = `<b>${R.n}</b><span>di ${RINGS.length} anelli</span><i></i><b class="t" style="min-width:3em">${R.t.toFixed(1).replace('.', ',')}</b><span>s</span>`; el.classList.add('on'); if (this.last !== h) el.innerHTML = this.last = h; }
  runRace(dt) {
    const g = this.game, R = this.race, p = g.player, o = this.rings[R.n], c = o.position, s = Math.sin(o.rotation.y), k = Math.cos(o.rotation.y); R.t += dt; o.scale.setScalar(1 + Math.sin(this.t * 5) * 0.04);
    const bx = p.pos.x, by = p.pos.y + 1, bz = p.pos.z, d0 = (R.last.x - c.x) * s + (R.last.z - c.z) * k, d1 = (bx - c.x) * s + (bz - c.z) * k, near = Math.hypot(bx - c.x, by - c.y, bz - c.z);
    if ((d0 > 0 !== d1 > 0 && near < RING_R + 0.9) || near < 2.1) { R.n++; g.audio.fluteNote(R.n % 5, 0.35); g.particles.emit({ x: c.x, y: c.y, z: c.z, count: 34, spread: 2.2, velSpread: 3, color: '#ffe070', color2: '#fff8e0', size: 0.2, size1: 0, life: 0.9 }); if (R.n >= RINGS.length) return this.stop('done'); this.lit(); }
    R.last.copy(p.pos); if (p.state !== 'glide') { R.down += dt; if (R.down > 9) return this.stop('down'); } else R.down = 0; if (R.t > 150) return this.stop('late'); this.hud();
  }

  update(dt) {
    const g = this.game, ow = g.overworld, p = g.player; if (!this.kite || !p) return; const here = g.level === ow && g.mode !== 'title', on = here && this.on, fly = here && p.state === 'glide'; this.t += dt; this.U.uT.value = this.t;
    if (this.race && (!here || p.state === 'dead')) this.stop();
    const night = ow.sky && ow.sky.isNight; this.U.uA.value = night ? 0.5 : 0.95; for (const d of this.drafts) { const live = on && (!d.when || d.when()); d.o.visible = live; if (!live) continue; const r = Math.hypot(p.pos.x - d.x, p.pos.z - d.z); if (r < 45 && rate(0.12, dt)) { const a = Math.random() * 6.28, q = 1 + Math.random() * 2.2; g.particles.emit({ x: d.x + Math.sin(a) * q, y: d.y + 0.3 + Math.random() * 8, z: d.z + Math.cos(a) * q, count: 1, vx: Math.cos(a) * 2, vz: -Math.sin(a) * 2, vy: 6.5, vyr: 2, color: ow.winter.on ? '#f2f8ff' : ['#8ac050', '#d8b050', '#eef8ff'][Math.random() * 3 | 0], alpha: 0.5, alpha2: 0, size: 0.1, size1: 0.05, life: 2.2 }); } }
    this.sign.visible = on;
    // feathers
    const F = this.F; for (const f of this.feathers) {
      const vis = on && !F['piuma' + f.i]; f.o.visible = vis; if (!vis) continue; f.o.rotation.y = this.t * 1.3 + f.i; f.o.position.y = f.y + Math.sin(this.t * 1.6 + f.i) * 0.25; f.o.rotation.z = Math.sin(this.t * 1.1 + f.i) * 0.25;
      const d = Math.hypot(p.pos.x - f.x, p.pos.y + 1 - f.o.position.y, p.pos.z - f.z); if (d < 60 && rate(0.05, dt)) g.particles.emit({ x: f.x, y: f.o.position.y, z: f.z, count: 1, spread: 0.6, velSpread: 0.3, vy: -0.4, color: '#ffe080', alpha: 0.9, alpha2: 0, size: 0.14, size1: 0, life: 1.1 });
      if (d < 2.4 && g.mode === 'play') this.take(f);
    }
    if (this.race && g.mode === 'play') this.runRace(dt);
    // the glider: unfolds overhead, tilts with the turn, and folds away on landing
    this.open = damp(this.open, fly ? 1 : 0, fly ? 9 : 14, dt); const K = this.kite; K.visible = this.open > 0.04;
    if (K.visible) { const sp = Math.hypot(p.vel.x, p.vel.z), up = p.vel.y; K.userData.shape(this.t, clamp(sp / 9, 0.3, 1.8), 0.15 + 0.85 * this.open); K.position.copy(p.pos); K.position.y += 1.72; K.rotation.set(clamp(-up * 0.03 - (sp - 9) * 0.02, -0.35, 0.4) * -1, p.yaw, -(p.bank || 0) * 0.55, 'YXZ'); K.scale.setScalar(0.4 + 0.6 * this.open); for (const [i, t] of K.userData.tails.entries()) { t.rotation.x = Math.sin(this.t * 7 + i * 2) * 0.22; t.rotation.y = Math.sin(this.t * 5 + i) * 0.2; } }
    if (fly && Math.hypot(p.vel.x, p.vel.z) > 12.5) for (const s of [-1, 1]) if (rate(0.6, dt)) g.particles.emit({ x: p.pos.x + Math.cos(p.yaw) * s * 1.7, y: p.pos.y + 1.8 - s * (p.bank || 0) * 0.8, z: p.pos.z - Math.sin(p.yaw) * s * 1.7, count: 1, color: '#eaf6ff', alpha: 0.5, alpha2: 0, size: 0.1, size1: 0.02, life: 0.7 });
    // soaring music, once well off the ground, until a little after landing
    const high = fly && p.pos.y - Math.max(0, ow.terrain.heightAt(p.pos.x, p.pos.z)) > 7; this.air = high ? 4 : Math.max(0, (this.air || 0) - dt); const m = this.air > 0; if (m !== !!this.music) { this.music = m; g.updateMusic(true); }
  }
  take(f) {
    const g = this.game, S = g.save, F = S.flags; F['piuma' + f.i] = true; const n = featherN(F); g.audio.play('fanfare'); g.particles.magic(f.x, f.o.position.y, f.z, '#ffd860', 50); S.gems = Math.min(999, S.gems + 10); g.ui.gemPlus(10); g.ui.updateHud(); g.ui.toast(n === 12 ? 'Tutte e dodici le piume d\'oro! Mostrale a Gino.' : `Piuma d'oro ${n} di 12`, 3200); if (n === 12) g.ui.objective('Mostra a Gino le dodici piume d\'oro'); g.saveGame();
  }
}

// ---------------------------------------------------------------- Arin in flight (mixed into Player)
export const flight = {
  canGlide() { const g = this.game, L0 = g.level; return !!g.save.items.glider && L0 === g.overworld && this.pos.x > -176 && !g.dream?.on && this.pos.y - Math.max(0, L0.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.1)) > 1.3; },
  startGlide(launch) {
    const g = this.game; this.setLock(null); this.state = 'glide'; this.t2 = 0; this.bank = 0; this.gv = Math.max(launch ? 4 : 6, Math.hypot(this.vel.x, this.vel.z)); this.onGround = false; if (launch) { this.vel.y = 9; this.pos.y += 0.4; } else this.vel.y = Math.max(this.vel.y, -2); this.shieldT = 0; this.dive = 0;
    g.save.flags.flown = true; g.audio.play('sail', { vol: 2.2 }); g.audio.play('breeze', { vol: 1.4 }); if (!this.did2) { this.did2 = true; g.ui.toast(g.keyText('{KeyA} {KeyD} per virare · {ShiftLeft} in picchiata · {KeyS} per frenare · {Space} per chiudere la vela'), 5200); }
  },
  endGlide() { this.state = 'normal'; this.bank = 0; this.game.camRig.fovKick = 0; this.game.audio.play('sail', { vol: 1.2, pitch: 1.4 }); },
  glide(dt, wish, ctl) {
    const g = this.game, inp = g.input, K = this.game.sky; this.t2 += dt;
    if (this.onGround && this.t2 > 0.25) { this.endGlide(); if (this.gv > 9) { this.landT = 0.18; } return; }
    if (ctl && this.t2 > 0.3 && (this.rollBuf > 0 || inp.hit('KeyE'))) { this.rollBuf = 0; this.endGlide(); return; }
    const f = g.camRig.forward(), fw = wish.x * f.x + wish.z * f.z, brake = ctl && fw < -0.35, dive = ctl && !brake && inp.down('ShiftLeft'), W = Math.hypot(wish.x, wish.z), keen = g.save.flags.skyCloak ? 1 : 0;
    let off = 0; if (W > 0.1 && !brake) { off = clamp(angleDiff(this.yaw, Math.atan2(wish.x, wish.z)), -1.1, 1.1); this.yaw += off * dt * (dive ? 1.35 : 1.9); } this.bank = damp(this.bank, clamp(off, -0.9, 0.9), 4.5, dt);
    // height becomes speed in a dive, and speed becomes height again when it ends
    const lift = K.lift(this.pos), D = lift > 0.05 && !dive ? K.near : null, want = D && W < 0.1 ? 3.6 : brake ? 4.6 : dive ? 16.5 : 9.8; if (D && W < 0.1) { this.yaw += 1.5 * dt; this.bank = damp(this.bank, 0.5, 3, dt); }
    this.gv = damp(this.gv, want, dive ? 1.3 : D || brake ? 2.6 : 0.75, dt); const over = Math.max(0, this.gv - 10.4);
    let vy = brake ? -2.3 : dive ? -7.5 : -(keen ? 1.15 : 1.65) * (mealGives(g.save, 'piuma') ? 0.55 : 1) + over * 0.75; vy -= Math.abs(this.bank) * 0.9; if (lift > 0) vy = lerp(vy, 8.8, dive ? lift * 0.5 : lift); this.vel.y = damp(this.vel.y, vy, vy > this.vel.y ? 4.5 : 3, dt);
    this.vel.x = Math.sin(this.yaw) * this.gv; this.vel.z = Math.cos(this.yaw) * this.gv;
    // with the hands off, a column of air holds the glider in its middle and turns it slowly on the way up
    if (D && W < 0.1) { this.vel.x += (D.x - this.pos.x) * 1.6; this.vel.z += (D.z - this.pos.z) * 1.6; }
    // a headwind keeps the flight inside the valley, and under the clouds
    const r = Math.hypot(this.pos.x, this.pos.z), e = Math.max(0, r - 160); if (e > 0) { const k = Math.min(17, e * 1.5); this.vel.x -= this.pos.x / r * k; this.vel.z -= this.pos.z / r * k; if (!(this.windT > g.time)) { this.windT = g.time + 6; g.audio.play('gust', { vol: 0.6 }); g.ui.toast('Un vento contrario ti riporta verso la valle.', 2600); } }
    const lim = HALF - 14; this.pos.x = clamp(this.pos.x, -lim, lim); this.pos.z = clamp(this.pos.z, -lim, lim); if (this.pos.y > (g.save.flags.skyOpen ? 122 : TOP + 6)) this.vel.y = Math.min(this.vel.y, -1);
    if (lift > 0.3 && !(this.liftT > g.time)) { this.liftT = g.time + 1.6; g.audio.play('breeze', { vol: 1.3, pitch: 1.2 }); } g.camRig.fovKick = damp(g.camRig.fovKick, clamp((this.gv - 8.5) * 1.7, 0, 13), 3, dt);
  },
};
