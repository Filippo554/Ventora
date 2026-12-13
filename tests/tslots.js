// Save slots: new game in slot 1, fake slot 3, load picker, continue newest, delete
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const r = [];
  await E(() => { ['ventora-save-v1', 'ventora-save-v1-s2', 'ventora-save-v1-s3', 'ventora-slot'].forEach((k) => localStorage.removeItem(k)); __game._slot = 0; __game.title.refresh(); });
  r.push(await E(() => ['title empty', getComputedStyle(document.getElementById('b-load')).display, getComputedStyle(document.getElementById('b-continue')).display]));
  await E(() => { document.getElementById('b-new').click(); });
  await E(() => autoUntil(() => __game.mode === 'play', 300));
  r.push(await E(() => { const g = __game; g.save.gems = 11; g.saveGame(); return ['slot1 saved', g.slot, !!localStorage.getItem('ventora-save-v1'), !!localStorage.getItem('ventora-save-v1-s2')]; }));
  await E(() => { const s = JSON.parse(localStorage.getItem('ventora-save-v1')); s.gems = 77; s.savedAt = Date.now() + 5000; s.maxHp = 20; s.objective = 'Prova dello slot tre'; localStorage.setItem('ventora-save-v1-s3', JSON.stringify(s)); });
  await E(() => { const g = __game; g.quitToTitle(); step(5); g.title.refresh(); });
  r.push(await E(() => { const g = __game; g.title.toMenu && g.title.toMenu(); step(2); return ['title', g.latestSlot(), getComputedStyle(document.getElementById('b-load')).display, document.getElementById('t-desc').textContent]; }));
  await E(() => { document.getElementById('b-load').click(); });
  r.push(await E(() => ['load modal', document.querySelectorAll('#mmBody .svslot:not(:disabled)').length, document.querySelectorAll('#mmBody .svslot:disabled').length, document.querySelectorAll('#mmBody .slotdel').length]));
  await E(() => { __game._render(); });
  await p.waitForTimeout(800); await p.screenshot({ path: 'slots_load.png' });
  // pick slot 3 without reload
  r.push(await E(() => { const g = __game; g.sessionPlayed = false; document.querySelector('#mmBody .svslot[data-n="3"]').click(); return autoUntil(() => g.mode === 'play', 300).then(() => ['continue 3', g.slot, g.save.gems, g.save.maxHp, localStorage.getItem('ventora-slot')]); }));
  r.push(await E(() => { const g = __game; g.saveGame(); return ['saved to 3', JSON.parse(localStorage.getItem('ventora-save-v1-s3')).gems, JSON.parse(localStorage.getItem('ventora-save-v1')).gems]; }));
  // new-game picker shows overwrite confirm
  await E(() => { const g = __game; g.quitToTitle(); step(5); g.title.refresh(); document.getElementById('b-new').click(); document.querySelector('#mmBody .svslot[data-n="1"]').click(); });
  r.push(await E(() => ['new confirm', !document.querySelector('#mmBody .slotconfirm').classList.contains('hide'), document.querySelector('#mmBody .slotconfirm p').textContent]));
  await p.waitForTimeout(800); await p.screenshot({ path: 'slots_new.png' });
  // delete slot 1
  await E(() => { document.getElementById('b-mmclose').click(); document.getElementById('b-load').click(); document.querySelector('#mmBody .slotdel[data-n="1"]').click(); document.getElementById('b-slotyes').click(); });
  r.push(await E(() => ['deleted', localStorage.getItem('ventora-save-v1'), !!localStorage.getItem('ventora-save-v1-s3'), __game.latestSlot(), document.querySelectorAll('#mmBody .slotdel').length]));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
