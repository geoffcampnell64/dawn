// The P6 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P6/words.json).
// 12 Dec paced narration: the cuts were measured on the old timeline, so each is wrapped in W6 (vo/P6/warp.json).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {W6, cue} from './kit';
import {Card, CARD_END} from './Card';
import {Emissions, Ppm, Temp} from './Charts';
import {Heat} from './Heat';
import {Forecast} from './Forecast';
import {PactCooling, Termination} from './Code';
import {Basalt, Contrails, Forest, Limb, Ocean, Pinatubo, Street, Coral, Dac} from './Footage';
import {Haze} from './Haze';
import {Oae} from './Oae';
import {Crush, DeltaIons, FutureSlot, IntoStone, MiningBars, PullOut, SpreadField} from './Weathering';

type Shot = {id: string; a: number; b: number; C: React.FC};
const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;
export const HOLD_FULL_LOOP = false;
const STONE_END = Math.round((cue('L131', 'rocks') + 12.0) * 24) / 24;   // the turn: 288 frames from "rocks"
const QUARRY_CUT = cue('L133', 'robot-built') - 0.3;                          // 14 Dec (b): the quarry clip's cut (P6-026a/b)

export const SHOTS: Shot[] = [
  {id: 'P6-001/002 card + measured planet', a: 0, b: CARD_END, C: Card},
  {id: 'P6-003a emissions history', a: CARD_END, b: W6(16.11), C: () => <Emissions stage="history" at={CARD_END} />},
  {id: 'P6-004/005 temperature, accelerating', a: W6(16.11), b: W6(31.95), C: () => <Temp at={W6(16.11)} accel />},
  {id: 'P6-003b emissions simulation', a: W6(31.95), b: W6(51.69), C: () => <Emissions stage="sim" at={W6(31.95)} />},   // L123 re-take (path B wording)
  {id: 'P6-006 wet-bulb map', a: W6(51.69), b: W6(67.44), C: at(W6(51.69), Heat)},
  {id: 'P6-007 street', a: W6(67.44), b: W6(71.74), C: Street},
  {id: 'P6-008 ocean current', a: W6(71.74), b: W6(80.39), C: at(W6(71.74), Ocean)},
  // 14 Dec notes (D8): the coded forecast explainer (Forecast.tsx) replaces the zoomed ECOSTRESS map of Delhi
  {id: 'P6-009 heat forecast: AI model -> Phoenix blocks -> seasonal outlook', a: W6(80.39), b: W6(92.14), C: at(W6(80.39), Forecast)},
  {id: 'P6-010 alkalinity (OAE cross-section)', a: W6(92.14), b: W6(100.74), C: at(W6(92.14), Oae)},
  {id: 'P6-011 coral nursery', a: W6(100.74), b: W6(106.09), C: at(W6(100.74), Coral)},
  {id: 'P6-012 forestry', a: W6(106.09), b: W6(115.24), C: () => <Forest at={W6(106.09)} src="p6/forestry_alt.mp4" credit="Forestry crew machines chipping thinned wood (Pixabay 141268)" />},
  {id: 'P6-013 787 contrails', a: W6(115.24), b: W6(123.26), C: at(W6(115.24), Contrails)},   // to the end of "atmosphere"
  {id: 'P6-013b limb', a: W6(123.26), b: W6(126.59), C: at(W6(123.26), Limb)},
  // L129 re-recorded 11 Dec (v07): the SO2 sentence, the managed phase-down; the termination sentence is gone
  {id: 'P6-014 Pinatubo eruption column', a: W6(126.59), b: W6(134.86), C: at(W6(126.59), Pinatubo)},          // to "stratosphere,"
  {id: 'P6-015 Pinatubo haze (SAGE II) + cross-section', a: W6(134.86), b: W6(140.01), C: at(W6(134.86), Haze)},  // "where it became a haze ... half a degree."
  {id: 'P6-016 held (managed cooling)', a: W6(140.01), b: W6(165.51), C: at(W6(140.01), Termination)},          // "In this version ... as carbon dioxide falls."
  {id: 'P6-017 Pact', a: W6(165.51), b: W6(172.23), C: at(W6(165.51), PactCooling)},
  {id: 'P6-018 removal', a: W6(172.23), b: W6(182.36), C: () => <Emissions stage="removal" at={W6(172.23)} />},
  {id: 'P6-019 fans (MJ still)', a: W6(182.36), b: W6(186.02), C: at(W6(182.36), Dac)},
  {id: 'P6-020a basalt', a: W6(186.02), b: W6(191.18), C: at(W6(186.02), Basalt)},
  // rock weathering, design B "Follow the boulder" (Weathering.tsx; docs/field_design.md)
  // 14 Dec notes (item 10): the thin section opens on "rocks" and HOLDS ITS FULL 12 s TURN (one revolution of the stage). That runs
  // through "...rivers to the sea ... tens of thousands of years. The process is slow because a boulder exposes ..." so, with the
  // hold, P6-021 (river to sea) is dropped and P6-022a (boulder) starts when the turn ends. HOLD_FULL_LOOP = false keeps the old cut
  // (the loupe then shows the first ~3 s of the turn).
  ...(HOLD_FULL_LOOP ? [
    {id: 'P6-020b into the stone (full 12 s turn)', a: W6(191.18), b: STONE_END, C: () => <IntoStone at={W6(191.18)} end={STONE_END} />},
    // 15 Dec (Geoff): the boulder clip is cut; the crusher and the rock dust in hands (P6-022b) run from the end of the turn instead
  ] : [
    {id: 'P6-020b into the stone', a: W6(191.18), b: W6(198.45), C: () => <IntoStone at={W6(191.18)} end={W6(198.45)} />},
    {id: 'P6-021 river to sea', a: W6(198.45), b: W6(204.30), C: at(W6(198.45), DeltaIons)},
    // 15 Dec (Geoff): the boulder clip (P6-022a, W6(204.30)-W6(209.00)) is cut; the crusher and the dust in hands start here instead
  ]),
  {id: 'P6-022b crusher', a: HOLD_FULL_LOOP ? STONE_END : W6(204.30), b: W6(211.35), C: at(HOLD_FULL_LOOP ? STONE_END : W6(204.30), Crush)},
  {id: 'P6-023 spread -> field', a: W6(211.35), b: W6(217.84), C: at(W6(211.35), SpreadField)},
  // L133 re-take (path B wording): cut on "In the simulation", "It means", "That is", "and a civilisation"
  {id: 'P6-024 ppm', a: W6(217.84), b: W6(235.04), C: at(W6(217.84), Ppm)},
  {id: 'P6-025 a year of rock', a: W6(235.04), b: W6(242.88), C: at(W6(235.04), PullOut)},
  // 14 Dec (b): the quarry is now a 6 s clip (Weathering FutureSlot), so its cut moved from "and a civilisation" to "and robot-built
  // industry" (0.14 s before "and"): 5.7 s, inside the take. The mining bars, complete by "today,", hold 2.1 s longer.
  {id: 'P6-026a size of all mining', a: W6(242.88), b: QUARRY_CUT, C: at(W6(242.88), MiningBars)},
  {id: 'P6-026b future operation (MJ quarry clip)', a: QUARRY_CUT, b: W6(255.4), C: at(QUARRY_CUT, FutureSlot)},
];
