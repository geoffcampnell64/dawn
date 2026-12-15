// Section A charts under the colour rule: machine work = the A2b ink webs (the minds' seven stark inks, hairline links in node
// colour, a bold relay path, no glow); human work = ember. A11 METR (machine), A13 staff time inside Anthropic (mixed), A15
// working weeks (mixed). Each is word-timed from vo/P1/words.json (frame 0 = the moment the shot starts in the edit).
// Every ink web is alive on every frame (MINDS rules): nodes drift and jitter, links form and break each epoch, and a bold
// relay path snaps along hop by hop, even while no value is changing.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import metr from '../data/metr.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';
import {SRC_SCALING_AGENTS} from '../credits';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const c01 = (t: number) => Math.max(0, Math.min(1, t));
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const EMBER = ['#3a0f08', '#6d241c', '#ae2e1f', '#de531e', '#e46c26'];
// G9 (Review 6): source lines sit under the chart title (third line of the title block), never in the subtitle band
// visual tells E1 (14 Dec): read once, then recede to 45 % (charts) 3.5-4.5 s after the lines FIRST appear (`since`, default the
// shot's clock); `hold` opts out
// v8 credits (option B, 15 Dec): kept in place, the faint type of lib/Credit (60 %, receding to 45 %)
const Caption: React.FC<{lines: string[]; hold?: boolean; since?: number}> = ({lines, hold = false, since}) => {
  const f = useCurrentFrame(), k = SOURCE_TYPE.opacity * (hold ? 1 : SOURCE_RECEDE(since ?? f / FPS));
  return <g opacity={k}>{lines.map((t, i) => <Tag key={i} x={110} y={194 + i * 22} t={t} size={16} c={K.mist} mono />)}</g>;
};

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
// Optional (A11): place(i) puts node i somewhere else (null = hidden), centre(q) does the same for a cluster's relay stop, size
// scales the node squares (never under 1.4 px) and drift scales the motion. With no options the web draws as before.
type WebOpts = {place?: (i: number) => [number, number] | null; centre?: (q: number) => [number, number] | null; size?: number; drift?: number};
const drawWeb = (ctx: CanvasRenderingContext2D, web: Web, inside: (x: number, y: number) => boolean, s: number, relaySeed = 1, relay = true, o: WebOpts = {}) => {
  const {x, y, c, cl, nb} = web, n = x.length, ok = new Uint8Array(n), X = new Float32Array(n), Y = new Float32Array(n), dr = o.drift ?? 1;
  const ep = Math.floor(s / 0.6), te = s - ep * 0.6, k = snap(te / 0.17);
  const off = (q: number, e: number) => (hash(q, e) - 0.5) * 16;                       // a cluster's held offset in epoch e
  for (let i = 0; i < n; i++) {
    let bx = x[i], by = y[i];
    if (o.place) { const p = o.place(i); if (!p) continue; bx = p[0]; by = p[1]; }
    ok[i] = inside(bx, by) ? 1 : 0; if (!ok[i]) continue;
    const q = cl[i], ph = (i * 0.618) % 1 * 6.283;
    let dx = Math.sin(s * 0.9 + ph) * 1.8, dy = Math.cos(s * 0.75 + ph * 1.3) * 1.8;       // slow drift
    if (q >= 0) { const qa = q * 7 + 1, qb = q * 7 + 2; dx += off(qa, ep - 1) + (off(qa, ep) - off(qa, ep - 1)) * k; dy += off(qb, ep - 1) + (off(qb, ep) - off(qb, ep - 1)) * k; }
    if (hash(i, ep) < 0.05) { const j = (hash(i, ep + 99) - 0.5) * 8 * k; dx += j; dy -= j; }   // single nodes twitch
    X[i] = bx + dx * dr; Y[i] = by + dy * dr;
  }
  ctx.lineWidth = 0.7;
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; for (let m = 0; m < 2; m++) { const j = nb[i * 2 + m]; if (j < 0 || !ok[j]) continue;
    const ed = i * 2 + m, now = hash(ed, ep) < 0.72, was = hash(ed, ep - 1) < 0.72;
    const f = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (f <= 0) continue;
    ctx.globalAlpha = c[i] === 0 ? 0.14 : 0.45; ctx.strokeStyle = INKS[c[i]]; ctx.beginPath(); ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] + (X[j] - X[i]) * f, Y[i] + (Y[j] - Y[i]) * f); ctx.stroke(); } }
  for (let i = 0; i < n; i++) { if (!ok[i]) continue; ctx.globalAlpha = c[i] === 0 ? 0.5 : 1; ctx.fillStyle = INKS[c[i]];
    const w0 = c[i] === 0 ? 1.6 : 2.2 + ((i * 7) % 5) * 0.5, w = o.size === undefined ? w0 : Math.max(1.4, w0 * o.size); ctx.fillRect(X[i] - w / 2, Y[i] - w / 2, w, w); }
  ctx.globalAlpha = 1;
  if (!relay) return;
  // the relay: a new bold path every 0.8 s through 3-5 clusters, drawn hop by hop (0.09 s a hop), then held
  const cs = web.cx.map((cx, q) => { const p = o.centre ? o.centre(q) : [cx, web.cy[q]] as [number, number]; return p ? [p[0], p[1], q] : null; })
    .filter((p): p is number[] => !!p && inside(p[0], p[1]));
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
// the task log (film audit 11 Dec, docs/audit_reuse_network.md: the ink web stays only in A11 and A17): machine work as lanes of
// finished task strips in the minds' inks, each lane sliding right to left at its own pace (alive on every frame, no links, no nodes).
// x0..x1, y0..y1: the area to fill (the caller clips); clock: seconds (or a pace integral, so the log speeds up with the work).
const drawLog = (ctx: CanvasRenderingContext2D, x0: number, x1: number, y0: number, y1: number, clock: number, seed = 1, rowH = 6, gap = 3, slot = 60) => {
  for (let r = 0, y = y1 - rowH; y > y0 - rowH - gap; r++, y -= rowH + gap) {
    const off = clock * (18 + hash(r, seed) * 30) + hash(r, seed + 1) * slot * 7;
    for (let k = Math.floor((x0 + off) / slot) - 1; k * slot - off < x1 + slot; k++) {
      const len = slot * (0.25 + 0.68 * hash(k, r * 31 + seed)), x = k * slot + 3 - off;
      if (x + len < x0 || x > x1) continue;
      ctx.globalAlpha = 0.55 + 0.4 * hash(k + 7, r * 13 + seed); ctx.fillStyle = INKS[1 + Math.floor(hash(k, r * 17 + seed + 3) * (INKS.length - 1))];
      ctx.fillRect(x, y, len, rowH);
    }
  }
  ctx.globalAlpha = 1;
};
const clipRects = (ctx: CanvasRenderingContext2D, rs: [number, number, number, number][]) => { ctx.beginPath(); for (const [a, b, w, h] of rs) ctx.rect(a, b, w, h); ctx.clip(); };
const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, frame: number) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H); ctx.save(); draw(ctx); ctx.restore(); }, [frame]); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

// ---- A11 (L7 16.20 s -> end, + 2 s held; VO 10 Dec RSI re-take): METR task length on a linear axis.
// The measured points arrive one by one ("a few years ago … a few minutes" 0.2-2.3 s; "now it means more than two working days"
// 3.1-5.1 s), the axis zooming out minutes -> hours -> working days, and the readout counts up with them, stopping at the LAST
// MEASUREMENT (Apr 2026, 17.4 h) and landing on "more than two working days" on "days," (5.12 s). Then METR's own trend (doubling
// every 128.7 days ≈ 4 months, fitted from 2023; METR excludes points above 16 h, so the fit is anchored on the 2023-25 points) draws
// itself (solid over the measured years, dashed beyond the last measurement), passing "Dec 2026 · today", and the axis zooms out
// on "it soon means weeks" (6.7-7.9 s). The payoff (weeks, mid-2027, if the trend holds) holds ~2.4 s. Nothing on screen says "a week".
const yr = (d: string) => { const [a, m, dd] = d.split('-').map(Number); return a + (m - 1) / 12 + (dd - 1) / 365; };
// 95% CIs from data/metr_time_horizon_p50_v1_1.csv (p50 minutes, frontier rows)
const CI: Record<string, [number, number]> = {gpt2: [0.01, 0.142], davinci_002: [0.093, 0.221], gpt_3_5_turbo_instruct: [0.255, 1.116], gpt_4: [1.933, 7.995], gpt_4_1106_inspect: [1.867, 8.443],
  gpt_4o_inspect: [4.001, 12.906], claude_3_5_sonnet_20240620_inspect: [5.49, 22.384], o1_preview: [11.716, 33.38], claude_3_5_sonnet_20241022_inspect: [10.144, 40.82], o1_inspect: [21.165, 64.952],
  claude_3_7_sonnet_inspect: [33.006, 104.226], o3_inspect: [74.615, 190.944], gpt_5_2025_08_07_inspect: [112.641, 405.552], gemini_3_pro: [139.565, 379.235], claude_opus_4_5_inspect: [161.718, 623.705],
  gpt_5_2: [198.067, 815.177], claude_opus_4_6_inspect: [316.686, 3633.786], claude_mythos_preview_early_inspect: [508.877, 3304.261]};
const PTS = (metr as [string, string, number][]).map(([n, d, v]) => ({n, x: yr(d), v, lo: CI[n]?.[0] ?? v, hi: CI[n]?.[1] ?? v}));
const LAST = PTS[PTS.length - 1];
// METR's published trend (metr.org benchmark_results_1_1.yaml: doubling_time_in_days, from_2023_on = 128.744, CI 104-158; METR's
// fit leaves out points above 16 h): slope fixed to METR's, level = least squares on log2(minutes) over the 2023+ points <= 16 h
const METR_DOUBLING_DAYS = 128.744;
const FIT = (() => {
  const b = 365.25 / METR_DOUBLING_DAYS, P = PTS.filter((p) => p.x >= 2023 && p.v <= 960), mx = 2025;
  return {mx, my: P.reduce((a, p) => a + Math.log2(p.v) - b * (p.x - mx), 0) / P.length, b};
})();
const fit = (x: number) => Math.pow(2, FIT.my + FIT.b * (x - FIT.mx));
const FIT_X0 = PTS.find((p) => p.x >= 2023)!.x;
// Review 6 / viz audit §4 row 6: the dashed extrapolation starts AT the last measured point (no gap, no drop) and keeps METR's
// doubling time; around it a band from METR's 95% CI on that doubling time (104-158 days), widening with distance.
const ext = (x: number, days = METR_DOUBLING_DAYS) => LAST.v * Math.pow(2, ((x - LAST.x) * 365.25) / days);
const EXT_CI: [number, number] = [158, 104];                                         // GPT-4, Mar 2023
const TODAY = 2026 + 11 / 12 + 9 / 365, X0 = 2019, X1 = 2027.7, X_END = 2027.5;
const WD = 480;                                                                          // a working day = 8 hours (minutes)
const fmt = (m: number) => (m < 90 ? `${Math.round(m)} minutes` : `${Math.round(m / 60)} hours`);
// A11 v04 (docs/design_metr.md, "the living reach"): the area under the MEASURED frontier is "task lengths within reach" (a range,
// not a sum), filled with the live ink web locked to the data: six generations of the web, each built for a y scale Z_k = 45·3^k
// minutes, ride the axis (clusters keep their data position and shrink with the zoom; the generation nearest the current scale
// pops in cluster by cluster in 4-frame snaps, the outgoing one thins out). Under the dashed extrapolation: unlinked dots only.
// Only the data moves the camera: each arriving point pushes yMax to v/0.86 (eased in log over 0.35 s); from 5.95 s the dashed head
// (linear in time, Apr 2026 -> Apr 2027) pulls it, held at 86% height. The gridline ladder rides in data space, so nothing swaps.
// new L7 words, shot time (L7 - 16.20): few 0.12 · years 0.40 · ago 0.64 · meant 1.12 · tasks 1.44 · minutes 2.32 · now 3.08 · means 3.64 ·
// more 3.88 · two 4.28 · working 4.52 · days 5.12 · and 5.76 · curve 6.20 · it 6.76 · soon 7.04 · means 7.28 · weeks 7.48 (ends 8.28)
const A11_ARR = [0.20, 0.45, 0.70, 1.45, 1.65, 2.50, 2.65, 2.80, 2.95, 3.10, 3.40, 3.58, 3.76, 3.94, 4.12, 4.30, 4.48, 4.66];
const M_LAND = 5.12, T_LAST = 4.80, T_FIT = 5.70;                                        // readout lands on "days,"; last-measured label; trend draws
const MP = {l: 230, r: W - 170, t: 250, b: 830}, MH = MP.b - MP.t, TOPV = 1 + 24 / MH;     // plot box; data shows up to 24 px above P.t
const mxp = (x: number) => MP.l + ((x - X0) / (X1 - X0)) * (MP.r - MP.l), myr = (px: number) => X0 + ((px - MP.l) / (MP.r - MP.l)) * (X1 - X0);
const sstep = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const STEPS = (() => { let top = Math.log(45); return PTS.map((p, i) => { const L = Math.log(Math.max(45, p.v / 0.86)), d = Math.max(0, L - top); top = Math.max(top, L); return {t: A11_ARR[i], d}; }); })();
const D0 = 6.70, D1 = 7.90;
const ramp = (u: number) => { const e = 0.08; u = c01(u); return u < e ? (u * u) / (2 * e) / (1 - e) : u > 1 - e ? 1 - ((1 - u) ** 2) / (2 * e) / (1 - e) : (u - e / 2) / (1 - e); };
const dashHeadAt = (s: number) => LAST.x + (X_END - LAST.x) * ramp((s - D0) / (D1 - D0));
const yMaxAt = (s: number) => {
  let L = Math.log(45); for (const e of STEPS) L += e.d * sstep((s - e.t) / 0.35);
  return Math.exp(s < D0 ? L : Math.max(L, Math.log(ext(dashHeadAt(s)) / 0.86)));
};
const GZ = [0, 1, 2, 3, 4, 5].map((k) => 45 * Math.pow(3, k));
const genW = (z: number, k: number) => (k === 0 && z <= GZ[0]) || (k === GZ.length - 1 && z >= GZ[k]) ? 1 : Math.max(0, 1 - Math.abs(Math.log(z / GZ[k]) / Math.log(3)));
type Gen = {web: Web; k: number; Z: number; ox: Float32Array; oy: Float32Array; bx: Float32Array; bv: Float32Array; cxr: number[]; cv: number[]};
const buildGens = (): Gen[] => GZ.map((Z, k) => {
  const web = makeWeb(MP.l, MP.t - 0.15 * MH, MP.r - MP.l, 1.15 * MH, 41 + k, 3.2), n = web.x.length;
  const ox = new Float32Array(n), oy = new Float32Array(n), bx = new Float32Array(n), bv = new Float32Array(n);
  for (let i = 0; i < n; i++) { const q = web.cl[i]; if (q >= 0) { ox[i] = web.x[i] - web.cx[q]; oy[i] = web.y[i] - web.cy[q]; } bx[i] = myr(web.x[i]); bv[i] = ((MP.b - web.y[i]) / MH) * Z; }
  return {web, k, Z, ox, oy, bx, bv, cxr: web.cx.map(myr), cv: web.cy.map((cy) => ((MP.b - cy) / MH) * Z)};
});
const LADDER: [number, string][] = [[15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'],
  [WD, '1 working day'], [2 * WD, '2 working days'], [4 * WD, '4 working days'], [8 * WD, '8 working days'], [16 * WD, '16 working days']];
// a label with a black keyline so it reads over marks
const KTag: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
  <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
// the live readout (Geoff, 10 Dec): top-left box with the task length at the line's head, ticking as the head climbs (each measured
// point rolls in with its segment, so it accelerates) and stopping at the last measurement: "more than two working days" (17.4 h).
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monTxt = (x: number) => `${MON[Math.min(11, Math.floor((x - Math.floor(x)) * 12))]} ${Math.floor(x)}`;
const tickTxt = (m: number) => { const sec = m * 60, h = m / 60, d = m / 1440;
  if (sec < 59.5) return `${Math.max(1, Math.round(sec))} seconds`;
  if (m < 59.5) return Math.round(m) === 1 ? '1 minute' : `${Math.round(m)} minutes`;
  if (h < 47.5) return Math.round(h) === 1 ? '1 hour' : `${Math.round(h)} hours`;
  return `${d.toFixed(1)} days`; };
const RB = {x: MP.l + 30, y: MP.t + 20, w: 520, w1: 790, h: 150};
export const A11_SECONDS = 10.22;
const WEEKS_END = ext(X_END) / (5 * WD);                                                 // ≈ 5 working weeks at mid-2027 (from the last point)
const PAYOFF = `about ${Math.round(WEEKS_END)} working weeks by mid-2027`;
if (WEEKS_END < 4.5 || WEEKS_END >= 5.5) throw new Error(`A11 payoff wording ("about 5"): ${WEEKS_END.toFixed(2)} working weeks`);
if (LAST.v < 2 * WD) throw new Error('A11: last measurement is not more than two working days');
export const ChartMetr: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS, P = MP;
  const s2 = (frame - (frame % 2)) / FPS;          // visual tells C4 (14 Dec): the pens (points, fit, dashed run) on twos; the y zoom on ones
  const gens = useMemo(buildGens, []);
  const z = yMaxAt(s);
  const xp = mxp, yp = (v: number) => P.b - (v / z) * MH;
  // the measured frontier: arrived points, the newest segment growing over 0.12 s
  const arrived = PTS.map((p, i) => ({p, a: c01((s2 - A11_ARR[i]) / 0.12)})).filter((q) => q.a > 0);
  const poly = arrived.map(({p, a}, j) => { if (a >= 1 || j === 0) return {x: p.x, v: p.v}; const b = arrived[j - 1].p; return {x: b.x + (p.x - b.x) * a, v: b.v + (p.v - b.v) * a}; });
  const polyV = (x: number) => { for (let j = 1; j < poly.length; j++) if (x <= poly[j].x) { const a = poly[j - 1], b = poly[j]; return x < a.x ? -1 : a.v + ((b.v - a.v) * (x - a.x)) / (b.x - a.x); } return -1; };
  const f1 = c01((s2 - T_FIT) / 0.7), fitHead = FIT_X0 + (LAST.x - FIT_X0) * (1 - Math.pow(1 - f1, 2));
  // QA phase 0 (15 Dec): the dashed head on ones: the y zoom (on ones) is locked to it, so a head on twos bobbed 42 px every other frame
  const dashOn = s >= D0, dashHead = dashOn ? dashHeadAt(s) : LAST.x;
  const canvas = useCanvas((ctx) => {
    if (poly.length < 2 && !dashOn) return;
    ctx.beginPath(); ctx.rect(P.l, P.t - 24, P.r - P.l + 40, MH + 24); ctx.clip();
    const wPrev = [1, 2, 3, 4].map((j) => yMaxAt(s - j / FPS));
    for (const g of gens) {
      const w = genW(z, g.k); if (w <= 0) continue;
      const sg = g.Z / z, wp = wPrev.map((zz) => genW(zz, g.k)), nC = g.web.cx.length;
      const cS = new Float32Array(nC), cX = new Float32Array(nC), cY = new Float32Array(nC);
      for (let q = 0; q < nC; q++) { const h = hash(q, g.k); if (h >= w) continue; let a = 4; for (let j = 0; j < 4; j++) if (h >= wp[j]) { a = j; break; }
        cS[q] = 0.6 + 0.1 * a; cX[q] = xp(g.cxr[q]); cY[q] = yp(g.cv[q]); }
      const place = (i: number): [number, number] | null => { const q = g.web.cl[i];
        if (q < 0) return hash(i, g.k) < w ? [xp(g.bx[i]), yp(g.bv[i])] : null;
        if (!cS[q]) return null; const f = sg * cS[q]; return [cX[q] + g.ox[i] * f, cY[q] + g.oy[i] * f]; };
      // measured: the linked web inside the polygon under the frontier polyline
      if (poly.length >= 2) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(xp(poly[0].x), P.b); for (const p of poly) ctx.lineTo(xp(p.x), yp(p.v)); ctx.lineTo(xp(poly[poly.length - 1].x), P.b); ctx.closePath(); ctx.clip();
        const inside = (px: number, py: number) => { const v = polyV(myr(px)); return v >= 0 && py >= yp(v) - 3 && py <= P.b + 3; };
        drawWeb(ctx, g.web, inside, s, 3 + g.k, true, {place, centre: (q) => (cS[q] ? [cX[q], cY[q]] : null), size: w * Math.sqrt(sg), drift: Math.min(1, sg)});
        ctx.restore();
      }
      // extrapolated: unlinked ghost dots under the dashed line, twinkling per epoch
      if (dashOn) {
        const x0 = xp(LAST.x), x1 = xp(dashHead), n = g.web.x.length, ep = Math.floor(s / 0.6);
        ctx.fillStyle = INKS[0];
        for (let i = 0; i < n; i++) {
          const p = place(i); if (!p || p[0] < x0 || p[0] > x1 || hash(i * 3 + 1, ep) < 0.12) continue;
          const px = p[0] + Math.sin(s * 0.9 + i) * 1.5, py = p[1] + Math.cos(s * 0.8 + i * 1.3) * 1.5;
          if (py > P.b || py < yp(ext(myr(px)))) continue;
          ctx.globalAlpha = 0.35 * Math.min(1, w * 1.5); ctx.fillRect(px - 1, py - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
  }, frame);
  const path = (a: number, b: number, n = 120, f = fit) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(f(x)).toFixed(1)}`; }).join('');
  const bandD = (b: number) => path(LAST.x, b, 60, (x) => ext(x, EXT_CI[1])) + [...Array(61).keys()].map((i) => { const x = b - ((b - LAST.x) * i) / 60; return `L${xp(x).toFixed(1)},${yp(ext(x, EXT_CI[0])).toFixed(1)}`; }).join('') + 'Z';
  const polyD = poly.map((p, j) => `${j ? 'L' : 'M'}${xp(p.x).toFixed(1)},${yp(p.v).toFixed(1)}`).join('');
  const gpt4 = PTS[3], todayA = 0.3 + 0.7 * c01((dashHead - TODAY) / 0.03);
  const vTop = z * TOPV, gl = (v: number) => (v / z > 1.04 ? 0 : c01((v / z - 0.10) / 0.10));
  const stage1 = s >= 3.40 && s < D0;
  // readout: the measured head only; it stops at the last measurement and lands on "more than two working days"
  const hd = poly.length ? poly[poly.length - 1] : null, landed = s >= M_LAND;
  const rv = hd ? hd.v : 0, rx = hd ? hd.x : X0;
  const rTxt = landed ? 'more than two working days' : tickTxt(rv), rSub = landed ? `${(LAST.v / 60).toFixed(1)} hours · ${monTxt(LAST.x)} · last measured` : `${monTxt(rx)} · measured`;
  const rA = c01((s - A11_ARR[0]) / 0.15), rPop = landed ? 1 + 0.06 * (1 - snap((s - M_LAND) / 0.25)) : 1;
  const rW = landed ? RB.w + (RB.w1 - RB.w) * snap((s - M_LAND) / 0.2) : RB.w;
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      {LADDER.map(([v, t]) => { const a = gl(v); return a > 0 && <g key={t} opacity={a}><line x1={P.l - 12} x2={P.l} y1={yp(v)} y2={yp(v)} stroke={K.mist} />
        <line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={K.line} strokeOpacity={0.45} strokeDasharray="2 6" /><Tag x={P.l - 20} y={yp(v) + 7} t={t} size={20} c={K.mist} mono anchor="end" /></g>; })}
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
      <line x1={P.l} x2={P.l} y1={P.t - 20} y2={P.b} stroke={K.line} strokeWidth={1} />
      {[2019, 2021, 2023, 2025, 2027].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    </Svg>
    {canvas}
    <Svg>
      <defs><clipPath id="plot"><rect x={P.l - 10} y={P.t - 24} width={P.r - P.l + 60} height={MH + 40} /></clipPath></defs>
      <g clipPath="url(#plot)">
        {poly.length > 1 && <path d={polyD} fill="none" stroke={K.white} strokeOpacity={0.3} strokeWidth={1} />}
        {arrived.map(({p}) => { if (p.hi <= p.lo) return null; const out = p.hi > vTop, y2 = out ? P.t - 22 : yp(p.hi);
          return <g key={'w' + p.n}><line x1={xp(p.x)} x2={xp(p.x)} y1={yp(p.lo)} y2={y2} stroke="#000" strokeWidth={4} />
            <line x1={xp(p.x)} x2={xp(p.x)} y1={yp(p.lo)} y2={y2} stroke={K.white} strokeOpacity={0.45} strokeWidth={1.5} />
            {out && <path d={`M${xp(p.x) - 7},${P.t - 12} L${xp(p.x)},${P.t - 20} L${xp(p.x) + 7},${P.t - 12}`} fill="none" stroke={K.white} strokeOpacity={0.7} strokeWidth={2} />}</g>; })}
        {f1 > 0 && <><path d={path(FIT_X0, fitHead)} fill="none" stroke="#000" strokeWidth={7} /><path d={path(FIT_X0, fitHead)} fill="none" stroke={INKS[1]} strokeWidth={3} /></>}
        {dashOn && <><path d={bandD(dashHead)} fill={INKS[1]} fillOpacity={0.18} stroke="none" />
          <path d={path(LAST.x, dashHead, 80, ext)} fill="none" stroke="#000" strokeWidth={7} />
          <path d={path(LAST.x, dashHead, 80, ext)} fill="none" stroke={INKS[1]} strokeWidth={3.5} strokeDasharray="14 9" />
          <KTag x={xp(LAST.x) + 14} y={yp(LAST.v) + 34} t="trend from Apr 2026" size={22} c={INKS[1]} mono o={c01((s - D0) / 0.3)} />
          {s < D1 && <rect x={xp(dashHead) - 6} y={yp(ext(dashHead)) - 6} width={12} height={12} fill={INKS[1]} stroke="#000" strokeWidth={2} />}</>}
        {arrived.map(({p}) => { const i = PTS.indexOf(p), a = c01((s - A11_ARR[i]) / 0.12), y = yp(p.v) + (1 - snap(a)) * -30;
          return <rect key={p.n} x={xp(p.x) - 5} y={y - 5} width={10} height={10} fill={K.white} stroke="#000" strokeWidth={2} opacity={a} />; })}
      </g>
      {/* labels */}
      {s > 2.32 && <g opacity={c01((s - 2.32) / 0.15) * (1 - c01((s - 3.4) / 0.3))}>
        <line x1={xp(gpt4.x) - 8} y1={yp(gpt4.v) - 8} x2={xp(gpt4.x) - 30} y2={yp(gpt4.v) - 46} stroke={K.white} strokeOpacity={0.6} />
        <KTag x={xp(gpt4.x) - 36} y={yp(gpt4.v) - 54} t="4 minutes · GPT-4, March 2023" size={28} anchor="end" /></g>}
      {s > T_LAST && <KTag x={xp(LAST.x) - 20} y={stage1 ? yp(LAST.v) + 9 : yp(LAST.v) - 16} t={`${fmt(LAST.v)} · Apr 2026, last measured`} size={stage1 ? 28 : 24}
        c={stage1 ? K.white : K.mist} anchor="end" o={stage1 ? c01((s - T_LAST) / 0.15) * (1 - c01((s - M_LAND) / 0.15)) : c01((s - D0) / 0.3)} />}
      {rA > 0 && <g opacity={rA}>
        <rect x={RB.x} y={RB.y} width={rW} height={RB.h} fill="#000" fillOpacity={0.9} stroke={landed ? K.white : K.line} strokeWidth={1.5} />
        <Tag x={RB.x + 24} y={RB.y + 36} t="task length AI can finish" size={20} c={K.mist} mono />
        <text x={RB.x + 22} y={RB.y + 100} fill={K.white} fontFamily={F_NARRATOR} fontWeight={300} fontSize={(landed ? 50 : 60) * rPop}
          style={{fontStretch: '125%', fontVariantNumeric: 'tabular-nums'}}>{rTxt}</text>
        <text x={RB.x + 24} y={RB.y + 134} fill={K.mist} fontFamily={F_MACHINE} fontSize={20}>{rSub}</text></g>}
      {f1 > 0.6 && <KTag x={P.l + 30} y={RB.y + RB.h + 44} t="doubles about every 4 months (METR, since 2023)" size={24} c={INKS[1]} mono o={c01((f1 - 0.6) / 0.3)} />}
      <g opacity={todayA}>                                                                {/* today: nothing to the right is measured */}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 20} y2={P.b} stroke={K.mist} strokeWidth={1} />
        {todayA >= 0.99 && <KTag x={xp(TODAY) - 10} y={P.t - 2} t="Dec 2026 · today" size={20} c={K.mist} mono anchor="end" />}</g>
      {s > D1 && <><KTag x={xp(TODAY) - 22} y={yp(ext(X_END)) + 132} t={PAYOFF} size={30} anchor="end" o={c01((s - D1) / 0.12)} />
        <KTag x={xp(TODAY) - 22} y={yp(ext(X_END)) + 162} t="if the trend holds" size={22} c={K.mist} anchor="end" o={c01((s - D1) / 0.12)} /></>}
      <Caption lines={['METR Time Horizon 1.1 · frontier models, 50% task success · bars: 95% confidence interval · working day = 8 hours of a skilled person',
        `trend: METR's fit since 2023, doubling every ${Math.round(METR_DOUBLING_DAYS)} days (about 4 months) · dashed from the last point · band: METR's 95% range, 104–158 days`]} />
    </Svg><Title t="How long a task AI can finish on its own" sub="timed by how long the same task takes a skilled person" /></AbsoluteFill>;
};

// ---- A13 (L9 21.71 s -> L11 1.53 s on the paced take; chart from A13_CUT, after the paper page): Claude's share of the work inside Anthropic, as a trend on a LINEAR time axis (Jan 2025 ->
// Jan 2027, Dec 2026 "today" marker). Two different measures, never joined into one line (docs/sources_A13.md):
//  * LEAD (the narrated measure, white squares + white line, the task log in inks beneath it = machine work; film audit 11 Dec): Anthropic R&D Automation Index,
//    share of R&D staff time on tasks Claude leads with people supervising: the monthly series Aug 2025 -> Aug 2026 read from
//    Anthropic's own chart (labels Mar-Aug; 90% intervals as faint bars), each point arriving as the line passes it.
//  * CODE (context, mist hollow circles, thin line only between points of the same measure): share of code merged into
//    Anthropic's codebase written by Claude: Feb 2025 "low single digits" (drawn as a 1-4% range), May 2026 ">80%"; Nov 2026
//    ">90% of changes merged into the core codebase" is a different count, so it is its own unjoined diamond.
// Word timing: see the v8 note below (the 15 Dec paper page now takes the first 5.75 s of the shot).
// v8 (Geoff 15 Dec, The Anthropic Institute's "Evidence from scaling agents at Anthropic", 15 Dec 2026; docs/research/scaling_agents_*.md):
//  * the shot opens on the report's typeset page (InstitutePage.tsx) for "Anthropic says its AI, Claude, now leads about a quarter of its
//    research work, up from almost none" and cuts to this chart on "none" (A13_CUT); the chart no longer has a lead-in, so the grey code
//    context (never narrated) is off (SHOW_CODE) to keep it readable in the shorter time; the shot runs 1.5 s longer into L11
//    ("AI research happens almost"), taken from the head of the campus clip (timeline.json).
//  * staff: about 2,900 in Feb 2026 replaces the Revelio estimate of 3,800 ("early 2026"). The report (p.3 + Fig. 1) gives about 5,300
//    employees this fall and an employee trend of 2.7x, fitted to the counts on 30 Sep 2025 and 30 Sep 2026 (a straight line on its log
//    axis): 5,300 / 2.7 = about 1,960 on 30 Sep 2025; mid-Feb 2026 is 0.38 y later: 1,963 x 2.7^0.38 = about 2,860 (Feb 1-28: 2,750-2,970;
//    2.65-2.75x: 2,830-2,890). The Sep 2026 bar stays about 5,300 (S-1, 30 Sep 2026; the report: "this fall").
//  * agents: a cool bar, about 43,000 agents running at any one time (Oct 2026, the most-used internal agent platform, p.3), rising on
//    "twenty-six" just after the staff bars, while the one linear bar scale zooms out to fit it (house rule: no log axis). Instances,
//    not workers: no multiplier, no "workers".
// Shot clock 0 = the shot's first frame (section 95.000 s; L9 21.714 s on the paced take). Words: none 5.75 · at 6.15 · start 6.39 ·
// twenty 6.79 · twenty-six 7.03-7.83 · L11 "AI" 9.14 · "almost" 10.28; the shot ends 10.67 (cut to the campus clip).
const SHOW_CODE = false;
const PCT_PX = 5.6, BASE = 830, TOP = BASE - 100 * PCT_PX, PL = 250, PR = 1240, TX0 = 2025, TX1 = 2027;
const tx = (y: number) => PL + ((y - TX0) / (TX1 - TX0)) * (PR - PL), py = (v: number) => BASE - v * PCT_PX;
const mo = (y: number, m: number) => y + (m - 0.5) / 12;                               // mid-month
// read from Anthropic's chart (R&D Automation Index v2026.07, monthly, AL4 "AI leads"): Mar-Aug are its printed labels; lo/hi = its
// 90% interval bars read from the pixels (about +-0.5 point); Aug-Dec 2025 show no AL4 band (0); Jan/Feb only a hairline (under 1%).
type LP = {x: number; v: number; lo?: number; hi?: number; lab?: string};
const LEAD: LP[] = [
  {x: mo(2025, 8), v: 0}, {x: mo(2025, 9), v: 0}, {x: mo(2025, 10), v: 0}, {x: mo(2025, 11), v: 0}, {x: mo(2025, 12), v: 0},
  {x: mo(2026, 1), v: 0.3}, {x: mo(2026, 2), v: 0.5},
  {x: mo(2026, 3), v: 1, lo: 0.3, hi: 2.9, lab: '1%'}, {x: mo(2026, 4), v: 3, lo: 0.9, hi: 5.1, lab: '3%'},
  {x: mo(2026, 5), v: 12, lo: 8.3, hi: 16.4, lab: '12%'}, {x: mo(2026, 6), v: 14, lo: 10.7, hi: 17.8, lab: '14%'},
  {x: mo(2026, 7), v: 22, lo: 16.7, hi: 26.8, lab: '22%'}, {x: mo(2026, 8), v: 26, lo: 21.3, hi: 32.5}];
const F = LEAD[6], A = LEAD[LEAD.length - 1];                                     // Feb 2026, Aug 2026
// the head runs along the floor Aug 2025 -> Feb 2026 on "Claude," (1.38-2.1 s), then climbs to Aug 2026, landing on "quarter" (2.95 s)
export const A13_CUT = 138 / FPS;                                                  // 5.75 s, on "none": paper page -> chart
const H0 = A13_CUT, H1 = 6.05, H2 = 6.75;                                            // head: floor run Aug 2025 -> Feb 2026, climb -> Aug 2026
const headAt = (s: number) => s < H1 ? LEAD[0].x + (F.x - LEAD[0].x) * c01((s - H0) / (H1 - H0)) : F.x + (A.x - F.x) * snap((s - H1) / (H2 - H1));
const valAt = (x: number) => { for (let i = 1; i < LEAD.length; i++) if (x <= LEAD[i].x) { const a = LEAD[i - 1], b = LEAD[i]; return a.v + (b.v - a.v) * (x - a.x) / (b.x - a.x); } return A.v; };
const arrive = (x: number) => { let lo = H0, hi = H2; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (headAt(m) >= x - 1e-6) hi = m; else lo = m; } return hi; };
const CODE = {range: {x: mo(2025, 2), lo: 1, hi: 4, t: 0.25}, may: {x: mo(2026, 5), v: 80, t: 0.9}, nov: {x: mo(2026, 11), v: 90, t: 1.15}};
const TODAY_X = 2026 + 11 / 12 + 9 / 365;
// bars: one linear scale (px per person / agent), 0.04 until the agent bar rises, then zooming out to K_END so 43,000 fits (top y 380, its label clear of the caption)
const HC_BW = 92, HC_X = [1330, 1490], HC_T = [6.39, 6.69], HC_RISE = 0.45;   // staff bars on "start" and "of twenty"
const HEAD = [{n: 2900, date: 'Feb 2026'}, {n: 5300, date: 'Sep 2026'}];
const AG = {n: 43000, x: 1744, t: 7.03, rise: 0.9}, K0 = 0.04, K_END = 450 / AG.n, AG_INK = '#A6CFDD';   // on "twenty-six"
export const ChartShare: React.FC<{t0?: number}> = ({t0 = A13_CUT}) => {
  const frame = useCurrentFrame(), s = t0 + frame / FPS;
  const g = s < H0 ? 0 : 1, headX = headAt(s), headV = valAt(headX);
  const lead = [...LEAD.filter((p) => p.x < headX), {x: headX, v: headV}];          // real points passed + the head
  const ag = snap((s - AG.t) / AG.rise), k = K0 + (K_END - K0) * ag, agH = AG.n * K_END * ag;   // the zoom-out runs with the agent bar
  const hc = HEAD.map((h, i) => ({...h, x: HC_X[i], hh: h.n * k * snap((s - HC_T[i]) / HC_RISE)}));
  const canvas = useCanvas((ctx) => {
    for (const h of hc) drawEmber(ctx, h.x, BASE - h.hh, HC_BW, h.hh);
    if (agH > 0.5) { ctx.save(); ctx.beginPath(); ctx.rect(AG.x, BASE - agH, HC_BW, agH); ctx.clip();   // machine work: the task log in inks
      ctx.fillStyle = '#000'; ctx.fillRect(AG.x, BASE - agH, HC_BW, agH); drawLog(ctx, AG.x - 4, AG.x + HC_BW + 4, BASE - agH, BASE, s, 11, 5, 3, 40); ctx.restore();
      ctx.strokeStyle = AG_INK; ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.strokeRect(AG.x + 1, BASE - agH + 1, HC_BW - 2, agH - 2); ctx.globalAlpha = 1; }
    if (g <= 0) return;
    const poly = () => { ctx.beginPath(); ctx.moveTo(tx(LEAD[0].x), BASE); for (const p of lead) ctx.lineTo(tx(p.x), py(p.v)); ctx.lineTo(tx(headX), BASE); ctx.closePath(); };
    ctx.save(); poly(); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(PL, TOP, PR - PL, BASE - TOP);
    drawLog(ctx, tx(F.x) - 6, tx(headX) + 6, TOP, BASE, s, 5, 5, 3, 48); ctx.restore();
  }, frame);
  const lab = (t0: number) => c01((s - t0) / 0.25);
  const pop = (t0: number) => c01((s - t0) / 0.12);
  const cr = CODE.range, cm = CODE.may, cn = CODE.nov;
  const codeLine = c01((s - cr.t - 0.05) / (cm.t - cr.t - 0.05));                    // Feb 2025 -> May 2026, same measure
  const cx = cr.x + (cm.x - cr.x) * snap(codeLine), cv = (cr.lo + cr.hi) / 2 + (cm.v - (cr.lo + cr.hi) / 2) * snap(codeLine);
  const jan26 = lab(6.39);
  const ticks: [number, string][] = [[2025, 'Jan 2025'], [2025.5, 'Jul 2025'], [2026, 'Jan 2026'], [2026.5, 'Jul 2026'], [2027, 'Jan 2027']];
  const hollow = (x: number, y: number, r = 7) => <circle cx={x} cy={y} r={r} fill="#000" stroke={K.mist} strokeWidth={2} />;
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    <line x1={PL} x2={PR} y1={BASE} y2={BASE} stroke={K.line} strokeWidth={1.5} />
    <line x1={PL} x2={PL} y1={TOP - 20} y2={BASE} stroke={K.line} strokeWidth={1} />
    {[25, 50, 75, 100].map((v) => <g key={v}><line x1={PL} x2={PR} y1={py(v)} y2={py(v)} stroke={K.line} strokeOpacity={0.35} strokeDasharray="2 6" />
      <Tag x={PL - 15} y={py(v) + 7} t={`${v}%`} size={20} c={K.mist} mono anchor="end" /></g>)}
    <Tag x={PL - 15} y={BASE + 7} t="0" size={20} c={K.mist} mono anchor="end" />
    {ticks.map(([y, t]) => { const hi = y === 2026 ? jan26 : 0; return <g key={t}>
      <line x1={tx(y)} x2={tx(y)} y1={BASE} y2={BASE + 10} stroke={hi ? K.white : K.mist} strokeOpacity={0.6 + 0.4 * hi} strokeWidth={1 + hi} />
      <Tag x={tx(y)} y={BASE + 40} t={t} size={20 + 4 * hi} c={hi > 0.5 ? K.white : K.mist} mono anchor="middle" /></g>; })}
    <g>{/* today: nothing to the right is measured */}
      <line x1={tx(TODAY_X)} x2={tx(TODAY_X)} y1={TOP - 20} y2={BASE} stroke={K.mist} strokeWidth={1} strokeOpacity={0.7} />
      <Tag x={tx(TODAY_X) - 10} y={TOP - 2} t="Dec 2026 · today" size={20} c={K.mist} mono anchor="end" /></g>
    {SHOW_CODE && <g>                                                                     {/* context: code merged, a different measure */}
      {pop(cr.t) > 0 && <g opacity={pop(cr.t)}><line x1={tx(cr.x)} x2={tx(cr.x)} y1={py(cr.lo)} y2={py(cr.hi)} stroke={K.mist} strokeWidth={10} strokeLinecap="round" /></g>}
      {codeLine > 0 && <line x1={tx(cr.x)} y1={py((cr.lo + cr.hi) / 2)} x2={tx(cx)} y2={py(cv)} stroke={K.mist} strokeWidth={1.5} strokeOpacity={0.8} />}
      {pop(cm.t) > 0 && <g opacity={pop(cm.t)}>{hollow(tx(cm.x), py(cm.v))}</g>}
      {pop(cn.t) > 0 && <g opacity={pop(cn.t)}><path d={`M${tx(cn.x)},${py(cn.v) - 9} l9,9 l-9,9 l-9,-9 z`} fill="#000" stroke={K.mist} strokeWidth={2} /></g>}
      <g opacity={lab(0.95)}>
        <Tag x={tx(cr.x) + 18} y={py(cr.hi) - 12} t="low single digits · Feb 2025" size={18} c={K.mist} mono />
        <Tag x={tx(cm.x) - 18} y={py(cm.v) + 7} t="over 80% · May 2026" size={18} c={K.mist} mono anchor="end" />
        <Tag x={tx(cn.x) - 20} y={py(cn.v) - 2} t="over 90% of changes, core code · Nov 2026" size={18} c={K.mist} mono anchor="end" />
        <Tag x={tx(cr.x) + 4} y={py(62)} t="code merged into Anthropic's codebase" size={24} c={K.mist} />
        <Tag x={tx(cr.x) + 4} y={py(62) + 28} t="share written by Claude · a different measure" size={18} c={K.mist} mono /></g></g>}
    {g > 0 && <polyline points={lead.map((p) => `${tx(p.x).toFixed(1)},${py(p.v).toFixed(1)}`).join(' ')} fill="none" stroke={K.white} strokeWidth={3} />}
    {LEAD.map((p) => { const t0 = arrive(p.x), a = pop(t0); if (a <= 0) return null; const y = py(p.v) + (1 - snap(a)) * -18, big = p === A || p === F;
      return <g key={p.x} opacity={a}>
        {p.lo !== undefined && <line x1={tx(p.x)} x2={tx(p.x)} y1={py(p.lo)} y2={py(p.hi!)} stroke={K.white} strokeOpacity={0.35} strokeWidth={1.5} />}
        <rect x={tx(p.x) - (big ? 6 : 4.5)} y={y - (big ? 6 : 4.5)} width={big ? 12 : 9} height={big ? 12 : 9} fill={K.white} /></g>; })}{/* review #5: per-point labels cut; only 'under 1% · Feb 2026' and '26% · Aug 2026' are labelled */}
    <g opacity={lab(H2)}>
      <Tag x={tx(A.x)} y={py(A.hi!) - 46} t="26% · Aug 2026" size={30} anchor="middle" />
      <Tag x={tx(A.x)} y={py(A.hi!) - 16} t="of R&D staff time, Claude leads" size={20} c={K.mist} mono anchor="middle" /></g>
    <g opacity={lab(H1 - 0.05)}><polyline points={`${tx(F.x) - 8},${py(F.v) - 10} ${tx(F.x) - 40},${py(F.v) - 62}`} fill="none" stroke={K.white} strokeOpacity={0.6} />
      <Tag x={tx(F.x) - 46} y={py(F.v) - 68} t="under 1% · Feb 2026" size={26} anchor="end" /></g>
    <g opacity={lab(HC_T[0])}><Tag x={HC_X[0] - 10} y={BASE - 5300 * k - 92} t="the team also grew" size={28} />
      <Tag x={HC_X[0] - 10} y={BASE - 5300 * k - 64} t="Anthropic staff, company-wide" size={20} c={K.mist} mono />
      <line x1={HC_X[0] - 20} x2={AG.x + HC_BW + 20} y1={BASE} y2={BASE} stroke={K.line} strokeWidth={1.5} /></g>
    {hc.map((h, i) => <g key={h.date} opacity={lab(HC_T[i] + 0.3)}>
      <Tag x={h.x + HC_BW / 2} y={BASE - h.n * k - 14} t={`about ${h.n.toLocaleString('en-US')}`} size={26} anchor="middle" />
      <Tag x={h.x + HC_BW / 2} y={BASE + 42} t={h.date} size={20} c={K.mist} mono anchor="middle" /></g>)}
    {/* machine work, cool: the agents' bar label, right-aligned to the bar so the long line stays clear of the today marker */}
    <g opacity={lab(AG.t + 0.45)}>
      <Tag x={AG.x + HC_BW} y={BASE - agH - 46} t={`about ${AG.n.toLocaleString('en-US')}`} size={30} anchor="end" />
      <Tag x={AG.x + HC_BW} y={BASE - agH - 16} t="agents running at any one time · Oct 2026" size={20} c={AG_INK} mono anchor="end" /></g>
    <Caption lines={['white: Anthropic R&D Automation Index v2026.07 (17 Sep 2026), monthly share of R&D staff time on tasks Claude leads, people supervising · bars: 90% intervals',
      SHOW_CODE ? 'grey: share of merged code written by Claude (Anthropic, 4 Jun 2026; Nov 2026: changes to the core codebase, 9 Nov 2026) · not joined to the white line' : '',
      `26% (Aug 2026) restated by ${SRC_SCALING_AGENTS}, p. 3 · shares are estimates of time, not of research output`,
      "staff: about 2,900 Feb 2026 (the report's employee trend), about 5,300 Sep 2026 (S-1) · agents: about 43,000 running at any one time, most-used internal platform, Oct 2026 (p. 3)"].filter(Boolean)} />
  </Svg><Title t="Claude's share of the work inside Anthropic" sub="share of R&D staff time on tasks Claude leads, Jan 2025 to Dec 2026" /></AbsoluteFill>;
};

// ---- A15 v04 (docs/design_week.md): two pace dials, a person (ember) and an AI researcher (ink), on one shared calendar that
// time-lapses one week (Mon 09:00 -> next Mon 09:00). Hand = pace (×1 = one turn every 4.8 s); outer ring = the week (person: ember
// only 9-17 on weekdays; AI: solid). The AI's pace snaps ×1 -> ×10 on "10"; one integral Φ = ∫pace drives its hand AND its mind (and
// its output web), so they stay in lockstep. Output = hours of a top researcher's work on ONE shared linear axis that zooms out on
// words (4 -> 40 -> 400 -> 1,800 h). Payoff on "forty": AI ≈1,675 h ≈ 42 working weeks vs the person's 40 h; a relay counts the 40 h
// blocks 1 -> 42 and the sum lands on "week". Everything is a pure function of t (tables precomputed at 1/240 s).
const WK_T = 11.6, WK_DT = 1 / 240;
const CAL_KN: [number, number][] = (() => {                                // calendar hours since Mon 00:00 against shot seconds
  const k: [number, number][] = [[0, 9], [4.32, 9.5], [5.6, 10.5], [6.34, 17], [6.66, 18]];
  const nightRate = 127 / 0.92; let t = 6.66, c = 18;
  for (let d = 1; d <= 4; d++) { const st = 24 * d + 9; t += (st - c) / nightRate; c = st; k.push([t, c]); t += 0.22; c += 8; k.push([t, c]); }
  k.push([8.46, 177]); return k;
})();
const calAt = (t: number) => { if (t <= 0) return 9 + (0.5 / 4.32) * t; for (let i = 1; i < CAL_KN.length; i++) if (t <= CAL_KN[i][0]) { const [a, ca] = CAL_KN[i - 1], [b, cb] = CAL_KN[i]; return ca + ((cb - ca) * (t - a)) / (b - a); }
  return 177; };                                                                 // the clock lands on Mon 09:00 and holds
const workAt = (c: number) => { const d = Math.floor(c / 24), h = c - d * 24; return d % 7 < 5 && h >= 9 && h < 17 ? 1 : 0; };
const paceAI = (t: number) => 1 + 9 * snap((t - 4.32) / 0.68);
const WK = (() => {
  const n = Math.ceil(WK_T / WK_DT) + 1, phP = new Float64Array(n), phA = new Float64Array(n), wP = new Float64Array(n), wA = new Float64Array(n);
  for (let i = 1; i < n; i++) { const t = (i - 0.5) * WK_DT, dc = calAt(i * WK_DT) - calAt((i - 1) * WK_DT), p = workAt(calAt(t)), a = paceAI(t);
    phP[i] = phP[i - 1] + p * WK_DT; phA[i] = phA[i - 1] + a * WK_DT; wP[i] = wP[i - 1] + p * dc; wA[i] = wA[i - 1] + a * dc; }
  return {phP, phA, wP, wA};
})();
const wkAt = (arr: Float64Array, t: number) => { const x = Math.max(0, Math.min(arr.length - 1.001, t / WK_DT)), i = Math.floor(x); return arr[i] + (arr[i + 1] - arr[i]) * (x - i); };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const clockTxt = (c: number) => { const d = Math.floor(c / 24), h = c - d * 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return `${DAYS[d % 7]} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
const WFLOOR = 800, WTOP = 300, WH = WFLOOR - WTOP, DP = {x: 400, y: 490}, DA = {x: 1160, y: 490}, DR = 170, COLP = 660, COLA = 1420, COLW = 80;
const zWk = (t: number) => 4 * Math.pow(10, snap((t - 5.0) / 0.25) + snap((t - 6.34) / 0.25)) * Math.pow(4.5, snap((t - 7.74) / 0.25));
const WLADDER = [1, 2, 4, 10, 20, 40, 100, 200, 500, 1000, 1500];   // review #6: lands on 0 / 500 / 1,000 / 1,500 h
const hrs = (v: number) => (v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')) + ' h';
const ringAng = (c: number) => -Math.PI / 2 + (2 * Math.PI * (c - 9)) / 168;
const T_LAND = 8.46, T_REL = 8.94, T_REL1 = 10.22;
export const ChartWeeks: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const cal = calAt(s), z = zWk(s), wP = wkAt(WK.wP, s), wA = wkAt(WK.wA, s), phA = wkAt(WK.phA, s), tau = 6 + 0.45 * phA;
  const yv = (v: number) => WFLOOR - (v / z) * WH, pP = workAt(cal), pA = paceAI(s);
  const thA = (t: number) => 2 * Math.PI * 0.21 * wkAt(WK.phA, t), thP = (t: number) => 2 * Math.PI * 0.21 * wkAt(WK.phP, t);
  const rel = c01((s - T_REL) / (T_REL1 - T_REL)), nBlk = s < T_REL ? 0 : Math.min(42, 1 + Math.floor(rel * 42));
  const canvas = useCanvas((ctx) => {
    const ring = (cx: number, cy: number, arcs: [number, number][], col: string) => {
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(107,85,70,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, DR + 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col; for (const [a, b] of arcs) if (b > a) { ctx.beginPath(); ctx.arc(cx, cy, DR + 26, ringAng(a), ringAng(b)); ctx.stroke(); }
      ctx.lineWidth = 2; ctx.strokeStyle = K.mist;
      for (let d = 0; d < 7; d++) { const a = ringAng(9 + 24 * d); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (DR + 16), cy + Math.sin(a) * (DR + 16)); ctx.lineTo(cx + Math.cos(a) * (DR + 42), cy + Math.sin(a) * (DR + 42)); ctx.stroke(); }
    };
    const hand = (cx: number, cy: number, th: number, col: string, a: number) => {
      const ex = cx + Math.sin(th) * DR * 0.84, ey = cy - Math.cos(th) * DR * 0.84;
      ctx.globalAlpha = a; ctx.lineCap = 'butt'; ctx.strokeStyle = '#000'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.globalAlpha = 1;
    };
    // the person: ember face (dims when not working), warm-white hand, ember ring arcs 9-17 on weekdays
    const g = ctx.createRadialGradient(DP.x, DP.y - 40, 10, DP.x, DP.y, DR); g.addColorStop(0, EMBER[3]); g.addColorStop(0.55, EMBER[2]); g.addColorStop(1, EMBER[0]);
    ctx.globalAlpha = s < 6.34 ? 1 : 0.35 + 0.65 * pP; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(DP.x, DP.y, DR, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = EMBER[4]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(DP.x, DP.y, DR, 0, Math.PI * 2); ctx.stroke();
    ring(DP.x, DP.y, [0, 1, 2, 3, 4].map((d) => [24 * d + 9, Math.min(cal, 24 * d + 17)] as [number, number]), EMBER[3]);
    hand(DP.x, DP.y, thP(s), '#F5E6DE', 1);
    // the AI (film audit 11 Dec: no mind here): a machine-cool face mirroring the person's ember one, with a shadow sweep behind the
    // hand that grows with the pace (the angle covered in the last 0.12 s), lime hand (+ two trailing hands above ×3), solid ink ring
    const g2 = ctx.createRadialGradient(DA.x, DA.y - 40, 10, DA.x, DA.y, DR); g2.addColorStop(0, '#8FE3FF'); g2.addColorStop(0.55, '#3FA7C9'); g2.addColorStop(1, '#0B2A36');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(DA.x, DA.y, DR, 0, Math.PI * 2); ctx.fill();
    { const a1 = thA(s) - Math.PI / 2, a0 = thA(Math.max(0, s - 0.12)) - Math.PI / 2;
      if (a1 - a0 > 0.01) { ctx.globalAlpha = 0.32; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(DA.x, DA.y); ctx.arc(DA.x, DA.y, DR - 2, a0, a1); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } }
    ctx.strokeStyle = 'rgba(244,244,240,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(DA.x, DA.y, DR, 0, Math.PI * 2); ctx.stroke();
    ring(DA.x, DA.y, [[9, cal]], INKS[5]);
    if (pA > 3) { hand(DA.x, DA.y, thA(s - 2 / FPS), INKS[1], 0.15); hand(DA.x, DA.y, thA(s - 1 / FPS), INKS[1], 0.4); }
    hand(DA.x, DA.y, thA(s), INKS[1], 1);
    for (const c of [DP, DA]) { ctx.fillStyle = '#000'; ctx.fillRect(c.x - 9, c.y - 9, 18, 18); ctx.fillStyle = c === DP ? '#F5E6DE' : INKS[1]; ctx.fillRect(c.x - 6, c.y - 6, 12, 12); }
    // outputs on one linear axis: the person's ember column, the AI's task log (its lanes slide with Φ, so the tempo tracks the pace)
    const hP = Math.min(wP / z, 1.04) * WH, hA = Math.min(wA / z, 1.04) * WH;
    drawEmber(ctx, COLP, WFLOOR - hP, COLW, hP);
    if (hA > 0.5) {
      ctx.save(); clipRects(ctx, [[COLA, WFLOOR - hA, COLW, hA]]); ctx.fillStyle = '#05050a'; ctx.fillRect(COLA, WFLOOR - hA, COLW, hA);
      drawLog(ctx, COLA, COLA + COLW, WFLOOR - hA, WFLOOR, tau, 7, 4, 2, 26);
      // hairlines every 40 h: the AI's output in person-weeks
      const step = (40 / z) * WH; if (step < WH && step >= 6) { ctx.fillStyle = 'rgba(244,244,240,0.3)'; for (let y = WFLOOR - step; y > WFLOOR - hA; y -= step) ctx.fillRect(COLA, y - 0.5, COLW, 1); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(244,244,240,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(COLA + 0.5, WFLOOR - hA + 0.5, COLW - 1, hA - 1);
    }
    // the count: a bold relay climbs the 40 h blocks, 1 -> 42
    if (nBlk > 0) {
      const step = (40 / z) * WH, cy = (b: number) => WFLOOR - (b - 0.5) * step;
      ctx.strokeStyle = INKS[6]; ctx.fillStyle = INKS[6]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(COLA + COLW / 2, cy(1));
      for (let b = 2; b <= nBlk; b++) ctx.lineTo(COLA + COLW / 2 + (b % 2 ? -14 : 14), cy(b)); ctx.stroke();
      for (let b = 1; b <= nBlk; b++) ctx.fillRect(COLA + COLW / 2 + (b === 1 ? 0 : b % 2 ? -14 : 14) - 4, cy(b) - 4, 8, 8);
      ctx.strokeStyle = INKS[6]; ctx.lineWidth = 2; ctx.strokeRect(COLA - 3, WFLOOR - nBlk * step - 1, COLW + 6, step);
    }
  }, frame);
  const hiA = wA > z * 1.04, lab = (t0: number) => c01((s - t0) / 0.2);
  const gl = (v: number) => (v / z > 1.02 ? 0 : c01((v / z - 0.1) / 0.1));
  const step40 = (40 / z) * WH;
  return <AbsoluteFill style={{background: '#000'}}>{canvas}<Svg>
    {/* the shared linear axis: gridline stubs across both columns, labels beside the person's column */}
    <line x1={COLP - 16} x2={COLP + COLW + 96} y1={WFLOOR} y2={WFLOOR} stroke={K.line} strokeWidth={1.5} />
    <line x1={COLA - 16} x2={COLA + COLW + 16} y1={WFLOOR} y2={WFLOOR} stroke={K.line} strokeWidth={1.5} />
    <line x1={COLP + COLW + 12} x2={COLP + COLW + 12} y1={WTOP - 10} y2={WFLOOR} stroke={K.line} strokeWidth={1} />
    {WLADDER.map((v) => { const a = gl(v); return a > 0 && <g key={v} opacity={a}>
      <line x1={COLP - 10} x2={COLP + COLW + 12} y1={yv(v)} y2={yv(v)} stroke={K.line} strokeOpacity={0.5} strokeDasharray="2 6" />
      <line x1={COLA - 10} x2={COLA + COLW + 10} y1={yv(v)} y2={yv(v)} stroke={K.line} strokeOpacity={0.5} strokeDasharray="2 6" />
      <Tag x={COLP + COLW + 22} y={yv(v) + 7} t={v.toLocaleString('en-US') + ' h'} size={20} c={K.mist} mono /></g>; })}
    <Tag x={COLP + COLW + 22} y={WTOP - 22} t="output · hours of work" size={20} c={K.mist} mono />
    <Tag x={COLP + COLW + 22} y={WFLOOR + 7} t="0 h" size={20} c={K.mist} mono />
    {hiA && <g><path d={`M${COLA + 28},${WTOP - 6} L${COLA + 40},${WTOP - 18} L${COLA + 52},${WTOP - 6}`} fill="none" stroke={K.white} strokeWidth={2} />
      <KTag x={COLA + COLW / 2} y={WTOP - 30} t={`↑ ${hrs(wA)}`} size={24} anchor="middle" mono /></g>}
    {/* the shared clock */}
    <KTag x={W / 2} y={222} t={clockTxt(cal)} size={40} anchor="middle" mono />
    <g opacity={lab(5.6)}><Tag x={W / 2} y={252} t="the week, sped up" size={22} c={K.mist} anchor="middle" mono /></g>
    {[[DP, '#F5E6DE'], [DA, INKS[1]]].map(([c]) => DAYS.map((d, i) => { const p = c as typeof DP, a = ringAng(9 + 24 * i + 12);
      return <Tag key={p.x + d} x={p.x + Math.cos(a) * (DR + 62)} y={p.y + Math.sin(a) * (DR + 62) + 7} t={d[0]} size={20} c={K.mist} mono anchor="middle" />; }))}
    {/* who is who */}
    <g opacity={lab(1.84)}>
      <KTag x={DP.x} y={DP.y + DR + 96} t="one of the best researchers · ×1" size={24} anchor="middle" mono />
      <KTag x={DA.x} y={DA.y + DR + 96} t={`AI researcher · ×${Math.round(pA)}`} size={24} anchor="middle" mono c={pA > 1.05 ? INKS[1] : K.white} /></g>
    <g opacity={lab(6.34)}><KTag x={DP.x} y={DP.y + DR + 122} t="9 to 5, Mon–Fri" size={24} anchor="middle" mono c={K.mist} /></g>
    <g opacity={lab(6.66)}><KTag x={DA.x} y={DA.y + DR + 122} t="24/7" size={24} anchor="middle" mono c={K.mist} /></g>
    {/* running totals under the columns */}
    <KTag x={COLP + COLW / 2} y={WFLOOR + 42} t={hrs(Math.min(wP, 40))} size={30} anchor="middle" mono />
    <KTag x={COLA + COLW / 2} y={WFLOOR + 42} t={hrs(wA)} size={30} anchor="middle" mono c={INKS[1]} />
    <g opacity={lab(T_LAND)}>
      <KTag x={COLP + COLW / 2} y={WFLOOR + 74} t="one working week" size={24} anchor="middle" />
      <KTag x={COLA + COLW / 2} y={WFLOOR + 74} t="42 working weeks" size={24} anchor="middle" /></g>
    {/* the bracket: the person's week = the AI's bottom 40 h block */}
    {s > T_REL - 0.2 && <g opacity={lab(T_REL - 0.2)}>
      <line x1={COLP + COLW} x2={COLA} y1={WFLOOR - step40} y2={WFLOOR - step40} stroke={EMBER[4]} strokeWidth={2} strokeDasharray="6 6" />
      <rect x={COLA - 2} y={WFLOOR - step40} width={COLW + 4} height={step40} fill="none" stroke={EMBER[4]} strokeWidth={2} />
      <KTag x={(COLP + COLW + COLA) / 2 - 90} y={WFLOOR - step40 + 28} t="40 h = one working week" size={22} anchor="middle" mono c={EMBER[4]} /></g>}
    {nBlk > 0 && s < T_REL1 && <KTag x={COLA + COLW + 16} y={WFLOOR - (nBlk - 0.5) * step40 + 9} t={String(nBlk)} size={26} mono c={INKS[6]} />}
    <g opacity={lab(T_REL1)}>
      <KTag x={COLA + COLW + 18} y={WFLOOR - 42 * step40 + 6} t="42" size={44} c={INKS[6]} />
      <KTag x={COLA + COLW + 18} y={WFLOOR - 42 * step40 + 40} t="working weeks" size={24} />
      <KTag x={COLA + COLW + 18} y={WFLOOR - 42 * step40 + 72} t="10 × 168 h ÷ 40 h = 42" size={22} mono c={K.mist} /></g>
    {/* QA 12 Dec: four shorter lines (were two long ones) so the shared clock (x 852-1068, y 192-228) never sits on them */}
    <Caption lines={['assumed: 10× the speed of the best researchers, working 24/7',
      '(168 h a week) · 40 h = a standard working week',
      'output in hours of a top researcher\'s work · first half-hour at ×1',
      'clock times illustrative · linear axis']} />
  </Svg><Title t="One AI researcher, one week" sub="a person and an AI researcher, on the same clock" /></AbsoluteFill>;
};

// ---- A12b (Review 5 N1, 11 Dec): the measurement behind "about twice as fast", redrawn from the public per-model scores.
// Anthropic's capability index (AECI, Anthropic's version of the Epoch Capabilities Index): per-model values from Kaplan,
// "Measuring model capabilities for pacing the frontier", Anthropic, 4 Dec 2026 (Figure 2's embedded data; docs/sources_rsi_paper.md
// §3). Models dated at internal release. Frontier = the best Anthropic model to date (filled squares); models below it are hollow and
// not in the trend (as in Jones et al. Fig. 1). Trend: the two slopes the RSI working paper reports for these same data (15.3 points
// a year before the break on 3 Oct 2025, 32.3 after); the level is a least-squares fit of the frontier points with those slopes fixed.
// Linear axes. Shot clock 0 = L9 "Anthropic's" (6.40 s into L9); words from that point: models 0.64 · improving 1.12 · about 1.80 ·
// twice 2.08 · fast 2.64 · before 3.24 · mostly 4.00 · because 4.40 · AI 4.72 · helping 5.36 · them 6.08 (shot ends 6.84).
const AECI: [number, number, string, 'f' | 'h'][] = [          // [decimal year, AECI, model, frontier | hollow]
  [2024.162, 124.2, 'Claude 3 Opus', 'f'], [2024.457, 130.0, '3.5 Sonnet', 'f'], [2024.775, 132.9, '3.6 Sonnet', 'f'], [2025.134, 140.5, '3.7 Sonnet', 'f'],
  [2025.378, 143.5, 'Opus 4', 'f'], [2025.572, 139.4, 'Opus 4.1 (no thinking)', 'h'], [2025.723, 148.0, 'Sonnet 4.5', 'f'], [2025.882, 151.8, 'Opus 4.5', 'f'],
  [2026.063, 157.6, 'Opus 4.6', 'f'], [2026.246, 168.0, 'Mythos Preview', 'f'], [2026.274, 161.1, 'Opus 4.7', 'h'], [2026.378, 164.4, 'Opus 4.8', 'h'],
  [2026.413, 169.9, 'Fable 5', 'f'], [2026.539, 170.7, 'Opus 5', 'f'], [2026.597, 174.6, 'Fable 5.1', 'h'], [2026.597, 175.8, 'internal model, Aug 2026', 'f'], [2026.687, 177.4, 'Opus 5.5', 'f'],
  [2026.723, 179.4, 'Fable 5.2', 'f'], [2026.731, 181.8, 'internal model, Sep 2026', 'f'], [2026.857, 186.3, 'internal model, Nov 2026', 'f']];
const AE_BREAK = 2025 + 275 / 365, AE_S0 = 15.3, AE_S1 = 32.3;           // 3 Oct 2025; points a year
const AE_LEVEL = (() => { const F = AECI.filter((p) => p[3] === 'f');     // the trend's value at the break (least squares, slopes fixed)
  return F.reduce((a, [x, v]) => a + v - (x < AE_BREAK ? AE_S0 : AE_S1) * (x - AE_BREAK), 0) / F.length; })();
const aeTrend = (x: number) => AE_LEVEL + (x < AE_BREAK ? AE_S0 : AE_S1) * (x - AE_BREAK);
// QA 12 Dec: the plot starts at y 290 (was 250) so its 'AECI points' and today labels clear the three source lines (y 194-238), and
// ends at 850 (was 860) so the 'Oct 2025' break label sits above the subtitle band
const AP = {l: 230, r: 1560, t: 290, b: 790}, AX0 = 2024, AX1 = 2027, AY0 = 110, AY1 = 200;
const axp = (x: number) => AP.l + ((x - AX0) / (AX1 - AX0)) * (AP.r - AP.l), ayp = (v: number) => AP.b - ((v - AY0) / (AY1 - AY0)) * (AP.b - AP.t);
const AE_PRE = AECI.filter((p) => p[0] < AE_BREAK), AE_POST = AECI.filter((p) => p[0] >= AE_BREAK);
const aeArrive = (i: number) => { const p = AECI[i]; if (p[0] < AE_BREAK) { const j = AE_PRE.indexOf(p); return 0.10 + (1.05 * j) / (AE_PRE.length - 1); }
  const j = AE_POST.indexOf(p); return 2.08 + (0.62 * j) / (AE_POST.length - 1); };
const AE_L0 = [1.05, 1.75], AE_L1 = [2.08, 2.72], AE_X1 = 2026.92;                 // the two trend lines draw (s)
const AE_TODAY = 2026 + 11 / 12 + 10 / 365;
// 11 Dec re-take: the chart now plays 3.9 s ("Anthropic's models were improving about twice as fast as before."; cut on "In
// December"), so its clock runs 1.25x (AE_RATE): "about twice as fast" lands on "twice" (1.96 s), METR's 1.9x at 2.6 s, and
// Anthropic's own 10 Dec headline (AI R&D Risk Update, p. 8: AECI slope up 2.17x, 95% CI 1.74-2.67) at 2.9 s.
const AE_RATE = 1.25;
export const ChartAeci: React.FC = () => {
  const s = (useCurrentFrame() / FPS) * AE_RATE;
  const l0 = snap(c01((s - AE_L0[0]) / (AE_L0[1] - AE_L0[0]))), l1 = c01((s - AE_L1[0]) / (AE_L1[1] - AE_L1[0]));
  const seg = (a: number, b: number) => `M${axp(a).toFixed(1)},${ayp(aeTrend(a)).toFixed(1)} L${axp(b).toFixed(1)},${ayp(aeTrend(b - 1e-6)).toFixed(1)}`;
  const h0 = AX0 + 0.05 + (AE_BREAK - AX0 - 0.05) * l0, h1 = AE_BREAK + (AE_X1 - AE_BREAK) * (1 - Math.pow(1 - l1, 2));
  const op = (t0: number, d = 0.25) => c01((s - t0) / d);
  const last = AECI[AECI.length - 1], brk = op(AE_L1[0] - 0.1, 0.2);
  const ticks: [number, string][] = [[2024, 'Jan 2024'], [2024.5, 'Jul 2024'], [2025, 'Jan 2025'], [2025.5, 'Jul 2025'], [2026, 'Jan 2026'], [2026.5, 'Jul 2026'], [2027, 'Jan 2027']];
  const mid0 = (AX0 + 0.25 + AE_BREAK) / 2, mid1 = 2026.35;
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    {[120, 140, 160, 180, 200].map((v) => <g key={v}><line x1={AP.l} x2={AP.r} y1={ayp(v)} y2={ayp(v)} stroke={K.line} strokeOpacity={0.4} strokeDasharray="2 6" />
      <Tag x={AP.l - 16} y={ayp(v) + 7} t={String(v)} size={20} c={K.mist} mono anchor="end" /></g>)}
    <Tag x={AP.l - 16} y={AP.t - 26} t="AECI points" size={20} c={K.mist} mono anchor="start" />
    <line x1={AP.l} x2={AP.r} y1={AP.b} y2={AP.b} stroke={K.line} strokeWidth={1.5} />
    <line x1={AP.l} x2={AP.l} y1={AP.t - 20} y2={AP.b} stroke={K.line} strokeWidth={1} />
    {ticks.map(([y, t]) => <g key={t}><line x1={axp(y)} x2={axp(y)} y1={AP.b} y2={AP.b + 10} stroke={K.mist} strokeOpacity={0.6} />
      <Tag x={axp(y)} y={AP.b + 40} t={t} size={20} c={K.mist} mono anchor="middle" /></g>)}
    <g>{/* today: nothing to the right is measured */}
      <line x1={axp(AE_TODAY)} x2={axp(AE_TODAY)} y1={AP.t - 20} y2={AP.b} stroke={K.mist} strokeWidth={1} strokeOpacity={0.7} />
      <Tag x={axp(AE_TODAY) - 10} y={AP.t - 2} t="Dec 2026 · today" size={20} c={K.mist} mono anchor="end" /></g>
    <g opacity={brk}>{/* the break the paper estimates */}
      <line x1={axp(AE_BREAK)} x2={axp(AE_BREAK)} y1={ayp(132)} y2={AP.b} stroke={K.white} strokeOpacity={0.5} strokeDasharray="4 6" />
      <Tag x={axp(AE_BREAK)} y={AP.b + 66} t="Oct 2025" size={22} c={K.white} mono anchor="middle" /></g>
    {/* sparkle (#4): the index as a heating rate. Under the trend, a lime heat-field glow (the film's chart glow, tokens.json) that
        runs hotter after the Oct 2025 break, so "about twice as fast" reads as a brighter, steeper burn */}
    <defs><linearGradient id="aeHeat" gradientUnits="userSpaceOnUse" x1={0} y1={AP.t} x2={0} y2={AP.b}><stop offset="0" stopColor={INKS[1]} stopOpacity={0.42} /><stop offset="1" stopColor={INKS[1]} stopOpacity={0} /></linearGradient>
      <filter id="aeBlur" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="8" /></filter></defs>
    {l0 > 0 && <path d={seg(AX0 + 0.05, h0) + `L${axp(h0).toFixed(1)},${AP.b} L${axp(AX0 + 0.05).toFixed(1)},${AP.b} Z`} fill="url(#aeHeat)" opacity={0.45} />}
    {l1 > 0 && <><path d={seg(AE_BREAK, h1) + `L${axp(h1).toFixed(1)},${AP.b} L${axp(AE_BREAK).toFixed(1)},${AP.b} Z`} fill="url(#aeHeat)" opacity={0.9} />
      <path d={seg(AE_BREAK, h1)} fill="none" stroke={INKS[1]} strokeWidth={14} opacity={0.35} filter="url(#aeBlur)" /></>}
    {l0 > 0 && <><path d={seg(AX0 + 0.05, h0)} fill="none" stroke="#000" strokeWidth={8} /><path d={seg(AX0 + 0.05, h0)} fill="none" stroke={INKS[1]} strokeWidth={3} /></>}
    {l1 > 0 && <><path d={seg(AE_BREAK, h1)} fill="none" stroke="#000" strokeWidth={8} /><path d={seg(AE_BREAK, h1)} fill="none" stroke={INKS[1]} strokeWidth={4} /></>}
    {AECI.map((p, i) => { const a = op(aeArrive(i), 0.12); if (a <= 0) return null; const x = axp(p[0]), y = ayp(p[1]) - (1 - snap(a)) * 24;
      return p[3] === 'f' ? <rect key={i} x={x - 6} y={y - 6} width={12} height={12} fill={K.white} stroke="#000" strokeWidth={2} opacity={a} />
        : <circle key={i} cx={x} cy={y} r={6.5} fill="#000" stroke={K.mist} strokeWidth={2} opacity={a} />; })}
    <KTag x={axp(mid0) + 18} y={ayp(aeTrend(mid0)) + 52} t="15.3 points a year" size={28} c={INKS[1]} o={op(1.5)} />
    <KTag x={axp(mid1) - 26} y={ayp(aeTrend(mid1)) - 26} t="32.3 points a year" size={28} c={INKS[1]} anchor="end" o={op(2.64)} />
    <KTag x={axp(last[0]) + 14} y={ayp(last[1]) + 7} t={`${Math.round(last[1])}`} size={24} o={op(2.75)} />
    <KTag x={axp(last[0]) + 14} y={ayp(last[1]) + 36} t="internal model, Nov 2026" size={20} c={K.mist} mono o={op(2.75)} />
    <KTag x={AP.l + 40} y={AP.t + 50} t="since October 2025: about twice as fast" size={36} o={op(2.45, 0.3)} />
    <KTag x={AP.l + 40} y={AP.t + 88} t="METR's estimate: 1.9× the earlier rate (95% range 1.5–2.8×)" size={22} c={K.mist} mono o={op(3.3, 0.3)} />
    <KTag x={AP.l + 40} y={AP.t + 130} t="Anthropic, 10 Dec 2026: 2.17× (95% range 1.74–2.67×)" size={22} c={K.white} mono o={op(3.6, 0.3)} />
    <Caption lines={["AECI = Anthropic's version of the Epoch Capabilities Index · scores: Kaplan, Anthropic, 4 Dec 2026 · models dated at internal release",
      'hollow = below the frontier, not in the trend · trend slopes and break (3 Oct 2025): Jones et al., Anthropic Institute WP 2026-04',
      "METR's estimate: report of 5 Nov 2026 (assessment Aug–Oct 2026) · Anthropic's: AI R&D Risk Update, 10 Dec 2026, p. 8 · linear axes"]} />
  </Svg><Title t="Anthropic capability index" sub="data to 4 Dec 2026 · Anthropic's best model at each date · index points (not from zero)" /></AbsoluteFill>;
};
