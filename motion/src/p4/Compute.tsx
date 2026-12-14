// P4 computing shot (illustrative, drawn in code; the caption says so). The chip cut-away and the light (L99) are in Chip.tsx.
//  Reversible (L99 "Further out, after 2040, is the reversible computer, a chip whose calculations can run backwards to
//    recover the energy today's chips throw away as heat."), Review 6 in the heat-map style: today's chip, its logic gates as
//    nodes radiating heat as every erased bit leaves as warmth (the field glows ember round each gate and along the wires);
//    below, the reversible chip computes forward and then backwards: its gates stay dark and cool, and the energy they borrowed
//    (cool) runs back along the line.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {H, SRC_Y, STEEL, W, cue, drawHeat, fade, hash, lerp, smooth, u01, useT} from './kit';

const COOL = '#3FA7C9', COOL_G = '#A6CFDD';
export const REV_CUE = {further: cue('L99', 'Further'), reversible: cue('L99', 'reversible'), chip: cue('L99', 'chip'), run: cue('L99', 'run'), backwards: cue('L99', 'backwards'),
  recover: cue('L99', 'recover'), heat: cue('L99', 'heat.')};
const N = 10, yA = 420, yB = 760, l = 240, r = W - 240, gw = (r - l) / N, gx = (g: number) => l + (g + 0.5) * gw;
export const Reversible: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), C = REV_CUE;
  const rev = smooth(u01(s, C.reversible - 0.3, C.reversible + 0.5));
  const fw = u01(s, C.chip - 0.2, C.run), bw = u01(s, C.backwards - 0.1, C.recover + 0.6), pos = fw - bw;      // the reversible computation's position
  const tF = s * 1.3;
  // each ordinary gate heats as bits pass and are erased; heat builds over the shot (it never comes back)
  const gateHeat = (g: number) => Math.min(1, 0.35 + 0.45 * u01(s, C.further, C.heat) + 0.2 * Math.max(0, Math.sin(tF * 2.3 + g * 1.7)));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    drawHeat(ctx, (x, y) => {
      let v = 0.06 + 0.03 * hash(Math.floor(x / 40), Math.floor(y / 40));
      // today's chip: every gate a node radiating heat, and the wire warm between them
      for (let g = 0; g < N; g++) { const dx = x - gx(g), dy = y - yA, h = gateHeat(g); v += 0.62 * h * Math.exp(-(dx * dx + dy * dy) / (2 * 62 * 62)); }
      v += 0.22 * Math.exp(-((y - yA) ** 2) / (2 * 26 * 26)) * (x > l - 40 && x < r + 40 ? 1 : 0);
      // the reversible chip: nearly nothing (a faint trace where the computation is)
      if (rev > 0) { const px = lerp(l - 40, r + 40, Math.max(0, Math.min(1, pos))), dx = x - px, dy = y - yB; v += 0.12 * rev * Math.exp(-(dx * dx + dy * dy) / (2 * 50 * 50)); }
      return Math.min(0.97, v);
    }, 10, 8);
    // the reversible chip reads cool: a faint blue cast round its gates (no heat to show)
    if (rev > 0) { ctx.globalCompositeOperation = 'lighter';
      for (let g = 0; g < N; g++) { const x = gx(g), gr = ctx.createRadialGradient(x, yB, 0, x, yB, 70); gr.addColorStop(0, `rgba(63,167,201,${0.32 * 0.6 * rev})`);   /* visual tells B3: additive glow -40 % */ gr.addColorStop(1, 'rgba(63,167,201,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 70, yB - 70, 140, 140); }
      ctx.globalCompositeOperation = 'source-over'; }
  }, [f]); // eslint-disable-line
  const els: React.ReactNode[] = [];
  for (let g = 0; g < N; g++) {
    els.push(<rect key={'a' + g} x={gx(g) - 22} y={yA - 22} width={44} height={44} fill="none" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={1.5} />);
    els.push(<rect key={'b' + g} x={gx(g) - 22} y={yB - 22} width={44} height={44} fill="none" stroke={COOL_G} strokeOpacity={0.3 + 0.6 * rev} strokeWidth={1.5} />);
  }
  els.push(<line key="la" x1={l - 40} x2={r + 40} y1={yA} y2={yA} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1} />);
  els.push(<line key="lb" x1={l - 40} x2={r + 40} y1={yB} y2={yB} stroke={COOL_G} strokeOpacity={0.5 * rev} strokeWidth={1} />);
  for (let b = 0; b < 6; b++) { const u = ((tF * 0.35 + b / 6) % 1); els.push(<rect key={'ba' + b} x={lerp(l - 40, r + 40, u) - 6} y={yA - 6} width={12} height={12} fill="#FFFFFF" />); }
  if (rev > 0) for (let b = 0; b < 6; b++) { const u = Math.max(0, Math.min(1, pos * 1.2 - b * 0.04));
    els.push(<rect key={'bb' + b} x={lerp(l - 40, r + 40, u) - 6} y={yB - 6 + (b - 2.5) * 14} width={12} height={12} fill={COOL_G} opacity={rev} />); }
  // the energy the reversible gates borrow: held above them while computing, handed back on the way back
  if (rev > 0) for (let g = 0; g < N; g++) { const borrowed = pos > (gx(g) - l) / (r - l) ? 1 : 0;
    els.push(<rect key={'e' + g} x={gx(g) - 5} y={yB - 66 - 30 * borrowed} width={10} height={10 + 30 * borrowed} fill={COOL} opacity={rev * (0.25 + 0.75 * borrowed)} />); }
  const back = s >= C.backwards - 0.1;
  return <AbsoluteFill style={{background: '#080707'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      {els}
      <Tag x={l - 40} y={yA - 120} t="today's chips: every erased bit leaves as heat" size={30} />
      <g opacity={rev}><Tag x={l - 40} y={yB - 130} t={back ? 'run backwards: the energy comes back' : 'a reversible chip: computes without erasing'} size={30} c={back ? COOL_G : K.white} /></g>
      <g opacity={fade(s, C.recover, C.recover + 0.5)}><Tag x={r + 40} y={yB + 90} t="cool: heat avoided, energy recovered" size={22} anchor="end" c={K.mist} mono /></g>
    </Svg>
    <Title t="The reversible computer" sub="after 2040 · speculative · illustrative · heat shown as a thermal image" />
    <Svg><Tag x={110} y={SRC_Y} t="Landauer's limit: erasing a bit costs at least kT·ln2 of heat; reversible logic avoids erasure (Landauer 1961; Bennett 1973) · drawing illustrative" size={17} c={K.mist} mono /></Svg>
  </AbsoluteFill>;
};
export {STEEL};
