// Clocks and the closed-form camera of the voxel cube world (A03-cubezone and B8-cubes). Pure functions of time.
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import L5W from '../../../vo/P1/L05.words.json';    // 11 Dec batch 4 re-take: hours, the cube named once ("picture each trillion of them as a cube")
import P1W from '../../../vo/P1/words.json';
import {CN} from './cubeNumbers';
import {inLine} from './pace';
import {cueIn, Word} from '../sectionB/spoken';
import {AZ0, AZ_RATE, EL_A, lnDist, MX0, PM, Pose, RateSched, rateAt, smooth, lin, machine, machineYear, ZF} from './voxelWorld';

// ================= A (comp clock t: frame 0 = the cut from the welder, on "hours," of L5) =================
export const L5_AT = -0.91;                    // L5 starts 0.91 s before the cut, just before "hours." ("Count that work in" plays over the welder)
export const L5_SPLIT_OLD = 573 / FPS;          // the silence (23.60-24.13 s) between "eight trillion hours." and "The", batch 4 take
// paced take (12 Dec): the same point through the pacing warp, on a whole frame (632 = 26.33 s, inside the new 26.04-27.30 s silence)
export const L5_SPLIT = Math.round(inLine('L5', L5_SPLIT_OLD) * FPS) / FPS;
export const HOLD_SUM = 29 / FPS, HOLD_SPLIT = 34 / FPS;
const words = L5W as unknown as [string, number, number][];
const atL5 = (t: number) => L5_AT + t + (t > L5_SPLIT ? HOLD_SUM : 0);
export const L7_AT = atL5(words[words.length - 1][2]) + HOLD_SPLIT;
export const CUT = L7_AT + inLine('L7', 4.40);  // the cut to A10, in L7's gap ("quickly." ends 3.88, "The" 4.80); old-take time, warped
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w5 = (w: string, n = 1, end = false) => { let k = 0; for (const [t, a, b] of words) if (norm(t) === w && ++k === n) return atL5(end ? b : a); throw new Error('no word ' + w); };
const P1 = P1W as unknown as Record<string, [string, number, number][]>;
const w7 = (w: string) => { for (const [t, a] of P1.L7) if (norm(t) === w) return L7_AT + a; throw new Error('no L7 word ' + w); };
// Batch 4 take (vo/L05v4.mp3): "Count that work in hours, and picture each trillion of them as a cube. A rough estimate ...":
// cube = the 1 -> 1,000 voxel count completes on the spoken "cube"; cube2 = the SECOND "trillion" (1800's).
// Earlier 11 Dec take: "Count that work in hours. A rough estimate puts the world's working year in eighteen hundred at a little over a
// trillion hours. By nineteen hundred, the estimate is about two trillion. Today ..." Keys keep their old names (they name beats):
// cube = the 1 -> 1,000 voxel count lands ("puts"); rough = the date 1800 arrives ("eighteen"); one/cube2 = 1800's
// "a little over a trillion" (the unit cube); the rest as before.
export const KEYS = {
  cube: w5('cube'), rough: w5('eighteen'), eighteen: w5('eighteen'), one: w5('little'), cube2: w5('trillion', 2), cube2End: w5('trillion', 2, true),
  by: w5('by'), nineteen: w5('nineteen'), two: w5('two'), today: w5('today'), billion: w5('billion'), forty: w5('forty'), year: w5('year', 2),
  eight: w5('eight'), more: w5('more'), quarter: w5('quarter'), thinking: w5('thinking'), teachers: w5('teachers'), physical: w5('physical'),
  homes: w5('homes', 1, true), machines: w7('machines'), thinking7: w7('thinking'), quickly: w7('quickly'),
};
const K = KEYS;

// A camera: a zoom whose rate changes only by smooth blends (ln d integrated in closed form), a constant slow orbit,
// and the humans' front-left corner held on screen (it drifts once, smoothly, from the centre to the lower left).
export const SCHED_A: RateSched = {t0: 0, lnd0: Math.log(0.5), r0: 0.25, steps: [
  [K.cube - 2.07, 1.0, 0.55],  // the count 1 -> 1,000 voxels: about x10 in width by "cube" (same pull as before, keyed to the word)
  [K.cube + 0.43, 1.6, -0.765], // settle to a slow drift over the history
  // batch 4 L5 take: the count and the history run ~0.6 s / ~1.9 s longer; this pair slows the drift (settle -> today) by just
  // enough (ln d -0.222) that the framing from "Today" on, A03's end and B8's start (SCHED_B) are as in the 11 Dec take
  // paced narration (12 Dec): the beats are further apart, so the three drift rates are re-solved (were -0.0249/+0.0249, 0.06,
  // -0.085) to give the same ln d on "Today", on "eight" and at CUT as before: same framing from "Today" on, A03's end and B8's start
  [K.cube + 0.43, 1.6, -0.02644], [K.today - 0.8, 1.4, 0.02644],
  [K.today - 0.8, 1.4, 0.05225], // today: the row runs out to 7.7 cubes
  [K.eight - 1.8, 2.4, -0.07770], // the hold: almost still, never stopped
]};
export const poseA = (t: number): Pose => {
  const u = smooth(lin(t, K.rough + 0.33, K.rough + 5.93));                    // the corner drift starts as 1800 arrives
  return {az: AZ0 + AZ_RATE * t, el: EL_A, d: Math.exp(lnDist(SCHED_A, t)), P: new THREE.Vector3(0, 0, ZF),
    sx: W * (0.38 + (0.12 - 0.38) * u), sy: H * (0.68 + (0.745 - 0.68) * u)};   // Review 6: 0.79 -> 0.745, clear of the lifted rule (G9)
};

// ================= B (comp clock u: frame 0 = the start of L25) =================
// L25 cues (seconds into L25), robust to digits vs spelled-out numbers (sectionB/spoken.ts); keys name the BEAT, not the word,
// so a re-take with new numbers only changes the phrases here (v5 take: "in 2028", "about two hundred", "nearly a hundred and
// ninety thousand", "roughly twenty thousand", "more than eighty trillion", "about nine thousand").
const w25 = (w: string | string[], n = 1, end = false) => cueIn(P1.L25 as Word[], 'L25', w, n, end);
// 11 Dec re-take (hours, not cubes): "By the start of 2030 they do about two hundred trillion hours of it a year. By 2040 that
// has grown nearly a thousand times." (keys cubes/cubes2 now sit on "hours" and "times"). 11 Dec r7 take: "By 2040 that has grown more
// than eight hundred times." (n2040 = "more than eight", n000 = "eight hundred": the leap lands on the number; `more` = the second one).
export const KB = {
  machines: w25('machines'), y2028: w25('2028'), by: w25('by'), y2030: w25('2030'), n2030: w25(['two hundred', '200']), cubes: w25('hours'),
  by2: w25('by', 2), y2040: w25('2040'), n2040: w25(['more than eight', 'nearly']), n000: w25(['eight hundred', '800', 'thousand']), cubes2: w25('times'),
  ratio: w25(['roughly']), nRatio: w25(['twenty thousand', '20']), all: w25('all'),
  nFull: w25(['eighty', '80']), full: w25('full'), more: w25('more', 2), nPer: w25(['nine thousand', '9']), alive: w25('alive'), by3: w25('by', 3),
};
const KBb = KB;
export const V_PASS = CN.today.thinkData;                     // human thinking work today (ILO 2026, 1.911): the data's crossing
// 2028.79: "late 2028" in the simulation; held below .8 so the big date never freezes mid-roll (its digits roll in .8-1)
export const Y_PASS = Math.min(machineYear(V_PASS), Math.floor(machineYear(V_PASS)) + 0.795);
export const T_PASS = KBb.y2028 - 0.05;
export const T_LEAP0 = KBb.by2, T_LEAP1 = KBb.n000 - 0.1;     // 2030 -> 2040
export const yearB = (u: number) => {
  if (u < T_PASS) return 2028 + (Y_PASS - 2028) * smooth(lin(u, 0.2, T_PASS));
  if (u < KBb.by) return Y_PASS;
  if (u < KBb.n2030) return Y_PASS + (2030 - Y_PASS) * smooth(lin(u, KBb.by, KBb.n2030));
  if (u < T_LEAP0) return 2030;
  return 2030 + 10 * smooth(lin(u, T_LEAP0, T_LEAP1));
};
// What the frame SHOWS of machine work, in cubes: the simulation's curve, corrected in log space so each held beat is the
// spoken whole number (cubeNumbers.ts): the pass = people's thinking cubes (2), 2030 = "about 120", 2040 = "108,000".
// The correction is interpolated against ln(value) between beats, so the count stays monotone and only moves while it runs.
const BEATS: [number, number][] = [[V_PASS, CN.today.think], [CN.series.find((p) => p[0] === 2030)![1], CN.y2030.cubes],
  [CN.series[CN.series.length - 1][1], CN.y2040.cubes]];
const corr = (v: number) => {
  const lv = Math.log(Math.max(v, 1e-9)), pts = BEATS.map(([d, c]) => [Math.log(d), Math.log(c / d)]);
  if (lv <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (lv <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (lv - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};
export const shownMachine = (v: number) => Math.min(CN.y2040.cubes, v * Math.exp(corr(v)));
export const machB = (u: number) => {                                                     // cubes shown (1 cube = 1 trillion h)
  const v = machine(yearB(u));
  return shownMachine(u >= T_PASS ? Math.max(v, V_PASS) : v);                             // from the pass on: at least people's thinking
};

const A_END = poseA(CUT);
const LEAP_R = 1.3, LEAP_S = 0.64, END_S = [W * 0.27, H * 0.81];
export const SCHED_B: RateSched = {t0: 0, lnd0: lnDist(SCHED_A, CUT), r0: rateAt(SCHED_A, CUT), steps: [
  [KBb.by - 0.9, 1.6, 0.29],             // the pass -> 2030: out to the 15 x 15 square (200 cubes)
  [KBb.n2030 + 0.1, 1.4, -0.24],          // the 2030 hold: a slow drift
  [T_LEAP0 - 0.95, 1.0, LEAP_R],          // the leap: x10 in width about every 2.3 s, leading the carpet
  [T_LEAP0 + LEAP_S, 2.2, -LEAP_R - 0.054], // and the long settle onto a drift for the payoff
]};
const CSIDE = Math.ceil(Math.sqrt(CN.y2040.cubes));
export const carpetCentre = new THREE.Vector3(MX0 + CSIDE * PM / 2, 0.5, ZF - CSIDE * PM / 2);
export const poseB = (u: number): Pose => {
  const e = smooth(lin(u, T_LEAP0 - 0.6, T_LEAP0 + 2.6));
  const P = new THREE.Vector3(0, 0, ZF);                                  // the zoom stays about the humans' corner
  return {az: AZ0 + AZ_RATE * (CUT + u), el: A_END.el + 8 * smooth(lin(u, KBb.by - 0.6, KBb.n2030 + 1)) + 22 * e, d: Math.exp(lnDist(SCHED_B, u)), P,
    sx: A_END.sx + (END_S[0] - A_END.sx) * e, sy: A_END.sy + (END_S[1] - A_END.sy) * e};
};
export {machine, PM, MX0};
