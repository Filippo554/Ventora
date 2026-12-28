import { bakeStatic } from './bake.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { triplanarMaterial, uvMaterial } from '../engine/triplanar.js';
import { plaster, roofTiles, planks, stoneBricks, floorSlabs, runeTexture, signTexture } from '../engine/textures.js';
import { greatCanopy } from './trees.js';
import { mulberry32 } from '../engine/noise.js';
import { pitchedRoof, roundRoof, weathered, leadedGlass, posy, ivy, lanternHead, ironScroll, blockWall, column, goldenSun, gablePrism } from './craft.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { blob, gradCol, windMaterial, ni, rockGeo } from './vegetation.js';

let M = null;
export const nightGlow = []; // materials whose emissive follows night
export function mats() {
  if (M) return M;
  const pl = plaster(3), rf = roofTiles(5), rf2 = roofTiles(8, [70, 96, 140]), rf3 = roofTiles(12, [110, 120, 70]), wd = planks(4), st = stoneBricks(6, { rows: 5, cols: 3, color: [150, 144, 132] }), st2 = stoneBricks(9, { rows: 4, cols: 2, color: [140, 138, 130], moss: true }), sl = floorSlabs(2, { color: [160, 154, 140] });
  M = {
    plaster: new THREE.MeshStandardMaterial({ map: pl.map, roughness: 0.95 }),
    roof: new THREE.MeshStandardMaterial({ map: rf.map, normalMap: rf.normal, roughness: 0.8 }),
    roofBlue: new THREE.MeshStandardMaterial({ map: rf2.map, normalMap: rf2.normal, roughness: 0.8 }),
    roofMoss: new THREE.MeshStandardMaterial({ map: rf3.map, normalMap: rf3.normal, roughness: 0.85 }),
    wood: new THREE.MeshStandardMaterial({ map: wd.map, normalMap: wd.normal, roughness: 0.85 }),
    beam: new THREE.MeshStandardMaterial({ color: '#5a3c26', roughness: 0.9 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#3e2a1c', roughness: 0.9 }),
    stone: new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normal, roughness: 0.92 }),
    stoneMoss: new THREE.MeshStandardMaterial({ map: st2.map, normalMap: st2.normal, roughness: 0.95 }),
    slab: new THREE.MeshStandardMaterial({ map: sl.map, normalMap: sl.normal, roughness: 0.9 }),
    window: leadedGlass(),
    lamp: new THREE.MeshStandardMaterial({ color: '#e0cfa2', emissive: '#ffc060', emissiveIntensity: 0.2, roughness: 0.25 }),
    ashlar: new THREE.MeshStandardMaterial({ color: '#b9ae98', roughness: 0.9 }),
    iron: new THREE.MeshStandardMaterial({ color: '#2b2c31', roughness: 0.55, metalness: 0.35 }),
    wall: new THREE.MeshStandardMaterial({ map: pl.map, roughness: 0.95, vertexColors: true }),
    tiles: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }),
    metal: new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.5, metalness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d8a838', roughness: 0.35, metalness: 0.9 }),
    cloth: new THREE.MeshStandardMaterial({ color: '#c84a3a', roughness: 0.9, side: THREE.DoubleSide }),
    clothB: new THREE.MeshStandardMaterial({ color: '#3a7ac8', roughness: 0.9, side: THREE.DoubleSide }),
    rune: new THREE.MeshBasicMaterial({ map: runeTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.6, 1.6, 1.6) }),
    vine: windMaterial({ color: '#4c7a30', roughness: 0.9 }, 0.3),
    rock: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }),
  };
  // photographic materials when the texture pack is available
  const T = (key, sc, o) => triplanarMaterial(key, sc, o);
  const rep = (name, mtl) => { if (mtl) M[name] = mtl; };
  rep('plaster', T('plaster', 0.32, { color: '#eae0cc', roughness: 0.95, normalStrength: 0.6 }));
  rep('wall', T('plaster', 0.32, { color: '#efe6d3', roughness: 0.95, normalStrength: 0.8, vertexColors: true }));
  rep('tiles', T('plaster', 0.9, { color: '#ffffff', roughness: 0.82, normalStrength: 0.9, vertexColors: true, side: THREE.DoubleSide }));
  rep('stone', T('stone', 0.42, { color: '#a29e94', roughness: 0.92 }));
  rep('stoneMoss', T('dstone', 0.36, { color: '#a4a292', roughness: 0.95 }));
  rep('ashlar', T('rock', 0.42, { color: '#b9ae98', roughness: 0.9, normalStrength: 0.55 }));
  rep('slab', T('stone', 0.36, { color: '#aaa497', roughness: 0.9, normalStrength: 0.7 }));
  rep('wood', T('planks', 0.55, { color: '#8a6244', roughness: 0.85 }));
  rep('beam', T('planks', 0.7, { color: '#5a3c26', roughness: 0.9, normalStrength: 0.7 }));
  rep('darkWood', T('beam', 0.6, { color: '#44301f', roughness: 0.9 }));
  rep('roof', uvMaterial('roof', 1.3, 1.3, { color: '#a24a36', roughness: 0.8 }));
  rep('roofBlue', uvMaterial('slate', 0.8, 0.8, { color: '#4c628a', roughness: 0.75 }));
  rep('roofMoss', uvMaterial('slate', 0.8, 0.8, { color: '#6e7848', roughness: 0.85 }));
  nightGlow.push(M.window, M.lamp);
  return M;
}
const _pm = new Map(); let _sail = null;
function sailMat() { return _sail || (_sail = new THREE.MeshStandardMaterial({ color: '#efe6d2', side: THREE.DoubleSide, roughness: 1 })); }
function plainMat(color, roughness = 0.6) { const k = color + roughness; if (!_pm.has(k)) _pm.set(k, new THREE.MeshStandardMaterial({ color, roughness })); return _pm.get(k); }
// nothing made by hand has razor-sharp edges
function boxGeo(w, h, d) { const t = Math.min(w, h, d); return t < 0.07 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(0.05, t * 0.18)); }
function box(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(boxGeo(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
function cyl(rt, rb, h, mat, seg = 10, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
export { box, cyl };
function tiled(kind, geos) { const g = new THREE.Group(); for (const geo of geos) { const o = new THREE.Mesh(geo, mats().tiles); o.castShadow = o.receiveShadow = true; g.add(o); } return g; }
function uvScale(geo, sx, sy) { const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return geo; }

function roofGeo(w, d, rh, over = 0.5) {
  const W = w / 2 + over, D = d / 2 + over;
  const v = [
    // front slope (z+)
    -W, 0, D, W, 0, D, W, rh, 0, -W, 0, D, W, rh, 0, -W, rh, 0,
    // back slope (z-)
    W, 0, -D, -W, 0, -D, -W, rh, 0, W, 0, -D, -W, rh, 0, W, rh, 0,
  ];
  const sl = Math.hypot(D, rh);
  const uv = [0, 0, w / 2, 0, w / 2, sl / 2, 0, 0, w / 2, sl / 2, 0, sl / 2, 0, 0, w / 2, 0, w / 2, sl / 2, 0, 0, w / 2, sl / 2, 0, sl / 2];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function gableGeo(w, d, rh) {
  const W = w / 2, D = d / 2;
  const g = new THREE.BufferGeometry();
  const p = [W, 0, D, W, 0, -D, W, rh, 0, -W, 0, -D, -W, 0, D, -W, rh, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.6, 0, 0, 1, 0, 0.5, 0.6], 2));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- HOUSE
export function house(o, ctx) {
  const m = mats(); const g = new THREE.Group();
  const { w = 7, d = 6, h = 3.4, roof = 'roof', rh = 2.6, seed = 1 } = o;
  const r = mulberry32(seed);
  // foundation
  const base = box(w + 0.4, 0.8, d + 0.4, m.stone, 0, 0.1, 0); uvScale(base.geometry, (w + 0.4) / 3, 0.3); g.add(base);
  const walls = new THREE.Mesh(weathered(new THREE.BoxGeometry(w, h, d, 14, 9, 12), h, seed), m.wall); walls.position.y = 0.5 + h / 2; walls.castShadow = walls.receiveShadow = true; g.add(walls);
  // gables
  const gb = new THREE.Mesh(gableGeo(w, d, rh), m.wall); gb.position.y = 0.5 + h; gb.castShadow = true; g.add(gb);
  // timber beams
  const bt = 0.16;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(bt, h, bt, m.beam, sx * (w / 2), 0.5 + h / 2, sz * (d / 2)));
  for (const sz of [-1, 1]) { g.add(box(w + 0.1, bt, bt, m.beam, 0, 0.5 + h, sz * d / 2)); g.add(box(w + 0.1, bt, bt, m.beam, 0, 0.55, sz * d / 2)); g.add(box(w, bt * 0.8, bt, m.beam, 0, 0.5 + h * 0.5, sz * d / 2)); }
  for (const sx of [-1, 1]) { g.add(box(bt, bt, d + 0.1, m.beam, sx * w / 2, 0.5 + h, 0)); g.add(box(bt, bt * 0.8, d, m.beam, sx * w / 2, 0.5 + h * 0.5, 0)); }
  // diagonal braces on front
  for (const sx of [-1, 1]) { const b = box(bt, h * 0.62, bt, m.beam, sx * (w / 2 - 0.8), 0.5 + h * 0.75, d / 2 + 0.02); b.rotation.z = sx * 0.7; g.add(b); }
  // roof
  const OV = 0.55, RW = w / 2 + OV, RD = d / 2 + OV, top = 0.5 + h - 0.05;
  const lining = new THREE.Mesh(roofGeo(w, d, rh, OV - 0.02), m.darkWood); lining.position.y = top - 0.15; g.add(lining); m.darkWood.side = THREE.DoubleSide;
  const rf = tiled(roof, pitchedRoof(roof, w, d, rh, OV, seed)); rf.position.y = top; g.add(rf);
  // roof thickness: eave boards + verge boards along the gables + little brackets under the overhang
  const sa = Math.atan2(rh, RD), sl = Math.hypot(RD, rh) + 0.1;
  for (const sz of [-1, 1]) {
    g.add(box(2 * RW + 0.1, 0.14, 0.16, m.darkWood, 0, top - 0.02, sz * (RD - 0.02)));
    for (const sx of [-1, 1]) { const vb = box(0.16, 0.16, sl, m.darkWood, sx * (RW + 0.03), top + rh / 2 - 0.02, sz * RD / 2); vb.rotation.x = sz * sa; g.add(vb); }
    for (let i = 0, n = Math.max(3, Math.round(w / 1.6)); i <= n; i++) { const br = box(0.12, 0.12, OV + 0.1, m.beam, -w / 2 + (w * i) / n, top - 0.1, sz * (d / 2 + OV / 2)); g.add(br); }
  }
  // chimney with cap and soot
  const chx = (r() - 0.5) * w * 0.5;
  const ch = box(0.8, 2.2, 0.8, m.stone, chx, 0.5 + h + rh * 0.6, -d * 0.2); g.add(ch);
  const cTop = 0.5 + h + rh * 0.6 + 1.1;
  g.add(box(1.0, 0.16, 1.0, m.stone, chx, cTop, -d * 0.2));
  g.add(box(0.5, 0.05, 0.5, plainMat('#141110', 1), chx, cTop + 0.09, -d * 0.2));
  for (const sx of [-1, 1]) g.add(box(0.12, 0.3, 0.12, m.stone, chx + sx * 0.32, cTop + 0.23, -d * 0.2));
  g.add(box(1.0, 0.1, 1.0, m.stone, chx, cTop + 0.42, -d * 0.2));
  g.userData.chimney = new THREE.Vector3(chx, cTop + 0.5, -d * 0.2);
  // dormer on wide houses
  if (w >= 7.5) {
    const dz = RD * 0.42, dy = top + rh * (1 - 0.42) - 0.15, dg = new THREE.Group();
    dg.add(box(1.5, 1.5, 1.4, m.wall, 0, 0.3, -0.2));
    const dr = tiled(roof, pitchedRoof(roof, 1.4, 1.5, 0.7, 0.18, seed + 3)); dr.rotation.y = Math.PI / 2; dr.position.set(0, 1.05, -0.2); dg.add(dr);
    const dgb = new THREE.Mesh(gableGeo(1.4, 1.5, 0.7), m.wall); dgb.rotation.y = Math.PI / 2; dgb.position.set(0, 1.05, -0.2); dg.add(dgb);
    dg.add(box(0.7, 0.6, 0.06, m.window, 0, 0.5, 0.52));
    dg.add(box(0.86, 0.1, 0.1, m.beam, 0, 0.84, 0.54)); dg.add(box(0.86, 0.1, 0.12, m.beam, 0, 0.16, 0.54));
    dg.add(box(0.06, 0.6, 0.08, m.beam, 0, 0.5, 0.55));
    dg.position.set((r() - 0.5) * w * 0.3, dy, dz); g.add(dg);
  }
  // door with frame, planks and a little lantern
  const door = box(1.3, 2.2, 0.12, m.wood, 0, 0.5 + 1.1, d / 2 + 0.06); g.add(door);
  for (const sx of [-1, 1]) g.add(box(0.18, 2.35, 0.2, m.beam, sx * 0.74, 0.5 + 1.17, d / 2 + 0.08));
  g.add(box(1.7, 0.2, 0.24, m.beam, 0, 0.5 + 2.3, d / 2 + 0.1));
  for (const yy of [0.5, 1.7]) g.add(box(1.2, 0.1, 0.05, m.metal, 0, 0.5 + yy, d / 2 + 0.14));
  g.add(box(0.12, 0.12, 0.1, m.gold, 0.4, 0.5 + 1.1, d / 2 + 0.16));
  { const lx = r() < 0.5 ? -1.15 : 1.15; const sc = ironScroll(m, 0.42, 0.8); sc.rotation.y = -Math.PI / 2; sc.position.set(lx, 0.5 + 2.3, d / 2); g.add(sc); const lh = lanternHead(m, 0.72); lh.position.set(lx, 0.5 + 2.32, d / 2 + 0.38); g.add(lh); }
  // step
  g.add(box(1.8, 0.3, 0.8, m.stone, 0, 0.2, d / 2 + 0.6));
  g.add(box(1.4, 0.18, 0.5, m.stone, 0, 0.42, d / 2 + 0.4));
  // back wall braces + beams for the gable ends
  for (const sx of [-1, 1]) { const b = box(bt, h * 0.62, bt, m.beam, sx * (w / 2 - 0.8), 0.5 + h * 0.75, -d / 2 - 0.02); b.rotation.z = -sx * 0.7; g.add(b); }
  for (const sx of [-1, 1]) { g.add(box(bt, rh * 0.9, bt, m.beam, sx * (w / 2 + 0.02), 0.5 + h + rh * 0.45, 0)); }
  // windows with sills, shutters and flower boxes
  const shut = plainMat(['#3f6e4a', '#3c5c86', '#8a3b2e', '#6a5a3a'][seed % 4], 0.85);
  const wins = [];
  for (const sx of [-1, 1]) wins.push([sx * w * 0.3, d / 2 + 0.05, 0, true]);
  for (const sx of [-1, 1]) wins.push([sx * w * 0.28, -d / 2 - 0.05, Math.PI, r() < 0.5]);
  wins.push([w / 2 + 0.05, 0, Math.PI / 2, true], [-w / 2 - 0.05, 0, -Math.PI / 2, false]);
  for (const [wx, wz, ry, flowers] of wins) {
    const wg = new THREE.Group();
    wg.add(box(1.0, 1.0, 0.08, m.window, 0, 0, 0));
    wg.add(box(1.2, 0.12, 0.14, m.beam, 0, 0.56, 0)); wg.add(box(1.3, 0.1, 0.24, m.stone, 0, -0.56, 0.06));
    wg.add(box(0.12, 1.1, 0.14, m.beam, -0.56, 0, 0)); wg.add(box(0.12, 1.1, 0.14, m.beam, 0.56, 0, 0));
    wg.add(box(0.06, 1.0, 0.12, m.beam, 0, 0, 0.02)); wg.add(box(1.0, 0.06, 0.12, m.beam, 0, 0, 0.02));
    // open shutters with planks
    for (const sx of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sx * 0.62, 0, 0.08);
      const pnl = box(0.5, 1.05, 0.05, shut, sx * 0.25, 0, 0); sh.add(pnl);
      for (const yy of [-0.3, 0.3]) sh.add(box(0.48, 0.07, 0.03, m.darkWood, sx * 0.25, yy, 0.04));
      const dg2 = box(0.05, 0.7, 0.03, m.darkWood, sx * 0.25, 0, 0.04); dg2.rotation.z = sx * 0.6; sh.add(dg2);
      sh.rotation.y = sx * 0.35; wg.add(sh);
    }
    if (flowers) {
      const fb = box(1.2, 0.25, 0.3, m.wood, 0, -0.76, 0.2); wg.add(fb);
      const ps = posy(1.16, ['#e23a4e', '#ff8fb0', '#f6f2ff', '#a45fe0', '#ffb637'][(seed + wins.indexOf(wins.find((q) => q[0] === wx && q[1] === wz))) % 5], seed + wx * 3); ps.position.set(0, -0.66, 0.2); wg.add(ps);
      for (let i = 0; i < 3; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 5, 4), plainMat('#3f7a2c', 0.9)); lf.scale.set(1.4, 0.6, 1); lf.position.set(-0.4 + i * 0.4, -0.62, 0.22); wg.add(lf); }
    }
    wg.position.set(wx, 0.5 + h * 0.55, wz); wg.rotation.y = ry;
    g.add(wg);
  }
  // ivy has claimed one end of the house and creeps round the corner
  { const e = seed % 2 ? 1 : -1, reach = 0.55 + r() * 0.35, wob = r() * 6, edge = (x, y) => Math.min(1, Math.max(0, (reach + Math.sin(y * 7 + wob) * 0.12 - x) * 3.2)) * Math.min(1, Math.max(0, (1.08 - y + Math.sin(x * 9 + wob) * 0.14) * 3.5));
    g.add(ivy((u, v) => [new THREE.Vector3(e * (w / 2 + 0.03), 0.3 + v * (h + 0.9), (u - 0.5) * d), new THREE.Vector3(e, 0, 0)], (u, v) => (v > 0.85 && Math.abs(u - 0.5) > 0.42 ? 0 : edge(u, v) * (Math.abs(u - 0.5) < 0.13 && v > 0.27 && v < 0.62 ? 0 : 1)), d * (h + 0.9), seed));
    g.add(ivy((u, v) => [new THREE.Vector3(e * (w / 2 - u * 1.5), 0.3 + v * h, -d / 2 - 0.03), new THREE.Vector3(0, 0, -1)], (u, v) => edge(u * 1.1, v), 1.5 * h, seed + 5)); }
  g.position.set(o.x, o.y, o.z); g.rotation.y = o.rot || 0;
  if (ctx) {
    ctx.collision.addBox(o.x, o.z, w / 2 + 0.25, d / 2 + 0.25, o.rot || 0, o.y - 1, o.y + h + rh, { cam: true });
  }
  bakeStatic(g, []);
  return g;
}

// ---------------------------------------------------------------- PROPS
export function well(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 1, 14, 1, true), m.stone); ring.position.y = 0.5; ring.castShadow = true; ring.material.side = THREE.DoubleSide; g.add(ring);
  const top = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.14, 6, 16), m.stone); top.rotation.x = Math.PI / 2; top.position.y = 1; g.add(top);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.25, 16), new THREE.MeshStandardMaterial({ color: '#1a3a50', roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; g.add(water);
  for (const s of [-1, 1]) g.add(box(0.18, 2.4, 0.18, m.beam, s * 1.25, 1.6, 0));
  const rf = tiled('roof', pitchedRoof('roof', 1.6, 2.4, 0.9, 0.3, 21)); rf.rotation.y = Math.PI / 2; rf.position.y = 2.8; g.add(rf);
  const axle = cyl(0.08, 0.08, 2.6, m.darkWood, 6, 0, 2.3, 0); axle.rotation.z = Math.PI / 2; g.add(axle);
  g.add(cyl(0.18, 0.15, 0.3, m.wood, 8, 0, 1.6, 0));
  g.position.set(x, y, z);
  ctx.collision.addCircle(x, z, 1.5, y - 1, y + 3, { cam: false });
  bakeStatic(g, []);
  return g;
}
export function fence(ax, az, bx, bz, ground, ctx) {
  const m = mats(); const g = new THREE.Group();
  const len = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.round(len / 2));
  const ang = Math.atan2(bz - az, bx - ax);
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * (i / n), z = az + (bz - az) * (i / n); const y = ground(x, z);
    const p = box(0.16, 1.1, 0.16, m.beam, x, y + 0.5, z); g.add(p);
    if (i < n) {
      const x2 = ax + (bx - ax) * ((i + 1) / n), z2 = az + (bz - az) * ((i + 1) / n); const y2 = ground(x2, z2);
      for (const hy of [0.45, 0.85]) {
        const r = box(len / n + 0.1, 0.1, 0.07, m.wood, (x + x2) / 2, (y + y2) / 2 + hy, (z + z2) / 2);
        r.rotation.y = -ang; r.rotation.z = Math.atan2(y2 - y, len / n); g.add(r);
      }
    }
  }
  if (ctx) ctx.collision.addBox((ax + bx) / 2, (az + bz) / 2, len / 2, 0.15, -ang, -100, 100, { cam: false });
  bakeStatic(g, []);
  return g;
}
// a round straw bale lying on its side, tied with two cords
export function strawBale(x, y, z, rot, ctx) {
  const g = new THREE.Group();
  const straw = new THREE.MeshStandardMaterial({ map: strawTexture(), roughness: 1 }), cord = new THREE.MeshStandardMaterial({ color: '#6a4a2a', roughness: 1 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 20, 1), straw); b.rotation.z = Math.PI / 2; b.position.y = 0.58; b.castShadow = b.receiveShadow = true; g.add(b);
  for (const s of [-0.3, 0.3]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.625, 0.022, 5, 24), cord); c.rotation.y = Math.PI / 2; c.position.set(s, 0.58, 0); g.add(c); }
  g.position.set(x, y - 0.04, z); g.rotation.y = rot;
  if (ctx) ctx.collision.addBox(x, z, 0.58, 0.6, rot, y - 1, y + 1.15, { top: true });
  return g;
}
let strawTex = null;
function strawTexture() {
  if (strawTex) return strawTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b8944e'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = Math.random(), px = Math.random() * 256, py = Math.random() * 256, a = (Math.random() - 0.5) * 0.7, l = 10 + Math.random() * 26;
    x.strokeStyle = v < 0.35 ? 'rgba(96,66,26,.5)' : v < 0.7 ? 'rgba(214,178,98,.6)' : 'rgba(244,216,140,.55)'; x.lineWidth = 0.8 + Math.random() * 1.3;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  strawTex = new THREE.CanvasTexture(c); strawTex.colorSpace = THREE.SRGBColorSpace; strawTex.wrapS = strawTex.wrapT = THREE.RepeatWrapping; strawTex.repeat.set(2, 1); return strawTex;
}
export function lantern(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  g.add(cyl(0.2, 0.26, 0.3, m.stone, 8, 0, 0.08, 0)); g.add(cyl(0.065, 0.095, 2.7, m.darkWood, 8, 0, 1.4, 0));
  for (const yy of [0.3, 2.2, 2.72]) g.add(cyl(0.1, 0.1, 0.07, m.iron, 8, 0, yy, 0));
  { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), m.iron); tip.position.y = 2.86; g.add(tip); }
  const arm = ironScroll(m, 0.58, 1.1); arm.position.y = 2.6; g.add(arm); const head = lanternHead(m, 1.05); head.position.set(0.55, 2.66, 0); g.add(head);
  g.position.set(x, y, z);
  g.userData.light = new THREE.Vector3(x + 0.55, y + 2.2, z);
  if (ctx) ctx.collision.addCircle(x, z, 0.2, y - 1, y + 3);
  bakeStatic(g, []);
  return g;
}
export function signpost(x, y, z, rot, lines, ctx) {
  const m = mats(); const g = new THREE.Group();
  g.add(box(0.14, 1.4, 0.14, m.darkWood, 0, 0.7, 0));
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.08), [m.wood, m.wood, m.wood, m.wood, new THREE.MeshStandardMaterial({ map: signTexture(lines) }), m.wood]);
  board.position.set(0, 1.35, 0.1); board.castShadow = true; g.add(board); // nailed to the front of the post
  g.position.set(x, y, z); g.rotation.y = rot;
  if (ctx) ctx.collision.addCircle(x, z, 0.35, y - 1, y + 2);
  return g;
}
export function barrel(x, y, z, ctx) {
  const m = mats(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 12), m.wood);
  const p = b.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { const yy = p.getY(i); const k = 1 + 0.12 * Math.cos(yy * Math.PI); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } b.geometry.computeVertexNormals();
  b.position.set(x, y + 0.5, z); b.castShadow = b.receiveShadow = true;
  const g = new THREE.Group(); g.add(b);
  for (const hy of [0.2, 0.8]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.03, 4, 16), m.metal); t.rotation.x = Math.PI / 2; t.position.set(x, y + hy, z); g.add(t); }
  if (ctx) ctx.collision.addCircle(x, z, 0.5, y - 1, y + 1);
  return g;
}
export function crate(x, y, z, s, rot, ctx) {
  const m = mats(); const b = box(s, s, s, m.wood, x, y + s / 2, z); b.rotation.y = rot;
  if (ctx) ctx.collision.addBox(x, z, s / 2, s / 2, rot, y - 1, y + s, { top: true });
  return b;
}
export function stall(x, y, z, rot, ctx, cloth = 'cloth') {
  const m = mats(); const g = new THREE.Group();
  g.add(box(3, 1, 1.4, m.wood, 0, 0.5, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.12, 2.6, 0.12, m.beam, sx * 1.4, 1.3, sz * 0.65));
  const c = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9, 8, 1), m[cloth]);
  const p = c.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3) * 0.06);
  c.geometry.computeVertexNormals();
  c.rotation.x = -Math.PI / 2 + 0.3; c.position.set(0, 2.6, 0); c.castShadow = true; g.add(c);
  // produce
  const cols = ['#e84a3a', '#f0b030', '#7ac040', '#a050c0'];
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), plainMat(cols[i % 4], 0.6)); f.position.set(-1.1 + (i % 9) * 0.27, 1.12, ((i * 7) % 3 - 1) * 0.2); g.add(f); }
  g.position.set(x, y, z); g.rotation.y = rot;
  if (ctx) ctx.collision.addBox(x, z, 1.6, 0.75, rot, y - 1, y + 1.2);
  bakeStatic(g, []);
  return g;
}
export function dummy(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  g.add(box(0.15, 1.8, 0.15, m.beam, 0, 0.9, 0));
  const body = cyl(0.32, 0.28, 0.9, new THREE.MeshStandardMaterial({ color: '#c8a870', roughness: 1 }), 8, 0, 1.3, 0); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), body.material); head.position.y = 2.0; head.castShadow = true; g.add(head);
  const arm = box(1.4, 0.12, 0.12, m.beam, 0, 1.55, 0); g.add(arm);
  g.position.set(x, y, z);
  if (ctx) ctx.collision.addCircle(x, z, 0.4, y - 1, y + 2);
  return g;
}

// ---------------------------------------------------------------- WINDMILL
export function windmill(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.8, 8, 12), m.stone); uvScale(tower.geometry, 4, 2.5); tower.position.y = 4; tower.castShadow = tower.receiveShadow = true; g.add(tower);
  const cap = tiled('roof', [roundRoof('roof', 2.7, 2.7, 31)]); cap.position.y = 7.95; g.add(cap); g.add(cyl(2.3, 2.62, 0.2, m.darkWood, 20, 0, 7.98, 0));
  g.add(box(1.2, 2, 0.1, m.wood, 0, 1, 2.62));
  const hub = new THREE.Group(); hub.position.set(0, 7.6, 2.6);
  hub.add(cyl(0.3, 0.3, 0.6, m.darkWood, 8, 0, 0, 0)).children[0].rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group(); arm.rotation.z = (i / 4) * Math.PI * 2;
    arm.add(box(0.18, 6, 0.12, m.darkWood, 0, 3, 0.2));
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.6), sailMat());
    sail.position.set(0.8, 3.6, 0.25); sail.castShadow = true; arm.add(sail);
    hub.add(arm);
  }
  g.add(hub); g.userData.hub = hub;
  g.position.set(x, y, z);
  ctx.collision.addCircle(x, z, 2.8, y - 1, y + 10, { cam: true });
  bakeStatic(g, [hub]);
  return g;
}

// ---------------------------------------------------------------- BRIDGE
export function bridge(x, y, z, len, width, rot, ctx) {
  const m = mats(); const g = new THREE.Group();
  const n = Math.ceil(len / 0.5);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5; const arch = (1 - (t * 2) ** 2) * 0.9;
    const p = box(width, 0.14, 0.46, m.wood, 0, arch, t * len); p.rotation.x = -Math.atan(-8 * t * 0.9 / len); p.material = m.wood; g.add(p);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 6; i++) { const t = i / 6 - 0.5; const arch = (1 - (t * 2) ** 2) * 0.9; g.add(box(0.16, 1.2, 0.16, m.beam, s * width / 2, arch + 0.5, t * len)); }
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 - 0.5; pts.push(new THREE.Vector3(s * width / 2, (1 - (t * 2) ** 2) * 0.9 + 1.05, t * len)); }
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 5), m.beam); rail.castShadow = true; g.add(rail);
    // posts in water
    for (const t of [-0.25, 0.25]) g.add(box(0.3, 3.5, 0.3, m.darkWood, s * width / 2, -1.2, t * len));
  }
  g.position.set(x, y, z); g.rotation.y = rot;
  // walkable: series of platform boxes following the arch
  const segs = 10;
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs - 0.5; const arch = (1 - (t * 2) ** 2) * 0.9;
    const lz = t * len; const wx = x + lz * Math.sin(rot), wz = z + lz * Math.cos(rot);
    ctx.collision.addBox(wx, wz, width / 2, len / segs / 2 + 0.05, rot, y - 3, y + arch + 0.07, { top: true, surf: 'wood' });
  }
  for (const s of [-1, 1]) {
    const lx = s * (width / 2 + 0.1);
    ctx.collision.addBox(x + lx * Math.cos(rot), z - lx * Math.sin(rot), 0.12, len / 2, rot, y - 3, y + 3);
  }
  bakeStatic(g, []);
  return g;
}

// fishing pier running along +x from x0 to x1 at z, deck top at y
export function pier(x0, x1, z, y, width, ctx) {
  const m = mats(); const g = new THREE.Group(); const len = x1 - x0;
  const n = Math.round(len / 0.42), pw = len / n;
  for (let i = 0; i < n; i++) {
    const p = box(pw - 0.05, 0.09, width + (Math.sin(i * 7.3) * 0.08), i % 5 === 3 ? m.darkWood : m.wood, x0 + (i + 0.5) * pw, y - 0.045 + Math.sin(i * 3.1) * 0.012, Math.sin(i * 5.7) * 0.04);
    p.rotation.y = Math.sin(i * 2.3) * 0.015; g.add(p);
  }
  for (const s of [-1, 1]) g.add(box(len, 0.16, 0.14, m.darkWood, x0 + len / 2, y - 0.17, s * (width / 2 - 0.18)));
  const posts = Math.floor(len / 3);
  for (let i = 0; i <= posts; i++) {
    const px = x0 + 0.3 + i * (len - 0.6) / posts, tall = i === posts || i === 0;
    for (const s of [-1, 1]) g.add(box(0.22, 3.8 + (tall ? 0.6 : 0), 0.22, m.darkWood, px, y - 1.9 + (tall ? 0.3 : 0) + 0.1, s * (width / 2 + 0.05)));
  }
  // rope between the end posts and a small bait crate
  for (const s of [-1, 1]) { const r = box(0.04, 0.04, width + 0.1, m.rope || m.wood, x1 - 0.3, y + 0.45, 0); r.rotation.x = 0; if (s > 0) g.add(r); }
  g.add(box(0.5, 0.36, 0.42, m.wood, x1 - 1.4, y + 0.18, width / 2 - 0.45));
  g.add(box(0.36, 0.22, 0.3, m.darkWood, x1 - 2.05, y + 0.11, width / 2 - 0.4));
  g.position.z = z;
  if (ctx) {
    ctx.collision.addBox(x0 + len / 2, z, len / 2, width / 2, 0, y - 4, y, { top: true, surf: 'wood' });
    // keep people on the planks: low invisible rails on the sides and at the far end
    for (const s of [-1, 1]) ctx.collision.addBox(x0 + 2 + (len - 2) / 2, z + s * (width / 2 + 0.12), (len - 2) / 2, 0.12, 0, y - 3, y + 2);
    ctx.collision.addBox(x1 + 0.15, z, 0.15, width / 2, 0, y - 3, y + 2);
  }
  bakeStatic(g, []);
  return g;
}

// ---------------------------------------------------------------- RUINS / STATUES
export function pillar(x, y, z, h, broken, seed, ctx) {
  const m = mats(); const g = new THREE.Group();
  g.add(box(1.6, 0.5, 1.6, m.stoneMoss, 0, 0.25, 0));
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, h, 12, 1), m.stoneMoss); uvScale(c.geometry, 2, h / 3); c.position.y = 0.5 + h / 2; c.castShadow = c.receiveShadow = true; g.add(c);
  if (!broken) { g.add(box(1.5, 0.4, 1.5, m.stoneMoss, 0, 0.7 + h, 0)); }
  else { const r = mulberry32(seed); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 12), m.stoneMoss); cap.position.set(1.2 + r(), 0.3, 0.6); cap.rotation.z = Math.PI / 2; cap.rotation.y = r() * 3; cap.castShadow = true; g.add(cap); }
  // ivy
  g.add(ivy((u, v) => { const a = u * Math.PI * 2; return [new THREE.Vector3(Math.sin(a) * 0.62, 0.3 + v * h, Math.cos(a) * 0.62), new THREE.Vector3(Math.sin(a), 0, Math.cos(a))]; }, (u, v) => { const q = (u + v * 0.55 + seed * 0.37) % 1; return Math.max(0, 1 - Math.abs(q - 0.4) * 4.2) * (1.1 - v * 0.75) + Math.max(0, 0.5 - v * 5); }, 3.9 * h, seed + 9, 0.42));
  g.position.set(x, y, z);
  if (ctx) ctx.collision.addCircle(x, z, 0.75, y - 1, y + h + 1, { cam: true });
  bakeStatic(g, []);
  return g;
}
export function tablet(x, y, z, rot, ctx) {
  const m = mats(); const g = new THREE.Group();
  g.add(box(2.6, 0.4, 1.4, m.stone, 0, 0.2, 0));
  const t = box(2, 2.6, 0.5, m.stoneMoss, 0, 1.7, 0); g.add(t);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshStandardMaterial({ color: '#f0c050', emissive: '#ffb030', emissiveIntensity: 0.6 })); sun.position.set(0, 2.1, 0.26); g.add(sun);
  for (let i = 0; i < 8; i++) { const ray = box(0.08, 0.32, 0.02, sun.material, Math.cos(i * Math.PI / 4) * 0.72, 2.1 + Math.sin(i * Math.PI / 4) * 0.72, 0.26); ray.rotation.z = i * Math.PI / 4 - Math.PI / 2; g.add(ray); }
  // note glyphs
  for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), plainMat('#202020', 0.8)); n.position.set(-0.7 + i * 0.28, 1.0 + [4, 3, 2, 0, 1, 2][i] * 0.08, 0.26); g.add(n); }
  g.position.set(x, y, z); g.rotation.y = rot;
  if (ctx) ctx.collision.addBox(x, z, 1.3, 0.7, rot, y - 1, y + 3, { cam: true });
  bakeStatic(g, []);
  return g;
}

// ---------------------------------------------------------------- GREAT TREE
export function greatTree(x, y, z, ctx) {
  const g = new THREE.Group();
  const trunkMat = triplanarMaterial('bark', 0.32, { vertexColors: true, color: '#ffffff', roughness: 0.95, normalStrength: 1.3 }) || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  // trunk as twisted lathe
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(3.2 * (1 - t * 0.6) + Math.max(0, 0.25 - t) * 8, t * 14)); }
  const tg = new THREE.LatheGeometry(pts, 20);
  const p = tg.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const yy = p.getY(i); const a = Math.atan2(p.getZ(i), p.getX(i)); const r = Math.hypot(p.getX(i), p.getZ(i)) * (1 + Math.sin(a * 5 + yy * 0.4) * 0.12); const tw = yy * 0.05; p.setX(i, Math.cos(a + tw) * r); p.setZ(i, Math.sin(a + tw) * r); }
  tg.computeVertexNormals(); gradCol(tg, '#4a3628', '#7a5a40', 0, 14, 0.2, 3);
  const trunk = new THREE.Mesh(tg, trunkMat); trunk.castShadow = trunk.receiveShadow = true; g.add(trunk);
  // roots
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 2.5, 2.5, Math.sin(a) * 2.5), new THREE.Vector3(Math.cos(a) * 5, 0.8, Math.sin(a) * 5), new THREE.Vector3(Math.cos(a + 0.2) * 8, -0.4, Math.sin(a + 0.2) * 8)]);
    const rg = new THREE.TubeGeometry(curve, 10, 0.7, 6); gradCol(rg, '#4a3628', '#5e4532', -1, 3, 0.2, i);
    const root = new THREE.Mesh(rg, trunkMat); root.castShadow = true; g.add(root);
  }
  // branches
  const branches = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const end = new THREE.Vector3(Math.cos(a) * 9, 18 + (i % 2) * 2, Math.sin(a) * 9);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 12, 0), new THREE.Vector3(Math.cos(a) * 4, 15, Math.sin(a) * 4), end]);
    const bg = new THREE.TubeGeometry(curve, 10, 0.55, 6); gradCol(bg, '#5e4532', '#7a5a40', 12, 20, 0.2, i);
    const b = new THREE.Mesh(bg, trunkMat); b.castShadow = true; g.add(b); branches.push(end);
  }
  // canopy (withered vs blooming) made of leaf cards
  const cn = greatCanopy(branches);
  g.add(cn.withered, cn.bloom);
  g.userData.canopy = cn.withered;
  g.userData.bloom = () => { cn.withered.visible = false; cn.bloom.visible = true; g.userData.bloomed = true; };
  g.userData.unbloom = () => { cn.withered.visible = true; cn.bloom.visible = false; g.userData.bloomed = false; };
  g.position.set(x, y, z);
  if (ctx) {
    ctx.collision.addCircle(x, z, 3.6, y - 2, y + 14, { cam: true });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; ctx.collision.addCircle(x + Math.cos(a) * 5.2, z + Math.sin(a) * 5.2, 0.9, y - 2, y + 2); }
  }
  return g;
}

// ---------------------------------------------------------------- TEMPLE EXTERIOR
// twisting thorn vines (one merged mesh): spirals up the pillars, arcs over the door and across the facade
function templeBrambles() {
  const rnd = mulberry32(77); const sets = { door: [], rest: [] }; let geos = sets.rest;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const vine = (pts, r) => {
    const curve = new THREE.CatmullRomCurve3(pts); const n = Math.max(12, Math.round(curve.getLength() * 5));
    geos.push(new THREE.TubeGeometry(curve, n, r, 5, false));
    const k = Math.round(curve.getLength() * 2.2);
    for (let i = 1; i < k; i++) { // thorns
      const t = i / k, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
      const side = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(tg).normalize();
      const th = new THREE.ConeGeometry(r * 0.7, r * 3.2, 4); th.translate(0, r * 1.6, 0);
      th.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), side.clone().addScaledVector(tg, -0.4).normalize()));
      th.translate(p.x + side.x * r * 0.8, p.y + side.y * r * 0.8, p.z + side.z * r * 0.8); geos.push(th);
    }
  };
  // spirals around the four front pillars
  for (const sx of [-7, -4, 4, 7]) for (let w = 0; w < 2; w++) {
    const pts = []; const a0 = rnd() * 6.28, turns = 1.6 + rnd() * 0.8, top = 7.5 + rnd() * 2.5;
    for (let i = 0; i <= 14; i++) { const t = i / 14, a = a0 + t * turns * 6.28 * (w ? -1 : 1), r = 0.86 + Math.sin(t * 9) * 0.05; pts.push(V(sx + Math.cos(a) * r, 2.5 + t * (top - 2.5), -0.8 + Math.sin(a) * r)); }
    vine(pts, 0.075 + rnd() * 0.03);
  }
  // heavy arcs across the sealed door (they draw back when the seal opens)
  geos = sets.door;
  for (let i = 0; i < 5; i++) {
    const y0 = 2.6 + rnd() * 0.4, sx = -5 + rnd() * 2, ex = 3 + rnd() * 2, peak = 5 + i * 0.8 + rnd();
    vine([V(sx, y0, -1.1), V(sx * 0.5, peak - 1, -1.0 + rnd() * 0.3), V(0, peak, -0.95), V(ex * 0.5, peak - 1.2, -1.0), V(ex, y0 + rnd(), -1.1)], 0.1 + rnd() * 0.05);
  }
  geos = sets.rest;
  // creepers over the facade and along the platform lip
  for (let i = 0; i < 7; i++) {
    const x0 = -9 + rnd() * 18, pts = [V(x0, 2.2, -1.9 - rnd() * 0.2)];
    for (let k = 1; k <= 5; k++) pts.push(V(x0 + (rnd() - 0.5) * 3, 2.2 + k * (1.3 + rnd() * 0.6), -1.95 - rnd() * 0.15));
    vine(pts, 0.06 + rnd() * 0.03);
  }
  for (const s of [-1, 1]) vine([V(s * 11.8, 0.3, 1.8), V(s * 10, 2.15, 1.9), V(s * 7, 2.25, 1.95), V(s * 4.5, 2.2, 1.9), V(s * 3.2, 1.2, 2.4)], 0.09);
  const mat = new THREE.MeshStandardMaterial({ color: '#3b2622', roughness: 0.85, emissive: '#1c0814', emissiveIntensity: 0.6 });
  const grp = new THREE.Group();
  for (const k of ['rest', 'door']) {
    const geo = mergeGeometries(sets[k].map((gg) => { gg.deleteAttribute('uv'); return gg.index ? gg.toNonIndexed() : gg; }), false);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; grp.add(mesh); grp.userData[k] = mesh;
  }
  // the door arcs are pivoted at the doorway so they can shrink into its sides
  const d = grp.userData.door; d.geometry.translate(0, -2.6, 1.0); d.position.set(0, 2.6, -1.0);
  return grp;
}

export function templeExterior(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  // stairs (facing +z)
  for (let i = 0; i < 6; i++) { const W = 12 - i * 0.6, k = 4 + (i % 2); for (let q = 0; q < k; q++) g.add(box(W / k - 0.02, 0.35, 1.24, m.ashlar, -W / 2 + ((q + 0.5) * W) / k, 0.17 + i * 0.35, 7 - i * 1.1)); }
  // platform
  g.add(box(23.8, 2.0, 15.8, m.ashlar, 0, 1.0, -6)); g.add(box(24.4, 0.3, 16.4, m.ashlar, 0, 1.97, -6)); g.add(box(24.6, 0.4, 16.6, m.ashlar, 0, 0.18, -6));
  const blocks = (list, x, y, z, ry = 0) => { for (const geo of list) { const o = new THREE.Mesh(geo, m.ashlar); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); } };
  for (const s of [-1, 1]) blocks(blockWall(5.8, 1.5, 70 + s, 1.3, 0.75, null, boxGeo), s * 9.1, 0.36, 2.02);
  // main hall
  g.add(box(17.5, 10, 11.5, m.ashlar, 0, 7, -8));
  blocks(blockWall(18, 9.9, 81, 1.6, 0.9, [2.9, 6.8], boxGeo), 0, 2.1, -1.98); for (const s of [-1, 1]) blocks(blockWall(12, 9.9, 82 + s, 1.6, 0.9, null, boxGeo), s * 9, 2.1, -8, (s * Math.PI) / 2);
  // stepped roof
  g.add(box(19.6, 0.35, 15.2, m.ashlar, 0, 12.0, -7.2)); g.add(box(20.2, 0.3, 15.8, m.ashlar, 0, 12.34, -7.2));
  { const body = new THREE.Mesh(gablePrism(19, 4.3, 14.4), m.ashlar); body.position.set(0, 12.45, -7.4); body.castShadow = body.receiveShadow = true; g.add(body);
    const rf = tiled('roofBlue', pitchedRoof('roofBlue', 14.6, 19, 4.5, 0.55, 93)); rf.rotation.y = Math.PI / 2; rf.position.set(0, 12.5, -7.4); g.add(rf);
    const ang = Math.atan2(4.5, 10.05), len = Math.hypot(4.5, 10.05); for (const s of [-1, 1]) for (const zz of [0.55, -15.35]) { const c = box(len + 0.2, 0.42, 0.5, m.ashlar, s * 5.03, 14.72, zz); c.rotation.z = -s * ang; g.add(c); }
    // the Keeper's sun in the pediment, notes of the song on either side
    const sun = new THREE.Group(); for (const geo of goldenSun(1.45)) { const o = new THREE.Mesh(geo, m.gold); o.castShadow = true; sun.add(o); } sun.position.set(0, 14.0, -0.2); g.add(sun);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const o = cyl(0.2 - i * 0.03, 0.2 - i * 0.03, 0.12, m.gold, 16, s * (2.9 + i * 1.35), 13.25 + (i === 1 ? 0.35 : 0) - i * 0.08, -0.16); o.rotation.x = Math.PI / 2; g.add(o); }
    for (const [ax, ay] of [[0, 17.25], [-9.9, 12.75], [9.9, 12.75]]) { g.add(box(0.9, 0.5, 0.9, m.ashlar, ax, ay, 0.3)); const o = new THREE.Mesh(new THREE.SphereGeometry(ax ? 0.34 : 0.5, 20, 14), m.gold); o.position.set(ax, ay + (ax ? 0.52 : 0.66), 0.3); o.castShadow = true; g.add(o); } }
  // front pillars
  for (const sx of [-7, -4, 4, 7]) { for (const geo of column(0.78, 7.55)) { const c = new THREE.Mesh(geo, m.ashlar); c.position.set(sx, 2.35, -0.8); c.castShadow = c.receiveShadow = true; g.add(c); } g.add(box(2.2, 0.36, 2.2, m.ashlar, sx, 10.6, -0.8)); g.add(box(2.3, 0.3, 2.3, m.ashlar, sx, 2.25, -0.8)); }
  g.add(box(18.6, 0.55, 2.7, m.ashlar, 0, 11.02, -0.8)); g.add(box(18.4, 0.6, 2.5, m.ashlar, 0, 11.56, -0.8)); for (let i = 0; i < 19; i++) g.add(box(0.5, 0.44, 0.14, m.ashlar, -8.8 + i * 0.978, 11.56, 0.48));
  // doorway frame (dark opening)
  const dark = box(5, 6.4, 0.3, new THREE.MeshBasicMaterial({ color: '#050608' }), 0, 5.3, -1.9); g.add(dark);
  g.add(box(6.8, 0.8, 1.1, m.ashlar, 0, 8.8, -1.8)); g.add(box(7.3, 0.28, 1.4, m.ashlar, 0, 9.32, -1.8)); for (const s of [-1, 1]) g.add(box(0.8, 6.6, 1, m.ashlar, s * 2.9, 5.4, -1.8));
  // seal door (removable)
  const seal = new THREE.Group();
  const slab = box(5, 6.4, 0.5, m.ashlar, 0, 0, 0); seal.add(slab);
  const rune = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), m.rune); rune.position.z = 0.27; seal.add(rune);
  seal.position.set(0, 5.3, -1.6); g.add(seal);
  g.userData.seal = seal; g.userData.rune = rune;
  // vines
  for (const sx of [-1, 1]) g.add(ivy((u, v) => [new THREE.Vector3(sx * (3.4 + u * 5.6), 2.1 + v * 9.6, -1.97), new THREE.Vector3(0, 0, 1)], (u, v) => Math.min(1, Math.max(0, (u - 0.12 + Math.sin(v * 8 + sx) * 0.16) * 1.7)) * Math.max(0.12, Math.abs(Math.sin(u * 5 + v * 3 + sx))), 54, 60 + sx, 0.75, 4));
  g.add(ivy((u, v) => [new THREE.Vector3(-9 + u * 18, 11.9 - v * 2.4, 0.6), new THREE.Vector3(0, 0, 1)], (u, v) => Math.max(0, Math.sin(u * 17) * 0.6 + 0.35 - v * (0.8 + Math.sin(u * 31) * 0.5)), 43, 66, 0.6, 5));
  // thorny brambles choking the temple until its Keeper is freed
  bakeStatic(g, [seal, dark]);
  const thorns = templeBrambles(); g.add(thorns); g.userData.brambles = thorns;
  // braziers
  for (const s of [-1, 1]) { const br = cyl(0.6, 0.3, 0.7, m.metal, 10, s * 5, 2.45, 3); g.add(br); g.add(box(0.3, 0.3, 0.3, m.stone, s * 5, 2.05, 3)); }
  g.userData.braziers = [new THREE.Vector3(x - 5, y + 3, z + 3), new THREE.Vector3(x + 5, y + 3, z + 3)];
  g.position.set(x, y, z);
  if (ctx) {
    const c = ctx.collision;
    c.addBox(x, z - 8, 9, 6, 0, y, y + 18, { cam: true });
    for (const sx of [-7, -4, 4, 7]) c.addCircle(x + sx, z - 0.8, 0.8, y, y + 11, { cam: true });
    // platform top and stairs as walkable
    c.addBox(x, z - 6, 12, 8, 0, y - 2, y + 2.1, { top: true });
    for (let i = 0; i < 6; i++) c.addBox(x, z + 7 - i * 1.1, 6 - i * 0.3, 0.6, 0, y - 2, y + 0.35 + i * 0.35, { top: true });
    g.userData.sealCol = c.addBox(x, z - 1.6, 2.6, 0.4, 0, y, y + 9, { cam: true, dynamic: true });
    for (const s of [-1, 1]) c.addBox(x + s * 2.9, z - 1.9, 0.5, 0.5, 0, y, y + 9);
  }
  return g;
}

// ---------------------------------------------------------------- WIND TEMPLE (chapter 2): a round tower with great vanes, its door sealed by a whirlwind
const whirlMat = () => new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uOp: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform float uTime; uniform float uOp; varying vec2 vUv; void main(){ float s = sin((vUv.x * 6.2832 * 3.0) + vUv.y * 9.0 - uTime * 7.0) * 0.5 + 0.5; float s2 = sin((vUv.x * 6.2832 * 7.0) - vUv.y * 5.0 - uTime * 11.0) * 0.5 + 0.5; float a = pow(s, 6.0) * 0.8 + pow(s2, 10.0) * 0.5; a *= smoothstep(0.0, 0.15, vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y)); gl_FragColor = vec4(vec3(0.85, 0.95, 1.0) * a * uOp, 1.0); }',
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
});
export function windTempleExterior(x, y, z, ctx) {
  const m = mats(); const g = new THREE.Group();
  // stairs (facing +z) and platform
  for (let i = 0; i < 6; i++) { const s = box(10 - i * 0.5, 0.35, 1.2, m.stone, 0, 0.17 + i * 0.35, 11 - i * 1.1); uvScale(s.geometry, 3, 0.2); g.add(s); }
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.6, 2.1, 32), m.stone); uvScale(plat.geometry, 8, 0.6); plat.position.set(0, 1.05, -6); plat.castShadow = plat.receiveShadow = true; g.add(plat);
  // the tower: three stacked drums, narrowing upward
  const drums = [[6.6, 7.0, 8, 2.1], [5.8, 6.4, 7, 10.1], [5.0, 5.6, 6, 17.1]];
  for (const [rt, rb, h, y0] of drums) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 28), m.stoneMoss); uvScale(d.geometry, 7, h / 3); d.position.set(0, y0 + h / 2, -7); d.castShadow = d.receiveShadow = true; g.add(d);
    const band = new THREE.Mesh(new THREE.TorusGeometry(rt + 0.15, 0.32, 8, 40), m.stone); band.rotation.x = Math.PI / 2; band.position.set(0, y0 + h, -7); g.add(band);
  }
  // narrow windows that glow pale blue
  const winM = new THREE.MeshStandardMaterial({ color: '#203040', emissive: '#80c8ff', emissiveIntensity: 0.6 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; if (Math.abs(Math.sin(a)) > 0.92 && Math.cos(a) > 0) continue; const w = box(0.6, 2.2, 0.3, winM, Math.sin(a) * 5.9, 13.4, -7 + Math.cos(a) * 5.9); w.rotation.y = a; g.add(w); }
  // conical slate roof with a gold finial
  const roof = tiled('roofBlue', [roundRoof('roofBlue', 6.4, 6.2, 32)]); roof.position.set(0, 23.1, -7); g.add(roof); { const lid = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 5.2, 0.3, 28), m.darkWood); lid.position.set(0, 23.0, -7); g.add(lid); }
  g.add(cyl(0.25, 0.45, 2.4, m.gold, 8, 0, 29.6, -7));
  // great vanes on the front of the upper drum
  const vanes = new THREE.Group(); vanes.position.set(0, 19.5, -1.6);
  vanes.add(cyl(0.7, 0.7, 1.2, m.darkWood, 12, 0, 0, 0)); vanes.children[0].rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const arm = new THREE.Group(); arm.rotation.z = (i / 6) * Math.PI * 2;
    arm.add(box(0.22, 7.2, 0.16, m.darkWood, 0, 3.6, 0.3));
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.4), sailMat()); sail.position.set(0.9, 4.3, 0.36); sail.rotation.y = 0.25; sail.castShadow = true; arm.add(sail);
    vanes.add(arm);
  }
  g.add(vanes); g.userData.vanes = vanes;
  // doorway portal jutting out from the drum
  const portal = box(8, 9, 3, m.stone, 0, 6.6, -0.6); uvScale(portal.geometry, 2, 2.2); g.add(portal);
  g.add(box(9, 1.0, 3.4, m.stone, 0, 11.4, -0.6));
  const dark = box(4.6, 6.2, 0.2, new THREE.MeshBasicMaterial({ color: '#04060a' }), 0, 5.2, 0.95); dark.castShadow = false; g.add(dark);
  for (const s of [-1, 1]) g.add(box(0.9, 6.6, 0.6, m.slab, s * 2.75, 5.4, 1.1));
  g.add(box(6.4, 0.9, 0.7, m.slab, 0, 8.9, 1.1));
  // carved wind rune over the door
  const rune = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), m.rune); rune.position.set(0, 10.3, 0.92); g.add(rune); g.userData.rune = rune;
  // blue banners on both sides
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5.2), m.clothB); b.position.set(s * 5.2, 6.8, -0.1 + 0.02); b.rotation.y = s * -0.15; g.add(b); g.add(box(1.8, 0.16, 0.16, m.darkWood, s * 5.2, 9.45, -0.05)); }
  // whirlwind sealing the door (removable)
  const whirl = new THREE.Group(); whirl.position.set(0, 2.1, 2.0);
  const wm = whirlMat(); whirl.userData.mat = wm;
  for (const [r, h] of [[1.6, 6.5], [2.1, 7.2], [2.6, 7.6]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.25, r * 0.7, h, 32, 1, true), wm); c.position.y = h / 2; whirl.add(c); }
  g.add(whirl); g.userData.whirl = whirl;
  // braziers with pale blue flame
  for (const s of [-1, 1]) { g.add(cyl(0.6, 0.3, 0.7, m.metal, 10, s * 4.4, 2.45, 2.6)); g.add(box(0.3, 0.3, 0.3, m.stone, s * 4.4, 2.05, 2.6)); }
  g.userData.braziers = [new THREE.Vector3(x - 4.4, y + 3, z + 2.6), new THREE.Vector3(x + 4.4, y + 3, z + 2.6)];
  g.position.set(x, y, z);
  if (ctx) {
    const c = ctx.collision;
    c.addCircle(x, z - 7, 7.0, y, y + 30, { cam: true });
    for (const s of [-1, 1]) c.addBox(x + s * 3.4, z - 0.6, 0.8, 1.5, 0, y, y + 11, { cam: true });
    c.addCircle(x, z - 6, 11.3, y - 2, y + 2.1, { top: true });
    for (let i = 0; i < 6; i++) c.addBox(x, z + 11 - i * 1.1, 5 - i * 0.25, 0.6, 0, y - 2, y + 0.35 + i * 0.35, { top: true });
    g.userData.whirlCol = c.addBox(x, z + 2.0, 2.6, 0.8, 0, y, y + 9, { cam: false, dynamic: true, wall: true });
  }
  return g;
}
