// P1-001 + P1-002 as ONE shot (9 Dec): the Wells passage over the dawn limb, then the same camera drifts round to the
// night side's city lights as the narration begins. The type never moves: the rest of the passage fades out in place,
// the first line stays exactly where it was, the attribution sits small above the quote.
// Reading: 61 words + attribution ~ 15.6 s at 250 wpm. We hold the full passage 7 s (about the first sentence and the
// shape of the rest), fade the rest over 1 s, and keep the first line until the cut (the narration steps on it by ~1.5 s).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/inter-tight/300.css';
import '@fontsource/inter-tight/400.css';
import {Earth} from '../earth/Earth';
import {easeInOut, FPS} from '../lib/theme';

const KEEP = 'All this world is heavy with the promise of greater things';
const REST = ', and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts and hidden in our loins, shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.';
const F = '"Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export const WellsEarth: React.FC<{full?: number; fade?: number; moveFrom?: number}> = ({full = 7.0, fade = 1.0, moveFrom = 6.0}) => {
  const f = useCurrentFrame(), s = f / FPS, {durationInFrames} = useVideoConfig(), dur = durationInFrames / FPS;
  const inA = interpolate(s, [0.2, 1.0], [0, 1], clamp);
  const restA = interpolate(s, [full, full + fade], [1, 0], clamp);
  const lineA = interpolate(s, [dur - 0.5, dur], [1, 0], clamp) * inA;
  // the camera: the dawn limb (Wells) -> the night side over the Mediterranean (the old P1-002), one continuous move
  const u = easeInOut(Math.min(1, Math.max(0, (s - moveFrom) / Math.max(0.1, dur - moveFrom))));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Earth lat={lerp(0, 28, u)} lon={lerp(0, 22, u)} alt={lerp(0.6, 0.32, u)} pitch={lerp(53, 56, u)} heading={lerp(90, 10, u)}
        decl={lerp(0, -20, u)} sunLon={lerp(146, 150, u)} dLon={0.6} dSun={0} grade={lerp(0, 0.15, u)} dawn={1.4} lights={1} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: 1240, transform: 'translateY(-70px)'}}>
          <p style={{fontFamily: F, fontWeight: 400, fontSize: 26, letterSpacing: '0.04em', color: '#B9B2A8', margin: '0 0 22px 0', opacity: lineA}}>H. G. Wells, 1902</p>
          <p style={{fontFamily: F, fontWeight: 300, fontSize: 40, lineHeight: 1.42, letterSpacing: '-0.005em', color: '#ECE7E0', margin: 0, opacity: lineA}}>
            <span>{KEEP}</span><span style={{opacity: restA}}>{REST}</span>
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
