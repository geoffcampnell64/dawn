// The P4 shot list: [start, end) in Part seconds, one element each. Times land on vo/P4/words.json.
import React from 'react';
import lines from '../../../vo/P4/lines.json';
import {PartCard} from './PartCard';

const last = lines.lines[lines.lines.length - 1];
export const P4_END = Math.round((last.start + last.dur + 2) * 24) / 24;             // end of L101 + 2 s
export type Shot = {id: string; at: number; end: number; el: () => React.ReactNode};
export const SHOTS: Shot[] = [
  // L89 "Part Four. The Engine."
  {id: '001', at: 0, end: 5.55, el: () => <PartCard />},
];
