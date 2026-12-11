// N25 "The rest of the list is long." A ledger of recognised dual-use concerns that the SCRIPT never names; the point is
// the length, and (batch 4) each line can be read. Each is a real, sourced
// concern (docs/dual_use_list.md). The three the narration DOES go on to name (drone autonomy, undersea sensing, tailored
// persuasion/deepfakes) are deliberately left off this list.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS} from '../lib/theme';
import {Caption, MIST, WHITE, smooth, snap, u01} from './kit';

// not named in the script; each a documented dual-use risk (sources: docs/dual_use_list.md). Batch 4: fewer, larger, held still
// so they can be read: the shot now borrows the end of the previous sentence ("…for attackers") and the pause after "long."
// (shots.tsx: in on 'fast for attackers', out on 'Drone'); two columns at 30 px, no flicker, no scroll; a fading tail says
// the list goes on.
const ITEMS = [
  'autonomous cyber-offence', 'AI-designed chemical agents', 'gene synthesis screening evasion', 'benchtop DNA printers',
  'critical-infrastructure control', 'power-grid intrusion', 'nuclear command advice', 'satellite target recognition',
  'face recognition at scale', 'financial-market manipulation', 'synthetic-identity networks', 'supply-chain poisoning',
  'radiological source location', 'hypersonic guidance',
];
const TAIL = ['large-scale social engineering', 'drug-synthesis route search', 'bio-design lab automation', 'self-replicating malware'];
export const DualUseList: React.FC<{at: number; dur: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS, s = t - at;
  const rows = Math.ceil(ITEMS.length / 2), colW = 820, x0 = 150, y0 = 190, lh = 56;
  const head = smooth(u01(s, 0.05, 0.4));
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_MACHINE, fontSize: 26, color: MIST, opacity: head}}>dual use · the rest of the list</div>
    {ITEMS.map((it, i) => {
      const col = Math.floor(i / rows), row = i % rows, on = 0.25 + i * 0.065, k = snap(u01(s, on, on + 0.2));
      if (k <= 0) return null;
      return <div key={i} style={{position: 'absolute', left: x0 + col * colW, top: y0 + row * lh, fontFamily: F_MACHINE, fontSize: 30,
        color: WHITE, opacity: k, transform: `translateY(${(1 - k) * 10}px)`, whiteSpace: 'nowrap'}}>· {it}</div>;
    })}
    {TAIL.map((it, i) => {
      const col = i % 2, row = rows + Math.floor(i / 2), on = 1.25 + i * 0.06, k = snap(u01(s, on, on + 0.2));
      return k > 0 && <div key={'t' + i} style={{position: 'absolute', left: x0 + col * colW, top: y0 + row * lh, fontFamily: F_MACHINE, fontSize: 30,
        color: WHITE, opacity: k * (row === rows ? 0.38 : 0.16), whiteSpace: 'nowrap'}}>· {it}</div>;
    })}
    <div style={{position: 'absolute', left: x0, top: y0 + (rows + 2) * lh + 6, fontFamily: F_MACHINE, fontSize: 26, color: MIST, opacity: smooth(u01(s, 1.6, 2.0))}}>… and more</div>
    <Caption tr top={64} maxW={720} t="Illustrative list of recognised dual-use concerns (not an exhaustive or ranked set) · sources: NTI, DHS, IMF, academic and government reports" />
  </AbsoluteFill>;
};
