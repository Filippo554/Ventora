import * as THREE from 'three';
import { LAMPI, LAMPI_GLSL } from '../engine/fuochi.js';
import { L } from './terrain.js';
import { smoothstep } from '../engine/noise.js';
import { ripples } from './wavemap.js';
import { SKY_PARS } from './sky.js';
import { SEA, SWELL_GLSL, bedTexture } from './archipelago.js';

// The water of the valley. The river really flows (a map of currents carries the ripples along), the lake breathes.
// It mirrors the sky with its clouds, the dark rim of the mountains and the lights of the hour, lets the bed show
// through where it is shallow, glitters under the sun and leaves foam along the shores.

// currents: direction and strength of the flow (rg), how much the water churns (b), over the whole world
function currents(world) {
  const N = 200, out = new Uint8Array(N * N * 4), P = L.river;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * world, z = ((j + 0.5) / N - 0.5) * world, o = (j * N + i) * 4;
    let bd = 1e9, dx = 0, dz = 0;
    for (let k = 0; k < P.length - 1; k++) { const [ax, az] = P[k + 1], [bx, bz] = P[k], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)), d = Math.hypot(x - ax - ex * t, z - az - ez * t), w = 1 / Math.pow(d + 0.5, 3), l = Math.sqrt(l2); dx += (ex / l) * w; dz += (ez / l) * w; if (d < bd) bd = d; }
    const q = Math.hypot(dx, dz) || 1, lake = Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]);
    const s = (1 - smoothstep(6, 13, bd)) * smoothstep(L.lakeR * 0.5, L.lakeR + 6, lake);
    out[o] = 127.5 + (dx / q) * s * 127; out[o + 1] = 127.5 + (dz / q) * s * 127; out[o + 2] = s * smoothstep(9, 1, bd) * 255; out[o + 3] = 255;
  }
  const t = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// how high the land stands against the sky, all around, seen from the water: what a mirror would show above the shore
function skyline(terrain, world, treeAt) {
  const W = 256, H = 16, out = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) {
    const x0 = ((j + 0.5) / H * 2 - 1.5) * world, [cx, cz] = x0 > 60 ? [x0, L.lake[1]] : x0 < -world / 2 ? [x0, 10] : [x0, -6]; // one map's width out to sea as well
    for (let i = 0; i < W; i++) {
      const a = ((i + 0.5) / W) * 6.2832 - 3.1416, dx = Math.cos(a), dz = Math.sin(a); let m = 0.02, near = 0.02;
      for (let r = 16; r < 900; r += r < 80 ? 4 : r < 200 ? 9 : r * 0.09) { const x = cx + dx * r, z = cz + dz * r, out = Math.abs(x) > world / 2 || Math.abs(z) > world / 2, g = terrain.heightAny(x, z), e = (g + (treeAt && !out ? treeAt(x, z) : 0)) / r; if (e > m) m = e; if (r < 110 && e > near) near = e; }
      const o = (j * W + i) * 4; out[o] = Math.min(255, m * 255); out[o + 1] = Math.min(255, near * 255); out[o + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function createWater(terrain, size, y = 0, sky = null) {
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...(sky ? sky.uniforms : {}),
    uTime: { value: 0 }, uIce: { value: new THREE.Vector3(L.lake[0], L.lake[1], L.lakeR) },
    uDeep: { value: new THREE.Color('#0d4558') }, uShallow: { value: new THREE.Color('#3fa79a') }, uLand: { value: new THREE.Color('#3f5a34') }, uLandFar: { value: new THREE.Color('#a59478') },
    uBed: { value: bedTexture() }, uSea: SEA, uWater: { value: ripples() }, uFlow: { value: currents(size) }, uLine: { value: skyline(terrain, size, terrain.treeline) },
    uHN: { value: terrain.N }, uHeight: { value: terrain.heightTex }, uWorld: { value: size },
    ...LAMPI, uSpecDir: { value: new THREE.Vector3(0, 1, 0) }, uSpecCol: { value: new THREE.Color('#ffffff') }, uAmb: { value: new THREE.Color(1, 1, 1) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, fog: true, depthWrite: false,
    vertexShader: `
      uniform float uTime; varying vec3 vW; varying float vSw; uniform vec4 uSnow; uniform vec3 uIce;
      ${SWELL_GLSL}
      #include <fog_pars_vertex>
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        float iced = smoothstep(0.35, 0.72, uSnow.x) * (1.0 - smoothstep(uIce.z + 6.0, uIce.z + 12.0, length((w.xz - uIce.xy) * vec2(0.85, 1.0))));
        w.y += (sin(w.x * 0.35 + uTime * 1.3) * 0.045 + cos(w.z * 0.3 + uTime * 1.1) * 0.045) * (1.0 - iced);
        vSw = 0.0; if (w.x < -172.0) { vSw = swellK(w.xz); w.y += swell(w.xz, uTime).x * vSw; }
        vW = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uLand; uniform vec3 uLandFar; uniform vec3 uSpecDir; uniform vec3 uSpecCol; uniform vec3 uAmb;
      uniform sampler2D uWater; uniform sampler2D uFlow; uniform sampler2D uLine; uniform sampler2D uHeight; uniform float uWorld; uniform float uHN;
      uniform vec4 uCloudP; uniform vec4 uSnow; uniform vec3 uIce;
      varying vec3 vW; varying float vSw;
      ${SWELL_GLSL}
      #include <fog_pars_fragment>
      ${SKY_PARS}
      ${LAMPI_GLSL}
      // the ripples carried by the current: two copies that take turns, so that they never stretch
      vec4 flowing(vec2 p, vec2 fl, float t){
        float a = fract(t), b = fract(t + 0.5);
        return mix(texture2D(uWater, p - fl * a), texture2D(uWater, p - fl * b + 0.37), abs(a * 2.0 - 1.0));
      }
      void main(){
        vec2 p = vW.xz, uv = p / uWorld + 0.5;
        vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
        // past the edge of the map the sea bed is not in the texture: it goes on falling away
        float beyond = smoothstep(0.0, 26.0, max(abs(p.x), abs(p.y)) - uWorld * 0.5);
        float th = mix(texture2D(uHeight, (uv * (uHN - 1.0) + 0.5) / uHN).r, -7.0, beyond); if (p.x < -190.5 && p.x > -598.0) th = seaBed(p); float depth = max(vW.y - th, 0.0);
        vec4 fm = texture2D(uFlow, uv); vec2 fl = fm.rg * 2.0 - 1.0; float churn = fm.b;
        // three sizes of ripples
        float ft = uTime * 0.42;
        vec4 a = flowing(p * 0.075, fl * 0.16, ft), b = flowing(p * 0.21 + 0.3, fl * 0.42, ft * 1.2 + 0.31);
        vec4 c = texture2D(uWater, p * 0.05 + vec2(uTime * 0.011, uTime * 0.007)), e = texture2D(uWater, p.yx * 0.13 - vec2(uTime * 0.017, -uTime * 0.012));
        vec4 g = texture2D(uWater, p * 0.62 + vec2(-uTime * 0.05, uTime * 0.04) - fl * uTime * 0.35);
        float calm = smoothstep(0.0, 0.5, depth);
        float brisk = 0.3 + 0.7 * smoothstep(0.02, 0.3, length(fl)) , rough = smoothstep(8.0, 130.0, dist);
        // breaths of wind roughen the still water in patches
        brisk = max(brisk, 0.62 * smoothstep(0.5, 0.68, texture2D(uCloudTex, p * 0.013 + vec2(uTime * 0.004, 0.0)).r));
        vec2 s = ((a.xy - 0.5) * (0.35 + churn * 0.7) + (b.xy - 0.5) * (0.25 + churn * 0.6) + (c.xy - 0.5) * 0.5 + (e.xy - 0.5) * 0.36 + (g.xy - 0.5) * 0.22) * (0.35 + 0.65 * calm) * brisk * (1.0 - 0.45 * rough);
        // Lago Specchio in winter: the ice grows from the shores inwards, and lets the river through at its edge
        float ir = length((p - uIce.xy) * vec2(0.85, 1.0)), iw = texture2D(uCloudTex, p * 0.05).r;
        float iced = uSnow.x < 0.01 ? 0.0 : (1.0 - smoothstep(uIce.z + 6.0, uIce.z + 9.0, ir + (iw - 0.5) * 5.0)) * smoothstep(0.0, 0.05, uSnow.x * 1.45 - 0.3 - (1.0 - ir / (uIce.z + 9.0)) * 0.6 + (iw - 0.5) * 0.25);
        s *= 1.0 - 0.94 * iced; churn *= 1.0 - iced;
        vec3 sw = vec3(0.0); if (vSw > 0.001) { sw = swell(p, uTime) * vSw; s -= sw.yz * 1.9 * (1.0 - 0.5 * rough); }
        vec3 n = normalize(vec3(s.x, 1.9, s.y));
        float NdV = max(dot(n, V), 0.0);
        float fres = 0.02 + 0.98 * pow(1.0 - NdV, 5.0) * (1.0 - 0.35 * rough);
        // under the surface
        float vd = depth / max(NdV, 0.28);
        vec3 body = mix(uShallow, uDeep, 1.0 - exp(-vd * 0.62)) * uAmb;
        // in the mirror: the sky and its clouds, below them the dark line of the land
        vec3 R = reflect(-V, n); R.y = abs(R.y) + 0.004; R = normalize(R);
        vec3 sk = skyClouds(R, skyBase(R));
        vec2 ln = texture2D(uLine, vec2(atan(R.z, R.x) / 6.2832 + 0.5, uv.x * 0.5 + 0.5)).rg;
        float el = R.y / max(length(R.xz), 1e-3), blur = 0.03 + 0.1 * rough + 0.08 * brisk;
        // mountains lit by the same sun, paler with distance; in front of them the dark woods along the shore
        vec2 az = normalize(R.xz + 1e-5); float lit = 0.45 + 0.55 * clamp(0.5 - dot(az, uSpecDir.xz) * 0.9, 0.0, 1.0);
        vec3 far = mix(uLandFar * (uAmb * 0.55 + uSpecCol * 0.42 * lit), fogColor, 0.3);
        sk = mix(far, sk, smoothstep(ln.x - blur, ln.x + blur * 0.6, el));
        sk = mix(uLand * uAmb + fogColor * 0.05, sk, smoothstep(ln.y - blur * 0.7, ln.y + blur * 0.35, el));
        vec3 col = mix(body, sk, clamp(fres, 0.0, 0.92));
        // the sun on the ripples: a hard glitter close by, a broad path of light far away
        float shade = 1.0 - uCloudP.w * smoothstep(0.46, 0.66, texture2D(uCloudTex, (p + uCloudP.xy) * uCloudP.z).r);
        vec3 Hh = normalize(uSpecDir + V); float nh = max(dot(n, Hh), 0.0);
        float sp = pow(nh, mix(900.0, 170.0, rough)) * mix(9.0, 1.7, rough) + pow(nh, 60.0) * 0.08;
        float gl = smoothstep(0.62, 0.8, g.b * 0.5 + b.b * 0.5) * pow(nh, 90.0) * 2.2 * (1.0 - rough * 0.6);
        col += uSpecCol * (sp + gl) * shade;
        // fireworks, mirrored
        col += lampi(R, vW) * (0.1 + 0.9 * fres) * (0.55 + 0.9 * g.b);
        // foam: a lace that comes and goes along the shore, streaks where the river runs fast
        float lace = texture2D(uWater, p * 0.33 + s * 0.12 + vec2(uTime * 0.01, 0.0)).a, fine = texture2D(uWater, p * 0.81 - fl * uTime * 0.2).a;
        float beat = 0.16 + 0.07 * sin(uTime * 0.9 + (c.b + a.b) * 7.0);
        float edge = smoothstep(beat, 0.0, depth - (lace * 0.6 + fine * 0.4) * 0.11);
        float wave = smoothstep(0.75, 0.95, sin(depth * 15.0 - uTime * 1.5 + c.b * 9.0) * 0.5 + 0.5) * smoothstep(0.55, 0.12, depth) * (0.35 + 0.65 * lace);
        float run = churn * smoothstep(0.55, 0.95, a.a * 0.55 + b.a * 0.5) * smoothstep(1.3, 0.2, depth) * 0.55;
        float crest = min(vSw, 1.0) * smoothstep(0.4, 0.8, sw.x / max(1.0, vSw * 0.8) + (c.b - 0.5) * 0.3 + (texture2D(uCloudTex, p * 0.021 + uTime * 0.003).r - 0.55) * 0.7) * smoothstep(0.5, 0.9, a.a * 0.5 + b.a * 0.3 + fine * 0.35) * 0.36 * (1.0 - smoothstep(60.0, 220.0, dist));
        float foam = clamp(edge * 0.75 + wave * 0.4 + run + crest, 0.0, 1.0);
        col = mix(col, vec3(0.86, 0.92, 0.94) * uAmb, foam);
        if (iced > 0.001) {
          // clear dark ice with pale veins, milky patches, and snow blown over it
          vec2 q = p + (vec2(iw, texture2D(uCloudTex, p.yx * 0.07 + 0.4).r) - 0.5) * 0.35; vec2 ip = floor(q * 0.23), fp = fract(q * 0.23); float d1 = 9.0, d2 = 9.0;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c0 = vec2(float(i), float(j)), h = fract(sin(vec2(dot(ip + c0, vec2(127.1, 311.7)), dot(ip + c0, vec2(269.5, 183.3)))) * 43758.5453); float dd = length(c0 + h - fp); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
          float fw = fwidth(q.x) * 0.23 + 0.004, vein = (1.0 - smoothstep(0.0, 0.009 + fw, d2 - d1)) * (0.35 + 0.65 * smoothstep(0.35, 0.6, texture2D(uCloudTex, p * 0.053).r)), halo = 1.0 - smoothstep(0.0, 0.22, d2 - d1);
          float milk = smoothstep(0.42, 0.7, texture2D(uCloudTex, p * 0.031 + 0.2).r), drift = smoothstep(0.52, 0.66, texture2D(uCloudTex, p * vec2(0.021, 0.034) + 0.6).r * 0.75 + texture2D(uCloudTex, p * 0.19).r * 0.25);
          vec3 iceC = mix(vec3(0.06, 0.2, 0.3), vec3(0.36, 0.58, 0.7), milk * 0.7 + smoothstep(1.2, 0.1, depth) * 0.3) * uAmb;
          iceC += (vec3(0.5, 0.66, 0.72) * vein + vec3(0.12, 0.18, 0.2) * halo) * uAmb;
          float fi = 0.05 + 0.85 * pow(1.0 - NdV, 4.0); iceC = mix(iceC, sk, clamp(fi, 0.0, 0.85)); iceC += uSpecCol * (pow(nh, 420.0) * 3.0 + pow(nh, 40.0) * 0.1) * shade;
          iceC = mix(iceC, vec3(0.86, 0.9, 0.96) * uAmb, max(drift * 0.85, smoothstep(0.35, 0.02, depth)));
          col = mix(col, iceC, iced);
        }
        float alpha = clamp(max(1.0 - exp(-vd * 1.25), fres) + foam * 0.8, 0.0, 1.0) * smoothstep(0.0, 0.05, depth);
        alpha = max(alpha, iced * step(0.0005, depth));
        gl_FragColor = vec4(col, alpha);
        #include <fog_fragment>
      }`,
  });
  // a fine grid over the valley; to the west it goes on, in wider and wider steps, as far as the other shore
  const line = (lo, hi) => { const v = []; for (let i = 0; i <= 128; i++) v.push((i / 128 - 0.5) * size); for (let q = size / 2, d = 8; -q > lo; d *= 1.45) { q += d; v.unshift(Math.max(lo, -q)); } for (let q = size / 2, d = 8; q < hi; d *= 1.45) { q += d; v.push(Math.min(hi, q)); } return v; };
  const line2 = () => { const v = line(-1500, size / 2).filter((x) => x < -570 || x >= -size / 2 - 0.01); for (let x = -size / 2 - 3; x > -568; x -= x > -500 ? 3 : 5) v.push(x); return v.sort((a, b) => a - b); }; // out at sea it stays fine enough for the swell
  const X = line2(), Z = line(-1000, 1000), geo = new THREE.BufferGeometry(), gp = [], gi = [];
  for (const z of Z) for (const x of X) gp.push(x, 0, z);
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { if ((Z[j] < -size / 2 || Z[j + 1] > size / 2) && X[i + 1] > -size / 2 + 130) continue; const a = j * X.length + i, b = a + 1, c = a + X.length, d = c + 1; gi.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); geo.setIndex(gi); geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.renderOrder = 2;
  const C = new THREE.Color();
  mesh.update = (dt, sky) => {
    uniforms.uTime.value += dt;
    uniforms.uSpecDir.value.copy(sky.lightDir);
    uniforms.uSpecCol.value.copy(sky.sun.color).multiplyScalar(sky.sun.intensity * 0.42);
    // light falling on a level surface
    uniforms.uAmb.value.copy(sky.sun.color).multiplyScalar((sky.sun.intensity * Math.max(0.05, sky.lightDir.y)) / Math.PI).add(C.copy(sky.hemi.color).multiplyScalar(sky.hemi.intensity / Math.PI));
  };
  return mesh;
}
