// The P4 shot list: [start, end) in Part seconds, one element each. Times land on vo/P4/words.json.
import React from 'react';
import lines from '../../../vo/P4/lines.json';
import {PartCard, CARD_END, NEXT_IN} from './PartCard';
import {Units} from './Units';
import {Clip, Label, Push, Source, Still25} from './kit';
import {Forecast, Route, Supergrid} from './Grid';
import {Chips, Reversible} from './Compute';
import {SunPeople} from './SunPeople';
import {Hot, Steer} from './Fusion';
import {Bet, Capacity, ComputeBlocks, Fits, Gain, Grid80, Price, WhKg} from './Charts';

const last = lines.lines[lines.lines.length - 1];
export const P4_END = Math.round((last.start + last.dur + 2) * 24) / 24;             // end of L101 + 2 s
export type Shot = {id: string; at: number; end: number; el: () => React.ReactNode};
export const SHOTS: Shot[] = [
  // L89 "Part Four. The Engine."
  {id: '001', at: 0, end: CARD_END, el: () => <PartCard />},          // exit: cool-down + micro-descent (cardout/CardExit), on top of 002
  // L91 "Through the 2030s, the limit on AI is electricity, because chips can be built faster than the power plants to run them."
  {id: '002', at: NEXT_IN, end: 13.25, el: () => <><Clip src="p4/lines_plants.mp4" push={0.05} /><Source t="Transmission lines and a power station at sunset · Pixabay video 2151 (FindingFootage), slowed" /></>},
  // "Today the world's data centres ... About a fifth of it goes to AI." (one continuous unit chart)
  {id: '003', at: 13.25, end: 36.35, el: () => <Units />},
  // L93 "The early build-out is dirty. The fastest way to power a data centre today is to burn natural gas beside it ..."
  {id: '004', at: 36.35, end: 46.7, el: () => <><Still25 img="p4/gas_campus.jpg" push={0.08} drift={[0.016, 0.004]} />
    <Label at={41.7} t="gas turbines beside a data centre" sub="as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas)" until={46.6} />
    <Source t="Generated still (Seedream 5.5, no people) after press aerials of on-site gas generation at AI campuses · illustrative" /></>},
  // L93 "The bet is ... the carbon from the takeoff stays in the air for centuries."
  {id: '005', at: 46.7, end: 65.35, el: () => <Bet />},
  // L95 "In this version the clean build-out comes fast, and solar leads it."
  {id: '006', at: 65.35, end: 70.15, el: () => <><Clip src="p4/solar_dawn.mp4" push={0.04} /><Source t="Solar trackers at sunrise · Pixabay video 5858" /></>},
  // L95 "A solar panel is a factory product ... the cheapest electricity there has ever been."
  {id: '007', at: 70.15, end: 80.35, el: () => <Price />},
  // "The world's solar fleet passed three terawatts ... under a tenth of the world's electricity in 2025."
  {id: '008', at: 80.35, end: 93.4, el: () => <Capacity />},
  // "In the simulation, once robots take over the installation, the amount built each year grows about tenfold by 2040,"
  {id: '009', at: 93.4, end: 100.35, el: () => <><Still25 img="p4/terabase.jpg" push={0.07} drift={[0.014, 0.004]} />
    <Label at={94.6} t="robots install solar" sub="today: early systems like this one · tenfold by 2040 in the simulation" until={100.3} />
    <Source t="Terabase Energy's autonomous installation rover carrying a pre-assembled module string, DOE Solar Energy Technologies Office · photo Terabase (editorial use)" /></>},
  // "and solar becomes the world's largest source of electricity, supplying nearly half of it."
  {id: '010', at: 100.35, end: 105.6, el: () => <><Clip src="p4/solar_field.mp4" push={0.05} />
    <Label at={100.9} t="solar: the largest source of electricity" sub="nearly half, by 2040 · simulation" until={105.55} />
    <Source t="Solar farm · Pixabay video 152624 (MarandaP)" /></>},
  // "Hour by hour, AI forecasts weather and demand, and it balances that much sunshine against millions of loads every second."
  {id: '011', at: 105.6, end: 113.85, el: () => <Forecast />},
  // "Cheap sodium batteries, built from one of the most abundant elements on Earth, carry the power through the night."
  {id: '012', at: 113.85, end: 119.95, el: () => <><Still25 img="p4/bess.jpg" push={0.07} drift={[0.012, 0.003]} />
    <Label at={114.3} t="sodium-ion batteries" sub="sodium: about 2.4% of Earth's crust, extracted from salt" until={119.9} />
    <Source t="Generated still (Seedream 5.5, no people) of a grid battery yard at dusk, after Edwards & Sanborn and Moss Landing aerials · illustrative" /></>},
  // "By the mid-2030s the best batteries hold twice as much energy per kilogram ... a full shift."
  {id: '013', at: 119.95, end: 129.95, el: () => <WhKg />},
  // L97 "The grid costs almost as much as the panels ... the sunniest land is rarely where people live."
  {id: '014', at: 129.95, end: 137.35, el: () => <SunPeople />},
  // L97 "The International Energy Agency estimates ... as much as the entire grid that exists now."
  {id: '015', at: 137.35, end: 149.25, el: () => <Grid80 />},
  // "A single new line can take a decade to approve. Superintelligence goes after the slow parts ... take years."
  {id: '016', at: 149.25, end: 162.85, el: () => <Route />},
  // "From around 2030, the giant custom-built transformers that take years to arrive"
  {id: '017', at: 162.85, end: 168.0, el: () => <><Still25 img="p4/transformer.jpg" push={0.07} drift={[0.014, 0.003]} />
    <Label at={164.6} t="large power transformers: years to deliver" sub="each one custom-built" until={167.95} />
    <Source t="Generated still (Seedream 5.5, no people) after photographs of transformer 'mega load' road moves in Arizona · illustrative" /></>},
  // "From around 2030, the giant custom-built transformers ... built from power electronics on ordinary assembly lines."
  {id: '018', at: 168.0, end: 173.1, el: () => <><Still25 img="p4/sst_line.jpg" push={0.07} drift={[0.01, 0.003]} />
    <Source t="Generated still (Seedream 5.5, no people) of a power-electronics assembly line, after SMA and Tesla factory photographs · illustrative" /></>},
  // "Robots string the lines,"
  {id: '019', at: 173.1, end: 175.9, el: () => <><Still25 img="p4/drone_stringing.jpg" push={0.06} drift={[-0.012, 0.003]} />
    <Source t="Generated still (Seedream 5.5): a drone pulls a pilot line between towers, as line contractors already do · illustrative" /></>},
  // "... high-voltage cables over land and under the sea join national grids into continental supergrids."
  {id: '020', at: 175.9, end: 181.1, el: () => <Supergrid />},
  // L99 "By the end of 2040 there's about two thousand times as much computing power in the world as there is today."
  {id: '021', at: 181.1, end: 187.7, el: () => <ComputeBlocks />},
  // "AI helps lay out chips ... By the early 2030s some processors do their arithmetic with light." (one continuous move)
  {id: '022', at: 187.7, end: 208.5, el: () => <Chips />},
  // "Better design and light are how that much computing fits into AI's share of the world's power."
  {id: '024', at: 208.5, end: 214.2, el: () => <Fits />},
  // "Further out, after 2040, is the reversible computer ... throw away as heat."
  {id: '025', at: 214.2, end: 224.35, el: () => <Reversible />},
  // L101 "Fusion is the longer-term prize. Its fuel comes from seawater"
  {id: '026', at: 224.35, end: 228.6, el: () => <><Clip src="p4/sea.mp4" push={0.04} /><Source t="The sea at sunrise · Pixabay video 21175 (ChristianBodhi)" /></>},
  // "and lithium, and it produces no carbon and very little long-lived waste."
  {id: '027', at: 228.6, end: 233.0, el: () => <><Push img="p4/atacama.jpg" k0={1.02} k1={1.1} />
    <Label at={228.9} t="lithium evaporation ponds, Salar de Atacama, Chile" until={232.9} />
    <Source t="NASA/JPL ASTER image PIA23420 (2019), public domain" /></>},
  // "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it."
  {id: '028', at: 233.0, end: 239.5, el: () => <Hot />},
  // "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control systems."
  {id: '029', at: 239.5, end: 249.2, el: () => <Steer />},
  // L101 "In the early 2030s an experimental reactor releases more than ten times the power ... settles the physics."
  {id: '030', at: 249.2, end: 257.0, el: () => <Gain />},
  // "By 2040 the first fusion power plants are under construction, and in the 2040s they start feeding the grid." (+2 s tail)
  {id: '031', at: 257.0, end: P4_END, el: () => <><Clip src="p4/lines_gold.mp4" push={0.05} />
    <Label at={257.3} t="first fusion power plants under construction by 2040" sub="feeding the grid in the 2040s · forecast" until={264.6} />
    <Source t="Transmission tower at sunset · Pixabay video 53364 (Close-UpStock)" /></>},
];
