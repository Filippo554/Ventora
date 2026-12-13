import * as THREE from 'three';

// Photographic PBR textures (CC0, Poly Haven) bundled in assets/tex.
// Each entry has a colour map (_d) and an OpenGL normal map (_n).
const KEYS = ['grass', 'forest', 'dirt', 'rock', 'cliff', 'sand', 'plaster', 'roof', 'slate', 'planks', 'stone', 'stonemoss', 'cobble', 'dstone', 'bark', 'beam'];
const LIB = {};
let maxAniso = 8;

function loadImage(url) {
  return new Promise((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = url;
  });
}
const toLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
function averageColor(img) {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += toLin(d[i]); g += toLin(d[i + 1]); b += toLin(d[i + 2]); }
  const n = d.length / 4; return new THREE.Vector3(r / n, g / n, b / n);
}
function makeTex(img, srgb) {
  const t = new THREE.Texture(img);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}

export async function loadAssets(renderer, onProgress = () => {}) {
  if (renderer) maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let done = 0; const total = KEYS.length * 2;
  const tick = () => onProgress(++done / total);
  await Promise.all(KEYS.map(async (k) => {
    const [d, n] = await Promise.all([loadImage(`assets/tex/${k}_d.webp`).then((i) => { tick(); return i; }), loadImage(`assets/tex/${k}_n.webp`).then((i) => { tick(); return i; })]);
    if (!d) return;
    LIB[k] = { map: makeTex(d, true), normal: n ? makeTex(n, false) : null, avg: averageColor(d) };
  }));
  return Object.keys(LIB).length;
}

// Returns { map, normal, avg } with its own repeat, or null when the texture is unavailable.
export function tex(key, rx = 1, ry = rx) {
  const e = LIB[key];
  if (!e) return null;
  const clone = (t) => { if (!t) return null; const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
  return { map: clone(e.map), normal: clone(e.normal), avg: e.avg };
}
export function raw(key) { return LIB[key] || null; }
export function hasAssets() { return Object.keys(LIB).length > 0; }
