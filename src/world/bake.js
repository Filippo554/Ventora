import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Merge every static mesh under `root` into one mesh per material (keeps root's transform).
// Objects in `keep` (and their subtrees) stay untouched. Multi-material meshes are kept as is.
function norm(geo, tinted) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', g.getAttribute('position'));
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  out.setAttribute('normal', g.getAttribute('normal'));
  out.setAttribute('uv', g.getAttribute('uv') || new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2));
  if (tinted) out.setAttribute('color', g.getAttribute('color') || new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count * 3).fill(1), 3));
  return out;
}
// the same for something that moves: every joint keeps to itself, and what hangs still on it becomes one mesh per material
export function bakeJoints(root, joints) { for (const j of [...joints].reverse()) bakeStatic(j, joints.filter((k) => k !== j), 2); return bakeStatic(root, joints, 2); }
export function bakeStatic(root, keep = [], least = 3) {
  const skip = new Set(); for (const k of keep) k && k.traverse((o) => skip.add(o));
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map(); const victims = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || skip.has(o) || Array.isArray(o.material) || o.userData.keep) return;
    const mat = o.material; const key = mat.uuid + (o.castShadow ? 's' : '');
    const g = norm(o.geometry, mat.vertexColors); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!groups.has(key)) groups.set(key, { mat, geos: [], cast: o.castShadow });
    groups.get(key).geos.push(g); victims.push(o);
  });
  if (victims.length < least) return root;
  for (const v of victims) { v.parent.remove(v); }
  // drop empty groups
  for (let pass = 0; pass < 6; pass++) {
    const empties = []; root.traverse((o) => { if (o !== root && o.type === 'Group' && o.children.length === 0 && !skip.has(o)) empties.push(o); });
    if (!empties.length) break; for (const e of empties) e.parent && e.parent.remove(e);
  }
  for (const { mat, geos, cast } of groups.values()) {
    const merged = mergeGeometries(geos, false); if (!merged) continue;
    merged.computeBoundingSphere();
    const m = new THREE.Mesh(merged, mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix();
    root.add(m);
  }
  return root;
}
