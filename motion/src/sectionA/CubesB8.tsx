// B8-cubes (Section B, B8-B9, L25): the voxel world resumes as A03-cubezone leaves it (same camera formula, same orbit),
// frame 0 = the start of L25. The machines' ink voxels fill a cube beside the humans' corner; on "late 2028" they equal
// human thinking work (2 whole cubes, the same shape as the gold group). By 2030, "about 120" = 120 cubes (10 x 10 + 20);
// by 2040, "108,000" = 108,000 cubes, one layer high, square shell by shell away from the humans, so no cube is behind another.
// Review 3: whole cubes on every beat, as spoken; all numbers in cubeNumbers.ts; exact simulation values in the source line.
// The camera's zoom rate leads the carpet in closed form (voxelCam.ts) and settles on a drift for the payoff.
// Machine hours are human-equivalent hours from this film's simulation (data/wargame_labour_by_year.csv).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import lines from '../../../vo/P1/lines.json';
import {applyPose, CORE_K, countAt, setCore, boxCorners, buildVWorld, cellOf, cellX, cellZ, easeOut, hash01, hull, LAND_D, landP, launchTable, lin, MCUBE_CAP, MVOX_CAP, MX0, N_PHYS, N_THINK,
  PH, physX0, PM, project, setInst, smooth, VC, voxIn, VWorld, ZF} from './voxelWorld';
import {KB, machB, poseB, T_LEAP0, T_LEAP1, T_PASS, Y_PASS, yearB} from './voxelCam';
import {CN} from './cubeNumbers';
import {BigDate, fade, Key, Leader, ScaleBar, Source, Timeline, Txt, VHost, wipe} from './voxelKit';
export {KB} from './voxelCam';

// ---- clock: frame 0 = L25's start on the Part One timeline (same frame SectionB's B8-B9 Sequence starts on) ----
const START: Record<string, number> = Object.fromEntries((lines as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const B_START = START.L19;
const fr = (t: number) => Math.round((t - B_START) * FPS);
export const B8_FRAMES = fr(START.L27) - fr(START.L25);
const K = KB;

// the humans in whole cubes (cubeNumbers.ts): today's 2 + 6 until 2030, then the simulation's 2040 people work, rounded (2 + 7)
const T40 = CN.people2040.think * 1000, P40 = CN.people2040.phys * 1000;
const humB = (u: number) => { const e = smooth(lin(u, T_LEAP0, T_LEAP1));
  return {t: N_THINK + (T40 - N_THINK) * e, p: N_PHYS + (P40 - N_PHYS) * e, px0: physX0(CN.today.think) + PH * (CN.people2040.think - CN.today.think) * e}; };
const SWAP = (K.cubes + K.by2) / 2;                                                // voxels -> whole ink cubes, during the 2030 hold
// time-based landing (voxelWorld.ts landP): every voxel and cube lands 0.45 s after it launches, even when its count stops
const U1 = B8_FRAMES / FPS + 1;
const LHT = launchTable((u) => humB(u).t, -1, U1), LHP = launchTable((u) => humB(u).p, -1, U1);
const LMV = launchTable((u) => machB(u) * 1000, -1, SWAP + 1), LMC = launchTable(machB, -1, U1);
const fmt = (v: number) => (v < 10 ? v.toFixed(v < 0.1 ? 2 : 1) : Math.round(v).toLocaleString('en-US'));

export const CubesB8: React.FC = () => {
  const frame = useCurrentFrame(), u = frame / FPS;
  const world = useMemo<VWorld>(() => buildVWorld(true), []);
  const net = useMemo(() => buildMind(2040, 900, 2400, 60, true), []);           // one network across the carpet (B9's mindB; Crowd continues it)
  const ink = useRef<HTMLCanvasElement>(null);
  const pose = poseB(u);
  applyPose(world.camera, pose);
  const cam = world.camera;
  const P = (x: number, y: number, z: number) => project(cam, new THREE.Vector3(x, y, z));
  const m = machB(u), year = yearB(u), hb = humB(u);
  const side = Math.sqrt(m);
  const carpetHull = (() => { const s = Math.max(1, Math.ceil(side)); return hull(boxCorners(MX0, cellX(s - 1) + 1, 0, 1, cellZ(s - 1) - 1, ZF).map((p) => project(cam, p))); })();

  useLayoutEffect(() => {
    const {hum, mvox, mcube} = world, c = new THREE.Color(), cE = new THREE.Color(VC.ember), cG = new THREE.Color(VC.gold);
    // humans (static unless growing in the leap)
    let k = 0;
    const landT = countAt(LHT, u - LAND_D), landPh = countAt(LHP, u - LAND_D);
    for (const [isT, n, x0] of [[true, hb.t, 0], [false, hb.p, hb.px0]] as [boolean, number, number][]) {
      const Lh = isT ? LHT : LHP, ld = isT ? landT : landPh;
      for (let j = 0; j < Math.ceil(n) + 1; j++) {
        const p = landP(Lh, u, j, ld); if (p <= 0) continue;
        const ds = Math.floor(j / 1000), [dx, dy, dz] = voxIn(j % 1000);
        setInst(hum, k, x0 + ds * PH + dx, dy + (1 - easeOut(p)) * 0.3, ZF + dz, 0.25 + 0.75 * easeOut(p));
        c.copy(isT ? cG : cE).multiplyScalar(0.72 + 0.42 * hash01(isT ? j * 7 + 1 : j * 7 + 3, 2)); hum.setColorAt(k, c); k++;
      }
    }
    hum.count = k; hum.instanceMatrix.needsUpdate = true; hum.instanceColor!.needsUpdate = true;
    let kc = 0; const cc = new THREE.Color();
    const pT = Math.floor(landT), pP = Math.floor(landPh);
    for (let s = 0; s * 1000 < pT; s++) kc = setCore(world.cores, kc, s * PH, ZF, pT - s * 1000, cc.copy(cG).multiplyScalar(CORE_K));
    for (let s = 0; s * 1000 < pP; s++) kc = setCore(world.cores, kc, hb.px0 + s * PH, ZF, pP - s * 1000, cc.copy(cE).multiplyScalar(CORE_K));
    // machines: voxels until the 2030 hold, then whole cubes
    if (u < SWAP) {
      const nv = m * 1000, n = Math.min(MVOX_CAP, Math.ceil(nv) + 1), ld = countAt(LMV, u - LAND_D); let q = 0;
      for (let j = 0; j < n; j++) {
        const p = landP(LMV, u, j, ld); if (p <= 0) continue;
        const [ci, ck] = cellOf(Math.floor(j / 1000)), [dx, dy, dz] = voxIn(j % 1000);
        setInst(mvox, q, cellX(ci) + dx, dy + (1 - easeOut(p)) * 0.25, cellZ(ck) + dz, 0.25 + 0.75 * easeOut(p)); q++;
      }
      mvox.count = q; mvox.instanceMatrix.needsUpdate = true; mcube.count = 0;
      const placed = Math.floor(ld), ci = new THREE.Color(VC.ink).multiplyScalar(CORE_K);
      for (let s = 0; s * 1000 < placed && kc < 60; s++) { const [a, b] = cellOf(s); kc = setCore(world.cores, kc, cellX(a), cellZ(b), placed - s * 1000, ci); }
    } else {
      const n = Math.min(MCUBE_CAP, Math.ceil(m) + 1), ld = countAt(LMC, u - LAND_D); let q = 0;
      for (let i = 0; i < n; i++) {
        const p = landP(LMC, u, i, ld); if (p <= 0) continue;
        const [ci, ck] = cellOf(i), s = 0.982 * (0.3 + 0.7 * easeOut(p));
        setInst(mcube, q, cellX(ci) + 0.5, s / 2 + (1 - easeOut(p)) * 0.6, cellZ(ck) - 0.5, s); q++;
      }
      mcube.count = q; mcube.instanceMatrix.needsUpdate = true; mvox.count = 0;
    }
    world.cores.count = kc; world.cores.instanceMatrix.needsUpdate = true; if (world.cores.instanceColor) world.cores.instanceColor.needsUpdate = true;
    world.renderer.render(world.scene, cam);
    // the network across the carpet ("by then": the work is alive), clipped to the carpet's outline
    const ctx = ink.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const a = lin(u, K.by3 - 0.4, K.by3 + 1.2);
    if (a > 0) {
      const cx = carpetHull.reduce((s, p) => s + p[0], 0) / carpetHull.length, cy = carpetHull.reduce((s, p) => s + p[1], 0) / carpetHull.length;
      const R = Math.max(...carpetHull.map((p) => Math.hypot(p[0] - cx, p[1] - cy)));
      ctx.save(); ctx.beginPath(); carpetHull.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
      ctx.globalAlpha = 0.85 * a; drawMind(ctx, net, u + 4, cx, cy, R * 0.9); ctx.restore();
    }
  }, [frame, world, net]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- overlay ----
  const win: [number, number] = (() => { const e = smooth(lin(u, 0.3, 2.6)); return [1790 + (2024.5 - 1790) * e, 2050 + (2041.5 - 2050) * e]; })();
  const passOp = fade(u, T_PASS - 0.2, K.by + 0.3);
  const tTop = P(PH * 0.5 + 0.5, 1.05, ZF - 0.5), mTop = P(MX0 + 0.5 * PM + 0.5, 1.05, ZF - 0.5);
  const humFoot = P(6, 0, ZF);
  const RX = 1848;
  // the readout says only what the narrator says: nothing before "120"; "about 120 cubes"; the count running; "108,000 cubes"
  const readout = u < T_LEAP0 + 0.2 ? `${CN.y2030.say} cubes` : m >= CN.y2040.cubes - 0.5 ? `${CN.y2040.say} cubes` : `${fmt(m)} cubes`;
  const readOp = fade(u, K.n2030 - 0.1);
  const events = [
    {y: Y_PASS, bottom: 'passes', c: VC.ink, op: fade(u, T_PASS)},               // below the axis: never collides with 2030's label
    {y: 2030, top: CN.y2030.say, c: VC.ink, op: fade(u, K.n2030)},
    {y: 2040, top: CN.y2040.say, c: VC.ink, op: fade(u, K.n2040)},
  ];
  const sources: [number, number, string][] = [
    [-1, K.nRatio - 0.3, CN.src.sim],
    [K.nRatio - 0.3, K.nFull - 0.3, CN.src.ratio],
    [K.nFull - 0.3, 99, CN.src.fullTime],
  ];

  return <AbsoluteFill style={{background: VC.bg}}>
    <VHost world={world} />
    <canvas ref={ink} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <BigDate year={year} op={1} sub="simulation" subC={VC.ink} />
    <Key op={1} voxel={1 - lin(u, SWAP, SWAP + 1)} />
    {/* the readout, right */}
    <Txt x={RX} y={232} s={28} c={VC.ink} a="right" op={readOp}>machine thinking work</Txt>
    <Txt x={RX} y={300} s={64} c={VC.ink} a="right" w={500} op={readOp}>{readout}</Txt>
    {/* the pass: same shape, side by side in time */}
    <Leader from={[tTop[0], tTop[1] - 10]} to={[tTop[0], tTop[1] - 60]} c={VC.gold} op={fade(u, -1, K.by + 0.3)} />
    <Txt x={tTop[0]} y={tTop[1] - 76} s={28} c={VC.gold} a="center" op={fade(u, -1, K.by + 0.3)}>people · thinking</Txt>
    <Leader from={[mTop[0], mTop[1] - 10]} to={[mTop[0], mTop[1] - 60]} c={VC.ink} op={passOp} />
    <Txt x={mTop[0]} y={mTop[1] - 76} s={28} c={VC.ink} a="center" op={passOp}>machines · thinking</Txt>
    <Txt x={(tTop[0] + mTop[0]) / 2} y={Math.min(tTop[1], mTop[1]) - 170} s={36} c={VC.paper} a="center" op={passOp} p={wipe(u, T_PASS, 0.5)}>machines pass people at thinking work</Txt>
    <Txt x={(tTop[0] + mTop[0]) / 2} y={Math.min(tTop[1], mTop[1]) - 128} s={28} c={VC.ink} a="center" op={passOp} p={wipe(u, T_PASS + 0.2, 0.5)}>{`${CN.passSay} · simulation`}</Txt>
    {/* the payoff, right column */}
    <Txt x={RX} y={420} s={34} c={VC.paper} a="right" op={fade(u, K.nRatio)} p={wipe(u, K.nRatio, 0.5)}>{`${CN.ratio.say} × all human work`}</Txt>
    <Txt x={RX} y={520} s={30} c={VC.steel} a="right" op={fade(u, K.nFull)} p={wipe(u, K.nFull, 0.5)}>as people working full-time:</Txt>
    <Txt x={RX} y={566} s={40} c={VC.ember} a="right" op={fade(u, K.nFull)} p={wipe(u, K.nFull + 0.25, 0.5)}>{CN.fullTime.say}</Txt>
    <Txt x={RX} y={640} s={34} c={VC.paper} a="right" op={fade(u, K.nPer)} p={wipe(u, K.nPer, 0.5)}>{`${CN.perPerson.say} for every person alive`}</Txt>
    {/* the humans, a speck at the carpet's corner */}
    {fade(u, K.ratio - 0.2) > 0 && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <circle cx={humFoot[0]} cy={humFoot[1] - 4} r={26} fill="none" stroke={VC.ember} strokeWidth={2.5} opacity={fade(u, K.ratio - 0.2)}
        strokeDasharray={`${2 * Math.PI * 26 * lin(u, K.ratio - 0.2, K.ratio + 0.4)} 400`} transform={`rotate(-90 ${humFoot[0]} ${humFoot[1] - 4})`} /></svg>}
    <Leader from={[humFoot[0] - 28, humFoot[1] - 4]} to={[humFoot[0] - 70, humFoot[1] - 4]} c={VC.ember} op={fade(u, K.ratio - 0.2)} p={lin(u, K.ratio, K.ratio + 0.3)} />
    <Txt x={humFoot[0] - 80} y={humFoot[1] + 5} s={26} c={VC.ember} a="right" op={fade(u, K.ratio)} p={wipe(u, K.ratio, 0.5)}>all human work · 2040</Txt>
    <ScaleBar cam={cam} />
    <Timeline win={win} year={year} events={events} />
    {sources.map(([a, b, s], i) => <Source key={i} text={s} op={a < 0 ? 1 - lin(u, b, b + 0.35) : fade(u, a, b)} />)}
  </AbsoluteFill>;
};
