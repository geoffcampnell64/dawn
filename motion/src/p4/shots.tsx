// The P4 shot list: [start, end) in Part seconds, one element each. Times land on vo/P4/words.json.
import React from 'react';
import lines from '../../../vo/P4/lines.json';
import {PartCard} from './PartCard';
import {Units} from './Units';
import {Clip, Source} from './kit';
import {Bet, Capacity, ComputeBlocks, Fits, Gain, Grid80, Price, WhKg} from './Charts';

const last = lines.lines[lines.lines.length - 1];
export const P4_END = Math.round((last.start + last.dur + 2) * 24) / 24;             // end of L101 + 2 s
export type Shot = {id: string; at: number; end: number; el: () => React.ReactNode};
export const SHOTS: Shot[] = [
  // L89 "Part Four. The Engine."
  {id: '001', at: 0, end: 5.55, el: () => <PartCard />},
  // L91 "Through the 2030s, the limit on AI is electricity, because chips can be built faster than the power plants to run them."
  {id: '002', at: 5.55, end: 13.25, el: () => <><Clip src="p4/lines_plants.mp4" push={0.05} /><Source t="Transmission lines and a power station at sunset · Pixabay video 2151 (FindingFootage), slowed" /></>},
  // "Today the world's data centres ... About a fifth of it goes to AI." (one continuous unit chart)
  {id: '003', at: 13.25, end: 36.35, el: () => <Units />},
  // L93 "The bet is ... the carbon from the takeoff stays in the air for centuries."
  {id: '005', at: 46.7, end: 65.35, el: () => <Bet />},
  // L95 "A solar panel is a factory product ... the cheapest electricity there has ever been."
  {id: '007', at: 70.15, end: 80.35, el: () => <Price />},
  // "The world's solar fleet passed three terawatts ... under a tenth of the world's electricity in 2025."
  {id: '008', at: 80.35, end: 93.4, el: () => <Capacity />},
  // "By the mid-2030s the best batteries hold twice as much energy per kilogram ... a full shift."
  {id: '013', at: 119.95, end: 129.95, el: () => <WhKg />},
  // L97 "The International Energy Agency estimates ... as much as the entire grid that exists now."
  {id: '015', at: 137.35, end: 149.25, el: () => <Grid80 />},
  // L99 "By the end of 2040 there's about two thousand times as much computing power in the world as there is today."
  {id: '021', at: 181.1, end: 187.7, el: () => <ComputeBlocks />},
  // "Better design and light are how that much computing fits into AI's share of the world's power."
  {id: '024', at: 208.5, end: 214.2, el: () => <Fits />},
  // L101 "In the early 2030s an experimental reactor releases more than ten times the power ... settles the physics."
  {id: '030', at: 249.2, end: 257.0, el: () => <Gain />},
];
