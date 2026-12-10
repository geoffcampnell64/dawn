// P4 computing shot (illustrative, drawn in code; the caption says so). The chip cut-away and the light (L99) moved to Chip.tsx.
//  Reversible (L99 "Further out, after 2040, is the reversible computer ..."): an ordinary chip erases bits and sheds heat
//    (ember); the reversible one runs its calculation forward, then backwards, and the energy comes back.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {EMB, H, STEEL, STEEL_D, W, fade, hash, lerp, smooth, snap, useT} from './kit';

const COOL = '#3FA7C9', COPPER = '#C07A45', LIGHT = '#F4F4F0';
const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;

// ---------------- reversible computing ----------------
export const Reversible: React.FC = () => {
  const s = useT();
  const rev = smooth((s - 223.44) / 0.8);                                // the second half of the frame: the reversible chip
  const back = s >= 225.54;                                              // "run backwards"
  const N = 10, y0 = 420, y1 = 760, l = 240, r = W - 240, gw = (r - l) / N;
  const els: React.ReactNode[] = [];
  // top row: an ordinary chip. Bits run left to right; at each gate a bit is erased and leaves as heat
  const tF = (s - 219.88) * 1.3;
  for (let g = 0; g < N; g++) {
    const x = l + (g + 0.5) * gw;
    els.push(<rect key={'a' + g} x={x - 26} y={y0 - 26} width={52} height={52} fill="none" stroke={STEEL} strokeWidth={1.5} />);
    els.push(<rect key={'b' + g} x={x - 26} y={y1 - 26} width={52} height={52} fill="none" stroke={STEEL} strokeWidth={1.5} opacity={0.3 + 0.7 * rev} />);
    // heat from the ordinary gate: a stream of ember motes rising
    for (let m = 0; m < 4; m++) {
      const u = ((tF + hash(g, m)) % 1 + 1) % 1;
      if (s < 220.08) continue;
      els.push(<circle key={`h${g}_${m}`} cx={x + (hash(g * 3, m) - 0.5) * 30} cy={y0 - 40 - u * 120} r={4} fill={EMB.ember} opacity={(1 - u) * 0.9} />);
    }
  }
  els.push(<line key="la" x1={l - 40} x2={r + 40} y1={y0} y2={y0} stroke={STEEL_D} strokeWidth={1} />);
  els.push(<line key="lb" x1={l - 40} x2={r + 40} y1={y1} y2={y1} stroke={STEEL_D} strokeWidth={1} opacity={rev} />);
  // bits on the ordinary chip
  for (let b = 0; b < 6; b++) { const u = ((tF * 0.35 + b / 6) % 1); els.push(<rect key={'ba' + b} x={lerp(l - 40, r + 40, u) - 6} y={y0 - 6} width={12} height={12} fill={INKS[1 + (b % 6)]} />); }
  // reversible chip: a computation runs forward (222.38-224.18), then backwards (224.18-226.38); energy (cool) is handed back
  const fw = Math.max(0, Math.min(1, (s - 223.74) / 1.8)), bw = back ? Math.max(0, Math.min(1, (s - 225.54) / 2.3)) : 0, pos = fw - bw;
  if (rev > 0) for (let b = 0; b < 6; b++) {
    const u = Math.max(0, Math.min(1, pos * 1.2 - b * 0.04));
    els.push(<rect key={'bb' + b} x={lerp(l - 40, r + 40, u) - 6} y={y1 - 6 + (b - 2.5) * 16} width={12} height={12} fill={INKS[1 + (b % 6)]} opacity={rev} />);
  }
  // the energy the gates borrowed: held above the gates while computing, returned on the way back
  if (rev > 0) for (let g = 0; g < N; g++) {
    const x = l + (g + 0.5) * gw, gx = (x - l) / (r - l), borrowed = pos > gx ? 1 : 0;
    els.push(<rect key={'e' + g} x={x - 5} y={y1 - 70 - 30 * borrowed} width={10} height={10 + 30 * borrowed} fill={COOL} opacity={rev * (0.25 + 0.75 * borrowed)} />);
  }
  const recov = fade(s, 226.45, 227.04);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    {els}
    <Tag x={l - 40} y={y0 - 190} t="today's chips: every erased bit leaves as heat" size={30} />
    <g opacity={rev}><Tag x={l - 40} y={y1 - 130} t={back ? 'run backwards: the energy comes back' : 'a reversible chip: computes without erasing'} size={30} c={back ? COOL : K.white} /></g>
    <g opacity={recov}><Tag x={r + 40} y={y1 + 110} t="heat avoided, energy recovered" size={24} anchor="end" c={K.mist} mono /></g>
  </Svg>
    <Title t="The reversible computer" sub="after 2040 · speculative · illustrative" />
    <Svg><Src t="Landauer's limit: erasing a bit costs at least kT·ln2 of heat; reversible logic avoids erasure (Landauer 1961; Bennett 1973) · drawing illustrative" /></Svg>
  </AbsoluteFill>;
};
