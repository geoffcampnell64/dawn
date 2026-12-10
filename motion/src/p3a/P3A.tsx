// Part Three, L63 -> L73 (Part time 0 -> the start of L75). Frame 0 = Part Three time 0 (vo/P3/lines.json).
// Picture only: the voice is muxed in afterwards at its lines.json starts (renders/P3/P3A_v01.mp4).
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FPS, L, P3A_END} from './timing';
import {River, RIVER_END} from './River';
import {PartCard, CARD_END, NEXT_IN} from './PartCard';
import {Brain, Catalyst, Cell, Design, Lab, Quantum, SHOTS, Specimens, Trials} from './Science';
import {INTRO_VARIANT, IntroVariant, Observatory, RIV_IN, RIV_X, SCI_IN, SCI_X, ThinkingWork} from './Intro';

const at = (s: number) => Math.round(s * FPS);
export const P3A_FRAMES = at(P3A_END);
const seg = (a: number, b: number, el: React.ReactNode) => <Sequence from={at(a)} durationInFrames={at(b) - at(a)}>{el}</Sequence>;
// v06 intro (docs/p3_intro_fix.md): card -> "far more thinking work" (ThinkingWork) -> "science" (Observatory) -> "mathematics" (River)
const Fade: React.FC<{a: number; x: number; children: React.ReactNode}> = ({a, x, children}) => {
  const o = Math.min(1, Math.max(0, (useCurrentFrame() / FPS) / x));
  return <AbsoluteFill style={{opacity: o * o * (3 - 2 * o)}}>{children}</AbsoluteFill>;
};
const COMP: Record<string, React.FC> = {lab: Lab, design: Design, spec: Specimens, quantum: Quantum, cat: Catalyst, cell: Cell, trials: Trials, brain: Brain};
export const P3A: React.FC<{intro?: IntroVariant}> = ({intro = INTRO_VARIANT}) => <AbsoluteFill style={{background: '#000'}}>
  {seg(NEXT_IN, SCI_IN + SCI_X, <ThinkingWork at={NEXT_IN} variant={intro} />)}
  {seg(SCI_IN, RIV_IN + RIV_X, <Observatory />)}
  {seg(RIV_IN, RIVER_END, <Fade a={RIV_IN} x={RIV_X}><River at={at(RIV_IN) / FPS} /></Fade>)}
  {seg(0, CARD_END, <PartCard />)}                       {/* on top: its exit dissolves into ThinkingWork (cardout/CardExit) */}
  {Object.entries(SHOTS).map(([k, [a, b]]) => { const C = COMP[k]; return <React.Fragment key={k}>{seg(a, b, <C />)}</React.Fragment>; })}
</AbsoluteFill>;
