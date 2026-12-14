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
import React, {useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CoinToLimb, decel} from '../cardout/CoinLead';
import {CoinMorph} from '../cardout/CoinMorph';
import {CoinDawn, DAWN_FRAMES} from '../cardout/CoinDawn';
import {getInputProps} from 'remotion';
// previews read the 960x540 test render through --public-dir (coin_dawn/####.png); the film reads sectionC/c12_dawn/ (held job)
const DAWN_SRC = (f: number) => `${(getInputProps() as {dawnDir?: string}).dawnDir ?? 'sectionC/c12_dawn'}/${String(f).padStart(4, '0')}.png`;
import {J2} from '../cardout/variant';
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
  {caption && <Caption t={caption} plate />}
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
// C12 -> Part Two: match cut (12 Dec, docs/match_cuts_20261212.md; was a hard cut to black, then the card). c12_coin.mp4 plays as cut
// (COIN-TURN render = start + 0.6 x clip frame; tools/edit/coin_c12.py) up to the heads face-on (render 73, ~"version"); from there the
// turn decelerates so the coin hangs 4 render frames (10 deg) short of edge-on (render 105) at the cut, while the camera lays its lit
// rim on the Part Two limb (cardout/CoinLead). Edge-on no longer falls on "took": the coin is still closing on it.
const C12_TOOK = (cue('L35', 'took') - C_START) * FPS - Math.round((tC12 - C_START) * FPS);   // clip frame of render 109 (edge-on)
// 14 Dec (Geoff: v1 "very weak; way more transformative"): J2-A 'face' hangs on the heads face-on (render ~74, from 46 deg before it,
// i.e. it comes round on "version" and stays) and the face becomes the planet (cardout/CoinMorph); J2-B 'rim' keeps v1's edge hang and
// ignites the rim. Variant: cardout/variant.ts.
const HAND = 8;
const C12Over: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame(), u = Math.min(1, (f + 1) / (HAND + 1)), o = 1 - u * u * (3 - 2 * u);
  return <AbsoluteFill style={{opacity: o}}><OffthreadVideo src={staticFile('sectionC/c12_coin.mp4')} startFrom={n - DAWN_FRAMES} muted /></AbsoluteFill>;
};
const CoinC12: React.FC<{t0: number}> = () => {
  const {durationInFrames: n} = useVideoConfig();
  const qEdge = useMemo(() => decel(C12_TOOK - 36 / 0.6, 1, C12_TOOK - 36 / 0.6, C12_TOOK - 4 / 0.6, n - 1), [n]);
  const qFace = useMemo(() => decel(C12_TOOK - 91, 1, C12_TOOK - 91, C12_TOOK - 60 + 1.5, n - 1), [n]);
  if (J2 === 'v1') return <CoinToLimb src="sectionC/c12_coin.mp4" q={qEdge} part={2} />;
  // J2-B v3 'dawn': c12 plays as cut (edge-on still on "took"), then the last 2.5 s are COIN-DAWN (cardout/CoinDawn)
  if (J2 === 'dawn') return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={n - DAWN_FRAMES}><OffthreadVideo src={staticFile('sectionC/c12_coin.mp4')} muted /></Sequence>
    <Sequence from={n - DAWN_FRAMES} durationInFrames={DAWN_FRAMES}><CoinDawn src={DAWN_SRC} /></Sequence>
    {/* v3b (Geoff 14 Dec, "fade a tiny bit smoother"): c12 carries on under-then-over for 8 frames and dissolves into COIN-DAWN,
        so the switch between the two renders (a 20% light step) is never a cut */}
    <Sequence from={n - DAWN_FRAMES} durationInFrames={HAND}><C12Over n={n} /></Sequence>
  </AbsoluteFill>;
  return <CoinMorph src="sectionC/c12_coin.mp4" q={J2 === 'face' ? qFace : qEdge} part={2} mode={J2 as 'face' | 'rim'} heads="c12" dur={J2 === 'face' ? 2.6 : 2.4} />;
};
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
  ['C12 coin', tC12, CoinC12],
];
const fr = (t: number) => Math.round((t - C_START) * FPS);


export const SectionC: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {C_SHOTS.map(([id, at, C, tail = 0], i) => {
    const end = i + 1 < C_SHOTS.length ? C_SHOTS[i + 1][1] : C_END, from = fr(at), d = fr(end) - from, tf = Math.round(tail * FPS);
    const body = <C t0={C_START + from / FPS} />;
    return <Sequence key={id} name={id} from={from} durationInFrames={d + tf} style={{zIndex: tf ? 1 : 0}}>{tf ? <FadeOut at={d} frames={tf}>{body}</FadeOut> : body}</Sequence>;
  })}
</AbsoluteFill>;
