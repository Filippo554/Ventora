// Living eyes for the people of the valley: a colour, a glint of the sky, lashes; they blink, shut tight when it hurts and
// smile when they are happy. A small patch laid over the painted eyes of the model, that swaps between four drawings.
import * as THREE from 'three';
import { headTris, castOut } from './wear.js';

const EX = 0.2, EY = 0.367, HW = 0.092, HH = 0.1, PATCH = new Map(), TEX = new Map(), STATES = ['open', 'half', 'shut', 'happy'];
function patch(rig, name) {
  if (PATCH.has(name)) return PATCH.get(name); const T = headTris(rig), n = 8, P = [], U = [], I = [], o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, 1); let g = null; if (T) {
    let ok = true; for (const s of [-1, 1]) { const b = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; o.set(s * (EX - HW + u * 2 * HW), EY - HH + v * 2 * HH, 0); const h = castOut(T, o, d); if (!h) { ok = false; continue; } P.push(o.x, o.y, h[0] + 0.0045); U.push(u, v); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = b + j * (n + 1) + i, a = [q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1]; if (s < 0) a.reverse(); I.push(...a); } }
    if (ok) { g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); } }
  PATCH.set(name, g); return g;
}
// one eye, the outer corner on the right; the glints are drawn on the same side for both only roughly, and nobody minds
function draw(state, iris, skin, plain) {
  const S = 160, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), X = (x) => (x - (EX - HW)) / (2 * HW) * S, Y = (y) => (1 - (y - (EY - HH)) / (2 * HH)) * S, k = S / (2 * HW), cx = X(0.2), cy = Y(0.366), rx = 0.059 * k, ry = 0.073 * S / (2 * HH), lash = '#1d1512';
  const lid = () => { const g = c.createRadialGradient(cx, cy, S * 0.38, cx, cy, S * 0.5); g.addColorStop(0, skin); g.addColorStop(1, skin.replace('rgb', 'rgba').replace(')', ',0)')); c.fillStyle = g; c.fillRect(0, 0, S, S); };
  c.lineCap = 'round'; if (state === 'shut' || state === 'happy') { lid(); c.strokeStyle = lash; c.lineWidth = S * 0.055; c.beginPath(); if (state === 'shut') { c.moveTo(cx - rx, cy + ry * 0.12); c.quadraticCurveTo(cx, cy + ry * 0.75, cx + rx * 1.08, cy + ry * 0.05); } else { c.moveTo(cx - rx, cy + ry * 0.4); c.quadraticCurveTo(cx, cy - ry * 0.95, cx + rx, cy + ry * 0.4); } c.stroke(); return cv; }
  lid(); const cut = state === 'half' ? cy - ry * 0.05 : cy - ry * 1.2; c.save(); c.beginPath(); c.rect(0, cut, S, S); c.clip(); c.fillStyle = '#17110f'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.save(); c.beginPath(); c.ellipse(cx, cy, rx * 0.86, ry * 0.88, 0, 0, 7); c.clip(); const g = c.createRadialGradient(cx, cy + ry * 0.95, 0, cx, cy + ry * 0.35, ry * 1.15); g.addColorStop(0, iris); g.addColorStop(0.55, iris); g.addColorStop(1, 'rgba(20,14,12,0)'); c.globalAlpha = 0.95; c.fillStyle = g; c.fillRect(0, 0, S, S); c.globalAlpha = 1; c.fillStyle = '#0d0908'; c.beginPath(); c.ellipse(cx, cy - ry * 0.04, rx * 0.46, ry * 0.5, 0, 0, 7); c.fill(); c.restore();
  if (state === 'open') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(cx - rx * 0.3, cy - ry * 0.42, rx * 0.27, ry * 0.25, 0, 0, 7); c.fill(); c.globalAlpha = 0.75; c.beginPath(); c.ellipse(cx + rx * 0.34, cy + ry * 0.38, rx * 0.13, ry * 0.12, 0, 0, 7); c.fill(); c.globalAlpha = 1; } c.restore();
  c.strokeStyle = lash; c.lineWidth = S * 0.05; c.beginPath(); if (state === 'half') { c.moveTo(cx - rx, cut); c.lineTo(cx + rx * 1.15, cut); } else { c.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.12, Math.PI * 1.93); if (!plain) c.lineTo(cx + rx * 1.24, cy - ry * 0.52); } c.stroke(); return cv;
}
function eyes(iris, skin, plain) { const k = iris + skin + plain; if (!TEX.has(k)) { const o = {}; for (const s of STATES) { const t = new THREE.CanvasTexture(draw(s, iris, skin, plain)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; o[s] = t; } TEX.set(k, o); } return TEX.get(k); }
// the colour of the skin around the eyes, from the painted palette
function skinOf(rig, m) {
  try { const im = rig.material.map.image, uv = m.geometry.attributes.uv, cv = document.createElement('canvas'); cv.width = cv.height = 1; const c = cv.getContext('2d', { willReadFrequently: true }), P = m.geometry.attributes.position, M = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[m.skeleton.bones.indexOf(rig.headBone)], m.bindMatrix), v = new THREE.Vector3(); let best = 9, q = -1; for (let i = 0; i < P.count; i++) { if (Math.floor(uv.getX(i) * 8) || Math.floor(uv.getY(i) * 4)) continue; v.fromBufferAttribute(P, i).applyMatrix4(M); const d = Math.hypot(Math.abs(v.x) - EX, v.y - EY, v.z - 0.44); if (d < best) { best = d; q = i; } } if (q < 0) return null; c.drawImage(im, uv.getX(q) * im.width, uv.getY(q) * im.height, 1, 1, 0, 0, 1, 1); const p = c.getImageData(0, 0, 1, 1).data; return `rgb(${p[0]},${p[1]},${p[2]})`; } catch { return null; }
}
export class Face {
  static on(rig, iris = '#8a5228') { const m = rig.meshes.find((q) => /_Head/.test(q.name)); if (!m || !m.isSkinnedMesh || !rig.headBone || /^Skeleton/.test(m.name)) return null; const g = patch(rig, m.name), s = g && skinOf(rig, m); return s ? new Face(rig, g, eyes(iris, s, /Barb|Knight/.test(m.name))) : null; }
  constructor(rig, g, tex) {
    this.rig = rig; this.tex = tex; const m = this.m = new THREE.MeshStandardMaterial({ map: tex.open, transparent: true, depthWrite: false, roughness: 0.5, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.defines = { ...m.defines, NOSNOW: '' }; const o = this.mesh = new THREE.Mesh(g, m); o.name = 'eyes'; o.receiveShadow = false; o.renderOrder = 1; rig.headBone.add(o); this.s = 'open'; this.t = 0; this.next = 1 + Math.random() * 4; this.twice = false;
  }
  set(s) { if (s !== this.s) { this.s = s; this.m.map = this.tex[s]; } }
  // rig.eyes: 'shut' or 'happy' hold an expression; otherwise they blink now and then
  update(dt) { this.t += dt; const h = this.rig.eyes; if (h) { this.set(h); this.t = 0; return; } const u = this.t - this.next; if (u < 0) return this.set('open'); this.set(u < 0.045 ? 'half' : u < 0.13 ? 'shut' : u < 0.18 ? 'half' : 'open'); if (u >= 0.18) { this.t = 0; this.twice = !this.twice && Math.random() < 0.2; this.next = this.twice ? 0.12 : 1.8 + Math.random() * 3.6; } }
}
