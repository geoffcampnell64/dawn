// The P7 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P7/words.json).
import React from 'react';
import {Card, CARD_END, NEXT_IN} from './Card';
import {Common, Drift, Lab139, Languages, Leverage, Question, Treaty, Zones} from './Code';
import {Co2, Distance, GapCloses, Probe, RingEarth} from './Space';
import {BurstRev, BURST_REV_FRAMES, CoinClose, Dawn} from './Close';
import {Baby, Chamber, Dextre, Er2, EpicMoon, ExoLimb, Flame, Gas, Grid, Lusee, Ring, School, Site, Units, Utah, Wasp, Whale} from './Footage';
import {FPS} from './kit';

type Shot = {id: string; a: number; b: number; C: React.FC};
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;

// the close: the shot before the burst, the burst (its first frames iris that shot into the circle), then the coin
export const PRE_BURST = 210.35;                       // P7-027 the chamber, voting
export const BURST_AT = 212.45, COIN_AT = BURST_AT + BURST_REV_FRAMES / FPS;
const PreBurst: React.FC<{at: number}> = ({at}) => <Chamber at={at} src="p7/vote.jpg" still
  credit="Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0)" />;

export const SHOTS: Shot[] = [
  {id: 'P7-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent (cardout/CardExit), on top of P7-002
  {id: 'P7-002 drift', a: NEXT_IN, b: 11.3, C: at(NEXT_IN, Drift)},
  {id: 'P7-003 gas', a: 11.3, b: 19.93, C: at(11.3, Gas)},
  {id: 'P7-005a units', a: 19.93, b: 22.28, C: at(19.93, Units)},
  {id: 'P7-005b ER-2', a: 22.28, b: 25.14, C: at(22.28, Er2)},
  {id: 'P7-006 owners', a: 25.14, b: 32.86, C: at(25.14, Zones)},
  {id: 'P7-006a Utah', a: 32.86, b: 42.85, C: at(32.86, Utah)},
  {id: 'P7-007 site (rhyme C)', a: 42.85, b: 49.15, C: at(42.85, Site)},
  {id: 'P7-007a leverage', a: 49.15, b: 55.85, C: at(49.15, Leverage)},
  {id: 'P7-008 question', a: 55.85, b: 64.5, C: () => <Question at={55.85} end={64.5} />},
  {id: 'P7-009a treaty', a: 64.5, b: 68.6, C: at(64.5, Treaty)},
  {id: 'P7-009b grid', a: 68.6, b: 72.95, C: at(68.6, Grid)},
  {id: 'P7-010 lab', a: 72.95, b: 82.95, C: at(72.95, Lab139)},
  {id: 'P7-011 common ground', a: 82.95, b: 102.45, C: at(82.95, Common)},
  {id: 'P7-012 school', a: 102.45, b: 110.55, C: at(102.45, School)},
  {id: 'P7-013/014 languages', a: 110.55, b: 122.65, C: at(110.55, Languages)},
  {id: 'P7-015 whale', a: 122.65, b: 132.35, C: at(122.65, Whale)},
  {id: 'P7-016a far side', a: 132.35, b: 136.15, C: at(132.35, EpicMoon)},
  {id: 'P7-016b antenna', a: 136.15, b: 140.75, C: at(136.15, Lusee)},
  {id: 'P7-017a Dextre', a: 140.75, b: 144.05, C: at(140.75, Dextre)},
  {id: 'P7-017b WASP-39b', a: 144.05, b: 148.55, C: at(144.05, Wasp)},
  {id: 'P7-019a Einstein ring', a: 148.55, b: 152.15, C: at(148.55, Ring)},
  {id: 'P7-018 550 AU', a: 152.15, b: 158.95, C: at(152.15, Distance)},
  {id: 'P7-019b ring to Earth', a: 158.95, b: 166.25, C: at(158.95, RingEarth)},
  {id: 'P7-020 probe', a: 166.25, b: 175.95, C: () => <Probe at={166.25} end={175.95} />},
  {id: 'P7-021 the gap closes', a: 175.95, b: 183.15, C: at(175.95, GapCloses)},
  {id: 'P7-022 CO2', a: 183.15, b: 186.65, C: at(183.15, Co2)},
  {id: 'P7-023 another world', a: 186.65, b: 193.35, C: at(186.65, ExoLimb)},
  {id: 'P7-024 dawn', a: 193.35, b: 200.15, C: at(193.35, Dawn)},
  {id: 'P7-025 newborn', a: 200.15, b: 205.85, C: at(200.15, Baby)},
  {id: 'P7-026 flame-cutting (rhyme B)', a: 205.85, b: PRE_BURST, C: at(205.85, Flame)},
  {id: 'P7-027 the chamber votes', a: PRE_BURST, b: BURST_AT, C: at(PRE_BURST, PreBurst)},
  {id: 'P7-027a burst reversed', a: BURST_AT, b: COIN_AT, C: () => <BurstRev chamber={<PreBurst at={PRE_BURST} />} />},
  {id: 'P7-028 coin + title', a: COIN_AT, b: 999, C: at(COIN_AT, CoinClose)},
];
