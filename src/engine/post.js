// The last steps of every frame, after the scene and its contact shadows:
// - glow: light that spills around bright things, gathered over seven sizes, from half resolution down;
// - rays: shafts of sunlight past trees and roofs, at half resolution;
// - the print: everything together, with one filmic curve that keeps the shadows open and the reds from burning, a light
//   grade that follows the time of day, a little sharpening, a soft vignette and a grain that hides the banding of skies.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const quadMat = (fragmentShader, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...o });

// every frame starts from the same two buffers: the multisampled one receives the scene, the light one the effects
export class Composer extends EffectComposer {
  // before(): what has to be drawn ahead of the frame (clouds, far shadows)
  render(dt) { this.writeBuffer = this.renderTarget1; this.readBuffer = this.renderTarget2; if (this.before) this.before(); super.render(dt); }
}

// ---------------------------------------------------------------- glow
export class GlowPass extends Pass {
  constructor(levels = 6) {
    super();
    this.needsSwap = false; this.levels = levels; this.strength = 1;
    this.rts = [];
    for (let i = 0; i < levels; i++) { const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.name = 'glow' + i; this.rts.push(t); }
    this.down = quadMat(`uniform sampler2D t; uniform vec2 px; uniform float first; varying vec2 vUv;
      vec3 S(vec2 o){ return texture2D(t, vUv + o * px).rgb; }
      // very bright specks weigh less, so that they do not flicker
      vec3 K(vec3 a, vec3 b, vec3 c, vec3 d){ vec3 s = (a + b + c + d) * 0.25; if (first > 0.5) s /= 1.0 + max(s.r, max(s.g, s.b)) * 0.35; return s; }
      void main(){
        vec3 a = S(vec2(-2.0, 2.0)), b = S(vec2(0.0, 2.0)), c = S(vec2(2.0, 2.0)), d = S(vec2(-2.0, 0.0)), e = S(vec2(0.0)), f = S(vec2(2.0, 0.0)), g = S(vec2(-2.0, -2.0)), h = S(vec2(0.0, -2.0)), i = S(vec2(2.0, -2.0));
        vec3 j = S(vec2(-1.0, 1.0)), k = S(vec2(1.0, 1.0)), l = S(vec2(-1.0, -1.0)), m = S(vec2(1.0, -1.0));
        vec3 s = K(j, k, l, m) * 0.5 + (K(a, b, d, e) + K(b, c, e, f) + K(d, e, g, h) + K(e, f, h, i)) * 0.125;
        if (first > 0.5) { s = clamp(s, 0.0, 24.0); float y = max(s.r, max(s.g, s.b)); s *= smoothstep(0.55, 1.5, y) * 0.94 + 0.06; }
        gl_FragColor = vec4(s, 1.0);
      }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = quadMat(`uniform sampler2D t; uniform vec2 px; uniform float k; varying vec2 vUv;
      vec3 S(float x, float y){ return texture2D(t, vUv + vec2(x, y) * px).rgb; }
      void main(){ gl_FragColor = vec4(((S(-1., 1.) + S(1., 1.) + S(-1., -1.) + S(1., -1.)) + (S(0., 1.) + S(-1., 0.) + S(1., 0.) + S(0., -1.)) * 2.0 + S(0., 0.) * 4.0) / 16.0 * k, 1.0); }`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.85 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
    this.quad = new FullScreenQuad(this.down);
  }
  get texture() { return this.rts[0].texture; }
  setSize(w, h) { for (const t of this.rts) { w = Math.max(2, Math.ceil(w / 2)); h = Math.max(2, Math.ceil(h / 2)); t.setSize(w, h); } }
  render(renderer, writeBuffer, readBuffer) {
    const ac = renderer.autoClear; renderer.autoClear = false;
    let src = readBuffer;
    this.quad.material = this.down;
    for (let i = 0; i < this.levels; i++) {
      this.down.uniforms.t.value = src.texture; this.down.uniforms.px.value.set(1 / src.width, 1 / src.height); this.down.uniforms.first.value = i === 0 ? 1 : 0;
      renderer.setRenderTarget(this.rts[i]); this.quad.render(renderer); src = this.rts[i];
    }
    this.quad.material = this.up;
    for (let i = this.levels - 1; i > 0; i--) {
      this.up.uniforms.t.value = this.rts[i].texture; this.up.uniforms.px.value.set(1 / this.rts[i].width, 1 / this.rts[i].height);
      renderer.setRenderTarget(this.rts[i - 1]); this.quad.render(renderer);
    }
    renderer.autoClear = ac;
  }
  dispose() { for (const t of this.rts) t.dispose(); this.down.dispose(); this.up.dispose(); this.quad.dispose(); }
}

// ---------------------------------------------------------------- rays of light
// Light shafts from the sun: open sky seen past trees, roofs and mountains (read from the depth buffer) spreads
// away from the sun's position on screen.
export class RaysPass extends Pass {
  constructor() {
    super();
    this.needsSwap = false;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false });
    this.uniforms = { tDepth: { value: null }, uSun: { value: new THREE.Vector2(0.5, 0.5) }, uOn: { value: 0 }, uAspect: { value: 1.78 }, uNear: { value: 0.1 }, uFar: { value: 1600 } };
    this.color = new THREE.Color();
    this.quad = new FullScreenQuad(quadMat(`
      uniform sampler2D tDepth; uniform vec2 uSun; uniform float uAspect; uniform float uNear; uniform float uFar; varying vec2 vUv;
      float skyAt(vec2 uv){ if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.45; return smoothstep(0.99975, 0.99999, textureLod(tDepth, uv, 0.0).x); }
      void main(){
        const int N = 40;
        vec2 st = (uSun - vUv) * 0.62 / float(N);
        float dith = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        vec2 uv = vUv + st * dith; float acc = 0.0, ag = 0.0, w = 1.0, ws = 0.0;
        for (int i = 0; i < N; i++) { uv += st; vec2 d2 = (uv - uSun) * vec2(uAspect, 1.0); float gl = exp(-dot(d2, d2) * 4.0) * w; acc += skyAt(uv) * gl; ag += gl; ws += w; w *= 0.969; }
        // f = share of open sky along the path: shafts live where it is partly blocked
        float f = acc / max(ag, 1e-4), glow = ag / ws, shaft = pow(max(f * (1.0 - f) * 4.0, 0.0), 1.5);
        float r = length((vUv - uSun) * vec2(uAspect, 1.0)), z = textureLod(tDepth, vUv, 0.0).x;
        float a = glow * (shaft * 0.9 + f * 0.12) * (1.0 - smoothstep(0.1, 1.4, r)) * (1.0 - 0.75 * smoothstep(0.99975, 0.99999, z)) * smoothstep(7.0, 30.0, uNear * uFar / (uFar - z * (uFar - uNear)));
        gl_FragColor = vec4(a, 0.0, 0.0, 1.0);
      }`, this.uniforms));
  }
  setSize(w, h) { this.rt.setSize(Math.max(2, Math.ceil(w / 2)), Math.max(2, Math.ceil(h / 2))); }
  render(renderer) { renderer.setRenderTarget(this.rt); this.quad.render(renderer); }
  dispose() { this.rt.dispose(); this.quad.material.dispose(); this.quad.dispose(); }
}

// ---------------------------------------------------------------- the print
export class PrintPass extends Pass {
  constructor(glow, rays) {
    super();
    this.glow = glow; this.rays = rays; this.needsSwap = false;
    this.uniforms = {
      tDiffuse: { value: null }, tGlow: { value: null }, tRays: { value: null }, uPx: { value: new THREE.Vector2(1, 1) },
      uExp: { value: 1 }, uGlow: { value: 0 }, uRays: { value: new THREE.Color(0, 0, 0) }, uVig: { value: 0.2 }, uSharp: { value: 0.5 },
      uSat: { value: 1.12 }, uFull: { value: 1.12 }, uSpot: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uShadow: { value: new THREE.Vector3(0.985, 1, 1.03) }, uLight: { value: new THREE.Vector3(1.02, 1, 0.97) }, uLift: { value: 0 }, uTime: { value: 0 },
    };
    this.material = quadMat(`
      uniform sampler2D tDiffuse; uniform sampler2D tGlow; uniform sampler2D tRays; uniform vec2 uPx;
      uniform float uExp; uniform float uGlow; uniform vec3 uRays; uniform float uVig; uniform float uSharp; uniform float uSat; uniform float uFull; uniform vec4 uSpot[3]; uniform vec3 uShadow; uniform vec3 uLight; uniform float uLift; uniform float uTime;
      varying vec2 vUv;
      vec3 squash(vec3 c){ return c / (1.0 + max(c.r, max(c.g, c.b))); }
      vec3 unsquash(vec3 c){ return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.02); }
      vec3 get(vec2 uv){ return squash(max(texture2D(tDiffuse, uv).rgb, 0.0)); }
      // a filmic curve in three pieces: soft toe, straight middle, long shoulder (H. Uchimura's, for Gran Turismo)
      vec3 film(vec3 x){
        const float a = 1.0, m = 0.2, l = 0.35, c = 1.22;
        float l0 = (1.0 - m) * l / a, S0 = m + l0, S1 = m + a * l0, CP = -(a / (1.0 - S1));
        vec3 w0 = 1.0 - smoothstep(vec3(0.0), vec3(m), x), w2 = step(vec3(m + l0), x), w1 = 1.0 - w0 - w2;
        return m * pow(x / m, vec3(c)) * w0 + (m + a * (x - m)) * w1 + (1.0 - (1.0 - S1) * exp(CP * (x - S0))) * w2;
      }
      void main(){
        vec3 c = get(vUv);
        if (uSharp > 0.001) {
          // sharpen only where there is room to: no halos around bright edges
          vec3 n = get(vUv + vec2(0.0, uPx.y)), s = get(vUv - vec2(0.0, uPx.y)), e = get(vUv + vec2(uPx.x, 0.0)), w = get(vUv - vec2(uPx.x, 0.0));
          vec3 mn = min(c, min(min(n, s), min(e, w))), mx = max(c, max(max(n, s), max(e, w)));
          vec3 k = -sqrt(clamp(min(mn, 1.0 - mx) / max(mx, 1e-4), 0.0, 1.0)) * uSharp * 0.2;
          c = clamp((c + (n + s + e + w) * k) / (1.0 + 4.0 * k), 0.0, 0.98);
        }
        c = unsquash(c);
        c += texture2D(tGlow, vUv).rgb * uGlow;
        c += uRays * texture2D(tRays, vUv).r;
        vec2 d = vUv - 0.5; c *= uExp * (1.0 - dot(d, d) * uVig * 2.2);
        // half by channel (bright colours drift to white, like film), half by brightness (the hue stays true)
        vec3 pc = film(c); float L = dot(c, vec3(0.2126, 0.7152, 0.0722)), T = film(vec3(L)).r;
        vec3 hp = c / max(L, 1e-5) * T; float mx = max(hp.r, max(hp.g, hp.b)); if (mx > 1.0) hp = T + (hp - T) * ((1.0 - T) / max(mx - T, 1e-5));
        vec3 o = mix(pc, hp, 0.45); L = dot(o, vec3(0.2126, 0.7152, 0.0722));
        // where the valley has lost its colours (chapter 5), a few round places keep them: around Arin, a Guardian, a verse
        float sat = uSat; if (uSat < uFull) { float k = 0.0, asp = uPx.y / uPx.x; for (int i = 0; i < 3; i++) { vec4 q = uSpot[i]; float dd = length((vUv - q.xy) * vec2(asp, 1.0)); k = max(k, q.w * smoothstep(q.z, q.z * 0.4, dd)); } sat = mix(uSat, uFull, k); }
        o = max(L + (o - L) * sat, 0.0) * mix(uShadow, uLight, clamp(L * 1.6, 0.0, 1.0)) + uLift * pow(1.0 - clamp(L, 0.0, 1.0), 4.0);
        o = mix(o * 12.92, 1.055 * pow(max(o, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, o));
        o += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
        gl_FragColor = vec4(o, 1.0);
      }`, this.uniforms);
    this.quad = new FullScreenQuad(this.material);
  }
  setSize(w, h) { this.uniforms.uPx.value.set(1 / Math.max(1, w), 1 / Math.max(1, h)); }
  render(renderer, writeBuffer, readBuffer) {
    const u = this.uniforms;
    u.tDiffuse.value = readBuffer.texture; u.uExp.value = renderer.toneMappingExposure;
    u.tGlow.value = this.glow.texture; u.uGlow.value = this.glow.enabled ? this.glow.strength : 0;
    u.tRays.value = this.rays.rt.texture; if (this.rays.enabled) u.uRays.value.copy(this.rays.color).multiplyScalar(this.rays.uniforms.uOn.value); else u.uRays.value.setRGB(0, 0, 0);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
  dispose() { this.material.dispose(); this.quad.dispose(); }
}
