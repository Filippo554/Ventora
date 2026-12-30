const { chromium } = require('playwright');
module.exports = async function open(opt = {}) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const logs = [];
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) logs.push(m.type() + ': ' + m.text()); if (m.type()==='log') logs.push('log: '+m.text()); });
  p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message + '\n' + (e.stack||'').split('\n').slice(0,4).join('\n')));
  if (opt.settings) await p.addInitScript((s) => localStorage.setItem('ventora-settings-v1', JSON.stringify(s)), opt.settings);
  await p.addInitScript(() => { window.__oggi = '2026-10-10T12:00:00'; }); // an ordinary day: during the feast the title is by night, and the tests would start in the dark
  await p.goto(process.env.VURL || 'http://127.0.0.1:8765/index.html');
  for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); const t = await p.evaluate(() => window.__game && window.__game.mode); if (t === 'title') break; }
  // install headless stepping helpers
  await p.evaluate(() => {
    const g = window.__game;
    g._render = g.composer.render.bind(g.composer);
    g.composer.render = () => { if (!window.__norender) g._render(); };
    window.__norender = true;
    window.step = (n, dt = 1 / 30, keys = []) => { for (let i = 0; i < n; i++) { for (const k of keys) { if (k.startsWith('+')) { g.input.keys.add(k.slice(1)); } else if (k.startsWith('-')) g.input.keys.delete(k.slice(1)); else if (i === 0) g.input.pressed.add(k); } g.frame(dt); } };
    window.tick = (ms) => new Promise((r) => setTimeout(r, ms));
  });
  const shot = async (name) => { await p.evaluate(() => { const g = window.__game; g.perfTick = () => {}; if (g.zucche?.vera && g.zucche.doppio) { window.__norender = false; g.zucche.disegna(0); window.__norender = true; } else g._render(); }); await p.screenshot({ path: name + '.png', timeout: 180000 }); await p.evaluate(() => { delete window.__game.perfTick; }); }; // no change of resolution between the drawing and the picture
  return { b, p, logs, shot };
};
