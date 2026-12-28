// The water of the Tempio delle Maree: basins sunk in the floor that the Canto delle Maree fills or drains, the water
// that rises and falls in them, and the rafts that float on it.
import * as THREE from 'three';
import { damp, clamp } from '../engine/noise.js';

export const DEPTH = 3.2, HIGH = -0.38, LOW = -3.35;
const uTime = { value: 0 };
export const tideTime = uTime;

// moving water seen from above: two families of ripples, the pale rim where it touches the stone, glints of the torches
export function waterMaterial(o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime, uSize: { value: new THREE.Vector2(1, 1) }, uDeep: { value: new THREE.Color(o.deep || '#04303c') }, uShal: { value: new THREE.Color(o.shallow || '#1d8f96') }, uGlow: { value: o.glow ?? 0.5 }, uFogC: { value: new THREE.Color(o.fog || '#0a1a22') }, uFog: { value: new THREE.Vector2(16, 72) }, uA: { value: 0.86 }, uStir: { value: 1 } },
    vertexShader: `uniform float uTime; uniform float uStir; varying vec3 vW; varying vec2 vUv;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); w.y += (sin(w.x * 0.9 + uTime * 1.3) + sin(w.z * 1.1 - uTime * 1.1)) * 0.035 * uStir; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime, uGlow, uA, uStir; uniform vec2 uSize, uFog; uniform vec3 uDeep, uShal, uFogC; varying vec3 vW; varying vec2 vUv;
      vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float cell(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = 0.5 + 0.42 * sin(uTime * 0.9 + 6.283 * h2(i + g)); d = min(d, length(g + o - f)); } return d; }
      float hgt(vec2 p){ return sin(p.x * 1.7 + uTime * 1.2) * 0.3 + sin(p.y * 2.3 - uTime * 1.5 + p.x) * 0.24 + sin((p.x + p.y) * 3.9 + uTime * 2.1) * 0.12 + sin((p.x - p.y) * 6.1 - uTime * 2.7) * 0.06; }
      void main(){
        vec2 p = vW.xz; float e = 0.12; vec3 n = normalize(vec3(hgt(p - vec2(e, 0.0)) - hgt(p + vec2(e, 0.0)), 2.2 / uStir, hgt(p - vec2(0.0, e)) - hgt(p + vec2(0.0, e))));
        vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
        float ca = pow(1.0 - cell(p * 0.62 + n.xz * 0.4), 4.0) + 0.5 * pow(1.0 - cell(p * 1.15 - n.xz * 0.3 + 7.0), 5.0);
        vec3 c = mix(uDeep, uShal, 0.32 + 0.3 * n.x + 0.25 * n.z); c += uShal * ca * uGlow;
        vec3 r = reflect(-v, n); float sp = pow(max(0.0, dot(r, normalize(vec3(0.35, 0.8, 0.3)))), 60.0) + 0.5 * pow(max(0.0, dot(r, normalize(vec3(-0.6, 0.6, -0.2)))), 90.0);
        float slow = 0.5 + 0.5 * sin(p.x * 0.55 + sin(p.y * 0.4 + uTime * 0.3) * 1.7 + uTime * 0.25); c = mix(c, mix(uDeep, uShal, 0.35 + 0.45 * slow), fr * 0.7) + vec3(1.0, 0.86, 0.66) * sp * 0.4 * ca;
        vec2 q = min(vUv, 1.0 - vUv) * uSize; float edge = min(q.x, q.y); float foam = smoothstep(0.42 + 0.16 * sin(p.x * 2.3 + p.y * 1.9 + uTime * 1.4), 0.0, edge) * (0.55 + 0.45 * ca);
        c = mix(c, vec3(0.72, 0.92, 0.9), foam * 0.7);
        float fd = length(cameraPosition - vW); c = mix(c, uFogC, smoothstep(uFog.x, uFog.y, fd));
        gl_FragColor = vec4(c, clamp(uA + fr * 0.12 + foam * 0.1, 0.0, 1.0)); }`,
  });
}
// caustics: a net of light on whatever lies under the water
function causticMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime, uK: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz + w.yy * 0.6; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime, uK; varying vec2 vP; vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float cell(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = 0.5 + 0.42 * sin(uTime * 1.1 + 6.283 * h2(i + g)); d = min(d, length(g + o - f)); } return d; }
      void main(){ float a = cell(vP * 0.75), b = cell(vP * 0.75 + 3.3 + sin(uTime * 0.3)); float c = pow(max(a, b), 5.0) * 1.7; gl_FragColor = vec4(vec3(0.25, 0.85, 0.82) * c * uK, 1.0); }` });
}
// the green line the sea leaves on the walls
let weedT = null;
function weedTexture() {
  if (weedT) return weedT; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(40,80,60,0)'); g.addColorStop(0.12, 'rgba(44,92,66,.75)'); g.addColorStop(0.55, 'rgba(24,62,52,.5)'); g.addColorStop(1, 'rgba(10,34,34,.25)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 190; i++) { const px = r() * 256, l = 14 + r() * 58; x.strokeStyle = `rgba(${20 + r() * 40},${70 + r() * 70},${40 + r() * 40},${0.25 + r() * 0.4})`; x.lineWidth = 1 + r() * 2.4; x.beginPath(); x.moveTo(px, 10 + r() * 14); x.quadraticCurveTo(px + (r() - 0.5) * 9, l * 0.6, px + (r() - 0.5) * 12, l + 10); x.stroke(); }
  for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(${190 + r() * 50},${190 + r() * 40},${170 + r() * 40},${0.25 + r() * 0.4})`; x.beginPath(); x.arc(r() * 256, 26 + r() * 96, 0.8 + r() * 2.2, 0, 7); x.fill(); }
  weedT = new THREE.CanvasTexture(c); weedT.wrapS = THREE.RepeatWrapping; weedT.colorSpace = THREE.SRGBColorSpace; return weedT;
}

// o: { r: [x0, x1, z0, z1], ramps: [{ r, dir }], deep }  dir 'n' 's' 'e' 'w' = the side of the ramp that touches the floor
export class Basin {
  constructor(level, o) {
    this.level = level; this.r = o.r; this.ramps = o.ramps || []; this.deep = !!o.deep; this.high = o.high ?? HIGH; this.low = this.deep ? -7 : LOW; const M = level.M, S = level.scene, [x0, x1, z0, z1] = o.r, w = x1 - x0, d = z1 - z0, D = this.deep ? 12 : DEPTH, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), this.deep ? new THREE.MeshBasicMaterial({ color: '#010708' }) : M.seabed); bed.position.set(cx, -D - 0.2, cz); bed.receiveShadow = true; S.add(bed);
    const weed = new THREE.MeshStandardMaterial({ map: weedTexture(), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    for (const [a, len, x, z, ry] of [['x', w, cx, z0, 0], ['x', w, cx, z1, Math.PI], ['z', d, x0, cz, Math.PI / 2], ['z', d, x1, cz, -Math.PI / 2]]) {
      const nx = Math.sin(ry), nz = Math.cos(ry), b = new THREE.Mesh(a === 'x' ? new THREE.BoxGeometry(len, D, 0.4) : new THREE.BoxGeometry(0.4, D, len), M.wet); b.position.set(x - nx * 0.14, -D / 2 - 0.03, z - nz * 0.14); b.receiveShadow = true; S.add(b);
      const g = new THREE.PlaneGeometry(len - 0.1, Math.min(D, 3.4)), q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) * len / 5); const m = new THREE.Mesh(g, weed); m.position.set(x + nx * 0.075, -0.12 - Math.min(D, 3.4) / 2, z + nz * 0.075); m.rotation.y = ry; m.receiveShadow = true; S.add(m);
      const lip = new THREE.Mesh(a === 'x' ? new THREE.BoxGeometry(len + 1, 0.14, 0.5) : new THREE.BoxGeometry(0.5, 0.14, len), M.frame); lip.position.set(x - nx * 0.25, 0.02, z - nz * 0.25); lip.receiveShadow = true; S.add(lip);
    }
    for (const q of this.ramps) { // steps, as wide as the ramp
      const [a0, a1, b0, b1] = q.r, alongX = q.dir === 'e' || q.dir === 'w', L = alongX ? a1 - a0 : b1 - b0, n = 8; for (let i = 0; i < n; i++) { const h = DEPTH * (i + 0.5) / n, t = (i + 0.5) / n * L, s = new THREE.Mesh(alongX ? new THREE.BoxGeometry(L / n, h, b1 - b0) : new THREE.BoxGeometry(a1 - a0, h, L / n), M.frame);
        const u = q.dir === 'e' ? a0 + t : q.dir === 'w' ? a1 - t : (a0 + a1) / 2, v = q.dir === 's' ? b0 + t : q.dir === 'n' ? b1 - t : (b0 + b1) / 2; s.position.set(u, -DEPTH + h / 2, v); s.receiveShadow = s.castShadow = true; S.add(s); } }
    this.mat = waterMaterial(this.deep ? { deep: '#021a24', shallow: '#0f6c7a', glow: 0.32 } : {}); this.mat.uniforms.uSize.value.set(w, d); if (level.scene.fog) { this.mat.uniforms.uFogC.value.copy(level.scene.fog.color); this.mat.uniforms.uFog.value.set(level.scene.fog.near, level.scene.fog.far); }
    const pg = new THREE.PlaneGeometry(w, d, Math.ceil(w / 1.5), Math.ceil(d / 1.5)); pg.rotateX(-Math.PI / 2); this.water = new THREE.Mesh(pg, this.mat); this.water.position.set(cx, this.high, cz); this.water.renderOrder = 3; S.add(this.water);
    if (!this.deep) { const cg = new THREE.PlaneGeometry(w, d); cg.rotateX(-Math.PI / 2); this.caus = new THREE.Mesh(cg, causticMaterial()); this.caus.position.set(cx, -DEPTH + 0.04, cz); S.add(this.caus); }
  }
  has(x, z, pad = 0) { const r = this.r; return x > r[0] - pad && x < r[1] + pad && z > r[2] - pad && z < r[3] + pad; }
  bed(x, z) {
    if (this.deep) return -100;
    for (const q of this.ramps) { const r = q.r; if (x < r[0] || x > r[1] || z < r[2] || z > r[3]) continue; const k = q.dir === 'e' ? (x - r[0]) / (r[1] - r[0]) : q.dir === 'w' ? (r[1] - x) / (r[1] - r[0]) : q.dir === 's' ? (z - r[2]) / (r[3] - r[2]) : (r[3] - z) / (r[3] - r[2]); return -DEPTH + DEPTH * clamp(k, 0, 1); }
    return -DEPTH;
  }
  get y() { return this.water.position.y; }
  set(k) { this.water.position.y = this.low + (this.high - this.low) * k; if (this.caus) this.caus.material.uniforms.uK.value = 0.15 + 0.85 * k; if (!this.deep) this.water.visible = k > 0.02; }
}

// planks and barrels lashed together; rests on the sand when the water is gone. `chained`: held down until freed
export class Raft {
  constructor(level, basin, x, z, o = {}) {
    this.level = level; this.game = level.game; this.alive = true; this.basin = basin; this.chained = !!o.chained; this.pos = new THREE.Vector3(x, this.rest, z); this.h = o.half || 1.5; this.obj = new THREE.Group(); const w = this.h * 2, M = level.M;
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(w / 6 - 0.04, 0.13, w), M.plank); p.position.set(-this.h + (i + 0.5) * w / 6, -0.065 - (i % 2) * 0.012, 0); p.castShadow = p.receiveShadow = true; this.obj.add(p); }
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.2), M.plank); b.position.set(0, -0.18, s * w * 0.36); this.obj.add(b); const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, w * 0.62, 4, 12), M.barrel); c.rotation.x = Math.PI / 2; c.position.set(s * w * 0.3, -0.24, 0); this.obj.add(c); for (const q of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 6, 14), M.rope); r.position.set(s * w * 0.3, -0.2, q * w * 0.3); this.obj.add(r); } }
    if (this.chained) { this.chain = new THREE.Group(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 6, 12), M.iron); l.position.set(a * (this.h + 0.02 + i * 0.12), -0.05 - i * 0.07, b * (this.h - 0.3)); l.rotation.set(i % 2 ? Math.PI / 2 : 0.3, 0.4, 0); l.scale.y = 1.4; this.chain.add(l); } this.obj.add(this.chain); }
    this.collider = level.collision.addBox(x, z, this.h, this.h, 0, -20, this.pos.y, { dynamic: true, top: true, wall: true, surf: 'wood' }); this.obj.position.copy(this.pos); if (!this.chained) this.settle();
  }
  get rest() { return -DEPTH + 0.36; }
  settle() { this.pos.y = this.want(); this.place(); }
  want() { return this.chained ? this.rest : Math.max(this.rest, this.basin.y + 0.33); }
  free() { if (!this.chained) return; this.chained = false; this.chain.visible = false; }
  get floating() { return !this.chained && this.basin.y + 0.33 > this.rest + 0.2; }
  place() { this.collider.yMax = this.pos.y; this.collider.yMin = this.pos.y - 0.36; this.obj.position.copy(this.pos); }
  update(dt) {
    const t = this.game.time, w = this.want(), on = this.floating, p = this.game.player; const rid = Math.abs(p.pos.x - this.pos.x) < this.h && Math.abs(p.pos.z - this.pos.z) < this.h && Math.abs(p.pos.y - this.pos.y) < 0.3; this.load = damp(this.load || 0, rid ? 0.05 : 0, 5, dt);
    this.pos.y = damp(this.pos.y, w - this.load, this.chained ? 20 : 7, dt); this.place(); const k = on ? 1 : 0; this.obj.rotation.x = damp(this.obj.rotation.x, k * (Math.sin(t * 0.9 + this.pos.x) * 0.018 + (rid ? (p.pos.z - this.pos.z) * 0.02 : 0)), 4, dt); this.obj.rotation.z = damp(this.obj.rotation.z, k * (Math.sin(t * 1.1 + this.pos.z) * 0.018 - (rid ? (p.pos.x - this.pos.x) * 0.02 : 0)), 4, dt);
  }
}
