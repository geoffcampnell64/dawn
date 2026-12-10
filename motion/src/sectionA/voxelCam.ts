// Clocks and the closed-form camera of the voxel cube world (A03-cubezone and B8-cubes). Pure functions of time.
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import L5W from '../../../vo/P1v2/L05.words.json';
import P1W from '../../../vo/P1/words.json';
import {AZ0, AZ_RATE, EL_A, lnDist, MX0, PM, Pose, RateSched, rateAt, smooth, lin, machine, machineYear, ZF} from './voxelWorld';

// ================= A (comp clock t: frame 0 = the cut from the welder, on "hours," of L5) =================
export const L5_AT = -18 / FPS;                 // L5 starts 0.75 s before the cut ("Count that work" plays over the welder)
export const L5_SPLIT = 566 / FPS;              // the silence between "hours." and "The" (frame-exact)
export const HOLD_SUM = 29 / FPS, HOLD_SPLIT = 34 / FPS;
const words = L5W as unknown as [string, number, number][];
const atL5 = (t: number) => L5_AT + t + (t > L5_SPLIT ? HOLD_SUM : 0);
export const L7_AT = atL5(words[words.length - 1][2]) + HOLD_SPLIT;
export const CUT = L7_AT + 4.40;               // the cut to A10, in L7's gap ("quickly." ends 3.88, "The" 4.80)
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w5 = (w: string, n = 1, end = false) => { let k = 0; for (const [t, a, b] of words) if (norm(t) === w && ++k === n) return atL5(end ? b : a); throw new Error('no word ' + w); };
const P1 = P1W as unknown as Record<string, [string, number, number][]>;
const w7 = (w: string) => { for (const [t, a] of P1.L7) if (norm(t) === w) return L7_AT + a; throw new Error('no L7 word ' + w); };
export const KEYS = {
  picture: w5('picture'), cube: w5('cube'), rough: w5('rough'), eighteen: w5('eighteen'), one: w5('one'), cube2: w5('cube', 2), cube2End: w5('cube', 2, true),
  by: w5('by'), nineteen: w5('nineteen'), two: w5('two'), today: w5('today'), billion: w5('billion'), forty: w5('forty'), year: w5('year', 2),
  eight: w5('eight'), more: w5('more'), quarter: w5('quarter'), thinking: w5('thinking'), teachers: w5('teachers'), physical: w5('physical'),
  homes: w5('homes', 1, true), machines: w7('machines'), thinking7: w7('thinking'), quickly: w7('quickly'),
};
const K = KEYS;

// A camera: a zoom whose rate changes only by smooth blends (ln d integrated in closed form), a constant slow orbit,
// and the humans' front-left corner held on screen (it drifts once, smoothly, from the centre to the lower left).
export const SCHED_A: RateSched = {t0: 0, lnd0: Math.log(0.5), r0: 0.25, steps: [
  [0.1, 1.0, 0.55],           // the count 1 -> 1,000 voxels: about x10 in width by "cube"
  [2.6, 1.6, -0.765],        // settle to a slow drift over the history
  [K.today - 0.8, 1.4, 0.06], // today: the row runs out to 7.7 cubes
  [K.eight - 1.8, 2.4, -0.085], // the hold: almost still, never stopped
]};
export const poseA = (t: number): Pose => {
  const u = smooth(lin(t, 1.6, 8.5));
  return {az: AZ0 + AZ_RATE * t, el: EL_A, d: Math.exp(lnDist(SCHED_A, t)), P: new THREE.Vector3(0, 0, ZF),
    sx: W * (0.38 + (0.12 - 0.38) * u), sy: H * (0.62 + (0.79 - 0.62) * u)};
};

// ================= B (comp clock u: frame 0 = the start of L25) =================
const w25 = (w: string, n = 1) => { let k = 0; for (const [t, a] of P1.L25) if (norm(t) === w && ++k === n) return a; throw new Error('no L25 word ' + w); };
export const KB = {
  machines: w25('machines'), late: w25('late'), y2028: w25('2028'), by: w25('by'), y2030: w25('2030'), n120: w25('120'), cubes: w25('cubes'),
  by2: w25('by', 2), y2040: w25('2040'), n108: w25('108'), n000: w25('000'), cubes2: w25('cubes', 2), nearly: w25('nearly'), n12: w25('12'), all: w25('all'),
  n48: w25('48'), full: w25('full'), more: w25('more'), n5: w25('5'), alive: w25('alive'), by3: w25('by', 3),
};
const KBb = KB;
export const V_PASS = 1.911;                                  // human thinking work today (ILO 2026), the glass's mark
export const Y_PASS = machineYear(V_PASS);                    // 2028.79: "late 2028" in the simulation
export const T_PASS = KBb.y2028 - 0.05;
export const T_LEAP0 = KBb.by2, T_LEAP1 = KBb.n000 - 0.1;     // 2030 -> 2040
export const yearB = (u: number) => {
  if (u < T_PASS) return 2028 + (Y_PASS - 2028) * smooth(lin(u, 0.2, T_PASS));
  if (u < KBb.by) return Y_PASS;
  if (u < KBb.n120) return Y_PASS + (2030 - Y_PASS) * smooth(lin(u, KBb.by, KBb.n120));
  if (u < T_LEAP0) return 2030;
  return 2030 + 10 * smooth(lin(u, T_LEAP0, T_LEAP1));
};
export const machB = (u: number) => Math.min(108200, machine(yearB(u)));    // trillion h (= cubes)

const A_END = poseA(CUT);
const LEAP_R = 0.98, LEAP_S = 1.2, END_S = [W * 0.43, H * 0.52];
export const SCHED_B: RateSched = {t0: 0, lnd0: lnDist(SCHED_A, CUT), r0: rateAt(SCHED_A, CUT), steps: [
  [KBb.by - 0.9, 1.6, 0.22],             // 2028.8 -> 2030: out to the 11 x 11 square
  [KBb.n120 + 0.1, 1.4, -0.17],          // the 2030 hold: a slow drift
  [T_LEAP0 - 1.0, 1.2, LEAP_R],          // the leap: x10 in width about every 2.3 s, leading the carpet
  [T_LEAP0 + LEAP_S, 2.6, -LEAP_R - 0.054], // and the long settle onto a drift for the payoff
]};
export const carpetCentre = new THREE.Vector3(MX0 + 329 * PM / 2, 0.5, ZF - 329 * PM / 2);
export const poseB = (u: number): Pose => {
  const e = smooth(lin(u, T_LEAP0 - 0.6, T_LEAP0 + 2.6));
  const h = Math.sqrt(Math.max(1, machB(u))) * PM / 2;                   // the carpet's live centre (continuous in its count)
  const P = new THREE.Vector3(0, 0, ZF).lerp(new THREE.Vector3(MX0 + h, 0.5, ZF - h), e);
  return {az: AZ0 + AZ_RATE * (CUT + u), el: A_END.el + 8 * smooth(lin(u, KBb.by - 0.6, KBb.n120 + 1)) + 22 * e, d: Math.exp(lnDist(SCHED_B, u)), P,
    sx: A_END.sx + (END_S[0] - A_END.sx) * e, sy: A_END.sy + (END_S[1] - A_END.sy) * e};
};
export {machine, PM, MX0};
