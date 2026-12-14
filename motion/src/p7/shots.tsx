// The P7 cut: one row per shot, a/b = start/end in Part seconds, cut on the recorded words (vo/P7/words.json).
// v03: L135 starts at 3.5 s (2.5 s hold after the card, Geoff 10 Dec); every cut from P7-002's end on moved +2.5 s.
// v07 (11 Dec (2) L143/L145 re-takes: "In this version", "Around 2040"): the L143/L145 cuts word-warped onto the new takes.
// v08 (batch 4): the skid ~1 s longer (from the gas plant and the ER-2); the Utah still -> the record (code) + a surveillance control
// room; L137's call to action as three steps (inform, vote, write) cut on their words in whatever order the take says them (Act.tsx);
// one continuous LCRT take at its own speed; the Sun-as-lens zoom (was the Hubble ring + the distance axis); the cuts this batch
// touches are found by their words (cue/cueAny/cueAfter) so pending re-takes of L137/L143/L145 re-time them.
// 12 Dec paced narration: the cuts still written as numbers were measured on the old timeline, so they are wrapped in W7 (vo/P7/warp.json).
import React from 'react';
import {Card, CARD_END, NEXT_IN} from './Card';
import {Drift, Leverage, Zones} from './Code';
import {Common, Lab139, Treaty} from './Civic';
import {Failures} from './Failures';
import {Languages} from './Languages';
import {Co2, GapCloses, Probes, RingExo, SolarLens} from './Space';
import {Control, RecordMap} from './Watch';
import {ACT, Ballot, Inform, Letter, QuestionCard} from './Act';
import {BurstRev, BURST_REV_FRAMES, CoinClose, Dawn} from './Close';
import {Baby, Chamber, Dextre, Er2, EpicMoon, ExoLimb, Gas, Grid, Market, Meal, Lcrt, School, Units, Wasp, Whale} from './Footage';
import {FPS, W7, cue, cueAfter, cueAny, lineStart} from './kit';

type Shot = {id: string; a: number; b: number; C: React.FC};
const at = (a: number, El: React.FC<{at: number}>): React.FC => () => <El at={a} />;

// the close: the shot before the burst, the burst (its first frames iris that shot into the circle), then the coin
// L147 re-recorded 11 Dec ("a child born in 2026"): the close's cuts follow its words (cues), same leads as the v03 cut.
// v12 (14 Dec, Geoff's rewrite, take M1): "I made this film because the people I love will live through the next fifteen years, and so
// will the people you love. In the version that goes well, a child ... We are still the ones deciding what comes next. ... It lands well
// only if enough of us use our voice in time, starting with the people closest to us." "people" now first comes in "the people I love"
// and "Humanity" is gone, so the meal and the chamber are found after the sentence before them (cueAfter). P7-024 (the dawn) holds
// through "the people I love ... the people you love" with no cue of its own.
export const NEWBORN_AT = cue('L147', 'child') - 0.29;  // P7-025 just before "a child"
export const MEAL_AT = cueAfter('L147', ['people'], cue('L147', 'parents'), cue('L147', 'whose') - 0.55) - 0.31;   // P7-026 just before "The people whose work"
export const PRE_BURST = cueAfter('L147', ['We', 'Humanity'], cue('L147', 'produce'), cue('L147', 'produce', 1, true) + 0.5) - 0.17;   // P7-027 the chamber, voting, just before "We are still"
export const COIN_AT = cue('L147', 'coin') - 0.11;      // the coin arrives on "the coin is still in the air"
export const BURST_AT = COIN_AT - BURST_REV_FRAMES / FPS;
// batch 4 cues
const LEV_AT = cue('L137', 'and') - 0.24;                                          // "and that leverage shrinks"
const CONTROL_AT = cue('L135', 'government') - 0.3;                               // the control room from "a government that seized"
// L139-L147 shifted with the 11 Dec (3) L137 and L143 re-takes: every cut from here on hangs on its line's words (same leads as v07)
const COMMON_AT = lineStart('L141') - 0.35, SCHOOL_AT = cue('L141', 'Every') - 0.13, LANG_AT = cue('L141', 'More') - 0.35;
const WHALE_AT = lineStart('L143') - 0.19, MOON_AT = cue('L143', 'On') - 0.16, LCRT_AT = cue('L143', 'shielded') - 0.06;
const DEXTRE_AT = cue('L143', 'Robots') - 0.16, WASP_AT = cue('L143', 'air') - 0.19, DAWN_AT = lineStart('L147') - 0.165;
const LENS_AT = cueAny('L143', ['Further'], WASP_AT + 4.5) - 0.12;
const RINGEXO_AT = cueAfter('L143', ['spacecraft'], LENS_AT, LENS_AT + 11) - 0.42;
const PROBES_AT = cueAfter('L143', ['In', 'By'], RINGEXO_AT + 3, RINGEXO_AT + 8) - 0.15;
const GAP_AT = lineStart('L145') - 0.2;
const CO2_AT = cueAny('L145', ['carbon'], GAP_AT + 7.4) - 0.31;
const EXO_AT = cueAny('L145', ['telescope'], CO2_AT + 3.9) - 0.05;                      // +0.3 s to the CO2 drawdown (from the exoplanet still)
// L137: the call to action, sorted by where the take says each step. v12 (14 Dec, CTA option B): + the question card (Act.tsx
// QUESTION_CARD) from just before "what"; L137's new last sentence ("Then talk about it ...") holds the beat's last shot to ACT.end.
const L137_ROWS: Shot[] = (() => {
  const rows = [{id: 'P7-008i inform', a: ACT.inform, El: Inform}, {id: 'P7-008 letter', a: ACT.letter, El: Letter}, {id: 'P7-009v ballot', a: ACT.ballot, El: Ballot},
    {id: 'P7-009a treaty', a: ACT.treaty, El: null}, {id: 'P7-009b grid', a: ACT.grid, El: null},
    ...(ACT.card !== null ? [{id: 'P7-008q question card', a: ACT.card, El: QuestionCard}] : [])].sort((x, y) => x.a - y.a);
  return rows.map((r, i) => { const b = i < rows.length - 1 ? rows[i + 1].a : ACT.end;
    const C: React.FC = r.El ? (() => { const E = r.El!; return () => <E at={r.a} end={b} />; })() : r.id === 'P7-009a treaty' ? at(r.a, Treaty) : at(r.a, Grid);
    return {id: r.id, a: r.a, b, C}; });
})();
const PreBurst: React.FC<{at: number}> = ({at}) => <Chamber at={at} src="p7/vote.jpg" still
  credit="Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0)" />;

export const SHOTS: Shot[] = [
  {id: 'P7-001 card', a: 0, b: CARD_END, C: Card},                 // exit: cool-down + micro-descent (cardout/CardExit), on top of P7-002
  {id: 'P7-002 failures', a: NEXT_IN, b: W7(13.8), C: at(NEXT_IN, Failures)},  // T1 (Geoff 11 Dec); Drift retired
  {id: 'P7-003 gas', a: W7(13.8), b: W7(21.8), C: at(W7(13.8), Gas)},
  {id: 'P7-005a units', a: W7(21.8), b: W7(25.15), C: at(W7(21.8), Units)},                     // batch 4: ~1 s longer, a slow drift
  {id: 'P7-005b ER-2', a: W7(25.15), b: W7(27.64), C: at(W7(25.15), Er2)},
  {id: 'P7-006 owners', a: W7(27.64), b: W7(35.36), C: at(W7(27.64), Zones)},
  {id: 'P7-006a record', a: W7(35.36), b: CONTROL_AT, C: at(W7(35.36), RecordMap)},
  {id: 'P7-006b control room', a: CONTROL_AT, b: W7(45.35), C: at(CONTROL_AT, Control)},
  {id: 'P7-007 market', a: W7(45.35), b: LEV_AT, C: at(W7(45.35), Market)},
  {id: 'P7-007a leverage', a: LEV_AT, b: L137_ROWS[0].a, C: at(LEV_AT, Leverage)},
  ...L137_ROWS,
  {id: 'P7-010 lab', a: ACT.end, b: COMMON_AT, C: at(ACT.end, Lab139)},
  {id: 'P7-011 common ground', a: COMMON_AT, b: SCHOOL_AT, C: at(COMMON_AT, Common)},
  {id: 'P7-012 school', a: SCHOOL_AT, b: LANG_AT, C: at(SCHOOL_AT, School)},
  {id: 'P7-013/014 languages', a: LANG_AT, b: WHALE_AT, C: at(LANG_AT, Languages)},
  {id: 'P7-015 whale', a: WHALE_AT, b: MOON_AT, C: at(WHALE_AT, Whale)},
  {id: 'P7-016a far side', a: MOON_AT, b: LCRT_AT, C: at(MOON_AT, EpicMoon)},          // "On the far side of the Moon,"
  {id: 'P7-016b/c LCRT', a: LCRT_AT, b: DEXTRE_AT, C: at(LCRT_AT, Lcrt)},                // one take at its own speed (concept)
  {id: 'P7-017a Dextre', a: DEXTRE_AT, b: WASP_AT, C: at(DEXTRE_AT, Dextre)},
  {id: 'P7-017b WASP-39b', a: WASP_AT, b: LENS_AT, C: at(WASP_AT, Wasp)},
  {id: 'P7-018 the Sun as a lens', a: LENS_AT, b: RINGEXO_AT, C: at(LENS_AT, SolarLens)},
  {id: 'P7-019b ring to exoplanet', a: RINGEXO_AT, b: PROBES_AT, C: at(RINGEXO_AT, RingExo)},
  {id: 'P7-020 probes', a: PROBES_AT, b: GAP_AT, C: () => <Probes at={PROBES_AT} end={GAP_AT} />},
  {id: 'P7-021 the gap closes', a: GAP_AT, b: CO2_AT, C: at(GAP_AT, GapCloses)},
  {id: 'P7-022 CO2', a: CO2_AT, b: EXO_AT, C: at(CO2_AT, Co2)},
  {id: 'P7-023 another world', a: EXO_AT, b: DAWN_AT, C: at(EXO_AT, ExoLimb)},
  {id: 'P7-024 dawn', a: DAWN_AT, b: NEWBORN_AT, C: at(DAWN_AT, Dawn)},
  {id: 'P7-025 newborn', a: NEWBORN_AT, b: MEAL_AT, C: at(NEWBORN_AT, Baby)},
  {id: 'P7-026 shared meal', a: MEAL_AT, b: PRE_BURST, C: at(MEAL_AT, Meal)},
  {id: 'P7-027 the chamber votes', a: PRE_BURST, b: BURST_AT, C: at(PRE_BURST, PreBurst)},
  {id: 'P7-027a burst reversed', a: BURST_AT, b: COIN_AT, C: () => <BurstRev chamber={<PreBurst at={PRE_BURST} />} />},
  {id: 'P7-028 coin + title', a: COIN_AT, b: 999, C: at(COIN_AT, CoinClose)},
];
