const { chromium } = require('playwright'); const auto = require('./auto.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const logs = [];
  p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  p.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
  await p.goto((process.env.VURL || 'http://127.0.0.1:8765/index.html') + '?touch=1');
  for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => window.__game && window.__game.mode) === 'title') break; }
  await p.screenshot({ path: 'tt0.png' });
  await p.evaluate(() => { const g = window.__game; g._render = g.composer.render.bind(g.composer); g.composer.render = () => { if (!window.__norender) g._render(); }; window.__norender = true;
    window.step = (n, dt = 1 / 30, keys = []) => { for (let i = 0; i < n; i++) { for (const k of keys) { if (i === 0) g.input.pressed.add(k); } g.frame(dt); } }; window.tick = (ms) => new Promise((r) => setTimeout(r, ms)); });
  await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true, flute: true }); g.save.arrows = 10; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => { tp(0, 30, 0); step(10); });
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const before = await E(() => __game.player.pos.toArray());
  await touch('touchStart', [{ x: 150, y: 280, id: 1 }]);
  await touch('touchMove', [{ x: 150, y: 215, id: 1 }]);
  await E(() => step(30));
  await E(() => __game._render());
  await p.screenshot({ path: 'tt1.png' });
  const mid = await E(() => [__game.player.pos.toArray(), __game.input.axis, __game.player.state]);
  await touch('touchEnd', []);
  // camera drag on the right
  const yaw0 = await E(() => __game.camRig.yaw);
  await touch('touchStart', [{ x: 500, y: 150, id: 2 }]); await touch('touchMove', [{ x: 560, y: 150, id: 2 }]); await E(() => step(2)); await touch('touchEnd', []);
  const yaw1 = await E(() => __game.camRig.yaw);
  // sword tap
  const sw = await E(() => { const r = [...document.querySelectorAll('#touch .tb')].find((b) => b.textContent.includes('Spada')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await touch('touchStart', [{ x: sw[0], y: sw[1], id: 3 }]); await E(() => step(1)); const atk = await E(() => __game.player.state); await touch('touchEnd', []); await E(() => step(20));
  // roll
  const rl = await E(() => { const r = [...document.querySelectorAll('#touch .tb')].find((b) => b.textContent.includes('Capriola')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await touch('touchStart', [{ x: rl[0], y: rl[1], id: 4 }]); await touch('touchEnd', []); await E(() => step(1)); const roll = await E(() => __game.player.state); await E(() => step(30));
  // flute
  const fl = await E(() => { const r = [...document.querySelectorAll('#touch .tb')].find((b) => b.textContent.includes('Flauto')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await touch('touchStart', [{ x: fl[0], y: fl[1], id: 5 }]); await touch('touchEnd', []); await E(() => step(3));
  const flm = await E(() => __game.mode); await E(() => __game._render()); await p.screenshot({ path: 'tt2.png' });
  console.log(JSON.stringify({ before, mid, yaw0, yaw1, atk, roll, flm }));
  // portrait
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await p.screenshot({ path: 'tt3.png' });
  console.log(logs.slice(0, 10).join('\n'));
  await b.close();
})();
