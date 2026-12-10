// Preview-only entry (bundles P6 alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {P6, P6_FRAMES} from './P6';
registerRoot(() => <Composition id="P6" component={P6} durationInFrames={P6_FRAMES} fps={24} width={1920} height={1080} />);
