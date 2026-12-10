// Shared type for the novelty test frames (same voices and sizes as the Part kits: narrator = Archivo wide, machine = Plex Mono).
import React from 'react';
import {F_MACHINE, F_NARRATOR, W} from '../../src/lib/theme';
export {W};
export const WHITE = '#F5E6DE', MIST = '#A8895C', STEEL = '#AFB7C2', STEEL_D = '#7A8498';
export const EMB = {hot: '#E46C26', ember: '#DE531E', red: '#AE2E1F'};
export const HEAT = {hot: '#E8A64A', red: '#C4402F'};
export const COOL = '#3FA7C9', COOL_GLOW = '#8FE3FF';
const sh = '0 2px 10px rgba(0,0,0,0.9)';
export const Head: React.FC<{t: string; sub?: string}> = ({t, sub}) => <div style={{position: 'absolute', left: 110, top: 64}}>
  <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE, textShadow: sh}}>{t}</div>
  {sub && <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#D8CBB8', marginTop: 6, textShadow: sh}}>{sub}</div>}
</div>;
export const Lab: React.FC<{x: number; y: number; t: string; size?: number; c?: string; mono?: boolean; right?: boolean; center?: boolean; w?: number}> = ({x, y, t, size = 34, c = WHITE, mono, right, center, w = 300}) =>
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y, transform: center ? 'translateX(-50%)' : undefined, color: c, whiteSpace: 'nowrap',
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : w, fontStretch: mono ? undefined : '125%', fontSize: size, textShadow: sh, fontVariantNumeric: 'tabular-nums'}}>{t}</div>;
export const Source: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 64, bottom: 40, maxWidth: 1790, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.35,
  color: '#C9C2B6', opacity: 0.9, textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 12px rgba(0,0,0,0.6)'}}>{t}</div>;
