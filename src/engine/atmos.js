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
  uSnow: { value: new THREE.Vector4(0, 1, 0, 0) }, // depth of the snow (0..1), how much its crystals sparkle, autumn (0..1), spring (0..1)
  uCloudP: { value: new THREE.Vector4(0, 0, 1 / 620, 0) }, // drift x and z, scale, how dark the cloud shadows are
};
// indoors: none of the above
export function indoorAir() { ATMOS.uAirP.value.set(0, 0, 0, 6); ATMOS.uCloudP.value.w = 0; const s = ATMOS.uSnow.value; s.x = s.z = s.w = 0; }
// the colour of a leaf in the season: r is what makes one tree unlike the next (also when it turns), ever = 1 for evergreens
export const SEASON = `
vec3 seasonLeaf( vec3 c, float r, float ever ) {
	if ( uSnow.z + uSnow.w < 0.001 ) return c;
	float l = dot( c, vec3( 0.3, 0.6, 0.1 ) ), q = r * 0.6;
	float a = smoothstep( q, q + 0.4, uSnow.z ) * ( 1.0 - ever * 0.9 ), p = smoothstep( q, q + 0.4, uSnow.w ) * ( 1.0 - ever ); if ( ever < 0.0 ) { p = uSnow.w; r = 0.9; }
	vec3 gold = vec3( 2.1, 1.12, 0.1 ), amber = vec3( 2.35, 0.68, 0.07 ), red = vec3( 2.0, 0.24, 0.1 ), olive = vec3( 1.25, 1.02, 0.16 );
	vec3 t = r < 0.3 ? mix( gold, amber, r * 1.6 ) : r < 0.6 ? amber : r < 0.84 ? mix( red, amber, l * 0.9 ) : olive;
	c = mix( c, t * ( pow( l, 0.82 ) * 0.92 + 0.014 ), a );
	vec3 b = r < 0.4 ? mix( vec3( 0.8, 0.2, 0.36 ), vec3( 1.0, 0.62, 0.74 ), smoothstep( 0.04, 0.4, l ) ) : r < 0.55 ? mix( vec3( 0.62, 0.46, 0.5 ), vec3( 1.0, 0.94, 0.92 ), smoothstep( 0.04, 0.35, l ) ) : c * vec3( 1.12, 1.3, 0.8 );
	return mix( c, b, p );
}`;
// creatures, clothes and carried things: the snow slides off them
export function noSnow(root) { root.traverse((o) => { for (const m of o.material ? [].concat(o.material) : []) if (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) m.defines = { ...m.defines, NOSNOW: '' }; }); return root; }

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
uniform sampler2D uCloudTex; uniform vec4 uCloudP; uniform vec4 uSnow;
` + C.lights_pars_begin;

// snow settles on whatever faces the sky, first in flecks and then as a cover with soft edges; it hides the relief below
C.emissivemap_fragment = `
#ifndef NOSNOW
if ( uSnow.x > 0.001 ) {
	mat3 snV = mat3( viewMatrix ); vec3 snP = cameraPosition - vViewPosition * snV, snN = normalize( normal * snV );
	float sn1 = texture2D( uCloudTex, snP.xz * 0.043 ).r, sn2 = texture2D( uCloudTex, snP.xz * 0.61 + snP.y * 0.2 ).r;
	float snE = 1.0 - uSnow.x, snU = snN.y + ( sn1 - 0.5 ) * 0.5 + ( sn2 - 0.5 ) * 0.7;
	float snA = smoothstep( 0.36 + snE * 1.1, 0.6 + snE * 1.1, snU ) * smoothstep( 0.02, 0.34, snP.y + ( sn2 - 0.5 ) * 0.3 );
	diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.68, 0.79, 0.95 ), vec3( 0.82, 0.91, 1.0 ), 0.55 + 0.45 * smoothstep( 0.35, 0.65, sn1 * 0.6 + sn2 * 0.4 ) ), snA * 0.96 );
	normal = normalize( mix( normal, viewMatrix[ 1 ].xyz + snV * vec3( sn2 - 0.5, 0.0, sn1 - 0.5 ) * 0.3, snA * 0.45 ) );
	#ifdef STANDARD
	roughnessFactor = mix( roughnessFactor, 0.72, snA ); metalnessFactor *= 1.0 - snA;
	#endif
	float snD = length( vViewPosition );
	if ( snA > 0.6 && snD < 26.0 ) {
		vec2 snC = floor( snP.xz * 38.0 ); float snH = fract( sin( dot( snC, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
		totalEmissiveRadiance += vec3( 0.9, 0.95, 1.0 ) * smoothstep( 0.965, 1.0, fract( snH * 17.0 + dot( vViewPosition / snD, vec3( 3.1, 2.3, 1.7 ) ) * 4.0 ) ) * step( 0.93, snH ) * uSnow.y * ( 1.0 - snD / 26.0 ) * 0.9;
	}
}
#ifndef NOLITTER
if ( uSnow.z + uSnow.w > 0.001 ) {
	mat3 liV = mat3( viewMatrix ); vec3 liP = cameraPosition - vViewPosition * liV, liN = normalize( normal * liV ); float liD = length( vViewPosition ), liA = max( uSnow.z, uSnow.w );
	float liC = texture2D( uCloudTex, liP.xz * 0.037 + 0.4 ).r * 0.55 + texture2D( uCloudTex, liP.xz * 0.23 ).r * 0.45;
	liC = smoothstep( 0.33, 0.6, liC ) * liA * smoothstep( 0.55, 0.85, liN.y ) * smoothstep( 0.15, 0.5, liP.y );
	bool liPet = uSnow.w > uSnow.z; vec3 liFar = liPet ? vec3( 0.95, 0.62, 0.7 ) : vec3( 0.6, 0.23, 0.05 );
	if ( liD < 34.0 && liC > 0.01 ) {
		for ( int i = 0; i < 2; i ++ ) {
			float liS = ( liPet ? 9.0 : 4.2 ) + float( i ) * 1.7; vec2 liQ = ( liP.xz + float( i ) * 3.7 + liP.y * 0.13 ) * liS, liI = floor( liQ );
			vec4 liH = fract( sin( vec4( dot( liI, vec2( 12.99, 78.23 ) ), dot( liI, vec2( 39.35, 11.14 ) ), dot( liI, vec2( 73.16, 52.24 ) ), dot( liI, vec2( 27.17, 91.32 ) ) ) ) * 43758.545 );
			if ( liH.x > liC * ( liPet ? 0.8 : 0.95 ) ) continue;
			vec2 liU = liQ - liI - 0.5 - ( liH.yz - 0.5 ) * 0.3; float liT = liH.w * 6.283; liU = vec2( liU.x * cos( liT ) - liU.y * sin( liT ), liU.x * sin( liT ) + liU.y * cos( liT ) ) * 2.9;
			float liE = abs( liU.x ) - 0.55 * ( 1.0 - liU.y * liU.y ), liW = fwidth( liQ.x ) * 2.9 + 0.03;
			if ( abs( liU.y ) > 1.0 ) continue;
			vec3 liK = liPet ? mix( vec3( 0.95, 0.5, 0.62 ), vec3( 1.0, 0.86, 0.9 ), liH.y ) : liH.y < 0.35 ? vec3( 0.85, 0.42, 0.04 ) : liH.y < 0.7 ? vec3( 0.7, 0.2, 0.025 ) : liH.y < 0.88 ? vec3( 0.42, 0.05, 0.025 ) : vec3( 0.26, 0.14, 0.05 );
			diffuseColor.rgb = mix( diffuseColor.rgb, liK * ( 0.75 + 0.45 * liH.z ) * ( 1.0 - 0.3 * smoothstep( 0.12, 0.0, abs( liU.x ) ) ), ( 1.0 - smoothstep( -liW, liW * 0.5, liE ) ) * ( 1.0 - smoothstep( 20.0, 34.0, liD ) ) );
		}
	}
	diffuseColor.rgb = mix( diffuseColor.rgb, liFar * 0.8, liC * 0.3 * smoothstep( 14.0, 34.0, liD ) );
}
#endif
#endif
` + C.emissivemap_fragment;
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
