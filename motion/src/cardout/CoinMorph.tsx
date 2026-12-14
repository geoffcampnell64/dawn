// The coin BECOMES the planet (Geoff, 14 Dec, on the first J2: "very weak; it needs to be way more transformative"; docs/match_cuts_20261212.md).
// Three transformations of the one coin (the existing clips, re-timed in code; no new coin frames), each 2.4-2.6 s, each ending on the
// next card's exact frame 0 (CardLead), so the render cut is invisible. None is a cross-fade: the coin's own pixels turn into the planet.
//   'face' (J2-A)  the coin hangs face-on (heads: the hand and the sun); the camera pushes until its rim circle locks onto the card's disc
//                  (centre below frame); the steel heats through the cards' thermal palette, then erodes by its own brightness: the
//                  recesses first, the relief next, the rim last, and what is underneath is the planet in the same palette.
//   'orb'  (J3)    the coin hangs face-on; the camera dives at the orb in the hand; the orb heats and opens from its centre into the globe
//                  (the planet's disc locked to the orb's circle), then the hand and rays heat, erode and fly past the lens as the
//                  globe grows to the card. It rhymes with the opening, where the camera pushes into the same sphere (P1-004a).
//   'rim'  (J2-B)  the coin hangs 10 deg short of edge-on; its lit rim ignites (heat palette, everything but the rim burns away) and
//                  sweeps down onto the horizon while the face, gone dark, drops out of frame; the rim is the limb; the heat then
//                  blooms inward on the card (COIN_ENTER).
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {COIN_ARC, COIN_ENTER, Frame, LIMB} from './CoinLead';
import {FPS, easeInOut} from '../lib/theme';
import {SPACE, lut} from '../lib/thermal';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// the cards' thermal palette as transfer tables; heat value = 0.06 + 0.92 x luminance
const LT = lut(SPACE), NT = 17;
const tab = (c: number, lo = 0.06, span = 0.92) => Array.from({length: NT}, (_, i) => (LT[Math.round((lo + span * i / (NT - 1)) * 1023) * 3 + c] / 255).toFixed(3)).join(' ');

// the card discs at frame 0 (the heat haze edge the eye reads as the planet's edge; circle fits on P2A_v09 / P3A_v11 frame 0)
export const DISC: Record<number, {c: [number, number]; R: number}> = {2: {c: [1289, 1880], R: 1044}, 3: {c: [1293, 1715], R: 975}};
// the whole-globe view the coin opens into: the card's face seen straight down (pitch 0) from altitude 1.82, so the disc is ~440 px
// in radius at frame centre (fov 50: tan(asin(1/2.82)) / tan 25 deg x 540 px), its haze still inside the frame
const GLOBE_ALT = 1.82, RG = 440;
// the coin's heads face at its hang (1080p source px): the whole face (c12 frame 111 = render 73; p2b/coin.mp4 frame 54 = render 217)
// and the orb in the hand. Measured on those frames.
export const HEADS = {
  c12: {face: {c: [960, 531] as [number, number], r: 333}, orb: {c: [1081, 358] as [number, number], r: 72}},
  p2b: {face: {c: [960, 503] as [number, number], r: 335}, orb: {c: [1084, 340] as [number, number], r: 74}},
};

/** heat mix m (0 steel .. 1 the cards' palette) and erosion thr (-0.15 opaque .. 1.05 gone): pixels darker than thr turn transparent */
// range: the slice of the palette the luminance maps onto (the rim uses the burning red-orange only, 0.30-0.62)
const HeatErode: React.FC<{id: string; m: number; thr: number; sharp?: number; range?: [number, number]; children: React.ReactNode; style?: React.CSSProperties}> = ({id, m, thr, sharp = 9, range = [0.06, 0.92], children, style}) =>
  <AbsoluteFill style={style}>
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0" result="g" />
        <feComponentTransfer in="g" result="t"><feFuncR type="table" tableValues={tab(0, ...range)} /><feFuncG type="table" tableValues={tab(1, ...range)} /><feFuncB type="table" tableValues={tab(2, ...range)} /></feComponentTransfer>
        <feComposite in="t" in2="SourceGraphic" operator="arithmetic" k1={0} k2={m} k3={1 - m} k4={0} result="c" />
        <feColorMatrix in="SourceGraphic" type="matrix" result="a"
          values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${0.299 * sharp} ${0.587 * sharp} ${0.114 * sharp} 0 ${-thr * sharp}`} />
        <feComposite in="c" in2="a" operator="in" />
      </filter>
    </svg>
    <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
  </AbsoluteFill>;

export const CoinMorph: React.FC<{
  src: string; q: (i: number) => number; part: number; mode: 'face' | 'orb' | 'rim'; heads?: keyof typeof HEADS;
  k0?: (s: number) => number;        // the shot's own push about the centre before the move
  dur?: number;                      // the transformation, seconds before the cut
  children?: React.ReactNode;        // the shot's grade over the coin (blend-mode layers; the caller fades them out from `dur` before the end)
}> = ({src, q, part, mode, heads = 'c12', k0 = () => 1, dur = 2.6, children}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, end = durationInFrames / FPS, a = end - dur, z = end - 1 / FPS;
  const face = CARD_FACE[part], leadF = Math.round(dur * FPS), k1 = k0(s);
  const coin = <Frame src={src} q={q(f)} />;
  const grade = children;   // drawn as given (a wrapper with opacity would isolate its blend mode); the caller fades it out by itself

  if (mode === 'rim') {
    // the rim: everything but the brightest steel burns away; it heats; one eased move lays it on the limb (as CoinLead)
    const L = LIMB[part], k2 = L.R / COIN_ARC.R, mv = io(s, a, z);
    const T1 = [960 * (1 - k1), 540 * (1 - k1)], T2 = [L.crest[0] - k2 * COIN_ARC.crest[0], L.crest[1] - k2 * COIN_ARC.crest[1]];
    const k = lerp(k1, k2, mv), tx = lerp(T1[0], T2[0], mv), ty = lerp(T1[1], T2[1], mv);
    const heat = io(s, a, a + 0.9), burn = lin(s, a + 0.3, a + 1.1);
    const drop = lin(s, a + 0.5, end), fall = 900 * drop * drop;                       // the dark face drops out of frame (accelerating)
    const rimO = 1 - lin(s, end - 0.35, z);
    return <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={durationInFrames - leadF} durationInFrames={leadF}>
        <CardLead earth={face.earth} span={face.span} heatR={() => COIN_ENTER.h0 ?? 0.2} opacity={(t) => io(t, -0.9, -0.3)} />
      </Sequence>
      {/* the face, cooling and dropping away */}
      <HeatErode id={`cm-face-${part}`} m={0.4 * heat} thr={lerp(-0.15, 1.05, lin(s, a + 0.4, end - 0.4))}
        style={{transform: `translate(${tx}px, ${ty + fall}px) scale(${k * (1 - 0.15 * drop)})`, transformOrigin: '0 0', opacity: 1 - burn * 0.7}}>{coin}</HeatErode>
      {/* the rim, igniting and landing on the horizon */}
      <HeatErode id={`cm-rim-${part}`} m={heat} thr={lerp(0.05, 0.36, burn)} sharp={14} range={[0.30, 0.32]}
        style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '0 0', opacity: rimO * heat, mixBlendMode: 'screen'}}>{coin}</HeatErode>
      {grade}
    </AbsoluteFill>;
  }

  // 'face' and 'orb'. Phase 1: a feature circle on the coin (cf, rf) is pushed onto a whole-globe view of the card's planet (disc G,
  // centred, radius RG: the card's own face seen straight down from altitude 1.82), whose disc tracks the feature as it opens (CSS
  // scale of a full-disc render: no cut edges). Phase 2: the coin is gone; the planet's own camera descends from that globe view to the
  // card's (altitude, pitch, lens shift), so the last frame is the card's frame 0.
  const H = HEADS[heads], ft = mode === 'face' ? H.face : H.orb, P1 = mode === 'face' ? 1.3 : 1.2, b1 = a + P1;
  const e = io(s, a, b1);
  const kS = k1, kE = RG / ft.r;
  const k = Math.exp(lerp(Math.log(kS), Math.log(kE), e)) * (mode === 'orb' ? Math.exp(2.2 * lin(s, b1, end) ** 1.5) : 1);  // orb: the hand flies on past the lens
  const S0 = [960 + kS * (ft.c[0] - 960), 540 + kS * (ft.c[1] - 540)];                           // the feature on screen before the move
  const Sx = lerp(S0[0], 960, e), Sy = lerp(S0[1], 540, e);
  const tx = Sx - k * ft.c[0], ty = Sy - k * ft.c[1];
  const se = Math.min(1, k * ft.r / RG), ex = Sx - se * 960, ey = Sy - se * 540;               // the planet: its disc on the feature
  const heat = mode === 'face' ? io(s, a + 0.1, a + 0.9) : io(s, a + 0.2, a + 0.8);
  const thr = mode === 'face' ? lerp(-0.15, 1.05, lin(s, a + 0.8, b1 + 0.15)) : lerp(-0.15, 1.05, lin(s, a + 0.95, b1 + 0.45));
  const hole = mode === 'orb' ? io(s, a + 0.6, a + 1.0) : 0;                                   // the orb opens from its centre into the globe
  const mask = hole > 0 ? `radial-gradient(circle at ${ft.c[0]}px ${ft.c[1]}px, transparent ${ft.r * hole * 1.03}px, black ${ft.r * hole * 1.03 + 2}px)` : undefined;
  const earthO = mode === 'face' ? lin(s, a + 0.75, a + 0.85) : lin(s, a + 0.58, a + 0.64);
  const d = io(s, b1, z), E0 = face.earth;                                                      // phase 2: the planet's camera descends
  const cam = {...E0, alt: Math.exp(lerp(Math.log(GLOBE_ALT), Math.log(E0.alt ?? 0.7), d)), pitch: lerp(0, E0.pitch ?? 45, d),
    shiftX: (E0.shiftX ?? 0) * d, shiftY: (E0.shiftY ?? 0) * d};
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={durationInFrames - leadF} durationInFrames={leadF}>
      <AbsoluteFill style={{transform: `translate(${ex}px, ${ey}px) scale(${se})`, transformOrigin: '0 0', opacity: earthO}}>
        <CardLead earth={cam} span={face.span} />
      </AbsoluteFill>
    </Sequence>
    {thr < 1.05 && <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '0 0'}}>
      <HeatErode id={`cm-${mode}-${part}`} m={heat} thr={thr} style={{WebkitMaskImage: mask, maskImage: mask}}>{coin}</HeatErode>
    </AbsoluteFill>}
    {grade}
  </AbsoluteFill>;
};
