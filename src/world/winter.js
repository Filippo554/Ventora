// Winter in the valley: the Canto della Neve calls it, and calls it off again. One number, ATMOS.uSnow.x (0 bare .. 1 deep
// snow), whitens whatever faces the sky (see atmos.js), freezes Lago Specchio (water.js) and bows the grass (meadow.js).
// Here live the falling flakes, the ice as something to walk and glide on, and the prints that feet leave behind.
import * as THREE from 'three';
import { ATMOS } from '../engine/atmos.js';
import { L } from './terrain.js';

const N = 7000, BOX = 44, H = 24, f = (v) => v.toFixed(1);
const vert = `
uniform float uTime; uniform vec3 uCam; uniform float uPx; uniform float uFall; uniform vec2 uWind;
attribute vec3 aSeed; varying float vA;
void main(){
  float sp = 1.1 + aSeed.z * 1.3, t = uTime;
  vec3 p; p.y = ${f(H)} - mod(t * sp + aSeed.y * ${f(H)} + uCam.y, ${f(H)});
  float a = aSeed.x * 6.2832 * 9.0 + t * (0.5 + aSeed.z);
  float x = aSeed.x * ${f(BOX)} + uWind.x * t + sin(a) * 0.55, z = fract(aSeed.x * 7.13 + aSeed.z * 3.7) * ${f(BOX)} + uWind.y * t + cos(a * 0.8) * 0.55;
  p.x = mod(x - uCam.x, ${f(BOX)}) - ${f(BOX / 2)}; p.z = mod(z - uCam.z, ${f(BOX)}) - ${f(BOX / 2)};
  vec4 mv = viewMatrix * vec4(uCam.x + p.x, uCam.y - 9.0 + p.y, uCam.z + p.z, 1.0);
  float d = max(-mv.z, 0.1), edge = max(abs(p.x), abs(p.z)) / ${f(BOX / 2)};
  // as more of the sky joins in, more flakes are let through
  vA = step(fract(aSeed.y * 91.7 + aSeed.x * 13.0), uFall) * smoothstep(0.7, 1.8, d) * (1.0 - smoothstep(0.75, 1.0, edge)) * smoothstep(0.0, 3.0, p.y) * smoothstep(${f(H)}, ${f(H - 3)}, p.y);
  gl_PointSize = clamp(uPx * (0.035 + 0.035 * aSeed.z) / d, 1.2, 15.0);
  gl_Position = projectionMatrix * mv;
}`;
const frag = `
uniform vec3 uColor; varying float vA;
void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, a = (1.0 - smoothstep(0.25, 1.0, r)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a * 0.9); }`;

// the frozen part of the lake: 1 well inside, 0 on the shore; the river goes on flowing
export const iceAt = (x, z) => Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]) < L.lakeR + 9;
export const ICE_Y = 0.02;
const PRINTS = 320;

export class Winter {
  constructor(game, ow) {
    this.g = game; this.ow = ow; this.k = 0; this.target = 0; this.rate = 1 / 14; this.fall = 0; this.want = 0; this.fallT = 0;
    const geo = new THREE.BufferGeometry(), seed = new Float32Array(N * 3); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    this.u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uPx: { value: 700 }, uFall: { value: 0 }, uWind: { value: new THREE.Vector2(0.9, 0.35) }, uColor: { value: new THREE.Color() } };
    this.flakes = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, fog: false }));
    this.flakes.frustumCulled = false; this.flakes.renderOrder = 5; this.flakes.visible = false; ow.scene.add(this.flakes);
    // prints: little hollows, darker and bluer than the snow around, that fill up again after a while
    const pg = new THREE.CircleGeometry(1, 10); pg.rotateX(-Math.PI / 2);
    this.pAge = new Float32Array(PRINTS).fill(1); this.pN = 0; const at = new THREE.InstancedBufferAttribute(this.pAge, 1); at.setUsage(THREE.DynamicDrawUsage); pg.setAttribute('aAge', at);
    const pm = new THREE.MeshLambertMaterial({ color: '#7f96bd', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, defines: { NOSNOW: '' } });
    pm.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aAge; varying float vAge; varying vec2 vQ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAge = aAge; vQ = position.xz;');
      sh.fragmentShader = 'varying float vAge; varying vec2 vQ;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a = (1.0 - smoothstep(0.35, 1.0, length(vQ))) * (1.0 - smoothstep(0.55, 1.0, vAge)) * 0.62;');
    };
    pm.customProgramCacheKey = () => 'orme';
    this.prints = new THREE.InstancedMesh(pg, pm, PRINTS); this.prints.frustumCulled = false; this.prints.receiveShadow = true; this.prints.visible = false; this.prints.name = 'orme';
    const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < PRINTS; i++) this.prints.setMatrixAt(i, z); ow.scene.add(this.prints);
    this.walk = new Map(); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.n = new THREE.Vector3(); this.s = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0); this.qy = new THREE.Quaternion();
  }
  get on() { return this.target > 0; }
  get frozen() { return this.k > 0.72; }
  // whether the ice bears someone at this point
  ice(x, z) { return this.frozen && iceAt(x, z) && this.ow.terrain.heightAt(x, z) < ICE_Y; }
  set(on, instant = false) {
    this.target = on ? 1 : 0; if (instant) this.k = this.target; this.want = on ? 1 : 0; this.fallT = on ? 70 : 0;
    if (instant) { this.fall = on ? 0.45 : 0; this.want = on ? 0.45 : 0; }
  }
  print(x, y, z, yaw, w, l) {
    const T = this.ow.terrain, e = 0.25; this.n.set(T.heightAt(x - e, z) - T.heightAt(x + e, z), 2 * e, T.heightAt(x, z - e) - T.heightAt(x, z + e)).normalize();
    this.q.setFromUnitVectors(this.up, this.n).multiply(this.qy.setFromAxisAngle(this.up, yaw)); this.v.set(x, y + 0.015, z); this.s.set(w, 1, l);
    const i = this.pN++ % PRINTS; this.prints.setMatrixAt(i, this.m.compose(this.v, this.q, this.s)); this.prints.instanceMatrix.needsUpdate = true; this.pAge[i] = 0;
  }
  // everyone who walks near Arin leaves a trail
  trails(dt) {
    const g = this.g, p = g.player, A = this.prints.geometry.attributes.aAge; let live = false;
    for (let i = 0; i < PRINTS; i++) if (this.pAge[i] < 1) { this.pAge[i] = Math.min(1, this.pAge[i] + dt / 75); live = true; }
    A.needsUpdate = true; this.prints.visible = live && this.k > 0.3; if (this.k < 0.45 || g.level !== this.ow) return;
    const step = (key, pos, yaw, ground, w, l, stride, half) => {
      let s = this.walk.get(key); if (!s) this.walk.set(key, s = { x: pos.x, z: pos.z, side: 1 });
      const d = Math.hypot(pos.x - s.x, pos.z - s.z); if (d < stride) return; const dir = Math.atan2(pos.x - s.x, pos.z - s.z); s.x = pos.x; s.z = pos.z; s.side *= -1;
      if (d > 3 || !ground || pos.y < 0.15 || this.ice(pos.x, pos.z) || Math.abs(pos.y - this.ow.terrain.heightAt(pos.x, pos.z)) > 0.12) return;
      this.print(pos.x + Math.cos(dir) * half * s.side, pos.y, pos.z - Math.sin(dir) * half * s.side, dir, w, l);
    };
    if (p.state === 'ride') step(p, p.pos, p.yaw, p.onGround, 0.13, 0.15, 0.62, 0.2); else step(p, p.pos, p.yaw, p.onGround, 0.12, 0.2, 0.62, 0.15);
    for (const e of this.ow.entities) { if (!e.pos || e.flying || e.remove || !(e.rig || e.H || e.isHorse || e.isEnemy) || Math.abs(e.pos.x - p.pos.x) > 32 || Math.abs(e.pos.z - p.pos.z) > 32) continue; step(e, e.pos, e.yaw || 0, true, 0.11, 0.18, 0.58, 0.14); }
  }
  update(dt, cam, active) {
    const g = this.g, title = g.mode === 'title', S = g.save;
    this.k += Math.sign(this.target - this.k) * Math.min(Math.abs(this.target - this.k), dt * this.rate);
    // it goes on snowing in spells, for as long as winter lasts
    if (this.on && (this.fallT -= dt) <= 0) { this.fallT = 50 + Math.random() * 90; this.want = this.want > 0.1 ? (Math.random() < 0.5 ? 0 : 0.3) : 0.45 + Math.random() * 0.4; }
    this.fall += Math.sign(this.want - this.fall) * Math.min(Math.abs(this.want - this.fall), dt / 6);
    ATMOS.uSnow.value.x = this.k; ATMOS.uSnow.value.y = this.ow.sky.isNight ? 0.25 : 1;
    const u = this.u; u.uTime.value += dt; u.uCam.value.copy(cam.position); u.uFall.value = this.fall; u.uPx.value = g.renderer.domElement.height * 0.9; u.uColor.value.set(this.ow.sky.isNight ? '#8fa2c4' : '#f6faff');
    this.flakes.visible = this.fall > 0.01; if (active || title) this.trails(dt);
    return S;
  }
  leave() { this.walk.clear(); }
}
