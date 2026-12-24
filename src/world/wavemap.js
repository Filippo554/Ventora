import * as THREE from 'three';
import { mulberry32 } from '../engine/noise.js';

// ripples: a tileable map with the slope of the surface (rg), its height (b) and foam (a). Being a texture it blurs with
// distance, where the same waves computed point by point would only flicker
let rippleTex = null;
export function ripples() {
  if (rippleTex) return rippleTex;
  const N = 256, h = new Float32Array(N * N), f = new Float32Array(N * N), rnd = mulberry32(77);
  // many small waves, each running a whole number of times across the tile
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 6.2832, k = 2 + Math.pow(rnd(), 1.6) * 19, kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), q = Math.hypot(kx, ky) || 1, ph = rnd() * 6.2832, amp = 0.55 / Math.pow(q, 1.05);
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const s = Math.sin(((x * kx + y * ky) / N) * 6.2832 + ph); h[o] += amp * (1 - Math.abs(s)) * 1.3 * (i % 3 === 0 ? 1 : 0) + amp * s * (i % 3 === 0 ? 0 : 0.8); }
  }
  // foam: bubbles as the borders between tileable cells
  const F = 18, pts = []; for (let i = 0; i < F * F; i++) pts.push(rnd(), rnd());
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
    const px = (x / N) * F, py = (y / N) * F, ix = Math.floor(px), iy = Math.floor(py); let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (((iy + j + F) % F) * F + ((ix + i + F) % F)) * 2; const d = Math.hypot(ix + i + pts[q] - px, iy + j + pts[q + 1] - py); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    f[o] = 1 - Math.min(1, (b - a) * 2.6);
  }
  const out = new Uint8Array(N * N * 4); let mn = 1e9, mx = -1e9; for (const v of h) { if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
    const at = (i, j) => h[((j + N) % N) * N + ((i + N) % N)];
    out[o * 4] = Math.max(0, Math.min(255, 127.5 + (at(x - 1, y) - at(x + 1, y)) * 620));
    out[o * 4 + 1] = Math.max(0, Math.min(255, 127.5 + (at(x, y - 1) - at(x, y + 1)) * 620));
    out[o * 4 + 2] = ((h[o] - mn) / (mx - mn)) * 255; out[o * 4 + 3] = f[o] * 255;
  }
  rippleTex = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); rippleTex.wrapS = rippleTex.wrapT = THREE.RepeatWrapping; rippleTex.minFilter = THREE.LinearMipmapLinearFilter; rippleTex.magFilter = THREE.LinearFilter; rippleTex.generateMipmaps = true; rippleTex.anisotropy = 8; rippleTex.needsUpdate = true;
  return rippleTex;
}
