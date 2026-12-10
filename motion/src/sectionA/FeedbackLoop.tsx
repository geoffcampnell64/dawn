// A17-A19 (L13): the feedback loop, in the agreed MINDS style (abstract/Minds.tsx: organic minds in the seven stark inks on
// black, hairline links that form and break, bold relay paths handed mind to mind, no glow, motion that holds then snaps).
// Left: generations arrive faster and faster around a ring (the loop); once the ring is closed a bright relay comet with a
// trail laps it, speeding up until it blurs into a ring of light; a chip outline appears and the ring presses against it (the
// limits of the chips), and the comet is held back to a steady lap. Right: the chart beside it, the effective computing power
// of today's chips (x today) on a linear axis that zooms out in steps; each doubling takes half as long as the last, then
// returns fall and the curve bends smoothly into a soft band, the unknown limit of the chips. Illustrative, not a forecast.
// Frame 0 = the start of L13 (word-timed from vo/P1/words.json).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';

const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// generation arrivals (s into L13): the first works for "a month", the next takes "a couple of weeks", then faster and faster
const ARR = [0.2, 11.86, 14.0, 15.3, 15.95, 16.45, 16.85, 17.15, 17.36, 17.52, 17.64, 17.74, 17.82];
const LABEL: [number, string][] = [[7.54, '1 month'], [12.72, '2 weeks'], [15.3, '1 week'], [15.95, '3 days'], [16.45, '1 day'], [16.85, 'hours'], [17.36, 'minutes']];
const N = ARR.length, CX = 560, CY = 560;
const HALF = 330;                                    // the chip outline (half its side)
const T_CHIP = 19.68, T_LIMIT = 23.3, T_HELD = 23.9;

// ---- the comet: laps the ring once it is closed, doubling its speed every 0.9 s until it blurs (capped at 10 laps a second);
// at the chip's limit it is held back to a steady lap
const T_COMET = ARR[N - 1];
const omega = (s: number) => {
  if (s < T_COMET) return 0;
  const fast = Math.min((Math.PI * 2) / 1.4 * Math.pow(2, (s - T_COMET) / 0.9), Math.PI * 2 * 10);
  const slow = (Math.PI * 2) / 1.8, k = snap(clamp01((s - T_LIMIT) / 1.4));
  return fast + (slow - fast) * k;
};

// ---- the chart: v = effective computing power (x today); w = weeks since the loop starts.
// Before the limit, each doubling takes half as long as the last (4, 2, 1 … weeks): w = 8 (1 - 1/v). Returns then fall as v nears
// the limit C: w gains tau * (-ln(1 - u) - u), u = v / C, so the curve bends smoothly into the band and never crosses it.
const C = 1e7, TAU = 0.6;
const wOf = (v: number) => { const u = Math.min(v / C, 0.99999); return 8 * (1 - 1 / v) + TAU * (-Math.log(1 - u) - u); };
// the drawing head, as log2(v), against time: on the generations' beats (generation k = doubling k), then on up to the band
const headK = (s: number) => {
  if (s <= T_COMET) {
    let i = 0; const ts = [0, ...ARR.slice(1)], ws = ts.map((_, k) => 8 * (1 - Math.pow(2, -k)));
    while (i < ts.length - 2 && s > ts[i + 1]) i++;
    const w = ws[i] + (ws[i + 1] - ws[i]) * clamp01((s - ts[i]) / (ts[i + 1] - ts[i]));
    return Math.log2(1 / (1 - w / 8));
  }
  if (s <= 21.9) return 12 + (Math.log2(1e5) - 12) * (s - T_COMET) / (21.9 - T_COMET);
  const u = s <= T_LIMIT ? 0.01 + (0.9 - 0.01) * Math.pow((s - 21.9) / (T_LIMIT - 21.9), 1.6) : 0.9 + (0.985 - 0.9) * snap((s - T_LIMIT) / 3.6);
  return Math.log2(u * C);
};
// y zooms out in steps: x10 -> x1,000 -> x100,000 -> the limit (no numbers: where the limit lies is unknown)
const STAGES = [{max: 11, at: 0, ticks: [[1, '×1 (today)'], [2, '×2'], [4, '×4'], [8, '×8']]}, {max: 1100, at: 15.4, ticks: [[250, '×250'], [500, '×500'], [1000, '×1,000']]},
  {max: 110000, at: 17.5, ticks: [[50000, '×50,000'], [100000, '×100,000']]}, {max: 1.3 * C, at: 21.9, ticks: [] as [number, string][]}] as {max: number; at: number; ticks: [number, string][]}[];
const P = {l: 1150, r: 1810, t: 300, b: 840}, WMAX = 12;

const Chart: React.FC<{s: number}> = ({s}) => {
  let st = 0; while (st < STAGES.length - 1 && s >= STAGES[st + 1].at) st++;
  const z = st > 0 ? snap((s - STAGES[st].at) / 0.5) : 1, yMax = st > 0 ? STAGES[st - 1].max + (STAGES[st].max - STAGES[st - 1].max) * z : STAGES[0].max;
  const tickSt = z > 0.5 ? st : Math.max(0, st - 1), tickA = st > 0 ? Math.abs(z - 0.5) * 2 : 1;
  const xp = (w: number) => P.l + (w / WMAX) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, yMax * 1.15) / yMax) * (P.b - P.t);
  const kH = headK(s), n = 900, pts: string[] = [];
  for (let i = 0; i <= n; i++) { const k = (kH * i) / n, v = Math.pow(2, k); pts.push(`${i ? 'L' : 'M'}${xp(wOf(v)).toFixed(1)},${yp(v).toFixed(1)}`); }
  const vH = Math.pow(2, kH), band = clamp01((s - 22.1) / 0.6);
  return <Svg>
    <defs><clipPath id="loopplot"><rect x={P.l - 10} y={P.t - 40} width={P.r - P.l + 30} height={P.b - P.t + 40} /></clipPath>
      <linearGradient id="limitband" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={K.white} stopOpacity={0} /><stop offset="0.5" stopColor={K.white} stopOpacity={0.2} /><stop offset="1" stopColor={K.white} stopOpacity={0} /></linearGradient></defs>
    <Tag x={P.l} y={P.t - 80} t="effective computing power of today's chips (× today)" size={24} c={K.white} />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    <line x1={P.l} x2={P.l} y1={P.t - 30} y2={P.b} stroke={K.line} strokeWidth={1} />
    <Tag x={P.l - 14} y={P.b + 7} t="0" size={18} c={K.mist} mono anchor="end" />
    {STAGES[tickSt].ticks.map(([v, t]) => <g key={t} opacity={tickA}><line x1={P.l - 10} x2={P.l} y1={yp(v)} y2={yp(v)} stroke={K.mist} />
      <line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={K.line} strokeOpacity={0.35} strokeDasharray="2 6" />
      <Tag x={P.l - 14} y={yp(v) + 6} t={t} size={18} c={K.mist} mono anchor="end" /></g>)}
    {[[0, 'start'], [4, '1 month'], [8, '2 months'], [12, '3 months']].map(([w, t]) => <Tag key={t} x={xp(w as number)} y={P.b + 34} t={t as string} size={18} c={K.mist} mono anchor="middle" />)}
    <Tag x={P.l} y={P.b + 66} t="time since the loop starts · linear axes, zooming out" size={18} c={K.mist} mono />
    {band > 0 && <g opacity={band}><rect x={P.l} y={yp(1.12 * C)} width={P.r - P.l} height={yp(0.86 * C) - yp(1.12 * C)} fill="url(#limitband)" />
      <Tag x={P.r} y={yp(1.12 * C) - 6} t="limit of what these chips can do (unknown)" size={22} c={K.white} anchor="end" /></g>}
    <g clipPath="url(#loopplot)">
      <path d={pts.join('')} fill="none" stroke={INKS[1]} strokeWidth={3} strokeDasharray="12 7" strokeLinejoin="round" />
      <rect x={xp(wOf(vH)) - 6} y={yp(vH) - 6} width={12} height={12} fill={INKS[1]} />
    </g>
  </Svg>;
};

export const FeedbackLoop: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const minds = useMemo(() => ARR.map((_, k) => (k === 0 ? buildMind(3100, 2200, 5000, 40, true) : buildMind(3100 + k * 977, 420 + k * 20, 800, 40, true))), []);
  const theta = useMemo(() => { const out = [0]; for (let f = 1; f <= Math.ceil(40 * FPS); f++) out.push(out[f - 1] + omega((f - 0.5) / FPS) / FPS); return out; }, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const grow = snap(clamp01((s - (T_CHIP + 1.2)) / (T_LIMIT - T_CHIP - 1.2)));        // the ring pushes out to the chip's edge
    const ringR = 212 + 22 * grow;                                   // ring + minds just meet the chip's inner edge at the limit
    const A0 = -Math.PI / 2 - 0.9;
    // every mind drifts slowly and, now and then, snaps to a new spot (hold, then snap), so the ring is never still
    const ep = Math.floor(s / 0.8), te = s - ep * 0.8, kk = snap(te / 0.17);
    const jit = (k: number, e: number, a: number) => (hash(k * 5 + a, e) < 0.4 ? (hash(k * 5 + a + 2, e) - 0.5) * 14 : 0);
    const pos = (k: number) => { const a = A0 + (k / N) * Math.PI * 2;
      const dx = 6 * Math.sin(s * 0.55 + k * 1.7) + jit(k, ep - 1, 0) + (jit(k, ep, 0) - jit(k, ep - 1, 0)) * kk;
      const dy = 6 * Math.cos(s * 0.45 + k * 2.3) + jit(k, ep - 1, 1) + (jit(k, ep, 1) - jit(k, ep - 1, 1)) * kk;
      return [CX + ringR * Math.cos(a) + dx, CY + ringR * Math.sin(a) + dy]; };
    const alive = ARR.filter((a) => a <= s).length;
    // the chip: a thin die outline with its pins, appearing when the hardware is mentioned
    const chipA = clamp01((s - T_CHIP) / 0.5);
    if (chipA > 0) {
      const pressed = clamp01((s - T_LIMIT) / 0.3);
      ctx.strokeStyle = `rgba(244,244,240,${0.35 * chipA + 0.4 * pressed})`; ctx.lineWidth = 1.5 + 1.5 * pressed;
      ctx.strokeRect(CX - HALF, CY - HALF, HALF * 2, HALF * 2);
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(244,244,240,${0.22 * chipA})`;
      for (let i = 0; i < 20; i++) { const u = -HALF + (i + 0.5) * (HALF * 2) / 20;
        ctx.beginPath(); ctx.moveTo(CX + u, CY - HALF); ctx.lineTo(CX + u, CY - HALF - 16); ctx.moveTo(CX + u, CY + HALF); ctx.lineTo(CX + u, CY + HALF + 16);
        ctx.moveTo(CX - HALF, CY + u); ctx.lineTo(CX - HALF - 16, CY + u); ctx.moveTo(CX + HALF, CY + u); ctx.lineTo(CX + HALF + 16, CY + u); ctx.stroke(); }
    }
    // the ring's track, once the loop has begun to close
    if (alive > 2) { ctx.strokeStyle = 'rgba(244,244,240,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(CX, CY, ringR, 0, Math.PI * 2); ctx.stroke(); }
    // hairline links between living generations: form and break each epoch (as in MINDS)
    ctx.lineWidth = 1;
    for (let a = 0; a < alive; a++) for (let b = a + 1; b < alive; b++) {
      if (((a * 31 + b * 17 + ep * 7) % 5) > 1) continue;
      const [ax, ay] = pos(a), [bx, by] = pos(b), k = snap(te / 0.17);
      ctx.strokeStyle = INKS[(a + b + ep) % INKS.length]; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the relay: each arrival is handed over along a bold path from the generation before
    const relay = (from: number, to: number, k: number, ink: string) => {
      const [ax, ay] = pos(from), [bx, by] = pos(to); ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
      ctx.fillRect(ax - 6, ay - 6, 12, 12); if (k >= 1) ctx.fillRect(bx - 6, by - 6, 12, 12);
    };
    for (let k = 1; k < alive; k++) { const t = s - ARR[k]; if (t < 0.6) relay(k - 1, k, snap((t + 0.25) / 0.2), INKS[(k * 3) % INKS.length]); }
    // before the ring closes, a bold relay path still hops between the living generations every epoch (never a frozen frame)
    if (alive >= 3 && s < T_COMET) { const a = Math.floor(hash(3, ep) * alive), b = (a + 1 + Math.floor(hash(4, ep) * (alive - 1))) % alive; if (a !== b) relay(a, b, snap(te / 0.15), INKS[1 + (ep % (INKS.length - 1))]); }
    // the generations themselves, each snapping in and growing to fill the chip at the end
    for (let k = 0; k < alive; k++) {
      const t = s - ARR[k]; let [x, y] = pos(k), R = (88 + 16 * grow) * snap(t / 0.17);
      if (k === 0) {                                               // the first generation works alone, large and centred, for "a month"
        const m = snap(clamp01((s - 11.4) / 0.4)); x = CX + (x - CX) * m; y = CY - 20 + (y - CY + 20) * m; R = 240 + (R - 240) * m;
      }
      drawMind(ctx, minds[k], s + k * 1.7, x, y, R);
    }
    // the comet: a bright head and a trail that lengthens with speed until it closes into a ring (the blur)
    if (s >= T_COMET) {
      const th = theta[frame] ?? 0, w = omega(s), trail = Math.min(Math.max(w * 0.22, 0.35), Math.PI * 2 * 0.97), segs = 90, blur = clamp01((w - 15) / 40);
      const at = (a: number) => [CX + ringR * Math.cos(A0 + a), CY + ringR * Math.sin(A0 + a)];
      for (let i = segs - 1; i >= 0; i--) {
        const a1 = th - (trail * i) / segs, a2 = th - (trail * (i + 1)) / segs, f = 1 - i / segs;
        ctx.strokeStyle = INKS[6]; ctx.globalAlpha = Math.max(Math.pow(f, 1.4), 0.75 * blur); ctx.lineWidth = 2 + 6 * f + 2 * blur;
        ctx.beginPath(); ctx.arc(CX, CY, ringR, A0 + a2, A0 + a1); ctx.stroke();
      }
      ctx.globalAlpha = 1; const [hx, hy] = at(th); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(hx - 11, hy - 11, 22, 22);
    }
  }, [frame, minds, theta]); // eslint-disable-line
  // the interval to the next improvement, in mono at the centre of the ring (gone once the chips set the limit)
  let label = ''; for (const [t, l] of LABEL) if (s >= t) label = l;
  const la = clamp01((s - 7.54) / 0.3) * (1 - clamp01((s - (T_CHIP - 0.6)) / 0.5));
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%', position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: CX - 300, width: 600, top: s < 11.8 ? CY + 270 : CY - 22, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 40, color: '#F4F4F0', opacity: la, letterSpacing: '0.04em'}}>{label}</div>
    <Chart s={s} />
    <Svg><Tag x={110} y={H - 40} t="illustrative: shape from Forethought / Epoch analyses, not a forecast" size={18} c={K.mist} mono /></Svg>
  </AbsoluteFill>;
};
