// The P6 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P6/words.json).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Card, CARD_END} from './Card';
import {Emissions, Ppm, Temp} from './Charts';
import {Heat} from './Heat';
import {PactCooling, Termination} from './Code';
import {Basalt, City, Contrails, Forest, Limb, Ocean, Pinatubo, Street, Coral, Dac} from './Footage';
import {Haze} from './Haze';
import {Oae} from './Oae';
import {Boulder, Crush, DeltaIons, FutureSlot, IntoStone, MiningBars, PullOut, SpreadField} from './Weathering';

type Shot = {id: string; a: number; b: number; C: React.FC};
const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;

export const SHOTS: Shot[] = [
  {id: 'P6-001/002 card + measured planet', a: 0, b: CARD_END, C: Card},
  {id: 'P6-003a emissions history', a: CARD_END, b: 16.11, C: () => <Emissions stage="history" at={CARD_END} />},
  {id: 'P6-004/005 temperature, accelerating', a: 16.11, b: 31.95, C: () => <Temp at={16.11} accel />},
  {id: 'P6-003b emissions simulation', a: 31.95, b: 51.69, C: () => <Emissions stage="sim" at={31.95} />},   // L123 re-take (path B wording)
  {id: 'P6-006 wet-bulb map', a: 51.69, b: 67.44, C: at(51.69, Heat)},
  {id: 'P6-007 street', a: 67.44, b: 71.74, C: Street},
  {id: 'P6-008 ocean current', a: 71.74, b: 80.39, C: at(71.74, Ocean)},
  {id: 'P6-009 heat forecast city', a: 80.39, b: 92.14, C: at(80.39, City)},
  {id: 'P6-010 alkalinity (OAE cross-section)', a: 92.14, b: 100.74, C: at(92.14, Oae)},
  {id: 'P6-011 coral nursery', a: 100.74, b: 106.09, C: at(100.74, Coral)},
  {id: 'P6-012 forestry', a: 106.09, b: 115.24, C: () => <Forest at={106.09} src="p6/forestry_alt.mp4" credit="Forestry crew machines chipping thinned wood (Pixabay 141268)" />},
  {id: 'P6-013 787 contrails', a: 115.24, b: 123.26, C: at(115.24, Contrails)},   // to the end of "atmosphere"
  {id: 'P6-013b limb', a: 123.26, b: 126.59, C: at(123.26, Limb)},
  // L129 re-recorded 11 Dec (v07): the SO2 sentence, the managed phase-down; the termination sentence is gone
  {id: 'P6-014 Pinatubo eruption column', a: 126.59, b: 134.86, C: at(126.59, Pinatubo)},          // to "stratosphere,"
  {id: 'P6-015 Pinatubo haze (SAGE II) + cross-section', a: 134.86, b: 140.01, C: at(134.86, Haze)},  // "where it became a haze ... half a degree."
  {id: 'P6-016 held (managed cooling)', a: 140.01, b: 165.51, C: at(140.01, Termination)},          // "In this version ... as carbon dioxide falls."
  {id: 'P6-017 Pact', a: 165.51, b: 172.23, C: at(165.51, PactCooling)},
  {id: 'P6-018 removal', a: 172.23, b: 182.36, C: () => <Emissions stage="removal" at={172.23} />},
  {id: 'P6-019 fans', a: 182.36, b: 186.02, C: at(182.36, Dac)},
  {id: 'P6-020a basalt', a: 186.02, b: 191.18, C: at(186.02, Basalt)},
  // rock weathering, design B "Follow the boulder" (Weathering.tsx; docs/field_design.md)
  {id: 'P6-020b into the stone', a: 191.18, b: 198.45, C: at(191.18, IntoStone)},
  {id: 'P6-021 river to sea', a: 198.45, b: 204.30, C: at(198.45, DeltaIons)},
  {id: 'P6-022a boulder', a: 204.30, b: 209.00, C: at(204.30, Boulder)},
  {id: 'P6-022b crusher', a: 209.00, b: 211.35, C: at(209.00, Crush)},
  {id: 'P6-023 spread -> field', a: 211.35, b: 217.84, C: at(211.35, SpreadField)},
  // L133 re-take (path B wording): cut on "In the simulation", "It means", "That is", "and a civilisation"
  {id: 'P6-024 ppm', a: 217.84, b: 235.04, C: at(217.84, Ppm)},
  {id: 'P6-025 a year of rock', a: 235.04, b: 242.88, C: at(235.04, PullOut)},
  {id: 'P6-026a size of all mining', a: 242.88, b: 247.6, C: at(242.88, MiningBars)},
  {id: 'P6-026b future operation (PLACEHOLDER)', a: 247.6, b: 255.4, C: at(247.6, FutureSlot)},
];
