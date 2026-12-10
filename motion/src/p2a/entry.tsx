// Preview/render entry (bundles P2A alone, so other folders' work in progress cannot break the checks). The film uses Root.tsx.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {FPS, H, W} from '../lib/theme';
import {P2A, P2A_FRAMES} from './P2A';
registerRoot(() => <Composition id="P2A" component={P2A} durationInFrames={P2A_FRAMES} fps={FPS} width={W} height={H} />);
