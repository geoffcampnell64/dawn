import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {OptA, OptB, OptC, PREMISE_FRAMES} from './PremiseOpts';
import {HallA, HallB, HallC, HALL_FRAMES} from './HallOpts';

export const MockRoot: React.FC = () => <>
  <Composition id="PremA" component={OptA} durationInFrames={PREMISE_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="PremB" component={OptB} durationInFrames={PREMISE_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="PremC" component={OptC} durationInFrames={PREMISE_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="HallA" component={HallA} durationInFrames={HALL_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="HallB" component={HallB} durationInFrames={HALL_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="HallC" component={HallC} durationInFrames={HALL_FRAMES} fps={FPS} width={W} height={H} />
</>;
