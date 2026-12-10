// Preview-only entry for Part One (OPENING, SECTION-A/B/C, and the two hall variants), so other Parts' work in progress cannot break
// the checks. The film uses Root.tsx. HALL-A / HALL-C: just the hall shot (B6-B7) with L23 take A; C (C2 since 10 Dec) is the pick and the default.
import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {FPS, H, W} from '../lib/theme';
import {SectionA, SECTION_A_FRAMES} from '../sectionA/SectionA';
import {SectionB, SECTION_B_FRAMES} from '../sectionB/SectionB';
import {SectionC, SECTION_C_FRAMES} from '../sectionC/SectionC';
import {Hall, HallVariant} from '../sectionB/Hall';
import {lineStart} from '../sectionB/kit';

// the hall runs from L23's start to L25's start on the Part One timeline (17.64 s)
export const HALL_FRAMES = Math.round((lineStart('L25') - lineStart('L23')) * FPS);
const HallClip: React.FC<{variant: HallVariant}> = ({variant}) => <AbsoluteFill style={{background: '#000'}}>
  <Hall t0={lineStart('L23')} variant={variant} />
</AbsoluteFill>;   // L23 (take A) is muxed by the render job
export const P1Root: React.FC = () => <>
  <Composition id="SECTION-A" component={SectionA} durationInFrames={SECTION_A_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="SECTION-B" component={SectionB} durationInFrames={SECTION_B_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="SECTION-C" component={SectionC} durationInFrames={SECTION_C_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="HALL-A" component={() => <HallClip variant="A" />} durationInFrames={HALL_FRAMES} fps={FPS} width={W} height={H} />
  <Composition id="HALL-C" component={() => <HallClip variant="C" />} durationInFrames={HALL_FRAMES} fps={FPS} width={W} height={H} />
</>;
registerRoot(P1Root);
