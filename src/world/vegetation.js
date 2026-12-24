import * as THREE from 'three';
import { raw } from '../engine/assets.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, Simplex2 } from '../engine/noise.js';

export const ni = (g) => (g.index ? g.toNonIndexed() : g);
export const windUniforms = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() }, uWind: { value: 1 } };

function setCol(geo, c) {
  const n = geo.getAttribute('position').count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (geo.getAttribute('uv')) geo.deleteAttribute('uv');
  return geo;
}
function gradCol(geo, c0, c1, y0, y1, noise = 0, seed = 1) {
  const p = geo.getAttribute('position'); const a = new Float32Array(p.count * 3); const r = mulberry32(seed);
  const A = new THREE.Color(c0), B = new THREE.Color(c1), C = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = Math.max(0, Math.min(1, (p.getY(i) - y0) / (y1 - y0)));
    C.copy(A).lerp(B, t).multiplyScalar(1 - noise / 2 + r() * noise);
    a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (geo.getAttribute('uv')) geo.deleteAttribute('uv');
  return geo;
}
export { setCol, gradCol };

function blob(r, detail, seed, squash = 0.85) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const s = new Simplex2(seed); const p = g.getAttribute('position'); const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + s.noise(v.x * 1.3 + seed, v.y * 1.3 + v.z) * 0.18;
    v.multiplyScalar(k); v.y *= squash; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
export { blob };

function windMaterial(params, strength = 1) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = windUniforms.uTime; sh.uniforms.uWind = windUniforms.uWind;
    sh.vertexShader = 'uniform float uTime; uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.0);
      #endif
      float hk = max(position.y - 1.5, 0.0);
      float ph = ip.x * 0.11 + ip.z * 0.07;
      transformed.x += sin(uTime * 1.3 + ph) * 0.045 * hk * uWind * ${strength.toFixed(2)};
      transformed.z += cos(uTime * 1.1 + ph * 1.3) * 0.03 * hk * uWind * ${strength.toFixed(2)};
      transformed += normal * sin(uTime*4.0 + position.x*2.0 + position.y*3.0 + ph) * 0.03 * step(2.0, position.y) * ${strength.toFixed(2)};
    `);
  };
  return m;
}
export { windMaterial };

// ---------------------------------------------------------------- ROCKS
export function rockGeo(seed, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const s = new Simplex2(seed); const p = g.getAttribute('position'); const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + s.noise(v.x * 1.5, v.z * 1.5 + v.y) * 0.3 + s.noise(v.x * 4, v.y * 4) * 0.08;
    v.multiplyScalar(k); v.y *= 0.7; if (v.y < -0.2) v.y = -0.2 - (v.y + 0.2) * 0.2;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const ng = ni(g); ng.computeVertexNormals();
  // moss on top
  const pp = ng.getAttribute('position'); const nn = ng.getAttribute('normal'); const a = new Float32Array(pp.count * 3);
  const base = new THREE.Color('#8d8a85'), moss = new THREE.Color('#6b8a3c'), C = new THREE.Color(); const r = mulberry32(seed);
  for (let i = 0; i < pp.count; i += 3) {
    const ny = (nn.getY(i) + nn.getY(i + 1) + nn.getY(i + 2)) / 3;
    C.copy(base).multiplyScalar(0.8 + r() * 0.3).lerp(moss, Math.max(0, ny - 0.55) * 1.6);
    for (let j = 0; j < 3; j++) { a[(i + j) * 3] = C.r; a[(i + j) * 3 + 1] = C.g; a[(i + j) * 3 + 2] = C.b; }
  }
  ng.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return ng;
}
export function createRocks(placements, scene, collision) {
  const geos = [rockGeo(11), rockGeo(12), rockGeo(13)];
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
  const rt = raw('rock');
  if (rt) {
    mat.flatShading = false;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { tRock: { value: rt.map }, nRock: { value: rt.normal }, aRock: { value: rt.avg } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRP; varying vec3 vRN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRP = (instanceMatrix * vec4(position, 1.0)).xyz; vRN = normalize(mat3(instanceMatrix) * normal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vRP; varying vec3 vRN; uniform sampler2D tRock; uniform sampler2D nRock; uniform vec3 aRock;`)
        .replace('#include <map_fragment>', `
        vec3 rw = pow(abs(normalize(vRN)), vec3(4.0)); rw /= rw.x + rw.y + rw.z; vec3 rp = vRP * 0.33;
        vec3 rc = texture2D(tRock, rp.zy).rgb * rw.x + texture2D(tRock, rp.xz).rgb * rw.y + texture2D(tRock, rp.xy).rgb * rw.z;
        diffuseColor.rgb *= clamp(rc / aRock, 0.3, 2.2);`)
        .replace('#include <normal_fragment_maps>', `{
          vec3 rw2 = pow(abs(normalize(vRN)), vec3(4.0)); rw2 /= rw2.x + rw2.y + rw2.z; vec3 rp2 = vRP * 0.33; vec3 N0 = normalize(vRN);
          vec3 nx = texture2D(nRock, rp2.zy).xyz * 2.0 - 1.0, ny = texture2D(nRock, rp2.xz).xyz * 2.0 - 1.0, nz = texture2D(nRock, rp2.xy).xyz * 2.0 - 1.0;
          vec3 wn = N0 + 1.3 * (vec3(0.0, nx.y, nx.x) * rw2.x + vec3(ny.x, 0.0, ny.y) * rw2.y + vec3(nz.x, nz.y, 0.0) * rw2.z);
          // facet the boulder a little so it keeps its chiselled silhouette under lighting
          vec3 fN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          normal = normalize(mix(normalize((viewMatrix * vec4(normalize(wn), 0.0)).xyz), fN, 0.35));
        }`);
    };
    mat.customProgramCacheKey = () => 'rock-photo';
  }
  const group = new THREE.Group();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  geos.forEach((g, gi) => {
    const items = placements.filter((_, i) => i % geos.length === gi);
    if (!items.length) return;
    const im = new THREE.InstancedMesh(g, mat, items.length);
    items.forEach((p, i) => {
      e.set(p.tilt || 0, p.rot, (p.tilt || 0) * 0.5); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(p.s * (p.sx || 1), p.s * (p.sy || 1), p.s * (p.sz || 1)));
      im.setMatrixAt(i, m4);
      if (collision && p.s > 0.5) collision.addCircle(p.x, p.z, p.s * 0.9 * Math.max(p.sx || 1, p.sz || 1), p.y - 2, p.y + p.s * 0.7 * (p.sy || 1), { cam: p.s > 2, rock: true, top: p.s < 1.4 });
    });
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere();
    group.add(im);
  });
  scene.add(group);
  return group;
}
