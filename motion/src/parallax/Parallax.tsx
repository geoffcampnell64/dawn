// 2.5D: one still + its depth map -> a slow camera move with real parallax (near layers move more than far ones).
// Moving air (fog drifting along the water, a faint haze) is added in code. No glow: the haze only lifts the blacks a touch.
// Props: image + depth (paths under public/), push (zoom over the shot), drift ([x, y] camera travel), fog band.
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {H, W} from '../lib/theme';

const frag = `
precision highp float;
uniform sampler2D img; uniform sampler2D dep; uniform float t; uniform float zoom; uniform vec2 cam; uniform float crop;
uniform float fogY; uniform float fogH; uniform float fogAmt; uniform float seed; uniform float grade;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 5; k++){ s += a*n(p); p *= 2.03; a *= .5; } return s; }
void main(){
  vec2 uv = vUv; uv.y = (uv.y - .5) * crop + .5;          // cover 16:9 from a 3:2 photo
  uv = (uv - .5) / zoom + .5;
  // parallax: a few refinement steps so near edges slide over far ones instead of smearing
  vec2 p = uv; for (int k = 0; k < 4; k++){ float d = texture2D(dep, p).r; p = uv - cam * (d - .25); }
  vec3 c = texture2D(img, p).rgb;
  float d = texture2D(dep, p).r;
  // fog: a band that drifts slowly along the water, only in the far layers
  float band = smoothstep(fogH, 0., abs(vUv.y - fogY)) * (1. - smoothstep(.15, .45, d));
  float f = fbm(vec2(vUv.x * 3.2 - t * .35, vUv.y * 9. + seed)) * fbm(vec2(vUv.x * 1.3 - t * .18 + 4., vUv.y * 4.));
  c = mix(c, vec3(.80, .78, .76), clamp(band * f * fogAmt * 2.2, 0., .55));
  // pre-dawn grade (Part One): cooler, lower, blacks kept black; warm lights survive
  float lum = dot(c, vec3(.299, .587, .114));
  vec3 cool = vec3(lum * .80, lum * .88, lum * 1.02) * .78;
  c = mix(c, mix(cool, c, smoothstep(.55, .95, lum) * .65), grade);
  // fine grain, film-like
  c += (h(vUv * vec2(1920., 1080.) + t * 91.7) - .5) * .035;
  gl_FragColor = vec4(c, 1.);
}`;
const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export const Parallax: React.FC<{image?: string; depth?: string; push?: number; drift?: [number, number]; fogY?: number; fogH?: number; fog?: number; grade?: number; aspect?: number}> = ({
  image = 'parallax/ksc_fog.jpg', depth = 'parallax/ksc_fog_depth.png', push = 0.05, drift = [0.03, 0.006], fogY = 0.45, fogH = 0.07, fog = 0.35, grade = 0, aspect = 1.5,
}) => {
  const frame = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('parallax textures'));
  const [ready, setReady] = useState(false);
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true}); renderer.setSize(W, H, false);
    const uni = {img: {value: null as THREE.Texture | null}, dep: {value: null as THREE.Texture | null}, t: {value: 0}, zoom: {value: 1}, cam: {value: new THREE.Vector2()},
      crop: {value: aspect / (W / H)}, fogY: {value: fogY}, fogH: {value: fogH}, fogAmt: {value: fog}, seed: {value: 3.1}, grade: {value: grade}};
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: uni, vertexShader: vert, fragmentShader: frag}));
    const scene = new THREE.Scene(); scene.add(mesh);
    return {renderer, scene, camera: new THREE.Camera(), uni};
  }, [fogY, fogH, fog, grade, aspect]);
  useLayoutEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all([L.loadAsync(staticFile(image)), L.loadAsync(staticFile(depth))]).then(([a, b]) => {
      a.colorSpace = THREE.NoColorSpace; a.minFilter = b.minFilter = THREE.LinearFilter;
      rig.uni.img.value = a; rig.uni.dep.value = b; setReady(true); continueRender(handle);
    });
  }, [rig, image, depth, handle]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  useLayoutEffect(() => {
    if (!ready) return;
    const u = frame / Math.max(1, durationInFrames - 1), e = u * u * (3 - 2 * u) * 0.6 + u * 0.4; // gentle, almost linear
    rig.uni.t.value = frame / 24; rig.uni.zoom.value = 1.04 + push * e;
    rig.uni.cam.value.set(drift[0] * (e - 0.5), drift[1] * (e - 0.5));
    rig.renderer.render(rig.scene, rig.camera);
  }, [frame, ready, rig, push, drift, durationInFrames]);
  return <AbsoluteFill style={{background: '#000'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
