// Paper beats in the opening's style (open/PaperBeat.tsx): real pages printed and laid on a dark table under one raking
// light, a slow push onto the line that matters, a standard fluorescent-yellow highlighter (Stabilo-like, multiplied onto the paper) landing as the narrator says it.
// Pages are screenshots of the real METR pages (metr.org), cut to letter size (1800 x 2330 px at 2x).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, F_MACHINE, FPS} from '../lib/theme';

const PW = 1800, PH = 2330;
type Hl = {x: number; y: number; w: number; h: number; t: number; d: number};     // page px; start and sweep time (s)
type Page = {src: string; x: number; y: number; w: number; rot: number; hl?: Hl[]; dof?: [number, number, number]};   // dof: sharp band y0-y1 (page px), blur outside
type Cam = {t: number; x: number; y: number; k: number};           // camera keyframe: centre on (x, y) at scale k
type Beat = {pages: Page[]; push: number; origin: [number, number]; drift: [number, number]; k0?: number; cam?: Cam[]; source?: string};   // source: small caption, bottom-left

// a point on a page (page px, 1800-wide space) -> table (stage) coordinates, with the page's rotation about its centre
const onPage = (p: Page, px: number, py: number, k: number): Cam => {
  const s = p.w / PW, cx = p.w / 2, cy = (PH * s) / 2, a = (p.rot * Math.PI) / 180, dx = px * s - cx, dy = py * s - cy;
  return {t: 0, x: p.x + cx + dx * Math.cos(a) - dy * Math.sin(a), y: p.y + cy + dx * Math.sin(a) + dy * Math.cos(a), k};
};
const at = (t: number, c: Cam): Cam => ({...c, t});

const PageEl: React.FC<{p: Page; s: number; z: number}> = ({p, s, z}) => {
  const k = p.w / PW;
  return <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: PH * k, transform: `rotate(${p.rot}deg)`, zIndex: z,
    boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.5)'}}>
    <Img src={staticFile(p.src)} style={{width: '100%', filter: 'brightness(0.95) contrast(1.03)'}} />
    {(p.hl ?? []).map((h, i) => {
      const u = easeInOut(Math.max(0, Math.min(1, (s - h.t) / h.d)));
      return <div key={i} style={{position: 'absolute', left: (h.x - 8) * k, top: (h.y - 4) * k, width: (h.w + 16) * k * u, height: (h.h + 8) * k,
        background: 'rgba(255,234,0,0.62)', mixBlendMode: 'multiply', borderRadius: 4 * k}} />;
    })}
    {p.dof && <>                                                     {/* shallow focus: only the band that matters is sharp */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: p.dof[0] * k, backdropFilter: `blur(${p.dof[2]}px)`}} />
      <div style={{position: 'absolute', left: 0, top: p.dof[1] * k, width: '100%', bottom: 0, backdropFilter: `blur(${p.dof[2]}px)`}} />
    </>}
  </div>;
};

const camStyle = (cam: Cam[], s: number): React.CSSProperties => {
  let i = 0; while (i < cam.length - 2 && s > cam[i + 1].t) i++;
  const a = cam[i], b = cam[i + 1], u = easeInOut(Math.max(0, Math.min(1, (s - a.t) / (b.t - a.t))));
  const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, k = a.k + (b.k - a.k) * u;
  return {transform: `translate(${960 - x * k}px, ${540 - y * k}px) scale(${k})`, transformOrigin: '0 0'};
};

const PaperPages: React.FC<{beat: Beat}> = ({beat}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = f / FPS, u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = (beat.k0 ?? 1) + beat.push * u;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 35%, #2a2420 0%, #14110f 55%, #090807 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={beat.cam ? camStyle(beat.cam, s) : {transform: `translate(${beat.drift[0] * u}px, ${beat.drift[1] * u}px) scale(${k})`, transformOrigin: `${beat.origin[0]}px ${beat.origin[1]}px`}}>
      {beat.pages.map((p, i) => <PageEl key={i} p={p} s={s} z={i + 1} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 38%, rgba(255,236,210,0.06) 75%, rgba(255,236,210,0.10) 100%)'}} />
    {beat.source && <div style={{position: 'absolute', left: 52, bottom: 30, padding: '7px 12px', background: 'rgba(0,0,0,0.78)', borderRadius: 3,
      fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.35, color: '#C9C2B6', opacity: Math.max(0, Math.min(1, (s - 0.3) / 0.6))}}>{beat.source}</div>}
  </AbsoluteFill>;
};

// A10 (L7 4.8 -> 16.20 s; VO 10 Dec RSI re-take): METR's task-length paper (its title lights on "Meter", 2.1 s in), then the camera
// moves to METR's Time Horizon 1.1 post on top of the pile, where the chart's own legend "TH 1.1, doubling time 131 days" (about
// four months, METR's trend since 2023) lights on "doubles" (9.17 s in) and is fully lit by "four months" (10.3 s).
// (The 7-month figure on the first page is the 2019-2025 average; we stay on the title.)
const A10_TH: Page = {src: 'paper/metr_th11_p2.png', x: 1000, y: 330, w: 900, rot: -1.5,
  hl: [{x: 1254, y: 316, w: 430, h: 26, t: 9.15, d: 1.1}]};
export const BEAT_A10: Beat = {
  pages: [{src: 'paper/metr_tasks_p1.png', x: 120, y: 60, w: 900, rot: -3,
      hl: [{x: 397, y: 301, w: 1012, h: 96, t: 2.1, d: 1.0}, {x: 200, y: 420, w: 1405, h: 97, t: 3.0, d: 1.2}]},
    {src: 'paper/metr_th11_p1.png', x: 1020, y: -40, w: 760, rot: 5},
    A10_TH],
  push: 0, origin: [960, 540], drift: [0, 0],
  // title framed low (the 7-month line sits below frame); then the legend and the blue TH1.1 points beside it
  cam: [{t: 0, x: 585, y: 165, k: 2.1}, {t: 6.6, x: 585, y: 155, k: 2.28}, at(8.2, onPage(A10_TH, 1300, 250, 2.0)), at(11.4, onPage(A10_TH, 1320, 260, 2.12))],
};
// A12 (L9 0 -> 13.24 s; VO 10 Dec RSI re-take): the real working paper (Jones et al., "Recursive Self-Improvement and the Pace of AI
// Progress", Anthropic Institute WP 2026-04, 10 Dec 2026; pages rendered from the PDF, page 2 at 2x). Title page on "speed up its own
// development", then the push onto Figure 1 (the AECI frontier, the index METR's assessment tracked) by "Anthropic's" (6.40):
// "15.3 points per year" lights on "Anthropic's models" (6.45), "32.3 points per year" on "twice" (8.48), and the camera lands on the
// steeper line by "fast" (9.3), then drifts up it toward the newest internal models through "AI was helping to build them".
// Highlights in page px (1800-wide space) from the PDF's own text boxes (pdftotext -bbox, x 2.941).
const RSI1: Page = {src: 'paper/rsi_wp2026-04_p1.png', x: 70, y: 80, w: 900, rot: -4};
const RSI2: Page = {src: 'paper/rsi_wp2026-04_p2.png', x: 800, y: 40, w: 1000, rot: 1.2,
  hl: [{x: 444, y: 926, w: 306, h: 31, t: 6.45, d: 0.9}, {x: 680, y: 807, w: 306, h: 31, t: 8.45, d: 0.9}]};
export const BEAT_A12: Beat = {
  pages: [RSI1, RSI2], push: 0, origin: [960, 540], drift: [0, 0],
  cam: [at(0, onPage(RSI1, 912, 500, 1.25)), at(3.4, onPage(RSI1, 912, 500, 1.32)), at(6.0, onPage(RSI2, 900, 800, 1.75)),
    at(7.7, onPage(RSI2, 910, 800, 1.85)), at(9.3, onPage(RSI2, 1010, 740, 2.2)), at(13.24, onPage(RSI2, 1120, 690, 2.35))],
  source: "Anthropic's capability index, the trend METR assessed · Jones et al., Anthropic Institute, 10 Dec 2026",
};
export const PaperA10: React.FC = () => <PaperPages beat={BEAT_A10} />;
export const PaperA12: React.FC = () => <PaperPages beat={BEAT_A12} />;
