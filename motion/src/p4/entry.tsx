// Preview-only entry (bundles P4 alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {P4, P4_FRAMES} from './P4';
registerRoot(() => <Composition id="P4" component={P4} durationInFrames={P4_FRAMES} fps={24} width={1920} height={1080} />);
