// SCRATCH (P2A v05 stills): the three run-thread looks for P2-011 + the full P2A cut. Frame 0 of each variant = Part s 92.51.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Racing} from '../../src/p2a/Threads';
import {P2A, P2A_FRAMES} from '../../src/p2a/P2A';
const at = 92.51, n = Math.round((98.93 - at) * FPS);
registerRoot(() => <>
  <Composition id="trail" component={() => <Racing at={at} variant="trail" />} durationInFrames={n} fps={FPS} width={W} height={H} />
  <Composition id="loom" component={() => <Racing at={at} variant="loom" />} durationInFrames={n} fps={FPS} width={W} height={H} />
  <Composition id="paper" component={() => <Racing at={at} variant="paper" />} durationInFrames={n} fps={FPS} width={W} height={H} />
  <Composition id="P2A" component={P2A} durationInFrames={P2A_FRAMES} fps={FPS} width={W} height={H} />
</>);
