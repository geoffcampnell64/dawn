// SCRATCH (review 7 batch 4): the P2A dual-use v2 shots on their own. Frame 0 of each = its shot start (Part s).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {lineStart} from '../../src/p2a/kit';
import {C2Battle, SeaGiuk} from '../../src/p2a/DualUseMaps';
import {FeedsTailored, Handover} from '../../src/p2a/DualUseHumans';
const D = lineStart('L43') - 99.019;
const C = (id: string, a: number, b: number, X: React.FC<{at: number; dur: number}>) =>
  <Composition key={id} id={id} component={() => <X at={a + D} dur={b - a} />} durationInFrames={Math.round((b - a) * FPS)} fps={FPS} width={W} height={H} />;
registerRoot(() => <>
  {C('c2', 171.48, 174.72, C2Battle)}
  {C('sea', 174.72, 179.48, SeaGiuk)}
  {C('feeds', 179.48, 188.23, FeedsTailored)}
  {C('hand', 197.63, 203.963, Handover)}
</>);
