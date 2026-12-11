// P3B-only entry (bundles P3B alone, so other folders' work in progress cannot break its render; same as p3a/entry.tsx).
// The film uses Root.tsx; render_queue job 98_P3B_v02 bundles this file while the full Root bundle throws on SECTION-A/B cues.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../lib/fonts';
import {FPS, H, W} from '../lib/theme';
import {P3B, P3B_FRAMES} from './P3B';
import {OptA, OptB, OptC} from './TeleOptions';
registerRoot(() => <>
  <Composition id="P3B" component={P3B} durationInFrames={P3B_FRAMES} fps={FPS} width={W} height={H} />
  {/* telehealth design options for Geoff (stills, Review 6): docs/telehealth_options.md */}
  <Composition id="TELE-OPT-A" component={OptA} durationInFrames={1} fps={FPS} width={W} height={H} />
  <Composition id="TELE-OPT-B" component={OptB} durationInFrames={1} fps={FPS} width={W} height={H} />
  <Composition id="TELE-OPT-C" component={OptC} durationInFrames={1} fps={FPS} width={W} height={H} />
</>);
