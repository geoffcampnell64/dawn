// P1-001 + P1-002 as ONE shot (9 Dec): the Wells passage over the dawn limb, then the same camera drifts round to the
// night side's city lights as the narration begins. The type never moves: the rest of the passage fades out in place,
// the first line stays exactly where it was, the attribution sits small above the quote.
// Reading: 61 words + attribution ~ 15.6 s at 250 wpm. We hold the full passage 7 s (about the first sentence and the
// shape of the rest), fade the rest over 1 s, and keep the first line until the cut (the narration steps on it by ~1.5 s).
// v09 (Geoff, 10 Dec): the kept line slowly bolds (4.0-6.8 s) BEFORE the rest falls away, then brightens (8.0-9.2 s) so the eye
// settles on it. The bolding is a growing stroke in the text colour, so the line never changes width and nothing reflows.
// The planet: no longer still then a whip. The Earth spins (camera and sun turn together, as the real planet does under a
// fixed sun), its rate easing up from stopped over ~8 s to a constant slow 2.4 deg/s that is still turning at the cut; the
// reframe to the night side rides on top with a softer ease. End framing is unchanged (lon 22, sun 150).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/inter-tight/300.css';
import '@fontsource/inter-tight/400.css';
import {Earth} from '../earth/Earth';
import {FPS} from '../lib/theme';

const KEEP = 'All this world is heavy with the promise of greater things';
const REST = ', and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts … shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.';
const F = '"Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const soft = Easing.bezier(0.42, 0, 0.3, 1);                  // the reframe: a long gentle start, a long settle
// the spin: rate eases up (smoothstep) from 0 at A to W deg/s at A + R, then holds; this is its integral (deg)
const SPIN = {A: 0.3, R: 8.0, W: 2.4};
const spin = (s: number) => {
  const {A, R, W} = SPIN, x = Math.max(0, (s - A) / R);
  return x < 1 ? W * R * (x ** 3 - x ** 4 / 2) : W * (R / 2 + (s - A - R));
};
const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',')})`;

export const WellsEarth: React.FC<{full?: number; fade?: number; moveFrom?: number}> = ({full = 7.0, fade = 1.0, moveFrom = 4.5}) => {
  const f = useCurrentFrame(), s = f / FPS, {durationInFrames} = useVideoConfig(), dur = durationInFrames / FPS;
  const inA = interpolate(s, [0.2, 1.0], [0, 1], clamp);
  const restA = interpolate(s, [full, full + fade], [1, 0], clamp);
  const lineA = interpolate(s, [dur - 0.5, dur], [1, 0], clamp) * inA;
  const bold = soft(interpolate(s, [full - 3.0, full - 0.2], [0, 1], clamp));         // slowly bolds, finished before the rest goes
  const bright = soft(interpolate(s, [full + fade, full + fade + 1.2], [0, 1], clamp)); // then brightens, alone
  const keepC = mix([226, 220, 212], [255, 255, 255], bright);
  // the camera: the dawn limb (Wells) -> the night side over the Mediterranean (the old P1-002), one continuous move
  const u = soft(Math.min(1, Math.max(0, (s - moveFrom) / Math.max(0.1, dur - moveFrom))));
  const sp = spin(s), S = spin(dur);                                                  // the spin is netted out of the reframe
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Earth lat={lerp(0, 28, u)} lon={lerp(0, 22 - S, u) + sp} alt={lerp(0.6, 0.32, u)} pitch={lerp(53, 56, u)} heading={lerp(90, 10, u)}
        decl={lerp(0, -20, u)} sunLon={lerp(146, 150 - S, u) + sp} dLon={0} dSun={0} grade={lerp(0, 0.15, u)} dawn={1.4} lights={1} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: 1240, transform: 'translateY(-70px)'}}>
          <p style={{fontFamily: F, fontWeight: 400, fontSize: 26, letterSpacing: '0.04em', color: '#B9B2A8', margin: '0 0 22px 0', opacity: lineA}}>H. G. Wells, 1902</p>
          <p style={{fontFamily: F, fontWeight: 300, fontSize: 40, lineHeight: 1.42, letterSpacing: '-0.005em', color: 'rgb(226,220,212)', margin: 0, opacity: lineA}}>
            <span style={{color: keepC, WebkitTextStroke: `${1.7 * bold}px ${keepC}`,
              textShadow: bright > 0 ? `0 0 ${22 * bright}px rgba(255,246,232,${0.28 * bright})` : undefined}}>{KEEP}</span>
            <span style={{opacity: restA}}>{REST}</span>
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
