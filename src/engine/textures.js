import * as THREE from 'three';
import { mulberry32 } from './noise.js';

// Tileable value noise
function makePeriodicNoise(size, period, seed) {
  const r = mulberry32(seed);
  const g = new Float32Array(period * period);
  for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => {
    const fx = (x / size) * period, fy = (y / size) * period;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const i = (a, b) => g[((b % period + period) % period) * period + ((a % period + period) % period)];
    const a = i(x0, y0), b = i(x0 + 1, y0), c = i(x0, y0 + 1), d = i(x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
export function fbmTex(size, seed, octaves = 4, base = 4) {
  const ns = [];
  for (let o = 0; o < octaves; o++) ns.push(makePeriodicNoise(size, base << o, seed + o * 31));
  return (x, y) => { let s = 0, a = 1, n = 0; for (let o = 0; o < octaves; o++) { s += ns[o](x, y) * a; n += a; a *= 0.5; } return s / n; };
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function finish(c, repeat = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
// heights in Float32Array size*size -> normal map texture
function normalFromHeight(hgt, size, strength = 2) {
  const c = canvas(size, size); const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const h = (a, b) => hgt[((b + size) % size) * size + ((a + size) % size)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
    const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
    let nx = -dx, ny = -dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * size + x) * 4;
    img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255; img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finish(c, 1, false);
}

// Stone bricks for dungeon walls
export function stoneBricks(seed = 3, opts = {}) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const n = fbmTex(S, seed, 5, 4);
  const r = mulberry32(seed);
  const rows = opts.rows || 6, cols = opts.cols || 3;
  const bh = S / rows, bw = S / cols;
  const shade = []; for (let i = 0; i < rows * cols * 2; i++) shade.push(0.8 + r() * 0.35);
  const H = new Float32Array(S * S);
  const base = opts.color || [92, 96, 104];
  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / bh); const off = (row % 2) * bw * 0.5;
    for (let x = 0; x < S; x++) {
      const xx = (x + off) % S; const col = Math.floor(xx / bw);
      const lx = xx - col * bw, ly = y - row * bh;
      const edge = Math.min(lx, bw - lx, ly, bh - ly);
      const mortar = edge < 3 ? 1 - edge / 3 : 0;
      const nv = n(x, y);
      let h = 1 - mortar * 0.9 + (nv - 0.5) * 0.35;
      H[y * S + x] = h;
      const sh = shade[row * cols + col] * (0.75 + nv * 0.5) * (1 - mortar * 0.55);
      const moss = opts.moss ? Math.max(0, n(x * 2 % S, y * 2 % S) - 0.62) * 3 * (y / S) : 0;
      const i = (y * S + x) * 4;
      img.data[i] = base[0] * sh * (1 - moss) + 70 * moss;
      img.data[i + 1] = base[1] * sh * (1 - moss) + 110 * moss;
      img.data[i + 2] = base[2] * sh * (1 - moss) + 50 * moss;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c), normal: normalFromHeight(H, S, 3) };
}

export function floorSlabs(seed = 5, opts = {}) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const n = fbmTex(S, seed, 5, 4); const r = mulberry32(seed);
  const H = new Float32Array(S * S);
  const g = opts.grid || 2; const bw = S / g;
  const shade = []; for (let i = 0; i < g * g; i++) shade.push(0.85 + r() * 0.3);
  const base = opts.color || [104, 100, 96];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cx = Math.floor(x / bw), cy = Math.floor(y / bw);
    const lx = x - cx * bw, ly = y - cy * bw;
    const edge = Math.min(lx, bw - lx, ly, bw - ly);
    const m = edge < 3 ? 1 - edge / 3 : 0;
    const nv = n(x, y);
    const crack = Math.abs(n((x * 3) % S, (y * 3) % S) - 0.5) < 0.012 ? 0.5 : 0;
    H[y * S + x] = 1 - m - crack * 0.5 + nv * 0.2;
    const sh = shade[cy * g + cx] * (0.7 + nv * 0.55) * (1 - m * 0.6) * (1 - crack * 0.5);
    const i = (y * S + x) * 4;
    img.data[i] = base[0] * sh; img.data[i + 1] = base[1] * sh; img.data[i + 2] = base[2] * sh; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c), normal: normalFromHeight(H, S, 2.5) };
}

export function planks(seed = 7, opts = {}) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const n = fbmTex(S, seed, 4, 4); const r = mulberry32(seed);
  const count = opts.count || 4; const pw = S / count;
  const tint = []; for (let i = 0; i < count; i++) tint.push(0.85 + r() * 0.3);
  const base = opts.color || [138, 96, 62];
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const p = Math.floor(x / pw); const lx = x - p * pw;
    const edge = Math.min(lx, pw - lx);
    const m = edge < 2 ? 1 - edge / 2 : 0;
    const grain = Math.sin((y / S) * 60 + n(x * 4 % S, y) * 18 + p * 3) * 0.5 + 0.5;
    const sh = tint[p] * (0.8 + grain * 0.15 + n(x, y) * 0.2) * (1 - m * 0.6);
    H[y * S + x] = 1 - m + grain * 0.1;
    const i = (y * S + x) * 4;
    img.data[i] = base[0] * sh; img.data[i + 1] = base[1] * sh; img.data[i + 2] = base[2] * sh; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c), normal: normalFromHeight(H, S, 2) };
}

export function plaster(seed = 9) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S); const n = fbmTex(S, seed, 5, 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = 0.88 + n(x, y) * 0.16; const i = (y * S + x) * 4;
    img.data[i] = 236 * v; img.data[i + 1] = 226 * v; img.data[i + 2] = 205 * v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c) };
}

export function roofTiles(seed = 11, color = [168, 72, 52]) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S); const n = fbmTex(S, seed, 4, 4); const r = mulberry32(seed);
  const rows = 8, cols = 8; const th = S / rows, tw = S / cols;
  const sh = []; for (let i = 0; i < rows * cols; i++) sh.push(0.8 + r() * 0.35);
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / th); const off = (row % 2) * tw * 0.5;
    for (let x = 0; x < S; x++) {
      const xx = (x + off) % S; const col = Math.floor(xx / tw);
      const lx = (xx - col * tw) / tw, ly = (y - row * th) / th;
      const curve = Math.sin(lx * Math.PI);
      const v = (0.55 + 0.45 * curve) * (0.6 + 0.4 * ly) * sh[row * cols + col] * (0.85 + n(x, y) * 0.3);
      H[y * S + x] = curve * 0.6 + ly * 0.6;
      const i = (y * S + x) * 4;
      img.data[i] = color[0] * v; img.data[i + 1] = color[1] * v; img.data[i + 2] = color[2] * v; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c), normal: normalFromHeight(H, S, 3) };
}

// Greyscale detail noise (multiplies vertex colours)
export function detailNoise(seed = 13) {
  const S = 256; const c = canvas(S, S); const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S); const n = fbmTex(S, seed, 5, 8);
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nv = n(x, y); H[y * S + x] = nv;
    const v = 200 + (nv - 0.5) * 110; const i = (y * S + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v)); img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { map: finish(c), normal: normalFromHeight(H, S, 4) };
}

// Glowing rune circle (seal)
export function runeTexture(color = '#7ff0ff') {
  const S = 512; const c = canvas(S, S); const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);
  ctx.translate(S / 2, S / 2);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
  ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 230, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 195, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
  const r = mulberry32(77);
  for (let i = 0; i < 18; i++) {
    ctx.save(); ctx.rotate((i / 18) * Math.PI * 2); ctx.translate(0, -212);
    ctx.lineWidth = 4; ctx.beginPath();
    const k = Math.floor(r() * 4);
    if (k === 0) { ctx.moveTo(-8, -8); ctx.lineTo(0, 8); ctx.lineTo(8, -8); }
    else if (k === 1) { ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); }
    else if (k === 2) { ctx.arc(0, 0, 7, 0, Math.PI * 1.5); }
    else { ctx.moveTo(-8, 8); ctx.lineTo(-8, -8); ctx.lineTo(8, 8); ctx.lineTo(8, -8); }
    ctx.stroke(); ctx.restore();
  }
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 90); ctx.lineTo(Math.cos(a + Math.PI / 3) * 195, Math.sin(a + Math.PI / 3) * 195); ctx.stroke();
  }
  // central tree glyph
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -40);
  ctx.moveTo(0, -5); ctx.lineTo(-35, -40); ctx.moveTo(0, -5); ctx.lineTo(35, -40);
  ctx.moveTo(0, 25); ctx.lineTo(-30, 55); ctx.moveTo(0, 25); ctx.lineTo(30, 55); ctx.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// soft round sprite for particles
export function dotTexture() {
  const S = 64; const c = canvas(S, S); const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
}

export function signTexture(lines) {
  const c = canvas(512, 256); const ctx = c.getContext('2d');
  ctx.fillStyle = '#7a5434'; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#2a1a0c'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, 256, 110 + i * 70));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
