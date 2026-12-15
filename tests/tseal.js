// The temple seal guides the player: objective on the plateau, the song works from the whole plateau,
// a hint to come closer from further out, and the seal can be examined until it opens. Same for the wind whirl.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; Object.assign(g.save.flags, { gotGear: true }); g.save.objective = 'Raggiungi il Tempio delle Radici, a nord oltre la Selva Antica'; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => { const g = __game; window.toasts = []; const t = g.ui.toast.bind(g.ui); g.ui.toast = (m, ms) => { toasts.push(m); return t(m, ms); }; });
  // arriving on the plateau updates the objective
  const r1 = await E(() => { const g = __game; tp(0, -100, Math.PI); step(20); tp(0, -124, Math.PI); step(40); return [g.overworld.area, g.save.objective]; });
  ok('obiettivo sull\'altopiano', r1[0] === 'temple' && /sigillo/.test(r1[1]), r1);
  // the seal can be examined
  const r2 = await E(async () => { const g = __game, d = g.overworld.templeDoor; tp(d.x, d.z + 2.6, Math.PI); step(5); const e = g.findInteractable(); const label = e && e.interact.label; if (e) e.interact.do(); await autoUntil(() => g.mode === 'play', 200); return [label]; });
  ok('sigillo da esaminare', r2[0] === 'Esamina', r2);
  // too far: a hint, the temple stays shut
  const r3 = await E(async () => { const g = __game, d = g.overworld.templeDoor; tp(d.x, d.z + 38, Math.PI); step(5); toasts.length = 0; await g.onSong('awake'); return [!!g.save.flags.templeOpen, toasts.slice(-1)[0], +g.player.pos.distanceTo(d).toFixed(1)]; });
  ok('da lontano: invito ad avvicinarsi', !r3[0] && /Avvicinati/.test(r3[1] || ''), r3);
  // from the edge of the plateau (where the path ends) the real flute opens the seal
  const r4 = await E(async () => { const g = __game, d = g.overworld.templeDoor; tp(0, -124, Math.PI); step(10); const dist = +g.player.pos.distanceTo(d).toFixed(1);
    g.flute.open(); step(2); for (const k of [0, 2, 3, 4, 3, 1]) step(2, 1 / 30, ['Digit' + (k + 1)]);
    await autoUntil(() => g.save.flags.templeOpen && g.mode === 'play', 900); return [dist, !!g.save.flags.templeOpen]; });
  ok('il canto apre il sigillo dal bordo dell\'altopiano', r4[1] && r4[0] > 16, r4);
  const r5 = await E(() => { const g = __game, d = g.overworld.templeDoor; tp(d.x, d.z + 2.6, Math.PI); step(5); const e = g.findInteractable(); return e ? e.interact.label : null; });
  ok('dopo l\'apertura il sigillo non si esamina più', r5 !== 'Esamina', r5);
  // the wind whirl: a hint from below the cliffs
  const r6 = await E(async () => { const g = __game, w = g.overworld.windDoor; g.save.flags.ch2 = true; g.save.songs.breeze = true; tp(w.x, w.z + 34, Math.PI); step(5); toasts.length = 0; await g.onSong('breeze'); return [!!g.save.flags.windOpen, toasts.slice(-1)[0], +g.player.pos.distanceTo(w).toFixed(1)]; });
  ok('vortice: invito ad avvicinarsi', !r6[0] && /Avvicinati/.test(r6[1] || ''), r6);
  // the Great Tree after the boss: a hint from the meadow
  const r7 = await E(async () => { const g = __game; g.save.flags.bossDead = true; g.save.flags.windDone = false; tp(0, 104 - 36, 0); step(5); toasts.length = 0; await g.onSong('awake'); return [!!g.save.flags.ending, toasts.slice(-1)[0]]; });
  ok('Albero Madre: invito ad avvicinarsi', !r7[0] && /Avvicinati/.test(r7[1] || ''), r7);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
