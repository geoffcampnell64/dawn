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
import {DualUseList} from './DualUse';                           // N25: the dual-use list (batch 4: held to be read)
import {DesignEngine} from './DesignEngine';                     // batch 4: P2-017 one design engine, two targets
import {C2Battle, SeaGiuk} from './DualUseMaps';                 // review 7 batch 4: real-ground C2 battlefield + GIUK sensor chart
import {FeedsTailored, Handover} from './DualUseHumans';          // review 7 batch 4: one synthetic presenter per viewer + the command hand-off
import {Caption, Clip, W2, W43, lineStart, pcue} from './kit';
import {Leaked, ReadLittle} from './Dec26';                  // 11 Dec L41 re-take: P2-007b, P2-009b

// real footage, graded with tools/gen/finish_clip.py into public/p2a (sources: docs/sources_P2.md)
const Park: React.FC<ShotProps> = () => <Clip src="p2a/park.mp4" push={0.04} origin="50% 55%" rate={0.985} />;   // 12 Dec: the paced shot is 107 frames, the clip 106: played at 0.985 so it never holds its last frame
const Grid: React.FC<ShotProps> = () => <AbsoluteFill><Clip src="p2a/grid.mp4" push={0.04} origin="55% 50%" /><Caption shade t="Transmission lines and a substation" /></AbsoluteFill>;

export type ShotProps = {at: number; dur: number};
// a/b = start/end on the Part Two timeline (11 Dec re-takes). `w` = time warp for shots cut on an earlier take: [new Part time,
// old Part time] anchors on the recorded words (piecewise linear; the shot is rendered at the old time, frozen per frame);
// `o` = the old start for shots that simply moved (constant offset). Shots with neither play as cut.
export type Shot = {id: string; a: number; b: number; C: React.FC<ShotProps>; w?: [number, number][]; o?: number};

// 11 Dec: L41 re-recorded with two new sentences (P2-007b leaked answer, P2-009b read very little); L41 shots re-landed on the
// new words; everything from L43 on moved by D43 (= +17.92 s) against the take it was cut on (old L43 start 99.019).
// 12 Dec pacing: numbers on the old Part timeline go through W2; the L43+ numbers (pre-11 Dec take) through W43 (= W2(x + 17.92)).
const IN_DEC = pcue('L41', 'December') - 0.42, IT_CAN = pcue('L41', 'weaken') - 0.44, OR = pcue('L41', 'Or', 2) - 0.062, ANTH2 = pcue('L41', 'Anthropic', 2) - 0.1;
const SOME = pcue('L41', 'Some', 2) - 0.1, PEOPLE = pcue('L41', 'People', 2) - 0.185, IN_SIM = pcue('L41', 'simulation') - 0.565, END41 = lineStart('L43') - 0.089;
// 12 Dec: mv shots now get the paced Part time as `at` too (their own numbers are wrapped in W43), so mv = nw
const mv = (id: string, a: number, b: number, C: React.FC<ShotProps>): Shot => ({id, a: W43(a), b: W43(b), C});
// same cut points, but the shot gets the NEW Part time as `at` (its cues are pcue() words)
const nw = (id: string, a: number, b: number, C: React.FC<ShotProps>): Shot => ({id, a: W43(a), b: W43(b), C});

export const SHOTS: Shot[] = [
  {id: 'P2-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent over the campus (cardout/CardExit)
  {id: 'P2-002 stretch', a: NEXT_IN, b: W2(10.6), C: Stretch},         // starts under the card's dissolve; dives into P2-003's first mind (audit R1: no campus reuse)
  {id: 'P2-003 takeoff+lineage', a: W2(10.6), b: W2(57.75), C: Takeoff},   // Minds -> lineage (21.63-52.99) -> Minds, one continuous shot
  {id: 'P2-007 unseen (test light)', a: W2(57.75), b: IN_DEC, C: Unseen,                 // review 5 N16-N17, to the sprawl after "tested."
    w: [[W2(57.75), 57.75], [pcue('L41', 'hard'), 60.2], [pcue('L41', 'happening'), 61.44], [pcue('L41', 'learn'), 62.99], [pcue('L41', 'tested'), 65.31], [IN_DEC, 65.9]]},
  {id: 'P2-007b leaked answer', a: IN_DEC, b: IT_CAN, C: Leaked},                     // 11 Dec: report p.34, 59% real vs 17% test-looking
  {id: 'P2-008 unseen (successor, copy)', a: IT_CAN, b: OR, C: Unseen,              // review 5 N18-N19
    w: [[IT_CAN, 66.0], [pcue('L41', 'weaken'), 66.31], [pcue('L41', 'safety'), 66.86], [pcue('L41', 'successor'), 67.95], [pcue('L41', 'copy'), 69.0],
      [pcue('L41', 'somewhere'), 69.64], [pcue('L41', 'never'), 70.31], [pcue('L41', 'be', 4), 70.88], [OR, 71.493]]},   // 'be' 4 = "be." (was never + 0.68)
  {id: 'P2-009 approvals', a: OR, b: ANTH2, C: Approvals,                             // review 5 N20
    w: [[OR, 71.493], [pcue('L41', 'approving'), 73.72], [pcue('L41', 'longer') - 0.16, 75.0], [pcue('L41', 'approval'), 76.44], [ANTH2, 78.106]]},
  {id: 'P2-009b read very little', a: ANTH2, b: SOME, C: ReadLittle},                // 11 Dec: report p.11 + the reader under the agents' stream
  {id: 'P2-010a catastrophe', a: SOME, b: PEOPLE, C: Catastrophe,                     // review 5 N21
    w: [[SOME, 78.106], [pcue('L41', 'Some', 2), 78.275], [pcue('L41', 'others'), 80.995], [pcue('L41', 'takes'), 81.995], [pcue('L41', 'good'), 84.275],
      [pcue('L41', 'using'), 86.195], [pcue('L41', 'each'), 87.395], [PEOPLE, 88.29]]},
  {id: 'P2-010b park', a: PEOPLE, b: IN_SIM, C: Park, o: 88.29},
  {id: 'P2-011 racing', a: IN_SIM, b: END41, C: Racing,
    w: [[IN_SIM, 92.51], [pcue('L41', 'lost'), 96.12], [pcue('L41', 'nearly'), 96.915], [pcue('L41', 'half'), 97.235], [END41, 98.93]]},
  {...mv('P2-013a paper+lattice', 98.93, 115.30, PaperLattice), a: END41},   // 12 Dec: starts on END41 (0.089 s before L43, as cut); W43(98.93) fell 0.04 s earlier in the stretched gap   // v06: paper pushed left, lattice toy model beside it (N22); absorbs old P2-013b; title held to the cut (N23)
  mv('P2-014a tls', 115.30, 118.08, Tls),
  mv('P2-014b grid', 118.08, 120.83, Grid),
  mv('P2-015 statements', 120.83, 147.45, PaperStatements),   // v06: every highlight held >= 1.2 s (N23)
  {id: 'P2-017 design', a: W43(147.45), b: W43(154.48), C: DesignEngine},   // batch 4: one engine, the target swings from a disease protein to human cells (live word cues)
  mv('P2-018 mirror', 154.48, 164.08, Mirror),                // N24: abundance contrast added
  mv('P2-019a holes', 164.08, 167.83, Holes),                // batch 4: ends 0.5 s after the attack path lands; the list takes the rest
  {id: 'P2-019b dual-use list', a: W43(167.83), b: W43(171.48), C: DualUseList},   // N25; batch 4: in on 'just as fast for attackers', held 3.65 s to 'Drone'
  nw('P2-019c swarm C2', 171.48, 174.72, C2Battle),           // batch 4: C2 screen on real terrain, APP-6 units, swarm tracks, moving front (was SwarmC2)
  nw('P2-019d transparent sea', 174.72, 179.48, SeaGiuk),    // batch 4: GIUK bathymetric chart, arrays + cable sensing, every sub held (was TransparentSea)
  nw('P2-020 feeds', 179.48, 188.23, FeedsTailored),         // batch 4: one synthetic presenter, a video per viewer, the AI plan, small group vs state (was FeedsDeepfake)
  mv('L46a perdix', 188.23, 193.53, Autonomy),
  mv('L46b uncrewed', 193.53, 197.63, Uncrewed),
  nw('L46c handover', 197.63, 203.963, Handover),            // batch 4: command console, rival delegates, decision window collapses, 4-stage hand-off (was RaceHandover)
];
