import React from 'react';
import {Composition} from 'remotion';
import '../../lib/fonts';
import {Card1Stars} from './Card1Stars';
import {Card2Tree} from './Card2Tree';
import {Card3Skyline} from './Card3Skyline';
import {Card4Orbits} from './Card4Orbits';
import {Card5Graph} from './Card5Graph';
import {Card6River} from './Card6River';

const C = (id: string, c: React.FC) => <Composition id={id} component={c} durationInFrames={1} fps={24} width={1920} height={1080} />;
export const MathsRoot: React.FC = () => (
  <>
    {C('ART-MATHS-1', Card1Stars)}
    {C('ART-MATHS-2', Card2Tree)}
    {C('ART-MATHS-3', Card3Skyline)}
    {C('ART-MATHS-4', Card4Orbits)}
    {C('ART-MATHS-5', Card5Graph)}
    {C('ART-MATHS-6', Card6River)}
  </>
);
