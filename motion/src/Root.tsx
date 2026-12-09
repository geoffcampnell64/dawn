import React from 'react';
import {Composition} from 'remotion';
import './lib/fonts';
import {FPS, H, W} from './lib/theme';
import {ThinkingCrossover} from './charts/ThinkingCrossover';
import {ThinkingCrossoverV3} from './charts/ThinkingCrossoverV3';
import {ThinkingCrossoverV5} from './charts/ThinkingCrossoverV5';
import {Constellation} from './abstract/Constellation';
import {Organism} from './abstract/Organism';
import {NetworkGrid} from './abstract/NetworkGrid';
import {Neural} from './abstract/Neural';
import {TypeFrames} from './type/TypeFrames';
import {PrintFrames} from './type/PrintFrames';
import {HeatFrames} from './type/HeatFrames';
import {Coin} from './coin/Coin';
import {CoinFaces} from './coin/CoinFaces';
import {Minds} from './abstract/Minds';
import {Cubes} from './cubes/Cubes';
import {Parallax} from './parallax/Parallax';
import {ChartKit} from './charts/ChartKit';

export const Root: React.FC = () => (
  <>
    <Composition id="Test" component={() => <div style={{background: '#0B0D12', width: '100%', height: '100%'}} />} durationInFrames={2 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027" component={ThinkingCrossoverV5} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027-v03" component={ThinkingCrossoverV3} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027-v01" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'black' as const}} />
    <Composition id="P1-027-v02" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'heat' as const}} />
    <Composition id="CHART-kit" component={ChartKit} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{type: "bars"}} />
    <Composition id="PARALLAX-test" component={Parallax} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="CUBES" component={Cubes} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{shot: "P1-009"}} />
    <Composition id="MINDS-test" component={Minds} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="COIN-faces" component={CoinFaces} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="P1-004" component={Coin} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003" component={Neural} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003-v03" component={Constellation} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003-v02" component={Organism} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-015a" component={NetworkGrid} durationInFrames={15 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-001" component={HeatFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'wells' as const}} />
    <Composition id="P1-001-v01" component={TypeFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'wells' as const}} />
    <Composition id="P1-019" component={HeatFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'title' as const, plate: 'plates/iss061e123823.jpg'}} />
    <Composition id="P1-019-print" component={PrintFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'title' as const}} />
    <Composition id="P1-019-v01" component={TypeFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'title' as const}} />
    <Composition id="TYPE-part" component={HeatFrames} durationInFrames={6 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'part' as const, part: 3, mode: 'thermal' as const}} />
    <Composition id="TYPE-part-print" component={PrintFrames} durationInFrames={6 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'part' as const, part: 3}} />
    <Composition id="TYPE-part-v01" component={TypeFrames} durationInFrames={6 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'part' as const, part: 3}} />
    <Composition id="TYPE-number" component={HeatFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'number' as const}} />
    <Composition id="TYPE-number-print" component={PrintFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'number' as const}} />
    <Composition id="TYPE-number-v01" component={TypeFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'number' as const}} />
    <Composition id="P7-HALDANE" component={TypeFrames} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'haldane' as const}} />
  </>
);
