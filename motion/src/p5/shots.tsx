// The P5 cut: one row per shot, a/b = start/end in Part Five seconds (= span seconds; frame 0 = Part time 0), cut on the
// recorded words (vo/P5/words.json). Hard cuts; nothing returns to an earlier picture.
import React from 'react';
import {Afternoon, CARD_END, ChemPlant, MassDriver, Moe, NEXT_IN, Orbit, PartCard, SouthPole, Tug} from './Code';
import {Animals, Desal, Tonnes, Wells} from './Charts';
import {Plants} from './Plants';
import {Capacity, Care, Commuters, EWaste, Hall, HighRise, Install, Lines, Zone, ZoneFuture, ZONE_CUT} from './Review5';
import {Almeria, AlmeriaFuture, AlmeriaIss, Cement, Courier, Crops, DRIP_CUT, Drip, Feedlot, Furnace, JobFair, Lab, Launch, MeatPan, Office, Orion, Petri, Unload, Rail, Rassor, Shipyard, Site,
  SteelMill, Tanks, Technicians, Water} from './Footage';
import {P5_END, cue} from './kit';
import {Debris} from './Debris';
import {makeWarp} from '../lib/warp';
import W5pts from '../../../vo/P5/warp.json';

type Shot = {id: string; a: number; b: number; C: React.FC<{at: number}>};
// 11 Dec (2) L109 re-take ("Even in the runs that go well, the years between..." +1.437 s): its cuts word-warped onto the new
// take (commuters now open on "Even"); every shot from L111 on moves by D111 (against the old L111 start, 105.022).
// 12 Dec pacing (tools/vo/pace_all.py): every number below is on the OLD (pre-pace) Part timeline and goes through W5, the
// old -> new warp (vo/P5/warp.json). D111 is therefore frozen at its pre-pace value (L111 at 106.459 in vo/P5/prepace/lines.json);
// reading it from the paced lines.json would shift twice.
const W5 = makeWarp(W5pts);
const D111 = 106.459 - 105.022;
// The job-fair photo (MTA, CC BY 2.0, Wikimedia Commons) could not be downloaded tonight (Commons rate limit). When it is in
// public/p5/jobfair.jpg, set this to true: the courier then plays only on "their wages come under pressure".
export const HAVE_JOBFAIR = false;
const UNLOAD_IN = Math.round((cue('L109', 'while') - 0.08) * 24) / 24;
const MEAT_IN = Math.round((cue('L117', 'reaches') - 0.08) * 24) / 24;
const FARM_CUT = Math.round((cue('L117', 'every') - 0.05) * 24) / 24;

// (batch 3: the mass driver's generated still and its rail registration are gone; P5-030b is a placeholder)

export const SHOTS: Shot[] = [
  {id: 'P5-001 part card', a: 0, b: CARD_END, C: () => <PartCard />},     // exit: cool-down + micro-descent (cardout/CardExit), on top of P5-002
  // Review 5 (11 Dec, N55-N63, G1-G5): new shots in ./Review5.tsx; nothing below changes a cut time except the P5-005 split at "It".
  {id: 'P5-002 tower going up (N55)', a: NEXT_IN, b: W5(14.40), C: HighRise},
  {id: 'P5-003 afternoon / five years', a: W5(14.40), b: W5(24.80), C: Afternoon},
  // batch 3 (Geoff: "both"): the real zone today, then the future zone in this version (14 Dec: the Midjourney still as a satellite mosaic)
  {id: 'P5-004 Jebel Ali zone from the ISS (N56, rhyme A): today', a: W5(24.80), b: ZONE_CUT, C: Zone},
  {id: 'P5-004b future zone: satellite mosaic of the MJ still (14 Dec)', a: ZONE_CUT, b: W5(36.00), C: ZoneFuture},
  {id: 'P5-005a factory hall going up (N57)', a: W5(36.00), b: W5(43.10), C: Hall},
  {id: 'P5-005b machines installed (N57)', a: W5(43.10), b: W5(47.14), C: Install},
  {id: 'P5-006 technicians', a: W5(47.14), b: W5(49.81), C: Technicians},
  {id: 'P5-007 capacity: halls on the plot of people\'s work (N58)', a: W5(49.81), b: W5(59.88), C: Capacity},
  {id: 'P5-008 production lines multiply (N59)', a: W5(59.88), b: W5(67.90), C: Lines},
  {id: 'P5-009 housing estate', a: W5(67.90), b: W5(77.94), C: Site},
  {id: 'P5-010 commuters + Gap Ruler (N61)', a: W5(77.94), b: W5(86.43), C: Commuters},
  // 14 Dec: the office cuts on "while" to Geoff's container-unloading robot (P5-011b) for "robots are still too few ... physical jobs"
  {id: 'P5-011 office', a: W5(86.43), b: UNLOAD_IN, C: Office},
  {id: 'P5-011b robot unloading', a: UNLOAD_IN, b: W5(92.73), C: Unload},
  ...(HAVE_JOBFAIR ? [{id: 'P5-012a job fair', a: W5(92.73), b: W5(95.93), C: JobFair}, {id: 'P5-012b courier', a: W5(95.93), b: W5(98.15), C: Courier}]
    : [{id: 'P5-012 courier', a: W5(92.73), b: W5(98.15), C: Courier}]),
  {id: 'P5-013 a carer: dividend + job guarantee (N63)', a: W5(98.15), b: W5(104.95 + D111), C: Care},
  {id: 'P5-014a steelworks', a: W5(104.95 + D111), b: W5(110.64 + D111), C: SteelMill},
  // 11 Dec (2), viz audit O1: the Steel bar is folded into the plant map (P5-017); the furnace still opens on "Steel alone" instead
  {id: 'P5-015 molten iron (+ steel share)', a: W5(110.64 + D111), b: W5(119.64 + D111), C: Furnace},
  {id: 'P5-016 molten oxide cell', a: W5(119.64 + D111), b: W5(131.04 + D111), C: Moe},
  {id: 'P5-016b cement', a: W5(131.04 + D111), b: W5(134.45 + D111), C: Cement},
  {id: 'P5-017 plant map: steel and cement turning clean (O1)', a: W5(134.45 + D111), b: W5(148.85 + D111), C: Plants},
  // batch 3: the Seedream stills (units, mass driver, tug) are rejected; 14 Dec: Geoff's Midjourney V9 stills for the units and the
  // mass driver; the tug stays a placeholder (no still yet)
  // 14 Dec notes: the mirror is dropped; the plant clip plays full frame
  {id: 'P5-018 modular chemical plant (MJ still -> HappyWan take, full frame)', a: W5(148.85 + D111), b: W5(161.04 + D111), C: ChemPlant},
  {id: 'P5-019 water', a: W5(161.04 + D111), b: W5(167.24 + D111), C: Water},
  {id: 'P5-020 desalination cost', a: W5(167.24 + D111), b: W5(184.14 + D111), C: Desal},
  {id: 'P5-021a Almeria ISS', a: W5(184.14 + D111), b: W5(191.14 + D111), C: AlmeriaIss},
  {id: 'P5-021b Almeria Landsat (hero)', a: W5(191.14 + D111), b: cue('L113', 'coastlines') - 0.15, C: Almeria},
  // 15 Dec: the future coast (Geoff's Midjourney still) from "coastlines" to the old end of the Almeria shot
  {id: 'P5-021c future coast (MJ still)', a: cue('L113', 'coastlines') - 0.15, b: W5(199.74 + D111), C: AlmeriaFuture},
  // batch 3: the F16 re-scan's rail-laying shot runs to "robotic" (203.80), so "robotic shipyards" lands on the shipyard
  {id: 'P5-022a rail', a: W5(199.74 + D111), b: W5(203.80 + D111), C: Rail},
  {id: 'P5-022b shipyard', a: W5(203.80 + D111), b: W5(208.44 + D111), C: Shipyard},
  {id: 'P5-023a recycling', a: W5(208.44 + D111), b: W5(213.84 + D111), C: EWaste},
  {id: 'P5-023b one in four tonnes', a: W5(213.84 + D111), b: W5(219.15 + D111), C: Tonnes},
  {id: 'P5-024a lab', a: W5(219.15 + D111), b: W5(226.95 + D111), C: Lab},
  {id: 'P5-024b tanks', a: W5(226.95 + D111), b: W5(235.75 + D111), C: Tanks},
  // 14 Dec: cells, then Geoff's cultured meat in a pan on "reaches the price of farmed meat"
  {id: 'P5-025a cell culture', a: W5(235.75 + D111), b: MEAT_IN, C: Petri},
  {id: 'P5-025a2 cultured meat', a: MEAT_IN, b: W5(240.55 + D111), C: MeatPan},
  // 12 Dec: Geoff's feedlot clip (F30) under "factory farming, which confines tens of billions of animals", then the chart from
  // the gap before "every year" (on the frame, between the two words)
  {id: 'P5-025f feedlot', a: W5(240.55 + D111), b: FARM_CUT, C: Feedlot},
  {id: 'P5-025b animals', a: FARM_CUT, b: W5(246.75 + D111), C: Animals},
  // 14 Dec notes: two real shots split on "and irrigation": sorghum in hard sun, then drip irrigation at plant level
  {id: 'P5-026a crops bred for heat and drought', a: W5(246.75 + D111), b: DRIP_CUT, C: Crops},
  {id: 'P5-026b drip irrigation', a: DRIP_CUT, b: W5(255.15 + D111), C: Drip},
  {id: 'P5-027a launch', a: W5(255.15 + D111), b: W5(258.77 + D111), C: Launch},
  {id: 'P5-027b Orion and the Moon', a: W5(258.77 + D111), b: W5(263.87 + D111), C: Orion},
  {id: 'P5-028 south pole', a: W5(263.87 + D111), b: W5(273.55 + D111), C: SouthPole},
  {id: 'P5-029 wells', a: W5(273.55 + D111), b: W5(282.21 + D111), C: Wells},
  {id: 'P5-030a RASSOR', a: W5(282.21 + D111), b: W5(285.49 + D111), C: Rassor},
  {id: 'P5-030b mass driver (MJ still + 2.5D, 14 Dec)', a: W5(285.49 + D111), b: W5(292.53 + D111), C: ({at}) => <MassDriver at={at} desc="an electromagnetic launcher on the Moon: a long straight rail on the regolith near the south pole, a capsule leaving its end into black sky" />},
  {id: 'P5-031 tug and depot (PLACEHOLDER)', a: W5(292.53 + D111), b: W5(297.95 + D111), C: ({at}) => <Tug at={at} desc="a reusable orbital tug docked at a propellant depot in low Earth orbit, Earth below" />},
  // L119 VO v8 ("robots and ground-based lasers clear away decades of debris…"): L119 shots remapped word by word to the new take
  {id: 'P5-032a debris: robots + ground lasers', a: W5(297.95 + D111), b: W5(302.75 + D111), C: Debris},
  {id: 'P5-032 demonstration beam', a: W5(302.75 + D111), b: P5_END, C: Orbit},
];
