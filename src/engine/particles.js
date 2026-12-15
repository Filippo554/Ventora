import * as THREE from 'three';
import { dotTexture } from './textures.js';

const tex = { dot: null };

class Pool {
  constructor(max, blending) {
    this.max = max;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.s0 = new Float32Array(max); this.s1 = new Float32Array(max);
    this.c0 = new Float32Array(max * 4); this.c1 = new Float32Array(max * 4);
    this.alive = 0; this.cursor = 0;
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aPos); g.setAttribute('color', this.aCol); g.setAttribute('size', this.aSize);
    if (!tex.dot) tex.dot = dotTexture();
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex.dot }, uScale: { value: 600 } },
      vertexShader: `attribute float size; attribute vec4 color; varying vec4 vCol; uniform float uScale;
        void main(){ vCol = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uScale / max(-mv.z, 0.1); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uTex; varying vec4 vCol; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vCol.rgb, vCol.a * t.a); if (gl_FragColor.a < 0.01) discard; }`,
      transparent: true, depthWrite: false, blending,
    });
    this.points = new THREE.Points(g, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    for (let i = 0; i < max; i++) this.life[i] = 0;
  }
  spawn(o) {
    // find free slot (ring buffer)
    const i = this.cursor; this.cursor = (this.cursor + 1) % this.max;
    this.pos[i * 3] = o.x; this.pos[i * 3 + 1] = o.y; this.pos[i * 3 + 2] = o.z;
    this.vel[i * 3] = o.vx; this.vel[i * 3 + 1] = o.vy; this.vel[i * 3 + 2] = o.vz;
    this.life[i] = this.maxLife[i] = o.life; this.grav[i] = o.gravity; this.drag[i] = o.drag;
    this.s0[i] = o.size; this.s1[i] = o.size1;
    this.c0.set(o.c0, i * 4); this.c1.set(o.c1, i * 4);
  }
  update(dt) {
    let any = false;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { if (this.size[i] !== 0) { this.size[i] = 0; any = true; } continue; }
      any = true;
      this.life[i] -= dt;
      const k = 1 - Math.max(0, this.life[i]) / this.maxLife[i];
      const dr = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= dr; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dr - this.grav[i] * dt; this.vel[i * 3 + 2] *= dr;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.size[i] = this.life[i] > 0 ? this.s0[i] + (this.s1[i] - this.s0[i]) * k : 0;
      for (let c = 0; c < 4; c++) this.col[i * 4 + c] = this.c0[i * 4 + c] + (this.c1[i * 4 + c] - this.c0[i * 4 + c]) * k;
      // fade in quickly
      if (k < 0.1) this.col[i * 4 + 3] *= k / 0.1;
    }
    if (any) { this.aPos.needsUpdate = true; this.aCol.needsUpdate = true; this.aSize.needsUpdate = true; }
  }
}

const C = new THREE.Color();
function rgba(c, a = 1) { C.set(c); return [C.r, C.g, C.b, a]; }

export class Particles {
  constructor(scene) {
    this.add = new Pool(2500, THREE.AdditiveBlending);
    this.norm = new Pool(1500, THREE.NormalBlending);
    scene.add(this.add.points, this.norm.points);
    this.scene = scene;
  }
  setScale(h) { this.add.points.material.uniforms.uScale.value = h * 0.6; this.norm.points.material.uniforms.uScale.value = h * 0.6; }
  attach(scene) { scene.add(this.add.points, this.norm.points); }
  clear() { for (const p of [this.add, this.norm]) { p.life.fill(0); } }
  emit(o) {
    const pool = o.additive === false ? this.norm : this.add;
    const n = o.count || 1;
    const c0 = rgba(o.color || '#ffffff', o.alpha ?? 1), c1 = rgba(o.color2 || o.color || '#ffffff', o.alpha2 ?? 0);
    for (let i = 0; i < n; i++) {
      const sp = o.spread ?? 0.2; const vs = o.velSpread ?? 1;
      let vx = (Math.random() - 0.5) * 2 * vs, vy = (Math.random() - 0.5) * 2 * vs, vz = (Math.random() - 0.5) * 2 * vs;
      if (o.radial) { const a = Math.random() * Math.PI * 2; const sp2 = (o.radial) * (0.6 + Math.random() * 0.4); vx = Math.cos(a) * sp2; vz = Math.sin(a) * sp2; vy = (o.vy ?? 0) + Math.random() * (o.vyr ?? 0); }
      pool.spawn({
        x: o.x + (Math.random() - 0.5) * 2 * sp, y: o.y + (Math.random() - 0.5) * 2 * (o.spreadY ?? sp), z: o.z + (Math.random() - 0.5) * 2 * sp,
        vx: vx + (o.vx || 0), vy: vy + (o.radial ? 0 : (o.vy || 0)), vz: vz + (o.vz || 0),
        life: (o.life || 1) * (0.7 + Math.random() * 0.6), gravity: o.gravity ?? 0, drag: o.drag ?? 1,
        size: (o.size || 0.2) * (0.7 + Math.random() * 0.6), size1: (o.size1 ?? o.size ?? 0.2), c0, c1,
      });
    }
  }
  // presets
  hit(x, y, z, color = '#fff6c0') { this.emit({ x, y, z, count: 14, velSpread: 5, color, color2: '#ff9a3a', size: 0.25, size1: 0.02, life: 0.35, drag: 4 }); this.emit({ x, y, z, count: 1, velSpread: 0, color: '#ffffff', size: 1.6, size1: 0.1, life: 0.15 }); }
  spark(x, y, z) { this.emit({ x, y, z, count: 10, velSpread: 6, color: '#ffffff', color2: '#6ad0ff', size: 0.18, size1: 0.02, life: 0.3, drag: 3 }); }
  death(x, y, z, color = '#b070ff') {
    this.emit({ x, y, z, count: 40, spread: 0.5, velSpread: 3, vy: 1.5, color, color2: '#000000', size: 0.5, size1: 0.05, life: 0.9, drag: 2 });
    this.emit({ x, y, z, count: 20, spread: 0.6, velSpread: 1, vy: 1, color: '#ffffff', color2: color, size: 0.25, size1: 0, life: 1.2, drag: 1, gravity: -1 });
  }
  dust(x, y, z, n = 6, color = '#c8b89a') { this.emit({ x, y, z, count: n, spread: 0.3, spreadY: 0.05, radial: 1.4, vy: 0.4, vyr: 0.6, color, color2: color, alpha: 0.5, alpha2: 0, size: 0.35, size1: 0.9, life: 0.7, drag: 3, additive: false }); }
  leaves(x, y, z, n = 14, color = '#5f9a3a') { this.emit({ x, y, z, count: n, spread: 0.5, velSpread: 2.5, vy: 2.5, color, color2: color, alpha: 1, alpha2: 0.6, size: 0.18, size1: 0.12, life: 1.1, gravity: 6, drag: 2.5, additive: false }); }
  shards(x, y, z, color = '#b07a50') { this.emit({ x, y, z, count: 16, spread: 0.3, velSpread: 3, vy: 3, color, color2: color, alpha: 1, alpha2: 1, size: 0.16, size1: 0.1, life: 0.8, gravity: 12, drag: 1, additive: false }); }
  splash(x, y, z) { this.emit({ x, y, z, count: 20, spread: 0.4, radial: 2, vy: 3, vyr: 2, color: '#e0f4ff', color2: '#ffffff', alpha: 0.9, alpha2: 0, size: 0.18, size1: 0.05, life: 0.7, gravity: 12, drag: 1, additive: false }); }
  magic(x, y, z, color = '#80f0ff', n = 30) { this.emit({ x, y, z, count: n, spread: 0.8, velSpread: 1.2, vy: 1.2, color, color2: '#ffffff', size: 0.25, size1: 0, life: 1.4, drag: 1.5, gravity: -0.5 }); }
  ring(x, y, z, color = '#80f0ff', r = 3, n = 40) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.emit({ x: x + Math.cos(a) * 0.3, y, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * r * 2, vz: Math.sin(a) * r * 2, velSpread: 0.1, count: 1, spread: 0, color, color2: '#ffffff', size: 0.3, size1: 0, life: 0.5, drag: 3 }); } }
  fire(x, y, z, s = 1) { this.emit({ x, y, z, count: 1, spread: 0.08 * s, velSpread: 0.25, vy: 1.4 * s, color: '#ffc060', color2: '#ff3010', size: 0.5 * s, size1: 0.05, life: 0.55, drag: 1.5 }); }
  smoke(x, y, z) { this.emit({ x, y, z, count: 1, spread: 0.1, velSpread: 0.15, vy: 0.9, vx: 0.3, color: '#cfcfcf', color2: '#9a9a9a', alpha: 0.35, alpha2: 0, size: 0.6, size1: 2.2, life: 3, drag: 0.3, additive: false }); }
  update(dt) { this.add.update(dt); this.norm.update(dt); }
}

// a per-frame chance tuned at 60 frames per second, scaled to the frame time: as many particles per second at 144 Hz as at 60
export const rate = (p, dt) => Math.random() < p * dt * 60;
