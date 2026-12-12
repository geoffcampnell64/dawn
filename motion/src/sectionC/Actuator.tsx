// C2 (L29 "the motors, gearboxes, batteries and sensors"): one humanoid joint actuator, built in code (three.js) and RUNNING.
// v03 (Geoff: "the gearbox actuator graphic is weak ... more technical, more realistic, real actions"): replaces the generated
// still (public/sectionC/c02_actuator.jpg, kept on disk, no longer used).
// The real part stack of a strain-wave humanoid joint (Harmonic Drive CSD-type cup gear + frameless torque motor):
//   output flange -> cross-roller bearing -> flexspline cup (200 teeth) inside the rigid circular spline (202 teeth) with the
//   elliptical wave generator (cam + thin flexible ball bearing) -> frameless motor (36-slot wound stator in the housing,
//   42-magnet rotor on the hollow shaft) -> optical encoder disc and read head -> rear cover.
// Kinematics are true: the circular spline is fixed, the wave generator turns with the rotor, the flexspline (output) turns the
// other way at 2/200 of the speed (100:1). The flexspline rim is deformed by cos(2psi) around the wave generator's major
// axis, so its teeth mesh with the circular spline at two opposite points and clear it on the minor axis.
// Shown honestly as an illustration: speeds slowed (~1 rev/s in, true joint motors run ~30-50 rev/s), the flex exaggerated
// x6 (true: one module, 0.25 mm) so it can be seen. Static parts are quarter-sectioned (Harmonic Drive cross-section style).
// One hard key light, no glow. Starts assembled, separates along its axis while it runs; hairline labels land on the words.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {C, FPS, H, W} from '../lib/theme';
import {Svg, Tag} from '../charts/ChartKit';
import {Caption, cue, snap, useT} from '../sectionB/kit';

const TAU = Math.PI * 2, D2R = Math.PI / 180;
// ---- strain-wave gear (mm) ----
const NF = 200, NC = 202, RATIO = NF / (NC - NF);           // 100:1
const RP = 25, MOD = (2 * RP) / NF;                           // flexspline pitch radius, module 0.25 mm
const W0 = 6 * MOD;                                            // radial flex at the major axis, exaggerated x6
const RCS = RP + W0;                                           // circular spline pitch radius: meshes on the major axis
const OMEGA = TAU * 1.0;                                       // wave generator / rotor speed, rad/s (slowed)
const CUT_C = 150 * D2R, CUT = 90 * D2R;                       // quarter section of the static parts (local angle)

type Prof = [number, number][];                                // (angle, radius), traversed by increasing angle
const circ = (r: number, n = 256): Prof => Array.from({length: n}, (_, i) => [(TAU * i) / n, r] as [number, number]);
const teeth = (N: number, rp: number, add: number, ded: number, phase: number, internal: boolean): Prof => {
  const p = TAU / N, rt = internal ? rp - add : rp + add, rr = internal ? rp + ded : rp - ded, out: Prof = [];
  for (let k = 0; k < N; k++) { const c = phase + k * p; out.push([c - 0.5 * p, rr], [c - 0.26 * p, rr], [c - 0.1 * p, rt], [c + 0.1 * p, rt], [c + 0.26 * p, rr]); }
  return out;
};
// stator bore: 36 teeth with shoes, open slots between
const statorBore = (n: number, rTip: number, rShoe: number, rBot: number, bw: number, open: number): Prof => {
  const p = TAU / n, out: Prof = [];
  for (let k = 0; k < n; k++) {
    const c = k * p, sh = (p - open / rTip) / 2;
    out.push([c - sh, rTip], [c, rTip - 0.05], [c + sh, rTip], [c + sh, rShoe], [c + bw / (rShoe + 0.6), rShoe + 0.6], [c + bw / rBot, rBot]);
    for (let q = 1; q < 6; q++) out.push([c + bw / rBot + ((p - (2 * bw) / rBot) * q) / 6, rBot]);
    out.push([c + p - bw / rBot, rBot], [c + p - bw / (rShoe + 0.6), rShoe + 0.6], [c + p - sh, rShoe]);
  }
  return out;
};
const V = (a: number, r: number) => new THREE.Vector2(r * Math.cos(a), r * Math.sin(a));
const rel = (p: Prof, a0: number) => p.map(([a, r]) => [(((a - a0) % TAU) + TAU) % TAU, r] as [number, number]).sort((x, y) => x[0] - y[0]);
const arc = (p: Prof, a0: number, len: number) => {
  const q = rel(p, a0), first = q[0][1], inner = q.filter(([x]) => x > 1e-6 && x < len - 1e-6);
  const after = q.find(([x]) => x >= len - 1e-6) ?? q[q.length - 1];
  return [[0, first], ...inner, [len, after[1]]].map(([x, r]) => V(x + a0, r));
};
/** a ring between two profiles; `cut` removes the quarter facing the camera */
const ring = (outer: Prof, inner: Prof, cut = false, holes: THREE.Path[] = []) => {
  if (!cut) {
    const s = new THREE.Shape(rel(outer, 0).map(([a, r]) => V(a, r)));
    s.holes.push(new THREE.Path(rel(inner, 0).map(([a, r]) => V(a, r))), ...holes);
    return s;
  }
  const a0 = CUT_C + CUT / 2, len = TAU - CUT;
  const s = new THREE.Shape([...arc(outer, a0, len), ...arc(inner, a0, len).reverse()]);
  s.holes.push(...holes);
  return s;
};
const hole = (x: number, y: number, r: number) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };
const ext = (shape: THREE.Shape | THREE.Shape[], z0: number, z1: number) => { const g = new THREE.ExtrudeGeometry(shape, {depth: z1 - z0, bevelEnabled: false, curveSegments: 24}); g.translate(0, 0, z0); return g; };
const inCut = (a: number) => Math.abs(((((a - CUT_C) % TAU) + TAU + Math.PI) % TAU) - Math.PI) < CUT / 2;

// ---- the timeline of the shot (seconds from the shot start) ----
const EX0 = 0.2, EX1 = 1.95;                                   // assembled hold, then the axial separation
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// part groups: explode offset along the axis (mm, + = toward the rear / camera) and a small stagger
const OFF = {out: [-72, 0.1], brg: [-38, 0.05], gear: [0, 0], wg: [4, 0.15], hous: [48, 0.0], rot: [100, 0.05], enc: [140, 0.1], cover: [176, 0.0]} as const;
type GroupName = keyof typeof OFF;

const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
// optical encoder disc: fine incremental grating outside, an absolute code track and the index slot inside
const encoderTex = () => {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, R = S / 2, sc = R / 33;
  g.fillStyle = '#1b1e22'; g.fillRect(0, 0, S, S);
  g.translate(R, R); g.scale(1, -1);
  const band = (r0: number, r1: number, n: number, on: (i: number) => boolean, duty = 0.5) => {
    for (let i = 0; i < n; i++) {
      if (!on(i)) continue;
      const a0 = (TAU * i) / n, a1 = (TAU * (i + duty)) / n;
      g.beginPath(); g.arc(0, 0, r1 * sc, a0, a1); g.arc(0, 0, r0 * sc, a1, a0, true); g.closePath(); g.fill();
    }
  };
  g.fillStyle = '#d9dde2';
  band(29.2, 32.2, 1024, () => true);
  band(25.5, 28.2, 128, (i) => ((i * 37) % 11) % 2 === 0 || i % 7 === 0, 1);
  band(23.4, 24.6, 1, () => true, 0.004);
  g.fillStyle = '#5b6168'; g.beginPath(); g.arc(0, 0, 33 * sc, 0, TAU); g.arc(0, 0, 32.6 * sc, TAU, 0, true); g.fill();
  return tex(c);
};
const lamTex = () => {           // stator lamination stack: fine lines along the axis (bump)
  const c = document.createElement('canvas'); c.width = 16; c.height = 512; const g = c.getContext('2d')!;
  for (let i = 0; i < 512; i++) { const v = i % 2 ? 150 : 100; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i, 16, 1); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

const build = () => {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, alpha: false});
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#000000');

  // reflections: a black studio, one tall softbox on the key side and a dim strip overhead (the metal never goes dead)
  const env = new THREE.Scene(); env.background = new THREE.Color('#000000');
  const card = (w: number, h: number, p: [number, number, number], c: string, i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide}));
    m.position.set(...p); m.lookAt(0, 0, 0); env.add(m);
  };
  env.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({color: new THREE.Color('#2a3036').multiplyScalar(0.22), side: THREE.BackSide})));
  card(6, 12, [7, 5, 4], '#F4F6F8', 1.5);
  card(16, 1.2, [0, 9, 1], '#FFFFFF', 0.8);
  card(3, 8, [-8, 1, -4], '#C0CAD4', 0.35);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.03).texture;

  // the one hard key: high, from the rear-right, raking across the gear faces
  const key = new THREE.DirectionalLight('#F6F7F8', 6.0);
  key.position.set(260, 300, 170); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.25;
  Object.assign(key.shadow.camera, {left: -260, right: 260, top: 200, bottom: -200, near: 10, far: 1200});
  scene.add(key); scene.add(key.target);

  // ---- materials (matte machined metals, dark anodising) ----
  const std = (c: string, metal: number, rough: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color: c, metalness: metal, roughness: rough, ...extra});
  const anod = std('#262A30', 0.3, 0.5), steel = std('#A4AAB0', 0.6, 0.38), bright = std('#C8CCD0', 0.9, 0.25), blackOx = std('#3A3E44', 0.45, 0.44);
  const lam = lamTex(); lam.repeat.set(1, 0.6);
  const stat = std('#50555B', 0.45, 0.5, {bumpMap: lam, bumpScale: 0.6}), copper = std('#7C5A45', 0.7, 0.42), magnet = std('#AEB3B8', 0.7, 0.32), plastic = std('#141619', 0, 0.62);
  const csMat = std('#868C93', 0.55, 0.4);
  const encMat = std('#ffffff', 0.9, 0.22, {map: encoderTex()}); (encMat.map as THREE.Texture).colorSpace = THREE.SRGBColorSpace;

  const asm = new THREE.Group(); asm.rotation.y = Math.PI / 2; scene.add(asm);   // local +Z (toward the rear) -> world +X
  const G = Object.fromEntries((Object.keys(OFF) as GroupName[]).map((k) => { const g = new THREE.Group(); asm.add(g); return [k, g]; })) as Record<GroupName, THREE.Group>;
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const spin = (parent: THREE.Object3D) => { const g = new THREE.Group(); parent.add(g); return g; };

  // output flange (turns with the flexspline): bolt circle and one dowel pin to read the slow turn
  const outSpin = spin(G.out);
  add(outSpin, ext(ring(circ(36), circ(11), false, Array.from({length: 12}, (_, i) => hole(29 * Math.cos((i * TAU) / 12), 29 * Math.sin((i * TAU) / 12), 2.3))), 0, 6), steel);
  add(outSpin, ext(ring(circ(22), circ(11)), -4, 0), steel);
  const pin = new THREE.CylinderGeometry(2.0, 2.0, 7, 24); pin.rotateX(Math.PI / 2); pin.translate(20 * Math.cos(0.6), 20 * Math.sin(0.6), 6);
  add(outSpin, pin, bright);
  // cross-roller bearing: outer ring fixed (sectioned), inner ring turns with the output, rollers crossed at +-45 deg
  add(G.brg, ext(ring(circ(55), circ(42.3), true, Array.from({length: 16}, (_, i) => (i * TAU) / 16).filter((a) => !inCut(a)).map((a) => hole(50 * Math.cos(a), 50 * Math.sin(a), 1.8))), 6, 20), blackOx);
  const brgSpin = spin(G.brg);
  add(brgSpin, ext(ring(circ(39.7), circ(30)), 6, 20), steel);
  const rollers = new THREE.InstancedMesh(new THREE.CylinderGeometry(2.3, 2.3, 4.4, 20), bright, 44); rollers.castShadow = rollers.receiveShadow = true; G.brg.add(rollers);
  // flexspline cup (output): diaphragm + hub, thin wall, toothed rim. Deformed every sub-frame.
  const fsSpin = spin(G.gear);
  const fsGeos = [
    ext(ring(teeth(NF, RP, 0.8 * MOD, 0.9 * MOD, 0, false), circ(23.6, 400)), 40, 48),
    (() => { const g = new THREE.CylinderGeometry(24.3, 24.3, 18.5, 240, 10, true); g.rotateX(Math.PI / 2); g.translate(0, 0, 21.5 + 9.25); return g; })(),
    (() => { const g = new THREE.CylinderGeometry(23.7, 23.7, 18.5, 240, 10, true); g.rotateX(Math.PI / 2); g.translate(0, 0, 21.5 + 9.25); return g; })(),
    (() => { const g = new THREE.RingGeometry(13, 24.3, 240, 4); g.translate(0, 0, 21.5); return g; })(),
  ];
  const fsMats = [steel, steel, std('#6E7378', 1, 0.4, {side: THREE.BackSide}), std('#9DA3A9', 1, 0.36, {side: THREE.DoubleSide})];
  fsGeos.forEach((g, i) => add(fsSpin, g, fsMats[i]));
  add(fsSpin, ext(ring(circ(14), circ(8.5)), 17, 23), steel);
  const fsBase = fsGeos.map((g) => Float32Array.from(g.attributes.position.array as Float32Array));
  // circular spline (fixed, sectioned): 202 internal teeth, flange bolted to the housing
  add(G.gear, ext(ring(circ(37), teeth(NC, RCS, 0.8 * MOD, 0.9 * MOD, (0.5 * TAU) / NC, true), true), 39, 49.5), csMat);
  add(G.gear, ext(ring(circ(49.6), circ(37.2), true, Array.from({length: 12}, (_, i) => (i * TAU) / 12 + 0.13).filter((a) => !inCut(a)).map((a) => hole(43.5 * Math.cos(a), 43.5 * Math.sin(a), 1.7))), 39, 43), blackOx);
  // wave generator (input): elliptical cam + thin flexible ball bearing, its major axis on local x
  const wgSpin = spin(G.wg), wgP = (r: number, n = 360): Prof => Array.from({length: n}, (_, i) => { const a = (TAU * i) / n; return [a, r + W0 * Math.cos(2 * a)] as [number, number]; });
  add(wgSpin, ext(ring(wgP(23.6), wgP(22.4)), 41, 47.5), steel);             // outer race (flexes with the cup)
  add(wgSpin, ext(ring(wgP(20.0), wgP(18.6)), 41, 47.5), steel);             // inner race on the cam
  add(wgSpin, ext(ring(wgP(18.6), circ(10.2), false, Array.from({length: 6}, (_, i) => hole(14.4 * Math.cos((i * TAU) / 6 + 0.5), 14.4 * Math.sin((i * TAU) / 6 + 0.5), 1.6))), 40.5, 48), blackOx);
  add(wgSpin, ext(ring(circ(12.5), circ(10.2)), 48, 50), steel);             // hub / coupling to the motor shaft
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1.25, 18, 12), bright, 30); balls.castShadow = true; G.wg.add(balls);
  // housing (dark anodised, sectioned) with the wound stator pressed into it
  add(G.gear, ext(ring(circ(55), circ(50), true), 20, 39), anod);                 // front casing between bearing and spline
  add(G.gear, ext(ring(circ(55), circ(37.2), true), 43, 49), anod);
  add(G.hous, ext(ring(circ(55), circ(50), true), 50, 82), anod);
  add(G.hous, ext(ring(circ(55), circ(49.8), true), 80, 82), anod);
  add(G.hous, ext(ring(statorBoreOuter(), statorBore(36, 38.6, 40.0, 46.5, 2.2, 1.6), true), 56, 72), stat);
  // concentrated coils around each tooth: copper racetracks, end turns standing proud of the stack (omitted in the section)
  for (let k = 0; k < 36; k++) {
    const a = (k * TAU) / 36; if (inCut(a)) continue;
    const s = new THREE.Shape(), hw = 2.2 + 1.65, hl = 8 + 3.2, rr = 2.4;
    s.moveTo(-hw + rr, -hl); s.lineTo(hw - rr, -hl); s.quadraticCurveTo(hw, -hl, hw, -hl + rr); s.lineTo(hw, hl - rr); s.quadraticCurveTo(hw, hl, hw - rr, hl);
    s.lineTo(-hw + rr, hl); s.quadraticCurveTo(-hw, hl, -hw, hl - rr); s.lineTo(-hw, -hl + rr); s.quadraticCurveTo(-hw, -hl, -hw + rr, -hl);
    const h = new THREE.Path(); h.moveTo(-2.3, -8.15); h.lineTo(2.3, -8.15); h.lineTo(2.3, 8.15); h.lineTo(-2.3, 8.15); h.lineTo(-2.3, -8.15); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, {depth: 5.2, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 2, curveSegments: 6});
    // shape x -> tangential, shape y -> axial, extrusion -> radial (r 40.6..45.8)
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(-Math.sin(a), Math.cos(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
    m.setPosition(40.6 * Math.cos(a), 40.6 * Math.sin(a), 64);
    g.applyMatrix4(m); add(G.hous, g, copper);
  }
  // rotor (frameless): back iron ring with 42 surface magnets, a web with lightening holes, the hollow shaft
  const rotSpin = spin(G.rot);
  add(rotSpin, ext(ring(circ(36.2), circ(31)), 56, 72), blackOx);
  add(rotSpin, ext(Array.from({length: 42}, (_, i) => {
    const a0 = (i * TAU) / 42 + 0.008, a1 = ((i + 1) * TAU) / 42 - 0.008, s = new THREE.Shape();
    s.moveTo(37.5 * Math.cos(a0), 37.5 * Math.sin(a0)); s.absarc(0, 0, 37.5, a0, a1, false); s.lineTo(36.2 * Math.cos(a1), 36.2 * Math.sin(a1)); s.absarc(0, 0, 36.2, a1, a0, true); return s;
  }), 56.4, 71.6), magnet);
  add(rotSpin, ext(ring(circ(31.2), circ(10), false, Array.from({length: 6}, (_, i) => hole(21 * Math.cos((i * TAU) / 6), 21 * Math.sin((i * TAU) / 6), 5.2))), 62, 65), blackOx);
  add(rotSpin, ext(ring(circ(10), circ(8)), 42, 86), steel);
  // encoder: disc on the shaft end, read head straddling its edge
  const encSpin = spin(G.enc);
  const disc = new THREE.RingGeometry(11, 33, 256, 1); disc.translate(0, 0, 80.4);
  add(encSpin, disc, encMat);
  const discB = new THREE.RingGeometry(11, 33, 128, 1); discB.rotateY(Math.PI); discB.translate(0, 0, 79.6); add(encSpin, discB, std('#2a2e33', 0.9, 0.3));
  add(encSpin, ext(ring(circ(14), circ(8)), 77, 80), steel);
  const head = new THREE.Group(); head.rotation.z = 62 * D2R; G.enc.add(head);
  const box = (sx: number, sy: number, sz: number, x: number, y: number, z: number, mat: THREE.Material) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); return add(head, g, mat); };
  box(11, 13, 3.2, 34.5, 0, 82.6, plastic); box(11, 13, 3.2, 34.5, 0, 77.4, plastic);   // the two prongs, either side of the disc
  box(4, 13, 9.6, 41.5, 0, 80, plastic);                                                   // spine
  box(1.2, 9, 3.4, 43.9, 0, 80, std('#4a5a4a', 0.2, 0.5));                                // connector edge of the board
  // rear cover (sectioned)
  add(G.cover, ext(ring(circ(55), circ(12), true), 86, 91), anod);
  add(G.cover, ext(ring(circ(55), circ(51), true), 82, 86), anod);

  // a battery cell at true scale (21700 Li-ion, 21 x 70 mm), lying apart: it is not in the joint, the pack sits in the torso
  const cell = new THREE.Group(); cell.position.set(...CELL_AT); cell.rotation.z = Math.PI / 2; scene.add(cell);
  const cyl = (r: number, h: number, y: number, mat: THREE.Material) => { const g = new THREE.CylinderGeometry(r, r, h, 64); g.translate(0, y, 0); return add(cell, g, mat); };
  cyl(10.5, 69, 0, std('#1D2227', 0, 0.55)); cyl(9.6, 0.8, 34.8, steel); cyl(4.2, 1.6, 35.6, bright); cyl(9.8, 0.6, -34.8, steel);

  const camera = new THREE.PerspectiveCamera(19, W / H, 20, 4000);
  return {renderer, scene, camera, G, outSpin, brgSpin, fsSpin, wgSpin, rotSpin, encSpin, rollers, balls, fsGeos, fsBase, key, cell};
};
// stator back: plain circle that sits inside the housing bore
function statorBoreOuter(): Prof { return circ(49.8); }

type Rig = ReturnType<typeof build>;
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), YV = new THREE.Vector3(0, 1, 0), S1 = new THREE.Vector3(1, 1, 1), P3 = new THREE.Vector3(), D3 = new THREE.Vector3();

/** pose everything at shot time u (s) */
const pose = (rig: Rig, u: number) => {
  const th = OMEGA * u + 0.7, thFs = -th / RATIO;               // wave generator / rotor; flexspline = output, the other way
  const e = (k: GroupName) => ease((u - EX0 - OFF[k][1]) / (EX1 - EX0 - 0.15));
  (Object.keys(OFF) as GroupName[]).forEach((k) => { rig.G[k].position.z = OFF[k][0] * e(k); });
  rig.rotSpin.rotation.z = rig.wgSpin.rotation.z = rig.encSpin.rotation.z = th;
  rig.outSpin.rotation.z = rig.brgSpin.rotation.z = rig.fsSpin.rotation.z = thFs;
  // flexspline deformation in its own (material) frame: psi = angle from the wave generator's major axis
  const dRel = thFs - th;
  rig.fsGeos.forEach((g, gi) => {
    const pa = g.attributes.position as THREE.BufferAttribute, b = rig.fsBase[gi], arr = pa.array as Float32Array;
    for (let i = 0; i < b.length; i += 3) {
      const x = b[i], y = b[i + 1], z = b[i + 2], s = Math.min(1, Math.max(0, (z - 21.5) / 26.5));
      if (s === 0) { arr[i] = x; arr[i + 1] = y; arr[i + 2] = z; continue; }
      const r = Math.hypot(x, y), a = Math.atan2(y, x), psi = a + dRel;
      const r2 = r + W0 * s * Math.cos(2 * psi), a2 = a - ((W0 * s) / (2 * r)) * Math.sin(2 * psi);
      arr[i] = r2 * Math.cos(a2); arr[i + 1] = r2 * Math.sin(a2); arr[i + 2] = z;
    }
    pa.needsUpdate = true; g.computeBoundingSphere();
  });
  // wave-generator balls: the cage runs at ~0.43 of the cam; each ball rides the ellipse (in the cam's frame)
  for (let i = 0; i < 30; i++) {
    const aw = 0.43 * th + (i * TAU) / 30, al = aw - th, r = 21.2 + W0 * Math.cos(2 * al);
    M4.compose(P3.set(r * Math.cos(aw), r * Math.sin(aw), 44.25), Q.identity(), S1); rig.balls.setMatrixAt(i, M4);
  }
  rig.balls.instanceMatrix.needsUpdate = true;
  // crossed rollers: orbit at half the output speed, axes alternating +-45 deg
  for (let i = 0; i < 44; i++) {
    const a = thFs / 2 + (i * TAU) / 44, sgn = i % 2 ? 1 : -1;
    D3.set(Math.cos(a) * Math.SQRT1_2, Math.sin(a) * Math.SQRT1_2, sgn * Math.SQRT1_2);
    Q.setFromUnitVectors(YV, D3); M4.compose(P3.set(41 * Math.cos(a), 41 * Math.sin(a), 13), Q, S1); rig.rollers.setMatrixAt(i, M4);
  }
  rig.rollers.instanceMatrix.needsUpdate = true;
  // the cell is brought in from the left along its own axis and settles on "batteries"
  rig.cell.position.x = CELL_AT[0] - 300 * (1 - ease((u - 0.75) / 1.0));
  // camera: long lens, from the rear three-quarter; eases back and drifts a few degrees as the stack opens
  const x = ease(u / 2.3), az = (58 + 4 * (u / 3.3)) * D2R, el = 17 * D2R, dist = 560 + 170 * x;
  const tx = 45 + 50 * x;                                          // look-at slides to the middle of the opened stack (world x = axial mm)
  const cam = rig.camera;
  cam.position.set(tx + dist * Math.cos(el) * Math.cos(az), dist * Math.sin(el), dist * Math.cos(el) * Math.sin(az));
  cam.lookAt(tx, 0, 0); cam.updateMatrixWorld();
};

const CELL_AT: [number, number, number] = [-22, -70, 70];
const SUB = 4, SHUTTER = 0.5;                                       // motion blur: 4 sub-frames over half a frame

export const Actuator: React.FC<{t0: number; t1: number}> = ({t0}) => {
  const T = useT(t0), u = T - t0;
  const rig = useMemo(build, []);
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    for (let k = 0; k < SUB; k++) {
      pose(rig, u + (((k + 0.5) / SUB) - 0.5) * SHUTTER / FPS);
      rig.renderer.render(rig.scene, rig.camera);
      ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(rig.renderer.domElement, 0, 0, W, H);
    }
    ctx.globalAlpha = 1;
  }, [u, rig]);

  // label anchors (part-local mm), projected at the frame centre
  pose(rig, u);
  rig.scene.updateMatrixWorld(true);
  const proj = (g: THREE.Object3D, a: number, r: number, z: number) => {
    const v = new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), z); g.localToWorld(v); v.project(rig.camera);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H] as [number, number];
  };
  const cMot = cue('L29', 'motors'), cGear = cue('L29', 'gearboxes'), cBat = cue('L29', 'batteries'), cSens = cue('L29', 'sensors');
  const label = (t: number, at: [number, number], dy: number, title: string, sub: string, left = false) => {
    const a = snap((T - t) / 0.3); if (a <= 0) return null;
    const [x, y] = at, ty = y + dy, k = snap((T - t) / 0.22);
    return <g>
      <line x1={x} y1={y} x2={x} y2={y + dy * k} stroke={C.machine_cool} strokeWidth={1.2} />
      <rect x={x - 3} y={y - 3} width={6} height={6} fill={C.machine_cool} opacity={a} />
      <line x1={x} y1={ty} x2={x + (left ? -26 : 26) * k} y2={ty} stroke={C.machine_cool} strokeWidth={1.2} opacity={a} />
      <g opacity={a}>
        <Tag x={x + (left ? -34 : 34)} y={ty + 9} t={title} size={28} anchor={left ? 'end' : 'start'} />
        <Tag x={x + (left ? -34 : 34)} y={ty + 38} t={sub} size={18} c={C.steel_light} mono anchor={left ? 'end' : 'start'} />
      </g>
    </g>;
  };
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <Svg>
      {label(cMot, proj(rig.G.hous, 75 * D2R, 44, 76), -150, 'frameless torque motor', 'wound stator · magnet rotor')}
      {label(cGear, proj(rig.G.gear, -95 * D2R, 37, 49), 190, 'strain-wave gear · 100:1', 'flexspline: 200 teeth · circular spline: 202')}
      {label(cBat, proj(rig.cell, 0, 0, 0), 90, 'battery cell', 'Li-ion · the pack is in the torso')}
      {label(cSens, proj(rig.G.enc, 118 * D2R, 44, 80), -120, 'encoder', 'position sensor: disc + read head')}
    </Svg>
    <Caption under t="one humanoid joint actuator, running · illustration in code: speeds slowed, flex exaggerated ×6; tooth counts and the 100:1 ratio are real" />
  </AbsoluteFill>;
};
