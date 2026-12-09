// Section A charts under the colour rule: machine work = the A2b ink webs (the minds' seven stark inks, hairline links in node
// colour, a bold relay path, no glow); human work = ember. A11 METR (machine), A13 research share (mixed), A15 working weeks
// (mixed). Each is word-timed from vo/P1/words.json (frame 0 = the moment the shot starts in the edit).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import metr from '../data/metr.json';
import {FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {K, Svg, Tag, Title} from '../charts/ChartKit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const EMBER = ['#3a0f08', '#6d241c', '#ae2e1f', '#de531e', '#e46c26'];

// ---- the ink web: a fixed field of clustered nodes over a box; any region draws just the nodes inside it ----
type Web = {x: Float32Array; y: Float32Array; c: Uint8Array; nb: Int32Array; cx: number[]; cy: number[]};
const makeWeb = (x0: number, y0: number, w: number, h: number, seed: number, density = 1): Web => {
  const r = rng(seed), nC = Math.round((w * h) / 9000 * density), X: number[] = [], Y: number[] = [], Cc: number[] = [], cl: number[] = [], cx: number[] = [], cy: number[] = [];
  for (let k = 0; k < nC; k++) {
    const ox = x0 + r() * w, oy = y0 + r() * h, R = 26 + r() * 30, dom = Math.floor(r() * INKS.length); cx.push(ox); cy.push(oy);
    const n = 18 + Math.floor(r() * 26);
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.8) * R; X.push(ox + Math.cos(a) * d * 1.2); Y.push(oy + Math.sin(a) * d); Cc.push(r() < 0.55 ? dom : Math.floor(r() * INKS.length)); cl.push(k); }
  }
  for (let i = 0; i < (w * h) / 2600; i++) { X.push(x0 + r() * w); Y.push(y0 + r() * h); Cc.push(0); cl.push(-1); }           // the pale base web
  const n = X.length, nb = new Int32Array(n * 2).fill(-1);
  for (let i = 0; i < n; i++) {                                                     // two nearest neighbours in the same cluster
    let b1 = -1, b2 = -1, d1 = 1e9, d2 = 1e9;
    for (let j = Math.max(0, i - 60); j < Math.min(n, i + 60); j++) { if (j === i || cl[j] !== cl[i]) continue; const d = (X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2;
      if (d < d1) { b2 = b1; d2 = d1; b1 = j; d1 = d; } else if (d < d2) { b2 = j; d2 = d; } }
    if (cl[i] < 0) { b1 = d1 < 2500 ? b1 : -1; b2 = -1; }
    nb[i * 2] = b1; nb[i * 2 + 1] = b2;
  }
  return {x: Float32Array.from(X), y: Float32Array.from(Y), c: Uint8Array.from(Cc), nb, cx, cy};
};
const drawWeb = (ctx: CanvasRenderingContext2D, web: Web, inside: (x: number, y: number) => boolean, relaySeed = 1, relay = true) => {
  const {x, y, c, nb} = web, n = x.length, ok = new Uint8Array(n);
  for (let i = 0; i < n; i++) ok[i] = inside(x[i], y[i]) ? 1 : 0;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; for (let k = 0; k < 2; k++) { const j = nb[i * 2 + k]; if (j < 0 || !ok[j]) continue;
    ctx.globalAlpha = c[i] === 0 ? 0.12 : 0.4; ctx.strokeStyle = INKS[c[i]]; ctx.beginPath(); ctx.moveTo(x[i], y[i]); ctx.lineTo(x[j], y[j]); ctx.stroke(); } }
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; ctx.globalAlpha = c[i] === 0 ? 0.5 : 1; ctx.fillStyle = INKS[c[i]];
    ctx.beginPath(); ctx.arc(x[i], y[i], c[i] === 0 ? 0.8 : 1.1 + ((i * 7) % 5) * 0.3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  const cs = web.cx.map((cx, k) => [cx, web.cy[k]]).filter(([a, b]) => inside(a, b));          // one bold relay path, bottom to top
  if (relay && cs.length > 3) { const r = rng(relaySeed); const pick = [cs[Math.floor(r() * cs.length)]];      // hop to the nearest unvisited cluster
    while (pick.length < 4) { const [px, py] = pick[pick.length - 1]; let best = null as number[] | null, bd = 1e9;
      for (const q of cs) { if (pick.includes(q)) continue; const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = q; } } if (!best) break; pick.push(best); }
    ctx.strokeStyle = INKS[1 + (relaySeed % (INKS.length - 1))]; ctx.lineWidth = 2.5; ctx.beginPath(); pick.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle as string; pick.forEach(([a, b]) => ctx.fillRect(a - 4, b - 4, 8, 8)); }
};
// ember (human work): a warm field with a hot rim, as in the Part One charts
const drawEmber = (ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number) => {
  const g = ctx.createLinearGradient(x0, y0, x0, y0 + h); g.addColorStop(0, EMBER[3]); g.addColorStop(0.12, EMBER[2]); g.addColorStop(0.6, EMBER[1]); g.addColorStop(1, EMBER[0]);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = EMBER[4]; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
};
const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

// ---- A11 (L7 16.54 s -> end): METR task length, linear axis stepping out on "minutes" (2.0 s), "hours" (3.9 s), "days" (6.6 s)
const yr = (d: string) => { const [a, m, dd] = d.split('-').map(Number); return a + (m - 1) / 12 + (dd - 1) / 365; };
const PTS = (metr as [string, string, number][]).map(([n, d, v]) => ({n, x: yr(d), v}));
const LAST = PTS[PTS.length - 1], DOUBLING = 3.5 / 12;
const trend = (x: number) => LAST.v * Math.pow(2, (x - LAST.x) / DOUBLING);
const fmt = (m: number) => (m < 90 ? `${Math.round(m)} minutes` : m < 60 * 36 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`);
export const ChartMetr: React.FC = () => {
  const s = useCurrentFrame() / FPS, P = {l: 210, r: W - 300, t: 250, b: 880};
  const steps = [30, 1200, 14400];                                                          // 30 minutes, 20 hours, 10 days
  const k1 = snap((s - 3.9) / 0.35), k2 = snap((s - 6.6) / 0.35);
  const yMax = k2 > 0 ? steps[1] + (steps[2] - steps[1]) * k2 : steps[0] + (steps[1] - steps[0]) * k1;
  const x1 = 2027.6, xp = (x: number) => P.l + ((x - 2019) / (x1 - 2019)) * (P.r - P.l), yp = (v: number) => P.b - (v / yMax) * (P.b - P.t);
  const trendEnd = interpolate(s, [6.6, 7.4], [LAST.x, 2027.3], clamp);
  const curve = (x: number) => { if (x > LAST.x) return trend(x); let i = 0; while (i < PTS.length - 2 && PTS[i + 1].x < x) i++;
    const a = PTS[i], b = PTS[Math.min(i + 1, PTS.length - 1)], u = b.x > a.x ? (x - a.x) / (b.x - a.x) : 0; return a.v + (b.v - a.v) * Math.min(1, Math.max(0, u)); };
  const web = useMemo(() => makeWeb(P.l, P.t - 40, P.r - P.l, P.b - P.t + 40, 41, 1.1), []); // eslint-disable-line
  const canvas = useCanvas((ctx) => drawWeb(ctx, web, (x, y) => { const X = 2019 + ((x - P.l) / (P.r - P.l)) * (x1 - 2019);
    return X >= PTS[0].x && X <= Math.max(LAST.x, trendEnd) && y <= P.b && y >= yp(Math.min(curve(X), yMax * 1.25)); }, 3), [yMax, trendEnd]);
  const path = (a: number, b: number, n = 160) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(Math.min(curve(x), yMax * 1.25)).toFixed(1)}`; }).join('');
  const ticks = yMax <= 60 ? [[10, '10 minutes'], [20, '20 minutes'], [30, '30 minutes']] : yMax <= 1500 ? [[60, '1 hour'], [480, '8 hours'], [960, '16 hours']] : [[1440, '1 day'], [4320, '3 days'], [10080, '1 week']];
  return <AbsoluteFill style={{background: '#000'}}><div style={{position: 'absolute', inset: 0, clipPath: `inset(${P.t - 20}px 0 0 0)`}}>{canvas}</div><Svg>
    <defs><clipPath id="plot"><rect x={0} y={P.t - 20} width={W} height={H} /></clipPath></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {ticks.map(([v, t]) => yp(v as number) > P.t - 10 && <g key={String(t)}><line x1={P.l - 12} x2={P.l} y1={yp(v as number)} y2={yp(v as number)} stroke={K.mist} /><Tag x={P.l - 20} y={yp(v as number) + 7} t={t as string} size={20} c={K.mist} mono anchor="end" /></g>)}
    {[2019, 2021, 2023, 2025, 2027].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <g clipPath="url(#plot)">
      <path d={path(PTS[0].x, LAST.x)} fill="none" stroke={K.white} strokeWidth={2} />
      {trendEnd > LAST.x && <path d={path(LAST.x, trendEnd, 80)} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />}
      {PTS.map((p) => <rect key={p.n} x={xp(p.x) - 4} y={yp(p.v) - 4} width={8} height={8} fill={K.white} />)}
    </g>
    {s > 4.3 && yp(LAST.v) > P.t && <Tag x={xp(LAST.x) - 16} y={yp(LAST.v) - 18} t={`${fmt(LAST.v)} · 2026`} size={26} anchor="end" />}
    {trendEnd > 2027 && <Tag x={xp(trendEnd) - 18} y={yp(trend(trendEnd)) + 40} t={`${fmt(trend(trendEnd))}, if the trend holds`} size={26} anchor="end" />}
    <Tag x={P.l} y={P.b + 82} t="METR Time Horizon 1.1 · frontier models, 50% task success · linear axis · since 2024 the length doubles about every 3.5 months" size={18} c={K.mist} mono />
  </Svg><Title t="How long a task AI can finish on its own" sub="timed by how long the same task takes a skilled person" /></AbsoluteFill>;
};

// ---- A13 (L9 14.24 s ->): research led by Claude, almost none at the start of 2026 -> about a quarter (lands on "quarter", 2.9 s)
export const ChartShare: React.FC = () => {
  const s = useCurrentFrame() / FPS, L = 210, R = W - 210, y0 = 470, h = 170, p = interpolate(s, [1.2, 3.1], [0.6, 25], clamp) / 100, xs = L + p * (R - L);
  const web = useMemo(() => makeWeb(L, y0, R - L, h, 77, 1.6), []);
  const canvas = useCanvas((ctx) => { drawEmber(ctx, xs, y0, R - xs, h); drawWeb(ctx, web, (x, y) => x >= L && x <= xs && y >= y0 && y <= y0 + h, 5); }, [xs]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <rect x={L} y={y0} width={R - L} height={h} fill="none" stroke={K.line} strokeWidth={1.5} />
    <Tag x={L} y={y0 - 24} t="led by Claude" size={26} />
    <Tag x={R} y={y0 - 24} t="led by people" size={26} anchor="end" />
    <Tag x={xs + 18} y={y0 + h + 56} t={`${Math.round(p * 100)}%`} size={44} />
    <Tag x={L} y={y0 + h + 56} t={s < 1.3 ? 'start of 2026 · almost none' : ''} size={22} mono c={K.mist} />
    <Tag x={L} y={H - 80} t="share of Anthropic's research work, as stated by Anthropic, November 2026" size={18} c={K.mist} mono />
  </Svg><Title t="Research led by AI, inside Anthropic" sub="human work in ember, machine work in ink" /></AbsoluteFill>;
};

// ---- A15 (L11 6.94 s ->): one person's working week (ember, 0.5 s) -> ten times faster (ten ink weeks, 4.3 s)
// -> never stops (forty ink weeks, 6.3 s) -> "roughly forty times a person's working week" (8.2 s)
export const ChartWeeks: React.FC = () => {
  const s = useCurrentFrame() / FPS, cell = 78, gap = 14, cols = 10, ox = (W - cols * (cell + gap) + gap) / 2, oy = 420;
  const n = s < 4.3 ? 0 : s < 6.3 ? 10 : 40, grow = snap((s - (s < 6.3 ? 4.3 : 6.3)) / 0.3);
  const web = useMemo(() => makeWeb(ox, oy, cols * (cell + gap), 4 * (cell + gap), 91, 1.7), []); // eslint-disable-line
  const one = {x: W / 2 - cell * 1.2, y: 330, w: cell * 2.4, h: cell * 2.4};                        // the person's week, on its own
  const show = n === 0 ? 0 : Math.floor((n === 10 ? 0 : 10) + (n - (n === 10 ? 0 : 10)) * grow);
  const canvas = useCanvas((ctx) => {
    if (s >= 0.5) drawEmber(ctx, n ? ox : one.x, n ? oy - cell - 60 : one.y, n ? cell : one.w, n ? cell : one.h);
    drawWeb(ctx, web, (x, y) => { const c = Math.floor((x - ox) / (cell + gap)), r = Math.floor((y - oy) / (cell + gap)), i = r * cols + c;
      return c >= 0 && c < cols && r >= 0 && i < show && x - ox - c * (cell + gap) < cell && y - oy - r * (cell + gap) < cell; }, 7, false);
  }, [show, n]);
  const line = s < 4.3 ? "one person's working week" : s < 6.3 ? 'ten times faster: ten weeks of work' : s < 8.2 ? 'and it never stops' : 'about forty working weeks, every week';
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    {s >= 0.5 && n > 0 && <Tag x={ox + cell + 20} y={oy - cell - 60 + cell / 2 + 9} t="one person, one week" size={24} c={K.mist} mono />}
    {[...Array(show).keys()].map((i) => <rect key={i} x={ox + (i % cols) * (cell + gap)} y={oy + Math.floor(i / cols) * (cell + gap)} width={cell} height={cell} fill="none" stroke="rgba(244,244,240,0.22)" strokeWidth={1} />)}
    <Tag x={W / 2} y={oy + 4 * (cell + gap) + 80} t={line} size={34} anchor="middle" />
  </Svg><Title t="One AI researcher, one week" sub="human work in ember, machine work in ink · one square = one working week" /></AbsoluteFill>;
};
