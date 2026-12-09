// P1-001: the Wells card over the Earth's limb at first light (Rhyme F opens here).
// The full passage is read first; then everything fades except the first line, which holds and settles.
// No quotation marks. Inter Tight Light (the Helvetica-like voice), attribution larger than a caption.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import '@fontsource/inter-tight/300.css';
import '@fontsource/inter-tight/400.css';
import {Earth} from '../earth/Earth';
import {FPS} from '../lib/theme';

const KEEP = 'All this world is heavy with the promise of greater things';
const REST = ', and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts and hidden in our loins, shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.';
const F = '"Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif';

export const Wells: React.FC<{full?: number; fade?: number}> = ({full = 5.2, fade = 1.2}) => {
  const f = useCurrentFrame(); const s = f / FPS;
  const inA = interpolate(s, [0.2, 1.0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const restA = interpolate(s, [full, full + fade], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // after the rest has gone, the kept line eases a little larger and toward centre
  const k = interpolate(s, [full + fade * 0.6, full + fade * 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e = k * k * (3 - 2 * k);
  // width of the kept line, so it can travel to true centre
  const ctx = (globalThis as any).__wc || ((globalThis as any).__wc = document.createElement('canvas').getContext('2d'));
  ctx.font = `300 40px ${F}`; const lw = ctx.measureText(KEEP).width;
  const dx = ((1240 - lw) / 2) * e;
  ctx.font = `400 28px ${F}`; const aw = ctx.measureText('H. G. Wells, 1902').width * 1.03;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Earth lat={0} lon={0} alt={0.6} pitch={53} heading={90} decl={0} sunLon={146} dSun={1.2} dLon={0.6} grade={0} dawn={1.4} lights={1} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: inA}}>
        <div style={{width: 1240, transform: `translate(${dx}px, ${-70 + e * 60}px) scale(${1 + e * 0.12})`, transformOrigin: `${lw / 2}px 0px`}}>
          <p style={{fontFamily: F, fontWeight: 300, fontSize: 40, lineHeight: 1.42, letterSpacing: '-0.005em', color: '#ECE7E0', margin: 0, textAlign: 'left'}}>
            <span style={{display: 'inline'}}>{KEEP}</span><span style={{opacity: restA}}>{REST}</span>
          </p>
          <p style={{fontFamily: F, fontWeight: 400, fontSize: 28, letterSpacing: '0.02em', color: '#B9B2A8', marginTop: 34, opacity: interpolate(s, [0.8, 1.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transform: `translate(${(lw - aw) / 2 * e}px, ${-e * 250}px)`, textAlign: 'left'}}>
            H. G. Wells, 1902
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
