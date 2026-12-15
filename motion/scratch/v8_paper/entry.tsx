// v8 paper-survey checks (15 Dec): a slim entry with only the four sections that hold the fixed paper beats (stills only; the film uses Root.tsx)
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {OpeningFull, OPENING_FRAMES} from '../../src/open/OpeningFull';
import {SectionA, SECTION_A_FRAMES} from '../../src/sectionA/SectionA';
import {P2A, P2A_FRAMES} from '../../src/p2a/P2A';
import {P2B, P2B_FRAMES} from '../../src/p2b/P2B';
registerRoot(() => <>
  <Composition id="OPENING" component={OpeningFull} durationInFrames={OPENING_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="SECTION-A" component={SectionA} durationInFrames={SECTION_A_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="P2A" component={P2A} durationInFrames={P2A_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="P2B" component={P2B} durationInFrames={P2B_FRAMES} fps={FPS} width={W} height={H} />
</>);
