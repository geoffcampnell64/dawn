// P4-001: "Part Four. The Engine." The approved Part card, reused as P3A built it: the heat-vision Earth (earth/Earth.tsx) with
// the Part card type and Gap Ruler over it (type/HeatFrames, overlay). Part Four's face is the Sahara at dawn
// (docs/plan_film_wide.md, Earth motif): the camera sits off the West African coast looking east across the desert as the
// terminator crosses it.
// Exit: cardout/CardExit (cool-down + micro-descent) into the power lines at sunset.
import React from 'react';
import {HeatFrames} from '../type/HeatFrames';
import {CardExit, cardEnd, cardStage, nextIn} from '../cardout/CardExit';
import lines from '../../../vo/P4/lines.json';

const L = Object.fromEntries(lines.lines.map((l) => [l.line, l]));
export const CARD_E = L.L89.start + L.L89.dur, CARD_N = L.L91.start;    // "...The Engine." ends; L91 starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);

// Card progression k = 0.4 (cardout/CardExit cardStage, docs/card_progression.md).
export const PartCard: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={5.55}
  earth={{lat: 21, lon: -6, heading: 90, decl: -20, dLon: 1.4, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(4, -6)}}>
  <HeatFrames variant="part" part={4} mode="thermal" overlay />
</CardExit>;
