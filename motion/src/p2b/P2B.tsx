// P2B · Part Two, L47-L61 (Part time 203.963 s -> end). One row per shot; a/b in span seconds (Part time - 203.963),
// cut on the recorded words (vo/P2/words.json). Hard cuts; the Part ends on the coin and dips to black.
// The voice is muxed in afterwards with ffmpeg (renders/P2/P2B_v01.mp4); Audio tags here are for preview in the Studio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {F_MACHINE, FPS} from '../lib/theme';
import {SHOTS} from './shots';
import {P2B_AT} from './kit';
import lines from '../../../vo/P2/lines.json';

const L61 = lines.lines.find((l) => l.line === 'L61')!;
export const P2B_END = L61.start + L61.dur - P2B_AT + 2.0;     // L61 ends at 548.552 Part time (12 Dec paced; span 318.925; was 525.258 / 303.375); ~2 s tail on the coin, then black
export const P2B_FRAMES = Math.round(P2B_END * FPS);

export const P2B: React.FC<{voice?: boolean}> = ({voice = false}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((s) => { const from = Math.round(s.a * FPS), d = Math.round(s.b * FPS) - from;
    return <Sequence key={s.id} from={from} durationInFrames={d} name={s.id}><s.C /></Sequence>; })}
  {voice && lines.lines.filter((l) => l.start >= P2B_AT - 0.01).map((l) => <Sequence key={l.line} from={Math.round((l.start - P2B_AT) * FPS)}><Audio src={staticFile(`vo/P2/${l.file}`)} /></Sequence>)}
</AbsoluteFill>;

export const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;
