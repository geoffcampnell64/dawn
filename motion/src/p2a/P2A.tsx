// P2A · Part Two, L37-L46 (Part timeline 0 -> 203.963 s; L47 starts at 203.963 and belongs to motion/src/p2b).
// Frame 0 = Part Two time 0. Cut points come from vo/P2/lines.json + words.json (Part time, seconds). The voice is muxed
// in afterwards with ffmpeg at the lines.json starts, so this composition is picture only.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS} from '../lib/theme';
import {SHOTS} from './shots';

export const P2A_END = 203.963;
export const P2A_FRAMES = Math.round(P2A_END * FPS);

export const P2A: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((sh, i) => {
    const from = Math.round(sh.a * FPS), to = Math.round(sh.b * FPS), C = sh.C;
    return <Sequence key={i} from={from} durationInFrames={to - from} name={sh.id}><C at={sh.a} dur={sh.b - sh.a} /></Sequence>;
  })}
</AbsoluteFill>;
