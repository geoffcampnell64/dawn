// A shot that turns into the next Part card by heat (match cuts, 12 Dec, docs/match_cuts_20261212.md). Used at the end of P4: the
// fusion footage goes over to the cards' own heat vision (luminance through the Part cards' SPACE palette, lib/thermal), the brightest
// light burning hottest, while the camera keeps pushing; then it dissolves into the next card's frame 0 (CardLead, full heat), so the
// cut to the card is the same picture. s = seconds before the cut:
//   2.0 -> 0.9  the footage's colour gives way to the heat palette (an SVG filter, mixed by arithmetic composite)
//   0.9 -> 0    dissolve into the card's Earth (Part time -0.9 .. -1/24 s)
// children = the footage (with its own push); over = labels etc., which should be gone by s = 2.0.
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardLead} from './CardExit';
import {CARD_FACE} from './faces';
import {FPS, easeInOut} from '../lib/theme';
import {SPACE, lut} from '../lib/thermal';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
// the card palette as 17-step transfer tables; heat value = 0.06 + 0.9 x luminance (black ground .. the hottest body)
const L = lut(SPACE), N = 17;
const table = (c: number) => Array.from({length: N}, (_, i) => { const v = 0.06 + 0.9 * (i / (N - 1)); return (L[Math.round(v * 1023) * 3 + c] / 255).toFixed(3); }).join(' ');
const TR = table(0), TG = table(1), TB = table(2);

export const HeatLead: React.FC<{part: number; children: React.ReactNode; heatAt?: number; lead?: number}> = ({part, children, heatAt = 2.0, lead = 0.9}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, end = durationInFrames / FPS;
  const m = io(s, end - heatAt, end - lead), id = `heatlead${part}`, face = CARD_FACE[part], leadF = Math.round(lead * FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix type="matrix" values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0" result="g" />
        <feComponentTransfer in="g" result="t"><feFuncR type="table" tableValues={TR} /><feFuncG type="table" tableValues={TG} /><feFuncB type="table" tableValues={TB} /></feComponentTransfer>
        <feComposite in="t" in2="SourceGraphic" operator="arithmetic" k1={0} k2={m} k3={1 - m} k4={0} />
      </filter>
    </svg>
    <AbsoluteFill style={{filter: m > 0 ? `url(#${id})` : undefined}}>{children}</AbsoluteFill>
    <Sequence from={durationInFrames - leadF} durationInFrames={leadF}>
      <CardLead earth={face.earth} span={face.span} opacity={(t) => io(t, -lead, -1 / FPS)} />
    </Sequence>
  </AbsoluteFill>;
};
