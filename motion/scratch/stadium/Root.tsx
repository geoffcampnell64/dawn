import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import '@fontsource-variable/newsreader/opsz.css';
import {FPS, H, W} from '../../src/lib/theme';
import {Blueprint} from './Blueprint';
import {Diorama} from './Diorama';
import {Engraving} from './Engraving';
import {DODGER, Photo} from './Photo';

export const StadiumRoot: React.FC = () => <>
  <Composition id="SB-blueprint" component={Blueprint} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="SC-diorama" component={Diorama} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="SD-engraving" component={Engraving} durationInFrames={24} fps={FPS} width={W} height={H} />
  <Composition id="SA-photo-dodger" component={Photo} defaultProps={{cfg: DODGER}} durationInFrames={24} fps={FPS} width={W} height={H} />
</>;
