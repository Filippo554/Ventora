// One little theatre, while it lasts: what is on the stage, what the hands are doing, and whether it went well.
// The stage: x from -4 to 4, y from the floor (0) to 4.5, z from -2 to 2. Time runs in seconds of the slowest tempo.
import * as THREE from 'three';
import { clamp, damp, lerp, mulberry32 } from '../../engine/noise.js';
import { mats } from '../../entities/osteria.js';
import { modello, PEZZI, scarpa } from './pezzi.js';
const UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), CIL = new THREE.CylinderGeometry(1, 1, 1, 9), HD = typeof document === 'undefined';
const col = (m, c) => { const k = 'col' + m + c; return (col.M ||= new Map()).get(k) || (col.M.set(k, m === 'luce' ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshStandardMaterial({ color: c, roughness: m === 'l' ? 0.3 : 0.8, side: m === 't' ? THREE.DoubleSide : THREE.FrontSide })), col.M.get(k)); };
export { col, clamp, damp, lerp };
const SCR = new Map();
export class Scena {
  // eff: { suona, nota, sprizza, scossa } — what reaches the world outside; nothing of it changes who wins
  constructor(def, { seme = 1, liv = 0, eff = {}, root = new THREE.Group() } = {}) {
    this.def = def; this.g = new THREE.Group(); root.add(this.g); this.r = mulberry32(seme * 7919 + 13); for (let i = 0; i < 3; i++) this.r(); this.liv = liv; this.eff = eff; this.t = 0; this.T = def.T || 4.4; this.esito = 0; this.m = { x: 0, y: 2.2 }; this.om = { x: 0, y: 2.2 }; this.vm = 0; this.dm = { x: 0, y: 0 }; this.giu = false; this.az = false; this.su = false; this.x = this.y = this.px = this.py = 0; this.fatti = []; this.molle = [];
    this.arin = { su: false, x: 0, y: 0, z: 0, yaw: Math.PI / 2, s: 1, anim: 'Idle', vel: 1, rz: 0, rx: 0 }; const o = def.fa(this) || {}; this.passo = o.passo || (() => {}); this.bot = o.bot || (() => ({})); this.fine = o.fine; this.B = { m: [0, 2.2], giu: 0, x: 0, y: 0, k: 0 };
  }
  // ---- chance
  ri(n) { return Math.floor(this.r() * n); }
  tra(a, b) { return a + this.r() * (b - a); }
  scelta(l) { return l[this.ri(l.length)]; }
  mescola(l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = this.ri(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  // ---- things
  metti(o, x = 0, y = 0, z = 0, s = 1, p = this.g) { o.position.set(x, y, z); if (s.length) o.scale.set(...s); else o.scale.setScalar(s); p.add(o); return o; }
  p(n, x, y, z, s, p) { return this.metti(modello(n, PEZZI[n]), x, y, z, s, p); }
  mod(n, f, x, y, z, s, p) { return this.metti(modello('_' + this.def.id + n, f), x, y, z, s, p); }
  scarpa(t, c, c2, x, y, z, s) { return this.metti(modello(`scarpa${t}${c}${c2}`, (k) => scarpa(k, t, c, c2)), x, y, z, s); }
  gr(x = 0, y = 0, z = 0) { return this.metti(new THREE.Group(), x, y, z); }
  // a stick, a rope, a beam: from one point to another
  asta(c, r = 0.03, m = 's') { const q = new THREE.Mesh(CIL, col(m, c)); q.castShadow = m !== 'luce'; this.g.add(q); q.tra = (x, y, z, a, b, e) => { A.set(a - x, b - y, e - z); const l = Math.max(1e-4, A.length()); q.position.set((x + a) / 2, (y + b) / 2, (z + e) / 2); q.scale.set(r, l, r); q.quaternion.setFromUnitVectors(UP, A.divideScalar(l)); return q; }; return q; }
  corda(c, r = 0.03, n = 8) { const a = Array.from({ length: n }, () => this.asta(c, r)); return { a, tra: (x, y, z, X, Y, Z, giu = 0) => { let p = [x, y, z]; for (let i = 1; i <= n; i++) { const u = i / n, q = [lerp(x, X, u), lerp(y, Y, u) - giu * 4 * u * (1 - u), lerp(z, Z, u)]; a[i - 1].tra(...p, ...q); p = q; } } }; }
  piano(w, h, c, m = 's', x = 0, y = 0, z = 0) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), col(m, c)); q.receiveShadow = m !== 'luce'; return this.metti(q, x, y, z); }
  // writing, on a card of its own
  testo(s, h = 0.6, c = '#2a2430', f = 'Cinzel,Georgia,serif') {
    const g = new THREE.Group(); g.testo = (t) => { if (HD || g.v === t) return; g.v = t; const k = t + c + f; let m = SCR.get(k); if (!m) { const q = document.createElement('canvas'), x = q.getContext('2d'); x.font = `800 96px ${f}`; const w = Math.ceil(x.measureText(t).width) + 24; q.width = w; q.height = 128; x.font = `800 96px ${f}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, w / 2, 70); const T = new THREE.CanvasTexture(q); T.colorSpace = THREE.SRGBColorSpace; m = { mat: new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false }), w: w / 128 }; SCR.set(k, m); } if (!g.q) { g.q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m.mat); g.add(g.q); } g.q.material = m.mat; g.q.scale.set(h * m.w, h, 1); }; g.testo(s); this.g.add(g); return g;
  }
  // a thing that gets a knock and wobbles back
  botta(o, k = 1) { const q = this.molle.find((e) => e.o === o); if (q) q.v += k * 6; else this.molle.push({ o, v: k * 6, x: 0, s: o.scale.clone() }); }
  // ---- outside
  suona(n, o) { this.eff.suona?.(n, o); }
  nota(i, st, v, d) { this.eff.nota?.(i, st, v, d); }
  sprizza(x, y, z = 0, n = 10, o = {}) { this.eff.sprizza?.(x, y, z, n, o); }
  scossa(k = 0.2) { this.eff.scossa?.(k); }
  vinci() { if (this.esito) return; this.esito = 1; this.te = this.t; }
  perdi() { if (this.esito) return; this.esito = -1; this.te = this.t; }
  get resta() { return this.T - this.t; }
  vicino(x, y, r = 0.5) { return Math.hypot(this.m.x - x, this.m.y - y) < r; }
  // ---- one step. I: { m: {x,y}, giu, x, y }
  step(d, I) {
    this.om.x = this.m.x; this.om.y = this.m.y; this.m.x = clamp(I.m.x, -4.2, 4.2); this.m.y = clamp(I.m.y, -0.2, 4.7); this.dm.x = this.m.x - this.om.x; this.dm.y = this.m.y - this.om.y; if (this.t === 0) this.dm.x = this.dm.y = 0; this.vm = Math.hypot(this.dm.x, this.dm.y); const g = !!I.giu; this.az = g && !this.giu; this.su = !g && this.giu; this.giu = g; const x = Math.abs(I.x) > 0.35 ? Math.sign(I.x) : 0, y = Math.abs(I.y) > 0.35 ? Math.sign(I.y) : 0; this.px = x && x !== this.ox ? x : 0; this.py = y && y !== this.oy ? y : 0; this.ox = x; this.oy = y; this.x = I.x; this.y = I.y;
    this.t += d; this.passo(d); for (const q of this.molle) { q.v += (-q.x * 240 - q.v * 14) * d; q.x += q.v * d; q.o.scale.set(q.s.x * (1 - q.x * 0.5), q.s.y * (1 + q.x), q.s.z * (1 - q.x * 0.5)); } if (!this.esito && this.t >= this.T) { this.def.resisti ? this.vinci() : this.perdi(); this.scaduto = true; }
  }
  // ---- somebody who knows how: what the bot wants becomes a hand that moves at a human speed
  mano(d, v = 17) {
    const B = this.B, w = this.bot(this) || {}; if (w.m) { const dx = w.m[0] - B.m[0], dy = w.m[1] - B.m[1], l = Math.hypot(dx, dy), q = Math.min(l, v * d); if (l > 1e-5) { B.m[0] += dx / l * q; B.m[1] += dy / l * q; } } const vic = !w.m || Math.hypot(w.m[0] - B.m[0], w.m[1] - B.m[1]) < (w.e ?? 0.12); B.k -= d; if (w.clic) { if (B.giu) B.giu = 0; else if (vic && B.k <= 0) { B.giu = 1; B.k = w.ogni ?? 0.12; } } else B.giu = w.giu && (vic || w.sempre) ? 1 : 0; B.x = w.x || 0; B.y = w.y || 0; if (w.batti) { if (B.bx) { B.x = B.y = 0; B.bx = 0; } else B.bx = 1; } return { m: { x: B.m[0], y: B.m[1] }, giu: B.giu, x: B.x, y: B.y };
  }
  via() { this.g.removeFromParent(); }
}
void mats;
