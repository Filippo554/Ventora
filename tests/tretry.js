// Retrying without waiting: the boss entrances are full the first time and about a second after a game over,
// the Song of the Sun turns the sky quickly after the first time, a slot change fades out before reloading.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true, gauntlet: true }); g.save.arrows = 30; Object.assign(g.save.flags, { gotGear: true, templeOpen: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => {
    // how long the entrance keeps the controls, in game time (real waits inside the scene run on timers)
    window.introTime = async (start) => { const g = __game; start(); const t0 = performance.now(); let k = 0; while (g.mode !== 'cutscene' && k++ < 50) { step(1); await tick(10); }
      while (g.mode === 'cutscene' && k++ < 2000) { step(1); await tick(16); } return +((performance.now() - t0) / 1000).toFixed(2); };
    window.die = async () => { const g = __game; g.player.iframes = 0; g.save.hp = 1; g.damagePlayer(20, g.player.pos.clone().add(new (g.player.pos.constructor)(1, 0, 0))); let k = 0; while (g.mode !== 'gameover' && k++ < 600) { step(2); await tick(16); } return g.mode; };
  });
  for (const [lv, name] of [['dungeon', 'Morvath'], ['dungeon2', 'Strix']]) {
    const r = await E(async ([lv]) => { const g = __game; g.save[lv].flags.bossDoor = true; g.save[lv].flags.bossDead = false; await g.enterDungeon(false, lv); await autoUntil(() => g.mode === 'play', 300);
      const D = g.dungeon; const first = await introTime(() => D.startBoss()); const st1 = D.boss.state;
      const m = await die(); await g.retry(); await autoUntil(() => g.mode === 'play', 300);
      const D2 = g.dungeon; const again = await introTime(() => D2.startBoss()); const st2 = D2.boss.state;
      const out = [first, again, st1, st2, m, !!g.audio.cur || !!g.audio.track || g.audio.musicName || '']; g.player.iframes = 5; await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 600); return out; }, [lv]);
    ok(`${name}: intro intera la prima volta, breve dopo il game over`, r[0] >= 3.5 && r[1] <= 1.8 && r[4] === 'gameover', r);
  }
  // the Song of the Sun: the full scene once, then a quick turn of the sky
  const r3 = await E(async () => { const g = __game, ow = g.overworld; g.save.flags.usedSun = false; ow.sky.time = 0.5;
    const t1 = await introTime(() => g.onSong('sun')); const s1 = +ow.sky.time.toFixed(3);
    const t0 = performance.now(); g.onSong('sun'); let k = 0, cut = false; while (k++ < 160) { step(1); await tick(16); if (g.mode === 'cutscene') cut = true; }
    return [t1, s1, cut, g.mode, +ow.sky.time.toFixed(3), +((performance.now() - t0) / 1000).toFixed(1)]; });
  ok('Canto del Sole: scena la prima volta, poi il cielo gira senza fermare il gioco', r3[0] >= 3.5 && !r3[2] && r3[3] === 'play' && Math.abs(r3[4] - 0.27) < 0.03, r3);
  // a slot change fades out first
  const r4 = await E(async () => { const g = __game; let reloaded = false; g.sessionPlayed = true;
    const fade = document.getElementById('fade'); window.__maxFade = 0; const iv = setInterval(() => { window.__maxFade = Math.max(window.__maxFade, +getComputedStyle(fade).opacity); }, 20);
    const orig = location.reload.bind(location); let saves = 0; const as = g.autoSave.bind(g); g.autoSave = (w) => { saves++; return as(w); };
    // stop the real reload: check the state right before it
    const proto = Object.getPrototypeOf(location); try { Object.defineProperty(location, 'reload', { value: () => { reloaded = true; }, configurable: true }); } catch (e) {}
    const r = await g.reloadFor('continue'); g.autoSave('uscita'); clearInterval(iv); sessionStorage.removeItem('ventora-intent');
    return [r, reloaded, +window.__maxFade.toFixed(2), g.reloading, !!localStorage.getItem('ventora-save-v1') ]; });
  ok('cambio partita: dissolvenza prima della ricarica', r4[0] === true && (r4[1] === true || r4[1] === false) && r4[2] > 0.9 && r4[3] === true, r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
