// Ambient wildlife: bird flocks circling over the valley and butterflies over the meadows.
import * as THREE from 'three';
import { mulberry32 } from '../engine/noise.js';

function wingGeo(span, chord, tipBack = 0.3) {
  // one wing in +x, hinge on x=0
  const g = new THREE.BufferGeometry();
  const p = [0, 0, chord * 0.5, 0, 0, -chord * 0.5, span, 0, -chord * 0.5 - tipBack, span * 0.55, 0, chord * 0.35];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
  return g;
}
function butterflyTex(hue) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const col = new THREE.Color().setHSL(hue, 0.85, 0.58), dark = new THREE.Color().setHSL(hue, 0.7, 0.2);
  x.fillStyle = '#' + col.getHexString(); x.strokeStyle = '#' + dark.getHexString(); x.lineWidth = 4;
  x.beginPath(); x.ellipse(24, 22, 22, 18, -0.3, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(20, 48, 15, 13, 0.4, 0, Math.PI * 2); x.fill(); x.stroke();
  x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(26, 18, 4, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Wildlife {
  constructor(scene, heightAt, o = {}) {
    this.scene = scene; this.h = heightAt; this.t = 0;
    const r = mulberry32(99);
    // ---- birds
    const birdMat = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.9, side: THREE.DoubleSide });
    const body = new THREE.CapsuleGeometry(0.09, 0.3, 3, 6); body.rotateX(Math.PI / 2);
    const wing = wingGeo(0.55, 0.26);
    this.flocks = [];
    for (const [cx, cz, rad, n, hgt] of o.flocks || [[0, 10, 60, 7, 32], [-70, -60, 45, 5, 38], [90, 40, 40, 6, 30]]) {
      const birds = [];
      for (let i = 0; i < n; i++) {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(body, birdMat));
        const L = new THREE.Mesh(wing, birdMat), R = new THREE.Mesh(wing, birdMat); R.scale.x = -1;
        g.add(L, R); g.scale.setScalar(1.4);
        scene.add(g);
        birds.push({ g, L, R, off: new THREE.Vector3((r() - 0.5) * 8, (r() - 0.5) * 4, (r() - 0.5) * 8), ph: r() * 6, sp: 0.9 + r() * 0.2 });
      }
      this.flocks.push({ cx, cz, rad, hgt, birds, a: r() * 6.28, speed: 0.11 + r() * 0.05, dir: r() < 0.5 ? 1 : -1 });
    }
    // ---- butterflies
    const bodies = [];
    this.butterflies = [];
    const hues = [0.08, 0.13, 0.55, 0.62, 0.92, 0.0];
    const mats = hues.map((h) => new THREE.MeshBasicMaterial({ map: butterflyTex(h), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
    const bw = new THREE.PlaneGeometry(0.22, 0.24); bw.translate(0.11, 0, 0); bw.rotateX(-Math.PI / 2);
    for (const [x, z] of o.meadows || []) {
      for (let i = 0; i < 4; i++) {
        const m = mats[Math.floor(r() * mats.length)];
        const g = new THREE.Group(); const L = new THREE.Mesh(bw, m), R = new THREE.Mesh(bw, m); R.scale.x = -1; g.add(L, R);
        scene.add(g);
        this.butterflies.push({ g, L, R, home: new THREE.Vector3(x + (r() - 0.5) * 8, 0, z + (r() - 0.5) * 8), ph: r() * 10, sp: 0.6 + r() * 0.5, pos: new THREE.Vector3(x, 0, z), heading: r() * 6.28 });
      }
    }
  }
  update(dt, night, focus) {
    this.t += dt; const t = this.t;
    for (const f of this.flocks) {
      f.a += dt * f.speed * f.dir;
      const cx = f.cx + Math.cos(f.a) * f.rad, cz = f.cz + Math.sin(f.a * 1.3) * f.rad * 0.6;
      const tx = -Math.sin(f.a) * f.dir, tz = Math.cos(f.a * 1.3) * 1.3 * 0.6 * f.dir;
      const yaw = Math.atan2(tx, tz);
      for (const b of f.birds) {
        const glide = Math.sin(t * 0.35 + b.ph) > 0.3;
        const flap = glide ? 0.15 + Math.sin(t * 2 + b.ph) * 0.05 : Math.sin(t * 9 * b.sp + b.ph) * 0.75;
        b.L.rotation.z = flap; b.R.rotation.z = -flap;
        b.g.position.set(cx + b.off.x + Math.sin(t * 0.7 + b.ph) * 1.5, f.hgt + b.off.y + Math.sin(t * 0.5 + b.ph) * 1.2, cz + b.off.z);
        b.g.rotation.set(0, yaw, -f.dir * 0.25);
        b.g.visible = !night;
      }
    }
    for (const b of this.butterflies) {
      const vis = !night && b.home.distanceToSquared(focus) < 70 * 70;
      b.g.visible = vis; if (!vis) continue;
      b.heading += Math.sin(t * 1.7 + b.ph) * dt * 2.5;
      const toHome = Math.atan2(b.home.x - b.pos.x, b.home.z - b.pos.z);
      if (b.pos.distanceTo(b.home) > 5) b.heading += Math.sin(toHome - b.heading) * dt * 3;
      b.pos.x += Math.sin(b.heading) * b.sp * dt; b.pos.z += Math.cos(b.heading) * b.sp * dt;
      const y = this.h(b.pos.x, b.pos.z) + 0.6 + Math.sin(t * 2.3 + b.ph) * 0.35 + 0.3;
      b.g.position.set(b.pos.x, y, b.pos.z);
      b.g.rotation.set(0, b.heading, 0);
      const fl = Math.abs(Math.sin(t * 16 + b.ph)) * 1.2;
      b.L.rotation.z = fl; b.R.rotation.z = -fl;
    }
  }
}
