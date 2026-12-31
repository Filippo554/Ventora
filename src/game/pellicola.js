// The river of the shy ones, without pictures: where it runs, who lives along it, what frightens them and what does not, and how good a
// photograph is. Everything along the river is told by (s, d): metres down the stream, metres to the right of its middle.
import { clamp, damp, dampAngle, lerp, smoothstep, mulberry32, Simplex2 } from '../engine/noise.js';

const PI = Math.PI, TAU = PI * 2, hyp = Math.hypot, sx = new Simplex2(7103);
export const LUN = 600, FERMA = 556, RULLINO = 24, OCCHIO = 1.62, VEL = 2.6;
export const ZONE = [{ id: 'canneto', s: 0, nome: 'Il Canneto' }, { id: 'bosco', s: 150, nome: 'Il Bosco con i Piedi a Mollo' }, { id: 'gola', s: 306, nome: 'La Gola delle Lanterne' }, { id: 'laguna', s: 428, nome: 'La Laguna Dritta e Rovescia' }];
export const zona = (s) => (s < 150 ? 0 : s < 306 ? 1 : s < 428 ? 2 : 3);
export const GROTTA = [312, 424];
// the middle of the river: a heading that wanders, added up metre by metre
const A0 = -40, A1 = LUN + 120, AX = []; { let x = 0, z = 0; for (let s = A0; s <= A1; s++) { const a = 0.5 * Math.sin(s * 0.0125) + 0.26 * Math.sin(s * 0.03 + 1); AX.push([x, z, Math.sin(a), -Math.cos(a)]); x += Math.sin(a); z -= Math.cos(a); } }
export function asse(s) { const u = clamp(s - A0, 0, AX.length - 1.001), i = Math.floor(u), f = u - i, a = AX[i], b = AX[i + 1]; const q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f]; return q; }
export const qui = (s, d) => { const [x, z, dx, dz] = asse(s); return [x - dz * d, z + dx * d]; }; // right of (dx,dz) is (-dz,dx)
export function dove(x, z, s0 = 0) { let s = s0; for (let k = 0; k < 9; k++) { const [ax, az, dx, dz] = asse(s), e = (x - ax) * dx + (z - az) * dz; s = clamp(s + e, A0, A1); if (Math.abs(e) < 0.01) break; } const [ax, az, dx, dz] = asse(s); return [s, (x - ax) * -dz + (z - az) * dx]; }
// half the width of the water
export function largo(s) { const a = 9 + sx.noise(s * 0.02, 3) * 1.8, b = 11 + sx.noise(s * 0.024, 8) * 2.2, c = 6.4 + sx.noise(s * 0.04, 1) * 0.8, l = 40 + sx.noise(s * 0.012, 5) * 5; let w = lerp(a, b, smoothstep(135, 170, s)); w = lerp(w, c, smoothstep(292, 316, s)); w = lerp(w, l, smoothstep(424, 470, s)); return lerp(w, 30, smoothstep(596, 640, s)); }
export const ISOLE = [[466, -21, 7.5], [500, 23, 6], [526, -27, 5]]; // islets in the lagoon (s, d, radius)
const CENGE = [[374.2, -7.9], [398, 7.8]]; // two shelves, for those who need a stage
export function altezza(s, d) {
  const w = largo(s), a = Math.abs(d), k = a - w, sd = d > 0 ? 1 : -1, g = smoothstep(296, 316, s) * (1 - smoothstep(420, 434, s)), n = sx.noise(s * 0.05, d * 0.05 + 4), n2 = sx.noise(s * 0.17, d * 0.17);
  let h = k < 0 ? -1.9 * smoothstep(0, -5, k) - 0.02 : lerp(0, 0.75, smoothstep(0, 2.6, k)) + smoothstep(3, 20, k) * (1.5 + n * 1.2) + smoothstep(18, 44, k) * (9 + sx.noise(s * 0.018, sd * 3) * 6) + n2 * 0.14 * smoothstep(0.5, 3, k);
  if (g > 0) { const e = k + n2 * 0.7 + n * 0.8, r = e < 0 ? -2.4 * smoothstep(0, -2.5, e) : e < 1.6 ? 0.9 * smoothstep(0, 0.6, e) + n2 * 0.1 : 0.9 + smoothstep(1.6, 3.2, e) * 7 + smoothstep(3, 14, e) * 14; h = lerp(h, r, g); for (const [is, id] of CENGE) h = lerp(h, 1.05 + n2 * 0.06, smoothstep(2.3, 1.45, hyp((s - is) * (id < 0 ? 0.42 : 0.8), d - id))); }
  if (s > 440) for (const [is, id, r] of ISOLE) { const q = hyp(s - is, d - id) + n * 1.2; if (q < r + 5) h = Math.max(h, lerp(-1.9, 1.1 + n2 * 0.16, smoothstep(r + 3.4, r - 2.2, q))); }
  if (s > 612) h = lerp(h, 10 + n * 4, smoothstep(612, 652, s)); if (s < -10) h = lerp(h, 6 + n * 3, smoothstep(-10, -32, s)); // hills close both ends
  return h;
}
// the ground from the map, not from the river
export function suolo(x, z) { let b = 1e9, s0 = 0; for (let i = 0; i < AX.length; i += 10) { const q = (AX[i][0] - x) ** 2 + (AX[i][1] - z) ** 2; if (q < b) { b = q; s0 = i + A0; } } const [s, d] = dove(x, z, s0); return altezza(s, d); }
export const volta = (s, d) => { const w = largo(s) + 2.2, a = clamp(Math.abs(d) / (w + 2), 0, 1.2); return 11.5 * Math.sqrt(Math.max(0, 1 - a * a * 0.82)) + sx.noise(s * 0.08, d * 0.12) * 1.1 + sx.noise(s * 0.02, 9) * 2; };

// ---------------------------------------------------------------- the shy ones. pose: 1 is what one sees, 2 is what one earns, 3 is what nobody has ever seen
export const SPECIE = [
  { id: 'ombrellino', nome: 'Ombrellino', z: 0, r: 0.55, pose: ['Seduto, a ombrello chiuso', 'Si ripara', 'Il balletto della pioggia'], dritta: 'Teme gli schizzi più di ogni cosa. Basta una briciola in acqua, vicino.' },
  { id: 'cannuccio', nome: 'Cannuccio', z: 0, r: 1.1, pose: ['Fa finta di essere una canna', 'Si è voltato', 'La ruota'], dritta: 'Due canne tra le canne hanno il becco. Col fischietto ci casca sempre.' },
  { id: 'tuffola', nome: 'Tuffola', z: 0, r: 0.6, pose: ['Solo i piedi', 'A bocca piena', 'Tutti a bordo'], dritta: 'Vive a testa in giù. Viene su per una briciola, e per la seconda fa salire i piccoli.' },
  { id: 'cappellone', nome: 'Cappellone', z: 1, r: 0.85, pose: ['Un fungo qualunque', 'Il fungo cammina', 'Giù il cappello'], dritta: 'Si muove solo se non lo guardi. Guarda altrove, e tienilo sul bordo della foto.' },
  { id: 'filino', nome: 'Filino', z: 1, r: 0.85, pose: ['Dorme appeso', 'Fa merenda', 'Lo sbadiglio'], dritta: 'Sul ramo più basso, sopra l\'acqua. Dorme da martedì. Il fischietto lo sveglia, piano.' },
  { id: 'velalontra', nome: 'Velalontra', z: 1, r: 0.8, pose: ['A tutta vela', 'Buongiorno, marinai', 'Tre briciole in aria'], dritta: 'Gareggia con tutti. Se ti fermi col remo, si ferma anche lei. E con le briciole gioca.' },
  { id: 'lanternino', nome: 'Lanternino', z: 2, r: 0.5, pose: ['Una luce sott\'acqua', 'Il salto', 'L\'arco di lanterne'], dritta: 'Salta quando gli pare. Con il fischietto, saltano tutti insieme.' },
  { id: 'occhietti', nome: 'Occhietti', z: 2, r: 0.45, pose: ['Qualcuno guarda', 'Eccoli', 'La torre'], dritta: 'Sulla cengia a sinistra. Escono per il fischietto, e per le briciole si arrampicano uno sull\'altro.' },
  { id: 'bricco', nome: 'Bricco', z: 2, r: 0.7, pose: ['Un bollitore abbandonato', 'Il bollitore ha le chele', 'È pronto il tè'], dritta: 'Un bollitore non sta lì da solo. Offrigli una briciola, poi fischia: ti risponde.' },
  { id: 'riflesso', nome: 'Riflesso', z: 3, r: 1.5, pose: ['C\'è solo nell\'acqua', 'Beve da sotto', 'Il salto sopra la barca'], dritta: 'Sulla riva non c\'è nessuno. Guarda nell\'acqua, vicino all\'isolotto. Fermati, e aspetta.' },
];
export const specie = (id) => SPECIE.find((q) => q.id === id);
const POSTI = [
  ['ombrellino', 26, 4.6, 0.08], ['ombrellino', 29, 6.4, 0.08], ['ombrellino', 31.5, 4.4, 0.08], ['cannuccio', 56, -9.4, 0], ['cannuccio', 84, 8.8, 0], ['tuffola', 106, 3.6, 0], ['tuffola', 110, 5.2, 0], ['tuffola', 113, 2.8, 0],
  ['cappellone', 168, 15, 0], ['cappellone', 170, 15.6, 0], ['cappellone', 172, 14.8, 0], ['cappellone', 174, 15.4, 0], ['cappellone', 176, 15, 0], ['filino', 214, 3.4, 5.6], ['velalontra', 232, 4.4, 0],
  ['lanternino', 338, 2.6, 0], ['lanternino', 341, -2.4, 0], ['lanternino', 344, 3.4, 0], ['lanternino', 347, -3, 0], ['lanternino', 350, 2.2, 0],
  ['occhietti', 372, -8, 0], ['occhietti', 373.1, -8.3, 0], ['occhietti', 374.2, -7.9, 0], ['occhietti', 375.3, -8.3, 0], ['occhietti', 376.4, -8, 0], ['bricco', 398, 7.8, 0], ['riflesso', 462, -12.4, 0],
];

export class Safari {
  constructor(ev = () => {}, { fischio = false, remo = false, finale = false, calma = false, seme = 5 } = {}) {
    this.ev = ev; this.r = mulberry32(seme); this.t = 0; this.fischio = fischio; this.remo = remo; this.finale = finale; this.calma = calma; this.B = { s: 0, v: 0, fiato: 1, x: 0, z: 0, a: 0, quiete: 0 }; this.rullo = calma ? 99 : RULLINO; this.briciole = []; this.scatti = []; this.muto = 0; this.fTm = 0; this.arrivo = false; this.T = { su: 0, t: 0, visto: 0, fatto: false };
    this.A = POSTI.map(([sp, s, d, y], i) => { const [x, z] = qui(s, d), a = { sp, i, n: POSTI.filter((q, k) => k < i && q[0] === sp).length, s, d, s0: s, d0: d, x, z, y, y0: y, yaw: 0, st: 'base', t: this.r() * 3, posa: 1, r: specie(sp).r, v: 0, u: 0 }; if (['cappellone', 'occhietti', 'bricco'].includes(sp)) a.y = a.y0 = altezza(s, d); return a; }); this.rema(0);
  }
  gli(sp) { return this.A.filter((a) => a.sp === sp); }
  stato(a, st, posa) { if (a.st !== st) this.ev('stato', { a, st, posa }); a.st = st; a.t = 0; a.posa = posa; }
  occhio() { return [this.B.x, OCCHIO, this.B.z]; }
  dist(a) { return hyp(a.x - this.B.x, a.z - this.B.z); }
  verso(a, x, z, k, dt) { a.yaw = dampAngle(a.yaw, Math.atan2(x - a.x, z - a.z), k, dt); }
  rema(dt, frena) {
    const B = this.B; let v = this.calma ? 1.9 : VEL; const f = frena && this.remo && B.fiato > 0; if (f) { v = 0.22; B.fiato = Math.max(0, B.fiato - dt / 7); if (B.fiato <= 0) B.stanco = true; } else B.fiato = Math.min(1, B.fiato + dt / 6); B.frena = f; if (B.s > FERMA - 14) v *= smoothstep(FERMA + 0.6, FERMA - 14, B.s); if (B.s < 5) v *= 0.35 + B.s / 7.7; B.v = damp(B.v, v, f ? 2.6 : 1.3, dt); B.s = Math.min(FERMA, B.s + B.v * dt); const [x, z, dx, dz] = asse(B.s); B.x = x; B.z = z; B.a = Math.atan2(dx, dz); B.quiete = B.v < 0.8 ? B.quiete + dt : 0; if (!this.arrivo && B.s > FERMA - 1.2) { this.arrivo = true; this.ev('arrivo'); }
  }
  // the crumb, thrown where one looks; the grass whistle; both take a moment
  tira(dir) { if (this.muto > 0) return false; this.muto = 0.55; const [x, y, z] = this.occhio(), v = 11.5; this.briciole.push({ x, y: y - 0.1, z, vx: dir[0] * v, vy: dir[1] * v + 2.6, vz: dir[2] * v, t: 0 }); this.ev('tira'); return true; }
  fischia() { if (!this.fischio || this.muto > 0) return false; this.muto = 0.9; this.ev('fischio'); for (const a of this.A) if (this.dist(a) < 34) this.senteFischio(a); return true; }
  senteFischio(a) {
    if (a.sp === 'ombrellino') { if (a.st !== 'balla' && this.gli('ombrellino').some((q) => q.st === 'aperto')) for (const q of this.gli('ombrellino')) this.stato(q, 'balla', 3); }
    else if (a.sp === 'cannuccio') { if (a.st === 'base') this.stato(a, 'volta', 2); else if (a.st === 'volta' && a.t > 0.4) this.stato(a, 'ruota', 3); } else if (a.sp === 'filino') { if (a.st !== 'sbadiglia') this.stato(a, 'sbadiglia', 3); }
    else if (a.sp === 'lanternino') { if (a.st !== 'arco') { this.stato(a, 'arco', 3); a.t = -a.n * 0.12; } } else if (a.sp === 'occhietti') { if (a.st === 'base') this.stato(a, 'fuori', 2); } else if (a.sp === 'bricco') { if (a.st === 'chele') this.stato(a, 'vapore', 3); } else if (a.sp === 'riflesso') { if (a.st !== 'salta') { this.stato(a, 'salta', 3); a.da = [a.s, a.d]; } }
  }
  briciola(x, y, z) { // it has landed
    this.ev('plop', { x, y, z }); const vic = (sp, r) => this.gli(sp).filter((a) => hyp(a.x - x, a.z - z) < r).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)); for (const a of vic('ombrellino', 3.6)) if (a.st === 'base') this.stato(a, 'aperto', 2); { const a = vic('tuffola', 4)[0]; if (a) { if (a.st === 'base') this.stato(a, 'su', 2); else if (a.st === 'su' && a.t > 0.5) this.stato(a, 'piccoli', 3); } }
    if (vic('cappellone', 4.5).length) for (const q of this.gli('cappellone')) this.stato(q, 'saluta', 3); { const a = vic('velalontra', 5)[0]; if (a && a.via && a.st !== 'gioca') this.stato(a, 'gioca', 3); } if (vic('occhietti', 4).length) for (const q of this.gli('occhietti')) if (q.st !== 'torre') this.stato(q, 'torre', 3); { const a = vic('bricco', 3.6)[0]; if (a && a.st === 'base') this.stato(a, 'chele', 2); }
  }
  // k: { frena, lente, dir:[x,y,z] }
  passo(dt, k = {}) {
    this.t += dt; this.muto = Math.max(0, this.muto - dt); this.rema(dt, k.frena); if (k.tira) this.tira(k.dir); if (k.fischia) this.fischia(); const B = this.B, e = this.occhio(), D = k.dir || [Math.sin(B.a), 0, Math.cos(B.a)];
    for (const b of this.briciole) { b.t += dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const f = this.gli('filino')[0]; if (hyp(b.x - f.x, b.y - f.y, b.z - f.z) < 1.9 && f.st === 'base') { b.via = true; this.stato(f, 'mangia', 2); continue; } const [s, d] = dove(b.x, b.z, B.s), h = Math.max(0, altezza(s, d)); if (b.y <= h) { b.via = true; this.briciola(b.x, h, b.z); } if (b.t > 5) b.via = true; } this.briciole = this.briciole.filter((b) => !b.via);
    for (const a of this.A) { a.t += dt; const g = this[a.sp]; if (this.dist(a) < 60 || a.via) g.call(this, a, dt, e, D); } if (this.arrivo) this.timidissimo(dt, k, e, D);
  }
  posto(a) { const [x, z] = qui(a.s, a.d); a.x = x; a.z = z; }
  ombrellino(a, dt) { this.verso(a, this.B.x, this.B.z, 3, dt); a.u = damp(a.u, a.st === 'base' ? 0 : 1, 7, dt); a.y = a.y0 + (a.st === 'balla' ? Math.abs(Math.sin((a.t + a.n * 0.12) * 5.2)) * 0.55 : 0); if (a.st === 'balla') a.yaw += dt * 7; if (a.st === 'aperto' && a.t > 7) this.stato(a, 'base', 1); if (a.st === 'balla' && a.t > 5.5) this.stato(a, 'aperto', 2); }
  cannuccio(a, dt) { const f = asse(a.s), y = Math.atan2(f[0], f[1]) ; if (a.st === 'base') a.yaw = dampAngle(a.yaw, Math.atan2(f[2], f[3]), 2, dt); else this.verso(a, this.B.x, this.B.z, 6, dt); void y; a.u = damp(a.u, a.st === 'base' ? 0 : a.st === 'volta' ? 0.5 : 1, 6, dt); if (a.st === 'volta' && a.t > 5) this.stato(a, 'base', 1); if (a.st === 'ruota' && a.t > 6) this.stato(a, 'base', 1); }
  tuffola(a, dt) { a.u = damp(a.u, a.st === 'base' ? 0 : 1, 6, dt); if (a.st !== 'base') this.verso(a, this.B.x, this.B.z, 5, dt); else a.yaw += dt * 0.35; a.d = a.d0 + Math.sin(this.t * 0.4 + a.i) * 0.5; this.posto(a); if (a.st === 'su' && a.t > 5) this.stato(a, 'base', 1); if (a.st === 'piccoli' && a.t > 8) this.stato(a, 'base', 1); }
  // they walk only when nobody looks straight at them
  cappellone(a, dt, e, D) {
    if (a.n === 0) { const c = this.gli('cappellone')[2], dx = c.x - e[0], dz = c.z - e[2], l = hyp(dx, dz) || 1; this.cGuarda = (dx * D[0] + dz * D[2]) / l / (hyp(D[0], D[2]) || 1) > 0.9; } if (a.st === 'saluta') { a.v = 0; this.verso(a, this.B.x, this.B.z, 6, dt); if (a.t > 5) this.stato(a, 'base', 1); return; }
    const va = !this.cGuarda && a.s < 268 && this.dist(a) < 34; if (va && a.st !== 'va') this.stato(a, 'va', 2); if (!va && a.st === 'va' && this.cGuarda) this.stato(a, 'base', 1); a.v = va ? clamp(this.B.s + 9 + a.n * 1.9 - 4 - a.s, 0.2, 3.1) : 0; if (va) { a.s += a.v * dt; const w = largo(a.s); a.d = damp(a.d, w + 3.1 + Math.sin(a.i * 2.1) * 0.35, 2, dt); this.posto(a); a.y = altezza(a.s, a.d); const f = asse(a.s); a.yaw = dampAngle(a.yaw, Math.atan2(f[2], f[3]), 8, dt); }
  }
  filino(a, dt) { a.u = damp(a.u, a.st === 'sbadiglia' ? 1 : 0, 2.2, dt); a.y = a.y0 - a.u * 1.9; this.verso(a, this.B.x, this.B.z, a.st === 'base' ? 0.4 : 3, dt); if (a.st === 'mangia' && a.t > 6) this.stato(a, 'base', 1); if (a.st === 'sbadiglia' && a.t > 6.5) this.stato(a, 'base', 1); }
  velalontra(a, dt) {
    const B = this.B; if (!a.via) { if (B.s < 226) { a.s = B.s - 16; this.posto(a); return; } a.via = true; a.s = B.s - 13; this.ev('vela'); } if (B.s > 304) { a.s = Math.min(a.s + dt * 5, 303); a.d = damp(a.d, 6.4, 1, dt); this.posto(a); return; }
    const q = a.s - B.s; a.v = a.st === 'base' ? clamp(3.9 - Math.max(0, q - 9) * 0.45, 0.5, 4.4) : clamp(B.v + (7 - q) * 0.7, 0, 5); a.s += a.v * dt; a.d = damp(a.d, a.st === 'base' ? 4.4 + Math.sin(a.t * 0.7) * 0.8 : 3.4, 1.4, dt); this.posto(a); const f = asse(a.s); if (a.st === 'base') a.yaw = dampAngle(a.yaw, Math.atan2(f[2], f[3]), 3, dt); else this.verso(a, B.x, B.z, 4, dt); if (a.st === 'base' && B.quiete > 0.5 && q > -4 && q < 16) this.stato(a, 'saluta', 2); if (a.st === 'saluta' && a.t > 6 && B.quiete <= 0) this.stato(a, 'base', 1); if (a.st === 'gioca' && a.t > 7) this.stato(a, 'base', 1); }
  lanternino(a, dt) {
    const B = this.B, f = asse(a.s); if (a.st === 'base') { a.posa = 1; a.s = damp(a.s, clamp(B.s + 6 + a.n * 1.6, a.s0 - 4, 366 + a.n), 0.9, dt); a.d = a.d0 + Math.sin(this.t * 0.8 + a.i) * 0.7; this.posto(a); a.y = -0.35; a.yaw = Math.atan2(f[2], f[3]); a.pit = 0; if (a.t > 4.4 + a.n * 0.9 && this.dist(a) < 26) { this.stato(a, 'salto', 2); a.da = [a.s, a.d]; } }
    else if (a.st === 'salto') { const u = a.t / 1.5; a.y = -0.35 + Math.sin(u * PI) * 2.5; a.s = a.da[0] + u * 3.2; this.posto(a); a.pit = Math.cos(u * PI) * 0.9; a.yaw = Math.atan2(f[2], f[3]); if (u >= 1) { this.stato(a, 'base', 1); this.ev('plop', { x: a.x, y: 0, z: a.z, pesce: true }); } }
    else { const u = a.t / 2.4; if (u <= 0) { a.posa = 1; return; } if (!a.arco) { a.arco = 1; a.lato = 1; a.s = B.s + 5.4 + a.n * 0.55; } a.posa = u > 0.12 && u < 0.88 ? 3 : 1; a.d = lerp(5.2, -5.2, u); a.y = -0.35 + Math.sin(u * PI) * 4.6; a.s += B.v * dt; this.posto(a); a.yaw = Math.atan2(f[3], -f[2]) ; a.pit = Math.cos(u * PI) * 1.1; if (u >= 1) { a.arco = 0; a.d0 = -a.d0; this.stato(a, 'base', 1); this.ev('plop', { x: a.x, y: 0, z: a.z, pesce: true }); } }
  }
  occhietti(a, dt) { a.u = damp(a.u, a.st === 'base' ? 0 : 1, 5, dt); this.verso(a, this.B.x, this.B.z, 5, dt); const c = this.gli('occhietti')[2], to = a.st === 'torre'; if (to) a.posa = a.t > 0.75 ? 3 : 2; const w = to ? [c.s0, c.d0 + 0.9, a.n * 0.62] : [a.s0, a.d0 + a.u * 0.9, 0]; a.s = damp(a.s, w[0], 5, dt); a.d = damp(a.d, w[1], 5, dt); this.posto(a); a.y = damp(a.y, a.y0 + w[2], 6, dt); if (a.st === 'fuori' && a.t > 7) this.stato(a, 'base', 1); if (to && a.t > 7) this.stato(a, 'fuori', 2); }
  bricco(a, dt) { a.u = damp(a.u, a.st === 'base' ? 0 : 1, 5, dt); this.verso(a, this.B.x, this.B.z, a.st === 'base' ? 0.3 : 4, dt); if (a.st === 'chele' && a.t > 8) this.stato(a, 'base', 1); if (a.st === 'vapore' && a.t > 6) this.stato(a, 'chele', 2); }
  // on the shore there is nobody
  riflesso(a, dt) {
    const B = this.B; if (a.st === 'base') { a.s = damp(a.s, clamp(B.s + 9, 458, 476), 0.5, dt); a.d = -12.4 + Math.sin(this.t * 0.3) * 0.5; a.y = 0; const o = [a.x, a.z]; this.posto(a); a.v = hyp(a.x - o[0], a.z - o[1]) / Math.max(dt, 1e-3); if (a.v > 0.15) a.yaw = dampAngle(a.yaw, Math.atan2(a.x - o[0], a.z - o[1]), 3, dt); if (B.quiete > 1.2 && this.dist(a) < 24) this.stato(a, 'beve', 2); }
    else if (a.st === 'beve') { this.verso(a, B.x, B.z, 2.5, dt); a.v = 0; if (a.t > 8 && B.quiete <= 0) this.stato(a, 'base', 1); } else { const u = a.t / 3.2; a.posa = u > 0.08 && u < 0.92 ? 3 : 1; const s = lerp(a.da[0], B.s + 4, Math.min(1, u * 1.2)), d = lerp(a.da[1], 13, u); const o = [a.x, a.z]; a.s = s; a.d = d; this.posto(a); a.y = Math.sin(clamp(u, 0, 1) * PI) * 3.4; a.v = 6; a.yaw = Math.atan2(a.x - o[0], a.z - o[1]); if (u >= 1) { this.stato(a, 'base', 1); } }
  }
  // the shyest of all: comes up only if nobody is hiding behind a lens
  timidissimo(dt, k, e, D) {
    const T = this.T; if (!this.finale || T.fatto) return; T.t += dt; if (T.t < 2.5) return; const [x, z] = qui(FERMA + 24, 0), l = hyp(x - e[0], z - e[2]), g = ((x - e[0]) * D[0] + (z - e[2]) * D[2]) / l > 0.72; T.guardo = g; const su0 = T.su; if (k.lente) { T.su = Math.max(0, T.su - dt * 0.55); if (su0 > 0.12 && !T.scappa) { T.scappa = true; this.ev('scappa'); } } else { if (T.su < 0.05) T.scappa = false; if (g) T.su = Math.min(1, T.su + dt * 0.085); else T.su = Math.max(0, T.su - dt * 0.03); } if (T.su >= 1) { T.fatto = true; this.ev('timidissimo'); }
  }

  // ---------------------------------------------------------------- the photograph. c: { e:[x,y,z], d:[x,y,z] (unit), fov (vertical, degrees), asp }
  giudica(c) {
    const tan = Math.tan(c.fov * PI / 360), [dx, dy, dz] = c.d, rh = hyp(dx, dz) || 1, R = [-dz / rh, 0, dx / rh], U = [R[1] * dz - R[2] * dy, R[2] * dx - R[0] * dz, R[0] * dy - R[1] * dx], out = [];
    for (const a of this.A) {
      if (a.sp === 'velalontra' && !a.via) continue; const S = specie(a.sp), alt = { ombrellino: 0.45, cannuccio: 1.2, tuffola: 0.15, cappellone: 0.7, filino: -0.3, velalontra: 0.8, occhietti: 0.3, bricco: 0.5, riflesso: 1.1 }[a.sp] || 0, y = a.sp === 'riflesso' ? -(a.y + alt) : a.y + alt, vx = a.x - c.e[0], vy = y - c.e[1], vz = a.z - c.e[2], w = vx * dx + vy * dy + vz * dz; if (w < 0.6 || w > 44) continue;
      const px = (vx * R[0] + vz * R[2]) / (w * tan * c.asp), py = (vx * U[0] + vy * U[1] + vz * U[2]) / (w * tan), size = a.r / (w * tan); if (Math.abs(px) > 0.94 || Math.abs(py) > 0.92 || size < 0.045) continue; if (!this.libero(c.e, a.x, Math.max(y, 0.1), a.z, a)) continue;
      const mid = hyp(px * 0.9, py), g = Math.cos(a.yaw - Math.atan2(-vx, -vz)), P = { a, sp: a.sp, i: a.i, posa: a.posa, x: px, y: py, size, mid }; P.grande = Math.round(1000 * smoothstep(0.04, 0.34, size) * (1 - 0.5 * smoothstep(0.75, 1.3, size))); P.verso = Math.round(500 * clamp(g * 0.6 + 0.5, 0, 1)); P.centro = Math.round((a.posa === 2 && a.sp === 'cappellone' ? 500 : 500 * smoothstep(0.85, 0.12, mid))); out.push(P); void S;
    }
    const best = {}; for (const P of out) { P.amici = out.filter((q) => q.sp === P.sp).length - 1; P.punti = P.posa * 1000 + P.grande + P.verso + P.centro + Math.min(4, P.amici) * 150; if (!best[P.sp] || P.punti > best[P.sp].punti) best[P.sp] = P; } return Object.values(best).sort((p, q) => q.punti - p.punti);
  }
  libero(e, x, y, z, a) { let s = this.B.s; for (let i = 1; i < 12; i++) { const f = i / 12, px = lerp(e[0], x, f), pz = lerp(e[2], z, f), py = lerp(e[1], y, f), q = dove(px, pz, s); s = q[0]; if (altezza(q[0], q[1]) > py + 0.35 && f < 0.92) return false; } void a; return true; }
  scatta(c) { if (this.rullo <= 0) return null; if (!this.calma) this.rullo--; const L = this.giudica(c), f = { n: this.scatti.length, L, s: this.B.s }; this.scatti.push(f); this.ev('scatto', f); return f; }
}
