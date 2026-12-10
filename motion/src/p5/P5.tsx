// P5 · Part Five, "The Hands" (L103-L119): Part time 0 to ~2 s after the last word. Frame 0 = Part Five time 0.
// Picture only in renders; the voice is muxed in afterwards with ffmpeg at the lines.json starts (render_queue/jobs/55_P5_v01.sh).
// <P5 voice /> plays the lines for previews in the Studio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS, LINES, P5_END} from './kit';
import {SHOTS} from './shots';

export const P5_FRAMES = Math.round(P5_END * FPS);

export const P5: React.FC<{voice?: boolean}> = ({voice = false}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((s) => { const from = Math.round(s.a * FPS), d = Math.round(s.b * FPS) - from;
    return <Sequence key={s.id} from={from} durationInFrames={d} name={s.id}><s.C at={from / FPS} /></Sequence>; })}
  {voice && LINES.map((l) => <Sequence key={l.line} from={Math.round(l.start * FPS)}><Audio src={staticFile(`vo/P5/${l.file}`)} /></Sequence>)}
</AbsoluteFill>;
