// The Endless Model, without the game: a square with its own model on a table in the middle, which has its own model on its own table.
// One set of things only. k is how big a thing is against the place it is in: 0 as it was made, 1 six times bigger, -1 six times smaller.
// Arms move things about the square. The long tweezers work on the model: what they lift there is lifted here; what goes from the tray into the model
// becomes one size bigger, what comes out of the model onto the tray one size smaller.
export const S = 6, ALT = 1, RT = 4, RM = 3, RP = 18;
export const COSE = { righello: 'il righello', chiave: 'la chiave', lumaca: 'la lumaca', poltrona: 'la poltrona', tappo: 'il tappo', candela: 'la candela', cucchiaio: 'il cucchiaio', mattone: 'l\'ultimo mattone', arin: 'te' };
const VIVI = ['lumaca', 'arin'];
// where things can stay: zone, x, z, height, what it takes ([thing, size]), or everything up to size 1 (largo)
export const POSTI = {
  largo: { z: 'piazza', x: -5.6, y: 0, n: 5.4, tutto: 1, nome: 'lo spiazzo' }, prato: { z: 'piazza', x: 5.4, y: 0, n: 6.6, tutto: 1, nome: 'il prato' },
  canale: { z: 'piazza', x: 9.6, y: 0, n: 1.2, vuole: [['righello', 1]], nome: 'il fosso' }, gancio: { z: 'est', x: 15.2, y: 1.5, n: 1.6, vuole: [['chiave', 0]], nome: 'il gancio' },
  soglia: { z: 'piazza', x: -9.9, y: 0, n: -0.2, vuole: [['lumaca', 0]], nome: 'la porta del granaio' }, orto: { z: 'piazza', x: -3.6, y: 0, n: 12.6, vuole: [['lumaca', 0]], nome: 'l\'orto' }, serratura: { z: 'piazza', x: -10.9, y: 1.9, n: -0.2, vuole: [['chiave', 1]], nome: 'la serratura' },
  granaio: { z: 'granaio', x: -13.6, y: 0, n: -0.4, tutto: 0, coperto: true, nome: 'il granaio' }, porticina: { z: 'piazza', x: 4.6, y: 0, n: 11.4, vuole: [['poltrona', -1]], nome: 'la porticina' },
  sorgente: { z: 'piazza', x: 2.2, y: 0.5, n: -11.6, vuole: [['tappo', 1]], nome: 'la sorgente' }, mensola: { z: 'faro', x: 13.2, y: 0.9, n: -9.4, vuole: [['candela', 0]], nome: 'la mensola' }, lanterna: { z: 'faro', x: 13.0, y: 7.4, n: -11.6, vuole: [['candela', 1]], nome: 'la lanterna del faro' },
  cella: { z: 'cella', x: -8.2, y: 9.2, n: -9.6, vuole: [['arin', 0]], nome: 'la cella campanaria' }, campana: { z: 'cella', x: -8.2, y: 11.2, n: -9.6, coperto: true, vuole: [['cucchiaio', 0]], nome: 'la campana' },
  tazza: { z: 'fuori', x: 8.5, y: 0, n: 22.3, coperto: true, vuole: [['mattone', 0]], nome: 'sotto la tazza' }, camino: { z: 'tetto', x: 8.2, y: 5.6, n: 13.0, vuole: [['mattone', 0]], nome: 'il camino' },
};
export const VASSOIO = 3;
// seven days: what is where, what has been done already, and when the day is over
export const GIORNI = [
  { id: 'ponte', cose: { righello: ['largo', 0], chiave: ['gancio', 0], lumaca: ['soglia', 0], tappo: ['sorgente', 1] }, fatti: [], fine: (s) => s.cose.chiave.p === 'braccia' && s.cose.chiave.k === 0, mosse: 1 },
  { id: 'chiave', cose: { righello: ['canale', 1], chiave: ['braccia', 0], lumaca: ['soglia', 0], tappo: ['sorgente', 1] }, fatti: ['ponte'], fine: (s) => s.fatti.has('granaio'), mosse: 2 },
  { id: 'poltrona', cose: { righello: ['canale', 1], chiave: ['serratura', 1], lumaca: ['orto', 0], poltrona: ['granaio', 0], cucchiaio: ['granaio', 0], tappo: ['sorgente', 1] }, fatti: ['ponte', 'granaio'], fine: (s) => s.cose.poltrona.p === 'porticina', mosse: 1 },
  { id: 'acqua', cose: { righello: ['canale', 1], chiave: ['serratura', 1], lumaca: ['orto', 0], poltrona: ['porticina', -1], cucchiaio: ['granaio', 0], tappo: ['sorgente', 1], candela: ['mensola', 0] }, fatti: ['ponte', 'granaio', 'mollica'], fine: (s) => s.fatti.has('luce'), mosse: 2 },
  { id: 'campana', cose: { righello: ['canale', 1], chiave: ['serratura', 1], lumaca: ['orto', 0], poltrona: ['porticina', -1], cucchiaio: ['granaio', 0], candela: ['lanterna', 1] }, fatti: ['ponte', 'granaio', 'mollica', 'acqua', 'luce'], fine: (s) => s.fatti.has('campana'), mosse: 1 },
  { id: 'fuori', cose: { righello: ['canale', 1], chiave: ['serratura', 1], lumaca: ['orto', 0], poltrona: ['porticina', -1], candela: ['lanterna', 1], cucchiaio: ['campana', 0], mattone: ['tazza', 0] }, fatti: ['ponte', 'granaio', 'mollica', 'acqua', 'luce', 'campana', 'cancello'], fine: (s) => s.cose.mattone.p === 'largo' || s.cose.mattone.p === 'prato', mosse: 0 },
  { id: 'mattone', cose: { righello: ['canale', 1], chiave: ['serratura', 1], lumaca: ['orto', 0], poltrona: ['porticina', -1], candela: ['lanterna', 1], cucchiaio: ['campana', 0], mattone: ['largo', 0] }, fatti: ['ponte', 'granaio', 'mollica', 'acqua', 'luce', 'campana'], fine: (s) => s.fatti.has('finito'), mosse: 1 },
];
export class Paese {
  constructor(n = 0) { const G = (this.G = GIORNI[n]); this.n = n; this.fatti = new Set(G.fatti); this.mosse = 0; this.cose = { arin: { p: 'piazza', k: 0 } }; for (const id in G.cose) this.cose[id] = { p: G.cose[id][0], k: G.cose[id][1] }; this.dove = 'piazza'; }
  get finito() { return !!this.G.fine(this); }
  get braccia() { for (const id in this.cose) if (this.cose[id].p === 'braccia') return id; return null; }
  // which places can be walked to from where Arin is
  zone() {
    const F = this.fatti, Z = new Set([this.dove]), su = this.dove === 'cella'; if (su) return Z; Z.add('piazza'); if (F.has('ponte')) Z.add('est'); if (F.has('granaio')) Z.add('granaio'); if (F.has('acqua')) Z.add('faro'); if (F.has('cancello')) Z.add('fuori'); return Z;
  }
  in(p) { for (const id in this.cose) if (this.cose[id].p === p) return id; return null; }
  get vassoio() { return Object.keys(this.cose).filter((id) => this.cose[id].p === 'vassoio'); }
  // does this place take that thing, of that size?
  prende(p, id, k) { const P = POSTI[p]; if (!P || Math.abs(k) > 1) return false; if (id !== 'arin' && this.in(p)) return false; if (p === 'serratura' && this.in('soglia')) return false; if (p === 'soglia' && this.fatti.has('granaio')) return false; if (P.vuole) return P.vuole.some(([a, b]) => a === id && b === k); return id === 'lumaca' ? p === 'prato' || p === 'largo' : k <= P.tutto; }
  // ---- arms
  puoPrendere(id) { const c = this.cose[id]; if (!c || VIVI.includes(id) || this.braccia || c.k > 0 || c.fissa) return false; if (c.p === 'vassoio') return this.dove === 'piazza' || this.zone().has('piazza'); const P = POSTI[c.p]; return !!P && this.zone().has(P.z) && !(id === 'poltrona' && c.p === 'porticina') && !(id === 'cucchiaio' && c.p === 'campana'); }
  prendi(id) { if (!this.puoPrendere(id)) return false; this.cose[id].p = 'braccia'; return true; }
  posa(p) { const id = this.braccia; if (!id) return false; const c = this.cose[id]; if (p === 'vassoio') { if (this.vassoio.length >= VASSOIO || !this.zone().has('piazza')) return false; c.p = p; return true; } const P = POSTI[p]; if (!P || !this.zone().has(P.z) || !this.prende(p, id, c.k)) return false; c.p = p; this.succede(); return true; }
  // ---- tweezers: from the tray or from the model, to the tray or to the model
  puoPinza(id) { const c = this.cose[id]; if (!c || this.dove === 'cella' && id !== 'arin') return false; if (id === 'arin') return true; if (c.p === 'vassoio') return true; const P = POSTI[c.p]; return !!P && !P.coperto && c.k >= 0 && !(id === 'righello' && c.p === 'canale') && !(c.p === 'serratura') && !(c.p === 'lanterna') && !(c.p === 'camino'); }
  // the size it would have there, or null
  misura(id, p) { const c = this.cose[id], giu = c.p === 'vassoio'; if (p === 'vassoio') return giu || id === 'arin' || id === 'lumaca' || this.vassoio.length >= VASSOIO || c.k < 0 ? null : c.k - 1; const k = giu ? c.k + 1 : c.k; if (id === 'arin') return p === 'cella' || p === 'largo' || p === 'prato' ? 0 : null; return p !== c.p && !POSTI[p]?.coperto && this.prende(p, id, k) ? k : null; }
  pinza(id, p) { if (!this.puoPinza(id)) return false; const k = this.misura(id, p); if (k === null) return false; const c = this.cose[id]; c.k = k; if (id === 'arin') { this.dove = p === 'cella' ? 'cella' : 'piazza'; c.p = this.dove; } else c.p = p; this.mosse++; this.succede(); return true; }
  // what follows
  succede() {
    const F = this.fatti, C = this.cose, e = (id, p, k) => C[id] && C[id].p === p && C[id].k === k; this.nuovi = []; const f = (n, s) => { if (s && !F.has(n)) { F.add(n); this.nuovi.push(n); } };
    f('ponte', e('righello', 'canale', 1)); f('granaio', e('chiave', 'serratura', 1)); f('mollica', e('poltrona', 'porticina', -1)); f('acqua', this.n === 3 && C.tappo && C.tappo.p !== 'sorgente'); f('luce', e('candela', 'lanterna', 1)); f('campana', e('cucchiaio', 'campana', 0)); f('finito', e('mattone', 'camino', 0));
  }
  get chiaveStato() { return this.dove + '|' + Object.keys(this.cose).sort().map((i) => i + this.cose[i].p + this.cose[i].k).join(',') + '|' + [...this.fatti].sort().join(','); }
  copia() { const q = new Paese(this.n); q.fatti = new Set(this.fatti); q.mosse = this.mosse; q.dove = this.dove; q.cose = {}; for (const i in this.cose) q.cose[i] = { ...this.cose[i] }; return q; }
  azioni() { const A = []; for (const id in this.cose) { if (this.puoPrendere(id)) A.push(['prendi', id]); if (this.puoPinza(id)) for (const p of ['vassoio', ...Object.keys(POSTI)]) if (this.misura(id, p) !== null && !(id === 'arin' && (p === 'cella') === (this.dove === 'cella'))) A.push(['pinza', id, p]); } if (this.braccia) for (const p of ['vassoio', ...Object.keys(POSTI)]) { const q = this.copia(); if (q.posa(p)) A.push(['posa', p]); } return A; }
  fa(a) { return a[0] === 'prendi' ? this.prendi(a[1]) : a[0] === 'posa' ? this.posa(a[1]) : this.pinza(a[1], a[2]); }
}
// the way with the fewest moves of the tweezers, then with the fewest steps
export function risolvi(n, da = null) {
  const s0 = da || new Paese(n), vis = new Map([[s0.chiaveStato, 0]]); let L = [[s0, []]], giri = 0; const costo = (q) => q[0].mosse * 100 + q[1].length; while (L.length && giri++ < 60000) { let i = 0; for (let j = 1; j < L.length; j++) if (costo(L[j]) < costo(L[i])) i = j; const [s, v] = L[i]; L[i] = L[L.length - 1]; L.pop(); if (s.finito) return { mosse: s.mosse, via: v, visti: vis.size }; for (const a of s.azioni()) { const q = s.copia(); if (!q.fa(a)) continue; const c = q.mosse * 100 + v.length + 1, h = q.chiaveStato; if (vis.has(h) && vis.get(h) <= c) continue; vis.set(h, c); L.push([q, [...v, a]]); } } return null;
}
// can a day get stuck? every state that can be reached must still have a way out
export function vicoli(n) { const s0 = new Paese(n), T = new Map([[s0.chiaveStato, { s: s0, da: [] }]]), L = [s0.chiaveStato], buoni = new Set(); for (let i = 0; i < L.length; i++) { const { s } = T.get(L[i]); if (s.finito) { buoni.add(L[i]); continue; } for (const a of s.azioni()) { const q = s.copia(); q.fa(a); const h = q.chiaveStato; if (!T.has(h)) { T.set(h, { s: q, da: [] }); L.push(h); } T.get(h).da.push(L[i]); } } const P = [...buoni]; while (P.length) for (const d of T.get(P.pop()).da) if (!buoni.has(d)) { buoni.add(d); P.push(d); } return { stati: T.size, persi: [...T.keys()].filter((h) => !buoni.has(h)) }; }
// from the square to its model (d = -1) and back (d = 1): the fixed point is above the middle of the table
export const YF = (ALT * S) / (S - 1);
export const copia = (p, d) => { const k = S ** d; return { x: p.x * k, y: YF + (p.y - YF) * k, z: p.z * k }; };
