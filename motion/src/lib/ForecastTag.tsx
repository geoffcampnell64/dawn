// The film's second claim mark (sectionB/SimRuns key, review_dataviz_20261212 §3.4): "↦ EXPERT FORECAST" for dated science,
// medicine and space claims that come from experts, not from the film's simulation. Same metrics and place as SimTag.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE} from './theme';

export const ForecastTag: React.FC<{at?: number; light?: boolean; label?: string; top?: number}> = ({at = 0, light = false, label = 'EXPERT FORECAST', top = 50}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = interpolate(frame, [at * fps, at * fps + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  const col = light ? 'rgba(58,63,72,1)' : 'rgba(230,225,216,0.85)';
  return (
    <div style={{position: 'absolute', right: 64, top, display: 'flex', alignItems: 'center', gap: 10, opacity: o, pointerEvents: 'none'}}>
      <svg width={23} height={12}><line x1={1} y1={2} x2={1} y2={10} stroke={col} strokeWidth={2} /><line x1={1} y1={6} x2={20} y2={6} stroke={col} strokeWidth={2} /><path d="M15 2 L21 6 L15 10" fill="none" stroke={col} strokeWidth={2} /></svg>
      <span style={{fontFamily: F_MACHINE, fontSize: 20, letterSpacing: '0.18em', color: col, lineHeight: 1}}>{label}</span>
    </div>
  );
};
