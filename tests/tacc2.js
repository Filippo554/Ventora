// Accessibility, second round: every guiding text follows the text size, a brightness option, dim flashes,
// a low-health alarm that can stop, Enter/Space to retry from the game-over card, map markers that differ
// by shape as well as by colour.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  // options from the title menu
  const r0 = await E(() => {
    document.getElementById('b-options').click();
    const q = (id) => document.querySelector('#mmBody #' + id);
    const have = ['o-bright', 'o-flash', 'o-lowhp'].map((id) => !!q(id));
    const br = q('o-bright'); br.value = 1.2; br.dispatchEvent(new Event('input'));
    const fl = q('o-flash'); fl.value = 'soft'; fl.dispatchEvent(new Event('change'));
    const lh = q('o-lowhp'); lh.value = 'three'; lh.dispatchEvent(new Event('change'));
    const saved = JSON.parse(localStorage.getItem('ventora-settings-v1'));
    document.getElementById('b-mmclose').click();
    return [have, saved.bright, saved.flashes, saved.lowHpAlarm, br.nextElementSibling.textContent];
  });
  ok('nuove opzioni nel menu e salvate', r0[0].every(Boolean) && r0[1] === 1.2 && r0[2] === 'soft' && r0[3] === 'three' && r0[4] === '120%', r0);
  // text size reaches the texts that guide the player
  const r1 = await E(() => {
    const g = __game; g.settings.textSize = 1.4; g.applySettings();
    // the achievement popup is filled only when one unlocks: give it the same structure
    const ap = document.getElementById('achpop'), apHtml = ap.innerHTML; ap.innerHTML = '<div><small>Traguardo sbloccato</small><b>Prova</b><span>prova</span></div>';
    const fs = (sel) => getComputedStyle(document.querySelector(sel)).fontSize;
    const out = ['#objective', '#boss h3', '#dlg .name', '#flute .msg', '#toast', '#area p', '#tipcard', '#achpop b'].map(fs);
    g.settings.textSize = 1; g.applySettings(); ap.innerHTML = apHtml;
    return out;
  });
  ok('dimensione del testo: obiettivo, boss, dialogo, flauto, avvisi, area, consigli, traguardi', JSON.stringify(r1) === JSON.stringify(['21px', '28px', '23.8px', '22.4px', '22.4px', '22.4px', '21px', '26.6px']), r1);
  await E(() => { __game.audio.init(); document.getElementById('b-new').click(); });
  await E(() => autoUntil(() => __game.mode === 'play', 600));
  // brightness: the eye adaptation aims at the chosen level
  const r2 = await E(() => { const g = __game; g.settings.bright = 1.3; tp(-4, 44, 0); step(300, 1 / 30); const a = g.renderer.toneMappingExposure; g.settings.bright = 1; step(300, 1 / 30); return [+a.toFixed(3), +g.renderer.toneMappingExposure.toFixed(3), g.level.area]; });
  ok('luminosità 130% nel villaggio', Math.abs(r2[0] - 1.3) < 0.03 && Math.abs(r2[1] - 1) < 0.03, r2);
  // soft flashes
  const r3 = await E(() => { const g = __game; g.player.iframes = 0; g.settings.flashes = 'soft'; const r = g.damagePlayer(1, g.player.pos.clone().add(new g.THREE.Vector3(1, 0, 0))); const o = +document.getElementById('flash').style.opacity; step(40, 1 / 30); g.player.iframes = 0; g.settings.flashes = 'full'; g.damagePlayer(1, g.player.pos.clone().add(new g.THREE.Vector3(1, 0, 0))); const o2 = +document.getElementById('flash').style.opacity; step(40, 1 / 30); return [r, o, o2]; });
  ok('lampi attenuati al colpo subito', r3[0] === true && r3[1] <= 0.2 && r3[2] > 0.4, r3);
  // low-health alarm: three beeps per spell of danger, then silence; 'off' never beeps
  const r4 = await E(() => {
    const g = __game, S = g.save, a = g.audio, play = a.play.bind(a); let n = 0;
    a.play = (k, ...x) => { if (k === 'lowHp') n++; return play(k, ...x); };
    g.player.iframes = 99;
    g.settings.lowHpAlarm = 'three'; S.hp = 3; step(300, 1 / 30); const three = n;
    S.hp = 12; step(5, 1 / 30); S.hp = 3; n = 0; step(120, 1 / 30); const again = n;
    g.settings.lowHpAlarm = 'off'; S.hp = 12; step(5, 1 / 30); S.hp = 3; n = 0; step(150, 1 / 30); const off = n;
    g.settings.lowHpAlarm = 'loop'; S.hp = 12; step(5, 1 / 30); S.hp = 3; n = 0; step(300, 1 / 30); const loop = n;
    a.play = play; S.hp = 12; g.player.iframes = 0;
    return [three, again, off, loop];
  });
  ok('allarme salute bassa: tre volte, di nuovo dopo una cura, spento, continuo', r4[0] === 3 && r4[1] >= 2 && r4[1] <= 3 && r4[2] === 0 && r4[3] >= 6, r4);
  // map legend: shapes in the overworld and in a temple
  const r5 = await E(() => {
    const g = __game; g.ui.drawWorldMap(); const ow = [...document.querySelectorAll('#pmap-leg svg.lg')].map((s) => (s.querySelector('path') ? 'p' : 'c'));
    const real = g.level; g.level = { name: 'dungeon', title: 'Prova', drawMap() {}, mapMarkers: () => [{ x: 1, z: 1, color: '#ffd24a', r: 6, shape: 'square' }, { x: -1, z: 2, color: '#d0d4dc', r: 5, shape: 'tri' }] };
    let err = ''; try { g.ui.drawWorldMap(); g.ui.drawMinimap(g.level, g.player); } catch (e) { err = e.message; }
    const dn = [...document.querySelectorAll('#pmap-leg svg.lg path')].map((pth) => pth.getAttribute('d'));
    g.level = real; g.ui.drawWorldMap();
    return [ow, dn, err];
  });
  ok('legenda della mappa con forme diverse', r5[0].join('') === 'ppc' && r5[1].length === 4 && new Set(r5[1]).size === 4 && !r5[2], r5);
  // game over: Enter retries
  await E(() => { const g = __game; g.player.iframes = 0; g.save.hp = 1; g.damagePlayer(4, null, { force: true }); });
  await E(() => new Promise((r) => setTimeout(r, 2600)));
  const r6a = await E(() => [__game.mode, !document.getElementById('gameover').classList.contains('hide'), !!document.querySelector('#gameover .gohint')]);
  await E(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); });
  const r6 = await E(async () => { for (let i = 0; i < 80 && __game.mode !== 'play'; i++) await new Promise((r) => setTimeout(r, 100)); return [__game.mode, __game.save.hp > 0, document.getElementById('gameover').classList.contains('hide')]; });
  ok('game over: Invio riprova', r6a[0] === 'gameover' && r6a[1] && r6a[2] && r6[0] === 'play' && r6[1] && r6[2], [r6a, r6]);
  await E(() => { const s = __game.settings; s.bright = 1; s.flashes = 'full'; s.lowHpAlarm = 'loop'; __game.applySettings(); localStorage.removeItem('ventora-settings-v1'); });
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n'));
  await b.close();
})();
