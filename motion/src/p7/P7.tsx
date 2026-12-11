// P7 · the Ending (L135-L147). Frame 0 = Part Seven time 0 (vo/P7/lines.json); the span ends ~2 s after L147.
// One row per shot (shots.tsx), cut on the recorded words (vo/P7/words.json). The voice is muxed in afterwards with ffmpeg
// (render_queue/jobs/65_P7_v01.sh); `voice` adds the lines here for previews in the Studio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/theme';
import {SHOTS} from './shots';
import lines from '../../../vo/P7/lines.json';
import sfx from './data/sfx.json';
import {cue, lineStart} from './kit';

const last = lines.lines[lines.lines.length - 1];
export const P7_END = last.start + last.dur + 2.0;
export const P7_FRAMES = Math.round(P7_END * FPS);

export const P7: React.FC<{voice?: boolean}> = ({voice = false}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((s, i) => { const from = Math.round(s.a * FPS), b = i === SHOTS.length - 1 ? P7_FRAMES : Math.round(s.b * FPS);
    return <Sequence key={s.id} from={from} durationInFrames={b - from} name={s.id}><s.C /></Sequence>; })}
  {voice && lines.lines.map((l) => <Sequence key={l.line} from={Math.round(l.start * FPS)}><Audio src={staticFile(`vo/P7/${l.file}`)} /></Sequence>)}
  {/* batch 4: real sound under the picture (data/sfx.json); the render job muxes the same entries */}
  {voice && sfx.sfx.map((e) => { const at = (e.word ? cue(e.line, e.word, e.n) : lineStart(e.line)) + e.offset;
    return <Sequence key={e.id} from={Math.round(at * FPS)}><Audio src={staticFile(e.file)} volume={Math.pow(10, e.gain_db / 20)} /></Sequence>; })}
</AbsoluteFill>;
