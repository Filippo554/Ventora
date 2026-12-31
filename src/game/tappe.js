// The Silk Road, the rules alone: a ribbon you run out behind you, dyes that mix, friends who only climb on silk of their own colour, silk that holds over nothing only near something solid, winds that go one way, gates and moths that have opinions about colours
const hyp = Math.hypot;
export const PASSO = 0.5, REGGE = 5.4, PRESA = 2.3, CELLA = 0.5;
// colours are bits: 1 red, 2 yellow, 4 blue
export const TINTE = ['#f6ead2', '#d8263c', '#f2b51f', '#ef6c1f', '#2f62d8', '#8a3fc4', '#2f9e58', '#3a3040'], NOMI = ['bianca', 'rossa', 'gialla', 'arancione', 'blu', 'viola', 'verde', 'quasi nera'];
// a shape: [x, z, r] disc · [x0, z0, x1, z1, 'b'] box · {via:[[x,z]…], w} band
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hyp(x - a[0] - dx * u, z - a[1] - dz * u); };
export const dentro = (s, x, z, m = 0) => { if (s.via) { for (let i = 1; i < s.via.length; i++) if (seg(x, z, s.via[i - 1], s.via[i]) < s.w / 2 + m) return true; return false; } if (s[4] === 'b') return x > s[0] - m && x < s[2] + m && z > s[1] - m && z < s[3] + m; return hyp(x - s[0], z - s[1]) < s[2] + m; };

export const TAPPE = [
  { id: 'dune', min: 183, seta: 275, strada: [[0,46],[0,39],[-2,35],[-12,25],[-16,23],[-16,19],[-21,9],[-2,9],[0,8],[18,17],[18,12],[21,6],[16,1],[12,-7],[15,-10],[18,-16],[11,-23],[9,-24],[-5,-24],[-15,-29],[-2,-42],[-1,-44]], nome: 'Le Dune di Rame', sotto: 'Prima tappa', X: 32, Z0: 50, Z1: -50, da: [0, 46], a: [0, -46], vasche: [[-19, 24, 3.2, 1], [19, 20, 3.2, 2], [21, -17, 3.2, 1]], fonti: [[0, 6, 3]],
    chi: [['nadira', 0, 0, 35], ['pertugio', 1, -23, 9], ['ersilia', 2, 23, 6], ['tasso', 2, 10, -7], ['brugola', 3, 9, -26], ['ruzzola', 3, -17, -29]],
    vuoti: [], pali: [], muri: [[-9, 15, 4], [8, 27, 3.4], [-13, -8, 4.6], [27, -5, 3], [-4, -33, 3.6], [-25, 37, 4], [24, 38, 4.4]], venti: [], filtri: [] },
  { id: 'passo', min: 335, seta: 500, strada: [[0,50],[-7,43],[-13,40],[5,40],[9,38],[15,38],[19,36],[19,35],[22,29],[22,21],[23,19],[20,16],[12,12],[10,10],[9,8],[9,6],[8,4],[19,-7],[21,-8],[11,-18],[9,-22],[5,-26],[3,-27],[-17,-7],[-21,1],[-5,-15],[-2,-21],[18,-31],[-11,-31],[-17,-34],[-19,-34],[-23,-32],[-23,-15],[-25,-11],[-25,-19],[-18,-33],[-14,-37],[-10,-45],[-6,-49],[-2,-51]], nome: 'Il Passo dei Fili', sotto: 'Seconda tappa', X: 34, Z0: 54, Z1: -56, da: [0, 50], a: [0, -52], vasche: [[22, 37, 3.2, 4], [-22, 4, 3.2, 1], [-25, -34, 3, 4]], fonti: [[23, -6, 3]],
    chi: [['bernarda', 0, -15, 40], ['nives', 4, 25, 19], ['olmo', 4, 6, 4], ['fosco', 5, -25, -9], ['talpona', 1, 20, -31], ['filo', 0, 3, -29], ['compasso', 5, -12, -45]],
    vuoti: [{ via: [[-40, 28], [-14, 25], [4, 29], [18, 27], [40, 29]], w: 15 }, { via: [[-40, -19], [-20, -20], [0, -17], [22, -20], [40, -18]], w: 16 }], pali: [[-16, 26], [9, 28.5], [26, 28], [-26, -20], [-7, -18.5], [14, -19.5]],
    muri: [[-28, 43, 5], [9, 42, 2.6], [-8, 8, 4], [14, 8, 3.4], [30, 8, 4], [10, -38, 3.4], [-16, -30, 2.4], [29, -42, 5]], venti: [], filtri: [] },
  { id: 'laguna', min: 323, seta: 485, strada: [[0,52],[-20,32],[-22,28],[-22,18],[-24,14],[-16,6],[-12,-2],[-12,-5],[-14,-9],[-18,-13],[-20,-14],[-24,-18],[-25,-20],[-25,-9],[-19,-9],[-17,-10],[-16,-10],[-14,-9],[-6,-1],[-4,0],[2,0],[12,-5],[13,-6],[19,-9],[21,-11],[25,-13],[14,-24],[16,-22],[19,-16],[19,15],[23,23],[20,20],[16,12],[21,7],[23,3],[23,-8],[19,-16],[4,-31],[-10,-38],[-6,-42],[-1,-52]], nome: 'La Laguna degli Specchi', sotto: 'Terza tappa', X: 36, Z0: 56, Z1: -58, da: [0, 52], a: [0, -54], vasche: [[-24, 30, 3, 2], [25, 25, 3, 4], [-27, -22, 3, 4]], fonti: [[27, -12, 2.8]],
    chi: [['miccia', 2, -26, 14], ['celeste', 4, 14, 12], ['iride', 6, -4, 2], ['adele', 4, 25, 3], ['posa', 6, -26, -8], ['cocciuta', 0, 14, -26], ['toppa', 4, -12, -38]],
    vuoti: [[-60, -46, 60, 45, 'b']], isole: [[-24, 30, 6], [25, 25, 6.5], [-26, 14, 4.6], [14, 12, 4.6], [-4, 2, 5], [25, 3, 4.2], [-26, -8, 4.6], [-27, -22, 5], [27, -12, 5], [14, -26, 5], [-12, -38, 5], [0, 32, 4]], pali: [[-12, 36], [12, 34], [-14, 6], [4, 20], [16, -4], [6, -12], [-14, -14], [-19, -31], [2, -34], [22, -20], [-9, -7], [6, -4]],
    muri: [], venti: [{ q: [-9, 14, 0, 30, 'b'], v: [0, -1] }, { q: [2, -24, 8.5, -8, 'b'], v: [0, -1] }], filtri: [] },
  { id: 'bazar', min: 426, seta: 640, strada: [[0,50],[2,50],[16,43],[22,37],[22,26],[23,24],[-6,24],[-16,29],[-23,36],[-16,29],[-6,29],[-2,27],[-2,18],[-1,16],[-12,27],[-16,29],[-23,36],[-23,24],[-24,22],[-10,22],[2,16],[6,12],[7,10],[8,9],[10,9],[18,5],[21,2],[23,-2],[21,0],[19,4],[18,5],[-19,5],[-21,3],[-23,2],[-21,4],[-19,5],[-15,5],[-1,12],[2,6],[16,6],[18,5],[19,4],[19,1],[22,-5],[22,-8],[25,-14],[12,-14],[6,-17],[-4,-27],[-6,-28],[-16,-28],[-22,-31],[-2,-51]], nome: 'Il Bazar di Mezzanotte', sotto: 'Quarta tappa', X: 34, Z0: 54, Z1: -56, da: [0, 50], a: [0, -52], vasche: [[-24, 38, 2.8, 1], [24, 38, 2.8, 2], [24, -4, 2.8, 4], [-24, -30, 2.8, 2]], fonti: [[0, 14, 2.6]],
    chi: [['baffone', 1, -26, 22], ['bigne', 2, 25, 24], ['saetta', 3, 0, 27], ['palpebra', 4, 27, -14], ['bartola', 5, -25, 2], ['girandola', 6, -14, -40], ['ambrogio', 0, 2, 4]],
    vuoti: [], pali: [], muri: [[-16, 30, -5, 42, 'b'], [5, 30, 16, 42, 'b'], [-20, 10, -8, 19, 'b'], [8, 10, 20, 19, 'b'], [-34, 9, -29, 19, 'b'], [30, 9, 34, 19, 'b'], [-19, -10, -7, 4, 'b'], [7, -10, 18, 4, 'b'], [-20, -27, -6, -18, 'b'], [6, -27, 20, -18, 'b'], [-6, -44, 6, -36, 'b']],
    venti: [], filtri: [{ q: [-29, 11.5, -20, 16.5, 'b'], c: [1, 5], tipo: 'dogana' }, { q: [20, 11.5, 30, 16.5, 'b'], c: [2, 6, 4], tipo: 'dogana' }, { q: [0, -22, 6], c: [4, 5, 6], tipo: 'tarme' }] },
  { id: 'stelle', min: 586, seta: 880, strada: [[0,54],[-7,47],[-17,42],[-21,38],[-23,34],[-23,28],[-26,22],[-18,30],[-16,31],[18,31],[24,28],[24,6],[23,4],[22,3],[18,1],[13,1],[9,3],[8,4],[2,7],[9,0],[11,-4],[11,-6],[24,-32],[8,-32],[-2,-27],[-9,-27],[-11,-26],[-12,-26],[-20,-22],[-22,-20],[-25,-14],[-24,-15],[-21,-21],[-20,-22],[-19,-22],[-11,-26],[-10,-27],[-4,-39],[-4,-40],[-6,-41],[-12,-41],[-18,-44],[-11,-44],[-5,-41],[-4,-39],[-4,-38],[-1,-32],[5,-38],[6,-40],[-5,-29],[-11,-26],[-12,-26],[-20,-22],[-22,-20],[-25,-14],[-25,-26],[-20,-26],[-18,-25],[-4,-25],[8,-31],[16,-31],[18,-30],[20,-26],[20,-2],[24,6],[24,28],[24,-32],[22,-34],[16,-37],[8,-45],[2,-48],[2,-54],[1,-56]], nome: 'La Strada delle Stelle', sotto: 'Ultima tappa', X: 36, Z0: 58, Z1: -62, da: [0, 54], a: [0, -58], vasche: [[-25, 36, 3, 4], [26, 30, 3, 1], [-27, -12, 3, 2], [26, -34, 3, 4]], fonti: [[0, 8, 2.8], [-2, -30, 2.6]],
    chi: [['ticetoc', 4, -26, 20], ['rintocco', 5, 24, 14], ['bubbola', 0, 13, -4], ['capitano', 2, -27, -26], ['ottavia', 3, 22, -14], ['squadra', 0, 8, -40], ['briciola', 6, -20, -44], ['eco', 7, 0, -48]],
    vuoti: [[-60, -51, 60, 47, 'b']], isole: [[-25, 36, 6], [26, 30, 6], [-26, 20, 4], [24, 14, 4.4], [0, 8, 5.5], [13, -4, 4], [-27, -12, 5.5], [-27, -26, 4], [22, -14, 4.4], [26, -34, 5.5], [-2, -30, 5], [8, -40, 3.6], [-20, -44, 4.4], [0, 32, 4.5], [0, -48, 5]], pali: [[-12, 34], [13, 31], [-14, 14], [12, 20], [-14, -2], [12, -20], [-14, -22], [12, -34], [-9, -45], [24, -24], [2, -14], [24, 0]],
    muri: [], venti: [{ q: [4, 16, 9, 28, 'b'], v: [0, -1] }], filtri: [{ q: [-14, -40, 4.5], c: [6, 7, 2], tipo: 'tarme' }] },
];

// what the ground is like, once and for all: 0.5 m squares with the distance from something solid
export class Campo {
  constructor(T) {
    this.T = T; const nx = this.nx = Math.ceil(T.X * 2 / CELLA) + 1, nz = this.nz = Math.ceil((T.Z0 - T.Z1) / CELLA) + 1, D = this.D = new Float32Array(nx * nz).fill(99); this.V = new Uint8Array(nx * nz);
    if (T.vuoti.length) {
      const palo = (x, z) => T.pali.some(([a, b]) => hyp(x - a, z - b) < 0.9);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = i * CELLA - T.X, z = T.Z0 - j * CELLA, k = j * nx + i; const v = T.vuoti.some((s) => dentro(s, x, z)) && !(T.isole || []).some((s) => dentro(s, x, z)); this.V[k] = v ? 1 : 0; D[k] = v && !palo(x, z) ? 99 : 0; }
      const a = CELLA, b = CELLA * Math.SQRT2, w = (k, q) => { if (q < D[k]) D[k] = q; };
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (i) w(k, D[k - 1] + a); if (j) { w(k, D[k - nx] + a); if (i) w(k, D[k - nx - 1] + b); if (i < nx - 1) w(k, D[k - nx + 1] + b); } }
      for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; if (i < nx - 1) w(k, D[k + 1] + a); if (j < nz - 1) { w(k, D[k + nx] + a); if (i) w(k, D[k + nx - 1] + b); if (i < nx - 1) w(k, D[k + nx + 1] + b); } }
    } else D.fill(0);
  }
  k(x, z) { const i = Math.round((x + this.T.X) / CELLA), j = Math.round((this.T.Z0 - z) / CELLA); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  dist(x, z) { const k = this.k(x, z); return k < 0 ? 99 : this.D[k]; } // how far from something that holds
  vuoto(x, z) { const k = this.k(x, z); return k >= 0 && !!this.V[k]; }
  // may the end of the ribbon be here, in this colour? '' yes · otherwise why not
  no(x, z, c, m = 0.55) {
    const T = this.T; if (x < -T.X + 1 || x > T.X - 1 || z > T.Z0 - 1 || z < T.Z1 + 1) return 'bordo';
    if (this.dist(x, z) > REGGE) return 'vuoto';
    for (const s of T.muri) if (dentro(s, x, z, m)) return 'muro';
    for (const f of T.filtri) if (dentro(f.q, x, z) && !f.c.includes(c)) return f.tipo;
    return '';
  }
  vento(x, z) { for (const v of this.T.venti) if (dentro(v.q, x, z)) return v.v; return null; }
  tinta(x, z, c) { for (const [a, b, r, t] of this.T.vasche) if (hyp(x - a, z - b) < r) return c | t; for (const [a, b, r] of this.T.fonti) if (hyp(x - a, z - b) < r) return 0; return c; }
}

// one stage being walked
export class Via {
  constructor(n, evento = () => {}) { const T = this.T = TAPPE[n]; this.n = n; this.C = new Campo(T); this.ev = evento; this.P = [{ x: T.da[0], z: T.da[1], c: 0, s: 0 }]; this.su = []; this.x = T.da[0]; this.z = T.da[1]; this.c = 0; this.max = T.seta || 400; this.finita = false; }
  get testa() { return this.P[this.P.length - 1]; }
  get usata() { return this.testa.s + hyp(this.x - this.testa.x, this.z - this.testa.z); }
  get resta() { return Math.max(0, this.max - this.usata); }
  get tutti() { return this.su.length === this.T.chi.length; }
  // move the end of the ribbon; returns why it stopped, if it did
  tira(dx, dz) {
    if (this.finita) return ''; const L = hyp(dx, dz); if (L < 1e-6) return ''; let w = ''; const n = Math.ceil(L / 0.2), C = this.C; dx /= n; dz /= n;
    for (let i = 0; i < n; i++) {
      let ax = dx, az = dz; const v = C.vento(this.x, this.z) || C.vento(this.x + ax, this.z + az); if (v) { const d = ax * v[0] + az * v[1]; if (d < 0) { ax -= v[0] * d; az -= v[1] * d; w = 'vento'; } }
      const q = this.usa(ax, az); if (q) { w = q; if (q === 'fine') break; if (this.usa(ax, 0)) this.usa(0, az); }
    }
    return w;
  }
  usa(dx, dz) {
    if (!dx && !dz) return ''; const x = this.x + dx, z = this.z + dz, C = this.C, h = this.testa; const q = C.no(x, z, this.c); if (q) return q; if (h.s + hyp(x - h.x, z - h.z) > this.max) return 'fine';
    this.x = x; this.z = z; const c = C.tinta(x, z, this.c); if (hyp(x - h.x, z - h.z) >= PASSO || c !== this.c) { this.P.push({ x, z, c, s: h.s + hyp(x - h.x, z - h.z) }); if (c !== this.c) { const a = this.c; this.c = c; this.ev('tinta', { c, a }); } }
    this.incontra(); return '';
  }
  incontra() {
    for (const [i, [id, c, a, b]] of this.T.chi.entries()) if (hyp(this.x - a, this.z - b) < PRESA && !this.su.some((q) => q.i === i)) { if (c === this.c) { this.su.push({ i, id, k: this.P.length - 1, s: this.usata }); this.ev('sale', { id, i, c }); } else this.ev('aspetta', { id, i, c }); }
    const [fx, fz] = this.T.a; if (hyp(this.x - fx, this.z - fz) < 3) { if (this.tutti) { this.finita = true; this.ev('arrivo', {}); } else this.ev('porta', { m: this.T.chi.length - this.su.length }); }
  }
  // wind it back
  avvolgi(d) {
    if (this.finita) return false; let mosso = false;
    while (d > 1e-6) { const h = this.testa, l = hyp(this.x - h.x, this.z - h.z); if (l > d) { this.x += (h.x - this.x) * d / l; this.z += (h.z - this.z) * d / l; return true; } this.x = h.x; this.z = h.z; d -= l; mosso = mosso || l > 0; if (this.P.length < 2) break; this.P.pop(); mosso = true; const c = this.testa.c; if (c !== this.c) { this.c = c; this.ev('tinta', { c, indietro: true }); } while (this.su.length && this.su[this.su.length - 1].k >= this.P.length) { const q = this.su.pop(); this.ev('scende', { id: q.id, i: q.i }); } }
    return mosso;
  }
  // where the ribbon is at a given length
  punto(s, o = {}) { const P = this.P; let a = 0, b = P.length - 1; if (s >= P[b].s) { const h = P[b], l = hyp(this.x - h.x, this.z - h.z), u = l ? Math.min(1, (s - h.s) / l) : 0; o.x = h.x + (this.x - h.x) * u; o.z = h.z + (this.z - h.z) * u; o.k = b; return o; } if (s <= 0) { o.x = P[0].x; o.z = P[0].z; o.k = 0; return o; } while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const p = P[a], q = P[b], u = (s - p.s) / (q.s - p.s || 1); o.x = p.x + (q.x - p.x) * u; o.z = p.z + (q.z - p.z) * u; o.k = a; return o; }
  stelle() { const m = this.T.min || this.max; return this.usata <= m * 1.08 ? 3 : this.usata <= m * 1.22 ? 2 : 1; }
}
