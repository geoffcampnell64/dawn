// The P2B cut: one row per shot, a/b = start/end in span seconds (Part time - 203.963), cut on the recorded words. L47 re-take (RSI paper, +13.453 s): L47 cuts remapped to the new take's words, P2-023b pacing chart added, every later shot +13.453 s.
// v05 (11 Dec, verification sentences): L51 L53 L55 re-recorded (+8.176 / +4.780 / +7.105 s). CTBT network beat inside P2-028;
// P2-029b sensors and P2-030b proof added (testing split around it); incident channel inside P2-034; L57+ shots +20.062 s.
import React from 'react';
import {D49, cue} from './kit';
import {Template} from './Template';
import {Gate} from './Gate';
import {Pacing} from './Pacing';
import {Pact} from './Pact';
import {Chip} from './Chip';
import {Clusters, Egress} from './Map';
import {SixtyDays, Testing} from './Testing';
import {Proof} from './Proof';
import {Sensor} from './Sensor';
import {PactGlobe, DawnGlobe} from './Globe';
import {Ruler} from './Ruler';
import {Dividend} from './Dividend';
import {Pfd} from './Pfd';
import {Coin, Commerce, Dna, Juneau, Launch, Pentagon, Plant, Pumpjack, Trail, Water, Weights, Whistle, WhiteHouse, Work} from './Footage';

// v06 (11 Dec): L47 re-take ("in December 2026"): L47 cuts re-landed on its words; every shot from L49 on + D49 (+1.202 s).
type Shot = {id: string; a: number; b: number; C: React.FC};

export const SHOTS: Shot[] = [
  {id: 'P2-021 template', a: 0, b: 11.18, C: Template},
  {id: 'P2-022a government', a: 11.18, b: 15.04, C: WhiteHouse},
  {id: 'P2-022b export controls', a: 15.04, b: 18.71, C: Commerce},
  {id: 'P2-022c permits', a: 18.71, b: 20.56, C: Plant},
  {id: 'P2-022d contracts', a: 20.56, b: 23.68, C: Pentagon},
  {id: 'P2-023 gate', a: 23.68, b: 32.16, C: Gate},
  {id: 'P2-023b pacing', a: 32.16, b: 46.7 + D49, C: Pacing},
  {id: 'P2-024 pact', a: 46.7 + D49, b: 58.753 + D49, C: () => <Pact stage="intro" at={46.7 + D49} />},
  {id: 'P2-026 chip', a: 58.753 + D49, b: 72.453 + D49, C: Chip},
  {id: 'P2-028 clusters', a: 72.453 + D49, b: 84.35 + D49, C: Clusters},
  {id: 'P2-029 egress', a: 84.35 + D49, b: 87.95 + D49, C: Egress},
  {id: 'P2-029b sensors', a: 87.95 + D49, b: 96.85 + D49, C: Sensor},
  {id: 'P2-030 testing', a: 96.85 + D49, b: 111.95 + D49, C: Testing},
  {id: 'P2-030b proof', a: 111.95 + D49, b: 117.45 + D49, C: Proof},
  {id: 'P2-030c sixty days', a: 117.45 + D49, b: 126.913 + D49, C: SixtyDays},
  {id: 'P2-033a weights', a: 126.913 + D49, b: 132.223 + D49, C: Weights},
  {id: 'P2-033b whistleblowers', a: 132.223 + D49, b: 135.473 + D49, C: Whistle},
  {id: 'P2-033c dna', a: 135.473 + D49, b: 138.183 + D49, C: Dna},
  {id: 'P2-033d grids water', a: 138.183 + D49, b: 142.553 + D49, C: Water},
  {id: 'P2-033e launch', a: 142.553 + D49, b: 146.113 + D49, C: Launch},
  {id: 'P2-034 globe', a: 146.113 + D49, b: 181.853 + D49, C: PactGlobe},
  {id: 'P2-037 ruler', a: 181.853 + D49, b: 187.515 + D49, C: () => <Ruler stage="pact" at={181.853 + D49} />},
  {id: 'P2-038a pact domestic', a: 187.515 + D49, b: 191.365 + D49, C: () => <Pact stage="domestic" at={187.515 + D49} />},
  {id: 'P2-038b work', a: 191.365 + D49, b: 199.415 + D49, C: () => <Work cuts={[cue('L57', 'economy') - 0.08 - (191.365 + D49), cue('L57', 'machines') - 0.08 - (191.365 + D49)]} />},
  {id: 'P2-039 pumpjacks', a: 199.415 + D49, b: 207.315 + D49, C: Pumpjack},
  {id: 'P2-040 ruler 2030', a: 207.315 + D49, b: 216.215 + D49, C: () => <Ruler stage="laws" at={207.315 + D49} />},
  {id: 'P2-041 dividend', a: 216.215 + D49, b: 240.615 + D49, C: Dividend},
  {id: 'P2-043 trail crew', a: 240.615 + D49, b: 245.865 + D49, C: Trail},
  {id: 'P2-044 alaska', a: 245.865 + D49, b: 250.015 + D49, C: Juneau},
  {id: 'P2-045 pfd', a: 250.015 + D49, b: 261.915 + D49, C: Pfd},
  {id: 'P2-047 pact complete', a: 261.915 + D49, b: 272.015 + D49, C: () => <Pact stage="complete" at={261.915 + D49} />},
  {id: 'P2-048 globe dawn', a: 272.015 + D49, b: 279.915 + D49, C: DawnGlobe},
  {id: 'P2-049 coin', a: 279.915 + D49, b: 284.895 + D49, C: Coin},
];
