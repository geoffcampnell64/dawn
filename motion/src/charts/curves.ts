// The film's growth-curve grammar (docs/design_curves.md). Three curves, never confused:
//  capability (A11 METR, task length)  -> lime, measured solid + dashed extrapolation from today, calendar years
//  loop (A17-A19, same chips, better software) -> mint, dotted (illustrative model), months after the automated researcher
//  compute (B1-B5 premise, AI chips in H100-equivalents) -> white, dashed from today (simulation), calendar years 2027-2040
// Line colour = which quantity; line style = how we know it; the fill under every machine curve is the same curve web
// (sectionB/kit makeCurveWeb/drawCurveWeb), bound to the line.
import {INKS} from '../abstract/Neural';

export const CURVE = {
  capability: {ink: INKS[1], kind: 'measured · trend', y: 'task length AI can finish'},
  loop: {ink: INKS[5], kind: 'illustrative model', y: 'effective computing power of the same chips'},
  compute: {ink: INKS[0], kind: 'simulation', y: 'AI chips, in H100-equivalents'},
} as const;
export const DASH = {measured: [] as number[], simulated: [12, 8], illustrative: [2, 7]};
export const TODAY_TAG = 'today · Dec 2026';

// "The climb" (A17-A19, sectionA/FeedbackLoop.tsx) exactly as rendered and approved: lime dashed 14/8, 3 px on an 8 px black keyline,
// white square head; x = weeks since the automated researcher (0-12), y = × the same chips, limit drawn at ×1 million (unknown).
// The premise chart (sectionB/Premise.tsx) echoes it in miniature inside its 2027-29 band, so the singularity and the chip
// build-out read as one story: software on the same chips first, then the physical world (chips, power) sets the pace.
export const CLIMB = {ink: INKS[1], dash: [14, 8], lw: 3, key: 8, limit: 1e6, wMax: 12};
/** weeks since the loop starts at which the climb reaches × v (FeedbackLoop's wOf: 28-day first generation, halving; TAU 0.6) */
export const climbW = (v: number) => { const u = Math.min(v / CLIMB.limit, 0.99999); return 8 * (1 - 1 / v) + 0.6 * (-Math.log(1 - u) - u); };
