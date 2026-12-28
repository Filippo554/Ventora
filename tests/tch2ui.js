// Chapter 2 extras: journal, achievements, area music, wisp look, error notice
const fs = require('fs');
const open = require('./h.js'); const auto = require('./auto.js');
const OUT = process.env.SHOTS || '/tmp/claude-0/s/390856239939/scratchpad/look';
(async () => {
  const { b, p, logs } = await open({ settings: { quality: process.env.Q || 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true, bossDead: true, ending: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // journal before chapter 2
  let j = await E(() => __game.ui.journalHTML());
  ok('diario: capitolo 2 da scoprire', /Capitolo 2 · \?\?\?/.test(j) && /q done.*Capitolo 1/.test(j.replace(/\n/g, ' ')));
  await E(() => { const g = __game; g.save.flags.ch2 = true; g.save.objective = 'Parla con Gino, al mulino a ovest del villaggio'; });
  j = await E(() => __game.ui.journalHTML());
  ok('diario: capitolo 2 in corso con obiettivo', /q on"><div class="qh"><b>Capitolo 2 · Il Cuore dei Venti/.test(j) && /Parla con Gino/.test(j));
  // achievements: chapter 2 entries unlock from the save state
  await E(() => { const g = __game; g.save.songs.breeze = true; g.save.flags.windOpen = true; g.save.items.gauntlet = true; g.save.dungeon2.flags.ball = true; g.save.flags.windBossDead = true; g.save.flags.windDone = true; for (let i = 0; i < 3; i++) g.ach.update(1.1); });
  const got = await E(() => ['brezza', 'venti', 'guanto', 'sfera', 'strix', 'mulino'].filter((k) => __game.ach.got[k]));
  ok('traguardi capitolo 2', got.length === 6, got);
  ok('traguardi totali', await E(() => __game.ach.html().replace(/<[^>]+>/g, '').match(/su \d\d/) !== null));
  // music by area: cliffs and wind temple
  const mus = await E(async () => { const g = __game; const out = []; const orig = g.audio.playMusic.bind(g.audio); g.audio.playMusic = (n, f) => { out.push(n); return orig(n, f); };
    g.overworld.sky.time = 0.4; tp(118, -58, 0); for (let i = 0; i < 40; i++) step(3); g.updateMusic(true);
    return [g.overworld.area, out.slice(-1)[0]]; });
  ok('musica sulle rupi', mus[0] === 'cliffs' && mus[1] === 'cliffs', mus);
  await E(() => __game.enterDungeon(false, 'dungeon2'));
  await E(() => autoUntil(() => __game.level.name === 'dungeon2' && __game.mode === 'play', 400));
  const m2 = await E(() => { const g = __game; g.updateMusic(true); return [g.dungeon.music, g.audio.track ? g.audio.track.name : g.audio.pendingTrack]; });
  ok('musica nel Tempio dei Venti', m2[0] === 'wind' && m2[1] === 'wind', m2);
  // gust whoosh: count breeze sounds while standing in a hall
  const whoosh = await E(() => { const g = __game; let n = 0; const orig = g.audio.play.bind(g.audio); g.audio.play = (name, o) => { if (name === 'breeze') n++; return orig(name, o); }; tp(0, 70, 0); for (let i = 0; i < 300; i++) step(1); g.audio.play = orig; return n; });
  ok('soffi delle raffiche', whoosh > 0, whoosh);
  // wisp: tail is a trail of puffs
  const w = await E(() => { const g = __game; const W = g.dungeon.entities.find((e) => e.trail); return W ? [W.trail.length, W.tail.children.length] : null; });
  ok('folletto con scia', w && w[0] === 5 && w[1] === 5, w);
  // error notice
  const en = await E(async () => { setTimeout(() => { throw new Error('prova di errore'); }, 0); await new Promise((r) => setTimeout(r, 200)); const el = document.getElementById('errnote'); return [el.classList.contains('on'), el.textContent.slice(-60), (window.__errors || []).length]; });
  ok('avviso errore', en[0] && /prova di errore/.test(en[1]), en);
  const benign = await E(async () => { const n = window.__errors.length; setTimeout(() => { throw new Error('ResizeObserver loop limit exceeded'); }, 0); await new Promise((r) => setTimeout(r, 200)); return window.__errors.length - n; });
  ok('errori innocui ignorati', benign === 0, benign);
  console.log(res.join('\n'));
  console.log(logs.filter((l) => !/GPU stall|log:|prova di errore|ResizeObserver/.test(l)).slice(0, 10).join('\n') || 'nessun errore');
  await b.close();
})();
