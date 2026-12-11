// N25 (169.5 -> 171.48) "The rest of the list is long." A ledger of recognised dual-use concerns that the SCRIPT never names,
// buzzing on faster than any one can be read in full: the point is the length, not any single line. Each is a real, sourced
// concern (docs/dual_use_list.md). The three the narration DOES go on to name (drone autonomy, undersea sensing, tailored
// persuasion/deepfakes) are deliberately left off this list. Items snap in column by column, flicker, and the list keeps
// scrolling past the frame edge on the cut, so it reads as "long".
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, MIST, WHITE, hash, snap, u01} from './kit';

// not named in the script; each a documented dual-use risk (sources: docs/dual_use_list.md)
const ITEMS = [
  'autonomous cyber-offence', 'gene synthesis screening evasion', 'benchtop DNA printers',
  'protein design of toxins', 'AI-designed chemical agents', 'pathogen enhancement',
  'deepfake-call fraud', 'face recognition at scale', 'critical-infrastructure control',
  'financial-market manipulation', 'automated disinformation', 'nuclear command advice',
  'hypersonic guidance', 'satellite target recognition', 'bio-design lab automation',
  'self-replicating malware', 'power-grid intrusion', 'autonomous target selection',
  'synthetic-identity networks', 'large-scale social engineering', 'drug-synthesis route search',
  'radiological source location', 'supply-chain poisoning', 'zero-day discovery at scale',
];
const T0 = 169.5;
export const DualUseList: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS, s = t - T0;
  const cols = 3, rows = Math.ceil(ITEMS.length / cols), colW = 580, x0 = 150, y0 = 150, lh = 44;
  const scroll = Math.max(0, s - 0.9) * 150;    // the list keeps moving upward: it runs past the frame
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: x0, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>dual-use · the rest of the list</div>
    {ITEMS.map((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const on = T0 + col * 0.12 + row * 0.055;
      const k = snap(u01(t, on, on + 0.12));
      if (k <= 0) return null;
      const flick = hash(i, Math.floor(t * 18)) < 0.1 ? 0.3 : 1;      // buzz
      const y = y0 + row * lh - scroll;
      if (y < 110 || y > H - 80) return null;
      return <div key={i} style={{position: 'absolute', left: x0 + col * colW, top: y, fontFamily: F_MACHINE, fontSize: 25,
        color: i % 7 === 3 ? INKS[1] : WHITE, opacity: k * flick, whiteSpace: 'nowrap'}}>· {it}</div>;
    })}
    <div style={{position: 'absolute', left: x0, top: H - 200, fontFamily: F_MACHINE, fontSize: 24, color: MIST, opacity: u01(t, 170.3, 170.7)}}>… and more</div>
    <Caption tr top={40} t="Illustrative list of recognised dual-use concerns (not an exhaustive or ranked set) · sources: NTI, DHS, IMF, academic and government reports" />
  </AbsoluteFill>;
};
