// Chalk doors. A world of upright boxes, two doors drawn on them, and bodies that walk, fall and fly from one to the other keeping
// their speed. No drawing here, nothing of the page: it runs on its own, and is tried on its own.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = 1e-3, AS = ['x', 'y', 'z'];
export const LARGA = 1.7, ALTA = 2.7, G = 20;
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), T1 = V(), T2 = V(), T3 = V();
const semi = (e, h) => Math.abs(e.x) * h.x + Math.abs(e.y) * h.y + Math.abs(e.z) * h.z;

export class Porte {
  constructor() { this.box = []; this.P = [null, null]; this.guide = []; }
  get aperte() { return !!(this.P[0] && this.P[1]); }
  // o: g = the chalk holds; luce = rays and chalk go through it (bars, glass); on = it is there
  solido(x0, x1, y0, y1, z0, z1, o = {}) { const b = { a: V(x0, y0, z0), b: V(x1, y1, z1), on: true, g: false, luce: false, ...o }; this.box.push(b); return b; }
  via(b) { this.box = this.box.filter((q) => q !== b); this.P = this.P.map((p) => (p && p.b === b ? null : p)); }
  cancella(i) { if (i == null) this.P = [null, null]; else this.P[i] = null; }
  // the first box along a ray: { t, p, n, b }
  raggio(o, d, max = 200, gesso = false, salta = null) {
    let R = null; for (const b of this.box) {
      if (!b.on || b === salta || (gesso && b.luce) || b.corpo === false) continue; let a = -1e9, z = max, ax = -1, no = false;
      for (let i = 0; i < 3; i++) { const k = AS[i], dk = d[k], ok = o[k]; if (Math.abs(dk) < 1e-9) { if (ok <= b.a[k] || ok >= b.b[k]) { no = true; break; } continue; } let u = (b.a[k] - ok) / dk, v = (b.b[k] - ok) / dk; if (u > v) [u, v] = [v, u]; if (u > a) { a = u; ax = i; } if (v < z) z = v; if (a > z) { no = true; break; } }
      if (no || a < 0 || a > max || ax < 0) continue; if (!R || a < R.t) R = { t: a, b, ax };
    }
    if (!R) return null; R.p = o.clone().addScaledVector(d, R.t); R.n = V(); R.n[AS[R.ax]] = -Math.sign(d[AS[R.ax]]); return R;
  }
  // which open door lies at a point of a face?
  suPorta(h) { if (!this.aperte) return -1; for (let i = 0; i < 2; i++) { const p = this.P[i]; if (p.b !== h.b || p.n.dot(h.n) < 0.9) continue; T1.copy(h.p).sub(p.c); if (Math.abs(T1.dot(p.r)) < LARGA / 2 && Math.abs(T1.dot(p.u)) < ALTA / 2) return i; } return -1; }
  // a ray that goes on through the doors: the pieces it is made of, and what it ends on
  traccia(o, d, max = 200, giri = 6) { const S = []; o = o.clone(); d = d.clone(); let salta = null; for (let k = 0; k <= giri; k++) { const h = this.raggio(o, d, max, true, salta); if (!h) { S.push({ o, d, l: max }); return { S, h: null }; } S.push({ o, d, l: h.t }); const i = this.suPorta(h); if (i < 0 || k === giri) return { S, h, o, d }; max -= h.t; o = this.di(i, h.p.clone()); d = this.gira(i, d.clone()).normalize(); salta = this.P[1 - i].b; } return { S, h: null }; }

  // ---------------------------------------------------------------- drawing one
  // where a stroke at h would put a door: { ok, c, n, u, r, b } or { ok: false, no: why }
  prova(i, h, dir) {
    if (!h) return { ok: false, no: 'vuoto' }; const b = h.b, n = h.n.clone(), out = { ok: false, b, n }; const muro = Math.abs(n.y) < 0.5, u = muro ? V(0, 1, 0) : Math.abs(dir.x) > Math.abs(dir.z) ? V(Math.sign(dir.x), 0, 0) : V(0, 0, Math.sign(dir.z) || 1), r = V().crossVectors(u, n), c = h.p.clone(); out.u = u; out.r = r; out.c = c; if (!b.g) { out.no = 'scura'; return out; }
    const lim = (e, m) => { const k = AS.find((q) => Math.abs(e[q]) > 0.5), s = e[k]; const lo = s > 0 ? b.a[k] : -b.b[k], hi = s > 0 ? b.b[k] : -b.a[k]; return [lo + m / 2 + 0.01, hi - m / 2 - 0.01]; }, [r0, r1] = lim(r, LARGA), [u0, u1] = lim(u, ALTA); if (r0 > r1 || u0 > u1) { out.no = 'piccola'; return out; }
    let cr = c.dot(r), cu = c.dot(u); const cn = c.dot(n), cl = (v, a, z) => Math.min(z, Math.max(a, v)), rif = () => c.set(0, 0, 0).addScaledVector(r, cr).addScaledVector(u, cu).addScaledVector(n, cn); for (const q of this.guide) if (q.b === b && Math.abs(q.p.dot(n) - cn) < 0.1 && Math.hypot(q.p.dot(r) - cr, q.p.dot(u) - cu) < (q.d || 1.4)) { cr = q.p.dot(r); cu = q.p.dot(u); }
    if (muro) { const s = this.raggio(T2.copy(h.p).addScaledVector(n, 0.12), T3.set(0, -1, 0), ALTA / 2 + 1.3); if (s) cu = s.p.y + ALTA / 2 + 0.002; } cr = cl(cr, r0, r1); cu = cl(cu, u0, u1);
    // clear of whatever stands before the wall, and of the other door
    for (let k = 0; k < 8; k++) {
      let mv = null; const urta = (qr0, qr1, qu0, qu1) => { const a = qr1 - (cr - LARGA / 2), z = cr + LARGA / 2 - qr0, d = qu1 - (cu - ALTA / 2), e = cu + ALTA / 2 - qu0; if (a <= 0.004 || z <= 0.004 || d <= 0.004 || e <= 0.004) return; const o = [[a + 0.002, 1, 0], [z + 0.002, -1, 0], [d + 0.002, 0, 1], [e + 0.002, 0, -1]].filter(([m, x, y]) => cr + m * x >= r0 - E && cr + m * x <= r1 + E && cu + m * y >= u0 - E && cu + m * y <= u1 + E).sort((p, q) => p[0] - q[0])[0]; if (!mv || !o || o[0] > mv[0]) mv = o || [1e9]; };
      for (const q of this.box) { if (q === b || !q.on || q.corpo === false) continue; const [n0, n1] = this.fra(q, n); if (n1 <= cn + 0.01 || n0 >= cn + 0.3) continue; urta(...this.fra(q, r), ...this.fra(q, u)); }
      const al = this.P[1 - i]; if (al && al.b === b && al.n.dot(n) > 0.9) { const R = Math.abs(al.r.dot(r)) > 0.5, a = al.c.dot(r), e = al.c.dot(u), w = R ? LARGA : ALTA, t = R ? ALTA : LARGA; urta(a - w / 2 - 0.05, a + w / 2 + 0.05, e - t / 2 - 0.05, e + t / 2 + 0.05); }
      if (!mv) { rif(); out.ok = true; return out; } if (mv[0] > 2.2) break; cr = cl(cr + mv[0] * mv[1], r0, r1); cu = cl(cu + mv[0] * mv[2], u0, u1);
    }
    rif(); out.no = 'stretta'; return out;
  }
  fra(b, e) { const k = AS.find((q) => Math.abs(e[q]) > 0.5); return e[k] > 0 ? [b.a[k], b.b[k]] : [-b.b[k], -b.a[k]]; }
  metti(i, q) { if (!q.ok) return false; this.P[i] = { c: q.c.clone(), n: q.n.clone(), u: q.u.clone(), r: q.r.clone(), b: q.b, i }; this.conti(); return true; }
  // from one door to the other: half a turn about the upright, then the way the other one is standing
  conti() {
    if (!this.aperte) return; for (let i = 0; i < 2; i++) { const a = this.P[i], b = this.P[1 - i]; M1.makeBasis(a.r, a.u, a.n).setPosition(a.c); M2.makeBasis(T1.copy(b.r).negate(), b.u, T2.copy(b.n).negate()).setPosition(b.c); a.M = (a.M || new THREE.Matrix4()).copy(M2).multiply(M1.invert()); a.q = (a.q || new THREE.Quaternion()).setFromRotationMatrix(a.M); }
  }
  di(i, p) { return p.applyMatrix4(this.P[i].M); }
  gira(i, v) { return v.applyQuaternion(this.P[i].q); }

  // ---------------------------------------------------------------- bodies
  // c = { p: the point that crosses, v, w: half width, su, giu: how far it goes above and below p, terra, sale: the step it can take }
  lati(c, p = c.p) { return { a: T2.set(p.x - c.w, p.y - c.giu, p.z - c.w).clone(), b: T2.set(p.x + c.w, p.y + c.su, p.z + c.w).clone() }; }
  // is the body, there, all within the frame of a door? then what is behind that door does not stop it
  dentro(d, a) { const h = T1.copy(a.b).sub(a.a).multiplyScalar(0.5), m = T2.copy(a.a).add(a.b).multiplyScalar(0.5).sub(d.c); return Math.abs(m.dot(d.r)) + semi(d.r, h) <= LARGA / 2 + 0.03 && Math.abs(m.dot(d.u)) + semi(d.u, h) <= ALTA / 2 + 0.06 && m.dot(d.n) - semi(d.n, h) < 0.05; }
  urti(c, p = c.p, senza = null) {
    const a = this.lati(c, p), L = []; let D = null; if (this.aperte) for (const d of this.P) if (this.dentro(d, a)) D = d; for (const b of this.box) {
      if (!b.on || b === c.mio || b === senza || b.corpo === false || a.a.x >= b.b.x - E || a.b.x <= b.a.x + E || a.a.y >= b.b.y - E || a.b.y <= b.a.y + E || a.a.z >= b.b.z - E || a.b.z <= b.a.z + E) continue;
      if (D) { const k = AS.find((q) => Math.abs(D.n[q]) > 0.5), s = D.n[k], m = s > 0 ? Math.min(a.b[k], b.b[k]) - D.c[k] : D.c[k] - Math.max(a.a[k], b.a[k]); if (m < 0.012) continue; } L.push(b);
    } return L;
  }
  libero(c, p = c.p) { return !this.urti(c, p).length; }
  // one step of a body; returns the doors it went through: [{ i, q (the turn), salto (how far it had to be nudged to fit) }]
  muovi(c, dt) {
    const F = [], n = Math.max(1, Math.ceil(c.v.length() * dt / 0.18)), h = dt / n; c.terra = false; c.su0 = null; c.urto = 0; for (let k = 0; k < n; k++) {
      const p0 = c.p.clone(); for (const e of ['x', 'z']) { const d = c.v[e] * h; if (!d) continue; c.p[e] += d; const L = this.urti(c); if (!L.length) continue; if (c.sale && (c.eraTerra || c.terra)) { const y = Math.max(...L.map((b) => b.b.y)) - (c.p.y - c.giu); if (y > 0 && y <= c.sale) { c.p.y += y + E; if (this.libero(c)) { c.scalino = (c.scalino || 0) + y; continue; } c.p.y -= y + E; } } let t = d > 0 ? 1e9 : -1e9; for (const b of L) t = d > 0 ? Math.min(t, b.a[e] - c.w) : Math.max(t, b.b[e] + c.w); const back = d > 0 ? Math.max(p0[e], t - E) : Math.min(p0[e], t + E); c.p[e] = back; c.urto = Math.max(c.urto, Math.abs(c.v[e])); c.v[e] = 0; if (this.urti(c).length) c.p[e] = p0[e]; }
      { const d = c.v.y * h; c.p.y += d; const L = this.urti(c); if (L.length) { if (d <= 0) { const y = Math.max(...L.map((b) => b.b.y)); c.botta = -c.v.y; if (y - (p0.y - c.giu) < 0.5) { c.p.y = y + c.giu + E * 0.5; c.su0 = L.find((b) => b.b.y === y); } else c.p.y = p0.y; c.terra = true; } else { const y = Math.min(...L.map((b) => b.a.y)); c.p.y = Math.max(p0.y - Math.abs(d), Math.min(p0.y, y - c.su - E)); } c.v.y = 0; } }
      if (this.aperte) for (let i = 0; i < 2; i++) { const d = this.P[i], s0 = T1.copy(p0).sub(d.c).dot(d.n), s1 = T1.copy(c.p).sub(d.c).dot(d.n); if (s0 > 0 && s1 <= 0 && Math.abs(T1.dot(d.r)) < LARGA / 2 + 0.05 && Math.abs(T1.dot(d.u)) < ALTA / 2 + 0.1) { F.push(this.passa(c, i)); break; } }
    } c.eraTerra = c.terra; return F;
  }
  passa(c, i) {
    const o = this.P[1 - i]; this.di(i, c.p); this.gira(i, c.v); c.p.addScaledVector(o.n, 0.004); const min = o.n.y > 0.5 ? c.spinta ?? 8.8 : 1.2, vn = c.v.dot(o.n); if (vn < min) c.v.addScaledVector(o.n, min - vn);
    // it may be standing where its feet do not fit: bring it within the frame
    const p0 = c.p.clone(), a = this.lati(c), h = T1.copy(a.b).sub(a.a).multiplyScalar(0.5).clone(), m = a.a.clone().add(a.b).multiplyScalar(0.5).sub(o.c); for (const [e, w] of [[o.r, LARGA], [o.u, ALTA]]) { const s = m.dot(e), f = w / 2 - semi(e, h) + 0.005; if (o.n.y < -0.5) continue; if (f < 0) continue; if (s > f) c.p.addScaledVector(e, f - s); else if (s < -f) c.p.addScaledVector(e, -f - s); }
    if (!this.libero(c)) { const q = c.p.clone(); let ok = false; for (let k = 1; k < 26 && !ok; k++) for (const e of [T3.set(0, 1, 0), o.n.clone(), o.r.clone(), o.r.clone().negate(), T3.clone().set(0, -1, 0)]) { c.p.copy(q).addScaledVector(e, k * 0.08); if (this.libero(c)) { ok = true; break; } } if (!ok) c.p.copy(q); }
    return { i, q: o && this.P[i].q.clone(), salto: p0.sub(c.p) };
  }
}
export const PASSO = 5.6, SALTO = 7.2, MAXV = 32;
export const corpo = (x, y, z) => ({ p: V(x, y + 1.5, z), v: V(), w: 0.32, su: 0.2, giu: 1.5, sale: 0.36, terra: true, eraTerra: true });
// legs: brisk on the ground; in the air a nudge that never slows a flight down
export function cammina(c, wx, wz, dt, salta) {
  const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; } const v = c.v; if (c.eraTerra) { const k = 1 - Math.exp(-dt * (l > 0.05 ? 13 : 15)); v.x += (wx * PASSO - v.x) * k; v.z += (wz * PASSO - v.z) * k; c.aria = 0; } else { c.aria = (c.aria || 0) + dt; if (l > 0.05) { const s = Math.hypot(v.x, v.z), lim = Math.max(PASSO, s); v.x += wx * 17 * dt; v.z += wz * 17 * dt; const s2 = Math.hypot(v.x, v.z); if (s2 > lim) { v.x *= lim / s2; v.z *= lim / s2; } } }
  if (salta && c.aria < 0.12 && v.y < 2) { v.y = SALTO; c.eraTerra = false; c.aria = 1; } v.y -= G * dt; const m = v.length(); if (m > MAXV) v.multiplyScalar(MAXV / m);
}
