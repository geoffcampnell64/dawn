// B6 (L23 "...a country of geniuses in a data centre"): the approved corridor still (P1-A14_datacentre_v1), haze graded
// out (tools/edit/sectionB_dehaze.py: no fog indoors), slow 2.5D push toward the vanishing point; the rack LEDs blink in
// code (positions detected from the still: leds.json). The push carries on into B7, where the LEDs become minds.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {H, W} from '../lib/theme';
import leds from './leds.json';
import {Caption, cue, hash, useCanvas, useT} from './kit';

export const VP = {x: 1276 / 2560, y: 695 / 1440};                 // the aisle's vanishing point (the far lamp)
export const corridorScale = (u: number) => 1.0 + 0.085 * u;       // u = seconds since the shot began; ~0.85% per second

export const Corridor: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - t0, sc = corridorScale(u);
  const cSrc = cue('L23', 'Dario');
  const canvas = useCanvas((ctx) => {
    // LEDs: most steady, some blink (on/off in whole frames, like status lights), a few flicker fast
    (leds as number[][]).forEach(([x, y, r], i) => {
      const kind = hash(i, 1);
      if (kind < 0.55) return;                                       // steady: the still already shows them
      const rate = kind < 0.85 ? 1.3 + hash(i, 2) * 2 : 7 + hash(i, 3) * 6;
      const on = hash(i, Math.floor(T * rate + hash(i, 4) * 10)) < 0.5;
      const X = W / 2 + (x * W - W / 2) * 1, Y = H / 2 + (y * H - H / 2) * 1;
      ctx.fillStyle = on ? 'rgba(235,244,255,0.95)' : 'rgba(0,0,0,0.85)';
      const s = Math.max(1.6, r * 0.75 * (W / 2560));
      ctx.fillRect(X - s / 2, Y - s / 2, s, s);
    });
  }, [Math.floor(T * 24)]);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${sc})`, transformOrigin: `${VP.x * 100}% ${VP.y * 100}%`}}>
      <Img src={staticFile('sectionB/b06_corridor.jpg')} style={{width: W, height: H}} />
      {canvas}
    </AbsoluteFill>
    <Caption t={T >= cSrc ? '“a country of geniuses in a datacenter” · Dario Amodei, Machines of Loving Grace, 2024' : ''} since={T - cSrc} plate />
  </AbsoluteFill>;
};
