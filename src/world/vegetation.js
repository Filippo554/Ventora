import * as THREE from 'three';
import { raw } from '../engine/assets.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, Simplex2 } from '../engine/noise.js';

export const ni = (g) => (g.index ? g.toNonIndexed() : g);
export const windUniforms = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() }, uWind: { value: 1 } };

// ---------------------------------------------------------------- GRASS (toroidal patch around the player)
export function createGrass(terrain, opts = {}) {
  const patch = opts.patch || 84;
  const spacing = opts.spacing || 0.26;
  const n = Math.floor(patch / spacing);
  const rnd = mulberry32(99);
  // blade geometry: 3 segments + tip, x in [-0.5,0.5], y in [0,1]
  const segs = 3;
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const y = i / (segs + 0.6); const w = 1 - y * 0.85;
    pos.push(-0.5 * w, y, 0, 0.5 * w, y, 0);
  }
  pos.push(0, 1, 0);
  for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  idx.push(segs * 2, segs * 2 + 1, segs * 2 + 2);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx);
  const count = n * n;
  const off = new Float32Array(count * 2), rr = new Float32Array(count * 4);
  let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    off[k * 2] = (i + rnd()) * spacing - patch / 2;
    off[k * 2 + 1] = (j + rnd()) * spacing - patch / 2;
    rr[k * 4] = rnd(); rr[k * 4 + 1] = rnd(); rr[k * 4 + 2] = rnd(); rr[k * 4 + 3] = rnd();
    k++;
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2));
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rr, 4));
  g.instanceCount = count;
  const uniforms = {
    uCenter: { value: new THREE.Vector3() }, uPatch: { value: patch }, uWorld: { value: opts.world },
    uHeight: { value: terrain.heightTex }, uMask: { value: terrain.maskTex },
    uBase: { value: new THREE.Color('#2c5a1c') }, uTip: { value: new THREE.Color('#a6d05e') }, uTip2: { value: new THREE.Color('#d6cf72') },
    uScale: { value: opts.scale || 1 }, uHN: { value: terrain.N },
  };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, windUniforms);
    sh.vertexShader = `
      attribute vec2 aOff; attribute vec4 aRnd;
      uniform vec3 uCenter; uniform float uPatch; uniform float uWorld; uniform sampler2D uHeight; uniform sampler2D uMask; uniform float uHN;
      uniform float uTime; uniform vec3 uPlayer; uniform float uWind; uniform vec3 uBase; uniform vec3 uTip; uniform vec3 uTip2; uniform float uScale;
      varying vec3 vGrassCol;
      float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), f.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), f.x), f.y); }
    ` + sh.vertexShader.replace('#include <begin_vertex>', `
      vec2 wp = aOff + uPatch * floor((uCenter.xz - aOff) / uPatch + 0.5);
      vec2 rel = wp - uCenter.xz;
      vec2 tuv = (wp + uWorld*0.5) / uWorld;
      vec2 huv = (tuv * (uHN - 1.0) + 0.5) / uHN;
      float gy = texture2D(uHeight, huv).r;
      vec4 mk = texture2D(uMask, tuv);
      float dens = mk.r;
      float alive = step(aRnd.x, dens) * step(0.15, gy);
      float fade = 1.0 - smoothstep(uPatch*0.32, uPatch*0.5, length(rel));
      float h = (0.24 + aRnd.y*0.36) * (0.55 + dens*0.5) * fade * alive * uScale;
      float wdt = 0.09 + aRnd.w*0.05;
      float ang = aRnd.z * 6.2831;
      float t = position.y;
      vec3 p = vec3(position.x * wdt, 0.0, 0.0);
      p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
      // wind
      float w = sin(uTime*1.8 + wp.x*0.18 + wp.y*0.11) * 0.5 + sin(uTime*3.1 + wp.x*0.5 + aRnd.y*6.0)*0.18;
      // travelling gusts: bands of wind sweep across the meadow
      float gw = dot(wp, vec2(0.88, 0.47));
      float gust = smoothstep(0.55, 1.0, sin(gw * 0.075 - uTime * 1.35) * 0.5 + 0.5) * (0.6 + 0.4 * gNoise(wp * 0.03 + uTime * 0.05));
      vec2 bend = vec2(0.55, 0.3) * (w + 0.35 + gust * 1.3) * uWind * 0.45;
      // player push
      vec2 dp = wp - uPlayer.xz; float dl = length(dp);
      float push = (1.0 - smoothstep(0.2, 1.1, dl)) * step(abs(uPlayer.y - gy), 1.5);
      bend += normalize(dp + 0.0001) * push * 0.9;
      float hh = h * (1.0 - push*0.45);
      vec3 transformed = vec3(wp.x + p.x, gy, wp.y + p.z);
      transformed.xz += bend * t * t * hh;
      transformed.y += t * hh * (1.0 - 0.25*dot(bend,bend));
      vec3 tipc = mix(uTip, uTip2, smoothstep(0.55, 1.0, mk.g) * 0.7 + aRnd.w*0.2);
      // large soft colour patches: lush, fresh and sun-dried areas
      float pn = gNoise(wp * 0.055) * 0.65 + gNoise(wp * 0.19 + 7.3) * 0.35;
      vec3 lush = vec3(0.62, 0.88, 0.55), dry = vec3(1.18, 1.06, 0.62);
      vec3 patchTint = mix(lush, vec3(1.0), smoothstep(0.25, 0.5, pn));
      patchTint = mix(patchTint, dry, smoothstep(0.62, 0.86, pn) * 0.8);
      tipc *= patchTint;
      vec3 basec = uBase * mix(vec3(0.85), patchTint, 0.5);
      vGrassCol = mix(basec, tipc, t) * (0.85 + aRnd.y*0.3);
      // gust sheen: tips catch the light as the wind leans them over
      vGrassCol += vec3(0.16, 0.17, 0.08) * gust * t * t * uWind;
    `).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0,1.0,0.0);');
    sh.fragmentShader = 'varying vec3 vGrassCol;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vGrassCol;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.update = (center) => { uniforms.uCenter.value.copy(center); };
  return mesh;
}

// ---------------------------------------------------------------- FLOWERS (also toroidal)
export function createFlowers(terrain, opts = {}) {
  const patch = opts.patch || 70, spacing = opts.spacing || 0.9;
  const n = Math.floor(patch / spacing); const rnd = mulberry32(7);
  // flower: stem + 5 petals as a flat star + centre
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.012, 0.015, 0.3, 3); stem.translate(0, 0.15, 0);
  setCol(stem, [0.25, 0.5, 0.18]); parts.push(stem);
  for (let i = 0; i < 5; i++) {
    const p = new THREE.CircleGeometry(0.06, 5); p.scale(1, 0.55, 1); p.translate(0.06, 0, 0); p.rotateX(-Math.PI / 2 + 0.25); p.rotateY((i / 5) * Math.PI * 2); p.translate(0, 0.3, 0);
    setCol(p, [1, 1, 1]); parts.push(p);
  }
  const c = new THREE.SphereGeometry(0.03, 5, 4); c.translate(0, 0.31, 0); setCol(c, [1, 0.85, 0.3]); parts.push(c);
  const base = mergeGeometries(parts.map(ni));
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', base.getAttribute('position')); g.setAttribute('normal', base.getAttribute('normal')); g.setAttribute('color', base.getAttribute('color'));
  const count = n * n; const off = new Float32Array(count * 2), rr = new Float32Array(count * 4);
  for (let k = 0, j = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
    off[k * 2] = (i + rnd()) * spacing - patch / 2; off[k * 2 + 1] = (j + rnd()) * spacing - patch / 2;
    rr[k * 4] = rnd(); rr[k * 4 + 1] = rnd(); rr[k * 4 + 2] = rnd(); rr[k * 4 + 3] = rnd();
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2));
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rr, 4));
  g.instanceCount = count;
  const uniforms = { uCenter: { value: new THREE.Vector3() }, uPatch: { value: patch }, uWorld: { value: opts.world }, uHeight: { value: terrain.heightTex }, uMask: { value: terrain.maskTex }, uHN: { value: terrain.N } };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, windUniforms);
    sh.vertexShader = `attribute vec2 aOff; attribute vec4 aRnd; uniform vec3 uCenter; uniform float uPatch; uniform float uWorld; uniform sampler2D uHeight; uniform sampler2D uMask; uniform float uHN; uniform float uTime; uniform vec3 uPlayer; varying vec3 vPetal;\n` +
      sh.vertexShader.replace('#include <begin_vertex>', `
      vec2 wp = aOff + uPatch * floor((uCenter.xz - aOff) / uPatch + 0.5);
      vec2 tuv = (wp + uWorld*0.5) / uWorld;
      float gy = texture2D(uHeight, (tuv * (uHN - 1.0) + 0.5) / uHN).r; vec4 mk = texture2D(uMask, tuv);
      float alive = step(aRnd.x * 1.3, mk.b) * step(0.2, gy);
      float fade = 1.0 - smoothstep(uPatch*0.35, uPatch*0.5, length(wp - uCenter.xz));
      float s = (0.8 + aRnd.y*0.7) * alive * fade;
      float ang = aRnd.z*6.2831;
      vec3 p = position * s;
      p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
      float w = sin(uTime*1.8 + wp.x*0.18 + wp.y*0.11)*0.06;
      p.x += w * position.y * 3.0;
      vec2 dp = wp - uPlayer.xz; float push = 1.0 - smoothstep(0.2, 0.9, length(dp));
      p.xz += normalize(dp + 0.0001) * push * position.y * 1.5;
      vec3 transformed = vec3(wp.x, gy, wp.y) + p;
      int ci = int(floor(aRnd.w * 5.0));
      vPetal = ci == 0 ? vec3(1.0,1.0,0.95) : ci == 1 ? vec3(1.0,0.85,0.2) : ci == 2 ? vec3(0.95,0.5,0.7) : ci == 3 ? vec3(0.6,0.5,1.0) : vec3(0.45,0.7,1.0);
    `);
    sh.fragmentShader = 'varying vec3 vPetal;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.r > 0.9 && vColor.b > 0.9 ? vPetal : vColor;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.receiveShadow = true;
  mesh.update = (center) => uniforms.uCenter.value.copy(center);
  return mesh;
}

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

// ---------------------------------------------------------------- TREE GEOMETRIES
function trunkGeo(h, r0, r1, seed, bend = 0.3) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 8, 5); g.translate(0, h / 2, 0);
  const p = g.getAttribute('position'); const s = new Simplex2(seed);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + Math.sin(y * 0.8 + seed) * bend * (y / h));
    p.setZ(i, p.getZ(i) + Math.cos(y * 0.6 + seed) * bend * 0.6 * (y / h));
    // root flare
    const f = 1 + Math.max(0, 0.5 - y) * 1.2;
    p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}
function broadleafGeo(seed) {
  const r = mulberry32(seed);
  const h = 3.2 + r() * 1.2;
  const trunk = gradCol(trunkGeo(h + 0.8, 0.32, 0.18, seed), '#4a3426', '#6a4b34', 0, h, 0.15, seed);
  const leaves = [];
  const n = 6 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r(); const d = i === 0 ? 0 : 1.1 + r() * 0.6;
    const b = blob(1.3 + r() * 0.6, 1, seed + i * 7);
    b.translate(Math.cos(a) * d, h + 0.6 + r() * 1.3 + (i === 0 ? 1 : 0), Math.sin(a) * d);
    leaves.push(b);
  }
  const top = blob(1.4, 1, seed + 99); top.translate(0, h + 2.4, 0); leaves.push(top);
  const fol = gradCol(mergeGeometries(leaves.map(ni)), '#3f6e2c', '#9ccb5a', h - 0.5, h + 3.6, 0.25, seed);
  return { trunk, fol, h };
}
function pineGeo(seed) {
  const r = mulberry32(seed);
  const h = 5 + r() * 3;
  const trunk = gradCol(trunkGeo(h, 0.3, 0.12, seed, 0.08), '#3f2c22', '#5a3e2c', 0, h, 0.15, seed);
  const tiers = [];
  const n = 4;
  for (let i = 0; i < n; i++) {
    const t = i / n; const rad = 2.2 * (1 - t * 0.7); const ch = 2.2 - t * 0.5;
    const c = new THREE.ConeGeometry(rad, ch, 9, 2);
    const p = c.getAttribute('position'); const s = new Simplex2(seed + i);
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < ch / 2 - 0.01) { const f = 1 + s.noise(p.getX(k), p.getZ(k)) * 0.15; p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); p.setY(k, y - (Math.abs(Math.sin(Math.atan2(p.getZ(k), p.getX(k)) * 4.5)) * 0.25)); } }
    c.computeVertexNormals();
    c.translate(0, 1.6 + t * (h - 1.2) + ch / 2, 0);
    tiers.push(c);
  }
  const fol = gradCol(mergeGeometries(tiers.map(ni)), '#1f4a2c', '#4f8a4a', 1.5, h + 2, 0.2, seed);
  return { trunk, fol, h };
}
function birchGeo(seed) {
  const r = mulberry32(seed);
  const h = 4.5 + r() * 1.5;
  const trunk = gradCol(trunkGeo(h, 0.16, 0.09, seed, 0.25), '#d8d4c8', '#efece2', 0, h, 0.3, seed);
  const leaves = [];
  for (let i = 0; i < 5; i++) {
    const b = blob(0.8 + r() * 0.4, 1, seed + i * 5, 1.2);
    b.translate((r() - 0.5) * 1.4, h - 0.5 + i * 0.5, (r() - 0.5) * 1.4); leaves.push(b);
  }
  const fol = gradCol(mergeGeometries(leaves.map(ni)), '#6a9a3a', '#c4de6a', h - 1.5, h + 2.5, 0.25, seed);
  return { trunk, fol, h };
}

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

// placements: [{x,y,z,s,rot,type, tint}]
export function createForest(placements, scene, collision) {
  const kinds = { broad: [], pine: [], birch: [] };
  for (const p of placements) kinds[p.type].push(p);
  const trunkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const folMat = windMaterial({ vertexColors: true, roughness: 0.85 });
  const group = new THREE.Group();
  const variants = { broad: [broadleafGeo(1), broadleafGeo(2), broadleafGeo(3)], pine: [pineGeo(4), pineGeo(5)], birch: [birchGeo(6), birchGeo(8)] };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
  for (const [kind, list] of Object.entries(kinds)) {
    const vs = variants[kind];
    vs.forEach((v, vi) => {
      const items = list.filter((_, i) => i % vs.length === vi);
      if (!items.length) return;
      const tr = new THREE.InstancedMesh(v.trunk, trunkMat, items.length);
      const fo = new THREE.InstancedMesh(v.fol, folMat, items.length);
      items.forEach((p, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot); sc.set(p.s, p.s * (0.9 + (p.hs || 0)), p.s); ps.set(p.x, p.y - 0.15, p.z);
        m4.compose(ps, q, sc); tr.setMatrixAt(i, m4); fo.setMatrixAt(i, m4);
        col.setRGB(1, 1, 1);
        if (p.tint) col.set(p.tint);
        fo.setColorAt(i, col);
        if (collision) collision.addCircle(p.x, p.z, 0.45 * p.s, p.y - 1, p.y + 6 * p.s, { cam: false, tree: true });
      });
      tr.castShadow = fo.castShadow = true; tr.receiveShadow = fo.receiveShadow = true;
      tr.computeBoundingSphere(); fo.computeBoundingSphere();
      group.add(tr, fo);
    });
  }
  scene.add(group);
  return group;
}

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
