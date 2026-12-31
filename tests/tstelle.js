// Le stelle dei Mondi: ogni mondo finito si rigioca da capo a tempo; tempo migliore, tre stelle, scheda, traguardo.
// SHOTS=cartella per le foto, SOLO=id,id prova solo quelli.
const open = require('./h.js'), auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); let bad = 0; const D = process.env.SHOTS, SOLO = (process.env.SOLO || '').split(',').filter(Boolean), E = (f, a) => p.evaluate(f, a), foto = async (n) => { if (D) await shot(D + '/' + n.replace('.png', '')); };
  const ok = (n, c, x) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x)); };
  const NOMI = { cuscini: 'colombaia', seta: 'seta', alba: 'locanda', tasca: 'tasca', golf: 'golf', cena: 'cena', guardia: 'guardia', flipper: 'flipper', minuto: 'serra', timidi: 'fiume', gigante: 'colosso', teatro: 'ombre', ora: 'orologio', ghiande: 'bosco', officina: 'rottami', discesa: 'montagna' }, FINE = { cuscini: 'cusciniFine', seta: 'setaFine', alba: 'albaFine', tasca: 'tascaFine', golf: 'golfFine', cena: 'cenaFine', guardia: 'guardiaFine', flipper: 'flipperFine', minuto: 'minutoFine', timidi: 'timidiFine', torta: 'tortaFine', grotta: 'grottaFine', vicolo: 'vicoloFine', palazzo: 'palazzoFine', sospeso: 'sospesoFine', discesa: 'discesaFine', citta: 'cittaFine', officina: 'officinaFine', lana: 'lanaFine', ghiande: 'ghiandeFine', hotel: 'hotelFine', zucche: 'zuccheFine', giostre: 'giostreFine', occhio: 'occhioFine', treno: 'trenoFine', organo: 'organoFine', tela: 'telaFine', lune: 'luneFine', gigante: 'giganteFine', teatro: 'teatroFine', libro: 'libroFine', ora: 'oraFine', erba: 'erbaFine', deserto: 'sabbiaFine' };
  try {
    // a save of the Worlds in which everything is finished
    let r = await E((FINE) => { const g = __game, S = g.mondi.seme(g.freshSave()); for (const k in FINE) { S.flags[FINE[k]] = S.flags[k] = true; } Object.assign(S.flags, { ambrogio: true, ruzzola: true, nadira: true, surf: true, sabbia: true, briciola: true, mirtilla: true, adele: true, celeste: true, iride: true, ersilia: true, nives: true, fosco: true, ottavia: true, girandola: true, palpebra: true, cocciuta: true, toppa: true, brugola: true, compasso: true, bernarda: true, filo: true, diapason: true, cucchiaio: true });
      S.mondiR = {}; for (const k in FINE) S.mondiR[k] = { n: 1, best: 754, s: 1 }; S.savedAt = 5; S.v ||= 2; localStorage.setItem('ventora-save-v1-s4', JSON.stringify(S)); g.mondi.open(); const q = document.querySelector('.mondo[data-m="treno"]'); return { st: q.querySelectorAll('em.si').length, t: q.querySelector('s').textContent, f: document.querySelector('.mondi-fondo').textContent.trim().slice(0, 44) }; }, FINE);
    ok('le schede mostrano stelle e tempo', r.st === 1 && r.t === '12:34' && /33 di 99/.test(r.f), r); await p.waitForTimeout(500); await foto('00_schede.png');
    r = await E(() => { document.querySelector('.mondo[data-m="treno"]').click(); return { b: !!document.getElementById('b-msfida'), n: document.querySelectorAll('.mondo-s li.si').length }; }); ok('un mondo finito apre la sua pagina', r.b && r.n === 1, r); await p.waitForTimeout(500); await foto('01_pagina.png');
    await auto(p); let i = 0;
    for (const id of SOLO.length ? SOLO : Object.keys(FINE)) {
      r = await E(async ([id, i, nome, fine]) => {
        const g = __game; g.sessionPlayed = false; if (i === 0 && id === 'treno') document.getElementById('b-msfida').click(); else { g.ui.hide('menuModal'); g.mondi.go(id, true); }
        let n = 0; const qui = () => g.level && g.level.name === nome && g.mode === 'play' && !g.transitioning; for (; n < 260 && !qui(); n++) { await autoUntil(qui, 4); await tick(60); }
        const F = g.save.flags, a = { lv: g.level.name, m: g.mode, f: !!F[fine], c: { ...(g.save.corse[id] || {}) } }; const t0 = a.c.t || 0; step(45, 1 / 30); await tick(30); a.dt = +((g.save.corse[id]?.t || 0) - t0).toFixed(2); a.txt = document.getElementById('mondo-tempo').textContent; a.su = document.getElementById('mondo-tempo').classList.contains('su'); return a;
      }, [id, i, NOMI[id] || id, FINE[id]]);
      ok('da capo: ' + id, r.lv === (NOMI[id] || id) && !r.f && r.c.sfida && r.dt >= 0 && r.su, r); await foto('1' + String.fromCharCode(97 + i) + '_' + id + '.png');
      // the end of it, better than before and never out of hearts
      r = await E(async ([id, fine, i]) => { const g = __game; await autoUntil(() => g.mode === 'play', 60); if (i % 2) g.mondi.ko(); g.save.corse[id].t = 700; g.save.flags[fine] = true; for (let k = 0; k < 40 && g.save.corse[id]; k++) { step(4, 1 / 30); await tick(20); } const R = g.save.mondiR[id]; return { R, su: document.getElementById('mondo-fine').classList.contains('su'), c: !!g.save.corse[id] }; }, [id, FINE[id], i]);
      ok('  stelle: ' + id, r.su && !r.c && r.R.n === 2 && r.R.s === (i % 2 ? 5 : 7) && r.R.best < 702, r); if (i < 2) { await p.waitForTimeout(900); await foto('2' + i + '_fine.png'); } i++;
    }
    r = await E(() => { const g = __game; step(70, 1 / 30); const G = g.ach?.got || g.achievements?.got; return { a: !!G.mondiStelle, regali: ['fine', 'arco', 'boss'].filter((k) => G[k]), dati: [...((g.ach || g.achievements).dati || [])] }; }); if (!SOLO.length) ok('traguardo «Cielo stellato»', r.a, r); ok('nessun traguardo regalato', !r.regali.length && r.dati.length > 3, r);
  } catch (e) { bad++; console.log('FAIL eccezione', e.message.slice(0, 900)); await foto('99_errore').catch(() => {}); }
  const err = logs.filter((l) => !/GL Driver|KHR_parallel|'defines' is not a property|^warning/.test(l)); console.log('errori', err.length, err.slice(0, 6).join('\n').slice(0, 1500)); console.log(bad ? 'ROSSO ' + bad : 'VERDE'); await b.close(); process.exit(bad ? 1 : 0);
})();
