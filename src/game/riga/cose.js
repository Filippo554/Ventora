// The Midnight Junk Dealer, rules only: boxes, weights, and what each thing can do once somebody is inside it. No pictures here, so that a bot can play it in node.
const S = Math.sin, K = Math.cos, H = Math.hypot, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const G = 22, RAGGIO = 99, LUCE = 5.2, TRAE = 6.5;
// half width, height, half depth, weight, speed, how high it hops. `forza`: how much it can shove. `ferro`: a magnet likes it. `stoffa`: flames do not.
export const COSE = {
  sedia: { w: 0.42, h: 0.62, d: 0.42, m: 2, v: 4.4, s: 1.35, forza: 3 }, molla: { w: 0.4, h: 0.72, d: 0.4, m: 1.5, v: 3.4, s: 0.5, su: 4.3, forza: 1 }, ombrello: { w: 0.28, h: 1.25, d: 0.28, m: 1, v: 4.2, s: 1.15, forza: 1, stoffa: 1 }, ferro: { w: 0.62, h: 0.6, d: 0.4, m: 5, v: 6.2, s: 0, forza: 5, ferro: 1 },
  teiera: { w: 0.4, h: 0.72, d: 0.4, m: 2, v: 3.9, s: 0.85, forza: 2 }, lampada: { w: 0.32, h: 1.2, d: 0.32, m: 1.5, v: 3.9, s: 1.05, forza: 1 }, calamita: { w: 0.4, h: 0.8, d: 0.3, m: 2, v: 3.9, s: 0.9, forza: 2 }, armadio: { w: 0.95, h: 2.5, d: 0.62, m: 14, v: 3.6, s: 0.55, forza: 14 },
  calzino: { w: 0.26, h: 0.62, d: 0.26, m: 0.4, v: 3.9, s: 0.72, forza: 0, stoffa: 1, solo: 1 }, tazza: { w: 0.3, h: 0.46, d: 0.3, m: 0.6, v: 4.1, s: 0.45, forza: 0, fragile: 2.3, solo: 1 }, pepe: { w: 0.24, h: 0.66, d: 0.24, m: 0.5, v: 4, s: 0.75, forza: 0, stoffa: 1, solo: 1 }, chiave: { w: 0.24, h: 0.78, d: 0.24, m: 0.8, v: 4, s: 0.7, forza: 0, ferro: 1, solo: 1 }, guanto: { w: 0.28, h: 0.62, d: 0.28, m: 0.4, v: 4, s: 0.75, forza: 0, stoffa: 1, solo: 1 }, ceppo: { w: 0.5, h: 0.34, d: 0.5, m: 3, v: 3.6, s: 0.5, forza: 1, solo: 1 },
  pentola: { w: 0.5, h: 0.62, d: 0.5, m: 5, ferro: 1, muta: 1 }, baule: { w: 0.55, h: 0.9, d: 0.5, m: 2.4, muta: 1 }, libro: { w: 0.5, h: 0.5, d: 0.42, m: 1.4, muta: 1 },
};
const PASSO = 0.3; // what one climbs without thinking about it
let seme = 0;
export class Cosa { constructor(tipo, x, y, z, o = {}) { const c = COSE[tipo]; Object.assign(this, { id: o.id || `${tipo}${seme++}`, tipo, c, x, y, z, vx: 0, vy: 0, vz: 0, w: c.w, h: c.h, d: c.d, m: c.m, yaw: o.yaw ?? Math.PI / 2, terra: false, su: null, sx: x, sy: y, sz: z, cad: y, car: 0, aperto: false, acceso: !!o.acceso, trae: false, attacco: null, getto: false, scatto: 0, sc0: 0, urto: 0, t: 0, ev: 0 }); } }

export class Bottega {
  constructor(L) {
    this.L = L; this.t = 0; this.eventi = []; this.S = (L.solidi || []).map((s, i) => ({ i, id: s.id, t: s.t || 'mobile', x: s.x, y: s.y, z: s.z ?? 0, w: s.w / 2, h: s.h, d: (s.d ?? 6.4) / 2, x0: s.x, y0: s.y, z0: s.z ?? 0, da: s.da, off: s.off, vel: s.vel || 2.2, resta: s.resta, k: 0, vx: 0, vy: 0, vz: 0, on: true, vita: 1, gira: s.gira })); this.C = L.cose.map((c) => new Cosa(c.t, c.x, c.y ?? 0, c.z ?? 0, c)); this.P = (L.piastre || []).map((p) => ({ ...p, z: p.z ?? 0, r: p.r || 0.7, on: false, k: 0 })); this.V = (L.venti || []).map((v) => ({ ...v, z: v.z ?? 0, d: (v.d ?? 3) / 2, w: v.w / 2 }));
    this.M = (L.mulini || []).map((m) => ({ ...m, z: m.z ?? 0, k: 0, on: false, a: 0 })); this.F = (L.fuochi || []).map((f) => ({ ...f, z: f.z ?? 0, r: f.r || 0.6, on: true, k: 1 })); this.B = (L.bottoni || []).map(([x, y, z = 0], i) => ({ i, x, y, z, preso: false })); this.meta = { z: 0, r: 1.1, ...L.meta }; this.solo = this.C.find((c) => (L.solo ? c.tipo === L.solo : c.c.solo)); this.io = this.C.find((c) => c.id === L.inizio || c.tipo === L.inizio) || this.C[0]; this.fatto = false; this.gocce = []; this.salti = 0; this.mira = null;
  }
  dici(e, o = {}) { this.eventi.push({ e, ...o }); }
  // ---------------------------------------------------------------- geometry
  attivo(id) { const neg = id[0] === '!', n = neg ? id.slice(1) : id, a = this.P.find((p) => p.id === n)?.on || this.M.find((m) => m.id === n)?.on || this.F.some((f) => f.id === n) && !this.F.some((f) => f.id === n && f.on) || false; return neg ? !a : a; }
  illuminato(s) { for (const c of this.C) if (c.tipo === 'lampada' && c.acceso) { const dx = Math.max(0, Math.abs(c.x - s.x) - s.w), dz = Math.max(0, Math.abs(c.z - s.z) - s.d), dy = Math.max(0, s.y - (c.y + 1), c.y - s.y - s.h); if (H(dx, dy, dz) < LUCE) return true; } return false; }
  // two things already one into the other may always come apart
  dentro(c, b) { return Math.abs(c.x - b.x) < c.w + b.w - 1e-4 && Math.abs(c.z - b.z) < c.d + b.d - 1e-4 && c.y < b.y + b.h - 1e-4 && c.y + c.h > b.y + 1e-4; }
  tocca(c, x, y, z, salta) {
    for (const s of this.S) { if (!s.on || s === salta) continue; if (Math.abs(x - s.x) < c.w + s.w && Math.abs(z - s.z) < c.d + s.d && y < s.y + s.h && y + c.h > s.y && !(s.off && this.dentro(c, s))) return s; }
    for (const o of this.C) { if (o === c || o === salta || o.via || (c.in && c.in === o)) continue; if (Math.abs(x - o.x) < c.w + o.w && Math.abs(z - o.z) < c.d + o.d && y < o.y + o.h && y + c.h > o.y && !this.dentro(c, o)) return o; }
    return null;
  }
  // along one axis, in small bites, climbing what is low and shoving what is light
  muovi(c, ax, q, spinge = true) {
    if (!q) return 0; const s0 = c[ax], n = Math.ceil(Math.abs(q) / 0.12), p = q / n; for (let i = 0; i < n; i++) {
      const x = c.x + (ax === 'x' ? p : 0), y = c.y + (ax === 'y' ? p : 0), z = c.z + (ax === 'z' ? p : 0), b = this.tocca(c, x, y, z); if (!b) { c.x = x; c.y = y; c.z = z; continue; }
      if (ax === 'y') { if (p < 0) { c.y = Math.max(c.y + p, b.y + b.h); if (c.y > s0 + 0.001 && c.y - s0 > PASSO) c.y = s0; c.su = b; } else if (b.c && !b.c.fisso) { const su = this.muovi(b, 'y', p); if (su > p * 0.5) { c.y += su; continue; } } return c[ax] - s0; }
      const sale = b.y + b.h - c.y; if (sale > 0 && sale <= (c.terra ? PASSO : 0.2) && (c.terra || c.vy < 2.5) && !this.tocca(c, x, b.y + b.h + 0.001, z)) { c.x = x; c.z = z; c.y = b.y + b.h; continue; }
      if (b.c && spinge && (c.c.forza ?? 0) >= b.m && !(b === this.io)) { const d = this.muovi(b, ax, p * 0.72, false); if (Math.abs(d) > Math.abs(p) * 0.3) { b.spinto = 0.2; c.spinge = 0.15; c[ax] += d; continue; } }
      c.urtoS = b; return c[ax] - s0;
    } return c[ax] - s0;
  }
  // ---------------------------------------------------------------- one tick. i: { x, z, salto, saltoGiu, uso, usoGiu }
  passo(dt, i = {}) {
    this.t += dt; const L = this.L; for (const p of this.P) { let m = 0; for (const c of this.C) if (!c.via && Math.abs(c.x - p.x) < p.r + c.w * 0.5 && Math.abs(c.z - p.z) < p.r + c.d * 0.5 && Math.abs(c.y - p.y) < 0.22) m += this.peso(c); const on = m >= p.peso || !!(p.resta && p.on); if (on !== p.on) { p.on = on; this.dici(on ? 'piastra' : 'piastraSu', { x: p.x, y: p.y, z: p.z }); } p.m = m; p.k += (on ? 1 : Math.min(0.6, m / p.peso) ) * 0 + ((on ? 1 : 0) - p.k) * Math.min(1, dt * 12); }
    for (const m of this.M) { if (m.acqua > 0) { m.acqua -= dt; m.k = Math.min(1, m.k + dt * 0.9); } else if (!m.resta || !m.on) m.k = Math.max(0, m.k - dt / (m.dura || 9)); const on = m.on ? m.k > 0.02 || !!m.resta : m.k > 0.5; if (on !== m.on) { m.on = on; this.dici(on ? 'mulino' : 'mulinoFermo', { x: m.x, y: m.y, z: m.z }); } m.a += dt * m.k * 5; }
    for (const s of this.S) { if (s.luce === undefined) s.luce = s.t === 'ombra'; if (s.luce) { const l = this.illuminato(s); if (l !== s.on) { if (l) { let libero = true; for (const c of this.C) if (Math.abs(c.x - s.x) < c.w + s.w && Math.abs(c.z - s.z) < c.d + s.d && c.y < s.y + s.h - 0.05 && c.y + c.h > s.y) libero = false; if (libero) { s.on = true; this.dici('luce', { x: s.x, y: s.y, z: s.z }); } } else { s.on = false; } } } if (s.off) this.piattaforma(s, dt); }
    const io = this.io; if (io && !this.fatto) this.guida(io, i, dt); for (const c of this.C) { c.ax = c.x; c.az = c.z; } for (const c of this.C) if (!c.via) this.corpo(c, dt, c === io); for (const c of this.C) { c.rx = Math.abs(c.x - c.ax) < 1 ? (c.x - c.ax) / dt : 0; c.rz = Math.abs(c.z - c.az) < 1 ? (c.z - c.az) / dt : 0; } this.acqua(dt); for (const f of this.F) f.k += ((f.on ? 1 : 0) - f.k) * Math.min(1, dt * 5);
    for (const b of this.B) if (!b.preso && io && H(io.x - b.x, io.y + io.h / 2 - b.y, io.z - b.z) < 0.45 + Math.max(io.w, io.h / 2)) { b.preso = true; this.dici('bottone', { i: b.i, x: b.x, y: b.y, z: b.z }); }
    const q = this.solo, me = this.meta; if (q && !this.fatto && !L.boss && Math.abs(q.x - me.x) < me.r && Math.abs(q.z - me.z) < (me.rz || 2.4) && Math.abs(q.y - me.y) < 0.9 && q.terra) { this.fatto = true; this.dici('fine'); }
  }
  // a thing weighs what it weighs, and what stands on it
  peso(c, n = 0) { let m = c.m; if (n < 4) for (const o of this.C) if (o !== c && o.su === c && o.terra) m += this.peso(o, n + 1); return m; }
  piattaforma(s, dt) {
    const on = s.da ? this.attivo(s.da) : true; if (on && s.resta) s.fermo = true; let v; if (s.gira) { v = 0.5 - 0.5 * K((this.t * Math.PI * 2) / s.gira); } else { const g = on || s.fermo ? 1 : 0, l = H(...s.off), p = (s.vel * dt) / l; v = s.k + lim(g - s.k, -p, p); }
    const nx = s.x0 + s.off[0] * v, ny = s.y0 + s.off[1] * v, nz = s.z0 + s.off[2] * v, dx = nx - s.x, dy = ny - s.y, dz = nz - s.z; if (!dx && !dy && !dz) { s.k = v; return; }
    // whoever stands on it rides; whoever is in the way stops it
    const sopra = this.C.filter((c) => c.su === s && c.terra); for (const c of this.C) { if (c.via || sopra.includes(c)) continue; if (Math.abs(nx - c.x) < c.w + s.w - 0.02 && Math.abs(nz - c.z) < c.d + s.d - 0.02 && c.y < ny + s.h - 0.02 && c.y + c.h > ny + 0.02) { if (dy < 0 || !this.libera(c, ny + s.h, s)) return; } }
    if (dy > 0) for (const c of sopra) if (this.tocca(c, c.x, c.y + dy, c.z, s)) { const b = this.tocca(c, c.x, c.y + dy, c.z, s); if (!b.c) return; }
    s.k = v; s.x = nx; s.y = ny; s.z = nz; for (const c of sopra) { c.y = ny + s.h; this.muovi(c, 'x', dx, false); this.muovi(c, 'z', dz, false); }
  }
  libera(c, y, s) { if (this.tocca(c, c.x, y, c.z, s)) return false; c.y = y; c.su = s; c.terra = true; return true; }
  // ---------------------------------------------------------------- the one with somebody inside
  guida(c, i, dt) {
    const k = c.c, mx = i.x || 0, mz = i.z || 0, l = H(mx, mz), q = l > 1 ? 1 / l : 1, ax = mx * q, az = mz * q, aria = !c.terra && !c.attacco; c.spinge = Math.max(0, (c.spinge || 0) - dt); if (l > 0.15 && !(c.trae && c.attacco)) { const y = Math.atan2(ax, az); let d = y - c.yaw; d = Math.atan2(S(d), K(d)); c.yaw += lim(d, -11 * dt, 11 * dt); }
    if (c.scatto > 0) { c.scatto -= dt; } else if (k.v) {
      if (c.tipo === 'ferro') { const a = l > 0.1 ? 9 : 3.2; c.vx += lim(ax * k.v - c.vx, -a * dt, a * dt); c.vz += lim(az * k.v - c.vz, -a * dt, a * dt); } // on a cushion of steam: slow to go, slow to stop
      else { const a = (c.terra ? 36 : 24) * dt, v = k.v * (c.car > 0.05 ? 0.35 : 1) * (c.attacco ? 0.85 : c.trae ? 0.6 : 1); c.vx += lim(ax * v - c.vx, -a, a); c.vz += lim(az * v - c.vz, -a, a); }
    }
    c.coy = c.terra ? 0.1 : Math.max(0, (c.coy || 0) - dt); c.buf = i.saltoGiu ? 0.12 : Math.max(0, (c.buf || 0) - dt); c.ris = Math.max(0, (c.ris || 0) - dt);
    const salta = (h) => { c.vy = Math.sqrt(2 * G * h); c.terra = false; c.su = null; c.coy = 0; c.buf = 0; c.attacco = null; this.salti++; this.dici('salto', { c, h }); };
    if (c.tipo === 'molla') { if (i.salto && c.terra) { c.car = Math.min(1, c.car + dt / 0.75); } else if (c.car > 0) { if (c.coy > 0) salta(k.s + (k.su - k.s) * c.car); c.car = 0; } }
    else if (c.tipo === 'ferro') { if (c.buf > 0 && c.ris <= 0) { c.buf = 0; c.ris = 0.9; c.scatto = 0.28; c.vx = S(c.yaw) * 10.5; c.vz = K(c.yaw) * 10.5; this.dici('vapore', { c }); } }
    else if (k.s && c.buf > 0 && c.coy > 0) salta(k.s);
    if (c.vy > 1.5 && !i.salto && c.tipo !== 'molla' && c.tipo !== 'ferro' && !c.vento) c.vy -= 24 * dt; // a short press is a short hop
    c.aperto = c.tipo === 'ombrello' && !c.terra && !!i.salto && (c.vy < 1.2 || c.aperto);
    if (c.tipo === 'sedia' && i.usoGiu && c.ris <= 0) { c.ris = 0.85; c.scatto = 0.3; c.carica = 0.34; c.vx = S(c.yaw) * 9.5; c.vz = K(c.yaw) * 9.5; this.dici('carica', { c }); }
    if (c.tipo === 'armadio' && i.usoGiu && c.ris <= 0) { c.ris = 0.8; this.dici('ante', { c }); }
    if (c.tipo === 'lampada' && i.usoGiu) { c.acceso = !c.acceso; this.dici(c.acceso ? 'clic' : 'clicSpento', { c }); }
    c.getto = c.tipo === 'teiera' && !!i.uso; c.trae = c.tipo === 'calamita' && !!i.uso; if (c.tipo === 'calamita') this.calamita(c, ax, az, dt, i); void aria;
  }
  // the magnet: walls of iron to climb, ceilings of iron to hang from, and iron things that come when called
  calamita(c, ax, az, dt, i) {
    const prima = c.attacco; c.attacco = null; if (!c.trae) return; for (const s of this.S) {
      if (!s.on || s.t !== 'metallo') continue; const dx = Math.abs(c.x - s.x) - c.w - s.w, dz = Math.abs(c.z - s.z) - c.d - s.d, sotto = s.y - (c.y + c.h), sopra = c.y - (s.y + s.h);
      if (dz < 0.0 && dx < 0.22 && dx > -0.1 && sopra < -0.02 && sotto < 0) { const lato = Math.sign(s.x - c.x); c.attacco = s; c.lato = 'x'; c.vx = lato * 2; c.vy = ax * lato * 3.3 + (Math.abs(ax) < 0.1 ? -az * 3.3 : 0); c.vz = Math.abs(ax) < 0.1 ? 0 : az * 2; break; } // towards it is up
      if (dx < 0 && dz < 0 && sotto < (prima === s ? 0.5 : 1.0) && sotto > -0.05) { c.attacco = s; c.lato = 'su'; c.vy = Math.min(6, 2 + sotto * 8); break; }
    }
    if (c.attacco && c.attacco !== prima) this.dici('attacco', { c }); void i;
    for (const o of this.C) { if (o === c || !o.c.ferro || o.via) continue; const dx = c.x - o.x, dy = (c.attacco ? c.y - o.h - 0.05 : c.y + 0.35) - o.y, dz = c.z - o.z, d = H(c.x - o.x, c.y + c.h / 2 - o.y - o.h / 2, dz); if (d > TRAE) { o.tirato = 0; continue; } o.tirato = 0.1; const v = o.m > 3 ? 4.2 : 7.5, a = 46 * dt, fx = lim(dx * 6, -v, v), fz = lim(dz * 6, -v, v); const vicino = H(dx, dz) < c.w + o.w + 0.25; if (c.y > o.y + 0.5 || c.attacco) { const fy = lim(dy * 6, -v, v); o.vy += lim(fy - o.vy, -a, a) + G * dt; o.vx += lim(fx - o.vx, -a, a); o.vz += lim(fz - o.vz, -a, a); } else if (!vicino) { o.vx += lim(fx - o.vx, -a * 0.5, a * 0.5); o.vz += lim(fz - o.vz, -a * 0.5, a * 0.5); if (o.terra && H(o.vx, o.vz) < 0.3) o.vy = 3.4; } }
  }
  corpo(c, dt, guidato) {
    const k = c.c; c.t += dt; c.tirato = Math.max(0, (c.tirato || 0) - dt); c.spinto = Math.max(0, (c.spinto || 0) - dt); if (!guidato) { const f = c.terra ? (c.su?.c ? 0 : c.tipo === 'ferro' ? 13 : 22) : 1.5; if (!c.tirato) { c.vx -= lim(c.vx, -f * dt, f * dt); c.vz -= lim(c.vz, -f * dt, f * dt); } c.trae = false; c.getto = false; c.aperto = false; c.attacco = null; c.car = 0; c.scatto = 0; }
    // what it stands on carries it
    const su = c.su; if (c.terra && su?.c && !su.via) { if (guidato) { if (su.rx) this.muovi(c, 'x', su.rx * dt, false); if (su.rz) this.muovi(c, 'z', su.rz * dt, false); } else if (!c.tirato) { c.vx = su.rx || 0; c.vz = su.rz || 0; } }
    c.vento = 0; if (!c.attacco) c.vy -= G * dt; if (c.aperto) { c.vy = Math.max(c.vy, -1.25); } for (const v of this.V) if ((!v.da || this.attivo(v.da)) && Math.abs(c.x - v.x) < v.w && Math.abs(c.z - v.z) < v.d && c.y > v.y - 0.3 && c.y < v.y + v.h) { if (c.aperto || (c.tipo === 'ombrello' && guidato && c.vento0 && !c.terra)) { c.vy = Math.min(v.f || 5, c.vy + (G + 16) * dt); c.vento = 1; } else if (c.m < 0.5 && !c.c.solo) c.vy += G * 0.5 * dt; } c.vento0 = c.vento;
    c.vy = Math.max(c.vy, -17); c.urtoS = null; const vx0 = c.vx, vz0 = c.vz; let m = this.muovi(c, 'x', c.vx * dt); if (c.urtoS) { this.scontro(c, c.urtoS, 'x', vx0); if (Math.abs(m) < Math.abs(c.vx * dt) * 0.5) c.vx *= c.scatto > 0 ? 0 : 0.2; } c.urtoS = null; m = this.muovi(c, 'z', c.vz * dt); if (c.urtoS) { this.scontro(c, c.urtoS, 'z', vz0); if (Math.abs(m) < Math.abs(c.vz * dt) * 0.5) c.vz *= 0.2; }
    if (c.carica > 0) c.carica -= dt; const eraT = c.terra, y0 = c.y, vy = c.vy; c.urtoS = null; m = this.muovi(c, 'y', c.vy * dt); if (Math.abs(m) < Math.abs(c.vy * dt) - 1e-6) { if (c.vy < 0) { c.terra = true; if (!eraT) { const h = (c.cad ?? c.y) - c.y; this.dici('atterra', { c, v: -vy, h, guidato }); if (k.fragile && h > k.fragile && !c.su?.morbido) { this.dici('rotto', { c, x: c.x, y: c.y, z: c.z }); this.torna(c); return; } } c.vy = 0; } else c.vy = 0; } else if (c.vy <= 0 || c.y > y0 + 1e-5) { c.terra = false; }
    if (c.terra || c.aperto || c.attacco || c.tirato) c.cad = c.y; else c.cad = Math.max(c.cad ?? c.y, c.y); if (c.terra && c.su && !c.su.c && !c.su.off && c.su.t !== 'ombra' && Math.abs(c.x - c.su.x) < c.su.w - 0.1) { c.sx = c.x; c.sy = c.y; c.sz = c.z; }
    for (const f of this.F) if (f.on && k.stoffa && H(c.x - f.x, c.z - f.z) < f.r + c.w && Math.abs(c.y - f.y) < 1) { const a = Math.atan2(c.x - f.x, c.z - f.z); c.vx = S(a) * 7; c.vz = K(a) * 7; c.vy = 4; c.scatto = 0.18; c.terra = false; if (!(c.brucia > this.t - 0.5)) this.dici('brucia', { c, x: f.x, y: f.y, z: f.z }); c.brucia = this.t; }
    { const zz = (this.L.zz ?? 3.15) - c.d; if (Math.abs(c.z) > zz) { c.z = lim(c.z, -zz, zz); c.vz = 0; } } if (c.y < (this.L.fondo ?? -7)) { this.dici('caduta', { c, guidato }); this.torna(c); }
  }
  torna(c) { c.x = c.sx; c.y = c.sy + 0.02; c.z = c.sz; c.vx = c.vy = c.vz = 0; c.cad = c.y; c.terra = false; c.su = null; c.scatto = 0; c.car = 0; c.tornato = this.t; let n = 0; while (this.tocca(c, c.x, c.y, c.z) && n++ < 30) c.y += 0.2; }
  // what happens when something in a hurry meets something
  scontro(c, b, ax, v) {
    if (b.c) { if (c.carica > 0 && b.m <= 6) { b.vx += S(c.yaw) * 6.5 / Math.max(1, b.m * 0.6); b.vz += K(c.yaw) * 6.5 / Math.max(1, b.m * 0.6); b.vy = 2.5; c.carica = 0; c.scatto = 0; this.dici('spinta', { c, b }); } else if (Math.abs(v) > 7 && c.tipo === 'ferro') { b.vx += (ax === 'x' ? v : 0) * 0.5; b.vz += (ax === 'z' ? v : 0) * 0.5; this.dici('spinta', { c, b }); } return; }
    if (b.t === 'cassa' && !b.duro && this.L.id !== 'asta' && (c.carica > 0 || (c.tipo === 'armadio' && Math.abs(v) > 1.5) || (c.tipo === 'ferro' && Math.abs(v) > 8))) { b.on = false; this.dici('cassa', { s: b, x: b.x, y: b.y + b.h / 2, z: b.z }); return; }
    if (b.t === 'cera' && c.tipo === 'ferro' && c === this.io) { b.vita -= Math.abs(v) > 7 ? 0.25 : 0.02; if (b.vita <= 0) { b.on = false; this.dici('cera', { s: b, x: b.x, y: b.y + b.h / 2, z: b.z }); } else if (!(b.fuma > this.t - 0.2)) { b.fuma = this.t; this.dici('fonde', { s: b, x: c.x, y: c.y + 0.3, z: c.z }); } return; }
    if (Math.abs(v) > 7.5) this.dici('botta', { c });
  }
  acqua(dt) {
    const c = this.io; if (c?.getto) { c.gt = (c.gt || 0) + dt; while (c.gt > 0.025) { c.gt -= 0.025; const a = c.yaw; this.gocce.push({ x: c.x + S(a) * 0.5, y: c.y + 0.62, z: c.z + K(a) * 0.5, vx: S(a) * 7.6 + c.vx * 0.5, vy: 3.3, vz: K(a) * 7.6 + c.vz * 0.5, t: 0 }); } }
    for (const g of this.gocce) { g.t += dt; g.vy -= 12 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; for (const m of this.M) if (H(g.x - m.x, g.y - m.y, g.z - m.z) < (m.r || 0.9)) { m.acqua = 0.25; g.t = 9; } for (const f of this.F) if (f.on && H(g.x - f.x, g.z - f.z) < 0.7 && Math.abs(g.y - f.y - 0.5) < 0.9) { f.vita = (f.vita ?? 1) - 0.07; g.t = 9; if (f.vita <= 0) { f.on = false; this.dici('spento', { x: f.x, y: f.y, z: f.z }); } } if (g.t < 9) for (const s of this.S) if (s.on && Math.abs(g.x - s.x) < s.w && Math.abs(g.z - s.z) < s.d && g.y > s.y && g.y < s.y + s.h) { g.t = 9; g.urto = 1; break; } } this.gocce = this.gocce.filter((g) => g.t < 1.5 && g.y > -9);
  }
  // ---------------------------------------------------------------- from one thing to the next
  vicine() { const c = this.io; return this.C.filter((o) => o !== c && !o.c.muta && !o.via && H(o.x - c.x, o.y - c.y, o.z - c.z) < RAGGIO); }
  // the one you are looking at: near, and more or less where you point
  scegli(dx, dz, prossima) { const c = this.io, V = this.vicine(); if (!V.length) return (this.mira = null); if (prossima && this.mira) { const o = V.sort((a, b) => a.x - b.x || a.z - b.z), i = o.indexOf(this.mira); this.fissa = this.t + 4; return (this.mira = o[(i + 1) % o.length]); } if (this.mira && V.includes(this.mira) && this.fissa > this.t) return this.mira; let b = null, bv = 1e9; for (const o of V) { const ex = o.x - c.x, ez = o.z - c.z, ey = o.y - c.y, d = H(ex, ey, ez) || 1, v = d * (1.35 - ((ex * dx + ez * dz) / d) * 0.75) - (o === this.mira ? 0.7 : 0); if (v < bv) { bv = v; b = o; } } return (this.mira = b); }
  entra(o) { if (!o || o === this.io || o.c.muta) return false; const p = this.io; p.trae = p.getto = p.aperto = false; p.car = 0; p.scatto = 0; if (p.tipo === 'calamita') p.attacco = null; this.io = o; o.ris = 0; o.buf = 0; this.mira = null; this.fissa = 0; this.dici('entra', { da: p, c: o }); return true; }
}
