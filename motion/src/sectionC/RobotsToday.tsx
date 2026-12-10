// C4 (L29 "At the end of 2026, more than 5 million industrial robots are at work ... Humanoids are the newest arrivals,
// with about 60,000 shipped in 2026, almost all by Chinese companies."). Unit chart (P1-032a), one square = 10,000 robots.
// 500 ink squares fill on "5 million"; "robot arms on production lines" on its words; 6 squares, kept apart (a year's
// shipments, a flow, not a fleet), on "60,000"; the Chinese share on "Chinese". Squares always drift, ink moving inside.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';

import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, INKS, cue, hash, rng, snap, useCanvas, useT} from '../sectionB/kit';

const CELL = 30, COLS = 25, GX = 170, GY = 290, HX = 1330, HY = GY + 13 * CELL;

export const RobotsToday: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const c5 = cue('L29', '5'), c5e = cue('L29', 'industrial', 1, true), cArms = cue('L29', 'robot', 3), c60 = cue('L29', '60'), cCh = cue('L29', 'Chinese');
  const order = useMemo(() => { const r = rng(5); return [...Array(500).keys()].map((i) => [i, r()]).sort((a, b) => a[1] - b[1]).map(([i]) => i); }, []);
  const born = useMemo(() => { const b = new Float32Array(500); order.forEach((i, k) => { b[i] = c5 + (c5e - c5) * (k / 500); }); return b; }, [order, c5, c5e]);
  const hum = snap((T - c60) / 0.3);
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(T / 0.7), te = T - ep * 0.7;
    const sq = (x: number, y: number, i: number, a: number, bold: boolean) => {
      const dx = Math.sin(T * 0.8 + i * 1.7) * 1.6, dy = Math.cos(T * 0.6 + i * 2.3) * 1.6, s = CELL - 6;
      const X = x + 3 + dx, Y = y + 3 + dy, ink = INKS[1 + (i % (INKS.length - 1))];
      ctx.globalAlpha = a; ctx.strokeStyle = bold ? INKS[0] : 'rgba(244,244,240,0.32)'; ctx.lineWidth = bold ? 2 : 1; ctx.strokeRect(X, Y, s, s);
      // ink inside: three nodes and a link that snaps each epoch
      const p = [0, 1, 2].map((q) => [X + 4 + hash(i * 3 + q, ep) * (s - 8), Y + 4 + hash(i * 5 + q, ep + 1) * (s - 8)]);
      const pp = [0, 1, 2].map((q) => [X + 4 + hash(i * 3 + q, ep - 1) * (s - 8), Y + 4 + hash(i * 5 + q, ep) * (s - 8)]);
      const k = snap(te / 0.17), P = p.map((v, q) => [pp[q][0] + (v[0] - pp[q][0]) * k, pp[q][1] + (v[1] - pp[q][1]) * k]);
      ctx.strokeStyle = ink; ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); if (hash(i, ep) < 0.5) ctx.lineTo(P[2][0], P[2][1]); ctx.stroke();
      ctx.fillStyle = ink; ctx.globalAlpha = a; P.forEach(([px, py]) => ctx.fillRect(px - 1.5, py - 1.5, 3, 3));
    };
    for (let i = 0; i < 500; i++) { const a = snap((T - born[i]) / 0.12); if (a <= 0) continue; sq(GX + (i % COLS) * CELL, GY + Math.floor(i / COLS) * CELL, i, a, false); }
    for (let i = 0; i < 6; i++) { const a = snap((T - c60 - i * 0.05) / 0.2); if (a <= 0) continue; sq(HX + i * CELL, HY, 900 + i, a, true); }
    ctx.globalAlpha = 1;
  }, [T]);
  const a5 = snap((T - c5) / 0.3), aArms = snap((T - cArms) / 0.3), aCh = snap((T - cCh) / 0.3);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={a5}><Tag x={GX} y={GY - 26} t="industrial robots at work · more than 5 million" size={28} /></g>
      <g opacity={aArms}><Tag x={GX} y={GY + 20 * CELL + 44} t="nearly all: robot arms on production lines" size={24} c={K.mist} mono /></g>
      <g opacity={hum}>
        <Tag x={HX} y={HY - 64} t="humanoids shipped in 2026" size={28} />
        <Tag x={HX} y={HY - 28} t="about 60,000 · forecast" size={22} c={K.mist} mono />
        <Tag x={HX} y={HY + CELL + 36} t="a year's shipments, not a fleet" size={20} c={K.mist} mono />
      </g>
      <g opacity={aCh}><Tag x={HX} y={HY + CELL + 80} t="made by Chinese companies: over 97%" size={26} /><Tag x={HX} y={HY + CELL + 112} t="of shipments, first half of 2026" size={20} c={K.mist} mono /></g>
    </Svg>
    <Title t="Robots at work" sub="one square = 10,000 robots · machines in ink" />
    <Caption t={'IFR World Robotics 2026: 5.08 million industrial robots in operation at the end of 2025 (stock) · humanoids: Smart Analytics Global, Aug 2026\n(H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000)'} />
  </AbsoluteFill>;
};

