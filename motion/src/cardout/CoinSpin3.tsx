// J3 v4 (14 Dec notes, item 12): P2B's coin -> the Part Three card, without a pause. Geoff on v3: "It's fine if it's face-on, but it
// shouldn't look like the coin pauses in the air, then moves down and turns into the planet ... Use the WHOLE coin."
// The coin never stops. Its end-over-end turn hands its momentum to a spin about its own axis as it comes face-on (tools/coin/
// coin_spin3.py: the flip decays onto heads-square while the spin takes the same rate, ~40 deg/s, so it never slows), and it flies at
// the lens until its WHOLE disc is the planet's disc: the rim lands exactly on the Part Three limb (LIMB3), and the top of the reeded
// edge, caught by the low sun behind it, becomes the lit limb at dawn. Then the metal falls away into the night side (a luminance
// erosion: the dark recesses go first, the polished relief and the rim last) while the continents' lights and the dawn come up under
// it, the sun breaks on the right shoulder and the ignition runs along the limb, as in J2-B / J3 v3; the card blooms in (COIN_ENTER).
//   f = frame in the plate's span (the last N frames of P2B's coin shot), s = seconds before the cut
//   f 0 -> 8      P2B's clip (still turning, unretimed) dissolves into plate frame 1-8, which repeat COIN-TURN exactly: no ghost
//   f 8 -> N-10   the turn becomes a spin; the coin flies at the lens, growing, then settles onto the limb (lens shift lags the growth)
//   s 2.75 -> 0.5 the key slides behind the coin: night crosses the face, the edge catches the sun (the limb)
//   s 1.3 -> 0.4  the metal erodes into the planet's night side (dark to bright); the rim's light stays to the end
//   s 0.9 -> 0.06 sunrise bead at +24 deg; s 0.7 -> 0.05 the ignition runs along the limb and consumes the rim
// Smoothness: every fade eased, no blend-mode switch (the plate is screen-blended from its first frame; the clip sits on top, fading).
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {COIN_ENTER} from './CoinLead';
import {LIMB3} from './CoinDawn3';
import {FPS, easeInOut} from '../lib/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => a < b ? interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut}) : interpolate(t, [b, a], [1, 0], {...clamp, easing: easeInOut});
export const SPIN3_FRAMES = 124, SPIN3_DIS = 8, HANDOFF_DY = -9;               // tools/coin/coin_spin3.py: N, DIS
// the plate's rim at its last frame (fitted on the 1080p render: crest and shoulders of the lit edge) and the limb it must sit on
export const RIM4 = {cx: 1291, cy: 1671, R: 959};   // fitted on the plate's frame 124 (the lit edge's top, x 700-1912, luminance > 90)
const SUN_A = 24;

/** f: frame within the plate's span; prev: P2B's own coin clip (still turning) for the dissolve; k0: the shot's slow push (scale) */
export const CoinSpin3: React.FC<{src: (i: number) => string; prev: React.ReactNode; k0: (f: number) => number; rim?: typeof RIM4; limb?: typeof LIMB3}> = ({src, prev, k0, rim = RIM4, limb = LIMB3}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), sr = (durationInFrames - f) / FPS;
  const face = CARD_FACE[3];
  const dis = io(f, 0, SPIN3_DIS);                                    // P2B's clip -> the plate, while both still turn the same way
  const push = 1 + (k0(f) - 1) * (1 - io(f, SPIN3_DIS, 40));            // the shot's 2-5 % push hands over to the plate's own flight
  const dy = HANDOFF_DY * (1 - io(f, SPIN3_DIS, 40));                  // plate frame 1 sits 9 px below the clip's coin (measured): matched, then released
  const fit = io(f, 60, durationInFrames - 10);                       // the rim's small residual onto the limb (fitted), eased in
  const k = 1 + (limb.R / rim.R - 1) * fit;
  const night = io(sr, 1.3, 0.4);                                     // 0 -> 1 over s 1.3 -> 0.4: the metal falls away into the night side
  const thr = night;                                                  // erosion threshold on the plate's luminance (0 = all metal stays)
  const sweep = io(sr, 0.7, 0.05) * 76;
  const wedge = (inside: string, outside: string) => `conic-gradient(from ${SUN_A - sweep - 4}deg at ${limb.cx}px ${limb.cy}px, ${outside} 0deg, ${inside} 4deg, ${inside} ${2 * sweep + 4}deg, ${outside} ${2 * sweep + 8}deg)`;
  const coinMask = sweep > 0 ? wedge('transparent', 'black') : undefined;
  const heatMask = wedge('black', 'transparent');
  const a = SUN_A * Math.PI / 180, px = limb.cx + limb.R * Math.sin(a), py = limb.cy - limb.R * Math.cos(a);
  const fl = io(sr, 0.9, 0.65) * (1 - io(sr, 0.55, 0.06)), fr = 30 + 130 * io(sr, 0.9, 0.55);
  const warm = 1 - io(sr, 3.2, 1.6);                                  // P2B's warm grade at the hand-off, lost to the night
  const nightF = Math.round(1.4 * FPS);
  const S = 3.2;                                                      // erosion softness: alpha = clamp(S * (L - thr) + 1)
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={0} height={0} style={{position: 'absolute'}}><defs>
      <filter id="coinErode" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.30 0.55 0.15 0 0" result="lum" />
        <feComponentTransfer in="lum" result="mask"><feFuncA type="linear" slope={S} intercept={1 - S * thr * 1.15} /></feComponentTransfer>
        <feComposite in="SourceGraphic" in2="mask" operator="in" />
      </filter>
    </defs></svg>
    <Sequence from={durationInFrames - nightF} durationInFrames={nightF}>
      <AbsoluteFill style={{opacity: io(sr, 1.4, 0.7)}}><CardLead earth={{...face.earth, heat: 0}} span={face.span} /></AbsoluteFill>
      {sweep > 0 && <AbsoluteFill style={{WebkitMaskImage: heatMask, maskImage: heatMask}}>
        <CardLead earth={face.earth} span={face.span} heatR={() => COIN_ENTER.h0 ?? 0.2} />
      </AbsoluteFill>}
    </Sequence>
    {sr > 0.05 && <AbsoluteFill style={{mixBlendMode: 'screen', WebkitMaskImage: coinMask, maskImage: coinMask,
      transform: `translateY(${dy}px) scale(${push}) translate(${(limb.cx - rim.cx) * fit}px, ${(limb.cy - rim.cy) * fit}px) scale(${k})`, transformOrigin: f < 40 ? '960px 540px' : `${rim.cx}px ${rim.cy}px`,
      filter: `sepia(${0.45 * warm}) saturate(${1 + 0.25 * warm})${thr > 0.001 ? ' url(#coinErode)' : ''} brightness(${1 - 0.3 * night}) blur(${(3 * io(sr, 1.6, 0.9)).toFixed(2)}px)`}}>
      <Img src={staticFile(src(Math.max(1, Math.min(SPIN3_FRAMES, f + 1))))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    </AbsoluteFill>}
    {/* P2B's clip on top, fading out: a true cross-dissolve with no change of blend mode (both turn identically for these frames) */}
    {dis < 1 && <AbsoluteFill style={{opacity: 1 - dis, transform: `scale(${k0(f)})`}}>{prev}</AbsoluteFill>}
    {fl > 0 && <div style={{position: 'absolute', left: px - fr * 1.6, top: py - fr * 0.28, width: fr * 3.2, height: fr * 0.56, borderRadius: '50%',
      transform: `rotate(${SUN_A}deg)`, mixBlendMode: 'screen', opacity: fl,
      background: 'radial-gradient(closest-side, rgba(255,246,228,1) 0%, rgba(255,228,184,1) 12%, rgba(242,170,90,0.92) 24%, rgba(209,92,41,0.6) 46%, rgba(208,58,31,0.2) 74%, rgba(208,58,31,0) 100%)'}} />}
  </AbsoluteFill>;
};
