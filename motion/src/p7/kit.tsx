// P7 kit (the Ending, L135-L147). Frame 0 of P7 = Part Seven time 0 (vo/P7/lines.json). All times here are Part seconds.
// Same caption, footage and chart grammar as p2b/p3b (copied from p6, not imported, so the folders stay independent).
// Colour roles: heat = the planet (CO2, temperature), ember = people, inks = machines, steel = neutral.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import linesJson from '../../../vo/P7/lines.json';
import wordsJson from '../../../vo/P7/words.json';
import W7pts from '../../../vo/P7/warp.json';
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
export const W7 = makeWarp(W7pts);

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
// re-take-proof cues (batch 4): the first of several candidate words that the take contains, else `fallback` (Part seconds)
export const hasCue = (L: string, w: string, n = 1) => { let k = 0; for (const [t] of WORDS[L]) if (norm(t).startsWith(norm(w)) && ++k === n) return true; return false; };
export const cueAny = (L: string, ws: string[], fallback: number, end = false) => { for (const w of ws) if (hasCue(L, w)) return cue(L, w, 1, end); return fallback; };
export const lineStart = (L: string) => START[L];
// the start of the sentence (or clause after a full stop / question mark) holding the word that starts at Part second tw
export const clauseStart = (L: string, tw: number) => {
  const ws = WORDS[L]; let k = ws.findIndex(([, a]) => Math.abs(START[L] + a - tw) < 1e-6); if (k < 0) return tw;
  while (k > 0 && !/[.?!:]$/.test(ws[k - 1][0])) k--;
  return START[L] + ws[k][1];
};
// the first of the candidate words that starts after Part second t0 (a word that recurs in the line), else `fallback`
export const cueAfter = (L: string, ws: string[], t0: number, fallback: number, end = false) => {
  for (const [w, a, b] of WORDS[L]) { const tt = START[L] + a; if (tt > t0 && ws.some((c) => norm(w).startsWith(norm(c)))) return START[L] + (end ? b : a); }
  return fallback;
};

// small mono source caption, bottom-left (house rule)
// G9 (docs/viz_audit.md §5; 11 Dec (2)): out of the subtitle band, one line under the title / label block, top-left (x 110, y 180)
// `left` (QA 12 Dec, additive): for a shot drawn inside a frame that starts right of x 110
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
export const Caption: React.FC<{t: string; o?: number; c?: string; top?: number; left?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, o = 1, c = '#C9C2B6', top = 180, left = 110, hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), k = hold ? 1 : SOURCE_RECEDE(since ?? f / FPS);
  if (credit) return <Credit t={t} o={o} since={since} />;
  return <div style={{position: 'absolute', left, top, maxWidth: 1640, ...SOURCE_TYPE, lineHeight: 1.35, color: c, opacity: SOURCE_TYPE.opacity * o * k}}>{onScreen(t)}</div>;
};
// a direct label on footage (narrator voice). G9: top-left, where the titles sit (x 110, y 64); `y` kept for old calls, ignored
export const Label: React.FC<{t: string; o?: number; y?: number; size?: number}> = ({t, o = 1, size = 40}) => (
  <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: size, color: WHITE, opacity: o,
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
// G9: darkens the top too, where the labels and source lines now sit
// 14 Dec notes (labels audit, D14): where a shot's narrated labels were removed and only a source line / tag remains, CapShade
// replaces Shade: the top band only, lighter (the bottom half of Shade served labels that no longer exist)
export const CapShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.24) 15%, rgba(0,0,0,0) 26%)'}} />;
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
export const Still25: React.FC<{src: string; push?: number; drift?: [number, number]; aspect?: number}> = ({src, push = 0.06, drift = [0.02, 0.004], aspect = 16 / 9}) => (
  <Parallax image={src} depth={src.replace(/\.(jpg|png)$/, '_depth.png')} aspect={aspect} fog={0} grade={0} push={push} drift={drift} />
);
// a plain still with a slow push (pictures without depth: orbital photos, maps)
// `linear`: a constant-speed move (no ease-in punch), for short shots that must drift, not zoom
export const Push: React.FC<{src: string; k0?: number; k1?: number; origin?: string; dx?: number; dy?: number; filter?: string; linear?: boolean}> = ({src, k0 = 1.02, k1 = 1.1, origin = '50% 50%', dx = 0, dy = 0, filter, linear}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u0 = f / Math.max(1, durationInFrames - 1), u = linear ? u0 : easeInOut(u0);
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
