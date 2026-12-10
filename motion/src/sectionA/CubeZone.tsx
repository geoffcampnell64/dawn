// A03-cubezone (VOXEL, art card 4, Geoff 10 Dec): L5 + the first sentence of L7 as one continuous shot, on black.
// Frame 0 = the cut from the welder on "hours," (L5 starts 0.75 s earlier, over the welder). One voxel = one billion hours;
// the count runs 1 -> 10 -> 100 -> 1,000 voxels = one trillion-hour cube as the camera pulls back (Powers of Ten). The same
// row then holds 1800 (≈ 1.3*, rough estimate), 1900 (≈ 2.1*) and today (7.7, ILO 2026), voxel by voxel; on "thinking" a
// quarter of the voxels turn gold and fly into the thinking group (1.9) while the rest close up as physical work (5.8).
// On "Machines" the simulation's 2027 machine work appears: less than one voxel. The camera is closed-form (voxelCam.ts).
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {F_NARRATOR, FPS} from '../lib/theme';
import {applyPose, arrive, buildVWorld, CORE_K, setCore, clamp01, easeOut, hash01, histN, lin, MX0, N_THINK, N_TODAY, PH, physX0, pop, project, setInst, smooth,
  THINK, VC, voxIn, VOX, VWorld, ZF} from './voxelWorld';
import {CUT, KEYS, poseA} from './voxelCam';
import {BigDate, fade, Key, Leader, ScaleBar, Source, Timeline, Txt, VHost, wipe} from './voxelKit';
export {CUT, KEYS, L5_AT, L7_AT} from './voxelCam';

const K = KEYS;
// ---- pure functions of T ----
const T_OPEN1 = K.cube + 0.1;
export const voxCount = (T: number) => {                                           // human voxels counted (1 voxel = 1 billion hours)
  if (T < T_OPEN1) return Math.pow(10, 3 * smooth(lin(T, 0.15, T_OPEN1)));
  if (T < K.today) return 1000 * (1 + 0.293 * smooth(lin(T, K.one, K.cube2End)) + (2.140 - 1.293) * smooth(lin(T, K.nineteen + 0.3, K.two + 0.2)));
  return 1000 * histN(yearToday(T));
};
const yearToday = (T: number) => { const u = lin(T, K.today, K.eight); return 1900 + 126 * (1 - (1 - u) * (1 - u)); };
export const yearA = (T: number) => {
  if (T < K.today) return 1800 + 100 * smooth(lin(T, K.by, K.nineteen + 0.7));
  if (T < K.machines) return Math.min(2026, yearToday(T));
  return 2026 + smooth(lin(T, K.machines, K.machines + 0.9));
};
const WAVE0 = K.quarter, WAVE1 = K.thinking + 0.4, FLY0 = K.thinking + 0.55, FLY_SPREAD = 1.4, FLY_D = 0.9;
const SPECK = Math.cbrt(0.6721);                                                     // 2027: 0.00067 trillion h = 0.67 voxel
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
    const n = Math.min(N_TODAY, Math.ceil(nv) + 1), front = -0.6 + 10.6 * lin(T, WAVE0, WAVE1), px0 = physX0(2);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const p = arrive(nv, i); if (p <= 0) continue;
      const slot = Math.floor(i / 1000), [vx, vy, vz] = voxIn(i % 1000);
      let x = slot * PH + vx, y = vy + (1 - easeOut(p)) * 0.3, z = ZF + vz;
      const isT = i < N_TODAY && THINK.isT[i] === 1;
      let g = isT ? clamp01((front - x) / 0.8) : 0;
      if (T > FLY0 && i < N_TODAY) {                                              // the split: each voxel flies to its group
        const j = THINK.dest[i], dj = isT ? j / N_THINK : j / (N_TODAY - N_THINK);
        const s = smooth(lin(T, FLY0 + FLY_SPREAD * dj, FLY0 + FLY_SPREAD * dj + FLY_D));
        if (s > 0) {
          const ds = Math.floor(j / 1000), [dx, dy, dz] = voxIn(j % 1000);
          const tx = (isT ? ds * PH : px0 + ds * PH) + dx, ty = dy, tz = ZF + dz;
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
    let kc = 0; const cc = new THREE.Color(), ramp = Math.min(140, Math.max(1, 0.15 * nv)), placed = Math.floor(nv - ramp);
    if (T < FLY0) for (let s = 0; s * 1000 < placed; s++) kc = setCore(world.cores, kc, s * PH, ZF, placed - s * 1000, cc.copy(cE).multiplyScalar(CORE_K));
    else if (T > FLY0 + FLY_SPREAD + FLY_D) {
      for (let s = 0; s < 2; s++) kc = setCore(world.cores, kc, s * PH, ZF, N_THINK - s * 1000, cc.copy(cG).multiplyScalar(CORE_K));
      for (let s = 0; s < 6; s++) kc = setCore(world.cores, kc, px0 + s * PH, ZF, N_TODAY - N_THINK - s * 1000, cc.copy(cE).multiplyScalar(CORE_K));
    }
    world.cores.count = kc; world.cores.instanceMatrix.needsUpdate = true; if (world.cores.instanceColor) world.cores.instanceColor.needsUpdate = true;
    // the machines' 2027 work: one speck, less than a voxel
    const sp = easeOut(lin(T, K.machines, K.machines + 0.5));
    if (sp > 0) {
      setInst(mvox, 0, MX0 + VOX / 2, VOX * SPECK / 2, ZF - VOX / 2, SPECK * sp);
      mvox.setColorAt(0, c.set(VC.ink)); mvox.count = 1; mvox.instanceMatrix.needsUpdate = true; mvox.instanceColor!.needsUpdate = true;
    } else mvox.count = 0;
    world.renderer.render(world.scene, cam);
  }, [frame, world]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- overlay ----
  const openOp = 1 - lin(T, K.rough - 0.3, K.rough + 0.2);
  const dateOp = lin(T, K.rough - 0.1, K.rough + 0.4);
  const vcount = Math.min(1000, nv);
  const unitTxt = T < K.cube - 0.1 ? (vcount < 1.5 ? 'billion hours · 1 voxel' : 'billion hours') : '= 1 trillion hours · 1 cube';
  const sub = T < K.nineteen + 0.4 ? (T > K.cube2 ? '≈ 1.3 trillion hours of work a year *' : '') : T < K.today ? (T > K.two ? '≈ 2.1 trillion hours of work a year *' : '')
    : T < K.machines ? 'today' : '2027 · simulation';
  const subOp = T < K.today ? fade(T, T < K.nineteen + 0.4 ? K.cube2 : K.two, T < K.nineteen + 0.4 ? K.nineteen + 0.1 : K.today - 0.2, 0.3) : T < K.machines ? fade(T, K.today, K.machines - 0.2, 0.3) : lin(T, K.machines + 0.2, K.machines + 0.6);
  // labels on the 3D
  const thinkTop = P(PH * 0.5 + 0.5, 1.05, ZF - 0.5), physTop = P(physX0(2) + 2.5 * PH + 0.5, 1.05, ZF - 0.5);
  const labT = fade(T, FLY0 + FLY_SPREAD + FLY_D - 0.2), labP = fade(T, K.physical);
  const sp = P(MX0 + VOX / 2, VOX * SPECK / 2, ZF - VOX / 2);
  const ring = lin(T, K.machines, K.machines + 0.6);
  // the timeline's events (human totals; population on "more of us")
  const popOp = fade(T, K.more - 0.1);
  const events = [
    {y: 1800, top: '≈ 1.3*', bottom: popOp > 0 ? `${pop(1800).toFixed(1)} bn people` : undefined, c: VC.ember, op: fade(T, K.cube2)},
    {y: 1900, top: '≈ 2.1*', bottom: popOp > 0 ? `${pop(1900).toFixed(1)} bn people` : undefined, c: VC.ember, op: fade(T, K.two)},
    {y: 2026, top: '7.7', bottom: undefined, c: VC.ember, op: fade(T, K.eight)},
  ];
  const sources: [number, number, string][] = [
    [K.eighteen + 0.6, K.today, '* rough estimate: population × 44% at work × ~3,000 h a year (range 1.0-1.6 in 1800, 1.6-2.5 in 1900) · OWID population; Huberman & Minns hours'],
    [K.today, K.thinking - 0.2, 'ILO modelled estimates 2026: 3.64 billion employed, 40.9 h actually worked a week · unpaid care not counted · between dates population-scaled'],
    [K.thinking - 0.2, K.machines - 0.2, 'thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical): 24.7% of employment, ILO 2026; hours split in proportion'],
    [K.machines - 0.2, 99, 'machine work in human-equivalent hours · this film\'s simulation'],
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
    <Txt x={74} y={392} s={34} op={fade(T, K.forty, K.thinking)} p={wipe(T, K.forty)}>{'× 41 hours a week  × 52 weeks'}</Txt>
    <Txt x={74} y={450} s={44} c={VC.paper} op={fade(T, K.eight - 0.1)} p={wipe(T, K.eight, 0.5)}>≈ 7.7 trillion hours of work a year</Txt>
    <Txt x={74} y={498} s={36} op={fade(T, K.thinking)} p={wipe(T, K.thinking, 0.6)}>
      {'= '}<span style={{color: VC.gold}}>1.9 thinking</span>{' + '}<span style={{color: VC.ember}}>5.8 physical</span>
    </Txt>
    {/* group labels */}
    <Leader from={[thinkTop[0], thinkTop[1] - 10]} to={[thinkTop[0], thinkTop[1] - 40]} c={VC.gold} op={labT} />
    <Txt x={thinkTop[0]} y={thinkTop[1] - 54} s={30} c={VC.gold} a="center" op={labT}>thinking · 1.9 · 25%</Txt>
    <Leader from={[physTop[0], physTop[1] - 10]} to={[physTop[0], physTop[1] - 40]} c={VC.ember} op={labP} />
    <Txt x={physTop[0]} y={physTop[1] - 54} s={30} c={VC.ember} a="center" op={labP}>physical or in person · 5.8 · 75%</Txt>
    {/* the machines' speck */}
    {ring > 0 && <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={sp[0]} cy={sp[1]} r={34} fill="none" stroke={VC.ink} strokeWidth={2.5} strokeDasharray={`${2 * Math.PI * 34 * ring} 400`} transform={`rotate(-90 ${sp[0]} ${sp[1]})`} />
    </svg>}
    <Leader from={[sp[0], sp[1] - 34]} to={[sp[0], sp[1] - 120]} c={VC.ink} op={lin(T, K.machines + 0.4, K.machines + 0.8)} />
    <Txt x={sp[0]} y={sp[1] - 172} s={32} c={VC.ink} a="center" op={fade(T, K.machines + 0.6)} p={wipe(T, K.machines + 0.6, 0.5)}>machines · 2027</Txt>
    <Txt x={sp[0]} y={sp[1] - 134} s={24} c={VC.ink} a="center" op={fade(T, K.thinking7)} p={wipe(T, K.thinking7, 0.5)}>0.0007 trillion h: less than one voxel</Txt>
    <ScaleBar cam={cam} op={lin(T, 0.3, 0.9)} />
    <Timeline win={[1790, 2050]} year={Math.max(1800, year)} events={events} op={lin(T, K.rough - 0.2, K.rough + 0.6)} />
    {sources.map(([a, b, s], i) => <Source key={i} text={s} op={fade(T, a, b)} />)}
  </AbsoluteFill>;
};
