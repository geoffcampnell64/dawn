// P1-023 / P1-024 (L21): the simulation as a grid of 4,000 dots (ref DOG12). One dot = one simulated future.
// a: every run starts from the same point (one tone); as the years tick, each dot takes its run's AI computing power
//    against the typical run, so the grid drifts apart into a heat pattern.
// b: the grid sorts itself: the runs that go well gather into the top band, the rest dim; the typical good run is ringed.
// Data: 4,000 runs and 701 successes (wargame round 4). Per-run traces are not stored, so each dot's value is drawn from the
// real 10th/50th/90th percentile bands (its own quantile, wandering a little with the shocks); outcomes are assigned in
// the real proportion. The picture shows the real spread and the real share, not individual runs.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import wg4 from '../data/wg4.json';
import {FPS, H, W} from '../lib/theme';
import {EMBER, lut} from '../lib/thermal';
import {K, Svg, Tag, Title} from './ChartKit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = 4000, NS = 701, COLS = 100;
const Y = wg4.years as number[], C = wg4.compute as {s10: number[]; s50: number[]; s90: number[]; medoid: number[]};
const at = (a: number[], x: number) => { const t = ((x - Y[0]) / (Y[Y.length - 1] - Y[0])) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = Math.min(1, Math.max(0, t - i)); return a[i] + (a[i + 1] - a[i]) * u; };
// log-ratio of a run at quantile q to the median, from the real bands (linear in log between 10/50/90, extended past them)
const ratio = (q: number, x: number) => {
  const l10 = Math.log(at(C.s10, x) / at(C.s50, x)), l90 = Math.log(at(C.s90, x) / at(C.s50, x));
  const z = (q - 0.5) / 0.4; return z < 0 ? -z * l10 : z * l90;   // l10 < 0 < l90
};
// colour: the run's place in its year's spread, scaled by how wide that spread has grown (narrow at the start, so one tone)
const WIDTH = (x: number) => Math.log(at(C.s90, x) / at(C.s10, x));
const W_END = WIDTH(Y[Y.length - 1]);
const RAMP = lut(EMBER);
const col = (v: number) => { const i = Math.round(Math.min(1, Math.max(0, v)) * 1023) * 3; return [RAMP[i], RAMP[i + 1], RAMP[i + 2]]; };

type Dot = {q: number; w1: number; w2: number; ok: boolean; home: number; dest: number; med: boolean};
const useDots = () => useMemo(() => {
  const r = rng(41); const d: Dot[] = [];
  for (let i = 0; i < N; i++) d.push({q: 0.02 + 0.96 * r(), w1: r() * 6.28, w2: 0.5 + r(), ok: false, home: i, dest: 0, med: false});
  const idx = [...d.keys()].sort(() => r() - 0.5); idx.slice(0, NS).forEach((i) => { d[i].ok = true; });
  // the typical good run: the successful dot whose 2040 value sits closest to the medoid run's
  const target = Math.log(C.medoid[C.medoid.length - 1] / C.s50[C.s50.length - 1]);
  let best = -1, bd = 1e9; d.forEach((x, i) => { if (!x.ok) return; const e = Math.abs(ratio(x.q, 2040.75) - target); if (e < bd) { bd = e; best = i; } });
  d[best].med = true;
  // sorted order: good runs first (top band), each band ordered by its 2040 value
  [...d.keys()].sort((a, b) => (Number(d[b].ok) - Number(d[a].ok)) || (d[b].q - d[a].q)).forEach((i, k) => { d[i].dest = k; });
  return d;
}, []);

const GX = 162, GY = 290, PITCH = 16;
const pos = (k: number) => [GX + (k % COLS) * PITCH, GY + Math.floor(k / COLS) * PITCH];

export const SimGrid: React.FC<{phase?: 'a' | 'b'}> = ({phase = 'a'}) => {
  const f = useCurrentFrame(), s = f / FPS, dur = phase === 'a' ? 14 : 13;
  const dots = useDots(); const ref = useRef<HTMLCanvasElement>(null);
  const year = phase === 'a' ? interpolate(s, [1.2, 11.5], [Y[0], Y[Y.length - 1]], clamp) : Y[Y.length - 1];
  const sortT = phase === 'b' ? s - 1.5 : -1; // seconds into the sort
  const ring = phase === 'b' ? ease((s - 7.2) / 0.8) : 0;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H);
    const spread = (year - Y[0]) / (Y[Y.length - 1] - Y[0]);
    dots.forEach((d) => {
      // the run's quantile wanders a little with the shocks, more as the years pass
      const q = Math.min(0.99, Math.max(0.01, d.q + 0.06 * spread * Math.sin(d.w1 + year * d.w2)));
      const z = Math.max(-1.25, Math.min(1.25, (q - 0.5) / 0.4)) / 1.25;
      const v = 0.5 + 0.5 * z * Math.min(1, WIDTH(year) / W_END);     // 0.5 = the typical run; same tone for all at the start
      const k = phase === 'b' ? ease((sortT - (d.home % COLS) * 0.012 - Math.floor(d.home / COLS) * 0.02) / 1.6) : 0;
      const [x0, y0] = pos(d.home), [x1, y1] = pos(d.dest), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      const dim = phase === 'b' && !d.ok ? 1 - 0.6 * ease((sortT - 2.4) / 1) : 1;
      const tone = 0.3 + 0.68 * v;                                    // dark maroon (behind) -> red -> orange -> pale crest (ahead)
      const [r, g, b] = col(tone);
      const rad = (1.4 + 3.6 * Math.pow(Math.min(1, Math.max(0, v)), 1.6)) * (0.9 + 0.1 * Math.sin(s * 2 + d.w1 * 5));
      ctx.fillStyle = `rgba(${r},${g},${b},${0.85 * dim})`; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
    });
    const m = dots.find((d) => d.med)!;
    if (ring > 0) { const [x, y] = pos(m.dest); ctx.strokeStyle = `rgba(245,230,222,${ring})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + 30 * (1 - ring), 0, 7); ctx.stroke(); }
  }, [f]); // eslint-disable-line
  const split = GY + Math.ceil(NS / COLS) * PITCH - PITCH / 2;
  const lab = phase === 'b' ? ease((sortT - 3.4) / 0.6) : 0;
  const [mx, my] = pos(dots.find((d) => d.med)!.dest);
  return <AbsoluteFill style={{background: '#050405'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * s / dur})`, transformOrigin: '50% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <Svg>
        <Tag x={GX + COLS * PITCH} y={GY - 34} t={String(Math.floor(year))} size={40} anchor="end" mono />
        {lab > 0 && <g opacity={lab}>
          <line x1={GX - 20} x2={GX + COLS * PITCH} y1={split} y2={split} stroke={K.line} strokeWidth={1} />
          <Tag x={GX - 16} y={GY + 8} t="go well" size={22} anchor="end" />
          <Tag x={GX - 16} y={split + 30} t="don't" size={22} anchor="end" c={K.mist} /></g>}
        {ring > 0.9 && <g opacity={ease((s - 8) / 0.6)}>
          <Tag x={GX} y={GY - 34} t="a typical run that goes well: the one we follow" size={28} />
          <line x1={GX + 690} x2={mx} y1={GY - 42} y2={my - 15} stroke={K.white} strokeWidth={1} />
        </g>}
      </Svg>
    </AbsoluteFill>
    <Title t="About four thousand runs" sub={phase === 'a' ? 'one dot = one simulated future · colour: AI computing power against the typical run' : 'sorted by outcome · the numbers that follow come from one typical good run'} />
  </AbsoluteFill>;
};
