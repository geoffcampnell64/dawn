// P7 opening motion tests (Geoff, 10 Dec): options A / B / C of docs/design_p7_open.md under the real card exit and L135's opening,
// Part time T0..T1 (L135 starts at 3.5 s after the new 2.5 s hold). Not part of the film; render at scale 2/3 (1280x720), audio muxed after.
import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Card, CARD_END} from '../../src/p7/Card';
import {AT, END, OptA, OptB, OptC} from './Opts';

export const T0 = 3.3, T1 = END;
const fr = (s: number) => Math.round(s * FPS);
const Test: React.FC<{O: React.FC}> = ({O}) => <AbsoluteFill style={{background: '#000'}}>
  <Sequence from={fr(AT - T0)}><O /></Sequence>
  <Sequence from={-fr(T0)} durationInFrames={fr(CARD_END)}><Card /></Sequence>
</AbsoluteFill>;
const A = () => <Test O={OptA} />, B = () => <Test O={OptB} />, C = () => <Test O={OptC} />;
export const TestRoot: React.FC = () => <>
  <Composition id="P7testA" component={A} durationInFrames={fr(T1 - T0)} fps={FPS} width={W} height={H} />
  <Composition id="P7testB" component={B} durationInFrames={fr(T1 - T0)} fps={FPS} width={W} height={H} />
  <Composition id="P7testC" component={C} durationInFrames={fr(T1 - T0)} fps={FPS} width={W} height={H} />
</>;
