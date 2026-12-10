// Part One, Section C (L29-L35): the cut, from the plan (docs/plan_sectionC.md; v04 opening re-plan: docs/plan_sectionC_v2.md,
// option A) and the recorded word timings. v05 (Geoff's v04 review): steel hall on "Physical work runs on a slower clock ... behind it,"
// -> actuator on "the motors, gearboxes, batteries and sensors," -> yellow robot arms assembling (Pixabay 141581, the old C1 clip,
// kept, label gone) on "the factories that make them" -> power plant on "the power those factories run on" (0.4 s dissolve into
// the chart) -> chart with the Blender turntable models -> humanoid on a line -> container terminal.
// C5 is a Geoff-sourced slot: interim real footage with a placeholder label from slots.json, written by
// tools/edit/sectionBC_broll.py (SLOTS: swap a slot's source to assets/incoming/<file> there, one line, and the label goes).
// The composition starts at the Part One time of L29 (vo/P1/lines.json), so the VO lays in at (line start - C_START).
// Real clips are graded by tools/edit/sectionBC_broll.py (credits: assets/broll/CREDITS.txt); the coin is an edit of the
// COIN-TURN_v01 master (tools/edit/coin_c12.py: render frames ~9-125 at 0.45x, cool grade): constant turn, edge-on on "took", never settling.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/theme';
import {Caption, clamp, cue, lineStart} from '../sectionB/kit';
import {F_MACHINE} from '../lib/theme';
import slots from './slots.json';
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

// placeholder label for a Geoff-sourced slot (null in slots.json once the real clip is in)
type Slot = {label: string; note: string} | null;
const SlotLabel: React.FC<{s: Slot}> = ({s}) => s && <div style={{position: 'absolute', left: 64, top: 56, padding: '14px 22px', background: 'rgba(0,0,0,0.78)',
  border: '3px solid #E3B30F', fontFamily: F_MACHINE, color: '#E3B30F'}}>
  <div style={{fontSize: 40, fontWeight: 700, letterSpacing: '0.04em'}}>{s.label}</div>
  <div style={{fontSize: 20, color: '#d8d2c4', marginTop: 6}}>{s.note}</div>
</div>;
const slot = (name: keyof typeof slots): React.FC<{t0: number}> => () => <AbsoluteFill style={{background: '#000'}}>
  <OffthreadVideo src={staticFile(`sectionC/${name}.mp4`)} muted />
  <SlotLabel s={slots[name] as Slot} />
</AbsoluteFill>;
// a shot that runs `tail` s past its cut and dissolves out over the next one
const FadeOut: React.FC<{at: number; frames: number; children: React.ReactNode}> = ({at, frames, children}) =>
  <AbsoluteFill style={{opacity: interpolate(useCurrentFrame(), [at, at + frames], [1, 0], clamp)}}>{children}</AbsoluteFill>;

const tC2 = cue('L29', 'the'), tC3 = cue('L29', 'the', 2), tC3b = cue('L29', 'the', 3), tC4 = cue('L29', 'more'), tC5 = cue('L29', 'They'), tC6 = lineStart('L31');
const tC7 = cue('L31', 'joints') - 0.02, tC10 = cue('L33', 'decisions') - 0.08, tC11 = lineStart('L35'), tC12 = cue('L35', 'Those');
export const C_SHOTS: [string, number, React.FC<{t0: number}>, number?][] = [
  ['C1 steel hall', C_START, clip('sectionC/c01_hall.mp4')],
  ['C2 actuator', tC2, ({t0}) => <Actuator t0={t0} t1={tC3} />],
  ['C3a robots building', tC3, clip('sectionC/c01_build.mp4')],
  ['C3b power', tC3b, clip('sectionC/c03_power.mp4'), 0.4],
  ['C4 robots today', tC4, RobotsToday],
  ['C5 humanoid', tC5, slot('c05_humanoid')],
  ['C6 port', tC6, clip('sectionC/c06_port.mp4')],
  ['C7-C9 fleet', tC7, Fleet],
  ['C10 site', tC10, clip('sectionC/c10_site.mp4')],
  ['C11 odds', tC11, OddsStrip],
  ['C12 coin', tC12, clip('sectionC/c12_coin.mp4')],
];
const fr = (t: number) => Math.round((t - C_START) * FPS);

export const SectionC: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {C_SHOTS.map(([id, at, C, tail = 0], i) => {
    const end = i + 1 < C_SHOTS.length ? C_SHOTS[i + 1][1] : C_END, from = fr(at), d = fr(end) - from, tf = Math.round(tail * FPS);
    const body = <C t0={C_START + from / FPS} />;
    return <Sequence key={id} name={id} from={from} durationInFrames={d + tf} style={{zIndex: tf ? 1 : 0}}>{tf ? <FadeOut at={d} frames={tf}>{body}</FadeOut> : body}</Sequence>;
  })}
</AbsoluteFill>;
