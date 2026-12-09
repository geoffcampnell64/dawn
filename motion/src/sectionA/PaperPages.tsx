// Paper beats in the opening's style (open/PaperBeat.tsx): real pages printed and laid on a dark table under one raking
// light, a slow push onto the line that matters, an ember highlighter landing as the narrator says it.
// Pages are screenshots of the real METR pages (metr.org), cut to letter size (1800 x 2330 px at 2x).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, FPS} from '../lib/theme';

const PW = 1800, PH = 2330;
type Hl = {x: number; y: number; w: number; h: number; t: number; d: number};     // page px; start and sweep time (s)
type Page = {src: string; x: number; y: number; w: number; rot: number; hl?: Hl[]};
type Beat = {pages: Page[]; push: number; origin: [number, number]; drift: [number, number]};

const PageEl: React.FC<{p: Page; s: number; z: number}> = ({p, s, z}) => {
  const k = p.w / PW;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: PH * k, transform: `rotate(${p.rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    <Img src={staticFile(p.src)} style={{width: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      const u = easeInOut(Math.max(0, Math.min(1, (s - h.t) / h.d)));
      return <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 4) * k, width: (h.w + 16) * k * u, height: (h.h + 8) * k,
        background: 'rgba(240,150,60,0.62)', mixBlendMode: 'multiply', borderRadius: 4 * k}} />;
    })}
  </div>;
};

const PaperPages: React.FC<{beat: Beat}> = ({beat}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1 + beat.push * u;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(${beat.drift[0] * u}px, ${beat.drift[1] * u}px) scale(${k})`, transformOrigin: `${beat.origin[0]}px ${beat.origin[1]}px`}}>
      {beat.pages.map((p, i) => <PageEl key={i} p={p} s={s} z={i + 1} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
  </AbsoluteFill>;
};

// A10 (L7 4.8 -> 13.66 s): METR's task-length page; the title is highlighted on "METR" (2.4 s into the shot)
export const BEAT_A10: Beat = {
  pages: [{src: 'paper/metr_tasks_p1.png', x: 470, y: 60, w: 980, rot: -1.5,
    hl: [{x: 397, y: 301, w: 1012, h: 96, t: 2.4, d: 1.0}, {x: 200, y: 420, w: 1405, h: 97, t: 3.3, d: 1.2}]}],
  push: 0.55, origin: [960, 230], drift: [0, 40],
};
// A12 (L9 0 -> 14.24 s): METR's assessment of Anthropic; page 1 (title) behind, page 2 in front; "twice the rate" lights on
// "twice" (9.08 s), and "A majority of this acceleration … use of AI to do R&D" on "mostly because AI" (11.12 s)
export const BEAT_A12: Beat = {
  pages: [{src: 'paper/metr_anthropic_p1.png', x: 140, y: 20, w: 900, rot: -5},
    {src: 'paper/metr_anthropic_p2.png', x: 640, y: 90, w: 1050, rot: 1.5,
      hl: [{x: 203, y: 821, w: 1189, h: 44, t: 9.0, d: 1.0}, {x: 110, y: 997, w: 1557, h: 44, t: 11.1, d: 1.2}, {x: 110, y: 1051, w: 74, h: 44, t: 12.2, d: 0.2}]}],
  push: 0.7, origin: [1180, 620], drift: [-60, -40],
};
export const PaperA10: React.FC = () => <PaperPages beat={BEAT_A10} />;
export const PaperA12: React.FC = () => <PaperPages beat={BEAT_A12} />;
