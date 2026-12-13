import * as THREE from 'three';
import { loadRigs, Rig, prop } from '../src/entities/rig.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(1280, 720); document.body.appendChild(r.domElement);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const s = new THREE.Scene(); s.background = new THREE.Color('#9ec4e8');
s.add(new THREE.HemisphereLight('#cfe4ff', '#6a5a40', 1.2)); const d = new THREE.DirectionalLight('#fff2dc', 2.6); d.position.set(3, 6, 4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.camera.left = -8; d.shadow.camera.right = 8; d.shadow.camera.top = 8; d.shadow.camera.bottom = -8; s.add(d);
const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#6a9a4a' })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
const cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
window.THREE = THREE; window.Rig = Rig; window.prop = prop; window.scene = s;
window.init = () => loadRigs();
window.lineup = (names, camp, look, sc = 1) => { const out = []; let x = 0; for (const n of names) { const p = prop(n, sc); if (!p) { out.push([n, 'missing']); continue; } const bb = new THREE.Box3().setFromObject(p); const w = bb.max.x - bb.min.x; p.position.x = x + w / 2 - (bb.min.x + bb.max.x) / 2 * 0; s.add(p); out.push([n, +(bb.max.x - bb.min.x).toFixed(2), +(bb.max.y - bb.min.y).toFixed(2), +(bb.max.z - bb.min.z).toFixed(2)]); x += w + 0.3; } cam.position.set(...camp); cam.lookAt(...look); r.render(s, cam); return out; };
window.show = (specs, camp, look) => {
  const out = [];
  specs.forEach((sp, i) => {
    const R = new Rig(sp.model, sp.o || {}); R.root.position.x = sp.x ?? (i - (specs.length - 1) / 2) * 1.4; R.root.rotation.y = sp.ry || 0; s.add(R.root);
    if (sp.props) for (const [slot, name, sc, rot] of sp.props) { const p = prop(name, sc || 1); if (rot) p.rotation.set(...rot); R.attach(slot, p); }
    if (sp.shot) { R.shot(sp.shot); }
    R.play(sp.anim || 'Idle', { fade: 0 }); R.update(sp.t ?? 0.4);
    const bb = new THREE.Box3().setFromObject(R.root); out.push([sp.model, +bb.max.y.toFixed(2)]);
  });
  cam.position.set(...camp); cam.lookAt(...look); r.render(s, cam); return out;
};
