// The P5 cut: one row per shot, a/b = start/end in Part Five seconds (= span seconds; frame 0 = Part time 0), cut on the
// recorded words (vo/P5/words.json). Hard cuts; nothing returns to an earlier picture.
import React from 'react';
import {Afternoon, CARD_END, CellCopy, CubesReturn, MassDriver, Mirror, Moe, NEXT_IN, Orbit, PartCard, SouthPole, Tug} from './Code';
import {Animals, Desal, Dividend, Doubling, Industry, Robots, Steel, Tonnes, Wells} from './Charts';
import {Almeria, AlmeriaIss, Cement, Courier, Drip, Furnace, JobFair, Lab, Launch, Office, Orion, Petri, Port, Rail, Rassor, Scrap, Shipyard, Site,
  SteelMill, Tanks, Technicians, Water, Workers} from './Footage';
import {P5_END} from './kit';

type Shot = {id: string; a: number; b: number; C: React.FC<{at: number}>};
// The job-fair photo (MTA, CC BY 2.0, Wikimedia Commons) could not be downloaded tonight (Commons rate limit). When it is in
// public/p5/jobfair.jpg, set this to true: the courier then plays only on "their wages come under pressure".
export const HAVE_JOBFAIR = false;

const RAIL: [number, number, number, number] = [619, 673, 1650, 401];   // the mass driver's track in the generated still (px)

export const SHOTS: Shot[] = [
  {id: 'P5-001 part card', a: 0, b: CARD_END, C: () => <PartCard />},     // exit: cool-down + micro-descent (cardout/CardExit), on top of P5-002
  {id: 'P5-002 workers', a: NEXT_IN, b: 14.40, C: Workers},
  {id: 'P5-003 afternoon / five years', a: 14.40, b: 24.80, C: Afternoon},
  {id: 'P5-004 port (rhyme A)', a: 24.80, b: 36.00, C: Port},
  {id: 'P5-005 factory cell copies', a: 36.00, b: 47.30, C: CellCopy},
  {id: 'P5-006 technicians', a: 47.30, b: 50.00, C: Technicians},
  {id: 'P5-007 doubling (illustrative)', a: 50.00, b: 59.90, C: Doubling},
  {id: 'P5-008 robots added', a: 59.90, b: 66.70, C: Robots},
  {id: 'P5-009 house site (rhyme C)', a: 66.70, b: 76.90, C: Site},
  {id: 'P5-010 cubes return', a: 76.90, b: 83.60, C: CubesReturn},
  {id: 'P5-011 office', a: 83.60, b: 90.00, C: Office},
  ...(HAVE_JOBFAIR ? [{id: 'P5-012a job fair', a: 90.00, b: 93.20, C: JobFair}, {id: 'P5-012b courier', a: 93.20, b: 95.50, C: Courier}]
    : [{id: 'P5-012 courier', a: 90.00, b: 95.50, C: Courier}]),
  {id: 'P5-013 thinking work + dividend', a: 95.50, b: 103.90, C: Dividend},
  {id: 'P5-014a steelworks', a: 103.90, b: 109.60, C: SteelMill},
  {id: 'P5-014 steel CO2', a: 109.60, b: 114.70, C: Steel},
  {id: 'P5-015 molten iron', a: 114.70, b: 118.60, C: Furnace},
  {id: 'P5-016 molten oxide cell', a: 118.60, b: 130.00, C: Moe},
  {id: 'P5-016b cement', a: 130.00, b: 133.40, C: Cement},
  {id: 'P5-017 industry share', a: 133.40, b: 147.80, C: Industry},
  {id: 'P5-018 mirror', a: 147.80, b: 160.00, C: ({at}) => <Mirror at={at} img="p5/units.jpg" />},
  {id: 'P5-019 water', a: 160.00, b: 166.20, C: Water},
  {id: 'P5-020 desalination cost', a: 166.20, b: 183.10, C: Desal},
  {id: 'P5-021a Almeria ISS', a: 183.10, b: 190.10, C: AlmeriaIss},
  {id: 'P5-021b Almeria Landsat (hero)', a: 190.10, b: 198.70, C: Almeria},
  {id: 'P5-022a rail', a: 198.70, b: 202.60, C: Rail},
  {id: 'P5-022b shipyard', a: 202.60, b: 207.40, C: Shipyard},
  {id: 'P5-023a recycling', a: 207.40, b: 212.80, C: Scrap},
  {id: 'P5-023b one in four tonnes', a: 212.80, b: 218.10, C: Tonnes},
  {id: 'P5-024a lab', a: 218.10, b: 225.90, C: Lab},
  {id: 'P5-024b tanks', a: 225.90, b: 234.70, C: Tanks},
  {id: 'P5-025a cell culture', a: 234.70, b: 239.50, C: Petri},
  {id: 'P5-025b animals', a: 239.50, b: 245.70, C: Animals},
  {id: 'P5-026 drip', a: 245.70, b: 254.10, C: Drip},
  {id: 'P5-027a launch', a: 254.10, b: 257.60, C: Launch},
  {id: 'P5-027b Orion and the Moon', a: 257.60, b: 262.70, C: Orion},
  {id: 'P5-028 south pole', a: 262.70, b: 272.30, C: SouthPole},
  {id: 'P5-029 wells', a: 272.30, b: 280.80, C: Wells},
  {id: 'P5-030a RASSOR', a: 280.80, b: 284.10, C: Rassor},
  {id: 'P5-030b mass driver', a: 284.10, b: 291.20, C: ({at}) => <MassDriver at={at} img="p5/massdriver.jpg" rail={RAIL} dur={7.1} />},
  {id: 'P5-031 tug and depot', a: 291.20, b: 296.50, C: ({at}) => <Tug at={at} img="p5/tug.jpg" />},
  {id: 'P5-032 debris and beam', a: 296.50, b: P5_END, C: Orbit},
];
