// Part One, Section C (L29-L35): the cut, from the plan (docs/plan_sectionC.md; v04 opening re-plan: docs/plan_sectionC_v2.md,
// option A) and the recorded word timings. v06 (Geoff's review 3, r3-c-open/r3-c-order; cut list docs/sectionC_v06_cuts.md):
// the old 6.4 s opening is split ~50/50: steel hall on "Physical work runs on a slower clock." -> yellow robot arms assembling
// (Pixabay 141581) on "Every robot has to be built, and so does everything behind it," -> actuator on "the motors, gearboxes,
// batteries and sensors, the factories that make them" -> power plant on "and the power those factories run on" (0.4 s dissolve
// into the chart) -> chart with the Blender turntable models (approved, kept) -> humanoid on a line -> container terminal.
// (v05 cut the power plant on "them": cue('L29','the',3) matches "them"; v06 cuts on the 3rd "and".)
// v07 (Geoff review 5): the joints' cost share is its own shot (C7a, from just after "expand.", hard cut into Fleet on "Once": N6);
// Fleet (b)-(f) restyled (N7-N9); the odds strip carries information from its first frame and holds through "Those odds are not
// fixed yet" (N10); the coin cuts in on "They move ..." and turns faster, without the interpolation tearing near edge-on (N11,
// tools/edit/coin_c12.py).
// v08 (Geoff, 11 Dec: picks A2 for the arms and H2 for the humanoids from review/watch/robots_A1|A2.mp4; docs/stadium_demos_v2.md):
// C4 is now two shots, ArmLine ("more": the endless line of arms, every arm working on its own task cycle) and HumanoidsH2
// ("Humanoids": the 60,000-seat voxel stadium), up to the C5 cut on "They" (RobotsToday.tsx kept, unused).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../lib/theme';
import {Caption, clamp, cue, lineStart} from '../sectionB/kit';
import {F_MACHINE} from '../lib/theme';
import slots from './slots.json';
import {Actuator} from './Actuator';
import {ArmLine, HumanoidsH2} from './ArmLine';
import {Fleet} from './Fleet';
import {CostShare} from './CostShare';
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
const SlotLabel: React.FC<{s: Slot; right?: boolean}> = ({s, right}) => s && <div style={{position: 'absolute', ...(right ? {right: 64, top: 16} : {left: 64, top: 56}), padding: '14px 22px', background: 'rgba(0,0,0,0.78)',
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

const tC1b = cue('L29', 'Every'), tC2 = cue('L29', 'the'), tC3b = cue('L29', 'and', 3), tC4 = cue('L29', 'more'), tC4h = cue('L29', 'Humanoids'), tC5 = cue('L29', 'They'), tC6 = lineStart('L31');
const tC7a = cue('L31', 'expand', 1, true) + 0.3, tC7 = cue('L31', 'Once'), tC10 = cue('L33', 'decisions') - 0.08, tC11 = lineStart('L35'), tC12 = cue('L35', 'They');
export const C_SHOTS: [string, number, React.FC<{t0: number}>, number?][] = [
  ['C1 steel hall', C_START, clip('sectionC/c01_hall.mp4')],
  ['C3a robots building', tC1b, clip('sectionC/c01_build.mp4')],
  ['C2 actuator', tC2, ({t0}) => <Actuator t0={t0} t1={tC3b} />],
  ['C3b power', tC3b, clip('sectionC/c03_power.mp4'), 0.4],
  ['C4 arm line', tC4, ArmLine],
  ['C4h humanoids', tC4h, HumanoidsH2],
  // v07 (film audit R9: no clip reused; review 5 N12): C5 was a second take of C3a's Pixabay 141581; now Geoff's supplied F23
  // Unitree (humanoids working a parts line, real time; tools/edit/supplied_11dec_media.py). No on-screen credit (supplied footage).
  ['C5 humanoid', tC5, clip('sectionC/c05_unitree_s24.mp4')],
  ['C6 port', tC6, clip('sectionC/c06_port.mp4')],
  ['C7a cost share', tC7a, CostShare],
  ['C7b-C9 fleet', tC7, Fleet],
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
