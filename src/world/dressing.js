// Set dressing: places static props (KayKit CC0 packs) and merges them into a few draw calls per material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modelSrc, hasModel } from '../entities/rig.js';
import { mulberry32 } from '../engine/noise.js';

// default scales: dungeon pack is ~2 units per metre, the hexagon pack is tiny
const HEX = new Set(['barrel', 'bucket_water', 'bucket_empty', 'bucket_arrows', 'crate_A_big', 'crate_A_small', 'crate_B_big', 'crate_long_A', 'crate_open', 'flag_blue', 'flag_red', 'ladder', 'pallet', 'resource_lumber', 'resource_stone', 'sack', 'target', 'tent', 'weaponrack', 'wheelbarrow']);
const scaleOf = (n) => (HEX.has(n) ? 4.6 : 0.5);

function toFloat(geo) {
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const a = geo.attributes[k];
    const n = k === 'uv' ? 2 : 3, cnt = geo.attributes.position.count;
    const arr = new Float32Array(cnt * n);
    if (a) for (let i = 0; i < cnt; i++) { arr[i * n] = a.getX(i); arr[i * n + 1] = a.getY(i); if (n === 3) arr[i * n + 2] = a.getZ(i); }
    out.setAttribute(k, new THREE.BufferAttribute(arr, n));
  }
  if (geo.index) out.setIndex(Array.from(geo.index.array));
  else { const idx = []; for (let i = 0; i < geo.attributes.position.count; i++) idx.push(i); out.setIndex(idx); }
  return out;
}

export class Dresser {
  constructor(scene, collision, heightAt) {
    this.scene = scene; this.col = collision; this.h = heightAt; this.parts = new Map(); this.count = 0;
    this.geoCache = new Map();
  }
  ok() { return hasModel('barrel_large'); }
  // o: { rot, s, y, dy, rx, rz, r (collision radius), box: [hx, hz], hgt }
  add(name, x, z, o = {}) {
    const src = modelSrc(name); if (!src) return null;
    const s = (o.s ?? 1) * scaleOf(name);
    const y = (o.y ?? this.h(x, z)) + (o.dy || 0);
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.rot || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(s, s, s));
    src.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(src.matrixWorld).invert();
    let maxY = 0;
    src.traverse((c) => {
      if (!c.isMesh) return;
      let base = this.geoCache.get(c.geometry.uuid);
      if (!base) { base = toFloat(c.geometry); this.geoCache.set(c.geometry.uuid, base); }
      const g = base.clone();
      const rel = new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld);
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, rel));
      g.computeBoundingBox(); maxY = Math.max(maxY, g.boundingBox.max.y - y);
      const key = c.material.map ? c.material.map.uuid : c.material.uuid;
      if (!this.parts.has(key)) this.parts.set(key, { mat: c.material, geos: [] });
      this.parts.get(key).geos.push(g);
    });
    const hgt = o.hgt ?? maxY;
    if (o.r) this.col.addCircle(x, z, o.r, y - 1, y + hgt, { top: o.top });
    else if (o.box) this.col.addBox(x, z, o.box[0], o.box[1], o.rot || 0, y - 1, y + hgt, { top: true });
    this.count++;
    return { y, hgt };
  }
  // place in a local frame (origin x,z rotated by rot): lx to the right, lz forward
  local(ox, oz, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return (name, lx, lz, o = {}) => this.add(name, ox + lx * c + lz * s, oz - lx * s + lz * c, { ...o, rot: (o.rot || 0) + rot });
  }
  finish() {
    const meshes = [];
    for (const { mat, geos } of this.parts.values()) {
      const merged = mergeGeometries(geos, false); if (!merged) continue;
      merged.computeBoundingSphere();
      const m = mat.clone(); m.roughness = 0.72; m.metalness = 0;
      const mesh = new THREE.Mesh(merged, m); mesh.castShadow = true; mesh.receiveShadow = true;
      this.scene.add(mesh); meshes.push(mesh);
    }
    this.parts.clear(); this.geoCache.clear();
    return meshes;
  }
}

// ---------------------------------------------------------------- village dressing
export function dressVillage(D, houses, extras = {}) {
  const r = mulberry32(77);
  const pick = (a) => a[Math.floor(r() * a.length)];
  for (const h of houses) {
    const { x, z } = h.position; const rot = h.rotation.y; const w = h.userData.w || 7, d = h.userData.d || 6;
    const P = D.local(x, z, rot);
    const side = r() < 0.5 ? -1 : 1;
    // corner cluster by the front
    const kind = r();
    if (kind < 0.4) {
      P('barrel_large', side * (w / 2 + 0.2), d / 2 + 0.6, { r: 0.5, s: 0.95, rot: r() * 6 });
      P('barrel_large', side * (w / 2 + 0.2) - side * 1.0, d / 2 + 0.75, { r: 0.45, s: 0.85, rot: r() * 6 });
      P('barrel_small', side * (w / 2 + 0.3), d / 2 + 1.55, { r: 0.3, rot: r() * 6 });
    } else if (kind < 0.75) {
      P('crates_stacked', side * (w / 2 + 0.3), d / 2 + 0.5, { box: [0.55, 0.55], s: 0.9, rot: r() * 0.4 });
      P('sack', side * (w / 2 + 0.2) - side * 1.0, d / 2 + 0.9, { rot: r() * 6, s: 1.1 });
    } else {
      P('table_small', side * (w / 2 - 1.0), d / 2 + 1.4, { box: [0.45, 0.35], rot: 0.1 });
      P('stool', side * (w / 2 - 1.0) + 0.9, d / 2 + 1.5, { r: 0.25, rot: r() * 6 });
      P('stool', side * (w / 2 - 1.0) - 0.9, d / 2 + 1.3, { r: 0.25, rot: r() * 6 });
      P('bottle_A_green', side * (w / 2 - 1.0) + 0.1, d / 2 + 1.4, { dy: 0.5, s: 0.9 });
    }
    // woodpile along one side wall
    P('resource_lumber', -side * (w / 2 + 0.75), -0.4, { rot: Math.PI / 2, box: [0.5, 1.4], s: 0.95 });
    if (r() < 0.6) P('crate_A_big', -side * (w / 2 + 0.7), d / 2 - 0.6, { box: [0.5, 0.5], rot: r() * 0.5 });
    // back
    if (r() < 0.6) P(pick(['wheelbarrow', 'ladder', 'bucket_water']), side * 1.2, -d / 2 - 0.8, { r: 0.5, rot: Math.PI + (r() - 0.5) });
  }
  // market around the stalls
  for (const [sx, sz] of extras.stalls || []) {
    const P = D.local(sx, sz, Math.atan2(-sx, 40 - sz));
    P('crate_open', -1.9, 0.4, { box: [0.45, 0.45], rot: 0.3 });
    P('sack', 1.9, 0.5, { rot: 1.2, s: 1.2 });
    P('sack', 2.2, -0.3, { rot: 0.2, s: 1.0 });
    P('barrel_small', -1.8, -0.8, { r: 0.3 });
    P('bucket_water', 2.0, 1.4, { r: 0.3 });
  }
  // shop extras
  if (extras.shop) {
    const [sx, sz, rot] = extras.shop; const P = D.local(sx, sz, rot);
    P('keg_decorated', -2.6, 4.0, { box: [0.9, 0.5], s: 0.9 });
    P('barrel_large_decorated', 2.9, 4.0, { r: 0.5, s: 0.9 });
    P('table_medium_decorated_A', 0.0, 5.6, { box: [0.8, 0.5], s: 0.9, rot: Math.PI / 2 });
  }
  // training ground
  if (extras.training) {
    const [tx, tz] = extras.training;
    D.add('weaponrack', tx - 3, tz + 1, { rot: 0.6, box: [0.5, 0.25] });
    D.add('target', tx + 4.5, tz - 2.5, { rot: -0.6, r: 0.5 });
    D.add('target', tx + 6.5, tz - 0.5, { rot: -0.9, r: 0.5 });
    D.add('bucket_arrows', tx - 2, tz + 2.2, { r: 0.3 });
    D.add('crate_long_A', tx - 3.5, tz - 0.6, { rot: 0.4, box: [0.9, 0.3] });
  }
  // farm and mill
  for (const [fx, fz] of extras.farms || []) {
    D.add('wheelbarrow', fx, fz, { rot: r() * 6, r: 0.6 });
    D.add('sack', fx + 1.3, fz + 0.4, { rot: r() * 6, s: 1.2 });
    D.add('sack', fx + 1.6, fz - 0.5, { rot: r() * 6, s: 1.1 });
    D.add('pallet', fx - 1.5, fz + 0.8, { rot: r() * 6 });
    D.add('crate_B_big', fx - 1.5, fz + 0.8, { dy: 0.12, rot: r() * 0.5, box: [0.5, 0.5] });
  }
  // woodcutter's spot by the lake road
  if (extras.camp) {
    const [cx, cz, rot] = extras.camp; const P = D.local(cx, cz, rot);
    P('resource_lumber', 0, 0, { box: [1.4, 0.7], s: 1.1 });
    P('resource_lumber', 0.2, 0.1, { dy: 0.55, s: 0.9, rot: 0.15 });
    P('wheelbarrow', 2.6, 1.2, { r: 0.6, rot: 0.6 });
    P('barrel_small', -2.2, 1.0, { r: 0.3 });
    P('sack', -1.8, 1.8, { rot: 0.4, s: 1.1 });
    P('crate_A_big', -2.6, -0.4, { box: [0.5, 0.5], rot: 0.3 });
  }
  // flags on the gate
  if (extras.gate) for (const s of [-1, 1]) D.add('flag_red', extras.gate[0] + s * 4, extras.gate[1], { dy: 3.6, s: 2.6, rot: Math.PI / 2 });
}

// ---------------------------------------------------------------- dungeon dressing
// rooms: {id: {r:[x0,x1,z0,z1], c?, pit?}}, walls: [{id, axis, c, a, b, out}], avoid: [[x,z,r]]
export function dressDungeon(D, rooms, walls, avoid, o = {}) {
  const r = mulberry32(913);
  const free = (x, z, rad = 1.2) => avoid.every(([ax, az, ar]) => Math.hypot(ax - x, az - z) > ar + rad);
  const skipFloor = new Set(o.skipFloor || []);
  const bannerOf = o.banners || {};
  // wall banners flanking torches (kept well apart so walls don't turn into poster rows)
  const placed = [];
  for (const w of walls) {
    const R = rooms[w.id]; if (R.c || w.b - w.a < 12) continue;
    const n = Math.floor((w.b - w.a) / 12);
    const kind = bannerOf[w.id] || 'banner_patternA_blue';
    for (let k = 1; k <= n; k++) {
      const t = w.a + ((w.b - w.a) * k) / (n + 1);
      for (const off of [-2.3, 2.3]) {
        const u = t + off; if (u < w.a + 1.2 || u > w.b - 1.2) continue;
        const x = w.axis === 'x' ? u : w.c - w.out * 0.2, z = w.axis === 'x' ? w.c - w.out * 0.2 : u;
        const rot = w.axis === 'x' ? (w.out > 0 ? Math.PI : 0) : (w.out > 0 ? -Math.PI / 2 : Math.PI / 2);
        if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 4.2)) continue;
        if (placed.filter(([, , id]) => id === w.id).length >= 6) continue;
        placed.push([x, z, w.id]);
        D.add(kind, x, z, { y: 0.9, rot, s: 1.55 });
      }
    }
  }
  // clutter along walls, between the torches
  const wallItems = [['barrel_large', 0.55, 'r'], ['crates_stacked', 0.6, 'b'], ['keg', 0.6, 'b'], ['barrel_small', 0.35, 'r'], ['box_large', 0.55, 'b'], ['shelves', 0.4, 'b']];
  for (const w of walls) {
    const R = rooms[w.id]; if (R.c || skipFloor.has(w.id) || w.b - w.a < 9) continue;
    const n = Math.floor((w.b - w.a) / 4.5);
    for (let k = 0; k < n; k++) {
      if (r() < 0.3) continue;
      const u = w.a + ((w.b - w.a) * (k + 0.5)) / n; if (u < w.a + 2.5 || u > w.b - 2.5) continue;
      const [name, rad, kind] = wallItems[Math.floor(r() * wallItems.length)];
      const inset = name === 'shelves' ? 0.35 : 0.9;
      const x = w.axis === 'x' ? u : w.c - w.out * inset, z = w.axis === 'x' ? w.c - w.out * inset : u;
      if (!free(x, z, 1.4)) continue;
      if (R.pit && x > R.pit[0] - 1.5 && x < R.pit[1] + 1.5) continue;
      const rot = (w.axis === 'x' ? (w.out > 0 ? Math.PI : 0) : (w.out > 0 ? -Math.PI / 2 : Math.PI / 2)) + (name === 'shelves' ? 0 : (r() - 0.5) * 0.6);
      D.add(name, x, z, kind === 'r' ? { r: rad, rot } : { box: [rad, name === 'shelves' ? 0.3 : rad], rot });
      if (name === 'shelves' || r() < 0.3) avoid.push([x, z, 1]);
    }
  }
  // corner clusters
  const clusters = [
    (P) => { P('barrel_large', 0, 0, { r: 0.55 }); P('barrel_large', 1.1, 0.2, { r: 0.5, rot: 1 }); P('barrel_small', 0.3, 1.1, { r: 0.3 }); },
    (P) => { P('crates_stacked', 0.2, 0.2, { box: [0.55, 0.55] }); P('box_small', 1.3, 0.1, { r: 0.3, rot: 0.4 }); },
    (P) => { P('keg_decorated', 0.6, 0, { box: [0.9, 0.5] }); P('candle_triple', 1.6, 1.0, { s: 1.2 }); },
    (P) => { P('rubble_half', 0.4, 0.4, { r: 0.9, s: 0.8 }); },
    (P) => { P('table_long_decorated_A', 0.6, 1.4, { box: [0.55, 1.0], rot: 0 }); P('stool', 1.6, 1.0, { r: 0.25 }); },
    (P) => { P('shelf_small_candles', 0, 1.0, { rot: Math.PI / 2, y: 1.4 }); P('barrel_small', 0.4, 0.3, { r: 0.3 }); P('bottle_A_green', 0.9, 0.2, {}); },
  ];
  for (const [id, R] of Object.entries(rooms)) {
    if (R.c || skipFloor.has(id)) continue;
    const [x0, x1, z0, z1] = R.r;
    const corners = [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]];
    for (const [cx, cz, sx, sz] of corners) {
      if (r() < 0.25) continue;
      const bx = cx + sx * 1.1, bz = cz + sz * 1.1;
      if (!free(bx + sx, bz + sz, 2.2)) continue;
      if (R.pit && bx > R.pit[0] - 1 && bx < R.pit[1] + 1) continue;
      // local frame: x along sx, z along sz (mirror via rotation)
      const P = (name, lx, lz, o2 = {}) => D.add(name, bx + sx * lx, bz + sz * lz, { ...o2, rot: (o2.rot || 0) + (sz > 0 ? 0 : Math.PI) });
      clusters[Math.floor(r() * clusters.length)](P);
    }
  }
}
