// The P5 cut: one row per shot, a/b = start/end in Part Five seconds (= span seconds; frame 0 = Part time 0), cut on the
// recorded words (vo/P5/words.json). Hard cuts; nothing returns to an earlier picture.
import React from 'react';
import {Afternoon, CARD_END, MassDriver, Mirror, Moe, NEXT_IN, Orbit, PartCard, SouthPole, Tug} from './Code';
import {Animals, Desal, Tonnes, Wells} from './Charts';
import {Plants} from './Plants';
import {Capacity, Care, Commuters, EWaste, Hall, HighRise, Install, Lines, Zone, ZoneFuture, ZONE_CUT} from './Review5';
import {Almeria, AlmeriaIss, Cement, Courier, Drip, Furnace, JobFair, Lab, Launch, Office, Orion, Petri, Rail, Rassor, Shipyard, Site,
  SteelMill, Tanks, Technicians, Water} from './Footage';
import {LINES, P5_END} from './kit';
import {Debris} from './Debris';

type Shot = {id: string; a: number; b: number; C: React.FC<{at: number}>};
// 11 Dec (2) L109 re-take ("Even in the runs that go well, the years between..." +1.437 s): its cuts word-warped onto the new
// take (commuters now open on "Even"); every shot from L111 on moves by D111 (against the old L111 start, 105.022).
const D111 = LINES.find((l) => l.line === 'L111')!.start - 105.022;
// The job-fair photo (MTA, CC BY 2.0, Wikimedia Commons) could not be downloaded tonight (Commons rate limit). When it is in
// public/p5/jobfair.jpg, set this to true: the courier then plays only on "their wages come under pressure".
export const HAVE_JOBFAIR = false;

// (batch 3: the mass driver's generated still and its rail registration are gone; P5-030b is a placeholder)

export const SHOTS: Shot[] = [
  {id: 'P5-001 part card', a: 0, b: CARD_END, C: () => <PartCard />},     // exit: cool-down + micro-descent (cardout/CardExit), on top of P5-002
  // Review 5 (11 Dec, N55-N63, G1-G5): new shots in ./Review5.tsx; nothing below changes a cut time except the P5-005 split at "It".
  {id: 'P5-002 tower going up (N55)', a: NEXT_IN, b: 14.40, C: HighRise},
  {id: 'P5-003 afternoon / five years', a: 14.40, b: 24.80, C: Afternoon},
  // batch 3 (Geoff: "both"): the real zone today, then the future zone in this version (placeholder until the Midjourney still)
  {id: 'P5-004 Jebel Ali zone from the ISS (N56, rhyme A): today', a: 24.80, b: ZONE_CUT, C: Zone},
  {id: 'P5-004b future zone (PLACEHOLDER)', a: ZONE_CUT, b: 36.00, C: ZoneFuture},
  {id: 'P5-005a factory hall going up (N57)', a: 36.00, b: 43.10, C: Hall},
  {id: 'P5-005b machines installed (N57)', a: 43.10, b: 47.14, C: Install},
  {id: 'P5-006 technicians', a: 47.14, b: 49.81, C: Technicians},
  {id: 'P5-007 capacity: halls on the plot of people\'s work (N58)', a: 49.81, b: 59.88, C: Capacity},
  {id: 'P5-008 production lines multiply (N59)', a: 59.88, b: 67.90, C: Lines},
  {id: 'P5-009 housing estate', a: 67.90, b: 77.94, C: Site},
  {id: 'P5-010 commuters + Gap Ruler (N61)', a: 77.94, b: 86.43, C: Commuters},
  {id: 'P5-011 office', a: 86.43, b: 92.73, C: Office},
  ...(HAVE_JOBFAIR ? [{id: 'P5-012a job fair', a: 92.73, b: 95.93, C: JobFair}, {id: 'P5-012b courier', a: 95.93, b: 98.15, C: Courier}]
    : [{id: 'P5-012 courier', a: 92.73, b: 98.15, C: Courier}]),
  {id: 'P5-013 a carer: dividend + job guarantee (N63)', a: 98.15, b: 104.95 + D111, C: Care},
  {id: 'P5-014a steelworks', a: 104.95 + D111, b: 110.64 + D111, C: SteelMill},
  // 11 Dec (2), viz audit O1: the Steel bar is folded into the plant map (P5-017); the furnace still opens on "Steel alone" instead
  {id: 'P5-015 molten iron (+ steel share)', a: 110.64 + D111, b: 119.64 + D111, C: Furnace},
  {id: 'P5-016 molten oxide cell', a: 119.64 + D111, b: 131.04 + D111, C: Moe},
  {id: 'P5-016b cement', a: 131.04 + D111, b: 134.45 + D111, C: Cement},
  {id: 'P5-017 plant map: steel and cement turning clean (O1)', a: 134.45 + D111, b: 148.85 + D111, C: Plants},
  // batch 3: the Seedream stills (units, mass driver, tug) are rejected; placeholders until Geoff's Midjourney V9 stills
  {id: 'P5-018 mirror (PLACEHOLDER)', a: 148.85 + D111, b: 161.04 + D111, C: ({at}) => <Mirror at={at} desc="a modular chemical plant: standard process units (reactor skids, columns, pipe racks) built in a factory and set side by side" />},
  {id: 'P5-019 water', a: 161.04 + D111, b: 167.24 + D111, C: Water},
  {id: 'P5-020 desalination cost', a: 167.24 + D111, b: 184.14 + D111, C: Desal},
  {id: 'P5-021a Almeria ISS', a: 184.14 + D111, b: 191.14 + D111, C: AlmeriaIss},
  {id: 'P5-021b Almeria Landsat (hero)', a: 191.14 + D111, b: 199.74 + D111, C: Almeria},
  // batch 3: the F16 re-scan's rail-laying shot runs to "robotic" (203.80), so "robotic shipyards" lands on the shipyard
  {id: 'P5-022a rail', a: 199.74 + D111, b: 203.80 + D111, C: Rail},
  {id: 'P5-022b shipyard', a: 203.80 + D111, b: 208.44 + D111, C: Shipyard},
  {id: 'P5-023a recycling', a: 208.44 + D111, b: 213.84 + D111, C: EWaste},
  {id: 'P5-023b one in four tonnes', a: 213.84 + D111, b: 219.15 + D111, C: Tonnes},
  {id: 'P5-024a lab', a: 219.15 + D111, b: 226.95 + D111, C: Lab},
  {id: 'P5-024b tanks', a: 226.95 + D111, b: 235.75 + D111, C: Tanks},
  {id: 'P5-025a cell culture', a: 235.75 + D111, b: 240.55 + D111, C: Petri},
  {id: 'P5-025b animals', a: 240.55 + D111, b: 246.75 + D111, C: Animals},
  {id: 'P5-026 drip', a: 246.75 + D111, b: 255.15 + D111, C: Drip},
  {id: 'P5-027a launch', a: 255.15 + D111, b: 258.77 + D111, C: Launch},
  {id: 'P5-027b Orion and the Moon', a: 258.77 + D111, b: 263.87 + D111, C: Orion},
  {id: 'P5-028 south pole', a: 263.87 + D111, b: 273.55 + D111, C: SouthPole},
  {id: 'P5-029 wells', a: 273.55 + D111, b: 282.21 + D111, C: Wells},
  {id: 'P5-030a RASSOR', a: 282.21 + D111, b: 285.49 + D111, C: Rassor},
  {id: 'P5-030b mass driver (PLACEHOLDER)', a: 285.49 + D111, b: 292.53 + D111, C: ({at}) => <MassDriver at={at} desc="an electromagnetic launcher on the Moon: a long straight rail on the regolith near the south pole, a capsule leaving its end into black sky" />},
  {id: 'P5-031 tug and depot (PLACEHOLDER)', a: 292.53 + D111, b: 297.95 + D111, C: ({at}) => <Tug at={at} desc="a reusable orbital tug docked at a propellant depot in low Earth orbit, Earth below" />},
  // L119 VO v8 ("robots and ground-based lasers clear away decades of debris…"): L119 shots remapped word by word to the new take
  {id: 'P5-032a debris: robots + ground lasers', a: 297.95 + D111, b: 302.75 + D111, C: Debris},
  {id: 'P5-032 demonstration beam', a: 302.75 + D111, b: P5_END, C: Orbit},
];
