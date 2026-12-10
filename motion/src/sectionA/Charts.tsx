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
const fmt = (m: number) => (m < 90 ? `${Math.round(m)} minutes` : m < 60 * 36 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`);
// A11 v04 (docs/design_metr.md, "the living reach"): the area under the MEASURED frontier is "task lengths within reach" (a range,
// not a sum), filled with the live ink web locked to the data: six generations of the web, each built for a y scale Z_k = 45·3^k
// minutes, ride the axis (clusters keep their data position and shrink with the zoom; the generation nearest the current scale
// pops in cluster by cluster in 4-frame snaps, the outgoing one thins out). Under the dashed extrapolation: unlinked dots only.
// Only the data moves the camera: each arriving point pushes yMax to v/0.86 (eased in log over 0.35 s); from 5.95 s the dashed head
// (linear in time, Apr 2026 -> Apr 2027) pulls it, held at 86% height. The gridline ladder rides in data space, so nothing swaps.
const A11_ARR = [0.30, 0.62, 0.95, 1.55, 1.75, 2.45, 2.60, 2.75, 2.90, 3.05, 3.25, 3.395, 3.54, 3.685, 3.83, 3.975, 4.12, 4.265];
const MP = {l: 230, r: W - 170, t: 250, b: 880}, MH = MP.b - MP.t, TOPV = 1 + 24 / MH;     // plot box; data shows up to 24 px above P.t
const mxp = (x: number) => MP.l + ((x - X0) / (X1 - X0)) * (MP.r - MP.l), myr = (px: number) => X0 + ((px - MP.l) / (MP.r - MP.l)) * (X1 - X0);
const sstep = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const STEPS = (() => { let top = Math.log(45); return PTS.map((p, i) => { const L = Math.log(Math.max(45, p.v / 0.86)), d = Math.max(0, L - top); top = Math.max(top, L); return {t: A11_ARR[i], d}; }); })();
const D0 = 5.95, D1 = 6.96;
const ramp = (u: number) => { const e = 0.08; u = c01(u); return u < e ? (u * u) / (2 * e) / (1 - e) : u > 1 - e ? 1 - ((1 - u) ** 2) / (2 * e) / (1 - e) : (u - e / 2) / (1 - e); };
const dashHeadAt = (s: number) => LAST.x + (X_END - LAST.x) * ramp((s - D0) / (D1 - D0));
const yMaxAt = (s: number) => {
  let L = Math.log(45); for (const e of STEPS) L += e.d * sstep((s - e.t) / 0.35);
  return Math.exp(s < D0 ? L : Math.max(L, Math.log(fit(dashHeadAt(s)) / 0.86)));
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
const LADDER: [number, string][] = [[15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [480, '8 hours'],
  [960, '16 hours'], [1440, '1 day'], [2880, '2 days'], [4320, '3 days'], [10080, '1 week']];
// a label with a black keyline so it reads over marks
const KTag: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
  <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
export const A11_SECONDS = 9.6;
export const ChartMetr: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS, P = MP;
  const gens = useMemo(buildGens, []);
  const z = yMaxAt(s);
  const xp = mxp, yp = (v: number) => P.b - (v / z) * MH;
  // the measured frontier: arrived points, the newest segment growing over 0.12 s
  const arrived = PTS.map((p, i) => ({p, a: c01((s - A11_ARR[i]) / 0.12)})).filter((q) => q.a > 0);
  const poly = arrived.map(({p, a}, j) => { if (a >= 1 || j === 0) return {x: p.x, v: p.v}; const b = arrived[j - 1].p; return {x: b.x + (p.x - b.x) * a, v: b.v + (p.v - b.v) * a}; });
  const polyV = (x: number) => { for (let j = 1; j < poly.length; j++) if (x <= poly[j].x) { const a = poly[j - 1], b = poly[j]; return x < a.x ? -1 : a.v + ((b.v - a.v) * (x - a.x)) / (b.x - a.x); } return -1; };
  const f1 = c01((s - 5.0) / 0.7), fitHead = 2024 + (LAST.x - 2024) * (1 - Math.pow(1 - f1, 2));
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
          if (py > P.b || py < yp(fit(myr(px)))) continue;
          ctx.globalAlpha = 0.35 * Math.min(1, w * 1.5); ctx.fillRect(px - 1, py - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
  }, frame);
  const path = (a: number, b: number, n = 120) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(fit(x)).toFixed(1)}`; }).join('');
  const polyD = poly.map((p, j) => `${j ? 'L' : 'M'}${xp(p.x).toFixed(1)},${yp(p.v).toFixed(1)}`).join('');
  const gpt4 = PTS[3], todayA = 0.3 + 0.7 * c01((dashHead - TODAY) / 0.03);
  const vTop = z * TOPV, gl = (v: number) => (v / z > 1.04 ? 0 : c01((v / z - 0.10) / 0.10));
  const stage1 = s >= 3.25 && s < D0;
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
        {f1 > 0 && <><path d={path(2024, fitHead)} fill="none" stroke="#000" strokeWidth={7} /><path d={path(2024, fitHead)} fill="none" stroke={INKS[1]} strokeWidth={3} /></>}
        {dashOn && <><path d={path(LAST.x, dashHead, 80)} fill="none" stroke="#000" strokeWidth={7} />
          <path d={path(LAST.x, dashHead, 80)} fill="none" stroke={INKS[1]} strokeWidth={3} strokeDasharray="12 8" />
          {s < D1 && <rect x={xp(dashHead) - 6} y={yp(fit(dashHead)) - 6} width={12} height={12} fill={INKS[1]} stroke="#000" strokeWidth={2} />}</>}
        {arrived.map(({p}) => { const i = PTS.indexOf(p), a = c01((s - A11_ARR[i]) / 0.12), y = yp(p.v) + (1 - snap(a)) * -30;
          return <rect key={p.n} x={xp(p.x) - 5} y={y - 5} width={10} height={10} fill={K.white} stroke="#000" strokeWidth={2} opacity={a} />; })}
      </g>
      {/* labels */}
      {s > 2.18 && <g opacity={c01((s - 2.18) / 0.15) * (1 - c01((s - 3.3) / 0.3))}>
        <line x1={xp(gpt4.x) - 8} y1={yp(gpt4.v) - 8} x2={xp(gpt4.x) - 30} y2={yp(gpt4.v) - 46} stroke={K.white} strokeOpacity={0.6} />
        <KTag x={xp(gpt4.x) - 36} y={yp(gpt4.v) - 54} t="4 minutes · GPT-4, March 2023" size={28} anchor="end" /></g>}
      {s > 4.35 && <KTag x={xp(LAST.x) - 20} y={stage1 ? yp(LAST.v) + 9 : yp(LAST.v) - 16} t={`${fmt(LAST.v)} · April 2026, last measured`} size={stage1 ? 28 : 24}
        c={stage1 ? K.white : K.mist} anchor="end" o={c01((s - 4.35) / 0.15)} />}
      {f1 > 0.6 && <KTag x={P.l + 30} y={P.t + 14} t={`fitted to 2024–26: doubles every ${DOUBLING_MO.toFixed(1)} months`} size={24} c={INKS[1]} mono o={c01((f1 - 0.6) / 0.3)} />}
      <g opacity={todayA}>                                                                {/* today: nothing to the right is measured */}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 20} y2={P.b} stroke={K.mist} strokeWidth={1} />
        {todayA >= 0.99 && <KTag x={xp(TODAY) - 10} y={P.t - 2} t="Dec 2026 · today" size={20} c={K.mist} mono anchor="end" />}</g>
      {s > D1 && <KTag x={xp(TODAY) - 22} y={yp(fit(X_END)) + 10} t={`about ${fmt(fit(X_END))} by spring 2027, if the trend holds`} size={30} anchor="end" o={c01((s - D1) / 0.12)} />}
      <Caption lines={['METR Time Horizon 1.1 · frontier models, 50% task success, bars = 95% CI · linear axis',
        `trend fitted to the 2024–26 frontier models (doubling ≈${DOUBLING_MO.toFixed(1)} months) · dashed and dots = extrapolation · network = task lengths within reach`]} />
    </Svg><Title t="How long a task AI can finish on its own" sub="timed by how long the same task takes a skilled person" /></AbsoluteFill>;
};

// ---- A13 (L9 14.24 s ->, 7.84 s): Claude's share of the work inside Anthropic, as a trend on a LINEAR time axis (Jan 2025 ->
// Jan 2027, Dec 2026 "today" marker). Two different measures, never joined into one line (docs/sources_A13.md):
//  * LEAD (the narrated measure, white squares + white line, ink web beneath it = machine work): Anthropic R&D Automation Index,
//    share of R&D staff time on tasks Claude leads with people supervising: the monthly series Aug 2025 -> Aug 2026 read from
//    Anthropic's own chart (labels Mar-Aug; 90% intervals as faint bars), each point arriving as the line passes it.
//  * CODE (context, mist hollow circles, thin line only between points of the same measure): share of code merged into
//    Anthropic's codebase written by Claude: Feb 2025 "low single digits" (drawn as a 1-4% range), May 2026 ">80%"; Nov 2026
//    ">90% of changes merged into the core codebase" is a different count, so it is its own unjoined diamond.
// Word timing (L9, shot starts at 14.24 s): code context draws under "Anthropic says its AI" (0.25-1.2 s); the Feb 2026 lead
// point on "Claude," (1.38); the lead line grows on "now leads about a quarter", landing 26% on "quarter" (2.95) and held; the
// headcount readout (ember, human work) on "its research work" (3.55-4.4); "under 1%" on "almost none" (5.05); the Jan 2026
// tick lights on "start of 2026" (6.12).
const SHOW_CODE = true;
const PCT_PX = 5.6, BASE = 880, TOP = BASE - 100 * PCT_PX, PL = 250, PR = 1240, TX0 = 2025, TX1 = 2027;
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
const headAt = (s: number) => s < 2.1 ? LEAD[0].x + (F.x - LEAD[0].x) * c01((s - 1.38) / 0.72) : F.x + (A.x - F.x) * snap((s - 2.1) / 0.85);
const valAt = (x: number) => { for (let i = 1; i < LEAD.length; i++) if (x <= LEAD[i].x) { const a = LEAD[i - 1], b = LEAD[i]; return a.v + (b.v - a.v) * (x - a.x) / (b.x - a.x); } return A.v; };
const arrive = (x: number) => { let lo = 1.38, hi = 2.95; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (headAt(m) >= x - 1e-6) hi = m; else lo = m; } return hi; };
const CODE = {range: {x: mo(2025, 2), lo: 1, hi: 4, t: 0.25}, may: {x: mo(2026, 5), v: 80, t: 0.9}, nov: {x: mo(2026, 11), v: 90, t: 1.15}};
const TODAY_X = 2026 + 11 / 12 + 9 / 365;
const HC_PX = 0.04, HC_BW = 92, HC_X = [1500, 1660], HC_T = [3.55, 4.4];
const HEAD = [{n: 3800, date: 'early 2026'}, {n: 5300, date: 'Sep 2026'}];
export const ChartShare: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const web = useMemo(() => makeWeb(tx(F.x) - 10, py(A.hi!) - 14, tx(A.x) - tx(F.x) + 24, A.hi! * PCT_PX + 24, 77, 4.2), []);
  const g = s < 1.38 ? 0 : 1, headX = headAt(s), headV = valAt(headX);
  const lead = [...LEAD.filter((p) => p.x < headX), {x: headX, v: headV}];          // real points passed + the head
  const hc = HEAD.map((h, i) => { const k = snap((s - HC_T[0] - i * 0.35) / (HC_T[1] - HC_T[0] - 0.35)); return {...h, x: HC_X[i], hh: h.n * HC_PX * k}; });
  const canvas = useCanvas((ctx) => {
    for (const h of hc) drawEmber(ctx, h.x, BASE - h.hh, HC_BW, h.hh);
    if (g <= 0) return;
    const poly = () => { ctx.beginPath(); ctx.moveTo(tx(LEAD[0].x), BASE); for (const p of lead) ctx.lineTo(tx(p.x), py(p.v)); ctx.lineTo(tx(headX), BASE); ctx.closePath(); };
    ctx.save(); poly(); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(PL, TOP, PR - PL, BASE - TOP);
    drawWeb(ctx, web, (x) => x >= tx(F.x) - 6 && x <= tx(headX) + 6, s, 5); ctx.restore();
  }, frame);
  const lab = (t0: number) => c01((s - t0) / 0.25);
  const pop = (t0: number) => c01((s - t0) / 0.12);
  const cr = CODE.range, cm = CODE.may, cn = CODE.nov;
  const codeLine = c01((s - cr.t - 0.05) / (cm.t - cr.t - 0.05));                    // Feb 2025 -> May 2026, same measure
  const cx = cr.x + (cm.x - cr.x) * snap(codeLine), cv = (cr.lo + cr.hi) / 2 + (cm.v - (cr.lo + cr.hi) / 2) * snap(codeLine);
  const jan26 = lab(6.12);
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
        <rect x={tx(p.x) - (big ? 6 : 4.5)} y={y - (big ? 6 : 4.5)} width={big ? 12 : 9} height={big ? 12 : 9} fill={K.white} />
        {p.lab && <Tag x={tx(p.x)} y={py(p.hi!) - 10} t={p.lab} size={18} c={K.white} mono anchor="middle" />}</g>; })}
    <g opacity={lab(2.95)}>
      <Tag x={tx(A.x)} y={py(A.hi!) - 46} t="26%: Claude leads" size={30} anchor="middle" />
      <Tag x={tx(A.x)} y={py(A.hi!) - 16} t="R&D staff time · Aug 2026" size={20} c={K.mist} mono anchor="middle" /></g>
    <g opacity={lab(5.05)}><polyline points={`${tx(F.x) - 8},${py(F.v) - 10} ${tx(F.x) - 40},${py(F.v) - 62}`} fill="none" stroke={K.white} strokeOpacity={0.6} />
      <Tag x={tx(F.x) - 46} y={py(F.v) - 68} t="under 1% · Feb 2026" size={26} anchor="end" /></g>
    <g opacity={lab(HC_T[0])}><Tag x={HC_X[0] - 10} y={BASE - 5300 * HC_PX - 92} t="the team also grew" size={28} />
      <Tag x={HC_X[0] - 10} y={BASE - 5300 * HC_PX - 64} t="Anthropic staff, company-wide" size={20} c={K.mist} mono />
      <line x1={HC_X[0] - 20} x2={HC_X[1] + HC_BW + 20} y1={BASE} y2={BASE} stroke={K.line} strokeWidth={1.5} /></g>
    {hc.map((h, i) => <g key={h.date} opacity={lab(HC_T[0] + i * 0.35 + 0.3)}>
      <Tag x={h.x + HC_BW / 2} y={BASE - h.n * HC_PX - 14} t={`≈${h.n.toLocaleString('en-US')}`} size={26} anchor="middle" />
      <Tag x={h.x + HC_BW / 2} y={BASE + 42} t={h.date} size={20} c={K.mist} mono anchor="middle" /></g>)}
    <Caption lines={['white: Anthropic R&D Automation Index v2026.07 (17 Sep 2026), monthly share of R&D staff time on tasks Claude leads, people supervising · bars: 90% intervals',
      SHOW_CODE ? 'grey: share of merged code written by Claude (Anthropic, 4 Jun 2026; Nov 2026: changes to the core codebase, 9 Nov 2026) · not joined to the white line' : '',
      'staff: ≈3,800 early 2026 (Revelio Labs estimate), ≈5,300 Sep 2026 (S-1) · shares are estimates of time, not research output'].filter(Boolean)} />
  </Svg><Title t="Claude's share of the work inside Anthropic" sub="machine work in ink, human work in ember · linear time axis" /></AbsoluteFill>;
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
