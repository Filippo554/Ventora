import * as THREE from 'three';

// Lights carried by things that come and go (eyes of enemies, chests, portals, bosses, item ceremonies) are
// "virtual": each scene keeps a fixed set of real point lights and hands them, every frame, to the strongest
// virtual lights near the player. A light appearing or disappearing never changes how many lights the scene
// has: that number is part of every material's shader, and changing it makes the GPU recompile them all
// (a hitch of a fraction of a second on a good PC, much more on a weak one).
export const VLIGHTS = new Set();

export class VLight extends THREE.Object3D {
  constructor(color = 0xffffff, intensity = 1, distance = 0, decay = 2) {
    super();
    this.isVLight = true;
    this.color = new THREE.Color(color);
    this.intensity = intensity; this.distance = distance; this.decay = decay;
    this.orphanT = 0;
    VLIGHTS.add(this);
  }
}

const tmp = new THREE.Vector3();
export class LightSlots {
  constructor(scene, n = 4) {
    this.scene = scene; this.lights = []; this.cands = [];
    for (let i = 0; i < n; i++) { const l = new THREE.PointLight('#ffffff', 0, 10, 2); l.name = 'slot' + i; scene.add(l); this.lights.push(l); }
  }
  update(dt, focus) {
    const C = this.cands; C.length = 0;
    for (const v of VLIGHTS) {
      // its scene, and whether every parent is visible
      let o = v, vis = v.visible;
      while (o.parent) { o = o.parent; if (!o.visible) vis = false; }
      if (!o.isScene) { v.orphanT += dt; if (v.orphanT > 30) VLIGHTS.delete(v); continue; } // removed for good
      v.orphanT = 0;
      if (o !== this.scene || !vis || !(v.intensity > 0.001)) continue;
      v.getWorldPosition(tmp);
      const d2 = tmp.distanceToSquared(focus), r = v.distance || 20;
      if (d2 > (r + 30) * (r + 30)) continue; // too far away to light anything near the player
      C.push({ v, x: tmp.x, y: tmp.y, z: tmp.z, s: v.intensity / (1 + d2 / (r * r)) });
    }
    if (C.length > 1) C.sort((a, b) => b.s - a.s);
    for (let i = 0; i < this.lights.length; i++) {
      const l = this.lights[i], c = C[i];
      if (!c) { l.intensity = 0; continue; }
      l.position.set(c.x, c.y, c.z); l.color.copy(c.v.color);
      l.intensity = c.v.intensity; l.distance = c.v.distance; l.decay = c.v.decay;
    }
  }
}
