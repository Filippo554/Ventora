// The villagers' first words follow the valley: rain, a rainbow after it, the night. Each says it once per spell
// of that weather or night, then talks as usual; a new spell lets them comment again. Marta only after the first
// meeting; nothing inside a temple.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true }); g.overworld.sky.time = 0.4; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  // every line said is recorded; lists are answered with their last entry ("no, thanks")
  await E(() => { const g = __game, ow = g.overworld; window.__said = [];
    g.say = async (lines) => { for (const l of lines) __said.push(l.s + ': ' + l.t); }; g.choose = async (o) => o.length - 1;
    window.talk = async (who) => { __said = []; await g.story[who](null); return __said.slice(); };
    window.sky = (st, t, bow = 0) => { ow.weather.set(st, true); ow.sky.time = t; step(2); ow.weather.bowA = bow; g.story.trackMood(); };
  });
  const r1 = await E(async () => { sky('rain', 0.4); return [await talk('pia'), await talk('pia'), await talk('lena'), await talk('gino'), await talk('shop')]; });
  ok('pioggia: Pia la commenta per prima cosa, una volta sola', /^Pia: Piove!/.test(r1[0][0] || '') && !r1[1].some((t) => /Piove!/.test(t)), [r1[0][0], r1[1][0]]);
  ok('pioggia: anche Lena, Gino e Bruno', /acquazzone/.test(r1[2][0] || '') && /Pioggia sul grano/.test(r1[3][0] || '') && /Con questa pioggia/.test(r1[4][0] || ''), [r1[2][0], r1[3][0], r1[4][0]]);
  const r2 = await E(async () => { sky('clear', 0.4, 0.6); return [__game.story.mood(), await talk('gino'), await talk('lena')]; });
  ok('arcobaleno dopo la pioggia', r2[0] === 'rainbow' && /arcobaleno/.test(r2[1][0] || '') && /colori/.test(r2[2][0] || ''), [r2[0], r2[1][0], r2[2][0]]);
  const r3 = await E(async () => { const F = __game.save.flags; F.martaMet = false; sky('clear', 0.9); const first = await talk('marta'); const again = await talk('marta'); return [__game.story.mood(), await talk('pia'), first, again]; });
  ok('notte: Pia sveglia per le lucciole', r3[0] === 'night' && /lucciole dorate si vedono solo adesso/.test(r3[1][0] || ''), [r3[0], r3[1][0]]);
  ok('Marta: niente commento al primo incontro, poi sì', !r3[2].some((t) => /luccio, il più furbo/.test(t)) && /luccio, il più furbo/.test(r3[3][0] || ''), [r3[2][0], r3[3][0]]);
  const r4 = await E(async () => { sky('clear', 0.4); const calm = await talk('pia'); sky('rain', 0.4); const again = await talk('pia');
    const g = __game, lv = g.level; g.level = {}; const inside = g.story.mood(); g.level = lv; return [calm[0], again[0], inside]; });
  ok('un nuovo acquazzone si commenta di nuovo; nel tempio niente', !/Piove!/.test(r4[0] || '') && /Piove!/.test(r4[1] || '') && r4[2] === null, r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
