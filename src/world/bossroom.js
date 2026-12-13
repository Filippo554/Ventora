import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { runeTexture } from '../engine/textures.js';
import { mulberry32 } from '../engine/noise.js';

// Tapered tube along a curve: radius goes from r0 at the start to r1 at the end.
function rootGeo(pts, r0, r1, segs = 24, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const pos = g.getAttribute('position'); const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; curve.getPointAt(t, c); const r = r0 + (r1 - r0) * Math.pow(t, 0.8);
    for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
}

// The Heart of the Temple: giant roots creeping down the walls, glowing veins
// across the floor converging on the guardian's lair, a rune circle under it.
export function dressBossRoom(scene, M, H, room) {
  const [x0, x1, z0, z1] = room; const rnd = mulberry32(77);
  const cx = (x0 + x1) / 2, cz = -18;
  const roots = [], veins = [], pods = [];
  const wallRoot = (wx, wz, nx, nz, big) => {
    const len = 3 + rnd() * 3 * big, lat = (rnd() - 0.5) * 2.5, tx = -nz, tz = nx;
    const p = (a, y, l) => new THREE.Vector3(wx + nx * a + tx * l, y, wz + nz * a + tz * l);
    const pts = [p(-0.2, H + 0.6, 0), p(0.15, H * 0.7, lat * 0.1), p(0.35, H * 0.35, lat * 0.25), p(0.8, 0.6, lat * 0.45), p(1.6 + len * 0.35, 0.18, lat * 0.75), p(1.8 + len, 0.06, lat)];
    const r0 = (0.42 + rnd() * 0.3) * big;
    roots.push(rootGeo(pts, r0, 0.05));
    // two rootlets branching off near the floor
    for (let b = 0; b < 2; b++) {
      const s = b ? 1 : -1, a0 = 0.7 + rnd() * 0.6, l2 = 1.5 + rnd() * 2.5;
      roots.push(rootGeo([p(a0, 0.5, lat * 0.4), p(a0 + 0.8, 0.2, lat * 0.4 + s * 0.9), p(a0 + 0.6 + l2 * 0.6, 0.08, lat * 0.4 + s * (1.4 + l2 * 0.4))], r0 * 0.4, 0.03, 10, 6));
    }
    // glowing pods clinging to the big roots
    for (let k = 0; k < 2; k++) { const q = pts[2 + k]; if (rnd() < 0.5) pods.push([q.x + nx * r0 * 0.9, q.y + 0.1, q.z + nz * r0 * 0.9, 0.07 + rnd() * 0.07]); }
  };
  // side walls and back wall, away from the entrance
  for (let z = z0 + 3; z < z1 - 4; z += 4 + rnd() * 2.5) { wallRoot(x0, z, 1, 0, 0.8 + rnd() * 0.6); wallRoot(x1, z + rnd() * 2, -1, 0, 0.8 + rnd() * 0.6); }
  for (let x = x0 + 3; x < x1 - 2; x += 3.5 + rnd() * 2) wallRoot(x, z0, 0, 1, 1 + rnd() * 0.6);
  const rootM = M.root || new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.95 });
  const rootMesh = new THREE.Mesh(mergeGeometries(roots.map((g) => g.toNonIndexed()), false), rootM); rootMesh.castShadow = rootMesh.receiveShadow = true; scene.add(rootMesh);

  // floor veins: wandering lines radiating out of the lair
  const veinM = new THREE.MeshStandardMaterial({ color: '#2a0c1e', emissive: '#ff2f86', emissiveIntensity: 1.2, roughness: 0.5 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rnd() * 0.3, L = 7 + rnd() * 9; const pts = [];
    for (let k = 0; k <= 6; k++) { const d = 1.8 + (k / 6) * L, w = Math.sin(k * 1.7 + i) * 0.6; const x = cx + Math.cos(a) * d - Math.sin(a) * w, z = cz + Math.sin(a) * d + Math.cos(a) * w; if (x < x0 + 0.5 || x > x1 - 0.5 || z < z0 + 0.5 || z > z1 - 0.5) break; pts.push(new THREE.Vector3(x, 0.025, z)); }
    if (pts.length > 2) veins.push(rootGeo(pts, 0.05, 0.012, 18, 5));
  }
  const veinMesh = new THREE.Mesh(mergeGeometries(veins.map((g) => g.toNonIndexed()), false), veinM); scene.add(veinMesh);
  const podM = new THREE.MeshStandardMaterial({ color: '#ffd0f0', emissive: '#ff4aa0', emissiveIntensity: 1.6, roughness: 0.3 });
  const podGeo = mergeGeometries(pods.map(([x, y, z, r]) => { const g = new THREE.SphereGeometry(r, 8, 6).toNonIndexed(); g.scale(1, 1.3, 1); g.translate(x, y, z); g.deleteAttribute('uv'); return g; }), false);
  const podMesh = new THREE.Mesh(podGeo, podM); scene.add(podMesh);

  // rune circle under the lair
  const runeM = new THREE.MeshBasicMaterial({ map: runeTexture('#ff70c0'), transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.2, 1.2, 1.2) });
  const rune = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), runeM); rune.rotation.x = -Math.PI / 2; rune.position.set(cx, 0.04, cz); scene.add(rune);
  const ringM = new THREE.MeshBasicMaterial({ color: '#ff3a90', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [a, b] of [[6.4, 6.55], [7.1, 7.18]]) { const ring = new THREE.Mesh(new THREE.RingGeometry(a, b, 96), ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.035, cz); scene.add(ring); }
  const glow = new THREE.PointLight('#ff3a8a', 14, 16, 1.6); glow.position.set(cx, 1.2, cz); scene.add(glow);

  let t = 0; const calm = new THREE.Color('#58e0b0'), angry = new THREE.Color('#c81e6a'), hot = new THREE.Color('#e8381c'), tmp = new THREE.Color();
  return {
    update(dt, boss, bossDead) {
      t += dt;
      const target = bossDead ? calm : boss && boss.phase === 2 ? hot : angry;
      tmp.copy(veinM.emissive).lerp(target, Math.min(1, dt * 2)); veinM.emissive.copy(tmp); podM.emissive.copy(tmp); ringM.color.copy(tmp); glow.color.copy(tmp);
      const sp = bossDead ? 0.8 : boss && boss.phase === 2 ? 5 : 2.4;
      const pulse = 0.5 + 0.5 * Math.sin(t * sp);
      veinM.emissiveIntensity = (bossDead ? 0.35 : 0.3) + pulse * 0.55;
      podM.emissiveIntensity = 0.6 + pulse * 0.7;
      runeM.opacity = (bossDead ? 0.25 : 0.3) + pulse * 0.3; rune.rotation.z += dt * (bossDead ? 0.02 : 0.08);
      glow.intensity = bossDead ? 6 : 8 + pulse * 10;
    },
  };
}
