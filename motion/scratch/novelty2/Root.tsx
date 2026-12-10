import React from 'react';
import {Composition} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Threads} from './Threads';
import {Lineage} from './Lineage';
import {Field} from './Field';
import {Section, Times} from './Chips';

// Frame 0 of each = the shot's start in Part seconds (see each file's header)
export const MockRoot: React.FC = () => <>
  <Composition id="N2threads" component={Threads} durationInFrames={Math.round((98.93 - 92.51) * FPS)} fps={FPS} width={W} height={H} />
  <Composition id="N4lineage" component={Lineage} durationInFrames={Math.round((49 - 21.6) * FPS)} fps={FPS} width={W} height={H} />
  <Composition id="N6field" component={Field} durationInFrames={Math.round((197.62 - 189.9) * FPS)} fps={FPS} width={W} height={H} />
  <Composition id="N8times" component={Times} durationInFrames={Math.round((191.3 - 183.98) * FPS)} fps={FPS} width={W} height={H} />
  <Composition id="N8section" component={Section} durationInFrames={Math.round((200.6 - 191.3) * FPS)} fps={FPS} width={W} height={H} />
</>;
