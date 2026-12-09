// A04-A09 the field: the world's working year as trillion-hour cubes, in the manner of Powers of Ten (a fixed square frame,
// a mono readout at the side, a camera that rises at a constant rate). One hard, low light; ember cubes on an ink ground.
// part 'L5' (frame 0 = the start of L5, word-timed) and 'L7' (the cool light of machines crosses the thinking cubes).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {F_MACHINE, FPS, H, W} from '../lib/theme';

const C = {ink: '#0B0D12', ember: '#F06A2A', gold: '#E8A64A', cool: '#3FA7C9', steel: '#AFB7C2'};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (x: number) => x * x * (3 - 2 * x);
const MAX = 8, GAP = 1.28;
const POS = Array.from({length: MAX}, (_, i) => [((i % 4) - 1.5) * GAP, (Math.floor(i / 4) - 0.5) * GAP]);
const ORDER = [5, 6, 1, 2, 4, 7, 0, 3];             // which slot each successive cube fills (the first ones near the middle)
const THINK = [5, 6];                                // the two "thinking" cubes (a quarter of eight)

// word timings (s into L5): impossible 1.2, single 4.8, eight 8.1, 1800 9.4, 1900 11.9, more 16.5, quarter 18.0, rest 23.9
const keyN = (t: number) => interpolate(t, [2.0, 3.0, 6.6, 8.1, 9.2, 9.9, 11.8, 12.5, 13.6, 16.8], [0, 1, 1, 8, 8, 1, 1, 1.5, 1.5, 8], clamp);
const keyYear = (t: number) => interpolate(t, [9.2, 9.9, 11.8, 12.5, 13.6, 16.8], [2026, 1800, 1800, 1900, 1900, 2026], clamp);
const pop = (y: number) => interpolate(y, [1800, 1900, 1950, 2000, 2026], [0.98, 1.6, 2.5, 6.1, 8.2]);

export const CubeField: React.FC<{part?: 'L5' | 'L7'}> = ({part = 'L5'}) => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const host = useRef<HTMLDivElement>(null);
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(C.ink); scene.fog = new THREE.Fog(C.ink, 18, 60);
    const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 400);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({color: '#10131a', roughness: 1}));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const grid = new THREE.GridHelper(200, 200 / GAP, C.steel, C.steel);
    (grid.material as THREE.Material).transparent = true; (grid.material as THREE.Material).opacity = 0.07; grid.position.y = 0.002; scene.add(grid);
    const key = new THREE.DirectionalLight('#fff1e0', 3.2); key.position.set(-14, 7, 5); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60}); key.shadow.bias = -0.0005;
    scene.add(key); scene.add(new THREE.HemisphereLight('#2a3140', '#05060a', 0.35));
    const sweep = new THREE.PointLight(C.cool, 0, 5, 2); sweep.position.set(-6, 2.2, 0); scene.add(sweep);
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const ghosts = POS.map(([x, z]) => {
      const g = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({color: C.steel, transparent: true, opacity: 0.55}));
      g.position.set(x, 0.5, z); g.visible = false; scene.add(g); return g;
    });
    const cubes = POS.map(([x, z]) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: C.ember, roughness: 0.55, metalness: 0.05}));
      m.position.set(x, 0.5, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
    });
    return {renderer, scene, camera, cubes, sweep, ghosts};
  }, []);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);

  const L5 = part === 'L5';
  const N = L5 ? keyN(t) : 8, year = L5 ? keyYear(t) : 2026;
  const goldK = L5 ? ease(interpolate(t, [18.0, 19.2], [0, 1], clamp)) : 1;
  const sweepX = L5 ? -99 : interpolate(t, [0.4, 4.4], [-6.5, 6.5], clamp);
  useLayoutEffect(() => {
    // cubes: the k-th cube to arrive rises out of the ground as N passes k (a half cube for "one and a half")
    ORDER.forEach((slot, k) => {
      const h = Math.max(0, Math.min(1, N - k)), m = rig.cubes[slot];
      m.visible = h > 0.002; m.scale.y = Math.max(h, 0.002); m.position.y = m.scale.y / 2;
      rig.ghosts[slot].visible = h > 0.02 && h < 0.98;
      const mat = m.material as THREE.MeshStandardMaterial, isThink = THINK.includes(slot);
      mat.color.set(C.ember).lerp(new THREE.Color(C.gold), isThink ? goldK : 0);
      mat.emissive.set(isThink ? C.gold : '#000').multiplyScalar(isThink ? 0.12 * goldK : 0);
    });
    // camera: Powers of Ten, a constant-rate rise from one cube to the block of eight, then an almost still hold
    const rise = L5 ? interpolate(t, [0, 4.8, 8.1, 24], [0, 0.15, 1, 1.12], clamp) : 1.12 + 0.012 * t;
    const dist = 6.8 * Math.pow(22 / 6.8, rise);                                 // the subject stays inside the square
    const el = (58 * Math.PI) / 180, az = (-32 + 6 * rise + (L5 ? 0 : 0.4 * t)) * Math.PI / 180;
    const tx = interpolate(rise, [0, 1], [POS[5][0] * 0.6, 0], clamp), tz = interpolate(rise, [0, 1], [POS[5][1] * 0.6, 0], clamp);
    rig.camera.position.set(tx + dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el), tz + dist * Math.cos(el) * Math.cos(az));
    rig.camera.lookAt(tx, 0.3, tz);
    rig.sweep.position.x = sweepX; rig.sweep.intensity = L5 ? 0 : 12 * Math.sin(Math.PI * interpolate(t, [0.4, 4.4], [0, 1], clamp));
    rig.renderer.render(rig.scene, rig.camera);
  }, [frame, rig, N, goldK, sweepX, t, L5]);

  // the readout (Powers of Ten's side panel): what one cube is, the year, the world's working hours, the people
  const show = (a: number) => (L5 ? interpolate(t, [a, a + 0.6], [0, 1], clamp) : 1);
  const hours = N.toFixed(1), people = pop(year).toFixed(1);
  const row = (label: string, value: string, op: number, color = '#C9CDD2') =>
    <div style={{display: 'flex', gap: 28, opacity: op, color}}><span style={{width: 150, opacity: 0.55}}>{label}</span><span>{value}</span></div>;
  const S = 0.46 * H;                                                         // the fixed square frame
  return <AbsoluteFill style={{background: C.ink}}>
    <div ref={host} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: W / 2 - S / 2, top: H / 2 - S / 2, width: S, height: S, border: '1.5px solid rgba(201,205,210,0.35)'}} />
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <div key={i} style={{position: 'absolute', width: 22, height: 22,
      left: W / 2 + sx * S / 2 - (sx > 0 ? 22 : 0), top: H / 2 + sy * S / 2 - (sy > 0 ? 22 : 0),
      borderLeft: sx < 0 ? '3px solid #C9CDD2' : undefined, borderRight: sx > 0 ? '3px solid #C9CDD2' : undefined,
      borderTop: sy < 0 ? '3px solid #C9CDD2' : undefined, borderBottom: sy > 0 ? '3px solid #C9CDD2' : undefined, opacity: 0.8}} />)}
    <div style={{position: 'absolute', left: 120, top: 150, fontFamily: F_MACHINE, fontSize: 28, lineHeight: 1.9, letterSpacing: '0.02em'}}>
      {row('1 cube', '1 trillion hours of work', show(4.8))}
      {row('year', String(Math.round(year)), show(8.1))}
      {row('work', `${hours} trillion hours`, show(8.1))}
      {row('people', `${people} billion`, show(16.0))}
      {row('thinking', 'a quarter', L5 ? show(18.0) : 1, C.gold)}
    </div>
  </AbsoluteFill>;
};
