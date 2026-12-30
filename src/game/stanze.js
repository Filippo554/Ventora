// The rooms of the City Without Doors: what they are made of, what moves in them, and when they are solved. Like the doors, all of
// it runs without a page. x to the east, z to the south, heights from the pavement.
// materials: calce (pale lime: the chalk holds), and those it does not hold on: ocra, cotto, verde, pietra, lastrico, nero
import * as THREE from 'three';
import { Porte, ALTA, corpo, cammina } from './porte.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), T1 = V(), T2 = V(), PI = Math.PI;
export const PASSI = 12, LONTANO = 60;

export const STANZE = {
  piazza: { nome: 'La Città Senza Porte', sotto: 'Bellissima. Provaci, a entrare', inizio: [0, 0, 17, 0], fa(S) {
    const { q } = S; q(-26, 26, -1, 0, -26, 26, 'lastrico'); q(-27, -26, -1, 14, -27, 27, 'ocra'); q(26, 27, -1, 14, -27, 27, 'cotto'); q(-26, 26, -1, 11, 26, 27, 'verde'); q(-26, -6, -1, 12, -27, -26, 'cotto'); q(6, 26, -1, 12, -27, -26, 'ocra'); q(-6, 6, -1, 26, -32, -26, 'cotto');
    q(-3, 3, 0, 5, -26, -25.85, 'calce'); for (const [x, z] of [[-26, -12], [-26, 6], [25.85, -12], [25.85, 6]]) q(x, x + 0.15, 0, 5, z - 3, z + 3, 'calce'); q(-13, -7, 0, 5, -26, -25.85, 'calce'); q(7, 13, 0, 5, -26, -25.85, 'calce'); q(-8, -2, 0, 5, 25.85, 26, 'calce');
    q(-1.6, 1.6, 0, 0.9, -1.6, 1.6, 'pietra'); S.cerchio(0, 12.4, -24.8); q(-3, 3, 11, 11.4, -25.85, -23.6, 'pietra'); q(-3, 3, 11.4, 16, -26, -25.85, 'calce');
    S.ingressi = [['canale', -25.8, 6, PI / 2], ['gemelli', -25.8, -12, PI / 2], ['slancio', 25.8, -12, -PI / 2], ['luce', 25.8, 6, -PI / 2], ['treno', -10, -25.8, 0], ['distanza', 0, -25.8, 0]];
  } },
  canale: { nome: 'Il canale', sotto: 'Dieci metri d\'acqua e nessun ponte', inizio: [0, 0, 11, 0], giu: -1.4, acqua: -1.7, fa(S) {
    const { q } = S; q(-7, 7, -6, 0, -4, 14, 'lastrico'); q(-7, 7, -6, 0, -34, -14, 'lastrico'); q(-7, 7, -7, -5, -14, -4, 'pietra'); q(-8, -7, -6, 10, -35, 15, 'ocra'); q(7, 8, -6, 10, -35, 15, 'cotto'); q(-7, 7, -1, 10, 14, 15, 'verde'); q(-7, 7, -1, 10, -35, -34, 'cotto');
    q(-7, -6.85, 0, 5, 2, 9, 'calce'); q(-3.5, 3.5, 0, 5.5, -34, -33.85, 'calce'); q(5, 7, 4, 4.4, -12, -7, 'pietra'); q(6.85, 7, 4.4, 8.4, -12, -7, 'calce'); S.cerchio(5.9, 5.3, -9.5); S.chi = ['persiana', 2.6, 0, -27, 0.2];
  } },
  gemelli: { nome: 'Il cortile dei gemelli', sotto: 'Uno di qua, uno di là', inizio: [0, 0, 6.5, 0], fa(S) {
    const { q } = S; q(-9, 9, -1, 0, -9, 9, 'lastrico'); q(-9, 9, -1, 9, 9, 10, 'verde'); q(-9, 9, -1, 9, -10, -9, 'cotto'); for (const s of [-1, 1]) { const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]), m = s > 0 ? 'ocra' : 'cotto'; q(...X(9, 10), -1, 9, -10, -2, m); q(...X(9, 10), -1, 9, 2, 10, m); q(...X(9, 10), 4, 9, -2, 2, m); q(...X(10, 15), -1, 0, -2, 2, 'lastrico'); q(...X(10, 15), -1, 5, -3, -2, 'verde'); q(...X(10, 15), -1, 5, 2, 3, 'verde'); q(...X(10, 15), 4, 5, -2, 2, 'verde'); const g = q(...X(14, 14.6), 0, 4, -2, 2, 'calce'); g.cella = s; q(...X(9, 9.1), 0, 4, -2, 2, 'sbarre', { luce: true }); S.saracinesca(q(...X(9.14, 9.4), 0, 4, -2, 2, 'nero'), 3.95, () => S.piastre[s < 0 ? 0 : 1].su); q(...X(9, 10), -1, 0, -2, 2, 'lastrico'); }
    q(4.8, 9, 0, 4, -9, -4, 'pietra'); q(4.8, 9, 4, 8, -9, -8.85, 'calce'); q(-3, 3, 0, 5, 8.85, 9, 'calce'); S.testa(7, 4, -6.4); S.piastra(-2.2, 0, -2); S.piastra(2.2, 0, -2); S.cerchio(12, 1, 1.4); S.gemelli = { k: 0, chi: 0 }; S.chi = ['gemelli', 0, 0, 0, 0];
  }, fatto: (S) => { if (!S.W.aperte) return false; const [a, b] = S.W.P.map((p) => p.b.cella || 0); return a * b === -1; } },
  slancio: { nome: 'La rincorsa', sotto: 'Per andare lontano, prima bisogna cadere', inizio: [-2, 0, 7, 0], giu: -17.5, acqua: -2.2, fa(S) {
    const { q } = S; q(-6, 6, -20, 0, 0, 10, 'lastrico'); q(6, 12, -17, -16, 0, 10, 'calce'); q(12, 13, -17, 13, -1, 11, 'cotto'); q(11.85, 12, -16, -10, 0.5, 9.5, 'calce'); q(-7, 13, -17, 13, 10, 11, 'verde'); q(-7, -6, -20, 13, -27, 11, 'ocra'); q(6, 13, -17, 13, -1, 0, 'cotto'); q(6, 7, -20, 13, -27, -1, 'cotto');
    q(-6, 6, -4, -3, -8, 0, 'pietra'); q(-6, 6, -20, 0, -26, -8, 'lastrico'); q(-6, 6, -1, 13, -27, -26, 'ocra'); q(-4, 4, 6, 10.6, 9.85, 10, 'calce'); q(2.6, 6, 0, 6, -26, -21.5, 'pietra'); q(2.6, 5.85, 6, 10, -26, -25.85, 'calce'); q(-5.5, 1.5, 0, 5, -26, -25.85, 'calce'); S.cerchio(4.3, 6.9, -23.5); S.chi = ['professore', -2.5, 0, -19, 0.1]; S.pozza = [-6, 6, -8, 0];
  } },
  luce: { nome: 'Il cortile in ombra', sotto: 'Il sole passa di là, tutti i giorni', inizio: [-3, 0, 8, 0], fa(S) {
    const { q } = S; q(-10, 10, -1, 0, -8.3, 10, 'lastrico'); q(-10, 10, -1, 9, 10, 11, 'verde'); q(-11, -10, -1, 9, -32, 11, 'cotto'); q(10, 11, -1, 9, -32, 11, 'ocra'); q(9.85, 10, 0, 4.2, 0, 8, 'calce'); for (const [a, b] of [[-10, -2], [2, 10]]) q(a, b, -1, 9, -8.3, -8, 'cotto'); q(-2, 2, 4, 9, -8.3, -8, 'cotto'); q(3, 9, 0, 4.2, -8, -7.85, 'calce'); q(3, 9, 0, 4.2, -8.45, -8.3, 'calce');
    S.saracinesca(q(-2, 2, 0, 4, -8.2, -8.1, 'sbarre', { luce: true }), 3.95, () => S.sensori[0].on); q(-10, -1.6, -1, 0, -26, -8.3, 'lastrico'); q(1.6, 10, -1, 0, -26, -8.3, 'lastrico'); q(-1.6, 1.6, -1, 0, -14.6, -8.3, 'lastrico'); q(-1.6, 1.6, -1, 0, -26, -19.4, 'lastrico'); q(-1.6, 1.6, -1, 0, -19.4, -14.6, 'calce');
    for (const [a, b] of [[-10, 3], [9, 10]]) q(a, b, -1, 9, -27, -26, 'ocra'); q(3, 9, 4, 9, -27, -26, 'ocra'); q(3, 9, -1, 0, -32, -26, 'lastrico'); q(2, 3, -1, 5, -32, -27, 'verde'); q(9, 10, -1, 5, -32, -27, 'verde'); q(3, 9, -1, 5, -32, -31, 'verde'); q(3, 9, 4, 5, -31, -27, 'verde'); S.saracinesca(q(3, 9, 0, 4, -26.5, -26.2, 'nero'), 3.95, () => S.sensori[1].on);
    q(-3, 3, 8, 8.4, -18.4, -15.6, 'pietra'); q(-10, -7.4, 4, 4.4, -22, -14, 'pietra'); q(-10, -9.85, 4.4, 8.4, -22, -14, 'calce'); S.cerchio(-8.6, 5.3, -18); S.W.guide.push({ b: S.cerca(9.9, 2, 4), p: V(9.85, ALTA / 2, 4) }, { b: S.cerca(6, 2, -7.9), p: V(6, ALTA / 2, -7.85) }, { b: S.cerca(6, 2, -8.4), p: V(6, ALTA / 2, -8.45) }, { b: S.cerca(0, -0.5, -17), p: V(0, 0, -17) });
    S.sole = { o: V(-9.98, 2, 4), d: V(1, 0, 0) }; S.sensore(6, 2, 9.98, 0, 0, -1, 0.75); S.sensore(0, 7.98, -17, 0, -1, 0, 1.2); S.sensore(6, 1.9, -30, 0, 0, 1, 0.9, true); S.chi = ['ombretta', 6, 0, -30.1, 0];
  }, fatto: (S) => S.sensori[2].on },
  treno: { nome: 'La stazione di fronte', sotto: 'Il binario finisce contro un muro', inizio: [-13, 0.5, 5, 0], giu: -7, fa(S) {
    const { q } = S; q(-27, -8, -12, 0.5, 0.86, 8, 'lastrico'); q(-27, -8, -12, 10, 8, 9, 'verde'); q(-28, -27, -12, 10, 0.86, 9, 'ocra'); q(2, 2.8, -12, 7, -4, 4, 'calce'); q(-34, -33, -12, 9, 1.2, 4, 'cotto'); q(-34, -33, -12, 9, -4, -1.2, 'cotto'); q(-34, -33, 3, 9, -1.2, 1.2, 'cotto');
    q(-26.8, -26, -12, 7, -20, -12, 'calce'); q(-15, 9, -12, 0.5, -15.14, -10, 'lastrico'); q(-15, 9, -12, 0.5, -22, -16.86, 'lastrico'); q(-15, 9, -12, 9, -23, -22, 'ocra'); q(9, 10, -12, 9, -23, -10, 'cotto');
    S.W.guide.push({ b: S.cerca(2.4, 1, 0), p: V(2, ALTA / 2, 0), d: 3.2 }, { b: S.cerca(-26.4, 1, -16), p: V(-26, ALTA / 2, -16), d: 3.4 }); S.treno = { o: V(-46, 0, 0), d: V(1, 0, 0), s: 0, v: 0, st: 'viene', t: 0, muro: 48, ferma: 29.6, fine: 48 + 27, passa: false, corpi: null }; S.fatticarri(); S.cerchio(-2.5, 2.2, 0.9); S.chi = ['capostazione', 1, 0.5, -12.4, 0];
  }, fatto: (S) => S.treno.st === 'arrivato' && S.c.eraTerra && S.c.p.z < -9.5 },
  distanza: { nome: 'Il viale', sotto: 'La torre è proprio là in fondo', inizio: [0, 0, -4, 0], fa(S) {
    const { q } = S; q(-9, 9, -1, 0, -420, 40, 'lastrico'); q(-10, -9, -1, 12, -420, 40, 'ocra'); q(9, 10, -1, 12, -420, 40, 'cotto'); q(-9, 9, -1, 12, 40, 41, 'verde'); S.pannelli = []; for (let z = 30; z > -410; z -= PASSI) { const s = S.pannelli.length % 2 ? 1 : -1, b = q(s > 0 ? 8.85 : -9, s > 0 ? 9 : -8.85, 0, 4.6, z - 2.4, z + 2.4, 'calce', { pan: true }); S.pannelli.push(b); }
    const t = S.torre = q(-6, 6, 0, 30, -4 - LONTANO - 6, -4 - LONTANO, 'cotto', { mobile: true }); S.fronte = q(-3.4, 3.4, 0, 5.2, t.b.z, t.b.z + 0.15, 'calce', { mobile: true }); S.fronte.lontana = true; S.dama = { fase: 1, d: LONTANO, x: 0, t: 0, k: 1, box: q(-1.3, 1.3, 0, 3.4, 60, 60.3, 'calce', { mobile: true, on: false }), acceso: -1 };
  } },
};
// she stands still, surprised, once the way through her is open
const W3 = (S, b) => S.W.aperte && S.W.P.some((p) => p.b === b);
export const ORDINE = ['canale', 'gemelli', 'slancio', 'luce', 'treno', 'distanza'];

export class Stanza {
  constructor(id, ev = () => {}) {
    this.id = id; this.D = STANZE[id]; this.ev = ev; this.W = new Porte(); this.piastre = []; this.sara = []; this.teste = []; this.sensori = []; this.cerchi = []; this.t = 0; this.presa = null; this.risolta = false; this.segm = []; this.q = this.q.bind(this); this.D.fa(this); const [x, y, z] = this.D.inizio; this.c = corpo(x, y, z); this.sicuro = this.c.p.clone();
  }
  q(x0, x1, y0, y1, z0, z1, mat = 'pietra', o = {}) { const b = this.W.solido(x0, x1, y0, y1, z0, z1, { g: mat === 'calce', ...o }); b.mat = mat; return b; }
  cerca(x, y, z) { return this.W.box.find((b) => x > b.a.x && x < b.b.x && y > b.a.y && y < b.b.y && z > b.a.z && z < b.b.z); }
  saracinesca(b, h, apri) { b.mobile = true; this.sara.push({ b, h, y0: b.a.y, y1: b.b.y, apri, k: 0 }); return b; }
  piastra(x, y, z) { this.piastre.push({ x, y, z, r: 0.75, su: false, k: 0 }); }
  sensore(x, y, z, nx, ny, nz, r, viva = false) { this.sensori.push({ p: V(x, y, z), n: V(nx, ny, nz), r, on: false, viva, k: 0 }); }
  cerchio(x, y, z) { this.cerchi.push({ p: V(x, y, z), i: this.cerchi.length }); }
  testa(x, y, z) { const t = { p: V(x, y + 0.36, z), v: V(), w: 0.33, su: 0.4, giu: 0.36, sale: 0, terra: true, casa: V(x, y + 0.36, z), giro: 0, spinta: 6 }; this.teste.push(t); return t; }

  // ---------------------------------------------------------------- the chalk
  mira(o, d) { return this.W.raggio(o, d, 260, true); }
  disegna(i, o, d) { const h = this.mira(o, d), q = this.W.prova(i, h, d); if (q.ok && this.treno?.passa) return { ok: false, no: 'treno', c: q.c }; if (q.ok) this.W.metti(i, q); q.h = h; return q; }

  // ---------------------------------------------------------------- taking a head, and letting it go
  // where the thing carried is: in front of the eyes, on the other side of a door if there is one in between
  davanti(o, d, L = 1.35) { const T = this.W.traccia(o, d, L + 0.35, 1), u = T.S[T.S.length - 1], via = T.S.length > 1, l = Math.max(0.1, Math.min(u.l - (T.h ? 0.4 : 0.35), L)); return { p: u.o.clone().addScaledVector(u.d, via ? Math.max(u.l - 0.35, 0.42) : l), i: via ? this.W.suPorta(this.W.raggio(o, d, L + 0.35, true)) : -1 }; }
  prendibile(o, d) { let R = null, m = 0.86; for (const t of this.teste) { const T = this.W.traccia(o, d, 2.9, 1); for (const s of T.S) { T1.copy(t.p).sub(s.o); const l = T1.length(), k = T1.dot(s.d) / (l || 1); if (l < 2.9 && k > m) { m = k; R = t; } } } return R; }
  prendi(t) { this.presa = t; t.v.set(0, 0, 0); t.preso = true; }
  lascia(o, d) { const t = this.presa; if (!t) return false; let q = null; for (const L of [1.35, 1.0, 0.7, 0.45]) { const a = this.davanti(o, d, L); if (this.W.libero(t, a.p)) { q = a; break; } } if (!q) { const p = this.c.p.clone(); p.y -= 1; if (!this.W.libero(t, p)) return false; q = { p, i: -1 }; } t.p.copy(q.p); t.v.copy(this.c.v).multiplyScalar(0.5); if (q.i >= 0) this.W.gira(q.i, t.v); t.preso = false; this.presa = null; return true; }

  // ---------------------------------------------------------------- the train
  fatticarri() { const T = this.treno; T.carri = [{ l: 2.6, w: 0.72, h: [0.12, 2.1], at: 0 }, { l: 3.4, w: 0.78, h: [0.12, 0.5], at: -3.35 }, { l: 2.6, w: 0.72, h: [0.12, 1.9], at: -6.7 }]; for (const k of T.carri) k.b = [0, 1].map(() => this.q(0, 0.1, -50, -49, 0, 0.1, 'treno', { mobile: true, luce: true, on: false, vel: V() })); }
  viaLibera() { const T = this.treno, W = this.W; if (!W.aperte) return -1; for (let i = 0; i < 2; i++) { const p = W.P[i]; T1.copy(T.o).addScaledVector(T.d, T.muro).setY(ALTA / 2); if (p.c.distanceTo(T1) < 0.12) return i; } return -1; }
  passoTreno(dt) {
    const T = this.treno, W = this.W, lib = this.viaLibera(), L = T.carri[0].l / 2; T.t += dt; let vm = 0; const verso = (s, vmax) => { const d = s - T.s; return Math.sign(d) * Math.min(vmax, Math.sqrt(Math.max(0, Math.abs(d)) * 3) + 0.05); }; if (!T.passa && T.s + L > T.muro - 0.3 && lib >= 0 && T.st === 'va') { T.passa = true; T.i = lib; this.ev('trenoEntra'); }
    if (T.st === 'viene') { vm = verso(T.ferma, 5); if (Math.abs(T.ferma - T.s) < 0.05) { T.st = 'sosta'; T.t = 0; this.ev('sosta'); } } else if (T.st === 'sosta') { if (T.t > (this.sulTreno ? 1.2 : 5)) { T.st = 'va'; this.ev('fischio'); } } else if (T.st === 'va') { if (T.passa) vm = T.s > T.fine - 6 ? verso(T.fine, 5) : 5; else { vm = lib >= 0 ? 5 : verso(T.muro - L - 0.35, 5); if (lib < 0 && T.muro - L - 0.35 - T.s < 0.06) { T.st = 'muro'; T.t = 0; this.ev('muro'); } } if (T.passa && T.fine - T.s < 0.06) { T.st = 'arrivato'; T.t = 0; this.ev('arrivato'); } } else if (T.st === 'muro') { if (lib >= 0) T.st = 'va'; else if (T.t > 2.2) T.st = 'viene'; }
    T.v += (vm - T.v) * (1 - Math.exp(-dt * 4)); if (T.st === 'sosta' || T.st === 'arrivato' || T.st === 'muro') T.v *= Math.exp(-dt * 8); T.s += T.v * dt; const P = T.passa ? W.P[T.i] : null; for (const k of T.carri) { const s = T.s + k.at; k.s = s; for (const m of [0, 1]) { const b = k.b[m]; b.on = m === 0 ? s - k.l / 2 < T.muro : !!P && s + k.l / 2 > T.muro; if (!b.on) continue; const p = T1.copy(T.o).addScaledVector(T.d, s), d = b.vel.copy(T.d).multiplyScalar(T.v); if (m) { W.di(T.i, p); W.gira(T.i, d); } (k.p ||= [V(), V()])[m].copy(p); (k.d ||= [V(1), V(1)])[m].copy(T.d); if (m) W.gira(T.i, k.d[1]); const X = Math.abs(k.d[m].x) > 0.5; b.a.set(p.x - (X ? k.l / 2 : k.w), p.y + k.h[0], p.z - (X ? k.w : k.l / 2)); b.b.set(p.x + (X ? k.l / 2 : k.w), p.y + k.h[1], p.z + (X ? k.w : k.l / 2)); } }
    this.sulTreno = !!this.c.su0?.vel && this.c.su0.mat === 'treno';
  }

  // ---------------------------------------------------------------- the avenue that grows
  passoViale(dt) {
    const D = this.dama, c = this.c, t = this.torre, f = this.fronte; D.t += dt; if (c.p.z < -240) this.scorri(PASSI * 10); if (c.p.z > 20) this.scorri(-PASSI * 4);
    if (D.fase > 0 && D.fase < 4) { if (!D.presa && t.b.z < 1e5 && c.p.z - f.b.z < 9) { D.presa = true; this.ev('raggiunta', D.fase); } if (!D.presa) { t.b.z = Math.min(c.p.z - D.d, t.b.z); t.a.z = t.b.z - 6; f.a.z = t.b.z; f.b.z = t.b.z + 0.15; } }
    if (D.fase === 2) { D.tp = (D.tp || 0) - dt; if (D.tp <= 0) { const v = this.pannelli.map((b, i) => [i, c.p.z - (b.a.z + b.b.z) / 2]).filter(([i, d]) => d > 5 && d < 26 && i !== D.acceso); D.acceso = v.length ? v[Math.floor((D.t * 7.3) % v.length)][0] : -1; D.tp = 6.5; this.ev('pannello'); } }
    this.pannelli.forEach((b, i) => { const g = D.fase === 1 || D.fase >= 4 || (D.fase === 2 && i === D.acceso); if (b.g !== g) { b.g = g; if (!g) for (let j = 0; j < 2; j++) if (this.W.P[j]?.b === b) { this.W.cancella(j); this.ev('spenta', j); } } });
    if (D.fase === 3 && !D.presa) { const b = D.box; b.on = true; D.ferma = W3(this, b); if (D.ferma) D.t -= dt; D.x = Math.sin(D.t * 0.55) * 4.2; const z = c.p.z - 7.5; D.z = D.z == null ? c.p.z - 40 : D.z + (z - D.z) * (1 - Math.exp(-dt * (D.ferma ? 0 : 1.6))); b.a.set(D.x - 1.3, 0, D.z - 0.15); b.b.set(D.x + 1.3, 3.4, D.z + 0.15); } else D.box.on = false;
  }
  scorri(dz) { const D = this.dama; this.c.p.z += dz; for (const b of [this.torre, this.fronte]) { b.a.z += dz; b.b.z += dz; } if (D.z != null) D.z += dz; const n = Math.round(dz / PASSI); for (const p of this.W.P) if (p?.b.pan) { const j = this.pannelli.indexOf(p.b) - n; p.b = this.pannelli[j] || p.b; p.c.z += dz; p.o = null; } if (D.acceso >= 0) D.acceso -= n; this.ev('scorri', dz); }
  prossima() { const D = this.dama; D.fase++; D.presa = false; D.t = 0; D.tp = 0; D.d = LONTANO + (D.fase - 1) * 8; this.W.cancella(); this.torre.b.z = 1e6; }

  // ---------------------------------------------------------------- one step of everything
  // wx, wz: where the legs want to go; returns the doors gone through by whoever is playing
  passo(dt, wx = 0, wz = 0, salta = false) {
    const W = this.W, c = this.c; this.t += dt; for (const s of this.sara) { const k = s.apri() ? 1 : 0, v = k > s.k ? 1.1 : -1.6; const p = s.k; s.k = Math.min(1, Math.max(0, s.k + v * dt)); if ((k ? s.k < 1 : s.k > 0) && !s.va) { s.va = true; this.ev('saracinesca', s); } if (s.k === p) s.va = false; s.b.a.y = s.y0 + s.k * s.h; s.b.b.y = s.y1 + s.k * s.h; }
    if (this.treno) this.passoTreno(dt); if (this.dama) this.passoViale(dt);
    for (const p of W.P) { if (!p) continue; if (!p.o || p.ob !== p.b) { p.o = p.c.clone().sub(p.b.a); p.ob = p.b; } else if (p.b.mobile) p.c.copy(p.b.a).add(p.o); } if (W.P.some((p) => p?.b.mobile)) W.conti();
    // what moves carries who stands on it, and pushes who stands before it
    const B = c.su0?.vel; if (B && c.eraTerra) { c.v.x -= B.x; c.v.z -= B.z; } this.imbuto(c, dt); cammina(c, wx, wz, dt, salta); if (B) { c.v.x += B.x; c.v.z += B.z; } for (const b of W.urti(c)) if (b.vel) c.p.addScaledVector(b.vel, dt * 1.3); const F = W.muovi(c, dt);
    for (const t of this.teste) { if (t.preso) continue; if (t.eraTerra) { t.v.x *= Math.exp(-dt * 8); t.v.z *= Math.exp(-dt * 8); } this.imbuto(t, dt); t.v.y -= 20 * dt; if (t.v.length() > 30) t.v.setLength(30); const b = t.v.y; const f = W.muovi(t, dt); if (f.length) this.ev('testaPassa', { t, f }); if (t.terra && b < -3) this.ev('tonfo', { p: t.p, v: -b }); if (t.p.y < (this.D.giu ?? -8) - 1) { t.p.copy(t.casa); t.v.set(0, 0, 0); this.ev('testaTorna', t); } }
    for (const p of this.piastre) { const su = (q, y) => Math.hypot(q.x - p.x, q.z - p.z) < p.r && Math.abs(y - p.y) < 0.35, on = su(c.p, c.p.y - c.giu) || this.teste.some((t) => !t.preso && su(t.p, t.p.y - t.giu)); if (on !== p.su) { p.su = on; this.ev('piastra', p); } p.k += ((on ? 1 : 0) - p.k) * (1 - Math.exp(-dt * 12)); }
    if (this.sole) { const T = W.traccia(this.sole.o, this.sole.d, 200, 6); this.segm = T.S; this.finisce = T.h; for (const s of this.sensori) { const q = T.h && T.h.p.distanceTo(s.p) < s.r + 0.06 && T.h.n.dot(s.n) > 0.5, tocca = q || (s.viva && T.S.some((u) => { T2.copy(s.p).sub(u.o); const l = T2.dot(u.d); return l > 0 && l < u.l && T2.addScaledVector(u.d, -l).length() < s.r; })); s.ora = tocca; if (tocca && !s.on) { s.on = true; this.ev('sensore', s); } s.k += ((s.on ? 1 : 0) - s.k) * (1 - Math.exp(-dt * 4)); } }
    for (const r of this.cerchi) if (!r.preso && T1.copy(r.p).sub(c.p).setY((r.p.y - c.p.y + 0.6) * 0.7).length() < 1.15) { r.preso = true; this.ev('cerchio', r); }
    if (c.terra && !B && c.p.y - c.giu > -0.6 && this.t > 0.2) this.sicuro.copy(c.p); if (this.giu(c)) { this.ev('cade'); } if (!this.risolta && this.D.fatto?.(this)) { this.risolta = true; this.ev('risolta'); } return F;
  }
  giu(c) { const D = this.D, y = c.p.y - c.giu; if (this.pozza) { const [a, b, d, e] = this.pozza; if (c.p.x > a && c.p.x < b && c.p.z > d && c.p.z < e && y < D.acqua + 0.2) return true; } return y < (D.giu ?? -8); }
  torna() { const c = this.c, [x, y, z] = this.D.inizio; c.p.copy(this.sicuro); if (this.treno) c.p.set(x, y + 1.5, z); c.v.set(0, 0, 0); c.su0 = null; if (!this.W.libero(c)) c.p.set(x, y + 1.5, z); }
  // falling fast towards a door in the ground: the air leans a little that way
  imbuto(c, dt) { if (!this.W.aperte || c.v.y > -6) return; for (const p of this.W.P) { if (p.n.y < 0.5) continue; const h = c.p.y - p.c.y; if (h < -1 || h > 22) continue; const dx = p.c.x - c.p.x, dz = p.c.z - c.p.z, l = Math.hypot(dx, dz); if (l > 2.1) continue; const k = 1 - Math.exp(-dt * 5); c.v.x += (dx * 5 - c.v.x) * k; c.v.z += (dz * 5 - c.v.z) * k; } }
}
