// SCRATCH (review 5, N34-N42): P3A (Part seconds) and P3B (seconds from L75) for stills.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../src/lib/fonts';
import {P3A, P3A_FRAMES} from '../../src/p3a/P3A';
import {P3B, P3B_FRAMES} from '../../src/p3b/P3B';
registerRoot(() => <>
  <Composition id="P3A" component={P3A as never} durationInFrames={P3A_FRAMES} fps={24} width={1920} height={1080} />
  <Composition id="P3B" component={P3B as never} durationInFrames={P3B_FRAMES} fps={24} width={1920} height={1080} />
</>);
