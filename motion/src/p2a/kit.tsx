// P2A shared bits: Part-time helpers, the mono source caption (bottom-left), a footage wrapper with a slow camera.
// Every shot component gets `at` = its start on the Part Two timeline, so word cues are written as Part times
// (vo/P2/lines.json start + vo/P2/words.json offset).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, FPS} from '../lib/theme';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));       // hard ease-out (the minds' snap)
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C'};      // people
export const MIST = '#A8895C', WHITE = '#F5E6DE', LINE = '#6B5546';
export const DRIFT = '#3FB2D4';      // (was #00D4FF; toned 14 Dec, visual tells B1/B2) the drifted goal: an ink that belongs to none of the seven, so the change reads at a glance

// Part time of the current frame
export const usePt = (at: number) => at + useCurrentFrame() / FPS;

// visual tells C1 (14 Dec, from the p6/kit prototype): a motion vocabulary instead of one curve for everything.
//   snap   (above) things that are stated: numbers, ticks, markers. 3-5 frames, hard ease-out.
//   settle things that land and stay: labels, panels. Fast off, long cubic tail (for draws over ~3 s prefer 1-(1-t)^2).
//   drift  camera and fields: smooth (in-out), seconds long.
//   twos   a drawing being drawn: time advances in 2-frame steps (12 drawings a second, as hand animation). Never on camera
//          moves, pans or fields.
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const drift = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const twos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;      // quantise a time (s) to 12 fps
export const useT2 = (at: number) => at + twos(useCurrentFrame() / FPS);      // Part time on twos (usePt for drawings)

// small mono source caption. G9 (docs/viz_audit.md §5, 11 Dec): out of the subtitle band. Default: one line under the
// title block, top-left (x 110, y 172; titles and footage labels sit at x 110, y 64). `tr`: top-right, right-aligned under
// the SIMULATION tag's place (x 1856, y 92). `top` moves it for a frame whose top-left is taken.
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
// v8 credits (option B, 15 Dec): no grey box (`shade` is ignored); same faint small type as lib/Credit (60 %, receding to 45 %);
// `credit` = a picture credit (photo, footage, agency): bottom-left in lib/Credit.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
export const Caption: React.FC<{t: string; o?: number; c?: string; shade?: boolean; tr?: boolean; top?: number; maxW?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, o = 1, c = '#C9C2B6', tr = false, top, maxW, hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), k = hold ? 1 : SOURCE_RECEDE(since ?? f / FPS);
  if (credit) return <Credit t={t} o={o} since={since} />;
  return <div style={{position: 'absolute', ...(tr ? {right: 64, top: top ?? 92, maxWidth: maxW ?? 760, textAlign: 'right'} : {left: 110, top: top ?? 172, maxWidth: maxW ?? 1700, textAlign: 'left'}),
    ...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o * k}}>{onScreen(t)}</div>;
};

// real footage: a slow push (house rule: slow camera) toward `origin`; `from` = seconds into the source
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; push?: number; origin?: string; rate?: number; style?: React.CSSProperties}> = ({src, from = 0, push = 0, origin = '50% 50%', rate = 1, style}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), k = 1 + push * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ---- word cues on the Part Two timeline (11 Dec re-takes): Part seconds of the n-th word in line L starting with `w` ----
import linesJson from '../../../vo/P2/lines.json';
import wordsJson from '../../../vo/P2/words.json';
const START: Record<string, number> = Object.fromEntries((linesJson as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const WORDS = wordsJson as unknown as Record<string, [string, number, number][]>;
const normW = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const lineStart = (L: string) => START[L];
export const pcue = (L: string, w: string, n = 1, end = false) => {
  let k = 0;
  for (const [s, a, b] of WORDS[L]) if (normW(s).startsWith(normW(w)) && ++k === n) return START[L] + (end ? b : a);
  throw new Error(`cue not found: ${L} ${w} ${n}`);
};

// ---- 12 Dec pacing (tools/vo/pace_all.py, lib/warp.ts) ----
// W2: old (pre-pacing) Part Two seconds -> paced Part Two seconds. Numbers written on the old timeline are wrapped in it;
// pcue()/lineStart() are already paced (never wrap those).
// W43: for the shots from L43 on, whose numbers were measured on the take with L43 at 99.019 (pre-11 Dec): + D43_0 (the
// 11 Dec shift, frozen from the pre-pacing lines) puts them on the old Part timeline, then W2.
import W2pts from '../../../vo/P2/warp.json';
import linesPre from '../../../vo/P2/prepace/lines.json';
import {makeWarp} from '../lib/warp';
export const W2 = makeWarp(W2pts);
export const D43_0 = (linesPre as {lines: {line: string; start: number}[]}).lines.find((l) => l.line === 'L43')!.start - 99.019;   // 17.92
export const W43 = (t: number) => W2(t + D43_0);
