// The silk itself: a ribbon that follows the rules of game/tappe.js, hangs a little over nothing, and takes the dyes the way cloth does, unevenly.
import * as THREE from 'three';
import { clamp, lerp, smoothstep } from '../engine/noise.js';
import { TINTE } from '../game/tappe.js';

const S = Math.sin, K0 = Math.cos, hyp = Math.hypot, MAX = 2100, W = 8, LARGO = 2.3, C = (h) => new THREE.Color(h), COL = TINTE.map((c) => C(c)), SBAVA = [0.2, 1.4, 0.5, 2.0, 0.9, 1.7, 0.3, 1.2, 0.6], Q = new THREE.Color();
export function seta(U, o = {}) { // the cloth: gold hems, a small woven figure, folds that catch the light
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, ...o }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = 'attribute vec3 seta; varying vec3 vSe; varying vec3 vWs; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vSe = seta; float o1 = sin(seta.y * 0.9 - uT * 2.6) + 0.6 * sin(seta.y * 2.1 + uT * 1.7 + seta.x * 2.0); transformed.y += seta.z * 0.085 * o1 + abs(seta.x) * abs(seta.x) * 0.035 * sin(seta.y * 1.7 + uT * 0.8); vWs = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = 'varying vec3 vSe; varying vec3 vWs; uniform float uT, uOnda, uGuida;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float su = abs(vSe.x), sv = vSe.y; vec3 oro = vec3(0.95, 0.62, 0.16); float bo = smoothstep(0.80, 0.83, su) * (1.0 - smoothstep(0.95, 0.97, su)); float gr = step(0.5, fract(sv * 1.6 + step(0.89, su) * 0.5));
      vec2 q = vec2(vSe.x * 1.5, fract(sv * 0.42) - 0.5); float ro = abs(q.x) * 0.55 + abs(q.y); float fig = smoothstep(0.30, 0.285, ro) - smoothstep(0.24, 0.225, ro) + smoothstep(0.12, 0.105, ro);
      vec3 chi = mix(diffuseColor.rgb, vec3(1.0, 0.95, 0.82), 0.42); diffuseColor.rgb = mix(diffuseColor.rgb, chi, fig * 0.7 * step(su, 0.78)); diffuseColor.rgb = mix(diffuseColor.rgb, oro * (0.75 + 0.35 * gr), bo); diffuseColor.rgb *= 0.965 + 0.035 * sin(vSe.x * 95.0) * sin(sv * 60.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float f = cos(vSe.y * 2.3 + sin(vSe.x * 2.4 + vSe.y * 0.31) * 1.6) * 0.16 + cos(vSe.x * 7.0 + vSe.y * 0.7) * 0.10; vec3 dx = normalize(dFdx(vViewPosition) + 1e-5); normal = normalize(normal + dx * f); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 vv = normalize(vViewPosition); float fr = pow(1.0 - abs(dot(normal, vv)), 2.2); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.35; float on = exp(-pow((vSe.y - uOnda) * 0.35, 2.0)); totalEmissiveRadiance += (diffuseColor.rgb + 0.25) * on * 1.3; totalEmissiveRadiance += diffuseColor.rgb * 0.05; }`); }; return m;
}
export class Nastro {
  constructor(scene, L) {
    this.L = L; this.U = { uT: { value: 0 }, uOnda: { value: -99 }, uGuida: { value: 0 } }; const n = MAX * (W + 1), g = this.g = new THREE.BufferGeometry(), dyn = (k, a) => { const b = new THREE.BufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, b); return b.array; };
    this.p = dyn(3, 'position'); this.no = dyn(3, 'normal'); this.co = dyn(3, 'color'); this.se = dyn(3, 'seta'); const I = new Uint32Array((MAX - 1) * W * 6); let k = 0; for (let i = 0; i < MAX - 1; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0);
    this.m = new THREE.Mesh(g, seta(this.U)); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true; scene.add(this.m); this.y = new Float32Array(MAX); this.st = new Uint8Array(MAX); this.cam = new Int32Array(MAX); this.n = 0; this.onda = -1; this.frangia(scene);
  }
  frangia(scene) { const L = [], g = new THREE.CylinderGeometry(0.014, 0.02, 0.5, 4).rotateX(Math.PI / 2).translate(0, 0, 0.25); this.fr = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#f0c860', roughness: 0.6 }), 26); this.fr.frustumCulled = false; scene.add(this.fr); void L; }
  quota(x, z, s) { const d = this.L.C ? this.L.C.dist(x, z) : 0; return this.L.alto(x, z) + 0.07 + s * 0.00024 - (d > 0.3 ? smoothstep(0, 5.4, d) * 0.55 : 0); }
  // how many times the ribbon already lies under this stitch: every layer rests on the one below
  sotto(p, i, at) { let n = 0; for (let j = 0; j < i; j++) { const q = at(j), d = hyp(q.x - p.x, q.z - p.z); if (d < LARGO * 0.95 && p.s - q.s > d * 1.35 + 0.7 && this.st[j] >= n) n = this.st[j] + 1; } return Math.min(n, 9); }
  // the whole road, from the first stitch that has changed
  stendi(via) {
    const P = via.P, N = Math.min(MAX - 1, P.length), t = via.testa, viva = hyp(via.x - t.x, via.z - t.z) > 0.03, tot = N + (viva ? 1 : 0); let da = Math.max(0, Math.min(this.n, N) - 4); if (via !== this.via || N < this.n) da = Math.max(0, Math.min(N, this.via === via ? N - 4 : 0)); this.via = via;
    const at = (i) => (i < 0 ? P[0] : i < N ? P[i] : { x: via.x, z: via.z, c: via.c, s: via.usata }); for (let i = da; i < tot; i++) {
      const p = at(i), a = at(Math.max(0, i - 2)), b = at(Math.min(tot - 1, i + 2)); let tx = b.x - a.x, tz = b.z - a.z; const l = hyp(tx, tz) || 1; tx /= l; tz /= l; if (l < 1e-3) { tx = 0; tz = -1; } const c0 = i && i < N ? this.cam[i - 1] : i ? this.cam[i - 1] : 0; this.cam[i] = i && p.c !== at(i - 1).c ? i : c0; const ic = this.cam[i], prima = ic > 0 ? at(ic - 1).c : p.c, su = (this.st[i] = this.sotto(p, i, at)) * 0.014, y = this.y[i] = this.quota(p.x, p.z, p.s) + su, ar = this.L.C ? clamp(this.L.C.dist(p.x, p.z) - 0.3, 0, 5) / 5 : 0;
      for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, k = i * (W + 1) + j, q = k * 3, x = p.x - tz * u * LARGO / 2, z = p.z + tx * u * LARGO / 2; this.p[q] = x; this.p[q + 1] = ar > 0 ? y - ar * u * u * 0.12 : Math.max(y, this.L.alto(x, z) + 0.05 + p.s * 0.00024 + su); this.p[q + 2] = z; this.no[q] = 0; this.no[q + 1] = 1; this.no[q + 2] = 0; this.se[q] = u; this.se[q + 1] = p.s; this.se[q + 2] = ar; Q.copy(COL[prima]).lerp(COL[p.c], ic ? smoothstep(0, 1, clamp((i - ic - SBAVA[j]) / 3, 0, 1)) : 1); this.co[q] = Q.r; this.co[q + 1] = Q.g; this.co[q + 2] = Q.b; }
    }
    this.n = N; this.tot = tot; this.g.setDrawRange(0, Math.max(0, tot - 1) * W * 6); for (const k of ['position', 'normal', 'color', 'seta']) { const a = this.g.attributes[k]; a.addUpdateRange?.(da * (W + 1) * 3, (tot - da) * (W + 1) * 3); a.needsUpdate = true; }
    if (!this.fatta && tot > 3) { this.fatta = true; const o = new THREE.Object3D(), p = P[0], b = P[Math.min(P.length - 1, 3)], a = Math.atan2(p.x - b.x, p.z - b.z); for (let i = 0; i < 26; i++) { const u = (i / 25 - 0.5) * LARGO; o.position.set(p.x + K0(a) * u, this.y[0] + 0.01, p.z - S(a) * u); o.rotation.set(0.06, a + S(i * 7.1) * 0.18, 0); o.updateMatrix(); this.fr.setMatrixAt(i, o.matrix); } this.fr.instanceMatrix.needsUpdate = true; }
  }
  y_(s, k) { const P = this.via.P, i = clamp(k, 0, this.n - 1), a = P[i], b = P[i + 1]; if (!b) return this.y[i]; return lerp(this.y[i], this.y[i + 1] || this.y[i], clamp((s - a.s) / (b.s - a.s || 1), 0, 1)); }
  pulsa(s) { this.onda = s; }
  update(dt) { this.U.uT.value += dt; if (this.onda >= 0) { this.onda -= dt * 46; if (this.onda < -8) this.onda = -99; } this.U.uOnda.value = this.onda; }
}
