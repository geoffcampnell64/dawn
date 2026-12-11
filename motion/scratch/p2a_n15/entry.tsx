// SCRATCH (review 5, N15-N21): Andy's L39-L41 shots on their own. Frame 0 of each = its shot start (Part s).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {FPS, H, W} from '../../src/lib/theme';
import {Takeoff} from '../../src/p2a/Takeoff';
import {Catastrophe} from '../../src/p2a/Catastrophe';
const C = (id: string, a: number, b: number, X: React.FC<{at: number; dur: number}>) =>
  <Composition key={id} id={id} component={() => <X at={a} dur={b - a} />} durationInFrames={Math.round((b - a) * FPS)} fps={FPS} width={W} height={H} />;
registerRoot(() => <>
  {C('takeoff', 10.6, 57.75, Takeoff as never)}
  {C('cat', 78.106, 88.29, Catastrophe)}
</>);
