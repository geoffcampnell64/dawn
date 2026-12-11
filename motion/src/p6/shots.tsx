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
  {id: 'P6-014 Pinatubo eruption column', a: 120.03, b: 122.3, C: at(120.03, Pinatubo)},
  {id: 'P6-015 Pinatubo haze (SAGE II) + cross-section', a: 122.3, b: 126.18, C: at(122.3, Haze)},
  {id: 'P6-016 termination (illustrative)', a: 126.18, b: 151.63, C: at(126.18, Termination)},
  {id: 'P6-017 Pact', a: 151.63, b: 157.83, C: at(151.63, PactCooling)},
  {id: 'P6-018 removal', a: 157.83, b: 167.96, C: () => <Emissions stage="removal" at={157.83} />},
  {id: 'P6-019 fans', a: 167.96, b: 171.62, C: at(167.96, Dac)},
  {id: 'P6-020a basalt', a: 171.62, b: 176.78, C: at(171.62, Basalt)},
  // rock weathering, design B "Follow the boulder" (Weathering.tsx; docs/field_design.md)
  {id: 'P6-020b into the stone', a: 176.78, b: 184.05, C: at(176.78, IntoStone)},
  {id: 'P6-021 river to sea', a: 184.05, b: 189.9, C: at(184.05, DeltaIons)},
  {id: 'P6-022a boulder', a: 189.9, b: 194.6, C: at(189.9, Boulder)},
  {id: 'P6-022b crusher', a: 194.6, b: 196.95, C: at(194.6, Crush)},
  {id: 'P6-023 spread -> field', a: 196.95, b: 203.45, C: at(196.95, SpreadField)},
  {id: 'P6-024 ppm', a: 203.45, b: 220.05, C: at(203.45, Ppm)},
  {id: 'P6-025 a year of rock', a: 220.05, b: 227.45, C: at(220.05, PullOut)},
  {id: 'P6-026a size of all mining', a: 227.45, b: 232.0, C: at(227.45, MiningBars)},
  {id: 'P6-026b future operation (PLACEHOLDER)', a: 232.0, b: 239.5, C: at(232.0, FutureSlot)},
];
