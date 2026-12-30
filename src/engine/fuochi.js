// Fireworks, computed on the graphics card. Every shell is one draw call: a few hundred stars (instances), each drawn as a short
// chain of points at slightly earlier times, so that it leaves its own trail. Air drag and gravity are solved in closed form in the
// vertex shader; the processor only decides where the stars are thrown. The light of the last bursts is shared with the water, which
// mirrors it, and with the sky.
import * as THREE from 'three';

const TAU = Math.PI * 2, STARS = 520, TRAIL = 12, SHELLS = 16;
export const LAMPI = { uFw: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uFc: { value: [0, 1, 2].map(() => new THREE.Color(0, 0, 0)) } };
export const LAMPI_GLSL = `uniform vec4 uFw[3]; uniform vec3 uFc[3];
  vec3 lampi(vec3 R, vec3 P){ vec3 s = vec3(0.0); for (int i = 0; i < 3; i++) if (uFw[i].w > 0.004) { vec3 L = uFw[i].xyz - P; float ll = length(L.xz), az = max(dot(normalize(R.xz + 1e-5), L.xz / ll), 0.0), de = abs(L.y / ll - R.y / max(length(R.xz), 1e-3)); s += uFc[i] * uFw[i].w * (pow(az, 200.0) * exp(-de * 0.9) * 3.4 + pow(az, 22.0) * exp(-de * 0.8) * 0.6); } return s; }`;

// name, what the notebook calls it, radius in metres, life, gravity, drag, length of the trail in seconds, size
export const COLORI = [
  { id: 'rosso', n: 'Rosso', a: '#ff3a2c', b: '#ff9a50' }, { id: 'oro', n: 'Oro', a: '#ffb43a', b: '#ff7a1c' }, { id: 'verde', n: 'Verde', a: '#4aff6a', b: '#d8ff8a' },
  { id: 'azzurro', n: 'Azzurro', a: '#3aa8ff', b: '#a8f0ff' }, { id: 'viola', n: 'Viola', a: '#b45aff', b: '#ff7ad8' }, { id: 'bianco', n: 'Bianco', a: '#fff4e0', b: '#cfe0ff' },
];
export const FORME = [
  { id: 'peonia', n: 'Peonia', r: 15, life: 2.5, g: 2.2, d: 1.5, tr: 0.34, s: 0.62 },
  { id: 'salice', n: 'Salice', r: 13, life: 4.6, g: 3.1, d: 1.25, tr: 0.95, s: 0.5 },
  { id: 'anello', n: 'Anello', r: 14, life: 2.3, g: 1.8, d: 1.7, tr: 0.2, s: 0.7 },
  { id: 'palma', n: 'Palma', r: 16, life: 3.3, g: 3.6, d: 1.3, tr: 0.7, s: 0.66 },
  { id: 'cuore', n: 'Cuore', r: 13, life: 2.9, g: 1.2, d: 1.9, tr: 0.13, s: 0.74, piatta: true },
  { id: 'stella', n: 'Stella', r: 14, life: 2.8, g: 1.2, d: 1.9, tr: 0.13, s: 0.72, piatta: true },
  { id: 'spirale', n: 'Spirale', r: 15, life: 2.9, g: 1.2, d: 1.7, tr: 0.2, s: 0.68, piatta: true },
  { id: 'crepitio', n: 'Crepitio', r: 14, life: 3.1, g: 1.9, d: 1.7, tr: 0.16, s: 0.6, crepita: true },
  { id: 'volpe', n: 'Volpe', r: 14, life: 3.4, g: 0.9, d: 1.9, tr: 0.1, s: 0.72, piatta: true, dono: 3 },
  { id: 'farfalla', n: 'Farfalla', r: 15, life: 3.3, g: 0.9, d: 1.9, tr: 0.12, s: 0.7, piatta: true, dono: 6 },
];
const VOLPE = [[-0.78, 1], [-0.36, 0.42], [0, 0.5], [0.36, 0.42], [0.78, 1], [0.9, 0.02], [0.4, -0.5], [0, -0.86], [-0.4, -0.5], [-0.9, 0.02], [-0.78, 1]];
const lungo = (P, u) => { let L = 0; const l = []; for (let i = 1; i < P.length; i++) l.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let d = u * L, i = 0; while (l[i] < d && i < l.length - 1) i++; const a = i ? l[i - 1] : 0, k = (d - a) / (l[i] - a); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; };
const PUNTE = Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 10 + Math.PI / 2, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });

// where star i of n goes: x and y on the plane that faces whoever is watching, z towards them; then which colour (0 the first, 1 the second, 2 white)
function lancio(f, i, n, R) {
  const u = i / n, sfera = (s) => { const y = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q * s, y * s, Math.sin(a) * q * s]; };
  switch (f) {
    case 'peonia': return u < 0.72 ? [...sfera(0.94 + R() * 0.08), 0] : [...sfera(0.48 + R() * 0.05), 1];
    case 'salice': { const v = sfera(0.55 + R() * 0.5); v[1] = v[1] * 0.75 + 0.2; return u < 0.55 ? [...v, 0] : null; }
    case 'anello': { if (u > 0.72) return [...sfera(0.3 + R() * 0.05), 1]; const a = u / 0.72 * TAU, x = Math.cos(a), z = Math.sin(a); return [x, z * 0.42 + x * 0.22, z * 0.85, 0]; }
    case 'palma': { const k = i % 13, a = k * TAU / 13, e = 0.35 + (k % 3) * 0.28, s = 0.62 + (Math.floor(i / 13) / (n / 13)) * 0.42, j = () => (R() - 0.5) * 0.05; return u < 0.8 ? [Math.cos(a) * Math.cos(e) * s + j(), Math.sin(e) * s + 0.1 + j(), Math.sin(a) * Math.cos(e) * s + j(), 0] : [...sfera(0.28), 2]; }
    case 'cuore': { const t = u * TAU, x = 16 * Math.sin(t) ** 3 / 17, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17; const s = i % 4 ? 1 : 0.6; return [x * s, y * s + 0.1, (R() - 0.5) * 0.12, i % 4 ? 0 : 1]; }
    case 'stella': { const [x, y] = lungo(PUNTE, (u * 4) % 1), s = i % 4 ? 1 : 0.5; return [x * s, y * s, (R() - 0.5) * 0.1, i % 4 ? 0 : 1]; }
    case 'spirale': { const b = i % 3, q = Math.sqrt(R() * 0.96 + 0.04), a = q * 5 + b * TAU / 3; return [Math.cos(a) * q, Math.sin(a) * q, (R() - 0.5) * 0.12, b === 1 ? 1 : 0]; }
    case 'crepitio': return [...sfera(0.35 + 0.65 * Math.cbrt(R())), i % 3 ? 0 : 2];
    case 'volpe': { if (u < 0.74) { const [x, y] = lungo(VOLPE, u / 0.74); return [x, y, 0, 0]; } if (u < 0.9) { const s = i % 2 ? 1 : -1, a = R() * TAU; return [s * 0.36 + Math.cos(a) * 0.09, 0.04 + Math.sin(a) * 0.12, 0, 2]; } const a = R() * TAU, q = R() * 0.1; return [Math.cos(a) * q * 1.3, -0.62 + Math.sin(a) * q, 0, 1]; }
    default: { if (u > 0.86) return [(R() - 0.5) * 0.05, (u - 0.93) * 10, 0, 2]; const t = u / 0.86 * TAU, r = (Math.exp(Math.sin(t)) - 2 * Math.cos(4 * t) + Math.sin((2 * t - Math.PI) / 24) ** 5) / 4, s = i % 3 ? 1 : 0.62; return [Math.cos(t) * r * 1.05 * s, Math.sin(t) * r * s, 0, i % 3 ? 0 : 1]; }
  }
}

const VERT = `attribute float aK; attribute vec3 aVel; attribute vec4 aS; varying vec4 vC;
  uniform float uT, uLife, uG, uD, uTr, uScale, uSize, uCrep; uniform vec3 uO, uA, uB;
  void main(){
    float t = uT - aK * uTr * clamp(uT * 1.6, 0.0, 1.0), life = uLife * aS.z, k = uT / life;
    float e = (1.0 - exp(-uD * max(t, 0.0))) / uD; vec3 p = uO + aVel * e - vec3(0.0, uG * (max(t, 0.0) - e) / uD, 0.0);
    float br = (1.0 - smoothstep(0.5, 1.0, k)) * pow(1.0 - aK, 1.7);
    // before they go out some stars flicker; those that crackle turn into sparks
    float tw = sin(uT * (34.0 + aS.x * 30.0) + aS.x * 60.0), late = smoothstep(0.42, 0.75, k); br *= mix(1.0, step(0.15, tw), late * (0.35 + 0.65 * uCrep));
    vec3 col = mix(aS.y > 1.5 ? vec3(1.0, 0.95, 0.85) : aS.y > 0.5 ? uB : uA, uB, smoothstep(0.35, 0.9, k) * 0.7); col = mix(vec3(1.0, 0.97, 0.9), col, smoothstep(0.02, 0.16, k + aK * 0.1)); col = mix(col, vec3(1.0, 0.9, 0.7), uCrep * late);
    if (t < 0.0 || k > 1.0) br = 0.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = br < 0.004 ? 0.0 : max(uSize * aS.w * (1.0 - aK * 0.62) * (1.0 + uCrep * late * 0.8) * 1.75 * uScale / max(-mv.z, 0.1), 2.2);
    vC = vec4(col * (1.9 + 3.2 * (1.0 - smoothstep(0.0, 0.3, k))), br);
  }`;
const FRAG = `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, a = max(1.0 - d, 0.0); a = a * a * a * 0.5 + smoothstep(0.4, 0.06, d); gl_FragColor = vec4(vC.rgb, vC.a * a); if (gl_FragColor.a < 0.004) discard; }`;

const V = new THREE.Vector3(), Cc = new THREE.Color();
export class Fuochi3D {
  constructor(game, scene) {
    this.game = game; this.scene = scene; this.razzi = []; this.luci = []; this.cool = 0; const k = new Float32Array(TRAIL); for (let i = 0; i < TRAIL; i++) k[i] = i / TRAIL;
    this.scala = { value: 600 };
    this.gusci = Array.from({ length: SHELLS }, () => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3)); g.setAttribute('aK', new THREE.BufferAttribute(k, 1));
      const v = new THREE.InstancedBufferAttribute(new Float32Array(STARS * 3), 3), s = new THREE.InstancedBufferAttribute(new Float32Array(STARS * 4), 4); g.setAttribute('aVel', v); g.setAttribute('aS', s); g.instanceCount = STARS;
      const u = { uT: { value: 0 }, uLife: { value: 1 }, uG: { value: 1 }, uD: { value: 1 }, uTr: { value: 0 }, uSize: { value: 1 }, uCrep: { value: 0 }, uScale: this.scala, uO: { value: new THREE.Vector3() }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() } };
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); return { m, u, v, s, g, t: 0, life: 0 };
    });
  }
  get attivi() { return this.razzi.length + this.gusci.filter((q) => q.m.visible).length; }
  // up: seconds from the tube to the burst. (x, y, z) is where it bursts, (bx, by, bz) where it leaves
  lancia(o) { const f = FORME.find((q) => q.id === o.f) || FORME[0], c = COLORI.find((q) => q.id === o.c) || COLORI[0]; this.razzi.push({ ...o, f, c, t: 0, up: o.up ?? 1.25, vol: o.vol ?? 0.6 }); if (!o.muto) this.suono('rocket', o.bx ?? o.x, o.by ?? 0, o.bz ?? o.z, (o.vol ?? 0.6) * 0.6); }
  suono(n, x, y, z, vol) { const d = this.game.camera.position.distanceTo(V.set(x, y, z)); if (d < 420) this.game.audio.play(n, { vol: vol * Math.min(1, 55 / Math.max(d, 30)), delay: d / 340, pitch: 0.92 + Math.random() * 0.16 }); }
  scoppia(o) {
    const q = this.gusci.find((k) => !k.m.visible) || this.gusci.reduce((a, b) => (a.life - a.t < b.life - b.t ? a : b)), { f, c } = o, R = Math.random, cam = this.game.camera.position, a = Math.atan2(cam.x - o.x, cam.z - o.z), sa = Math.sin(a), ca = Math.cos(a), sp = f.r * f.d * (o.s || 1), v = q.v.array, s = q.s.array; let n = 0;
    for (let i = 0; i < STARS; i++) { const p = lancio(f.id, i, STARS, R); if (!p) continue; const w = sp * (f.piatta ? 1 : 0.96 + R() * 0.08); v[n * 3] = (p[0] * ca + p[2] * sa) * w; v[n * 3 + 1] = p[1] * w; v[n * 3 + 2] = (-p[0] * sa + p[2] * ca) * w; s[n * 4] = R(); s[n * 4 + 1] = p[3]; s[n * 4 + 2] = 0.8 + R() * 0.2; s[n * 4 + 3] = 0.8 + R() * 0.4; n++; }
    q.g.instanceCount = n; q.v.needsUpdate = q.s.needsUpdate = true; const u = q.u; u.uLife.value = f.life; u.uG.value = f.g * 2; u.uD.value = f.d; u.uTr.value = f.tr; u.uSize.value = f.s; u.uCrep.value = f.crepita ? 1 : 0; u.uO.value.set(o.x, o.y, o.z); u.uA.value.set(c.a); u.uB.value.set(f.id === 'salice' ? c.a : c.b); q.t = 0; q.life = f.life; u.uT.value = 0; q.m.visible = true;
    this.luci.push({ x: o.x, y: o.y, z: o.z, c: new THREE.Color(c.a).lerp(new THREE.Color('#ffffff'), 0.25), k: 1, d: f.id === 'salice' ? 0.8 : 1.5 }); if (this.luci.length > 6) this.luci.shift();
    this.suono('firework', o.x, o.y, o.z, o.vol); if (f.crepita && this.cool <= 0) { this.cool = 0.6; this.suono('crepitio', o.x, o.y, o.z, o.vol); }
    const P = this.game.particles; if (this.scene === this.game.overworld.scene) for (let i = 0; i < 5; i++) P.emit({ x: o.x, y: o.y, z: o.z, count: 1, spread: 3, velSpread: 1.4, vx: 0.6, color: c.b, color2: '#3a4258', alpha: 0.1, alpha2: 0, size: 5, size1: 11, life: 4.5, drag: 0.6, additive: false });
  }
  update(dt) {
    this.cool -= dt; this.scala.value = this.game.particles.add.points.material.uniforms.uScale.value; const P = this.game.particles;
    if (this.razzi.length) { for (const r of this.razzi) { r.t += dt; const k = Math.min(1, r.t / r.up), e = 1 - (1 - k) ** 1.8, bx = r.bx ?? r.x, by = r.by ?? r.y - 26, bz = r.bz ?? r.z, x = bx + (r.x - bx) * e, y = by + (r.y - by) * e, z = bz + (r.z - bz) * e; if (k < 0.96) P.emit({ x, y, z, count: 3, spread: 0.12, velSpread: 0.5, vy: -2.5, color: '#fff0c0', color2: '#ff8a30', size: 0.5, size1: 0, life: 0.55, drag: 1 }); if (k >= 1) { r.fatto = true; this.scoppia(r); } } this.razzi = this.razzi.filter((r) => !r.fatto); }
    for (const q of this.gusci) if (q.m.visible) { q.t += dt; q.u.uT.value = q.t; if (q.t > q.life) q.m.visible = false; }
    // the glow on the valley and in the water: the three strongest
    for (const l of this.luci) l.k *= Math.exp(-dt * l.d); this.luci = this.luci.filter((l) => l.k > 0.02); const L = [...this.luci].sort((a, b) => b.k - a.k), soft = this.game.settings.flashes === 'soft' ? 0.35 : 1;
    for (let i = 0; i < 3; i++) { const l = L[i], w = LAMPI.uFw.value[i]; if (l) { w.set(l.x, l.y, l.z, l.k * 2.2 * soft); LAMPI.uFc.value[i].copy(l.c); } else w.w = 0; }
    this.k = 0; Cc.setRGB(0, 0, 0); for (const l of L.slice(0, 4)) { this.k += l.k; Cc.r += l.c.r * l.k; Cc.g += l.c.g * l.k; Cc.b += l.c.b * l.k; } if (this.k > 0.01) { Cc.multiplyScalar(1 / this.k); this.k = Math.min(1.6, this.k) * soft; }
  }
  // after the sky has set its own light for this frame
  illumina(hemi) { if (!(this.k > 0.01)) return; const w = Math.min(0.75, this.k * 0.55); hemi.color.lerp(Cc, w); hemi.groundColor.lerp(Cc, w * 0.3); hemi.intensity += this.k * 0.75; }
  spegni() { this.razzi = []; this.luci = []; this.k = 0; for (const q of this.gusci) q.m.visible = false; for (const w of LAMPI.uFw.value) w.w = 0; }
}
