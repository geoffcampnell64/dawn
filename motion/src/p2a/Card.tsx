// P2-001 · the Part Two card: the approved heat-vision Earth on black space (the same rig and type as the opening's Part One
// card: open/OpenBurst TitleMove's end state + type/HeatFrames overlay), with this Part's face: the Pacific, the US on the
// limb's right and China's coast on its left (plan_film_wide: "P2 Pacific (US/China)"). It drifts slowly east.
// Exit: cardout/CardExit (cool-down + micro-descent); the sun slides to just behind the limb under the heat (first light).
import React from 'react';
import {HeatFrames} from '../type/HeatFrames';
import {CardExit, cardEnd, cardStage, nextIn} from '../cardout/CardExit';
import lines from '../../../vo/P2/lines.json';

const L = Object.fromEntries(lines.lines.map((l) => [l.line, l]));
export const CARD_E = L.L37.start + L.L37.dur, CARD_N = L.L39.start;    // "...the Pact." ends; "It's twenty twenty-seven" starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);

// Card progression k = 0 (cardout/CardExit cardStage): the start of the journey; its sun slides under the heat to first light.
const ST = cardStage(2, 112);
export const Card: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={6.3} sunTo={ST.sunLon} dawnTo={ST.dawn}
  earth={{lat: 28, lon: 112, alt: ST.alt, pitch: ST.pitch, heading: 78, decl: 0, sunLon: -38, dLon: 2.2, dSun: 0, grade: 0, dawn: 0, lights: 1,
    heat: 1, heatR: 1.45, shiftX: ST.shiftX, shiftY: ST.shiftY}}>
  <HeatFrames variant="part" part={2} mode="thermal" overlay />
</CardExit>;
