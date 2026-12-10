import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {FRAMES, OptA, OptB, OptC} from './Opts';

export const MockRoot: React.FC = () => <>
  <Composition id="P7openA" component={OptA} durationInFrames={FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="P7openB" component={OptB} durationInFrames={FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="P7openC" component={OptC} durationInFrames={FRAMES} fps={FPS} width={W} height={H} />
</>;
