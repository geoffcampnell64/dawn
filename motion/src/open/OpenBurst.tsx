// The opening's burst and title (revised 9 Dec): quote -> premise (L1) -> BURST -> TITLE -> Part One card.
// P1-001a BURST: grows out of the coin's sphere (the last frame of P1-004a). One circle, dead centre at first, that keeps
//   changing what it holds: small to large, the atom to the Sun. The cuts start slow and accelerate to 2 frames; the circle
//   sinks and grows as it speeds up, and hands over to our Earth at the same place and size.
// P1-019 TITLE (option B): one continuous move in our Earth: the disc keeps sinking and growing until its edge is the limb,
//   the sun rises behind it, and the title appears in the v03 setting (Archivo, wide, tracked). L15 is spoken over it.
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Earth} from '../earth/Earth';
import {NetSphere} from '../abstract/NetSphere';
import {easeInOut, F_NARRATOR, FPS, H, W} from '../lib/theme';
import circles from './burst_circles.json';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Geoff's order (9 Dec, by distinctiveness: long holds first, quick flashes last): the coin face -> the network sphere -> molten steel, first plasma, the reactor, the dish, the Moon -> petri, wafer, lens, cells, the iris -> the Sun. Was: the mind -> seeing, the eye, listening, life made, power, reach, the chip,
// a star on Earth, life itself, industry -> the Sun; then the Earth and dawn (the title move).
export const ORDER = ['coin_face', 'netsphere', 'steel_ladle', 'fusion_w7x', 'reactor', 'radio_dish', 'moon',
  'petri', 'wafer', 'lens', 'cells', 'iris_gold', 'sun'];
const HOLDS = [28, 22, 18, 15, 12, 10, 8, 6, 5, 4, 4, 3, 3];                 // slower ramp; the most distinctive images hold longest, nothing under 3 frames
export const BURST_FRAMES = HOLDS.reduce((a, b) => a + b, 0);
type Circ = {file: string; w: number; h: number; cx: number; cy: number; r: number; onBlack?: boolean; d?: number};
const CIRC = circles as Record<string, Circ>;
// every photo fills the frame: the shared circle (centred) must be at least this big for this photo to cover 1920x1080
// circles on black (the coin face, the network sphere) set their own size; photos must fill the frame
const need = (c: Circ) => c.onBlack ? (c.d ?? 600) : 2 * c.r * Math.max((W / 2) / c.cx, (W / 2) / (c.w - c.cx), (H / 2) / c.cy, (H / 2) / (c.h - c.cy));
// the shared circle's diameter per photo: the running maximum, so the circle only ever grows (a step on each cut, hidden by the cut)
const DIAM = (() => { let m = 0; return ORDER.map((n) => (m = Math.max(m, need(CIRC[n]) * 1.01))); })();
export const END_DIAM = DIAM[DIAM.length - 1] * 1.03;

export const Burst: React.FC = () => {
  const f = useCurrentFrame();
  let acc = 0, idx = 0;
  for (let i = 0; i < HOLDS.length; i++) { if (f < acc + HOLDS[i]) { idx = i; break; } acc += HOLDS[i]; idx = i; }
  const n = ORDER[idx], c = CIRC[n], u = (f - acc) / HOLDS[idx];
  const d = DIAM[idx] * (1 + 0.03 * u);                                          // a slow push inside each hold
  const k = (d / 2) / c.r;                                                        // scale so this photo's circle is the shared circle
  if (n === 'netsphere') return <NetSphere diameter={d} />;                       // the network, shaped as a sphere (live)
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile(c.file)} style={{position: 'absolute', width: c.w * k, height: c.h * k, left: W / 2 - c.cx * k, top: H / 2 - c.cy * k}} />
  </AbsoluteFill>;
};

// the title move: per-frame camera in our Earth; starts with the disc where the burst left it
export const TitleMove: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  const u = easeInOut(Math.min(1, s / 2.0));
  // start: the Earth's disc exactly where the burst's last circle was (centred, END_DIAM across); pitch 0 = looking at its centre
  const a0 = Math.atan(((END_DIAM / 2) / (H / 2)) * Math.tan((50 / 2) * Math.PI / 180)), alt0 = 1 / Math.sin(a0) - 1;
  const alt = alt0 + (0.6 - alt0) * u, pitch = 53 * u;                          // it sinks and grows into the limb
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
