// Gusts: thin curling ribbons of light that sweep past the player, so wind can be seen and not only heard.
import * as THREE from 'three';

const VS = `uniform float uK, uLen, uCurl, uPh; varying vec2 vUv;
void main(){ vUv = uv; float u = uv.x;
  float w = 0.26 * sin(u * 3.14159);
  vec3 q = vec3(u * uLen, sin(u * 3.2 + uPh + uK * 2.4) * uCurl + (uv.y - 0.5) * w, cos(u * 2.4 + uPh) * uCurl * 0.7);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`;
const FS = `uniform float uK, uA; varying vec2 vUv;
void main(){ float head = uK * 1.5 - 0.2;
  float a = smoothstep(head - 0.65, head, vUv.x) * (1.0 - smoothstep(head, head + 0.04, vUv.x));
  float edge = pow(1.0 - abs(vUv.y - 0.5) * 2.0, 1.5);
  gl_FragColor = vec4(vec3(0.86, 0.94, 1.0) * a * edge * uA, 1.0); }`;

// a soft whoosh for a gust that starts near the listener: panned by where it is on screen, quieter when far
const _r = new THREE.Vector3(), _d = new THREE.Vector3();
let lastWhoosh = -9;
export function gustSound(game, pos) {
  if (!game.audio || game.time - lastWhoosh < 0.6) return;
  const cam = game.camera; _d.copy(pos).sub(cam.position); const dist = _d.length();
  const vol = 1 - dist / 16; if (vol < 0.08) return;
  _r.set(1, 0, 0).applyQuaternion(cam.quaternion);
  lastWhoosh = game.time;
  game.audio.play('breeze', { pan: Math.max(-1, Math.min(1, _d.dot(_r) / Math.max(4, dist))), vol: vol * 0.9, pitch: 0.85 + Math.random() * 0.3 });
}

export class Gusts {
  constructor(scene, n = 9, o = {}) {
    this.list = []; this.o = { yMin: 0.8, yMax: 4.6, spread: 11, dir: null, alpha: 0.95, ...o };
    const geo = new THREE.PlaneGeometry(1, 1, 32, 1); geo.translate(0.5, 0, 0);
    for (let i = 0; i < n; i++) {
      const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uLen: { value: 6 }, uCurl: { value: 0.4 }, uPh: { value: 0 }, uA: { value: 0 } }, vertexShader: VS, fragmentShader: FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; scene.add(mesh);
      this.list.push({ mesh, t: 1 + Math.random() * 2, dur: 1.6 });
    }
  }
  // center: where gusts appear around (the player); ok(x,z): optional test that a gust may start there
  update(dt, center, ok) {
    const O = this.o;
    for (const s of this.list) {
      s.t += dt / s.dur;
      const u = s.mesh.material.uniforms;
      if (s.t >= 1) {
        if (s.t < 1.6) { s.mesh.visible = false; continue; } // short pause between gusts
        const x = center.x + (Math.random() - 0.5) * 2 * O.spread, z = center.z + (Math.random() - 0.5) * 2 * O.spread;
        if (ok && !ok(x, z)) { s.t = 1 + Math.random() * 0.5; continue; }
        s.t = 0; s.dur = 1.3 + Math.random() * 1.1; s.mesh.visible = true;
        s.mesh.position.set(x, (center.y || 0) + O.yMin + Math.random() * (O.yMax - O.yMin), z);
        if (O.onSpawn) O.onSpawn(s.mesh.position);
        s.mesh.rotation.set(0, O.dir !== null ? O.dir + (Math.random() - 0.5) * 0.7 : Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.25);
        u.uLen.value = 4.5 + Math.random() * 4.5; u.uCurl.value = 0.15 + Math.random() * 0.45; u.uPh.value = Math.random() * 6.28;
      }
      u.uK.value = s.t; u.uA.value = O.alpha * Math.sin(Math.min(1, s.t) * Math.PI);
    }
  }
  dispose() { for (const s of this.list) { s.mesh.parent && s.mesh.parent.remove(s.mesh); s.mesh.material.dispose(); } if (this.list[0]) this.list[0].mesh.geometry.dispose(); }
}
