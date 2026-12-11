// The P4 shot list: [start, end) in Part seconds, one element each. Times land on vo/P4/words.json.
import React from 'react';
import lines from '../../../vo/P4/lines.json';
import {PartCard, CARD_END, NEXT_IN} from './PartCard';
import {Power} from './Power';
import {Clip, Label, Push, Source, Still25, cue} from './kit';
import {Forecast, Route, Supergrid} from './Grid';
import {Reversible} from './Compute';
import {Chip, CUE as CHIP, Times} from './Chip';
import {SunPeople} from './SunPeople';
import {Hot, Steer} from './Fusion';
import {F11_ITER_PIT, F13_NIF} from './supplied';
import {Bet, Capacity, Fits, Gain, Grid80, Price, WhKg} from './Charts';

const last = lines.lines[lines.lines.length - 1];
// Review 5 cut points by word: "enough for electric long-haul trucks" / "and robots that work a full shift"
const R5 = {truck: Math.round((cue('L95', 'enough') - 0.08) * 24) / 24, robot: Math.round((cue('L95', 'and', 5) - 0.04) * 24) / 24};
export const P4_END = Math.round((last.start + last.dur + 2) * 24) / 24;             // end of L101 + 2 s
export type Shot = {id: string; at: number; end: number; el: () => React.ReactNode};
export const SHOTS: Shot[] = [
  // L89 "Part Four. The Engine."
  {id: '001', at: 0, end: CARD_END, el: () => <PartCard />},          // exit: cool-down + micro-descent (cardout/CardExit), on top of 002
  // L91 "Through the 2030s, the limit on AI is electricity, because chips can be built faster than the power plants to run them."
  {id: '002', at: NEXT_IN, end: 12.96, el: () => <><Clip src="p4/lines_plants.mp4" push={0.05} /></>},
  // "Today the world's data centres ... About a quarter of it goes to AI." (real power stations on the night map, then a linear TW column)
  {id: '003', at: 12.96, end: 37.87, el: () => <Power />},
  // L93 "The early build-out is dirty. The fastest way to power a data centre today is to burn natural gas in turbines beside it ..."
  {id: '004', at: 37.87, end: 49.01, el: () => <><Still25 img="p4/gas_campus.jpg" push={0.08} drift={[0.016, 0.004]} />
    <Label at={43.22} t="natural gas turbines beside a data centre" sub="as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas)" until={48.9} /></>},
  // L93 "The bet is ... the carbon from the takeoff stays in the air for centuries."
  {id: '005', at: 49.01, end: 68.31, el: () => <Bet />},
  // L95 "In this version the clean build-out comes fast, and solar leads it."
  {id: '006', at: 68.31, end: 73.1, el: () => <><Clip src="p4/solar_dawn.mp4" push={0.04} /></>},
  // L95 "A solar panel is a factory product ... the cheapest electricity there has ever been."
  {id: '007', at: 73.1, end: 83.06, el: () => <Price />},
  // "The world's solar fleet passed three terawatts ... under a tenth of the world's electricity in 2025."
  {id: '008', at: 83.06, end: 96.2, el: () => <Capacity />},
  // "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040."
  {id: '009', at: 96.2, end: 103.69, el: () => <><Still25 img="p4/terabase.jpg" push={0.07} drift={[0.014, 0.004]} />
    <Label at={97.39} t="robots install solar" sub="today: early systems like this one · more than tenfold by 2040 in the simulation" until={103.63} /></>},
  // "Solar becomes the world's largest source of electricity, supplying nearly half of it."
  {id: '010', at: 103.69, end: 108.87, el: () => <><Clip src="p4/solar_field.mp4" push={0.05} />
    <Label at={104.17} t="solar: the largest source of electricity" sub="nearly half, by 2040 · simulation" until={108.83} /></>},
  // "Hour by hour, AI forecasts weather and demand, and it balances that much sunshine against millions of loads every second."
  {id: '011', at: 108.87, end: 117.03, el: () => <Forecast />},
  // "Cheap sodium batteries, built from one of the most abundant elements on Earth, carry the power through the night."
  {id: '012', at: 117.03, end: 122.99, el: () => <><Still25 img="p4/bess.jpg" push={0.07} drift={[0.012, 0.003]} />
    <Label at={117.26} t="sodium-ion batteries" sub="sodium: about 2.4% of Earth's crust, extracted from salt" until={122.98} /></>},
  // "By the mid-2030s the best batteries hold twice as much energy per kilogram ... a full shift."
  {id: '013', at: 122.99, end: R5.truck, el: () => <WhKg />},
  // "enough for electric long-haul trucks" (Review 5 N47): a real electric heavy truck on a motorway
  {id: '013t', at: R5.truck, end: R5.robot, el: () => <><Push img="p4/r5_truck.jpg" k0={1.03} k1={1.09} x0={10} x1={-30} />
    <Label at={R5.truck + 0.1} t="electric long-haul trucks" sub="today: a Volvo FH Electric on the A16, Rotterdam" until={R5.robot} /></>},
  // "and robots that work a full shift": a real humanoid robot at work (Robonaut 2 on the ISS; not Part One's Unitree clip)
  {id: '013r', at: R5.robot, end: 132.83, el: () => <><Push img="p4/r5_robot.jpg" k0={1.02} k1={1.08} origin="62% 40%" />
    <Label at={R5.robot + 0.1} t="and robots that work a full shift" sub="today: NASA's humanoid Robonaut 2 at work on the space station" until={132.8} /></>},
  // L97 "The grid costs almost as much as the panels ... the sunniest land is rarely where people live."
  {id: '014', at: 132.83, end: 140.23, el: () => <SunPeople />},
  // L97 "The International Energy Agency estimates ... as much as the entire grid that exists now."
  {id: '015', at: 140.23, end: 152.13, el: () => <Grid80 />},
  // "A single new line can take a decade to approve. Superintelligence goes after the slow parts ... take years."
  {id: '016', at: 152.13, end: 165.73, el: () => <Route />},
  // "From around 2030, the giant custom-built transformers that take years to arrive"
  {id: '017', at: 165.73, end: 170.88, el: () => <><Still25 img="p4/transformer.jpg" push={0.07} drift={[0.014, 0.003]} />
    <Label at={167.48} t="large power transformers: years to deliver" sub="each one custom-built" until={170.83} /></>},
  // "From around 2030, the giant custom-built transformers ... built from power electronics on ordinary assembly lines."
  // (Review 5 N50) real footage of electronics instead of the generated line with pallets; a stand-in until real power-electronics
  // production footage is found (listed for Geoff)
  {id: '018', at: 170.88, end: 175.98, el: () => <><Clip src="p4/r5_pcb.mp4" push={0.05} />
    <Label at={171.1} t="solid-state transformers" sub="power electronics, made on ordinary assembly lines · from around 2030" until={175.9} /></>},
  // "Robots string the lines,"
  // (Review 5 N51, G3: no drones) a real helicopter working a high-voltage line
  {id: '019', at: 175.98, end: 178.78, el: () => <><Push img="p4/r5_heli.jpg" k0={1.03} k1={1.1} origin="70% 30%" />
    <Label at={176.1} t="robots string the lines" sub="today: helicopter line crews, 230 kV, California" until={178.7} /></>},
  // "... high-voltage cables over land and under the sea join national grids into continental supergrids."
  {id: '020', at: 178.78, end: 183.98, el: () => <Supergrid />},
  // L99 "By the end of 2040 there's roughly four and a half thousand times as much computing power in the world as there is today."
  {id: '021', at: 183.98, end: CHIP.ai - 0.17, el: () => <Times />},
  // "AI helps lay out chips ... By the early 2030s some processors do their arithmetic optically." (cut-away to the chip, then the light;
  // cues by word in Chip.tsx CUE)
  {id: '022', at: CHIP.ai - 0.17, end: CHIP.better - 0.37, el: () => <Chip />},
  // "Better design and photonics are how that much computing fits into AI's share of the world's power."
  {id: '024', at: CHIP.better - 0.37, end: 219.57, el: () => <Fits />},
  // "Further out, after 2040, is the reversible computer ... throw away as heat."
  {id: '025', at: 219.57, end: 229.87, el: () => <Reversible />},
  // L101 "Fusion is the longer-term prize. Its fuel comes from seawater"
  {id: '026', at: 229.87, end: 234.11, el: () => <><Clip src="p4/sea.mp4" push={0.04} /></>},
  // "and lithium, and it produces no carbon and very little long-lived waste."
  {id: '027', at: 234.11, end: 238.51, el: () => <><Push img="p4/atacama.jpg" k0={1.02} k1={1.1} />
    <Label at={234.41} t="lithium evaporation ponds, Salar de Atacama, Chile" until={238.41} /></>},
  // "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it." (F12 plasma, supplied)
  {id: '028', at: 238.51, end: 245.01, el: () => <Hot />},
  // "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control systems."
  {id: '029', at: 245.01, end: 254.71, el: () => <Steer />},
  // L101 "In the early 2030s an experimental reactor releases more than ten times the power ... settles the physics."
  // F13 (Geoff, supplied): today's experiment, the National Ignition Facility's target bay, under "...an experimental reactor"
  {id: '030a', at: 254.71, end: 257.40, el: () => <><Clip src={F13_NIF.src} from={F13_NIF.from} rate={F13_NIF.rate} push={0.04} />
    <Label at={254.91} t="fusion experiments today" sub="laser fusion at the National Ignition Facility" until={257.35} /></>},
  // "...releases more than ten times the power used to heat its plasma, which settles the physics." (gain chart from "releases")
  {id: '030', at: 257.40, end: 262.51, el: () => <Gain />},
  // "By 2040 the first fusion power plants are under construction, and in the 2040s they start feeding the grid." (+2 s tail;
  // F11 ITER sector into the pit, supplied: the stock pylon is gone)
  {id: '031', at: 262.51, end: P4_END, el: () => <><Clip src={F11_ITER_PIT.src} from={F11_ITER_PIT.from} rate={F11_ITER_PIT.rate} push={0.04} origin="40% 50%" />
    <Label at={262.81} t="first fusion power plants under construction by 2040" sub="feeding the grid in the 2040s · forecast" until={270.11} />
    <Source t={F11_ITER_PIT.caption} /></>},
];
