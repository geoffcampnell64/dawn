// P3B kit: footage with a slow push, 2.5D stills, captions, number lines. Shared by every P3B shot.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';
import {toNew, toOld} from './time';
import {SimTag as LibSimTag} from '../lib/SimTag';
import {ForecastTag as LibForecastTag} from '../lib/ForecastTag';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
// visual tells C1 (14 Dec): the linear fade is retired; every fade now settles (fast off, cubic tail). Timings unchanged.
export const fade = (s: number, a: number, b: number) => settle(u01(s, a, b));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

// a canvas redrawn every frame (same as p2b/kit; copied so the folders stay independent)
export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};
// a direct label at (x, y): narrator voice, or `mono` for small machine labels
export const Lab: React.FC<{x: number; y: number; t: React.ReactNode; o?: number; size?: number; c?: string; mono?: boolean; right?: boolean; center?: boolean; shadow?: boolean}> = ({x, y, t, o = 1, size = 34, c = PAPER, mono, right, center, shadow = true}) => (
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y, transform: center ? 'translateX(-50%)' : undefined, opacity: o, color: c, whiteSpace: 'nowrap',
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size, textShadow: shadow ? '0 1px 6px rgba(0,0,0,0.9)' : undefined}}>{t}</div>
);
// narrator-voice title, top-left, with a mono subline
export const Head: React.FC<{t: string; sub?: string; o?: number}> = ({t, sub, o = 1}) => (
  <div style={{position: 'absolute', left: 110, top: 64, opacity: o, textShadow: '0 1px 8px rgba(0,0,0,0.9)'}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: PAPER}}>{t}</div>
    {sub && <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>{sub}</div>}
  </div>
);
export const EMBER = '#E46C26';
export const EMBER_D = '#AE2E1F';
export const PAPER = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546', STEEL = '#AFB7C2';

// footage: trimmed in (seconds into the source), slow push, optional playback rate (slowed clips read as calmer)
// visual tells G1 (14 Dec): real footage already moves, so it gets no added push by default; pass `push` only to move toward a named detail
export const Clip: React.FC<{src: string; from?: number; rate?: number; push?: number; origin?: string; x?: number}> = ({src, from = 0, rate = 1, push = 0, origin = '50% 50%', x = 0}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = f / Math.max(1, durationInFrames - 1);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${x * u}px) scale(${1 + push * u})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

// a still with real parallax from its depth map (Depth Anything V2), slow push and drift
export const Still25: React.FC<{img: string; push?: number; drift?: [number, number]}> = ({img, push = 0.07, drift = [0.012, 0.004]}) =>
  <Parallax image={img} depth={img.replace(/\.(jpg|png)$/, '_depth.png')} push={push} drift={drift} fog={0} grade={0} aspect={16 / 9} />;

// a plain still with a slow push (used under code overlays)
export const Push: React.FC<{img: string; k0?: number; k1?: number; origin?: string}> = ({img, k0 = 1.02, k1 = 1.1, origin = '50% 50%'}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k0 + (k1 - k0) * u})`, transformOrigin: origin}} />
  </AbsoluteFill>;
};

// small mono source line: top-right, right-aligned under the SIMULATION slot (G9: nothing in the subtitle band; audit §5)
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(u01(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
export const Source: React.FC<{t: string; dark?: boolean; top?: number; w?: number; under?: boolean; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, dark, top = 88, w = 640, under, hold = false, since, credit = false}) => {
  const f = useCurrentFrame(), s = since ?? f / FPS, o = fade(s, 0.3, 0.9) * (hold ? 1 : SOURCE_RECEDE(s));
  if (credit) return <Credit t={t} since={since} />;
  return <div style={{position: 'absolute', ...(under ? {left: 112, top: 168, maxWidth: 1100, textAlign: 'left'} : {right: 64, top, maxWidth: w, textAlign: 'right'}), ...SOURCE_TYPE, lineHeight: 1.35, color: dark ? MIST : '#D8D2CA', opacity: o * SOURCE_TYPE.opacity,
    textShadow: dark ? undefined : SOURCE_TYPE.textShadow}}>{onScreen(t)}</div>;
};

// a number line that lands on its word (narrator face, lower left, over a soft floor so it reads on footage)
// times are Part-local seconds (as in words.json): the shot's own start comes from ShotStart, set by P3B for each shot
export const ShotStart = React.createContext(0);                    // the shot's LIVE start (seconds from L75), set by P3B
// this frame's time in v03 seconds (p3b/time.ts): every literal time in src/p3b is in v03 time
export const useS = () => toOld(useCurrentFrame() / FPS + React.useContext(ShotStart));
// this frame's time in LIVE P3B seconds (pair with time.ts wl()): for beats under words the v03 take never said
export const useLive = () => useCurrentFrame() / FPS + React.useContext(ShotStart);
// visual tells C1 (14 Dec, from the p6/kit prototype): a motion vocabulary instead of one curve for everything.
//   snap   (above) things that are stated: numbers, ticks, markers. 3-5 frames, hard ease-out.
//   settle things that land and stay: labels, panels. Fast off, long cubic tail (for draws over ~3 s prefer 1-(1-t)^2).
//   drift  camera and fields: smooth (in-out), seconds long.
//   twos   a drawing being drawn: time advances in 2-frame steps (12 drawings a second, as hand animation). Never on camera
//          moves, pans or fields.
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const drift = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const twos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;      // quantise a time (s) to 12 fps
export const useT2 = () => toOld(twos(useCurrentFrame() / FPS) + React.useContext(ShotStart));   // useS() on twos (v03 time), for drawings
export const Says: React.FC<{at: number; big: string; small?: string; y?: number; until?: number}> = ({at, big, small, y = 700, until = 999}) => {
  const s = useS(), o = fade(s, at - 0.1, at + 0.35) * (1 - fade(s, until - 0.4, until));
  return <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)', opacity: o}} />
    <div style={{position: 'absolute', left: 120, top: y, opacity: o, transform: `translateY(${(1 - snap((s - at + 0.1) / 0.5)) * 18}px)`}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 84, color: PAPER, letterSpacing: '0.01em', fontVariantNumeric: 'tabular-nums'}}>{big}</div>
      {small && <div style={{fontFamily: F_MACHINE, fontSize: 28, color: '#D8D2CA', marginTop: 4}}>{small}</div>}
    </div>
  </>;
};

// gentle dip at each cut edge is NOT used: cuts are hard; this only keeps the first frame of a shot from flashing black
export const Fill: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#000'}}>{children}</AbsoluteFill>;
export {W, H, FPS, F_MACHINE, F_NARRATOR};

// G10 (docs/viz_audit.md §3): the film's one simulated-claim tag (lib/SimTag), top-right. `at` is in v03 time like every P3B literal.
export const SimTag: React.FC<{at: number; label?: string; busy?: boolean}> = ({at, label, busy}) =>
  <LibSimTag at={toNew(at) - React.useContext(ShotStart)} label={label} busy={busy} />;
// review_dataviz §3.4: the expert-forecast mark (lib/ForecastTag), same place and timebase as SimTag
export const ForecastTag: React.FC<{at: number}> = ({at}) => <LibForecastTag at={toNew(at) - React.useContext(ShotStart)} />;
