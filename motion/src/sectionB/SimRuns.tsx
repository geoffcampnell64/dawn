// B4-B5 (L21): the approved SimGrid (one dot = one simulated future), retimed to the words as one continuous shot.
// a: "4,000 runs" on "4,000"; the years run 2027 -> 2040 from "shocks" to "emissions" while the five areas land as type on
//    their words; on "expert forecasts": science, medicine, space are expert forecasts, not simulated.
// b: same shot, no cut: the sort starts on "The numbers", "go well" on "go well", the ring on the typical run, "don't" dims on
//    "don't"; the ring is held into the next line.
// Per-run traces are not stored: each dot's value is drawn from the real 10/50/90 bands; outcomes in the real 701/4,000.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import wg4 from '../data/wg4.json';
import {H, W} from '../lib/theme';
import {EMBER, lut} from '../lib/thermal';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {Caption, clamp, cue, rng, smooth, snap, useT} from './kit';

const N = 4000, NS = 701, COLS = 100;
const Y = wg4.years as number[], C = wg4.compute as {s10: number[]; s50: number[]; s90: number[]; medoid: number[]};
const at = (a: number[], x: number) => { const t = ((x - Y[0]) / (Y[Y.length - 1] - Y[0])) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = Math.min(1, Math.max(0, t - i)); return a[i] + (a[i + 1] - a[i]) * u; };
const ratio = (q: number, x: number) => { const l10 = Math.log(at(C.s10, x) / at(C.s50, x)), l90 = Math.log(at(C.s90, x) / at(C.s50, x)); const z = (q - 0.5) / 0.4; return z < 0 ? -z * l10 : z * l90; };
const WIDTH = (x: number) => Math.log(at(C.s90, x) / at(C.s10, x));
const W_END = WIDTH(Y[Y.length - 1]);
const RAMP = lut(EMBER);
const col = (v: number) => { const i = Math.round(Math.min(1, Math.max(0, v)) * 1023) * 3; return [RAMP[i], RAMP[i + 1], RAMP[i + 2]]; };
type Dot = {q: number; w1: number; w2: number; ok: boolean; home: number; dest: number; med: boolean};
const GX = 150, GY = 300, PITCH = 14;
const pos = (k: number) => [GX + (k % COLS) * PITCH, GY + Math.floor(k / COLS) * PITCH];

export const SimRuns: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), ref = useRef<HTMLCanvasElement>(null);
  const c4k = cue('L21', '4'), cShock = cue('L21', 'shocks'), cEmis = cue('L21', 'emissions', 1, true), cExp = cue('L21', 'expert');
  const AREAS: [string, number][] = [['computing power', cue('L21', 'computing')], ['electricity', cue('L21', 'electricity')], ['robots', cue('L21', 'robots')], ['factories', cue('L21', 'factories')], ['emissions', cue('L21', 'emissions')]];
  const cSort = cue('L21', 'numbers'), cGo = cue('L21', 'go'), cWell = cue('L21', 'well', 1, true), cDont = cue('L21', 'don');
  const dots = useMemo(() => {
    const r = rng(41); const d: Dot[] = [];
    for (let i = 0; i < N; i++) d.push({q: 0.02 + 0.96 * r(), w1: r() * 6.28, w2: 0.5 + r(), ok: false, home: i, dest: 0, med: false});
    const idx = [...d.keys()].sort(() => r() - 0.5); idx.slice(0, NS).forEach((i) => { d[i].ok = true; });
    const target = Math.log(C.medoid[C.medoid.length - 1] / C.s50[C.s50.length - 1]);
    let best = -1, bd = 1e9; d.forEach((x, i) => { if (!x.ok) return; const e = Math.abs(ratio(x.q, 2040.75) - target); if (e < bd) { bd = e; best = i; } });
    d[best].med = true;
    [...d.keys()].sort((a, b) => (Number(d[b].ok) - Number(d[a].ok)) || (d[b].q - d[a].q)).forEach((i, k) => { d[i].dest = k; });
    return d;
  }, []);
  const year = interpolate(T, [cShock, cEmis], [Y[0], Y[Y.length - 1]], clamp);
  const sortT = T - cSort;
  const ring = smooth((T - cWell) / 0.6);
  const dimT = smooth((T - cDont) / 0.6);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H);
    const spread = (year - Y[0]) / (Y[Y.length - 1] - Y[0]);
    dots.forEach((d) => {
      const q = Math.min(0.99, Math.max(0.01, d.q + 0.06 * spread * Math.sin(d.w1 + year * d.w2 + (T - t0) * 0.15 * d.w2)));
      const z = Math.max(-1.25, Math.min(1.25, (q - 0.5) / 0.4)) / 1.25;
      const v = 0.5 + 0.5 * z * Math.min(1, WIDTH(year) / W_END);
      const k = smooth((sortT - (d.home % COLS) * 0.008 - Math.floor(d.home / COLS) * 0.014) / 1.3);
      const [x0, y0] = pos(d.home), [x1, y1] = pos(d.dest), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      const dim = !d.ok ? 1 - 0.6 * dimT : 1;
      const [r, g, b] = col(0.3 + 0.68 * v);
      const rad = (1.4 + 3.6 * Math.pow(Math.min(1, Math.max(0, v)), 1.6)) * (0.85 + 0.15 * Math.sin(T * 2.4 + d.w1 * 5));   // always pulsing
      ctx.fillStyle = `rgba(${r},${g},${b},${0.85 * dim})`; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
    });
    const m = dots.find((d) => d.med)!;
    if (ring > 0) { const [x, y] = pos(m.dest); ctx.strokeStyle = `rgba(245,230,222,${ring})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + 30 * (1 - ring), 0, 7); ctx.stroke(); }
  }, [T]); // eslint-disable-line
  const split = GY + Math.ceil(NS / COLS) * PITCH - PITCH / 2;
  const goA = snap((T - cGo) / 0.4);
  const [mx, my] = pos(dots.find((d) => d.med)!.dest);
  const push = 1 + 0.03 * (T - t0) / 25.8;
  const runs = snap((T - c4k) / 0.35);
  const areasOn = T < cSort + 0.5;
  return <AbsoluteFill style={{background: '#050405'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <Svg>
        <Tag x={GX + COLS * PITCH} y={GY - 30} t={String(Math.floor(year))} size={40} anchor="end" mono />
        {runs > 0 && sortT < 0.3 && <g opacity={runs}><Tag x={GX} y={GY - 30} t="4,000 runs" size={34} /></g>}
        {goA > 0 && <g opacity={goA}>
          <line x1={GX - 20} x2={GX + COLS * PITCH} y1={split} y2={split} stroke={K.line} strokeWidth={1} />
          <Tag x={GX - 16} y={GY + 8} t="go well" size={22} anchor="end" />
          <Tag x={GX - 16} y={split + 30} t="don't" size={22} anchor="end" c={K.mist} />
          <Tag x={GX + COLS * PITCH} y={split - 10} t="701 of 4,000" size={20} anchor="end" mono c={K.mist} />
        </g>}
        {ring > 0.6 && <g opacity={smooth((ring - 0.6) / 0.4)}>
          <Tag x={GX} y={GY - 30} t="a typical run that goes well: the one we follow" size={28} />
          <line x1={GX + 600} x2={mx} y1={GY - 38} y2={my - 15} stroke={K.white} strokeWidth={1} />
        </g>}
      </Svg>
    </AbsoluteFill>
    {/* the five areas, landing as type on their words; then the expert-forecast note */}
    {areasOn && <div style={{position: 'absolute', left: 1600, top: 300, width: 300, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 27, color: K.white, lineHeight: 1.6, opacity: interpolate(T, [cSort, cSort + 0.5], [1, 0], clamp)}}>
      {AREAS.map(([t, c]) => <div key={t} style={{opacity: snap((T - c) / 0.25), transform: `translateY(${(1 - snap((T - c) / 0.25)) * 10}px)`}}>{t}</div>)}
      {T > cExp && <div style={{marginTop: 26, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.45, color: K.mist, opacity: snap((T - cExp) / 0.3)}}>science, medicine, space:<br />expert forecasts, not simulated</div>}
    </div>}
    <Title t="About four thousand runs" sub="one dot = one simulated future · colour = AI computing power against the typical run" />
    <Caption t={'simulation (Geoff’s wargame, round 4) · illustrative: dot values drawn from the simulation’s 10–90% range; per-run data not stored'} />
  </AbsoluteFill>;
};
