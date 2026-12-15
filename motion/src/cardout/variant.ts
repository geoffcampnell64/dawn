// Which coin transformation leads into Part Two / Part Three (docs/match_cuts_20261212.md). Defaults = the recommendation; previews pick
// another with --props='{"j2":"rim"}' etc. 'v1' = the first prototype (rim laid on the limb, cross-blended; Geoff: "very weak").
import {getInputProps} from 'remotion';
// 14 Dec: Geoff picked J2-B (the rim ignites) and asked for it done better: 'dawn' (J2-B v3, cardout/CoinDawn) is the default now.
const P = getInputProps() as {j2?: 'dawn' | 'face' | 'rim' | 'v1'; j3?: 'spin' | 'dawn' | 'orb' | 'v1'};
export const J2: 'dawn' | 'face' | 'rim' | 'v1' = P.j2 ?? 'dawn';
// 14 Dec (round 3): J3 rebuilt in J2-B v3's grammar ('dawn', cardout/CoinDawn3); 'orb' and 'v1' kept for comparison
// 14 Dec notes (item 12): 'spin' (J3 v4, cardout/CoinSpin3) is the default: no hang, the coin keeps its momentum, its whole disc becomes
// the planet. 'dawn' (v3) stays for comparison.
export const J3: 'spin' | 'dawn' | 'orb' | 'v1' = P.j3 ?? 'spin';
// round 3 (14 Dec): J5 (P4 -> Part Five) 'cut' = the plain hard cut (the ITER clip still plays at 0.75 so its scene jump never shows);
// 'heat' = the round-1 heat-vision dissolve (judged an effect, not a transformation)
export const J5: 'cut' | 'heat' = (getInputProps() as {j5?: 'cut' | 'heat'}).j5 ?? 'cut';
