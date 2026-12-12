// Part One pacing (12 Dec 2026, tools/vo/pace_all.py) for Section A: the narration got sentence pauses and longer line gaps.
// W1 maps OLD Part One seconds (vo/P1/prepace/lines.json layout) to NEW ones (vo/P1/lines.json); inLine() does the same for a
// time measured INTO a line on the old take. Section A's own clock is not the Part timeline (it has its own holds and gaps):
// its warp is built from W1 line by line in warpA.ts.
import W1pts from '../../../vo/P1/warp.json';
import OLDJ from '../../../vo/P1/prepace/lines.json';
import NEWJ from '../../../vo/P1/lines.json';
import {makeWarp} from '../lib/warp';

export const W1 = makeWarp(W1pts);
type Ln = {line: string; start: number; dur: number};
const byLine = (j: {lines: Ln[]}) => Object.fromEntries(j.lines.map((l) => [l.line, l])) as Record<string, Ln>;
export const OLD_L = byLine(OLDJ as {lines: Ln[]}), NEW_L = byLine(NEWJ as {lines: Ln[]});
/** t seconds into line L on the OLD (pre-pace) take -> seconds into L on the paced take */
export const inLine = (L: string, t: number) => W1(OLD_L[L].start + t) - NEW_L[L].start;
