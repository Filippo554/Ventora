// Phone: a flute lesson shows the note buttons; fishing has a cast button and an exit button
const { chromium } = require('playwright'); const auto = require('./auto.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const logs = [];
  p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message));
  await p.goto((process.env.VURL || 'http://127.0.0.1:8765/index.html') + '?touch=1');
  for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => window.__game && window.__game.mode) === 'title') break; }
  await p.evaluate(() => { const g = window.__game; g._render = g.composer.render.bind(g.composer); g.composer.render = () => { if (!window.__norender) g._render(); }; window.__norender = true;
    window.step = (n, dt = 1 / 30, keys = []) => { for (let i = 0; i < n; i++) { for (const k of keys) { if (i === 0) g.input.pressed.add(k); } g.frame(dt); } }; window.tick = (ms) => new Promise((r) => setTimeout(r, ms)); });
  await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  const cdp = await ctx.newCDPSession(p);
  const tapEl = async (sel, i = 0) => { const r = await E(([s, k]) => { const el = document.querySelectorAll(s)[k]; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, [sel, i]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1], id: 7 }] }); await E(() => step(1)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await E(() => step(2)); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // lesson
  await E(() => { const g = __game; window.lesson = g.teachSong('sun', 'Tavola del Sole'); });
  const r1 = await E(async () => { const g = __game; let k = 0; while (!g.flute.listening && k++ < 400) { step(1); await tick(20); } return [k < 400, getComputedStyle(document.getElementById('touch')).display, getComputedStyle(document.getElementById('t-notes')).display]; });
  ok('lezione: tasti delle note visibili', r1[0] && r1[1] === 'block' && r1[2] === 'flex', r1);
  for (const n of [4, 3, 1, 0, 1, 2]) await tapEl('#t-notes .tb', n);
  const r2 = await E(async () => { const g = __game; let j = 0; while (!g.save.songs.sun && j++ < 300) { step(1); await tick(20); } await autoUntil(() => g.mode === 'play', 300); return [!!g.save.songs.sun, g.mode]; });
  ok('lezione completata toccando le note', r2[0] && r2[1] === 'play', r2);
  // fishing
  const r3 = await E(() => { const g = __game; const m = g.level.entities.find((e) => e.npc && Math.hypot(e.pos.x - 74.6, e.pos.z - 31) < 3); tp(m.pos.x - 6, m.pos.z - 1, Math.PI / 2); step(3); g.fishing.start(m); step(10);
    const vis = (el) => getComputedStyle(el).display !== 'none'; const sw = g.touch.btns.sword.el; return [g.mode, getComputedStyle(document.getElementById('touch')).display, vis(sw), sw.textContent.trim(), vis(g.touch.fishExit.el)]; });
  ok('pesca: pulsanti Lancia ed Esci', r3[0] === 'fishing' && r3[1] === 'block' && r3[2] && /Lancia/.test(r3[3]) && r3[4], r3);
  await E(() => { window.__fe = __game.touch.fishExit.el; __fe.id = 't-fishexit'; });
  await tapEl('#t-fishexit');
  const r4 = await E(async () => { const g = __game; await autoUntil(() => g.mode === 'play', 200); return [g.mode, g.fishing.active]; });
  ok('pesca: Esci riporta al gioco', r4[0] === 'play' && !r4[1], r4);
  ok('nessun errore', logs.length === 0, logs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
