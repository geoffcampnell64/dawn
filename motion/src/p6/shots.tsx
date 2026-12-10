// The P6 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P6/words.json).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Card, CARD_END} from './Card';
import {Emissions, Ppm, Temp} from './Charts';
import {Heat} from './Heat';
import {Grind, PactCooling, Ruler2290, Termination} from './Code';
import {Basalt, City, Coast, Delta, Er2, Forest, Limb, Mine, Ocean, Pinatubo, Rain, Spread, Street, Veil, Coral, Dac} from './Footage';

type Shot = {id: string; a: number; b: number; C: React.FC};
const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;

export const SHOTS: Shot[] = [
  {id: 'P6-001/002 card + measured planet', a: 0, b: CARD_END, C: Card},
  {id: 'P6-003a emissions history', a: CARD_END, b: 16.35, C: () => <Emissions stage="history" at={CARD_END} />},
  {id: 'P6-004/005 temperature, accelerating', a: 16.35, b: 31.95, C: () => <Temp at={16.35} accel />},
  {id: 'P6-003b emissions simulation', a: 31.95, b: 44.4, C: () => <Emissions stage="sim" at={31.95} />},
  {id: 'P6-006 wet-bulb map', a: 44.4, b: 60.15, C: at(44.4, Heat)},
  {id: 'P6-007 street', a: 60.15, b: 64.45, C: Street},
  {id: 'P6-008 ocean current', a: 64.45, b: 73.1, C: at(64.45, Ocean)},
  {id: 'P6-009 heat forecast city', a: 73.1, b: 84.85, C: at(73.1, City)},
  {id: 'P6-010 alkalinity', a: 84.85, b: 93.45, C: at(84.85, Coast)},
  {id: 'P6-011 coral nursery', a: 93.45, b: 98.8, C: at(93.45, Coral)},
  {id: 'P6-012 forestry', a: 98.8, b: 107.95, C: () => <Forest at={98.8} src="p6/forestry_alt.mp4" credit="Forestry crew machines chipping thinned wood (Pixabay 141268)" />},
  {id: 'P6-013 ER-2', a: 107.95, b: 115.0, C: at(107.95, Er2)},
  {id: 'P6-013b limb', a: 115.0, b: 119.3, C: at(115.0, Limb)},
  {id: 'P6-014 Pinatubo', a: 119.3, b: 122.9, C: at(119.3, Pinatubo)},
  {id: 'P6-015 aerosol veil', a: 122.9, b: 125.45, C: at(122.9, Veil)},
  {id: 'P6-016 termination (illustrative)', a: 125.45, b: 150.9, C: at(125.45, Termination)},
  {id: 'P6-017 Pact', a: 150.9, b: 157.1, C: at(150.9, PactCooling)},
  {id: 'P6-018 removal', a: 157.1, b: 167.55, C: () => <Emissions stage="removal" at={157.1} />},
  {id: 'P6-019 fans', a: 167.55, b: 171.05, C: at(167.55, Dac)},
  {id: 'P6-020a basalt', a: 171.05, b: 176.05, C: at(171.05, Basalt)},
  {id: 'P6-020b rain', a: 176.05, b: 183.4, C: at(176.05, Rain)},
  {id: 'P6-021 river to sea', a: 183.4, b: 189.4, C: at(183.4, Delta)},
  {id: 'P6-022 grind', a: 189.4, b: 196.9, C: at(189.4, Grind)},
  {id: 'P6-023 spreader', a: 196.9, b: 202.95, C: at(196.9, Spread)},
  {id: 'P6-024 ppm', a: 202.95, b: 219.35, C: at(202.95, Ppm)},
  {id: 'P6-025 ruler', a: 219.35, b: 227.6, C: at(219.35, Ruler2290)},
  {id: 'P6-026 mining', a: 227.6, b: 240, C: at(227.6, Mine)},
];
