// The people of the acorns, sixty at most: three instanced meshes (acorn, chestnut, maple key) whose legs, arms and wings move in
// the vertex shader. Here only the bodies and how they are drawn; who decides where they go is in game/ghiande.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noSnow } from '../engine/atmos.js';

const PI = Math.PI, TAU = PI * 2, C = (h) => new THREE.Color(h);
export const TIPI = [
  { id: 'ghianda', nome: 'Ghianda', pl: 'ghiande', col: '#d08a3c', forza: 1, danno: 1, alto: 3.4, lungo: 15 },
  { id: 'castagna', nome: 'Castagna', pl: 'castagne', col: '#8ac04a', forza: 1, danno: 2.2, alto: 2.6, lungo: 11 },
  { id: 'samara', nome: 'Samara', pl: 'samare', col: '#ffd23c', forza: 1, danno: 0.7, alto: 8.2, lungo: 17 },
];
export const MAX = 60;

class Pezzi {
  constructor() { this.L = []; }
  // p = which part this is: 0 body, 1 and 2 legs, 3 and 4 arms, 5 wings
  add(g, col, p = 0, f = null) {
    g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.attributes.position.count, P = g.attributes.position, c = new Float32Array(n * 3), a = new Float32Array(n).fill(p), q = new THREE.Color(), b = C(col); for (let i = 0; i < n; i++) { q.copy(b); if (f) f(q, P.getX(i), P.getY(i), P.getZ(i)); c.set([q.r, q.g, q.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aP', new THREE.BufferAttribute(a, 1)); this.L.push(g); return this;
  }
  geo() { return mergeGeometries(this.L); }
}
const giro = (P, n = 20) => new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n);
const palla = (r, x, y, z, s = [1, 1, 1], a = 10, b = 8) => new THREE.SphereGeometry(r, a, b).scale(...s).translate(x, y, z);

function faccia(K, y, z, guance = '#e88a5a') {
  for (const s of [-1, 1]) { K.add(palla(0.043, s * 0.066, y, z, [0.9, 1.15, 0.6]), '#fffaf0').add(palla(0.026, s * 0.06, y - 0.002, z + 0.018, [0.9, 1.2, 0.6], 8, 6), '#1c0f0a').add(palla(0.009, s * 0.06 + 0.01, y + 0.016, z + 0.033, [1, 1, 0.5], 5, 4), '#ffffff'); K.add(palla(0.022, s * 0.112, y - 0.055, z - 0.022, [1, 0.6, 0.4], 7, 5), guance); }
  K.add(new THREE.TorusGeometry(0.022, 0.0065, 5, 8, PI).rotateZ(PI).translate(0, y - 0.052, z + 0.013), '#4a1c10');
}
function arti(K, col, scarpe, R = 0.165, y = 0.25) {
  for (const s of [-1, 1]) { const p = s < 0 ? 1 : 2; K.add(new THREE.CylinderGeometry(0.02, 0.018, 0.11, 6).translate(s * 0.062, 0.075, 0), col, p).add(palla(0.042, s * 0.062, 0.028, 0.018, [0.9, 0.68, 1.35], 9, 6), scarpe, p); const q = s < 0 ? 3 : 4; K.add(new THREE.CylinderGeometry(0.0145, 0.0165, 0.13, 6).rotateZ(s * 0.62).translate(s * (R + 0.032), y - 0.03, 0), col, q).add(palla(0.026, s * (R + 0.075), y - 0.08, 0, [1, 1, 1], 7, 5), col, q); }
}
function corpo(tipo) {
  const K = new Pezzi();
  if (tipo === 0) {
    K.add(giro([[0, 0.1], [0.035, 0.103], [0.09, 0.122], [0.138, 0.165], [0.162, 0.23], [0.166, 0.3], [0.155, 0.37], [0.12, 0.42], [0, 0.44]], 22), '#c07a30', 0, (q, x, y, z) => { const a = Math.atan2(x, z); q.lerp(C('#7a3f14'), 0.5 - 0.5 * Math.cos(a) * 0.4 - Math.min(0.5, y * 0.9)); q.multiplyScalar(0.95 + 0.07 * Math.sin(a * 17)); if (y < 0.13) q.lerp(C('#e8c080'), 0.6); });
    // the cup: rows of scales
    K.add(giro([[0.176, 0.345], [0.192, 0.365], [0.188, 0.41], [0.162, 0.455], [0.11, 0.492], [0.05, 0.51], [0, 0.515]], 22), '#6a4524'); K.add(giro([[0.15, 0.352], [0.176, 0.345]], 22), '#3a2412');
    for (let j = 0; j < 5; j++) { const y = 0.372 + j * 0.029, R = [0.19, 0.187, 0.17, 0.142, 0.1][j], n = [18, 18, 16, 13, 9][j]; for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * TAU, g = new THREE.SphereGeometry(0.03, 6, 4).scale(1, 0.82, 0.5).rotateX(-0.35 - j * 0.16).rotateY(a).translate(Math.sin(a) * R, y, Math.cos(a) * R); K.add(g, (i * 7 + j * 3) % 5 < 2 ? '#8a6034' : '#74501f'); } }
    K.add(new THREE.CylinderGeometry(0.014, 0.022, 0.1, 7).rotateZ(0.22).translate(-0.01, 0.555, 0), '#5a3a1c'); { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.05, 0.03, 0.06, 0.1, 0, 0.17); s.bezierCurveTo(-0.06, 0.1, -0.05, 0.03, 0, 0); K.add(new THREE.ShapeGeometry(s, 5).rotateX(-1.1).rotateZ(-0.8).translate(-0.02, 0.6, 0), '#e08a1c').add(new THREE.ShapeGeometry(s, 5).rotateX(-1.1 + PI).rotateZ(-0.8).translate(-0.02, 0.601, 0), '#c86a14'); }
    faccia(K, 0.275, 0.15); arti(K, '#8a5524', '#5a3216');
  } else if (tipo === 1) {
    K.add(giro([[0, 0.1], [0.07, 0.105], [0.14, 0.135], [0.186, 0.2], [0.194, 0.27], [0.172, 0.345], [0.11, 0.41], [0.04, 0.45], [0, 0.462]], 22), '#5e2410', 0, (q, x, y) => { if (y < 0.15) q.set('#d8b080'); else q.lerp(C('#8e3e1a'), Math.max(0, y - 0.2) * 1.6); });
    // it kept half of its husk, as one keeps a helmet
    K.add(giro([[0.2, 0.32], [0.215, 0.345], [0.2, 0.42], [0.15, 0.49], [0.07, 0.53], [0, 0.54]], 20), '#6f9a30'); K.add(giro([[0.165, 0.34], [0.2, 0.32]], 20), '#e8dcb0'); for (let i = 0; i < 74; i++) { const u = (i + 0.5) / 74, f = Math.acos(1 - u * 0.92), a = i * 2.39996, n = new THREE.Vector3(Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a)), g = new THREE.ConeGeometry(0.0125, 0.1, 5).translate(0, 0.045, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)).translate(n.x * 0.2, 0.345 + n.y * 0.185, n.z * 0.2); K.add(g, i % 3 ? '#a8cc4c' : '#86ae38'); }
    faccia(K, 0.255, 0.176, '#e0704a'); arti(K, '#6a2c14', '#33506a', 0.19);
  } else {
    K.add(giro([[0, 0.1], [0.05, 0.105], [0.105, 0.14], [0.138, 0.21], [0.142, 0.29], [0.12, 0.37], [0.07, 0.43], [0, 0.45]], 20), '#b8b83e', 0, (q, x, y, z) => { q.lerp(C('#e8c848'), Math.min(1, y * 1.7)); q.multiplyScalar(0.94 + 0.08 * Math.sin(Math.atan2(x, z) * 9)); });
    K.add(new THREE.CylinderGeometry(0.016, 0.03, 0.12, 7).translate(0, 0.49, 0), '#8a7a2a'); for (const s of [-1, 1]) { const S = new THREE.Shape(); S.moveTo(0, -0.02); S.bezierCurveTo(0.14, -0.08, 0.4, -0.1, 0.5, 0); S.bezierCurveTo(0.46, 0.1, 0.18, 0.07, 0, 0.02); const g = new THREE.ShapeGeometry(S, 9).rotateX(-PI / 2 + 0.22); if (s < 0) g.rotateY(PI); g.translate(0, 0.545, 0); const f = (q, x, y, z) => { const r = Math.hypot(x, z); q.lerp(C('#e07a1c'), Math.min(1, r * 1.5)); q.multiplyScalar(0.9 + 0.16 * Math.sin(Math.atan2(z, x) * 60)); }; K.add(g, '#f0c040', 5, f); const h = g.clone(), ix = h.index; if (ix) { const A = ix.array; for (let i = 0; i < A.length; i += 3) { const t = A[i]; A[i] = A[i + 1]; A[i + 1] = t; } } }
    K.add(new THREE.TorusGeometry(0.112, 0.022, 6, 18).rotateX(PI / 2).translate(0, 0.385, 0), '#c8502a'); for (const s of [-1, 1]) K.add(new THREE.TorusGeometry(0.046, 0.012, 6, 12).translate(s * 0.062, 0.4, 0.115), '#6a4a2a').add(palla(0.036, s * 0.062, 0.4, 0.112, [1, 1, 0.4], 8, 5), '#bfe8f0'); faccia(K, 0.285, 0.128, '#f09a5a'); arti(K, '#8a8a2e', '#a83c2a', 0.14);
  }
  return K.geo();
}

export class Popolo {
  constructor(scene) {
    this.scene = scene; this.M = []; const O = this.O = new THREE.Object3D(); void O;
    for (let k = 0; k < 3; k++) {
      const g = corpo(k), A = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', A); g.setAttribute('iB', B);
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: k === 1 ? 0.3 : 0.5, side: k === 2 ? THREE.DoubleSide : THREE.FrontSide }); m.defines = { NOSNOW: '' };
      const muove = `float ph = iA.x, wk = iA.y, up = iA.z, fl = iA.w; mat3 rR = mat3(1.0); vec3 pv = vec3(0.0); if (aP > 4.5) { float a = ph * 2.4 * fl; rR = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)); } else if (aP > 0.5) { float s = mod(aP, 2.0) * 2.0 - 1.0, a; if (aP < 2.5) { pv = vec3(0.0, 0.13, 0.0); a = s * sin(ph) * 0.95 * wk + fl * 0.6; } else { pv = vec3(0.0, 0.25, 0.0); a = s * sin(ph) * 0.8 * wk * (1.0 - up) - up * 2.7 - fl * 2.4; } rR = mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a)); }`;
      m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aP; attribute vec4 iA; attribute float iB; varying float vB;').replace('#include <beginnormal_vertex>', `${muove}\nvec3 objectNormal = rR * normal; vB = iB;`).replace('#include <begin_vertex>', 'vec3 transformed = rR * (position - pv) + pv; transformed.y += abs(sin(ph)) * wk * 0.045; { float sq = 1.0 + sin(ph * 2.0) * 0.05 * wk; if (aP < 0.5) { transformed.y *= sq; transformed.xz /= sqrt(sq); } }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vB;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (0.07 + vB); { float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += vec3(1.0, 0.75, 0.4) * rim * 0.16; }'); }; m.customProgramCacheKey = () => 'ghiandine' + (k === 2 ? 2 : 0);
      const o = new THREE.InstancedMesh(g, m, MAX); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.count = 0; noSnow(o); scene.add(o); this.M.push({ o, A, B });
    }
  }
  // draws whoever is in the list: a = { k, p, yaw, rx, rz, s, sy, ph, wk, up, fl, b }
  disegna(L) {
    const n = [0, 0, 0], O = this.O; for (const a of L) { if (a.via || a.s < 0.01) continue; const M = this.M[a.k], i = n[a.k]++; if (i >= MAX) continue; O.position.copy(a.p); O.rotation.set(a.rx || 0, a.yaw, a.rz || 0, 'YXZ'); O.scale.set(a.s * (2 - (a.sy ?? 1)) ** 0.5, a.s * (a.sy ?? 1), a.s * (2 - (a.sy ?? 1)) ** 0.5); O.updateMatrix(); M.o.setMatrixAt(i, O.matrix); M.A.setXYZW(i, a.ph, a.wk, a.up, a.fl); M.B.setX(i, a.b || 0); }
    this.M.forEach((M, k) => { M.o.count = Math.min(MAX, n[k]); M.o.instanceMatrix.needsUpdate = M.A.needsUpdate = M.B.needsUpdate = true; });
  }
}
// one of them on its own, larger: for the doorstep in the valley
export function ghiandaSola(k = 0) { const P = new Popolo(new THREE.Group()), M = P.M[k], G = new THREE.Group(); M.o.removeFromParent(); G.add(M.o); const a = { k, p: new THREE.Vector3(), yaw: 0, s: 1, ph: 0, wk: 0, up: 0, fl: 0 }; for (const q of P.M) if (q !== M) { q.o.geometry.dispose(); q.o.material.dispose(); } return { G, a, agg() { const O = P.O; O.position.copy(a.p); O.rotation.set(0, a.yaw, 0); O.scale.setScalar(a.s); O.updateMatrix(); M.o.setMatrixAt(0, O.matrix); M.A.setXYZW(0, a.ph, a.wk, a.up, a.fl); M.o.count = 1; M.o.instanceMatrix.needsUpdate = M.A.needsUpdate = true; } }; }
