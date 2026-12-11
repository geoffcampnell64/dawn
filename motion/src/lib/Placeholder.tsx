// A labelled placeholder for a still that is still to come (Geoff, 11 Dec batch 3: every rejected Seedream still is replaced by a
// blank neutral frame with text describing the shot, until his Midjourney V9 still arrives; prompts in docs/midjourney_prompts.md).
// Plain frame, no outlines or hatching (G1); the text sits in the upper middle, clear of the subtitle band (G9).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from './theme';

export const Placeholder: React.FC<{id: string; desc: string; note?: string}> = ({id, desc, note = 'Midjourney V9 still to come · docs/midjourney_prompts.md'}) =>
  <AbsoluteFill style={{background: '#2A2B2D', alignItems: 'center', justifyContent: 'flex-start'}}>
    <div style={{marginTop: 330, width: 1500, textAlign: 'center'}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 400, fontStretch: '110%', fontSize: 46, lineHeight: 1.25, color: '#E9E6E1'}}>PLACEHOLDER · {desc}</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#A9A6A1', marginTop: 22}}>{id} · {note}</div>
    </div>
  </AbsoluteFill>;
