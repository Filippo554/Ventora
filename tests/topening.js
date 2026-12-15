// The first minute: no control (and no area title) during the opening narration, Arin then faces Orla, the
// area title follows the narration, an attack with empty hands says why (once in 5 s), the prompt names Orla,
// the NPC markers grow with the distance.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { __game.audio.init(); document.getElementById('b-new').click(); });
  // wait for the first line of the narration, without advancing it
  const r1 = await E(async () => { const g = __game; let k = 0; while (!g.ui.dlgResolve && k++ < 400) { step(1); await tick(20); }
    const m = g.mode, x0 = g.player.pos.clone(); step(60, 1 / 60, ['KeyW']); const moved = g.player.pos.distanceTo(x0);
    const area = +getComputedStyle(document.getElementById('area')).opacity; return [k < 400, m, +moved.toFixed(3), area]; });
  ok('durante la narrazione niente controlli né titolo d\'area', r1[0] && r1[1] !== 'play' && r1[2] < 0.05 && r1[3] < 0.05, r1);
  // the narration ends: Arin faces Orla, the village title shows
  const r2 = await E(async () => { const g = __game; await autoUntil(() => g.mode === 'play' && g.save.objective.startsWith('Parla'), 600);
    const P = g.player; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), ox = -12 - P.pos.x, oz = 57 - P.pos.z, ol = Math.hypot(ox, oz);
    const ang = Math.acos((fx * ox + fz * oz) / ol) * 180 / Math.PI; let seen = 0;
    for (let i = 0; i < 40; i++) { step(3); await tick(30); seen = Math.max(seen, +getComputedStyle(document.getElementById('area')).opacity); }
    return [g.mode, +ang.toFixed(1), +seen.toFixed(2), document.getElementById('area').textContent.trim().slice(0, 30)]; });
  ok('finita la narrazione Arin guarda Orla e compare il titolo', r2[0] === 'play' && r2[1] < 15 && r2[2] > 0.3, r2);
  // an attack with empty hands
  const r3 = await E(() => { const g = __game; const t = document.getElementById('toast'); t.textContent = ''; g.input.lockFailed = true;
    step(1, 1 / 60, ['KeyJ']); const a = t.textContent; t.textContent = ''; step(30); step(1, 1 / 60, ['KeyJ']); const b2 = t.textContent; g.input.lockFailed = false; return [a, b2]; });
  ok('attacco senza spada: un avviso, non ripetuto entro 5 s', /spada/.test(r3[0]) && r3[1] === '', r3);
  // the prompt next to Orla, the marker size
  const r4 = await E(() => { const g = __game; tp(-12, 59.2, Math.PI); step(10); const txt = document.getElementById('prompttxt')?.textContent || '';
    const mk = g.markers.find((x) => x.e.def && x.e.def.id === 'orla') || g.markers[0]; const near = mk ? +mk.m.scale.x.toFixed(2) : null;
    tp(-12, 20, 0); step(10); const far = mk ? +mk.m.scale.x.toFixed(2) : null; return [txt, near, far, mk && mk.m.visible]; });
  ok('vicino a Orla il comando dice «Parla con la Maestra Orla»', r4[0] === 'Parla con la Maestra Orla', r4);
  ok('il segnalino cresce con la distanza', r4[1] >= 1 && r4[2] > r4[1], r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
