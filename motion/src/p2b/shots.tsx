// The P2B cut: one row per shot, a/b = start/end in span seconds (Part time - 203.963), cut on the recorded words.
import React from 'react';
import {Template} from './Template';
import {Gate} from './Gate';
import {Pact} from './Pact';
import {Chip} from './Chip';
import {Clusters, Egress} from './Map';
import {Testing} from './Testing';
import {PactGlobe, DawnGlobe} from './Globe';
import {Ruler} from './Ruler';
import {Dividend} from './Dividend';
import {Pfd} from './Pfd';
import {Coin, Commerce, Dna, Juneau, Launch, Pentagon, Plant, Pumpjack, Trail, Water, Weights, Whistle, WhiteHouse, Work} from './Footage';

type Shot = {id: string; a: number; b: number; C: React.FC};

export const SHOTS: Shot[] = [
  {id: 'P2-021 template', a: 0, b: 11.1, C: Template},
  {id: 'P2-022a government', a: 11.1, b: 15.0, C: WhiteHouse},
  {id: 'P2-022b export controls', a: 15.0, b: 18.7, C: Commerce},
  {id: 'P2-022c permits', a: 18.7, b: 20.65, C: Plant},
  {id: 'P2-022d contracts', a: 20.65, b: 23.8, C: Pentagon},
  {id: 'P2-023 gate', a: 23.8, b: 32.4, C: Gate},
  {id: 'P2-024 pact', a: 32.4, b: 45.3, C: () => <Pact stage="intro" at={32.4} />},
  {id: 'P2-026 chip', a: 45.3, b: 59.0, C: Chip},
  {id: 'P2-028 clusters', a: 59.0, b: 69.9, C: Clusters},
  {id: 'P2-029 egress', a: 69.9, b: 75.2, C: Egress},
  {id: 'P2-030 testing', a: 75.2, b: 100.0, C: Testing},
  {id: 'P2-033a weights', a: 100.0, b: 105.55, C: Weights},
  {id: 'P2-033b whistleblowers', a: 105.55, b: 108.8, C: Whistle},
  {id: 'P2-033c dna', a: 108.8, b: 111.75, C: Dna},
  {id: 'P2-033d grids water', a: 111.75, b: 116.2, C: Water},
  {id: 'P2-033e launch', a: 116.2, b: 119.7, C: Launch},
  {id: 'P2-034 globe', a: 119.7, b: 148.4, C: PactGlobe},
  {id: 'P2-037 ruler', a: 148.4, b: 154.0, C: () => <Ruler stage="pact" at={148.4} />},
  {id: 'P2-038a pact domestic', a: 154.0, b: 157.85, C: () => <Pact stage="domestic" at={154.0} />},
  {id: 'P2-038b work', a: 157.85, b: 165.9, C: () => <Work cuts={[3.0, 5.6]} />},
  {id: 'P2-039 pumpjacks', a: 165.9, b: 173.8, C: Pumpjack},
  {id: 'P2-040 ruler 2030', a: 173.8, b: 182.7, C: () => <Ruler stage="laws" at={173.8} />},
  {id: 'P2-041 dividend', a: 182.7, b: 207.1, C: Dividend},
  {id: 'P2-043 trail crew', a: 207.1, b: 212.35, C: Trail},
  {id: 'P2-044 alaska', a: 212.35, b: 216.5, C: Juneau},
  {id: 'P2-045 pfd', a: 216.5, b: 228.4, C: Pfd},
  {id: 'P2-047 pact complete', a: 228.4, b: 238.5, C: () => <Pact stage="complete" at={228.4} />},
  {id: 'P2-048 globe dawn', a: 238.5, b: 246.4, C: DawnGlobe},
  {id: 'P2-049 coin', a: 246.4, b: 251.38, C: Coin},
];
