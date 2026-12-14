// Key remapping: bind from the options screen, swap on conflict, Esc cancels, reserved keys refused,
// rebound key drives gameplay, old key goes dead, labels follow, settings persist, reset restores.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const r = [], ok = (name, cond, extra) => r.push([cond ? 'OK  ' : 'FAIL', name, extra]);
  await E(() => { localStorage.removeItem('ventora-settings-v1'); __game.settings.keys = {}; __game.applySettings(); document.getElementById('b-new').click(); });
  await E(() => autoUntil(() => __game.mode === 'play' && /Orla/.test(__game.save.objective || ''), 600));
  await E(() => { const g = __game; g.save.items.sword = true; g.pause(); document.querySelector('#ptabs button[data-t="opt"]').click(); });
  const keyTxt = (a) => E((a) => document.querySelector(`#o-keys button[data-a="${a}"] kbd`).textContent, a);
  ok('opt list', (await E(() => document.querySelectorAll('#o-keys .kb').length)) === 21);
  ok('default J', (await keyTxt('KeyJ')) === 'J');
  // bind sword to L
  await E(() => document.querySelector('#o-keys button[data-a="KeyJ"]').click());
  ok('capturing', (await keyTxt('KeyJ')).startsWith('Premi'));
  await p.keyboard.press('l');
  ok('bound L', (await E(() => JSON.stringify(__game.settings.keys))) === '{"KeyJ":"KeyL"}', await keyTxt('KeyJ'));
  ok('persisted', JSON.parse(await E(() => localStorage.getItem('ventora-settings-v1'))).keys.KeyJ === 'KeyL');
  // Esc cancels without closing the pause menu
  await E(() => document.querySelector('#o-keys button[data-a="KeyH"]').click());
  await p.keyboard.press('Escape');
  ok('esc cancels', (await E(() => [__game.mode, __game.ui.capturing, document.querySelector('#o-keys button[data-a="KeyH"] kbd').textContent].join())) === 'pause,,H');
  // reserved key refused
  await E(() => document.querySelector('#o-keys button[data-a="KeyH"]').click());
  await p.keyboard.press('Enter');
  ok('reserved', (await E(() => [__game.ui.capturing, document.getElementById('o-keymsg').textContent].join('|'))).startsWith('KeyH|Invio'));
  await p.keyboard.press('Escape');
  // conflict: give interact the L key -> sword takes E
  await E(() => document.querySelector('#o-keys button[data-a="KeyE"]').click());
  await p.keyboard.press('l');
  ok('swap', (await E(() => JSON.stringify(__game.settings.keys))) === '{"KeyJ":"KeyE","KeyE":"KeyL"}', await E(() => document.getElementById('o-keymsg').textContent));
  ok('controls tab', (await E(() => __game.ui.controlsHTML())).includes('<kbd>L</kbd>'));
  ok('prompt kbd', (await E(() => document.querySelector('#prompt kbd').textContent)) === 'L');
  // pause key rebinding: P -> O
  await E(() => document.querySelector('#o-keys button[data-a="KeyP"]').click());
  await p.keyboard.press('o');
  // back to the game: L should not attack (it is interact now), E attacks, J is dead
  await E(() => { __game.resume(); step(3); });
  const st = () => E(() => __game.player.state);
  await p.keyboard.down('j'); await E(() => step(1)); await p.keyboard.up('j'); await E(() => step(1));
  ok('J dead', (await st()) !== 'attack', await st());
  await E(() => step(10));
  await p.keyboard.down('e'); await E(() => step(1)); await p.keyboard.up('e');
  ok('E attacks', (await st()) === 'attack', await st());
  await E(() => step(40));
  // O pauses now, P no longer does
  await p.keyboard.press('p'); await E(() => step(1));
  ok('P free', (await E(() => __game.mode)) === 'play', await E(() => [__game.mode, __game.player.state, JSON.stringify(__game.settings.keys), document.getElementById('dlgname').textContent + ': ' + document.getElementById('dlgtxt').textContent]));
  await p.keyboard.press('o'); await E(() => step(1));
  ok('O pauses', (await E(() => __game.mode)) === 'pause', await E(() => [__game.mode, __game.player.state, document.pointerLockElement ? 1 : 0, __game.input.locked, __game.pauseOpenedAt]));
  ok('hud flute label', (await E(() => __game.glyphs().talk)) === '<kbd>L</kbd>');
  // reload keeps bindings
  await E(() => location.reload()); await p.waitForFunction(() => window.__game && __game.mode === 'title', null, { timeout: 120000 });
  ok('reload keeps', (await E(() => __game.input.label('KeyJ') + __game.input.label('KeyE') + __game.input.label('KeyP'))) === 'ELO');
  // reset
  await E(() => { __game.ui.openModal('Opzioni', __game.ui.optionsHTML(), (r) => __game.ui.bindOptions(r)); document.getElementById('o-keyreset').click(); });
  ok('reset', (await E(() => JSON.stringify(__game.settings.keys) + __game.input.label('KeyJ') + __game.input.norm({ code: 'KeyJ' }))) === '{}JKeyJ');
  await p.screenshot({ path: 'keys_opt.png', timeout: 120000 }).catch(() => {});
  console.log(r.map((x) => x.map((y) => (typeof y === 'string' ? y : JSON.stringify(y))).join(' ')).join('\n'));
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
