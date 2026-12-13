const open = require('./h.js');
(async () => { const { b, p, logs } = await open();
  console.log('mode', await p.evaluate(() => window.__game && window.__game.mode), 'rigged', await p.evaluate(() => window.__game.player.rigged));
  console.log(logs.filter(l => !l.startsWith('log')).join('\n') || 'no errors'); await b.close(); })();
