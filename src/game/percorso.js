// The Hill of Scraps as numbers: how high the ground is, where the water stands, where the flags are. No drawing here, so that it can be tried without a screen.
import { clamp, lerp, smoothstep, Simplex2 } from '../engine/noise.js';

const SX = new Simplex2(63), noise2 = (x, z) => SX.noise(x, z);
export const X0 = -56, Z0 = -292, NX = 113, NZ = 461; // one height per metre
export const ACQUA = 7, MURO = 36;
// where one builds: x, z, ground height; then what each leg asks for
export const TAPPE = [
  { z: 140, y: 0, n: 'Il cortile' }, { z: 82, y: 0, n: 'Il dosso' }, { z: 46, y: 12, n: 'Il fosso' }, { z: -4, y: 10, n: 'Lo stagno' }, { z: -78, y: 10, n: 'La gola' }, { z: -166, y: 26, n: 'Ferrovecchio' },
];
export const ROCCHE = [[-13, -106, 6.5, 13], [11, -128, 6.5, 19]]; // the stacks in the gorge: x, z, radius, top
export const TANA = [0, -238]; // where the big one sits; the road goes round him
export const PALMO = { x: 0, z: -223.5, rot: 0, sn: 0, cs: 1, a: 8, b: 6.5, y0: 36.4, y1: 38, sosp: true };
const PR = [[200, 0], [96, 0], [74, 0], [52, 12], [22, 12], [21, -8], [5, -8], [4, 10], [-13, 10], [-20, 3], [-60, 3], [-68, 9], [-72, 10], [-86, 10], [-87.5, -22], [-150, -22], [-152, 26], [-320, 26]];
const prof = (z) => { for (let i = 1; i < PR.length; i++) if (z >= PR[i][0]) { const [a, p] = PR[i], [b, q] = PR[i - 1], k = (z - a) / (b - a); return lerp(p, q, b - a < 3 ? k : k * k * (3 - 2 * k) * 0.5 + k * 0.5); } return 26; };
const piatto = (x, z) => { let k = 0; for (const t of TAPPE) k = Math.max(k, 1 - smoothstep(6, 11, Math.hypot(x, z - t.z))); return k; };
export function alt(x, z) {
  let y = prof(z + (z < 60 && z > -170 ? noise2(x * 0.09, 3.1) * 2.2 * (1 - piatto(x, z)) : 0)); const a = Math.abs(x), p = piatto(x, z);
  y += (1 - p) * (noise2(x * 0.05, z * 0.05) * 1.1 + noise2(x * 0.21 + 9, z * 0.21) * 0.28) * (y < -4 ? 2 : 1);
  if (z < 118 && z > 92) y += (1 - smoothstep(3, 9, Math.abs(z - 105) * 0.9)) * 1.5 * (0.6 + 0.4 * Math.sin(x * 0.4)); // two humps to learn on
  if (z < 34 && z > 21.5 && a < 6) y += smoothstep(34, 23, z) * 2.4 * (1 - smoothstep(4.4, 6, a)); // the kicker before the ditch
  for (const [rx, rz, r, t] of ROCCHE) { const d = Math.hypot(x - rx, z - rz); y = Math.max(y, lerp(t, -26, smoothstep(r - 0.6, r + 5, d))); }
  if (z < -24 && z > -58) for (const [ix, iz, r] of [[-19, -40, 6], [17, -34, 4.5], [6, -50, 4]]) y = Math.max(y, lerp(8.4, 1, smoothstep(r * 0.35, r * 1.35, Math.hypot(x - ix, z - iz))));
  if (z < -176) { // the mound: a road that goes round it once, up to the palm of the hand
    const dx = x - TANA[0], dz = z - TANA[1], d = Math.hypot(dx, dz), an = (Math.atan2(dx, dz) / Math.PI / 2 + 1) % 1; const m = 26 + 13 * an; const inn = 1 - smoothstep(31, 38, d), core = 1 - smoothstep(20.4, 21.6, d); if (inn > 0) y = lerp(y, an < 0.02 ? 26 : Math.min(39, m * 1.0 + 0.3), inn); if (core > 0) y = lerp(y, 20, core); }
  const w = MURO + noise2(z * 0.06, 7) * 4 + (z < -176 ? 12 : 0); y += smoothstep(w, w + 9, a) * (24 + noise2(x * 0.13, z * 0.13) * 9) * (y < 0 ? 1.8 : 1); if (z > 158) y += smoothstep(158, 168, z) * 22; if (z < -276) y += smoothstep(-276, -286, z) * 26; return y;
}
let CA = null;
export function campo() { if (CA) return CA; CA = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) CA[j * NX + i] = alt(X0 + i, Z0 + j); return CA; }
export function suolo(x, z) { const H = campo(), a = clamp(x - X0, 0, NX - 1.001), b = clamp(z - Z0, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i, h0 = H[k], h1 = H[k + 1], h2 = H[k + NX], h3 = H[k + NX + 1]; return u + v < 1 ? h0 + (h1 - h0) * u + (h2 - h0) * v : h3 + (h2 - h3) * (1 - u) + (h1 - h3) * (1 - v); }
export const acqua = (x, z) => (z < -10 && z > -72 ? ACQUA : z < 24 && z > 1 ? -5.4 : z < -86 && z > -152 ? -17 : -1e9);
export const tappa = (z) => { let k = 0; TAPPE.forEach((t, i) => { if (z <= t.z + 7) k = i; }); return k; };

// what Brugola would build, one for each leg. Written as rows: type, x, y, z, turn; '~' = and the same on the other side
const P = (s) => { const L = []; for (const q of s.trim().split(/\s*;\s*/)) { const [t, x, y, z, r] = q.split(' '), sp = t[0] === '~', o = { t: sp ? t.slice(1) : t, x: +x, y: +y, z: +z, r: +(r || 0) }; L.push(o); if (sp) L.push({ ...o, x: -o.x }); } return L; };
export const PROGETTI = [
  { n: 'Carretto', L: P('asse 0 1 -1; asse 0 1 0; asse 0 1 1; sedile 0 2 0; ~ruota 1 1 1; ~ruota 1 1 -1') },
  { n: 'Caprone', L: P('asse 0 1 -1; asse 0 1 0; asse 0 1 1; sedile 0 2 0; ~ruotona 1 1 1; ~ruotona 1 1 -1; ventola 0 2 -1') },
  { n: 'Cavalletta', L: P('asse 0 1 -1; asse 0 1 0; asse 0 1 1; sedile 0 2 0; ~ruota 1 1 1; ~ruota 1 1 -1; razzo 0 1 -2; ventola 0 2 -1; ~ala 1 2 0; ~ala 2 2 0') },
  { n: 'Paperella', L: P('asse 0 1 -1; asse 0 1 0; asse 0 1 1; sedile 0 2 0; ~barile 1 1 0; ~barile 1 1 1; ~barile 1 1 -1; ~ruotona 2 1 1; ~ruotona 2 1 -1; ventola 0 2 -1; ventola 0 1 -2') },
  { n: 'Mongolfiera', L: P('asse 0 1 0; asse 0 1 1; asse 0 1 -1; sedile 0 2 0; ~asse 1 1 0; ~pallone 1 2 0; ~pallone 2 1 0; pallone 0 3 0; ventola 0 1 -2; ventola 0 2 -1; ~ruota 1 1 1; ~ruota 1 1 -1') },
  { n: 'Calabrone', L: P('asse 0 1 0; asse 0 1 1; asse 0 1 -1; sedile 0 2 0; ~asse 1 1 0; ~pallone 1 2 0; ~pallone 2 1 0; pallone 0 3 0; ventola 0 1 -2; ventola 0 2 -1; ~pallone 1 3 0; ~ruota 1 1 1; ~ruota 1 1 -1; ventola 0 2 1 4; trottola 0 0 0') },
];
// which parts one has, leg by leg
export const DOTE = [['sedile', 'asse', 'ruota'], ['ventola', 'ruotona', 'incudine'], ['razzo', 'molla', 'ala'], ['barile'], ['pallone', 'trottola'], []];
