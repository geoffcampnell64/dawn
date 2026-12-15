// A13 paper page (v8, Geoff 15 Dec: "have a shot of the paper"): The Anthropic Institute, "Evidence from scaling agents at Anthropic",
// 15 Dec 2026 (PDF assets/papers/anthropic_scaling_agents_20261215.pdf; https://www.anthropic.com/institute/scaling-agents), in the
// paper beats' style (PaperPages.tsx, GoodCard.tsx): one page on the dark table under one raking light, a slow camera, the fluorescent
// highlighter landing as the narrator says the matching words. TYPESET (as the Good card), not a facsimile: the cover's title block as
// published (title, standfirst, "Published / December 15, 2026"; the institute named in the kicker and the source line), then, after a
// break, the report's p. 3 passage word for word (the first paragraph cut after "February." with an ellipsis).
// Narration (L9, last sentence): "Anthropic says its AI, Claude, now leads about a quarter of its research work, up from almost none ..."
// Shot clock 0 = the A13 shot's first frame (section 95.000 s). Words: Anthropic 0 · says 0.47 · Claude 1.63 · now 2.39 · leads 2.63 ·
// quarter 3.27-3.59 · research 4.11 · work 4.39 · up 4.95 · from 5.19 · almost 5.47 · none 5.75 (the cut to the chart, A13_CUT).
//  0-1.6 s  the whole title block reads (title, date) with the passage below it, a slow push;
//  1.6-3.1  the camera eases down onto the passage (v8 paper rules: gentle, at most ~1.25x), the pen landing on "leads" (2.63):
//           "In August, Claude led 26% of our AI R&D," fully lit on "quarter" (3.53);
//  4.95     "up from under 1% in February." lights on "up from almost none" (done 5.55), held to the cut on "none" (5.75).
// No lift-out (the lit lines are ~50 px type at this framing). "Agents now substantially outnumber employees." (the next paragraph,
// in bold as printed) stays in frame unlit: the narration does not say it; the chart that follows shows it (the agents' bar).
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, Sequence, useCurrentFrame} from 'remotion';
import '@fontsource-variable/newsreader/opsz.css';
import {easeInOut, FPS} from '../lib/theme';
import {HandHighlight, hlTwos} from '../lib/handHighlight';
import {SOURCE_PLATE, SOURCE_TYPE} from '../lib/Credit';
import {onScreen} from '../credits';
import {A13_CUT, ChartShare} from './Charts';

const fontWait = delayRender('institute page fonts');
Promise.all(['300 70px "Newsreader Variable"', '400 31px "Newsreader Variable"', '600 31px "Newsreader Variable"', '600 20px "Inter"', '400 24px "Inter"']
  .map((f) => document.fonts.load(f))).then(() => continueRender(fontWait), () => continueRender(fontWait));

const SERIF = '"Newsreader Variable", Georgia, serif', SANS = '"Inter", "Archivo Variable", sans-serif';
const PW = 1150, PH = 1488;                                   // the page, stage px (letter proportions, as the Good card)
const PAGE = {x: 385, y: 30, rot: -1.2};
type Cam = {t: number; x: number; y: number; k: number};      // centre on page point (x, y) at scale k
const CAM: Cam[] = [
  {t: 0, x: 575, y: 486, k: 1.12}, {t: 1.6, x: 575, y: 492, k: 1.14},           // title, date and the passage's first lines (kicker clear of the source line)
  {t: 3.1, x: 575, y: 735, k: 1.40}, {t: A13_CUT, x: 575, y: 742, k: 1.43},      // onto the passage (pen lands on "leads", 2.63)
];
const HL1 = {t: 2.63, d: 0.9}, HL2 = {t: 4.95, d: 0.6};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const camAt = (s: number) => {
  let i = 0; while (i < CAM.length - 2 && s > CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = easeInOut(clamp01((s - a.t) / (b.t - a.t)));
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u};
};
// the film's highlighter (GoodCard.tsx Hl): chisel-tip stroke under the type, on twos
const Hl: React.FC<{p: number; seed: number; children: React.ReactNode}> = ({p, seed, children}) => <span style={{whiteSpace: 'nowrap', padding: '0 6px', margin: '0 -6px', position: 'relative'}}>
  <span style={{position: 'absolute', left: 0, right: 0, top: '8%', bottom: '2%'}}><HandHighlight w={560} h={46} u={clamp01(p)} seed={seed} color="255,234,0" alpha={0.62} fit /></span>
  <span style={{position: 'relative'}}>{children}</span></span>;
export const SOURCE_A13P = 'The Anthropic Institute · Evidence from scaling agents at Anthropic · 15 Dec 2026 · typeset from pp. 1, 3';

export const InstitutePage: React.FC = () => {
  const s = useCurrentFrame() / FPS, c = camAt(s), s2 = hlTwos(s);
  const a = PAGE.rot * Math.PI / 180, dx = c.x - PW / 2, dy = c.y - PH / 2;
  const sx = PAGE.x + PW / 2 + dx * Math.cos(a) - dy * Math.sin(a), sy = PAGE.y + PH / 2 + dx * Math.sin(a) + dy * Math.cos(a);
  const src = clamp01((s - 0.3) / 0.6);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(${960 - sx * c.k}px, ${540 - sy * c.k}px) scale(${c.k})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: PAGE.x, top: PAGE.y, width: PW, height: PH, transform: `rotate(${PAGE.rot}deg)`, background: '#F1ECE0',
        boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)', fontFamily: SERIF, color: '#1C1A17', filter: 'brightness(0.95) contrast(1.03)'}}>
        <div style={{position: 'absolute', left: 120, right: 120, top: 84, fontFamily: SANS, fontSize: 19, fontWeight: 600, letterSpacing: '0.2em', color: '#3A362F'}}>THE ANTHROPIC INSTITUTE</div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 122, borderTop: '1.5px solid #4A453D'}} />
        <div style={{position: 'absolute', left: 116, right: 100, top: 150, fontSize: 70, fontWeight: 300, lineHeight: 1.08, letterSpacing: '-0.01em'}}>
          Evidence from scaling<br />agents at Anthropic</div>
        <div style={{position: 'absolute', left: 120, right: 200, top: 324, fontSize: 27, lineHeight: 1.36, color: '#3A362F'}}>
          What eight months of agents at work tells us<br />about the future of AI in scientific research.</div>
        <div style={{position: 'absolute', left: 120, top: 418, fontFamily: SANS, color: '#1C1A17'}}>
          <div style={{fontSize: 21, fontWeight: 600}}>Published</div>
          <div style={{fontSize: 25, marginTop: 4}}>December 15, 2026</div></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontSize: 30, letterSpacing: '0.6em', color: '#6A6458'}}>· · ·</div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 552, fontFamily: SANS, fontSize: 26, fontWeight: 600}}>
          Agents at work at Anthropic <span style={{fontFamily: SERIF, fontWeight: 400, fontSize: 21, color: '#6A6458', marginLeft: 12}}>(p. 3)</span></div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 606, fontSize: 31, lineHeight: 1.55, hyphens: 'none'}}>
          <div>It’s perhaps easiest to see the effect of agent teams in our AI R&amp;D work. <Hl p={(s2 - HL1.t) / HL1.d} seed={5311}>In August, Claude led 26% of our AI R&amp;D,</Hl>{' '}
            <Hl p={(s2 - HL2.t) / HL2.d} seed={5323}>up from under 1% in February.</Hl> …</div>
          <div style={{marginTop: 22}}><b style={{fontWeight: 600}}>Agents now substantially outnumber employees.</b> As of October 2026, our most-used internal agent
            platform had about 43,000 agents running at any one time, up from about 30,000 in August. By comparison, we had about 5,300 employees this fall.</div>
        </div>
        <div style={{position: 'absolute', left: 120, right: 120, bottom: 86, borderTop: '1px solid #8A8476', paddingTop: 14, fontSize: 19, color: '#5A554B', textAlign: 'center'}}>
          Zhengdong Wang, with research direction from Marina Favaro and Jack Clark · The Anthropic Institute, December 15, 2026</div>
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {/* the paper beats' source line (PaperPages.tsx, v8 credits option B): faint small type top-left, on the faint plate (white page in frame) */}
    <div style={{position: 'absolute', left: 44, top: 27, ...SOURCE_PLATE(src)}}>
      <div style={{...SOURCE_TYPE, lineHeight: 1.35, color: '#C9C2B6', opacity: SOURCE_TYPE.opacity * src}}>{onScreen(SOURCE_A13P)}</div></div>
  </AbsoluteFill>;
};

// A13 as cut in the film: the paper page, then the chart from "none" (its clock carries on: Charts.tsx A13_CUT)
export const ShareA13: React.FC = () => {
  const cut = Math.round(A13_CUT * FPS);
  return <>
    <Sequence durationInFrames={cut}><InstitutePage /></Sequence>
    <Sequence from={cut}><ChartShare t0={A13_CUT} /></Sequence>
  </>;
};
