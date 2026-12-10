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
