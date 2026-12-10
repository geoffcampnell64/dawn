// Preview/render entry (bundles P2B alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {FPS, H, W} from '../lib/theme';
import {P2B, P2B_FRAMES} from './P2B';
registerRoot(() => <Composition id="P2B" component={P2B} durationInFrames={P2B_FRAMES} fps={FPS} width={W} height={H} />);
