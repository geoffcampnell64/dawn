import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import '@fontsource-variable/newsreader/opsz.css';
import {FPS, H, W} from '../../src/lib/theme';
import {Blueprint} from './Blueprint';

export const StadiumRoot: React.FC = () => <>
  <Composition id="SB-blueprint" component={Blueprint} durationInFrames={24} fps={FPS} width={W} height={H} />
</>;
