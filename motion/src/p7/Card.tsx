// P7-001 "Part Seven. The Ending.": the approved Part card (heat-vision Earth, earth/Earth.tsx, with the Part card type and
// Gap Ruler over it, as type/HeatFrames draws them; copied here because HeatFrames only knows Parts 1-6). The Ending's face:
// the heat-vision Earth fully risen (the Part's hour is late morning: the camera sits back so most of the disc is up), over
// Africa and Europe, the night side the close returns to (P7-024). The ruler's cursor stands at the physical crossover (around 2040), where the gap closes.
// Exit: cardout/CardExit (cool-down + micro-descent) into the first network (P7-002). The card has no line of its own (L135
// starts under it at 1.0 s), so its breath is set on the picture: E = 3.2 s (the ruler's cursor has reached the crossover), N = 5.7 s.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CardExit, cardEnd, cardStage, nextIn} from '../cardout/CardExit';
import {CardSub, PHYS_X} from '../type/HeatFrames';
import {ease, F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {THINK_LABEL, THINK_X} from '../lib/series';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {...clamp, easing: ease});
const wide = (wght: number, wdth = 125): React.CSSProperties => ({fontFamily: F_NARRATOR, fontWeight: wght, fontStretch: `${wdth}%`});
const mono: React.CSSProperties = {fontFamily: F_MACHINE, fontSize: 26, letterSpacing: '0.02em'};
const INK = '#F5E6DE', DIM = '#A8895C', GAP = '#D03A1F';

const CARD_E = 3.2, CARD_N = 5.7;
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);   // the card layer ends; P7-002 starts under its dissolve

// the Gap Ruler (type/HeatFrames' Ruler, copied): 2026-2042, the red gap between the crossovers; the Ending's cursor at the crossover (PHYS_X, around 2040)
const Ruler: React.FC<{s: number; y: number}> = ({s, y}) => {
  const X0 = 2026, X1 = 2042, l = 160, r = W - 160;
  const x = (yr: number) => l + ((yr - X0) / (X1 - X0)) * (r - l);
  const o = fade(s, 0.4, 1.4), cur = x(2026.9) + (x(PHYS_X) - x(2026.9)) * fade(s, 0.9, 3.0);
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <g opacity={o} stroke={INK} strokeWidth={1.5}>
      <line x1={l} x2={r} y1={y} y2={y} strokeOpacity={0.6} />
      {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((yr) => (
        <line key={yr} x1={x(yr)} x2={x(yr)} y1={y - (yr % 5 === 0 ? 14 : 7)} y2={y + (yr % 5 === 0 ? 14 : 7)} strokeOpacity={0.7} />
      ))}
      <rect x={x(THINK_X)} y={y - 3} width={(x(PHYS_X) - x(THINK_X)) * fade(s, 0.8, 2.6)} height={6} fill={GAP} stroke="none" />
      {/* the cursor travels from today to the crossover and stops there */}
      <line x1={cur} x2={cur} y1={y - 44} y2={y + 44} strokeWidth={2} />
    </g>
    <g opacity={o} style={{...mono, paintOrder: 'stroke'}} fill={INK} stroke="#000" strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round">
      {[2026, 2030, 2035, 2040].map((yr) => <text key={yr} x={x(yr)} y={y + 64} textAnchor="middle" fill={DIM}>{yr}</text>)}
      <text x={x(THINK_X)} y={y - 54} textAnchor="middle">{`thinking · ${THINK_LABEL}`}</text>
      <text x={x(PHYS_X)} y={y - 54} textAnchor="end">physical · around 2040</text>
    </g>
  </svg>;
};

// the type (it starts with the card; CardExit fades it)
const Type: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: 160, top: 250, ...mono, color: DIM, opacity: fade(s, 0.2, 1.0)}}>Part Seven</div>
    <div style={{position: 'absolute', left: 150, top: 300, width: 1500}}>
      <div style={{...wide(200), fontSize: 170, lineHeight: 1.0, letterSpacing: '-0.03em', color: INK, opacity: fade(s, 0.3, 1.6)}}>The Ending</div>
      <CardSub part={7} s={s} ink="#D9C7B4" />   {/* the Part card subtitle (type/HeatFrames CardSub, same on every card) */}
    </div>
    <Ruler s={s} y={810} />   {/* G9: lifted with the shared card ruler (type/HeatFrames), year labels above the subtitle band */}
  </AbsoluteFill>;
};

export const Card: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={5.0} origin="62% 70%"
  earth={{lat: 14, lon: 6, heading: 95, decl: -20, dLon: 1.2, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(7, 6)}}>  {/* k = 1: the end state (unchanged numbers) */}
  <Type />
</CardExit>;
