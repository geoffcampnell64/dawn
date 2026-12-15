// P5 shared bits (Part Five, "The Hands", L103-L119). Frame 0 of P5 = Part Five time 0 (vo/P5/lines.json), so span
// seconds = Part seconds. Same caption / footage / chart grammar as p2b and p3b (copied, not imported: folders stay independent).
// Colour roles: ember = people and their work; the minds' inks = machines; steel = neutral (money, tonnes, energy);
// heat = the planet (CO2).
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import linesJson from '../../../vo/P5/lines.json';
import wordsJson from '../../../vo/P5/words.json';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export {FPS, W, H, F_MACHINE, F_NARRATOR};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// visual tells C1 (14 Dec): the linear fade is retired; every fade now settles (fast off, cubic tail). Timings unchanged.
export const fade = (s: number, a: number, b: number) => settle(u01(s, a, b));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C', deep: '#3a0f08'};   // people
export const WHITE = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546';
export const STEEL = '#AFB7C2', STEEL_D = '#7A8498';                                              // neutral
export const HEAT = '#C4402F';                                                                     // the planet
export const COOL = '#3FA7C9', COOL_E = '#8FE3FF';                                                // machine glass (cubes kit)
export const TODAY = 2026 + 11 / 12;                                                               // "Dec 2026 · today"

// ---- the Part timeline: line starts and word cues (span seconds) ----
type Line = {line: string; start: number; dur: number; file: string};
export const LINES = (linesJson as {lines: Line[]}).lines;
const START: Record<string, number> = Object.fromEntries(LINES.map((l) => [l.line, l.start]));
const WORDS = wordsJson as unknown as Record<string, [string, number, number][]>;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// Part seconds of the n-th word of line L that starts with `w` (end = its end)
export const cue = (L: string, w: string, n = 1, end = false) => {
  let k = 0;
  for (const [t, a, b] of WORDS[L]) if (norm(t).startsWith(norm(w)) && ++k === n) return START[L] + (end ? b : a);
  throw new Error(`cue not found: ${L} ${w} ${n}`);
};
export const LAST = LINES[LINES.length - 1];
export const P5_END = LAST.start + LAST.dur + 2.0;          // ~2 s after the last word

// span seconds of this frame inside a shot that starts at `at`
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

// ---- captions and labels ----
// small mono source caption. G9 (docs/viz_audit.md §5; 11 Dec (2)): out of the subtitle band, one line under the title / label
// block, top-left (x 110, y 178). `tr`: top-right, right-aligned under the SIMULATION tag's place. `top` moves it.
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
export const Caption: React.FC<{t: string; o?: number; c?: string; tr?: boolean; top?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, o = 1, c = '#D8D2CA', tr = false, top, hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), k = hold ? 1 : SOURCE_RECEDE(since ?? f / FPS);
  if (credit) return <Credit t={t} o={o} since={since} />;
  return <div style={{position: 'absolute', ...(tr ? {right: 64, top: top ?? 92, maxWidth: 760, textAlign: 'right'} : {left: 110, top: top ?? 178, maxWidth: 1640}),
    ...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o * k} as React.CSSProperties}>{onScreen(t)}</div>;
};
// a soft shade so type reads on footage (no glow): darkens the top, where the labels sit (G9), and the bottom, where subtitles sit
export const Floor: React.FC<{o?: number; from?: number}> = ({o = 1, from = 58}) => <>
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0) ${from}%, rgba(0,0,0,0.5) 100%)`, opacity: o}} />
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 14%, rgba(0,0,0,0) 28%)', opacity: o}} />
</>;
// direct label on footage (narrator face). G9: top-left, where the chart titles sit (x 110, y 64); `tr` = top-right under the
// SIMULATION tag (for chart shots whose top-left holds the title). `y` is kept for old calls and ignored.
export const Label: React.FC<{t: string; o?: number; y?: number; size?: number; sub?: string; tr?: boolean}> = ({t, o = 1, size = 44, sub, tr = false}) => (
  <div style={{position: 'absolute', ...(tr ? {right: 64, top: 100, textAlign: 'right'} : {left: 110, top: 64}), opacity: o} as React.CSSProperties}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: size, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)', fontVariantNumeric: 'tabular-nums'}}>{t}</div>
    {sub && <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#E8DCCB', marginTop: 6, textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>{sub}</div>}
  </div>
);
// a label at (x, y) on a chart or diagram
export const Lab: React.FC<{x: number; y: number; t: string; o?: number; size?: number; c?: string; mono?: boolean; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, t, o = 1, size = 30, c = WHITE, mono, anchor = 'start'}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, color: c, whiteSpace: 'nowrap', transform: anchor === 'middle' ? 'translateX(-50%)' : anchor === 'end' ? 'translateX(-100%)' : undefined,
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size, fontVariantNumeric: 'tabular-nums'}}>{t}</div>
);
// chart title, top-left (ChartKit grammar)
export const Head: React.FC<{t: string; sub?: string; o?: number}> = ({t, sub, o = 1}) => (
  <div style={{position: 'absolute', left: 110, top: 70, opacity: o}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 50, color: WHITE}}>{t}</div>
    {sub && <div style={{fontFamily: F_MACHINE, fontSize: 21, color: MIST, marginTop: 8}}>{sub}</div>}
  </div>
);

// ---- pictures ----
// real footage: trimmed in (`from` s into the source), slow push; the grade is baked in by ffmpeg (public/p5/*.mp4)
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; push?: number; origin?: string; rate?: number; x?: number}> = ({src, from = 0, push = 0, origin = '50% 50%', rate = 1, x = 0}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${x * u}px) scale(${1 + push * u})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};
// a real photo with real parallax from its depth map (Depth Anything V2): slow push and drift
export const Still25: React.FC<{img: string; push?: number; drift?: [number, number]}> = ({img, push = 0.07, drift = [0.02, 0.004]}) =>
  <Parallax image={img} depth={img.replace(/\.(jpg|png)$/, '_depth.png')} push={push} drift={drift} fog={0} grade={0} aspect={16 / 9} />;
// a plain still with a slow push (used under code overlays that must stay registered to the picture)
export const Push: React.FC<{img: string; k0?: number; k1?: number; origin?: string; style?: React.CSSProperties}> = ({img, k0 = 1.02, k1 = 1.08, origin = '50% 50%', style}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = smooth(f / Math.max(1, durationInFrames - 1)) * 0.6 + 0.4 * f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k0 + (k1 - k0) * u})`, transformOrigin: origin, ...style}} />
  </AbsoluteFill>;
};

// a canvas redrawn every frame (black first)
export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[], clear = true) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (clear) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } else ctx.clearRect(0, 0, W, H); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

// an svg layer the size of the frame
export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{children}</svg>;
export const T: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; o?: number; w?: number}> = ({x, y, t, size = 26, c = WHITE, anchor = 'start', mono, o = 1, w}) => (
  <text x={x} y={y} textAnchor={anchor} fill={c} opacity={o} fontFamily={mono ? F_MACHINE : F_NARRATOR} fontWeight={w ?? (mono ? 400 : 300)} fontSize={size}
    stroke="rgba(0,0,0,0.55)" strokeWidth={4} style={{paintOrder: 'stroke', fontStretch: mono ? undefined : '125%', fontVariantNumeric: 'tabular-nums'}}>{t}</text>
);
