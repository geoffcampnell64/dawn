// The Earth, ray-traced in one fragment shader from NASA Blue Marble (day) + Black Marble (night lights).
// Everything is in the Earth-fixed frame: the camera sits over (lat, lon) at `alt` (Earth radii) and tilts
// `pitch` degrees from straight down toward `heading`; the Sun sits over (decl, sunLon).
// Used by P1-002 (night side, terminator off right), P7-024 (the terminator arrives), P1-019/020 (limb cards)
// and the end of the Powers-of-Ten field pull-out.
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {H, W} from '../lib/theme';

const frag = `
precision highp float;
uniform sampler2D day; uniform sampler2D night;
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
  vec2 p = (vUv * 2. - 1.) * vec2(aspect, 1.) * tan(fov * .5);
  vec3 rd = normalize(camRot * normalize(vec3(p, -1.)));
  vec3 ro = camPos;
  float b = dot(ro, rd), c = dot(ro, ro) - 1., disc = b * b - c;
  vec3 col = vec3(0.);
  vec3 moon = vec3(0.);
  // closest approach of the ray to the centre, for the atmosphere shell
  float tc = max(-b, 0.); vec3 pc = ro + rd * tc; float hgt = length(pc) - 1.;
  vec3 sN = normalize(pc);
  float sunUp = dot(sN, sun);
  if (disc > 0. && -b - sqrt(disc) > 0.) {
    float tt = -b - sqrt(disc); vec3 n = normalize(ro + rd * tt);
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
  col += (h(vUv * vec2(1920., 1080.) + t * 91.7) - .5) * .03;   // grain
  outColor = vec4(col, 1.);
}`;
const vert = `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const rad = (d: number) => (d * Math.PI) / 180;
// Earth-fixed unit vector: -x toward lon 90E, y north, -z toward lon 0 (matches the shader's lookup)
const unit = (lat: number, lon: number) =>
  new THREE.Vector3(-Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.cos(rad(lon)));

export type EarthProps = {
  lat?: number; lon?: number; alt?: number; pitch?: number; heading?: number; roll?: number; fov?: number;
  decl?: number; sunLon?: number;
  dLon?: number; dSun?: number; dAlt?: number; dPitch?: number;   // change over the shot
  grade?: number; lights?: number; exposure?: number; dawn?: number;
};

export const Earth: React.FC<EarthProps> = ({
  lat = 30, lon = 20, alt = 0.08, pitch = 58, heading = 90, roll = 0, fov = 50,
  decl = -20, sunLon = 115, dLon = 3, dSun = 0, dAlt = 0, dPitch = 0, grade = 0.4, lights = 1, exposure = 1, dawn = 0,
}) => {
  const frame = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('earth textures'));
  const [ready, setReady] = useState(false);
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true}); renderer.setSize(W, H, false);
    const uni = {day: {value: null as THREE.Texture | null}, night: {value: null as THREE.Texture | null},
      camPos: {value: new THREE.Vector3()}, camRot: {value: new THREE.Matrix3()}, fov: {value: rad(fov)}, aspect: {value: W / H},
      sun: {value: new THREE.Vector3()}, t: {value: 0}, grade: {value: grade}, lights: {value: lights}, exposure: {value: exposure}, dawn: {value: dawn}};
    const mat = new THREE.ShaderMaterial({uniforms: uni, vertexShader: vert, fragmentShader: frag, glslVersion: THREE.GLSL3});
    const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    return {renderer, scene, camera: new THREE.Camera(), uni};
  }, [fov]);   // the renderer is built once; per-frame values are uniforms (rebuilding it every frame made the move stutter)
  useLayoutEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all([L.loadAsync(staticFile('earth/earth-blue-marble.jpg')), L.loadAsync(staticFile('earth/earth-night.jpg'))]).then(([a, b]) => {
      for (const x of [a, b]) { x.colorSpace = THREE.NoColorSpace; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 8; x.wrapS = THREE.RepeatWrapping; x.flipY = true; }
      rig.uni.day.value = a; rig.uni.night.value = b; setReady(true); continueRender(handle);
    });
  }, [rig, handle]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  useLayoutEffect(() => {
    if (!ready) return;
    const u = frame / Math.max(1, durationInFrames - 1), e = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
    const cl = lon + dLon * e, a = alt + dAlt * e, pt = pitch + dPitch * e;
    const N = unit(lat, cl);
    const north = new THREE.Vector3(0, 1, 0).sub(N.clone().multiplyScalar(N.y)).normalize();
    const east = new THREE.Vector3().crossVectors(north, N).normalize();
    const hd = rad(heading); const dir = north.clone().multiplyScalar(Math.cos(hd)).add(east.clone().multiplyScalar(Math.sin(hd)));
    const fwd = N.clone().multiplyScalar(-Math.cos(rad(pt))).add(dir.clone().multiplyScalar(Math.sin(rad(pt)))).normalize();
    let up = N.clone().sub(fwd.clone().multiplyScalar(N.dot(fwd))).normalize();
    if (pt < 5) up = dir.clone();
    const right = new THREE.Vector3().crossVectors(fwd, up).normalize();
    up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    if (roll) { const r = rad(roll); const r2 = right.clone().multiplyScalar(Math.cos(r)).add(up.clone().multiplyScalar(Math.sin(r))); up = new THREE.Vector3().crossVectors(r2, fwd); right.copy(r2); }
    rig.uni.camPos.value.copy(N.multiplyScalar(1 + a));
    rig.uni.camRot.value.set(right.x, up.x, -fwd.x, right.y, up.y, -fwd.y, right.z, up.z, -fwd.z);
    rig.uni.sun.value.copy(unit(decl, sunLon + dSun * e));
    rig.uni.t.value = frame / 24; rig.uni.grade.value = grade; rig.uni.lights.value = lights; rig.uni.exposure.value = exposure; rig.uni.dawn.value = dawn;
    rig.renderer.render(rig.scene, rig.camera);
  }, [frame, ready, rig, lat, lon, alt, pitch, heading, roll, decl, sunLon, dLon, dSun, dAlt, dPitch, durationInFrames, grade, lights, exposure, dawn]);
  return <AbsoluteFill style={{background: '#000'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
