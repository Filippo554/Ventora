const open = require('./h.js');
(async () => {
  const { b, p, logs, shot } = await open();
  await p.waitForTimeout(4000);
  await shot('ti_press');
  await p.evaluate(() => { const g = window.__game; g.save.playTime = 4520; g.save.maxHp = 20; g.save.objective = 'Raggiungi il Tempio delle Radici a sud della foresta.'; g.saveGame(); g.title.refresh(); });
  await p.keyboard.press('Space'); await p.waitForTimeout(1000);
  await shot('ti_menu');
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300);
  await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  await shot('ti_confirm');
  console.log('modal open:', await p.evaluate(() => !document.getElementById('menuModal').classList.contains('hide')));
  await p.click('#b-newyes'); await p.waitForTimeout(3000);
  console.log('mode after new:', await p.evaluate(() => window.__game.mode), await p.evaluate(() => document.getElementById('title').className));
  // back to title via quit
  await p.evaluate(() => { const g = window.__game; g.mode = 'play'; g.quitToTitle(); });
  await p.waitForTimeout(1500);
  console.log('stage after quit:', await p.evaluate(() => window.__game.title.stage));
  await shot('ti_back');
  console.log(logs.filter(l => !l.startsWith('log')).join('\n'));
  await b.close();
})();
