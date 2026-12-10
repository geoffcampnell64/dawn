import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Power} from './Power';
import {Languages} from './Languages';
import {MaunaLoa} from './MaunaLoa';
import {Stadium} from './Stadium';
import {CountLine} from './CountLine';

export const NovRoot: React.FC = () => <>
  <Composition id="N1-power" component={Power} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="N3-stadium" component={Stadium} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="N3-line" component={CountLine} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="N5-languages" component={Languages} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="N7-maunaloa" component={MaunaLoa} durationInFrames={24} fps={FPS} width={W} height={H} />
</>;
