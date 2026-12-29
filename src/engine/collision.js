// Simple 2.5D collision world: vertical cylinders + oriented boxes, spatial hash, ground fn.
export class CollisionWorld {
  constructor(cell = 8) {
    this.cell = cell;
    this.grid = new Map();
    this.dynamic = [];
    this.ground = () => 0;
    this.blocked = null; // fn(x,z,fromX,fromZ) -> bool
    this.query = new Set();
    this.stamp = 0;
  }
  key(ix, iz) { return ix * 100003 + iz; }
  _insert(o) {
    const c = this.cell;
    const b = o.bounds;
    for (let ix = Math.floor(b[0] / c); ix <= Math.floor(b[1] / c); ix++)
      for (let iz = Math.floor(b[2] / c); iz <= Math.floor(b[3] / c); iz++) {
        const k = this.key(ix, iz); let a = this.grid.get(k); if (!a) { a = []; this.grid.set(k, a); } a.push(o);
      }
  }
  addCircle(x, z, r, yMin = -100, yMax = 100, extra = {}) {
    const o = { type: 'c', x, z, r, yMin, yMax, enabled: true, tall: yMax === 100, ...extra };
    o.bounds = [x - r, x + r, z - r, z + r];
    if (extra.dynamic) this.dynamic.push(o); else this._insert(o);
    return o;
  }
  // box centered at cx,cz with half sizes hx,hz rotated by rot (radians, around Y)
  addBox(cx, cz, hx, hz, rot = 0, yMin = -100, yMax = 100, extra = {}) {
    const o = { type: 'b', cx, cz, hx, hz, rot, cos: Math.cos(rot), sin: Math.sin(rot), yMin, yMax, enabled: true, tall: yMax === 100, ...extra };
    const R = Math.hypot(hx, hz);
    o.bounds = [cx - R, cx + R, cz - R, cz + R];
    if (extra.dynamic) this.dynamic.push(o); else this._insert(o);
    return o;
  }
  setBox(o, cx, cz) { o.cx = cx; o.cz = cz; const R = Math.hypot(o.hx, o.hz); o.bounds = [cx - R, cx + R, cz - R, cz + R]; }
  remove(o) { o.enabled = false; }
  near(x, z, r = 2) {
    this.stamp++;
    const out = [];
    const c = this.cell;
    for (let ix = Math.floor((x - r) / c); ix <= Math.floor((x + r) / c); ix++)
      for (let iz = Math.floor((z - r) / c); iz <= Math.floor((z + r) / c); iz++) {
        const a = this.grid.get(this.key(ix, iz)); if (!a) continue;
        for (const o of a) { if (o._s === this.stamp || !o.enabled) continue; o._s = this.stamp; out.push(o); }
      }
    for (const o of this.dynamic) if (o.enabled) out.push(o);
    return out;
  }
  // local coords of point in box
  toLocal(o, x, z) { const dx = x - o.cx, dz = z - o.cz; return [dx * o.cos - dz * o.sin, dx * o.sin + dz * o.cos]; }
  toWorld(o, lx, lz) { return [o.cx + lx * o.cos + lz * o.sin, o.cz - lx * o.sin + lz * o.cos]; }
  inBox(o, x, z, pad = 0) { const [lx, lz] = this.toLocal(o, x, z); return Math.abs(lx) <= o.hx + pad && Math.abs(lz) <= o.hz + pad; }

  // walkable surface height at (x,z) given current feet y
  heightAt(x, z, y = 1e9, step = 0.6) {
    let h = this.ground(x, z);
    // the islands in the sky: only for whoever is already up there
    if (this.sky && y > 55 && y < 1e8) { const q = this.sky(x, z); if (q > h && q <= y + step) h = q; }
    if (this.movers && y < 1e8) for (const m of this.movers) { const q = m.top(x, z, y + step); if (q > h) h = q; } // a floor that walks
    for (const o of this.near(x, z, 0.5)) {
      if (!o.top) continue;
      if (o.yMax > y + step || (y >= 1e8 && this.sky && o.yMax > 55)) continue; // no height given: the valley, not what floats above it
      if (o.type === 'b' ? this.inBox(o, x, z) : Math.hypot(x - o.x, z - o.z) < o.r) h = Math.max(h, o.yMax);
    }
    return h;
  }
  onPlatform(x, z, y) {
    for (const o of this.near(x, z, 0.5)) {
      if (!o.top) continue;
      if (Math.abs(o.yMax - y) > 0.7) continue;
      if (o.type === 'b' ? this.inBox(o, x, z) : Math.hypot(x - o.x, z - o.z) < o.r) return o;
    }
    if (this.movers) for (const m of this.movers) if (Math.abs(m.top(x, z, y + 0.1) - y) < 0.3) return m;
    return null;
  }
  // push a circle (x,z,r) at feet y with height hgt out of obstacles. returns {x,z,hit}
  // air: in flight, what has no top of its own (fences, hedges) does not reach up into the sky
  resolve(x, z, r, y, hgt = 1.8, ignore = null, step = 0.6, air = false) {
    let hit = null;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const o of this.near(x, z, r + 1)) {
        if (o === ignore || o.owner === ignore || o.ghost) continue;
        if (o.yMin > y + hgt || o.yMax <= y + step || (air && o.tall)) continue;
        if (o.type === 'c') {
          const dx = x - o.x, dz = z - o.z; const d = Math.hypot(dx, dz); const m = r + o.r;
          if (d < m) {
            if (d < 1e-5) { x += m; } else { x = o.x + (dx / d) * m; z = o.z + (dz / d) * m; }
            moved = true; hit = o;
          }
        } else {
          const [lx, lz] = this.toLocal(o, x, z);
          const cx = Math.max(-o.hx, Math.min(o.hx, lx)), cz = Math.max(-o.hz, Math.min(o.hz, lz));
          let dx = lx - cx, dz = lz - cz; const d = Math.hypot(dx, dz);
          if (d < r) {
            let nlx, nlz;
            if (d > 1e-5) { nlx = cx + (dx / d) * r; nlz = cz + (dz / d) * r; }
            else {
              // inside: push to nearest face
              const px = o.hx - Math.abs(lx), pz = o.hz - Math.abs(lz);
              if (px < pz) { nlx = Math.sign(lx || 1) * (o.hx + r); nlz = lz; } else { nlz = Math.sign(lz || 1) * (o.hz + r); nlx = lx; }
            }
            [x, z] = this.toWorld(o, nlx, nlz); moved = true; hit = o;
          }
        }
      }
      if (!moved) break;
    }
    if (this.movers) for (const m of this.movers) { const q = m.push(x, z, r, y, hgt); if (q) { x = q.x; z = q.z; hit = m; } }
    return { x, z, hit };
  }
  // segment vs boxes flagged cam (or all if any=true). returns t in [0,1]
  raycast(ax, ay, az, bx, by, bz, filter = (o) => o.cam) {
    let best = 1;
    const minX = Math.min(ax, bx), maxX = Math.max(ax, bx), minZ = Math.min(az, bz), maxZ = Math.max(az, bz);
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, rr = Math.hypot(maxX - minX, maxZ - minZ) / 2 + 1;
    for (const o of this.near(cx, cz, rr)) {
      if (!filter(o)) continue;
      let t;
      if (o.type === 'b') t = this.segBox(o, ax, ay, az, bx, by, bz);
      else t = this.segCyl(o, ax, ay, az, bx, by, bz);
      if (t !== null && t < best) best = t;
    }
    return best;
  }
  segBox(o, ax, ay, az, bx, by, bz) {
    const [alx, alz] = this.toLocal(o, ax, az); const [blx, blz] = this.toLocal(o, bx, bz);
    const d = [blx - alx, by - ay, blz - alz]; const p = [alx, ay, alz];
    const mn = [-o.hx, o.yMin, -o.hz], mx = [o.hx, o.yMax, o.hz];
    let t0 = 0, t1 = 1;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-8) { if (p[i] < mn[i] || p[i] > mx[i]) return null; }
      else {
        let ta = (mn[i] - p[i]) / d[i], tb = (mx[i] - p[i]) / d[i];
        if (ta > tb) { const s = ta; ta = tb; tb = s; }
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return null;
      }
    }
    return t0;
  }
  segCyl(o, ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dz = bz - az; const fx = ax - o.x, fz = az - o.z;
    const a = dx * dx + dz * dz; const b = 2 * (fx * dx + fz * dz); const c = fx * fx + fz * fz - o.r * o.r;
    if (c < 0) { return (ay >= o.yMin && ay <= o.yMax) ? 0 : null; }
    if (a < 1e-9) return null;
    const disc = b * b - 4 * a * c; if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    if (t < 0 || t > 1) return null;
    const y = ay + (by - ay) * t; if (y < o.yMin || y > o.yMax) return null;
    return t;
  }
}
