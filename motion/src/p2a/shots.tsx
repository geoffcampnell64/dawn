// The P2A cut: one row per shot, start/end in Part Two seconds, landing on the recorded words.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, CARD_END, NEXT_IN} from './Card';
import {Takeoff} from './Takeoff';
import {Tested} from './Tested';
import {ApprovalLog, Lattice, Tls} from './Diagrams';
import {Racing} from './Threads';                                // P2-011: run threads (v05; the v03 dot grid stays in Diagrams as RacingGrid)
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
  {id: 'P2-003 takeoff+lineage', a: 10.6, b: 57.75, C: Takeoff},   // Minds -> lineage (21.63-52.99) -> Minds, one continuous shot
  {id: 'P2-007 tested', a: 57.75, b: 71.493, C: Tested},
  {id: 'P2-009 log', a: 71.493, b: 78.106, C: ApprovalLog},
  {id: 'P2-010a minuteman', a: 78.106, b: 88.29, C: Control},
  {id: 'P2-010b park', a: 88.29, b: 92.51, C: Park},
  {id: 'P2-011 racing', a: 92.51, b: 98.93, C: Racing},
  {id: 'P2-013a paper', a: 98.93, b: 112.43, C: PaperLattice},
  {id: 'P2-013b lattice', a: 112.43, b: 116.08, C: Lattice},
  {id: 'P2-014a tls', a: 116.08, b: 118.08, C: Tls},
  {id: 'P2-014b grid', a: 118.08, b: 120.83, C: Grid},
  {id: 'P2-015 statements', a: 120.83, b: 146.93, C: PaperStatements},
  {id: 'P2-017 micrograph', a: 146.93, b: 154.48, C: Lab},
  {id: 'P2-018 mirror', a: 154.48, b: 164.08, C: Mirror},
  {id: 'P2-019a holes', a: 164.08, b: 171.48, C: Holes},
  {id: 'P2-019b swarm+sea', a: 171.48, b: 179.48, C: SwarmSea},
  {id: 'P2-020 crowd', a: 179.48, b: 188.23, C: Crowd},
  {id: 'L46a perdix', a: 188.23, b: 193.53, C: Autonomy},
  {id: 'L46b uncrewed', a: 193.53, b: 197.63, C: Uncrewed},
  {id: 'L46c rivals', a: 197.63, b: 203.963, C: Rivals},
];
