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

// ---- The progression across the Part cards (Geoff, review 3: "they should gradually change from the very first one to the last
// one"; docs/card_progression.md). One number per card, k = 0 (Part Two) .. 1 (Part Seven), drives two things:
//   the disc rises: the camera climbs (alt 0.62 -> 1.10, log-even) and tilts up off the limb (pitch 52 -> 22), so the top of the
//     disc climbs the frame in even steps (~865 -> 370 px): a sliver of limb at Part Two, most of the planet at Part Seven;
//   the hour: the sun moves from just behind the limb (first light, 144 deg from the camera's ground point) to late morning
//     (64 deg), so each cool-down reveals a later hour of one dawn. Under full heat the sun is invisible; the exits show it.
// Each card keeps its own face (lat, lon, heading, decl). Part Seven's card was already the end state; Part Two the start.
export const CARD_K: Record<number, number> = {2: 0, 3: 0.2, 4: 0.4, 5: 0.6, 6: 0.8, 7: 1};
export const cardStage = (part: number, lon: number) => {
  const k = CARD_K[part] ?? 0;
  return {
    alt: Math.exp(lerp(Math.log(0.62), Math.log(1.1), k)), pitch: lerp(52, 22, k),
    shiftX: Math.round(lerp(330, 360, k)), shiftY: Math.round(lerp(30, -40, k)),
    sunLon: ((lon + lerp(144, 64, k) + 180) % 360 + 360) % 360 - 180,   // the sun east of the camera (every card looks east)
    dawn: lerp(1.4, 1.2, k),
  };
};

// Earth's own drift curve (earth/Earth.tsx), continued linearly past its old end so the drift never stops or jumps
const driftE = (u: number) => u <= 1 ? (u * u * (3 - 2 * u)) * 0.5 + u * 0.5 : 1 + 0.5 * (u - 1);

/** the exit's curves at Part time t (s): type opacity, heat-radius factor, sun slide, push scale factor, card-layer opacity. Shared by
 *  CardExit and the Part One card (open/OpeningFull.tsx), which builds its card from the opening's title move rather than an Earth here. */
export const exitCurves = (t: number, E: number, N: number, push = 0.04) => ({
  typeO: 1 - io(t, E + 0.22, E + 1.02),
  heatK: 1 - io(t, E + 0.37, E + 1.97),
  sunK: io(t, E - 0.03, E + 0.87),
  k: 1 + push * io(t, E, N + 0.27),
  o: 1 - io(t, N - 0.73, N + 0.27),
});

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
  const {typeO, heatK, sunK, k, o} = exitCurves(t, E, N, push);
  const heatR = (earth.heatR ?? 1.45) * heatK;
  const sunLon = sunTo === undefined ? earth.sunLon : lerp(earth.sunLon ?? 0, sunTo, sunK);
  const dawn = dawnTo === undefined ? earth.dawn : lerp(earth.dawn ?? 0, dawnTo, sunK);
  return <AbsoluteFill style={{zIndex: 2, opacity: o, background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: origin}}>
      <Earth {...earth} lon={lon} dLon={0} heatR={heatR} sunLon={sunLon} dawn={dawn} />
      {typeO > 0 && <AbsoluteFill style={{opacity: typeO}}>{children}</AbsoluteFill>}
    </AbsoluteFill>
  </AbsoluteFill>;
};
