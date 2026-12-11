// A03-cubezone (VOXEL, art card 4, Geoff 10 Dec): L5 + the first sentence of L7 as one continuous shot, on black.
// Frame 0 = the cut from the welder on "hours," (L5 starts 0.75 s earlier, over the welder). One voxel = one billion hours;
// the count runs 1 -> 10 -> 100 -> 1,000 voxels = one trillion-hour cube as the camera pulls back (Powers of Ten). The same
// row then holds 1800 ("a little over one cube": 1), 1900 ("about two": 2) and today ("nearly eight": 8), voxel by voxel; on
// "thinking" a quarter of the voxels turn gold and fly into the thinking group (2 cubes, RIGHT, beside the machines' place; Review 5
// N4) while the rest close up as physical work (6, left). Review 3: whole cubes on every beat, as spoken; every number comes from cubeNumbers.ts (docs/cubes_consistency.md).
// Voxels land on a fixed 0.45 s clock after they launch (voxelWorld.ts landP), so none is ever left hanging mid-drop.
// On "Machines" the simulation's 2027 machine work appears: less than one voxel. The camera is closed-form (voxelCam.ts).
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {F_NARRATOR, FPS} from '../lib/theme';
import {applyPose, buildVWorld, countAt, LAND_D, landP, launchTable, CORE_K, setCore, clamp01, easeOut, hash01, histN, lin, MX0, N_THINK, N_TODAY, PH, thinkX0, project, setInst, smooth,
  THINK, VC, voxIn, VOX, VWorld, ZF} from './voxelWorld';
import {CUT, KEYS, poseA} from './voxelCam';
import {CN} from './cubeNumbers';
import {BigDate, fade, Key, Leader, ScaleBar, Source, Timeline, Txt, VHost, wipe} from './voxelKit';
export {CUT, KEYS, L5_AT, L7_AT} from './voxelCam';

const K = KEYS;
// ---- pure functions of T ----
const T_OPEN1 = K.cube + 0.1;
// Whole cubes on every beat, as spoken (cubeNumbers.ts): the unit cube IS 1800's "a little over one cube" (1), 1900's
// "about two" (2), today's "nearly eight" (8). Between beats the count runs; today's run keeps the estimate's shape
// (population x hours, 1900 -> 2026) rescaled to land exactly on the spoken whole number.
const C1800 = CN.y1800.cubes, C1900 = CN.y1900.cubes, CTODAY = CN.today.cubes, H1900 = histN(1900), H2026 = histN(2026);
export const voxCount = (T: number) => {                                           // human voxels counted (1 voxel = 1 billion hours)
  if (T < T_OPEN1) return Math.pow(10, 3 * smooth(lin(T, 0.15, T_OPEN1)));
  if (T < K.today) return 1000 * (1 + (C1800 - 1) * smooth(lin(T, K.one, K.cube2End)) + (C1900 - C1800) * smooth(lin(T, K.nineteen + 0.3, K.two + 0.2)));
  return 1000 * (C1900 + (CTODAY - C1900) * (histN(yearToday(T)) - H1900) / (H2026 - H1900));
};
const yearToday = (T: number) => { const u = lin(T, K.today, K.eight); return 1900 + 126 * (1 - (1 - u) * (1 - u)); };
export const yearA = (T: number) => {
  if (T < K.today) return 1800 + 100 * smooth(lin(T, K.by, K.nineteen + 0.7));
  if (T < K.machines) return Math.min(2026, yearToday(T));
  return 2026 + smooth(lin(T, K.machines, K.machines + 0.9));
};
const LA = launchTable(voxCount, -1, CUT + 1);                                     // each voxel launches as the count passes it
const WAVE0 = K.quarter, WAVE1 = K.thinking + 0.4, FLY0 = K.thinking + 0.55, FLY_SPREAD = 1.4, FLY_D = 0.9;
// 2027 (1 Jan, the simulation's start): v5 = 0.0065 trillion h = 6.5 voxels -> 6 whole voxels in a 3 x 2 patch (no number shown);
// a run under one voxel (v4: 0.67) shows one speck scaled to its share instead.
const V27 = CN.series[0][1] * 1000, NSPECK = V27 < 1 ? 1 : Math.round(V27), SPECK = V27 < 1 ? Math.cbrt(Math.max(0.3, V27)) : 1;
const specAt = (i: number): [number, number] => [i % 3, Math.floor(i / 3)];
const SPECK_SAY = V27 < 1 ? 'less than one voxel' : 'a few voxels';
const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US');

export const CubeZone: React.FC = () => {
  const frame = useCurrentFrame(), T = frame / FPS;
  const world = useMemo<VWorld>(() => buildVWorld(false), []);
  const pose = poseA(T);
  applyPose(world.camera, pose);
  const cam = world.camera;
  const P = (x: number, y: number, z: number) => project(cam, new THREE.Vector3(x, y, z));
  const nv = voxCount(T), year = yearA(T);

  useLayoutEffect(() => {
    const {hum, mvox} = world, c = new THREE.Color(), cE = new THREE.Color(VC.ember), cG = new THREE.Color(VC.gold);
    const n = Math.min(N_TODAY, Math.ceil(nv) + 1), front = -0.6 + (CTODAY * PH + 1.4) * lin(T, WAVE0, WAVE1), tx0 = thinkX0(CN.today.phys);
    const landed = countAt(LA, T - LAND_D);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const p = landP(LA, T, i, landed); if (p <= 0) continue;
      const slot = Math.floor(i / 1000), [vx, vy, vz] = voxIn(i % 1000);
      let x = slot * PH + vx, y = vy + (1 - easeOut(p)) * 0.3, z = ZF + vz;
      const isT = i < N_TODAY && THINK.isT[i] === 1;
      let g = isT ? clamp01((front - x) / 0.8) : 0;
      if (T > FLY0 && i < N_TODAY) {                                              // the split: each voxel flies to its group
        const j = THINK.dest[i], dj = isT ? j / N_THINK : j / (N_TODAY - N_THINK);
        const s = smooth(lin(T, FLY0 + FLY_SPREAD * dj, FLY0 + FLY_SPREAD * dj + FLY_D));
        if (s > 0) {
          const ds = Math.floor(j / 1000), [dx, dy, dz] = voxIn(j % 1000);
          const tx = (isT ? tx0 + ds * PH : ds * PH) + dx, ty = dy, tz = ZF + dz;
          const hArc = isT ? 0.35 + 0.09 * Math.abs(tx - x) : 0.12 + 0.05 * Math.abs(tx - x);
          x += (tx - x) * s; z += (tz - z) * s; y += (ty - y) * s + 4 * hArc * s * (1 - s);
        }
        if (isT) g = 1;
      }
      const sc = 0.25 + 0.75 * easeOut(p);
      setInst(hum, k, x, y, z, sc);
      const jit = 0.66 + 0.5 * hash01(i, 2);
      c.copy(cE).lerp(cG, g).multiplyScalar(jit); hum.setColorAt(k, c); k++;
    }
    hum.count = k; hum.instanceMatrix.needsUpdate = true; if (hum.instanceColor) hum.instanceColor.needsUpdate = true;
    // dark cores in the completed layers: the row's cubes before the split, the two groups after it
    let kc = 0; const cc = new THREE.Color(), placed = Math.floor(landed);
    if (T < FLY0) for (let s = 0; s * 1000 < placed; s++) kc = setCore(world.cores, kc, s * PH, ZF, placed - s * 1000, cc.copy(cE).multiplyScalar(CORE_K));
    else if (T > FLY0 + FLY_SPREAD + FLY_D) {
      for (let s = 0; s < CN.today.think; s++) kc = setCore(world.cores, kc, tx0 + s * PH, ZF, N_THINK - s * 1000, cc.copy(cG).multiplyScalar(CORE_K));
      for (let s = 0; s < CN.today.phys; s++) kc = setCore(world.cores, kc, s * PH, ZF, N_TODAY - N_THINK - s * 1000, cc.copy(cE).multiplyScalar(CORE_K));
    }
    world.cores.count = kc; world.cores.instanceMatrix.needsUpdate = true; if (world.cores.instanceColor) world.cores.instanceColor.needsUpdate = true;
    // the machines' 2027 work: one speck, less than a voxel
    const sp = easeOut(lin(T, K.machines, K.machines + 0.5));
    if (sp > 0) {
      for (let i = 0; i < NSPECK; i++) {
        const [ix, iz] = specAt(i), si = easeOut(lin(T, K.machines + 0.08 * i, K.machines + 0.5 + 0.08 * i));
        setInst(mvox, i, MX0 + VOX / 2 + ix * VOX, VOX * SPECK / 2, ZF - VOX / 2 - iz * VOX, SPECK * si);
        mvox.setColorAt(i, c.set(VC.ink).multiplyScalar(0.8 + 0.35 * hash01(i, 5)));
      }
      mvox.count = NSPECK; mvox.instanceMatrix.needsUpdate = true; mvox.instanceColor!.needsUpdate = true;
    } else mvox.count = 0;
    world.renderer.render(world.scene, cam);
  }, [frame, world]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- overlay ----
  const openOp = 1 - lin(T, K.rough - 0.3, K.rough + 0.2);
  const dateOp = lin(T, K.rough - 0.1, K.rough + 0.4);
  const vcount = Math.min(1000, nv);
  const unitTxt = T < K.cube - 0.1 ? (vcount < 1.5 ? 'billion hours · 1 voxel' : 'billion hours') : '= 1 trillion hours · 1 cube';
  const sub = T < K.nineteen + 0.4 ? (T > K.cube2 ? `${CN.y1800.say} trillion hours of work a year *` : '') : T < K.today ? (T > K.two ? `${CN.y1900.say} trillion hours of work a year *` : '')
    : T < K.machines ? 'today' : '2027 · simulation';
  const subOp = T < K.today ? fade(T, T < K.nineteen + 0.4 ? K.cube2 : K.two, T < K.nineteen + 0.4 ? K.nineteen + 0.1 : K.today - 0.2, 0.3) : T < K.machines ? fade(T, K.today, K.machines - 0.2, 0.3) : lin(T, K.machines + 0.2, K.machines + 0.6);
  // labels on the 3D
  const thinkSide = P(thinkX0(CN.today.phys) + (CN.today.think - 1) * PH + 1.05, 0.55, ZF - 0.5), physTop = P((CN.today.phys - 1) * PH / 2 + 0.5, 1.05, ZF - 0.5);
  const labT = fade(T, FLY0 + FLY_SPREAD + FLY_D - 0.2), labP = fade(T, K.physical);
  const sp = P(MX0 + VOX * (NSPECK > 1 ? 1.5 : 0.5), VOX * SPECK / 2, ZF - VOX * (NSPECK > 3 ? 1 : 0.5));
  const ring = lin(T, K.machines, K.machines + 0.6);
  // the timeline's events (human totals)
  const events = [
    {y: 1800, top: `${CN.y1800.say}*`, c: VC.ember, op: fade(T, K.cube2)},                 // no population labels (unspoken; Geoff 10 Dec)
    {y: 1900, top: `${CN.y1900.say}*`, c: VC.ember, op: fade(T, K.two)},
    {y: 2026, top: CN.today.say, bottom: undefined, c: VC.ember, op: fade(T, K.eight)},
  ];
  const sources: [number, number, string][] = [
    [K.eighteen + 0.6, K.today, CN.src.hist],
    [K.today, K.thinking - 0.2, CN.src.ilo],
    [K.thinking - 0.2, K.machines - 0.2, CN.src.think],
    [K.machines - 0.2, 99, CN.src.machines],
  ];

  return <AbsoluteFill style={{background: VC.bg}}>
    <VHost world={world} />
    {/* the count, then the date */}
    {openOp > 0 && <>
      <div style={{position: 'absolute', left: 64, top: 70, fontFamily: F_NARRATOR, fontWeight: 600, fontSize: 168, lineHeight: 1.25, color: VC.paper, opacity: openOp, letterSpacing: -4, fontVariantNumeric: 'tabular-nums'}}>
        {fmtInt(vcount)}</div>
      <Txt x={74} y={300} s={32} c={VC.paper} op={openOp}>{unitTxt}</Txt>
    </>}
    <BigDate year={year} op={dateOp} sub={sub} subC={T < K.machines ? VC.steel : VC.ink} subOp={subOp} />
    <Key op={lin(T, K.cube + 0.6, K.cube + 1.2)} />
    {/* today's sum */}
    <Txt x={74} y={350} s={34} op={fade(T, K.billion, K.thinking)} p={wipe(T, K.billion)}>3.6 billion people at work</Txt>
    <Txt x={74} y={392} s={34} op={fade(T, K.forty, K.thinking)} p={wipe(T, K.forty)}>{'× a little over 40 hours a week  × 52 weeks'}</Txt>
    <Txt x={74} y={450} s={44} c={VC.paper} op={fade(T, K.eight - 0.1)} p={wipe(T, K.eight, 0.5)}>{CN.today.say} trillion hours of work a year</Txt>
    <Txt x={74} y={498} s={36} op={fade(T, K.thinking)} p={wipe(T, K.thinking, 0.6)}>
      {'= '}<span style={{color: VC.gold}}>{CN.today.thinkSay} thinking</span>{' + '}<span style={{color: VC.ember}}>{CN.today.physSay} physical</span>
    </Txt>
    {/* group labels: names only; the spoken shares ("about a quarter", "the rest") are on the sum line above */}
    {/* thinking sits at the row's far end now (N4), higher on screen in perspective: its label goes beside it, clear of the sum line */}
    <Leader from={[thinkSide[0] + 10, thinkSide[1]]} to={[thinkSide[0] + 40, thinkSide[1]]} c={VC.gold} op={labT} />
    <Txt x={thinkSide[0] + 50} y={thinkSide[1] + 11} s={30} c={VC.gold} op={labT}>thinking</Txt>
    <Leader from={[physTop[0], physTop[1] - 10]} to={[physTop[0], physTop[1] - 40]} c={VC.ember} op={labP} />
    <Txt x={physTop[0]} y={physTop[1] - 54} s={30} c={VC.ember} a="center" op={labP}>physical or in person</Txt>
    {/* the machines' speck */}
    {ring > 0 && <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={sp[0]} cy={sp[1]} r={34} fill="none" stroke={VC.ink} strokeWidth={2.5} strokeDasharray={`${2 * Math.PI * 34 * ring} 400`} transform={`rotate(-90 ${sp[0]} ${sp[1]})`} />
    </svg>}
    <Leader from={[sp[0], sp[1] - 34]} to={[sp[0], sp[1] - 120]} c={VC.ink} op={lin(T, K.machines + 0.4, K.machines + 0.8)} />
    <Txt x={sp[0]} y={sp[1] - 172} s={32} c={VC.ink} a="center" op={fade(T, K.machines + 0.6)} p={wipe(T, K.machines + 0.6, 0.5)}>machines · 2027</Txt>
    <Txt x={sp[0]} y={sp[1] - 134} s={24} c={VC.ink} a="center" op={fade(T, K.thinking7)} p={wipe(T, K.thinking7, 0.5)}>{SPECK_SAY}</Txt>
    <ScaleBar cam={cam} op={lin(T, 0.3, 0.9)} />
    <Timeline win={[1790, 2050]} year={Math.max(1800, year)} events={events} op={lin(T, K.rough - 0.2, K.rough + 0.6)} />
    {sources.map(([a, b, s], i) => <Source key={i} text={s} op={fade(T, a, b)} />)}
  </AbsoluteFill>;
};
