// A03-cubezone: L5 + the first sentence of L7 as one continuous cube shot (docs/cubes_zone_final.md + the review's six
// must-fixes and the chosen should-fixes). Frame 0 = the single cut from the welder, on the breath before "Count".
// Every beat is keyed to the recorded voice (vo/P1v2/L05.words.json, vo/P1/words.json L7). The L5 take is split at the
// gap after "hours." to hold the sum 1.2 s; the split payoff is held 1.4 s before L7.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import L5W from '../../../vo/P1v2/L05.words.json';
import P1W from '../../../vo/P1/words.json';
import {
  boxCorners, buildWorld, clamp01, COL, dRule, easeOut, glassCentre, glassCorners, histN, hull, Humans, HUMANS_END, IVORY_X, lin, pathOf,
  perimeter, pop, project, setCamera, setGlass, setHumans, smooth, tokenEase, World,
} from './cubeWorld';
import {Caption, KEY_TEXT, Odo, RigHost, Sky, Type} from './cubeKit';

// ---- the edit of the voice (seconds from the cut) ----
export const L5_AT = 4 / FPS;                   // "Count" lands 4 frames (0.17 s) after the cut
export const L5_SPLIT = 566 / FPS;              // 23.583 s into L05: the silence between "hours." and "The" (frame-exact)
export const HOLD_SUM = 29 / FPS, HOLD_SPLIT = 34 / FPS;   // 1.2 s and 1.4 s, frame-exact so the voice lands on whole frames
const words = L5W as unknown as [string, number, number][];
const L5_END_WORD = words[words.length - 1][2];                 // "homes." ends
const atL5 = (t: number) => L5_AT + t + (t > L5_SPLIT ? HOLD_SUM : 0);
export const L7_AT = atL5(L5_END_WORD) + HOLD_SPLIT;           // 40.75
export const CUT = L7_AT + 4.40;                                // the cut to A10, in L7's gap ("quickly." ends 3.88, "The" 4.80)
export const L5B_AT = L5_AT + L5_SPLIT + HOLD_SUM;              // where the second part of the L5 take starts

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w5 = (w: string, n = 1, end = false) => { let k = 0; for (const [t, a, b] of words) if (norm(t) === w && ++k === n) return atL5(end ? b : a); throw new Error('no word ' + w); };
const w7 = (w: string) => { for (const [t, a] of (P1W as unknown as Record<string, [string, number, number][]>).L7) if (norm(t) === w) return L7_AT + a; throw new Error('no L7 word ' + w); };

// word onsets on the cut's clock (T)
export const KEYS = {
  cube: w5('cube'), eighteen: w5('eighteen'), one: w5('one'), cube2: w5('cube', 2), nineteen: w5('nineteen'), hundred2End: w5('hundred', 2, true),
  two: w5('two'), today: w5('today'), billion: w5('billion'), forty: w5('forty'), year: w5('year', 2), eight: w5('eight'),
  more: w5('more'), quarter: w5('quarter'), thinking: w5('thinking'), physical: w5('physical'), machines: w7('machines'), quickly: w7('quickly'),
};
const K = KEYS;
const WAVE_END = K.thinking + 0.7, SPLIT_END = WAVE_END + 0.9;   // review must-fix 2: wave, then the split (0.9 s), label after

// ---- pure functions of T ----
export const fillN = (T: number) => {
  if (T < K.today) {
    let n = tokenEase(lin(T, K.cube, K.cube + 0.6));                                    // the unit cube extrudes on "cube"
    n += 0.293 * smooth(lin(T, K.one, K.cube2 + 0.45));                                // 1800: a little over one
    n += (2.140 - 1.293) * smooth(lin(T, K.hundred2End + 0.15, K.two + 0.12));        // 1900: about two (lands on "two")
    return n;
  }
  const u = lin(T, K.today, K.eight);                                                   // should-fix: the block completes on "eight"
  return histN(1900 + 126 * (1 - (1 - u) * (1 - u)));
};
export const humansAt = (T: number): Humans => {
  if (T >= SPLIT_END) return HUMANS_END;
  const N = fillN(T), h = Array.from({length: 8}, (_, k) => clamp01(N - k));
  const w = 1.961 * tokenEase(lin(T, K.thinking, WAVE_END));                          // the ivory wave stops at 1.961: P4 keeps an ember cap
  const ivory: [number, number] = [Math.min(w, h[0]), clamp01(Math.min(w - 1.05, 0.911))];
  const u = smooth(lin(T, WAVE_END, SPLIT_END));
  let cap: Humans['cap'] = null;
  if (u > 0) {                                                                           // should-fix: the 0.089 cap visibly moves into P7's notch
    h[4] = 0.911;
    const a = smooth(lin(u, 0, 0.3)), b = smooth(lin(u, 0.3, 0.75)), c = smooth(lin(u, 0.75, 1));
    cap = {x: -0.525 + 1.05 * b, z: 0.525 - 1.05 * b, y: 1.961 + (2.3 - 1.961) * a - (2.3 - 1.795) * c, h: 0.089};
  }
  return {h, ivory, colX: -0.525 + (IVORY_X + 0.525) * u, cap};
};
export const glassEdgeAt = (T: number) => (T < K.machines ? 0 : 0.02 + (0.0876 - 0.02) * easeOut(lin(T, K.machines, K.quickly)));

const fade = (T: number, a: number, b = 1e9, d = 0.35) => Math.min(lin(T, a, a + d), 1 - lin(T, b, b + d));
const wipe = (T: number, a: number, d = 0.35) => lin(T, a - 0.05, a - 0.05 + d);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const CubeZone: React.FC = () => {
  const frame = useCurrentFrame(), T = frame / FPS;
  const world = useMemo<World>(buildWorld, []);
  const mind = useMemo(() => buildMind(2027, 60, 150, 120, true), []);
  const ink = useRef<HTMLCanvasElement>(null);
  const hs = humansAt(T), ge = glassEdgeAt(T), N = fillN(T);
  setCamera(world, dRule(T));
  const cam = world.camera;
  const P = (x: number, y: number, z: number) => project(cam, V(x, y, z));

  useLayoutEffect(() => {
    setHumans(world, hs); setGlass(world, ge);
    world.renderer.render(world.scene, world.camera);
    const ctx = ink.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    if (ge > 0) {                                     // the glass's live ink network, clipped to the cube's projected hull
      const hl = hull(glassCorners(ge).map((p) => project(cam, p))), c = project(cam, glassCentre(ge));
      const R = Math.max(...hl.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      ctx.save(); ctx.beginPath(); hl.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
      drawMind(ctx, mind, T - K.machines + 3, c[0], c[1], R * 1.1); ctx.restore();
    }
  }, [frame, world, mind]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- overlay geometry ----
  const foot = [P(-1.025, 0.002, 0.025), P(-0.025, 0.002, 0.025), P(-0.025, 0.002, 1.025), P(-1.025, 0.002, 1.025)];
  const footLen = perimeter(foot), footP = 0.3 + 0.7 * lin(T, 0, 1.0), footOp = 1 - lin(T, K.cube, K.cube + 0.15);
  const corner = P(-0.025, 1, 1.025);
  const keyU = tokenEase(lin(T, K.today, K.today + 0.6));        // the unit label becomes the permanent key, bottom-right
  const unitX = corner[0] + 70 + 10, unitBase = corner[1] - 90 + 10;
  const keyX = W - 120 - KEY_TEXT.length * 16.8, keyBase = 1046;
  const blockTop = P(0, 2.05, 0);
  const colHull = hull(boxCorners(hs.colX - 0.5, hs.colX + 0.5, 0, 2.05, 0.025, 1.025).map((p) => project(cam, p)));
  const colTraceP = lin(T, K.quarter, K.quarter + 0.8), colTraceOp = 1 - lin(T, SPLIT_END, SPLIT_END + 0.5);
  const thinkA = P(IVORY_X, 0, 1.025), physA = P(0.525, 0, 1.025);
  const gc = project(cam, glassCentre(Math.max(ge, 0.02)));

  // ---- sky ledger: header, 1800, 1900, 2026 ----
  const rowIn = [K.eighteen, K.nineteen - 0.25, K.today];
  const yRoll = [1800, 1800 + 100 * smooth(lin(T, K.nineteen - 0.25, K.hundred2End)), 1900 + 126 * smooth(lin(T, K.today, K.today + 2.0))];
  const hoursTxt = ['≈ 1.3*', '≈ 2.1*', '7.7'], hoursAt = [K.cube2, K.two, K.eight];
  const rowOp = (i: number) => fade(T, rowIn[i]) * (i < 2 && T > rowIn[i + 1] ? 1 - 0.55 * lin(T, rowIn[i + 1], rowIn[i + 1] + 0.4) : 1);
  const peopleUp = lin(T, K.more, K.more + 0.4);                 // "more of us": the people column to 100%, underlined
  const LX = [120, 246, 408];
  const sum1Op = 1 - 0.6 * lin(T, K.thinking, K.thinking + 0.5);
  const leaderP = lin(T, K.eight + 0.35, K.eight + 0.95), leaderOp = 1 - lin(T, K.quarter, K.quarter + 0.5);
  const captions: [number, number, string[]][] = [
    [K.eighteen + 0.75, K.today, ['* Rough estimate: population × 44% at work × ~3,000 h a year. Range 1.0-1.6 (1800), 1.6-2.5 (1900).',
      'Sources: OWID population; Huberman & Minns hours, 1870-1900']],
    [K.today, K.today + 2.45, ['Between dates: population-scaled, illustrative']],
    [K.today + 2.45, K.more + 1.0, ['ILO modelled estimates 2026: 3.64 billion employed; 40.9 hours actually worked a week (main job).',
      'Hours in jobs; unpaid housework and care not counted.']],
    [K.thinking, L7_AT - 0.2, ['Thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical)',
      '24.7% of employment · ILO 2026 · hours split in proportion to workers']],
    [K.machines + 0.75, 99, ['Machine work in human-equivalent hours · this film\'s simulation']],
  ];
  const ringP = lin(T, K.machines, K.machines + 0.6);

  return <AbsoluteFill style={{background: COL.ink}}>
    <Sky />
    <RigHost world={world} />
    <canvas ref={ink} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {footOp > 0 && <path d={pathOf(foot)} fill="none" stroke={COL.steel} strokeWidth={1.5} opacity={0.8 * footOp} strokeDasharray={`${footLen * footP} ${footLen}`} />}
      {/* unit leader, from the first cube's top corner */}
      {T > K.cube + 0.6 && keyU < 1 && <path d={`M${corner[0] + 4},${corner[1] - 4} L${corner[0] + 70},${corner[1] - 90}`} stroke={COL.steel} strokeWidth={1.5} fill="none"
        strokeDasharray="200" strokeDashoffset={200 * (1 - lin(T, K.cube + 0.6, K.cube + 1.0))} opacity={1 - keyU} />}
      {/* the sum's leader, from the result down to the block's top */}
      {leaderP > 0 && leaderOp > 0 && (() => { const L = Math.hypot(blockTop[0] - 760, blockTop[1] - 214);
        return <path d={`M760,214 L${blockTop[0]},${blockTop[1] - 6}`} stroke={COL.paper} strokeWidth={1.5} opacity={0.75 * leaderOp} fill="none" strokeDasharray={`${L * leaderP} ${L}`} />; })()}
      {/* "a quarter": a hairline traces the front-left column */}
      {colTraceP > 0 && colTraceOp > 0 && (() => { const L = perimeter(colHull);
        return <path d={pathOf(colHull)} fill="none" stroke={COL.paper} strokeWidth={1.5} opacity={0.85 * colTraceOp} strokeDasharray={`${L * colTraceP} ${L}`} />; })()}
      {/* the speck's ring and leader */}
      {ringP > 0 && <>
        <circle cx={gc[0]} cy={gc[1]} r={26} fill="none" stroke={COL.glassEdge} strokeWidth={1.5} opacity={0.7} strokeDasharray={`${2 * Math.PI * 26 * ringP} 400`} transform={`rotate(-90 ${gc[0]} ${gc[1]})`} />
        <path d={`M${gc[0]},${gc[1] + 26} L${gc[0]},${gc[1] + 72}`} stroke={COL.glassEdge} strokeWidth={1.5} opacity={0.7 * lin(T, K.machines + 0.4, K.machines + 0.8)} />
      </>}
      {/* ledger underline under the people column */}
      {peopleUp > 0 && <line x1={LX[1]} x2={LX[1] + 6 * 18 * peopleUp} y1={186} y2={186} stroke={COL.paper} strokeWidth={1.5} opacity={0.9} />}
    </svg>

    {/* ---- sky: the ledger ---- */}
    <Type x={LX[0]} base={56} size={28} op={0.55 * fade(T, rowIn[0])}>year</Type>
    <Type x={LX[1]} base={56} size={28} op={0.55 * fade(T, rowIn[0])}>people</Type>
    <Type x={LX[2]} base={56} size={28} op={0.55 * fade(T, rowIn[0])}>trillion h</Type>
    {[0, 1, 2].map((i) => { const op = rowOp(i), base = 96 + 40 * i; if (op <= 0) return null;
      return <React.Fragment key={i}>
        <Type x={LX[0]} base={base} size={30} color={COL.paper} op={op}><Odo v={yRoll[i]} mask="####" /></Type>
        <Type x={LX[1]} base={base} size={30} color={COL.paper} op={Math.max(op, peopleUp * fade(T, rowIn[i]))}><Odo v={Math.round(10 * pop(yRoll[i]))} mask="#.#" /> bn</Type>
        <Type x={LX[2]} base={base} size={30} color={i === 2 ? COL.ember : COL.paper} op={op * fade(T, hoursAt[i])}>{hoursTxt[i]}</Type>
      </React.Fragment>; })}

    {/* ---- sky: the sum ---- */}
    <Type x={560} base={118} size={40} color={COL.steel} op={sum1Op} p={wipe(T, K.billion)}>3.6 billion workers</Type>
    <Type x={560 + 19 * 24} base={118} size={40} color={COL.steel} op={sum1Op} p={wipe(T, K.forty)}>{'  ×  41 hours a week'}</Type>
    <Type x={560 + 39 * 24} base={118} size={40} color={COL.steel} op={sum1Op} p={wipe(T, K.year)}>{'  ×  52 weeks'}</Type>
    <Type x={560} base={196} size={56} color={COL.paper} p={wipe(T, K.eight, 0.5)}>≈ 7.7 trillion hours of work a year</Type>
    <Type x={560} base={262} size={36} color={COL.steel} p={wipe(T, K.physical, 0.6)}>
      {'= '}<span style={{color: COL.ivory}}>1.9 thinking</span>{' + '}<span style={{color: COL.ember}}>5.8 physical</span>
    </Type>

    {/* ---- ground labels: one live at a time, plus the key ---- */}
    {keyU < 1 && <Type x={unitX} base={unitBase} size={30} color={COL.paper} op={(1 - keyU) * fade(T, K.cube + 0.8)} p={wipe(T, K.cube + 0.85)}>{KEY_TEXT}</Type>}
    {keyU > 0 && <Type x={unitX + (keyX - unitX) * keyU} base={unitBase + (keyBase - unitBase) * keyU} size={30 - 2 * keyU} color={COL.steel} op={0.4 + 0.45 * keyU}>{KEY_TEXT}</Type>}
    <Type x={thinkA[0] + 70} base={thinkA[1] + 64} size={30} color={COL.ivory} align="right" op={fade(T, SPLIT_END, K.physical)}>thinking work · 1.9 trillion h · 25%</Type>
    <Type x={physA[0]} base={physA[1] + 64} size={30} color={COL.ember} align="center" op={fade(T, K.physical, K.machines)}>physical or in-person work · 5.8 trillion h · 75%</Type>
    <Type x={gc[0] - 40} base={gc[1] + 104} size={30} color={COL.glassEdge} op={fade(T, K.machines + 0.6)} p={wipe(T, K.machines + 0.65, 0.5)}>machine thinking work · 2027 · simulation</Type>

    {captions.map(([a, b, lines], i) => { const op = fade(T, a, b); return op > 0 ? <Caption key={i} lines={lines} op={op} /> : null; })}
    {/* debug of the volume bookkeeping is in the data: N(T) = {N.toFixed(3)} */}
  </AbsoluteFill>;
};
