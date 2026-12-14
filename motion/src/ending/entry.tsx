// Preview entry for the film's ending (COIN-END). The film renders it from here too (render job: picture, then the coin_ping mix).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {CoinLandEnd, COIN_END_FRAMES} from './CoinLandEnd';
registerRoot(() => <Composition id="COIN-END" component={CoinLandEnd} durationInFrames={COIN_END_FRAMES} fps={24} width={1920} height={1080} defaultProps={{src: 'video' as const}} />);
