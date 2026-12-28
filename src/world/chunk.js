import * as THREE from 'three';

// Split world-wide InstancedMeshes into grid chunks so that frustum culling
// (main view and shadow pass) can skip what is off-screen, and small props
// can be hidden at distance.
export function chunkInstances(root, side = 96) {
  const list = [];
  root.traverse((o) => { if (o.isInstancedMesh && o.count > 24 && !o.userData.noChunk) list.push(o); });
  const chunks = [];
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), col = new THREE.Color();
  for (const im of list) {
    const buckets = new Map(), cell = im.userData.tree ? 60 : side;
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
      const k = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell);
      let b = buckets.get(k); if (!b) buckets.set(k, (b = [])); b.push(i);
    }
    if (buckets.size < 2) continue;
    if (!im.geometry.boundingSphere) im.geometry.computeBoundingSphere();
    const small = im.geometry.boundingSphere.radius < 1.6;
    const parent = im.parent;
    for (const idx of buckets.values()) {
      // per-instance attributes (tree fade) need their own copy, renumbered for this chunk
      const recs = im.userData.fadeRecs, fa = recs && im.geometry.getAttribute('iFade');
      let geo = im.geometry, cfa = null;
      if (fa) {
        geo = new THREE.BufferGeometry(); geo.index = im.geometry.index;
        for (const [n, a] of Object.entries(im.geometry.attributes)) if (n !== 'iFade') geo.setAttribute(n, a);
        cfa = new THREE.InstancedBufferAttribute(new Float32Array(idx.length), 1); cfa.setUsage(THREE.DynamicDrawUsage);
        geo.setAttribute('iFade', cfa); geo.boundingSphere = im.geometry.boundingSphere; geo.boundingBox = im.geometry.boundingBox;
      }
      const c = new THREE.InstancedMesh(geo, im.material, idx.length);
      idx.forEach((src, j) => {
        im.getMatrixAt(src, m4); c.setMatrixAt(j, m4);
        if (cfa) recs[src].a[im.userData.fadeSlot] = [cfa, j];
        if (im.instanceColor) { im.getColorAt(src, col); c.setColorAt(j, col); }
      });
      c.castShadow = im.castShadow && !small; c.receiveShadow = im.receiveShadow;
      c.frustumCulled = true; c.renderOrder = im.renderOrder; c.layers.mask = im.layers.mask;
      c.computeBoundingSphere();
      c.userData = { ...im.userData, chunk: true, small };
      parent.add(c);
      chunks.push(c);
    }
    parent.remove(im);
    im.dispose?.();
  }
  return new ChunkCuller(chunks);
}

class ChunkCuller {
  constructor(chunks) { this.chunks = chunks; this.t = 0; this.small = chunks.filter((c) => c.userData.small || c.userData.tree); this.far = 95; this.trees = 104; }
  update(dt, cam) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.25;
    const cp = cam.position;
    for (const c of this.small) {
      const s = c.boundingSphere; const dx = s.center.x - cp.x, dz = s.center.z - cp.z;
      const d = Math.max(0, Math.sqrt(dx * dx + dz * dz) - s.radius);
      c.visible = d < (c.userData.tree ? this.trees + 3 : this.far);
    }
  }
}
