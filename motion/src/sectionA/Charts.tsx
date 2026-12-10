// Section A charts under the colour rule: machine work = the A2b ink webs (the minds' seven stark inks, hairline links in node
// colour, a bold relay path, no glow); human work = ember. A11 METR (machine), A13 staff time inside Anthropic (mixed), A15
// working weeks (mixed). Each is word-timed from vo/P1/words.json (frame 0 = the moment the shot starts in the edit).
// Every ink web is alive on every frame (MINDS rules): nodes drift and jitter, links form and break each epoch, and a bold
// relay path snaps along hop by hop, even while no value is changing.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import metr from '../data/metr.json';
import {FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {K, Svg, Tag, Title} from '../charts/ChartKit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const c01 = (t: number) => Math.max(0, Math.min(1, t));
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const EMBER = ['#3a0f08', '#6d241c', '#ae2e1f', '#de531e', '#e46c26'];
const Caption: React.FC<{lines: string[]}> = ({lines}) => <>{lines.map((t, i) => <Tag key={i} x={110} y={H - 40 - (lines.length - 1 - i) * 26} t={t} size={18} c={K.mist} mono />)}</>;

// ---- the ink web: a fixed field of clustered nodes over a box; any region draws just the nodes inside it ----
type Web = {x: Float32Array; y: Float32Array; c: Uint8Array; cl: Int16Array; nb: Int32Array; cx: number[]; cy: number[]};
const makeWeb = (x0: number, y0: number, w: number, h: number, seed: number, density = 1): Web => {
  const r = rng(seed), nC = Math.max(4, Math.round((w * h) / 9000 * density)), X: number[] = [], Y: number[] = [], Cc: number[] = [], cl: number[] = [], cx: number[] = [], cy: number[] = [];
  for (let k = 0; k < nC; k++) {
    const ox = x0 + r() * w, oy = y0 + r() * h, R = 26 + r() * 30, dom = 1 + Math.floor(r() * (INKS.length - 1)); cx.push(ox); cy.push(oy);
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
  return {x: Float32Array.from(X), y: Float32Array.from(Y), c: Uint8Array.from(Cc), cl: Int16Array.from(cl), nb, cx, cy};
};
// draw the web at time s (seconds): clusters hold then snap to a new offset, nodes drift and twitch, links grow and retract per
// epoch, and one relay path per epoch is handed cluster to cluster. The caller clips to the region it wants filled.
const drawWeb = (ctx: CanvasRenderingContext2D, web: Web, inside: (x: number, y: number) => boolean, s: number, relaySeed = 1, relay = true) => {
  const {x, y, c, cl, nb} = web, n = x.length, ok = new Uint8Array(n), X = new Float32Array(n), Y = new Float32Array(n);
  const ep = Math.floor(s / 0.6), te = s - ep * 0.6, k = snap(te / 0.17);
  const off = (q: number, e: number) => (hash(q, e) - 0.5) * 16;                       // a cluster's held offset in epoch e
  for (let i = 0; i < n; i++) {
    ok[i] = inside(x[i], y[i]) ? 1 : 0; if (!ok[i]) continue;
    const q = cl[i], ph = (i * 0.618) % 1 * 6.283;
    let dx = Math.sin(s * 0.9 + ph) * 1.8, dy = Math.cos(s * 0.75 + ph * 1.3) * 1.8;       // slow drift
    if (q >= 0) { const qa = q * 7 + 1, qb = q * 7 + 2; dx += off(qa, ep - 1) + (off(qa, ep) - off(qa, ep - 1)) * k; dy += off(qb, ep - 1) + (off(qb, ep) - off(qb, ep - 1)) * k; }
    if (hash(i, ep) < 0.05) { const j = (hash(i, ep + 99) - 0.5) * 8 * k; dx += j; dy -= j; }   // single nodes twitch
    X[i] = x[i] + dx; Y[i] = y[i] + dy;
  }
  ctx.lineWidth = 0.7;
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; for (let m = 0; m < 2; m++) { const j = nb[i * 2 + m]; if (j < 0 || !ok[j]) continue;
    const ed = i * 2 + m, now = hash(ed, ep) < 0.72, was = hash(ed, ep - 1) < 0.72;
    const f = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (f <= 0) continue;
    ctx.globalAlpha = c[i] === 0 ? 0.14 : 0.45; ctx.strokeStyle = INKS[c[i]]; ctx.beginPath(); ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] + (X[j] - X[i]) * f, Y[i] + (Y[j] - Y[i]) * f); ctx.stroke(); } }
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; ctx.globalAlpha = c[i] === 0 ? 0.5 : 1; ctx.fillStyle = INKS[c[i]];
    const w = c[i] === 0 ? 1.6 : 2.2 + ((i * 7) % 5) * 0.5; ctx.fillRect(X[i] - w / 2, Y[i] - w / 2, w, w); }
  ctx.globalAlpha = 1;
  if (!relay) return;
  // the relay: a new bold path every 0.8 s through 3-5 clusters, drawn hop by hop (0.09 s a hop), then held
  const cs = web.cx.map((cx, q) => [cx, web.cy[q], q]).filter(([a, b]) => inside(a, b));
  if (cs.length < 3) return;
  const re = Math.floor(s / 0.8), rt = s - re * 0.8;
  const pick = [cs[Math.floor(hash(relaySeed * 13, re) * cs.length)]], hops = 3 + Math.floor(hash(relaySeed * 17, re) * 3);
  while (pick.length < hops) { const [px, py] = pick[pick.length - 1]; let best = null as number[] | null, bd = 1e9;
    for (const q of cs) { if (pick.includes(q)) continue; const d = Math.hypot(q[0] - px, q[1] - py) * (0.6 + hash(q[2] * 5 + pick.length, re)); if (d < bd) { bd = d; best = q; } }
    if (!best) break; pick.push(best); }
  const shown = Math.min(pick.length - 1, Math.floor(rt / 0.09));
  ctx.strokeStyle = INKS[1 + Math.floor(hash(relaySeed, re) * (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.5;
  ctx.beginPath(); for (let h = 0; h <= shown; h++) { const [a, b] = pick[h]; if (h) ctx.lineTo(a, b); else ctx.moveTo(a, b); } ctx.stroke();
  for (let h = 0; h <= shown; h++) { const [a, b] = pick[h]; ctx.fillRect(a - 4, b - 4, 8, 8); }
};
// ember (human work): a warm field with a hot rim, as in the Part One charts
const drawEmber = (ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number) => {
  if (w <= 0 || h <= 0) return;
  const g = ctx.createLinearGradient(x0, y0, x0, y0 + h); g.addColorStop(0, EMBER[3]); g.addColorStop(Math.min(0.5, 24 / h), EMBER[2]); g.addColorStop(0.6, EMBER[1]); g.addColorStop(1, EMBER[0]);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = EMBER[4]; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
};
const clipRects = (ctx: CanvasRenderingContext2D, rs: [number, number, number, number][]) => { ctx.beginPath(); for (const [a, b, w, h] of rs) ctx.rect(a, b, w, h); ctx.clip(); };
const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, frame: number) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H); ctx.save(); draw(ctx); ctx.restore(); }, [frame]); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

// ---- A11 (L7 16.54 s -> end, + 2 s held): METR task length on a linear axis.
// The measured points arrive one by one ("a few years ago … a few minutes" 0.3-2.2 s; "now it means hours" 3.1-3.9 s), the axis
// zooming out minutes -> hours on "hours" (3.9 s). Then a trend FITTED to the 2024-26 frontier points draws itself (solid over the
// fitted window, dashed beyond the last measurement), passing the "Dec 2026 · today" marker, and the axis zooms out to days on
// "days" (6.6 s). The days payoff holds ~2.5 s after the line ends.
const yr = (d: string) => { const [a, m, dd] = d.split('-').map(Number); return a + (m - 1) / 12 + (dd - 1) / 365; };
// 95% CIs from data/metr_time_horizon_p50_v1_1.csv (p50 minutes, frontier rows)
const CI: Record<string, [number, number]> = {gpt2: [0.01, 0.142], davinci_002: [0.093, 0.221], gpt_3_5_turbo_instruct: [0.255, 1.116], gpt_4: [1.933, 7.995], gpt_4_1106_inspect: [1.867, 8.443],
  gpt_4o_inspect: [4.001, 12.906], claude_3_5_sonnet_20240620_inspect: [5.49, 22.384], o1_preview: [11.716, 33.38], claude_3_5_sonnet_20241022_inspect: [10.144, 40.82], o1_inspect: [21.165, 64.952],
  claude_3_7_sonnet_inspect: [33.006, 104.226], o3_inspect: [74.615, 190.944], gpt_5_2025_08_07_inspect: [112.641, 405.552], gemini_3_pro: [139.565, 379.235], claude_opus_4_5_inspect: [161.718, 623.705],
  gpt_5_2: [198.067, 815.177], claude_opus_4_6_inspect: [316.686, 3633.786], claude_mythos_preview_early_inspect: [508.877, 3304.261]};
const PTS = (metr as [string, string, number][]).map(([n, d, v]) => ({n, x: yr(d), v, lo: CI[n]?.[0] ?? v, hi: CI[n]?.[1] ?? v}));
const LAST = PTS[PTS.length - 1];
const FIT = (() => {                                                                   // least squares on log2(minutes), 2024 on
  const P = PTS.filter((p) => p.x >= 2024), n = P.length, mx = P.reduce((a, p) => a + p.x, 0) / n, my = P.reduce((a, p) => a + Math.log2(p.v), 0) / n;
  const b = P.reduce((a, p) => a + (p.x - mx) * (Math.log2(p.v) - my), 0) / P.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  return {mx, my, b};
})();
const fit = (x: number) => Math.pow(2, FIT.my + FIT.b * (x - FIT.mx));
const DOUBLING_MO = 12 / FIT.b;                                                          // ≈ 3.4 months
const TODAY = 2026 + 11 / 12 + 9 / 365, X0 = 2019, X1 = 2027.45, X_END = 2027.25;
const ARRIVE = [0.35, 0.75, 1.2, 1.95, 2.3, 2.48, 2.64, 2.78, 2.9, 3.02, 3.9, 4.04, 4.18, 4.3, 4.42, 4.54, 4.67, 4.82];
const fmt = (m: number) => (m < 90 ? `${Math.round(m)} minutes` : m < 60 * 36 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`);
export const A11_SECONDS = 9.6;
export const ChartMetr: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS, P = {l: 230, r: W - 170, t: 250, b: 880};
  const k1 = snap((s - 3.25) / 0.6), k2 = snap((s - 6.35) / 0.65);
  const yMax = k2 > 0 ? 1200 + (11520 - 1200) * k2 : 45 + (1200 - 45) * k1;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, yMax * 1.4) / yMax) * (P.b - P.t);
  const f1 = c01((s - 5.0) / 0.9), f2 = c01((s - 5.95) / 1.05);
  const fitHead = 2024 + (LAST.x - 2024) * (1 - Math.pow(1 - f1, 2)), dashHead = LAST.x + (X_END - LAST.x) * f2;
  const path = (a: number, b: number, n = 120) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(fit(x)).toFixed(1)}`; }).join('');
  const stage = k2 > 0.5 ? 2 : k1 > 0.5 ? 1 : 0;
  const ticks: [number, string][] = stage === 0 ? [[15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes']] : stage === 1 ? [[60, '1 hour'], [480, '8 hours'], [960, '16 hours']] : [[1440, '1 day'], [4320, '3 days'], [10080, '1 week']];
  const tickA = stage === 0 ? 1 : stage === 1 ? c01((k1 - 0.5) / 0.5) : c01((k2 - 0.5) / 0.5);
  const gpt4 = PTS[3], showTodayA = c01((dashHead - TODAY) / 0.05);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><clipPath id="plot"><rect x={P.l - 10} y={P.t - 30} width={P.r - P.l + 60} height={P.b - P.t + 30} /></clipPath></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    <line x1={P.l} x2={P.l} y1={P.t - 20} y2={P.b} stroke={K.line} strokeWidth={1} />
    {ticks.map(([v, t]) => yp(v) > P.t - 10 && <g key={t} opacity={tickA}><line x1={P.l - 12} x2={P.l} y1={yp(v)} y2={yp(v)} stroke={K.mist} /><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={K.line} strokeOpacity={0.35} strokeDasharray="2 6" /><Tag x={P.l - 20} y={yp(v) + 7} t={t} size={20} c={K.mist} mono anchor="end" /></g>)}
    {[2019, 2021, 2023, 2025, 2027].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    {showTodayA > 0 && <g opacity={showTodayA}>                                          {/* today: nothing to the right is measured */}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 20} y2={P.b} stroke={K.mist} strokeWidth={1} />
      <Tag x={xp(TODAY) - 10} y={P.t - 2} t="Dec 2026 · today" size={20} c={K.mist} mono anchor="end" /></g>}
    <g clipPath="url(#plot)">
      {PTS.map((p, i) => { const a = c01((s - ARRIVE[i]) / 0.12); if (a <= 0) return null; const y = yp(p.v) + (1 - snap(a)) * -30;
        return <g key={p.n} opacity={a}>
          <line x1={xp(p.x)} x2={xp(p.x)} y1={yp(p.lo)} y2={yp(p.hi)} stroke={K.white} strokeOpacity={0.35} strokeWidth={1.5} />
          <rect x={xp(p.x) - 5} y={y - 5} width={10} height={10} fill={K.white} /></g>; })}
      {f1 > 0 && <path d={path(2024, fitHead)} fill="none" stroke={INKS[1]} strokeWidth={3} />}
      {f2 > 0 && <path d={path(LAST.x, dashHead, 80)} fill="none" stroke={INKS[1]} strokeWidth={3} strokeDasharray="12 8" />}
      {f2 > 0 && f2 < 1 && <rect x={xp(dashHead) - 6} y={yp(fit(dashHead)) - 6} width={12} height={12} fill={INKS[1]} />}
    </g>
    {s > 1.95 && stage === 0 && <Tag x={xp(gpt4.x) + 18} y={yp(gpt4.v) - 16} t="4 minutes · GPT-4, 2023" size={26} />}
    {s > 4.85 && stage === 1 && <Tag x={xp(LAST.x) - 18} y={yp(LAST.v) + 8} t={`${fmt(LAST.v)} · Apr 2026, last measured`} size={26} anchor="end" />}
    {f1 > 0.75 && stage === 1 && <Tag x={xp(2025.0)} y={yp(fit(2025.0)) - 60} t={`fitted to 2024–26: doubles every ${DOUBLING_MO.toFixed(1)} months`} size={22} c={INKS[1]} mono anchor="end" />}
    {stage === 2 && <Tag x={xp(LAST.x) - 18} y={yp(LAST.v) - 14} t={`${fmt(LAST.v)} · Apr 2026`} size={22} c={K.mist} anchor="end" />}
    {s > 7.0 && <Tag x={xp(TODAY) - 22} y={yp(fit(X_END)) + 8} t={`about ${fmt(fit(X_END))} by spring 2027, if the trend holds`} size={30} anchor="end" />}
    <Caption lines={['METR Time Horizon 1.1 · frontier models, 50% task success, bars = 95% CI · linear axis',
      `trend fitted to the 2024–26 frontier models (doubling ≈${DOUBLING_MO.toFixed(1)} months); dashed = extrapolation beyond the last measurement`]} />
  </Svg><Title t="How long a task AI can finish on its own" sub="timed by how long the same task takes a skilled person" /></AbsoluteFill>;
};

// ---- A13 (L9 14.24 s ->): Anthropic's R&D staff time, Feb vs Aug 2026, on a 0-100% axis labelled as a SHARE of R&D staff time
// (the only denominator Anthropic published). Ink top = time on tasks Claude leads (people supervising); ember base = tasks people
// lead or share. Shares sum to 100% in each month, so a separate headcount readout beside them ("the team also grew", ≈3,800 ->
// ≈5,300, company-wide) keeps the chart from implying people did less: the same shares sit on a bigger team. Feb grows from
// frame 0; Aug's people part on "Claude, now leads" (1.5 s), its ink part lands on "quarter" (2.9 s); the headcount readout builds
// on "its research work" (3.6-4.4 s) and holds to the end; Feb's "under 1%" on "almost none" (5.1 s).
const PCT_PX = 5.6, BASE = 880, BW = 230, TOP = BASE - 100 * PCT_PX;
const BARS = [{x: 470, claude: 0.008, date: 'Feb 2026', tE: [-0.15, 0.85], tI: [0.75, 1.0]}, {x: 900, claude: 0.26, date: 'Aug 2026', tE: [1.5, 2.25], tI: [2.2, 2.95]}];
const HC_PX = 0.04, HC_BW = 92, HC_X = [1500, 1660], HC_T = [3.55, 4.4];
const HEAD = [{n: 3800, date: 'early 2026'}, {n: 5300, date: 'Sep 2026'}];
export const ChartShare: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const web = useMemo(() => makeWeb(450, TOP - 10, 700, 26 * PCT_PX + 20, 77, 3.2), []);
  const geo = BARS.map((b) => { const gE = snap((s - b.tE[0]) / (b.tE[1] - b.tE[0])), gI = snap((s - b.tI[0]) / (b.tI[1] - b.tI[0]));
    const hE = 100 * (1 - b.claude) * PCT_PX * gE, hI = Math.max(gI > 0 ? 2.5 : 0, 100 * b.claude * PCT_PX * gI);
    return {...b, gE, gI, hE, hI, yE: BASE - hE, yI: BASE - hE - hI}; });
  const hc = HEAD.map((h, i) => { const g = snap((s - HC_T[0] - i * 0.35) / (HC_T[1] - HC_T[0] - 0.35)); return {...h, x: HC_X[i], g, hh: h.n * HC_PX * g}; });
  const canvas = useCanvas((ctx) => {
    for (const g of geo) drawEmber(ctx, g.x, g.yE, BW, g.hE);
    for (const h of hc) drawEmber(ctx, h.x, BASE - h.hh, HC_BW, h.hh);
    const ink = geo.filter((g) => g.hI > 0).map((g) => [g.x, g.yI, BW, g.hI] as [number, number, number, number]);
    if (!ink.length) return;
    ctx.save(); clipRects(ctx, ink); ctx.fillStyle = '#000'; ink.forEach(([a, b, w, h]) => ctx.fillRect(a, b, w, h));
    drawWeb(ctx, web, (x, y) => ink.some(([a, b, w, h]) => x >= a - 6 && x <= a + w + 6 && y >= b - 6 && y <= b + h + 6), s, 5); ctx.restore();
  }, frame);
  const [F, A] = geo, aug = A;
  const lab = (t0: number) => c01((s - t0) / 0.25);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <line x1={360} x2={1200} y1={BASE} y2={BASE} stroke={K.line} strokeWidth={1.5} />
    {[25, 50, 75, 100].map((v) => <g key={v}><line x1={360} x2={1200} y1={BASE - v * PCT_PX} y2={BASE - v * PCT_PX} stroke={K.line} strokeOpacity={0.35} strokeDasharray="2 6" />
      <Tag x={345} y={BASE - v * PCT_PX + 7} t={`${v}%`} size={20} c={K.mist} mono anchor="end" /></g>)}
    <Tag x={345} y={BASE + 7} t="0" size={20} c={K.mist} mono anchor="end" />
    <g transform={`translate(262 ${(BASE + TOP) / 2}) rotate(-90)`}><Tag x={0} y={0} t="share of Anthropic's R&D staff time" size={20} c={K.mist} mono anchor="middle" /></g>
    {geo.map((g) => g.hI > 0 && <rect key={g.date} x={g.x} y={g.yI} width={BW} height={g.hI} fill="none" stroke={K.white} strokeOpacity={0.5} strokeWidth={1} />)}
    {geo.map((g, i) => <g key={g.date} opacity={lab(i ? 2.25 : 0.85)}><Tag x={g.x + BW / 2} y={BASE + 42} t={g.date} size={24} c={K.mist} mono anchor="middle" /></g>)}
    <g opacity={lab(2.95)}><line x1={aug.x + BW + 8} x2={aug.x + BW + 28} y1={aug.yI + aug.hI / 2} y2={aug.yI + aug.hI / 2} stroke={K.white} strokeOpacity={0.6} />
      <Tag x={aug.x + BW + 36} y={aug.yI + aug.hI / 2 - 4} t="26%: Claude leads" size={28} />
      <Tag x={aug.x + BW + 36} y={aug.yI + aug.hI / 2 + 26} t="people supervising" size={20} c={K.mist} mono /></g>
    <g opacity={lab(3.4)}><Tag x={aug.x + BW + 36} y={aug.yE + aug.hE / 2 + 8} t="74%: people lead" size={28} />
      <Tag x={aug.x + BW + 36} y={aug.yE + aug.hE / 2 + 38} t="or share with Claude" size={20} c={K.mist} mono /></g>
    <g opacity={lab(5.05)}><polyline points={`${F.x + BW / 2},${F.yI - 6} ${F.x + BW / 2},${F.yI - 30}`} fill="none" stroke={K.white} strokeOpacity={0.6} />
      <Tag x={F.x + BW / 2} y={F.yI - 40} t="under 1%: Claude leads" size={28} anchor="middle" /></g>
    <g opacity={lab(HC_T[0])}><Tag x={HC_X[0] - 10} y={BASE - 5300 * HC_PX - 92} t="the team also grew" size={28} />
      <Tag x={HC_X[0] - 10} y={BASE - 5300 * HC_PX - 64} t="Anthropic staff, company-wide" size={20} c={K.mist} mono />
      <line x1={HC_X[0] - 20} x2={HC_X[1] + HC_BW + 20} y1={BASE} y2={BASE} stroke={K.line} strokeWidth={1.5} /></g>
    {hc.map((h, i) => <g key={h.date} opacity={lab(HC_T[0] + i * 0.35 + 0.3)}>
      <Tag x={h.x + HC_BW / 2} y={BASE - h.n * HC_PX - 14} t={`≈${h.n.toLocaleString('en-US')}`} size={26} anchor="middle" />
      <Tag x={h.x + HC_BW / 2} y={BASE + 42} t={h.date} size={20} c={K.mist} mono anchor="middle" /></g>)}
    <Caption lines={['Anthropic, Measurements for understanding the pace of AI development, Aug 2026 · share of R&D staff time on tasks Claude leads',
      'staff: company-wide, ≈3,800 early 2026 (Revelio Labs estimate), ≈5,300 Sep 2026 (S-1) · shares are estimates of time, not research output']} />
  </Svg><Title t="Work led by Claude, inside Anthropic" sub="share of R&D staff time · human work in ember, machine work in ink" /></AbsoluteFill>;
};

// ---- A15 (L11 6.94 s ->): one person's working week (ember, on screen from the first frame) -> ten times faster (ten ink weeks
// build one by one from 4.3 s) -> never stops (thirty more build from 6.35 s, landing on "forty", 8.3 s) -> the line (8.4 s)
const CELL = 78, GAP = 14, COLS = 10, OX = (W - COLS * (CELL + GAP) + GAP) / 2, OY = 420;
const T10 = 4.3, T40 = 6.35, T40E = 8.3;
export const ChartWeeks: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const web = useMemo(() => makeWeb(OX, OY, COLS * (CELL + GAP), 4 * (CELL + GAP), 91, 1.7), []);
  const show = s < T10 ? 0 : s < T40 ? Math.min(10, Math.floor((s - T10) / 0.075) + 1) : Math.min(40, 10 + Math.floor(((s - T40) / (T40E - T40)) * 30) + 1);
  const mv = snap((s - 3.5) / 0.7);                                                    // the person's week moves to its corner before the ten
  const big = {x: W / 2 - CELL * 1.2, y: 360, w: CELL * 2.4}, small = {x: OX, y: OY - CELL - 60, w: CELL};
  const one = {x: big.x + (small.x - big.x) * mv, y: big.y + (small.y - big.y) * mv, w: big.w + (small.w - big.w) * mv};
  const cells = [...Array(show).keys()].map((i) => [OX + (i % COLS) * (CELL + GAP), OY + Math.floor(i / COLS) * (CELL + GAP), CELL, CELL] as [number, number, number, number]);
  const canvas = useCanvas((ctx) => {
    drawEmber(ctx, one.x, one.y, one.w, one.w);
    if (!cells.length) return;
    // the newest square snaps in from a point
    const age = s - (show <= 10 ? T10 + (show - 1) * 0.075 : T40 + ((show - 11) / 30) * (T40E - T40));
    const g = snap(age / 0.12), sh = cells.map((c, i) => (i === cells.length - 1 ? [c[0] + (CELL * (1 - g)) / 2, c[1] + (CELL * (1 - g)) / 2, CELL * g, CELL * g] : c) as [number, number, number, number]);
    ctx.save(); clipRects(ctx, sh);
    drawWeb(ctx, web, (x, y) => { const c = Math.floor((x - OX) / (CELL + GAP)), r = Math.floor((y - OY) / (CELL + GAP)), i = r * COLS + c; return c >= 0 && c < COLS && r >= 0 && i < show; }, s, 7, show >= 10);
    ctx.restore();
  }, frame);
  const line = s < T10 - 0.1 ? "one person's working week: 40 hours" : s < T40 ? 'ten times faster: ten weeks of work' : s < T40E + 0.1 ? 'and it never stops' : 'about forty working weeks, every week';
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    {mv > 0.9 && <Tag x={OX + CELL + 20} y={OY - CELL - 60 + CELL / 2 + 9} t="one person, one week" size={24} c={K.mist} mono />}
    {cells.map((c, i) => <rect key={i} x={c[0]} y={c[1]} width={CELL} height={CELL} fill="none" stroke="rgba(244,244,240,0.22)" strokeWidth={1} />)}
    {show > 0 && <Tag x={OX + COLS * (CELL + GAP) - GAP} y={OY - 24} t={`${show} ${show === 1 ? 'week' : 'weeks'}`} size={28} anchor="end" mono />}
    <Tag x={W / 2} y={OY + 4 * (CELL + GAP) + 80} t={line} size={34} anchor="middle" />
    <Caption lines={['assumption: 10× a skilled person\'s speed, working 168 hours a week · 10 × 168 ÷ 40 ≈ 42 working weeks']} />
  </Svg><Title t="One AI researcher, one week" sub="human work in ember, machine work in ink · one square = one working week" /></AbsoluteFill>;
};
