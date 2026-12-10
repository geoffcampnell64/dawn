// The P2A cut: one row per shot, start/end in Part Two seconds, landing on the recorded words.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, CARD_END, NEXT_IN} from './Card';
import {Takeoff} from './Takeoff';
import {Tested} from './Tested';
import {ApprovalLog, Lattice, Racing, Tls} from './Diagrams';
import {Crowd, Holes, Mirror} from './Diagrams2';
import {PaperLattice, PaperStatements} from './Papers';
import {Autonomy, Control, Rivals, SwarmSea, Uncrewed} from './Fallbacks';
import {Caption, Clip} from './kit';

// real footage, graded with tools/gen/finish_clip.py into public/p2a (sources: docs/sources_P2.md)
const Campus: React.FC<ShotProps> = () => <Clip src="sectionA/a14_campus.mp4" push={0.05} origin="50% 60%" />;   // the approved Part One campus (fallback in plan_P2)
const Park: React.FC<ShotProps> = () => <Clip src="p2a/park.mp4" push={0.04} origin="50% 55%" />;
const Grid: React.FC<ShotProps> = () => <AbsoluteFill><Clip src="p2a/grid.mp4" push={0.04} origin="55% 50%" /><Caption shade t="Transmission lines and a substation" /></AbsoluteFill>;
const Lab: React.FC<ShotProps> = () => <AbsoluteFill><Clip src="p2a/lab.mp4" push={0.05} origin="50% 50%" /><Caption shade t="Automated liquid handling in a drug-discovery lab" /></AbsoluteFill>;

export type ShotProps = {at: number; dur: number};
type Shot = {id: string; a: number; b: number; C: React.FC<ShotProps>};

export const SHOTS: Shot[] = [
  {id: 'P2-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent over the campus (cardout/CardExit)
  {id: 'P2-002 campus', a: NEXT_IN, b: 10.6, C: Campus},           // starts under the card's dissolve
  {id: 'P2-003 takeoff', a: 10.6, b: 57.75, C: Takeoff},
  {id: 'P2-007 tested', a: 57.75, b: 72.0, C: Tested},
  {id: 'P2-009 log', a: 72.0, b: 78.9, C: ApprovalLog},
  {id: 'P2-010a minuteman', a: 78.9, b: 88.7, C: Control},
  {id: 'P2-010b park', a: 88.7, b: 92.75, C: Park},
  {id: 'P2-011 racing', a: 92.75, b: 99.4, C: Racing},
  {id: 'P2-013a paper', a: 99.4, b: 112.9, C: PaperLattice},
  {id: 'P2-013b lattice', a: 112.9, b: 116.55, C: Lattice},
  {id: 'P2-014a tls', a: 116.55, b: 118.55, C: Tls},
  {id: 'P2-014b grid', a: 118.55, b: 121.3, C: Grid},
  {id: 'P2-015 statements', a: 121.3, b: 147.4, C: PaperStatements},
  {id: 'P2-017 micrograph', a: 147.4, b: 154.95, C: Lab},
  {id: 'P2-018 mirror', a: 154.95, b: 164.55, C: Mirror},
  {id: 'P2-019a holes', a: 164.55, b: 171.95, C: Holes},
  {id: 'P2-019b swarm+sea', a: 171.95, b: 179.95, C: SwarmSea},
  {id: 'P2-020 crowd', a: 179.95, b: 188.7, C: Crowd},
  {id: 'L46a perdix', a: 188.7, b: 194.0, C: Autonomy},
  {id: 'L46b uncrewed', a: 194.0, b: 198.1, C: Uncrewed},
  {id: 'L46c rivals', a: 198.1, b: 204.433, C: Rivals},
];
