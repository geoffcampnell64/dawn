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

// QA phase 0 (16 Dec): monotone cubic (Fritsch-Carlson / PCHIP) through the same word anchors instead of straight segments. The
// segments' speeds differ (P2-008: 0.71, 1.25, 0.88, 0.94, 0.80, 1.05 ...), so a move spanning an anchor changed speed in one frame:
// the N19 pull-back went 33.3 > 33.8 > 31.1 > 32.0 and 24.0 > 22.4 > 25.7 > 21.8 px/frame at the anchors on "never" and "be". The
// curve still passes through every anchor (every word lands where it did) and its speed is continuous.
const warp = (w: [number, number][], t: number) => {
  let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++;
  const [a0, b0] = w[i], [a1, b1] = w[i + 1], h = a1 - a0, u = Math.max(0, Math.min(1, (t - a0) / h));
  const d = (k: number) => (w[k + 1][1] - w[k][1]) / (w[k + 1][0] - w[k][0]);
  const m = (k: number) => {                                                  // PCHIP tangent at anchor k
    if (k === 0) return d(0); if (k === w.length - 1) return d(k - 1);
    const d0 = d(k - 1), d1 = d(k); if (d0 * d1 <= 0) return 0;
    const h0 = w[k][0] - w[k - 1][0], h1 = w[k + 1][0] - w[k][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / d0 + w2 / d1);
  };
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b0 + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * b1 + (u3 - u2) * h * m(i + 1);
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
