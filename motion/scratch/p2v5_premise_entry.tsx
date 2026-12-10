// temporary check entry (p2 v5 session): Premise alone. Delete after use.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../src/lib/fonts';
import {Premise} from '../src/sectionB/Premise';
import {lineStart} from '../src/sectionB/kit';
const T0 = lineStart('L19');
const C: React.FC = () => <Premise t0={T0} />;
registerRoot(() => <Composition id="PREMISE" component={C} durationInFrames={Math.round((lineStart('L23') - T0) * 24)} fps={24} width={1920} height={1080} />);
