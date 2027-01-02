// Il bot che monta le case mentre cadono: dice cosa farebbero le dita (I: x,y,z,yaw,presa,gira). M e' la sua memoria.
module.exports = function (c, d, M, I, react = 0.5, v = 0.9) {
  const H = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), a = c.p; I.x = I.y = I.z = 0; I.presa = false; I.gira = 0; I.yaw = M.yaw ?? I.yaw ?? 0; M.att ||= 0;
  const spingi = (ux, uz) => { const s = Math.sin(I.yaw), q = Math.cos(I.yaw); I.z = ux * s + uz * q; I.x = -ux * q + uz * s; };
  if (c.fase === 'vela') { const g = c.g, w = c.aliseo(); let tx = (-g.x / 2 - w.x) / 8.6, tz = (-g.z / 2 - w.z) / 8.6; const r = H(tx, tz); if (r > 1) { tx /= r; tz /= r; } spingi(tx, tz); I.y = c.d > c.alt * 0.7 ? 1 : 0; return; }
  if (c.fase !== 'aria') return;
  const vai = (x, y, z, lim = 1) => { const dx = x - a.x, dy = y - a.y, dz = z - a.z, r = H(dx, dz), k = cl(r / 6, 0, 1) * v * lim; spingi((dx / (r || 1)) * k, (dz / (r || 1)) * k); I.y = cl(dy / (dy > 0 ? 4 : 6), -1, 1) * v * (lim < 1 ? 0.8 : 1); };
  // round the house, not through it
  const giro = (x, z, tx, tz) => { const dx = tx - x, dz = tz - z, L = H(dx, dz) || 1, t = cl(-(x * dx + z * dz) / (L * L), 0, 1), r = H(x + dx * t, z + dz * t); if (r > 6.5 || t <= 0.02 || t >= 0.98) return null; const A = Math.atan2(x, z), b = Math.atan2(tx, tz), w = Math.atan2(Math.sin(b - A), Math.cos(b - A)), k = A + Math.sign(w || 1) * 0.7; return [Math.sin(k) * 9.5, Math.cos(k) * 9.5]; };
  if (M.att > 0) M.att -= d;
  else if (c.man) {
    const P = c.man, m = c.meta(), fuori = !P.d.dentro && !P.d.tetto && P.k !== 'camino'; if (c.manca(P)) { I.presa = true; M.p = null; M.att = react; } else { if (!m.ok) { I.gira = 1; M.att = 0.35; } const dx = m.x - P.x, dy = m.y - P.y, dz = m.z - P.z, r = H(dx, dy, dz), an = Math.atan2(m.x - a.x, m.z - a.z); if (H(m.x - a.x, m.z - a.z) > 6) I.yaw += Math.atan2(Math.sin(an - I.yaw), Math.cos(an - I.yaw)) * 0.08; let ty = a.y + dy, gx = a.x + dx, gz = a.z + dz; if (!fuori && H(dx, dz) > 2.2) ty = Math.max(ty, m.y + 5.5 + c.scala); const at = giro(a.x, a.z, gx, gz); if (fuori && at && r > 3) { gx = at[0]; gz = at[1]; } if (fuori && H(a.x, a.z) < 5.2 && r > 2.5 && a.y > -1) ty = a.y < 0.2 && H(a.x, a.z) < 4.5 ? a.y + 5 : Math.max(ty, c.cima + 3); vai(gx, ty, gz, r < 9 ? 0.62 : 1); }
  } else {
    const todo = c.P.filter((q) => (q.st === 'aria' || q.st === 'oca') && !c.manca(q) && !(q.d.tetto && c.P.some((e) => e.d.dentro && e.st !== 'casa')) && !(c.T.fulmini && q.d.ferro && !c.messo('parafulmine'))); let p = M.p;
    if (!p || p.st === 'casa' || !todo.includes(p)) { p = M.p = todo.sort((x, y) => H(x.x - a.x, x.y - a.y, x.z - a.z) - H(y.x - a.x, y.y - a.y, y.z - a.z))[0]; M.att = react; if (!p) { M.att = 0; vai(0, c.cima + 0.6, 0, 0.7); if (c.maniglia) I.presa = true; } }
    else if (Math.abs(a.x) < 4.2 && Math.abs(a.z) < 4 && a.y < c.cima && a.y > -0.5 && H(p.x - a.x, p.z - a.z) > 2) vai(a.x, c.cima + 2, a.z);
    else { let y = p.y; const r = H(p.x - a.x, p.z - a.z); if (H(a.x, a.z) < 6 && a.y < 9 && p.y < a.y && r > 4) y = Math.max(a.y, y); if (r > 0.5) I.yaw = Math.atan2(p.x - a.x, p.z - a.z); const u = p.st === 'oca' ? 0.9 : 0, vx = (p.x - (p.lx ?? p.x)) / d, vz = (p.z - (p.lz ?? p.z)) / d; p.lx = p.x; p.lz = p.z; vai(p.x + vx * u, y, p.z + vz * u); if (c.vicino() === p && H(c.v.x, c.v.y, c.v.z) < 9 && !(c.T.fulmini && p.d.ferro && c.ful < 5)) I.presa = true; }
  }
  // stuck somewhere: away, and up
  M.n = (M.n || 0) + 1; if (M.n % 150 === 0) { const s = (M.s ||= { x: 0, y: 0, z: 0 }); if (H(a.x - s.x, a.y - s.y, a.z - s.z) < 1.2 && !c.intera) M.su = 70; s.x = a.x; s.y = a.y; s.z = a.z; } if (M.su > 0) { M.su--; I.presa = false; const R = H(a.x, a.z) || 1; vai((a.x / R) * 14, a.y + (M.su > 45 ? 0 : 9), (a.z / R) * 14); }
  M.yaw = I.yaw;
};
