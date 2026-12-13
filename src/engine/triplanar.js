import * as THREE from 'three';
import { tex } from './assets.js';

// Object-space triplanar mapping for photographic textures: consistent texel density on any box/cylinder,
// independent of the geometry UVs, and stable when the object moves (doors, push blocks).
export function triplanarMaterial(key, scale, params = {}) {
  const t = tex(key);
  if (!t) return null;
  const { normalStrength = 1, ...rest } = params;
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal || null, roughness: 0.9, metalness: 0, ...rest });
  const nStr = normalStrength;
  normalizeColor(m, t.avg);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTriScale = { value: scale };
    sh.uniforms.uTriN = { value: nStr };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN; varying vec3 vBX; varying vec3 vBY; varying vec3 vBZ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 triPos = position; vec3 triN = normal;
        #ifdef USE_INSTANCING
          triPos = (instanceMatrix * vec4(position, 1.0)).xyz; triN = mat3(instanceMatrix) * normal;
        #endif
        vBX = normalMatrix * vec3(1.0, 0.0, 0.0); vBY = normalMatrix * vec3(0.0, 1.0, 0.0); vBZ = normalMatrix * vec3(0.0, 0.0, 1.0);
        vec3 triScale = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vTP = triPos * triScale; vTN = triN;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vTP; varying vec3 vTN; varying vec3 vBX; varying vec3 vBY; varying vec3 vBZ; uniform float uTriScale; uniform float uTriN;
        vec3 triW() { vec3 b = pow(abs(normalize(vTN)), vec3(6.0)); return b / (b.x + b.y + b.z); }`)
      .replace('#include <map_fragment>', `
        vec3 tw = triW(); vec3 tp = vTP * uTriScale;
        vec4 triC = texture2D(map, tp.zy) * tw.x + texture2D(map, tp.xz) * tw.y + texture2D(map, tp.xy) * tw.z;
        diffuseColor *= triC;`)
      .replace('#include <normal_fragment_maps>', `
        #ifdef USE_NORMALMAP
        {
          vec3 tw2 = triW(); vec3 tp2 = vTP * uTriScale; vec3 N0 = normalize(vTN);
          vec3 nx = texture2D(normalMap, tp2.zy).xyz * 2.0 - 1.0;
          vec3 ny = texture2D(normalMap, tp2.xz).xyz * 2.0 - 1.0;
          vec3 nz = texture2D(normalMap, tp2.xy).xyz * 2.0 - 1.0;
          vec3 objN = N0 + uTriN * (vec3(0.0, nx.y, nx.x * sign(N0.x)) * tw2.x + vec3(ny.x, 0.0, ny.y) * tw2.y + vec3(nz.x * sign(N0.z), nz.y, 0.0) * tw2.z);
          vec3 on = normalize(objN); normal = normalize(vBX * on.x + vBY * on.y + vBZ * on.z) * faceDirection;
        }
        #endif`);
  };
  m.customProgramCacheKey = () => 'tri-' + key + scale + nStr;
  return m;
}

// UV-mapped photographic material (for surfaces with meaningful UVs, like roofs)
export function uvMaterial(key, rx, ry, params = {}) {
  const t = tex(key, rx, ry);
  if (!t) return null;
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal || null, roughness: 0.85, metalness: 0, ...params });
  normalizeColor(m, t.avg);
  return m;
}
// material.color becomes the target average albedo: the photo only contributes detail
function normalizeColor(m, avg) { m.color.r /= Math.max(0.02, avg.x); m.color.g /= Math.max(0.02, avg.y); m.color.b /= Math.max(0.02, avg.z); }
