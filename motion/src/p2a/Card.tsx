// P2-001 · the Part Two card: the approved heat-vision Earth on black space (the same rig and type as the opening's Part One
// card: open/OpenBurst TitleMove's end state + type/HeatFrames overlay), with this Part's face: the Pacific, the US on the
// limb's right and China's coast on its left (plan_film_wide: "P2 Pacific (US/China)"). It drifts slowly east.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Earth} from '../earth/Earth';
import {HeatFrames} from '../type/HeatFrames';

export const Card: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Earth lat={18} lon={-178} alt={0.62} pitch={52} heading={68} decl={0} sunLon={-38} dLon={2.2} dSun={0} grade={0} dawn={0} lights={1}
    heat={1} heatR={1.45} shiftX={330} shiftY={30} />
  <HeatFrames variant="part" part={2} mode="thermal" overlay />
</AbsoluteFill>;
