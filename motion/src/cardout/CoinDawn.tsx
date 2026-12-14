// J2-B v3, "the rim ignites" done as a dawn from orbit (Geoff picked J2-B on 14 Dec: "I think you could do the rim ignites better";
// docs/match_cuts_20261212.md). The last 2.5 s of SECTION-C, ending on the Part Two card's frame 0.
//   s = seconds before the cut
//   2.5        cut on the coin to COIN-DAWN (tools/coin/coin_dawn.py: the same Blender coin, a new light and camera move only). Frame 1
//              continues c12_coin.mp4 exactly (same camera, the turn at C12's 36 deg/s, edge-on still on "took").
//   2.5 -> 0.9 the light sets behind the coin: night falls across its face as it turns its dark side to the lens; the camera pushes in
//              and down until the lit crescent of rim IS the card's limb (Blender frames the rim circle on the card's limb circle,
//              centre 1289, 1880 px, R 1044; the comp only adds the 2 % vertical stretch the 12 deg viewing angle takes off).
//   0.9 -> 0.6 the dark face hands over to the planet's night side (dark to dark), the crescent stays;
//   0.75       the sun breaks over the rim at one point (4 deg right of the crest): a hard bead of light in the cards' palette,
//              no streaks, no rings, gone into the burning limb by the cut;
//   0.65 -> 0.05 from that point the ignition runs both ways along the limb like a terminator (the card's heat rim revealed by an
//              angular wipe), consuming the coin's crescent as it goes;
//   card 0 -> 1.2 the heat blooms inward from the burning limb (CardExit enter = COIN_ENTER), the type comes up as on every card.
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {COIN_ENTER} from './CoinLead';
import {FPS, easeInOut} from '../lib/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// 0 at a, 1 at b; a may be greater than b (times counted down to the cut)
const io = (t: number, a: number, b: number) => a < b ? interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut}) : interpolate(t, [b, a], [1, 0], {...clamp, easing: easeInOut});
const lin = (t: number, a: number, b: number) => a < b ? interpolate(t, [a, b], [0, 1], clamp) : interpolate(t, [b, a], [1, 0], clamp);
const C2 = {cx: 1289, cy: 1885, R: 1070};             // the coin's lit rim at COIN-DAWN frame 60 (fitted on the render; Blender aimed at 1880 / 1044)
const LB = {cx: 1289, cy: 1872, R: 1024};             // the limb itself with the heat only at the rim (heatR 0.2; fitted on the test render)
const SUN_A = 4;                                       // where the sun breaks: degrees clockwise from the crest (kept above the subtitle band)
export const DAWN_FRAMES = 60;                         // COIN-DAWN frames 1..60 = the last 2.5 s

export const CoinDawn: React.FC<{src?: (f: number) => string}> = ({src = (f) => `sectionC/c12_dawn/${String(f).padStart(4, '0')}.png`}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), sr = (durationInFrames - f) / FPS;   // sr: seconds before the cut (2.5 .. 1/24)
  const face = CARD_FACE[2], e = io(f, 0, DAWN_FRAMES - 1);
  // the coin: the dim face drops out (only the crescent's bright pixels survive) as the night side takes over
  const keep = io(sr, 1.15, 0.45);                     // 0 -> 1: face gone (v3b, Geoff 14 Dec "fade a tiny bit smoother": 0.7 s eased, was 0.3 s linear)
  const sweep = io(sr, 0.65, 0.05) * 52;               // half-angle of the burning stretch of limb (deg); 52 covers the visible arc (+-40)
  const wedge = (inside: string, outside: string) => `conic-gradient(from ${SUN_A - sweep - 4}deg at ${LB.cx}px ${LB.cy}px, ${outside} 0deg, ${inside} 4deg, ${inside} ${2 * sweep + 4}deg, ${outside} ${2 * sweep + 8}deg)`;
  const coinMask = sweep > 0 ? wedge('transparent', 'black') : undefined;          // the heat eats the crescent
  const heatMask = wedge('black', 'transparent');
  // the sun breaking: a hard bead on the limb at SUN_A, flattened along the tangent, peaking at 0.6 s and settling into the burning rim
  const a = SUN_A * Math.PI / 180, px = LB.cx + LB.R * Math.sin(a), py = LB.cy - LB.R * Math.cos(a);
  const fl = io(sr, 0.8, 0.58) * (1 - io(sr, 0.5, 0.06)), fr = 24 + 110 * io(sr, 0.8, 0.5);   // gone by the cut (the card has no flare)   // kept above the subtitle band
  const nightF = Math.round(1.2 * FPS);
  // the darkest stretch (light behind, the edge not yet in view): lift the coin so its moonlit relief keeps it in the frame
  const lift = 1 + 5 * io(sr, 1.5, 1.15) * (1 - io(sr, 1.05, 0.6));
  // temporal smoothing amount: 0 outside the turn through the key, 1 across it (Dawn frames 6 -> 12 in, 30 -> 38 out)
  const sm = io(f, 6, 12) * (1 - io(f, 30, 38));
  const wts: [number, number][] = [[0, 1 - 0.6 * sm], [-1, 0.2 * sm], [1, 0.2 * sm], [-2, 0.1 * sm], [2, 0.1 * sm]];   // triangular: the far taps faint, so the fast push reads as motion blur, not ghosts
  let cum = 0; const taps: [number, number][] = wts.filter(([, w]) => w > 1e-4).map(([k, w]) => { cum += w; return [k, w / cum]; });   // stacked normal-blend layers = weighted average   // after the face has left the key (earlier, it blew out)
  return <AbsoluteFill style={{background: '#000'}}>
    {/* the planet: night side, then the burning limb revealed from the sunrise point */}
    <Sequence from={durationInFrames - nightF} durationInFrames={nightF}>
      <AbsoluteFill style={{opacity: keep}}><CardLead earth={{...face.earth, heat: 0}} span={face.span} /></AbsoluteFill>
      {sweep > 0 && <AbsoluteFill style={{WebkitMaskImage: heatMask, maskImage: heatMask}}>
        <CardLead earth={face.earth} span={face.span} heatR={() => COIN_ENTER.h0 ?? 0.2} />
      </AbsoluteFill>}
    </Sequence>
    {/* the coin (COIN-DAWN), cool at the cut like C12, its face falling dark; screen-blended once the planet is under it */}
    {sr > 0.05 && <AbsoluteFill style={{mixBlendMode: 'screen',   /* always screen: over black it equals normal, so the planet's arrival has no one-frame switch */ WebkitMaskImage: coinMask, maskImage: coinMask,
      // the rim from Blender lands on the haze-edge circle (C2); carry it onto the limb itself (LB): scale about C2's centre, move the
      // centre onto LB's (the fitted rim is already round: the reeded lip's top makes up the 2 % the 12 deg view takes off)
      transform: `translateY(${(LB.cy - C2.cy) * e}px) scale(${1 + (LB.R / C2.R - 1) * e}, ${1 + (LB.R / C2.R - 1) * e})`, transformOrigin: `${C2.cx}px ${C2.cy}px`,
      filter: `saturate(${0.7 + 0.3 * e}) contrast(${1 + 0.6 * keep}) brightness(${(1 - 0.45 * keep) * lift}) blur(${5 * io(sr, 1.4, 0.7)}px)`}}>   {/* the blur melts the reeded edge's beading into one line of light as it nears the limb */}
      {/* v3b: around the turn through the key (frames ~10-34) the render goes black for 3 frames, flashes off the face for 6, then
          drops dark. A 5-frame temporal average there (weights eased in and out) turns blink + flash into one soft swell. */}
      {taps.map(([k, o]) => <Img key={k} src={staticFile(src(Math.max(1, Math.min(DAWN_FRAMES, f + 1 + k))))}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o}} />)}
      <AbsoluteFill style={{background: 'rgba(60,90,140,1)', mixBlendMode: 'soft-light', opacity: 0.35 * (1 - e)}} />
    </AbsoluteFill>}
    {/* the sun breaks over the rim */}
    {fl > 0 && <div style={{position: 'absolute', left: px - fr * 1.6, top: py - fr * 0.28, width: fr * 3.2, height: fr * 0.56, borderRadius: '50%',
      transform: `rotate(${SUN_A}deg)`, mixBlendMode: 'screen', opacity: fl,
      background: 'radial-gradient(closest-side, rgba(255,246,228,1) 0%, rgba(255,228,184,1) 12%, rgba(242,170,90,0.92) 24%, rgba(209,92,41,0.6) 46%, rgba(208,58,31,0.2) 74%, rgba(208,58,31,0) 100%)'}} />}
  </AbsoluteFill>;
};
