// The Flock of Clouds: sheep that weigh nothing, a dog they mind, a child they mind a little less.
// Sheep run from what frightens them, and when frightened they keep close: everything else comes from this (after Strombom and others, 2014).
import { mulberry32, clamp, smoothstep, Simplex2 } from '../engine/noise.js';
const hyp = Math.hypot, S = Math.sin, K = Math.cos, PI = Math.PI;
export const R0 = 0.42; // half a sheep

// ---------------------------------------------------------------- the pastures
// piano: what is solid ground, as a sum of ['r', x, z, half width, half depth, roundness], ['c', x, z, r] and ['s', ax, az, bx, bz, half width]
// recinti: pens [x, z, half width, half depth, open side 'o' 'e' 'n' 's', colour]; siepi: fences; sassi: rocks; campi: thirsty fields
export const PASCOLI = [
  { id: 'primo', nome: 'Il primo prato', piano: [['r', 0, 0, 13, 8, 4]], nasce: [-7.5, 1.5, 2.4], bianche: 7, nere: 0, arin: [-3, 5], cane: [-9.8, -3.5],
    recinti: [[9.4, -1.0, 2.0, 2.0, 'o']], siepi: [[5.4, -5.2, 7.4, -3.0], [5.4, 3.2, 7.4, 1.0]], sassi: [[-1.5, -3.8, 1.0], [1.8, 4.8, 0.8]], par: 50, via: [[4.5, -1], [9.4, -1]] },
  { id: 'ponte', nome: 'Il ponte', piano: [['r', -8.5, 0, 6.2, 7.6, 3.5], ['s', -4, 1.5, 5, -1.5, 1.45], ['r', 9, -0.5, 5.4, 7.2, 3.5]], nasce: [-10.5, -2.5, 2.4], bianche: 9, nere: 0, arin: [-7, 5], cane: [-13, -4.5],
    recinti: [[11.0, 3.0, 2.1, 2.1, 'o']], siepi: [[-4.0, 5.4, -2.7, 3.0], [-4.0, -4.6, -2.7, -0.6], [8.9, 5.1, 8.7, 6.9], [13.1, 0.9, 14.7, 0.4]], sassi: [[-9.5, 3.8, 0.9], [7.6, -3.6, 1.1], [7.2, 5.0, 0.7]], par: 80, via: [[-5.6, 1.7], [0.5, 0], [5.6, -1.6], [8.0, 3.0], [11, 3.0]] },
  { id: 'nere', nome: 'Le pecore nere', piano: [['r', 0, 0, 14, 8.4, 4]], nasce: [-10, 0, 2.6], bianche: 7, nere: 5, arin: [3.2, 3.6], cane: [-12.6, -3],
    siepi: [[-6.6, -8.6, -5.4, -5.4], [-6.6, 8.6, -5.4, 5.4], [-5.4, -5.4, -0.6, -1.15], [-0.6, -1.15, 3.6, -0.95], [-5.4, 5.4, -0.6, 1.15], [-0.6, 1.15, 3.6, 0.95], [6.4, 0, 9.2, 0]], bilico: { x: 6.2, z: 0, l: 2.75, a: [PI - 0.3, PI + 0.3] },
    recinti: [[11.0, -3.1, 2.1, 2.1, 'o', 'n'], [11.0, 3.1, 2.1, 2.1, 'o', 'b']], sassi: [[-7.2, 5.4, 0.8], [2.4, -5.0, 1.0], [2.0, 5.6, 0.8]], par: 110, via: [[-2.4, 0], [2.6, 0]], viaN: [[-2.4, 0], [2.6, 0], [5.4, -1.5], [7.6, -3.0], [11, -3.1]], viaB: [[-2.4, 0], [2.6, 0], [5.4, 1.5], [7.6, 3.0], [11, 3.1]] },
  { id: 'campi', nome: 'I campi assetati', piano: [['r', -1, 0, 14.4, 8.6, 4.5]], nasce: [-10, -3, 2.6], bianche: 12, nere: 0, arin: [-6, 3], cane: [-13, -5],
    campi: [[-4.2, 4.0, 1.9], [1.2, -4.2, 1.9], [8.6, 2.2, 1.9]], recinti: [], siepi: [[-2.0, -1.8, -2.0, 1.8], [4.6, -1.6, 4.6, 3.6]], sassi: [[-7.4, 1.4, 0.9], [5.6, -5.4, 0.9]], par: 120, via: [[-4.2, 4.0], [1.2, -4.2], [8.6, 2.2]] },
  { id: 'cresta', nome: 'La cresta del vento', piano: [['r', -11, 1, 4, 5.6, 3], ['s', -8, 1.5, -2, -2.4, 2.1], ['s', -2, -2.4, 4.5, 1.6, 2.1], ['r', 9.2, 0.4, 5.2, 6.2, 3.2]], nasce: [-12, 2, 2.0], bianche: 9, nere: 0, arin: [-10, 5], cane: [-13.6, -1.6],
    vento: { x: 0.1, z: 1, f: 3.0, ogni: 9, dura: 3.2, da: -7.5, a: 6 }, siepi: [[-6.3, 2.3, -3.6, 0.6], [-1.2, 0.3, 1.2, 1.9], [13.6, 0, 14.6, 0.5], [9.6, -4, 9.4, -6.0]], recinti: [[11.6, -2.0, 2.0, 2.0, 'o']], sassi: [[-2.2, -3.9, 0.7], [8.0, 3.8, 1.0]], par: 100, via: [[-7.4, 1.0], [-2, -2.2], [4.4, 1.2], [7.6, -2.0], [11.6, -2.0]] },
  { id: 'lupo', nome: 'Il lupo di nebbia', piano: [['r', 0, 0, 14, 8.8, 5]], nasce: [-7, 0, 4.6], bianche: 13, nere: 0, arin: [-1, 5.6], cane: [-12.6, 3], lupo: [2, -6.5],
    recinti: [[10.6, 3.2, 2.2, 2.2, 'o']], siepi: [[-3.0, -4.6, 0.6, -3.4], [4.6, 5.8, 6.2, 3.8], [4.8, -2.4, 7.6, -0.8], [12.8, 1.0, 14.2, 0.5], [9.6, 5.4, 9.4, 8.9]], sassi: [[-3.4, 4.2, 1.1], [2.2, 1.4, 1.2], [-9.6, -5.0, 0.9]], par: 90, via: [[2.4, -1.4], [5.0, 1.4], [7.2, 3.2], [10.6, 3.2]] },
  { id: 'salto', nome: 'Il Trampolino', piano: [['r', -6.5, 0, 9.4, 8.8, 5], ['s', 1, 0, 11.4, 0, 2.3]], nasce: [-9, 0, 4.4], bianche: 34, nere: 6, arin: [-3, 6], cane: [-15, 0], amico: [-13, -6], salto: [12.2, 0, 2.6],
    recinti: [], siepi: [[-0.6, -5.4, 2.4, -2.4], [-0.6, 5.4, 2.4, 2.4]], sassi: [[-5.4, -6.2, 0.9], [-4.4, 6.6, 0.8]], par: 130, via: [[1.0, 0], [7, 0], [13.6, 0]] },
  { id: 'conta', nome: 'Contare le pecore', piano: [['r', 0, 0, 11.6, 8.2, 5]], nasce: [-5, 2, 2.4], bianche: 8, nere: 1, arin: [2.6, 0], cane: [-9, 0], ostacoli: [[0, -7.9, 0, -0.9], [0, 0.9, 0, 7.9]], recinti: [], siepi: [[-1.6, 0, 1.6, 0]], sassi: [], par: 0, libera: 60, via: [] },
];

const capo = (ax, az, bx, bz, x, z) => { const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); return [ax + ex * t, az + ez * t, t]; };
export class Gregge {
  constructor(q, seme = 7) {
    this.q = q; this.rnd = mulberry32(seme + q.id.length * 13); this.sx = new Simplex2(seme); this.t = 0; this.eventi = []; this.perse = 0; this.tuoni = 0; this.abbai = 0; this.salti = 0; this.fatto = false; this.raf = 0; this.contate = 0; this.voglia = 0;
    this.arin = { x: q.arin[0], z: q.arin[1], vx: 0, vz: 0 }; this.cane = { x: q.cane[0], z: q.cane[1], vx: 0, vz: 0, tx: q.cane[0], tz: q.cane[1], giu: false, a: 0, salto: 0, abb: 0 }; this.lupo = q.lupo ? { x: q.lupo[0], z: q.lupo[1], vx: 0, vz: 0, fuga: 0, a: 0, colpi: 0, st: 'gira' } : null; this.amico = q.amico ? { x: q.amico[0], z: q.amico[1], vx: 0, vz: 0, a: 0 } : null;
    this.bil = q.bilico ? { ...q.bilico, k: 0, an: q.bilico.a[0] } : null; this.campi = (q.campi || []).map(([x, z, r]) => ({ x, z, r, su: 0, piove: 0, fatto: false }));
    this.recinti = q.recinti.map(([x, z, hx, hz, lato, c]) => ({ x, z, hx, hz, lato, c, n: 0, por: lato === 'o' ? [x - hx, z] : lato === 'e' ? [x + hx, z] : lato === 'n' ? [x, z - hz] : [x, z + hz] })); this.muri = q.siepi.map((s) => [...s]); for (const r of this.recinti) { const { x, z, hx, hz, lato } = r, a = x - hx, b = x + hx, c = z - hz, d = z + hz; if (lato !== 'n') this.muri.push([a, c, b, c, 1]); if (lato !== 's') this.muri.push([a, d, b, d, 1]); if (lato !== 'o') this.muri.push([a, c, a, d, 1]); if (lato !== 'e') this.muri.push([b, c, b, d, 1]); const g = 0.8; if (lato === 'o' || lato === 'e') { const w = lato === 'o' ? a : b; this.muri.push([w, c, w, z - g, 1], [w, z + g, w, d, 1]); } else { const w = lato === 'n' ? c : d; this.muri.push([a, w, x - g, w, 1], [x + g, w, b, w, 1]); } }
    this.pecore = []; const n = q.bianche + q.nere; for (let i = 0; i < n; i++) { let x, z, k = 0; do { const a = this.rnd() * PI * 2, r = Math.sqrt(this.rnd()) * q.nasce[2]; x = q.nasce[0] + K(a) * r; z = q.nasce[1] + S(a) * r; } while (k++ < 60 && (this.pecore.some((p) => hyp(p.x - x, p.z - z) < 0.8) || this.dentro(x, z) < 0.6 || this.muro(x, z, 0.5))); this.pecore.push(this.nuova(x, z, i, i % 5 === 2 && this.pecore.filter((p) => p.nera).length < q.nere)); }
    let m = this.pecore.filter((p) => p.nera).length; for (const p of this.pecore) if (m < q.nere && !p.nera) { p.nera = true; m++; } this.tot = n;
  }
  nuova(x, z, i, nera) { return { i, x, z, vx: 0, vz: 0, a: this.rnd() * 6.28, nera, paura: 0, casa: -1, volo: 0, y: 0, da: null, per: null, via: false, bruca: this.rnd() * 4, sal: 0, g: 0.85 + this.rnd() * 0.3, sb: 0 }; }
  // how far inside the meadow: below zero there is only air
  dentro(x, z) { let m = -99; for (const p of this.q.piano) { let d; if (p[0] === 'r') { const a = Math.abs(x - p[1]) - p[3] + p[5], b = Math.abs(z - p[2]) - p[4] + p[5]; d = p[5] - hyp(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0); } else if (p[0] === 'c') d = p[3] - hyp(x - p[1], z - p[2]); else { const [u, v] = capo(p[1], p[2], p[3], p[4], x, z); d = p[5] - hyp(x - u, z - v); } m = Math.max(m, d); } return m; }
  bordo(x, z) { const e = 0.05, a = this.dentro(x + e, z) - this.dentro(x - e, z), b = this.dentro(x, z + e) - this.dentro(x, z - e), l = hyp(a, b) || 1; return [a / l, b / l]; }
  bilico() { const b = this.bil; return b ? [b.x, b.z, b.x + K(b.an) * b.l, b.z + S(b.an) * b.l] : null; }
  muro(x, z, r) { for (const m of this.muri) { const [u, v] = capo(m[0], m[1], m[2], m[3], x, z); if (hyp(x - u, z - v) < r) return true; } return this.q.sassi.some((s) => hyp(x - s[0], z - s[1]) < s[2] + r); }
  sposta(o, r, salta) { // out of fences and rocks
    if (!salta) { const f = (m) => { const [u, v] = capo(m[0], m[1], m[2], m[3], o.x, o.z), dx = o.x - u, dz = o.z - v, l = hyp(dx, dz); if (l < r && l > 1e-5) { const k = (r - l) / l; o.x += dx * k; o.z += dz * k; const n = (o.vx * dx + o.vz * dz) / (l * l); if (n < 0) { o.vx -= dx * n; o.vz -= dz * n; } } }; for (const m of this.muri) f(m); if (this.bil) f(this.bilico()); }
    for (const s of this.q.sassi) { const dx = o.x - s[0], dz = o.z - s[1], l = hyp(dx, dz) || 1e-4, R = s[2] + r; if (l < R) { o.x = s[0] + dx / l * R; o.z = s[1] + dz / l * R; const n = (o.vx * dx + o.vz * dz) / (l * l); if (n < 0) { o.vx -= dx * n; o.vz -= dz * n; } } }
  }
  resta(o, m) { const d = this.dentro(o.x, o.z); if (d < m) { const [a, b] = this.bordo(o.x, o.z); o.x += a * (m - d); o.z += b * (m - d); } }
  centro() { let x = 0, z = 0, n = 0; for (const p of this.pecore) if (this.libera(p)) { x += p.x; z += p.z; n++; } return n ? [x / n, z / n, n] : [this.arin.x, this.arin.z, 0]; }
  libera(p) { return p.casa < 0 && !p.volo && !p.via; }
  get dentroN() { return this.pecore.filter((p) => p.casa >= 0 || p.via).length; }
  // ---------------------------------------------------------------- what one can do
  abbaia() { const c = this.cane; if (c.abb > 0) return false; c.abb = 1.1; this.abbai++; this.eventi.push({ e: 'abbaia', x: c.x, z: c.z }); for (const p of this.pecore) { if (!this.libera(p)) continue; const dx = p.x - c.x, dz = p.z - c.z, l = hyp(dx, dz) || 1; if (l < 6) { const f = (1 - l / 6); p.vx += dx / l * f * 4.5; p.vz += dz / l * f * 4.5; p.paura = Math.min(1.6, p.paura + f * 1.1); if (p.nera && l < 3.4) this.tuono(p); } } if (this.lupo && hyp(this.lupo.x - c.x, this.lupo.z - c.z) < 5.5 && this.lupo.st !== 'siede') { this.lupo.fuga = 5; this.lupo.colpi++; this.eventi.push({ e: 'lupofugge', x: this.lupo.x, z: this.lupo.z }); } return true; }
  // a black sheep that takes fright goes off like a small storm
  tuono(p) { if (p.sb > 0) return; p.sb = 4; this.tuoni++; this.eventi.push({ e: 'tuono', x: p.x, z: p.z }); for (const o of this.pecore) { if (o === p || !this.libera(o)) continue; const dx = o.x - p.x, dz = o.z - p.z, l = hyp(dx, dz) || 1; if (l < 3.6) { const f = 1 - l / 3.6; o.vx += dx / l * f * 6; o.vz += dz / l * f * 6; o.paura = Math.min(1.6, o.paura + f); } } }
  gira() { if (!this.bil) return false; this.bil.k ^= 1; this.eventi.push({ e: 'bilico' }); return true; }
  vola(p, x, z, da) { p.volo = 0.001; p.da = [p.x, p.z]; p.per = [x, z]; p.vx = p.vz = 0; p.dura = da === 'cielo' ? 3.4 : 1.5; p.cielo = da === 'cielo'; p.casa = -1; }
  // ---------------------------------------------------------------- one sixtieth of a second
  passo(dt = 1 / 60, vai = [0, 0]) {
    const { q, arin: A, cane: D, pecore: P } = this; this.t += dt; if (D.abb > 0) D.abb -= dt; if (this.voglia > 0) this.voglia -= dt * 0.22;
    { const l = hyp(vai[0], vai[1]), v = 4.0; const tx = l > 0.05 ? vai[0] / Math.max(1, l) * v : 0, tz = l > 0.05 ? vai[1] / Math.max(1, l) * v : 0, k = 1 - Math.exp(-dt * 11); A.vx += (tx - A.vx) * k; A.vz += (tz - A.vz) * k; A.x += A.vx * dt; A.z += A.vz * dt; this.sposta(A, 0.34); this.resta(A, 0.35); }
    this.corre(D, D.tx, D.tz, D.giu ? 0 : 7.2, dt); if (this.amico && this.centro()[2] < 7) this.corre(this.amico, 3, 4, 5, dt); else if (this.amico) { const [cx, cz, n] = this.centro(), dx = D.x - cx, dz = D.z - cz, l = hyp(dx, dz) || 1, g = q.via[0], ux = g[0] - cx, uz = g[1] - cz, ul = hyp(ux, uz) || 1, lato = (dx * uz - dz * ux) > 0 ? 1 : -1, r = 2.4 + Math.sqrt(n) * 0.55; this.corre(this.amico, cx - ux / ul * r * 0.75 + lato * -uz / ul * r * 0.85, cz - uz / ul * r * 0.75 + lato * ux / ul * r * 0.85, 5.4, dt); } if (this.lupo) this.passoLupo(dt);
    if (this.bil) { const b = this.bil, m = b.a[b.k]; b.an += clamp(m - b.an, -dt * 5, dt * 5); }
    let raf = 0; if (q.vento) { const w = q.vento, u = this.t % w.ogni; raf = u > w.ogni - w.dura ? S((u - w.ogni + w.dura) / w.dura * PI) : 0; if (u > w.ogni - w.dura - 1.1 && !this.avv) { this.avv = true; this.eventi.push({ e: 'raffica' }); } if (u < 1) this.avv = false; } this.raf = raf;
    const min = [[D.x, D.z, D.giu ? 1.5 : 4.4, D.giu ? 1.5 : 7.5, D], [A.x, A.z, 2.3, 4.6, A]]; if (this.amico) min.push([this.amico.x, this.amico.z, 4.0, 6.0]); if (this.lupo && this.lupo.st !== 'siede') min.push([this.lupo.x, this.lupo.z, 4.2, 7]);
    const [gx, gz] = this.centro();
    for (const p of P) {
      if (p.via) { p.volo += dt; continue; } if (p.sb > 0) p.sb -= dt; if (p.sal > 0) p.sal = Math.max(0, p.sal - dt * 1.7);
      if (p.volo) { p.volo += dt; const u = Math.min(1, p.volo / p.dura); if (p.cielo) { if (u < 0.35) { p.x = p.da[0]; p.z = p.da[1]; p.y = -u * u * 26; } else { const w = (u - 0.35) / 0.65; p.x = p.per[0]; p.z = p.per[1]; p.y = 7 * (1 - w) * (1 - w * 0.4); } } else { p.x = p.da[0] + (p.per[0] - p.da[0]) * u; p.z = p.da[1] + (p.per[1] - p.da[1]) * u; p.y = S(u * PI) * 2.6; } if (u >= 1) { p.volo = 0; p.y = 0; this.eventi.push({ e: 'posa', x: p.x, z: p.z }); } continue; }
      let fx = 0, fz = 0, spavento = 0; const casa = p.casa >= 0;
      if (!casa) for (const [x, z, r, f] of min) { const dx = p.x - x, dz = p.z - z, l = hyp(dx, dz) || 0.01; if (l < r) { const k = (1 - l / r); if (!q.salto || p.x < 7 || dx > 0) fx += dx / l * k * f; fz += dz / l * k * f; spavento = Math.max(spavento, k); } }
      p.paura += (Math.max(spavento, p.paura > 1 ? p.paura : spavento) - p.paura) * Math.min(1, dt * (spavento > p.paura ? 6 : 0.9)); if (p.paura > 1) p.paura -= dt * 0.7;
      // the others: not too near, not too far, and the same way
      let cx = 0, cz = 0, ax = 0, az = 0, n = 0, con = 0; for (const o of P) { if (o === p || o.volo || o.via || o.casa !== p.casa) continue; const dx = p.x - o.x, dz = p.z - o.z, l = hyp(dx, dz) || 0.01; if (l < 0.98) { const k = (0.98 - l) / 0.98; fx += dx / l * k * 15; fz += dz / l * k * 15; } if (l < 2 && !casa) con = Math.max(con, o.paura - 0.07 - l * 0.09); if (l < 5) { cx += o.x; cz += o.z; ax += o.vx; az += o.vz; n++; } }
      if (con > p.paura) p.paura += (con - p.paura) * Math.min(1, dt * 5); if (n) { cx = cx / n - p.x; cz = cz / n - p.z; const l = hyp(cx, cz) || 1, k = casa ? 0 : p.paura > 1.05 ? -1.4 : 0.35 + Math.min(1, p.paura * 2) * 2.2; if (l > 0.8) { fx += cx / l * k; fz += cz / l * k; } const m = casa ? 0 : 0.25 + Math.min(1, p.paura * 1.6) * 2.4; fx += (ax / n - p.vx) * m; fz += (az / n - p.vz) * m; } else if (!casa) { const dx = gx - p.x, dz = gz - p.z, l = hyp(dx, dz) || 1; if (l > 1) { fx += dx / l * 1.3; fz += dz / l * 1.3; } }
      // at rest they graze, a step here and a step there
      p.bruca -= dt; if (p.bruca < 0) { p.bruca = 2 + this.rnd() * 5; p.w = this.rnd() < 0.45 ? this.rnd() * 6.28 : null; } if (p.w != null && spavento < 0.05) { fx += K(p.w) * 0.9; fz += S(p.w) * 0.9; }
      if (casa) { const r = this.recinti[p.casa]; fx += (r.x - p.x) * 0.5; fz += (r.z - p.z) * 0.5; }
      // those already in the pen call the others
      if (!casa) for (const r of this.recinti) { const [u, w] = r.por, ox = Math.sign(u - r.x), oz = Math.sign(w - r.z), fuori = (p.x - u) * ox + (p.z - w) * oz, l = hyp(p.x - u, p.z - w); if (l < 3.6 && fuori > -0.9) { const m = r.n ? 1 : 0.45, tx = u - ox * 0.9 - p.x, tz = w - oz * 0.9 - p.z, t = hyp(tx, tz) || 1, lat = Math.abs(ox ? p.z - w : p.x - u); if (fuori < 0.7 && lat > 0.7) { fx += ox * 2.2 * m; fz += oz * 2.2 * m; } fx += tx / t * 2.6 * m; fz += tz / t * 2.6 * m; } }
      // the edge frightens, but the wind and a hard push can do more
      if (!casa) { const d = this.dentro(p.x, p.z); if (d < 1.3) { const [a, b] = this.bordo(p.x, p.z), k = (1.3 - d) * 9; if (!q.salto || p.x < 6) fx += a * k; fz += b * k; } }
      for (const m of this.muri) { const [u, v] = capo(m[0], m[1], m[2], m[3], p.x, p.z), dx = p.x - u, dz = p.z - v, l = hyp(dx, dz) || 0.01; if (l < 0.75 && !casa) { const k = (0.75 - l) * 4; fx += dx / l * k; fz += dz / l * k; } }
      // frightened and stuck for a while: she breaks out sideways, along whatever holds her
      if (!casa) { const fermo = p.paura > 0.2 && hyp(p.vx, p.vz) < 0.45; p.st = fermo ? (p.st || 0) + dt : Math.max(0, (p.st || 0) - dt * 0.6); if (p.st > 1.5 + (p.i % 4) * 0.3) { p.st = 0; let m = 1.4, ux = this.rnd() - 0.5, uz = this.rnd() - 0.5; for (const w of this.muri) { const [u, v] = capo(w[0], w[1], w[2], w[3], p.x, p.z), l = hyp(p.x - u, p.z - v); if (l < m) { m = l; ux = w[2] - w[0]; uz = w[3] - w[1]; } } const l = hyp(ux, uz) || 1, e = this.rnd() < 0.5 ? -1 : 1; p.sc = 0.9; p.sx = ux / l * e; p.sz = uz / l * e; } if (p.sc > 0) { p.sc -= dt; fx += p.sx * 9; fz += p.sz * 9; } }
      if (raf && p.x > q.vento.da && p.x < q.vento.a && !casa) { const w = q.vento; let r = 1; for (const m of q.siepi) { const [u, v] = capo(m[0], m[1], m[2], m[3], p.x, p.z); if (hyp(p.x - u, p.z - v) < 1.7 && (u - p.x) * w.x + (v - p.z) * w.z > 0) r = 0.15; } fx += w.x * w.f * raf * r * 2.2; fz += w.z * w.f * raf * r * 2.2; }
      if (q.salto && !casa) { if (p.x > 5) { fx += 2.6; fz -= p.z * 1.2; } if (this.voglia > 0 && p.x > -4) { fx += this.voglia * 3.2; fz -= p.z * 0.8 * this.voglia; p.paura = Math.max(p.paura, this.voglia * 0.6); } }
      const lim = casa ? 0.7 : 0.55 + Math.min(1, p.paura * 1.7) * 3.1 + raf * 0.8, at = spavento > 0.02 || p.paura > 0.2 ? 1.8 : 3.2; p.vx += (fx * p.g - p.vx * at) * dt; p.vz += (fz * p.g - p.vz * at) * dt; const v = hyp(p.vx, p.vz); if (v > lim) { p.vx *= lim / v; p.vz *= lim / v; } const x0 = p.x, z0 = p.z; p.x += p.vx * dt; p.z += p.vz * dt;
      // the hurdles of the last meadow
      for (const o of q.ostacoli || []) { if ((x0 - o[0]) * (p.x - o[0]) <= 0 && x0 !== p.x && p.z > Math.min(o[1], o[3]) && p.z < Math.max(o[1], o[3]) && p.sal <= 0.2) { p.sal = 1; this.contate++; this.eventi.push({ e: 'conta', x: p.x, z: p.z, n: this.contate, i: p.i }); } }
      this.sposta(p, R0 * 0.9); if (q.viaN && !casa && p.x > 6.2 && p.x < 8.9) { const m = (p.x - 6.2) * 0.74 + 0.3; if (Math.abs(p.z) < m) p.z = (p.z || (p.nera ? -1 : 1)) > 0 ? m : -m; } if (casa) { const r = this.recinti[p.casa]; p.x = clamp(p.x, r.x - r.hx + 0.45, r.x + r.hx - 0.45); p.z = clamp(p.z, r.z - r.hz + 0.45, r.z + r.hz - 0.45); }
      if (v > 0.12) { const m = Math.atan2(p.vx, p.vz) - p.a; p.a += Math.atan2(S(m), K(m)) * Math.min(1, dt * 7); }
      if (casa) { const r = this.recinti[p.casa]; if (r.c && (r.c === 'n') !== p.nera && (p.sb2 = (p.sb2 || 0) + dt) > 1.6) { p.sb2 = 0; r.n--; this.eventi.push({ e: 'sbagliata', x: p.x, z: p.z }); this.vola(p, q.nasce[0] + (this.rnd() - 0.5) * 2, q.nasce[1] + (this.rnd() - 0.5) * 2, 'salto'); } continue; }
      if (q.salto && p.x > q.salto[0] - 0.4 && Math.abs(p.z) < q.salto[2]) { p.via = true; p.volo = 0.001; this.salti++; this.voglia = Math.min(1, this.voglia + 0.4); this.eventi.push({ e: 'salta', x: p.x, z: p.z, i: p.i, n: this.salti }); continue; }
      if (this.dentro(p.x, p.z) < -0.12) { this.perse++; this.eventi.push({ e: 'cade', x: p.x, z: p.z }); this.vola(p, q.nasce[0] + (this.rnd() - 0.5) * 2, q.nasce[1] + (this.rnd() - 0.5) * 2, 'cielo'); continue; }
      this.recinti.forEach((r, i) => { if (p.casa < 0 && Math.abs(p.x - r.x) < r.hx - 0.42 && Math.abs(p.z - r.z) < r.hz - 0.42) { p.casa = i; p.paura = 0; r.n++; this.eventi.push({ e: 'dentro', x: p.x, z: p.z, n: this.dentroN, giusta: !r.c || (r.c === 'n') === p.nera }); } });
    }
    // where many of them stand close together, it rains
    for (const c of this.campi) { let n = 0; for (const p of P) if (this.libera(p) && hyp(p.x - c.x, p.z - c.z) < c.r + 0.35) n++; const m = clamp((n - 5) / 4, 0, 1); c.n = n; c.piove += (m - c.piove) * Math.min(1, dt * 2.2); if (!c.fatto) { c.su = clamp(c.su + c.piove * dt / 5.5, 0, 1); if (c.su >= 1) { c.fatto = true; this.eventi.push({ e: 'fiorito', x: c.x, z: c.z }); } } }
    if (!this.fatto && !q.libera) { const ok = this.campi.length ? this.campi.every((c) => c.fatto) : P.every((p) => (p.casa >= 0 && (!this.recinti[p.casa].c || (this.recinti[p.casa].c === 'n') === p.nera)) || p.via); if (ok) { this.fatto = true; this.eventi.push({ e: 'fatto' }); } }
    if (q.libera && !this.fatto && this.t >= q.libera) { this.fatto = true; this.eventi.push({ e: 'tempo' }); }
  }
  // the dog goes round the flock, never through it, and hops over any fence
  corre(D, tx, tz, vm, dt) {
    let dx = tx - D.x, dz = tz - D.z; const l = hyp(dx, dz); let ux = l > 0.01 ? dx / l : 0, uz = l > 0.01 ? dz / l : 0; if (l > 0.6) { for (const p of this.pecore) { if (!this.libera(p)) continue; const ex = p.x - D.x, ez = p.z - D.z, e = hyp(ex, ez) || 0.01; if (e < 2.4 && ex * ux + ez * uz > 0 && e < l) { const k = (1 - e / 2.4) * 1.5, s = ux * ez - uz * ex > 0 ? 1 : -1; ux += uz * s * k * 0.6; uz += -ux * s * k * 0.6; } } const m = hyp(ux, uz) || 1; ux /= m; uz /= m; }
    const v = vm * Math.min(1, l / 1.4), k = 1 - Math.exp(-dt * 6); D.vx += (ux * v - D.vx) * k; D.vz += (uz * v - D.vz) * k; const x0 = D.x, z0 = D.z; D.x += D.vx * dt; D.z += D.vz * dt; for (const m of this.muri) { const a = (m[2] - m[0]) * (z0 - m[1]) - (m[3] - m[1]) * (x0 - m[0]), b = (m[2] - m[0]) * (D.z - m[1]) - (m[3] - m[1]) * (D.x - m[0]); if (a * b < 0 && capo(m[0], m[1], m[2], m[3], D.x, D.z)[2] % 1 > 0) D.salto = 1; } if (D.salto > 0) D.salto = Math.max(0, D.salto - dt * 2.2); this.sposta(D, 0.4, true); this.resta(D, 0.3); if (hyp(D.vx, D.vz) > 0.3) { const m = Math.atan2(D.vx, D.vz) - D.a; D.a += Math.atan2(S(m), K(m)) * Math.min(1, dt * 10); }
  }
  // the wolf of fog circles, comes near, and is afraid of a bark; after the third he sits down, and one understands
  passoLupo(dt) { const L = this.lupo, D = this.cane, [cx, cz, n] = this.centro(); if (L.st === 'siede') { L.vx = L.vz = 0; return; } if (L.colpi >= 3 || !n) { L.st = 'siede'; this.eventi.push({ e: 'siede', x: L.x, z: L.z }); return; } let tx = cx, tz = cz, v = 1.75; const d = hyp(L.x - D.x, L.z - D.z); if (L.fuga > 0 || d < 2.2) { L.fuga -= dt; const l = d || 1; tx = L.x + (L.x - D.x) / l * 5; tz = L.z + (L.z - D.z) / l * 5; v = 4.6; } else { const a = Math.atan2(L.z - cz, L.x - cx) + 0.5, r = 3.0 + 2.2 * (0.5 + 0.5 * S(this.t * 0.35)); tx = cx + K(a) * r; tz = cz + S(a) * r; } this.corre(L, tx, tz, v, dt); }
  get stelle() { return !this.fatto ? 0 : 1 | (this.perse === 0 && this.tuoni === 0 ? 2 : 0) | (this.t <= this.q.par ? 4 : 0); }
}

// a dog that knows its trade: gathers the farthest, then drives from behind. It proves that every pasture can be done
export class Mestiere {
  constructor(G) { this.G = G; this.t = 0; this.pr = 0; }
  vede(ax, az, bx, bz) { const G = this.G, l = hyp(bx - ax, bz - az), n = Math.ceil(l / 0.3); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (G.dentro(x, z) < 0.35 || (l * (1 - i / n) > 0.3 && G.muro(x, z, 0.36))) return false; } return true; }
  meta(x, z, p) { const G = this.G, q = G.q; if (G.campi.length) { const c = G.campi.find((e) => !e.fatto); return c ? [c.x, c.z] : [x, z]; } const V = (p && (p.nera ? q.viaN : q.viaB)) || q.via; for (let i = V.length - 1; i >= 0; i--) if (this.vede(x, z, V[i][0], V[i][1])) return V[i]; let b = V[0], m = 99; for (const v of V) { const d = hyp(v[0] - x, v[1] - z); if (d < m && d > 0.7) { m = d; b = v; } } return b; }
  passo(dt) {
    const G = this.G, q = G.q, D = G.cane, vai = [0, 0]; D.giu = false; this.t -= dt; let L = G.pecore.filter((p) => G.libera(p)); if (!L.length) return vai;
    if (G.bil) { const X = L.filter((o) => o.x > 0.5 && o.x < 5 && Math.abs(o.z) < 1.4).sort((a, b) => b.x - a.x)[0]; if (X && G.bil.k !== (X.nera ? 0 : 1)) G.gira(); }
    let cx = 0, cz = 0; for (const p of L) { cx += p.x; cz += p.z; } const n = L.length; cx /= n; cz /= n; const r = 0.62 * Math.sqrt(n) + 0.3;
    if (G.lupo && G.lupo.st !== 'siede' && G.lupo.fuga <= 0 && hyp(G.lupo.x - cx, G.lupo.z - cz) < 6.5) { D.tx = G.lupo.x; D.tz = G.lupo.z; if (hyp(D.x - G.lupo.x, D.z - G.lupo.z) < 4) G.abbaia(); return vai; }
    if (q.libera) { const u = Math.max(3.4, hyp(cx, cz)), a = Math.atan2(cz, cx) - 2.7 / u; D.tx = K(a) * u; D.tz = S(a) * u; return vai; }
    // the one left behind: the farthest from its own goal, among those outside the bunch
    let far = null, m = 0; for (const p of L) { const d = hyp(p.x - cx, p.z - cz); if (d > m) { m = d; far = p; } } if (m > r + 1.7) { if (!this.chi || !G.libera(this.chi) || this.t <= -3 || hyp(this.chi.x - cx, this.chi.z - cz) < r + 0.8) { this.chi = far; this.t = 6; } } else this.chi = n <= 2 ? L[0] : null;
    // close to the gate one stands back and lets the pen do the calling
    if (this.chi && !q.viaN) for (const r of G.recinti) { const c = this.chi, [u, w] = r.por, ox = Math.sign(u - r.x), oz = Math.sign(w - r.z); if (hyp(c.x - u, c.z - w) < 3.3 && (c.x - u) * ox + (c.z - w) * oz > -0.6) { D.tx = u + ox * 7; D.tz = w + oz * 7; if (this.t > 0) return vai; if (this.t < -3) this.t = 2.5; } }
    let vm = 0; for (const p of this.chi ? [this.chi] : L) vm += hyp(p.vx, p.vz); vm /= this.chi ? 1 : n; this.pr = vm < 0.7 ? Math.min(this.chi ? 0.25 : n > 14 ? 1.5 : 0.5, this.pr + dt * 0.5) : Math.max(0, this.pr - dt * 2);
    if (q.viaN) this.chi = L.reduce((a, b) => (a.x < b.x ? a : b));
    let sx = cx, sz = cz, g, off; if (this.chi) { sx = this.chi.x; sz = this.chi.z; g = n > 2 && this.vede(sx, sz, cx, cz) ? [cx, cz] : this.meta(sx, sz, this.chi); off = 1.7; } else { g = this.meta(cx, cz, q.viaN && L.reduce((a, b) => (hyp(a.x - cx, a.z - cz) < hyp(b.x - cx, b.z - cz) ? a : b))); const l = hyp(cx - g[0], cz - g[1]); if (G.campi.length && l < 1.0) { D.giu = hyp(D.x - cx, D.z - cz) > 4; D.tx = cx - 4.6; D.tz = cz; return vai; } let dietro = 0; for (const p of L) dietro = Math.max(dietro, ((p.x - cx) * (cx - g[0]) + (p.z - cz) * (cz - g[1])) / (l || 1)); off = Math.min(dietro, r + 1) + 1.5; }
    off = Math.max(0.5, off - this.pr); const l = hyp(sx - g[0], sz - g[1]) || 1; D.tx = sx + (sx - g[0]) / l * off; D.tz = sz + (sz - g[1]) / l * off; return vai;
  }
}
