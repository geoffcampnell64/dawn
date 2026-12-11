// The P6 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P6/words.json).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Card, CARD_END} from './Card';
import {Emissions, Ppm, Temp} from './Charts';
import {Heat} from './Heat';
import {PactCooling, Termination} from './Code';
import {Basalt, City, Coast, Contrails, Forest, Limb, Ocean, Pinatubo, Street, Coral, Dac} from './Footage';
import {Haze} from './Haze';
import {Boulder, Crush, DeltaIons, FutureSlot, IntoStone, MiningBars, PullOut, SpreadField} from './Weathering';

type Shot = {id: string; a: number; b: number; C: React.FC};
const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;

export const SHOTS: Shot[] = [
  {id: 'P6-001/002 card + measured planet', a: 0, b: CARD_END, C: Card},
  {id: 'P6-003a emissions history', a: CARD_END, b: 16.11, C: () => <Emissions stage="history" at={CARD_END} />},
  {id: 'P6-004/005 temperature, accelerating', a: 16.11, b: 31.62, C: () => <Temp at={16.11} accel />},
  {id: 'P6-003b emissions simulation', a: 31.62, b: 45.13, C: () => <Emissions stage="sim" at={31.62} />},
  {id: 'P6-006 wet-bulb map', a: 45.13, b: 60.88, C: at(45.13, Heat)},
  {id: 'P6-007 street', a: 60.88, b: 65.18, C: Street},
  {id: 'P6-008 ocean current', a: 65.18, b: 73.83, C: at(65.18, Ocean)},
  {id: 'P6-009 heat forecast city', a: 73.83, b: 85.58, C: at(73.83, City)},
  {id: 'P6-010 alkalinity', a: 85.58, b: 94.18, C: at(85.58, Coast)},
  {id: 'P6-011 coral nursery', a: 94.18, b: 99.53, C: at(94.18, Coral)},
  {id: 'P6-012 forestry', a: 99.53, b: 108.68, C: () => <Forest at={99.53} src="p6/forestry_alt.mp4" credit="Forestry crew machines chipping thinned wood (Pixabay 141268)" />},
  {id: 'P6-013 787 contrails', a: 108.68, b: 116.7, C: at(108.68, Contrails)},   // to the end of "atmosphere"
  {id: 'P6-013b limb', a: 116.7, b: 120.03, C: at(116.7, Limb)},
  // L129 re-recorded 11 Dec (v07): the SO2 sentence, the managed phase-down; the termination sentence is gone
  {id: 'P6-014 Pinatubo eruption column', a: 120.03, b: 128.3, C: at(120.03, Pinatubo)},          // to "stratosphere,"
  {id: 'P6-015 Pinatubo haze (SAGE II) + cross-section', a: 128.3, b: 133.45, C: at(128.3, Haze)},  // "where it became a haze ... half a degree."
  {id: 'P6-016 held (managed cooling)', a: 133.45, b: 158.95, C: at(133.45, Termination)},          // "In this version ... as carbon dioxide falls."
  {id: 'P6-017 Pact', a: 158.95, b: 165.67, C: at(158.95, PactCooling)},
  {id: 'P6-018 removal', a: 165.67, b: 175.80, C: () => <Emissions stage="removal" at={165.67} />},
  {id: 'P6-019 fans', a: 175.80, b: 179.46, C: at(175.80, Dac)},
  {id: 'P6-020a basalt', a: 179.46, b: 184.62, C: at(179.46, Basalt)},
  // rock weathering, design B "Follow the boulder" (Weathering.tsx; docs/field_design.md)
  {id: 'P6-020b into the stone', a: 184.62, b: 191.89, C: at(184.62, IntoStone)},
  {id: 'P6-021 river to sea', a: 191.89, b: 197.74, C: at(191.89, DeltaIons)},
  {id: 'P6-022a boulder', a: 197.74, b: 202.44, C: at(197.74, Boulder)},
  {id: 'P6-022b crusher', a: 202.44, b: 204.79, C: at(202.44, Crush)},
  {id: 'P6-023 spread -> field', a: 204.79, b: 211.29, C: at(204.79, SpreadField)},
  {id: 'P6-024 ppm', a: 211.29, b: 227.89, C: at(211.29, Ppm)},
  {id: 'P6-025 a year of rock', a: 227.89, b: 235.29, C: at(227.89, PullOut)},
  {id: 'P6-026a size of all mining', a: 235.29, b: 239.84, C: at(235.29, MiningBars)},
  {id: 'P6-026b future operation (PLACEHOLDER)', a: 239.84, b: 247.34, C: at(239.84, FutureSlot)},
];
