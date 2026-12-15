// P2B shared bits (Part Two, L47-L61). Frame 0 of P2B = Part Two time 203.963 s. All shot times here are seconds on the
// P2B span (span time = Part time - 203.963), landing on the recorded words (vo/P2/words.json).
// Same caption and footage grammar as p2a (copied, not imported, so the two folders stay independent).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import linesJson from '../../../vo/P2/lines.json';
import wordsJson from '../../../vo/P2/words.json';
import linesPre from '../../../vo/P2/prepace/lines.json';
import wordsPre from '../../../vo/P2/prepace/words.json';
import W2pts from '../../../vo/P2/warp.json';
import {makeWarp} from '../lib/warp';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {useLayoutEffect, useRef} from 'react';
import {H as HH, W as WW} from '../lib/theme';
import {onScreen} from '../credits';
import {Credit, SOURCE_PLATE, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export const P2B_AT = (linesJson as {lines: {line: string; start: number}[]}).lines.find((l) => l.line === 'L47')!.start;   // 229.627 (12 Dec paced; 221.883 before)
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));        // hard ease-out (the minds' snap)
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C', deep: '#3a0f08'};   // people
export const MIST = '#A8895C', WHITE = '#F5E6DE', LINE = '#6B5546';
export const STEEL = '#AFB7C2', STEEL_D = '#7A8498';                                              // neutral (money, defences)

// span time (s) of the current frame inside a shot that starts at `at` (span s)
export const useT = (at: number) => at + useCurrentFrame() / FPS;

// visual tells C1 (14 Dec, from the p6/kit prototype): a motion vocabulary instead of one curve for everything.
//   snap   (above) things that are stated: numbers, ticks, markers. 3-5 frames, hard ease-out.
//   settle things that land and stay: labels, panels. Fast off, long cubic tail (for draws over ~3 s prefer 1-(1-t)^2).
//   drift  camera and fields: smooth (in-out), seconds long.
//   twos   a drawing being drawn: time advances in 2-frame steps (12 drawings a second, as hand animation). Never on camera
//          moves, pans or fields.
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const drift = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const twos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;      // quantise a time (s) to 12 fps
export const useT2 = (at: number) => at + twos(useCurrentFrame() / FPS);      // span time on twos (useT for drawings)
// QA phase 0 (16 Dec): the calendar marker (Pacing, Delay) as a continuous position. Calendar pages: 30 day cells in six columns of
// five (21 px), the page `step` px apart, its first column at x0 + 5. The old marker sat on Math.ceil(days / 5) columns of an integer
// day count, so it jumped 21 px every 2-3 frames (stutter audit §8: P2B 57.3-59.7 s, a repeat every 6). Here `d` is the fractional
// day count from d0 (the marker's start) to dEnd (its last integer day); the marker glides on the fill front and lands exactly where
// the old one rested (dEnd rounded up to a whole column, or the page's last column on a page boundary). Before the first day and
// across each page gap it eases over one day. `pre` = its x before any day is filled (only used when d0 = 0).
export const calFront = (x0: number, step: number, d: number, d0: number, dEnd: number, pre: number) => {
  const r0 = dEnd % 30, land = r0 === 0 ? dEnd : dEnd - r0 + 5 * Math.ceil(r0 / 5);
  const dp = dEnd > d0 ? d0 + (Math.min(d, dEnd) - d0) * (land - d0) / (dEnd - d0) : d0;
  if (dp <= 0) return pre;
  const m = Math.ceil(dp / 30) - 1, r = dp - 30 * m, x = x0 + m * step + 5 + 21 * r / 5;
  if (r >= 1) return x;
  const from = m === 0 ? pre : x0 + (m - 1) * step + 5 + 126, to = x0 + m * step + 5 + 21 / 5;
  return from + (to - from) * r;
};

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
export const Caption: React.FC<{t: string; o?: number; c?: string; shade?: boolean; tr?: boolean; top?: number; maxW?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean; back?: number}> = ({t, o = 1, c = '#C9C2B6', tr = false, top, maxW, hold = false, since, credit = false, back = 0}) => {
  const f = useCurrentFrame(), k = hold ? 1 : SOURCE_RECEDE(since ?? f / FPS);
  if (credit) return <Credit t={t} o={o} since={since} />;
  const pos: React.CSSProperties = tr ? {right: 64, top: top ?? 92, maxWidth: maxW ?? 760, textAlign: 'right'} : {left: 110, top: top ?? 172, maxWidth: maxW ?? 1700, textAlign: 'left'};
  const type: React.CSSProperties = {...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o * k};
  // v8 (Geoff 15 Dec, paper survey B17 leftover): `back` (0-1) = the credit's faint dark plate behind a caption that sits over a white page
  if (back > 0) return <div style={{position: 'absolute', ...pos, ...SOURCE_PLATE(back * o)}}><div style={type}>{onScreen(t)}</div></div>;
  return <div style={{position: 'absolute', ...pos, ...type}}>{onScreen(t)}</div>;
};
// a direct label on footage (narrator voice). G9: top-left, where the chart titles sit (x 110, y 64); `y` kept for old calls
export const Label: React.FC<{t: string; o?: number; y?: number}> = ({t, o = 1}) => (
  <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE, opacity: o,
    textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>
);

// real footage: slow push (house rule: slow camera); `from` = seconds into the source; `grade` = CSS filter string
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; push?: number; origin?: string; rate?: number; filter?: string}> = ({src, from = 0, push = 0, origin = '50% 50%', rate = 1, filter}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), k = 1 + push * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: origin, filter}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

// a page card (a real page screenshot, cropped), used where the timeline recalls pages already seen
export const PageCard: React.FC<{src: string; crop: [number, number, number, number]; w: number; x: number; y: number; o?: number; rot?: number}> = ({src, crop, w, x, y, o = 1, rot = 0}) => {
  const [cx, cy, cw, ch] = crop, k = w / cw;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: ch * k, overflow: 'hidden', opacity: o, transform: `rotate(${rot}deg)`,
    boxShadow: '0 18px 40px rgba(0,0,0,0.7)', outline: '1px solid rgba(255,255,255,0.12)'}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: -cx * k, top: -cy * k, width: 1920 * k, filter: 'brightness(0.92)'}} />
  </div>;
};

// ---- word cues on the P2B span: span seconds of the n-th word in line L starting with `w` ----
const START: Record<string, number> = Object.fromEntries((linesJson as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const WORDS = wordsJson as unknown as Record<string, [string, number, number][]>;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const lineSpan = (L: string) => START[L] - P2B_AT;
// 12 Dec pacing (tools/vo/pace_all.py, lib/warp.ts): W2 maps old (pre-pacing) Part Two seconds to paced ones. Every span time
// written as a number below and in the shots was measured on the old span (old L47 start P2B_AT0 = 221.883): wrap it in ws().
// cue()/lineSpan() are already paced (never wrap those). D49/D53/D55 are the 11 Dec re-take shifts, frozen on the OLD span
// (computed from vo/P2/prepace), so `ws(x + D49)` = the paced span time of an old cut point.
const START0: Record<string, number> = Object.fromEntries((linesPre as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const WORDS0 = wordsPre as unknown as Record<string, [string, number, number][]>;
export const W2 = makeWarp(W2pts);
export const P2B_AT0 = START0.L47;                                                       // 221.883
export const ws = (s: number) => W2(P2B_AT0 + s) - P2B_AT;
const lineSpan0 = (L: string) => START0[L] - P2B_AT0;
// L47 re-take (11 Dec, "in December 2026"): every shot from L49 on moved by D49 against the 46.101 s L49 start it was cut on
export const D49 = lineSpan0('L49') - 46.101;                                            // 12.147
// L53 re-take (11 Dec, METR sentence): shots after "a real look at it." move by D53 (L53's own words, against "Most" at 30.08 s
// in the take they were cut on); from L55 on by D55 (against the old L55 start, 146.238 + D49 in those coordinates)
export const D53 = lineSpan0('L53') + (WORDS0.L53.find((w) => w[0] === 'Most')?.[1] ?? 30.08) - 30.08 - (97.029 + D49);   // 5.520
export const D55 = lineSpan0('L55') - (146.238 + D49);                                   // 5.539
export const cue = (L: string, w: string, n = 1, end = false) => {
  let k = 0;
  for (const [t, a, b] of WORDS[L]) if (norm(t).startsWith(norm(w)) && ++k === n) return START[L] - P2B_AT + (end ? b : a);
  throw new Error(`cue not found: ${L} ${w} ${n}`);
};

// the drifted-goal ink and the mind helpers (copied from p2a/Takeoff so the rhyme uses the same rule; folders stay independent)
export const DRIFT = '#3FB2D4';      // (was #00D4FF; toned 14 Dec, visual tells B1/B2) the drifted goal: an ink that belongs to none of the seven
export const driftIndex = (m: ReturnType<typeof buildMind>) => {
  const cnt = new Array(INKS.length).fill(0); let n = 0;
  for (let i = 0; i < m.col.length; i++) if (m.neuron[i]) { cnt[m.col[i]]++; n++; }
  const c = [...cnt.keys()].filter((k) => k > 0 && cnt[k] > n * 0.06).sort((a, b) => cnt[a] - cnt[b]);
  return c[0] ?? 1;
};
export const drawWith = (ctx: CanvasRenderingContext2D, m: ReturnType<typeof buildMind>, d: number, drifted: boolean, s: number, x: number, y: number, R: number) => {
  const keep = INKS[d]; if (drifted) INKS[d] = DRIFT;
  drawMind(ctx, m, s, x, y, R);
  INKS[d] = keep;
};

// a canvas redrawn every frame
export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[], clear = false) => {   // clear: transparent, to layer over SVG
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000';
    if (clear) ctx.clearRect(0, 0, WW, HH); else ctx.fillRect(0, 0, WW, HH); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={WW} height={HH} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

// narrator-voice title, top-left (same as the Template shot)
export const Head: React.FC<{t: string; sub?: string; o?: number}> = ({t, sub, o = 1}) => (
  <div style={{position: 'absolute', left: 110, top: 64, opacity: o}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>{t}</div>
    {sub && <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{sub}</div>}
  </div>
);
// a direct label at (x, y): narrator voice; `mono` for small machine labels
export const Lab: React.FC<{x: number; y: number; t: string; o?: number; size?: number; c?: string; mono?: boolean; right?: boolean; center?: boolean}> = ({x, y, t, o = 1, size = 34, c = WHITE, mono, right, center}) => (
  <div style={{position: 'absolute', ...(right ? {right: WW - x} : {left: x}), top: y, transform: center ? 'translateX(-50%)' : undefined, opacity: o, color: c, whiteSpace: 'nowrap',
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size}}>{t}</div>
);
