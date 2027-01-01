// The Workshop of Cracks: clay on a wheel. A pot is a pile of rings; each keeps its own clay for ever, so whatever one takes in width comes back in height or in thickness.
import { clamp, mulberry32 } from '../engine/noise.js';
const PI = Math.PI, S = Math.sin, K = Math.cos, hyp = Math.hypot;
export const N = 44, FONDO = 3, GX = 128, GY = 48; // rings, rings of the floor, the paint grid
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// a profile through points [height, radius], smooth
const curva = (P) => (y) => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], t = clamp((y - p1[0]) / (p2[0] - p1[0]), 0, 1), h = p2[0] - p1[0], m1 = (p2[1] - p0[1]) / Math.max(1e-6, p2[0] - p0[0]) * h, m2 = (p3[1] - p1[1]) / Math.max(1e-6, p3[0] - p1[0]) * h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p1[1] + (b - 2 * a + t) * m1 + (3 * a - 2 * b) * p2[1] + (b - a) * m2; };

// the glazes: what they look like on the brush, and what fire makes of them
export const SMALTI = [
  { id: 'cobalto', nome: 'Cobalto', crudo: '#8ea2d6', cotto: '#1f4fc0' }, { id: 'rame', nome: 'Rame', crudo: '#8cc4b6', cotto: '#14a08c' }, { id: 'miele', nome: 'Miele', crudo: '#e6c880', cotto: '#e09a1c' },
  { id: 'papavero', nome: 'Papavero', crudo: '#e49484', cotto: '#d0301e' }, { id: 'latte', nome: 'Latte', crudo: '#f4ede2', cotto: '#fbf4e6' }, { id: 'notte', nome: 'Notte', crudo: '#646078', cotto: '#1c1a30' },
];
// what they come and ask for. F: the shape; t: how thick the wall should be; vuole: what the glaze must say
export const VASI = [
  { id: 'ciotola', detto: 'Miele, su un terzo almeno', nome: 'Una ciotola bassa', chi: 'Nocciola', F: [[0, 0.44], [0.1, 0.5], [0.3, 0.74], [0.5, 0.92]], t: 0.085, vuole: { colori: ['miele'], quanto: 0.3 } },
  { id: 'tazza', detto: 'Una riga cobalto, intera, vicino al bordo', nome: 'Una tazza per due mani', chi: 'Orla', F: [[0, 0.46], [0.12, 0.54], [0.4, 0.6], [0.7, 0.56], [0.84, 0.58]], t: 0.085, vuole: { riga: 'cobalto', da: 0.7, a: 1 } },
  { id: 'fiore', detto: 'Un tocco di papavero, e metà terra nuda', nome: 'Un vaso per un fiore solo', chi: 'Marta', F: [[0, 0.4], [0.18, 0.56], [0.42, 0.62], [0.72, 0.34], [0.96, 0.18], [1.18, 0.2], [1.3, 0.27]], t: 0.08, vuole: { nudo: 0.5, colori: ['papavero'], quanto: 0.04 } },
  { id: 'giara', detto: 'Verde rame, su quasi metà', nome: 'Una giara panciuta', chi: 'Bruno', F: [[0, 0.42], [0.2, 0.6], [0.6, 0.86], [0.95, 0.74], [1.18, 0.46], [1.3, 0.48], [1.4, 0.56]], t: 0.085, vuole: { colori: ['rame'], quanto: 0.45 } },
  { id: 'piatto', detto: 'Papavero e notte', nome: 'Un piatto che non balla', chi: 'Brando', F: [[0, 0.62], [0.08, 0.7], [0.2, 0.9], [0.3, 1.04]], t: 0.085, vuole: { colori: ['papavero', 'notte'], quanto: 0.15 } },
  { id: 'pancia', detto: 'Tutti e sei i colori', nome: 'Un vaso con la pancia in alto', chi: 'Pia', F: [[0, 0.3], [0.12, 0.34], [0.45, 0.42], [0.8, 0.68], [1.05, 0.78], [1.28, 0.58], [1.38, 0.38], [1.48, 0.42]], t: 0.08, vuole: { tutti: 0.02 } },
  { id: 'vento', detto: 'Quattro righe intere, una diversa dall\'altra', crepa: 1, nome: 'Una bottiglia per il vento', chi: 'Nadira', F: [[0, 0.36], [0.2, 0.42], [0.55, 0.36], [0.8, 0.22], [1.05, 0.3], [1.3, 0.4], [1.52, 0.24], [1.72, 0.17], [1.84, 0.24]], t: 0.078, vuole: { righe: 4 } },
  { id: 'pezzo', nome: 'Il pezzo che manca', chi: 'Mastro Coccio', F: null, clay: 0.36, t: 0.085, vuole: {} },
  { id: 'libera', nome: 'Quello che vuoi', chi: 'nessuno', F: null, clay: 0.42, t: 0.085, vuole: {}, libera: true },
];
for (const v of VASI) if (v.F) { v.R = curva(v.F); v.H = v.F.at(-1)[0]; }

export class Creta {
  constructor(q, seme = 3) {
    this.q = q; this.rnd = mulberry32(seme); this.eventi = []; this.t = 0; this.gira = 0; this.vel = 7; this.acqua = 1; this.trema = 0; this.filo = 0; this.crolli = 0; this.tocco = 0; this.fase = 'forma'; let V = q.clay || 0; if (q.R) for (let i = 0; i < 120; i++) { const y = (i + 0.5) / 120 * q.H, r = q.R(y); V += i < 9 ? PI * r * r * q.H / 120 : 2 * PI * (r - q.t / 2) * q.t * q.H / 120; } this.V = V;
    // a lump, already opened with two thumbs
    this.m = new Float64Array(N); this.r = new Float64Array(N); this.h = new Float64Array(N); const R = Math.cbrt(V / (PI * 0.8)), H = V / (PI * R * R) * 1.18; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; this.r[i] = R * (1.06 - 0.34 * Math.pow(u, 3)); this.h[i] = H / N; const d = i < FONDO ? 0 : R * 0.42 * sm(0.05, 0.3, u); this.m[i] = PI * (this.r[i] ** 2 - d * d) * this.h[i]; } const f = V / this.m.reduce((a, b) => a + b); for (let i = 0; i < N; i++) this.h[i] *= f, this.m[i] *= f;
    this.colore = new Uint8Array(GX * GY); this.cambia = true; this.T = 20; this.cotto = 0; this.crepe = []; this.oro = 0; this.colmo = 0;
  }
  get H() { let y = 0; for (let i = 0; i < N; i++) y += this.h[i]; return y; }
  dentro(i) { return Math.sqrt(Math.max(0, this.r[i] ** 2 - this.m[i] / (PI * this.h[i]))); }
  parete(i) { return this.r[i] - this.dentro(i); }
  raggio(y) { let a = 0; for (let i = 0; i < N; i++) { const b = a + this.h[i]; if (y <= b || i === N - 1) { const c = (a + b) / 2, j = y < c ? Math.max(0, i - 1) : Math.min(N - 1, i + 1); if (j === i) return this.r[i]; const d = (this.h[i] + this.h[j]) / 2, t = clamp(Math.abs(y - c) / d, 0, 1); return this.r[i] + (this.r[j] - this.r[i]) * t; } a = b; } return 0; }
  // the hollow: how wide it is inside at that height, nothing where the floor is
  cavo(y) { let a = 0; for (let i = 0; i < N; i++) { a += this.h[i]; if (y <= a) return i < FONDO ? 0 : this.dentro(i); } return 0; }
  // ---------------------------------------------------------------- the hands. dove: height; su: how fast the hand climbs; come: 'fuori' pushes in, 'dentro' opens out
  mani(dove, su, come, dt, forza = 1, guida = false) {
    if (this.fase !== 'forma') return; const H = this.H, lu = 0.45 + 0.55 * sm(0, 0.35, this.acqua), s2 = 2 * 0.085 ** 2; let y = 0, tocca = 0; dove = clamp(dove, 0, H); this.acqua = Math.max(0, this.acqua - dt / 26); this.tocco = 1;
    for (let i = 0; i < N; i++) {
      const c = y + this.h[i] / 2; y += this.h[i]; const w = Math.exp(-((c - dove) ** 2) / s2); if (w < 0.01) continue; tocca += w; const r0 = this.r[i]; let fz = forza; if (guida && this.q.R) { const m = this.q.R(clamp(c / H, 0, 1) * this.q.H), e = come === 'fuori' ? r0 - m : m - r0; fz *= 0.05 + 0.95 * sm(-0.005, 0.05, e); }
      if (come === 'fuori') this.r[i] = Math.max(0.13, r0 - 0.5 * w * dt * lu * fz); else if (i >= FONDO) this.r[i] = Math.min(1.12, r0 + 0.5 * w * dt * lu * fz); else this.r[i] = Math.min(0.9, r0 + 0.18 * w * dt * lu * fz);
      // the clay that is squeezed goes up, the clay that is opened sinks a little
      const k = this.r[i] / r0; this.h[i] *= come === 'fuori' ? Math.pow(k, -0.55) : Math.pow(k, -0.55); if (i >= 1) this.h[i] *= 1 + clamp(su, -1.2, 1.2) * w * dt * 1.5 * lu; this.h[i] = clamp(this.h[i], 0.006, 0.09);
      const min = this.m[i] / (PI * (this.r[i] ** 2) * (i < FONDO ? 1 : 0.94)); if (this.h[i] < min) this.h[i] = min;
    } this.liscia(dt * 3.2, dove); return tocca;
  }
  liscia(k, dove) { const { r, h } = this, H = this.H; let y = 0; const a = r.slice(), b = h.slice(); for (let i = 0; i < N; i++) { const c = y + b[i] / 2; y += b[i]; const w = dove === undefined ? 1 : Math.exp(-((c - dove) ** 2) / 0.05), q = Math.min(0.45, k * w * 2.4), l = i ? a[i - 1] : a[i], m = i < N - 1 ? a[i + 1] : a[i]; r[i] += ((l + m) / 2 - a[i]) * q; if (i) { const l2 = b[i - 1], m2 = i < N - 1 ? b[i + 1] : b[i]; h[i] += ((l2 + m2) / 2 - b[i]) * Math.min(0.3, q * 0.5); } } void H; }
  bagna() { if (this.acqua > 0.85) return false; this.acqua = 1; this.eventi.push({ e: 'bagna' }); return true; }
  // the whole height, up or down, with both hands
  tira(v, dt) { if (this.fase !== 'forma') return; for (let i = 1; i < N; i++) { this.h[i] = clamp(this.h[i] * (1 + v * dt * 0.35), 0.006, 0.09); const min = this.m[i] / (PI * this.r[i] ** 2 * 0.94); if (this.h[i] < min) this.h[i] = min; } this.tocco = 1; this.acqua = Math.max(0, this.acqua - dt / 40); }
  passo(dt) {
    this.t += dt; this.gira += this.vel * dt; this.tocco = Math.max(0, this.tocco - dt * 4);
    if (this.fase === 'forma') { // where it is thin it trembles, and if one insists it gives way
      let m = 9, k = -1; for (let i = FONDO + 1; i < N; i++) { const p = this.parete(i) * (1 + Math.min(1, (N - i) / N) * -0.12); if (p < m) { m = p; k = i; } } const th = 0.034, u = clamp((th - m) / th, 0, 1); this.sottile = m; this.filo = clamp(this.filo + (u > 0 && this.tocco > 0.2 ? dt * (0.35 + u * 1.6) : -dt * 0.5), 0, 1); this.trema += ((u > 0 ? 0.25 + this.filo * 0.75 : (1 - sm(0, 0.12, this.acqua)) * 0.25 * this.tocco) - this.trema) * Math.min(1, dt * 5); if (this.filo >= 1) this.cede(k);
      // too leaning, too wide: gravity has its say
      for (let i = 1; i < N; i++) { const d = this.r[i] - this.r[i - 1], l = this.h[i] * 3.4; if (d > l) this.r[i] = this.r[i - 1] + l; else if (-d > l) this.r[i] = this.r[i - 1] - l; }
    }
    if (this.fase === 'forno') this.scalda(dt);
  }
  cede(k) { this.crolli++; this.filo = 0; this.trema = 0.6; for (let i = FONDO; i < N; i++) { const w = i >= k - 5 ? 1 : 0.35; this.h[i] *= 1 - 0.45 * w; this.r[i] = this.r[i] * (1 + 0.1 * w); const min = this.m[i] / (PI * this.r[i] ** 2 * 0.9); if (this.h[i] < min) this.h[i] = min; } this.liscia(0.4); this.liscia(0.4); this.eventi.push({ e: 'cede' }); }
  // how close it is to what was asked: one minus the clay that is out of place
  get somiglia() { const q = this.q; if (!q.R) return 1; const M = Math.max(this.H, q.H), n = 90; let e = 0, t = 0; const H = this.H; for (let i = 0; i < n; i++) { const y = (i + 0.5) / n * M, a = y < H ? this.raggio(y) : 0, b = y < q.H ? q.R(y) : 0; e += Math.abs(a - b); t += b; } return clamp(1 - e / t, 0, 1); }
  // ---------------------------------------------------------------- the brush: u round the pot, v along the height (0 the foot, 1 the lip)
  dipingi(u, v, c, largo = 1) { if (this.fase !== 'smalto') return 0; const R = Math.max(0.15, this.raggio(v * this.H)), rx = 0.055 * largo / (2 * PI * R) * GX, ry = 0.05 * largo / this.H * GY; let n = 0; const x0 = u * GX, y0 = v * GY; for (let j = Math.floor(y0 - ry); j <= y0 + ry; j++) { if (j < 0 || j >= GY) continue; for (let i = Math.floor(x0 - rx); i <= x0 + rx; i++) { if (((i + 0.5 - x0) / rx) ** 2 + ((j + 0.5 - y0) / ry) ** 2 > 1) continue; const k = j * GX + ((i % GX) + GX) % GX; if (this.colore[k] !== c) { this.colore[k] = c; n++; } } } if (n) this.cambia = true; return n; }
  // what is asked of the glaze, said by counting
  get smalto() { const q = this.q.vuole || {}, C = this.colore, n = GX * GY, k = new Array(7).fill(0); for (const c of C) k[c]++; const idx = (id) => SMALTI.findIndex((s) => s.id === id) + 1, f = (i) => k[i] / n; if (q.nudo && f(0) < q.nudo) return false; if (q.colori && !q.colori.every((c) => f(idx(c)) >= (q.quanto || 0.1))) return false; if (q.tutti) for (let i = 1; i <= SMALTI.length; i++) if (f(i) < q.tutti) return false; if (q.riga) { const c = idx(q.riga); let ok = false; for (let j = Math.floor(q.da * GY); j < q.a * GY; j++) { let m = 0; for (let i = 0; i < GX; i++) if (C[j * GX + i] === c) m++; if (m > GX * 0.9) ok = true; } if (!ok) return false; } if (q.righe) { let r = 0, prima = -1; for (let j = 0; j < GY; j++) { const m = new Array(7).fill(0); for (let i = 0; i < GX; i++) m[C[j * GX + i]]++; const c = m.indexOf(Math.max(...m)), v = m[c] > GX * 0.85 ? c : 0; if (v && v !== prima) r++; prima = v; } if (r < q.righe) return false; } return true; }
  // ---------------------------------------------------------------- the fire
  inforna() { this.fase = 'forno'; this.T = 20; this.cotto = 0; this.fiato = 0; this.colmo = 0; } soffia(dt) { if (this.fase === 'forno') this.fiato = Math.min(1, (this.fiato || 0) + dt * 2.6); }
  scalda(dt) { this.fiato = Math.max(0, this.fiato - dt * 0.9); this.T += (20 + 1480 * Math.pow(this.fiato, 0.8) - this.T) * dt * (this.fiato > 0.05 ? 0.42 : 0.2); if (this.T > 1040 && this.T < 1220) { this.cotto = Math.min(1, this.cotto + dt / 5); if (this.q.crepa && !this.crepe.length && this.cotto > 0.55) this.crepa(); } if (this.T > 1220) { this.colmo += dt * (this.T - 1220) / 100; if (this.colmo > 0.8 && this.crepe.length < 3) { this.colmo = 0; this.crepa(); } } this.colmoT = Math.max(this.colmoT || 0, this.T); if (this.cotto >= 1 && this.fase === 'forno') { this.fase = 'cotto'; this.eventi.push({ e: 'cotto' }); } }
  // a crack: a broken line that climbs, and forks once
  crepa() { const p = [], r = this.rnd; let u = r(), v = r() < 0.5 ? 0 : 1; const d = v ? -1 : 1, n = 7 + Math.floor(r() * 5); for (let i = 0; i <= n; i++) { p.push([u, clamp(v, 0, 1)]); u += (r() - 0.5) * 0.09; v += d * (0.06 + r() * 0.07); } const k = 2 + Math.floor(r() * (n - 4)), l = [p[k]]; let [a, b] = p[k]; const s = r() < 0.5 ? -1 : 1; for (let i = 0; i < 4; i++) { a += s * (0.03 + r() * 0.04); b = clamp(b + (r() - 0.3) * 0.08 * d, 0, 1); l.push([a, b]); } this.crepe.push(p, l); this.oro = null; this.eventi.push({ e: 'crepa' }); }
  // gold: a grain for every short piece of the crack; the brush lays them one at a time
  grani() { if (this.oro) return this.oro; const G = this.oro = []; for (const l of this.crepe) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], n = Math.max(1, Math.round(hyp((c - a) * 4, (d - b) * 1.6) / 0.07)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; G.push({ u: a + (c - a) * t, v: b + (d - b) * t, a: [a + (c - a) * k / n, b + (d - b) * k / n], b: [a + (c - a) * (k + 1) / n, b + (d - b) * (k + 1) / n], si: 0 }); } } return G; }
  indora(u, v, largo = 1) { let n = 0; const H = this.H, R = this.raggio(v * H); for (const g of this.grani()) { if (g.si) continue; let d = g.u - u; d -= Math.round(d); if (hyp(d * 2 * PI * R, (g.v - v) * H) < 0.13 * largo) { g.si = 1; n++; } } return n; }
  get dorato() { const G = this.grani(); return G.length ? G.filter((g) => g.si).length / G.length : 1; }
  // ---------------------------------------------------------------- a pot in a few letters
  scrivi() { const n = 22, H = this.H, a = []; for (let i = 0; i < n; i++) a.push(Math.round(this.raggio((i + 0.5) / n * H) * 100)); let c = '', p = -1, k = 0; const m = () => { if (k) c += String.fromCharCode(65 + p) + (k > 1 ? k.toString(36) : ''); }; for (let j = 0; j < GY; j += 2) for (let i = 0; i < GX; i += 2) { const v = this.colore[j * GX + i]; if (v === p) k++; else { m(); p = v; k = 1; } } m(); return { h: +H.toFixed(2), r: a, c, o: this.crepe.map((l) => l.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)])) }; }
  static leggi(d) { const c = new Uint8Array(GX * GY), re = /([A-G])([0-9a-z]*)/g; let m, k = 0; const w = GX / 2; while ((m = re.exec(d.c))) { const n = m[2] ? parseInt(m[2], 36) : 1, v = m[1].charCodeAt(0) - 65; for (let i = 0; i < n; i++, k++) { const x = (k % w) * 2, y = Math.floor(k / w) * 2; if (y >= GY) break; c[y * GX + x] = c[y * GX + x + 1] = c[(y + 1) * GX + x] = c[(y + 1) * GX + x + 1] = v; } } return { H: d.h, r: d.r.map((v) => v / 100), colore: c, crepe: d.o || [] }; }
  // ---------------------------------------------------------------- the leap: a pot in pieces. Every piece is a patch of the wall, by the nearest of a few points
  cocci(n = 13) { const r = this.rnd, H = this.H, P = []; for (let i = 0; i < n; i++) { let b = null, m = -1; for (let k = 0; k < 12; k++) { const u = r(), v = r(), R = this.raggio(v * H); let d = 9; for (const q of P) { let e = q[0] - u; e -= Math.round(e); d = Math.min(d, hyp(e * 2 * PI * R, (q[1] - v) * H)); } if (d > m) { m = d; b = [u, v]; } } P.push(b); } return P; }
  get stelle() { return 1 | (this.somiglia >= 0.9 ? 2 : 0) | (this.smalto ? 4 : 0); }
}

// a potter with patience: looks at the shape, puts a hand where it is wrong. It proves that every request can be met
export class Vasaio {
  constructor(C) { this.C = C; this.y = 0.2; this.d = 1; this.t = 0; }
  passo(dt) { const C = this.C, q = C.q; if (!q.R) return true; const H = C.H, dh = q.H - H; if (C.acqua < 0.25) C.bagna(); this.t += dt; if (Math.abs(dh) > 0.008) C.tira(clamp(dh * 6, -1, 1), dt); // follow the worst error with a hand that moves, not jumps
    let m = 0, k = 0; for (let i = 0; i < 40; i++) { const u = (i + 0.5) / 40, a = C.raggio(u * H), b = q.R(u * q.H), e = Math.abs(a - b) * (1 - Math.abs(u - this.y / H) * 0.4); if (e > m) { m = e; k = u; } } const v = clamp(k * H - this.y, -1.6 * dt, 1.6 * dt); this.y += v; const e = C.raggio(this.y) - q.R(clamp(this.y / H, 0, 1) * q.H); if (Math.abs(e) > 0.006) C.mani(this.y, 0, e > 0 ? 'fuori' : 'dentro', dt, clamp(Math.abs(e) * 14, 0.15, 1)); return C.somiglia > 0.95; }
}
