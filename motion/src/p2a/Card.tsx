// P2-001 · the Part Two card: the approved heat-vision Earth on black space (the same rig and type as the opening's Part One
// card: open/OpenBurst TitleMove's end state + type/HeatFrames overlay), with this Part's face: the Pacific, the US on the
// limb's right and China's coast on its left (plan_film_wide: "P2 Pacific (US/China)"). It drifts slowly east.
// Exit: cardout/CardExit (cool-down + micro-descent); the sun slides to just behind the limb under the heat (first light).
import React from 'react';
import {HeatFrames, Ruler} from '../type/HeatFrames';
import {interpolate, useCurrentFrame} from 'remotion';
import {FPS, easeInOut} from '../lib/theme';
import {MIST} from './kit';
import {STRETCH_TODAY, STRETCH_Y, stretchX} from './Stretch';
import {CardExit, cardEnd, cardStage, nextIn} from '../cardout/CardExit';
import {CARD_FACE} from '../cardout/faces';
import {COIN_ENTER} from '../cardout/CoinLead';
import {J2} from '../cardout/variant';   // 'face' lands on the card at full heat (no bloom-in)
import lines from '../../../vo/P2/lines.json';

const L = Object.fromEntries(lines.lines.map((l) => [l.line, l]));
export const CARD_E = L.L37.start + L.L37.dur, CARD_N = L.L39.start;    // "...the Pact." ends; "It's twenty twenty-seven" starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);

// Card progression k = 0 (cardout/CardExit cardStage): the start of the journey; its sun slides under the heat to first light.
const ST = cardStage(2, 112);
// The face lives in cardout/faces.ts (same numbers) so SECTION-C's coin can lead into it. Match cut (12 Dec, docs/match_cuts_20261212.md):
// the coin's rim lands on this limb at the end of SECTION-C, so the heat starts as that burning rim and blooms inward over 1.2 s.
// Exit match (12 Dec, docs/match_cuts_20261212.md): the Gap Ruler does not fade with the type; from E+0.1 to N-0.85 it slides up and
// re-spaces onto P2-002's year line (p2a/Stretch: today -> 2041 over x 210-1710 at y 640, ticks hanging 10 px), its labels, gap bar and
// brackets leaving as it moves; the card's dissolve (N-0.73 -> N+0.27) then hands over to Stretch's own line in the same place.
const ExitRuler: React.FC = () => {
  const t = useCurrentFrame() / FPS, k = interpolate(t, [CARD_E + 0.1, CARD_N - 0.85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const marks = 1 - interpolate(t, [CARD_E, CARD_E + 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <Ruler s={t} part={2} y={810} ink="#F5E6DE" dim="#A8895C"
    morph={{k, y: STRETCH_Y, x: stretchX, tick: () => [0, 10], marks, keep: (yr) => yr >= 2027 && yr <= 2040, l: stretchX(STRETCH_TODAY), r: stretchX(2041), ink: MIST}} />;
};
export const Card: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={CARD_FACE[2].span} sunTo={ST.sunLon} dawnTo={ST.dawn}
  earth={CARD_FACE[2].earth} enter={J2 === 'face' ? undefined : COIN_ENTER} keep={<ExitRuler />}>
  <HeatFrames variant="part" part={2} mode="thermal" overlay ruler={false} />
</CardExit>;
