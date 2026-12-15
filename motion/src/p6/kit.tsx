// P6 kit (Part Six, L121-L133). Frame 0 of P6 = Part Six time 0 (vo/P6/lines.json). All times here are Part seconds.
// Same caption, footage and chart grammar as p2b/p3b (copied, not imported, so the folders stay independent).
// Colour roles: heat = the planet (CO2, temperature), ember = people, inks = machines, steel = neutral.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import linesJson from '../../../vo/P6/lines.json';
import wordsJson from '../../../vo/P6/words.json';
import W6pts from '../../../vo/P6/warp.json';
import {makeWarp} from '../lib/warp';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const fade = (t: number, a: number, b: number) => smooth(u01(t, a, b));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export const WHITE = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546';
export const HEAT = {hot: '#E46C26', red: '#CD3313', deep: '#8C2A1F', dim: '#490E09', crest: '#F5D3A0'};   // the planet
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C'};                      // people
export const STEEL = '#AFB7C2', STEEL_D = '#7A8498';                                                         // neutral
export const TODAY = 2026 + 11.5 / 12;                                                                       // Dec 2026

// pacing warp (12 Dec, tools/vo/pace_all.py): old Part seconds -> new. Wrap every time written as a number on the OLD timeline;
// never wrap cue()/lineStart() (already on the new timeline)
export const W6 = makeWarp(W6pts);

// Part seconds of the current frame inside a shot that starts at `at`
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
export const useT2 = (at: number) => at + twos(useCurrentFrame() / FPS);      // Part time on twos (useT for drawings)

// ---- word cues: Part seconds of the n-th word in line L starting with `w` ----
const START: Record<string, number> = Object.fromEntries((linesJson as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const WORDS = wordsJson as unknown as Record<string, [string, number, number][]>;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const cue = (L: string, w: string, n = 1, end = false) => {
  let k = 0;
  for (const [t, a, b] of WORDS[L]) if (norm(t).startsWith(norm(w)) && ++k === n) return START[L] + (end ? b : a);
  throw new Error(`cue not found: ${L} ${w} ${n}`);
};

// small mono source caption. G9 (docs/viz_audit.md §5, as p7/kit; QA 12 Dec): out of the subtitle band, one line under the title /
// label block, top-left (x 110, y 180); `top` and `w` (max width) per shot where the picture needs it
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
export const Caption: React.FC<{t: string; o?: number; c?: string; top?: number; w?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, o = 1, c = '#C9C2B6', top = 180, w = 1640, hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), k = hold ? 1 : SOURCE_RECEDE(since ?? f / FPS);
  if (credit) return <Credit t={t} o={o} since={since} />;
  return <div style={{position: 'absolute', left: 110, top, maxWidth: w, ...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o * k}}>{onScreen(t)}</div>;
};
// a direct label on footage (narrator voice). G9 (as p7/kit): top-left, where the titles sit (x 110, y 64); `top` stacks a second
// line under the first; `y` (the old bottom offset) is kept for old calls and ignored
export const Label: React.FC<{t: string; o?: number; y?: number; size?: number; top?: number}> = ({t, o = 1, size = 40, top = 64}) => (
  <div style={{position: 'absolute', left: 110, top, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: size, color: WHITE, opacity: o,
    textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>
);
// narrator-voice title, top-left
export const Head: React.FC<{t: string; sub?: string; o?: number}> = ({t, sub, o = 1}) => (
  <div style={{position: 'absolute', left: 110, top: 64, opacity: o}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>{t}</div>
    {sub && <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{sub}</div>}
  </div>
);
// a direct label at (x, y): narrator voice; `mono` for small machine labels
export const Lab: React.FC<{x: number; y: number; t: string; o?: number; size?: number; c?: string; mono?: boolean; right?: boolean; center?: boolean; shadow?: boolean}> = ({x, y, t, o = 1, size = 34, c = WHITE, mono, right, center, shadow}) => (
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y, transform: center ? 'translateX(-50%)' : undefined, opacity: o, color: c, whiteSpace: 'nowrap',
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size,
    textShadow: shadow ? '0 2px 8px rgba(0,0,0,0.9)' : undefined, fontVariantNumeric: 'tabular-nums'}}>{t}</div>
);
// bottom shade so captions read on footage
// G9 (as p7/kit): darkens the top too, where the labels and source lines now sit
export const Shade: React.FC = () => <><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.5) 100%)'}} />
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 14%, rgba(0,0,0,0) 28%)'}} /></>;

// real footage: slow push (house rule: slow camera); `from` = seconds into the (pre-trimmed) source
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; push?: number; origin?: string; rate?: number; x?: number; k0?: number}> = ({src, from = 0, push = 0, origin = '50% 50%', rate = 1, x = 0, k0 = 1}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${x * u}px) scale(${k0 + push * u})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};
// a real photo with depth (Depth Anything V2): slow push and a small lateral drift (near layers slide over far ones)
export const Still25: React.FC<{src: string; push?: number; drift?: [number, number]}> = ({src, push = 0.06, drift = [0.02, 0.004]}) => (
  <Parallax image={src} depth={src.replace(/\.(jpg|png)$/, '_depth.png')} aspect={16 / 9} fog={0} grade={0} push={push} drift={drift} />
);
// a plain still with a slow push (pictures without depth: orbital photos, maps)
export const Push: React.FC<{src: string; k0?: number; k1?: number; origin?: string; dx?: number; dy?: number; filter?: string}> = ({src, k0 = 1.02, k1 = 1.1, origin = '50% 50%', dx = 0, dy = 0, filter}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transformOrigin: origin, filter,
      transform: `translate(${dx * u}px, ${dy * u}px) scale(${k0 + (k1 - k0) * u})`}} />
  </AbsoluteFill>;
};

// a canvas redrawn every frame (black ground)
export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[], clear = '#000') => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (clear) { ctx.fillStyle = clear; ctx.fillRect(0, 0, W, H); } else ctx.clearRect(0, 0, W, H); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};
export const mono = (size = 20, c = MIST): React.CSSProperties => ({fontFamily: F_MACHINE, fontSize: size, fill: c} as React.CSSProperties);
export {F_MACHINE, F_NARRATOR, FPS, H, W};
