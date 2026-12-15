// Paper beat: the real AI Impacts survey (Grace et al., 2026 report on 1,580 researchers) as printed pages on a dark table
// under one raking light from the right. The camera slides and pushes toward Figure 13 (each researcher's odds, with the
// black "extremely bad (e.g. human extinction)" band). Used under "Several of the researchers who have studied this the
// longest put the chance of it going badly wrong..."
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, FPS, H, W} from '../lib/theme';
import {HandHighlight} from '../lib/handHighlight';
import {BLUR, DIM, FLine, FPage, Focus, FocusPage, NOPUNCH, TableDim, camTransform, focusAt, groupLines, pageToTable} from '../lib/paperFocus';

const Page: React.FC<{src: string; x: number; y: number; w: number; rot: number; z: number; fo?: Focus; camK?: number}> = ({src, x, y, w, rot, z, fo, camK = 1}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)', filter: `brightness(${0.96 * (1 - DIM * (fo?.f ?? 0))}) contrast(1.02)${fo && fo.f > 0 ? ` blur(${(BLUR * fo.f / camK).toFixed(2)}px)` : ''}`}} />
);

// page 1's title, in page pixels (1275 x 1650 scan): the two lines a highlighter sweeps across
const HL = [{x: 146, y: 200, w: 1004, h: 50}, {x: 458, y: 250, w: 356, h: 50}];
const Page1: React.FC<{x: number; y: number; w: number; rot: number; hl: number; focus?: {pages: FPage[]; gs: ReturnType<typeof groupLines>; fo: Focus; camK: number}}> = ({x, y, w, rot, hl, focus}) => {
  const k = w / 1275;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: 1650 * k, transform: `rotate(${rot}deg)`, zIndex: 3,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    {(() => { const body = <><Img src={staticFile('paper/espai_p1-01.png')} style={{position: 'absolute', left: 0, top: 0, width: '100%', filter: 'brightness(0.96) contrast(1.02)'}} />
    {HL.map((r, i) => {
      const t = Math.max(0, Math.min(1, hl * 2 - i * 0.8));                   // line 1, then line 2
      // the film's highlighter (sectionA/PaperPages.tsx): fluorescent yellow multiplied onto the paper, the pen's tip a
      // little wider than the type (8/4 px on the 1800 px METR pages = 6/3 px on this 1275 px scan)
      // visual tells F1 (14 Dec): a chisel-tip stroke (lib/handHighlight) replaces the rounded box (the sweep is on twos: see `hl` below)
      return t > 0 ? <div key={i} style={{position: 'absolute', left: (r.x - 6) * k, top: (r.y - 3) * k, width: (r.w + 12) * k, height: (r.h + 6) * k}}>
        <HandHighlight w={(r.w + 12) * k} h={(r.h + 6) * k} u={t} seed={r.x * 7 + r.y} color="255,234,0" alpha={0.62} /></div> : null;
    })}</>;
    return focus ? <FocusPage page={0} pages={focus.pages} gs={focus.gs} fo={focus.fo} camK={focus.camK}>{body}</FocusPage> : body; })()}
  </div>;
};

// 14 Dec (D3): the title's two lines get the film's gentle punch-in and the dim/blur of the rest (lib/paperFocus). The old push (1 -> 1.55
// about 50 % 30 %) is the base camera; the focus grows the lit title toward ~36 px x-height (the line's width caps it) and eases back. (Superseded in v8: see below.)
const P1: FPage = {x: 460, y: 150, w: 1000, rot: -2, pw: 1275, ph: 1650};
// v8 (Geoff 15 Dec, paper survey B01): both title lines light in place (xh: NOPUNCH): no punch, no dim, the title and date stay in frame
const LINES: FLine[] = HL.map((r, i) => ({page: 0, ...r, t: 0.5 + i * 0.64, d: 0.8, xh: NOPUNCH}));   // the sweeps below: hl*2 - i*0.8 over 1.6 s from 0.5 s
// v8 (survey B01): the shot opens already framed on the page head (title, authors, "September 2026": page y ~200-460) at 1.55x and
// only pushes slowly (1.55 -> 1.67x), leaning a little onto the title; the cut stays locked on "Several" (OpeningFull CUT.paper)
const HEAD0 = pageToTable(P1, 648, 345), HEAD1 = pageToTable(P1, 648, 318);
export const PaperBeat: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.55 + 0.12 * u;                                                  // v8 (survey B01): was 1.0 + 0.55u from the whole table
  const hl = Math.max(0, Math.min(1, ((f - (f % 2)) / FPS - 0.5) / 1.6));   // C4: the sweep on twos                  // the highlighter lands on "researchers" (0.52 s in) and sweeps the title
  const gs = React.useMemo(() => groupLines([P1], LINES, undefined, [], durationInFrames / FPS, 0), [durationInFrames]);
  const base = {x: HEAD0.x + (HEAD1.x - HEAD0.x) * u, y: HEAD0.y + (HEAD1.y - HEAD0.y) * u, k};
  const fo = focusAt([P1], gs, base, f / FPS), camK = fo.cam.k;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <TableDim fo={fo} />
    <AbsoluteFill style={camTransform(fo.cam)}>
      <Page src="paper/espai_p23-23.png" x={1180} y={90} w={720} rot={6} z={1} fo={fo} camK={camK} />
      <Page src="paper/espai_p22-22.png" x={40} y={140} w={720} rot={-6} z={2} fo={fo} camK={camK} />
      <Page1 x={460} y={150} w={1000} rot={-2} hl={hl} focus={{pages: [P1], gs, fo, camK}} />
    </AbsoluteFill>
    {/* one raking light from the right: the far side of the table falls off into shadow */}
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
  </AbsoluteFill>;
};
