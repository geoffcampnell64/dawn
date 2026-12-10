// Part Three timeline (seconds), from vo/P3/lines.json: each line's start. Frame 0 of P3A = Part Three time 0.
import lines from '../../../vo/P3/lines.json';
export const FPS = 24;
export const L: Record<string, number> = Object.fromEntries((lines.lines as {line: string; start: number}[]).map((l) => [l.line, l.start]));
export const DUR: Record<string, number> = Object.fromEntries((lines.lines as {line: string; dur: number}[]).map((l: any) => [l.line, l.dur]));
export const P3A_END = L.L75;
