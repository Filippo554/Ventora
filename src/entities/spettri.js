// The guests of the Grand Hotel Penombra. A ghost is a veil with a face: it can only be dazzled while its eyes are open, and
// once dazzled it can be pulled. Its hem stretches into the mouth of the bellows. Four ordinary trades, three who have a name.
import * as THREE from 'three';
import { Kit } from '../world/treno.js';
import { clamp, damp, dampAngle } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, V0 = V(), V1 = V();
const VELO = new THREE.LatheGeometry([[0.44, 0], [0.42, 0.1], [0.385, 0.25], [0.36, 0.42], [0.36, 0.6], [0.38, 0.78], [0.385, 0.93], [0.36, 1.06], [0.3, 1.18], [0.2, 1.27], [0.09, 1.315], [0.001, 1.325]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
const VS = `uniform float uT, uTira, uGonf; uniform vec3 uBocca; varying vec3 vN, vW; varying float vY;
void main(){ vec3 p = position; float y = clamp(p.y / 1.32, 0.0, 1.0), g = (1.0 - y) * (1.0 - y), a = atan(p.x, p.z); float o = sin(a * 5.0 + uT * 3.1) * 0.5 + sin(a * 3.0 - uT * 2.2) * 0.5; p.xz *= 1.0 + o * g * 0.17 + uGonf * sin(y * 3.14159) * 0.9; p.y += o * g * 0.1; p.x += sin(uT * 2.0 + y * 3.0) * 0.045 * (1.0 - y);
  vec4 w = modelMatrix * vec4(p, 1.0); float k = uTira * pow(1.0 - y, 1.35); vec3 v = uBocca - w.xyz; w.xyz += v * k * 0.97; w.xyz += vec3(sin(uT * 23.0 + y * 9.0), cos(uT * 19.0 + y * 8.0), 0.0) * 0.03 * uTira * (1.0 - y);
  vN = normalize(mat3(modelMatrix) * normal); vW = w.xyz; vY = y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `uniform float uT, uVis, uLampo, uTira; uniform vec3 uA, uB; varying vec3 vN, vW; varying float vY;
void main(){ vec3 e = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(normalize(vN), e)), r = pow(f, 2.2); vec3 c = mix(uB, uA, smoothstep(0.0, 0.75, vY)); float ve = 0.5 + 0.5 * sin(vY * 22.0 + sin(vW.x * 5.0 + uT) * 1.5 - uT * 2.4); c *= 0.62 + 0.12 * ve + 0.25 * smoothstep(0.2, 1.0, vY); c += uA * r * 1.35 + vec3(1.0, 0.97, 0.85) * uLampo * (0.45 + r); float al = (0.62 + 0.38 * r) * smoothstep(0.0, 0.3 + uTira * -0.25, vY + 0.02 + uTira * 0.3); gl_FragColor = vec4(c, clamp(al * uVis, 0.0, 1.0)); }`;
export const velo = (a, b) => new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 }, uTira: { value: 0 }, uGonf: { value: 0 }, uVis: { value: 0 }, uLampo: { value: 0 }, uBocca: { value: V() }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } }, vertexShader: VS, fragmentShader: FS });
const B = new THREE.MeshBasicMaterial({ color: '#ffffff' }), N = new THREE.MeshBasicMaterial({ color: '#1c1430' }), BO = new THREE.MeshBasicMaterial({ color: '#3a1838' }), SF = new THREE.SphereGeometry(1, 18, 12);

// the clothes, by trade
const ABITI = {
  ospite: { a: '#a8e4ff', b: '#4a7ae0', fa: (K) => { K.add('t', new THREE.ConeGeometry(0.27, 0.5, 18, 4), '#5a6ad8', 0.03, 1.5, -0.03, [-0.25, 0, -0.16]).toro('t', 0.27, 0.045, '#f0ecff', 0, 1.27, 0, [PI / 2 - 0.12, 0, 0]).ball('t', 0.08, '#f0ecff', 0.13, 1.73, -0.13); } },
  cameriere: { a: '#b0ffd8', b: '#2aa088', fa: (K) => { for (const s of [-1, 1]) K.add('l', new THREE.ConeGeometry(0.09, 0.17, 4), '#1c1c28', s * 0.09, 0.72, 0.385, [0, 0, s * PI / 2]); K.ball('l', 0.04, '#1c1c28', 0, 0.72, 0.4).box('l', 0.34, 0.1, 0.05, '#1c1c28', 0, 1.27, 0.2, [-0.5, 0, 0], 0.02); } },
  facchino: { a: '#ffc4b0', b: '#d84a58', fa: (K) => { K.cyl('l', 0.2, 0.22, 0.2, '#b8283c', 0, 1.4, 0, null, 22).toro('l', 0.21, 0.022, '#f0c860', 0, 1.33, 0, [PI / 2, 0, 0]).ball('l', 0.035, '#f0c860', 0, 1.52, 0); for (let i = 0; i < 3; i++) K.ball('l', 0.035, '#f0c860', 0, 0.4 + i * 0.16, 0.37); } },
  cuoco: { a: '#ffe0a0', b: '#f07a30', fa: (K) => { K.cyl('t', 0.25, 0.23, 0.26, '#fffaf0', 0, 1.42, 0, null, 22); for (let i = 0; i < 6; i++) K.ball('t', 0.16, '#fffaf0', Math.sin(i * TAU / 6) * 0.16, 1.62, Math.cos(i * TAU / 6) * 0.16); K.ball('t', 0.2, '#fffaf0', 0, 1.7, 0); for (const s of [-1, 1]) K.add('l', new THREE.TorusGeometry(0.1, 0.03, 8, 14, PI), '#6a3018', s * 0.1, 0.83, 0.38, [0, 0, s > 0 ? PI + 0.2 : PI - 0.2]); K.add('t', new THREE.TorusGeometry(0.33, 0.05, 8, 24), '#d8323a', 0, 0.67, 0.02, [PI / 2, 0, 0]); } },
  pim: { a: '#ffc0e4', b: '#d850a8', fa: (K) => { for (const s of [-1, 1]) K.ball('t', 0.1, '#ff5aa0', s * 0.13, 1.36, 0.02, [1.3, 0.9, 0.6]); K.ball('t', 0.05, '#ffd0e8', 0, 1.35, 0.05); } },
  pam: { a: '#d8c8ff', b: '#7a50e0', fa: (K) => { K.add('t', new THREE.SphereGeometry(0.29, 18, 8, 0, TAU, 0, PI / 2), '#5a3ac0', 0, 1.18, -0.01).box('t', 0.26, 0.025, 0.2, '#5a3ac0', 0, 1.22, 0.32, null, 0.01).ball('t', 0.04, '#d8c8ff', 0, 1.48, 0); } },
  diva: { a: '#ffd8f4', b: '#b8288a', fa: (K) => { for (let i = 0; i < 13; i++) { const a = i * TAU / 13; K.ball('l', 0.045, '#fff8ec', Math.sin(a) * 0.345, 0.67 - Math.cos(a) * 0.05, Math.cos(a) * 0.345); } for (let i = 0; i < 9; i++) { const a = i * 2.4; K.ball('t', 0.14, '#7a2a5a', Math.sin(a) * 0.15, 1.3 + (i % 4) * 0.09, -0.05 + Math.cos(a) * 0.13); } K.add('t', new THREE.ConeGeometry(0.07, 0.62, 6), '#ffb0e0', 0.12, 1.78, -0.05, [-0.2, 0, -0.35]).ball('l', 0.05, '#ff4a8a', 0.13, 1.45, 0.14); } },
  ambrogio: { a: '#c8d8f0', b: '#5a6aa0', fa: (K) => { K.cyl('l', 0.215, 0.23, 0.17, '#3a2a5a', 0, 1.38, 0, null, 24).box('l', 0.32, 0.03, 0.2, '#241a3a', 0, 1.3, 0.24, [0.16, 0, 0], 0.01).toro('l', 0.225, 0.02, '#f0c860', 0, 1.32, 0, [PI / 2, 0, 0]).box('l', 0.13, 0.1, 0.02, '#f0c860', 0, 1.39, 0.225, null, 0.02); for (const s of [-1, 1]) K.add('l', new THREE.ConeGeometry(0.055, 0.24, 8), '#f4f4f8', s * 0.13, 0.86, 0.38, [0, 0, s * (PI / 2 + 0.25)]).add('l', new THREE.ConeGeometry(0.08, 0.15, 4), '#8a2a3c', s * 0.08, 0.68, 0.38, [0, 0, s * PI / 2]); } },
};
const MA = { t: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: '#2a2438', emissiveIntensity: 0.8, defines: { NOSNOW: '', STANDARD: '' } }), l: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: '#1c1828', emissiveIntensity: 0.8, defines: { NOSNOW: '', STANDARD: '' } }) };

export class Spettro {
  constructor(H, tipo, S, x, z, o = {}) {
    const D = ABITI[tipo]; this.H = H; this.tipo = tipo; this.S = S; this.enemy = true; this.alive = true; this.targetable = false; this.pos = V(x, S.y, z); this.yaw = 0; this.s = o.s || 1; this.max = this.hp = o.hp || { ospite: 40, cameriere: 50, facchino: 50 }[tipo] || 60; this.t = Math.random() * 9; this.u = 0; this.vis = 0; this.mani = 0; this.apre = 0.4; this.boc = 0; this.alto = o.alto ?? 0.32; this.gonf = 0; this.col = D.a; this.height = 1.6; this.radius = 0.5; this.bestiaryId = o.id;
    const G = this.obj = new THREE.Group(), C = this.C = new THREE.Group(); G.add(C); this.m = velo(D.a, D.b); const q = this.corpo = new THREE.Mesh(VELO, this.m); q.renderOrder = 3; q.frustumCulled = false; C.add(q); const K = new Kit(); D.fa(K); this.ab = new THREE.Group(); K.fino(MA, this.ab, { noShadow: true }); C.add(this.ab); this.oc = [-1, 1].map((s) => { const e = new THREE.Group(), w = new THREE.Mesh(SF, B), n = new THREE.Mesh(SF, N); w.scale.set(0.082, 0.115, 0.05); n.scale.set(0.038, 0.058, 0.03); n.position.set(-s * 0.012, 0, 0.034); e.add(w, n); e.position.set(s * 0.125, 1.0, 0.345); C.add(e); e.n = n; return e; }); this.bo = new THREE.Mesh(SF, BO); this.bo.position.set(0, 0.8, 0.36); C.add(this.bo); this.hs = [-1, 1].map((s) => { const h = new THREE.Mesh(SF, this.m2 ||= new THREE.MeshBasicMaterial({ color: D.a, transparent: true, opacity: 0.9 })); h.scale.setScalar(0.1); C.add(h); return h; }); G.scale.setScalar(this.s); H.L.scene.add(G); this.stato(o.st || 'nasce'); this.meta = this.pos.clone(); if (tipo === 'facchino') this.bagaglio();
  }
  bagaglio() { const g = this.bag = new THREE.Group(), K = new Kit(); K.box('t', 0.8, 0.62, 0.24, '#7a4a30', 0, 0, 0, null, 0.06).box('l', 0.07, 0.65, 0.27, '#d8a850', -0.24, 0, 0, null, 0.01).box('l', 0.07, 0.65, 0.27, '#d8a850', 0.24, 0, 0, null, 0.01).toro('l', 0.1, 0.02, '#3a2418', 0, 0.32, 0, null, PI); K.fino(MA, g); g.position.set(0, 0.62, 0.55); this.C.add(g); this.strappo = 0; }
  stato(s) { this.st = s; this.u = 0; this.fatto = false; return this; }
  // eyes open: the only moment a flash is worth anything
  get aperto() { return ['mira', 'attacca', 'ride'].includes(this.st); }
  get preda() { return this.st === 'stordito' || this.st === 'preso'; }
  centro(o = V()) { return o.set(this.pos.x, this.pos.y + this.alto + 0.75 * this.s, this.pos.z); }
  lampo() {
    if (!this.alive || ['nasce', 'preso', 'via', 'copre', 'stordito', 'mite'].includes(this.st)) return false; if (this.bag) { this.H.game.audio.play('block', { vol: 0.5, pitch: 1.3 }); return false; } if (!this.aperto) { if (this.vis > 0.2) { this.stato('copre'); this.H.game.audio.play('hush', { vol: 0.35, pitch: 1.8 }); } return false; } this.abbaglia(); return true;
  }
  abbaglia(T = 2.6) { this.stato('stordito'); this.durata = T; const g = this.H.game, c = this.centro(V0); g.audio.nota('bell', 84, 0.5, 0.8); g.audio.play('gem', { vol: 0.5, pitch: 0.8 }); g.particles.hit(c.x, c.y, c.z, '#fff8d0', '#ffd060'); }
  muovi(dt, v, f = 3) { const dx = this.meta.x - this.pos.x, dz = this.meta.z - this.pos.z, d = Math.hypot(dx, dz) || 1; this.vx = damp(this.vx || 0, dx / d * Math.min(v, d * 3), f, dt); this.vz = damp(this.vz || 0, dz / d * Math.min(v, d * 3), f, dt); this.pos.x += this.vx * dt; this.pos.z += this.vz * dt; this.dentro(); return d; }
  dentro() { const S = this.S, m = 0.7 * this.s; this.pos.x = clamp(this.pos.x, S.x0 + m, S.x1 - m); this.pos.z = clamp(this.pos.z, -3.7 + m * 0.2, 3.7); }
  guarda(x, z, dt, r = 7) { this.yaw = dampAngle(this.yaw, Math.atan2(x - this.pos.x, z - this.pos.z), r, dt); }
  caso() { const S = this.S; this.meta.set(S.x0 + 1.4 + Math.random() * (S.x1 - S.x0 - 2.8), S.y, -2.8 + Math.random() * 6); }

  update(dt) {
    const H = this.H, g = H.game, p = g.player.pos; if (!this.alive) return; this.t += dt; this.u += dt; const play = g.mode === 'play', d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z); let vis = 0.92, apre = 0.55, mani = 0, boc = 0.35, tira = 0, trema = 0;
    if (play || ['nasce', 'via', 'mite'].includes(this.st)) this.pensa(dt, p, d);
    switch (this.st) { case 'nasce': vis = Math.min(1, this.u / 0.6) * 0.9; apre = 1; boc = 1; break; case 'gira': vis = 0.3; apre = 0.5; boc = 0; break; case 'mira': apre = 1.35; boc = 0.7; trema = 0.03; break; case 'attacca': apre = 1.5; boc = 1.6; break; case 'ride': apre = 1.05; boc = 0.9 + 0.5 * Math.sin(this.t * 16); break; case 'copre': mani = 1; apre = 0.1; vis = 0.8 - clamp((this.u - 0.7) * 2, 0, 0.6); break; case 'stordito': apre = 0.25; boc = 0.8; vis = 1; break; case 'preso': apre = 1.5; boc = 1.5; vis = 1; tira = H.forza ?? 1; trema = 0.05; break; case 'via': apre = 1.4; boc = 1.6; tira = 1; vis = 1; break; case 'mite': apre = 0.85; boc = 0.3; vis = 0.85; break; case 'nascosto': vis = 0; apre = 0; break; default: }
    if (this.visF !== undefined) vis = this.visF; if (this.boF !== undefined) boc = this.boF; this.vis = damp(this.vis, vis, 7, dt); this.apre = damp(this.apre, apre, 14, dt); this.mani = damp(this.mani, mani, 14, dt); this.boc = damp(this.boc, boc, 16, dt); const U = this.m.uniforms; U.uT.value = this.t; U.uVis.value = this.vis; U.uTira.value = damp(U.uTira.value, tira, 9, dt); U.uGonf.value = this.gonf; U.uLampo.value = this.st === 'stordito' ? 0.4 + 0.3 * Math.sin(this.t * 13) : damp(U.uLampo.value, 0, 8, dt); U.uBocca.value.copy(H.bocca);
    const G = this.obj, C = this.C; G.visible = this.vis > 0.02; G.position.set(this.pos.x + (Math.random() - 0.5) * trema, this.pos.y + this.alto + Math.sin(this.t * 2.1) * 0.07 + (this.su || 0), this.pos.z); G.rotation.set(0, this.yaw, 0); C.rotation.set(this.st === 'preso' ? -0.35 : this.st === 'attacca' && this.tipo === 'ospite' ? 0.4 : 0, 0, this.st === 'stordito' ? Math.sin(this.t * 5) * 0.16 : Math.sin(this.t * 1.4) * 0.05); const sq = this.st === 'ride' ? Math.abs(Math.sin(this.t * 8)) * 0.07 : 0; C.scale.set(1 + sq, 1 - sq, 1 + sq); this.ab.visible = this.vis > 0.45; this.bo.visible = this.vis > 0.3; this.bo.scale.set(0.05 + this.boc * 0.03, 0.012 + this.boc * 0.065, 0.02); this.bo.position.y = 0.8 - this.boc * 0.03;
    const lx = clamp(Math.sin(Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw) * 0.03, -0.03, 0.03); for (const [i, e] of this.oc.entries()) { e.scale.set(1 + Math.max(0, this.apre - 1) * 0.4, this.st === 'stordito' ? 0.25 + 0.2 * Math.sin(this.t * 9 + i * 2) : clamp(this.apre, 0.06, 1.5), 1); e.n.position.x = (i ? -0.012 : 0.012) + lx; const gonf = 1 + this.gonf * 0.7; e.position.z = 0.345 * gonf; } this.bo.position.z = 0.36 * (1 + this.gonf * 0.75);
    for (const [i, h] of this.hs.entries()) { const s = i ? 1 : -1, w = Math.sin(this.t * 2.6 + i * 1.7) * 0.05, k = this.mani, al = this.st === 'attacca' || this.st === 'mira' ? 0.45 : this.st === 'preso' ? 0.6 : 0; h.position.set(s * (0.46 + this.gonf * 0.3) * (1 - k) + s * 0.12 * k, (0.62 + w + al) * (1 - k) + 1.0 * k, (0.16 + al * 0.5) * (1 - k) + 0.44 * k); h.visible = this.vis > 0.2; h.scale.setScalar(0.1 + k * 0.03); } if (this.m2) this.m2.opacity = this.vis * 0.95; this.extra?.(dt);
  }
  pensa(dt, p, d) {
    const H = this.H, g = H.game;
    switch (this.st) {
      case 'nasce': if (this.u > 0.8) { this.stato('gira'); this.att = 0.7 + Math.random() * 1.6; this.caso(); } break;
      case 'gira': { const q = this.muovi(dt, 2.1); this.guarda(p.x, p.z, dt); if (q < 0.5) this.caso(); if (this.u > this.att && H.turno(this)) { this.stato('mira'); this.lato = Math.random() * TAU; g.audio.nota('organ', 50 + Math.floor(Math.random() * 5), 0.35, 0.45); } break; }
      // comes close, all eyes: this is the moment
      case 'mira': { const R = this.tipo === 'ospite' ? 2.3 : 3.7, a = this.lato + this.u * 0.4; this.meta.set(p.x + Math.sin(a) * R, 0, p.z + Math.cos(a) * R * 0.7); this.muovi(dt, 4.6, 5); this.guarda(p.x, p.z, dt, 12); if (this.u > 1.15 / H.ritmo) { this.stato('attacca'); this.dx = p.x - this.pos.x; this.dz = p.z - this.pos.z; const q = Math.hypot(this.dx, this.dz) || 1; this.dx /= q; this.dz /= q; if (this.tipo === 'ospite') g.audio.play('swingBig', { vol: 0.5, pitch: 1.5 }); } break; }
      case 'attacca': if (this.tipo === 'ospite') { this.pos.x += this.dx * 8.6 * dt; this.pos.z += this.dz * 8.6 * dt; this.dentro(); if (d < 0.85 && !this.fatto && p.y < this.S.y + 1.3) { this.fatto = true; g.damagePlayer(1, this.pos, { knock: 6, blockable: false }); } if (this.u > 0.52) this.stato('ride'); } else { if (this.u > 0.22 && !this.fatto) { this.fatto = true; const c = this.centro(V1); H.lancia(this.tipo === 'facchino' ? 'valigia' : 'piatto', V(c.x + this.dx * 0.5, this.tipo === 'facchino' ? this.S.y + 0.35 : c.y, c.z + this.dz * 0.5), V(this.dx, 0, this.dz).multiplyScalar(this.tipo === 'facchino' ? 8 : 8.8), this); if (this.tipo === 'cameriere' && H.ritmo > 1.1) for (const k of [-0.35, 0.35]) H.lancia('piatto', V(c.x, c.y, c.z), V(this.dx * Math.cos(k) + this.dz * Math.sin(k), 0, this.dz * Math.cos(k) - this.dx * Math.sin(k)).multiplyScalar(8.8), this); } if (this.u > 0.55) this.stato('ride'); } break;
      case 'ride': if (this.u < 0.1 && !this.ri) { this.ri = true; H.risata(this); } this.guarda(p.x, p.z, dt); if (this.u > 1.7) { this.ri = false; this.stato('gira'); this.att = 1.2 + Math.random() * 1.8; this.caso(); } break;
      case 'copre': if (this.u > 1.05) { this.stato('gira'); this.att = 0.8 + Math.random(); this.caso(); } break;
      case 'stordito': if (rate(0.2, dt)) { const c = this.centro(V0), a = this.t * 6; g.particles.emit({ x: c.x + Math.sin(a) * 0.4, y: c.y + 0.75 * this.s, z: c.z + Math.cos(a) * 0.4, count: 1, velSpread: 0.1, color: '#ffe890', size: 0.18, size1: 0, life: 0.5 }); } if (this.u > this.durata) { this.stato('gira'); this.att = 0.6; this.caso(); } break;
      case 'via': { const k = clamp(this.u / 0.55, 0, 1), b = H.bocca; this.pos.lerp(V0.set(b.x, b.y - this.alto * (1 - k), b.z), k * k * 0.5); this.obj.scale.setScalar(Math.max(0.02, this.s * (1 - k * k))); if (k >= 1) H.dentro(this); break; }
      default: this.mio?.(dt, p, d);
    }
  }
  sfugge() { this.stato('gira'); this.att = 0.9; this.caso(); }
  via() { this.H.L.scene.remove(this.obj); this.m.dispose(); this.alive = false; }
}

// ---------------------------------------------------------------- Monsieur Soffritto lives in his pots. No fire, no pot
export class Cuoco extends Spettro {
  constructor(H, S) { super(H, 'cuoco', S, S.cx, -3.6, { hp: 150, s: 1.35, st: 'attesa', id: 'soffritto' }); this.nome = 'Monsieur Soffritto'; this.grande = true; this.pent = 1; this.f = [1, 1, 1]; this.fr = [0, 0, 0]; this.alto = 0.4; this.visF = 0; }
  get aperto() { return this.st === 'furia'; }
  lampo() { if (this.st !== 'furia') return false; this.abbaglia(3.2); this.visF = undefined; return true; }
  get P() { return this.H.L.pentole[this.pent]; }
  mio(dt, p) {
    const H = this.H, g = H.game, F = this.fase = Math.min(2, Math.floor((this.max - this.hp) / 50 + 0.01)), Q = this.P; this.pos.y = this.S.y;
    switch (this.st) {
      case 'attesa': this.visF = 0; break;
      // the lid that rattles is the right one; then he looks out, and throws whatever is in there
      case 'bolle': this.pos.set(Q.x, 0, Q.z); this.su = -0.2; this.visF = 0; Q.sb = 1; if (rate(0.18, dt)) g.particles.smoke(Q.x + (Math.random() - 0.5), 2.0, Q.z + 0.3); if (this.u > 2.6 - F * 0.35) { this.stato('fuori'); this.n = 0; g.audio.play('sughero', { vol: 0.8, pitch: 0.7 }); } break;
      case 'fuori': { this.visF = 1; Q.sb = 2; this.pos.set(Q.x, 0, Q.z); this.su = 0.95 + Math.min(1, this.u * 5) * 0.2; this.guarda(p.x, p.z, dt, 9); this.boF = 0.5; const N = 2 + F; if (this.u > 0.5 + this.n * 0.55 && this.n < N) { this.n++; this.boF = 1.5; const T = 0.85, k = (Math.random() - 0.5) * F * 1.6; H.lancia('pomodoro', V(this.pos.x, 2.6, this.pos.z + 0.4), V((p.x + k - this.pos.x) / T, 4.2 - 2.4 / T + 0.4, (p.z - this.pos.z - 0.4) / T), this); g.audio.play('swing', { vol: 0.5, pitch: 0.9 }); } if (this.u > 1.1 + N * 0.55) { Q.sb = 0; let k; do k = Math.floor(Math.random() * 3); while (k === this.pent); this.pent = k; this.stato('bolle'); } break; }
      case 'furia': { this.boF = 1.2; this.visF = 1; this.su = damp(this.su || 0, 0, 5, dt); this.meta.set(this.S.cx + (this.pent - 1) * 2.4, 0, -0.9); this.muovi(dt, 4); this.guarda(p.x, p.z, dt); if (this.u > 3.4) this.ritorna(); break; }
      default:
    }
  }
  // the fires, out one by one; under his own pot it brings him out
  soffio(i, dt) { const H = this.H; if (this.f[i] < 0.02) return; this.f[i] = Math.max(0, this.f[i] - dt * 1.5); if (this.f[i] <= 0.02) { this.f[i] = 0; const g = H.game, P = H.L.pentole[i]; g.audio.play('snuff', { vol: 0.9 }); for (let k = 0; k < 6; k++) g.particles.smoke(P.x + (Math.random() - 0.5), 0.6, P.z + 0.9); if (i === this.pent && (this.st === 'bolle' || this.st === 'fuori')) { this.stato('furia'); P.sb = 0; g.audio.play('ringhio', { vol: 0.6, pitch: 1.4 }); g.ui.toast(['«Chi ha spento?! CHI?»', '«Il mio soffritto! Stava per dorarsi!»', '«Basta! Non si cucina più!»'][this.fase], 2400); } } }
  ritorna() { this.stato('bolle'); this.boF = undefined; this.f = [1, 1, 1]; this.H.game.audio.play('ignite', { vol: 0.8 }); }
  sfugge() { this.ritorna(); }
  abbaglia(T) { super.abbaglia(T); this.boF = undefined; }
  pensa(dt, p, d) { if (this.st === 'stordito' && this.u > this.durata) return this.ritorna(); super.pensa(dt, p, d); }
}

// ---------------------------------------------------------------- Pim and Pam play hide and seek, and have been winning for sixty years
export class Gemello extends Spettro {
  constructor(H, S, tipo) { super(H, tipo, S, S.cx, 0, { hp: 60, s: 0.8, st: 'attesa', id: 'gemelli' }); this.nome = tipo === 'pim' ? 'Pim' : 'Pam'; this.grande = true; this.visF = 0; this.dovE = -1; this.tir = 2; }
  get aperto() { return this.st === 'scoperto' || super.aperto; }
  nasconde(i, q) { this.stato('nascosto2'); this.dovE = i; this.meta.copy(q); this.pos.x = q.x; this.pos.z = q.z; this.visF = 0; this.tir = 1.6 + Math.random() * 2; this.boF = undefined; }
  scopri() { this.visF = undefined; this.stato('scoperto'); this.dovE = -1; const g = this.H.game; g.audio.nota('bell', 88, 0.4, 1); g.audio.play('yip', { vol: 0.6, pitch: 1.5 }); }
  mio(dt, p) {
    const H = this.H, g = H.game;
    switch (this.st) {
      case 'attesa': break;
      case 'nascosto2': this.tir -= dt; if (this.tir < 0) { this.tir = 2.2 + Math.random() * 1.8; H.sussulto(this.dovE); if (Math.random() < 0.55) { const q = this.meta; H.lancia('palla', V(q.x, this.S.y + 1.2, q.z + 0.5), V((p.x - q.x) * 1.15, 2.2, (p.z - q.z) * 1.15), this); } } break;
      case 'scoperto': this.su = Math.abs(Math.sin(this.u * 9)) * 0.25; this.guarda(p.x, p.z, dt); this.meta.set(this.pos.x, 0, 0.4); this.muovi(dt, 2.4); if (this.u > 2.8) { this.su = 0; H.rinascondi(this); } break;
      default:
    }
  }
  sfugge() { this.H.rinascondi(this); }
  pensa(dt, p, d) { if (this.st === 'stordito' && this.u > this.durata) return this.H.rinascondi(this); super.pensa(dt, p, d); }
}

// ---------------------------------------------------------------- La Divina Acuta: her voice goes out along the floor; her breath comes in
export class Diva extends Spettro {
  constructor(H, S) { super(H, 'diva', S, S.cx, -3.1, { hp: 165, s: 1.5, st: 'attesa', id: 'divina' }); this.nome = 'La Divina Acuta'; this.grande = true; this.su = 0.55; this.gon = 0; this.visF = 0; }
  get aperto() { return false; }
  lampo() { return false; }
  mio(dt, p, d) {
    const H = this.H, g = H.game, F = this.fase = Math.min(2, Math.floor((this.max - this.hp) / 55 + 0.01)), S = this.S; this.guarda(p.x, p.z, dt, 5); if (this.st !== 'attesa' && this.st !== 'singhiozza') this.visF = 1;
    switch (this.st) {
      case 'canta': { this.meta.set(S.cx + Math.sin(this.t * 0.7) * 4, 0, -3.1); this.muovi(dt, 2.4); this.boF = 1.1 + 0.7 * Math.sin(this.t * 11); const N = 3 + F, T = 0.95 - F * 0.13; if (this.u > this.n2 * T + 0.5 && this.n2 < N) { this.n2++; H.voce(this.pos.x, this.pos.z, 5.6 + F * 0.9); g.audio.nota('flute', [76, 79, 83, 88, 91][this.n2 - 1], 0.8, 1); g.audio.nota('strings', [64, 67, 71, 76, 79][this.n2 - 1], 0.8, 0.8); } if (this.u > N * T + 1) { this.stato('inspira'); this.gon = 0; g.audio.play('breeze', { vol: 1, pitch: 0.7 }); } break; }
      // everything loose goes towards her: blow, and give her more air than she asked for
      case 'inspira': { this.boF = 2.2; this.gonf = damp(this.gonf, 0.25, 2, dt); const dx = this.pos.x - p.x, dz = this.pos.z - p.z; if (d > 1) { g.player.vel.x += dx / d * 15 * dt; g.player.vel.z += dz / d * 15 * dt; } H.risucchio(this, dt); if (rate(0.5, dt)) { const a = Math.random() * TAU, r = 3 + Math.random() * 3; g.particles.emit({ x: this.pos.x + Math.sin(a) * r, y: S.y + 0.5 + Math.random() * 2, z: Math.min(4, this.pos.z + Math.abs(Math.cos(a)) * r), vx: -Math.sin(a) * r * 1.6, vz: -Math.abs(Math.cos(a)) * r * 1.6, count: 1, velSpread: 0.1, color: '#ffd8f4', size: 0.1, size1: 0.02, life: 0.55 }); } if (this.gon >= 1) { this.stato('singhiozza'); g.audio.play('boing', { vol: 0.9, pitch: 0.7 }); g.ui.toast(['«Hic!»', '«Il mio dia... hic! ...framma!»', '«Hic! Hic! HIC!»'][F], 2200); } else if (this.u > 3.2) { this.stato('acuto'); } break; }
      case 'acuto': this.boF = 2.4; this.gonf = damp(this.gonf, 0, 6, dt); if (!this.fatto && this.u > 0.45) { this.fatto = true; g.audio.play('screech', { vol: 0.9, pitch: 1.6 }); g.camRig.shake(0.4, 0.6); H.voce(this.pos.x, this.pos.z, 9); } if (this.u > 1 && !this.f2) { this.f2 = true; H.voce(this.pos.x, this.pos.z, 9); } if (this.u > 1.9) { this.f2 = false; this.ricomincia(); } break;
      case 'singhiozza': { this.gonf = 0.55 + 0.25 * Math.abs(Math.sin(this.u * 6)); this.su = 0.2 + Math.abs(Math.sin(this.u * 6)) * 0.35; this.meta.set(this.pos.x, 0, -1.2); this.muovi(dt, 3); if (this.u > 0.9) { this.gonf = 0; this.boF = undefined; this.visF = undefined; this.abbaglia(3.6); this.su = 0; } break; }
      default:
    }
  }
  soffio(dt) { if (this.st !== 'inspira') return; this.gon += dt * 1.25; this.gonf = 0.25 + this.gon * 0.45; }
  ricomincia() { this.stato('canta'); this.n2 = 0; this.gonf = 0; this.su = 0.55; }
  sfugge() { this.pos.z = -3.1; this.ricomincia(); }
  pensa(dt, p, d) { if (this.st === 'stordito' && this.u > this.durata) return this.ricomincia(); super.pensa(dt, p, d); }
}
