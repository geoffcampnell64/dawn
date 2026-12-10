// P3B kit: footage with a slow push, 2.5D stills, captions, number lines. Shared by every P3B shot.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {Parallax} from '../parallax/Parallax';
import {onScreen} from '../credits';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
export const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], clamp);
export const EMBER = '#E46C26';
export const EMBER_D = '#AE2E1F';
export const PAPER = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546', STEEL = '#AFB7C2';

// footage: trimmed in (seconds into the source), slow push, optional playback rate (slowed clips read as calmer)
export const Clip: React.FC<{src: string; from?: number; rate?: number; push?: number; origin?: string; x?: number}> = ({src, from = 0, rate = 1, push = 0.04, origin = '50% 50%', x = 0}) => {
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

// small mono source caption, bottom-left (every real image and chart carries one)
export const Source: React.FC<{t: string; dark?: boolean}> = ({t, dark}) => {
  const s = useCurrentFrame() / FPS, o = fade(s, 0.3, 0.9);
  return <div style={{position: 'absolute', left: 64, bottom: 40, maxWidth: 1500, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.35, color: dark ? MIST : '#D8D2CA', opacity: o * 0.92,
    textShadow: dark ? undefined : '0 1px 3px rgba(0,0,0,0.9)'}}>{onScreen(t)}</div>;
};

// a number line that lands on its word (narrator face, lower left, over a soft floor so it reads on footage)
// times are Part-local seconds (as in words.json): the shot's own start comes from ShotStart, set by P3B for each shot
export const ShotStart = React.createContext(0);
export const Says: React.FC<{at: number; big: string; small?: string; y?: number; until?: number}> = ({at, big, small, y = 760, until = 999}) => {
  const s = useCurrentFrame() / FPS + React.useContext(ShotStart), o = fade(s, at - 0.1, at + 0.35) * (1 - fade(s, until - 0.4, until));
  return <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.72) 100%)', opacity: o}} />
    <div style={{position: 'absolute', left: 120, top: y, opacity: o, transform: `translateY(${(1 - snap((s - at + 0.1) / 0.5)) * 18}px)`}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 84, color: PAPER, letterSpacing: '0.01em', fontVariantNumeric: 'tabular-nums'}}>{big}</div>
      {small && <div style={{fontFamily: F_MACHINE, fontSize: 28, color: '#D8D2CA', marginTop: 4}}>{small}</div>}
    </div>
  </>;
};

// gentle dip at each cut edge is NOT used: cuts are hard; this only keeps the first frame of a shot from flashing black
export const Fill: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#000'}}>{children}</AbsoluteFill>;
export {W, H, FPS, F_MACHINE, F_NARRATOR};
