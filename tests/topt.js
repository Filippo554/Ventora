const open = require('./h.js');
(async () => { const { b, p, logs, shot } = await open();
  await p.waitForTimeout(3500); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await p.evaluate(() => { const g = __game; g.title.select(2, false); }); // options index when no save: new, controls, options
  await p.click('#b-options'); await p.waitForTimeout(600);
  await shot('opt_gpu');
  console.log(await p.evaluate(() => JSON.stringify(__game.gpuInfo())), logs.filter(l => !l.startsWith('log')).join('\n'));
  await b.close(); })();
