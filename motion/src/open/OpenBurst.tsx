// The opening's burst and title (revised 9 Dec): quote -> premise (L1) -> BURST -> TITLE -> Part One card.
// P1-001a BURST: grows out of the coin's sphere (the last frame of P1-004a). One circle, dead centre at first, that keeps
//   changing what it holds: small to large, the atom to the Sun. The cuts start slow and accelerate to 2 frames; the circle
//   sinks and grows as it speeds up, and hands over to our Earth at the same place and size.
// P1-019 TITLE (option B): one continuous move in our Earth: the disc keeps sinking and growing until its edge is the limb,
//   the sun rises behind it, and the title appears in the v03 setting (Archivo, wide, tracked). L15 is spoken over it.
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Earth} from '../earth/Earth';
import {easeInOut, F_NARRATOR, FPS, H, W} from '../lib/theme';
import circles from './burst_circles.json';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// small to large: the sphere (the coin's "atom"), life, the eye, the lens, the chip, the mind, energy, industry, the sky, space
export const ORDER = ['sphere_placeholder', 'cells', 'petri', 'iris_gold', 'lens2', 'wafer', 'minds', 'reactor', 'fusion_w7x',
  'steel_ladle', 'radio_dish', 'cupola', 'moon', 'sun'];
export const BURST_FRAMES = 74;
// cut lengths: a geometric ramp from slow to 2 frames that sums to BURST_FRAMES
const durations = (() => {
  const n = ORDER.length; let best: number[] = [];
  for (let d0 = 6; d0 <= 30; d0 += 0.25) {
    const r = Math.pow(2 / d0, 1 / (n - 1)); const d = [...Array(n).keys()].map((i) => Math.max(2, Math.round(d0 * Math.pow(r, i))));
    const sum = d.reduce((a, b) => a + b, 0); if (sum <= BURST_FRAMES) best = d;
  }
  const short = BURST_FRAMES - best.reduce((a, b) => a + b, 0); best[0] += short; return best;
})();
// circle path over the burst: centred, then sinking and growing as the cuts speed up (ends where the title move begins)
export const START = {cy: H / 2, d: 440}, END = {cy: H / 2 + 220, d: 760};
const path = (f: number) => { const u = Math.min(1, f / BURST_FRAMES), e = u * u; return {cy: START.cy + (END.cy - START.cy) * e, d: START.d + (END.d - START.d) * e}; };

// Full photographs, uncropped, layered: each new photo is placed so its natural circle lands on the shared circle (same
// centre, same size) and laid over the ones before it; earlier photos stay visible around smaller ones.
type Circ = {file: string; w: number; h: number; cx: number; cy: number; r: number};
const CIRC = circles as Record<string, Circ>;
export const Burst: React.FC = () => {
  const f = useCurrentFrame();
  let acc = 0, idx = 0;
  for (let i = 0; i < durations.length; i++) { if (f < acc + durations[i]) { idx = i; break; } acc += durations[i]; idx = i; }
  const {cy, d} = path(f);
  return <AbsoluteFill style={{background: '#000'}}>
    {ORDER.slice(0, idx + 1).map((n) => {
      const c = CIRC[n], k = (d / 2) / c.r;                                   // scale so this photo's circle matches the shared one
      return <Img key={n} src={staticFile(c.file)} style={{position: 'absolute', width: c.w * k, height: c.h * k, left: W / 2 - c.cx * k, top: cy - c.cy * k}} />;
    })}
  </AbsoluteFill>;
};

// the title move: per-frame camera in our Earth; starts with the disc where the burst left it
export const TitleMove: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  const u = easeInOut(Math.min(1, s / 2.0));
  const alt = 2.2 + (0.6 - 2.2) * u, pitch = 10.8 + (53 - 10.8) * u;          // disc sinks and grows into the limb
  const sunLon = interpolate(s, [0, 2.4, 6], [160, 146, 143.5], clamp);       // the sun rises behind the limb
  const dawn = interpolate(s, [0.6, 2.2], [0, 1.4], clamp);
  const a = interpolate(s, [1.1, 2.0], [0, 1], clamp), b = interpolate(s, [1.7, 2.8], [0, 1], clamp);
  const wide = (wght: number): React.CSSProperties => ({fontFamily: F_NARRATOR, fontWeight: wght, fontStretch: '125%'});
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={0} lon={0} alt={alt} pitch={pitch} heading={90} decl={0} sunLon={sunLon} dLon={0} dSun={0} grade={0} dawn={dawn} lights={1} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', ...wide(250), fontSize: 30, letterSpacing: '0.62em', paddingLeft: '0.62em', color: '#C9CDD2', opacity: a}}>THE DAWN OF THE</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 382, textAlign: 'center', ...wide(300), fontSize: 82, letterSpacing: '0.16em', paddingLeft: '0.16em', color: '#F5E6DE', opacity: b}}>SUPERINTELLIGENCE ERA</div>
  </AbsoluteFill>;
};

// the two together, for review
export const OpenBurstTitle: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Sequence durationInFrames={BURST_FRAMES}><Burst /></Sequence>
  <Sequence from={BURST_FRAMES}><TitleMove /></Sequence>
</AbsoluteFill>;
