// The Part Six Earth: the approved Earth shader (earth/Earth.tsx, copied so this folder stays independent) plus one layer:
// NASA GISTEMP v4 gridded temperature anomalies (SVS 5603, equirectangular, one frame per year in public/p6/gistemp/yNNN.jpg,
// NNN = year - 1880), drawn on the same sphere in NASA's own colours. The globe reads public/p6/gistemp_s5/: the same frames with
// the 2-degree cells smoothed (masked Gaussian, no-data grey kept apart, coast/border hairlines re-laid softly) and averaged over
// five years (the year shown and the four before), so a fast year run reads as a tide, not a flicker. `year` may be fractional:
// the shader cross-fades the two neighbouring years (or year -> year2 by yearT). Every value is set per frame by the caller (no internal
// easing), so one continuous camera move can run from the Part card out to the whole measured planet.
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {H, W} from '../lib/theme';
import {SPACE, lut} from '../lib/thermal';

const frag = `
precision highp float;
uniform sampler2D day; uniform sampler2D night; uniform sampler2D heatLut; uniform sampler2D anom; uniform sampler2D anom2; uniform float anomT; uniform float anomMix;
uniform float heat; uniform float heatR; uniform vec2 shift;
uniform vec3 camPos; uniform mat3 camRot; uniform float fov; uniform float aspect;
uniform vec3 sun; uniform float t; uniform float grade; uniform float lights; uniform float exposure; uniform float dawn;
in vec2 vUv; out vec4 outColor;
const float PI = 3.14159265;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 eq(sampler2D s, vec3 n){
  // equirect lookup with seam-safe gradients (no line at lon = 180)
  float lon = atan(-n.x, -n.z), lat = asin(clamp(n.y, -1., 1.));
  vec2 uv = vec2(lon / (2. * PI) + .5, .5 + lat / PI);
  vec2 uv2 = vec2(fract(uv.x + .5), uv.y);
  vec2 dx = dFdx(uv), dy = dFdy(uv), dx2 = dFdx(uv2), dy2 = dFdy(uv2);
  if (dot(dx2, dx2) + dot(dy2, dy2) < dot(dx, dx) + dot(dy, dy)) { dx = dx2; dy = dy2; }
  return textureGrad(s, uv, dx, dy);
}
void main(){
  vec2 q = vUv - shift;                                         // lens shift: slides the picture, no perspective change
  vec2 p = (q * 2. - 1.) * vec2(aspect, 1.) * tan(fov * .5);
  vec3 rd = normalize(camRot * normalize(vec3(p, -1.)));
  vec3 ro = camPos;
  float b = dot(ro, rd), c = dot(ro, ro) - 1., disc = b * b - c;
  vec3 col = vec3(0.);
  vec3 moon = vec3(0.);
  float hv = .08;                                                // heat value: the dusty ground
  float hm = 0.;                                                 // heat mask (the bloom)
  vec3 anC = vec3(0.); float hitA = 0.;
  // closest approach of the ray to the centre, for the atmosphere shell
  float tc = max(-b, 0.); vec3 pc = ro + rd * tc; float hgt = length(pc) - 1.;
  vec3 sN = normalize(pc);
  float sunUp = dot(sN, sun);
  if (disc > 0. && -b - sqrt(disc) > 0.) {
    float tt = -b - sqrt(disc); vec3 n = normalize(ro + rd * tt);
    anC = mix(eq(anom, n).rgb, eq(anom2, n).rgb, anomT) * (.78 + .22 * clamp(dot(n, -rd), 0., 1.)); hitA = 1.;
    float mu = dot(n, sun);
    vec3 d = eq(day, n).rgb; d = pow(d, vec3(2.2));            // to linear
    vec3 nl = eq(night, n).rgb; float nlum = min(nl.r, nl.g);                                   // the base map is blue; lights are grey
    nl = vec3(1.) * pow(smoothstep(.10, .6, nlum), 1.3);             // lights only: drop the map's blue base
    float lit = smoothstep(-.02, .25, mu);
    float twilight = exp(-pow(mu / .06, 2.));                  // a narrow warm band at the terminator
    vec3 dayc = d * (lit * 1.25) + d * vec3(1., .45, .2) * twilight * .35;
    // city lights: warm sodium, only on the dark side, a faint flicker-free bloom from the mip
    float darkness = smoothstep(.08, -.12, mu);
    vec3 cityL = nl * vec3(1., .62, .30) * 1.6 * lights * darkness;
    // atmosphere looking through the edge of the disc: haze builds toward the limb
    float view = clamp(dot(n, -rd), 0., 1.);
    float haze = pow(1. - view, 3.);
    vec3 air = vec3(.30, .52, 1.) * haze * (lit * .55 + twilight * .2);
    moon = d * vec3(.55, .7, 1.) * .018 * darkness;                  // faint moonlit land so coasts read
    col = moon + dayc * (1. - haze * .4) + cityL * (1. - haze * .7) + air;
    // heat vision of the same Earth: the edge burns red, the body is the photo's own albedo (land/cloud sage, ocean indigo),
    // city lights run hot. The bloom starts at the limb and spreads inward with heatR.
    float al = smoothstep(.03, .38, dot(pow(d, vec3(1. / 2.2)), vec3(.299, .587, .114)));
    float body = .985 - .2 * al;
    body = mix(body, .69, clamp(dot(nl, vec3(.33)) * lights * 1.4, 0., 1.) * darkness);
    float depth = 1. - pow(1. - view, .5);                           // 0 at the limb, 1 at the centre of the disc
    hv = mix(.57, body, smoothstep(0., .35, depth));
    hm = smoothstep(heatR, heatR - .25, depth);
  }
  // the limb: a thin shell, blue on the day side, deep red at the terminator, almost nothing at night
  float shell = exp(-max(hgt, 0.) / .010) * step(0., hgt);
  vec3 limbC = mix(vec3(.55, .08, .04), vec3(.35, .62, 1.), smoothstep(-.05, .25, sunUp));
  col += limbC * shell * smoothstep(-.25, .05, sunUp) * .9;
  // sun just behind the limb: forward scatter in the shell (first light), never a flare
  float fw = pow(max(dot(rd, sun), 0.), 70.);
  if (disc <= 0. || -b - sqrt(disc) <= 0.) col += vec3(1., .52, .22) * fw * (exp(-max(hgt, 0.) / .010) + .25 * exp(-max(hgt, 0.) / .04)) * dawn;
  // airglow: the night horizon is a faint green-blue line, as in ISS night photos
  float glow = exp(-abs(hgt - .008) / .0022) * step(-.002, hgt);
  col += vec3(.10, .26, .20) * glow * smoothstep(.1, -.2, sunUp) * .55;
  col *= exposure;
  // grade: toward the cool pre-dawn of Part One, warm lights survive
  float lum = dot(col, vec3(.299, .587, .114));
  col = mix(col, mix(vec3(lum * .8, lum * .9, lum * 1.05), col, smoothstep(.2, .7, lum)), grade);
  col = col / (1. + col * .35);                                 // soft shoulder, no clipping
  col = pow(col, vec3(1. / 2.2));
  if (heat > 0.) {
    if (disc <= 0. || -b - sqrt(disc) <= 0.) {                   // outside: the haze above the burning edge, then the ground
      hv = max(.08, .57 * exp(-max(hgt, 0.) / .05));
      hm = smoothstep(.15, 1.1, heatR);
    }
    vec3 hc = texture(heatLut, vec2(clamp(hv, .002, .998), .5)).rgb;
    col = mix(col, hc, clamp(hm * heat, 0., 1.));
  }
  col = mix(col, anC, anomMix * hitA);                          // NASA GISTEMP anomaly map on the same sphere (its own colours)
  col += (h(vUv * vec2(1920., 1080.) + t * 91.7) - .5) * .03;   // grain
  outColor = vec4(col, 1.);
}`;
const vert = `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const rad = (d: number) => (d * Math.PI) / 180;
const unit = (lat: number, lon: number) =>
  new THREE.Vector3(-Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.cos(rad(lon)));
const heatTex = () => {
  const L = lut(SPACE), px = new Uint8Array(1024 * 4);
  for (let i = 0; i < 1024; i++) { px[i * 4] = L[i * 3]; px[i * 4 + 1] = L[i * 3 + 1]; px[i * 4 + 2] = L[i * 3 + 2]; px[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(px, 1024, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};
const prep = (x: THREE.Texture) => { x.colorSpace = THREE.NoColorSpace; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 8; x.wrapS = THREE.RepeatWrapping; x.flipY = true; return x; };

export type GlobeProps = {
  lat: number; lon: number; alt: number; pitch: number; heading: number; fov?: number; decl: number; sunLon: number;
  heat: number; heatR: number; shiftX: number; shiftY: number; lights?: number; dawn?: number; anomMix: number; year: number; year2?: number; yearT?: number;
};
export const Globe: React.FC<GlobeProps> = ({lat, lon, alt, pitch, heading, fov = 50, decl, sunLon, heat, heatR, shiftX, shiftY, lights = 1, dawn = 0, anomMix, year, year2, yearT}) => {
  const frame = useCurrentFrame();
  const host = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('p6 globe textures'));
  const [ready, setReady] = useState(false);
  const cache = useRef<Map<number, THREE.Texture>>(new Map());
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true}); renderer.setSize(W, H, false);
    const uni = {day: {value: null as THREE.Texture | null}, night: {value: null as THREE.Texture | null}, anom: {value: null as THREE.Texture | null}, anom2: {value: null as THREE.Texture | null}, anomT: {value: 0}, anomMix: {value: 0},
      camPos: {value: new THREE.Vector3()}, camRot: {value: new THREE.Matrix3()}, fov: {value: rad(fov)}, aspect: {value: W / H},
      sun: {value: new THREE.Vector3()}, t: {value: 0}, grade: {value: 0}, lights: {value: lights}, exposure: {value: 1}, dawn: {value: dawn},
      heat: {value: 0}, heatR: {value: 0}, shift: {value: new THREE.Vector2()}, heatLut: {value: heatTex()}};
    const mat = new THREE.ShaderMaterial({uniforms: uni, vertexShader: vert, fragmentShader: frag, glslVersion: THREE.GLSL3});
    const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    return {renderer, scene, camera: new THREE.Camera(), uni};
  }, [fov]);
  useLayoutEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all([L.loadAsync(staticFile('earth/earth-blue-marble.jpg')), L.loadAsync(staticFile('earth/earth-night.jpg'))]).then(([a, b]) => {
      rig.uni.day.value = prep(a); rig.uni.night.value = prep(b); rig.uni.anom.value = prep(a); rig.uni.anom2.value = a; setReady(true); continueRender(handle);
    });
  }, [rig, handle]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  // the two anomaly frames around this (fractional) year, loaded on demand, a few kept
  // (or, with year2/yearT, a dissolve between any two years)
  const cl = (y: number) => Math.max(0, Math.min(145, y - 1880));
  const yf = cl(year);
  const yi = year2 === undefined ? Math.floor(yf) : Math.round(yf);
  const yj = year2 === undefined ? Math.min(145, yi + 1) : Math.round(cl(year2));
  const yt = year2 === undefined ? yf - yi : (yearT ?? 0);
  const [texReady, setTexReady] = useState(-1);
  useLayoutEffect(() => {
    if (anomMix <= 0) return;
    const need = [yi, yj].filter((k, n, A) => A.indexOf(k) === n && !cache.current.has(k));
    if (!need.length) { setTexReady(yi * 1000 + yj); return; }
    const hd = delayRender('gistemp ' + need.join(','));
    Promise.all(need.map((k) => new THREE.TextureLoader().loadAsync(staticFile(`p6/gistemp_s5/y${String(k).padStart(3, '0')}.jpg`)).then((tx) => { cache.current.set(k, prep(tx)); }))).then(() => {
      for (const k of [...cache.current.keys()]) { if (cache.current.size <= 8) break; if (k !== yi && k !== yj) { cache.current.get(k)!.dispose(); cache.current.delete(k); } }
      setTexReady(yi * 1000 + yj); continueRender(hd);
    });
  }, [yi, yj, anomMix > 0]); // eslint-disable-line
  useLayoutEffect(() => {
    if (!ready) return;
    const N = unit(lat, lon);
    const north = new THREE.Vector3(0, 1, 0).sub(N.clone().multiplyScalar(N.y)).normalize();
    const east = new THREE.Vector3().crossVectors(north, N).normalize();
    const hd = rad(heading); const dir = north.clone().multiplyScalar(Math.cos(hd)).add(east.clone().multiplyScalar(Math.sin(hd)));
    const fwd = N.clone().multiplyScalar(-Math.cos(rad(pitch))).add(dir.clone().multiplyScalar(Math.sin(rad(pitch)))).normalize();
    let up = N.clone().sub(fwd.clone().multiplyScalar(N.dot(fwd))).normalize();
    if (pitch < 5) up = dir.clone();
    const right = new THREE.Vector3().crossVectors(fwd, up).normalize();
    up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    rig.uni.camPos.value.copy(N.multiplyScalar(1 + alt));
    rig.uni.camRot.value.set(right.x, up.x, -fwd.x, right.y, up.y, -fwd.y, right.z, up.z, -fwd.z);
    rig.uni.sun.value.copy(unit(decl, sunLon));
    const tx = cache.current.get(yi), tx2 = cache.current.get(yj) ?? tx;
    if (tx && tx2) { rig.uni.anom.value = tx; rig.uni.anom2.value = tx2; }
    rig.uni.anomT.value = yt; rig.uni.anomMix.value = tx && tx2 ? anomMix : 0;
    rig.uni.t.value = frame / 24; rig.uni.lights.value = lights; rig.uni.dawn.value = dawn;
    rig.uni.heat.value = heat; rig.uni.heatR.value = heatR; rig.uni.shift.value.set(shiftX / W, -shiftY / H);
    rig.renderer.render(rig.scene, rig.camera);
  }, [frame, ready, texReady, rig, lat, lon, alt, pitch, heading, decl, sunLon, lights, dawn, heat, heatR, shiftX, shiftY, anomMix, yi, yj, yt]);
  return <AbsoluteFill style={{background: '#000'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
