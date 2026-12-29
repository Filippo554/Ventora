// Dal titolo: "Nuova partita" apre gli slot, uno occupato chiede conferma, Annulla non tocca nulla, la conferma riparte da capo;
// poi si torna al titolo.
const open = require('./h.js');
(async () => {
  const { b, p, logs, shot } = await open(); let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? 'ok  ' : 'NO  ', n, x === undefined ? '' : JSON.stringify(x)); };
  await p.waitForTimeout(3000);
  await p.evaluate(() => { const g = window.__game; g.save.playTime = 4520; g.save.maxHp = 20; g.save.objective = 'Raggiungi il Tempio delle Radici a sud della foresta.'; g.saveGame(); g.title.refresh(); });
  await p.keyboard.press('Space'); await p.waitForTimeout(1000); await shot('ti_menu');
  await p.evaluate(() => document.getElementById('b-new').click()); await p.waitForTimeout(600); await shot('ti_confirm');
  const a = await p.evaluate(() => ({ modal: !document.getElementById('menuModal').classList.contains('hide'), slot: document.querySelectorAll('.svslot').length, pieno: document.querySelector('.svslot:not(.empty)')?.dataset.n, testo: document.querySelector('.svslot:not(.empty)')?.innerText }));
  ok('gli slot, con la partita salvata', a.modal && a.slot === 3 && !!a.pieno && /1 h 15 min/.test(a.testo), a);
  await p.click('.svslot:not(.empty)'); await p.waitForTimeout(300);
  ok('uno slot occupato chiede conferma', await p.evaluate(() => !document.querySelector('.slotconfirm').classList.contains('hide') && window.__game.mode === 'title'));
  await p.click('#b-slotno'); await p.waitForTimeout(200);
  ok('Annulla non tocca la partita', await p.evaluate(() => document.querySelector('.slotconfirm').classList.contains('hide') && window.__game.saveSummary(1).time === '1 h 15 min'));
  await p.click('.svslot:not(.empty)'); await p.waitForTimeout(300); await p.click('#b-slotyes');
  let n = null; for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); n = await p.evaluate(() => ({ mode: window.__game.mode, t: Math.round(window.__game.save.playTime || 0), hp: window.__game.save.maxHp })); if (n.mode !== 'title') break; }
  ok('la conferma riparte da capo', n.mode !== 'title' && n.t < 60 && n.hp === 12, n);
  await p.evaluate(() => { const g = window.__game; g.mode = 'play'; g.quitToTitle(); }); let s = null; for (let i = 0; i < 20; i++) { await p.waitForTimeout(500); s = await p.evaluate(() => window.__game.mode); if (s === 'title') break; }
  ok('si torna al titolo', s === 'title', s); await shot('ti_back');
  const er = logs.filter((l) => /PAGEERROR|TypeError/i.test(l)); ok('nessun errore', !er.length, er.slice(0, 3)); console.log('errori', bad); await b.close(); process.exit(bad ? 1 : 0);
})();
