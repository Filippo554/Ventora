// The first afternoon: the clock stands still in dialogues, stops at a golden 0.67 before the first temple,
// no rain and no night bones until then; afterwards (or with the Canto del Sole) the day runs again.
// (the hero is kept topped up and briefly invulnerable in every long wait: a stray slime must not end the run early)
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.flags.gotGear = true; g.overworld.sky.time = 0.36; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // dialogue: the clock stands still
  const r1 = await E(() => { const g = __game, sky = g.overworld.sky; const t0 = sky.time; g.mode = 'dialog'; step(30 * 60, 1 / 10); const t1 = sky.time; g.mode = 'play'; return [+t0.toFixed(4), +t1.toFixed(4)]; });
  ok('il tempo non passa durante un dialogo', r1[0] === r1[1], r1);
  // 15 minutes of play: the sun stops at 0.67, clear sky, no bones
  const r2 = await E(() => { const g = __game, ow = g.overworld; tp(40, 2, 0); let sk = 0; for (let i = 0; i < 900; i++) { g.save.hp = g.save.maxHp; g.player.iframes = 3; step(10, 1 / 10); if (ow.entities.some((e) => e.nightSkeleton)) sk++; }
    return [+ow.sky.time.toFixed(3), ow.weather.state, sk, +ow.weather.w.toFixed(2), g.mode, ow.areaAt(40, 2)]; });
  ok('primo pomeriggio: sole fermo a 0,67, sereno, niente scheletri', r2[0] >= 0.665 && r2[0] < 0.68 && r2[1] === 'clear' && r2[2] === 0 && r2[4] === 'play' && r2[5] === 'field', r2);
  // the Canto del Sole still moves the day
  const r3 = await E(async () => { const g = __game; g.save.songs.sun = true; await g.onSong('sun'); await autoUntil(() => g.mode === 'play', 200); const t = g.overworld.sky.time; for (let i = 0; i < 60; i++) { g.save.hp = g.save.maxHp; g.player.iframes = 3; step(10); } return [!!g.save.flags.usedSun, +t.toFixed(3), +g.overworld.sky.time.toFixed(3)]; });
  ok('il Canto del Sole fa scorrere il giorno', r3[0] && r3[2] !== r3[1], r3);
  // after the temple opens the clock runs again, and the weather can change
  const r4 = await E(() => { const g = __game, ow = g.overworld; g.save.hp = g.save.maxHp; g.save.flags.usedSun = false; g.save.flags.templeOpen = true; ow.sky.time = 0.67; for (let i = 0; i < 90; i++) { g.save.hp = g.save.maxHp; g.player.iframes = 3; step(10); } const t = ow.sky.time; ow.weather.set('clear', true); ow.weather.timer = 0.01; step(3); return [+t.toFixed(4), ow.weather.state, g.mode]; });
  ok('dopo il tempio il giorno scorre e il meteo cambia', r4[0] > 0.68 && r4[1] !== 'clear' && r4[2] === 'play', r4);
  // night bones only once the first temple has been visited
  const r5 = await E(() => { const g = __game, ow = g.overworld; ow.weather.set('clear', true); ow.sky.time = 0.92; tp(40, 2, 0); ow.nightT = 0; for (let i = 0; i < 60; i++) { g.save.hp = g.save.maxHp; g.player.iframes = 3; ow.nightT = 0; step(5); } const before = ow.entities.filter((e) => e.nightSkeleton).length;
    g.save.flags.dungeonVisited = true; for (let i = 0; i < 90; i++) { g.save.hp = g.save.maxHp; g.player.iframes = 3; ow.nightT = 0; step(5); } return [before, ow.entities.filter((e) => e.nightSkeleton).length]; });
  ok('scheletri solo dopo aver visitato il tempio', r5[0] === 0 && r5[1] > 0, r5);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
