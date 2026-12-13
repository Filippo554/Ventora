import * as THREE from 'three';

// Stylised animated water: waves, fresnel, sun glint, shoreline foam using terrain height texture
export function createWater(terrain, size, y = 0) {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color('#0a2d40') },
    uShallow: { value: new THREE.Color('#2a8a88') },
    uSkyTop: { value: new THREE.Color('#5a8ac0') }, uHN: { value: terrain ? terrain.N : 2 },
    uSky: { value: new THREE.Color('#b4d6f0') },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color('#ffffff') },
    uLight: { value: 1 },
    uHeight: { value: terrain ? terrain.heightTex : null },
    uWorld: { value: size },
    uHasH: { value: terrain ? 1 : 0 },
  }]);
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, fog: true, depthWrite: false,
    vertexShader: `
      uniform float uTime; varying vec3 vW; varying vec2 vUv2;
      #include <fog_pars_vertex>
      void main(){
        vec3 p = position;
        vec4 w = modelMatrix * vec4(p,1.0);
        w.y += sin(w.x*0.35 + uTime*1.3)*0.05 + cos(w.z*0.3 + uTime*1.1)*0.05;
        vW = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uSkyTop; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uLight;
      uniform sampler2D uHeight; uniform float uWorld; uniform float uHasH; uniform float uHN;
      varying vec3 vW;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
      float waves(vec2 p){
        float h = 0.0;
        h += noise(p*0.45 + vec2(uTime*0.22, uTime*0.13)) * 0.5;
        h += noise(p*1.1 - vec2(uTime*0.31, -uTime*0.27)) * 0.28;
        h += noise(p*2.7 + vec2(-uTime*0.6, uTime*0.45)) * 0.14;
        h += noise(p*6.1 + vec2(uTime*0.9, uTime*0.7)) * 0.06;
        return h;
      }
      void main(){
        vec2 p = vW.xz;
        float e = 0.08;
        float h0 = waves(p), hx = waves(p + vec2(e, 0.0)), hz = waves(p + vec2(0.0, e));
        vec3 n = normalize(vec3((h0 - hx) / e * 0.22, 1.0, (h0 - hz) / e * 0.22));
        vec3 V = normalize(cameraPosition - vW);
        float NdV = max(dot(n, V), 0.0);
        float fres = 0.02 + 0.98 * pow(1.0 - NdV, 5.0);
        float depth = 3.0;
        if (uHasH > 0.5) {
          vec2 uv = (p + uWorld*0.5) / uWorld;
          float th = texture2D(uHeight, (uv * (uHN - 1.0) + 0.5) / uHN).r;
          depth = max(vW.y - th, 0.0);
        }
        // light absorption through the water column
        float viewDepth = depth / max(NdV, 0.25);
        vec3 absorb = mix(uShallow, uDeep, 1.0 - exp(-viewDepth * 0.55));
        // sky reflection
        vec3 R = reflect(-V, n);
        vec3 sky = mix(uSky, uSkyTop, smoothstep(-0.05, 0.35, R.y));
        vec3 col = mix(absorb * uLight, sky * 0.92, clamp(fres * 0.95, 0.0, 0.78));
        // sun glint
        vec3 Hh = normalize(uSunDir + V);
        float spec = pow(max(dot(n, Hh), 0.0), 320.0) * 3.0 + pow(max(dot(n, Hh), 0.0), 40.0) * 0.12;
        col += uSunColor * spec;
        // shoreline foam: thin broken band
        float fn = noise(p * 3.0 + uTime * 0.4) * 0.6 + noise(p * 9.0 - uTime * 0.7) * 0.4;
        float band = smoothstep(0.1, 0.0, depth - fn * 0.07);
        float ripple = smoothstep(0.7, 0.85, sin(depth * 22.0 - uTime * 2.2 + fn * 4.0) * 0.5 + 0.5) * smoothstep(0.35, 0.08, depth);
        float foam = clamp(band * 0.6 + ripple * 0.22, 0.0, 1.0) * step(0.001, depth);
        col = mix(col, vec3(0.62, 0.68, 0.7) * max(uLight, 0.3), foam);
        float alpha = clamp(1.0 - exp(-viewDepth * 1.6), 0.0, 1.0);
        alpha = clamp(max(alpha, fres) + foam, 0.0, 1.0) * smoothstep(0.0, 0.03, depth);
        gl_FragColor = vec4(col, alpha);
        #include <fog_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(size, size, 128, 128);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.renderOrder = 2;
  mesh.update = (dt, sky) => {
    uniforms.uTime.value += dt;
    uniforms.uSunDir.value.copy(sky.lightDir);
    uniforms.uSunColor.value.copy(sky.sun.color).multiplyScalar(Math.min(1, sky.sun.intensity / 2));
    uniforms.uSky.value.copy(sky.uniforms.uHorizon.value);
    if (sky.uniforms.uTop) uniforms.uSkyTop.value.copy(sky.uniforms.uTop.value);
    uniforms.uLight.value = 0.3 + Math.min(1, sky.hemi.intensity * sky.sun.intensity * 0.5 + 0.2) * 0.8;
  };
  return mesh;
}
