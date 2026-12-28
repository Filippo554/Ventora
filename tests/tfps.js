// The same effects at 60 and at 144 Hz: the sword trail is as long, a fireball sheds as many particles per
// second, the camera shake is a smooth noise that the option scales (0 = none); the third hit of the combo
// shoves harder than the first.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  // sword trail: path length of the tip after 0.25 s of the first swing
  const r1 = await E(() => {
    const g = __game, P = g.player;
    const run = (dt) => {
      tp(-4, 44, 0); P.state = 'normal'; step(10, 1 / 60); P.trail.pts.length = 0; P.trail.wasOn = false;
      P.startAttack(0); let t = 0; while (t < 0.25 - 1e-6) { step(1, dt); t += dt; }
      const pts = P.trail.pts; let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i][1].distanceTo(pts[i - 1][1]);
      return +L.toFixed(3);
    };
    const a = run(1 / 60), b2 = run(1 / 144); P.state = 'normal';
    return [a, b2, +(b2 / a).toFixed(3)];
  });
  ok('scia della spada uguale a 60 e 144 Hz (±10%)', r1[0] > 0.3 && Math.abs(r1[2] - 1) < 0.1, r1);
  // a fireball's particles per second
  const r2 = await E(() => {
    const g = __game, P = g.player, emit = g.particles.emit.bind(g.particles), fire = g.particles.fire.bind(g.particles);
    const run = (dt) => {
      const fb = g.spawnFireball(new g.THREE.Vector3(P.pos.x, P.pos.y + 30, P.pos.z), new g.THREE.Vector3(0, 0.2, 1).normalize(), null);
      let n = 0;
      g.particles.emit = (o) => { if (o && o.x === fb.pos.x && o.y === fb.pos.y) n += o.count || 1; return emit(o); };
      g.particles.fire = (x, y, z, k) => { if (x === fb.pos.x && y === fb.pos.y) n++; return fire(x, y, z, k); };
      let t = 0; while (t < 1.5 - 1e-6) { step(1, dt); t += dt; }
      g.particles.emit = emit; g.particles.fire = fire; fb.remove = true; step(1, dt);
      return n;
    };
    const a = run(1 / 60), b2 = run(1 / 144);
    return [a, b2, +(b2 / a).toFixed(3)];
  });
  ok('particelle di una sfera di fuoco al secondo uguali a 60 e 144 Hz (±15%)', r2[0] > 40 && Math.abs(r2[2] - 1) < 0.15, r2);
  // the third hit shoves harder
  const r3 = await E(() => {
    const g = __game, P = g.player, s = g.level.entities.find((e) => e.bestiaryId === 'gelatina' && e.alive);
    if (!s) return ['nessuna gelatina'];
    const home = s.pos.clone(), think = s.update; // held still: a slime that bites first would cut the swing short
    const hitWith = (i) => {
      s.update = () => {}; s.pos.copy(home); s.knock.set(0, 0, 0); s.hp = 99; s.invuln = 0; s.state = 'idle'; tp(s.pos.x, s.pos.z - 1.6, 0); P.yaw = 0; P.state = 'normal'; step(2, 1 / 60);
      P.yaw = Math.atan2(s.pos.x - P.pos.x, s.pos.z - P.pos.z); P.hitSet.clear(); P.startAttack(i);
      // the shove is read right after the hit: the slime turns it into speed on its next update
      let k = 0; const h0 = s.hurt; s.hurt = function (d, info) { const r = h0.call(this, d, info); k = Math.max(k, this.knock.length()); return r; };
      for (let f = 0; f < 40; f++) step(1, 1 / 60);
      s.hurt = h0; return +k.toFixed(2);
    };
    const k1 = hitWith(0), k3 = hitWith(2); P.state = 'normal'; s.update = think;
    return [k1, k3, +(k3 / Math.max(k1, 0.01)).toFixed(2)];
  });
  ok('il terzo colpo spinge più del primo (≥1,4×)', r3[0] > 0 && r3[2] >= 1.4, r3);
  // camera shake: scaled by the option, none at 0, smooth
  const r4 = await E(() => {
    const g = __game, C = g.camRig, cam = g.camera;
    const run = (scale, dt) => {
      g.settings.shake = scale; g.applySettings(); tp(-4, 44, 0); step(20, dt);
      const base = []; for (let i = 0; i < 12; i++) { step(1, dt); base.push(cam.position.clone()); }
      C.shake(0.6, 0.5); const out = []; let jerk = 0, prev = null;
      for (let i = 0; i < 12; i++) { step(1, dt); const d = cam.position.distanceTo(base[i]); out.push(d); if (prev !== null) jerk = Math.max(jerk, Math.abs(d - prev)); prev = d; }
      return [C.shakeT > 0 ? 1 : 0, +Math.max(...out).toFixed(3), +jerk.toFixed(3)];
    };
    const off = run(0, 1 / 60), full = run(1, 1 / 60), half = run(0.5, 1 / 60);
    g.settings.shake = 1; g.applySettings();
    return [off, full, half];
  });
  ok('scuotimento: 0 = niente, 50% = più debole', r4[0][0] === 0 && r4[0][1] < 0.05 && r4[1][1] > 0.05 && r4[2][1] < r4[1][1], r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n'));
  await b.close();
})();
