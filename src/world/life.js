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
      const vis = !night && !this.winter && b.home.distanceToSquared(focus) < 70 * 70;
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

// Fish that now and then leap out of the river or the lake near Arin: arc, glint, splash, rings, plop.
const _v = new THREE.Vector3(), _r = new THREE.Vector3();
export class FishJumps {
  constructor(level, game) {
    this.L = level; this.g = game; this.next = 6; this.j = null;
    const mat = new THREE.MeshStandardMaterial({ color: '#8fa6b4', metalness: 0.55, roughness: 0.3, emissive: '#1a2a33' });
    const fin = new THREE.MeshStandardMaterial({ color: '#5d7584', metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
    const body = new THREE.SphereGeometry(0.12, 12, 8); body.scale(0.55, 0.75, 2.3);
    const tailG = new THREE.BufferGeometry();
    tailG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0.13, -0.42, 0, -0.13, -0.42], 3)); tailG.computeVertexNormals();
    const dorsal = new THREE.BufferGeometry();
    dorsal.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.08, 0.08, 0, 0.17, -0.04, 0, 0.07, -0.12], 3)); dorsal.computeVertexNormals();
    this.fish = new THREE.Group(); this.fish.add(new THREE.Mesh(body, mat), new THREE.Mesh(tailG, fin), new THREE.Mesh(dorsal, fin));
    this.fish.visible = false; level.scene.add(this.fish);
  }
  // deep enough water with a margin from the banks
  okSpot(x, z) {
    const L = this.L; if (!L.waterAt(x, z)) return false;
    for (let a = 0; a < 6.28; a += 1.57) if (!L.waterAt(x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6)) return false;
    return true;
  }
  sound(name, pos, vol, pitch) {
    const g = this.g, cam = g.camera; _v.copy(pos).sub(cam.position); const d = _v.length(), v = vol * (1 - d / 40);
    if (v < 0.04) return;
    _r.set(1, 0, 0).applyQuaternion(cam.quaternion);
    g.audio.play(name, { vol: v, pitch, pan: Math.max(-1, Math.min(1, _v.dot(_r) / Math.max(4, d))) });
  }
  update(dt, night) {
    const g = this.g, L = this.L, j = this.j;
    if (j) {
      j.t += dt; const u = Math.min(1, j.t / j.dur);
      const x = j.x + j.dx * u * j.len, z = j.z + j.dz * u * j.len, y = 4 * j.h * u * (1 - u) - 0.15;
      this.fish.position.set(x, y, z);
      // nose follows the arc, a wriggle on the way
      this.fish.rotation.set(-Math.atan2(4 * j.h * (1 - 2 * u), j.len), Math.atan2(j.dx, j.dz), Math.sin(j.t * 22) * 0.25, 'YXZ');
      if (u >= 1) {
        this.fish.visible = false; this.j = null;
        L.particles.splash(x, 0.02, z); L.ripples.spawn(x, 0, z, 1.6, 1.4, 0.55); L.ripples.spawn(x, 0, z, 0.9, 1.0, 0.4);
        this.sound('plop', this.fish.position, 0.9, 0.75 + Math.random() * 0.2);
      }
      return;
    }
    if (g.mode !== 'play' || night) return;
    this.next -= dt; if (this.next > 0) return;
    this.next = 5 + Math.random() * 9;
    const p = g.player.pos;
    for (let k = 0; k < 10; k++) {
      const a = Math.random() * 6.28, r = 7 + Math.random() * 22, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (!this.okSpot(x, z)) continue;
      const d = Math.random() * 6.28;
      this.j = { x, z, dx: Math.sin(d), dz: Math.cos(d), len: 1.2 + Math.random() * 0.8, h: 1.0 + Math.random() * 0.8, dur: 0.8 + Math.random() * 0.25, t: 0 };
      this.fish.visible = true; this.fish.scale.setScalar(1.2 + Math.random() * 0.6);
      L.particles.splash(x, 0.02, z); L.ripples.spawn(x, 0, z, 1.0, 1.0, 0.45);
      this.sound('wade', _v.set(x, 0, z), 0.8, 1.2);
      break;
    }
  }
}
