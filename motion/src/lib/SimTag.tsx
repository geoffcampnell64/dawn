// The film's one simulated-claim indicator (docs/viz_audit.md §3; Geoff 11 Dec, G10).
// "– – SIMULATION", top-right, right-aligned at x = 1856, cap top at y = 56; never in the subtitle band.
// Fades in over 8 frames at `at` (seconds, in the caller's timebase) and holds to the cut. No box, no motion.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE} from './theme';

export const SimTag: React.FC<{at?: number; light?: boolean; busy?: boolean; label?: string}> = ({at = 0, light = false, busy = false, label = 'SIMULATION'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = interpolate(frame, [at * fps, at * fps + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  const col = light ? 'rgba(58,63,72,1)' : 'rgba(230,225,216,0.85)';
  return (
    <div style={{position: 'absolute', right: 64, top: 50, display: 'flex', alignItems: 'center', gap: 10, opacity: o, pointerEvents: 'none'}}>
      {busy && <div style={{position: 'absolute', right: -20, top: -30, width: 260, height: 90, background: 'radial-gradient(closest-side, rgba(0,0,0,0.35), rgba(0,0,0,0))'}} />}
      <svg width={23} height={4} style={{position: 'relative'}}><rect x={0} y={0.5} width={9} height={3} fill={col} /><rect x={14} y={0.5} width={9} height={3} fill={col} /></svg>
      <span style={{position: 'relative', fontFamily: F_MACHINE, fontSize: 20, letterSpacing: '0.18em', color: col, lineHeight: 1}}>{label}</span>
    </div>
  );
};
