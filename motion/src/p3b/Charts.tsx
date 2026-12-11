// P3B charts. Kit grammar (ChartKit Title/Tag, Section A): black ground, crisp hairlines, direct labels, mono source bottom-left.
// Colour roles: ember = people (lives, years of life, waits), steel = neutral (mice). Linear axes. Measured solid; simulation and
// forecasts dashed from the "Dec 2026 · today" marker. Every value lands on its word (times are Part-local seconds, see P3B.tsx).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {EMBER, EMBER_D, SimTag, Source, clamp, fade, smooth, snap, u01, useS} from './kit';
import {interpolate} from 'remotion';
import q from './data/averted.json';
import le from './data/lifeexp.json';

const useT = (_at: number) => useS();               // Part-local time of this frame
const Src: React.FC<{t: string}> = ({t}) => <Source t={t} />;                 // top-right, out of the subtitle band (G9)
const TODAY = 2026 + 11 / 12;                                            // Dec 2026
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const EmberGrad: React.FC<{id: string; v?: boolean}> = ({id, v}) => <linearGradient id={id} x1="0" y1="0" x2={v ? '0' : '1'} y2={v ? '1' : '0'}>
  <stop offset="0" stopColor="#de531e" /><stop offset="0.5" stopColor="#ae2e1f" /><stop offset="1" stopColor="#6d241c" /></linearGradient>;

// L79 endometriosis: moved to EndoCalendar.tsx (Review 5, N42; the old bar chart with its hatched 7-10 year extension is gone, G1)

// ---------------- L81 the biggest killers: WHO Global Health Estimates 2021, heart disease and stroke lit, 16 million ----------------
const CAUSES: [string, number, number][] = [['Ischaemic heart disease', 9.1, 145.5], ['Stroke', 7.0, 146.4], ['Chronic obstructive lung disease', 3.5, 147.25], ['Lower respiratory infections', 2.5, 147.45]];
export const Causes: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), l = 620, r = W - 480, xp = (v: number) => l + (v / 10) * (r - l), y0 = 300, bh = 96, gap = 44;
  const br = snap((s - 148.9) / 0.6);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><EmberGrad id="cg" /></defs>
    {CAUSES.map(([n, v, t], i) => { const k = snap((s - t) / 0.7), y = y0 + i * (bh + gap), lit = i < 2;
      return <g key={n} opacity={fade(s, t - 0.15, t + 0.1)}>
        <Tag x={l - 28} y={y + bh / 2 + 10} t={n} size={30} anchor="end" c={lit ? K.white : K.mist} />
        <rect x={l} y={y} width={(xp(v) - l) * k} height={bh} fill={lit ? 'url(#cg)' : '#2a1a14'} stroke={lit ? '#e46c26' : '#4a3328'} strokeWidth={lit ? 2 : 1} />
        <Tag x={xp(v) * 1 + 18 - (1 - k) * (xp(v) - l)} y={y + bh / 2 + 12} t={`${v.toFixed(1)} M`} size={30} c={lit ? K.white : K.mist} mono />
      </g>; })}
    {/* the two together */}
    <g opacity={br}>
      <path d={`M${xp(9.1) + 130},${y0} H${xp(9.1) + 150} V${y0 + 2 * bh + gap} H${xp(9.1) + 130}`} fill="none" stroke={K.white} strokeWidth={1.5} />
      <Tag x={xp(9.1) + 172} y={y0 + bh + gap / 2 + 10} t="16 million" size={44} />
      <Tag x={xp(9.1) + 172} y={y0 + bh + gap / 2 + 46} t="a year, together" size={22} c={K.mist} mono />
    </g>
    <line x1={l} x2={l} y1={y0 - 20} y2={y0 + 4 * (bh + gap)} stroke={K.line} strokeWidth={1.5} />
    <Src t="WHO Global Health Estimates, deaths in 2021 (COVID-19 not shown) · millions a year · linear axis" />
  </Svg><Title t="What kills the most people" sub="deaths a year, worldwide" /></AbsoluteFill>;
};

