// C4 (L29 "At the end of 2026, more than 5 million industrial robots are at work ... Humanoids are the newest arrivals,
// with about 60,000 shipped in 2026, almost all by Chinese companies."). Unit chart (P1-032a), one square = 10,000 robots.
// 500 ink squares fill on "5 million"; "robot arms on production lines" on its words; 6 squares, kept apart (a year's
// shipments, a flow, not a fleet), on "60,000"; the Chinese share on "Chinese". Squares always drift, ink moving inside.
// v2 (docs/plan_sectionC_v2.md, note b): a spinning yellow 6-axis arm and a spinning humanoid float over their cohorts, built
// in raw three.js (primitives, no downloads), rendered per frame like Actuator.tsx. One shared scale, 170 px/m (arm ~1.5 m in
// its ready pose, humanoid 1.7 m); the squares are counts, so the models cannot be to their scale. Bases level, 30 px above
// the grid top; a 30% ink hairline drops from each to its cohort. One hard key, ambient 0.12, matte, turntable 1 rev / 16 s.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, INKS, cue, hash, rng, snap, useCanvas, useT} from '../sectionB/kit';

const CELL = 24, COLS = 25, GX = 200, GY = 470, HX = 1300, HY = 926;
const BASE_Y = GY - 30, ARM_X = GX + (COLS * CELL) / 2, HUM_X = HX + 3 * CELL;   // model bases (screen px)
const PXM = 170, FOV = 18, TILT = 8, D2R = Math.PI / 180, TAU = Math.PI * 2, REV = 16;
const YELLOW = '#E3B30F', GRAPHITE = '#2A2C30', GREY = '#C9CED6', VISOR = '#121418', HAIR = 'rgba(245,230,222,0.3)';

// ---- the two models (metres, y up, base at the origin) ----
const mat = (c: string) => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, metalness: 0});
const Y = new THREE.Vector3(0, 1, 0);
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], dir?: THREE.Vector3) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); if (dir) o.quaternion.setFromUnitVectors(Y, dir.clone().normalize());
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const cyl = (r0: number, r1: number, h: number) => new THREE.CylinderGeometry(r1, r0, h, 48);
const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 4, r);
const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const Z = v(0, 0, 1);
/** a part between two points (geometry built along y) */
const span = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, geo: (len: number) => THREE.BufferGeometry, m: THREE.Material) => {
  const d = b.clone().sub(a), c = a.clone().add(b).multiplyScalar(0.5);
  return add(g, geo(d.length()), m, [c.x, c.y, c.z], d);
};

// 6-axis arm, FANUC/KUKA proportions, no logos. Arm plane = xy. Ready pose J2 +20 deg (from vertical), J3 -35 deg (forearm
// from the perpendicular to the lower arm: 15 deg above horizontal), J5 -50 deg (tool 35 deg below horizontal).
const buildArm = () => {
  const g = new THREE.Group(), y = mat(YELLOW), k = mat(GRAPHITE);
  add(g, cyl(0.26, 0.26, 0.03), k, [0, 0.015, 0]);                               // plinth
  add(g, cyl(0.225, 0.215, 0.17), y, [0, 0.115, 0]);                             // base, dia 0.45 m
  add(g, cyl(0.205, 0.205, 0.012), k, [0, 0.206, 0]);                            // J1 joint line
  add(g, cyl(0.2, 0.18, 0.16), y, [0, 0.29, 0]);                                 // J1 turret
  add(g, rbox(0.3, 0.26, 0.34, 0.04), y, [0.05, 0.45, 0]);                       // shoulder housing
  const S = v(0.1, 0.52), j2 = 20 * D2R, j3 = -35 * D2R, j5 = -50 * D2R;
  add(g, cyl(0.14, 0.14, 0.28), y, [S.x, S.y, 0], Z);                            // J2 hub
  add(g, cyl(0.085, 0.085, 0.1), k, [S.x, S.y, -0.19], Z);                       // J2 motor cap
  const la = v(Math.sin(j2), Math.cos(j2)), E = S.clone().addScaledVector(la, 0.75);
  span(g, S, E, (l) => rbox(0.17, l, 0.16, 0.05), y);                            // lower arm, 0.75 m
  add(g, cyl(0.12, 0.12, 0.24), y, [E.x, E.y, 0], Z);                            // elbow (J3)
  add(g, cyl(0.075, 0.075, 0.09), k, [E.x, E.y, 0.16], Z);                       // J3 motor cap
  const fa = Math.atan2(la.y, la.x) - Math.PI / 2 - j3, f = v(Math.cos(fa), Math.sin(fa));
  span(g, E.clone().addScaledVector(f, -0.2), E.clone().addScaledVector(f, 0.06), (l) => rbox(0.2, l, 0.2, 0.04), y);   // J4-J6 motor housing
  span(g, E.clone().addScaledVector(f, -0.26), E.clone().addScaledVector(f, -0.2), (l) => cyl(0.07, 0.07, l), k);        // its rear motor cap
  span(g, E.clone().addScaledVector(f, 0.06), E.clone().addScaledVector(f, 0.6), (l) => cyl(0.085, 0.062, l), y);        // upper arm, 0.65 m to the wrist
  span(g, E.clone().addScaledVector(f, 0.24), E.clone().addScaledVector(f, 0.255), (l) => cyl(0.083, 0.083, l), k);      // J4 roll joint line
  const Wr = E.clone().addScaledVector(f, 0.65);
  add(g, cyl(0.062, 0.062, 0.16), y, [Wr.x, Wr.y, 0], Z);                        // J5 wrist
  const ta = fa + j5, t = v(Math.cos(ta), Math.sin(ta)), at = (s: number) => Wr.clone().addScaledVector(t, s);
  span(g, at(0.02), at(0.11), (l) => cyl(0.052, 0.05, l), y);                    // J6
  span(g, at(0.11), at(0.13), (l) => cyl(0.05, 0.05, l), k);                     // flange
  span(g, at(0.13), at(0.21), (l) => new THREE.BoxGeometry(0.075, l, 0.12), k);  // plain gripper body
  for (const s of [-1, 1]) { const a = at(0.25); add(g, new THREE.BoxGeometry(0.02, 0.08, 0.025), k, [a.x, a.y, s * 0.04], t); }   // fingers
  const hose = new THREE.CatmullRomCurve3([v(-0.13, 0.4, 0.1), v(-0.1, 0.62, 0.15), la.clone().multiplyScalar(0.4).add(S).add(v(-0.1, 0, 0.13)),
    E.clone().add(v(-0.12, 0.06, 0.13)), E.clone().addScaledVector(f, -0.12).add(v(0, 0.1, 0.06))]);
  add(g, new THREE.TubeGeometry(hose, 64, 0.018, 12), k);                        // dress pack hose
  return g;
};

// generic 1.7 m humanoid: rounded-box torso, capsule limbs, graphite joint rings, mitten hands, visor band. Faces +z.
// Working pose: knees 8 deg, elbows 40 deg, hands at the waist.
const buildHumanoid = () => {
  const g = new THREE.Group(), m = mat(GREY), k = mat(GRAPHITE), vz = mat(VISOR);
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
    span(g, a, b, (l) => new THREE.CapsuleGeometry(r, Math.max(0.01, l - 2 * r), 8, 24), m);
    for (const p of [a, b]) { const d = b.clone().sub(a).normalize(); span(g, p.clone().addScaledVector(d, -0.015), p.clone().addScaledVector(d, 0.015), () => cyl(r + 0.01, r + 0.01, 0.03), k); }
  };
  const kn = 4 * D2R;
  for (const s of [-1, 1]) {
    add(g, rbox(0.11, 0.07, 0.24, 0.025), m, [s * 0.11, 0.035, 0.03]);           // foot
    const A = v(s * 0.11, 0.09), Kn = A.clone().add(v(0, 0.42 * Math.cos(kn), 0.42 * Math.sin(kn))), Hp = Kn.clone().add(v(0, 0.42 * Math.cos(kn), -0.42 * Math.sin(kn)));
    limb(A, Kn, 0.055); limb(Kn, Hp, 0.07);
    const Sh = v(s * 0.245, 1.43), El = v(s * 0.265, 1.16, -0.01), e = 40 * D2R, Ha = El.clone().add(v(-s * 0.02, -0.25 * Math.cos(e), 0.25 * Math.sin(e)));
    add(g, new THREE.SphereGeometry(0.065, 24, 16), k, [Sh.x, Sh.y, 0]);          // shoulder
    limb(Sh, El, 0.05); limb(El, Ha, 0.045);
    const fd = Ha.clone().sub(El).normalize(), hc = Ha.clone().addScaledVector(fd, 0.07);
    add(g, rbox(0.055, 0.12, 0.09, 0.025), m, [hc.x, hc.y, hc.z], fd);            // mitten hand
  }
  add(g, rbox(0.33, 0.14, 0.2, 0.05), m, [0, 0.97, 0]);                          // pelvis
  add(g, cyl(0.12, 0.12, 0.06), k, [0, 1.07, 0]);                                // waist ring
  add(g, rbox(0.4, 0.42, 0.23, 0.07), m, [0, 1.3, 0]);                           // torso
  add(g, cyl(0.045, 0.045, 0.07), k, [0, 1.54, 0]);                              // neck
  add(g, rbox(0.19, 0.23, 0.21, 0.07), m, [0, 1.585, 0]);                        // head, top at 1.70 m
  add(g, rbox(0.18, 0.06, 0.03, 0.012), vz, [0, 1.6, 0.096]);                    // visor band
  return g;
};

// one stage per model: its own transparent canvas, the same camera and light (so both share 170 px/m)
const CW = 640, CH = 440;
const makeStage = (model: THREE.Group) => {
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setSize(CW, CH, false); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight('#ffffff', 0.12));
  const key = new THREE.DirectionalLight('#F6F4F0', 2.2);                       // hard key, upper left front
  key.position.set(-4, 6, 5); key.target.position.set(0, 0.8, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, {left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 20});
  scene.add(key, key.target);
  const spin = new THREE.Group(); spin.add(model); scene.add(spin);
  const d = CH / (2 * PXM * Math.tan((FOV / 2) * D2R)), tgt = v(0, 0.85, 0);
  const camera = new THREE.PerspectiveCamera(FOV, CW / CH, 0.5, 50);
  camera.position.set(0, tgt.y + d * Math.sin(TILT * D2R), d * Math.cos(TILT * D2R)); camera.lookAt(tgt); camera.updateMatrixWorld();
  const o = v(0, 0, 0).project(camera), base = [(o.x * 0.5 + 0.5) * CW, (-o.y * 0.5 + 0.5) * CH];   // the base centre on the canvas
  return {renderer, scene, camera, spin, base};
};
type Stage = ReturnType<typeof makeStage>;

const Model: React.FC<{stage: Stage; x: number; a: number; rise: number; angle: number}> = ({stage, x, a, rise, angle}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, CW, CH);
    if (a <= 0) return;
    stage.spin.rotation.y = angle; stage.spin.position.y = -0.25 * (1 - rise);
    stage.renderer.render(stage.scene, stage.camera); ctx.drawImage(stage.renderer.domElement, 0, 0, CW, CH);
  }, [stage, a, rise, angle]);
  return <canvas ref={ref} width={CW} height={CH} style={{position: 'absolute', left: x - stage.base[0], top: BASE_Y - stage.base[1], width: CW, height: CH, opacity: a}} />;
};

export const RobotsToday: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const c5 = cue('L29', '5'), c5e = cue('L29', 'industrial', 1, true), cArms = cue('L29', 'robot', 3), c60 = cue('L29', '60'), cCh = cue('L29', 'Chinese');
  const cArmUp = cue('L29', 'nearly'), cHum = cue('L29', 'Humanoids'), cHumUp = cue('L29', 'newest') - 0.1;
  const order = useMemo(() => { const r = rng(5); return [...Array(500).keys()].map((i) => [i, r()]).sort((a, b) => a[1] - b[1]).map(([i]) => i); }, []);
  const born = useMemo(() => { const b = new Float32Array(500); order.forEach((i, k) => { b[i] = c5 + (c5e - c5) * (k / 500); }); return b; }, [order, c5, c5e]);
  const arm = useMemo(() => makeStage(buildArm()), []), hum = useMemo(() => makeStage(buildHumanoid()), []);
  const hq = snap((T - c60) / 0.3);
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(T / 0.7), te = T - ep * 0.7;
    const sq = (x: number, y: number, i: number, a: number, bold: boolean) => {
      const dx = Math.sin(T * 0.8 + i * 1.7) * 1.3, dy = Math.cos(T * 0.6 + i * 2.3) * 1.3, s = CELL - 5;
      const X = x + 2.5 + dx, Y0 = y + 2.5 + dy, ink = INKS[1 + (i % (INKS.length - 1))];
      ctx.globalAlpha = a; ctx.strokeStyle = bold ? INKS[0] : 'rgba(244,244,240,0.32)'; ctx.lineWidth = bold ? 2 : 1; ctx.strokeRect(X, Y0, s, s);
      // ink inside: three nodes and a link that snaps each epoch
      const p = [0, 1, 2].map((q) => [X + 3 + hash(i * 3 + q, ep) * (s - 6), Y0 + 3 + hash(i * 5 + q, ep + 1) * (s - 6)]);
      const pp = [0, 1, 2].map((q) => [X + 3 + hash(i * 3 + q, ep - 1) * (s - 6), Y0 + 3 + hash(i * 5 + q, ep) * (s - 6)]);
      const k = snap(te / 0.17), P = p.map((w, q) => [pp[q][0] + (w[0] - pp[q][0]) * k, pp[q][1] + (w[1] - pp[q][1]) * k]);
      ctx.strokeStyle = ink; ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); if (hash(i, ep) < 0.5) ctx.lineTo(P[2][0], P[2][1]); ctx.stroke();
      ctx.fillStyle = ink; ctx.globalAlpha = a; P.forEach(([px, py]) => ctx.fillRect(px - 1.25, py - 1.25, 2.5, 2.5));
    };
    for (let i = 0; i < 500; i++) { const a = snap((T - born[i]) / 0.12); if (a <= 0) continue; sq(GX + (i % COLS) * CELL, GY + Math.floor(i / COLS) * CELL, i, a, false); }
    for (let i = 0; i < 6; i++) { const a = snap((T - c60 - i * 0.05) / 0.2); if (a <= 0) continue; sq(HX + i * CELL, HY, 900 + i, a, true); }
    ctx.globalAlpha = 1;
  }, [T]);
  const a5 = snap((T - c5) / 0.3), aArms = snap((T - cArms) / 0.3), aCh = snap((T - cCh) / 0.3);
  const riseA = snap((T - cArmUp) / (cArms - cArmUp)), riseH = snap((T - cHum) / (cHumUp - cHum));
  const lineA = snap((T - cArms) / 0.3), lineH = snap((T - cHumUp) / 0.4);
  const spin = (T / REV) * TAU - 0.6;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Model stage={arm} x={ARM_X} a={snap((T - cArmUp) / 0.4)} rise={riseA} angle={spin} />
    <Model stage={hum} x={HUM_X} a={snap((T - cHum) / 0.4)} rise={riseH} angle={spin + Math.PI / 2} />
    <Svg>
      <line x1={ARM_X} y1={BASE_Y} x2={ARM_X} y2={BASE_Y + (GY - BASE_Y) * lineA} stroke={HAIR} strokeWidth={1.5} />
      <line x1={HUM_X} y1={BASE_Y} x2={HUM_X} y2={BASE_Y + (HY - BASE_Y) * lineH} stroke={HAIR} strokeWidth={1.5} />
      <g opacity={riseA}><Tag x={ARM_X + 250} y={BASE_Y - 200} t="one robot arm · ~1.5 m" size={22} c={K.mist} mono /></g>
      <g opacity={riseH}><Tag x={HUM_X + 90} y={BASE_Y - 220} t="one humanoid · ~1.7 m" size={22} c={K.mist} mono /></g>
      <g opacity={a5}><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 136} t="industrial robots at work" size={28} /><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 100} t="more than 5 million" size={28} /></g>
      <g opacity={aArms}><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 48} t="nearly all: robot arms" size={22} c={K.mist} mono /><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 20} t="on production lines" size={22} c={K.mist} mono /></g>
      <g opacity={hq}>
        <Tag x={HUM_X + 30} y={HY - 300} t="humanoids shipped in 2026" size={28} />
        <Tag x={HUM_X + 30} y={HY - 266} t="about 60,000 · forecast" size={22} c={K.mist} mono />
        <Tag x={HUM_X + 30} y={HY - 236} t="a year's shipments, not a fleet" size={20} c={K.mist} mono />
      </g>
      <g opacity={aCh}><Tag x={HUM_X + 30} y={HY - 168} t="Chinese companies: over 97%" size={26} /><Tag x={HUM_X + 30} y={HY - 138} t="of shipments, first half of 2026" size={20} c={K.mist} mono /></g>
    </Svg>
    <Title t="Robots at work" sub="same scale · one square = 10,000 robots" />
    <Caption t={'IFR World Robotics 2026: 5.08 million industrial robots in operation at the end of 2025 (stock) · humanoids: Smart Analytics Global, Aug 2026\n(H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · models: generic, illustrative, to one scale'} />
  </AbsoluteFill>;
};
