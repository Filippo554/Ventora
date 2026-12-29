// Stylised foliage: leaf-card canopies with spherified normals, alpha-to-coverage edges,
// wind, and back-light translucency. Used for forest trees, bushes and the Great Tree.
import * as THREE from 'three';
import { SEASON } from '../engine/atmos.js';
import { tex } from '../engine/assets.js';
import { mulberry32, Simplex2 } from '../engine/noise.js';
import { windUniforms } from './vegetation.js';

// where the models of the trees give way to their pictures (see woods.js): from, to
export const treeLod = { value: new THREE.Vector2(90, 102) };
export const TREE_LOD = { bassa: [40, 48], media: [60, 70], alta: [92, 104], ultra: [150, 166] };
// light on leaves: it wraps round the crown, and shines through the leaves that stand between the eye and the sun
export const LEAF_LIGHT = `
void RE_Direct_Crown( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction ), back = saturate( - dot( geometryViewDir, directLight.direction ) );
	vec3 c = directLight.color * RECIPROCAL_PI;
	reflectedLight.directDiffuse += c * material.diffuseColor * ( saturate( ( nl + 0.3 ) / 1.3 ) + vec3( 1.25, 1.2, 0.45 ) * uThru * ( 0.16 * saturate( 0.6 - nl ) + 0.95 * back * back * back ) );
	reflectedLight.directDiffuse += c * pow( saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ), 20.0 ) * 0.07 * uThru;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Crown`;

// ---------------------------------------------------------------- textures
const texCache = {};
function canvasTex(c, size) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.size = size;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}
export function leafTexture(kind = 'broad') {
  if (texCache[kind]) return texCache[kind];
  const S = 512; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const r = mulberry32(kind === 'blossom' ? 55 : kind === 'small' ? 21 : 31);
  const leaves = [];
  const n = kind === 'small' ? 220 : 150;
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.62) * S * 0.42;
    leaves.push({ a, d, l: 120 + r() * 135, s: (kind === 'small' ? 0.055 : 0.075) + r() * 0.04, rot: a + (r() - 0.5) * 1.3 });
  }
  leaves.sort((p, q) => p.l - q.l); // darker underneath, brighter leaves on top
  for (const L of leaves) {
    const px = S / 2 + Math.cos(L.a) * L.d, py = S / 2 + Math.sin(L.a) * L.d;
    const len = S * L.s, w = len * (kind === 'blossom' ? 0.8 : 0.46);
    x.save(); x.translate(px, py); x.rotate(L.rot);
    const v = L.l | 0;
    if (kind === 'blossom') {
      // five-petal flower
      x.fillStyle = `rgb(${v},${v * 0.9 | 0},${v * 0.94 | 0})`;
      for (let k = 0; k < 5; k++) { x.rotate(Math.PI * 2 / 5); x.beginPath(); x.ellipse(len * 0.28, 0, len * 0.3, w * 0.22, 0, 0, Math.PI * 2); x.fill(); }
      x.fillStyle = 'rgba(255,230,140,0.9)'; x.beginPath(); x.arc(0, 0, len * 0.09, 0, Math.PI * 2); x.fill();
    } else {
      const grd = x.createLinearGradient(-len / 2, 0, len / 2, 0);
      grd.addColorStop(0, `rgb(${v * 0.82 | 0},${v * 0.9 | 0},${v * 0.78 | 0})`);
      grd.addColorStop(1, `rgb(${Math.min(255, v * 1.05) | 0},${Math.min(255, v * 1.08) | 0},${v * 0.9 | 0})`);
      x.fillStyle = grd;
      x.beginPath(); x.moveTo(-len * 0.5, 0); x.quadraticCurveTo(-len * 0.05, -w, len * 0.5, 0); x.quadraticCurveTo(-len * 0.05, w, -len * 0.5, 0); x.fill();
      x.strokeStyle = 'rgba(30,40,20,0.22)'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(-len * 0.45, 0); x.lineTo(len * 0.42, 0); x.stroke();
    }
    x.restore();
  }
  texCache[kind] = canvasTex(c, S);
  return texCache[kind];
}
export function needleTexture() {
  if (texCache.needle) return texCache.needle;
  const W = 512, H = 256; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const r = mulberry32(77); x.lineCap = 'round';
  const spine = (x0, y0, ang, len, wid, depth) => {
    const steps = Math.floor(len / 3);
    for (let i = 0; i < steps; i++) {
      const t = i / steps; const px = x0 + Math.cos(ang) * len * t, py = y0 + Math.sin(ang) * len * t;
      const env = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.92 + 0.15) * wid * (1 - t * 0.35);
      for (const sgn of [-1, 1]) {
        const na = ang + sgn * (0.95 + r() * 0.35); const nl = env * (0.75 + r() * 0.35);
        const v = 110 + r() * 140 | 0;
        x.strokeStyle = `rgb(${v * 0.85 | 0},${v},${v * 0.86 | 0})`; x.lineWidth = depth ? 2.2 : 2.8;
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(na) * nl, py + Math.sin(na) * nl); x.stroke();
      }
    }
    x.strokeStyle = 'rgb(90,70,50)'; x.lineWidth = depth ? 2 : 3.5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + Math.cos(ang) * len * 0.96, y0 + Math.sin(ang) * len * 0.96); x.stroke();
  };
  // side branchlets first, main spine on top
  for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.12; const sgn = i % 2 ? 1 : -1; spine(10 + t * (W - 30), H / 2, sgn * (0.62 + r() * 0.2), (1 - t) * W * 0.34 + 30, 30 * (1 - t * 0.5), 1); }
  spine(6, H / 2, 0, W - 14, 62, 0);
  texCache.needle = canvasTex(c, W);
  return texCache.needle;
}

// ---------------------------------------------------------------- material
const matCache = {};
// per-instance dithered fade (iFade 0..1): trees that hide Arin or swallow the camera dissolve.
// Meshes without the attribute read 0 and are unaffected; the shadow pass never fades.
const FADE_V = 'attribute float iFade;\nvarying float vFade;\nuniform vec2 uLod;\n';
const FADE_F = `
  if (vFade > 0.002) { float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (ign < vFade) discard; }`;
function addFade(sh, lod) {
  sh.uniforms.uLod = treeLod;
  sh.vertexShader = FADE_V + sh.vertexShader.replace('void main() {', 'void main() {\n  vFade = iFade;' + (lod ? '\n#ifdef USE_INSTANCING\n  vFade = max(vFade, smoothstep(uLod.x, uLod.y, distance(cameraPosition.xz, vec2(instanceMatrix[3][0], instanceMatrix[3][2]))));\n#endif' : ''));
  sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + FADE_F);
}

export function foliageMaterial(map, strength = 1, key = '', { lod = false, thru = 1 } = {}) {
  const k = map.uuid + strength + key;
  if (matCache[k]) return matCache[k];
  const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide });
  const size = map.userData.size || 512;
  if (key !== 'great') m.defines = { NOLITTER: '' };
  // which tree this is: where it stands; ivy goes red all together, what rides on the back of somebody keeps one colour
  const one = key === 'edera' ? '0.74' : key === 'zefira' ? '0.2' : '0.12', ever = thru === 0.45 ? '1.0' : key === 'fern' ? '-0.01' : '0.0', // ferns never blossom
     season = key !== 'great';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = windUniforms.uTime; sh.uniforms.uWind = windUniforms.uWind;
    sh.vertexShader = 'uniform float uTime; uniform float uWind; varying float vTree;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 ip = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      #endif
      vTree = ${one};
      #ifdef USE_INSTANCING
        vTree = fract(ip.x * 1.31 + ip.z * 2.17);
      #endif
      float hk = max(position.y - 0.8, 0.0);
      float ph = ip.x * 0.11 + ip.z * 0.07;
      float gust = 0.65 + 0.35 * sin(uTime * 0.33 + ph * 0.25);
      float S = ${strength.toFixed(2)} * uWind * gust;
      transformed.x += sin(uTime * 1.15 + ph) * 0.028 * hk * S;
      transformed.z += cos(uTime * 0.87 + ph * 1.3) * 0.02 * hk * S;
      float fl = sin(uTime * 4.6 + position.x * 2.7 + position.z * 2.1 + position.y * 3.3 + ph);
      transformed += normal * fl * 0.045 * S;
      transformed.y += fl * 0.018 * S;
    `);
    sh.fragmentShader = `const float uThru = ${thru.toFixed(2)}; varying float vTree;\n` + sh.fragmentShader
      .replace('#include <lights_lambert_pars_fragment>', '#include <lights_lambert_pars_fragment>\n' + LEAF_LIGHT + (season ? SEASON : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>' + (season ? `\n diffuseColor.rgb = seasonLeaf(diffuseColor.rgb, vTree, ${ever});` : ''))
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <alphatest_fragment>', `
        float lodA = log2(max(max(fwidth(vMapUv.x), fwidth(vMapUv.y)) * ${size}.0, 1e-4));
        diffuseColor.a = clamp(diffuseColor.a * (1.0 + max(lodA, 0.0) * 0.32), 0.0, 1.0);
        diffuseColor.a *= smoothstep(1.1, 3.4, length(vViewPosition));
        #include <alphatest_fragment>`);
    addFade(sh, lod);
  };
  m.customProgramCacheKey = () => 'foglia' + strength + '|' + size + '|' + thru + lod + one + ever + season;
  matCache[k] = m;
  return m;
}
export function barkMaterial(lod = false) {
  const id = lod ? 'barkLod' : 'bark'; if (matCache[id]) return matCache[id];
  const m = matCache[id] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  const bt = tex('bark');
  if (bt) {
    m.map = bt.map; m.normalMap = bt.normal; m.normalScale.set(1.2, 1.2);
    // keep the painted bark colours: texture only adds photographic detail (divided by its average)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uBarkAvg = { value: bt.avg };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBarkAvg;')
        .replace('#include <map_fragment>', 'vec4 barkT = texture2D(map, vMapUv); diffuseColor.rgb *= clamp(barkT.rgb / uBarkAvg, 0.25, 2.2);');
      addFade(sh, lod);
    };
    m.customProgramCacheKey = () => 'bark-photo-fade' + lod;
  } else { m.onBeforeCompile = (sh) => addFade(sh, lod); m.customProgramCacheKey = () => 'bark-fade' + lod; }
  return m;
}

// ---------------------------------------------------------------- geometry builder
export class Builder {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  vert(v, n, uv, col) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.u.push(uv[0], uv[1]); this.c.push(col.r, col.g, col.b); return this.count - 1; }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); g.computeBoundingSphere();
    return g;
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// tapered tube along a polyline of points; radii per point. Colour fn(t, angle) -> Color
export function tube(B, pts, radii, radial, colFn, closeTop = true) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = Math.max(3, (pts.length - 1) * 3);
  const frames = curve.computeFrenetFrames(segs, false);
  const base = B.count;
  const uRep = Math.max(1, Math.round((Math.PI * 2 * radii[0]) / 0.7)), vLen = curve.getLength() / 0.7;
  for (let s = 0; s <= segs; s++) {
    const t = s / segs; const c = curve.getPointAt(t);
    const fi = t * (radii.length - 1); const i0 = Math.floor(fi), i1 = Math.min(radii.length - 1, i0 + 1);
    const rad = radii[i0] + (radii[i1] - radii[i0]) * (fi - i0);
    const N = frames.normals[s], Bn = frames.binormals[s];
    for (let k = 0; k <= radial; k++) {
      const a = (k / radial) * Math.PI * 2; const ca = Math.cos(a), sa = Math.sin(a);
      const nrm = V(N.x * ca + Bn.x * sa, N.y * ca + Bn.y * sa, N.z * ca + Bn.z * sa);
      const wob = 1 + Math.sin(a * 3 + t * 9) * 0.06;
      B.vert(c.clone().addScaledVector(nrm, rad * wob), nrm, [(k / radial) * uRep, t * vLen], colFn(t, a));
    }
  }
  for (let s = 0; s < segs; s++) for (let k = 0; k < radial; k++) {
    const a = base + s * (radial + 1) + k, b = a + radial + 1;
    B.i.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return curve;
}
// a single leaf card: centre, size, random orientation; normals blended toward canopy volume
export function card(B, c, size, rnd, volC, clusterC, col, opts = {}) {
  let nrm;
  if (opts.normal) nrm = opts.normal.clone();
  else { const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u); nrm = V(s * Math.cos(th), u, s * Math.sin(th)); }
  const tmp = Math.abs(nrm.y) < 0.95 ? V(0, 1, 0) : V(1, 0, 0);
  const t1 = tmp.clone().cross(nrm).normalize(); const t2 = nrm.clone().cross(t1).normalize();
  const rot = rnd() * Math.PI * 2; const cr = Math.cos(rot), sr = Math.sin(rot);
  const ax = t1.clone().multiplyScalar(cr).addScaledVector(t2, sr), ay = t1.clone().multiplyScalar(-sr).addScaledVector(t2, cr);
  const h = size / 2; const base = B.count;
  const corners = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
  for (const [sx, sy, u, v] of corners) {
    const p = c.clone().addScaledVector(ax, sx * h).addScaledVector(ay, sy * h);
    const n = p.clone().sub(clusterC).normalize().multiplyScalar(0.55).add(p.clone().sub(volC).normalize().multiplyScalar(0.45)).add(V(0, 0.18, 0)).normalize();
    B.vert(p, n, [u, v], typeof col === 'function' ? col(p) : col);
  }
  B.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
// canopy of clusters: [{c:Vector3, r}] ; returns nothing, fills builder
export function canopy(B, clusters, volC, volR, rnd, palette, opts = {}) {
  const dark = new THREE.Color(palette[0]), light = new THREE.Color(palette[1]), warm = palette[2] ? new THREE.Color(palette[2]) : null;
  const sun = V(0.35, 0.85, 0.4).normalize();
  const colFn = (p) => {
    const d = p.clone().sub(volC); const dl = d.length() / volR;
    const expo = d.normalize().dot(sun) * 0.5 + 0.5;
    const ao = Math.min(1, 0.58 + dl * 0.5);
    const C = dark.clone().lerp(light, Math.min(1, expo * 0.85 + dl * 0.25));
    if (warm) C.lerp(warm, Math.max(0, expo - 0.65) * 0.6);
    return C.multiplyScalar(ao * (0.9 + rnd() * 0.2));
  };
  for (const cl of clusters) {
    const n = opts.cardsPer || Math.round(6 + cl.r * 6);
    for (let k = 0; k < n; k++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u); const rr = Math.cbrt(rnd()) * cl.r * 0.78;
      const p = cl.c.clone().add(V(s * Math.cos(th) * rr, u * rr * (opts.flat || 0.8), s * Math.sin(th) * rr));
      card(B, p, (opts.size || 1.7) * (0.8 + rnd() * 0.45) * (cl.r / 1.3) ** 0.5, rnd, volC, cl.c, colFn);
    }
  }
}

// ---------------------------------------------------------------- tree species
const bark = (c0, c1, noise, seed) => { const A = new THREE.Color(c0), Bc = new THREE.Color(c1), s = new Simplex2(seed); return (t, a) => A.clone().lerp(Bc, Math.min(1, t * 1.3)).multiplyScalar(0.85 + s.noise(t * 9, a * 1.6) * noise); };

function broadleaf(seed) {
  const rnd = mulberry32(seed);
  const h = 3.4 + rnd() * 1.2; const lean = V((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6);
  const T = new Builder(); const F = new Builder();
  const top = V(lean.x, h, lean.z);
  const trunkPts = [V(0, -0.4, 0), V(0, 0.4, 0), V(lean.x * 0.3 + (rnd() - 0.5) * 0.2, h * 0.45, lean.z * 0.3), V(lean.x * 0.8, h * 0.8, lean.z * 0.8), top];
  tube(T, trunkPts, [0.62, 0.36, 0.27, 0.2, 0.14], 10, bark('#4f4033', '#8a7059', 0.3, seed));
  // roots
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + rnd(); tube(T, [V(Math.cos(a) * 0.15, 0.6, Math.sin(a) * 0.15), V(Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55), V(Math.cos(a) * 0.95, -0.25, Math.sin(a) * 0.95)], [0.16, 0.1, 0.04], 5, bark('#4a4a2c', '#5f4f3c', 0.2, seed + i)); }
  const volC = V(lean.x, h + 1.7, lean.z); const volR = 3.2;
  const clusters = [{ c: volC.clone().add(V(0, 1.2, 0)), r: 1.6 }, { c: volC.clone(), r: 1.5 }];
  const nb = 6 + Math.floor(rnd() * 2);
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * Math.PI * 2 + rnd() * 0.6; const d = 1.9 + rnd() * 0.6; const y = (rnd() - 0.45) * 1.6;
    const end = volC.clone().add(V(Math.cos(a) * d, y, Math.sin(a) * d));
    clusters.push({ c: end, r: 1.15 + rnd() * 0.45 });
    // branch from trunk to cluster
    const from = V(lean.x * (0.6 + rnd() * 0.3), h * (0.62 + rnd() * 0.3), lean.z * 0.7);
    const mid = from.clone().lerp(end, 0.5).add(V(0, 0.4, 0));
    tube(T, [from, mid, end.clone().lerp(volC, 0.25)], [0.12, 0.07, 0.03], 5, bark('#6a5542', '#86705a', 0.2, seed + i));
  }
  for (let i = 0; i < 3; i++) { const a = rnd() * 6.28; clusters.push({ c: volC.clone().add(V(Math.cos(a) * 1.2, 1.6 + rnd() * 0.5, Math.sin(a) * 1.2)), r: 1.1 }); }
  canopy(F, clusters, volC, volR, rnd, ['#24461b', '#86b84a', '#c8d468'], { size: 1.75 });
  return { trunk: T.geo(), fol: F.geo(), map: 'broad', h: h + 3.5 };
}
function birch(seed) {
  const rnd = mulberry32(seed);
  const h = 4.8 + rnd() * 1.6; const T = new Builder(), F = new Builder();
  const s = new Simplex2(seed);
  const white = new THREE.Color('#e8e4da'), dark = new THREE.Color('#2a2622');
  const birchCol = (t, a) => { const n = s.noise(t * 22, a * 1.3); return n > 0.55 ? dark.clone().lerp(white, 0.25) : white.clone().multiplyScalar(0.85 + n * 0.12); };
  const lean = V((rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9);
  tube(T, [V(0, -0.3, 0), V(lean.x * 0.2, h * 0.35, lean.z * 0.2), V(lean.x * 0.6, h * 0.7, lean.z * 0.6), V(lean.x, h + 0.6, lean.z)], [0.2, 0.15, 0.11, 0.05], 8, birchCol);
  const volC = V(lean.x, h - 0.2, lean.z);
  const clusters = [];
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + rnd(); const d = 0.6 + rnd() * 0.9; clusters.push({ c: volC.clone().add(V(Math.cos(a) * d, -1.2 + i * 0.42, Math.sin(a) * d)), r: 0.85 + rnd() * 0.35 }); }
  for (let i = 0; i < 4; i++) { const a = rnd() * 6.28; const from = V(lean.x * 0.7, h * (0.55 + i * 0.1), lean.z * 0.7); tube(T, [from, from.clone().add(V(Math.cos(a) * 0.9, 0.6, Math.sin(a) * 0.9)), from.clone().add(V(Math.cos(a) * 1.4, 1.3, Math.sin(a) * 1.4))], [0.06, 0.035, 0.015], 4, () => white.clone().multiplyScalar(0.8)); }
  canopy(F, clusters, volC, 2.4, rnd, ['#4a7a2a', '#c6dc6a', '#e8e07a'], { size: 1.25, flat: 1.1 });
  return { trunk: T.geo(), fol: F.geo(), map: 'small', h: h + 2 };
}
function pine(seed) {
  const rnd = mulberry32(seed);
  const h = 7 + rnd() * 2.5; const T = new Builder(), F = new Builder();
  tube(T, [V(0, -0.4, 0), V(0, h * 0.5, 0), V(0, h + 0.8, 0)], [0.34, 0.18, 0.03], 8, bark('#4a382c', '#735743', 0.25, seed));
  // dark inner core so the silhouette never looks hollow
  const coreCol = new THREE.Color('#10301c');
  tube(T, [V(0, 2.2, 0), V(0, h * 0.6, 0), V(0, h + 0.4, 0)], [1.1, 0.7, 0.08], 7, () => coreCol.clone());
  const dark = new THREE.Color('#13361f'), light = new THREE.Color('#4f8a4c');
  const levels = 9 + Math.floor(rnd() * 3);
  for (let l = 0; l < levels; l++) {
    const t = l / (levels - 1); const y = 1.7 + t * (h - 1.6);
    const L = 2.7 * Math.pow(1 - t, 0.85) + 0.45; const nb = t > 0.8 ? 4 : 6; const off = rnd() * 6.28;
    for (let b = 0; b < nb; b++) {
      const a = off + (b / nb) * Math.PI * 2 + (rnd() - 0.5) * 0.4; const dir = V(Math.cos(a), 0, Math.sin(a));
      const droop = 0.22 + rnd() * 0.25 + (1 - t) * 0.15;
      const along = V(dir.x * Math.cos(droop), -Math.sin(droop), dir.z * Math.cos(droop));
      const side = V(-dir.z, 0, dir.x);
      for (const roll of [0, 1.15 * (rnd() < 0.5 ? 1 : -1)]) {
        const sideR = side.clone().multiplyScalar(Math.cos(roll)).add(V(0, Math.sin(roll), 0));
        const W = L * 0.36; const p0 = V(0, y, 0); const base = F.count;
        const pts = [[0, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [0, 1, 0, 1]];
        for (const [u, sv, uu, vv] of pts) {
          const p = p0.clone().addScaledVector(along, u * L).addScaledVector(sideR, sv * W);
          const out = V(p.x, 0, p.z); const ol = out.length();
          const n = (ol > 0.01 ? out.multiplyScalar(1 / ol) : dir.clone()).multiplyScalar(0.75).add(V(0, 0.65, 0)).normalize();
          const C = dark.clone().lerp(light, Math.min(1, 0.25 + uu * 0.55 + t * 0.3)).multiplyScalar(0.85 + rnd() * 0.25);
          F.vert(p, n, [uu, vv], C);
        }
        F.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  }
  // spire
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI; const ax = V(Math.cos(a), 0, Math.sin(a)); const base = F.count;
    for (const [u, sv] of [[0, -1], [1, -1], [1, 1], [0, 1]]) {
      const p = V(0, h - 0.4 + u * 1.7, 0).addScaledVector(ax, sv * 0.42 * (1 - u * 0.8));
      F.vert(p, V(ax.z, 0.6, -ax.x).normalize(), [u, (sv + 1) / 2], light.clone().multiplyScalar(0.9));
    }
    F.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { trunk: T.geo(), fol: F.geo(), map: 'needle', h: h + 1.2 };
}
// pine cards use u along the branch: rotate needle texture so u = length
export function mapFor(kind) { return kind === 'needle' ? needleTexture() : leafTexture(kind); }

// ---------------------------------------------------------------- forest
// the nine models: four broad-leaved, three conifers, two birches
let kindsCache = null;
export function treeKinds() { return kindsCache || (kindsCache = [broadleaf(1), broadleaf(2), broadleaf(3), broadleaf(4), pine(4), pine(5), pine(9), birch(6), birch(8)]); }
export function createForest(placements, scene, collision) {
  const kinds = { broad: [], pine: [], birch: [] };
  for (const p of placements) kinds[p.type].push(p);
  const group = new THREE.Group();
  const all = treeKinds(), variants = { broad: all.slice(0, 4), pine: all.slice(4, 7), birch: all.slice(7, 9) };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
  const trunkMat = barkMaterial(true);
  const fade = new TreeFade();
  for (const [kind, list] of Object.entries(kinds)) {
    const vs = variants[kind];
    vs.forEach((v, vi) => {
      const items = list.filter((_, i) => i % vs.length === vi);
      if (!items.length) return;
      const tr = new THREE.InstancedMesh(v.trunk, trunkMat, items.length);
      const fo = new THREE.InstancedMesh(v.fol, foliageMaterial(mapFor(v.map), kind === 'pine' ? 0.6 : 1, 'albero', { lod: true, thru: kind === 'pine' ? 0.45 : 1 }), items.length);
      const fTr = new THREE.InstancedBufferAttribute(new Float32Array(items.length), 1), fFo = new THREE.InstancedBufferAttribute(new Float32Array(items.length), 1);
      fTr.setUsage(THREE.DynamicDrawUsage); fFo.setUsage(THREE.DynamicDrawUsage);
      tr.geometry.setAttribute('iFade', fTr); fo.geometry.setAttribute('iFade', fFo);
      // chunkInstances() splits these meshes later: it moves each record's slot to the chunk's own attribute
      const recs = []; tr.userData.fadeRecs = recs; tr.userData.fadeSlot = 0; fo.userData.fadeRecs = recs; fo.userData.fadeSlot = 1; tr.userData.tree = fo.userData.tree = true;
      if (!v.fol.boundingSphere) v.fol.computeBoundingSphere();
      const bs = v.fol.boundingSphere;
      items.forEach((p, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot); sc.set(p.s, p.s * (0.92 + (p.hs || 0)), p.s); ps.set(p.x, p.y - 0.1, p.z);
        m4.compose(ps, q, sc); tr.setMatrixAt(i, m4); fo.setMatrixAt(i, m4);
        const c = bs.center.clone().applyMatrix4(m4);
        const rec = { x: p.x, z: p.z, y: p.y, cx: c.x, cy: c.y, cz: c.z, r: bs.radius * p.s * 0.82, tr: kind === 'birch' ? 0.3 * p.s : 0.45 * p.s, a: [[fTr, i], [fFo, i]], f: 0, want: 0 };
        fade.add(rec); recs.push(rec);
        col.setRGB(1, 1, 1); if (p.tint) col.set(p.tint);
        fo.setColorAt(i, col);
        if (collision) collision.addCircle(p.x, p.z, (kind === 'birch' ? 0.3 : 0.45) * p.s, p.y - 1, p.y + 6 * p.s, { cam: false, tree: true });
      });
      tr.castShadow = fo.castShadow = true; tr.receiveShadow = fo.receiveShadow = true;
      tr.computeBoundingSphere(); fo.computeBoundingSphere();
      group.add(tr, fo);
    });
  }
  scene.add(group);
  group.userData.fade = fade;
  return group;
}

// Trees between the camera and Arin (or around the camera) dissolve, then return.
class TreeFade {
  constructor() { this.grid = new Map(); this.active = new Set(); }
  key(x, z) { return Math.floor(x / 12) + ',' + Math.floor(z / 12); }
  add(t) { const k = this.key(t.x, t.z); if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(t); }
  // cam, head: {x,y,z}. A tree fades when the camera is inside its crown, or the sight line
  // from the camera to Arin's head and chest passes through its crown or trunk.
  update(cam, head, dt) {
    const near = new Set();
    const x0 = Math.min(cam.x, head.x) - 10, x1 = Math.max(cam.x, head.x) + 10, z0 = Math.min(cam.z, head.z) - 10, z1 = Math.max(cam.z, head.z) + 10;
    for (let gx = Math.floor(x0 / 12); gx <= Math.floor(x1 / 12); gx++) for (let gz = Math.floor(z0 / 12); gz <= Math.floor(z1 / 12); gz++) {
      const l = this.grid.get(gx + ',' + gz); if (l) for (const t of l) near.add(t);
    }
    for (const t of near) {
      let hit = (cam.x - t.cx) ** 2 + (cam.y - t.cy) ** 2 + (cam.z - t.cz) ** 2 < (t.r + 0.6) ** 2;
      if (!hit) hit = segSphere(cam, head, t.cx, t.cy, t.cz, t.r) || segSphere(cam, head, t.cx, t.cy, t.cz, t.r, -0.6);
      if (!hit) hit = segTrunk(cam, head, t);
      t.want = hit ? 1 : 0;
      if (hit) this.active.add(t);
    }
    for (const t of this.active) {
      if (!near.has(t)) t.want = 0;
      const nf = t.want ? Math.min(1, t.f + dt * 3.2) : Math.max(0, t.f - dt * 2.2);
      if (nf !== t.f) { t.f = nf; for (const [a, i] of t.a) { a.array[i] = nf; a.needsUpdate = true; } }
      if (!t.want && t.f === 0) this.active.delete(t);
    }
  }
}
// does the segment a→b (b lowered by dy) cross the sphere?
function segSphere(a, b, cx, cy, cz, r, dy = 0) {
  const bx = b.x, by = b.y + dy, bz = b.z;
  const dx = bx - a.x, dyy = by - a.y, dz = bz - a.z, L2 = dx * dx + dyy * dyy + dz * dz || 1e-6;
  let u = ((cx - a.x) * dx + (cy - a.y) * dyy + (cz - a.z) * dz) / L2; u = Math.max(0, Math.min(0.97, u));
  const px = a.x + dx * u - cx, py = a.y + dyy * u - cy, pz = a.z + dz * u - cz;
  return px * px + py * py + pz * pz < r * r;
}
function segTrunk(a, b, t) {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-6;
  let u = ((t.x - a.x) * dx + (t.z - a.z) * dz) / L2; if (u <= 0 || u >= 0.95) return false;
  const px = a.x + dx * u - t.x, pz = a.z + dz * u - t.z, y = a.y + (b.y - a.y) * u;
  return px * px + pz * pz < (t.tr + 0.25) ** 2 && y > t.y - 0.5 && y < t.cy;
}

// ---------------------------------------------------------------- bush (shared geometry)
let bushCache = null;
export function bushGeometries() { if (!bushCache) bushModel(false); return bushCache; }
export function bushModel(berries) {
  if (!bushCache) {
    const make = (seed) => {
      const rnd = mulberry32(seed); const F = new Builder(); const volC = V(0, 0.5, 0);
      const cl = []; for (let i = 0; i < 4; i++) { const a = i * 1.7 + rnd(); cl.push({ c: V(Math.cos(a) * 0.3, 0.45 + rnd() * 0.25, Math.sin(a) * 0.3), r: 0.5 + rnd() * 0.12 }); }
      canopy(F, cl, volC, 0.95, rnd, ['#2f5a22', '#94c85a', '#cad86a'], { size: 0.85, cardsPer: 9 });
      return F.geo();
    };
    bushCache = [make(3), make(5), make(7)];
  }
  const g = bushCache[Math.floor(Math.random() * bushCache.length)];
  const m = new THREE.Mesh(g, foliageMaterial(leafTexture('small'), 0.4, 'bush'));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------- great tree canopy (withered / blooming)
export function greatCanopy(branchEnds) {
  const rnd = mulberry32(404);
  const volC = V(0, 21, 0);
  const clusters = [{ c: V(0, 24, 0), r: 4.2 }, { c: V(0, 20.5, 0), r: 4 }];
  for (const e of branchEnds) { clusters.push({ c: e.clone().add(V(0, 1, 0)), r: 3.4 + rnd() * 0.8 }); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; const d = 6 + rnd() * 3; clusters.push({ c: V(Math.cos(a) * d, 18.5 + rnd() * 5, Math.sin(a) * d), r: 2.6 + rnd() * 0.8 }); }
  const build = (palette, size) => { const F = new Builder(); canopy(F, clusters, volC, 11, mulberry32(404), palette, { size, cardsPer: 30 }); return F.geo(); };
  const withered = new THREE.Mesh(build(['#4a4030', '#a8986a', '#c0a870'], 3.4), foliageMaterial(leafTexture('broad'), 0.35, 'great'));
  const bloom = new THREE.Mesh(build(['#c25a88', '#ffd2e4', '#fff0f4'], 3.0), foliageMaterial(leafTexture('blossom'), 0.35, 'great'));
  for (const m of [withered, bloom]) { m.castShadow = true; m.receiveShadow = true; }
  bloom.visible = false;
  return { withered, bloom };
}
