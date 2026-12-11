// Scratch preview entry for the v08 arm line (src/sectionC/ArmLine.tsx): SECTION-C only (the p1 entry also bundles A/B, which
// another session edits). Not part of the film. Stills: npx remotion still <bundle> SECTION-C out.jpg --frame=N --gl=swangle
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {SectionC, SECTION_C_FRAMES} from '../../src/sectionC/SectionC';
const Root: React.FC = () => <Composition id="SECTION-C" component={SectionC} durationInFrames={SECTION_C_FRAMES} fps={FPS} width={W} height={H} />;
registerRoot(Root);
