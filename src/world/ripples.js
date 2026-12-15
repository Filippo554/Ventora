// Soft expanding rings on the water surface: wading footsteps, landings, rain, the fishing float.
import * as THREE from 'three';

let tex = null;
function ringTexture() {
  if (tex) return tex;
  const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const x = cv.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.88, 'rgba(255,255,255,1)'); g.addColorStop(0.95, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Ripples {
  constructor(scene, n = 40) {
    const geo = new THREE.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
    this.pool = []; this.next = 0;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ringTexture(), color: 0xeaf6ff, transparent: true, opacity: 0, depthWrite: false, fog: true }));
      m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m);
      this.pool.push({ m, t: 0, life: 1, r0: 0.2, r1: 1, a: 0.5 });
    }
  }
  // size: final radius in metres
  spawn(x, y, z, size = 1, life = 0.9, alpha = 0.5) {
    const r = this.pool[this.next]; this.next = (this.next + 1) % this.pool.length;
    r.t = 0; r.life = life; r.r0 = size * 0.18; r.r1 = size; r.a = alpha;
    r.m.position.set(x, y + 0.02, z); r.m.scale.setScalar(r.r0); r.m.material.opacity = alpha; r.m.visible = true;
  }
  update(dt) {
    for (const r of this.pool) {
      if (!r.m.visible) continue;
      r.t += dt; const u = r.t / r.life;
      if (u >= 1) { r.m.visible = false; continue; }
      const e = 1 - (1 - u) * (1 - u);
      r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * e);
      r.m.material.opacity = r.a * (1 - u) * (1 - u * 0.5);
    }
  }
}
