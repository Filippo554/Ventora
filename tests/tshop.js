// Bruno's shop grows with the story: the travel belt after the first temple (two potions, a count on the HUD),
// the golden lure once Marta has lent the rod (more pike, bigger fish), the prospector's map once the mill turns
// again (heart pieces and chests still waiting, on the map; on the minimap only when close). New goods are
// announced once and marked in the list until bought; old saves keep one potion slot.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  // the shop driven by a script: every line Bruno says and every list he shows is recorded
  await E(() => { const g = __game; window.__said = []; window.__opts = []; window.__picks = [];
    g.say = async (lines) => { for (const l of lines) __said.push(l.t); };
    g.choose = async (opts) => { __opts.push(opts.slice()); const want = __picks.shift(); if (want === undefined) return opts.length - 1; const i = opts.findIndex((o) => o.includes(want)); return i < 0 ? opts.length - 1 : i; };
    window.shop = async (picks) => { __said = []; __opts = []; __picks = picks.slice(); await g.story.shop(null); return { said: __said.slice(), opts: __opts.map((o) => o.join(' | ')) }; };
  });
  const r1 = await E(async () => { const g = __game; g.save.gems = 999; return shop([]); });
  ok('prima del tempio: la solita merce, nessuna novità', !/Cintura|Esca|Mappa/.test(r1.opts[0]) && !r1.said.some((t) => /merce nuova/.test(t)), r1);
  const r2 = await E(async () => { const g = __game, S = g.save; S.flags.bossDead = true; const a = await shop(['Cintura']); const b = await shop([]);
    return [a, b.opts[0], b.said, !!S.items.belt, S.maxPotions, S.gems]; });
  ok('dopo il tempio: la cintura annunciata e segnata come novità', r2[0].said[1] && /merce nuova/.test(r2[0].said[1]) && /Novità! Cintura da viaggio/.test(r2[0].opts[0]), r2[0]);
  ok('comprata: due pozioni, non più in vendita, annuncio una volta sola', r2[3] && r2[4] === 2 && r2[5] === 899 && r2[0].said.some((t) => /due tasche/.test(t)) && !/Cintura/.test(r2[1]) && !r2[2].some((t) => /merce nuova/.test(t)), r2.slice(1));
  const r3 = await E(async () => { const g = __game, S = g.save; S.potions = 0; const a = await shop(['Pozione', 'Pozione', 'Pozione']); g.ui.updateHud();
    const pc = document.getElementById('potcount'); const hud = [pc.textContent, pc.style.display];
    S.hp = 4; g.usePotion(); const after = [S.potions, S.hp === S.maxHp, document.getElementById('potcount').textContent];
    g.ui.buildInventory(); const inv = document.querySelector('.inv') ? document.querySelector('.inv').textContent : '';
    return [a.said, S.potions === 1 ? 'una' : 'altro', hud, after, /Cintura da viaggio/.test(inv), /1\/2/.test(inv)]; });
  ok('due pozioni: la terza rifiutata, il numero sull\'icona, se ne beve una alla volta', r3[0].some((t) => /cintura è piena/.test(t)) && JSON.stringify(r3[2]) === '["2",""]' && r3[3][0] === 1 && r3[3][1] && r3[3][2] === '1', r3);
  ok('inventario: cintura e pozioni 1/2', r3[4] && r3[5], r3.slice(4));
  // the golden lure
  const r4 = await E(async () => { const g = __game, S = g.save, F = g.fishing; const count = () => { let n = 0; for (let i = 0; i < 4000; i++) if (F.pickSpecies().id === 'luccio') n++; return n; };
    const before = count(); S.flags.martaMet = true; const a = await shop(['Esca']); const after = count();
    return [a.opts[0], a.said.filter((t) => /Marta|merce/.test(t)), !!S.items.lure, before, after]; });
  ok('esca dorata dopo Marta: annunciata, comprata, più lucci', /Novità! Esca dorata/.test(r4[0]) && r4[1].length === 2 && r4[2] && r4[4] > r4[3] * 1.4, r4);
  // the prospector's map
  const r5 = await E(async () => { const g = __game, S = g.save, ow = g.overworld;
    const m0 = ow.mapMarkers().filter((m) => m.shape === 'heart' || m.near).length;
    S.flags.windDone = true; const a = await shop(['Mappa']);
    S.flags.hp0 = true; const ms = ow.mapMarkers(); const hearts = ms.filter((m) => m.shape === 'heart').length, chests = ms.filter((m) => m.near && m.shape === 'square').length;
    g.ui.drawMinimap(ow, g.player); g.ui.drawWorldMap(); const leg = document.getElementById('pmap-leg').textContent;
    return [m0, a.said.some((t) => /cercatore/.test(t)), !!S.items.map, hearts, chests, /Frammento di cuore/.test(leg) && /Forziere/.test(leg)]; });
  ok('mappa del cercatore: frammenti e forzieri rimasti sulla mappa, con legenda', r5[0] === 0 && r5[1] && r5[2] && r5[3] === 6 && r5[4] >= 2 && r5[5], r5);
  // old saves: one potion slot, or two with the belt
  const r6 = await E(async () => { const g = __game; g.saveGame(); const k = g.slot > 1 ? 'ventora-save-v1-s' + g.slot : 'ventora-save-v1';
    const keep = localStorage.getItem(k); const old = JSON.parse(keep); delete old.maxPotions; old.potions = 1; old.items.belt = false; localStorage.setItem(k, JSON.stringify(old));
    g.sessionPlayed = false; await g.continueGame(); await autoUntil(() => g.mode === 'play', 120); const a = [g.save.maxPotions, g.save.potions];
    const old2 = JSON.parse(keep); delete old2.maxPotions; old2.items.belt = true; localStorage.setItem(k, JSON.stringify(old2));
    g.sessionPlayed = false; await g.continueGame(); await autoUntil(() => g.mode === 'play', 120); const b2 = [g.save.maxPotions];
    return [a, b2]; });
  ok('salvataggi vecchi: una pozione, due con la cintura', r6[0][0] === 1 && r6[0][1] === 1 && r6[1][0] === 2, r6);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
