// P6 · Part Six, The Home (L121-L133). Frame 0 = Part Six time 0 (vo/P6/lines.json); the span ends ~2 s after L133.
// One row per shot (shots.tsx), cut on the recorded words (vo/P6/words.json). The voice is muxed in afterwards with ffmpeg
// (render_queue/jobs/60_P6_v01.sh); `voice` adds the lines here for previews in the Studio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/theme';
import {SHOTS} from './shots';
import lines from '../../../vo/P6/lines.json';

const last = lines.lines[lines.lines.length - 1];
export const P6_END = last.start + last.dur + 2.0;
export const P6_FRAMES = Math.round(P6_END * FPS);

export const P6: React.FC<{voice?: boolean}> = ({voice = false}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((s, i) => { const from = Math.round(s.a * FPS), b = i === SHOTS.length - 1 ? P6_FRAMES : Math.round(s.b * FPS);
    return <Sequence key={s.id} from={from} durationInFrames={b - from} name={s.id}><s.C /></Sequence>; })}
  {voice && lines.lines.map((l) => <Sequence key={l.line} from={Math.round(l.start * FPS)}><Audio src={staticFile(`vo/P6/${l.file}`)} /></Sequence>)}
</AbsoluteFill>;
