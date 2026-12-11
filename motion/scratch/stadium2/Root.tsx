import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {H1Lamp, H2Voxel} from './Humanoids';
import {ACCity, AFField, ALLine} from './Arms';
import {A1Full} from './full/A1';
import {A2Full} from './full/A2';
import {FULL_FRAMES} from './full/common';

export const Stadium2Root: React.FC = () => <>
  <Composition id="H1-lamp" component={H1Lamp} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="H2-voxel" component={H2Voxel} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="AF-field" component={AFField} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="AL-line" component={ALLine} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="AC-city" component={ACCity} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="A1-full" component={A1Full} durationInFrames={FULL_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="A2-full" component={A2Full} durationInFrames={FULL_FRAMES} fps={FPS} width={W} height={H} />
</>;
