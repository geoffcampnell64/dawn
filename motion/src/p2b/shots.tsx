// The P2B cut: one row per shot, a/b = start/end in span seconds (Part time - 203.963), cut on the recorded words. L47 re-take (RSI paper, +13.453 s): L47 cuts remapped to the new take's words, P2-023b pacing chart added, every later shot +13.453 s.
// v05 (11 Dec, verification sentences): L51 L53 L55 re-recorded (+8.176 / +4.780 / +7.105 s). CTBT network beat inside P2-028;
// P2-029b sensors and P2-030b proof added (testing split around it); incident channel inside P2-034; L57+ shots +20.062 s.
import React from 'react';
import {D49, D53, D55, P2B_AT, cue, ws} from './kit';
import lines from '../../../vo/P2/lines.json';
import {Delay, Metr, METR_AT, METR_END} from './Dec26';   // 11 Dec re-takes: L47 delay + 14-day wait, L53 METR access
import {Template} from './Template';
import {Gate} from './Gate';
import {Pacing, PACING_AT} from './Pacing';
import {Pact} from './Pact';
import {Chip} from './Chip';
import {Clusters, Egress} from './Map';
import {SixtyDays, Testing} from './Testing';
import {Proof} from './Proof';
import {Sensor} from './Sensor';
import {DawnGlobe} from './Globe';
import {PactMap} from './PactMap';            // batch 4: the Pact globe re-framed (north-polar view: all of the US and China)
import {Ruler} from './Ruler';
import {Dividend} from './Dividend';
import {Pfd} from './Pfd';
import {Coin, Commerce, Dna, Juneau, Launch, Pentagon, Plant, Pumpjack, Trail, Water, Weights, Whistle, WhiteHouse, Work} from './Footage';

// v07 (11 Dec, later): L41 re-take moves P2B_AT to 221.883; L47 re-take #2 (delay + 14-day wait, P2-023c); L53 METR sentence (P2-030d), L53 rest + D53, L55+ + D55.
// v06 (11 Dec): L47 re-take ("in December 2026"): L47 cuts re-landed on its words; every shot from L49 on + D49 (+1.202 s).
// 12 Dec pacing: every number below is an OLD span time (the 11 Dec D49/D53/D55 shifts included); ws() lands it on the paced span.
type Shot = {id: string; a: number; b: number; C: React.FC};
const L61 = lines.lines.find((l) => l.line === 'L61')!, L61_END = L61.start + L61.dur - P2B_AT;   // = P2B_END - 2 (P2B.tsx)

export const SHOTS: Shot[] = [
  {id: 'P2-021 template', a: 0, b: ws(11.02), C: Template},
  {id: 'P2-022a government', a: ws(11.02), b: ws(14.80), C: WhiteHouse},           // 11 Dec L47 re-take: cuts re-landed on its words
  {id: 'P2-022b export controls', a: ws(14.80), b: ws(18.47), C: Commerce},
  {id: 'P2-022c permits', a: ws(18.47), b: ws(20.48), C: Plant},
  {id: 'P2-022d contracts', a: ws(20.48), b: ws(23.52), C: Pentagon},
  {id: 'P2-023 gate', a: ws(23.52), b: cue('L47', 'December') - 0.2, C: Gate},
  {id: 'P2-023c delay + 14-day wait', a: cue('L47', 'December') - 0.2, b: PACING_AT, C: Delay},   // 11 Dec: R&D Risk Update pp. 20-21 + calendar
  {id: 'P2-023b pacing', a: PACING_AT, b: ws(46.7 + D49), C: Pacing},
  {id: 'P2-024 pact', a: ws(46.7 + D49), b: ws(58.753 + D49), C: () => <Pact stage="intro" at={ws(46.7 + D49)} />},
  {id: 'P2-026 chip', a: ws(58.753 + D49), b: ws(72.453 + D49), C: Chip},
  {id: 'P2-028 clusters', a: ws(72.453 + D49), b: ws(84.35 + D49), C: Clusters},
  {id: 'P2-029 egress', a: ws(84.35 + D49), b: ws(87.95 + D49), C: Egress},
  {id: 'P2-029b sensors', a: ws(87.95 + D49), b: ws(96.85 + D49), C: Sensor},
  {id: 'P2-030 testing', a: ws(96.85 + D49), b: ws(111.95 + D49), C: Testing},
  {id: 'P2-030b proof', a: ws(111.95 + D49), b: ws(117.45 + D49), C: Proof},
  {id: 'P2-030c sixty days', a: ws(117.45 + D49), b: METR_AT, C: SixtyDays},
  {id: 'P2-030d METR access', a: METR_AT, b: METR_END, C: Metr},          // 11 Dec L53 re-take: R&D Risk Update p. 21 + the evaluators inside the lab
  // 12 Dec: P2-033a starts on METR_END ("Most" - 0.196, = 126.913 + D49 + D53 on the old span); ws() of it fell in the new pause before "Most"
  {id: 'P2-033a weights', a: METR_END, b: ws(132.223 + D49 + D53), C: Weights},
  {id: 'P2-033b whistleblowers', a: ws(132.223 + D49 + D53), b: ws(135.473 + D49 + D53), C: Whistle},
  {id: 'P2-033c dna', a: ws(135.473 + D49 + D53), b: ws(138.183 + D49 + D53), C: Dna},
  {id: 'P2-033d grids water', a: ws(138.183 + D49 + D53), b: ws(142.553 + D49 + D53), C: Water},
  {id: 'P2-033e launch', a: ws(142.553 + D49 + D53), b: ws(146.113 + D49 + D55), C: Launch},
  {id: 'P2-034 globe', a: ws(146.113 + D49 + D55), b: ws(181.853 + D49 + D55), C: PactMap},
  {id: 'P2-037 ruler', a: ws(181.853 + D49 + D55), b: ws(187.515 + D49 + D55), C: () => <Ruler stage="pact" at={ws(181.853 + D49 + D55)} />},
  {id: 'P2-038a pact domestic', a: ws(187.515 + D49 + D55), b: ws(191.365 + D49 + D55), C: () => <Pact stage="domestic" at={ws(187.515 + D49 + D55)} />},
  {id: 'P2-038b work', a: ws(191.365 + D49 + D55), b: ws(199.415 + D49 + D55), C: () => <Work cuts={[cue('L57', 'economy') - 0.08 - ws(191.365 + D49 + D55), cue('L57', 'machines') - 0.08 - ws(191.365 + D49 + D55)]} />},
  {id: 'P2-039 oil (curse)', a: ws(199.415 + D49 + D55), b: ws(207.315 + D49 + D55), C: () => <Pumpjack cut={cue('L57', 'after') - 0.12 - ws(199.415 + D49 + D55)} />},   // batch 4: refinery -> oil field, cut on "after"
  {id: 'P2-040 ruler 2030', a: ws(207.315 + D49 + D55), b: ws(216.215 + D49 + D55), C: () => <Ruler stage="laws" at={ws(207.315 + D49 + D55)} />},
  {id: 'P2-041 dividend', a: ws(216.215 + D49 + D55), b: ws(240.615 + D49 + D55), C: Dividend},
  {id: 'P2-043 civic work', a: ws(240.615 + D49 + D55), b: ws(245.865 + D49 + D55), C: () => <Trail cut={cue('L59', 'because') - 2 / 24 - ws(240.615 + D49 + D55)} />},   // v8: preschool -> trail crew just before "because"
  {id: 'P2-044 alaska', a: ws(245.865 + D49 + D55), b: ws(250.015 + D49 + D55), C: Juneau},
  {id: 'P2-045 pfd', a: ws(250.015 + D49 + D55), b: ws(261.915 + D49 + D55), C: Pfd},
  // 11 Dec (2) L61 re-take ("…follows one of the simulated runs where they do, and where the luck holds as well."): its two inner cuts
  // re-landed on the new words (between "supposition" and "China"; 0.37 s before "The rest"); the coin runs to the new end
  {id: 'P2-047 pact complete', a: ws(261.915 + D49 + D55), b: cue('L61', 'China', 2) - 0.27, C: () => <Pact stage="complete" at={ws(261.915 + D49 + D55)} />},
  {id: 'P2-048 globe dawn', a: cue('L61', 'China', 2) - 0.27, b: cue('L61', 'rest') - 0.53, C: DawnGlobe},
  {id: 'P2-049 coin', a: cue('L61', 'rest') - 0.53, b: L61_END + 2.0, C: Coin},
];
