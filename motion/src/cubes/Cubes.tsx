// THE CUBES (P1-007/008/009, P1-028/029, P2-046, P5-010, P7-021). One cube = one trillion hours of work a year.
// Look: the Terra floor. Dusty brown-black ground, lit only around the cubes and falling to true black; the floor warms
// under the mass of cubes (heat means change), and at 108,000 cubes it burns. One hard key from screen right (time runs right),
// long shadows to the left. Human cubes: matte unglazed bone ceramic. Machine cubes: dark metal with a restrained thin-film
// sheen (maroon -> indigo -> bronze) that shows only where the key strikes at a grazing angle. No emissive, no bloom.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {FPS, H, W} from '../lib/theme';
import {TERRA, lut} from '../lib/thermal';

type Kind = 'human' | 'humanThink' | 'machine';
type Block = {kind: Kind; nx: number; ny: number; nz: number; x: number; z: number; shell?: boolean};
type Shot = {blocks: Block[]; cam: [number, number, number]; look: [number, number, number]; fov: number; key: [number, number, number]; heat: number; extent: number; fall: number};

const GAP = 0.14, P = 1 + GAP; // cube pitch
const SHOTS: Record<string, Shot> = {
  // eight cubes in a row: two thinking (slightly darker bone), six physical
  'P1-009': {blocks: [{kind: 'humanThink', nx: 2, ny: 1, nz: 1, x: -3 * P, z: 0}, {kind: 'human', nx: 6, ny: 1, nz: 1, x: 1 * P, z: 0}],
    cam: [2.2, 2.4, 13], look: [0, 0.4, 0], fov: 30, key: [14, 4.2, 3], heat: 0.15, extent: 60, fall: 6},
  // 120 machine cubes beside 9 human cubes
  'P1-028': {blocks: [{kind: 'machine', nx: 6, ny: 4, nz: 5, x: -2.2, z: 0}, {kind: 'human', nx: 3, ny: 1, nz: 3, x: 4.6, z: 1.2}],
    cam: [9, 5.5, 16], look: [0.6, 1.4, 0], fov: 32, key: [20, 6, 6], heat: 0.45, extent: 90, fall: 9},
  // 108,000: a block about 48 cubes on each side; the 9 human cubes a speck at its foot
  'P1-029': {blocks: [{kind: 'machine', nx: 48, ny: 47, nz: 48, x: 0, z: 0, shell: true}, {kind: 'human', nx: 3, ny: 1, nz: 3, x: 31, z: 30}],
    cam: [120, 46, 150], look: [2, 18, 4], fov: 30, key: [160, 50, 40], heat: 1.0, extent: 700, fall: 60},
};

// floor texture: Terra ramp, heat haze around every footprint (burn scales with shot heat), then falling to black
const floorTex = (s: Shot) => {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d')!, img = g.createImageData(N, N), L = lut(TERRA);
  const rects = s.blocks.map((b) => {
    const w = b.nx * P, d = b.nz * P;
    return [b.x - w / 2, b.z - d / 2, b.x + w / 2, b.z + d / 2, b.kind === 'machine' ? 1 : 0.35] as const;
  });
  const size = Math.max(...s.blocks.map((b) => Math.max(b.nx, b.nz) * P));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i / N - 0.5) * s.extent, z = (j / N - 0.5) * s.extent;
    let dmin = 1e9, hv = 0;
    for (const [x0, z0, x1, z1, w] of rects) {
      const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz);
      dmin = Math.min(dmin, d);
      hv = Math.max(hv, w * s.heat * 0.26 * Math.exp(-d / (0.6 * size + 2))); // a broad, dull burn around the base (never a neon strip)
    }
    const lit = Math.exp(-dmin / s.fall); // dusty ground near the cubes, black far away
    const v = Math.max(0.05, hv), k = Math.round(Math.min(1, v) * 1023) * 3;
    const edge = Math.min(1, Math.max(0, (0.5 - Math.hypot(i / N - 0.5, j / N - 0.5)) / 0.15)); // floor dies to black before its edge
    const m = Math.max(0.04 + 0.96 * lit, Math.min(1, hv / 0.12)) * edge; // continuous: no plateau edge
    const p = (j * N + i) * 4;
    img.data[p] = L[k] * m; img.data[p + 1] = L[k + 1] * m; img.data[p + 2] = L[k + 2] * m; img.data[p + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const build = (id: string) => {
  const s = SHOTS[id];
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#000000');

  // reflections for the machine cubes: black studio, one tall softbox screen right, a low warm card, a faint top strip
  const env = new THREE.Scene(); env.background = new THREE.Color('#000000');
  const card = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(6, 14, 9, 2, 2, '#FFF1E4', 2.0); card(24, 14, 4, 4, 10, '#8A7A70', 2.2); card(14, 10, -8, 3, 6, '#3B2E25', 1.0); card(10, 2, 4, 1, 8, '#D15C29', 0.5); card(16, 1, 0, 9, 0, '#FFFFFF', 0.6);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.03).texture;

  const key = new THREE.DirectionalLight('#FFF1E4', 3.2); key.position.set(...s.key); key.castShadow = true;
  const ext = Math.max(...s.blocks.map((b) => Math.max(b.nx, b.ny, b.nz) * P)) * 1.3 + 4;
  Object.assign(key.shadow.camera, {left: -ext, right: ext, top: ext, bottom: -ext, near: 0.1, far: 1000});
  key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key); scene.add(key.target);
  scene.add(new THREE.HemisphereLight('#3B2E25', '#000000', 0.25)); // a breath of dusty fill: shadows are deep, never dead

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(s.extent, s.extent), (() => { const t = floorTex(s); return new THREE.MeshStandardMaterial({map: t, emissiveMap: t, emissive: '#FFFFFF', emissiveIntensity: 0.55, roughness: 0.95, envMapIntensity: 0}); })());
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const mats: Record<Kind, THREE.Material> = {
    human: new THREE.MeshStandardMaterial({color: '#E6D6CC', roughness: 0.88}),
    humanThink: new THREE.MeshStandardMaterial({color: '#8C7A6E', roughness: 0.88}),
    machine: new THREE.MeshPhysicalMaterial({color: '#A08C80', metalness: 1, roughness: 0.42, iridescence: 1, iridescenceIOR: 1.6,
      iridescenceThicknessRange: [110, 175], envMapIntensity: 1.5}),
  };
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.04);
  const dummy = new THREE.Object3D();
  for (const b of s.blocks) {
    const cells: [number, number, number][] = [];
    for (let i = 0; i < b.nx; i++) for (let j = 0; j < b.ny; j++) for (let k = 0; k < b.nz; k++) {
      if (b.shell && i > 0 && i < b.nx - 1 && j < b.ny - 1 && k > 0 && k < b.nz - 1) continue; // interior never shows
      cells.push([i, j, k]);
    }
    const im = new THREE.InstancedMesh(geo, mats[b.kind], cells.length);
    cells.forEach(([i, j, k], n) => {
      dummy.position.set(b.x + (i - (b.nx - 1) / 2) * P, 0.5 + j * P, b.z + (k - (b.nz - 1) / 2) * P);
      dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix);
      const h = Math.sin((i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453) % 1, v = 0.86 + 0.14 * Math.abs(h); // no two cubes alike
      im.setColorAt(n, new THREE.Color(v, v, v));
    });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
  }
  const camera = new THREE.PerspectiveCamera(s.fov, W / H, 0.1, 3000);
  camera.position.set(...s.cam); camera.lookAt(...s.look);
  return {renderer, scene, camera};
};

export const Cubes: React.FC<{shot?: string}> = ({shot = 'P1-009'}) => {
  const frame = useCurrentFrame();
  const host = useRef<HTMLDivElement>(null);
  const rig = useMemo(() => build(shot), [shot]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  useLayoutEffect(() => {
    const {renderer, scene, camera} = rig;
    const s0 = SHOTS[shot]; const t = frame / FPS;
    // a slow orbit, ~1 degree a second, about the look point
    const a = t * 0.017, [cx, cy, cz] = s0.cam, [lx, , lz] = s0.look;
    const r = Math.hypot(cx - lx, cz - lz), a0 = Math.atan2(cz - lz, cx - lx);
    camera.position.set(lx + r * Math.cos(a0 + a), cy, lz + r * Math.sin(a0 + a)); camera.lookAt(...s0.look);
    renderer.render(scene, camera);
  }, [frame, rig, shot]);
  return <AbsoluteFill style={{background: '#000'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
