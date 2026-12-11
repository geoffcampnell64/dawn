// The approved SimGrid (one dot = one simulated future), refactored into parts so B1-B5 (Premise.tsx) can fly the 10,000 runs'
// 2040 ends into it in one continuous shot: makeDots (real v5 Pact runs; the ring = the typical good run 4316), drawGrid
// (sort on "The numbers", ring on the typical run after "go well", "don't" dims), GridTags (SVG) and GridAreas (the five
// areas on their words + the expert-forecast note).
// Colour (design_premise.md): computing power is machine work, so the dots are white ink (no ember); size and brightness
// carry each run's AI computing power in 2040. v5 (10 Dec): dot k = Pact run k of 10,000 (data/wargame/v5), with its REAL 2040
// compute percentile and its REAL class (option B, judged to 2040) from data/wg5_runs.json (tools/data/export_wg5_runs.py);
// bands = all 10,000 Pact runs (data/wg5_compute.json); the ring = the typical good run 4316. No count or share is printed:
// L21 says no number about outcomes (only the badly-wrong share is robust; never a went-well headline).
import React from 'react';
import {interpolate} from 'remotion';
import wg5c from '../data/wg5_compute.json';
import wg5 from '../data/wg5_runs.json';
import {K, Svg, Tag} from '../charts/ChartKit';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {clamp, cue, rng, smooth, snap} from './kit';

const PACT = (wg5 as unknown as {arms: {Pact: {cls: string; q: number[]}}; typical_good_run: {run_id: number}});
export const N = 10000, NS = [...PACT.arms.Pact.cls].filter((c) => c === 'w').length, COLS = 200;
export const Y = wg5c.years as number[];
export const C = wg5c.compute as {s10: number[]; s50: number[]; s90: number[]; medoid: number[]};
export const at = (a: number[], x: number) => { const t = ((x - Y[0]) / (Y[Y.length - 1] - Y[0])) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = Math.min(1, Math.max(0, t - i)); return a[i] + (a[i + 1] - a[i]) * u; };
/** log offset from the median at year x for quantile q, from the real 10/50/90 bands */
export const ratio = (q: number, x: number) => { const l10 = Math.log(at(C.s10, x) / at(C.s50, x)), l90 = Math.log(at(C.s90, x) / at(C.s50, x)); const z = (q - 0.5) / 0.4; return z < 0 ? -z * l10 : z * l90; };
export type Dot = {q: number; w1: number; w2: number; ok: boolean; home: number; dest: number; med: boolean};
export const GX = 150, GY = 300, PITCH = 7;
export const pos = (k: number): [number, number] => [GX + (k % COLS) * PITCH, GY + Math.floor(k / COLS) * PITCH];
export const SPLIT = GY + Math.ceil(NS / COLS) * PITCH - PITCH / 2;

export const makeDots = () => {
  const r = rng(41); const d: Dot[] = [], P = PACT.arms.Pact;
  for (let i = 0; i < N; i++) d.push({q: Math.min(0.99, Math.max(0.01, (P.q[i] + 0.5) / 100)), w1: r() * 6.28, w2: 0.5 + r(), ok: P.cls[i] === 'w', home: i, dest: 0, med: false});
  d[PACT.typical_good_run.run_id].med = true;
  [...d.keys()].sort((a, b) => (Number(d[b].ok) - Number(d[a].ok)) || (d[b].q - d[a].q)).forEach((i, k) => { d[i].dest = k; });
  return d;
};

export type GridCues = {sort: number; go: number; well: number; dont: number};
export const gridCues = (): GridCues => ({sort: cue('L21', 'numbers'), go: cue('L21', 'go'), well: cue('L21', 'well', 1, true), dont: cue('L21', 'don')});

/** a dot's value 0..1 (its 2040 computing power within the 10-90% range), alive: a slow quantile wobble */
export const dotV = (d: Dot, T: number) => {
  const q = Math.min(0.99, Math.max(0.01, d.q + 0.05 * Math.sin(d.w1 + T * 0.35 * d.w2)));
  return 0.5 + 0.5 * Math.max(-1.25, Math.min(1.25, (q - 0.5) / 0.4)) / 1.25;
};

/** the grid. `fly(i)` gives a dot's flight from its line end: [x, y, k], k = 0 at the line end, 1 home. */
export const drawGrid = (ctx: CanvasRenderingContext2D, T: number, dots: Dot[], c: GridCues, fly?: (i: number) => [number, number, number]) => {
  const sortT = T - c.sort, ring = smooth((T - c.well) / 0.6), dimT = smooth((T - c.dont) / 0.6);
  dots.forEach((d, i) => {
    const v = dotV(d, T);
    const k = smooth((sortT - (d.home % COLS) * 0.008 - Math.floor(d.home / COLS) * 0.014) / 1.3);
    const [x0, y0] = pos(d.home), [x1, y1] = pos(d.dest);
    let x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
    if (fly) { const [sx, sy, f] = fly(i); if (f < 1) { x = sx + (x - sx) * f; y = sy + (y - sy) * f; } }
    const dim = !d.ok ? 1 - 0.6 * dimT : 1;
    const rad = (0.7 + 1.9 * Math.pow(v, 1.6)) * (0.85 + 0.15 * Math.sin(T * 2.4 + d.w1 * 5));   // always pulsing
    ctx.fillStyle = `rgba(244,244,240,${(0.22 + 0.72 * v) * dim})`; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  });
  const m = dots.find((d) => d.med)!;
  if (ring > 0) { const [x, y] = pos(m.dest); ctx.strokeStyle = `rgba(245,230,222,${ring})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + 30 * (1 - ring), 0, 7); ctx.stroke(); }
};

/** the grid's type, in the camera (inside the push) */
export const GridTags: React.FC<{T: number; dots: Dot[]; c: GridCues; o: number}> = ({T, dots, c, o}) => {
  const goA = snap((T - c.go) / 0.4), ring = smooth((T - c.well) / 0.6);
  const [mx, my] = pos(dots.find((d) => d.med)!.dest);
  return <Svg>
    <g opacity={o}>
      <Tag x={GX + COLS * PITCH} y={GY - 30} t="2040" size={40} anchor="end" mono />
      {goA > 0 && <g opacity={goA}>
        <line x1={GX - 20} x2={GX + COLS * PITCH} y1={SPLIT} y2={SPLIT} stroke={K.line} strokeWidth={1} />
        <Tag x={GX - 16} y={GY + 8} t="go well" size={22} anchor="end" />
        <Tag x={GX - 16} y={SPLIT + 30} t="don't" size={22} anchor="end" c={K.mist} />
      </g>}
      {ring > 0.6 && <g opacity={smooth((ring - 0.6) / 0.4)}>
        <Tag x={GX} y={GY - 30} t="a typical run that goes well: the one we follow" size={28} />
        <line x1={GX + 600} x2={mx} y1={GY - 38} y2={my - 15} stroke={K.white} strokeWidth={1} />
      </g>}
    </g>
  </Svg>;
};

/** the five areas, landing as type on their words; then the expert-forecast note (outside the camera) */
export const GridAreas: React.FC<{T: number; c: GridCues}> = ({T, c}) => {
  const cExp = cue('L21', 'expert');
  const EXPERT: [string, number][] = [['science', cue('L21', 'science')], ['medicine', cue('L21', 'medicine')], ['space', cue('L21', 'space')], ['expert forecasts,', cExp], ['not simulated', cExp + 0.3]];
  const AREAS: [string, number][] = [['computing power', cue('L21', 'computing')], ['electricity', cue('L21', 'electricity')], ['robots', cue('L21', 'robots')], ['factories', cue('L21', 'factories')], ['emissions', cue('L21', 'emissions')]];
  if (T >= c.sort + 0.5 || T < AREAS[0][1] - 0.1) return null;
  return <div style={{position: 'absolute', left: 1600, top: 300, width: 300, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 27, color: K.white, lineHeight: 1.6, opacity: interpolate(T, [c.sort, c.sort + 0.5], [1, 0], clamp)}}>
    {AREAS.map(([t, a]) => <div key={t} style={{opacity: snap((T - a) / 0.25), transform: `translateY(${(1 - snap((T - a) / 0.25)) * 10}px)`}}>{t}</div>)}
    {/* Review 5 N3: the second group is the SAME type (face, size, weight, line height) as the five areas; only its colour differs */}
    <div style={{marginTop: 26, color: K.mist}}>
      {EXPERT.map(([t, a]) => <div key={t} style={{whiteSpace: 'nowrap', opacity: snap((T - a) / 0.25), transform: `translateY(${(1 - snap((T - a) / 0.25)) * 10}px)`}}>{t}</div>)}
    </div>
  </div>;
};
