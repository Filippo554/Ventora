// A change of resolution must never leave an empty canvas on screen: every resize is followed by a drawing in the same frame
const open = require('./h.js');
(async () => {
  const { b, p } = await open(); const r = await p.evaluate(async () => {
    const g = __game, log = []; const rs = g.resize.bind(g), fr = g.frame.bind(g); g.resize = () => { log.push('r'); rs(); }; g.frame = (dt) => { log.push('f'); fr(dt); }; const lp = g.loop.bind(g); g.loop = (t) => { log.push('['); lp(t); log.push(']'); };
    g.settings.autoRes = true; for (let i = 0; i < 6; i++) { g.perf = { t: 1.6, n: 30 + i, sum: 1.6, good: 0, fpsT: 0, fpsN: 0 }; g.last = performance.now() - 40; await new Promise((q) => requestAnimationFrame(q)); await new Promise((q) => setTimeout(q, 60)); } return { s: log.join(''), res: g.resScale };
  }); const n = (r.s.match(/r/g) || []).length, late = /f[^\][]*r/.test(r.s); console.log(n && !late ? 'OK' : 'FAIL ', 'cambi di risoluzione', n, 'dopo il disegno:', late, r.res); await b.close(); process.exit(n && !late ? 0 : 1);
})();
