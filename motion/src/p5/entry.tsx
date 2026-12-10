// Preview-only entry (bundles P5 alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {P5, P5_FRAMES} from './P5';
registerRoot(() => <Composition id="P5" component={P5} durationInFrames={P5_FRAMES} fps={24} width={1920} height={1080} />);
