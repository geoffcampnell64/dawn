// The P2A cut: one row per shot, start/end in Part Two seconds, landing on the recorded words.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Card} from './Card';
import {Takeoff} from './Takeoff';
import {Tested} from './Tested';
import {ApprovalLog, Lattice, Racing, Tls} from './Diagrams';
import {Crowd, Holes, Mirror} from './Diagrams2';
import {PaperLattice, PaperStatements} from './Papers';

export type ShotProps = {at: number; dur: number};
type Shot = {id: string; a: number; b: number; C: React.FC<ShotProps>};
const Todo = (label: string): React.FC<ShotProps> => () => <AbsoluteFill style={{background: '#000', color: '#777', fontFamily: F_MACHINE, fontSize: 30, alignItems: 'center', justifyContent: 'center'}}>{label}</AbsoluteFill>;

export const SHOTS: Shot[] = [
  {id: 'P2-001 card', a: 0, b: 6.3, C: Card},
  {id: 'P2-002 campus', a: 6.3, b: 10.6, C: Todo('campus')},
  {id: 'P2-003 takeoff', a: 10.6, b: 57.75, C: Takeoff},
  {id: 'P2-007 tested', a: 57.75, b: 72.0, C: Tested},
  {id: 'P2-009 log', a: 72.0, b: 78.9, C: ApprovalLog},
  {id: 'P2-010a minuteman', a: 78.9, b: 88.7, C: Todo('minuteman')},
  {id: 'P2-010b park', a: 88.7, b: 90.75, C: Todo('park')},
  {id: 'P2-010c chamber', a: 90.75, b: 92.75, C: Todo('chamber')},
  {id: 'P2-011 racing', a: 92.75, b: 99.4, C: Racing},
  {id: 'P2-013a paper', a: 99.4, b: 112.9, C: PaperLattice},
  {id: 'P2-013b lattice', a: 112.9, b: 116.55, C: Lattice},
  {id: 'P2-014a tls', a: 116.55, b: 118.55, C: Tls},
  {id: 'P2-014b grid', a: 118.55, b: 121.3, C: Todo('grid')},
  {id: 'P2-015a government', a: 121.3, b: 130.5, C: Todo('government')},
  {id: 'P2-015b networks', a: 130.5, b: 136.9, C: Todo('networks')},
  {id: 'P2-015c statements', a: 136.9, b: 147.4, C: PaperStatements},
  {id: 'P2-017 micrograph', a: 147.4, b: 154.95, C: Todo('micrograph')},
  {id: 'P2-018 mirror', a: 154.95, b: 164.55, C: Mirror},
  {id: 'P2-019a holes', a: 164.55, b: 171.95, C: Holes},
  {id: 'P2-019b swarm', a: 171.95, b: 175.25, C: Todo('swarm')},
  {id: 'P2-019c submarine', a: 175.25, b: 179.95, C: Todo('submarine')},
  {id: 'P2-020 crowd', a: 179.95, b: 188.7, C: Crowd},
  {id: 'L46a autonomy', a: 188.7, b: 193.85, C: Todo('autonomy')},
  {id: 'L46b drone', a: 193.85, b: 197.95, C: Todo('drone')},
  {id: 'L46c command', a: 197.95, b: 204.433, C: Todo('command')},
];
