import React from 'react';
import {Composition} from 'remotion';
import './lib/fonts';
import {FPS, H, W} from './lib/theme';
import {ThinkingCrossover} from './charts/ThinkingCrossover';
import {Constellation} from './abstract/Constellation';

export const Root: React.FC = () => (
  <>
    <Composition id="Test" component={() => <div style={{background: '#0B0D12', width: '100%', height: '100%'}} />} durationInFrames={2 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'black' as const}} />
    <Composition id="P1-027-heat" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'heat' as const}} />
    <Composition id="P1-003" component={Constellation} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
  </>
);
