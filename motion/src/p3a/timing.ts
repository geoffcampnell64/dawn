// Part Three timeline (seconds), from vo/P3/lines.json: each line's start. Frame 0 of P3A = Part Three time 0.
import lines from '../../../vo/P3/lines.json';
import prepace from '../../../vo/P3/prepace/lines.json';
import W3pts from '../../../vo/P3/warp.json';
import {makeWarp} from '../lib/warp';
export const FPS = 24;
export const L: Record<string, number> = Object.fromEntries((lines.lines as {line: string; start: number}[]).map((l) => [l.line, l.start]));
export const DUR: Record<string, number> = Object.fromEntries((lines.lines as {line: string; dur: number}[]).map((l: any) => [l.line, l.dur]));
export const P3A_END = L.L75;
// Pacing (12 Dec, tools/vo/pace_all.py): offsets written as "line start + s" were measured on the OLD (pre-pace) line timing.
// wo(line, s) = the new Part time of old Part time (old line start + s), through vo/P3/warp.json. Never use it on cue/word times.
export const W3 = makeWarp(W3pts as number[][]);
const L_OLD: Record<string, number> = Object.fromEntries((prepace.lines as {line: string; start: number}[]).map((l) => [l.line, l.start]));
export const wo = (line: string, s: number) => W3(L_OLD[line] + s);
