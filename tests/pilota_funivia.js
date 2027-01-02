// A hand for the last cabin: knows arithmetic, and sits next to people. M is its memory.
module.exports = function pilota(c, d, M, SEDI) {
  const I = c.in, a = c.a, KT = 0.029; I.x = 0; I.freno = false; I.ascolta = false; M.t = (M.t || 0) + d; if (!c.via || c.fine || c.pausa) return; const va = (x, q = 0.08) => { const k = x - a.x; if (Math.abs(k) < q) return true; I.x = Math.max(-1, Math.min(1, k * 5)); return false; };
  if (c.modo === 'spinta') { I.x = c.w > 0 ? 1 : -1; return; }
  const gel = c.gel.find((g) => !g.f && g.v), senza = c.somma - a.m * a.x, T = c.avviso, ven = T && T.t > -1.6 && T.t < T.d ? (T.k * T.a) / KT : 0;
  if (c.modo === 'ultima') { if (c.raccolti >= 7) { if (va(c.T_.x - 0.9)) I.ascolta = true; return; } if (c.man) { if (va(1.2)) c.mano(); return; } const p = c.P.find((q) => q.st === 'siede'); if (p && va(p.x)) c.mano(); return; }
  // ice first: leave her level, go up, hit, come down
  if (a.tetto > 0 || a.sale) { if (a.sale) return; if (gel) { if (va(0.75, 0.3)) c.batti(); } else if (va(2.62, 0.3)) c.sale(-1); return; }
  const pil = c.prossimoPilone; if (pil < 22 && (Math.abs(c.w) > 0.12 || pil < 9)) I.freno = true;
  // something to carry, decided before
  if (M.via) { const v = M.via; M.viaT = (M.viaT || 0) + d; if (M.viaT > 9) { if (c.man?.b) c.mano(); M.via = null; M.viaT = 0; return; } if (!c.man) { if (v.fa) { M.via = null; M.viaT = 0; return; } const o = v.p || v.b; if (va(o.x, 0.07)) { const q = c.vicino(); if (q && (q.p || q.b) === o) { c.mano(); v.fa = 1; } else { M.via = null; M.viaT = 0; } } return; } if (c.man.p && c.man.p !== v.p) { const l = SEDI.map((x, i) => [Math.abs(x - a.x), i]).filter(([, i]) => c.libero(i)).sort((x, y) => x[0] - y[0])[0]; if (l && va(SEDI[l[1]])) c.mano(); return; } if (va(v.p ? SEDI[v.i] : v.x, 0.1)) c.mano(); return; }
  if (c.man) { if (c.man.b) c.mano(); else { const l = SEDI.map((x, i) => [Math.abs(x - a.x), i]).filter(([, i]) => c.libero(i)).sort((x, y) => x[0] - y[0])[0]; if (l && va(SEDI[l[1]])) c.mano(); } return; }
  const meglio = (fa) => { let b = null; const prova = (o, s, x, m) => { const r = Math.abs(senza + m * (x - o.x) + fa) + Math.abs(x - o.x) * 0.1; if (!b || r < b.r) b = { ...s, r }; }; for (const p of c.P) { if (p.g.sp === 'nessuno' || p.st !== 'siede') continue; for (let i = 0; i < 8; i++) if (c.libero(i)) { const w = c.voglia(p); if (w && w.chi.sede >= 0) { const g = Math.abs(i - w.chi.sede), st = (i < 4) === (w.chi.sede < 4); if (w.lontano ? g < 3 : !(g === 1 && st)) continue; } prova(p, { p, i }, SEDI[i], p.b + p.c); } } for (const o of c.B) for (let x = -2.6; x <= 2.6; x += 0.4) prova(o, { b: o, x }, x, o.m); return b; };
  if (gel) { const r = senza + a.m * 1.0; if (Math.abs(r) * KT > 0.16) { const b = meglio(a.m * 1.0); if (b && b.r < Math.abs(r) - 0.6) { M.via = b; return; } } if (Math.abs(c.th) < 0.24 && va(2.62, 0.3)) c.sale(1); return; }
  const giusto = Math.max(-3, Math.min(3, -(senza + ven) / a.m)); if (T && T.t < T.d) { va(giusto); return; }
  // whoever wants to sit by somebody
  for (const p of c.P) if (p.s >= 1 && p.st === 'siede' && !c.contento(p)) { const w = c.voglia(p); if (w && !w.lontano) for (const s of [-1, 1]) { const i = w.chi.sede + s; if (i >= 0 && i < 8 && (i < 4) === (w.chi.sede < 4) && c.libero(i)) { M.via = { p, i }; return; } } }
  // who can be listened to without tipping everybody over
  const q = c.P.filter((p) => p.s < 1 && p.st === 'siede').map((p) => { const x = Math.max(p.x - 0.6, Math.min(p.x + 0.6, giusto)); return { p, x, r: Math.abs(senza + a.m * x) * KT }; }).sort((x, y) => x.r - y.r)[0];
  if (q && q.r < (M.t > 30 ? 0.28 : 0.2) && pil > 10) { if (va(q.x, 0.12) || c.orecchio() === q.p) { I.ascolta = true; if (Math.abs(c.th) > 0.3) va(giusto); } return; }
  if (q || Math.abs(senza) * KT > 0.2) { const b = meglio(q ? a.m * q.p.x * 0.6 : 0); if (b && pil > 16 && b.r < Math.abs(senza) - 0.5) { M.via = b; return; } } va(giusto);
};
