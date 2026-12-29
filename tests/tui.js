const { chromium } = require('playwright');
const open = require('./h.js');
(async () => {
  // loading screen
  const b0 = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p0 = await b0.newPage({ viewport: { width: 1280, height: 720 } });
  await p0.route('**/game.js', r => r.abort()); await p0.goto(process.env.VURL || 'http://127.0.0.1:8765/index.html'); await p0.evaluate(() => document.getElementById('loadbar').style.width = '62%'); await p0.waitForTimeout(1500);
  await p0.screenshot({ path: 'ui_load.png' }); await b0.close();
  const { b, p, logs, shot } = await open();
  await p.waitForTimeout(3500);
  await p.evaluate(() => { const g = window.__game; g.saveGame(); g.title.refresh(); });
  await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  await shot('ui_confirm');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  await shot('ui_opts');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  await shot('ui_about');
  console.log(logs.filter(l => !l.startsWith('log')).join('\n'));
  await b.close();
})();
