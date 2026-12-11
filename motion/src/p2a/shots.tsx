// The P2A cut: one row per shot, start/end in Part Two seconds, landing on the recorded words.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, CARD_END, NEXT_IN} from './Card';
import {Takeoff} from './Takeoff';
import {Unseen} from './Unseen';                              // N16-N19: the test light, the successor's plan, the slip-out
import {Approvals} from './Approvals';                        // N20: the people's desk, papers piling up, stamping faster
import {Catastrophe} from './Catastrophe';                    // N21: mini burst of bad paths -> the glass over the Earth
import {Stretch} from './Stretch';                            // P2-002: the takeoff stretch (replaces the reused Part One campus)
import {Tls} from './Diagrams';
import {Racing} from './Threads';                                // P2-011: run threads (v05; the v03 dot grid stays in Diagrams as RacingGrid)
import {Holes, Mirror} from './Diagrams2';
import {PaperLattice, PaperStatements} from './Papers';
import {Autonomy, Uncrewed} from './Fallbacks';
import {DualUseList} from './DualUse';                           // N25: the buzz-through dual-use list
import {FeedsDeepfake, PathogenDesign, RaceHandover, SwarmC2, TransparentSea} from './Reworks';   // v06 reworks (N26-N29 + P2-017 reuse)
import {Caption, Clip} from './kit';

// real footage, graded with tools/gen/finish_clip.py into public/p2a (sources: docs/sources_P2.md)
const Park: React.FC<ShotProps> = () => <Clip src="p2a/park.mp4" push={0.04} origin="50% 55%" />;
const Grid: React.FC<ShotProps> = () => <AbsoluteFill><Clip src="p2a/grid.mp4" push={0.04} origin="55% 50%" /><Caption shade t="Transmission lines and a substation" /></AbsoluteFill>;

export type ShotProps = {at: number; dur: number};
type Shot = {id: string; a: number; b: number; C: React.FC<ShotProps>};

export const SHOTS: Shot[] = [
  {id: 'P2-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent over the campus (cardout/CardExit)
  {id: 'P2-002 stretch', a: NEXT_IN, b: 10.6, C: Stretch},         // starts under the card's dissolve; dives into P2-003's first mind (audit R1: no campus reuse)
  {id: 'P2-003 takeoff+lineage', a: 10.6, b: 57.75, C: Takeoff},   // Minds -> lineage (21.63-52.99) -> Minds, one continuous shot
  {id: 'P2-007 unseen', a: 57.75, b: 71.493, C: Unseen},            // review 5 N16-N19
  {id: 'P2-009 approvals', a: 71.493, b: 78.106, C: Approvals},     // review 5 N20
  {id: 'P2-010a catastrophe', a: 78.106, b: 88.29, C: Catastrophe}, // review 5 N21
  {id: 'P2-010b park', a: 88.29, b: 92.51, C: Park},
  {id: 'P2-011 racing', a: 92.51, b: 98.93, C: Racing},
  {id: 'P2-013a paper+lattice', a: 98.93, b: 115.30, C: PaperLattice},   // v06: paper pushed left, lattice toy model beside it (N22); absorbs old P2-013b; title held to the cut (N23)
  {id: 'P2-014a tls', a: 115.30, b: 118.08, C: Tls},
  {id: 'P2-014b grid', a: 118.08, b: 120.83, C: Grid},
  {id: 'P2-015 statements', a: 120.83, b: 147.45, C: PaperStatements},   // v06: every highlight held >= 1.2 s (N23)
  {id: 'P2-017 design', a: 147.45, b: 154.48, C: PathogenDesign},        // reuse fix: one design engine, two uses (was the Pixabay 76395 clip shared with P3-010)
  {id: 'P2-018 mirror', a: 154.48, b: 164.08, C: Mirror},                // N24: abundance contrast added
  {id: 'P2-019a holes', a: 164.08, b: 169.50, C: Holes},
  {id: 'P2-019b dual-use list', a: 169.50, b: 171.48, C: DualUseList},   // N25
  {id: 'P2-019c swarm C2', a: 171.48, b: 174.72, C: SwarmC2},            // N26: command-and-control board
  {id: 'P2-019d transparent sea', a: 174.72, b: 179.48, C: TransparentSea},   // N27: the ocean goes transparent
  {id: 'P2-020 feeds', a: 179.48, b: 188.23, C: FeedsDeepfake},          // N28: tailored deepfake feeds (was the crowd network motif)
  {id: 'L46a perdix', a: 188.23, b: 193.53, C: Autonomy},
  {id: 'L46b uncrewed', a: 193.53, b: 197.63, C: Uncrewed},
  {id: 'L46c handover', a: 197.63, b: 203.963, C: RaceHandover},         // N29: the command-chair domino cascade (was the rivals network motif)
];
