// Skinned, animated characters (KayKit CC0 models by Kay Lousberg) with a shared animation library.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { metalEnv } from './character.js';
import { noSnow } from '../engine/atmos.js';
import { Face } from './face.js';
const MQ = new THREE.Quaternion(), MA = new THREE.Quaternion(), MP = new THREE.Quaternion(), MD = new THREE.Quaternion(), MI = new THREE.Quaternion(), MV = new THREE.Vector3(), MW = new THREE.Vector3();

const LIB = { models: {}, clips: {}, ready: false, tex: new Map() };
const MODELS = ['Rogue', 'Rogue_Hooded', 'Knight', 'Mage', 'Barbarian', 'Skeleton_Minion', 'Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage',
  'sword_1handed', 'shield_badge_color', 'shield_round_color', 'quiver', 'arrow', 'Skeleton_Blade', 'Skeleton_Axe', 'Skeleton_Shield_Small_A', 'Skeleton_Shield_Large_A', 'Skeleton_Staff', 'Skeleton_Crossbow'];
const BASE = 'assets/chars/';

// Models ship as glTF JSON with the binary buffer embedded as base64 (a type pages can serve). The page's CSP
// refuses fetch() on data: URIs, so the buffer is decoded here and a GLB is assembled in memory for the parser.
async function fetchGLB(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const json = await r.json(); let bin = null;
  for (const b of json.buffers || []) if (b.uri && b.uri.startsWith('data:')) {
    const b64 = b.uri.slice(b.uri.indexOf(',') + 1);
    bin = Uint8Array.fromBase64 ? Uint8Array.fromBase64(b64) : Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    delete b.uri;
  }
  const enc = new TextEncoder(); let jb = enc.encode(JSON.stringify(json));
  const jl = (jb.length + 3) & ~3, bl = bin ? (bin.length + 3) & ~3 : 0;
  const total = 12 + 8 + jl + (bin ? 8 + bl : 0); const out = new Uint8Array(total); const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4e4f534a, true); out.fill(0x20, 20, 20 + jl); out.set(jb, 20);
  if (bin) { const o = 20 + jl; dv.setUint32(o, bl, true); dv.setUint32(o + 4, 0x004e4942, true); out.set(bin, o + 8); }
  return out.buffer;
}

export async function loadRigs(onProgress = () => {}) {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const names = [...MODELS, 'anims', 'dprops', 'vprops']; let done = 0;
  await Promise.all(names.map(async (n) => {
    try {
      const g = await L.parseAsync(await fetchGLB(BASE + n + '.json'), BASE);
      if (n === 'anims') for (const c of g.animations) LIB.clips[c.name] = c;
      else if (n.endsWith('props') || n === 'nature') for (const c of [...g.scene.children]) { c.position.set(0, 0, 0); c.updateMatrix(); LIB.models[c.name] = c; }
      else LIB.models[n] = g.scene;
    } catch (e) { console.warn('rig load failed', n, e); }
    onProgress(++done / names.length);
  }));
  LIB.ready = !!LIB.models.Rogue && !!LIB.clips.Idle;
  if (LIB.ready) buildMasks();
  return LIB.ready;
}
export const rigsReady = () => LIB.ready;
export const hasModel = (n) => !!LIB.models[n];
export const modelSrc = (n) => LIB.models[n];

// ---------------------------------------------------------------- palette recolouring
// KayKit textures are 8×4 grids of vertical gradients. A cell is recoloured keeping its shading ramp.
const hex2rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export function recolorTexture(src, recolor, key) {
  if (LIB.tex.has(key)) return LIB.tex.get(key);
  const img = src.image; const W = img.width, H = img.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
  const cw = W / 8, ch = H / 4;
  for (const k in recolor) {
    const [cx, cy] = k.split(',').map(Number);
    const d = ctx.getImageData(cx * cw, cy * ch, cw, ch); const p = d.data;
    let sum = 0, n = 0;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw * 0.7; x++) { const i = (y * cw + x) * 4; sum += p[i] * 0.3 + p[i + 1] * 0.55 + p[i + 2] * 0.15; n++; }
    const mean = sum / n || 1; const t = hex2rgb(recolor[k]);
    for (let i = 0; i < p.length; i += 4) {
      const l = (p[i] * 0.3 + p[i + 1] * 0.55 + p[i + 2] * 0.15) / mean;
      p[i] = Math.min(255, t[0] * l); p[i + 1] = Math.min(255, t[1] * l); p[i + 2] = Math.min(255, t[2] * l);
    }
    ctx.putImageData(d, cx * cw, cy * ch);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = src.flipY; tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = src.magFilter; tex.minFilter = src.minFilter; tex.anisotropy = 4;
  LIB.tex.set(key, tex); return tex;
}

// ---------------------------------------------------------------- upper-body masks
const S = (a) => new Set(a.map((n) => n.replace(/\./g, '')));
const UPPER = S(['spine', 'chest', 'head', 'upperarm.l', 'lowerarm.l', 'wrist.l', 'hand.l', 'handslot.l', 'upperarm.r', 'lowerarm.r', 'wrist.r', 'hand.r', 'handslot.r']);
const ARMS_R = S(['upperarm.r', 'lowerarm.r', 'wrist.r', 'hand.r', 'handslot.r']);
const ARMS_L = S(['upperarm.l', 'lowerarm.l', 'wrist.l', 'hand.l', 'handslot.l']);
function maskClip(clip, set, suffix) {
  const tracks = clip.tracks.filter((t) => set.has(t.name.split('.').slice(0, -1).join('.')));
  return new THREE.AnimationClip(clip.name + suffix, clip.duration, tracks);
}
function buildMasks() {
  for (const n of ['Blocking', 'Block', '1H_Ranged_Aiming', '2H_Ranged_Aiming', 'Spellcasting', 'Interact', 'Cheer', 'Idle', 'Use_Item', 'Unarmed_Idle', 'Hit_A', '2H_Melee_Idle'])
    if (LIB.clips[n]) { LIB.clips[n + '@up'] = maskClip(LIB.clips[n], UPPER, '@up'); LIB.clips[n + '@L'] = maskClip(LIB.clips[n], ARMS_L, '@L'); LIB.clips[n + '@R'] = maskClip(LIB.clips[n], ARMS_R, '@R'); }
}
export const clipDuration = (n) => (LIB.clips[n] ? LIB.clips[n].duration : 1);

const WEAPON_RE = /Sword|Shield|Axe|Mug|Wand|Staff|Spellbook|Crossbow|Knife|Throwable/;

export function prop(name, scale = 1) {
  const src = LIB.models[name]; if (!src) return null;
  const o = src.clone(true); o.scale.setScalar(scale);
  const metal = /sword|Blade|Axe|shield|Shield/.test(name);
  o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.material = m.material.clone(); m.material.roughness = metal ? 0.42 : 0.7; if (metal) { m.material.metalness = 0.55; m.material.envMap = metalEnv(); m.material.envMapIntensity = 0.9; } } });
  return o;
}

// ---------------------------------------------------------------- Rig
export class Rig {
  // o: { scale, recolor: {'c,r': '#hex'}, show: [node names], hide: [node names], uvMove: {mesh: [fromCell,toCell]} }
  constructor(model, o = {}) {
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.root.add(this.body);
    this.model = SkeletonUtils.clone(LIB.models[model]);
    this.scale = o.scale ?? 0.74;
    this.model.scale.setScalar(this.scale);
    this.body.add(this.model);
    const show = new Set(o.show || []), hide = new Set(o.hide || []);
    const key = model + JSON.stringify(o.recolor || {});
    let mat = null;
    this.meshes = [];
    this.model.traverse((n) => {
      if (!n.isMesh) return;
      if ((WEAPON_RE.test(n.name) && !show.has(n.name)) || hide.has(n.name)) { n.visible = false; return; }
      n.castShadow = true; n.receiveShadow = !!o.receiveShadow; n.frustumCulled = false;
      if (o.uvMove && o.uvMove[n.name]) {
        const [[fx, fy], [tx, ty]] = o.uvMove[n.name];
        n.geometry = n.geometry.clone(); const uv = n.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i), v = uv.getY(i);
          if (Math.floor(u * 8) === fx && Math.floor(v * 4) === fy) uv.setXY(i, u + (tx - fx) / 8, v + (ty - fy) / 4);
        }
        uv.needsUpdate = true;
      }
      if (!mat) {
        mat = n.material.clone(); mat.defines = { ...mat.defines, NOSNOW: '' };
        if (o.recolor && mat.map) mat.map = recolorTexture(mat.map, o.recolor, key);
        mat.roughness = 0.78; mat.metalness = 0; mat.envMapIntensity = 0.6;
        if (o.tint) mat.color.set(o.tint);
        mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); outgoingLight += vec3(1.0, 0.94, 0.82) * rimF * 0.22;\n#include <opaque_fragment>'); };
        mat.customProgramCacheKey = () => 'rig-rim';
        if (o.emissive) { mat.emissive = new THREE.Color(o.emissive); mat.emissiveIntensity = o.emissiveIntensity ?? 1; mat.emissiveMap = mat.map; }
      }
      n.material = /Eyes/.test(n.name) && o.eyeGlow ? new THREE.MeshBasicMaterial({ color: o.eyeGlow, toneMapped: false }) : mat;
      this.meshes.push(n);
    });
    this.material = mat;
    this.bones = {}; this.model.traverse((n) => { if (n.isBone || /handslot/.test(n.name)) this.bones[n.name] = n; });
    for (const k of Object.keys(this.bones)) { const m = k.match(/^(.*?)([lr])$/); if (m && !k.includes('.')) this.bones[m[1] + '.' + m[2]] = this.bones[k]; }
    this.mixer = new THREE.AnimationMixer(this.model);
    this.actions = {}; this.base = null; this.oneShot = null; this.overlays = {};
    this.phase = 0; this.talkT = 0; this.lookYaw = 0;
    this.headBone = this.bones.head;
    this.handR = this.bones['handslot.r']; this.handL = this.bones['handslot.l'];
    this.chest = this.bones.chest;
    // keep compatibility with old procedural code paths that read these
    this.arms = []; this.legs = [];
    this.locoSpeeds = o.locoSpeeds || { walk: 1.9, run: 5.6 };
    if (!o.tint && !o.eyeGlow) this.face = Face.on(this, o.iris);
    this.play(o.idle || 'Idle', { fade: 0 });
    this.mixer.update(Math.random() * 2);
  }
  get head() { return this.headBone; }
  get torso() { return this.chest; }
  action(name) {
    if (!this.actions[name]) { const c = LIB.clips[name]; if (!c) return null; this.actions[name] = this.mixer.clipAction(c); }
    return this.actions[name];
  }
  // looping base layer (locomotion / idles)
  play(name, { fade = 0.22, speed = 1 } = {}) {
    const a = this.action(name); if (!a) return null;
    a.timeScale = speed;
    if (this.base === name) return a;
    const prev = this.base ? this.actions[this.base] : null;
    a.reset(); a.setLoop(THREE.LoopRepeat); a.enabled = true; a.setEffectiveWeight(1); a.play();
    if (prev && fade > 0) { a.crossFadeFrom(prev, fade, false); }
    else if (prev) prev.stop();
    this.base = name;
    return a;
  }
  // one-shot full-body action on top of the base layer; returns the action
  shot(name, { fade = 0.08, speed = 1, dur, clampEnd = true, from = 0, weight = 1 } = {}) {
    const a = this.action(name); if (!a) return null;
    if (this.oneShot && this.oneShot !== a) this.oneShot.fadeOut(fade);
    a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = clampEnd;
    a.timeScale = dur ? (a.getClip().duration - from) / dur : speed;
    a.time = from; a.enabled = true; a.setEffectiveWeight(weight * 40); a.fadeIn(fade); a.play();
    this.oneShot = a; this.oneShotName = name;
    return a;
  }
  stopShot(fade = 0.15) { if (this.oneShot) { this.oneShot.fadeOut(fade); this.oneShot = null; this.oneShotName = null; } }
  // looping masked overlay (e.g. 'Blocking@up'), weight 0..1 smoothed by caller
  overlay(name, w) {
    let a = this.overlays[name];
    if (!a) { if (!LIB.clips[name]) return; a = this.overlays[name] = this.mixer.clipAction(LIB.clips[name]); a.setLoop(THREE.LoopRepeat); a.play(); }
    a.enabled = w > 0.001; a.setEffectiveWeight(w * 25);
  }
  // drive base layer from ground speed
  locomote(dt, sp, o = {}) {
    const S = this.locoSpeeds;
    if (sp < 0.25) this.play(o.idle || 'Idle', { speed: 1 });
    else if (sp < (S.walk + S.run) * 0.5 && !o.forceRun) this.play(o.walk || 'Walking_A', { speed: Math.max(0.5, sp / S.walk) });
    else this.play(o.run || 'Running_A', { speed: Math.max(0.7, Math.min(1.6, sp / S.run)) });
    this.phase += dt * Math.PI * 2 * (sp < 0.25 ? 0 : sp < (S.walk + S.run) * 0.5 ? sp / S.walk / 1.07 : sp / S.run / 0.8 * 2) * 0.5;
  }
  // with a lock-on the body keeps facing the target while the feet go sideways or back: strafe and backpedal
  // clips instead of a forward run that slides (a little hysteresis so the clips do not flicker on diagonals)
  locomoteDir(dt, vx, vz, yaw, o = {}) {
    const S = this.locoSpeeds, sp = Math.hypot(vx, vz);
    if (sp > 0.8) {
      const f = vx * Math.sin(yaw) + vz * Math.cos(yaw), l = -vx * Math.cos(yaw) + vz * Math.sin(yaw);
      const side = /Strafe/.test(this.base || '') ? 0.55 : 0.7, back = this.base === 'Walking_Backwards' ? -0.35 : -0.5;
      if (Math.abs(l) > side * sp) {
        this.play(l > 0 ? 'Running_Strafe_Right' : 'Running_Strafe_Left', { speed: Math.max(0.55, Math.min(1.4, sp / S.run)), fade: 0.18 });
        this.phase += dt * Math.PI * 2 * (sp / S.run / 0.8 * 2) * 0.5; return;
      }
      if (f < back * sp) {
        this.play('Walking_Backwards', { speed: Math.max(0.6, Math.min(1.5, sp / S.walk)), fade: 0.18 });
        this.phase += dt * Math.PI * 2 * (sp / S.walk / 1.07) * 0.5; return;
      }
    }
    this.locomote(dt, sp, o);
  }
  talk(dt, on) { this.talkT = on ? this.talkT + dt : 0; }
  update(dt) {
    // the mixer writes a bone only when its value changes: what was added by hand last time has to be taken away first
    const m = this.aMano ||= new Map(); for (const [b, q] of m) b.quaternion.copy(q); this.mixer.update(dt); this.face?.update(dt); const h = this.headBone; if (h) { const q = m.get(h); q ? q.copy(h.quaternion) : m.set(h, h.quaternion.clone()); }
    if (this.oneShot && !this.oneShot.isRunning() && !this.oneShot.clampWhenFinished) { this.oneShot = null; this.oneShotName = null; }
    // post-animation tweaks
    if (this.headBone) {
      if (this.talkT > 0) { this.headBone.rotation.x += Math.sin(this.talkT * 9) * 0.04; this.headBone.rotation.z += Math.sin(this.talkT * 4.3) * 0.03; }
      if (this.lookYaw) this.headBone.rotation.y += this.lookYaw;
    }
    if (this.verso) for (const n in this.verso) { const b = this.bones[n]; if (b) { const q = m.get(b); q ? q.copy(b.quaternion) : m.set(b, b.quaternion.clone()); this.mira(b, ...this.verso[n]); } } else if (m.size > 1) m.forEach((q, b) => { if (b !== h) m.delete(b); });
  }
  // turns a bone so that it points towards (x, y, z), seen from the body, by the part k
  mira(b, x, y, z, k = 1) {
    this.root.getWorldQuaternion(MQ); b.getWorldQuaternion(MA); b.parent.getWorldQuaternion(MP); MV.set(0, 1, 0).applyQuaternion(MA); MW.set(x, y, z).normalize().applyQuaternion(MQ); MD.setFromUnitVectors(MV, MW); if (k < 1) MD.slerp(MI, 1 - k); b.quaternion.copy(MP.invert().multiply(MD).multiply(MA));
  }
  shotDone() { return !this.oneShot || (!this.oneShot.isRunning()); }
  attach(slot, obj) { const b = this.bones[slot]; if (b) b.add(noSnow(obj)); return obj; }
  setOpacity(a) { if (this.face) this.face.m.opacity = a; for (const m of this.meshes) { m.material.transparent = a < 1; m.material.opacity = a; } }
}
