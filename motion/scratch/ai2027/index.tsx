// Scratch entry for the v8 B1 preview (docs/v8/ai2027_chart.md): SECTION-B only. Not part of the film's Root.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {SectionB, SECTION_B_FRAMES} from '../../src/sectionB/SectionB';

const PreviewRoot: React.FC = () => <Composition id="SECTION-B" component={SectionB} durationInFrames={SECTION_B_FRAMES} fps={FPS} width={W} height={H} />;
registerRoot(PreviewRoot);
