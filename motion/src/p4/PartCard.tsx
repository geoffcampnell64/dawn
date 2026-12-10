// P4-001: "Part Four. The Engine." The approved Part card, reused as P3A built it: the heat-vision Earth (earth/Earth.tsx) with
// the Part card type and Gap Ruler over it (type/HeatFrames, overlay). Part Four's face is the Sahara at dawn
// (docs/plan_film_wide.md, Earth motif): the camera sits off the West African coast looking east across the desert as the
// terminator crosses it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Earth} from '../earth/Earth';
import {HeatFrames} from '../type/HeatFrames';

export const PartCard: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Earth lat={21} lon={-6} alt={0.6} pitch={53} heading={90} decl={-20} sunLon={100} dLon={1.4} dSun={0} grade={0} dawn={1.4} lights={1}
    heat={1} heatR={1.45} shiftX={330} shiftY={30} />
  <HeatFrames variant="part" part={4} mode="thermal" overlay />
</AbsoluteFill>;
