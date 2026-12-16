// Bestiary: kills are recorded per species, bosses unlock from story flags, the "Creature" tab lists them
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  r.push(await E(() => { const g = __game; return ['salvataggio senza bestiario', !g.save.bestiary || Object.keys(g.save.bestiary).length === 0]; }));
  // defeat a slime and a bramble knight from the field
  r.push(await E(() => {
    const g = __game, L = g.level, kinds = {};
    for (const e of L.entities) if (e.enemy && e.alive && e.bestiaryId && !kinds[e.bestiaryId]) { kinds[e.bestiaryId] = e; }
    for (const id of ['gelatina', 'cavaliere']) { const e = kinds[id]; if (e) { e.state = 'recover'; e.invuln = 0; e.hurt(99, { kind: 'spin' }); } }
    step(5);
    return ['vittorie registrate', JSON.stringify(g.save.bestiary || {}), (g.save.bestiary || {}).gelatina >= 1];
  }));
  r.push(await E(() => { const g = __game; g.save.flags.bossDead = true; g.pause(); g.ui.openPauseTab('beast'); step(2); const el = document.getElementById('p-beast'); const ok = el.querySelectorAll('.beast.ok').length; return ['scheda Creature', !el.classList.contains('hide'), ok, /Creature conosciute: <b>\d+<\/b> su 10/.test(el.innerHTML), el.querySelectorAll('.beast').length]; }));
  await E(() => { __norender = false; }); await shot('beast_tab'); await E(() => { __norender = true; });
  // images load
  r.push(await E(async () => { const imgs = [...document.querySelectorAll('#p-beast img')]; await new Promise((res) => setTimeout(res, 800)); return ['immagini', imgs.length, imgs.filter((i) => i.complete && i.naturalWidth > 0).length]; }));
  // the tab survives reopening the pause menu
  r.push(await E(() => { const g = __game; g.resume(); step(2); g.pause(); step(2); const el = document.getElementById('p-beast'); return ['riapertura', el.classList.contains('hide') || el.querySelectorAll('.beast').length === 10]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
