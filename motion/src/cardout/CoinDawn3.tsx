// J3 v3: P2B's coin -> the Part Three card, in J2-B v3's grammar (the coin's lit rim becomes the limb, a dawn breaks over it; Geoff
// approved that for Part Two and asked for Part Three to match: "what's with both of these sucking"; docs/match_cuts_20261212.md).
// Varied, not copied: heads (the hand holding the orb) instead of tails; the coin does not turn, the light moves; night crosses the
// hand and the orb holds the light last (the coin's own sun sets); the crescent and the sunrise are on the right shoulder of the limb,
// not the crest; the ignition then runs mostly one way, right to left, along the limb.
//   s = seconds before the cut (the end of P2B)
//   2.5 -> 2.0  P2B's coin (p2b/coin.mp4, hanging on heads) dissolves into COIN-DAWN3 frame 1 (same pose and light; the clip rides the plate's
//               first camera move so nothing ghosts)
//               (tools/coin/coin_dawn3.py: the same Blender coin, a new light and camera only); eased, the dawn plate warmed to P2B's grade
//   2.4 -> 0.9  the light slides round behind the coin: night crosses the hand, the orb glows last; the camera pushes in and down
//               until the lit crescent on the rim's right shoulder lies on the card's limb
//   1.15 -> 0.45 the dark face hands over to the planet's night side (dark to dark; eased 0.7 s, as J2 v3b)
//   0.85       the sun breaks over the limb at +24 deg (right shoulder): a hard bead in the cards' palette, gone by the cut
//   0.7 -> 0.05 from there the ignition runs along the limb, consuming the coin's crescent
//   card 0 -> 1.2 the heat blooms inward (CardExit enter = COIN_ENTER), the type as on every card.
// Smoothness (J2's lessons): every fade eased; no blend-mode switch (the coin plate is screen-blended over black from its first frame,
// the dissolve from P2B's clip is that clip ON TOP fading out, so nothing changes mode); no black blink: the coin never leaves the frame.
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {COIN_ENTER} from './CoinLead';
import {FPS, easeInOut} from '../lib/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => a < b ? interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut}) : interpolate(t, [b, a], [1, 0], {...clamp, easing: easeInOut});
// the coin's lit rim at COIN-DAWN3 frame 60 and the Part Three limb with the heat only at the rim: both fitted on renders (see doc)
export const RIM3 = {cx: 1300, cy: 1705, R: 984};      // COIN-DAWN3 frame 60, the rim's top edge (crest 1300, 721; 1740, 829; 1900, 925)
export const LIMB3 = {cx: 1291, cy: 1670, R: 942};   // P3A frame 0 with enter = COIN_ENTER (heatR 0.2), luminance > 45
const SUN_A = 24;
export const DAWN3_FRAMES = 60;
// the dawn plate's coin over its first 15 frames (bbox centre and width, 1080p; the Blender camera starts its push at once), so P2B's
// clip rides the same move during the dissolve: no ghost (the first preview showed a second rim 20-40 px below)
const TRACK: [number, number, number][] = [[959, 498.5, 676], [959.5, 501, 677], [960.5, 502.5, 679], [961.5, 508.5, 681], [963.5, 514, 685],
  [966.5, 523.5, 691], [969.5, 532, 697], [971.5, 543.5, 705], [976, 556.5, 714], [980, 571, 724], [985, 587.5, 734], [989.5, 604.5, 745],
  [995, 613.5, 758], [1001.5, 633, 773], [1006.5, 654, 787]];
const track = (f: number) => { const [x, y, w] = TRACK[Math.min(TRACK.length - 1, f)];
  return `translate(${x - 959}px, ${y - 498.5}px) scale(${w / 676})`; };

/** f: frame within the last 2.5 s; prev: P2B's own coin (frame-blended clip) for the dissolve; src: COIN-DAWN3 frame path */
export const CoinDawn3: React.FC<{src: (f: number) => string; prev: React.ReactNode; rim?: typeof RIM3; limb?: typeof LIMB3}> = ({src, prev, rim = RIM3, limb = LIMB3}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), sr = (durationInFrames - f) / FPS;
  const face = CARD_FACE[3], e = io(f, 0, DAWN3_FRAMES - 1);
  const dis = io(f, 0, 12);                                           // P2B's clip -> the dawn plate (0.5 s, while the camera barely moves)
  const keep = io(sr, 1.15, 0.45);                                    // the coin's face -> the night side
  const sweep = io(sr, 0.7, 0.05) * 76;                               // reaches the left end of the visible limb (-49 deg) from +24
  const wedge = (inside: string, outside: string) => `conic-gradient(from ${SUN_A - sweep - 4}deg at ${limb.cx}px ${limb.cy}px, ${outside} 0deg, ${inside} 4deg, ${inside} ${2 * sweep + 4}deg, ${outside} ${2 * sweep + 8}deg)`;
  const coinMask = sweep > 0 ? wedge('transparent', 'black') : undefined;
  const heatMask = wedge('black', 'transparent');
  const a = SUN_A * Math.PI / 180, px = limb.cx + limb.R * Math.sin(a), py = limb.cy - limb.R * Math.cos(a);
  const fl = io(sr, 0.9, 0.65) * (1 - io(sr, 0.55, 0.06)), fr = 30 + 130 * io(sr, 0.9, 0.55);
  const warm = 1 - io(sr, 2.2, 1.2);                                  // the plate wears P2B's warm grade at the dissolve, losing it to the night
  const nightF = Math.round(1.2 * FPS);
  const k = 1 + (limb.R / rim.R - 1) * e;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={durationInFrames - nightF} durationInFrames={nightF}>
      <AbsoluteFill style={{opacity: keep}}><CardLead earth={{...face.earth, heat: 0}} span={face.span} /></AbsoluteFill>
      {sweep > 0 && <AbsoluteFill style={{WebkitMaskImage: heatMask, maskImage: heatMask}}>
        <CardLead earth={face.earth} span={face.span} heatR={() => COIN_ENTER.h0 ?? 0.2} />
      </AbsoluteFill>}
    </Sequence>
    {sr > 0.05 && <AbsoluteFill style={{mixBlendMode: 'screen', WebkitMaskImage: coinMask, maskImage: coinMask,
      transform: `translate(${(limb.cx - rim.cx) * e}px, ${(limb.cy - rim.cy) * e}px) scale(${k})`, transformOrigin: `${rim.cx}px ${rim.cy}px`,
      filter: `sepia(${0.45 * warm}) saturate(${1 + 0.25 * warm}) contrast(${1 + 0.5 * keep}) brightness(${1 - 0.4 * keep}) blur(${4 * io(sr, 1.3, 0.7)}px)`}}>
      <Img src={staticFile(src(Math.max(1, Math.min(DAWN3_FRAMES, f + 1))))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    </AbsoluteFill>}
    {/* P2B's clip on top, fading out: a true cross-dissolve with no change of blend mode */}
    {dis < 1 && <AbsoluteFill style={{opacity: 1 - dis, transform: track(f), transformOrigin: '959px 498.5px'}}>{prev}</AbsoluteFill>}
    {fl > 0 && <div style={{position: 'absolute', left: px - fr * 1.6, top: py - fr * 0.28, width: fr * 3.2, height: fr * 0.56, borderRadius: '50%',
      transform: `rotate(${SUN_A}deg)`, mixBlendMode: 'screen', opacity: fl,
      background: 'radial-gradient(closest-side, rgba(255,246,228,1) 0%, rgba(255,228,184,1) 12%, rgba(242,170,90,0.92) 24%, rgba(209,92,41,0.6) 46%, rgba(208,58,31,0.2) 74%, rgba(208,58,31,0) 100%)'}} />}
  </AbsoluteFill>;
};
