// The P4 shot list: [start, end) in Part seconds, one element each. Times land on vo/P4/words.json.
import React from 'react';
import lines from '../../../vo/P4/lines.json';
import {PartCard} from './PartCard';
import {Units} from './Units';
import {Clip, Source} from './kit';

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
];
