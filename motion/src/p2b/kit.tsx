// P2B shared bits (Part Two, L47-L61). Frame 0 of P2B = Part Two time 204.433 s. All shot times here are seconds on the
// P2B span (span time = Part time - 204.433), landing on the recorded words (vo/P2/words.json).
// Same caption and footage grammar as p2a (copied, not imported, so the two folders stay independent).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';

export const P2B_AT = 204.433;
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

// small mono source caption, bottom-left (house rule)
export const Caption: React.FC<{t: string; o?: number; c?: string; shade?: boolean}> = ({t, o = 1, c = '#C9C2B6', shade = false}) => (
  <div style={{position: 'absolute', left: 64, bottom: 44, maxWidth: 1600, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.35, color: c, opacity: 0.9 * o,
    padding: shade ? '6px 10px' : 0, background: shade ? 'rgba(0,0,0,0.55)' : 'transparent', textShadow: shade ? 'none' : '0 1px 3px rgba(0,0,0,0.9)'}}>{t}</div>
);
// a direct label on footage (narrator voice), bottom-left above the caption
export const Label: React.FC<{t: string; o?: number; y?: number}> = ({t, o = 1, y = 104}) => (
  <div style={{position: 'absolute', left: 64, bottom: y, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE, opacity: o,
    textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>
);

// real footage: slow push (house rule: slow camera); `from` = seconds into the source; `grade` = CSS filter string
export const Clip: React.FC<{src: string; from?: number; push?: number; origin?: string; rate?: number; filter?: string}> = ({src, from = 0, push = 0.05, origin = '50% 50%', rate = 1, filter}) => {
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
