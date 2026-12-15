// The close (L147).
// P7-024 "I made this film because ...": P1-002's night side, same camera (Root P1-002 props); this time the terminator arrives
//   and the dawn sweeps across the lights from the east.
// P7-027a the burst reversed: the chamber irises into the burst's circle and the 23 circles of the opening run backwards, the Sun
//   first and the coin face last, the holds mirrored (shortened to fit the 2.5 s the line allows; no VO pause was recorded).
// P7-028 "None of it is guaranteed, and the coin is still in the air.": the circle opens onto the turning coin, the COIN-TURN master
//   over the NASA limb plate iss061e123823, graded to full dawn, a stretch no other Part uses (render frames 284-335). "It lands well
//   only if enough of us use our voice in time": a digital tilt up with parallax; the coin falls out of the bottom of frame edge-on,
//   mid-turn, never landing, and on "starting with the people closest to us" the film's title lands on the limb where it first appeared
//   (P1-019's setting).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Earth} from '../earth/Earth';
import {NetSphere} from '../abstract/NetSphere';
import {easeInOut, F_NARRATOR} from '../lib/theme';
import {ORDER} from '../open/OpenBurst';
import circles from '../open/burst_circles.json';
import {Caption, FPS, H, W, cue, cueAfter, fade, lerp, smooth, u01, useT} from './kit';

// ---------- P7-024 ----------
export const Dawn: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  return <AbsoluteFill>
    <Earth lat={28} lon={22} alt={0.32} pitch={38} heading={10} decl={-20} sunLon={150} dLon={4} dSun={-58} grade={0} dawn={1.4} lights={1} />
    <Caption credit t="NASA Blue Marble and Black Marble · the dawn line computed for December" o={fade(t, at + 0.4, at + 1.0)} since={t - at - 0.4} />{/* v8 credits (audit K18): bottom-left */}
  </AbsoluteFill>;
};

// ---------- P7-027a ----------
type Circ = {file: string; w: number; h: number; cx: number; cy: number; r: number};
const CIRC = circles as Record<string, Circ>;
const REV = [...ORDER].reverse();                                                     // the Sun ... coin face
export const HOLDS_REV = [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 6];   // mirrored: quick first, the coin held longest
export const IRIS = 12;                                                               // frames for the chamber to close into the circle
export const BURST_REV_FRAMES = IRIS + HOLDS_REV.reduce((a, b) => a + b, 0);
const D0 = 720, D1 = 800;
export const BurstRev: React.FC<{chamber: React.ReactNode}> = ({chamber}) => {
  const f = useCurrentFrame();
  const d = lerp(D1, D0, easeInOut(Math.min(1, f / (BURST_REV_FRAMES - 4))));
  if (f < IRIS) {                                                                       // the iris: the full frame closes to the circle
    const r = lerp(Math.hypot(W, H) / 2, d / 2, easeInOut(f / IRIS));
    return <AbsoluteFill style={{background: '#000'}}><AbsoluteFill style={{clipPath: `circle(${r}px at 50% 50%)`}}>{chamber}</AbsoluteFill></AbsoluteFill>;
  }
  let acc = IRIS, idx = 0;
  for (let i = 0; i < HOLDS_REV.length; i++) { if (f < acc + HOLDS_REV[i]) { idx = i; break; } acc += HOLDS_REV[i]; idx = i; }
  const n = REV[idx], c = CIRC[n];
  if (n === 'netsphere' || !c) return <NetSphere diameter={d} />;
  const k = (d / 2) / c.r;
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile(c.file)} style={{position: 'absolute', width: c.w * k, height: c.h * k, left: W / 2 - c.cx * k, top: H / 2 - c.cy * k}} />
  </AbsoluteFill>;
};

// ---------- P7-028 ----------
const PW = 1920, PH = 1280;                                                           // the plate at frame width (2560 x 1707 source)
export const CoinClose: React.FC<{at: number}> = ({at}) => {
  const t = useT(at), f = useCurrentFrame();
  // the title lands on the line's last phrase: "people closest to us" (v12, take M1; was "making it so"), the first "people" after "lands"
  const lands = cue('L147', 'lands'), making = cueAfter('L147', ['people', 'making'], lands, lands + 4.5);
  const tilt = easeInOut(u01(t, lands, lands + 4.1));     // the camera tilts up; the coin leaves edge-on (render frame ~325) before the clip ends
  const plateY = (H - PH) / 2 + lerp(-330, 0, tilt);                                   // the limb sinks to the title's place
  const coinY = lerp(0, 1150, Math.pow(tilt, 1.15));                                   // the coin is nearer: it leaves faster (parallax)
  const coinK = lerp(1.1, 1.0, smooth(u01(t, at, at + 1.2))) * lerp(1, 0.96, tilt);
  const a = fade(t, making - 0.3, making + 0.8), b = fade(t, making + 0.3, making + 1.8);
  const wide = (wght: number): React.CSSProperties => ({fontFamily: F_NARRATOR, fontWeight: wght, fontStretch: '125%'});
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile('plates/iss061e123823.jpg')} style={{position: 'absolute', left: 0, top: plateY, width: PW, height: PH,
      opacity: fade(t, at, at + 0.5), filter: 'saturate(1.05) brightness(1.02)'}} />
    {f < 144 && <AbsoluteFill style={{transform: `translateY(${coinY}px) scale(${coinK})`, transformOrigin: '50% 50%'}}>
      <OffthreadVideo src={staticFile('p7/coin_dawn.webm')} transparent muted style={{width: W, height: H}} />
    </AbsoluteFill>}
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', ...wide(250), fontSize: 30, letterSpacing: '0.62em', paddingLeft: '0.62em', color: '#C9CDD2', opacity: a}}>THE DAWN OF THE</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 382, textAlign: 'center', ...wide(300), fontSize: 82, letterSpacing: '0.16em', paddingLeft: '0.16em', color: '#F5E6DE', opacity: b}}>SUPERINTELLIGENCE ERA</div>
    {/* 14 Dec notes #14: no credit over the title; the plate is credited in the description (docs/description_credits.md) */}
  </AbsoluteFill>;
};

// the burst then the coin, as one block (the chamber passed in) for previews
export const BurstAndCoin: React.FC<{at: number; chamber: React.ReactNode}> = ({at, chamber}) => <AbsoluteFill>
  <Sequence durationInFrames={BURST_REV_FRAMES}><BurstRev chamber={chamber} /></Sequence>
  <Sequence from={BURST_REV_FRAMES}><CoinClose at={at + BURST_REV_FRAMES / FPS} /></Sequence>
</AbsoluteFill>;
