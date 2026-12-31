// The rules of the Dream Guard: bad dreams climb on the blanket, follow the ribbon to the pillow, and toys sewn on buttons stop them. No graphics here.
const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const SONNO = 20, PORTATA = 2.7, PIUMATA = 13;
// the toys: price of each level, reach, and what they do
export const GIOCHI = {
  soldato: { nome: 'Soldatino', fa: 'Spara tappi a chi vede prima. Anche in volo.', p: [50, 75, 140], r: [7.5, 8.5, 9.5], ogni: [0.85, 0.75, 0.5], d: [10, 16, 21] },
  carillon: { nome: 'Carillon', fa: 'La ballerina gira e i sogni rallentano.', p: [70, 70, 110], r: [6, 7, 8], lento: [0.45, 0.54, 0.6], d: [0, 0, 7] },
  catapulta: { nome: 'Catapulta', fa: 'Un cucchiaio di marshmallow. Colpisce in gruppo, solo a terra.', p: [100, 90, 150], r: [12, 13, 14], ogni: [2.6, 2.4, 2.1], d: [28, 48, 74], a: [2.6, 2.9, 3.7] },
  molla: { nome: 'Pagliaccio a molla', fa: 'Salta fuori e rimanda indietro chi passa vicino.', p: [90, 80, 120], r: [3.6, 4, 4.6], ogni: [4.4, 3.8, 3.1], d: [12, 22, 40], m: [8, 10, 13] },
  lume: { nome: 'Lumino', fa: 'Scopre le ombre e le scioglie con la luce.', p: [80, 80, 130], r: [7, 8, 9], d: [10, 17, 15] },
};
export const LISTA = Object.keys(GIOCHI);
// the bad dreams: v speed, z how much sleep they steal, s star dust they leave
export const SOGNI = {
  calzino: { nome: 'Calzino Spaiato', hp: 30, v: 2, z: 1, s: 7, r: 0.6 }, polvere: { nome: 'Gatto di Polvere', hp: 15, v: 3.5, z: 1, s: 4, r: 0.5 }, compito: { nome: 'Compito a Sorpresa', hp: 26, v: 2.5, z: 1, s: 8, r: 0.7, vola: 1 },
  denti: { nome: 'Dentiera', hp: 46, v: 2.4, z: 2, s: 10, r: 0.7 }, ombra: { nome: 'Ombra sul Muro', hp: 42, v: 1.9, z: 2, s: 12, r: 0.7, nascosta: 1 }, cavolo: { nome: 'Cavolo Bollito', hp: 95, v: 1.45, z: 2, s: 16, r: 0.9, duro: 0.6 },
  armadio: { nome: 'Armadio con dentro Qualcuno', hp: 270, v: 1.05, z: 5, s: 34, r: 1.4, duro: 0.4 }, domani: { nome: 'Domani', hp: 1e9, v: 0.86, z: 99, s: 0, r: 2.4 },
};
// (duro: how much of a cork gets through)
// four nights. vie: the ribbons, from the edge of the bed to the pillow; bot: the buttons; ond: waves of [dream, how many, seconds between, ribbon, delay]
const o = (...g) => g.map(([k, n, ogni, via = 0, dopo = 0]) => ({ k, n, ogni, via, dopo }));
export const NOTTI = [
  { nome: 'Lunedì', t: 'I calzini spaiati', soldi: 130, giochi: ['soldato', 'carillon', 'catapulta'], vie: [[[-4, 27], [-4, 19], [7, 14], [8, 6], [-7, 1], [-8, -7], [3, -11], [3, -19]]],
    bot: [[1.5, 19.5], [2.5, 10.2], [12.2, 9], [-1.5, 5.6], [-11.5, 3.6], [-3.6, -3.4], [-11.6, -9.8], [7.2, -9.5], [-1.6, -14.4]],
    ond: [o(['calzino', 5, 1.6]), o(['calzino', 8, 1.2]), o(['polvere', 10, 0.55], ['calzino', 5, 1.4, 0, 4]), o(['calzino', 8, 1], ['compito', 4, 1.8, 0, 3]), o(['polvere', 14, 0.4], ['calzino', 8, 0.9, 0, 3], ['armadio', 1, 1, 0, 8])] },
  { nome: 'Martedì', t: 'La verifica di domani', soldi: 170, giochi: ['soldato', 'carillon', 'catapulta', 'molla'], vie: [[[6, 27], [6, 18], [-6, 15], [-8, 7], [0, 2.5], [0, -8], [2, -19]], [[17.5, 4], [11, 4], [10, -4], [0, -8], [2, -19]]],
    bot: [[0.6, 20.6], [-0.8, 11.6], [-12.4, 11], [-4, 0.2], [4.4, 6.4], [13.8, -0.6], [5.6, -2], [-4.4, -8], [7.4, -9.6], [-2.4, -14.6]],
    ond: [o(['calzino', 8, 1.1], ['calzino', 4, 1.6, 1, 5]), o(['compito', 7, 1.2], ['polvere', 8, 0.5, 1, 3]), o(['denti', 6, 1.5], ['calzino', 8, 0.9, 1, 2]), o(['polvere', 16, 0.35], ['compito', 7, 1.1, 1, 3], ['armadio', 1, 1, 0, 7]), o(['denti', 8, 1.1, 1], ['calzino', 12, 0.7], ['armadio', 2, 6, 0, 5]), o(['compito', 14, 0.6], ['denti', 8, 1, 1, 3], ['armadio', 2, 5, 1, 8], ['polvere', 16, 0.3, 0, 12])] },
  { nome: 'Mercoledì', t: 'Chi ha spento la luce', soldi: 200, giochi: LISTA, buio: 1, vie: [[[-17.5, 14], [-9, 14], [-7, 6], [1, 4], [2, -6], [0, -19]], [[17.5, 17], [9, 17], [8, 9], [1, 4], [2, -6], [0, -19]], [[17.5, -9], [9, -9], [2, -6], [0, -19]]],
    bot: [[-11.4, 9.6], [-3.4, 10.2], [4, 13], [12.6, 12.6], [-2.6, -0.4], [5.6, 0.6], [6.4, -4.6], [-3.4, -8.6], [6.2, -13.4], [-4.6, -14.6], [12.6, -4.4]],
    ond: [o(['ombra', 5, 1.8], ['calzino', 6, 1.1, 1, 4]), o(['polvere', 14, 0.4, 1], ['ombra', 6, 1.3, 0, 3]), o(['cavolo', 3, 2.4, 2], ['calzino', 10, 0.8, 0, 2], ['compito', 6, 1, 1, 5]), o(['ombra', 8, 1, 2], ['denti', 8, 1, 1, 3]), o(['armadio', 2, 5], ['cavolo', 3, 2, 1, 2], ['compito', 10, 0.7, 2, 6]), o(['ombra', 12, 0.7], ['denti', 10, 0.8, 1, 3], ['armadio', 2, 4, 1, 7], ['cavolo', 4, 1.6, 2, 10])] },
  { nome: 'Giovedì', t: 'Domani', soldi: 320, giochi: LISTA, ultima: 1, alba: 160, vie: [[[-12, 27], [-12, 20], [11, 18], [12, 9], [-11, 6], [-12, -3], [9, -7], [8, -13], [0, -14], [0, -19]], [[-17.5, 1], [-12, -3], [9, -7], [8, -13], [0, -14], [0, -19]]],
    bot: [[-6.4, 23.4], [2, 15], [7, 22.4], [15.6, 13.4], [4.4, 11.6], [-6, 9.8], [-15, 9.8], [3, 2.4], [-7, 1.4], [0.6, -2], [12.6, -3.2], [-4.6, -9.4], [3.6, -10.4], [-5.2, -15.4], [12.4, -14.2]],
    ond: [o(['calzino', 12, 0.8], ['polvere', 12, 0.4, 1, 4]), o(['compito', 12, 0.7], ['denti', 8, 1, 1, 4], ['ombra', 6, 1, 0, 7]), o(['armadio', 3, 4], ['cavolo', 5, 1.4, 1, 3], ['polvere', 20, 0.25, 0, 9]), o(['domani', 1, 1], ['calzino', 14, 2.6, 1, 14], ['compito', 12, 3, 0, 26], ['ombra', 12, 3, 1, 44], ['denti', 14, 2.4, 0, 60], ['armadio', 3, 14, 1, 72], ['polvere', 40, 0.7, 1, 96], ['cavolo', 6, 5, 0, 104])] },
];
// how much the dreams harden, night by night and wave by wave
export const DURI = [[1, 0.42], [0.95, 0.2], [1.1, 0.25], [1.45, 0.45]];
// points along a ribbon, corners rounded, one every 0.25 m
export function nastro(P) {
  const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = hyp(b[0] - a[0], b[1] - a[1]), lc = hyp(c[0] - b[0], c[1] - b[1]), r = Math.min(2.6, la * 0.45, lc * 0.45), p = [b[0] + (a[0] - b[0]) * r / la, b[1] + (a[1] - b[1]) * r / la], q = [b[0] + (c[0] - b[0]) * r / lc, b[1] + (c[1] - b[1]) * r / lc]; for (let k = 0; k <= 8; k++) { const u = k / 8, w = 1 - u; Q.push([w * w * p[0] + 2 * w * u * b[0] + u * u * q[0], w * w * p[1] + 2 * w * u * b[1] + u * u * q[1]]); } } Q.push(P[P.length - 1]);
  const R = [], D = 0.25; let l = 0; for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], n = hyp(b[0] - a[0], b[1] - a[1]); while (l <= n && n) { R.push([a[0] + (b[0] - a[0]) * l / n, a[1] + (b[1] - a[1]) * l / n]); l += D; } l -= n; } R.push(Q[Q.length - 1]); return { p: R, l: (R.length - 1) * D };
}
export const lungo = (N, s) => { const u = clamp(s / 0.25, 0, N.p.length - 1.001), i = Math.floor(u), f = u - i, a = N.p[i], b = N.p[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };

export class Letto {
  constructor(n, o = {}) {
    this.n = n; const N = this.N = NOTTI[n]; this.vie = N.vie.map(nastro); this.x = o.seme || 1; this.soldi = N.soldi; this.sonno = SONNO; this.t = 0; this.onda = -1; this.pausa = o.pausa ?? 25; this.stato = 'pausa'; this.coda = []; this.sogni = []; this.torri = []; this.tiri = []; this.polveri = []; this.ev = []; this.id = 0; this.presi = 0; this.sfuggiti = 0; this.colpiti = 0; this.arin = [0, -12]; this.alba = 0; this.facile = o.facile || 0; this.infinita = !!o.infinita; this.fermi = 0;
  }
  caso() { this.x = (this.x * 48271) % 2147483647; return this.x / 2147483647; }
  get ondate() { return this.N.ond.length; } get stelle() { return this.sonno >= SONNO ? 3 : this.sonno >= SONNO * 0.6 ? 2 : 1; }
  dillo(t, o = {}) { this.ev.push({ t, ...o }); }
  puoi(k) { return this.N.giochi.includes(k) && this.soldi >= GIOCHI[k].p[0]; }
  torre(b) { return this.torri.find((q) => q.b === b); }
  compra(b, k) { if (this.torre(b) || !this.N.bot[b] || !this.puoi(k)) return false; const [x, z] = this.N.bot[b]; this.soldi -= GIOCHI[k].p[0]; const T = { b, k, lv: 0, x, z, t: 0.6, a: 0, id: ++this.id, speso: GIOCHI[k].p[0], fa: 0 }; this.torri.push(T); this.dillo('compra', { T }); return T; }
  costo(T) { return GIOCHI[T.k].p[T.lv + 1]; }
  cresci(b) { const T = this.torre(b); if (!T || T.lv >= 2 || this.soldi < this.costo(T)) return false; const c = this.costo(T); this.soldi -= c; T.speso += c; T.lv++; this.dillo('cresci', { T }); return true; }
  vendi(b) { const T = this.torre(b); if (!T) return false; const n = Math.round(T.speso * 0.7); this.soldi += n; this.torri.splice(this.torri.indexOf(T), 1); this.dillo('vendi', { T, n }); return n; }
  // next wave, now: what is left of the pause becomes star dust
  chiama() { if (this.stato !== 'pausa') return false; const n = Math.round(this.pausa * 1.2); if (this.onda >= 0 && n > 0) { this.soldi += n; this.dillo('premio', { n }); } this.pausa = 0; this.via(); return true; }
  gruppi(i) { if (i < this.N.ond.length) return this.N.ond[i]; const f = 1 + (i - this.N.ond.length + 1) * 0.35, K = ['calzino', 'polvere', 'compito', 'denti', 'cavolo', 'armadio', ...(this.N.giochi.includes('lume') ? ['ombra'] : [])]; return Array.from({ length: 3 + Math.min(3, Math.floor(f)) }, (_, j) => { const k = K[Math.floor(this.caso() * K.length)]; return { k, n: Math.max(1, Math.round((k === 'armadio' ? 1 : k === 'cavolo' ? 3 : k === 'polvere' ? 12 : 7) * f)), ogni: Math.max(0.25, (k === 'armadio' ? 4 : 1) / f), via: Math.floor(this.caso() * this.vie.length), dopo: j * 2.5 }; }); }
  via() { this.onda++; this.stato = 'onda'; this.coda = this.gruppi(this.onda).map((g) => ({ ...g, t: g.dopo })); if (this.N.ultima && this.onda === this.ondate - 1) this.alba = this.N.alba; this.dillo('onda', { n: this.onda, k: this.coda.map((g) => g.k) }); }
  nasce(k, via, s = 0) { const S = SOGNI[k], f = k === 'domani' ? 1 : (DURI[this.n][0] + DURI[this.n][1] * Math.max(0, this.onda)) * (1 - this.facile * 0.3) * 1.2 ** Math.max(0, this.onda - this.ondate + 1); const [x, z] = lungo(this.vie[via], s), q = { id: ++this.id, k, via, s, x, z, hp: S.hp * f, max: S.hp * f, v: S.v * (1 + 0.04 * Math.max(0, this.onda - this.ondate + 1)), lat: (this.caso() - 0.5) * 1.5, lento: 0, giu: 0, spinta: 0, visto: S.nascosta ? 0 : 1, fase: this.caso() * 6, dps: 0, a: 0, vivo: true, cot: 0 }; this.sogni.push(q); this.dillo('nasce', { q }); return q; }
  // a blow of the pillow: every dream in front, near
  cuscino(x, z, yaw, f = 1) { let n = 0; for (const q of this.sogni) { const d = hyp(q.x - x, q.z - z); if (d > PORTATA + SOGNI[q.k].r) continue; const c = ((q.x - x) * Math.sin(yaw) + (q.z - z) * Math.cos(yaw)) / (d || 1); if (c < 0.1 && d > 1.3) continue; this.male(q, PIUMATA * f, 'cuscino'); if (q.k !== 'domani') q.spinta = Math.max(q.spinta, (q.k === 'armadio' ? 0.5 : 2.2) * f); n++; } if (n) this.dillo('piume', { x, z, n }); return n; }
  male(q, d, chi) { if (!q.vivo) return; q.hp -= d; q.dps += d; q.bianco = 0.12; this.dillo('male', { q, d, chi }); if (q.hp <= 0) this.muore(q); }
  muore(q) { const S = SOGNI[q.k]; q.vivo = false; this.presi++; const n = S.s; this.polveri.push({ x: q.x, z: q.z, n, t: 0, id: ++this.id }); this.dillo('preso', { q }); if (q.k === 'armadio') for (let i = 0; i < 3; i++) { const c = this.nasce('calzino', q.via, Math.max(0, q.s - i * 0.9)); c.giu = 0.5; } }
  vede(T, q) { return q.vivo && (q.visto > 0.4 || T.k === 'lume' || T.k === 'carillon' || T.k === 'molla'); }
  passo(dt) {
    if (this.stato === 'vinta' || this.stato === 'persa') return; this.t += dt; const [ax, az] = this.arin;
    if (this.stato === 'pausa') { this.pausa -= dt; if (this.pausa <= 0) this.via(); }
    for (const g of this.coda) { g.t -= dt; while (g.n > 0 && g.t <= 0) { this.nasce(g.k, g.via); g.n--; g.t += g.ogni; } } this.coda = this.coda.filter((g) => g.n > 0);
    // the dreams walk
    const L = this.torri, lumi = L.filter((T) => T.k === 'lume'), car = L.filter((T) => T.k === 'carillon');
    for (const q of this.sogni) {
      const S = SOGNI[q.k]; q.bianco = Math.max(0, (q.bianco || 0) - dt); let le = 0; for (const T of car) if (hyp(T.x - q.x, T.z - q.z) < GIOCHI.carillon.r[T.lv]) { le = Math.max(le, GIOCHI.carillon.lento[T.lv]); if (T.lv === 2) this.goccia(q, GIOCHI.carillon.d[2] * dt, T); } q.lento = le; if (q.colla > 0) { q.colla -= dt; q.lento = Math.max(q.lento, 0.45); }
      if (S.nascosta) { const lu = lumi.some((T) => hyp(T.x - q.x, T.z - q.z) < GIOCHI.lume.r[T.lv]) || hyp(ax - q.x, az - q.z) < 3.4; q.visto = clamp(q.visto + (lu ? 4 : -1.2) * dt, 0, 1); }
      q.dps *= Math.exp(-dt / 1.6); let v = q.v; if (q.k === 'denti') { q.fase += dt; v = q.fase % 3 < 1.1 ? 0.25 : q.v * 1.75; q.corre = v > 1; } else if (q.k === 'domani') { v = S.v * (1 - Math.min(0.86, q.dps / 230)); q.lento *= 0.35; } else if (q.k === 'cavolo') { q.cura = (q.cura || 0) - dt; if (q.cura <= 0) { q.cura = 1; for (const w of this.sogni) if (w !== q && w.vivo && w.hp < w.max && w.k !== 'domani' && hyp(w.x - q.x, w.z - q.z) < 4) { w.hp = Math.min(w.max, w.hp + 6); this.dillo('cura', { q: w }); } } }
      if (q.giu > 0) q.giu -= dt; else if (q.spinta > 0.02) { const d = Math.min(q.spinta, dt * 13); q.s = Math.max(0, q.s - d); q.spinta -= d; } else q.s += v * (1 - q.lento) * dt;
      const V = this.vie[q.via], [x, z] = lungo(V, q.s), [x2, z2] = lungo(V, q.s + 0.4), l = hyp(x2 - x, z2 - z) || 1, lat = q.k === 'domani' ? 0 : q.lat * Math.min(1, q.s / 3); q.x = x - (z2 - z) / l * lat; q.z = z + (x2 - x) / l * lat; if (l > 0.01) q.a = Math.atan2(x2 - x, z2 - z);
      if (q.vivo && q.s >= V.l - 0.3) { q.vivo = false; q.arrivato = 1; if (q.k === 'domani') { this.arrivo = this.alba <= 0 ? 'alba' : 'presto'; if (this.arrivo === 'presto') { this.sonno = 0; this.dillo('ruba', { q, z: 99 }); } } else { this.sonno = Math.max(0, this.sonno - S.z); this.sfuggiti++; this.dillo('ruba', { q, z: S.z }); } }
    }
    for (const T of L) this.gioca(T, dt);
    for (const c of this.tiri) { c.t += dt; if (c.q && c.q.vivo) { c.x1 = c.q.x; c.z1 = c.q.z; } if (c.t >= c.du && !c.via) { c.via = 1; if (c.k === 'soldato') { if (c.q?.vivo) { const d = c.d * (SOGNI[c.q.k].duro || 1); this.male(c.q, d, c.T); c.T.fa += d; } } else { let n = 0; for (const q of this.sogni) if (q.vivo && !SOGNI[q.k].vola && hyp(q.x - c.x1, q.z - c.z1) < c.a + SOGNI[q.k].r * 0.5) { this.male(q, c.d, c.T); c.T.fa += c.d; n++; if (c.T.lv === 2) q.colla = 1.6; } this.dillo('splat', { x: c.x1, z: c.z1, a: c.a, n }); } } } this.tiri = this.tiri.filter((c) => !c.via);
    // star dust: it goes to whoever comes near, and half is lost to whoever does not
    for (const s of this.polveri) { s.t += dt; const d = hyp(s.x - ax, s.z - az); if (s.t > 0.35 && (d < 1.1 || (s.v > 0 && d < 1.6))) { this.soldi += s.n; s.via = 1; this.dillo('stella', { s, n: s.n }); } else if (d < 4.6 && s.t > 0.3) { s.v = Math.min(16, (s.v || 3) + dt * 30); s.x += (ax - s.x) / d * s.v * dt; s.z += (az - s.z) / d * s.v * dt; } else if (s.t > 11) { const n = Math.ceil(s.n / 2); this.soldi += n; s.via = 1; this.dillo('svanisce', { s, n }); } } this.polveri = this.polveri.filter((s) => !s.via); this.sogni = this.sogni.filter((q) => q.vivo);
    if (this.alba > 0 && (this.alba -= dt) <= 0) { this.alba = 0; this.dillo('alba'); this.coda = []; for (const q of this.sogni) if (q.k !== 'domani') { q.vivo = false; this.dillo('preso', { q }); } this.sogni = this.sogni.filter((q) => q.vivo); this.stato = 'vinta'; this.dillo('vinta'); return; }
    if (this.sonno <= 0) { this.stato = 'persa'; this.dillo('persa', { presto: this.arrivo === 'presto' }); return; }
    if (this.stato === 'onda' && !this.coda.length && !this.sogni.length && !this.alba) { if (this.onda >= this.ondate - 1 && !this.infinita) { this.stato = 'vinta'; this.dillo('vinta'); } else { this.stato = 'pausa'; this.pausa = 18; const n = 20 + this.onda * 6; this.soldi += n; this.dillo('pulito', { n }); } }
  }
  goccia(q, d, T) { if (!q.vivo) return; q.hp -= d; q.dps += d; T.fa += d; if (q.hp <= 0) this.muore(q); }
  gioca(T, dt) {
    const G = GIOCHI[T.k], r = G.r[T.lv]; T.t -= dt; T.q = null; if (T.k === 'carillon') { T.on = this.sogni.some((q) => hyp(q.x - T.x, q.z - T.z) < r); return; }
    let best = null, bs = -1; const den = []; for (const q of this.sogni) { if (!this.vede(T, q)) continue; const d = hyp(q.x - T.x, q.z - T.z); if (d > r + SOGNI[q.k].r * 0.6) continue; if (T.k === 'catapulta' && (SOGNI[q.k].vola || d < 2.2)) continue; den.push(q); const s = q.s - this.vie[q.via].l + (q.k === 'domani' ? 30 : 0); if (!best || s > bs) { best = q; bs = s; } }
    if (!best) return; T.q = best; T.a = Math.atan2(best.x - T.x, best.z - T.z);
    if (T.k === 'lume') { const Q = T.lv === 2 ? den : [best]; T.Q = Q.map((q) => q.id); for (const q of Q) this.goccia(q, G.d[T.lv] * dt * (q.k === 'ombra' ? 1.8 : 1), T); return; }
    if (T.t > 0) return; T.t = G.ogni[T.lv]; const d = hyp(best.x - T.x, best.z - T.z);
    if (T.k === 'soldato') { this.tiri.push({ k: 'soldato', T, q: best, t: 0, du: Math.max(0.05, d / 26), d: G.d[T.lv], x: T.x, z: T.z, x1: best.x, z1: best.z, id: ++this.id }); this.dillo('sparo', { T }); }
    else if (T.k === 'catapulta') { const du = 0.55 + d * 0.04, S = SOGNI[best.k], [x1, z1] = lungo(this.vie[best.via], best.s + S.v * (1 - best.lento) * du * 0.9); this.tiri.push({ k: 'catapulta', T, t: 0, du, d: G.d[T.lv], a: G.a[T.lv], x: T.x, z: T.z, x1, z1, id: ++this.id }); this.dillo('lancio', { T }); }
    else { for (const q of den) { this.male(q, G.d[T.lv], T); T.fa += G.d[T.lv]; if (q.k !== 'domani') { q.spinta = Math.max(q.spinta, G.m[T.lv] * (q.k === 'armadio' ? 0.4 : 1) * 0.72 ** (q.voli || 0)); q.voli = (q.voli || 0) + 1; } else q.spinta = Math.max(q.spinta, 0.9); } this.dillo('scatta', { T, n: den.length }); }
  }
}
// someone who plays decently: for balance and tests
export class Guardiano {
  constructor(L, o = {}) { this.L = L; this.lento = o.lento || 0; this.t = 0; this.c = 0; this.piano = o.piano || ['soldato', 'catapulta', 'soldato', 'carillon', 'molla', 'lume', 'soldato', 'catapulta', 'lume', 'soldato', 'catapulta', 'carillon', 'soldato', 'molla', 'catapulta']; this.fermo = !!o.fermo; }
  passo(dt) {
    const L = this.L, N = L.N; this.t -= dt; if (this.t <= 0) { this.t = 0.7 + this.lento; const P = this.piano.filter((k) => N.giochi.includes(k)); const buchi = N.bot.map((b, i) => [i, this.valore(i)]).filter(([i]) => !L.torre(i)).sort((a, b) => b[1] - a[1]), k = P[L.torri.length % P.length]; if (N.buio && !L.torri.some((T) => T.k === 'lume') && buchi.length) { if (L.puoi('lume')) L.compra(buchi[0][0], 'lume'); } else if (buchi.length && L.torri.length < 5 + L.onda * 1.6) { if (L.puoi(k)) L.compra(buchi[0][0], k); } else { const T = L.torri.filter((q) => q.lv < 2).sort((a, b) => b.fa - a.fa)[0]; if (T) L.cresci(T.b); else if (buchi.length && L.puoi(k)) L.compra(buchi[0][0], k); } }
    if (this.fermo) return; const a = L.arin; let m = null, md = 1e9; for (const q of L.sogni) { const d = hyp(q.x - a[0], q.z - a[1]) - q.s * 0.15; if (q.k !== 'domani' && !SOGNI[q.k].vola && d < md) { md = d; m = q; } } for (const s of L.polveri) { const d = hyp(s.x - a[0], s.z - a[1]) - 1; if (d < md) { md = d; m = s; } } this.c -= dt; if (!m) return; const d = hyp(m.x - a[0], m.z - a[1]) || 1; if (d > 1.4 || m.n) { const v = Math.min(d, 6.2 * dt); a[0] += (m.x - a[0]) / d * v; a[1] += (m.z - a[1]) / d * v; } else if (this.c <= 0) { this.c = 0.45 + this.lento * 0.2; L.cuscino(a[0], a[1], Math.atan2(m.x - a[0], m.z - a[1])); }
  }
  valore(i) { const [x, z] = this.L.N.bot[i]; let n = 0; this.L.vie.forEach((V) => V.p.forEach((p, k) => { if (hyp(p[0] - x, p[1] - z) < 7) n += 1 + k / V.p.length; })); return n; }
}
