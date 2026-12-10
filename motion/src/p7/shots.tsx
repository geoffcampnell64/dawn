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
export const PRE_BURST = 209.7;                       // P7-027 the chamber, voting
export const BURST_AT = 211.8, COIN_AT = BURST_AT + BURST_REV_FRAMES / FPS;
const PreBurst: React.FC<{at: number}> = ({at}) => <Chamber at={at} src="p7/vote.jpg" still
  credit="Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0)" />;

export const SHOTS: Shot[] = [
  {id: 'P7-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent (cardout/CardExit), on top of P7-002
  {id: 'P7-002 drift', a: NEXT_IN, b: 11.2, C: at(NEXT_IN, Drift)},
  {id: 'P7-003 gas', a: 11.2, b: 19.3, C: at(11.2, Gas)},
  {id: 'P7-005a units', a: 19.3, b: 21.8, C: at(19.3, Units)},
  {id: 'P7-005b ER-2', a: 21.8, b: 24.5, C: at(21.8, Er2)},
  {id: 'P7-006 owners', a: 24.5, b: 32.0, C: at(24.5, Zones)},
  {id: 'P7-006a Utah', a: 32.0, b: 42.2, C: at(32.0, Utah)},
  {id: 'P7-007 site (rhyme C)', a: 42.2, b: 48.5, C: at(42.2, Site)},
  {id: 'P7-007a leverage', a: 48.5, b: 55.2, C: at(48.5, Leverage)},
  {id: 'P7-008 question', a: 55.2, b: 63.85, C: () => <Question at={55.2} end={63.85} />},
  {id: 'P7-009a treaty', a: 63.85, b: 67.95, C: at(63.85, Treaty)},
  {id: 'P7-009b grid', a: 67.95, b: 72.3, C: at(67.95, Grid)},
  {id: 'P7-010 lab', a: 72.3, b: 82.3, C: at(72.3, Lab139)},
  {id: 'P7-011 common ground', a: 82.3, b: 101.8, C: at(82.3, Common)},
  {id: 'P7-012 school', a: 101.8, b: 109.9, C: at(101.8, School)},
  {id: 'P7-013/014 languages', a: 109.9, b: 122.0, C: at(109.9, Languages)},
  {id: 'P7-015 whale', a: 122.0, b: 131.7, C: at(122.0, Whale)},
  {id: 'P7-016a far side', a: 131.7, b: 135.5, C: at(131.7, EpicMoon)},
  {id: 'P7-016b antenna', a: 135.5, b: 140.1, C: at(135.5, Lusee)},
  {id: 'P7-017a Dextre', a: 140.1, b: 143.4, C: at(140.1, Dextre)},
  {id: 'P7-017b WASP-39b', a: 143.4, b: 147.9, C: at(143.4, Wasp)},
  {id: 'P7-019a Einstein ring', a: 147.9, b: 151.5, C: at(147.9, Ring)},
  {id: 'P7-018 550 AU', a: 151.5, b: 158.3, C: at(151.5, Distance)},
  {id: 'P7-019b ring to Earth', a: 158.3, b: 165.6, C: at(158.3, RingEarth)},
  {id: 'P7-020 probe', a: 165.6, b: 175.3, C: () => <Probe at={165.6} end={175.3} />},
  {id: 'P7-021 the gap closes', a: 175.3, b: 182.5, C: at(175.3, GapCloses)},
  {id: 'P7-022 CO2', a: 182.5, b: 186.0, C: at(182.5, Co2)},
  {id: 'P7-023 another world', a: 186.0, b: 192.7, C: at(186.0, ExoLimb)},
  {id: 'P7-024 dawn', a: 192.7, b: 199.5, C: at(192.7, Dawn)},
  {id: 'P7-025 newborn', a: 199.5, b: 205.2, C: at(199.5, Baby)},
  {id: 'P7-026 flame-cutting (rhyme B)', a: 205.2, b: PRE_BURST, C: at(205.2, Flame)},
  {id: 'P7-027 the chamber votes', a: PRE_BURST, b: BURST_AT, C: at(PRE_BURST, PreBurst)},
  {id: 'P7-027a burst reversed', a: BURST_AT, b: COIN_AT, C: () => <BurstRev chamber={<PreBurst at={PRE_BURST} />} />},
  {id: 'P7-028 coin + title', a: COIN_AT, b: 999, C: at(COIN_AT, CoinClose)},
];
