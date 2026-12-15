// Autosave: soon after progress, every 90 s, on pagehide; never from a fall, a game over or a reload; safe spot and height on load
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { localStorage.removeItem('ventora-save-v1'); const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); Object.assign(g.save.flags, { gotGear: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => { window.slot = () => JSON.parse(localStorage.getItem('ventora-save-v1') || 'null'); window.calm = (n) => { for (let i = 0; i < n; i++) step(1, 1 / 30); }; });
  // progress is kept within a few seconds of play
  const r1 = await E(() => { const g = __game; tp(-10, 30, 0); calm(20); g.saveGame(); const t0 = slot().savedAt; g.save.flags.hp3 = true; g.save.heartPieces++; calm(30 * 12); const s = slot(); return [!!s.flags.hp3, s.savedAt > t0, s.heartPieces]; });
  ok('progresso salvato da solo', r1[0] && r1[1], r1);
  const note = await E(() => document.getElementById('savenote').classList.contains('on'));
  ok('segnale di salvataggio visibile', note);
  // gems and kills alone do not trigger a save, the 90 s timer does
  const r2 = await E(() => { const g = __game; calm(30 * 3); const t0 = slot().savedAt; g.save.gems += 5; g.save.flags.kills = 7; calm(30 * 20); const mid = slot().savedAt === t0; calm(30 * 75); return [mid, slot().savedAt > t0, slot().gems === g.save.gems]; });
  ok('gemme da sole: nessun salvataggio subito, poi il timer di 90 s', r2[0] && r2[1] && r2[2], r2);
  // pagehide saves
  const r3 = await E(async () => { const g = __game; const t0 = slot().savedAt; await tick(20); g.save.gems += 1; dispatchEvent(new Event('pagehide')); return [slot().savedAt > t0, slot().gems === g.save.gems]; });
  ok('salvataggio alla chiusura della pagina', r3[0] && r3[1], r3);
  // no save during a game over or a fall
  const r4 = await E(async () => { const g = __game; const t0 = slot().savedAt; await tick(20);
    g.mode = 'dying'; const a = g.autoSave('uscita'); g.mode = 'play'; g.player.state = 'fall'; const b2 = g.autoSave('uscita'); g.player.state = 'normal';
    const hp = g.save.hp; g.save.hp = 0; const c = g.autoSave('uscita'); g.save.hp = hp; g.transitioning = true; const d = g.autoSave('uscita'); g.transitioning = false;
    g.mode = 'cutscene'; const e = g.autoSave('uscita'); g.mode = 'title'; const f = g.autoSave('uscita'); g.mode = 'play';
    return [a, b2, c, d, e, f, slot().savedAt === t0]; });
  ok('nessun salvataggio in morte, caduta, transizione, scena o titolo', r4.slice(0, 6).every((x) => x === false) && r4[6], r4);
  // reload into another slot: never autosave
  const r5 = await E(async () => { const g = __game; const t0 = slot().savedAt; await tick(20); g.reloading = true; dispatchEvent(new Event('pagehide')); const a = slot().savedAt === t0; g.reloading = false; return a; });
  ok('nessun salvataggio durante il ricaricamento verso un altro slot', r5);
  // mid-air: the saved spot is the last safe one
  const r6 = await E(() => { const g = __game, pl = g.player; tp(-10, 30, 0); calm(30 * 2); const safe = pl.lastSafe.clone(); pl.pos.y += 3; pl.onGround = false; pl.vel.y = 2; g.saveGame(); const s = slot().pos; pl.pos.y -= 3; pl.onGround = true; pl.vel.y = 0; return [s.map((v) => +v.toFixed(2)), [safe.x, safe.y, safe.z].map((v) => +v.toFixed(2))]; });
  ok('a mezz\'aria salva l\'ultimo punto sicuro', Math.abs(r6[0][1] - r6[1][1]) < 0.01 && Math.abs(r6[0][0] - r6[1][0]) < 0.01, r6);
  // loading on the bridge keeps the bridge height (not the river bed)
  const r7 = await E(async () => { const g = __game, ow = g.overworld, [bx, bz] = ow.bridgePos; tp(bx, bz, 0); calm(30 * 2); const y0 = g.player.pos.y; g.saveGame();
    g.sessionPlayed = false; await g.continueGame(1); await autoUntil(() => g.mode === 'play', 200); calm(10);
    return [+y0.toFixed(2), +g.player.pos.y.toFixed(2), +ow.terrain.heightAt(bx, bz).toFixed(2), g.player.state]; });
  ok('caricando sul ponte resta sul ponte', Math.abs(r7[0] - r7[1]) < 0.15 && r7[1] > r7[2] + 0.5 && r7[3] === 'normal', r7);
  // an old save in deep water starts from home instead
  const r8 = await E(async () => { const g = __game; const s = slot(); s.pos = [100, -2, 30, 0]; localStorage.setItem('ventora-save-v1', JSON.stringify(s));
    g.sessionPlayed = false; await g.continueGame(1); await autoUntil(() => g.mode === 'play', 200); calm(30);
    return [g.overworld.waterAt(g.player.pos.x, g.player.pos.z), g.player.state, g.player.pos.toArray().map((v) => +v.toFixed(1))]; });
  ok('vecchio salvataggio in acqua profonda: si riparte da casa', !r8[0] && r8[1] === 'normal', r8);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
