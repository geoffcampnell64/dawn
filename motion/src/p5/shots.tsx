// The P5 cut: one row per shot, a/b = start/end in Part Five seconds (= span seconds; frame 0 = Part time 0), cut on the
// recorded words (vo/P5/words.json). Hard cuts; nothing returns to an earlier picture.
import React from 'react';
import {Afternoon, CARD_END, MassDriver, Mirror, Moe, NEXT_IN, Orbit, PartCard, SouthPole, Tug} from './Code';
import {Animals, Desal, Industry, Steel, Tonnes, Wells} from './Charts';
import {Capacity, Care, Commuters, EWaste, Hall, HighRise, Install, Lines, Zone, ZoneFuture, ZONE_CUT} from './Review5';
import {Almeria, AlmeriaIss, Cement, Courier, Drip, Furnace, JobFair, Lab, Launch, Office, Orion, Petri, Rail, Rassor, Shipyard, Site,
  SteelMill, Tanks, Technicians, Water} from './Footage';
import {P5_END} from './kit';
import {Debris} from './Debris';

type Shot = {id: string; a: number; b: number; C: React.FC<{at: number}>};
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
  {id: 'P5-010 commuters + Gap Ruler (N61)', a: 77.94, b: 84.64, C: Commuters},
  {id: 'P5-011 office', a: 84.64, b: 91.04, C: Office},
  ...(HAVE_JOBFAIR ? [{id: 'P5-012a job fair', a: 91.04, b: 94.25, C: JobFair}, {id: 'P5-012b courier', a: 94.25, b: 96.55, C: Courier}]
    : [{id: 'P5-012 courier', a: 91.04, b: 96.55, C: Courier}]),
  {id: 'P5-013 a carer: dividend + job guarantee (N63)', a: 96.55, b: 104.95, C: Care},
  {id: 'P5-014a steelworks', a: 104.95, b: 110.64, C: SteelMill},
  {id: 'P5-014 steel CO2', a: 110.64, b: 115.75, C: Steel},
  {id: 'P5-015 molten iron', a: 115.75, b: 119.64, C: Furnace},
  {id: 'P5-016 molten oxide cell', a: 119.64, b: 131.04, C: Moe},
  {id: 'P5-016b cement', a: 131.04, b: 134.45, C: Cement},
  {id: 'P5-017 industry share', a: 134.45, b: 148.85, C: Industry},
  // batch 3: the Seedream stills (units, mass driver, tug) are rejected; placeholders until Geoff's Midjourney V9 stills
  {id: 'P5-018 mirror (PLACEHOLDER)', a: 148.85, b: 161.04, C: ({at}) => <Mirror at={at} desc="a modular chemical plant: standard process units (reactor skids, columns, pipe racks) built in a factory and set side by side" />},
  {id: 'P5-019 water', a: 161.04, b: 167.24, C: Water},
  {id: 'P5-020 desalination cost', a: 167.24, b: 184.14, C: Desal},
  {id: 'P5-021a Almeria ISS', a: 184.14, b: 191.14, C: AlmeriaIss},
  {id: 'P5-021b Almeria Landsat (hero)', a: 191.14, b: 199.74, C: Almeria},
  // batch 3: the F16 re-scan's rail-laying shot runs to "robotic" (203.80), so "robotic shipyards" lands on the shipyard
  {id: 'P5-022a rail', a: 199.74, b: 203.80, C: Rail},
  {id: 'P5-022b shipyard', a: 203.80, b: 208.44, C: Shipyard},
  {id: 'P5-023a recycling', a: 208.44, b: 213.84, C: EWaste},
  {id: 'P5-023b one in four tonnes', a: 213.84, b: 219.15, C: Tonnes},
  {id: 'P5-024a lab', a: 219.15, b: 226.95, C: Lab},
  {id: 'P5-024b tanks', a: 226.95, b: 235.75, C: Tanks},
  {id: 'P5-025a cell culture', a: 235.75, b: 240.55, C: Petri},
  {id: 'P5-025b animals', a: 240.55, b: 246.75, C: Animals},
  {id: 'P5-026 drip', a: 246.75, b: 255.15, C: Drip},
  {id: 'P5-027a launch', a: 255.15, b: 258.77, C: Launch},
  {id: 'P5-027b Orion and the Moon', a: 258.77, b: 263.87, C: Orion},
  {id: 'P5-028 south pole', a: 263.87, b: 273.55, C: SouthPole},
  {id: 'P5-029 wells', a: 273.55, b: 282.21, C: Wells},
  {id: 'P5-030a RASSOR', a: 282.21, b: 285.49, C: Rassor},
  {id: 'P5-030b mass driver (PLACEHOLDER)', a: 285.49, b: 292.53, C: ({at}) => <MassDriver at={at} desc="an electromagnetic launcher on the Moon: a long straight rail on the regolith near the south pole, a capsule leaving its end into black sky" />},
  {id: 'P5-031 tug and depot (PLACEHOLDER)', a: 292.53, b: 297.95, C: ({at}) => <Tug at={at} desc="a reusable orbital tug docked at a propellant depot in low Earth orbit, Earth below" />},
  // L119 VO v8 ("robots and ground-based lasers clear away decades of debris…"): L119 shots remapped word by word to the new take
  {id: 'P5-032a debris: robots + ground lasers', a: 297.95, b: 302.75, C: Debris},
  {id: 'P5-032 demonstration beam', a: 302.75, b: P5_END, C: Orbit},
];
