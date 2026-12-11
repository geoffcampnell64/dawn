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
import {exitCurves} from '../cardout/CardExit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Order (9 Dec v2, Geoff: add exotic high tech; most exotic gets the long early holds, familiar images flash last): coin -> network sphere -> tokamak, ATLAS, quantum, rocket nozzle, reactor, steel, solar tower, Webb -> dish, turbine, cooling tower, actuator, brain, wafer, fibre -> Moon, petri, cells, lens, iris -> the Sun.
// a star on Earth, life itself, industry -> the Sun; then the Earth and dawn (the title move).
export const ORDER = ['coin_face', 'netsphere', 'tokamak', 'atlas', 'quantum', 'nozzle', 'reactor', 'steel_ladle', 'solar',
  'jwst', 'radio_dish', 'turbine', 'tower', 'actuator', 'brain', 'wafer', 'fibre', 'moon', 'petri', 'cells', 'lens', 'iris_gold', 'sun'];
export const HOLDS = [13, 8, 7, 7, 7, 7, 6, 6, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 3];   // 113 frames (4.7 s): 23 shots, exotic tech first, quick flashes last
// (v09, Geoff: hang on the coin 3 frames longer, still moving; the 3 frames come out of the next three holds (9, 8, 8 -> 8, 7, 7),
// so the burst's length, the title cut and every VO line stay where they were)
export const BURST_FRAMES = HOLDS.reduce((a, b) => a + b, 0);
type Circ = {file: string; w: number; h: number; cx: number; cy: number; r: number; onBlack?: boolean; d?: number};
const CIRC = circles as Record<string, Circ>;
// ONE shared circle for every cut: 720 px across, centred, with a slow push across the whole burst (continuous, so the
// circles stay stacked at every cut). Photos were extended (Bria expand, original pixels kept) to fill 16:9 at this size;
// the Moon and the Sun sit on their own black; the coin face and the network sphere are built at this size.
// One continuous approach to the Earth drives the whole opening: the shared circle grows at a steady G per second through
// the burst (as if the camera is already drifting in), and at the cut the Earth takes over at the same size and speed.
export const D0 = 720, G = 0.05;                                                   // 720 px at the coin face; +5% per second
const diam = (f: number) => D0 * Math.exp(G * f / FPS);
export const END_DIAM = diam(BURST_FRAMES);
const FOV = 50;                                                                    // the Earth camera's vertical field of view
// the Earth's apparent diameter (px) <-> the camera's altitude (Earth radii)
const altFor = (d: number) => 1 / Math.sin(Math.atan(((d / 2) / (H / 2)) * Math.tan((FOV / 2) * Math.PI / 180))) - 1;
const D_LIMB = 2 * (H / 2) * Math.tan(Math.asin(1 / 1.6)) / Math.tan((FOV / 2) * Math.PI / 180);   // the disc at alt 0.6 (final framing)

export const Burst: React.FC = () => {
  const f = useCurrentFrame();
  let acc = 0, idx = 0;
  for (let i = 0; i < HOLDS.length; i++) { if (f < acc + HOLDS[i]) { idx = i; break; } acc += HOLDS[i]; idx = i; }
  const n = ORDER[idx], c = CIRC[n], d = diam(f);
  const k = (d / 2) / c.r;                                                        // scale so this photo's circle is the shared circle
  if (n === 'netsphere') return <NetSphere diameter={d} />;                       // the network, shaped as a sphere (live)
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile(c.file)} style={{position: 'absolute', width: c.w * k, height: c.h * k, left: W / 2 - c.cx * k, top: H / 2 - c.cy * k}} />
  </AbsoluteFill>;
};

// the title move: per-frame camera in our Earth; starts with the disc where the burst left it
// heatAt: the Earth slides toward the Part card's place and heat vision blooms out of its limb (title -> Part One)
// exitE/exitN (own clock): the Part One card's exit (cardout/CardExit exitCurves): the heat recedes into the limb after the card line
export const TitleMove: React.FC<{titleAt?: number; outAt?: number; heatAt?: number; exitE?: number; exitN?: number}> = ({titleAt = 1.1, outAt = 99, heatAt = 99, exitE = 999, exitN = 999}) => {
  const f = useCurrentFrame(), s = f / FPS;
  // the zoom continues the burst's: log-size follows a Hermite curve that starts at the burst's speed (G) and eases into the
  // final framing; the tilt (which sinks the Earth into the limb) eases in a moment later, so nothing jolts at the cut
  const T1 = 2.4, x = Math.min(1, s / T1), Lt = Math.log(D_LIMB / END_DIAM);
  const L = (2 * x ** 3 - 3 * x ** 2 + 1) * 0 + (x ** 3 - 2 * x ** 2 + x) * T1 * G + (-2 * x ** 3 + 3 * x ** 2) * Lt;
  const alt = altFor(END_DIAM * Math.exp(L)), pitch = 53 * easeInOut(Math.min(1, Math.max(0, (s - 0.35) / 2.2)));
  const sunLon = interpolate(s, [0, 2.4, 6, 11], [160, 146, 143.5, 141.5], clamp);       // the sun rises behind the limb
  const dawn = interpolate(s, [0.6, 2.2], [0, 1.4], clamp);
  const out = interpolate(s, [outAt, outAt + 0.8], [1, 0], clamp);
  const slide = easeInOut(Math.min(1, Math.max(0, (s - heatAt + 0.4) / 2.8)));   // the glide into the Part card's place
  const a = interpolate(s, [titleAt, titleAt + 0.9], [0, 1], clamp) * out, b = interpolate(s, [titleAt + 0.6, titleAt + 1.7], [0, 1], clamp) * out;
  const wide = (wght: number): React.CSSProperties => ({fontFamily: F_NARRATOR, fontWeight: wght, fontStretch: '125%'});
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={0} lon={0} alt={alt} pitch={pitch} heading={90} decl={0} sunLon={sunLon} dLon={0} dSun={0} grade={0} dawn={dawn} lights={1}
      heat={1} heatR={1.45 * easeInOut(Math.min(1, Math.max(0, (s - heatAt) / 2.6))) * exitCurves(s, exitE, exitN).heatK} shiftX={330 * slide} shiftY={30 * slide} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', ...wide(250), fontSize: 30, letterSpacing: '0.62em', paddingLeft: '0.62em', color: '#C9CDD2', opacity: a}}>THE DAWN OF THE</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 382, textAlign: 'center', ...wide(300), fontSize: 82, letterSpacing: '0.16em', paddingLeft: '0.16em', color: '#F5E6DE', opacity: b}}>SUPERINTELLIGENCE ERA</div>
  </AbsoluteFill>;
};

// the two together, for review
export const OpenBurstTitle: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Sequence durationInFrames={BURST_FRAMES}><Burst /></Sequence>
  <Sequence from={BURST_FRAMES}><TitleMove /></Sequence>
</AbsoluteFill>;
