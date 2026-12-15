// Part One, Section A (L3-L13, ~2:40): the cut, from timeline.json (built from the recorded word timings), with the voice.
// Starts straight after the Part One card. Music and effects come after picture lock.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F_NARRATOR, F_MACHINE, FPS, W} from '../lib/theme';
import tl from './timeline.json';
import {Blackboard} from './Blackboard';
import {CubeField} from './CubeField';
import {CubeZone} from './CubeZone';
import {PaperA10, PaperA12} from './PaperPages';
import {ChartMetr, ChartWeeks} from './Charts';
import {FeedbackLoop} from './FeedbackLoop';
import {A14Chips, A16Copies} from './Chips';
import {GoodCard} from './GoodCard';
import {ShareA13} from './InstitutePage';
import {A_TOTAL, AUDIO, Cue, Shot, SHOTS} from './warpA';

const COMP: Record<string, React.FC> = {
  'A03-cubezone': CubeZone, 'A02-blackboard': Blackboard, 'A04-field': () => <CubeField part="L5" />, 'A09-field': () => <CubeField part="L7" />,
  'A10-paper': PaperA10, 'A11-metr': ChartMetr, 'A12-paper': PaperA12, 'A13-share': ShareA13, 'A15-weeks': ChartWeeks, 'A17-loop': FeedbackLoop,
  'A14-chips': A14Chips, 'A16-copies': A16Copies, 'A18-good': GoodCard,
};
// paced narration (12 Dec, tools/vo/pace_all.py): timeline.json is the v08 cut on the old clock; warpA.ts maps it (and the voice,
// now the paced takes vo/P1/L05..L13.mp3 copied to public/vo/*_paced.mp3) onto the new one
export const SECTION_A_FRAMES = Math.round(A_TOTAL * FPS);

// the world's paid work in hours, counting up over the night city and landing on "eight trillion"
const CityCount: React.FC<{dur: number}> = ({dur}) => {
  const s = useCurrentFrame() / FPS, land = tl.city_eight;
  const v = 8e12 * Math.pow(interpolate(s, [0.3, land], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), 3);
  const a = interpolate(s, [0.2, 0.6, dur - 0.6, dur - 0.1], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.78) 100%)', opacity: a}} />
    <div style={{position: 'absolute', left: 0, width: W, top: 690, textAlign: 'center', opacity: a, color: '#F5E6DE',
      fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 104, letterSpacing: '0.02em', fontVariantNumeric: 'tabular-nums'}}>
      {Math.round(v).toLocaleString('en-US')}</div>
    <div style={{position: 'absolute', left: 0, width: W, top: 830, textAlign: 'center', opacity: a, color: '#C9CDD2', fontFamily: F_MACHINE, fontSize: 28}}>
      hours of paid work, every year</div>
  </AbsoluteFill>;
};

// from: a clip's source in-point (s); on a comp, how far into the comp's own clock the shot starts (A17-loop's second part)
// a comp whose first frame is held for `lead` frames before its own clock starts (A10 opens 0.38 s before "The")
const Lead: React.FC<{lead: number; C: React.FC}> = ({lead, C}) => <>
  <Sequence durationInFrames={lead}><Freeze frame={0}><C /></Freeze></Sequence>
  <Sequence from={lead}><C /></Sequence>
</>;

export const SectionA: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {(SHOTS as Shot[]).map((sh, i) => {
    const from = Math.round(sh.at * FPS), d = Math.round((sh.at + sh.dur) * FPS) - from, C = COMP[sh.src];
    return <Sequence key={i} from={from} durationInFrames={d}>
      {sh.kind === 'comp' ? (sh.lead ? <Lead lead={sh.lead} C={C} /> : sh.from ? <Sequence from={-Math.round(sh.from * FPS)}><C /></Sequence> : <C />)
        : <OffthreadVideo src={staticFile(sh.src)} muted trimBefore={sh.from ? Math.round(sh.from * FPS) : undefined} />}
      {sh.kind === 'city' && <CityCount dur={sh.dur} />}
    </Sequence>;
  })}
  {(AUDIO as Cue[]).map((a, i) => <Sequence key={'a' + i} from={Math.round(a.at * FPS)}>
    <Audio src={staticFile(a.src)} trimBefore={a.from} trimAfter={a.to} /></Sequence>)}
</AbsoluteFill>;
