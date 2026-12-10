// Part One, Section C (L29-L35): the cut, from the plan (docs/plan_sectionC.md) and the recorded word timings.
// The composition starts at the Part One time of L29 (vo/P1/lines.json), so the VO lays in at (line start - C_START).
// Real clips are graded by tools/edit/sectionBC_broll.py (credits: assets/broll/CREDITS.txt); the coin is an edit of the
// COIN-TURN_v01 master (tools/edit/coin_c12.py: render frames ~9-125 at 0.45x, cool grade): constant turn, edge-on on "took", never settling.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {FPS} from '../lib/theme';
import {Caption, cue, lineStart} from '../sectionB/kit';
import {Actuator} from './Actuator';
import {RobotsToday} from './RobotsToday';
import {Fleet} from './Fleet';
import {OddsStrip} from './OddsStrip';

export const C_START = lineStart('L29');
export const C_END = cue('L35', 'took') + 1.5;               // the coin keeps turning 1.5 s past edge-on, then cut
export const SECTION_C_FRAMES = Math.round((C_END - C_START) * FPS);
export const C_VO = ['L29', 'L31', 'L33', 'L35'];

const clip = (src: string, caption?: string): React.FC<{t0: number}> => () => <AbsoluteFill style={{background: '#000'}}>
  <OffthreadVideo src={staticFile(src)} muted />
  {caption && <Caption t={caption} />}
</AbsoluteFill>;

const tC2 = cue('L29', 'the'), tC3 = cue('L29', 'the', 2), tC4 = cue('L29', 'At'), tC5 = cue('L29', 'They'), tC6 = lineStart('L31');
const tC7 = cue('L31', 'joints') - 0.02, tC10 = cue('L33', 'decisions') - 0.08, tC11 = lineStart('L35'), tC12 = cue('L35', 'Those');
export const C_SHOTS: [string, number, React.FC<{t0: number}>][] = [
  ['C1 hall', C_START, clip('sectionC/c01_hall.mp4')],
  ['C2 actuator', tC2, ({t0}) => <Actuator t0={t0} t1={tC3} />],
  ['C3 power', tC3, clip('sectionC/c03_power.mp4')],
  ['C4 robots today', tC4, RobotsToday],
  ['C5 humanoid', tC5, clip('sectionC/c05_saffir.mp4', 'U.S. Navy SAFFiR humanoid on test in a narrow passageway, 2015 (slowed) · Office of Naval Research, public domain')],
  ['C6 frame', tC6, clip('sectionC/c06_frame.mp4')],
  ['C7-C9 fleet', tC7, Fleet],
  ['C10 site', tC10, clip('sectionC/c10_site.mp4')],
  ['C11 odds', tC11, OddsStrip],
  ['C12 coin', tC12, clip('sectionC/c12_coin.mp4')],
];
const fr = (t: number) => Math.round((t - C_START) * FPS);

export const SectionC: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {C_SHOTS.map(([id, at, C], i) => {
    const end = i + 1 < C_SHOTS.length ? C_SHOTS[i + 1][1] : C_END, from = fr(at), d = fr(end) - from;
    return <Sequence key={id} name={id} from={from} durationInFrames={d}><C t0={C_START + from / FPS} /></Sequence>;
  })}
</AbsoluteFill>;
