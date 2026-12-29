import * as THREE from 'three';
import { mulberry32, smoothstep } from '../engine/noise.js';
import { windUniforms } from './vegetation.js';
import { SEASON } from '../engine/atmos.js';
import { treeLod, LEAF_LIGHT, treeKinds, mapFor } from './trees.js';
import { terrainHeight, slopeAt, woodland } from './terrain.js';

// Trees far away. Every kind of tree is photographed once at the start, colour and relief, from the very models that
// stand near the player; from a certain distance on, those pictures take their place, two triangles each and lit by the
// same sun, dissolving one into the other. The same pictures clothe the mountains all around with thousands of trees.
const COLS = 4, ROWS = 3;

const bakeVert = 'attribute vec3 color; varying vec3 vC; varying vec3 vN; varying vec2 vU; void main(){ vC = color; vN = normal; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
function bakeMaterial(map, leaf, avg, relief) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map || null }, uAvg: { value: avg || new THREE.Vector3(1, 1, 1) } }, side: THREE.DoubleSide, vertexShader: bakeVert,
    fragmentShader: `uniform sampler2D map; uniform vec3 uAvg; varying vec3 vC; varying vec3 vN; varying vec2 vU;
void main(){ vec4 t = ${map ? 'texture2D(map, vU)' : 'vec4(1.0)'};
  ${leaf ? 'if (t.a < 0.45) discard;' : 't.rgb = clamp(t.rgb / uAvg, 0.25, 2.2);'}
  gl_FragColor = vec4(${relief ? 'normalize(vN) * 0.5 + 0.5' : 'sqrt(t.rgb * vC)'}, 1.0); }`,
  });
}
function bakeAtlas(renderer, bark, cell) {
  const kinds = treeKinds(), make = () => { const t = new THREE.WebGLRenderTarget(cell * COLS, cell * ROWS, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); t.texture.anisotropy = 4; t.scissorTest = true; return t; };
  const col = make(), rel = make(), dims = [], cam = new THREE.OrthographicCamera(), scene = new THREE.Scene(), box = new THREE.Box3(), b2 = new THREE.Box3();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3() } }, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 0.0); }' }));
  back.position.z = -50; back.renderOrder = -1; back.frustumCulled = false; scene.add(back);
  const keep = { rt: renderer.getRenderTarget(), auto: renderer.autoClear }; renderer.autoClear = true;
  const flat = { broad: [0.36, 0.5, 0.26], small: [0.48, 0.6, 0.3], needle: [0.24, 0.4, 0.26] };
  kinds.forEach((v, i) => {
    box.setFromBufferAttribute(v.fol.attributes.position).union(b2.setFromBufferAttribute(v.trunk.attributes.position));
    const W = Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z) * 1.03, y0 = -0.3, y1 = box.max.y + 0.15, map = mapFor(v.map);
    dims.push(new THREE.Vector4(W * 2, y1 - y0, y0, 0));
    cam.left = -W; cam.right = W; cam.bottom = y0; cam.top = y1; cam.near = 0.1; cam.far = 100; cam.position.set(0, 0, 40); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const x = (i % COLS) * cell, y = Math.floor(i / COLS) * cell;
    for (const [rt, relief] of [[col, false], [rel, true]]) {
      const tr = new THREE.Mesh(v.trunk, bakeMaterial(bark && bark.map, false, bark && new THREE.Vector3(bark.avg.r ?? bark.avg.x, bark.avg.g ?? bark.avg.y, bark.avg.b ?? bark.avg.z), relief)), fo = new THREE.Mesh(v.fol, bakeMaterial(map, true, null, relief));
      back.material.uniforms.c.value.set(...(relief ? [0.5, 0.65, 0.9] : flat[v.map]));
      scene.add(tr, fo); rt.viewport.set(x, y, cell, cell); rt.scissor.set(x, y, cell, cell);
      renderer.setRenderTarget(rt); renderer.render(scene, cam);
      scene.remove(tr, fo); tr.material.dispose(); fo.material.dispose();
    }
  });
  renderer.setRenderTarget(keep.rt); renderer.autoClear = keep.auto; back.geometry.dispose(); back.material.dispose();
  for (const t of [col, rel]) { t.viewport.set(0, 0, t.width, t.height); t.scissorTest = false; }
  return { col, rel, dims };
}

function woodsMaterial(atlas, near) {
  const m = new THREE.MeshLambertMaterial({ alphaTest: 0.5, alphaToCoverage: true, defines: { NOLITTER: '' } });
  const U = { uAtl: { value: atlas.col.texture }, uRel: { value: atlas.rel.texture }, uDim: { value: atlas.dims }, uLod: treeLod, uTime: windUniforms.uTime, uWind: windUniforms.uWind, uThru: { value: 0.45 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = `attribute vec4 iPos; attribute vec4 iVar; attribute vec3 iTint;
uniform vec4 uDim[${atlas.dims.length}]; uniform vec2 uLod; uniform float uTime; uniform float uWind;
varying vec2 vCell; varying vec3 vTint; varying vec3 vR; varying vec3 vF; varying vec3 vWay; varying float vSnow; varying vec2 vTree;
` + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);').replace('#include <begin_vertex>', `
  vec4 dm = uDim[int(iVar.x)]; vec3 toC = cameraPosition - iPos.xyz; float dh = max(length(toC.xz), 1e-3);
  vec3 F = vec3(toC.x, 0.0, toC.z) / dh, R = vec3(F.z, 0.0, -F.x), Up = normalize(vec3(0.0, 1.0, 0.0) - F * clamp(toC.y / dh, -0.6, 0.6) * 0.6);
  float gone = ${near ? 'step(dh, uLod.x)' : '0.0'}, s = iPos.w * (1.0 - gone);
  vec3 transformed = iPos.xyz + (R * position.x * dm.x + Up * (dm.z + position.y * dm.y)) * s;
  transformed.xz += R.xz * sin(uTime * 1.1 + iVar.w) * 0.09 * position.y * position.y * uWind * s;
  vCell = vec2(mod(iVar.x, ${COLS}.0) + 0.5 + position.x * iVar.y * 0.996, floor(iVar.x / ${COLS}.0) + 0.002 + position.y * 0.996) / vec2(${COLS}.0, ${ROWS}.0);
  vTree = vec2(fract(iPos.x * 1.31 + iPos.z * 2.17), step(3.5, iVar.x) * step(iVar.x, 6.5)); vTint = iTint; vR = R * iVar.y; vF = F; vWay = vec3(smoothstep(uLod.x, uLod.y, dh), position.y, 0.0); vSnow = smoothstep(66.0, 100.0, iPos.y + sin(iVar.w * 7.0) * 8.0);`);
    sh.fragmentShader = `uniform sampler2D uAtl; uniform sampler2D uRel; uniform float uThru;
varying vec2 vCell; varying vec3 vTint; varying vec3 vR; varying vec3 vF; varying vec3 vWay; varying float vSnow; varying vec2 vTree;
` + sh.fragmentShader
      .replace('#include <lights_lambert_pars_fragment>', '#include <lights_lambert_pars_fragment>\n' + LEAF_LIGHT + SEASON)
      .replace('#include <map_fragment>', `
  ${near ? 'if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= vWay.x) discard;' : ''}
  vec4 pic = texture2D(uAtl, vCell); vec2 px = fwidth(vCell) * vec2(textureSize(uAtl, 0)); float lv = log2(max(max(px.x, px.y), 1e-4));
  diffuseColor = vec4(pic.rgb * pic.rgb * vTint, clamp(pic.a * (1.0 + max(lv, 0.0) * 0.2), 0.0, 1.0));
  { vec3 lc = pic.rgb * pic.rgb; diffuseColor.rgb = mix(diffuseColor.rgb, seasonLeaf(diffuseColor.rgb, vTree.x, vTree.y), smoothstep(-0.01, 0.025, lc.g - lc.r * 0.92)); }
  vec3 rl = texture2D(uRel, vCell).xyz * 2.0 - 1.0, wn = normalize(vR * rl.x + vec3(0.0, rl.y, 0.0) + vF * rl.z);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.86, 0.93), vSnow * smoothstep(0.0, 0.6, wn.y) * 0.8);`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); vec3 nonPerturbedNormal = normal;')
      // the crown shades its own underside and trunk
      .replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse *= mix(0.3, 0.82, smoothstep(0.1, 0.85, vWay.y)); reflectedLight.indirectDiffuse *= mix(0.6, 1.0, smoothstep(0.1, 0.6, vWay.y));');
  };
  m.customProgramCacheKey = () => 'woods' + near + atlas.dims.length;
  return m;
}
function cards(list, mat) {
  const g = new THREE.InstancedBufferGeometry(), n = list.length, P = new Float32Array(n * 4), V = new Float32Array(n * 4), T = new Float32Array(n * 3), box = new THREE.Box3(), v = new THREE.Vector3();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  list.forEach((t, i) => { P.set([t.x, t.y, t.z, t.s], i * 4); V.set([t.k, t.flip, 0, t.ph], i * 4); T.set([t.c.r, t.c.g, t.c.b], i * 3); box.expandByPoint(v.set(t.x, t.y, t.z)); });
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iVar', new THREE.InstancedBufferAttribute(V, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(T, 3)); g.instanceCount = n;
  box.expandByScalar(16); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; m.userData.noChunk = true; m.name = 'boschi'; return m;
}

// trees = the ones of the valley (as laid out in overworld), bark = the photograph of the bark
export function createWoods(renderer, trees, bark, quality) {
  const low = quality === 'bassa', atlas = bakeAtlas(renderer, bark, low ? 256 : 512), group = new THREE.Group(); group.name = 'boschi';
  const first = { broad: 0, pine: 4, birch: 7 }, many = { broad: 4, pine: 3, birch: 2 }, r = mulberry32(90210), seen = { broad: 0, pine: 0, birch: 0 };
  // the valley's own trees: same kind, size and tint as the model they stand for
  const own = trees.map((t) => ({ x: t.x, y: t.y - 0.1, z: t.z, s: t.s, k: first[t.type] + (seen[t.type]++ % many[t.type]), flip: r() < 0.5 ? -1 : 1, ph: r() * 6.28, c: new THREE.Color(t.tint || '#ffffff') }));
  group.add(cards(own, woodsMaterial(atlas, true)));
  // the woods on the mountains: thick on the lower slopes, conifers higher up, thinning out towards the tree line
  const S = 12, sec = Array.from({ length: S }, () => []), want = low ? 3500 : quality === 'media' ? 6500 : 10000; let n = 0;
  for (let i = 0; i < want * 9 && n < want; i++) {
    const a = r() * Math.PI * 2, d = 172 + Math.pow(r(), 1.45) * 560, x = Math.cos(a) * d, z = Math.sin(a) * d, u = r(), v = r(), w = r(), q = r();
    if (Math.max(Math.abs(x), Math.abs(z)) < 172) continue;
    const h = terrainHeight(x, z); if (h < 3) continue;
    const k = woodland(x, z, h, slopeAt(x, z)); if (u > k) continue;
    const type = v < smoothstep(10, 48, h) * 0.75 + 0.22 ? 'pine' : v < 0.93 ? 'broad' : 'birch';
    const c = new THREE.Color().setHSL(0.27 + (q - 0.5) * 0.1, 0.18, 0.86 + (w - 0.5) * 0.2); if (type === 'broad' && w < 0.05) c.set('#ffc070');
    sec[Math.floor((a / (Math.PI * 2)) * S) % S].push({ x, y: h - 0.4, z, s: (0.95 + w * 0.65) * (1 + smoothstep(220, 620, d) * 0.7), k: first[type] + Math.floor(q * many[type]) % many[type], flip: w < 0.5 ? -1 : 1, ph: q * 6.28, c }); n++;
  }
  const far = woodsMaterial(atlas, false); for (const l of sec) if (l.length) group.add(cards(l, far));
  group.userData = { atlas, count: n };
  return group;
}
