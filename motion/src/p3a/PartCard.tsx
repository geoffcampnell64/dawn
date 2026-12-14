// P3-001: "Part Three. The Mind." The approved Part card, reused: the heat-vision Earth (earth/Earth.tsx, as the opening's
// title move leaves it for Part One) with the Part card type and Gap Ruler over it (type/HeatFrames, overlay). Part Three's
// face is Africa (docs/plan_film_wide.md, Earth motif): the camera sits over the Gulf of Guinea looking east across the continent.
// Exit: cardout/CardExit (cool-down + micro-descent) over the start of the Wall's sunlit blackboard.
import React from 'react';
import {HeatFrames} from '../type/HeatFrames';
import {CardExit, cardEnd, nextIn} from '../cardout/CardExit';
import {CARD_FACE} from '../cardout/faces';
import {COIN_ENTER} from '../cardout/CoinLead';
import {J3} from '../cardout/variant';   // 'orb' lands on the card at full heat; 'dawn' and 'v1' bloom in from the burning rim
import {DUR, L} from './timing';

export const CARD_E = L.L63 + DUR.L63, CARD_N = L.L65;          // "...The Mind." ends; L65 starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);

// Card progression k = 0.2 (cardout/CardExit cardStage, docs/card_progression.md): a little more disc, the sun a little higher.
// Match cut (12 Dec, docs/match_cuts_20261212.md): P2B's coin rim lands on this limb, so the heat blooms in from that rim.
export const PartCard: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={CARD_FACE[3].span} earth={CARD_FACE[3].earth} enter={J3 === 'orb' ? undefined : COIN_ENTER}>
  <HeatFrames variant="part" part={3} mode="thermal" overlay />
</CardExit>;
