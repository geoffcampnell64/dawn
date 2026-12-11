// P7 opening v2 motion tests (docs/design_p7_open_v2.md): T1 'pile' and T2 'cliff' under the real card exit and L135's opening,
// Part time T0..END (L135 at 3.5 s). Not part of the film; render at scale 2/3 (1280x720), audio muxed after.
import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Card, CARD_END} from '../../src/p7/Card';
import {AT, END, Runs, Variant} from './Runs';
import {Failures} from './Failures';

export const T0 = 3.3;
const fr = (s: number) => Math.round(s * FPS);
// drawn at 1920x1080 and shown at 2/3 (the composition is 1280x720, so the render needs no fractional --scale)
const Test: React.FC<{v: Variant}> = ({v}) => <AbsoluteFill style={{background: '#000'}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(0.6666667)', transformOrigin: '0 0'}}>
    <Sequence from={fr(AT - T0)}><Runs v={v} /></Sequence>
    <Sequence from={-fr(T0)} durationInFrames={fr(CARD_END)}><Card /></Sequence>
  </div>
</AbsoluteFill>;
const T1 = () => <Test v="pile" />, T2 = () => <Test v="cliff" />;
// the film build of T1 (Failures.tsx, ready for src/p7), full size, P7-002's span (NEXT_IN .. 13.8) under the real card
const Film = () => <AbsoluteFill style={{background: '#000'}}>
  <Sequence from={fr(AT - T0)} durationInFrames={fr(13.8 - AT)}><Failures at={AT} /></Sequence>
  <Sequence from={-fr(T0)} durationInFrames={fr(CARD_END)}><Card /></Sequence>
</AbsoluteFill>;
export const TestRoot: React.FC = () => <>
  <Composition id="P7v2Film" component={Film} durationInFrames={fr(13.8 - T0)} fps={FPS} width={W} height={H} />
  <Composition id="P7v2T1" component={T1} durationInFrames={fr(END - T0)} fps={FPS} width={1280} height={720} />
  <Composition id="P7v2T2" component={T2} durationInFrames={fr(END - T0)} fps={FPS} width={1280} height={720} />
</>;
