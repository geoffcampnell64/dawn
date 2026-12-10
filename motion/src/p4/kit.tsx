// P4 shared bits (Part Four, L89-L101). Frame 0 of P4 = Part Four time 0 (vo/P4/lines.json). Every time in this folder is a
// Part-time second; a shot gets its own start through ShotStart, so `useT()` returns the Part time of the current frame.
// Same caption and footage grammar as p2b/p3b (copied, not imported, so the folders stay independent).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import P4_WORDS from '../../../vo/P4/words.json';
import P4_LINES from '../../../vo/P4/lines.json';
import {onScreen} from '../credits';

export {W, H, FPS, F_MACHINE, F_NARRATOR};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));        // hard ease-out (the minds' snap)
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const u01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], clamp);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// colour roles: ember = people · the minds' inks = machines/compute · heat = the planet (CO2) · steel = neutral (TW, money)
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F', dim: '#6D241C', deep: '#3a0f08'};
export const HEAT = {hot: '#E8A64A', red: '#C4402F', deep: '#5a1a12'};
export const STEEL = '#AFB7C2', STEEL_D = '#7A8498', STEEL_DD = '#3c434f';
export const WHITE = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546';
export const TODAY = 2026 + 11 / 12;                                                              // Dec 2026

export const ShotStart = React.createContext(0);
export const useT = () => useCurrentFrame() / FPS + React.useContext(ShotStart);                 // Part time of this frame
export const useU = () => { const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(); return f / Math.max(1, durationInFrames - 1); };

// small mono source caption, bottom-left (house rule)
export const Source: React.FC<{t: string; c?: string}> = ({t, c = '#C9C2B6'}) => {
  const o = fade(useCurrentFrame() / FPS, 0.3, 0.9);
  return <div style={{position: 'absolute', left: 64, bottom: 40, maxWidth: 1700, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.35, color: c, opacity: 0.9 * o,
    textShadow: '0 1px 3px rgba(0,0,0,0.95)'}}>{onScreen(t)}</div>;
};
// a direct label on footage (narrator face), bottom-left above the caption, landing on its word
export const Label: React.FC<{at: number; t: string; sub?: string; until?: number; y?: number}> = ({at, t, sub, until = 1e9, y = 96}) => {
  const s = useT(), o = fade(s, at - 0.1, at + 0.35) * (1 - fade(s, until - 0.4, until));
  return <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.6) 100%)', opacity: o}} />
    <div style={{position: 'absolute', left: 64, bottom: y, opacity: o, transform: `translateY(${(1 - snap((s - at + 0.1) / 0.5)) * 14}px)`}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 52, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>
      {sub && <div style={{fontFamily: F_MACHINE, fontSize: 24, color: '#D8D2CA', marginTop: 4, textShadow: '0 1px 4px rgba(0,0,0,0.9)'}}>{sub}</div>}
    </div>
  </>;
};

// real footage (already trimmed and graded to the look by ffmpeg): slow push, optional slow drift
export const Clip: React.FC<{src: string; from?: number; rate?: number; push?: number; origin?: string; x?: number}> = ({src, from = 0, rate = 1, push = 0.04, origin = '50% 50%', x = 0}) => {
  const u = useU();
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${x * u}px) scale(${1 + push * u})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};
// a still with real parallax from its depth map (Depth Anything V2 small), slow push and drift
export const Still25: React.FC<{img: string; push?: number; drift?: [number, number]; grade?: number}> = ({img, push = 0.07, drift = [0.012, 0.004], grade = 0}) =>
  <Parallax image={img} depth={img.replace(/\.(jpg|png)$/, '_depth.png')} push={push} drift={drift} fog={0} grade={grade} aspect={16 / 9} />;
// a plain still with a slow push and pan (satellite images: flat, so no depth)
export const Push: React.FC<{img: string; k0?: number; k1?: number; origin?: string; x0?: number; x1?: number; y0?: number; y1?: number; filter?: string}> = ({img, k0 = 1.02, k1 = 1.1, origin = '50% 50%', x0 = 0, x1 = 0, y0 = 0, y1 = 0, filter}) => {
  const u = easeInOut(useU());
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', filter, transform: `translate(${lerp(x0, x1, u)}px, ${lerp(y0, y1, u)}px) scale(${lerp(k0, k1, u)})`, transformOrigin: origin}} />
  </AbsoluteFill>;
};

// word cues: the Part time a recorded word starts (vo/P4/words.json + lines.json). cue('L99', 'replaces') = first "replaces";
// cue('L99', 'chips', 2) = second "chips"; cueEnd() = when it ends. Matching ignores case and punctuation. A missing word throws
// (so a re-recorded line that dropped a cue word fails loudly instead of drifting).
const normW = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const cueW = (line: string, word: string, nth: number) => {
  const ws = (P4_WORDS as unknown as Record<string, [string, number, number][]>)[line], st = P4_LINES.lines.find((l) => l.line === line)?.start;
  if (!ws || st === undefined) throw new Error(`cue: no line ${line}`);
  const hits = ws.filter((w) => normW(w[0]) === normW(word));
  if (hits.length < nth) throw new Error(`cue: "${word}" #${nth} not in ${line}`);
  return [st + hits[nth - 1][1], st + hits[nth - 1][2]];
};
export const cue = (line: string, word: string, nth = 1) => cueW(line, word, nth)[0];
export const cueEnd = (line: string, word: string, nth = 1) => cueW(line, word, nth)[1];
