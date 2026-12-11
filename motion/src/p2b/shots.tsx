// The P2B cut: one row per shot, a/b = start/end in span seconds (Part time - 203.963), cut on the recorded words. L47 re-take (RSI paper, +13.453 s): L47 cuts remapped to the new take's words, P2-023b pacing chart added, every later shot +13.453 s.
// v05 (11 Dec, verification sentences): L51 L53 L55 re-recorded (+8.176 / +4.780 / +7.105 s). CTBT network beat inside P2-028;
// P2-029b sensors and P2-030b proof added (testing split around it); incident channel inside P2-034; L57+ shots +20.062 s.
import React from 'react';
import {Template} from './Template';
import {Gate} from './Gate';
import {Pacing} from './Pacing';
import {Pact} from './Pact';
import {Chip} from './Chip';
import {Clusters, Egress} from './Map';
import {Testing} from './Testing';
import {Proof} from './Proof';
import {Sensor} from './Sensor';
import {PactGlobe, DawnGlobe} from './Globe';
import {Ruler} from './Ruler';
import {Dividend} from './Dividend';
import {Pfd} from './Pfd';
import {Coin, Commerce, Dna, Juneau, Launch, Pentagon, Plant, Pumpjack, Trail, Water, Weights, Whistle, WhiteHouse, Work} from './Footage';

type Shot = {id: string; a: number; b: number; C: React.FC};

export const SHOTS: Shot[] = [
  {id: 'P2-021 template', a: 0, b: 11.02, C: Template},
  {id: 'P2-022a government', a: 11.02, b: 14.76, C: WhiteHouse},
  {id: 'P2-022b export controls', a: 14.76, b: 18.55, C: Commerce},
  {id: 'P2-022c permits', a: 18.55, b: 20.41, C: Plant},
  {id: 'P2-022d contracts', a: 20.41, b: 23.6, C: Pentagon},
  {id: 'P2-023 gate', a: 23.6, b: 32.1, C: Gate},
  {id: 'P2-023b pacing', a: 32.1, b: 46.7, C: Pacing},
  {id: 'P2-024 pact', a: 46.7, b: 58.753, C: () => <Pact stage="intro" at={46.7} />},
  {id: 'P2-026 chip', a: 58.753, b: 72.453, C: Chip},
  {id: 'P2-028 clusters', a: 72.453, b: 84.35, C: Clusters},
  {id: 'P2-029 egress', a: 84.35, b: 87.95, C: Egress},
  {id: 'P2-029b sensors', a: 87.95, b: 96.85, C: Sensor},
  {id: 'P2-030 testing', a: 96.85, b: 111.95, C: () => <Testing at={96.85} />},
  {id: 'P2-030b proof', a: 111.95, b: 117.45, C: Proof},
  {id: 'P2-030 testing (2)', a: 117.45, b: 126.913, C: () => <Testing at={117.45} />},
  {id: 'P2-033a weights', a: 126.913, b: 132.223, C: Weights},
  {id: 'P2-033b whistleblowers', a: 132.223, b: 135.473, C: Whistle},
  {id: 'P2-033c dna', a: 135.473, b: 138.183, C: Dna},
  {id: 'P2-033d grids water', a: 138.183, b: 142.553, C: Water},
  {id: 'P2-033e launch', a: 142.553, b: 146.113, C: Launch},
  {id: 'P2-034 globe', a: 146.113, b: 181.853, C: PactGlobe},
  {id: 'P2-037 ruler', a: 181.853, b: 187.515, C: () => <Ruler stage="pact" at={181.853} />},
  {id: 'P2-038a pact domestic', a: 187.515, b: 191.365, C: () => <Pact stage="domestic" at={187.515} />},
  {id: 'P2-038b work', a: 191.365, b: 199.415, C: () => <Work cuts={[3.0, 5.6]} />},
  {id: 'P2-039 pumpjacks', a: 199.415, b: 207.315, C: Pumpjack},
  {id: 'P2-040 ruler 2030', a: 207.315, b: 216.215, C: () => <Ruler stage="laws" at={207.315} />},
  {id: 'P2-041 dividend', a: 216.215, b: 240.615, C: Dividend},
  {id: 'P2-043 trail crew', a: 240.615, b: 245.865, C: Trail},
  {id: 'P2-044 alaska', a: 245.865, b: 250.015, C: Juneau},
  {id: 'P2-045 pfd', a: 250.015, b: 261.915, C: Pfd},
  {id: 'P2-047 pact complete', a: 261.915, b: 272.015, C: () => <Pact stage="complete" at={261.915} />},
  {id: 'P2-048 globe dawn', a: 272.015, b: 279.915, C: DawnGlobe},
  {id: 'P2-049 coin', a: 279.915, b: 284.895, C: Coin},
];
