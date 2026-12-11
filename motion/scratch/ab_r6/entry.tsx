// Stills-only entry for the Section A/B batch-3 pass (review 6); not used by the film or the render jobs.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {SectionA, SECTION_A_FRAMES} from '../../src/sectionA/SectionA';
import {SectionB, SECTION_B_FRAMES} from '../../src/sectionB/SectionB';
const R: React.FC = () => <>
  <Composition id="SECTION-A" component={SectionA} durationInFrames={SECTION_A_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="SECTION-B" component={SectionB} durationInFrames={SECTION_B_FRAMES} fps={FPS} width={W} height={H} />
</>;
registerRoot(R);
