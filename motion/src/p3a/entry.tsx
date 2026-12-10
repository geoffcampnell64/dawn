// Preview-only entry (bundles P3A alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {P3A, P3A_FRAMES} from './P3A';
registerRoot(() => <Composition id="P3A" component={P3A} durationInFrames={P3A_FRAMES} fps={24} width={1920} height={1080} />);
