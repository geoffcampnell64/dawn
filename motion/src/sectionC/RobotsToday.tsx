// C4 (L29 "At the end of 2026, more than 5 million industrial robots are at work ... Humanoids are the newest arrivals,
// with about 60,000 shipped in 2026, almost all by Chinese companies."). Unit chart (P1-032a), one square = 10,000 robots.
// 500 ink squares fill on "5 million"; "robot arms on production lines" on its words; 6 squares, kept apart (a year's
// shipments, a flow, not a fleet), on "60,000"; the Chinese share on "Chinese". Squares always drift, ink moving inside.
// v2 (docs/plan_sectionC_v2.md, note b): a spinning yellow 6-axis arm and a spinning humanoid float over their cohorts. One shared
// scale, 170 px/m; the squares are counts, so the models cannot be to their scale. Bases level, 30 px above the grid top; a 30% ink
// hairline drops from each to its cohort.
// v05 (Geoff, v04 review: real downloaded models, rendered in Blender once and repeated, each moving a little): the three.js
// primitives are replaced by two pre-rendered 8 s seamless turntable loops (RGBA PNG, 512 px, EEVEE, one hard key, ambient 0.12,
// matte, 1 rev / 8 s, tilt 8 as before, shown at 170 px/m): a KUKA KR 10 R1420 (ROS-Industrial meshes, recoloured
// safety yellow) with its six joints swaying, and an Apptronik Apollo (MuJoCo Menagerie) shifting its weight. Made by
// tools/gen/c4_models/ (export_fk.py bakes the joint motion, turntable.py renders); licences in assets/broll/CREDITS.txt.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FPS} from '../lib/theme';

import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, INKS, cue, hash, rng, snap, useCanvas, useT} from '../sectionB/kit';

const CELL = 24, COLS = 25, GX = 200, GY = 470, HX = 1300, HY = 926;
const BASE_Y = GY - 30, ARM_X = GX + (COLS * CELL) / 2, HUM_X = HX + 3 * CELL;   // model bases (screen px)
const HAIR = 'rgba(245,230,222,0.3)';

// the two loops (motion/public/sectionC/c4_arm|c4_hum/0001-0192.png, meta.json): 512 px square rendered at 255 px/m, the base
// centre at (256, 468); shown at 2/3 size (170 px/m)
const LOOP = 192, K3 = 170 / 255, SIZE = 512 * K3, BASE = [256 * K3, 468 * K3], PXM = 170;
const Loop: React.FC<{dir: string; x: number; a: number; rise: number; f: number}> = ({dir, x, a, rise, f}) => {
  if (a <= 0) return null;
  const i = ((Math.floor(f) % LOOP) + LOOP) % LOOP;
  return <Img src={staticFile(`sectionC/${dir}/${String(i + 1).padStart(4, '0')}.png`)}
    style={{position: 'absolute', left: x - BASE[0], top: BASE_Y - BASE[1] + 0.25 * PXM * (1 - rise), width: SIZE, height: SIZE, opacity: a}} />;
};

export const RobotsToday: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const c5 = cue('L29', '5'), c5e = cue('L29', 'industrial', 1, true), cArms = cue('L29', 'robot', 3), c60 = cue('L29', '60'), cCh = cue('L29', 'Chinese');
  const cArmUp = cue('L29', 'nearly'), cHum = cue('L29', 'Humanoids'), cHumUp = cue('L29', 'newest') - 0.1;
  const order = useMemo(() => { const r = rng(5); return [...Array(500).keys()].map((i) => [i, r()]).sort((a, b) => a[1] - b[1]).map(([i]) => i); }, []);
  const born = useMemo(() => { const b = new Float32Array(500); order.forEach((i, k) => { b[i] = c5 + (c5e - c5) * (k / 500); }); return b; }, [order, c5, c5e]);
  const hq = snap((T - c60) / 0.3);
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(T / 0.7), te = T - ep * 0.7;
    const sq = (x: number, y: number, i: number, a: number, bold: boolean) => {
      const dx = Math.sin(T * 0.8 + i * 1.7) * 1.3, dy = Math.cos(T * 0.6 + i * 2.3) * 1.3, s = CELL - 5;
      const X = x + 2.5 + dx, Y0 = y + 2.5 + dy, ink = INKS[1 + (i % (INKS.length - 1))];
      ctx.globalAlpha = a; ctx.strokeStyle = bold ? INKS[0] : 'rgba(244,244,240,0.32)'; ctx.lineWidth = bold ? 2 : 1; ctx.strokeRect(X, Y0, s, s);
      // ink inside: three nodes and a link that snaps each epoch
      const p = [0, 1, 2].map((q) => [X + 3 + hash(i * 3 + q, ep) * (s - 6), Y0 + 3 + hash(i * 5 + q, ep + 1) * (s - 6)]);
      const pp = [0, 1, 2].map((q) => [X + 3 + hash(i * 3 + q, ep - 1) * (s - 6), Y0 + 3 + hash(i * 5 + q, ep) * (s - 6)]);
      const k = snap(te / 0.17), P = p.map((w, q) => [pp[q][0] + (w[0] - pp[q][0]) * k, pp[q][1] + (w[1] - pp[q][1]) * k]);
      ctx.strokeStyle = ink; ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); if (hash(i, ep) < 0.5) ctx.lineTo(P[2][0], P[2][1]); ctx.stroke();
      ctx.fillStyle = ink; ctx.globalAlpha = a; P.forEach(([px, py]) => ctx.fillRect(px - 1.25, py - 1.25, 2.5, 2.5));
    };
    for (let i = 0; i < 500; i++) { const a = snap((T - born[i]) / 0.12); if (a <= 0) continue; sq(GX + (i % COLS) * CELL, GY + Math.floor(i / COLS) * CELL, i, a, false); }
    for (let i = 0; i < 6; i++) { const a = snap((T - c60 - i * 0.05) / 0.2); if (a <= 0) continue; sq(HX + i * CELL, HY, 900 + i, a, true); }
    ctx.globalAlpha = 1;
  }, [T]);
  const a5 = snap((T - c5) / 0.3), aArms = snap((T - cArms) / 0.3), aCh = snap((T - cCh) / 0.3);
  const riseA = snap((T - cArmUp) / (cArms - cArmUp)), riseH = snap((T - cHum) / (cHumUp - cHum));
  const lineA = snap((T - cArms) / 0.3), lineH = snap((T - cHumUp) / 0.4);
  // loop frame: each starts three-quarter on (arm at 315 deg, humanoid at 45 deg) as it appears, then 1 rev / 8 s
  const fArm = (T - cArmUp) * FPS + 168, fHum = (T - cHum) * FPS + 24;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Loop dir="c4_arm" x={ARM_X} a={snap((T - cArmUp) / 0.4)} rise={riseA} f={fArm} />
    <Loop dir="c4_hum" x={HUM_X} a={snap((T - cHum) / 0.4)} rise={riseH} f={fHum} />
    <Svg>
      <line x1={ARM_X} y1={BASE_Y} x2={ARM_X} y2={BASE_Y + (GY - BASE_Y) * lineA} stroke={HAIR} strokeWidth={1.5} />
      <line x1={HUM_X} y1={BASE_Y} x2={HUM_X} y2={BASE_Y + (HY - BASE_Y) * lineH} stroke={HAIR} strokeWidth={1.5} />
      <g opacity={riseA}><Tag x={ARM_X + 250} y={BASE_Y - 200} t="one robot arm · 1.42 m reach" size={22} c={K.mist} mono /></g>
      <g opacity={riseH}><Tag x={HUM_X + 90} y={BASE_Y - 220} t="one humanoid · 1.73 m" size={22} c={K.mist} mono /></g>
      <g opacity={a5}><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 136} t="industrial robots at work" size={28} /><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 100} t="more than 5 million" size={28} /></g>
      <g opacity={aArms}><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 48} t="nearly all: robot arms" size={22} c={K.mist} mono /><Tag x={GX + COLS * CELL + 34} y={GY + 20 * CELL - 20} t="on production lines" size={22} c={K.mist} mono /></g>
      <g opacity={hq}>
        <Tag x={HUM_X + 30} y={HY - 300} t="humanoids shipped in 2026" size={28} />
        <Tag x={HUM_X + 30} y={HY - 266} t="about 60,000 · forecast" size={22} c={K.mist} mono />
        <Tag x={HUM_X + 30} y={HY - 236} t="a year's shipments, not a fleet" size={20} c={K.mist} mono />
      </g>
      <g opacity={aCh}><Tag x={HUM_X + 30} y={HY - 168} t="Chinese companies: over 97%" size={26} /><Tag x={HUM_X + 30} y={HY - 138} t="of shipments, first half of 2026" size={20} c={K.mist} mono /></g>
    </Svg>
    <Title t="Robots at work" sub="same scale · one square = 10,000 robots" />
    <Caption t={'IFR World Robotics 2026: 5.08 million industrial robots in operation at the end of 2025 (stock) · humanoids: Smart Analytics Global, Aug 2026\n(H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · models: KUKA KR 10 R1420 (recoloured), Apptronik Apollo; to one scale'} />
  </AbsoluteFill>;
};
