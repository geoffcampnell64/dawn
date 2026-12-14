// The coin -> Part card match cut (Geoff, 12 Dec: "the coin could, through a camera shot, fade into it"; docs/match_cuts_20261212.md).
// Used at the end of SECTION-C (into Part Two) and of P2B (into Part Three). The coin is the one asset, never re-rendered: these shots
// re-time the clips already cut from COIN-TURN_v01 (sectionC/c12_coin.mp4, p2b/coin.mp4) frame by frame in code, in-betweens a plain
// linear blend of the two neighbouring frames (as tools/edit/coin_c12.py and p2b_coin_fit.py do; no motion search, which tears the rim).
//
// What happens (s = seconds before the cut):
//   from the last face-on, the turn decelerates (exponential ease, never a stop) so the coin hangs just before edge-on (COIN-TURN render
//   frame 105 / 249: 10 deg short of edge-on), where it reads as a bright arc over a dark back face: the shape of the card's limb;
//   s 2.0 -> 0   the camera pushes in and tilts down (one eased move) until that arc lies on the next card's limb: same crest, same radius;
//   s 1.0 -> 0.25 the card's Earth (cardout/CardExit CardLead, Part time < 0) rises under the coin, the heat only a burning rim (heatR 0.2);
//   s 0.75 -> 0   the coin (screen-blended: its black is see-through) fades off its own rim; the last frame is the card's frame 0;
//   card 0 -> 1.2 s the heat blooms inward from that rim to the approved card (CardExit enter = COIN_ENTER), the type comes up as before.
import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardEnter, CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {FPS, easeInOut} from '../lib/theme';

export const COIN_ENTER: CardEnter = {h0: 0.2, bloom: 1.2};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// The card limbs at frame 0 (heat haze edge, luminance > 60/255, circle fit over x 560-1920 on renders P2A_v09 / P3A_v11 frame 0)
export const LIMB: Record<number, {crest: [number, number]; R: number}> = {2: {crest: [1289, 834], R: 1044}, 3: {crest: [1293, 736], R: 975}};
// The coin's rim at COIN-TURN render frame 249 (= 105, one full turn earlier): the lit arc's crest and its circle-fit radius (1080p)
export const COIN_ARC = {crest: [960, 353] as [number, number], R: 718};

/** exponential deceleration from slope v0 at i0 (value q0) that lands on qEnd at iEnd: q(i) = q0 + v0·tau·(1 - e^(-(i - i0)/tau)) */
export const decel = (q0: number, v0: number, i0: number, qEnd: number, iEnd: number) => {
  const D = qEnd - q0, n = iEnd - i0;
  let lo = 0.5, hi = 1e4;                                        // travel(tau) = v0·tau·(1 - e^(-n/tau)) rises with tau toward v0·n
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (v0 * m * (1 - Math.exp(-n / m)) < D) lo = m; else hi = m; }
  const tau = (lo + hi) / 2;
  return (i: number) => i <= i0 ? q0 + v0 * (i - i0) : q0 + v0 * tau * (1 - Math.exp(-(i - i0) / tau));
};

/** one source frame at a fractional index: the two neighbours, linearly blended */
export const Frame: React.FC<{src: string; q: number}> = ({src, q}) => {
  const j = Math.floor(q), w = q - j;
  const v = (k: number) => <Freeze frame={k}><OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Freeze>;
  return <AbsoluteFill>{v(j)}{w > 0.004 && <AbsoluteFill style={{opacity: w}}>{v(j + 1)}</AbsoluteFill>}</AbsoluteFill>;
};

export const CoinToLimb: React.FC<{
  src: string; q: (i: number) => number;     // the coin clip and its re-timing (shot frame -> source frame)
  part: number;                              // the card it leads into
  k0?: (s: number) => number;                // the shot's own scale about the centre before the move (P2B: its slow 2-5% push)
  move?: number; lead?: number;              // the camera move and the Earth's rise, seconds before the cut
  children?: React.ReactNode;                // the shot's own grade layers over the coin (they fade with it)
}> = ({src, q, part, k0 = () => 1, move = 2.0, lead = 1.0, children}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, end = durationInFrames / FPS;
  const L = LIMB[part], face = CARD_FACE[part];
  // camera: screen = T + k·p. Before the move: the shot's own push about the centre; at the cut: the coin's arc on the limb.
  const k1 = k0(s), T1: [number, number] = [960 * (1 - k1), 540 * (1 - k1)];
  const k2 = L.R / COIN_ARC.R, T2: [number, number] = [L.crest[0] - k2 * COIN_ARC.crest[0], L.crest[1] - k2 * COIN_ARC.crest[1]];
  const m = io(s, end - move, end - 1 / FPS);
  const k = lerp(k1, k2, m), tx = lerp(T1[0], T2[0], m), ty = lerp(T1[1], T2[1], m);
  const coinO = 1 - io(s, end - 0.75, end - 1 / FPS);
  const leadF = Math.round(lead * FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* the card's Earth, Part time -lead .. -1/24 s (a Sequence ending on the cut, so the card's frame 0 follows its last frame) */}
    <Sequence from={durationInFrames - leadF} durationInFrames={leadF}>
      <CardLead earth={face.earth} span={face.span} heatR={() => (COIN_ENTER.h0 ?? 0.2)} opacity={(t) => io(t, -lead, -0.25)} />
    </Sequence>
    {coinO > 0 && <AbsoluteFill style={{mixBlendMode: 'screen', opacity: coinO, isolation: 'isolate', background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '0 0'}}>
        <Frame src={src} q={q(f)} />
      </AbsoluteFill>
      {children}
    </AbsoluteFill>}
  </AbsoluteFill>;
};
