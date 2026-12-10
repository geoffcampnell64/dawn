// CardExit: every Part card's way out (Geoff picked option 1 "Cool-down" from docs/card_out_options.md, 10 Dec, and asked for
// "a super minimal version of the descent"). One move inside the ~2.5 s breath between the card line (ends at E) and the next
// line (starts at N), Part time, frame 0 = Part time 0:
//   E+0.22 -> E+1.02  the type fades
//   E+0.37 -> E+1.97  the heat recedes into the limb (the entry's bloom run backwards), the true-colour Earth returns
//   E-0.03 -> E+0.87  (optional, sunTo) under full heat the sun slides to just behind the limb: first light, as the opening's title
//   E      -> N+0.27  micro-descent: one eased push of `push` (default 4%) toward the limb; no altitude change, no fake Earth zoom
//   N-0.73 -> N+0.27  slow dissolve to the next shot, which starts at nextIn(N) underneath this layer (zIndex keeps the card on top)
// The card's Earth drift is written against Part time (not the Sequence length), so its motion up to the old cut is unchanged.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Earth, EarthProps} from '../earth/Earth';
import {FPS, easeInOut} from '../lib/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const fr = (s: number) => Math.round(s * FPS) / FPS;

export const nextIn = (N: number) => fr(N - 0.73);              // the next shot starts here, under the card
export const cardEnd = (N: number) => fr(N + 0.27);             // the card layer is gone; the shot is settled by N+0.4

// Earth's own drift curve (earth/Earth.tsx), continued linearly past its old end so the drift never stops or jumps
const driftE = (u: number) => u <= 1 ? (u * u * (3 - 2 * u)) * 0.5 + u * 0.5 : 1 + 0.5 * (u - 1);

export const CardExit: React.FC<{
  E: number; N: number;
  earth: EarthProps;                 // the card's Earth as approved; dLon is spread over `span`
  span: number;                      // the card's old length (s): keeps the drift rate it had
  sunTo?: number; dawnTo?: number;   // first light behind the limb, if the card's sun is elsewhere (P2)
  push?: number; origin?: string;    // the micro-descent: scale and the point it pushes toward (the limb)
  children: React.ReactNode;         // the card's type (HeatFrames overlay or the Part's own)
}> = ({E, N, earth, span, sunTo, dawnTo, push = 0.04, origin = '60% 80%', children}) => {
  const f = useCurrentFrame(), t = f / FPS;
  const F0 = Math.round(span * FPS);
  const lon = (earth.lon ?? 0) + (earth.dLon ?? 0) * driftE(f / Math.max(1, F0 - 1));
  const typeO = 1 - io(t, E + 0.22, E + 1.02);
  const heatR = (earth.heatR ?? 1.45) * (1 - io(t, E + 0.37, E + 1.97));
  const sunK = io(t, E - 0.03, E + 0.87);
  const sunLon = sunTo === undefined ? earth.sunLon : lerp(earth.sunLon ?? 0, sunTo, sunK);
  const dawn = dawnTo === undefined ? earth.dawn : lerp(earth.dawn ?? 0, dawnTo, sunK);
  const k = 1 + push * io(t, E, N + 0.27);
  const o = 1 - io(t, N - 0.73, N + 0.27);
  return <AbsoluteFill style={{zIndex: 2, opacity: o, background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: origin}}>
      <Earth {...earth} lon={lon} dLon={0} heatR={heatR} sunLon={sunLon} dawn={dawn} />
      {typeO > 0 && <AbsoluteFill style={{opacity: typeO}}>{children}</AbsoluteFill>}
    </AbsoluteFill>
  </AbsoluteFill>;
};
