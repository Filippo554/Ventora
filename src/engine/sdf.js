// Shapes made of distances. A shape is a list of rounded pieces melted together; from the same numbers come the mesh that is
// drawn (surface nets) and the ground one walks on, climbs and bumps into, so what is seen is exactly what is touched.
// A piece: { t: 'e' ellipsoid | 'c' capsule | 'b' rounded box, p: [x,y,z], r, ..., k: how softly it melts, sub: true to carve }
import * as THREE from 'three';
import { mulberry32 } from './noise.js';

const PERM = new Uint8Array(512), GV = new Float32Array(256); { const r = mulberry32(4711), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; for (let i = 0; i < 256; i++) GV[i] = r() * 2 - 1; }
// smooth noise in space, -1..1
export function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), X = ix & 255, Y = iy & 255, Z = iz & 255;
  const a = PERM[X] + Y, b = PERM[(X + 1) & 255] + Y, aa = PERM[a & 511] + Z, ab = PERM[(a + 1) & 511] + Z, ba = PERM[b & 511] + Z, bb = PERM[(b + 1) & 511] + Z, g = (i) => GV[PERM[i & 511]];
  const x0 = g(aa) + (g(ba) - g(aa)) * u, x1 = g(ab) + (g(bb) - g(ab)) * u, x2 = g(aa + 1) + (g(ba + 1) - g(aa + 1)) * u, x3 = g(ab + 1) + (g(bb + 1) - g(ab + 1)) * u, y0 = x0 + (x1 - x0) * v, y1 = x2 + (x3 - x2) * v; return y0 + (y1 - y0) * w;
}

export class Forma {
  // o.rough(x, y, z): how much to add to the distance (positive digs in), o.pad: how far the roughness can push out
  constructor(pieces, o = {}) {
    this.P = pieces.map((q) => { const e = { k: 1, ...q }; if (q.t === 'c') { const [a, b] = [q.a, q.b]; e.d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; e.L = e.d[0] ** 2 + e.d[1] ** 2 + e.d[2] ** 2; } if (q.rot) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...q.rot, 'YXZ')).transpose().elements; e.m = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; } return e; });
    this.rough = o.rough || null; this.pad = o.pad ?? 0.6; const B = this.box = new THREE.Box3(); for (const e of this.P) { if (e.sub) continue; if (e.t === 'c') for (const [p, r] of [[e.a, e.r], [e.b, e.r2 ?? e.r]]) { B.expandByPoint(new THREE.Vector3(p[0] - r, p[1] - r, p[2] - r)); B.expandByPoint(new THREE.Vector3(p[0] + r, p[1] + r, p[2] + r)); } else { const R = e.m ? Math.hypot(...e.r) : 0, [a, b, c] = e.m ? [R, R, R] : e.r; B.expandByPoint(new THREE.Vector3(e.p[0] - a, e.p[1] - b, e.p[2] - c)); B.expandByPoint(new THREE.Vector3(e.p[0] + a, e.p[1] + b, e.p[2] + c)); } } B.expandByScalar(this.pad + 0.3); this.sphere = B.getBoundingSphere(new THREE.Sphere());
  }
  one(e, x, y, z) {
    if (e.t === 'c') { const a = e.a, px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.max(0, Math.min(1, (px * e.d[0] + py * e.d[1] + pz * e.d[2]) / e.L)), r = e.r + ((e.r2 ?? e.r) - e.r) * h; return Math.hypot(px - e.d[0] * h, py - e.d[1] * h, pz - e.d[2] * h) - r; }
    let px = x - e.p[0], py = y - e.p[1], pz = z - e.p[2]; const m = e.m; if (m) { const a = m[0] * px + m[1] * py + m[2] * pz, b = m[3] * px + m[4] * py + m[5] * pz, c = m[6] * px + m[7] * py + m[8] * pz; px = a; py = b; pz = c; } const r = e.r;
    if (e.t === 'e') { const ax = px / r[0], ay = py / r[1], az = pz / r[2], k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax / r[0], by = ay / r[1], bz = az / r[2], k1 = Math.sqrt(bx * bx + by * by + bz * bz); return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; }
    if (e.t === 'd') { const q = e.q ?? 0.3, a = Math.hypot(px, pz) - r[0] + q, b = Math.abs(py) - r[1] + q; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - q; } // a round slab: r = [R, half height, R]
    const q = e.q ?? 0.4, qx = Math.abs(px) - r[0] + q, qy = Math.abs(py) - r[1] + q, qz = Math.abs(pz) - r[2] + q; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - q;
  }
  // the distance from the bare shape, without the roughness
  bare(x, y, z) { let d = 1e9; for (const e of this.P) { const q = this.one(e, x, y, z), k = e.k; if (e.sub) { const h = Math.max(k - Math.abs(-q - d), 0) / k; d = Math.max(d, -q) + h * h * k * 0.25; } else if (d > 1e8) d = q; else { const h = Math.max(k - Math.abs(d - q), 0) / k; d = Math.min(d, q) - h * h * k * 0.25; } } return d; }
  at(x, y, z) { const d = this.bare(x, y, z); return this.rough && d < 3 ? d + this.rough(x, y, z) : d; }
  // which way is out
  out(x, y, z, o = new THREE.Vector3(), e = 0.12) { const a = this.at(x + e, y - e, z - e), b = this.at(x - e, y - e, z + e), c = this.at(x - e, y + e, z - e), d = this.at(x + e, y + e, z + e); return o.set(a - b - c + d, -a - b + c + d, -a + b - c + d).normalize(); }
  // where a ray first meets the shape: distance along it, or -1
  cast(x, y, z, dx, dy, dz, max) { let t = 0; for (let i = 0; i < 70 && t < max; i++) { const d = this.at(x + dx * t, y + dy * t, z + dz * t); if (d < 0.015) return t; t += Math.max(0.02, d * 0.72); } return -1; }

  // the skin: one vertex in every cell the surface goes through, then a small step onto the true surface
  mesh(h = 0.6, o = {}) {
    const B = this.box, nx = Math.ceil((B.max.x - B.min.x) / h) + 2, ny = Math.ceil((B.max.y - B.min.y) / h) + 2, nz = Math.ceil((B.max.z - B.min.z) / h) + 2, x0 = B.min.x - h, y0 = Math.max(B.min.y, o.floor ?? -1e9) - h, z0 = B.min.z - h, X = nx + 1, Y = ny + 1, Z = nz + 1, F = new Float32Array(X * Y * Z).fill(9), S = 4, far = h * S * 0.9 + this.pad;
    for (let k = 0; k < Z; k += S) for (let j = 0; j < Y; j += S) for (let i = 0; i < X; i += S) { const c = this.bare(x0 + (i + S / 2) * h, y0 + (j + S / 2) * h, z0 + (k + S / 2) * h), near = Math.abs(c) < far * 1.9; for (let c2 = k; c2 < Math.min(Z, k + S); c2++) for (let b2 = j; b2 < Math.min(Y, j + S); b2++) for (let a2 = i; a2 < Math.min(X, i + S); a2++) F[(c2 * Y + b2) * X + a2] = near ? this.at(x0 + a2 * h, y0 + b2 * h, z0 + c2 * h) : c; }
    const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], f = new Float32Array(8), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let c = 0; c < 8; c++) { const v = f[c] = F[((k + (c >> 2)) * Y + j + ((c >> 1) & 1)) * X + i + (c & 1)]; if (v < 0) m |= 1 << c; } if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { if ((f[a] < 0) === (f[b] < 0)) continue; const t = f[a] / (f[a] - f[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } id[(k * ny + j) * nx + i] = P.length / 3; P.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h); }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); };
    for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const o0 = (k * Y + j) * X + i, v = F[o0] < 0, c = (a, b, g) => id[((k - g) * ny + j - b) * nx + i - a]; if (v !== F[o0 + 1] < 0) quad(c(0, 1, 1), c(0, 0, 1), c(0, 1, 0), c(0, 0, 0), v); if (v !== F[o0 + X] < 0) quad(c(1, 0, 1), c(1, 0, 0), c(0, 0, 1), c(0, 0, 0), v); if (v !== F[o0 + X * Y] < 0) quad(c(1, 1, 0), c(0, 1, 0), c(1, 0, 0), c(0, 0, 0), v); }
    const N = new Float32Array(P.length), A = new Float32Array(P.length / 3), q = new THREE.Vector3(); for (let i = 0; i < P.length; i += 3) { this.out(P[i], P[i + 1], P[i + 2], q, h * 0.35); const d = this.at(P[i], P[i + 1], P[i + 2]); if (Math.abs(d) < h) { P[i] -= q.x * d; P[i + 1] -= q.y * d; P[i + 2] -= q.z * d; } N[i] = q.x; N[i + 1] = q.y; N[i + 2] = q.z; let ao = 0; for (const [r, w] of [[0.5, 0.35], [1.4, 0.4], [3.6, 0.25]]) { const s = r * (o.ao || 1); ao += w * Math.max(0, Math.min(1, this.bare(P[i] + q.x * s, P[i + 1] + q.y * s, P[i + 2] + q.z * s) / s * 0.8 + 0.2)); } A[i / 3] = ao; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aAo', new THREE.BufferAttribute(A, 1)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
