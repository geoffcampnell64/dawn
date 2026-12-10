// Preview-only entry (bundles P7 alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {P7, P7_FRAMES} from './P7';
registerRoot(() => <Composition id="P7" component={P7} durationInFrames={P7_FRAMES} fps={24} width={1920} height={1080} />);
