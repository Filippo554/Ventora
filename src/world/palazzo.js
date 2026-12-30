// The Palace that Lies, drawn by hand: paper behind, watercolour on the stone, ink along every edge. No perspective and no shadows, or the
// lies would show. Where two far-off paths look joined, the line of ink between them dissolves: from then on, they are.
import * as THREE from 'three';
import { CollisionWorld } from '../engine/collision.js';
import { Particles } from '../engine/particles.js';
import { indoorAir } from '../engine/atmos.js';
import { damp, clamp, mulberry32 } from '../engine/noise.js';
import { LATI } from '../game/inganni.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h), PI = Math.PI, TAU = PI * 2;
export const U = 2; // a cell, in metres
// paper above and below, paving, the lit side, the shaded side, ink, the light in the windows
export const TINTE = [
  ['#fdeedb', '#f5b8a0', '#fff4e2', '#f19a84', '#b0587a', '#46203e', '#ffd98a'], ['#e6f6e8', '#86cdbf', '#fbfff0', '#5cb8a8', '#2c6c86', '#103848', '#ffe08a'], ['#eeebff', '#a6a2ea', '#fff9ee', '#928ee6', '#4e48ae', '#1c1956', '#ffd070'],
  ['#fdf4cf', '#ecc258', '#fffbe4', '#e0a038', '#98562a', '#482610', '#fff0a0'], ['#38377a', '#15123e', '#d4d8ff', '#7472d8', '#3a3788', '#0a081e', '#ffd46a'], ['#ffe2d6', '#74c4d6', '#fff6ea', '#ea6468', '#862c60', '#360e2e', '#ffe08a'], ['#fcf9ef', '#ddd3bf', '#ffffff', '#d2cabc', '#918b98', '#262632', '#ffd46a'],
];
const RUM = `float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p){ return n2(p) * 0.5 + n2(p * 2.1 + 3.7) * 0.3 + n2(p * 4.3 + 9.1) * 0.2; }`;

// ---------------------------------------------------------------- stone: a face at a time
// kinds: 0 plain 1 arched window 2 little rose window 3 courses of stone 4 frieze 5 a door of light 6 paving 7 the wheel's 8 the runner's 9 roof tiles 10 leaves 11 brass
const vuoto = () => ({ p: [], n: [], u: [], e: [], k: [], i: [] });
const quad = (L, o, a, b, w, h, n, e, k, s, t = -1) => { for (const [q, r] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { L.p.push(o[0] + a[0] * w * q + b[0] * h * r, o[1] + a[1] * w * q + b[1] * h * r, o[2] + a[2] * w * q + b[2] * h * r); L.n.push(...n); L.u.push(w * q, h * r, w, h); L.e.push(...e); L.k.push(k, s); L.i.push(t); } };
// a block with corners (x, y, z)-(x+w, y+h, z+d); T(side) gives the kind of each side, sides 0 +x 1 +z 2 -x 3 -z 4 up 5 down; E(side) its four lines
export function blocco(L, x, y, z, w, h, d, o = {}) {
  const k = o.k || (() => 0), E = o.e || (() => [1, 1, 1, 1]), s = o.s ?? 0.5, t = o.t ?? -1, no = o.no || [], F = [[[x + w, y, z + d], [0, 0, -1], [0, 1, 0], d, h, [1, 0, 0]], [[x, y, z + d], [1, 0, 0], [0, 1, 0], w, h, [0, 0, 1]], [[x, y, z], [0, 0, 1], [0, 1, 0], d, h, [-1, 0, 0]], [[x + w, y, z], [-1, 0, 0], [0, 1, 0], w, h, [0, 0, -1]], [[x, y + h, z], [1, 0, 0], [0, 0, 1], w, d, [0, 1, 0]], [[x, y, z], [1, 0, 0], [0, 0, 1], w, d, [0, -1, 0]]];
  F.forEach(([c, a, b, W, H, n], i) => { if (no.includes(i)) return; if (i === 4) { for (const [q, r] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { L.p.push(c[0] + W * q, c[1], c[2] + H * r); L.n.push(0, 1, 0); L.u.push(W * q, H * r, W, H); L.e.push(...E(4)); L.k.push(k(4), s); L.i.push(t); } } else quad(L, c, a, b, W, H, n, E(i), k(i), s, t); });
}
export function tondo(L, g, k, s = 0.5) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, N = g.attributes.normal, Q = g.attributes.uv; for (let i = 0; i < P.count; i++) { L.p.push(P.getX(i), P.getY(i), P.getZ(i)); L.n.push(N.getX(i), N.getY(i), N.getZ(i)); L.u.push(Q ? Q.getX(i) : 0, Q ? Q.getY(i) : 0, 1, 1); L.e.push(-1, 0, 0, 0); L.k.push(k, s); L.i.push(-1); } }
export const geo = (L) => { const g = new THREE.BufferGeometry(), a = (n, q, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(q, s)); a('position', L.p, 3); a('normal', L.n, 3); a('aU', L.u, 4); a('aE', L.e, 4); a('aK', L.k, 2); a('aI', L.i, 1); return g; };

export function pietra(u) {
  return new THREE.ShaderMaterial({
    uniforms: u, fog: false, toneMapped: false,
    vertexShader: `attribute vec4 aU, aE; attribute vec2 aK; attribute float aI; uniform sampler2D tGiunti; uniform float uN; varying vec4 vU, vE, vG; varying float vF; varying vec2 vK; varying vec3 vN, vM, vW;
      void main(){ vU = aU; vK = aK; vE = aE; vG = vec4(0.0); vF = aI > -0.5 ? texture2D(tGiunti, vec2((aI + 0.5) / uN, 0.75)).x : 0.0; if (aI > -0.5 && normal.y > 0.5) { vG = texture2D(tGiunti, vec2((aI + 0.5) / uN, 0.25)); vE = aE * (1.0 - min(vG, vec4(1.0))); } vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vM = normal; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 cCarta, cCarta2, cSu, cA, cB, cInk, cLume, cOro, cBlu; uniform float uT, uPx, uGiu, uNotte, uVivo; varying vec4 vU, vE, vG; varying float vF; varying vec2 vK; varying vec3 vN, vM, vW; ${RUM}
      float riga(float d, float w){ float a = max(fwidth(d), 1e-5); return 1.0 - smoothstep(w - 0.7, w + 0.7, d / a); }
      float tratto(float d, float w){ return riga(abs(d), w); }
      void main(){
        float k = vK.x, s = vK.y; vec2 q = vU.xy, m = vU.zw; vec3 n = normalize(vN); bool su = vM.y > 0.5, piano = vE.x > -0.5; vec2 wq = su ? vW.xz : vec2(dot(vW.xz, vec2(vM.z, -vM.x)), vW.y);
        float lato = smoothstep(-0.55, 0.55, n.x); vec3 a = cA, b = cB; if (k > 8.5 && k < 9.5) { a = mix(cA, cInk, 0.35); b = mix(cB, cInk, 0.45); } if (k > 9.5 && k < 10.5) { a = mix(vec3(0.30, 0.52, 0.30), cA, 0.18); b = mix(vec3(0.07, 0.22, 0.20), cB, 0.25); } if (k > 10.5) { a = cOro * 1.05; b = cOro * vec3(0.42, 0.30, 0.26); }
        vec3 c = mix(a, b, lato); float alto = smoothstep(0.25, 0.95, vM.y); vec3 cs = k > 10.5 ? mix(a, vec3(1.0), 0.1) : k > 8.5 ? mix(a, vec3(1.0), 0.28) : cSu; c = mix(c, cs, alto);
        // pigment: it blooms, and gathers along the edges
        float f = fb(wq * 0.8 + s * 7.0), f2 = fb(wq * 3.1 + 11.0); c *= 0.86 + 0.2 * f + 0.08 * f2; float bordo = piano ? min(min(q.x, m.x - q.x), min(q.y, m.y - q.y)) : 1.0; float ombra = (1.0 - alto) * lato;
        // strokes of the pen, where the light does not reach
        if (!su && uPx > 0.0) { float z = (wq.x * 0.8 + wq.y * 1.25) * 7.0 + (f2 - 0.5) * 0.7, h = tratto(fract(z) - 0.5, 0.55) * smoothstep(0.42, 0.62, f + ombra * 0.24); c = mix(c, cInk, h * 0.2 * (0.35 + ombra)); }
        float lume = 0.0, ink = 0.0, oro = 0.0;
        // rubbed out: what is left is a line of pencil, dashed, until it is drawn again
        if (vF > 0.01 && f * 0.75 + f2 * 0.25 < vF * 0.95 + 0.02) { if (!piano) discard; vec2 r = min(q, m - q); float w = r.x < r.y ? q.y : q.x; if (riga(min(r.x, r.y), uPx * 0.8) < 0.4 || fract(w * 5.0) > 0.55) discard; gl_FragColor = vec4(mix(cInk, cCarta, 0.45), 1.0); return; }
        if (piano) {
          vec4 d = vec4(m.x - q.x, m.y - q.y, q.x, q.y), e = vE; float tr = 0.75 + 0.6 * n2(wq * 2.3 + s * 5.0); c *= 1.0 - 0.13 * exp(-bordo * 13.0) * max(max(e.x, e.y), max(e.z, e.w));
          for (int i = 0; i < 4; i++) { float x = i == 0 ? d.x : i == 1 ? d.y : i == 2 ? d.z : d.w, y = i == 0 ? e.x : i == 1 ? e.y : i == 2 ? e.z : e.w; ink = max(ink, riga(x, uPx * (y > 0.6 ? 1.25 : 0.55) * tr) * (y > 0.6 ? 0.92 * smoothstep(0.0, 0.5, y) : y * 0.8)); }
          if (su) { vec4 o = max(vG - 1.0, vec4(0.0)) * exp(-d * 7.0); oro = max(max(o.x, o.y), max(o.z, o.w)) * (0.8 + 0.2 * sin(uT * 3.0 + (vW.x + vW.z) * 2.0)); c = mix(c, vec3(1.0, 0.70, 0.12), oro * 0.75); }
          vec2 p = q - vec2(m.x * 0.5, 0.0);
          if (k > 0.5 && k < 1.5) { // a window, with its arch and its sill
            float hw = 0.17, y0 = 0.24, y1 = 0.58, ar = p.y < y1 ? max(abs(p.x) - hw, y0 - p.y) : length(vec2(p.x, p.y - y1)) - hw, on = step(0.42, fract(s * 7.31)) * 0.55 + uNotte * 0.6; vec3 v = mix(mix(cInk, b, 0.32), cLume, clamp(on, 0.0, 1.0) * (0.75 + 0.25 * smoothstep(0.2, 0.7, p.y))); c = mix(c, cSu * 0.95, smoothstep(0.052, 0.04, ar)); c = mix(c, v, smoothstep(0.004, -0.004, ar)); lume = step(ar, 0.0) * clamp(on, 0.0, 1.0); ink = max(ink, max(tratto(ar, uPx * 0.75), tratto(ar - 0.05, uPx * 0.55) * 0.8)); if (ar < 0.0) ink = max(ink, max(tratto(p.x, uPx * 0.6), tratto(p.y - y1, uPx * 0.5)) * 0.75);
            float si = max(abs(p.x) - 0.25, abs(p.y - 0.2) - 0.03); c = mix(c, cSu, step(si, 0.0)); ink = max(ink, tratto(si, uPx * 0.6) * 0.85);
          } else if (k > 1.5 && k < 2.5) { float r = length(p - vec2(0.0, 0.5)), an = atan(p.y - 0.5, p.x); c = mix(c, cSu * 0.95, step(r, 0.3)); c = mix(c, mix(mix(cInk, b, 0.3), cLume, 0.55 + 0.45 * uNotte), step(r, 0.24)); lume = step(r, 0.24) * 0.6; ink = max(ink, max(tratto(r - 0.3, uPx * 0.7), tratto(r - 0.24, uPx * 0.7))); if (r < 0.24) ink = max(ink, max(tratto(sin(an * 3.0) * r * 0.33, uPx * 0.6), tratto(r - 0.09, uPx * 0.6)) * 0.85); }
          else if (k > 2.5 && k < 3.5) { float ro = floor(q.y * 5.0), x = q.x * 2.5 + mod(ro, 2.0) * 0.5; float pr = step(0.55, h2(vec2(floor(x), ro) + s * 31.0)); float g = max(tratto((fract(q.y * 5.0 + 0.5) - 0.5) / 5.0, uPx * 0.45), tratto((fract(x + 0.5) - 0.5) / 2.5, uPx * 0.45)); ink = max(ink, g * 0.42 * pr); c *= 1.0 - 0.07 * h2(vec2(floor(x) + 3.0, ro) + s); }
          else if (k > 3.5 && k < 4.5) { float x = fract(q.x * 4.0) - 0.5, y = q.y - 0.66; float ar = max(length(vec2(x * 0.25, min(y, 0.0) * 0.0 + max(y, 0.0))) - 0.09, 0.42 - q.y); c = mix(c, mix(cInk, b, 0.45), step(ar, 0.0) * 0.8); ink = max(ink, max(tratto(ar, uPx * 0.5) * 0.7, max(tratto(q.y - 0.86, uPx * 0.55), tratto(q.y - 0.34, uPx * 0.55)) * 0.7)); }
          else if (k > 4.5 && k < 5.5) { // the way out: it is made of light, and turns
            float hw = m.x * 0.36, y1 = m.y - hw - 0.12, ar = p.y < y1 ? abs(p.x) - hw : length(vec2(p.x, p.y - y1)) - hw; vec2 z = p - vec2(0.0, m.y * 0.5); float r = length(z), an = atan(z.y, z.x), sp = sin(an * 3.0 + r * 11.0 - uT * 2.4); vec3 v = mix(cLume, vec3(1.0, 0.98, 0.9), smoothstep(0.5, 0.0, r)) * (0.92 + 0.16 * sp * uVivo); v = mix(mix(cInk, b, 0.4), v, uVivo); c = mix(cSu, v, step(ar, 0.0)); lume = step(ar, 0.0) * uVivo * (1.0 + 0.3 * sp); ink = max(ink, max(tratto(ar, uPx), tratto(ar - 0.06, uPx * 0.5) * 0.7)); if (ar < 0.0) ink = max(ink, tratto(sp * r * 0.1, uPx * 0.4) * 0.3); }
          else if (k > 5.5 && k < 8.5 && su) { vec2 o = q - 0.5; float r = max(abs(o.x), abs(o.y)); if (k > 6.5 && k < 7.5) { c = mix(c, cOro, 0.34 + 0.14 * f); ink = max(ink, tratto(length(o) - 0.34, uPx * 0.6) * 0.5); } else if (k > 7.5) { c = mix(c, cBlu, 0.32 + 0.14 * f); float w = fract(q.x * 5.0) - 0.5, l = q.y < 0.5 ? q.y : 1.0 - q.y; if (l < 0.13) ink = max(ink, tratto(w * 0.2, uPx * 0.5) * 0.6); } else if (s > 0.86) ink = max(ink, tratto(r - 0.3, uPx * 0.45) * 0.35); }
          else if (k > 8.5 && k < 9.5) { float ro = floor(q.y * 6.0), x = q.x * 4.0 + mod(ro, 2.0) * 0.5; ink = max(ink, max(tratto((fract(q.y * 6.0) - 0.02) / 6.0, uPx * 0.4), tratto((fract(x) - 0.5) / 4.0, uPx * 0.35)) * 0.4); }
          // a seam that has just closed runs with gold
          vec4 vg = min(vG, vec4(1.0)), g = vg * (1.0 - vg) * 4.0 + vg * 0.3; vec4 z = exp(-d * 9.0) * g; float o2 = max(max(z.x, z.y), max(z.z, z.w)); c = mix(c, cLume * 1.15, clamp(o2, 0.0, 1.0) * step(0.5, vM.y)); lume = max(lume, o2 * 0.6 * step(0.5, vM.y));
        } else { float o = abs(n.z); ink = max(ink, smoothstep(0.34, 0.16, o) * 0.9); if (k > 8.5 && k < 9.5) ink = max(ink, tratto((fract(vU.x * 10.0) - 0.5) / 10.0, uPx * 0.4) * 0.35); }
        c = mix(c, cInk, ink);
        // far down, the page has not been painted yet
        float g = smoothstep(uGiu + 5.0, uGiu - 5.0, vW.y + (f - 0.5) * 2.4); c = mix(c, mix(cCarta2, cCarta, 0.25), g * 0.8);
        gl_FragColor = vec4(c * (1.0 + lume * 0.55), 1.0);
      }`,
  });
}
// the sheet: grain, a wash of colour, and what is left of the drawing: circles on one hand, straight lines on the other
function foglio(u) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, fog: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: `uniform vec3 cCarta, cCarta2, cInk, cSu; uniform float uT, uGira, uAsp, uNotte, uMezza; uniform vec2 uCen; varying vec2 q; ${RUM}
      float li(float d, float w){ return 1.0 - smoothstep(w * 0.4, w, abs(d)); }
      void main(){ vec2 p = q * vec2(uAsp, 1.0); float f = fb(p * 1.6 + vec2(uT * 0.006, 0.0)), g = fb(p * 5.0 + 4.0); vec3 c = mix(cCarta2, cCarta, smoothstep(-0.95, 0.75, q.y + (f - 0.5) * 0.7)); c *= 0.975 + 0.05 * g;
        // washes: hills of colour that bled into the wet sheet
        for (int i = 0; i < 3; i++) { float z = float(i), y = -0.62 + z * 0.2 + (fb(vec2(p.x * (1.0 + z * 0.35) + z * 7.0 + uGira * (0.25 + z * 0.12), z)) - 0.5) * 0.75; float d = q.y - y; c = mix(c, mix(cCarta2, cCarta, 0.10 + z * 0.17) * (0.97 + 0.05 * g), smoothstep(0.012, -0.012, d) * (0.75 - z * 0.12)); c *= 1.0 - 0.07 * exp(-abs(d + 0.006) * 130.0); }
        vec2 o = p - uCen; float r = length(o), an = atan(o.y, o.x) + uGira, k = 0.0, w = 0.0022; k = max(k, li(r - 0.93, w)); k = max(k, li(r - 0.955, w * 0.8) * step(0.5, fract(an * 9.0))); k = max(k, li(r - 0.93 * 0.5, w) * 0.6); for (int i = 0; i < 4; i++) { float a = uGira + float(i) * 0.785398; k = max(k, li(dot(o, vec2(sin(a), -cos(a))), w * 0.8) * 0.45 * smoothstep(1.35, 0.7, r)); vec2 e = o - 0.93 * vec2(cos(a), sin(a)); k = max(k, li(length(e) - 0.1, w) * 0.6); } k = max(k, li(fract(an * 57.2958 / 5.0 + 0.5) - 0.5, 0.06) * step(0.93, r) * step(r, 0.97) * 0.8);
        c = mix(c, mix(cInk, cSu, uNotte), k * (0.17 + 0.1 * g)); if (uNotte > 0.0) { vec2 s = p * 14.0, id = floor(s); float h = h2(id); vec2 e = fract(s) - 0.5 - (vec2(h2(id + 3.0), h2(id + 8.0)) - 0.5) * 0.7; c += uNotte * step(0.8, h) * smoothstep(0.09, 0.0, length(e)) * (0.6 + 0.4 * sin(uT * 1.7 + h * 60.0)) * smoothstep(-0.4, 0.4, q.y); }
        float v = length(q * vec2(0.8, 0.9)); c *= 1.0 - 0.13 * smoothstep(0.7, 1.35, v); gl_FragColor = vec4(c, 1.0); }` })); m.frustumCulled = false; m.renderOrder = -100; m.userData.noChunk = true; return m;
}

// ---------------------------------------------------------------- a palace
const K3 = (x, y, z) => x + ',' + y + ',' + z;
export function costruisci(P, seme = 1) {
  const r = mulberry32(seme * 977 + 5), out = {}, all = [...P.tiles, ...(P.muri || [])]; for (const g of [undefined, 'r', 's']) {
    const M = new Map(), Q = all.filter((t) => t.g === g); if (!Q.length) continue; for (const t of Q) M.set(K3(t.x, t.y, t.z), t); const L = vuoto(), pieno = (x, y, z) => { const t = M.get(K3(x, y, z)); return !!t && t.t !== 's' && t.k !== 'c'; }, qui = (x, y, z) => M.get(K3(x, y, z));
    const DIR = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0]], LIN = [[[0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, 1]]], pav = g === 'r' ? 7 : g === 's' ? 8 : 6;
    // what a wall is made of goes by towers, not by single stones
    const fin = new Map(), tipo = (x, z) => { const k = x + ',' + z; if (!fin.has(k)) fin.set(k, [r(), r()]); return fin.get(k); };
    for (const t of Q) {
      const { x, y, z } = t, s = r(); if (t.k === 'c') { cima(L, x, y, z, Math.floor(s * 4), r); continue; }
      if (t.t === 's') { const [a, b] = LATI[t.d], n = 4; for (let i = 0; i < n; i++) { const h = (i + 1) / n, o = i / n, w = 1 / n, X = a ? (a > 0 ? x + o : x + 1 - o - w) : x, Z = b ? (b > 0 ? z + o : z + 1 - o - w) : z, su = pieno(x + a, y, z + b) && i === n - 1, back = (t.d + 2) % 4; blocco(L, X, y, Z, a ? w : 1, h, b ? w : 1, { s, t: -1, no: [5, ...(i < n - 1 || su ? [t.d] : [])], k: (f) => (f === 4 ? 6 : 0), e: (f) => { if (f === 4) return [1, 1, 1, 1]; if (f === back) return [1, 1, 1, i ? 0 : 1]; const q = [0, 1, 0, 0], de = DIR[t.d], li = LIN[f][0], av = li[0] * de[0] + li[2] * de[2]; if (i === n - 1) q[av > 0 ? 0 : 2] = 1; if (i === 0) q[av > 0 ? 2 : 0] = 1; q[3] = qui(x, y - 1, z) ? 0 : 1; return q; } }); } if (!qui(x, y - 1, z)) mensola(L, x, y, z, s); continue; }
      const T = !t.k && t.i !== undefined, [u1, u2] = tipo(x, z), sopra = qui(x, y + 1, z), no = []; DIR.forEach(([a, b, c], i) => { if (pieno(x + a, y + b, z + c)) no.push(i); }); if (qui(x, y - 1, z)) no.push(5);
      // the lowest stone of a column narrows to a corbel
      const giu = !qui(x, y - 1, z); const kind = (f) => { if (f === 4) return T ? pav : 0; if (f === 5) return 0; if (T) return g ? 0 : u1 < 0.4 ? 4 : 0; if (g) return 3; if (!sopra || (sopra.i !== undefined && u2 < 0.4)) return u1 < 0.5 ? 1 : 2 + (u2 < 0.5 ? 1 : 0); return u1 < 0.62 ? (y % 2 ? 1 : 3) : u2 < 0.25 ? 2 : 3; };
      const lin = (f) => { const [n0, n1, n2] = DIR[f], [A, B] = LIN[f], q = []; for (const [w, sg] of [[A, 1], [B, 1], [A, -1], [B, -1]]) { const [a, b, c] = w.map((v) => v * sg), vic = pieno(x + a, y + b, z + c) || (f === 4 && false), cor = pieno(x + a + n0, y + b + n1, z + c + n2); const st = qui(x + a, y + b, z + c); q.push(cor ? 1 : vic ? (f === 4 ? (T && st.i !== undefined ? 0.32 : 0.7) : 0) : 1); } if (f < 4 && giu) q[3] = 1; return q; };
      blocco(L, x, y, z, 1, 1, 1, { s, t: T ? t.i : -1, no, k: kind, e: lin }); if (giu) mensola(L, x, y, z, s);
    }
    out[g || 'f'] = L;
  }
  return out;
}
// under what hangs in the air: three steps, each narrower, and a drop
function mensola(L, x, y, z, s) { let h = y; for (const [w, a] of [[0.8, 0.2], [0.56, 0.2], [0.3, 0.24]]) { h -= a; blocco(L, x + 0.5 - w / 2, h, z + 0.5 - w / 2, w, a, w, { s, no: [4] }); } const g = new THREE.SphereGeometry(0.09, 10, 8).translate(x + 0.5, h - 0.08, z + 0.5); tondo(L, g, 11, s); }
function cima(L, x, y, z, k, r) {
  const X = x + 0.5, Z = z + 0.5; if (k === 0) { tondo(L, new THREE.ConeGeometry(0.62, 1.05, 24).translate(X, y + 0.52, Z), 9, r()); tondo(L, new THREE.SphereGeometry(0.07, 10, 8).translate(X, y + 1.08, Z), 11); } else if (k === 1) { blocco(L, x + 0.1, y, z + 0.1, 0.8, 0.16, 0.8, { s: r() }); tondo(L, new THREE.SphereGeometry(0.38, 24, 14, 0, TAU, 0, PI / 2).scale(1, 1.15, 1).translate(X, y + 0.16, Z), 9, r()); tondo(L, new THREE.ConeGeometry(0.05, 0.34, 8).translate(X, y + 0.74, Z), 11); } else if (k === 2) { for (const [a, b] of [[0, 0], [0.72, 0], [0, 0.72], [0.72, 0.72], [0.36, 0], [0.36, 0.72], [0, 0.36], [0.72, 0.36]]) blocco(L, x + a, y, z + b, 0.28, 0.26, 0.28, { s: r(), no: [5] }); } else { tondo(L, new THREE.CylinderGeometry(0.05, 0.06, 0.3, 8).translate(X, y + 0.12, Z), 9); const g = new THREE.SphereGeometry(0.3, 18, 14); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 0.3, w = 1 - Math.max(0, h) * 0.5; p.setXYZ(i, p.getX(i) * w, p.getY(i) * 1.75, p.getZ(i) * w); } g.computeVertexNormals(); tondo(L, g.translate(X, y + 0.72, Z), 10, r()); }
}
function porta(L) { const w = 0.9, h = 1.5, d = 0.16; blocco(L, -w / 2, 0, -d / 2, w, h, d, { k: (f) => (f === 1 || f === 3 ? 5 : 0), s: 0.3 }); blocco(L, -w / 2 - 0.05, h, -d / 2 - 0.05, w + 0.1, 0.09, d + 0.1, { s: 0.6 }); for (const s of [-1, 1]) blocco(L, s * 0.46 - 0.06, 0, -d / 2 - 0.05, 0.12, 0.12, d + 0.1, { s: 0.2 }); tondo(L, new THREE.SphereGeometry(0.075, 12, 8).translate(0, h + 0.16, 0), 11); }

export class PalazzoLevel {
  constructor(game) {
    this.name = 'palazzo'; this.title = 'Il Palazzo che Mente'; this.subtitle = 'Se due cose sembrano unite, lo sono'; this.game = game; this.indoor = true; this.palazzo = true; this.piatta = true; this.t = 0; this.entities = []; const S = this.scene = new THREE.Scene(); S.background = C('#f0e4d0'); this.collision = new CollisionWorld(8); this.collision.ground = () => -400; this.killY = -600; this.particles = new Particles(S, 2500); indoorAir(); this.playerSpawn = { x: 0, z: 0, yaw: 0 }; this.dustColor = '#e8dcc8';
    this.hemi = new THREE.HemisphereLight('#fff6ea', '#b89aa8', 2.1); this.key = new THREE.DirectionalLight('#fff0d8', 2.2); S.add(this.hemi, this.key, this.key.target);
    const u = this.u = { uT: { value: 0 }, uPx: { value: 1.4 }, uGiu: { value: -8 }, uNotte: { value: 0 }, uVivo: { value: 1 }, uN: { value: 1 }, tGiunti: { value: null }, uGira: { value: 0 }, uAsp: { value: 1.78 }, uMezza: { value: 10 }, uCen: { value: new THREE.Vector2(0, 0) }, cOro: { value: C('#e8b040') }, cBlu: { value: C('#4aa0d8') } }; ['cCarta', 'cCarta2', 'cSu', 'cA', 'cB', 'cInk', 'cLume'].forEach((n, i) => { u[n] = { value: C(TINTE[0][i]) }; }); this.mira = TINTE[0].map(C); this.mat = pietra(u); this.sfondo = foglio(u); S.add(this.sfondo); this.G = null; this.aR = this.aRT = 0; this.sC = this.sCT = 0;
  }
  surfaceAt() { return 'stone'; } isUnsafe() { return false; } cutGrassAt() {} cameraFloor() { return -1e3; } heightAt() { return -400; } fires() { return []; } isBlocked() { return false; } waterAt() { return false; } add(e) { this.entities.push(e); if (e.obj) this.scene.add(e.obj); return e; } get area() { return 'palazzo'; } get mapSize() { return 400; }
  shot(rig, dt, mouse) { return this.game.palazzo.shot(rig, dt, mouse); } seat(o) { this.game.palazzo.seat(o); }
  dispose() { this.smonta(); this.mat.dispose(); this.sfondo.geometry.dispose(); this.sfondo.material.dispose(); }
  smonta() { if (!this.G) return; this.scene.remove(this.G); this.G.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== this.mat) o.material.dispose(); }); this.u.tGiunti.value?.dispose(); this.G = null; }
  tinta(i, subito) { this.mira = TINTE[i].map(C); this.notteT = i === 4 ? 1 : 0; if (subito) this.colori(1e3); }
  colori(dt) { const k = 1 - Math.exp(-dt * 1.6); ['cCarta', 'cCarta2', 'cSu', 'cA', 'cB', 'cInk', 'cLume'].forEach((n, i) => this.u[n].value.lerp(this.mira[i], k)); this.u.uNotte.value += ((this.notteT || 0) - this.u.uNotte.value) * k; }
  // cell -> metres, the middle of the palace on the origin
  w(x, y, z, o = V()) { const q = this.P.quadro; return o.set((x - q.cx) * U, y * U, (z - q.cz) * U); }
  monta(P, n) {
    this.smonta(); this.P = P; const G = this.G = new THREE.Group(), L = costruisci(P, n + 3), q = P.quadro; this.scene.add(G); this.aR = this.aRT = P.r0 || 0; this.sC = this.sCT = P.s0 || 0; const M = (l, o) => { const m = new THREE.Mesh(geo(l), this.mat); m.frustumCulled = false; o.add(m); return m; };
    const base = new THREE.Group(); base.scale.setScalar(U); base.position.set(-q.cx * U, 0, -q.cz * U); G.add(base); this.base = base; this.mf = M(L.f, base); this.gr = this.gs = null; if (L.r) { const g = this.gr = new THREE.Group(), m = P.ruota; g.position.set(m.x + 0.5, 0, m.z + 0.5); const i = new THREE.Group(); i.position.set(-m.x - 0.5, 0, -m.z - 0.5); M(L.r, i); g.add(i); base.add(g); this.perno(P, base, g); } if (L.s) { const g = this.gs = new THREE.Group(); M(L.s, g); base.add(g); this.rotaia(P, base); }
    // the way out, the stars to gather
    const l = vuoto(); porta(l); const d = this.port = new THREE.Group(); M(l, d); G.add(d); const t = P.tiles[P.porta]; d.scale.setScalar(U); d.userData.t = t; d.rotation.y = P.pd % 2 ? 0 : PI / 2; d.visible = !P.anello; this.stelle = (P.sigilli || []).map((i) => { const k = vuoto(), g = new THREE.Group(), a = new THREE.OctahedronGeometry(0.17); tondo(k, a.clone().scale(1, 1.75, 1), 11, 0.2); for (let j = 0; j < 4; j++) { const e = j * PI / 2; tondo(k, a.clone().scale(1.5, 0.42, 0.42).translate(0.16, 0, 0).rotateY(e), 11, 0.4); } M(k, g); g.scale.setScalar(U); g.userData = { i, k: 1, on: true }; G.add(g); return g; });
    const N = P.tiles.length, D = this.gd = new Float32Array(N * 8), tx = new THREE.DataTexture(D, N, 2, THREE.RGBAFormat, THREE.FloatType); tx.needsUpdate = true; this.u.tGiunti.value = tx; this.u.uN.value = N; this.gT = new Float32Array(N * 8); let lo = 1e9; for (const m of [...P.tiles, ...(P.muri || [])]) lo = Math.min(lo, m.y); this.u.uGiu.value = lo * U - 1; this.anima(0);
  }
  // Compasso's wheel: a boss of brass, and its circle drawn on the air
  perno(P, b, g) { const T = P.tiles.filter((t) => t.g === 'r'), m = P.ruota, c = T.find((t) => t.x === m.x && t.z === m.z), l = vuoto(); tondo(l, new THREE.CylinderGeometry(0.4, 0.46, 0.18, 28).translate(0, c.y - 0.1, 0), 11, 0.1); tondo(l, new THREE.CylinderGeometry(0.2, 0.05, 0.55, 20).translate(0, c.y - 0.42, 0), 11, 0.3); for (let i = 0; i < 12; i++) tondo(l, new THREE.BoxGeometry(0.12, 0.13, 0.1).translate(0.47, c.y - 0.1, 0).rotateY(i / 12 * TAU), 11, 0.2); g.add(new THREE.Mesh(geo(l), this.mat)); let R = 0; for (const t of T) R = Math.max(R, Math.hypot(t.x - m.x, t.z - m.z) + 0.5); const o = this.cerchio = this.tratteggio((a, v) => v.set(m.x + 0.5 + Math.sin(a * TAU) * R, c.y + 0.5, m.z + 0.5 + Math.cos(a * TAU) * R), R * 5, 96); b.add(o); }
  // Squadra's runner: a straight line, from here to there
  rotaia(P, b) { const T = P.tiles.filter((t) => t.g === 's'), v = P.corsa.v, n = P.corsa.n - 1; this.binari = []; for (const t of [T[0], T[T.length - 1]]) { const o = this.tratteggio((a, q) => q.set(t.x + 0.5 + v[0] * n * a, t.y + 0.5 + v[1] * n * a, t.z + 0.5 + v[2] * n * a), Math.abs(v[0] + v[1] + v[2]) * n * 4, 2); b.add(o); } }
  tratteggio(f, n, seg) { const p = [], a = V(); for (let i = 0; i <= seg; i++) { f(i / seg, a); p.push(a.x, a.y, a.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const u = []; for (let i = 0; i <= seg; i++) u.push(i / seg * n); g.setAttribute('q', new THREE.Float32BufferAttribute(u, 1)); const m = new THREE.Line(g, new THREE.ShaderMaterial({ uniforms: { c: this.u.cInk, t: this.u.uT }, transparent: true, depthWrite: false, vertexShader: 'attribute float q; varying float s; void main(){ s = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; uniform float t; varying float s; void main(){ if (fract(s - t * 0.25) > 0.55) discard; gl_FragColor = vec4(c, 0.55); }' })); m.frustumCulled = false; return m; }
  // where the top of a tile is now, machines in motion included
  cima(i, o, a = 0.5, h = null, b = 0.5) { const t = this.P.tiles[i]; let x = t.x + a, y = t.y + (h ?? (t.t === 's' ? 0.5 : 1)), z = t.z + b; if (t.g === 'r') { const m = this.P.ruota, k = this.aR * PI / 2, X = x - m.x - 0.5, Z = z - m.z - 0.5, c = Math.cos(k), s = Math.sin(k); x = m.x + 0.5 + X * c - Z * s; z = m.z + 0.5 + X * s + Z * c; } if (t.g === 's') { const v = this.P.corsa.v; x += v[0] * this.sC; y += v[1] * this.sC; z += v[2] * this.sC; } return this.w(x, y, z, o); }
  // the seams that hold just now: G is the graph of the rules
  giunti(G, r) { this.gT.fill(0, 0, this.gT.length / 2); if (!G) return; const T = this.P.tiles; G.forEach((g, i) => { const t = T[i], k = t.g === 'r' ? r : 0; g.forEach((c, d) => { if (c && (c.k || (t.g || '') !== (T[c.j].g || ''))) this.gT[i * 4 + pos4(d - k)] = c.k ? 2 : 1; }); }); }
  // what the rubber has been over: er[i] seconds still to go
  gomma(er) { const o = this.gT.length / 2; for (let i = 0; i < er.length; i++) this.gT[o + i * 4] = er[i] > 0.35 ? 1 : 0; }
  anima(dt) {
    const g = this.gr, P = this.P; if (!P) return; if (g) g.rotation.y = -this.aR * PI / 2; if (this.gs) { const v = P.corsa.v; this.gs.position.set(v[0] * this.sC, v[1] * this.sC, v[2] * this.sC); } let ch = false; const k = 1 - Math.exp(-dt * 7); for (let i = 0; i < this.gd.length; i++) { const d = this.gT[i] - this.gd[i]; if (Math.abs(d) > 0.002) { this.gd[i] += d * (d < 0 ? Math.min(1, k * 2) : k); ch = true; } } if (ch) this.u.tGiunti.value.needsUpdate = true;
    this.cima(P.porta, this.port.position); this.stelle.forEach((s, i) => { const u = s.userData; this.cima(u.i, s.position); s.position.y += 1.15 + Math.sin(this.t * 2 + i * 2) * 0.12; s.rotation.y = this.t * 1.3 + i; u.k = damp(u.k, u.on ? 1 : 0, 9, dt); s.scale.setScalar(U * (u.k + Math.sin(clamp(u.k, 0, 1) * PI) * 0.4)); s.visible = u.k > 0.02; });
  }
  update(dt) { this.t += dt; this.u.uT.value = this.t; this.colori(dt); if (this.G) this.anima(dt); }
}
const pos4 = (a) => ((a % 4) + 4) % 4;
