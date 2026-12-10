// Part Four, "The Engine" (L89-L101): one component for the whole Part. Frame 0 = Part Four time 0 (vo/P4/lines.json);
// every shot time below is a Part-time second, landing on the recorded words (vo/P4/words.json).
// Picture only: the voice is muxed in afterwards at its lines.json starts (render_queue/jobs/50_P4_v01.sh).
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS, ShotStart} from './kit';
import {SHOTS, P4_END} from './shots';

export const P4_FRAMES = Math.round(P4_END * FPS);
export const P4: React.FC<{only?: number}> = ({only}) => <AbsoluteFill style={{background: '#000'}}>
  {SHOTS.map((sh, i) => (only === undefined || only === i) && <Sequence key={i} from={Math.round(sh.at * FPS)} durationInFrames={Math.round(sh.end * FPS) - Math.round(sh.at * FPS)}>
    <ShotStart.Provider value={Math.round(sh.at * FPS) / FPS}>{sh.el()}</ShotStart.Provider></Sequence>)}
</AbsoluteFill>;
