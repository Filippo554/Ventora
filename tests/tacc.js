// Accessibility options: field of view, text speed, text size, camera shake
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const r = [], ok = (n, c, x) => r.push([c ? 'OK  ' : 'FAIL', n, x]);
  await E(() => { localStorage.removeItem('ventora-settings-v1'); document.getElementById('b-options').click(); });
  await E(() => {
    const q = (id) => document.querySelector('#mmBody #' + id);
    const f = q('o-fov'); f.value = 72; f.dispatchEvent(new Event('input'));
    const sp = q('o-tspeed'); sp.value = '9999'; sp.dispatchEvent(new Event('change'));
    const sz = q('o-tsize'); sz.value = '1.3'; sz.dispatchEvent(new Event('change'));
    const sh = q('o-shake'); sh.checked = false; sh.dispatchEvent(new Event('change'));
  });
  const S = await E(() => { const g = __game; return [g.camRig.fovBase, g.settings.textSpeed, getComputedStyle(document.documentElement).getPropertyValue('--txt').trim(), g.camRig.shakeScale, JSON.parse(localStorage.getItem('ventora-settings-v1')).fov]; });
  ok('applied', JSON.stringify(S) === '[72,9999,"1.3",0,72]', S);
  await E(() => { __game.camRig.shake(1, 1); });
  ok('no shake', (await E(() => __game.camRig.shakeT)) === 0);
  await E(() => { document.getElementById('b-mmclose').click(); document.getElementById('b-new').click(); });
  await E(() => autoUntil(() => __game.mode === 'play', 300));
  await E(() => { __game.say([{ s: 'Prova', t: 'Una frase abbastanza lunga per misurare la velocità del testo nei dialoghi.' }]); step(2); });
  ok('instant text', (await E(() => document.getElementById('dlgtxt').textContent.length)) > 60);
  ok('font size', (await E(() => getComputedStyle(document.getElementById('dlgtxt')).fontSize)) === '26px');
  await E(() => step(30));
  ok('fov', Math.abs((await E(() => __game.camera.fov)) - 72) < 1.5, await E(() => __game.camera.fov));
  await E(() => { const s = __game.settings; s.textSpeed = 55; s.fov = 60; s.textSize = 1; s.shake = true; __game.applySettings(); localStorage.removeItem('ventora-settings-v1'); });
  console.log(r.map((x) => x.map((y) => (typeof y === 'string' ? y : JSON.stringify(y))).join(' ')).join('\n'));
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
