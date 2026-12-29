// Renders a portrait of every creature for the Bestiary (assets/beasts/<id>.webp).
// Built and driven by tools/beasts/render.cjs; never shipped with the game.
import { EcoArin } from '../../src/entities/enemies6.js';
import * as THREE from 'three';
import { Scorpion, Mordisabbia } from '../../src/entities/sandfolk.js';
import { Saltaragna, DamaFalce } from '../../src/entities/smallfolk.js';
import { loadRigs } from '../../src/entities/rig.js';
import { Slime, BrambleKnight, Bat, Turret, Boss, NightSkeleton, SkeletonMage } from '../../src/entities/enemies.js';
import { Crab, KingCrab } from '../../src/entities/crab.js';
import { Medusa, Levania } from '../../src/entities/enemies3.js';
import { Falena, Brontea } from '../../src/entities/enemies4.js';
import { Ombra, Silenzio } from '../../src/entities/enemies5.js';
import { Arm, octoMats, octoHead } from '../../src/entities/octopus.js';
import { Nembo } from '../../src/entities/nembo.js';
import { Wisp, StoneSentinel, Strix } from '../../src/entities/enemies2.js';

const noop = () => {};
const sink = new Proxy({}, { get: () => noop });
function fakeGame(scene) {
  const g = {
    scene, time: 0, mode: 'play', settings: { difficulty: 'normale' }, save: { flags: {}, items: {}, dungeon2: { flags: {} } },
    audio: sink, particles: sink, ui: sink, camRig: sink, hitStop: noop, spawnPickup: noop, spawnFireball: noop, addEntity: noop,
    player: { pos: new THREE.Vector3(0, 0, 6), vel: new THREE.Vector3(), state: 'normal', lockTarget: null, setLock: noop, damage: noop }, flame: { lit: false, snuff: noop, obj: null }, damagePlayer: noop, camera: { position: new THREE.Vector3(0, 2, 8) },
    level: { scene, entities: [], add: noop, heightAt: () => 0, collision: { ground: () => 0, heightAt: () => 0, resolve: (x, z) => ({ x, z }), addCircle: () => ({ enabled: true }), addBox: () => ({ enabled: true }), remove: noop } },
  };
  return g;
}
// a crab out of the sand, claws up
const pose = (e) => { e.state = 'circle'; e.dug = 0; e.raise = 0.75; for (let i = 0; i < 20; i++) e.animate(1 / 30); return e; };
const LIST = [
  ['gelatina', (g) => new Slime(g, 0, 0), { yaw: 0.5 }],
  ['pipistrello', (g) => new Bat(g, 0, 0), { yaw: 0.3, zoom: 0.5, elev: 0.5 }],
  ['cavaliere', (g) => new BrambleKnight(g, 0, 0), { yaw: 0.45, anim: 'Idle' }],
  ['occhio', (g) => { const t = new Turret(g, 0, 0); t.open = 1; t.lid.rotation.x = Math.PI / 2 - 1.4; t.pupil.scale.setScalar(1.2); return t; }, { yaw: 0.35 }],
  ['scheletro', (g) => new NightSkeleton(g, 0, 0), { yaw: 0.45, anim: 'Idle' }],
  ['stregone', (g) => { const e = new SkeletonMage(g, 0, 0); e.orb.visible = true; e.orb.scale.setScalar(1); return e; }, { yaw: 0.45, anim: 'Idle' }],
  ['granchio', (g) => pose(new Crab(g, 0, 0)), { yaw: 0.45, zoom: 0.8, elev: 0.5 }],
  ['regranchio', (g) => pose(new KingCrab(g, 0, 0)), { yaw: 0.55, zoom: 0.8, elev: 0.55 }],
  ['ottone', () => { const m = octoMats(), H = octoHead(m), o = new THREE.Group(); o.add(H.root); H.look(1, -0.3, 0.2); for (let i = 0; i < 8; i++) { const y = i / 8 * 6.283 + 0.2, r = new Arm(7.4, 0.78, m); r.shape(Math.sin(y) * 1.5, -0.4, Math.cos(y) * 1.5, y, (s) => 1.4 + Math.sin(s * 3.4) * 0.7 - s * s * (2.5 + (i % 3) * 0.4), (s) => Math.sin(i * 1.7 + s * 4) * 0.35 * s); o.add(r.o); } o.scale.setScalar(0.35); return { obj: o, pos: new THREE.Vector3() }; }, { yaw: 0.4, zoom: 0.8, elev: 0.3 }],
  ['morvath', (g) => new Boss(g, 0, 0), { yaw: 0.55 }],
  ['folletto', (g) => new Wisp(g, 0, 0), { yaw: 0.2 }],
  ['sentinella', (g) => new StoneSentinel(g, 0, 0), { yaw: 0.5 }],
  ['medusa', (g) => new Medusa(g, 0, 0), { yaw: 0.3, zoom: 0.8 }],
  ['levania', (g) => { const e = new Levania(g, 0, -18, { arena: { minX: -18, maxX: 18, minZ: -9, maxZ: 6 } }), H = e.M.H, P = [[0, -3.2, -2.6], [0, -1.4, -2.2], [0, 0.6, -2.3], [0, 1.6, -1.4], [0, 1.9, -0.4]].map((q) => new THREE.Vector3(...q)); e.neck.update(P, 0); H.position.set(0, 2, 0.4); H.rotation.set(0.18, 0, 0); e.M.jaw.rotation.x = 0.5; e.M.halo.visible = false; return e; }, { yaw: 0.6, zoom: 0.72, elev: 0.25 }],
  ['falena', (g) => { g.mode = 'x'; const e = new Falena(g, 0, 0, {}); e.update(1 / 30); e.wings.forEach((w) => 0); e.obj.position.set(0, 1, 0); e.obj.rotation.set(0.5, 0, 0); return e; }, { yaw: 0.35, zoom: 0.8, elev: 0.6 }],
  ['brontea', (g) => { const e = new Brontea(g, 0, 0, { arena: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 } }); e.setState('intro'); for (let i = 0; i < 80; i++) e.update(1 / 30); return e; }, { yaw: 0.6, zoom: 0.62, elev: 0.4 }],
  ['ombra', (g) => { g.mode = 'x'; const e = new Ombra(g, 0, 0, {}); e.setState('rest'); e.fade = 0; for (let i = 0; i < 20; i++) e.update(1 / 30); return e; }, { yaw: 0.35, zoom: 0.8, elev: 0.25 }],
  ['eco', (g) => { g.mode = 'x'; g.save.forge = 2; const e = new EcoArin(g, 0, 0, {}); e.yaw = 0; e.setState('charge'); for (let i = 0; i < 20; i++) { e.st = 0.4; e.update(1 / 30); } e.obj.scale.setScalar(1); return e; }, { yaw: 0.4, zoom: 0.85, elev: 0.15 }],
  ['silenzio', (g) => { const e = new Silenzio(g, 0, 0, {}); e.setState('intro'); for (let i = 0; i < 100; i++) e.update(1 / 30); return e; }, { yaw: 0.35, zoom: 0.72, elev: 0.2 }],
  ['nembo', (g) => { const e = new Nembo(g, 0, 0, { y: 0 }); e.puffs.forEach((q) => q.material.color.set('#c4cde0')); return e; }, { yaw: 0.35, zoom: 0.9 }],
  ['scorpione', (g) => { g.mode = 'x'; const e = new Scorpion(g, 0, 0); for (let i = 0; i < 40; i++) e.update(1 / 30); return e; }, { yaw: 0.6, zoom: 0.8, elev: 0.45 }],
  ['mordisabbia', (g) => { g.mode = 'x'; const e = new Mordisabbia(g, 0, 0, 20); e.start(); for (let i = 0; i < 70; i++) e.update(1 / 30); return e; }, { yaw: 0.5, zoom: 0.75, elev: 0.5 }],
  ['saltaragna', (g) => { g.mode = 'x'; const e = new Saltaragna(g, 0, 0); for (let i = 0; i < 20; i++) e.update(1 / 30); return e; }, { yaw: 0.45, zoom: 0.8, elev: 0.4 }],
  ['damafalce', (g) => { g.mode = 'x'; const e = new DamaFalce(g, 0, 0, 14); for (let i = 0; i < 40; i++) e.update(1 / 30); return e; }, { yaw: 0.6, zoom: 0.75, elev: 0.15 }],
  ['strix', (g) => new Strix(g, 0, 0, { arena: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 } }), { yaw: 0.35, zoom: 0.5, elev: 0.4 }],
];

window.renderBeasts = async (size = 256, only = []) => {
  await loadRigs();
  const { rigsReady } = await import('../../src/entities/rig.js');
  if (!rigsReady()) throw new Error('modelli animati non caricati');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0x000000, 0);
  document.body.appendChild(renderer.domElement);
  const out = {}, errors = {};
  for (const [id, make, o] of LIST) {
    if (only.length && !only.includes(id)) continue;
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#dfe8ff', '#4a3a30', 1.4));
    const key = new THREE.DirectionalLight('#fff2dc', 2.6); key.position.set(3, 5, 4); scene.add(key);
    const rim = new THREE.DirectionalLight('#9fd0ff', 1.6); rim.position.set(-4, 3, -3); scene.add(rim);
    try {
      const g = fakeGame(scene), e = make(g);
      const obj = e.obj; scene.add(obj); obj.position.set(0, 0, 0);
      if (e.R && o.anim) { e.R.mixer.stopAllAction(); e.R.oneShot = null; e.R.base = null; e.R.play(o.anim, { fade: 0 }); e.R.mixer.update(0.5); }
      obj.rotation.y = o.yaw || 0;
      if (e.trail) e.trail.forEach && e.trail.forEach((s) => (s.visible = false));
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      const r = Math.max(s.x, s.y, s.z) * 0.62 * (o.zoom || 1);
      const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
      const dist = r / Math.sin(THREE.MathUtils.degToRad(15));
      const el = o.elev ?? 0.22; cam.position.set(c.x + dist * 0.34, c.y + dist * el, c.z + dist * 0.91); cam.lookAt(c);
      renderer.render(scene, cam);
      out[id] = renderer.domElement.toDataURL('image/png');
    } catch (err) { errors[id] = String(err && err.stack || err).slice(0, 400); }
  }
  return { out, errors };
};
