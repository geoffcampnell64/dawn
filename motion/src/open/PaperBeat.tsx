// Paper beat: the real AI Impacts survey (Grace et al., 2026 report on 1,580 researchers) as printed pages on a dark table
// under one raking light from the right. The camera slides and pushes toward Figure 13 (each researcher's odds, with the
// black "extremely bad (e.g. human extinction)" band). Used under "Several of the researchers who have studied this the
// longest put the chance of it going badly wrong..."
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, FPS, H, W} from '../lib/theme';

const Page: React.FC<{src: string; x: number; y: number; w: number; rot: number; z: number}> = ({src, x, y, w, rot, z}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)', filter: 'brightness(0.96) contrast(1.02)'}} />
);

export const PaperBeat: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.0 + 0.22 * u, tx = -120 * u, ty = -60 * u;                         // slide right-to-left, push in on Figure 13
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 40%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '60% 45%'}}>
      <Page src="paper/espai_p23-23.png" x={1060} y={40} w={760} rot={5} z={1} />
      <Page src="paper/espai_p22-22.png" x={620} y={70} w={800} rot={-2} z={2} />
      <Page src="paper/espai_p1-01.png" x={120} y={150} w={760} rot={-7} z={3} />
    </AbsoluteFill>
    {/* one raking light from the right: the far side of the table falls off into shadow */}
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.25) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
  </AbsoluteFill>;
};
