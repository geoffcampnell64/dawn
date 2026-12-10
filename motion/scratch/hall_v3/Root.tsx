import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Hall} from '../../src/sectionB/Hall';
import {CubesB8} from '../../src/sectionA/CubesB8';
import {lineStart} from '../../src/sectionB/kit';

const HF = Math.round((lineStart('L25') - lineStart('L23')) * FPS);
const V = (v: string) => () => <AbsoluteFill style={{background: '#000'}}><Hall t0={lineStart('L23')} variant={v as never} /></AbsoluteFill>;
export const MockRoot: React.FC = () => <>
  <Composition id="B8" component={() => <CubesB8 />} durationInFrames={48} fps={FPS} width={W} height={H} />
  <Composition id="HD" component={V('D')} durationInFrames={HF} fps={FPS} width={W} height={H} />
  <Composition id="HE" component={V('E')} durationInFrames={HF} fps={FPS} width={W} height={H} />
  <Composition id="HC" component={V('C')} durationInFrames={HF} fps={FPS} width={W} height={H} />
</>;
