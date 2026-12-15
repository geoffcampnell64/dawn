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
import {Earth} from './earth/Earth';
import {Wells} from './type/Wells';
import {WellsEarth} from './type/WellsEarth';
import {Burst, TitleMove, OpenBurstTitle, BURST_FRAMES} from './open/OpenBurst';
import {NetSphere} from './abstract/NetSphere';
import {SectionA, SECTION_A_FRAMES} from './sectionA/SectionA';
import {SectionB, SECTION_B_FRAMES} from './sectionB/SectionB';
import {SectionC, SECTION_C_FRAMES} from './sectionC/SectionC';
import {ChartMetr, ChartWeeks} from './sectionA/Charts';
import {ShareA13} from './sectionA/InstitutePage';
import {PaperA10, PaperA12} from './sectionA/PaperPages';
import {FeedbackLoop} from './sectionA/FeedbackLoop';
import {CubeField} from './sectionA/CubeField';
import {CubeZone, CUT as CUBEZONE_CUT} from './sectionA/CubeZone';
import {CubesB8, B8_FRAMES} from './sectionA/CubesB8';
import {Blackboard} from './sectionA/Blackboard';
import {PaperBeatDoom} from './open/DoomPage';
import {OpeningFull, OPENING_FRAMES} from './open/OpeningFull';
import {FontCompare} from './type/FontCompare';
import {MachineTwiceAsFast, MachineResearchShare} from './charts/NodeCharts';
import {SimGrid} from './charts/SimGrid';
import {MachineStyles} from './charts/MachineStyles';
import {MachineStylesA} from './charts/MachineStylesA';
import {ChartKit} from './charts/ChartKit';
import {Metr, TwiceAsFast, ResearchShare, FortyWeeks, PremiseRuler, Runs, PhysicalCrossover, TwoCrossovers, Odds} from './charts/P1Charts';
import {P3A, P3A_FRAMES} from './p3a/P3A';

import {P2A, P2A_FRAMES} from './p2a/P2A';
import {P3B, P3B_FRAMES} from './p3b/P3B';
import {P2B, P2B_FRAMES} from './p2b/P2B';
import {P6, P6_FRAMES} from './p6/P6';
import {CardOutTest, CARD_OUT_FRAMES} from './cardout/CardOut';

import {P5, P5_FRAMES} from './p5/P5';
import {P7, P7_FRAMES} from './p7/P7';
import {P4, P4_FRAMES} from './p4/P4';
import {ArtCube} from './artcards/ArtCubes';
export const Root: React.FC = () => (
  <>
    <Composition id="Test" component={() => <div style={{background: '#0B0D12', width: '100%', height: '100%'}} />} durationInFrames={2 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027" component={ThinkingCrossoverV5} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027-v03" component={ThinkingCrossoverV3} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-027-v01" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'black' as const}} />
    <Composition id="P1-027-v02" component={ThinkingCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{bg: 'heat' as const}} />
    <Composition id="P1-010" component={Metr} durationInFrames={14 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "a"}} />
    <Composition id="P1-011" component={Metr} durationInFrames={13 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "b"}} />
    <Composition id="P1-012" component={TwiceAsFast} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-013" component={ResearchShare} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-015" component={FortyWeeks} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-022" component={PremiseRuler} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-023" component={Runs} durationInFrames={14 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "a"}} />
    <Composition id="P1-024" component={Runs} durationInFrames={13 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "b"}} />
    <Composition id="P1-037" component={PhysicalCrossover} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-038" component={TwoCrossovers} durationInFrames={13 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-040" component={Odds} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="CHART-kit" component={ChartKit} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{type: "bars"}} />
    <Composition id="P1-001" component={Wells} durationInFrames={9 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-012-node" component={MachineTwiceAsFast} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-013-node" component={MachineResearchShare} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-023-grid" component={SimGrid} durationInFrames={14 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "a" as const}} />
    <Composition id="P1-024-grid" component={SimGrid} durationInFrames={13 * FPS} fps={FPS} width={W} height={H} defaultProps={{phase: "b" as const}} />
    <Composition id="STYLE-machine" component={MachineStyles} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: "a" as const}} />
    <Composition id="STYLE-machineA" component={MachineStylesA} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: "a1" as const}} />
    <Composition id="P1-003-plate" component={Parallax} durationInFrames={5 * FPS} fps={FPS} width={W} height={H} defaultProps={{image: "parallax/P1-003_v1.jpg", depth: "parallax/P1-003_v1_depth.png", push: 0.05, drift: [0.02, 0.0] as [number, number], fogY: 0.42, fogH: 0.08, fog: 0.25, grade: 0, aspect: 16 / 9}} />
    <Composition id="FONT-compare" component={FontCompare} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{font: "inter" as const, card: "title" as const}} />
    <Composition id="P1-001a" component={Burst} durationInFrames={BURST_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P1-019-move" component={TitleMove} durationInFrames={6 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="OPEN-burst-title" component={OpenBurstTitle} durationInFrames={BURST_FRAMES + 6 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="NET-sphere" component={NetSphere} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="SECTION-A" component={SectionA} durationInFrames={SECTION_A_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="SECTION-B" component={SectionB} durationInFrames={SECTION_B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="SECTION-C" component={SectionC} durationInFrames={SECTION_C_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="A11-metr" component={ChartMetr} durationInFrames={Math.round(9.6 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="A13-share" component={ShareA13} durationInFrames={256} fps={FPS} width={W} height={H} />
    <Composition id="A15-weeks" component={ChartWeeks} durationInFrames={Math.round(11.5 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="A10-paper" component={PaperA10} durationInFrames={Math.round((16.54 - 4.8) * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="A12-paper" component={PaperA12} durationInFrames={Math.round(14.24 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="A17-loop" component={FeedbackLoop} durationInFrames={Math.round(27.14 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="A04-field" component={CubeField} durationInFrames={Math.round(23.9 * FPS)} fps={FPS} width={W} height={H} defaultProps={{part: 'L5' as const}} />
    <Composition id="A09-field" component={CubeField} durationInFrames={Math.round(4.8 * FPS)} fps={FPS} width={W} height={H} defaultProps={{part: 'L7' as const}} />
    <Composition id="A03-cubezone" component={CubeZone} durationInFrames={Math.round(CUBEZONE_CUT * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="B8-cubes" component={CubesB8} durationInFrames={B8_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="A02-blackboard" component={Blackboard} durationInFrames={72} fps={FPS} width={W} height={H} />
    <Composition id="PAPER-doom" component={PaperBeatDoom} durationInFrames={88} fps={FPS} width={W} height={H} />
    <Composition id="OPENING" component={OpeningFull} durationInFrames={OPENING_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P1-001-earth" component={WellsEarth} durationInFrames={Math.round(10.8 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="P1-002" component={Earth} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{lat: 28, lon: 22, alt: 0.32, pitch: 38, heading: 10, decl: -20, sunLon: 150, dLon: 4, grade: 0.15}} />
    <Composition id="EARTH-test" component={Earth} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{lat: 10, lon: 40, alt: 2.2, pitch: 0, heading: 0, decl: -20, sunLon: 120, grade: 0}} />
    <Composition id="P1-014" component={Parallax} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} defaultProps={{image: "parallax/ARC-2008-ACD08-0272-007.jpg", depth: "parallax/ARC-2008-ACD08-0272-007_depth.png", push: 0.07, drift: [0.008, 0.0] as [number, number], fog: 0, grade: 0.55}} />
    <Composition id="P1-005" component={Parallax} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} defaultProps={{image: "parallax/iss011e07380.jpg", depth: "parallax/iss011e07380_depth.png", push: 0.04, drift: [0.03, 0.0] as [number, number], fog: 0, grade: 0.45}} />
    <Composition id="P1-025" component={Parallax} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} defaultProps={{image: "parallax/iss030e099324.jpg", depth: "parallax/iss030e099324_depth.png", push: 0.05, drift: [0.012, 0.0] as [number, number], fog: 0, grade: 0.25}} />
    <Composition id="PARALLAX-test" component={Parallax} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="CUBES" component={Cubes} durationInFrames={10 * FPS} fps={FPS} width={W} height={H} defaultProps={{shot: "P1-009"}} />
    <Composition id="MINDS-test" component={Minds} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="COIN-faces" component={CoinFaces} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="P1-004" component={Coin} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003" component={Neural} durationInFrames={12 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003-v03" component={Constellation} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-003-v02" component={Organism} durationInFrames={11 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-015a" component={NetworkGrid} durationInFrames={15 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="P1-001-old" component={HeatFrames} durationInFrames={8 * FPS} fps={FPS} width={W} height={H} defaultProps={{variant: 'wells' as const}} />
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
    <Composition id="P2A" component={P2A} durationInFrames={P2A_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P3B" component={P3B} durationInFrames={P3B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P3A" component={P3A} durationInFrames={P3A_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P2B" component={P2B} durationInFrames={P2B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P6" component={P6} durationInFrames={P6_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CARD-OUT-TEST" component={CardOutTest} durationInFrames={CARD_OUT_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P5" component={P5} durationInFrames={P5_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P7" component={P7} durationInFrames={P7_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="P4" component={P4} durationInFrames={P4_FRAMES} fps={FPS} width={W} height={H} />
    {[1, 2, 3, 4, 5, 6].map((v) => <Composition key={v} id={`ART-CUBE-${v}`} component={ArtCube} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v}} />)}
  </>
);
