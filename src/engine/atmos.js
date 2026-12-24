// The air of the valley, shared by every material in the game. three.js mixes a flat fog colour by distance; here the
// open air thickens gently with distance, warms up towards the sun and gathers into a low mist in the hollows, and the
// shadows of the clouds slide over the ground. Indoors (uAirP.x = 0) the fog stays the plain one.
// Works by rewriting a few of three's shader chunks and handing the shared values to every material as it compiles.
import * as THREE from 'three';

export const ATMOS = {
  uAirSun: { value: new THREE.Color(0, 0, 0) }, // the colour of the air towards the sun
  uAirDir: { value: new THREE.Vector3(0, 1, 0) }, // where the sun is
  uAirP: { value: new THREE.Vector4(0, 0, 0, 6) }, // open air (0/1), density of the mist, its top (m), its thickness (m)
  uCloudTex: { value: null }, // how covered the sky is, tileable
  uCloudP: { value: new THREE.Vector4(0, 0, 1 / 620, 0) }, // drift x and z, scale, how dark the cloud shadows are
};
// indoors: none of the above
export function indoorAir() { ATMOS.uAirP.value.set(0, 0, 0, 6); ATMOS.uCloudP.value.w = 0; }

const C = THREE.ShaderChunk;
C.fog_pars_vertex = `
#ifdef USE_FOG
	varying vec3 vFogRay;
#endif`;
C.fog_vertex = `
#ifdef USE_FOG
	vFogRay = mvPosition.xyz * mat3( viewMatrix );
#endif`;
C.fog_pars_fragment = `
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying vec3 vFogRay;
	uniform vec3 uAirSun; uniform vec3 uAirDir; uniform vec4 uAirP;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`;
C.fog_fragment = `
#ifdef USE_FOG
	{
		float airD = length( vFogRay );
		#ifdef FOG_EXP2
			float fogFactor = 1.0 - exp( - fogDensity * fogDensity * airD * airD );
		#else
			float fogFactor = smoothstep( fogNear, fogFar, airD );
		#endif
		vec3 airC = fogColor;
		#ifndef FOG_EXP2
		if ( uAirP.x > 0.5 ) {
			float fd = max( airD - fogNear * 0.4, 0.0 ) / fogFar;
			float hz = pow( fd, 1.6 ) * 0.62 * mix( 1.0, 0.5, smoothstep( 15.0, 170.0, cameraPosition.y + vFogRay.y ) );
			fogFactor = hz / ( 1.0 + hz );
			float mk = 1.0 / uAirP.w, mt = clamp( vFogRay.y * mk, -30.0, 30.0 );
			float mi = abs( mt ) > 1e-3 ? ( 1.0 - exp( - mt ) ) / mt : 1.0;
			float mist = 1.0 - exp( - uAirP.y * exp( clamp( ( uAirP.z - cameraPosition.y ) * mk, -30.0, 1.5 ) ) * mi * airD );
			fogFactor = 1.0 - ( 1.0 - fogFactor ) * ( 1.0 - mist * 0.85 );
			float s = max( dot( vFogRay / max( airD, 1e-3 ), uAirDir ), 0.0 );
			airC = mix( fogColor, uAirSun, 0.25 * s * s + 0.75 * pow( s, 9.0 ) );
		}
		#endif
		gl_FragColor.rgb = mix( gl_FragColor.rgb, airC, fogFactor );
	}
#endif`;

// cloud shadows: only where there is a sun that casts shadows (the valley), read from the same map as the clouds
C.lights_pars_begin = `
uniform sampler2D uCloudTex; uniform vec4 uCloudP;
` + C.lights_pars_begin;
C.lights_fragment_begin = C.lights_fragment_begin
  .replace('DirectionalLight directionalLight;', `DirectionalLight directionalLight;
	float cloudLight = 1.0;
	#if NUM_DIR_LIGHT_SHADOWS > 0
	if ( uCloudP.w > 0.001 ) {
		vec3 cw = cameraPosition - vViewPosition * mat3( viewMatrix );
		float cs = texture2D( uCloudTex, ( cw.xz + uCloudP.xy ) * uCloudP.z ).r;
		cloudLight = 1.0 - uCloudP.w * smoothstep( 0.46, 0.66, cs );
	}
	#endif`)
  .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= cloudLight;');

// every material receives the shared values, whether or not it customises its own shader
const share = (sh) => { for (const k in ATMOS) if (!sh.uniforms[k]) sh.uniforms[k] = ATMOS[k]; };
Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', {
  configurable: true,
  get() { return this._obc || share; },
  set(f) {
    const src = f._src || f, w = function (sh, r) { share(sh); return src.call(this, sh, r); };
    w._src = src; this._obc = w; // a copy of a material hands over the wrapped function: keep the original
  },
});
THREE.Material.prototype.customProgramCacheKey = function () { return this._obc ? this._obc._src.toString() : ''; };
