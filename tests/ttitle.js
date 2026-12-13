const open = require('./h.js');
const which = process.argv[2] || 'all';
(async () => {
  const { b, p, logs, shot } = await open();
  await p.waitForTimeout(3500);
  await p.evaluate(() => { window.__game.title.debugShot(0, 0.5); step(2); });
  await shot('ti_press');
  await p.evaluate(() => {
    const g = window.__game;
    localStorage.setItem('ventora-save-v1-probe', '1');
  });
  // fake save for the continue entry
  await p.evaluate(() => {
    const g = window.__game; const k = Object.keys(localStorage).find(k => k.includes('save')) ;
    g.save.playTime = 4520; g.save.maxHp = 20; g.save.objective = 'Raggiungi il Tempio delle Radici a sud della foresta.'; g.saveGame();
    g.title.refresh(); g.title.select(0, false);
  });
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1200);
  await p.evaluate(() => { step(1); });
  await shot('ti_menu');
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(500);
  await shot('ti_menu2');
  if (which === 'all') for (let i = 1; i < 5; i++) {
    await p.evaluate((i) => { window.__game.title.debugShot(i, 0.5); step(2); }, i);
    await shot('ti_s' + i);
  }
  console.log(logs.filter(l => !l.startsWith('log')).join('\n'));
  await b.close();
})();
