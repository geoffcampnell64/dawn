// Paper beat: the real AI Impacts survey (Grace et al., 2026 report on 1,580 researchers) as printed pages on a dark table
// under one raking light from the right. The camera slides and pushes toward Figure 13 (each researcher's odds, with the
// black "extremely bad (e.g. human extinction)" band). Used under "Several of the researchers who have studied this the
// longest put the chance of it going badly wrong..."
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, FPS, H, W} from '../lib/theme';
import {HandHighlight} from '../lib/handHighlight';

const Page: React.FC<{src: string; x: number; y: number; w: number; rot: number; z: number}> = ({src, x, y, w, rot, z}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)', filter: 'brightness(0.96) contrast(1.02)'}} />
);

// page 1's title, in page pixels (1275 x 1650 scan): the two lines a highlighter sweeps across
const HL = [{x: 146, y: 200, w: 1004, h: 50}, {x: 458, y: 250, w: 356, h: 50}];
const Page1: React.FC<{x: number; y: number; w: number; rot: number; hl: number}> = ({x, y, w, rot, hl}) => {
  const k = w / 1275;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: 1650 * k, transform: `rotate(${rot}deg)`, zIndex: 3,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    <Img src={staticFile('paper/espai_p1-01.png')} style={{width: '100%', filter: 'brightness(0.96) contrast(1.02)'}} />
    {HL.map((r, i) => {
      const t = Math.max(0, Math.min(1, hl * 2 - i * 0.8));                   // line 1, then line 2
      // the film's highlighter (sectionA/PaperPages.tsx): fluorescent yellow multiplied onto the paper, the pen's tip a
      // little wider than the type (8/4 px on the 1800 px METR pages = 6/3 px on this 1275 px scan)
      // visual tells F1 (14 Dec): a chisel-tip stroke (lib/handHighlight) replaces the rounded box (the sweep is on twos: see `hl` below)
      return t > 0 ? <div key={i} style={{position: 'absolute', left: (r.x - 6) * k, top: (r.y - 3) * k, width: (r.w + 12) * k, height: (r.h + 6) * k}}>
        <HandHighlight w={(r.w + 12) * k} h={(r.h + 6) * k} u={t} seed={r.x * 7 + r.y} color="255,234,0" alpha={0.62} /></div> : null;
    })}
  </div>;
};

export const PaperBeat: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.0 + 0.55 * u, tx = -40 * u, ty = 60 * u;                          // push in on the title
  const hl = Math.max(0, Math.min(1, ((f - (f % 2)) / FPS - 0.5) / 1.6));   // C4: the sweep on twos                  // the highlighter lands on "researchers" (0.52 s in) and sweeps the title
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '50% 30%'}}>
      <Page src="paper/espai_p23-23.png" x={1180} y={90} w={720} rot={6} z={1} />
      <Page src="paper/espai_p22-22.png" x={40} y={140} w={720} rot={-6} z={2} />
      <Page1 x={460} y={150} w={1000} rot={-2} hl={hl} />
    </AbsoluteFill>
    {/* one raking light from the right: the far side of the table falls off into shadow */}
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
  </AbsoluteFill>;
};
