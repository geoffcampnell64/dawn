// P4 fusion shots, Review 6.
//  Hot (L101 "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it."):
//    Geoff's plasma footage (F12) with one vertical thermometer at frame right (linear, 0-150 million °C): the Sun's core at 15,
//    the tokamak plasma at 150, ten times up. Clear of the subtitle band (docs/viz_audit.md row 69).
//  Steer (L101 "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control
//    systems."): a realistic tokamak in 3D (three.js), cut away so the plasma shows: the D-shaped vacuum vessel lined with
//    first-wall tiles, toroidal-field coils round it, poloidal-field rings, the central solenoid, and the plasma as it really
//    looks to a camera (a glowing edge, a dim core: the light comes from the cool edge, not the 150-million-degree centre).
//    A small network controller (the film's network motif: crisp squares and hairlines, the minds' inks; a signature use) reads
//    the magnetic sensors and sets the coil currents, and the plasma takes the shapes DeepMind and EPFL held on TCV with one
//    learned controller (Degrave et al., Nature 2022). Then the magnets, the wall and the controller light in turn.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {Clip, FPS, H, RECEDE, SRC_Y, STEEL, SimTag, Source, W, cue, fade, hash, lerp, smooth, snap, u01, useT} from './kit';
import {F12_PLASMA} from './supplied';

const Src: React.FC<{t: string; hold?: boolean}> = ({t, hold = false}) => <g opacity={hold ? 1 : RECEDE(useCurrentFrame() / FPS)}><Tag x={110} y={SRC_Y} t={t} size={17} c={K.mist} mono /></g>;   // E1: recedes

export const Hot: React.FC = () => {
  const s = useT(), tP = cue('L101', 'many'), tS = cue('L101', "Sun's");
  const p = snap((s - tP) / 1.0), q = snap((s - tS) / 0.6), o = fade(s, tP - 0.3, tP + 0.2);
  const x = 1700, y0 = 820, y1 = 300, yv = (v: number) => y0 - (v / 150) * (y0 - y1);
  return <AbsoluteFill style={{background: '#000'}}>
    <Clip src={F12_PLASMA.src} from={F12_PLASMA.from} rate={F12_PLASMA.rate} push={0} />
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 22%, rgba(0,0,0,0) 40%)', opacity: o}} />
    <Svg><g opacity={o}>
      <rect x={x - 9} y={y1 - 10} width={18} height={y0 - y1 + 20} rx={9} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2} />
      <rect x={x - 5} y={yv(150 * p)} width={10} height={y0 - yv(150 * p)} rx={5} fill="#FF9EDC" />
      <circle cx={x} cy={y0 + 26} r={22} fill="#FF9EDC" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2} />
      {[0, 50, 100, 150].map((v) => <g key={v}><line x1={x + 14} x2={x + 26} y1={yv(v)} y2={yv(v)} stroke="#FFFFFF" strokeOpacity={0.7} />
        <Tag x={x + 34} y={yv(v) + 7} t={String(v)} size={19} c="#E6E1D8" mono /></g>)}
      <Tag x={x + 60} y={y1 - 34} t="million °C · linear" size={18} c="#E6E1D8" anchor="end" mono />
      <g opacity={p > 0.7 ? 1 : 0}><line x1={x - 120} x2={x - 16} y1={yv(150)} y2={yv(150)} stroke="#FF9EDC" strokeWidth={2} />
        <Tag x={x - 130} y={yv(150) + 9} t="plasma in a tokamak: ~150" size={28} anchor="end" c="#FFFFFF" /></g>
      <g opacity={q}><line x1={x - 120} x2={x - 16} y1={yv(15)} y2={yv(15)} stroke="#FFD27A" strokeWidth={2} />
        <Tag x={x - 130} y={yv(15) + 9} t="the Sun's core: ~15" size={28} anchor="end" c="#FFFFFF" />
        <Tag x={x - 130} y={(yv(15) + yv(150)) / 2} t="×10" size={48} anchor="end" c="#FFFFFF" /></g>
    </g></Svg>
    <Source t={`${F12_PLASMA.caption} · Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization)`} plate />
  </AbsoluteFill>;
};

// ---- Steer ----
// Miller boundary in (R, Z), metres-like units: major radius R0, minor a, elongation k, triangularity d, centre z
const miller = (R0: number, a: number, k: number, d: number, z: number, n = 72) =>
  Array.from({length: n + 1}, (_, i) => { const t = (i / n) * Math.PI * 2; return new THREE.Vector2(R0 + a * Math.cos(t + Math.asin(Math.max(-0.9, Math.min(0.9, d))) * Math.sin(t)), z + k * a * Math.sin(t)); });
type S = {a: number; k: number; d: number; two: number};
const SHAPES: S[] = [{a: 0.95, k: 1.4, d: 0.3, two: 0}, {a: 0.92, k: 1.85, d: 0.5, two: 0}, {a: 0.95, k: 1.55, d: -0.4, two: 0}, {a: 0.55, k: 1.2, d: 0.15, two: 1}];
const SNAMES = ['conventional', 'elongated', 'negative triangularity', 'two droplets'];
const R0 = 3.0;
const PF: [number, number][] = [[4.9, 2.6], [5.6, 1.2], [5.6, -1.2], [4.9, -2.6], [2.6, 3.4], [2.6, -3.4]];        // ring radius, height
const plasmaFrag = `varying vec3 vN; varying vec3 vV; uniform float glow; uniform vec3 edge; uniform vec3 core;
void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV))); float e = pow(f, 2.6); vec3 c = mix(core * .25, edge, e);
  gl_FragColor = vec4(c * glow, (0.08 + 0.85 * e) * glow); }`;
const plasmaVert = `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const tileTex = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')!;
  x.fillStyle = '#3c4048'; x.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++) { const v = 70 + Math.floor(hash(i, j) * 40); x.fillStyle = `rgb(${v},${v + 3},${v + 8})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; };
export const STEER_CUE = {ai: cue('L101', 'AI'), steers: cue('L101', 'steers'), version: cue('L101', 'version'), magnets: cue('L101', 'magnets,'), materials: cue('L101', 'materials'), control: cue('L101', 'control'), end: cue('L101', 'In', 3)};
const NET = (() => { const L = [4, 6, 6, 4], nodes: [number, number, number][] = []; L.forEach((n, l) => { for (let i = 0; i < n; i++) nodes.push([l, 1390 + l * 120, 330 + (i - (n - 1) / 2) * 62 + 120]); });
  const edges: [number, number][] = []; nodes.forEach((a, i) => nodes.forEach((b, j) => { if (b[0] === a[0] + 1 && hash(i, j) < 0.7) edges.push([i, j]); })); return {nodes, edges}; })();
export const Steer: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), C = STEER_CUE, host = useRef<HTMLDivElement>(null);
  const [handle] = React.useState(() => delayRender('tokamak'));
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H, false); renderer.setClearColor(new THREE.Color('#0A0F16'));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 100);
    scene.add(new THREE.AmbientLight(0x8090a0, 0.55)); const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-6, -10, 9); scene.add(key);
    const rim = new THREE.PointLight(0xff8ad8, 30, 14); rim.position.set(0, 0, 0.5); scene.add(rim);
    const cut = Math.PI * 0.62, camAz = Math.atan2(-Math.cos(-0.5), Math.sin(-0.5)), start = camAz + cut / 2 + Math.PI / 2;  // the cut-away faces the camera (lathe phi = azimuth + 90 deg)
    const lathe = (pts: THREE.Vector2[], mat: THREE.Material, full = false) => { const g = new THREE.LatheGeometry(pts, 96, full ? 0 : start, full ? Math.PI * 2 : Math.PI * 2 - cut); const m = new THREE.Mesh(g, mat); m.rotation.x = Math.PI / 2; return m; };
    const steel = new THREE.MeshStandardMaterial({color: 0x9aa3ad, metalness: 0.75, roughness: 0.38, side: THREE.DoubleSide});
    const wall = new THREE.MeshStandardMaterial({map: tileTex(), metalness: 0.3, roughness: 0.7, side: THREE.DoubleSide, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0});
    const vin = miller(R0, 1.32, 1.75, 0.35, 0), vout = miller(R0, 1.48, 1.68, 0.33, 0);
    scene.add(lathe(vin, wall)); scene.add(lathe(vout, steel));
    // the cut faces: the vessel's cross-section ring at both ends of the cut
    const ringShape = new THREE.Shape(vout.map((p) => new THREE.Vector2(p.x, p.y))); ringShape.holes.push(new THREE.Path(vin.map((p) => new THREE.Vector2(p.x, p.y))));
    for (const a of [start, start + Math.PI * 2 - cut]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(ringShape), new THREE.MeshStandardMaterial({color: 0x6b737c, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide}));
      m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); g.rotation.z = a - Math.PI / 2; scene.add(g); }
    // toroidal-field coils: D-shaped, 18 round the torus, none in the cut
    const coilMat = new THREE.MeshStandardMaterial({color: 0xb07a45, metalness: 0.6, roughness: 0.45, emissive: new THREE.Color(0xffd9a8), emissiveIntensity: 0});
    const dPath = new THREE.CatmullRomCurve3(miller(R0 + 0.15, 2.1, 1.55, 0.4, 0, 64).map((p) => new THREE.Vector3(p.x, 0, p.y)), true);
    const tf = new THREE.TubeGeometry(dPath, 160, 0.16, 8, true);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, dd = Math.abs(((a - camAz) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); if (dd < cut / 2 + 0.12) continue;
      const holder = new THREE.Group(); holder.add(new THREE.Mesh(tf, coilMat)); holder.rotation.z = a; scene.add(holder); }
    // poloidal-field rings and the central solenoid
    const pfMats = PF.map(() => new THREE.MeshStandardMaterial({color: 0x56606a, metalness: 0.6, roughness: 0.45, emissive: new THREE.Color(0x3fa7c9), emissiveIntensity: 0.2}));
    PF.forEach(([r, z], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.1, 10, 120), pfMats[i]); m.position.z = z; scene.add(m); });
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.4, 48, 1, true), new THREE.MeshStandardMaterial({color: 0x7a5a3a, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide})); cs.rotation.x = Math.PI / 2; scene.add(cs);
    // the plasma: a glowing shell (fresnel edge), two nested layers
    const pm = (gl: number, edge: string) => new THREE.ShaderMaterial({uniforms: {glow: {value: gl}, edge: {value: new THREE.Color(edge)}, core: {value: new THREE.Color('#8a4fd8')}}, vertexShader: plasmaVert, fragmentShader: plasmaFrag,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
    const plasma = new THREE.Group(); scene.add(plasma);
    return {renderer, scene, camera, plasma, pm1: pm(1.0, '#ff8ee0'), pm2: pm(0.45, '#ffc4f0'), wall, coilMat, pfMats, lathe};
  }, []);
  useLayoutEffect(() => { const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%'; if (host.current && !host.current.contains(el)) host.current.appendChild(el); continueRender(handle); }, [rig, handle]);
  // controller state: the shape sequence (one change every 1.7 s from "steers")
  const t = Math.max(0, s - C.steers + 0.4), idx = Math.min(SHAPES.length - 1, Math.floor(t / 1.7)), nxt = Math.min(SHAPES.length - 1, idx + 1);
  const ku = idx === nxt ? 0 : smooth(((t % 1.7) - 1.1) / 0.6);
  const A = SHAPES[idx], B = SHAPES[nxt], cur: S = {a: lerp(A.a, B.a, ku), k: lerp(A.k, B.k, ku), d: lerp(A.d, B.d, ku), two: lerp(A.two, B.two, ku)};
  const amps = PF.map((_, i) => 0.2 + 0.8 * hash(i, idx * 7 + (ku > 0.5 ? 3 : 0)));
  const mag = fade(s, C.magnets - 0.1, C.magnets + 0.3), mat = fade(s, C.materials - 0.1, C.materials + 0.3), ctl = fade(s, C.control - 0.1, C.control + 0.3);
  const yaw = -0.5 + 0.12 * u01(s, C.ai - 0.3, C.end), dist = 31;
  rig.camera.position.set(dist * Math.sin(yaw) * 0.93, -dist * Math.cos(yaw) * 0.93, 9.5); rig.camera.up.set(0, 0, 1); rig.camera.lookAt(new THREE.Vector3(0, 0, -0.6));
  rig.camera.setViewOffset(W, H, 330, -40, W, H); rig.camera.updateMatrixWorld();
  const scr = (x: number, y: number, z: number): [number, number] => { const p = new THREE.Vector3(x, y, z).project(rig.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  useLayoutEffect(() => {
    rig.plasma.clear();
    const zs = cur.two > 0.5 ? [0.85, -0.85] : [0], flick = 0.9 + 0.1 * Math.sin(s * 23) * Math.sin(s * 7.1);
    for (const z of zs) { rig.plasma.add(rig.lathe(miller(R0, cur.a, cur.k, cur.d, z), rig.pm1, true)); rig.plasma.add(rig.lathe(miller(R0, cur.a * 0.62, cur.k, cur.d * 0.8, z), rig.pm2, true)); }
    (rig.pm1.uniforms.glow as {value: number}).value = flick;
    rig.pfMats.forEach((m, i) => { m.emissiveIntensity = 0.04 + 0.5 * amps[i]; });
    rig.coilMat.emissiveIntensity = 0.35 * mag; rig.wall.emissiveIntensity = 0.18 * mat;
    rig.renderer.render(rig.scene, rig.camera);
  }, [f]); // eslint-disable-line
  // the network controller (signature use of the motif): squares, hairlines, signals running inputs -> outputs
  const on = fade(s, C.ai - 0.2, C.ai + 0.3), ph = (s * 1.6) % 1;
  const outs = NET.nodes.map((n, i) => [n, i] as const).filter(([n]) => n[0] === 3);
  const coilScr = PF.map(([r, z]) => scr(r * Math.sin(-0.2), -r * Math.cos(-0.2), z));
  return <AbsoluteFill style={{background: '#0A0F16'}}>
    <div ref={host} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={on}>
        {NET.edges.map(([a, b], e) => { const A = NET.nodes[a], Bn = NET.nodes[b], live = hash(e, Math.floor(s * 5)) < 0.35;
          return <line key={e} x1={A[1]} y1={A[2]} x2={Bn[1]} y2={Bn[2]} stroke={live ? INKS[5] : '#5A6470'} strokeWidth={live ? 1.6 : 0.8} opacity={live ? 0.95 : 0.5} />; })}
        {NET.nodes.map(([l, x, y], i) => { const v = hash(i, Math.floor(s * 5)); return <rect key={i} x={x - 9} y={y - 9} width={18} height={18} fill={l === 0 ? INKS[6] : l === 3 ? INKS[5] : INKS[1 + (i % 4)]} opacity={0.5 + 0.5 * v} />; })}
        {outs.map(([n], k) => { const [cx, cy] = coilScr[k % coilScr.length], x = lerp(n[1], cx, ph), y = lerp(n[2], cy, ph * ph);
          return <g key={k}><path d={`M${n[1] + 9},${n[2]} C${n[1] - 200},${n[2]} ${cx + 300},${cy} ${cx},${cy}`} fill="none" stroke={INKS[5]} strokeWidth={1} opacity={0.4} />
            <rect x={x - 3} y={y - 3} width={6} height={6} fill={INKS[5]} /></g>; })}
        <Tag x={1380} y={250} t="sensors in" size={18} c={K.mist} mono /><Tag x={1760} y={250} t="coil currents out" size={18} c={K.mist} mono anchor="end" />
        <rect x={1360} y={262} width={420} height={420} fill="none" stroke={ctl > 0 ? '#FFFFFF' : 'none'} strokeWidth={2} opacity={ctl} />
        <Tag x={1390} y={730} t="a learned controller" size={30} c="#FFFFFF" />
        <Tag x={1390} y={762} t="sets the coil currents 10,000 times a second" size={19} c={K.mist} mono />
      </g>
      <g opacity={fade(s, C.steers, C.steers + 0.3)}><Tag x={110} y={860} t={`plasma shape: ${SNAMES[ku > 0.5 ? nxt : idx]}`} size={26} c="#FFE3FA" mono /></g>
      <g opacity={mag}><Tag x={1390} y={812} t="designs the magnets," size={28} c="#FFD9A8" /></g>
      <g opacity={mat}><Tag x={1390} y={846} t="the wall materials" size={28} c="#FFFFFF" /></g>
      <g opacity={ctl}><Tag x={1390} y={880} t="and the control systems" size={28} c={INKS[5]} /></g>
    </Svg>
    <Title t="AI already steers plasma" sub="a tokamak, cut away · the shapes held on TCV, Lausanne" />
    <SimTag at={C.version} busy />
    <Svg><Src t="Degrave et al., Nature 602, 414–419 (2022): one learned controller (EPFL, DeepMind) held these plasma shapes on the TCV tokamak · drawing after ITER/JET-class machines" /></Svg>
  </AbsoluteFill>;
};
export {STEEL};
