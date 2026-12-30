import { mealGives } from '../game/cooking.js';
import { makeGlider } from '../game/glide.js';
import { grapnelModel } from './hook.js';
import { rate } from '../engine/particles.js';
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { bushModel } from '../world/trees.js';
import { makeFire } from '../game/cooking.js';
import { mat, mesh, sphere, makeSword, makeShield, makeBow, makeFlute, makeArrow, Humanoid } from './character.js';
import { Rig, rigsReady } from './rig.js';
import { comb } from './wear.js';
import { damp, dampAngle, clamp } from '../engine/noise.js';
import { mats } from '../world/buildings.js';
import { greatLens } from '../world/lighthouse.js';

// ---------------------------------------------------------------- item models
let heartGeo = null;
function heartShape() {
  if (heartGeo) return heartGeo;
  const s = new THREE.Shape();
  s.moveTo(0, -0.35); s.bezierCurveTo(-0.05, -0.28, -0.4, -0.05, -0.4, 0.15); s.bezierCurveTo(-0.4, 0.35, -0.15, 0.42, 0, 0.22);
  s.bezierCurveTo(0.15, 0.42, 0.4, 0.35, 0.4, 0.15); s.bezierCurveTo(0.4, -0.05, 0.05, -0.28, 0, -0.35);
  heartGeo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 10 });
  heartGeo.center();
  return heartGeo;
}
let quarterGeo = null;
function heartQuarter() {
  if (quarterGeo) return quarterGeo;
  const s = new THREE.Shape();
  s.moveTo(0.02, 0.0); s.lineTo(0.02, -0.33); s.bezierCurveTo(-0.05, -0.27, -0.38, -0.05, -0.38, 0.14); s.lineTo(-0.38, 0.15); s.lineTo(0.02, 0.0);
  quarterGeo = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 2, curveSegments: 8 });
  // align with the centred full heart (its bounds: x ±0.45, y -0.4..0.47 after bevel)
  quarterGeo.translate(0, -0.035, -0.095);
  return quarterGeo;
}
export const GEM_COLORS = { gem: '#40e060', gem5: '#4080ff', gem20: '#ff4050', gem50: '#ffc020' };
export function makeItemModel(type) {
  const g = new THREE.Group();
  switch (type) {
    case 'gem': case 'gem5': case 'gem20': case 'gem50': {
      const c = GEM_COLORS[type];
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.3, flatShading: true }));
      m.scale.set(0.75, 1.3, 0.75); g.add(m); break;
    }
    case 'heart': { const m = new THREE.Mesh(heartShape(), new THREE.MeshStandardMaterial({ color: '#ff3048', emissive: '#ff1030', emissiveIntensity: 0.5, roughness: 0.3 })); m.scale.setScalar(0.7); g.add(m); break; }
    case 'heartContainer': {
      const m = new THREE.Mesh(heartShape(), new THREE.MeshStandardMaterial({ color: '#ff3048', emissive: '#ff1030', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.2 })); m.scale.setScalar(1.3); g.add(m);
      const fr = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 6, 30), mat('#ffd060', { m: 0.9, r: 0.3, e: '#ffb020', ei: 0.6 })); g.add(fr); break;
    }
    case 'heartPiece': {
      const red = new THREE.MeshStandardMaterial({ color: '#ff3a52', emissive: '#ff1838', emissiveIntensity: 0.75, roughness: 0.25, metalness: 0.15 });
      const glass = new THREE.MeshStandardMaterial({ color: '#ffd0d8', emissive: '#ff6080', emissiveIntensity: 0.25, roughness: 0.1, transparent: true, opacity: 0.34, depthWrite: false });
      const ghost = new THREE.Mesh(heartShape(), glass); ghost.scale.setScalar(1.35); g.add(ghost);
      const q = new THREE.Mesh(heartQuarter(), red); q.scale.setScalar(1.35); g.add(q);
      const fr = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.03, 6, 30), mat('#ffd060', { m: 0.9, r: 0.3, e: '#ffb020', ei: 0.5 })); g.add(fr); break;
    }
    case 'arrows': for (let i = 0; i < 3; i++) { const a = makeArrow(); a.rotation.set(Math.PI / 2, 0, (i - 1) * 0.25); a.scale.setScalar(0.7); g.add(a); } break;
    case 'hook': { const q = grapnelModel(1.15); q.rotation.z = -0.55; q.position.y = -0.1; g.add(q); break; }
    case 'lantern': {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14).scale(1, 1.15, 1), new THREE.MeshStandardMaterial({ color: '#ffb050', emissive: '#ff8a20', emissiveIntensity: 1.3, roughness: 0.7 })), w = new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 0.8 });
      g.add(m); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14), w); c.position.y = s * 0.275; g.add(c); } for (const y of [-0.12, 0, 0.12]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.24 * Math.sqrt(1 - (y / 0.276) ** 2) + 0.004, 0.006, 6, 28), w); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); } break;
    }
    case 'tidePearl': {
      const pm = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', emissive: '#38c8d0', emissiveIntensity: 0.6, roughness: 0.08, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1 }); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.27, 30, 22), pm));
      for (let i = 0; i < 2; i++) { const P = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.283; P.push(new THREE.Vector3(Math.cos(a) * (0.4 + i * 0.07), Math.sin(a * 5 + i * 2) * 0.05, Math.sin(a) * (0.4 + i * 0.07))); } const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 90, 0.018, 6, true), mat('#8ff4ee', { e: '#30d8d0', ei: 1.4 })); w.rotation.set(0.35 - i * 0.7, 0, 0.2); g.add(w); } break;
    }
    case 'emberHeart': { // a lump of the mountain, cracked, with the fire inside
      const co = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 2), mat('#ffb040', { e: '#ff6a10', ei: 2.4 })); g.add(co); const sh = mat('#3a2e2c', { r: 0.9 }); for (let i = 0; i < 14; i++) { const y = 1 - (i + 0.5) / 7, a = i * 2.4, q = Math.sqrt(1 - y * y), p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.105, 0), sh); p.position.set(Math.cos(a) * q * 0.24, y * 0.24, Math.sin(a) * q * 0.24); p.scale.setScalar(0.85 + (i % 3) * 0.12); p.lookAt(0, 0, 0); g.add(p); } break;
    }
    case 'amber': { const d = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.3], [0.17, -0.24], [0.24, -0.1], [0.2, 0.06], [0.1, 0.22], [0.001, 0.36]].map((q) => new THREE.Vector2(q[0], q[1])), 28), new THREE.MeshPhysicalMaterial({ color: '#ffa626', emissive: '#ff7a10', emissiveIntensity: 0.7, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.9 })); g.add(d); const k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), mat('#fff0b0', { e: '#ffd060', ei: 3 })); k.position.y = -0.06; k.scale.y = 1.5; g.add(k); const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 20), mat('#d0a050', { m: 0.85, r: 0.3 })); r.position.y = 0.4; g.add(r); break; }
    case 'favilla': { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 18), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); b.scale.y = 1.12; g.add(b); const f = makeFire(0.95, 1.1); f.position.y = -0.26; f.material.uniforms.t.value = 1.7; g.add(f); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: '#2a0f06' })); e.scale.set(0.85, 1.35, 0.5); e.position.set(s * 0.078, 0.02, 0.19); g.add(e); } break; }
    case 'emberBlade': { const s = makeSword(); s.position.y = -0.5; const m = s.children[0].material = s.children[0].material.clone(); m.emissive.set('#ff5a10'); m.emissiveIntensity = 0.9; m.color.set('#ffd8b0'); g.add(s); break; }
    case 'smallKey': case 'bigKey': case 'bigKey2': case 'bigKey3': case 'bigKey4': {
      const big = type !== 'smallKey', wind = type === 'bigKey2' || type === 'bigKey3'; const km = mat(type === 'bigKey4' ? '#e88a4a' : type === 'bigKey3' ? '#a8ece0' : wind ? '#c8e4f4' : big ? '#e8b838' : '#c8ccd4', { m: 0.9, r: 0.3, e: wind ? '#2a6a9a' : big ? '#a06010' : '#202428', ei: 0.4 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(big ? 0.18 : 0.12, big ? 0.05 : 0.035, 8, 16), km); ring.position.y = 0.25; g.add(ring);
      g.add(mesh(new THREE.BoxGeometry(0.06, big ? 0.6 : 0.42, 0.05), km, 0, big ? -0.1 : 0, 0));
      g.add(mesh(new THREE.BoxGeometry(0.16, 0.06, 0.05), km, 0.08, big ? -0.32 : -0.17, 0)); g.add(mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), km, 0.06, big ? -0.2 : -0.08, 0));
      if (big) { const gem = mesh(new THREE.OctahedronGeometry(0.07), wind ? mat('#80e0ff', { e: '#30a0ff', ei: 1.8 }) : mat('#ff3060', { e: '#ff1040', ei: 1.5 }), 0, 0.25, 0); g.add(gem); }
      break;
    }
    case 'cipolla': {
      // a pocket watch with a lid, a crown and hands that go the wrong way
      const sil = mat('#d8d4cc', { m: 0.95, r: 0.22 }), gold = mat('#e0b050', { m: 0.9, r: 0.25 }), ink = mat('#2a2230', { r: 0.5 }), face = mat('#f6edd6', { e: '#ffe0a0', ei: 0.25, r: 0.5 }), W = new THREE.Group(); g.add(W); W.rotation.x = 0.15;
      const c = mesh(new THREE.SphereGeometry(0.3, 32, 20), sil, 0, 0, 0); c.scale.z = 0.42; W.add(c); W.add(mesh(new THREE.TorusGeometry(0.29, 0.03, 10, 40), gold, 0, 0, 0.05)); const f = mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 40), face, 0, 0, 0.115); f.rotation.x = Math.PI / 2; W.add(f);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, t = mesh(new THREE.BoxGeometry(0.014, i % 3 ? 0.03 : 0.055, 0.01), ink, Math.sin(a) * 0.215, Math.cos(a) * 0.215, 0.143); t.rotation.z = -a; W.add(t); } const h1 = mesh(new THREE.BoxGeometry(0.018, 0.17, 0.01), ink, 0, 0.075, 0.147); W.add(h1); const h2 = mesh(new THREE.BoxGeometry(0.024, 0.11, 0.01), ink, -0.045, 0.02, 0.15); h2.rotation.z = 1.15; W.add(h2); W.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), gold, 0, 0, 0.15));
      W.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 14), gold, 0, 0.33, 0)); W.add(mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 24), gold, 0, 0.43, 0));
      break;
    }
    case 'gauntlet': {
      // leather glove with a brass cuff and a spiral wind crystal on the back
      const lea = mat('#6a4a30', { r: 0.8 }), brass = mat('#d0a050', { m: 0.85, r: 0.3 }), cry = mat('#bfeaff', { e: '#40b0ff', ei: 1.6, r: 0.2 });
      const palm = mesh(new THREE.BoxGeometry(0.34, 0.36, 0.14), lea, 0, 0, 0); g.add(palm);
      for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(0.035, 0.16, 3, 6), lea, -0.12 + i * 0.08, 0.27 - Math.abs(i - 1.5) * 0.02, 0); g.add(f); }
      const th = mesh(new THREE.CapsuleGeometry(0.038, 0.12, 3, 6), lea, -0.2, 0.04, 0.02); th.rotation.z = 0.8; g.add(th);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.18, 14, 1, true), brass); cuff.position.y = -0.26; cuff.scale.z = 0.6; g.add(cuff);
      const gem = mesh(new THREE.OctahedronGeometry(0.08), cry, 0, 0.02, 0.09); g.add(gem);
      const sw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 5, 20, Math.PI * 1.5), brass); sw.position.set(0, 0.02, 0.08); g.add(sw);
      break;
    }
    case 'windHeart': {
      const core = sphere(0.22, mat('#e8f8ff', { e: '#60c8ff', ei: 2.2 }), 0, 0, 0); g.add(core);
      for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34 + i * 0.05, 0.015, 6, 28), mat('#c8ecff', { e: '#80d0ff', ei: 1.4 })); r.rotation.set(i * 1.1, i * 0.7, 0); g.add(r); }
      break;
    }
    case 'postBag': {
      // a leather satchel with its flap, buckle and strap, and a letter peeking out
      const lea = mat('#8a5a32'), dark = mat('#5a3a20'), bag = new THREE.Group(); bag.scale.setScalar(0.62); g.add(bag);
      bag.add(mesh(new THREE.BoxGeometry(0.62, 0.46, 0.22), lea, 0, 0, 0));
      const flap = mesh(new THREE.BoxGeometry(0.64, 0.3, 0.04), dark, 0, 0.1, 0.12); flap.rotation.x = -0.12; bag.add(flap);
      bag.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), mat('#d8b040', { e: '#806010', ei: 0.3 }), 0, -0.02, 0.15));
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 6, 20, Math.PI), dark); strap.position.y = 0.2; bag.add(strap);
      bag.add(mesh(new THREE.BoxGeometry(0.4, 0.26, 0.012), mat('#f4ead2'), 0.04, 0.26, -0.03));
      break;
    }
    case 'lens': { const l = greatLens(0.55); g.add(l); break; }
    case 'goldTack': { // a golden horseshoe with its nails
      const au = mat('#e8b830', { m: 0.85, r: 0.25, e: '#7a4a00', ei: 0.35 }), shoe = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 10, 30, Math.PI * 1.5), au); shoe.rotation.z = -Math.PI * 0.25; shoe.scale.z = 0.6; g.add(shoe);
      for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.18 + i * Math.PI * 0.227; g.add(mesh(new THREE.SphereGeometry(0.024, 8, 6), mat('#6a4a10', { m: 0.6 }), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.045)); } break;
    }
    case 'glider': { const k = makeGlider(); k.scale.setScalar(0.36); k.position.y = -0.05; k.rotation.set(0.35, 0.5, 0); g.add(k); break; }
    case 'spyglass': {
      const brass = mat('#c9983a', { m: 0.8, r: 0.28 }), lea = mat('#5a3422', { r: 0.8 }), tube = new THREE.Group(); tube.rotation.z = -0.9; g.add(tube);
      for (const [r, h, y, m] of [[0.1, 0.34, -0.28, lea], [0.085, 0.3, 0.02, brass], [0.07, 0.26, 0.28, brass]]) tube.add(mesh(new THREE.CylinderGeometry(r, r, h, 18), m, 0, y, 0));
      for (const [r, y] of [[0.115, -0.45], [0.112, -0.12], [0.098, 0.16], [0.084, 0.41]]) tube.add(mesh(new THREE.CylinderGeometry(r, r, 0.045, 18), brass, 0, y, 0));
      tube.add(mesh(new THREE.SphereGeometry(0.09, 14, 8), mat('#bfe8f4', { r: 0.05, e: '#60b0d0', ei: 0.5 }), 0, -0.45, 0)); break;
    }
    case 'sword': { const s = makeSword(); s.position.y = -0.5; g.add(s); break; }
    case 'gear': { const s = makeSword(); s.position.set(-0.32, -0.5, 0); s.rotation.z = 0.25; g.add(s); const sh = makeShield(); sh.position.set(0.3, 0, 0.05); sh.rotation.y = -0.35; g.add(sh); break; }
    case 'shield': { const s = makeShield(); g.add(s); break; }
    case 'bow': { const b = makeBow(); b.rotation.y = Math.PI / 2; g.add(b); break; }
    case 'flute': { const f = makeFlute(); f.scale.setScalar(1.6); g.add(f); break; }
    case 'potion': {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.6, roughness: 0.05, transparent: true, opacity: 0.5 })); g.add(b);
      g.add(sphere(0.16, mat('#ff4060', { e: '#ff2040', ei: 0.8 }), 0, -0.02, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.15, 10), b.material, 0, 0.22, 0)); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 8), mat('#8a5a3a'), 0, 0.31, 0));
      break;
    }
    case 'seed': { const s = sphere(0.25, mat('#ffe8a0', { e: '#ffc040', ei: 1.8 }), 0, 0, 0); g.add(s); for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#80e060', { e: '#40a020', ei: 0.6 })); l.scale.set(0.5, 1, 0.2); l.position.set(Math.cos(i * 2.1) * 0.2, 0.25, Math.sin(i * 2.1) * 0.2); l.rotation.z = Math.cos(i * 2.1) * -0.6; l.rotation.x = Math.sin(i * 2.1) * 0.6; g.add(l); } break; }
    case 'firefly': { const s = sphere(0.12, mat('#fff0a0', { e: '#ffd040', ei: 3 }), 0, 0, 0); g.add(s); break; }
  }
  return g;
}

// ---------------------------------------------------------------- PICKUP
export class Pickup {
  constructor(game, type, pos, o = {}) {
    this.game = game; this.type = type; this.alive = true; this.pickup = true;
    this.pos = pos.clone(); this.vel = new THREE.Vector3((Math.random() - 0.5) * 3, o.persistent ? 0 : 5, (Math.random() - 0.5) * 3);
    this.obj = makeItemModel(type); this.obj.position.copy(this.pos);
    this.life = o.persistent ? Infinity : 14; this.t = 0; this.persistent = !!o.persistent; this.onPick = o.onPick; this.radius = 0.3;
    if (o.persistent) this.vel.set(0, 0, 0);
    this.float = o.float ?? 0;
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.t += dt; this.life -= dt;
    if (this.life <= 0) { this.remove = true; return; }
    const ground = g.level.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.3);
    if (!this.persistent) {
      this.vel.y -= 20 * dt; this.pos.addScaledVector(this.vel, dt);
      if (this.pos.y < ground + 0.3) { this.pos.y = ground + 0.3; this.vel.y = Math.abs(this.vel.y) > 2 ? -this.vel.y * 0.4 : 0; this.vel.x *= 0.6; this.vel.z *= 0.6; }
    }
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z), dy = p.pos.y + 0.8 - this.pos.y;
    let pull = false;
    if (this.t > 0.35 && d < 1.6 && Math.abs(dy) < 1.8 && p.state !== 'dead') {
      // magnet: it spins up, hops toward Arin's chest and shrinks into the pickup
      pull = true;
      this.pos.x += (p.pos.x - this.pos.x) * Math.min(1, dt * 10); this.pos.z += (p.pos.z - this.pos.z) * Math.min(1, dt * 10);
      if (!this.persistent) { this.vel.y = Math.max(0, this.vel.y); this.pos.y += (p.pos.y + 1.0 - this.pos.y) * Math.min(1, dt * 8); }
      if (d < 0.7) { this.collect(); return; }
    }
    this.obj.position.copy(this.pos); this.obj.position.y += Math.sin(this.t * 3) * 0.08 + this.float;
    this.obj.rotation.y += dt * (pull ? 10 : 2.5);
    if (this.scale0 === undefined) this.scale0 = this.obj.scale.x;
    this.obj.scale.setScalar(this.scale0 * (pull ? 0.4 + 0.6 * Math.max(0, Math.min(1, (d - 0.7) / 0.6)) : 1));
    this.obj.visible = this.life > 3 || Math.floor(this.t * 10) % 2 === 0;
  }
  collect() {
    const g = this.game, S = g.save; this.remove = true;
    // gems picked up in a row climb a semitone each (up to seven), like a little scale
    if (/^gem/.test(this.type)) { g.gemChain = g.time - (g.gemChainT ?? -9) < 1.2 ? Math.min(7, (g.gemChain || 0) + 1) : 0; g.gemChainT = g.time; }
    const up = 2 ** ((g.gemChain || 0) / 12);
    const luck = mealGives(S, 'fortuna') ? 2 : 1;
    switch (this.type) {
      case 'gem': S.gems = Math.min(999, S.gems + 1 * luck); g.audio.play('gem', { pitch: up }); break;
      case 'gem5': S.gems = Math.min(999, S.gems + 5 * luck); g.audio.play('gem', { pitch: 1.12 * up }); g.ui.gemPlus(5 * luck); break;
      case 'gem20': S.gems = Math.min(999, S.gems + 20 * luck); g.audio.play('gem', { pitch: 1.25 * up }); g.ui.gemPlus(20 * luck); break;
      case 'heart': S.hp = Math.min(S.maxHp, S.hp + 4); g.audio.play('heart'); break;
      case 'arrows': if (S.items.bow) { S.arrows = Math.min(S.maxArrows, S.arrows + 5); } g.audio.play('pickup'); break;
      case 'firefly': g.collectFirefly(this); break;
      default: g.audio.play('pickup');
    }
    g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 10, velSpread: 1.5, color: GEM_COLORS[this.type] || '#ffffff', color2: '#ffffff', size: 0.15, size1: 0, life: 0.4 });
    this.onPick && this.onPick();
    g.ui.updateHud();
  }
}

// ---------------------------------------------------------------- CHEST
export class Chest {
  constructor(game, x, z, yaw, content, flag, o = {}) {
    this.game = game; this.content = content; this.flag = flag; this.big = !!o.big;
    const y = o.y ?? game.level.collision.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z); this.yaw = yaw; this.alive = true;
    const s = this.big ? 1.35 : 1;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = yaw; this.obj.scale.setScalar(s);
    const M = mats();
    const wood = this.big ? mat('#5a2e5e', { r: 0.7 }) : M.wood; const trim = this.big ? mat('#e0b040', { m: 0.9, r: 0.3 }) : mat('#8a8c90', { m: 0.8, r: 0.35 });
    this.obj.add(mesh(new THREE.BoxGeometry(1.1, 0.6, 0.75), wood, 0, 0.3, 0));
    for (const sx of [-0.5, 0.5]) this.obj.add(mesh(new THREE.BoxGeometry(0.08, 0.62, 0.78), trim, sx, 0.3, 0));
    this.lid = new THREE.Group(); this.lid.position.set(0, 0.6, -0.37); this.obj.add(this.lid);
    const lidM = new THREE.Mesh(new THREE.CylinderGeometry(0.375, 0.375, 1.1, 14, 1, false, 0, Math.PI), wood); lidM.rotation.z = Math.PI / 2; lidM.position.z = 0.375; lidM.castShadow = true; this.lid.add(lidM);
    for (const sx of [-0.5, 0.5]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.08, 14, 1, false, 0, Math.PI), trim); b.rotation.z = Math.PI / 2; b.position.set(sx, 0, 0.375); this.lid.add(b); }
    this.lid.add(mesh(new THREE.BoxGeometry(0.16, 0.2, 0.06), trim, 0, 0.0, 0.77));
    this.glow = new VLight('#ffd890', 0, 4); this.glow.position.set(0, 1, 0); this.obj.add(this.glow);
    this.opened = !!(flag && game.save.flags[flag]);
    if (this.opened) this.lid.rotation.x = -1.9;
    this.visible = o.hidden ? false : true; this.obj.visible = this.visible;
    this.collider = game.level.collision.addBox(x, z, 0.6 * s, 0.42 * s, yaw, y - 1, y + 0.9 * s, { dynamic: true, top: false });
    this.collider.enabled = this.visible;
    this.interact = { label: 'Apri', range: 2.0, front: true, can: () => this.visible && !this.opened, do: () => this.open() };
    this.t = 0; this.revealFlag = o.revealFlag || null;
    if (this.revealFlag) this.syncReveal();
  }
  // a secret chest stands where its secret has been found: shown at once after a load, hidden again in a new game
  syncReveal() {
    const on = !!this.game.save.flags[this.revealFlag];
    if (on === this.visible || this.revealT !== undefined) return;
    this.visible = on; this.obj.visible = on; this.collider.enabled = on; if (on) this.obj.scale.setScalar(this.big ? 1.35 : 1);
  }
  reveal() {
    const g = this.game; if (this.revealFlag) g.save.flags[this.revealFlag] = true;
    this.visible = true; this.obj.visible = true; this.collider.enabled = true; this.obj.scale.setScalar(0.01); this.revealT = 0;
    g.audio.play('secret'); g.particles.magic(this.pos.x, this.pos.y + 0.5, this.pos.z, '#ffe0a0', 40);
  }
  open() {
    const g = this.game; if (this.opened) return;
    // player must be roughly in front
    this.opened = true; if (this.flag) g.save.flags[this.flag] = true;
    g.audio.play('chestOpen');
    this.opening = 0;
    g.itemGet(this.content, this);
  }
  update(dt) {
    this.t += dt;
    if (this.revealFlag) this.syncReveal();
    if (this.revealT !== undefined) { this.revealT += dt; const s = (this.big ? 1.35 : 1) * Math.min(1, this.revealT / 0.5); this.obj.scale.setScalar(Math.max(0.01, s)); if (this.revealT > 0.5) this.revealT = undefined; }
    if (this.opening !== undefined) {
      this.opening += dt;
      this.lid.rotation.x = -Math.min(1.9, this.opening * 3);
      this.glow.intensity = Math.max(0, 6 - this.opening * 3);
      if (this.opening < 1.2 && rate(0.5, dt)) this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 0.7, z: this.pos.z, count: 1, spread: 0.3, vy: 1.5, velSpread: 0.3, color: '#ffe8a0', size: 0.2, size1: 0, life: 0.8 });
      if (this.opening > 2) this.opening = undefined;
    }
  }
}

// ---------------------------------------------------------------- POT
export class Pot {
  constructor(game, x, z, o = {}) {
    this.game = game; this.alive = true; this.radius = 0.4; this.height = 0.8;
    const y = o.y ?? game.level.collision.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z);
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.15 + Math.sin(t * Math.PI) * 0.3 + (t > 0.85 ? 0.06 : 0), t * 0.8)); }
    this.obj = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat(o.color || '#b8784a', { r: 0.8 })); this.obj.castShadow = true; this.obj.receiveShadow = true;
    this.obj.position.copy(this.pos);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 14), mat('#8a5434')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.8; this.obj.add(rim);
    this.collider = game.level.collision.addCircle(x, z, 0.38, y - 1, y + 0.8, { dynamic: true });
    this.drop = o.drop;
  }
  hurt(dmg, info) {
    if (!this.alive) return false;
    const g = this.game; this.alive = false; this.remove = true; this.collider.enabled = false;
    g.audio.play('pot'); g.particles.shards(this.pos.x, this.pos.y + 0.4, this.pos.z);
    const r = Math.random();
    const drop = (typeof this.drop === 'function' ? this.drop() : this.drop) || (r < 0.3 ? 'gem' : r < 0.45 ? (g.save.hp < g.save.maxHp ? 'heart' : 'gem5') : r < 0.55 && g.save.items.bow ? 'arrows' : null);
    if (drop) g.spawnPickup(drop, this.pos.clone().add(new THREE.Vector3(0, 0.4, 0)));
    return 'soft';
  }
  update() {}
}

// ---------------------------------------------------------------- BUSH
let bushGeo = null;
export class Bush {
  constructor(game, x, z, o = {}) {
    this.game = game; this.alive = true; this.radius = 0.55; this.height = 0.9;
    const y = game.level.collision.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z);
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = Math.random() * 6;
    this.obj.add(bushModel(o.berries)); this.obj.scale.setScalar(0.9 + Math.random() * 0.3);
    if (o.berries) for (let i = 0; i < 5; i++) { const s = sphere(0.06, mat('#e83050'), Math.cos(i * 1.3) * 0.45, 0.6 + (i % 2) * 0.2, Math.sin(i * 1.3) * 0.45); this.obj.add(s); }
    this.collider = game.level.collision.addCircle(x, z, 0.5, y - 1, y + 0.9, { dynamic: true });
  }
  hurt() {
    if (!this.alive) return false;
    const g = this.game; this.alive = false; this.remove = true; this.collider.enabled = false;
    g.audio.play('grass'); g.particles.leaves(this.pos.x, this.pos.y + 0.5, this.pos.z, 18);
    const r = Math.random();
    if (r < 0.25) g.spawnPickup('gem', this.pos.clone().add(new THREE.Vector3(0, 0.4, 0)));
    else if (r < 0.33 && g.save.hp < g.save.maxHp) g.spawnPickup('heart', this.pos.clone().add(new THREE.Vector3(0, 0.4, 0)));
    else if (r < 0.38 && g.save.items.bow) g.spawnPickup('arrows', this.pos.clone().add(new THREE.Vector3(0, 0.4, 0)));
    return 'soft';
  }
  update() {}
}

// ---------------------------------------------------------------- SWITCHES
export class CrystalSwitch {
  constructor(game, x, z, onHit, o = {}) {
    this.game = game; this.alive = true; this.radius = 0.5; this.height = 2; this.onHit = onHit; this.on = false;
    const y = game.level.collision.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z); this.aimY = 1.6;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.obj.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.1, 8), mat('#6a6872'), 0, 0.55, 0));
    this.crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({ color: '#ff6080', emissive: '#ff2050', emissiveIntensity: 1.2, roughness: 0.1, flatShading: true }));
    this.crystal.position.y = 1.65; this.crystal.scale.set(1, 1.4, 1); this.obj.add(this.crystal);
    this.collider = game.level.collision.addCircle(x, z, 0.5, y - 1, y + 2, { dynamic: true });
    this.cool = 0; this.t = 0;
  }
  hurt() {
    if (this.cool > 0) return false;
    this.cool = 0.6; this.on = !this.on;
    const c = this.on ? '#40a0ff' : '#ff6080';
    this.crystal.material.color.set(c); this.crystal.material.emissive.set(c);
    this.game.audio.play('crystal'); this.game.particles.spark(this.pos.x, this.pos.y + 1.6, this.pos.z);
    this.onHit && this.onHit(this.on);
    return 'soft';
  }
  update(dt) { this.t += dt; this.cool -= dt; this.crystal.rotation.y += dt * 1.5; this.crystal.position.y = 1.65 + Math.sin(this.t * 2) * 0.08; }
}

export class EyeSwitch {
  constructor(game, x, y, z, yaw, onOpen) {
    this.game = game; this.alive = true; this.radius = 0.6; this.height = 1.2; this.arrowRadius = 0.7; this.onOpen = onOpen; this.open = false;
    this.pos = new THREE.Vector3(x, y - 0.6, z); this.aimY = 0.6;
    this.obj = new THREE.Group(); this.obj.position.set(x, y, z); this.obj.rotation.y = yaw;
    this.obj.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.25, 16), mat('#5a5862'), 0, 0, 0)).children[0].rotation.x = Math.PI / 2;
    this.eye = sphere(0.5, mat('#fff4e0', { e: '#ffd060', ei: 0.3 }), 0, 0, 0.12); this.obj.add(this.eye);
    this.pupil = sphere(0.2, mat('#201008', { e: '#ff4000', ei: 0.8 }), 0, 0, 0.55); this.obj.add(this.pupil);
    this.lidT = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5a5862')); this.lidT.rotation.x = Math.PI / 2 - 0.4; this.lidT.position.z = 0.12; this.obj.add(this.lidT);
    this.t = 0;
  }
  get targetable() { return !this.open; }
  hurt(dmg, info) {
    if (this.open) return false;
    if (!info || info.kind !== 'arrow') return 'blocked';
    this.open = true; this.game.audio.play('switch'); this.game.particles.magic(this.obj.position.x, this.obj.position.y, this.obj.position.z, '#ffd060', 20);
    this.pupil.material = mat('#103020', { e: '#40ff80', ei: 2 });
    this.onOpen && this.onOpen();
    return true;
  }
  update(dt) { this.t += dt; if (!this.open) this.pupil.position.x = Math.sin(this.t * 1.3) * 0.15; else this.pupil.position.x = 0; this.lidT.rotation.x = this.open ? Math.PI / 2 - 1.5 : Math.PI / 2 - 0.4 - Math.max(0, Math.sin(this.t * 0.7)) * 0.2; }
}

// a found secret shows its chest a moment later (game time, so a pause waits); a secret found but whose chest never
// showed (the game closed in between) shows it at once
function revealLater(o, on, dt) {
  if (!o.chest) return;
  if (o.revealIn !== undefined) { o.revealIn -= dt; if (o.revealIn <= 0) { o.revealIn = undefined; o.chest.reveal(); } }
  else if (on && !o.game.save.flags[o.chest.revealFlag]) o.chest.reveal();
}
// a stone eye out in the valley: an arrow opens it for good (its flag), and it reveals a secret chest
export class ValleyEye extends EyeSwitch {
  constructor(game, x, y, z, yaw, flag, chest) {
    super(game, x, y, z, yaw, null);
    this.flag = flag; this.chest = chest; this.secret = true; this.yaw = yaw;
    this.onOpen = () => { game.save.flags[flag] = true; this.revealIn = 0.6; };
    if (game.save.flags[flag]) this.setOpen(true);
  }
  setOpen(on) {
    this.open = on; this.pupil.material = on ? mat('#103020', { e: '#40ff80', ei: 2 }) : mat('#201008', { e: '#ff4000', ei: 0.8 });
  }
  update(dt) { const on = !!this.game.save.flags[this.flag]; if (on !== this.open) this.setOpen(on); super.update(dt); revealLater(this, on, dt); }
}

// a carved standing stone that remembers a melody: its notes are cut in the stone, and the right song played
// close by wakes it (its rune lights up) and reveals a secret chest
export class SongStone {
  constructor(game, x, z, yaw, song, flag, chest, lines, SONGS) {
    this.game = game; this.alive = true; this.song = song; this.flag = flag; this.chest = chest; this.secret = true;
    const y = game.level.collision.heightAt(x, z); this.pos = new THREE.Vector3(x, y, z); this.yaw = yaw;
    const M = mats(), def = SONGS[song], col = new THREE.Color(def.color);
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = yaw;
    this.obj.add(mesh(new THREE.BoxGeometry(1.6, 0.32, 1.0), M.stone, 0, 0.1, 0));
    const st = mesh(new THREE.BoxGeometry(1.15, 2.2, 0.46), M.stoneMoss, 0, 1.36, 0); st.rotation.z = 0.03; this.obj.add(st);
    const cap = mesh(new THREE.BoxGeometry(1.25, 0.22, 0.56), M.stone, 0, 2.52, 0); cap.rotation.z = 0.03; this.obj.add(cap);
    this.runeMat = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.45), emissive: col, emissiveIntensity: 0.08, roughness: 0.6 });
    const rune = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.27, 24), this.runeMat); rune.position.set(0, 1.85, 0.235); this.obj.add(rune);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), this.runeMat); dot.position.set(0, 1.85, 0.236); this.obj.add(dot);
    // the melody cut into the stone, one notch per note, higher notes higher up (as on the ruins' tablet)
    this.notes = [];
    def.notes.forEach((n, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.065, 10), this.runeMat); m.position.set(-0.4 + i * 0.16, 0.78 + n * 0.1, 0.236); this.obj.add(m); this.notes.push(m); });
    this.light = new VLight(def.color, 0, 6); this.light.position.set(0, 1.9, 0.8); this.obj.add(this.light);
    this.collider = game.level.collision.addBox(x, z, 0.62, 0.3, yaw, y - 1, y + 2.7, { cam: true });
    this.interact = { label: 'Esamina', range: 2.4, front: true, can: () => true, do: () => game.say(game.save.flags[flag] ? [{ s: 'Pietra del canto', t: 'La runa brilla ancora: la pietra ricorda la melodia che le hai suonato.' }]
      : game.save.songs[song] ? [...lines, { s: '', t: song === 'sun' ? 'Quelle note le conosci: è il Canto del Sole.' : 'Quelle note le conosci: è il Canto della Brezza.' }] : lines) };
    this.glow = game.save.flags[flag] ? 1 : 0; this.t = 0;
  }
  // played close by: the right song wakes the stone (and is not heard elsewhere), any other leaves it silent
  onSong(id) {
    const g = this.game, p = g.player; if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) > 7) return false;
    if (id !== this.song || g.save.flags[this.flag]) return false;
    g.save.flags[this.flag] = true; this.waking = 0;
    g.audio.play('secret'); g.particles.magic(this.pos.x, this.pos.y + 1.9, this.pos.z, '#' + this.runeMat.emissive.getHexString(), 36);
    g.ui.toast('La pietra riconosce la melodia: la runa si accende.', 2600);
    this.revealIn = 1.0;
    return true;
  }
  update(dt) {
    this.t += dt; const on = !!this.game.save.flags[this.flag];
    this.glow = damp(this.glow, on ? 1 : 0, this.waking !== undefined ? 1.5 : 8, dt);
    const pulse = on ? 0.85 + Math.sin(this.t * 1.6) * 0.15 : 1;
    this.runeMat.emissiveIntensity = 0.08 + this.glow * 1.6 * pulse; this.light.intensity = this.glow * 1.8 * pulse;
    revealLater(this, on, dt);
    if (this.waking !== undefined) { this.waking += dt; if (this.waking > 3) this.waking = undefined; else if (rate(0.6, dt)) this.game.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 1.2, y: this.pos.y + 0.6 + Math.random() * 1.8, z: this.pos.z + (Math.random() - 0.5) * 1.2, count: 1, vy: 1.1, velSpread: 0.2, color: '#' + this.runeMat.emissive.getHexString(), color2: '#ffffff', size: 0.14, size1: 0, life: 1.1 }); }
  }
}

// ---------------------------------------------------------------- NPC
const CALM = new THREE.Vector3();
export class NPC {
  constructor(game, x, z, o) {
    this.game = game; this.alive = true; this.npc = true; this.name = o.name;
    this.rigged = !!(o.rig && rigsReady());
    this.H = this.rigged ? new Rig(o.rig.model, o.rig) : new Humanoid(o.look); if (this.rigged && o.rig.hair) comb(this.H, o.rig.hair[0], o.rig.hair[1]);
    this.rigIdle = o.rig && o.rig.idle;
    this.obj = this.H.root;
    const y = game.level.collision.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z); this.yaw = o.yaw || 0; this.baseYaw = this.yaw;
    this.radius = 0.45; this.height = 1.8;
    this.collider = game.level.collision.addCircle(x, z, 0.45, y - 1, y + 2, { dynamic: true, owner: this });
    this.interact = { label: o.label || (o.name ? 'Parla con ' + (/^Maestr/.test(o.name) ? 'la ' : '') + o.name : 'Parla'), range: 2.4, can: () => !o.can || o.can(), do: () => (game.silence?.on ? game.silence.mute(this) : game.festa?.on ? game.story.festaTalk(this) : this.meet(o)) };
    this.path = o.path; this.pathI = 0; this.wait = 0; this.speed = o.speed || 1.4;
    this.extra = o.extra; if (this.extra && !this.rigged) this.extra(this);
    this.obj.position.copy(this.pos);
    for (const a of this.H.arms) a.sh.rotation.order = 'YXZ';
    this.talking = false;
    this.marker = o.marker;
  }
  // a word about the mask first, then whatever there is to say
  meet(o) { if (this.game.treno?.ha(this.name)) return this.game.treno.rende(this); const M = this.game.masks; return M?.on && !M.S.said[this.name === 'Pia' ? 'Pia ' + M.on : this.name] ? M.react(this).then(() => o.talk(this)) : o.talk(this); }
  update(dt) {
    const g = this.game, p = g.player;
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    let sp = 0; const J = g.giornata ? g.giornata.drive(this, dt, d) : null;
    if (J) sp = J.sp;
    else if (this.guarda) this.yaw = this.guarda; // looking at something, whoever is near
    else if (this.talking || d < 3.2) {
      this.yaw = dampAngle(this.yaw, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z), 5, dt);
    } else if (this.path) {
      const t = this.path[this.pathI];
      const dx = t[0] - this.pos.x, dz = t[1] - this.pos.z; const dd = Math.hypot(dx, dz);
      if (dd < 0.4) { this.wait += dt; if (this.wait > 2.5) { this.wait = 0; this.pathI = (this.pathI + 1) % this.path.length; } }
      else { this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 5, dt); sp = this.speed; this.pos.x += Math.sin(this.yaw) * sp * dt; this.pos.z += Math.cos(this.yaw) * sp * dt; this.pos.y = g.level.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.5); g.level.collision.setBox ? (this.collider.x = this.pos.x, this.collider.z = this.pos.z) : 0; }
    } else this.yaw = dampAngle(this.yaw, this.baseYaw, 2, dt);
    if (this.rigged) { this.H.locomote(dt, sp, { idle: J && J.idle ? J.idle : this.talking ? 'Idle' : (this.rigIdle || 'Idle') }); this.H.talk(dt, this.talking && g.ui.typing); if (d < 40) this.H.update(dt); }
    else {
      this.H.locomote(dt, sp, { noArms: !!this.pose });
      if (this.pose) this.pose(this, dt);
      this.H.talk(dt, this.talking && g.ui.typing);
    }
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw; if (J) this.obj.position.y += J.lift;
    this.collider.x = this.pos.x; this.collider.z = this.pos.z;
    if (this.rigged) { // a smile when Arin comes by, and hair in the wind
      if (d > 6) this.met = 0; else if (d < 3.4) this.met = (this.met || 0) + dt; this.H.eyes = this.met > 0.25 && this.met < 1.7 && !g.silence?.on ? 'happy' : null;
      if (d < 24 && this.H.hair) { this.obj.updateMatrixWorld(true); this.H.hair.update(dt, p.air || CALM); }
    }
  }
}

// ---------------------------------------------------------------- SIGN (interactable only)
export class Readable {
  constructor(game, x, z, lines, o = {}) {
    this.game = game; this.alive = true; this.pos = new THREE.Vector3(x, game.level.collision.heightAt(x, z), z);
    this.obj = new THREE.Group();
    this.interact = { label: o.label || 'Leggi', range: 2.2, can: () => true, do: () => game.say(lines) };
  }
  update() {}
}

// ---------------------------------------------------------------- FIREFLY (golden, night only)
export class GoldenFirefly {
  constructor(game, x, z, id) {
    this.game = game; this.id = id; this.alive = true;
    const y = game.level.collision.heightAt(x, z) + 1.3;
    this.base = new THREE.Vector3(x, y, z); this.pos = this.base.clone();
    this.obj = makeItemModel('firefly'); this.t = Math.random() * 10;
    this.light = new VLight('#ffd060', 0, 6); this.obj.add(this.light);
  }
  update(dt) {
    const g = this.game; this.t += dt;
    const night = g.level.sky && g.level.sky.isNight;
    const vis = night && !g.save.flags['firefly' + this.id];
    this.obj.visible = vis;
    if (!vis) return;
    this.pos.set(this.base.x + Math.sin(this.t * 0.9) * 1.2, this.base.y + Math.sin(this.t * 1.7) * 0.4, this.base.z + Math.cos(this.t * 0.7) * 1.2);
    this.obj.position.copy(this.pos);
    this.light.intensity = 2 + Math.sin(this.t * 6) * 0.8;
    if (rate(0.3, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, spread: 0.05, velSpread: 0.2, color: '#ffe080', size: 0.12, size1: 0, life: 0.6 });
    const p = g.player;
    if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.2 && Math.abs(p.pos.y + 1 - this.pos.y) < 1.5) {
      g.save.flags['firefly' + this.id] = true; g.collectFirefly(this);
    }
  }
}

// ---------------------------------------------------------------- HEART PIECE (4 = one heart)
export class HeartPiece {
  constructor(game, x, z, id, y = null) {
    this.game = game; this.id = id; this.alive = true; this.heartPiece = true;
    const gy = y ?? game.level.collision.heightAt(x, z, 40);
    this.pos = new THREE.Vector3(x, gy + 1.0, z); this.t = Math.random() * 6;
    this.obj = makeItemModel('heartPiece'); this.obj.position.copy(this.pos);
    this.light = new VLight('#ff6078', 1.6, 5, 1.6); this.light.position.y = 0.2; this.obj.add(this.light);
  }
  update(dt) {
    const g = this.game;
    if (g.save.flags['hp' + this.id]) { this.obj.visible = false; return; }
    this.obj.visible = true;
    this.t += dt;
    this.obj.position.y = this.pos.y + Math.sin(this.t * 2.2) * 0.12;
    this.obj.rotation.y += dt * 1.8;
    this.light.intensity = 1.4 + Math.sin(this.t * 4) * 0.4;
    const p = g.player;
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    if (d < 14 && Math.random() < dt * 5) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 0.8, y: this.pos.y - 0.2, z: this.pos.z + (Math.random() - 0.5) * 0.8, count: 1, spread: 0.05, velSpread: 0.15, vy: 0.6, color: '#ff8098', color2: '#fff0f4', size: 0.1, size1: 0, life: 0.9 });
    if (g.mode === 'play' && d < 1.1 && Math.abs(p.pos.y + 0.8 - this.pos.y) < 1.6 && p.state !== 'dead') {
      g.save.flags['hp' + this.id] = true; this.obj.visible = false;
      g.particles.magic(this.pos.x, this.pos.y, this.pos.z, '#ff8098', 30);
      g.itemGetAsync('heartPiece', true);
    }
  }
}

// ---------------------------------------------------------------- PORTAL (blue light)
export class Portal {
  constructor(game, x, y, z, onEnter) {
    this.game = game; this.alive = true; this.pos = new THREE.Vector3(x, y, z); this.onEnter = onEnter; this.t = 0;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.0, 1.6), transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    cyl.position.y = 6; this.obj.add(cyl); this.cyl = cyl;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.4, 2), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; this.obj.add(ring);
    this.light = new VLight('#80e0ff', 8, 12); this.light.position.y = 2; this.obj.add(this.light);
  }
  update(dt) {
    const g = this.game; this.t += dt;
    this.cyl.material.opacity = 0.2 + Math.sin(this.t * 3) * 0.06;
    if (rate(0.6, dt)) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 2, y: this.pos.y + 0.2, z: this.pos.z + (Math.random() - 0.5) * 2, count: 1, vy: 3, velSpread: 0.2, color: '#a0f0ff', size: 0.2, size1: 0, life: 1.5 });
    const p = g.player;
    if (!this.used && this.t > 1 && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.1) { this.used = true; this.onEnter(); }
  }
}

// ---------------------------------------------------------------- TRAINING DUMMY
// The straw dummies by the village gate: they can be locked on, wobble and thud when hit and count the
// combo above their head. They never break and never hit back.
export class TrainingDummy {
  constructor(game, obj) {
    this.game = game; this.obj = obj; this.pos = obj.position.clone();
    this.alive = true; this.targetable = true; this.radius = 0.45; this.height = 2.1; this.aimY = 1.4;
    this.maxHp = 0; this.hp = 0; this.wob = new THREE.Vector2(); this.wobV = new THREE.Vector2(); this.combo = 0; this.comboT = 0;
  }
  hurt(dmg, info) {
    const g = this.game, d = info && info.dir;
    if (d) { const k = 4 + 2.5 * dmg; this.wobV.x += d.z * k; this.wobV.y -= d.x * k; }
    this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 1.3;
    g.audio.play('hit', { pitch: 0.62 + Math.random() * 0.08, vol: 0.8 });
    g.particles.emit({ x: this.pos.x, y: this.pos.y + 1.4, z: this.pos.z, count: 8, spread: 0.2, velSpread: 2, vy: 1.5, color: '#e8d098', color2: '#a08048', size: 0.09, size1: 0.04, life: 0.6, gravity: 6, additive: false });
    this.showCount();
    return 'soft';
  }
  showCount() {
    let el = document.getElementById('dummyhit');
    if (!el) { el = document.createElement('div'); el.id = 'dummyhit'; document.body.appendChild(el); }
    el.textContent = this.combo > 1 ? this.combo + ' colpi!' : '1 colpo'; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    this.labelT = 1.2; this.place(el);
  }
  place(el) {
    const v = new THREE.Vector3(this.pos.x, this.pos.y + 2.6, this.pos.z).project(this.game.camera); v.x *= this.game.secondo.sign;
    el.style.left = ((v.x * 0.5 + 0.5) * innerWidth) + 'px'; el.style.top = ((-v.y * 0.5 + 0.5) * innerHeight) + 'px';
  }
  update(dt) {
    // a damped spring tips the dummy away from the blow and back
    this.wobV.x += (-this.wob.x * 60 - this.wobV.x * 5) * dt; this.wobV.y += (-this.wob.y * 60 - this.wobV.y * 5) * dt;
    this.wob.x += this.wobV.x * dt; this.wob.y += this.wobV.y * dt;
    this.obj.rotation.x = Math.max(-0.45, Math.min(0.45, this.wob.x * 0.3)); this.obj.rotation.z = Math.max(-0.45, Math.min(0.45, this.wob.y * 0.3));
    if (this.comboT > 0) this.comboT -= dt;
    if (this.labelT > 0) { this.labelT -= dt; const el = document.getElementById('dummyhit'); if (el) { if (this.labelT > 0) this.place(el); else el.classList.remove('go'); } }
  }
}
