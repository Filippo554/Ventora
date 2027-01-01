// Somebody who knows the shop by heart. Reads a room's `bot` and turns it into keys.
const H = Math.hypot, K = Math.cos, S = Math.sin;
export class Bot {
  constructor(B, passi = B.L.bot) { this.B = B; this.p = passi; this.n = 0; this.t = 0; this.st = 0; this.perso = null; this.premuto = false; }
  passo(dt) {
    const B = this.B, c = B.io, i = { x: 0, z: 0, salto: false, saltoGiu: false, uso: false, usoGiu: false }, q = this.p[this.n]; if (!q || B.fatto) return i; this.t += dt; const [k, a, b, v] = q, via = () => { this.n++; this.t = 0; this.st = 0; this.fu = 0; }, verso = (x, z, r = 0.3) => { const dx = x - c.x, dz = z - c.z, d = H(dx, dz); if (d < 0.02) return d; const f = Math.min(1, d / r); i.x = (dx / d) * f; i.z = (dz / d) * f; this.fermo = H(c.x - (this.ux ?? 9e9), c.z - (this.uz ?? 9e9)) < 0.004 && c.terra ? (this.fermo || 0) + dt : Math.max(0, (this.fermo || 0) - dt); this.ux = c.x; this.uz = c.z; if (this.fermo > 0.15 && !(this.lato > 0)) { this.lato = 0.45; let o = null, od = 2; for (const e of B.C) if (e !== c) { const q = H(e.x - c.x, e.z - c.z); if (q < od && Math.abs(e.y - c.y) < 1) { od = q; o = e; } } this.ox = o ? Math.sign(-(o.x - c.x) * dz + (o.z - c.z) * dx) || 1 : 1; } if (this.lato > 0) { this.lato -= dt; i.x = (dz / d) * this.ox * 0.9 + dx / d * 0.2; i.z = (-dx / d) * this.ox * 0.9 + dz / d * 0.2; } return d; }; if (this.t > 14) { this.perso = { n: this.n, q, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), io: c.tipo }; return i; }
    if (k === 'in') { const o = B.C.find((e) => e.id === a || e.tipo === a); if (o === B.io) { via(); return i; } if (!B.vicine().includes(o)) { this.perso = { n: this.n, q, lontano: +H(o.x - c.x, o.y - c.y, o.z - c.z).toFixed(1), x: +c.x.toFixed(1), o: +o.x.toFixed(1) }; return i; } if (this.t > 0.25) { B.entra(o); via(); } return i; }
    if (k === 'att') { if (this.t > a) via(); return i; }
    if (k === 'va') { if (verso(a, b, c.tipo === 'ferro' ? 2.2 : 0.3) < (c.tipo === 'ferro' ? 0.3 : 0.14) && c.terra && H(c.vx, c.vz) < 2.5) via(); return i; }
    if (k === 'gira') { i.x = a * 0.2; i.z = b * 0.2; let d = Math.atan2(a, b) - c.yaw; d = Math.atan2(S(d), K(d)); if (Math.abs(d) < 0.06) via(); return i; }
    if (k === 'usa') { i.uso = true; i.usoGiu = this.st === 0; this.st = 1; if (this.t > (a || 0.06)) via(); return i; }
    if (k === 'salta') { if (a !== undefined) { const d = verso(a, b, 0.2), ux = (a - c.x) / (d || 1), uz = (b - c.z) / (d || 1); if (this.st === 0 && d > 1.1 && this.t < 3 && B.tocca(c, c.x + ux * 0.2, c.y - 0.3, c.z + uz * 0.2) && !B.tocca(c, c.x + ux * 0.65, c.y + 0.31, c.z + uz * 0.65)) return i; } if (this.st === 0) { i.salto = i.saltoGiu = true; this.st = 1; this.t = 0; } else { i.salto = this.t < 0.45; if (this.t > 0.12 && (c.terra || a === undefined)) { if (a === undefined || H(a - c.x, b - c.z) < 0.3) via(); else if (this.t > 2.5) { this.perso = { n: this.n, q, x: +c.x.toFixed(2), y: +c.y.toFixed(2), io: c.tipo }; } } } return i; }
    if (k === 'molla') { if (this.st === 0) { i.salto = true; const d = Math.hypot(a - c.x, b - c.z); void d; if (c.car >= v - 0.01) this.st = 1; } else { if (c.y > (this.y0 ?? 0) + 0.0) verso(a, b); if (!c.terra) this.fu = 1; if (this.fu && c.terra) { if (H(a - c.x, b - c.z) < 0.3) via(); } } return i; }
    if (k === 'vola') { i.salto = true; i.saltoGiu = this.t < dt * 1.5; if (this.t > 0.1) verso(a, b); if (this.t > v) via(); return i; }
    if (k === 'plana') { i.salto = true; if (verso(a, b) < 0.25 && (c.terra || this.p[this.n + 1]?.[0] !== 'va')) via(); else if (c.terra && this.t > 0.5) via(); return i; }
    if (k === 'tira') { i.x = Math.sign(a - c.x); i.z = (b - c.z) * 0.5; if (this.t > (v || 2) || Math.abs(a - c.x) < 0.4) via(); return i; }
    if (k === 'trae') { i.uso = true; const d = verso(a, b); if (this.t > v || (d < 0.15 && this.t > 1)) via(); return i; }
    if (k === 'appesa') { i.uso = true; if (this.st === 0) { i.saltoGiu = i.salto = true; this.st = 1; } i.salto = this.t < 0.5; if (this.fu === 2) i.uso = false; else if (c.attacco) { this.fu = 1; if (verso(a, b) < 0.25) this.fu = 2; } if (this.fu && !c.attacco && c.terra) via(); return i; }
    via(); return i;
  }
}
