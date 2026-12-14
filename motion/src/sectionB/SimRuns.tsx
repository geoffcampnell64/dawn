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
// Review 6 (Geoff: "the 10,000-run dots need colour"): outcome colours, validated for the black ground with the dataviz validator
// (dark mode: lightness band, chroma, CVD and normal-vision separation, contrast all pass), always labelled directly.
export const OUTCOME = {well: '#33AB80', short: '#C78B2C', bad: '#E0507C'};
export const N = 10000, NS = [...PACT.arms.Pact.cls].filter((c) => c === 'w').length, COLS = 200;
export const Y = wg5c.years as number[];
export const C = wg5c.compute as {s10: number[]; s50: number[]; s90: number[]; medoid: number[]};
export const at = (a: number[], x: number) => { const t = ((x - Y[0]) / (Y[Y.length - 1] - Y[0])) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = Math.min(1, Math.max(0, t - i)); return a[i] + (a[i + 1] - a[i]) * u; };
/** log offset from the median at year x for quantile q, from the real 10/50/90 bands */
export const ratio = (q: number, x: number) => { const l10 = Math.log(at(C.s10, x) / at(C.s50, x)), l90 = Math.log(at(C.s90, x) / at(C.s50, x)); const z = (q - 0.5) / 0.4; return z < 0 ? -z * l10 : z * l90; };
export type Dot = {q: number; w1: number; w2: number; ok: boolean; cls: string; home: number; dest: number; med: boolean};
export const GX = 150, GY = 300, PITCH = 7;
export const pos = (k: number): [number, number] => [GX + (k % COLS) * PITCH, GY + Math.floor(k / COLS) * PITCH];
export const SPLIT = GY + Math.ceil(NS / COLS) * PITCH - PITCH / 2;

export const makeDots = () => {
  const r = rng(41); const d: Dot[] = [], P = PACT.arms.Pact;
  for (let i = 0; i < N; i++) d.push({q: Math.min(0.99, Math.max(0.01, (P.q[i] + 0.5) / 100)), w1: r() * 6.28, w2: 0.5 + r(), ok: P.cls[i] === 'w', cls: P.cls[i], home: i, dest: 0, med: false});
  d[PACT.typical_good_run.run_id].med = true;
  const rank = (c: string) => (c === 'w' ? 0 : c === 's' ? 1 : 2);
  [...d.keys()].sort((a, b) => (rank(d[a].cls) - rank(d[b].cls)) || (d[b].q - d[a].q)).forEach((i, k) => { d[i].dest = k; });
  return d;
};

// 11 Dec r7 L21 take: "This film follows one typical run among the ones that go well. We'll come back to the runs that go badly. On screen,
// every number from the simulation carries this mark." sort on "This film", ring after "well", the rest dims on "badly"; from "carries"
// the ringed run leaves the grid (Premise.tsx flies it to the corner, where it becomes the SIMULATION tag on "mark").
// 14 Dec M2 take (L21 merged into L19): "... and follow one typical run that goes well. Dates for science, medicine and space come from
// expert forecasts. On screen, the simulation's numbers carry this mark and the forecasts carry this one." The runs fly home after
// "goes well." (Premise cM); sort on "Dates", the go-well split after "expert forecasts.", the rest dims, the ring on "On screen",
// the ringed run flies on "carry" and lands as the SIMULATION tag on "mark".
export type GridCues = {sort: number; go: number; well: number; dont: number; fly: number; land: number};
export const gridCues = (): GridCues => {
  const go = cue('L19', 'forecasts', 1, true) + 0.2;
  return {sort: cue('L19', 'dates'), go, well: cue('L19', 'on screen'), dont: go + 0.6, fly: cue('L19', 'carry'), land: cue('L19', 'mark', 1, true) - 0.25};
};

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
    const dim = !d.ok ? 1 - 0.5 * dimT : 1;
    const rad = (1.2 + 1.6 * Math.pow(v, 1.4)) * (0.88 + 0.12 * Math.sin(T * 2.4 + d.w1 * 5));   // always pulsing; size = 2040 compute
    ctx.globalAlpha = (0.55 + 0.45 * v) * dim; ctx.fillStyle = d.cls === 'w' ? OUTCOME.well : d.cls === 's' ? OUTCOME.short : OUTCOME.bad;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  });
  const m = dots.find((d) => d.med)!;
  if (ring > 0 && T < c.fly) { const [x, y] = pos(m.dest); ctx.strokeStyle = `rgba(245,230,222,${ring})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + 30 * (1 - ring), 0, 7); ctx.stroke(); }
};

/** the grid's type, in the camera (inside the push) */
export const GridTags: React.FC<{T: number; dots: Dot[]; c: GridCues; o: number}> = ({T, dots, c, o}) => {
  const goA = snap((T - c.go) / 0.4), ring = smooth((T - c.well) / 0.6) * (1 - smooth((T - c.fly) / 0.3));
  const [mx, my] = pos(dots.find((d) => d.med)!.dest);
  return <Svg>
    <g opacity={o}>
      <Tag x={GX + COLS * PITCH} y={GY - 30} t="2040" size={40} anchor="end" mono />
      {goA > 0 && <g opacity={goA}>
        <line x1={GX - 20} x2={GX + COLS * PITCH} y1={SPLIT} y2={SPLIT} stroke={K.line} strokeWidth={1} />
        <Tag x={GX - 16} y={GY + 8} t="go well" size={22} anchor="end" />
        <Tag x={GX - 16} y={SPLIT + 30} t="the rest" size={22} anchor="end" c={K.mist} />
      </g>}
      {ring > 0.6 && <g opacity={smooth((ring - 0.6) / 0.4)}>   {/* (ring fades as the run flies to the corner) */}
        <Tag x={GX} y={GY - 30} t="a typical run that goes well: the one we follow" size={28} />
        <line x1={GX + 600} x2={mx} y1={GY - 38} y2={my - 15} stroke={K.white} strokeWidth={1} />
      </g>}
    </g>
  </Svg>;
};

/** Review 6 (Geoff: "simulated / expert forecasts" text bigger, bolder, colour, icons; the SAME size for both groups): two cards
 *  under the grid (y 690-870, clear of the subtitle band): SIMULATED (white, the SIMULATION tag's dash glyph) and EXPERT FORECASTS
 *  (lilac, a range-bracket glyph), each item an icon + word landing on its word. Identical type in both cards; colour tells them apart. */
const SIMC = '#F2F2EE', EXPC = '#B49AF8';
const Icon: React.FC<{k: string; c: string}> = ({k, c}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  return <svg width={34} height={34} viewBox="0 0 34 34" style={{flex: 'none'}}>
    {k === 'computing power' && <g {...st}><rect x={9} y={9} width={16} height={16} />{[12, 17, 22].map((v) => <g key={v}><line x1={v} y1={4} x2={v} y2={9} /><line x1={v} y1={25} x2={v} y2={30} /><line x1={4} y1={v} x2={9} y2={v} /><line x1={25} y1={v} x2={30} y2={v} /></g>)}</g>}
    {k === 'electricity' && <path d="M19 3 L8 19 H16 L14 31 L26 14 H18 Z" fill={c} />}
    {k === 'robots' && <g {...st}><rect x={5} y={26} width={14} height={5} /><path d="M12 26 L12 17 L22 9 L28 13" /><path d="M28 13 L31 10 M28 13 L31 16" /><circle cx={12} cy={17} r={2} fill={c} /><circle cx={22} cy={9} r={2} fill={c} /></g>}
    {k === 'factories' && <g {...st}><path d="M3 30 V16 L10 21 V16 L17 21 V16 L24 21 V6 H29 V30 Z" /></g>}
    {k === 'emissions' && <g {...st}><path d="M9 25 a6 6 0 0 1 1-12 a8 8 0 0 1 15 2 a5 5 0 0 1 0 10 Z" /></g>}
    {k === 'science' && <g {...st}><path d="M13 4 H21 M14 4 V13 L6 28 H28 L20 13 V4" /><line x1={10} y1={21} x2={24} y2={21} /></g>}
    {k === 'medicine' && <path d="M13 4 H21 V13 H30 V21 H21 V30 H13 V21 H4 V13 H13 Z" fill={c} />}
    {k === 'space' && <g {...st}><circle cx={17} cy={17} r={7} /><ellipse cx={17} cy={17} rx={15} ry={5} transform="rotate(-20 17 17)" /></g>}
  </svg>;
};
export const GridAreas: React.FC<{T: number; c: GridCues}> = ({T, c}) => {
  // M2 take: the five simulated areas are no longer named; they land in turn on "simulation's" (... numbers carry this mark)
  const cExp = cue('L19', 'expert'), cSim = cue('L19', 'simulations');
  const AREAS: [string, number][] = ['computing power', 'electricity', 'robots', 'factories', 'emissions'].map((t, i) => [t, cSim + 0.12 * i]);
  const EXPERT: [string, number][] = [['science', cue('L19', 'science')], ['medicine', cue('L19', 'medicine')], ['space', cue('L19', 'space')]];
  const t0 = AREAS[0][1] - 0.6;
  if (T < Math.min(t0, EXPERT[0][1] - 0.4)) return null;
  const card = (a: number) => ({opacity: a, transform: `translateY(${(1 - a) * 12}px)`});
  const item = (t: string, at: number, col: string) => { const a = snap((T - at) / 0.25);
    return <div key={t} style={{display: 'flex', alignItems: 'center', gap: 10, marginRight: 30, marginTop: 12, ...card(a)}}><Icon k={t} c={col} />
      <span style={{fontFamily: F_NARRATOR, fontWeight: 500, fontSize: 32, color: col, whiteSpace: 'nowrap'}}>{t}</span></div>; };
  const head = (glyph: React.ReactNode, t: string, sub: string, col: string) => <div style={{display: 'flex', alignItems: 'center', gap: 12}}>{glyph}
    <span style={{fontFamily: F_MACHINE, fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', color: col}}>{t}</span>
    <span style={{fontFamily: F_MACHINE, fontSize: 20, color: col, opacity: 0.75}}>{sub}</span></div>;
  return <>
    <div style={{position: 'absolute', left: 150, top: 690, width: 760, ...card(snap((T - t0) / 0.4))}}>
      {head(<svg width={30} height={6}><rect x={0} y={1} width={11} height={4} fill={SIMC} /><rect x={17} y={1} width={11} height={4} fill={SIMC} /></svg>, 'SIMULATED', 'my model, 10,000 runs', SIMC)}
      <div style={{display: 'flex', flexWrap: 'wrap'}}>{AREAS.map(([t, a]) => item(t, a, SIMC))}</div>
    </div>
    <div style={{position: 'absolute', left: 990, top: 690, width: 620, ...card(snap((T - EXPERT[0][1] + 0.4) / 0.4))}}>
      {head(<svg width={30} height={16}><line x1={2} y1={2} x2={2} y2={14} stroke={EXPC} strokeWidth={2.5} /><line x1={28} y1={2} x2={28} y2={14} stroke={EXPC} strokeWidth={2.5} /><line x1={2} y1={8} x2={28} y2={8} stroke={EXPC} strokeWidth={2} /><circle cx={15} cy={8} r={4} fill={EXPC} /></svg>,
        'EXPERT FORECASTS', T >= cExp ? 'not simulated' : '', EXPC)}
      <div style={{display: 'flex', flexWrap: 'wrap'}}>{EXPERT.map(([t, a]) => item(t, a, EXPC))}</div>
    </div>
  </>;
};
