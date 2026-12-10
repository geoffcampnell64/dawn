// Shared look for the ART-MATHS cards: true black, one hard key from the upper left, direct labels.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../../lib/theme';
import {PROBLEMS, P} from './data';

export {PROBLEMS};
export type {P};
export const BLACK = '#000000';
export const MINT = '#19E3A1';      // machine ink: solved since May 2026, AI involved (all named solves)
export const EMBER = '#F06A2A';     // human work: researcher-years
export const GOLD = '#E8A64A';
export const STEEL = '#7A8498';     // solved, solver not named
export const STEEL_L = '#AFB7C2';   // open
export const PAPER = '#F2F2EE';
export const FN = F_NARRATOR;
export const FM = F_MACHINE;

export const NAMED = PROBLEMS.filter((p) => p.named);
export const UNNAMED = PROBLEMS.filter((p) => !p.named);

export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const colorOf = (p: P) => (p.solved ? (p.steel ? STEEL : MINT) : STEEL_L);

// One hard key from the upper left: a brightness falloff over the frame (no blur, no glow).
export const Key: React.FC = () => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <defs>
      <radialGradient id="key" cx="0.08" cy="0.0" r="1.25">
        <stop offset="0" stopColor="#000" stopOpacity={0} />
        <stop offset="0.6" stopColor="#000" stopOpacity={0.12} />
        <stop offset="1" stopColor="#000" stopOpacity={0.45} />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#key)" />
  </svg>
);

export const Card: React.FC<{id: string; title: string; children: React.ReactNode; note?: string}> = ({id, title, children, note}) => (
  <AbsoluteFill style={{background: BLACK}}>
    {children}
    <Key />
    <div style={{position: 'absolute', left: 56, top: 34, fontFamily: FM, fontSize: 18, letterSpacing: 2, color: STEEL}}>
      {id} · <span style={{color: PAPER}}>{title}</span>
    </div>
    <div style={{position: 'absolute', left: 56, bottom: 22, fontFamily: FM, fontSize: 15, lineHeight: '21px', color: STEEL, letterSpacing: 0.3}}>
      <div>
        <span style={{color: MINT, fontSize: 20}}>●</span> solved since May 2026, AI involved · <span style={{color: STEEL, fontSize: 20}}>●</span> solved, solver not named
        (seat illustrative within its band) · <span style={{color: STEEL_L, fontSize: 20}}>○</span> open
      </div>
      <div>Source: Damon Binder, LessWrong, 2 Dec 2026{note ? ` · ${note}` : ''}</div>
    </div>
  </AbsoluteFill>
);

// Mini mathematician (ember): head + shoulders.
export const Person: React.FC<{x: number; y: number; s: number; fill?: string; stroke?: string; sw?: number}> = ({x, y, s, fill, stroke, sw = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cx={0} cy={-7} r={3.2} fill={fill ?? 'none'} stroke={stroke ?? 'none'} strokeWidth={sw / s} />
    <path d="M-5,6 Q-5,-2 0,-2 Q5,-2 5,6 Z" fill={fill ?? 'none'} stroke={stroke ?? 'none'} strokeWidth={sw / s} />
  </g>
);

// Simple greedy label placer: tries offsets around a point, avoids earlier boxes.
export type Box = [number, number, number, number];
export const overlaps = (a: Box, b: Box) => !(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]);
export const textW = (s: string, size: number) => s.length * size * 0.56;
export const placeLabel = (x: number, y: number, r: number, text: string, size: number, taken: Box[], bounds: Box) => {
  const w = textW(text, size), h = size;
  const cands: [number, number, 'start' | 'end' | 'middle'][] = [
    [x + r + 5, y + h * 0.35, 'start'], [x - r - 5, y + h * 0.35, 'end'], [x, y - r - 6, 'middle'], [x, y + r + h, 'middle'],
    [x + r + 4, y - r - 2, 'start'], [x - r - 4, y - r - 2, 'end'], [x + r + 4, y + r + h - 2, 'start'], [x - r - 4, y + r + h - 2, 'end'],
    [x + r + 14, y + h * 0.35 + 14, 'start'], [x - r - 14, y + h * 0.35 - 16, 'end'],
  ];
  for (const [lx, ly, anchor] of cands) {
    const x0 = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
    const b: Box = [x0 - 2, ly - h, x0 + w + 2, ly + 3];
    if (b[0] < bounds[0] || b[2] > bounds[2] || b[1] < bounds[1] || b[3] > bounds[3]) continue;
    if (taken.some((t) => overlaps(t, b))) continue;
    taken.push(b);
    return {lx, ly, anchor};
  }
  const lx = x + r + 5, ly = y + h * 0.35;
  taken.push([lx, ly - h, lx + w, ly + 3]);
  return {lx, ly, anchor: 'start' as const};
};

export const Panel: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode}> = ({x, y, w, h, children}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={0} y={0} width={w} height={h} fill="#050608" stroke="#FFFFFF22" strokeWidth={1} />
    {children}
  </g>
);

export const YEARS_LO = 12000, YEARS_HI = 35000;
export const RY_NOTE = "Binder's estimate for the 88 solved by AI or with it: 12,000 (straight-line fit) to 35,000 (logarithmic fit) researcher-years";
