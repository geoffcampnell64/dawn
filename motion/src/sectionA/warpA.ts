// Section A pacing warp (12 Dec 2026, tools/vo/pace_all.py). timeline.json keeps the v08 cut on the OLD (pre-pace) clock; this
// module maps it onto the paced narration. Section A's clock is its own (the L5 split hold, hand-set gaps), so the warp is built
// line by line: inside each line's audio, the Part One warp W1 (vo/P1/warp.json) relative to the line's start; the L5 split moves
// to the same point of the paced take (voxelCam L5_SPLIT, a whole frame) and keeps its 29-frame hold; L7 still starts where
// voxelCam puts it (L5's last word + the two holds); L9, L11 and L13 keep their old gap after the previous line, or the paced
// 1.0 s line gap if that is longer (L9 -> L11 and L11 -> L13 were 0.06 / 0.21 s). Between lines the map is linear, after the
// last line slope 1 (A20's tail after "plants." keeps its 1.5 s).
//   WA(s): old Section A seconds -> new. SHOTS / AUDIO / A_TOTAL: the paced cut. compClock(src): a comp's own clock, old -> new.
import tl from './timeline.json';
import W1pts from '../../../vo/P1/warp.json';
import {FPS} from '../lib/theme';
import {makeWarp} from '../lib/warp';
import {NEW_L, OLD_L, W1} from './pace';
import {HOLD_SUM, L5_SPLIT, L5_SPLIT_OLD, L7_AT} from './voxelCam';

export type Shot = {at: number; dur: number; kind: string; src: string; from?: number; lead?: number};
export type Cue = {at: number; src: string; from?: number; to?: number};
const SH0 = tl.shots as Shot[], AU0 = tl.audio as Cue[];
// the old takes in public/vo are the pre-pace files (vo/P1/prepace/*); the paced ones are copied in as *_paced.mp3 (job script)
const LINE: Record<string, [string, string]> = {'vo/L05v4.mp3': ['L5', 'vo/L05_paced.mp3'], 'vo/L07.mp3': ['L7', 'vo/L07_paced.mp3'],
  'vo/L09v3.mp3': ['L9', 'vo/L09_paced.mp3'], 'vo/L11.mp3': ['L11', 'vo/L11_paced.mp3'], 'vo/L13v3.mp3': ['L13', 'vo/L13_paced.mp3']};

// one audio segment: old section start, old in-line start, old length; new section start, new in-line start, new length
type Seg = {L: string; s0: number; f0: number; len: number; n0: number; nf0: number; nlen: number};
const A03_AT = SH0.find((s) => s.src === 'A03-cubezone')!.at;     // before any pause: unchanged
const SEGS: Seg[] = [];
for (const a of AU0) {
  const m = LINE[a.src]; if (!m) continue;                         // L03v2 (L3's tail) is not paced
  const L = m[0], prev = SEGS[SEGS.length - 1];
  if (L === 'L5' && a.to) SEGS.push({L, s0: a.at, f0: 0, len: L5_SPLIT_OLD, n0: a.at, nf0: 0, nlen: L5_SPLIT});
  else if (L === 'L5') SEGS.push({L, s0: a.at, f0: L5_SPLIT_OLD, len: OLD_L.L5.dur - L5_SPLIT_OLD, n0: prev.n0 + L5_SPLIT + HOLD_SUM, nf0: L5_SPLIT, nlen: NEW_L.L5.dur - L5_SPLIT});
  else {
    const oldGap = a.at - (prev.s0 + prev.len), paced = NEW_L[L].start - (NEW_L[prev.L].start + NEW_L[prev.L].dur);
    const n0 = L === 'L7' ? A03_AT + L7_AT : prev.n0 + prev.nlen + Math.max(oldGap, paced);
    SEGS.push({L, s0: a.at, f0: 0, len: OLD_L[L].dur, n0, nf0: 0, nlen: NEW_L[L].dur});
  }
}
const XS = (W1pts as number[][]).map((p) => p[0]);
const PTS: number[][] = [];
for (const g of SEGS) {
  const t0 = OLD_L[g.L].start + g.f0, u0 = NEW_L[g.L].start + g.nf0;
  PTS.push([g.s0, g.n0]);
  for (const x of XS) if (x > t0 && x < t0 + g.len) PTS.push([g.s0 + x - t0, g.n0 + W1(x) - u0]);
  PTS.push([g.s0 + g.len, g.n0 + g.nlen]);
}
export const WA = makeWarp(PTS);
export const A_TOTAL = WA(tl.total);

// the paced cut: shot bounds warped; comp `lead` (frames held before its clock starts) kept; a comp's `from` (where its clock
// resumes after a cut-away, A17-loop after the Good card) re-derived so its clock runs on continuously
type Clock = {c0: number; n0: number; from: number; nfrom: number};   // per shot: old/new clock origin, old/new `from`
const CLOCKS: Record<string, Clock[]> = {};
export const SHOTS: Shot[] = SH0.map((sh) => {
  const at = WA(sh.at), dur = WA(sh.at + sh.dur) - at, lead = (sh.lead ?? 0) / FPS;
  if (sh.kind !== 'comp') return {...sh, at, dur};
  const cs = (CLOCKS[sh.src] ??= []), last = cs[cs.length - 1], from = sh.from ?? 0;
  const nfrom = last ? WA(last.c0 + from) - last.n0 : 0;
  cs.push({c0: sh.at + lead - from, n0: at + lead - nfrom, from, nfrom});
  return {...sh, at, dur, ...(sh.from !== undefined ? {from: nfrom} : {})};
});
export const AUDIO: Cue[] = AU0.map((a) => {
  const m = LINE[a.src]; if (!m) return a;
  if (m[0] === 'L5' && a.to) return {at: WA(a.at), src: m[1], to: Math.round(L5_SPLIT * FPS)};
  if (m[0] === 'L5') return {at: WA(a.at), src: m[1], from: Math.round(L5_SPLIT * FPS)};
  return {at: WA(a.at), src: m[1]};
});
/** a comp's own clock (seconds, as its useCurrentFrame()/FPS reads), old cut -> paced cut. Wrap every time a comp wrote as a
 *  number on the old take (word-timed beats, keyframes); keep pure durations (fades, sweeps that are not word-timed). */
export const compClock = (src: string) => {
  const cs = CLOCKS[src]; if (!cs) throw new Error('no comp ' + src);
  return (t: number) => { let i = 0; while (i + 1 < cs.length && t >= cs[i + 1].from) i++; return WA(cs[i].c0 + t) - cs[i].n0; };
};
