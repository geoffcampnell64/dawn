// The P2B cut: one row per shot, a/b = start/end in span seconds (Part time - 204.433).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Template} from './Template';

type Shot = {id: string; a: number; b: number; C: React.FC};
const Todo = (label: string): React.FC => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;

export const SHOTS: Shot[] = [
  {id: 'P2-021 template', a: 0, b: 11.1, C: Template},
  {id: 'P2-022a export controls', a: 11.1, b: 18.7, C: Todo('commerce')},
  {id: 'P2-022b permits', a: 18.7, b: 21.05, C: Todo('plant')},
  {id: 'P2-022c contracts', a: 21.05, b: 23.8, C: Todo('pentagon')},
  {id: 'P2-023 gate', a: 23.8, b: 32.4, C: Todo('gate')},
  {id: 'P2-024 pact', a: 32.4, b: 45.3, C: Todo('pact')},
  {id: 'P2-026 chip', a: 45.3, b: 59.0, C: Todo('chip')},
  {id: 'P2-028 clusters', a: 59.0, b: 69.9, C: Todo('clusters')},
  {id: 'P2-029 egress', a: 69.9, b: 75.2, C: Todo('egress')},
  {id: 'P2-030 testing', a: 75.2, b: 100.0, C: Todo('testing')},
  {id: 'P2-033a weights', a: 100.0, b: 105.55, C: Todo('hall')},
  {id: 'P2-033b whistleblowers', a: 105.55, b: 108.85, C: Todo('capitol')},
  {id: 'P2-033c dna', a: 108.85, b: 111.75, C: Todo('lab')},
  {id: 'P2-033d grids water', a: 111.75, b: 116.2, C: Todo('water')},
  {id: 'P2-033e launch', a: 116.2, b: 119.7, C: Todo('launch')},
  {id: 'P2-034 globe', a: 119.7, b: 148.4, C: Todo('globe')},
  {id: 'P2-037 ruler', a: 148.4, b: 154.0, C: Todo('ruler')},
  {id: 'P2-038 work', a: 154.0, b: 165.9, C: Todo('welder')},
  {id: 'P2-039 pumpjacks', a: 165.9, b: 173.8, C: Todo('pumpjacks')},
  {id: 'P2-040 ruler 2030', a: 173.8, b: 182.7, C: Todo('ruler 2030')},
  {id: 'P2-041 dividend', a: 182.7, b: 207.1, C: Todo('dividend')},
  {id: 'P2-043 trail crew', a: 207.1, b: 212.35, C: Todo('trail')},
  {id: 'P2-044 alaska', a: 212.35, b: 216.5, C: Todo('juneau')},
  {id: 'P2-045 pfd', a: 216.5, b: 228.4, C: Todo('pfd')},
  {id: 'P2-047 pact complete', a: 228.4, b: 238.5, C: Todo('pact complete')},
  {id: 'P2-048 globe dawn', a: 238.5, b: 246.4, C: Todo('globe dawn')},
  {id: 'P2-049 coin', a: 246.4, b: 251.38, C: Todo('coin')},
];
