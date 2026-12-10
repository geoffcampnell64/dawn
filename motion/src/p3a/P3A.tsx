// Part Three, L63 -> L73 (Part time 0 -> the start of L75). Frame 0 = Part Three time 0 (vo/P3/lines.json).
// Picture only: the voice is muxed in afterwards at its lines.json starts (renders/P3/P3A_v01.mp4).
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS, L, P3A_END} from './timing';
import {Wall, WALL_AT, WALL_END} from './Wall';
import {PartCard, CARD_END, NEXT_IN} from './PartCard';
import {Brain, Catalyst, Cell, Design, Lab, Quantum, SHOTS, Specimens, Trials} from './Science';

const at = (s: number) => Math.round(s * FPS);
export const P3A_FRAMES = at(P3A_END);
const seg = (a: number, b: number, el: React.ReactNode) => <Sequence from={at(a)} durationInFrames={at(b) - at(a)}>{el}</Sequence>;
const COMP: Record<string, React.FC> = {lab: Lab, design: Design, spec: Specimens, quantum: Quantum, cat: Catalyst, cell: Cell, trials: Trials, brain: Brain};
export const P3A: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {seg(NEXT_IN, WALL_END, <Wall at={NEXT_IN} />)}
  {seg(0, CARD_END, <PartCard />)}                       {/* on top: its exit dissolves into the Wall (cardout/CardExit) */}
  {Object.entries(SHOTS).map(([k, [a, b]]) => { const C = COMP[k]; return <React.Fragment key={k}>{seg(a, b, <C />)}</React.Fragment>; })}
</AbsoluteFill>;
