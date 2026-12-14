// Part One, Section B (L19-L27): the cut, from the plan (docs/plan_sectionB.md) and the recorded word timings.
// The composition starts at the Part One time of L19 (vo/P1/lines.json), so the VO lays in at (line start - B_START).
// Shots are timed in absolute Part One seconds; each Sequence passes its absolute start (t0) to the shot.
// B8-B9 (the cubes) are a labelled placeholder of the exact duration, in their own Sequence, to be swapped.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS} from '../lib/theme';
import {Placeholder, lineStart} from './kit';
import {Premise} from './Premise';
import {Hall} from './Hall';           // B6-B7: docs/design_dc.md, one continuous shot L23 -> L25 (replaces Corridor + Labs)
import {Crowd} from './Crowd';
import {CubesB8} from '../sectionA/CubesB8';   // B8-B9: the cube world, continued from A03-cubezone

export const B_START = lineStart('L19');
export const B_END = lineStart('L29');                  // Section C starts on L29
export const SECTION_B_FRAMES = Math.round((B_END - B_START) * FPS);
export const B_VO = ['L19', 'L23', 'L25', 'L27'];                  // 14 Dec: L21 merged into L19 (M2)

// [id, absolute start, component]
export const B_SHOTS: [string, number, React.FC<{t0: number}> | null][] = [
  ['B1-B5 premise', lineStart('L19'), Premise],     // one continuous shot, L19 -> L23 (B1: RulerSet.tsx; B2-B5: docs/design_premise.md)
  ['B6-B7 hall', lineStart('L23'), Hall],
  ['B8-B9 cubes', lineStart('L25'), CubesB8],
  ['B10-B11 crowd', lineStart('L27'), Crowd],
];
const fr = (t: number) => Math.round((t - B_START) * FPS);
export const CUBES_SLOT = {from: fr(lineStart('L25')), durationInFrames: fr(lineStart('L27')) - fr(lineStart('L25'))};

export const SectionB: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  {B_SHOTS.map(([id, at, C], i) => {
    const end = i + 1 < B_SHOTS.length ? B_SHOTS[i + 1][1] : B_END, from = fr(at), d = fr(end) - from;
    return <Sequence key={id} name={id} from={from} durationInFrames={d}>
      {C ? <C t0={B_START + from / FPS} /> : <Placeholder label="CUBES B8-B9" note={`placeholder · ${(d / FPS).toFixed(2)} s · L25 · swap for the cube render`} />}
    </Sequence>;
  })}
</AbsoluteFill>;
