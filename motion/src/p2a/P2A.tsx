// P2A · Part Two, L37-L46 (Part timeline 0 -> the L47 start in vo/P2/lines.json; L47 on belongs to motion/src/p2b).
// Frame 0 = Part Two time 0. Cut points come from vo/P2/lines.json + words.json (Part time, seconds). The voice is muxed
// in afterwards with ffmpeg at the lines.json starts, so this composition is picture only.
// 11 Dec: shots cut on an earlier take are re-landed with a time warp (shots.tsx `w`: word anchors, new -> old Part time):
// the shot is rendered at the old time through <Freeze> (fractional frames; the shots compute t = at + frame / FPS).
import React from 'react';
import {AbsoluteFill, Freeze, Sequence, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/theme';
import {SHOTS, Shot} from './shots';
import lines from '../../../vo/P2/lines.json';

export const P2A_END = lines.lines.find((l) => l.line === 'L47')!.start;     // 229.627 (12 Dec paced; 221.883 before)
export const P2A_FRAMES = Math.round(P2A_END * FPS);

const warp = (w: [number, number][], t: number) => {
  let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++;
  const [a0, b0] = w[i], [a1, b1] = w[i + 1];
  return b0 + (b1 - b0) * Math.max(0, Math.min(1, (t - a0) / (a1 - a0)));
};
const Warped: React.FC<{sh: Shot}> = ({sh}) => {
  const f = useCurrentFrame(), w = sh.w!, oa = w[0][1], ob = w[w.length - 1][1], C = sh.C;
  const old = warp(w, sh.a + f / FPS);
  return <Freeze frame={Math.min((old - oa) * FPS, (ob - oa) * FPS - 0.001)}><C at={oa} dur={ob - oa} /></Freeze>;
};

export const P2A: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((sh, i) => {
    const from = Math.round(sh.a * FPS), to = Math.round(sh.b * FPS), C = sh.C;
    return <Sequence key={i} from={from} durationInFrames={to - from} name={sh.id}>
      {sh.w ? <Warped sh={sh} /> : <C at={sh.o ?? sh.a} dur={sh.b - sh.a} />}</Sequence>;
  })}
</AbsoluteFill>;
