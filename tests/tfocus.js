// Another window takes the focus: the game pauses and saves, a pad is ignored, still menus redraw slowly
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r1 = await E(async () => { const g = __game; tp(-10, 30, 0); step(30); g.saveGame(); const t0 = JSON.parse(localStorage.getItem('ventora-save-v1')).savedAt; await tick(20); dispatchEvent(new Event('blur')); const t1 = JSON.parse(localStorage.getItem('ventora-save-v1')).savedAt; return [g.mode, t1 > t0]; });
  ok('perdendo il fuoco: pausa e salvataggio', r1[0] === 'pause' && r1[1], r1);
  const r2 = await E(() => { const g = __game; g.resume(); step(2); const hf = document.hasFocus; document.hasFocus = () => false;
    const pad = { id: 'finto', connected: true, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 9, value: i === 9 ? 1 : 0 })), axes: [0, 0, 0, 0], vibrationActuator: null };
    const gp = navigator.getGamepads; navigator.getGamepads = () => [pad]; step(3); const m = g.mode; navigator.getGamepads = gp; document.hasFocus = hf; return [m]; });
  ok('controller ignorato senza fuoco', r2[0] === 'play', r2);
  const r3 = await E(async () => { const g = __game; g.pause(); const hf = document.hasFocus; document.hasFocus = () => false; let n = 0; const f = g.frame.bind(g); g.frame = (dt) => { n++; return f(dt); }; await tick(1000); g.frame = f; document.hasFocus = hf; return [n]; });
  ok('menu in secondo piano a circa 10 fps', r3[0] <= 14, r3);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
