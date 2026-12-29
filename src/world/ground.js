import * as THREE from 'three';
import { raw } from '../engine/assets.js';
import { ripples } from './wavemap.js';
import { windUniforms } from './vegetation.js';

// The ground of the valley and of the mountains around it. Six materials (meadow, forest floor, path, rock, sand,
// cobbles), each a photograph used only for its relief of light and dark over a colour of our own. Where two meet, the
// one that stands higher at that very point wins, so stones poke out of the earth and grass creeps between them instead
// of fading like fog. Rock has strata and moss, peaks have snow, wet sand is dark and shines, sunlight dances on the bed
// of the river, and the gusts of wind that bend the grass can be seen running over the far meadows.

// gusts of wind that sweep across the meadows: the same function bends the blades of grass and brightens the far fields
export const GUST = `
float gustAt(vec2 p, float t){
  float n = texture2D(uCloudTex, p * 0.0105 - t * vec2(0.021, 0.011)).r;
  float w = sin(dot(p, vec2(0.88, 0.47)) * 0.085 - t * 1.25 + n * 6.0) * 0.5 + 0.5;
  return smoothstep(0.45, 1.0, w) * smoothstep(0.38, 0.62, n);
}`;

export const groundUniforms = {
  uTime: windUniforms.uTime, uWind: windUniforms.uWind, uReach: { value: 60 }, uShadowR: { value: 42 }, uRain: { value: 0 },
};

const LAYERS = { Grass: ['grass'], Forest: ['forest', 'grass'], Dirt: ['dirt'], Rock: ['rock'], Sand: ['sand', 'dirt'], Cobble: ['cobble', 'dirt'] };
const COL = { cForestA: '#4c4527', cForestB: '#3f5a26', cDirt: '#a5835a', cRockA: '#8f8a86', cRockB: '#b39f86', cRockC: '#6a6468', cSand: '#e3cf9f', cMud: '#6f6a4c', cCob: '#9d917c', cSnow: '#eef4fb', cMoss: '#6f8a3a' };

export function groundMaterial(terrain, world) {
  const U = { ...groundUniforms, uMask: { value: terrain.maskTex }, uRip: { value: ripples() }, uWorld: { value: world } };
  for (const [n, keys] of Object.entries(LAYERS)) { const e = keys.map(raw).find(Boolean); U['t' + n] = { value: e.map }; U['a' + n] = { value: e.avg }; if (n !== 'Forest' && n !== 'Sand') U['n' + n] = { value: e.normal || raw('grass').normal }; }
  for (const [k, v] of Object.entries(COL)) U[k] = { value: new THREE.Color(v) };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 splatA; attribute vec2 splatB; varying vec4 vSplA; varying vec2 vSplB; varying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSplA = splatA; vSplB = splatB; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNrm = mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `
varying vec4 vSplA; varying vec2 vSplB; varying vec3 vWPos; varying vec3 vWNrm;
${Object.keys(LAYERS).map((n) => `uniform sampler2D t${n}; uniform vec3 a${n};`).join(' ')}
uniform sampler2D nGrass; uniform sampler2D nDirt; uniform sampler2D nRock; uniform sampler2D nCobble; uniform sampler2D uMask; uniform sampler2D uRip;
uniform float uTime; uniform float uWorld; uniform float uReach; uniform float uShadowR; uniform float uRain; uniform float uWind;
${Object.keys(COL).map((n) => `uniform vec3 ${n};`).join(' ')}
${GUST}
float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }
// textures are read with their footprint given by hand: inside a branch the hardware cannot work it out, and gets it wrong
vec3 gP, gPx, gPy;
vec3 S(sampler2D t, float s, float o){ return textureGrad(t, gP.xz * s + o, gPx.xz * s, gPy.xz * s).rgb; }
vec3 tri(sampler2D t, vec3 an, float s){
  return textureGrad(t, gP.zy * s, gPx.zy * s, gPy.zy * s).rgb * an.x + textureGrad(t, gP.xz * s, gPx.xz * s, gPy.xz * s).rgb * an.y + textureGrad(t, gP.xy * s, gPx.xy * s, gPy.xy * s).rgb * an.z; }
vec3 triN(sampler2D t, vec3 an, float s){
  vec3 x = textureGrad(t, gP.zy * s, gPx.zy * s, gPy.zy * s).xyz * 2.0 - 1.0, y = textureGrad(t, gP.xz * s, gPx.xz * s, gPy.xz * s).xyz * 2.0 - 1.0, z = textureGrad(t, gP.xy * s, gPx.xy * s, gPy.xy * s).xyz * 2.0 - 1.0;
  return vec3(0.0, x.y, x.x) * an.x + vec3(y.x, 0.0, y.y) * an.y + vec3(z.x, z.y, 0.0) * an.z; }
void main() {`)
      .replace('#include <map_fragment>', `
gP = vWPos; gPx = dFdx(vWPos); gPy = dFdy(vWPos);
vec2 wuv = vWPos.xz;
vec3 N0 = normalize(vWNrm), toEye = cameraPosition - vWPos; float vd = length(toEye); toEye /= vd;
float inside = step(max(abs(wuv.x), abs(wuv.y)), uWorld * 0.5 - 0.4);
vec4 mk = mix(vec4(0.0, 0.5, 0.0, 1.0), texture2D(uMask, wuv / uWorld + 0.5), inside);
float m1 = texture2D(uCloudTex, wuv / 97.0).r, m2 = texture2D(uCloudTex, wuv.yx / 31.0 + 0.31).r, m3 = texture2D(uCloudTex, wuv / 9.3 + 0.7).r;
float nearK = 1.0 - smoothstep(80.0, 150.0, vd);
float wF = vSplA.x, wD = vSplA.y, wR = vSplA.z, wS = vSplA.w, wC = vSplB.x;
// the edge of every patch wanders a little, at a finer scale than the grid the weights come from
float wob = (m3 - 0.5) * 0.9 * nearK;
wD = clamp(wD + wob * wD * (1.0 - wD) * 3.0, 0.0, 1.0); wS = clamp(wS + wob * wS * (1.0 - wS) * 2.0, 0.0, 1.0);
float wG = clamp(1.0 - wF - wD - wR - wS - wC, 0.0, 1.0);
vec3 rG = vec3(1.0), rF = rG, rD = rG, rS = rG, rC = rG, rR = rG, dG = vec3(0.0), dF = dG, dD = dG, dS = dG, dC = dG, dR = dG, t3;
if (nearK > 0.0) {
  if (wG > 0.004) { rG = (S(tGrass, 0.47, 0.0) * 0.6 + S(tGrass, 0.137, 0.37) * 0.4) / aGrass; t3 = S(nGrass, 0.47, 0.0) * 2.0 - 1.0; dG = vec3(t3.x, 0.0, t3.y) * 0.6; }
  if (wF > 0.004) { rF = (S(tForest, 0.4, 0.0) * 0.6 + S(tForest, 0.117, 0.37) * 0.4) / aForest; t3 = S(nDirt, 0.4, 0.5) * 2.0 - 1.0; dF = vec3(t3.x, 0.0, t3.y) * 0.5; }
  if (wD > 0.004) { rD = (S(tDirt, 0.36, 0.0) * 0.65 + S(tDirt, 0.105, 0.37) * 0.35) / aDirt; t3 = S(nDirt, 0.36, 0.0) * 2.0 - 1.0; dD = vec3(t3.x, 0.0, t3.y) * 0.95; }
  if (wS > 0.004) { rS = (S(tSand, 0.3, 0.0) * 0.6 + S(tSand, 0.083, 0.37) * 0.4) / aSand; t3 = S(nDirt, 0.17, 0.25) * 2.0 - 1.0; dS = vec3(t3.x, 0.0, t3.y) * 0.22; }
  if (wC > 0.004) { rC = S(tCobble, 0.42, 0.0) / aCobble; t3 = S(nCobble, 0.42, 0.0) * 2.0 - 1.0; dC = vec3(t3.x, 0.0, t3.y) * 1.1; }
}
vec3 cRock = cRockA; float ledge = 0.0;
if (wR > 0.004) {
  vec3 an = pow(abs(N0), vec3(5.0)); an /= an.x + an.y + an.z;
  float farK = smoothstep(30.0, 90.0, vd);
  vec3 big = tri(tRock, an, 0.029) / aRock;
  rR = big; dR = triN(nRock, an, 0.029) * 1.6;
  if (farK < 1.0) { rR = mix(tri(tRock, an, 0.16) / aRock * (0.45 + 0.55 * big), big, farK * 0.75); dR = mix(triN(nRock, an, 0.16) * 1.3 + dR * 0.5, dR, farK); }
  // layers of different stone, tilted and warped, and dark seams between them
  float sy = vWPos.y + wuv.x * 0.06 + (m1 - 0.5) * 16.0 + (m2 - 0.5) * 5.0 + (lum(big) - 1.0) * 2.4;
  float st = sin(sy * 0.55) * 0.5 + 0.5, fine = sin(sy * 2.3 + m2 * 4.0) * 0.5 + 0.5;
  cRock = mix(cRockA, cRockB, smoothstep(0.35, 0.8, st) * 0.75);
  cRock = mix(cRock, cRockC, smoothstep(0.62, 0.95, fine) * 0.4 * (1.0 - an.y));
  ledge = (fine - 0.5) * (1.0 - an.y);
}
// who stands higher wins
float hG = wG * (0.25 + lum(rG)), hF = wF * (0.25 + lum(rF)), hD = wD * (0.3 + lum(rD)), hR = wR * (0.35 + lum(rR)), hS = wS * (0.2 + lum(rS)), hC = wC * (0.15 + lum(rC) * 1.1);
float hm = max(max(max(hG, hF), max(hD, hR)), max(hS, hC)) - mix(1.2, 0.26, nearK);
hG = max(hG - hm, 0.0) * step(0.004, wG); hF = max(hF - hm, 0.0) * step(0.004, wF); hD = max(hD - hm, 0.0) * step(0.004, wD); hR = max(hR - hm, 0.0) * step(0.004, wR); hS = max(hS - hm, 0.0) * step(0.004, wS); hC = max(hC - hm, 0.0) * step(0.004, wC);
if (nearK <= 0.0) { hG = wG; hF = wF; hD = wD; hR = wR; hS = wS; hC = wC; }
float hs = 1.0 / max(hG + hF + hD + hR + hS + hC, 1e-4); hG *= hs; hF *= hs; hD *= hs; hR *= hs; hS *= hs; hC *= hs;
// meadow: dark earth between the blades where they grow, the colour of the blades themselves farther off
float blades = mk.r * (1.0 - smoothstep(uReach * 0.55, uReach * 0.95, vd)), graze = 1.0 - max(dot(toEye, N0), 0.0);
float gust = gustAt(wuv, uTime) * uWind;
vec3 cGrass = vColor * mix(vec3(1.0), mix(vec3(lum(rG)), rG, 0.35), 0.8 * nearK);
cGrass *= mix(mix(0.86, 1.12, graze * graze) * (0.9 + 0.2 * m2), 0.5, blades);
cGrass += vColor * gust * 0.28 * (1.0 - blades) * smoothstep(14.0, 60.0, vd);
cGrass = mix(cGrass, dot(cGrass, vec3(0.3, 0.6, 0.1)) * vec3(1.85, 1.08, 0.34), uSnow.z * (0.45 + 0.45 * smoothstep(0.35, 0.65, texture2D(uCloudTex, wuv / 43.0).r))); cGrass *= mix(vec3(1.0), vec3(0.95, 1.14, 0.8), uSnow.w);
vec3 cFor = mix(cForestA, cForestB, smoothstep(0.4, 0.62, m2)) * rF * mix(1.0, 0.75, blades); cFor = mix(cFor, dot(cFor, vec3(0.3, 0.6, 0.1)) * vec3(2.3, 0.95, 0.25), uSnow.z * 0.7);
vec3 cPath = cDirt * rD * (0.86 + 0.28 * m2);
float wet = smoothstep(0.62, 0.12, vWPos.y + (m3 - 0.5) * 0.25);
vec3 cShore = mix(cSand, cMud, smoothstep(-0.35, -2.2, vWPos.y)) * rS * mix(1.0, 0.52, wet);
vec3 cStone = cCob * rC * (0.88 + 0.24 * m2);
vec3 cCliff = cRock * clamp(rR, 0.25, 1.9);
cCliff = mix(cCliff, cMoss * (0.55 + 0.45 * lum(rR)), smoothstep(0.6, 0.86, N0.y + (lum(rR) - 1.0) * 0.18) * 0.65);
diffuseColor.rgb = cGrass * hG + cFor * hF + cPath * hD + cCliff * hR + cShore * hS + cStone * hC;
{ float ash = 1.0 - smoothstep(24.0, 41.0, length(wuv - vec2(112.0, 104.0)) + (m2 - 0.5) * 16.0); vec3 dk = vec3(lum(diffuseColor.rgb)) * mix(vec3(0.62, 0.54, 0.54), vec3(0.9, 0.74, 0.68), smoothstep(0.4, 0.7, m3)); diffuseColor.rgb = mix(diffuseColor.rgb, dk, ash * 0.85); }
vec3 tilt = dG * hG + dF * hF + dD * hD + dR * hR + dS * hS + dC * hC + vec3(0.0, ledge * 0.5 * hR, 0.0);
float gRough = mix(0.95, 0.42, wet * hS);
// snow on the high ground, not on the steepest rock
float m0 = texture2D(uCloudTex, wuv / 410.0 + 0.2).r, soft = smoothstep(120.0, 500.0, vd);
float snow = smoothstep(80.0, 122.0, vWPos.y + (m0 - 0.5) * 60.0 + (m1 - 0.5) * mix(40.0, 16.0, soft) + (lum(rR) - 1.0) * 10.0 * (1.0 - soft)) * smoothstep(0.4 - 0.08 * soft, 0.62 + 0.1 * soft, N0.y + (tilt.y * 0.25 + (m2 - 0.5) * 0.2) * (1.0 - soft));
diffuseColor.rgb = mix(diffuseColor.rgb, cSnow, snow); gRough = mix(gRough, 0.8, snow); tilt *= 1.0 - 0.7 * snow;
// rain darkens earth and stone and makes them shine
float soak = uRain * (hD * 0.9 + hC + hR * 0.7 + hF * 0.4) * inside;
diffuseColor.rgb *= 1.0 - 0.42 * soak; gRough = mix(gRough, 0.3, soak * smoothstep(0.55, 0.95, N0.y));
// sunlight gathered by the ripples on the bed
if (vWPos.y < 0.0 && nearK > 0.0) {
  vec2 cu = wuv * 0.15, gx = gPx.xz * 0.15, gy = gPy.xz * 0.15; float ct = uTime * 0.032;
  float a1 = textureGrad(uRip, cu + vec2(ct, ct * 0.7), gx, gy).b, a2 = textureGrad(uRip, cu.yx * 1.35 - vec2(ct * 0.8, -ct), gx * 1.35, gy * 1.35).b;
  diffuseColor.rgb *= 0.82 + pow(clamp(1.0 - abs(a1 + a2 - 1.0) * 2.6, 0.0, 1.0), 5.0) * 1.7 * nearK * smoothstep(0.0, -0.35, vWPos.y) * exp(vWPos.y * 0.3);
}
float gShade = mk.a * vSplB.y;
vec3 wNrm = normalize(N0 + (tilt - N0 * dot(tilt, N0)) * 0.95);
`)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(wNrm, 0.0)).xyz);')
      // the shade under crowns and along walls; it stands in for the real shadows where these end
      .replace('#include <aomap_fragment>', `
reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade;
reflectedLight.directDiffuse *= mix(mix(1.0, gShade, 0.3), gShade * gShade, smoothstep(uShadowR * 0.7, uShadowR, vd));`);
  };
  m.customProgramCacheKey = () => 'ground-2';
  return m;
}
