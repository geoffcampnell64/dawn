import React from 'react';
import {Composition} from 'remotion';
import '../../lib/fonts';
import {Card1Stars} from './Card1Stars';

const C = (id: string, c: React.FC) => <Composition id={id} component={c} durationInFrames={1} fps={24} width={1920} height={1080} />;
export const MathsRoot: React.FC = () => (
  <>
    {C('ART-MATHS-1', Card1Stars)}
  </>
);
