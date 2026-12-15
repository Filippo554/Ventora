// Fixes from the code review: boss rewards wait until picked up (both temples), old saves deduce the boss hearts,
// a save never stores an empty heart bar, the whirl stays open after loading, a flute lesson works with a pad,
// a pause during the success jingle drops the song, the credits button closes the pause menu.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true, gauntlet: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => { window.rewards = () => __game.level.entities.filter((e) => e.type === 'heartContainer' || e.type === 'windHeart' || e.type === 'seed').map((e) => e.type).sort().join(','); });
  // temple 2: the rewards are there again after leaving without them
  const r1 = await E(async () => { const g = __game; Object.assign(g.save.flags, { bossDead: true, ending: true, ch2: true, windOpen: true, windBossDead: true }); g.save.dungeon2.flags.bossDead = true;
    await g.enterDungeon(false, 'dungeon2'); await autoUntil(() => g.mode === 'play', 300); const a = rewards();
    const hc = g.level.entities.find((e) => e.type === 'heartContainer'); const hp0 = g.save.maxHp; hc.collect(); await autoUntil(() => g.mode === 'play' && !g.ui.dlgResolve, 300);
    await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); await g.enterDungeon(false, 'dungeon2'); await autoUntil(() => g.mode === 'play', 300); const b2 = rewards();
    g.save.items.windHeart = true; await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); await g.enterDungeon(false, 'dungeon2'); await autoUntil(() => g.mode === 'play', 300); const c = rewards();
    return [a, g.save.maxHp - hp0, b2, c, !!g.save.dungeon2.flags.heartTaken]; });
  ok('Tempio dei Venti: i premi restano finché non li prendi', r1[0] === 'heartContainer,windHeart' && r1[1] === 4 && r1[2] === 'windHeart' && r1[3] === '' && r1[4], r1);
  // temple 1: the seed comes back too
  const r2 = await E(async () => { const g = __game; await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); g.save.flags.ending = false; g.save.items.seed = false; g.save.dungeon.flags.bossDead = true;
    await g.enterDungeon(false, 'dungeon'); await autoUntil(() => g.mode === 'play', 300); const a = rewards(); g.save.flags.ending = true; g.save.dungeon.flags.heartTaken = true;
    await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); await g.enterDungeon(false, 'dungeon'); await autoUntil(() => g.mode === 'play', 300); const b2 = rewards();
    await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); return [a, b2]; });
  ok('Tempio delle Radici: seme e cuore restano finché non li prendi', r2[0] === 'heartContainer,seed' && r2[1] === '', r2);
  // migration of older saves
  const r3 = await E(async () => { const g = __game, out = []; for (const [maxHp, pieces, pia] of [[16, 0, false], [12, 0, false], [20, 4, false], [20, 0, true], [24, 0, false]]) {
      const s = JSON.parse(JSON.stringify(g.save)); s.v = 1; s.maxHp = maxHp; s.heartPieces = pieces; s.flags.fireflyReward = pia; s.hp = 0; s.dungeon.flags = { bossDead: true }; s.dungeon2.flags = { bossDead: true };
      localStorage.setItem('ventora-save-v1-s3', JSON.stringify(s)); g.sessionPlayed = false; await g.continueGame(3); await autoUntil(() => g.mode === 'play', 300);
      out.push([maxHp, !!g.save.dungeon.flags.heartTaken, !!g.save.dungeon2.flags.heartTaken, g.save.hp, g.save.v]);
      if (g.level !== g.overworld) { await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 300); } }
    g.setSlot(1); return out; });
  ok('vecchi salvataggi: cuori dei boss dedotti e salute mai a zero', JSON.stringify(r3.map((x) => x.slice(1, 3))) === JSON.stringify([[true, false], [false, false], [true, false], [true, false], [true, true]]) && r3.every((x) => x[3] > 0 && x[4] === 2), r3);
  // saving while dying keeps some hearts
  const r4 = await E(() => { const g = __game; const hp = g.save.hp; g.save.hp = 0; g.saveGame(); const s = JSON.parse(localStorage.getItem('ventora-save-v1')); g.save.hp = hp; return [s.hp]; });
  ok('salvataggio con zero cuori: ne tiene qualcuno', r4[0] > 0, r4);
  // the whirl stays open after loading
  const r5 = await E(async () => { const g = __game; g.save.flags.windOpen = true; g.saveGame(); g.overworld.windTemple.userData.whirl.visible = true; g.overworld.windTemple.userData.whirlCol.enabled = true;
    g.sessionPlayed = false; await g.continueGame(1); await autoUntil(() => g.mode === 'play', 300); return [g.overworld.windTemple.userData.whirl.visible, g.overworld.windTemple.userData.whirlCol.enabled]; });
  ok('vortice aperto anche dopo il caricamento', r5[0] === false && r5[1] === false, r5);
  // a lesson with a pad only
  const r6 = await E(async () => { const g = __game; g.save.songs.sun = false;
    const pad = { id: 'finto', connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], vibrationActuator: null };
    navigator.getGamepads = () => [pad]; for (let i = 0; i < 3; i++) { pad.buttons[0].pressed = true; step(1); pad.buttons[0].pressed = false; step(1); }
    const lesson = g.teachSong('sun', 'Tavola del Sole'); let k = 0; while (!g.flute.listening && k++ < 400) { step(1); await tick(20); }
    const BTN = [0, 2, 3, 1, 5]; for (const n of [4, 3, 1, 0, 1, 2]) { pad.buttons[BTN[n]].pressed = true; pad.buttons[BTN[n]].value = 1; step(1); pad.buttons[BTN[n]].pressed = false; pad.buttons[BTN[n]].value = 0; step(2); }
    let j = 0; while (!g.save.songs.sun && j++ < 300) { step(1); await tick(20); }
    navigator.getGamepads = () => []; await autoUntil(() => g.mode === 'play', 300); g.gamepad.active = false; return [k < 400, !!g.save.songs.sun]; });
  ok('lezione di flauto con il solo controller', r6[0] && r6[1], r6);
  // pause during the success jingle: the song is dropped, no scene under the menu
  const r7 = await E(async () => { const g = __game; g.save.flags.usedSun = false; const t0 = g.overworld.sky.time; g.flute.open(); step(2); for (const n of [4, 3, 1, 0, 1, 2]) step(2, 1 / 30, ['Digit' + (n + 1)]);
    step(3); const busy = g.flute.busy; g.pause(); await tick(4500); step(5); const m = g.mode; g.resume(); step(5); return [busy, m, !!g.save.flags.usedSun, g.mode]; });
  ok('pausa durante il jingle: niente scena sotto il menu', r7[0] && r7[1] === 'pause' && !r7[2] && r7[3] === 'play', r7);
  // the credits button closes a pause menu left open and brings the music back
  const r8 = await E(() => { const g = __game; g.pause(); g.ui.show('credits'); g.mode = 'credits'; document.getElementById('b-credits').click(); return [g.mode, document.getElementById('pause').classList.contains('hide')]; });
  ok('dopo i titoli di coda il menu di pausa si chiude', r8[0] === 'play' && r8[1], r8);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
