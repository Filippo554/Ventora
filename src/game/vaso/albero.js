// A tree that really grows. Every spring the light that reached each bud decides who gets the sap (Borchert-Honda), the shadow of the leaves above
// decides where the new wood goes, and the wood thickens to carry what hangs from it. Cut a tip and the buds behind it wake up. No THREE here: rules only.
import { clamp, lerp, mulberry32, smoothstep } from '../../engine/noise.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, TAU = PI * 2, H = Math.hypot;
export const SPECIE = {
  ciliegio: { nome: 'Ciliegio', lam: 0.52, ang: 1.0, luce: 0.55, su: 0.1, giu: 0, passo: 0.13, forza: 1, alto: 2.6, piatto: 0.36, foglia: 0 },
  acero: { nome: 'Acero', lam: 0.47, ang: 1.1, luce: 0.6, su: 0.05, giu: 0, passo: 0.12, forza: 1.1, alto: 2.3, piatto: 0.5, foglia: 1 },
  pino: { nome: 'Pino', lam: 0.56, ang: 1.35, luce: 0.35, su: 0.04, giu: 0, passo: 0.115, forza: 1, alto: 2.9, piatto: 0.62, foglia: 2 },
  salice: { nome: 'Salice', lam: 0.5, ang: 0.8, luce: 0.4, su: 0.12, giu: 0.42, passo: 0.13, forza: 1.15, alto: 2.5, piatto: 0.15, foglia: 3 },
  glicine: { nome: 'Glicine', lam: 0.48, ang: 1.15, luce: 0.5, su: 0.05, giu: 0.14, passo: 0.13, forza: 1.1, alto: 2.1, piatto: 0.5, foglia: 4 },
};
const CE = 0.13, NX = 44, NY = 36, NZ = 44, ix = (x) => Math.floor(x / CE + NX / 2), iy = (y) => Math.floor(y / CE) + 1, iz = (z) => Math.floor(z / CE + NZ / 2);
const ruota = (v, a, ang) => { const c = K(ang), s = S(ang), d = (v.ox * a[0] + v.oy * a[1] + v.oz * a[2]) * (1 - c), x = v.ox, y = v.oy, z = v.oz; v.ox = x * c + (a[1] * z - a[2] * y) * s + a[0] * d; v.oy = y * c + (a[2] * x - a[0] * z) * s + a[1] * d; v.oz = z * c + (a[0] * y - a[1] * x) * s + a[2] * d; };
const MAX = 760;

export class Albero {
  constructor({ seme = 1, specie = 'ciliegio' } = {}) {
    this.seme = seme; this.specie = specie; this.P = SPECIE[specie]; this.rnd = mulberry32(seme * 7919 + 13); this.anno = 0; this.fase = 0; this.ids = 0; this.nodi = []; this.om = new Float32Array(NX * NY * NZ); this.vento = [1, 0]; this.vers = 0; this.tagli = 0; this.pieghe = 0;
    const a = this.nodo(null, 0, 0.06, 0, {}); a.g = 1; a.nato = -1; this.posa();
  }
  nodo(p, ox, oy, oz, o) { const n = { id: this.ids++, p, ox, oy, oz, x: 0, y: 0, z: 0, r: 0.006, nato: this.anno, t0: 0, g: 0, ord: 0, lat: false, mozzo: false, gemma: 1, giro: 0, e: 0, el: 0, q: 0, v: 0, fame: 0, secco: 0, pg: 0, ...o }; this.nodi.push(n); return n; }
  // parents always come before children
  posa() { for (const n of this.nodi) { const p = n.p, g = n.g; n.x = (p ? p.x : 0) + n.ox * g; n.y = (p ? p.y : 0) + n.oy * g; n.z = (p ? p.z : 0) + n.oz * g; } this.vers++; }
  figli() { const N = this.nodi; for (const n of N) { n.f = []; n.asse = null; n.m = 1; } for (let i = N.length - 1; i > 0; i--) { const n = N[i]; n.p.f.push(n); n.p.m += n.m; if (!n.lat) n.p.asse = n; } }
  ombra() {
    const o = this.om; o.fill(0); for (const n of this.nodi) { if (n.secco || n.g < 0.5 || n.m > 6) continue; const a = ix(n.x), b = iy(n.y), c = iz(n.z); let w = 0.13; for (let q = 0; q < 7; q++, w *= 0.6) { const y = b - q; if (y < 0 || y >= NY) continue; for (let i = a - q; i <= a + q; i++) for (let k = c - q; k <= c + q; k++) if (i >= 0 && k >= 0 && i < NX && k < NZ) o[(y * NZ + k) * NX + i] += w; } }
  }
  buio(x, y, z) { const a = ix(x), b = iy(y), c = iz(z); return a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ ? (b < 0 ? 2 : 0) : this.om[(b * NZ + c) * NX + a]; }
  chiaro(x, y, z) { return clamp(1 - this.buio(x, y, z) + 0.13, 0, 1); }
  verso(x, y, z, o) { o[0] = o[1] = o[2] = 0; const q = this.buio(x, y, z); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!i && !j && !k) continue; const d = (q - this.buio(x + i * CE * 1.5, y + j * CE * 1.5, z + k * CE * 1.5)) / (i * i + j * j + k * k); o[0] += i * d; o[1] += j * d; o[2] += k * d; } const l = H(...o); if (l > 1e-5) { const m = Math.min(1, l * 0.8) / l; o[0] *= m; o[1] *= m; o[2] *= m; } return o; }
  // one spring: who grows, how much, and where to. `sole` = where the window is, seen from the pot (unit, xz)
  primavera(sole = [0, 0]) {
    const P = this.P, N = this.nodi, Y = ++this.anno, r = this.rnd; for (const n of N) { n.g = 1; n.t0 = 0; n.pg = 0; } this.posa(); this.figli(); this.ombra(); this.fase = 0;
    for (const n of N) { const l = H(n.ox, n.oy, n.oz) || 1; n.dx = n.ox / l; n.dy = n.oy / l; n.dz = n.oz / l; const fa = Math.max(0.02, 1 - (n.y / P.alto) ** 2.2) / (1 + 0.16 * Math.hypot(n.x, n.z) ** 2); n.qa = !n.secco && !n.asse && !n.mozzo ? fa * this.chiaro(n.x + n.dx * 0.06, n.y + n.dy * 0.06, n.z + n.dz * 0.06) : 0; n.ql = !n.secco && n.gemma > 0 && Y - n.nato < (n.mozzo ? 99 : 9) && n.y > 0.16 ? this.chiaro(n.x, n.y, n.z) * fa * (n.mozzo ? 1.4 : 0.8) : 0; n.q = n.qa + n.ql; }
    for (let i = N.length - 1; i > 0; i--) { const n = N[i]; n.p.q += n.q; }
    const cap = P.forza * lerp(2.3, 9.5, smoothstep(0, 1, Math.min(1, Y / 40))), lim = MAX - N.length; N[0].v = Math.min(N[0].q * 2.4, cap); const nuovi = [], V = [0, 0, 0], L = P.passo * lerp(1.15, 0.62, Math.min(1, Y / 60));
    const cresce = (n, v, lat) => {
      const k = Math.min(3, Math.floor(v)), l = L * (0.85 + 0.3 * r()); let dx = n.dx, dy = n.dy, dz = n.dz; n.giro = n.giro || (n.p?.giro ?? r() * TAU) + 2.4;
      if (lat) { const a = n.giro + (r() - 0.5) * 0.5, g = P.ang * (0.85 + 0.3 * r()); let ux = 0, uy = 1, uz = 0; if (Math.abs(dy) > 0.9) { ux = 1; uy = 0; } let px = uy * dz - uz * dy, py = uz * dx - ux * dz, pz = ux * dy - uy * dx; const q = H(px, py, pz) || 1; px /= q; py /= q; pz /= q; const bx = dy * pz - dz * py, by = dz * px - dx * pz, bz = dx * py - dy * px, c = K(a), s = S(a), e = S(g), f = K(g); dx = dx * f + (px * c + bx * s) * e; dy = dy * f + (py * c + by * s) * e; dz = dz * f + (pz * c + bz * s) * e; n.gemma = 0; }
      let p = n; const ord = n.ord + (lat ? 1 : 0), nr = []; for (let i = 0; i < k && nuovi.length < lim; i++) {
        this.verso(p.x0 ?? p.x, p.y0 ?? p.y, p.z0 ?? p.z, V); const lu = P.luce, so = 0.17, tr = ord ? P.su : P.su * 2.2; const pi = ord ? (P.piatto ?? 0.2) * (0.2 - dy) * Math.min(1, 1.5 * H(p.x, p.z) + 0.3) : 0; dx += V[0] * lu + sole[0] * so + (r() - 0.5) * 0.34; dy += pi + V[1] * lu + tr - P.giu * Math.min(1, ord * 0.6) * (0.5 + 0.35 * i) + (r() - 0.5) * 0.14; dz += V[2] * lu + sole[1] * so + (r() - 0.5) * 0.34; const y0 = p.y0 ?? p.y; if (y0 < 0.3 && dy < 0.1) dy = 0.1 + 0.2 * r(); const q = H(dx, dy, dz) || 1; dx /= q; dy /= q; dz /= q;
        const u = this.nodo(p, dx * l, dy * l, dz * l, { nato: Y, ord, lat: lat && i === 0, giro: (p.giro || 0) + 2.4, t0: 0.02 + 0.13 * i + 0.05 * r() }); u.x0 = (p.x0 ?? p.x) + dx * l; u.y0 = y0 + dy * l; u.z0 = (p.z0 ?? p.z) + dz * l; u.g = 0; nuovi.push(u); nr.push(u); p = u;
      }
    };
    const n0 = N.length; for (let i = 0; i < n0; i++) {
      const n = N[i]; if (n.secco) continue; const la = n.f.filter((c) => c.lat && !c.secco), as = n.asse && !n.asse.secco ? n.asse : null; let qm = as ? as.q : n.qa, ql = n.ql; for (const c of la) ql += c.q; let v = n.v; if (v <= 0) continue; const tot = P.lam * qm + (1 - P.lam) * ql; if (tot <= 1e-6) continue; const vm = (v * P.lam * qm) / tot, vl = v - vm; if (as) as.v = vm; else if (n.qa > 0) { n.e += vm; if (n.e >= 1) { cresce(n, n.e, false); n.e = 0; } }
      if (ql > 0) { for (const c of la) c.v = (vl * c.q) / ql; if (n.ql > 0) { n.el += (vl * n.ql) / ql; if (n.el >= 1) { cresce(n, n.el, true); n.el = 0; } } }
    }
    // branches in the dark give up
    this.figli(); for (let i = 1; i < n0; i++) { const n = N[i]; if (!n.lat || n.secco || Y < 9 || n.protetto) continue; const e = n.q / n.m ** 0.6; n.fame = e < 0.035 ? n.fame + 1 : 0; if (n.fame > 5) { n.secco = Y; this.figlianza(n).forEach((c) => (c.secco = Y)); } }
    this.grosso(); return nuovi;
  }
  // the year goes by: k from 0 to 1, buds open one after the other
  scorre(k) { this.fase = k; const Y = this.anno; for (const n of this.nodi) if (n.nato === Y && n.g < 1) n.g = smoothstep(0, 1, (k - n.t0) / 0.3); this.posa(); this.grosso(); }
  // pipe model: a trunk carries all its twigs, and never gets thinner
  grosso() { const N = this.nodi, e = 2.35; for (const n of N) n.a = 0; for (let i = N.length - 1; i >= 0; i--) { const n = N[i], w = 0.0062 * Math.min(1, 0.25 + n.g) + 0.00022 * (this.anno - n.nato); n.a = Math.max(n.a, w ** e); const t = n.a ** (1 / e); if (t > n.r) n.r = t; if (n.p) n.p.a += Math.max(n.a, n.secco ? 0 : 0); } }
  figlianza(n) { const M = new Set([n]), o = []; for (const c of this.nodi) { if (c === n || (c.p && M.has(c.p))) { M.add(c); o.push(c); } } return o; }
  // the scissors: n and everything after it comes off. Returns what fell
  taglia(n) { if (!n?.p) return []; const via = this.figlianza(n), q = new Set(via), p = n.p; this.nodi = this.nodi.filter((c) => !q.has(c)); if (!n.lat) { p.mozzo = true; p.gemma = 1; } else if (!p.gemma) p.gemma = p.nato > this.anno - 12 ? 1 : 0; for (let k = p, i = 0; k && i < 3; k = k.p, i++) if (!this.nodi.some((c) => c.p === k && c.lat)) k.gemma = 1; this.tagli++; this.figli(); this.vers++; return via; }
  tiene(n) { return clamp(0.016 / n.r, 0.05, 0.62); }
  // the wire: pull node k towards a point; thick wood gives less, and only so much in a year
  piega(k, tx, ty, tz, giri = 5) {
    const J = []; for (let n = k, i = 0; n && n.p && i < 16; n = n.p, i++) { J.push(n); if (n.lat) break; } const M = J.map((n) => this.figlianza(n)); let mosso = 0;
    for (let g = 0; g < giri; g++) for (let i = 0; i < J.length; i++) {
      const c = J[i], b = c.p, ax = k.x - b.x, ay = k.y - b.y, az = k.z - b.z, bx = tx - b.x, by = ty - b.y, bz = tz - b.z, la = H(ax, ay, az), lb = H(bx, by, bz); if (la < 1e-4 || lb < 1e-4) continue; const x = (ay * bz - az * by) / (la * lb), y = (az * bx - ax * bz) / (la * lb), z = (ax * by - ay * bx) / (la * lb), s = H(x, y, z); if (s < 1e-4) continue; let a = Math.atan2(s, (ax * bx + ay * by + az * bz) / (la * lb)); a = Math.min(a, 0.06 + this.tiene(c) * 0.12); const re = this.tiene(c) - c.pg; if (re <= 0.002) continue; a = Math.min(a, re); c.pg += a; mosso += a; const u = [x / s, y / s, z / s]; for (const n of M[i]) ruota(n, u, a); this.posa();
    }
    if (k.y < 0.1) k.y = 0.1; return mosso;
  }
  // ------------------------------------------------ what can be read on it
  foglie(out = []) { out.length = 0; for (const n of this.nodi) { if (n.secco || n.g < 0.25 || n.y < 0.2 && this.anno > 3) continue; if ((n.m ?? 1) > 5) continue; out.push(n); } return out; }
  alto() { let y = 0; for (const n of this.nodi) if (!n.secco && n.y > y) y = n.y; return y; }
  cima() { let b = this.nodi[0]; for (const n of this.nodi) if (!n.secco && n.y > b.y) b = n; return b; }
  // how much of a disc is in the shade of the leaves, with the sun in direction d
  coperto(cx, cy, cz, R, d, rf = 0.125) { const F = this.foglie([]); let c = 0, t = 0; for (let i = 0; i < 48; i++) { const a = i * 2.39996, q = R * Math.sqrt((i + 0.5) / 48), x = cx + S(a) * q, z = cz + K(a) * q; t++; for (const n of F) { const px = n.x - x, py = n.y - cy, pz = n.z - z, h = px * d[0] + py * d[1] + pz * d[2]; if (h < 0.05) continue; const e = px * px + py * py + pz * pz - h * h; if (e < rf * rf) { c++; break; } } } return c / t; }
  // places where a house would sit: wood thick enough, flat enough, with room above
  piani({ rmin = 0.022, y0 = 0.5, y1 = 1.9, libero = 0.2, lontano = null, dist = 0.7, dalT = 0.22 } = {}) {
    const o = [], N = this.nodi; for (const n of N) { if (n.secco || !n.p || n.r < rmin || n.y < y0 || n.y > y1 || n.ord === 0 || n.g < 1) continue; const l = H(n.ox, n.oy, n.oz) || 1, pi = Math.abs(n.oy / l); if (pi > 0.58) continue; const d = H(n.x, n.z); if (d < dalT) continue; if (lontano && H(n.x - lontano.x, n.z - lontano.z) < dist) continue; let su = 9; for (const m of N) { const dy = m.y - n.y; if (dy > 0.05 && dy < 0.5 && m.r > 0.006) { const e = H(m.x - n.x, m.z - n.z); if (e < 0.085 && dy < su) su = dy; } } if (su < libero) continue; o.push({ n, voto: n.r * 20 + (0.5 - pi) + Math.min(su, 0.5) + d * 0.2 }); } return o.sort((a, b) => b.voto - a.voto);
  }
  // winter: what each branch has to carry against what it can. >1 = it snaps
  carichi() { const N = this.nodi; for (const n of N) { n.w = n.secco ? 0.3 : 1; n.mx = n.x; n.mz = n.z; n.mw = n.w; } for (let i = N.length - 1; i > 0; i--) { const n = N[i], p = n.p, t = p.w + n.w; p.mx = (p.mx * p.w + n.mx * n.w) / t; p.mz = (p.mz * p.w + n.mz * n.w) / t; p.w = t; } for (const n of N) { const q = n.p || n, br = H(n.mx - q.x, n.mz - q.z); n.peso = n.ord === 0 && n.r > 0.04 ? 0 : (n.w * br) / (n.r ** 2.35 * 42000); } return N; }
  // ------------------------------------------------ in and out of a pocket
  salva() { const N = this.nodi, m = new Map(N.map((n, i) => [n, i])), q = (v) => Math.round(v * 4000); return { s: this.seme, k: this.specie, a: this.anno, i: this.ids, n: N.map((n) => [n.p ? m.get(n.p) : -1, q(n.ox), q(n.oy), q(n.oz), Math.round(n.r * 20000), n.nato, n.ord, (n.lat ? 1 : 0) | (n.mozzo ? 2 : 0) | (n.gemma ? 4 : 0) | (n.secco ? 8 : 0) | (n.protetto ? 16 : 0), Math.round(((n.giro % TAU) + TAU) % TAU * 100), n.id, Math.round(n.e * 100), Math.round(n.el * 100), n.filo || 0, ...(n.g < 1 ? [Math.round(n.g * 1000), Math.round(n.t0 * 1000)] : [])]) }; }
  static apri(d) { const A = new Albero({ seme: d.s, specie: d.k }); A.anno = d.a; A.nodi = []; A.rnd = mulberry32(d.s * 7919 + d.a * 131 + 13); for (const e of d.n) { const n = A.nodo(e[0] >= 0 ? A.nodi[e[0]] : null, e[1] / 4000, e[2] / 4000, e[3] / 4000, { r: e[4] / 20000, nato: e[5], ord: e[6], lat: !!(e[7] & 1), mozzo: !!(e[7] & 2), gemma: e[7] & 4 ? 1 : 0, secco: e[7] & 8 ? d.a : 0, protetto: !!(e[7] & 16), giro: e[8] / 100, g: 1 }); n.id = e[9]; n.e = (e[10] || 0) / 100; n.el = (e[11] || 0) / 100; n.filo = e[12] || 0; if (e.length > 13) { n.g = e[13] / 1000; n.t0 = e[14] / 1000; } } A.ids = d.i; A.figli(); A.posa(); return A; }
}
