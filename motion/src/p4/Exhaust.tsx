// P4-004 (L93 "burn natural gas in turbines beside it"): the Seedream gas-campus still (public/p4/gas_campus.jpg + its depth map)
// with the same 2.5D move as kit Still25 (lib Parallax: push 0.07, drift [0.012, 0.004]), plus the turbines' exhaust in code.
// Gas-turbine exhaust is hot, clean-burning air: mostly invisible. So no smoke: (1) heat shimmer, a refraction distortion of
// whatever lies behind the column of hot air rising from each stack mouth, fast and fine near the mouth, weaker and coarser as it
// rises and mixes; (2) a very faint warm-grey haze plume that leans downwind and thins out. A P4-local copy of the parallax
// shader (lib/Parallax untouched) so the shimmer can bend the image before the depth lookup and ride the same camera move.
// Stack mouths were located on the 1920x1080 still (10 simple-cycle stacks, front-left to back-right).
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {H, W} from '../lib/theme';

// stack mouths on the still: [x px, y px (top rim), mouth width px]
const STACKS: [number, number, number][] = [
  [872, 617, 23], [979, 592, 22], [1078, 572, 20], [1175, 549, 19], [1264, 530, 18],
  [1339, 514, 17], [1404, 500, 16], [1465, 488, 15], [1515, 478, 14], [1559, 470, 14],
];
const N = STACKS.length;

const frag = `
precision highp float;
uniform sampler2D img; uniform sampler2D dep; uniform float t; uniform float zoom; uniform vec2 cam;
uniform vec4 stk[${N}]; uniform float wind; uniform float amp; uniform float hazeAmt;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
float fbm3(vec2 p){ return .5*n(p) + .25*n(p*2.07 + 3.1) + .125*n(p*4.13 + 7.7); }
void main(){
  vec2 uv = (vUv - .5) / zoom + .5;                     // view -> still (before parallax)
  vec2 off = vec2(0.); float haze = 0.;
  for (int i = 0; i < ${N}; i++){
    vec4 s = stk[i];
    float ds = texture2D(dep, s.xy - vec2(0., 2. * s.z / 1080.)).r;   // depth of the stack body just under the mouth
    vec2 q = s.xy + cam * (ds - .25);                                 // where the mouth sits after the camera move
    vec2 r = (uv - q) * vec2(1920., 1080.) / s.z;                    // stack widths from the mouth centre, y up
    if (r.y < -.2 || r.y > 16. || r.x < -3. || r.x > 14.) continue;
    float hh = max(r.y, 0.), sd = float(i) * 13.17;
    // (1) shimmer: a column of hot air, widening as it rises, leaning slightly downwind, dying out over ~4 widths
    float cx = wind * (.06 * hh * hh + .12 * hh), w = .5 + .28 * hh, a = (r.x - cx) / w;
    float col = exp(-a * a * 1.8) * smoothstep(-.05, .3, r.y) * exp(-hh / 3.4);
    if (col > .003) {
      float k = 1.9 / (1. + .18 * hh);                                // eddies grow as the column mixes
      vec2 np = vec2(r.x * k, (r.y - t * 4.2) * k * 1.15) + sd;       // rising at ~4 stack widths a second
      vec2 d = vec2(fbm3(np) - .5, fbm3(np + vec2(19.7, 4.3)) - .5);
      d += .5 * vec2(n(np * .45 + vec2(t * .7, 0.) + 5.) - .5, 0.);   // slower sideways wobble
      off += d * col * amp * s.z / vec2(1920., 1080.);
    }
    // (2) haze: a faint plume, drifting downwind and thinning; it only starts once the hot core has cooled a little
    float hx = wind * (.35 * hh + .035 * hh * hh), hw = .6 + .32 * hh, b = (r.x - hx) / hw;
    float pl = exp(-b * b * 1.3) * smoothstep(.2, 1.6, hh) * exp(-hh / 6.5);
    if (pl > .003) {
      float f = fbm3(vec2(r.x * .55 - t * .35 * wind, r.y * .42 - t * .8) + sd);
      haze += pl * smoothstep(.25, .75, f);
    }
  }
  uv += off;
  vec2 p = uv; for (int k = 0; k < 4; k++){ float d = texture2D(dep, p).r; p = uv - cam * (d - .25); }
  vec3 c = texture2D(img, p).rgb;
  c = mix(c, vec3(.84, .81, .78), clamp(haze * hazeAmt, 0., .3));
  c += (h(vUv * vec2(1920., 1080.) + t * 91.7) - .5) * .035;          // the same fine grain as lib/Parallax
  gl_FragColor = vec4(c, 1.);
}`;
const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export const GasCampus: React.FC<{push?: number; drift?: [number, number]; amp?: number; haze?: number; wind?: number}> = ({
  push = 0.07, drift = [0.012, 0.004], amp = 0.5, haze = 0.13, wind = 0.55,
}) => {
  const frame = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('gas campus textures'));
  const [ready, setReady] = useState(false);
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true}); renderer.setSize(W, H, false);
    const stk = STACKS.map(([x, y, w]) => new THREE.Vector4(x / 1920, 1 - (y + 2) / 1080, w, 0));
    const uni = {img: {value: null as THREE.Texture | null}, dep: {value: null as THREE.Texture | null}, t: {value: 0}, zoom: {value: 1}, cam: {value: new THREE.Vector2()},
      stk: {value: stk}, wind: {value: wind}, amp: {value: amp}, hazeAmt: {value: haze}};
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: uni, vertexShader: vert, fragmentShader: frag}));
    const scene = new THREE.Scene(); scene.add(mesh);
    return {renderer, scene, camera: new THREE.Camera(), uni};
  }, [wind, amp, haze]);
  useLayoutEffect(() => {
    const L = new THREE.TextureLoader();
    Promise.all([L.loadAsync(staticFile('p4/gas_campus.jpg')), L.loadAsync(staticFile('p4/gas_campus_depth.png'))]).then(([a, b]) => {
      a.colorSpace = THREE.NoColorSpace; a.minFilter = b.minFilter = THREE.LinearFilter;
      rig.uni.img.value = a; rig.uni.dep.value = b; setReady(true); continueRender(handle);
    });
  }, [rig, handle]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  useLayoutEffect(() => {
    if (!ready) return;
    const u = frame / Math.max(1, durationInFrames - 1), e = u * u * (3 - 2 * u) * 0.6 + u * 0.4;   // lib/Parallax's move
    rig.uni.t.value = frame / 24; rig.uni.zoom.value = 1.04 + push * e;
    rig.uni.cam.value.set(drift[0] * (e - 0.5), drift[1] * (e - 0.5));
    rig.renderer.render(rig.scene, rig.camera);
  }, [frame, ready, rig, push, drift, durationInFrames]);
  return <AbsoluteFill style={{background: '#000'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
