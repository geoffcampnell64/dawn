// THE END (Geoff, 14 Dec): the film's last image. COIN-LAND (tools/coin/coin_land.py v2: the one coin model, a new move) lands,
// bounces, rises onto its edge and spins with a lean that keeps changing side; Haldane's line comes up beside it and is read over the
// spin; at CUT (12.4 s, the render's CUT_S) everything cuts to black before the coin decides which way to fall. 2 s of black, end.
// Order in the film (tools/edit/assemble_film_v3.sh): ... P7 -> COIN-END (this) -> end. It replaces the HALDANE card section and the
// assembly's 2.5 s fade-out.
//   0.0  the coin drops into frame (the coin that fell out of P7-028's frame), 1.0 first strike, 1.42 a smaller hop, 1.66 up and spinning
//   5.4 -> 6.4  the quote fades in (left column, the coin kept clear on the right third); 6.6 -> 7.4 the citation
//   12.4  hard cut to black (the quote is on screen 7.0 s, fully legible ~6 s: 17 words); 12.4 -> 14.4 black
// Layout: the plate slides 330 px right so the coin spins in the right third (x ~1330); its left 520 px fade to black (the floor's
// light falls away under the type). Grade: P7-028's dawn, a warm overlay from screen right (light from the future), true blacks.
// Sound (mixed in the render job): sfx/coin_ping_v1.mp3 at 1.00 s (0 dB) and 1.42 s (-8 dB); then silence to the cut.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F_ARCHIVE, F_MACHINE, FPS, ease} from '../lib/theme';

export const CUT = 12.4, BLACK = 2.0;
export const COIN_END_FRAMES = Math.round((CUT + BLACK) * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {...clamp, easing: ease});
const Q_IN = 5.4, CITE_IN = 6.6, SHIFT = 330;

/** src 'video': public/p7/coin_land.mp4 (the 1080p render, encoded); 'test': the low-res test frames (every 4th, held) */
export const CoinLandEnd: React.FC<{src?: 'video' | 'test'}> = ({src = 'video'}) => {
  const f = useCurrentFrame(), s = f / FPS;
  if (s >= CUT) return <AbsoluteFill style={{background: '#000'}} />;
  const push = 1 + 0.035 * s / CUT;                                                  // a slow push toward the coin
  const plate = src === 'video'
    ? <OffthreadVideo src={staticFile('p7/coin_land.mp4')} muted style={{width: '100%', height: '100%'}} />
    : <Img src={staticFile(`coin_land_test/${String(1 + 4 * Math.floor(f / 4)).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%'}} />;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${SHIFT}px) scale(${push})`, transformOrigin: '52% 52%',
      WebkitMaskImage: 'linear-gradient(90deg, transparent 0px, black 520px)', maskImage: 'linear-gradient(90deg, transparent 0px, black 520px)'}}>
      {plate}
    </AbsoluteFill>
    {/* P7-028's dawn: warm light from screen right, only on what is lit */}
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(255,150,70,0.8) 0%, rgba(255,150,70,0.2) 50%, rgba(255,150,70,0) 75%)', mixBlendMode: 'overlay', opacity: 0.5}} />
    {/* Haldane, read over the spin */}
    <div style={{position: 'absolute', left: 150, top: 330, width: 780, fontFamily: F_ARCHIVE, fontStyle: 'italic', fontWeight: 300, fontSize: 60,
      lineHeight: 1.3, color: C.paper, opacity: fade(s, Q_IN, Q_IN + 1.0), letterSpacing: '-0.005em', fontVariationSettings: '"opsz" 72',
      textShadow: '0 0 18px rgba(0,0,0,0.9)'}}>
      <span style={{marginLeft: '-0.42em', opacity: 0.6}}>“</span>I have no doubt that in reality the future will be vastly more surprising than anything I can imagine.<span style={{opacity: 0.6}}>”</span>
    </div>
    <div style={{position: 'absolute', left: 150, top: 740, fontFamily: F_MACHINE, fontSize: 28, color: C.steel_light, letterSpacing: '0.02em',
      opacity: fade(s, CITE_IN, CITE_IN + 0.8)}}>J. B. S. Haldane · Possible Worlds · 1927</div>
  </AbsoluteFill>;
};
