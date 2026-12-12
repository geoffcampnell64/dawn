// A17-A19 (L13) v04, "The climb" (docs/design_loop.md): one continuous full-frame linear chart. x = time since the loop starts
// (0-3 months, fixed); y = effective computing power of the same chips (× start). The loop rides the curve's tip: a ring around the
// newest generation (a live MINDS mind), a comet lapping it once per generation (θ = 2π·log2 v); each lap lands a doubling and a
// new mind is born at the head, while older ones fall away down the curve (the newest 8 drawn as minds, older as squares).
// The camera is locked to the generations (head held at 80% height), so the pull-back accelerates without a single jump; from
// 21.40 s it runs ahead (cubic Hermite, matched slope) and stops at 1.15 million, so the last doublings rocket up a static frame
// and slam into the steel "limit (unknown)" line on "limits". Illustrative, not a forecast; no glow, no ember.
// Frame 0 = the start of L13 (word-timed from vo/P1/words.json).
// 11 Dec r7 re-take (vo/P1/L13.mp3, 37.33 s: "In 1965 the mathematician I. J. Good called a loop like this an intelligence explosion. It
// is the idea behind what most people now call the singularity. Its first stage needs no new hardware ..."): Section A cuts away to the
// I. J. Good card (GoodCard.tsx) from 15.0 to 25.21 s and back. This shot's clock τ is L13 time with the card removed: τ = t up to the
// cut, τ = t − SH after it (SH = 245 frames). Laps 1-2 sit on the take's words; the run from landing 2 to the slam is the old run,
// scaled (M) to end on "limits" (30.72 s = τ 20.51); the steel flash sits on "hardware" (27.04 s).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {K, Svg, Tag} from '../charts/ChartKit';
import {compClock} from './warpA';

const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const STEEL = '#AFB7C2', STEEL_D = '#7A8498';

// ---- the model: generation k takes 28 days / 2^(k-1); w = weeks since the start, v = × start, C = the (unknown) limit
const C = 1e6, TAU = 0.6;
const wOf = (v: number) => { const u = Math.min(v / C, 0.99999); return 8 * (1 - 1 / v) + TAU * (-Math.log(1 - u) - u); };
// landings: the head reaches ×2^j at LAND[j-1] (s into L13); lap 1 runs from "Say" (6.40), lap 2 from "successor" (12.04)
export const SH = 245 / FPS;                                                    // the card's length in this shot's clock (Section A timeline v07)
const OLD = [16.10, 16.84, 17.51, 18.14, 18.71, 19.24, 19.72, 20.17, 20.58, 20.96, 21.30, 21.62, 21.92, 22.19, 22.44, 22.67, 22.88];   // the v06 take's landings 3-19
// paced narration (12 Dec): everything above and M() is on the OLD clock (the 11 Dec take, card = SH); wL maps an old clock time
// onto the paced cut (warpA.ts compClock: both parts of A17-loop, the Good card skipped). Only word-timed beats are mapped.
const wL = compClock('A17-loop');
const T_SLAM_OLD = 30.72 - SH;
const M = (old: number) => 14.44 + ((old - 14.32) * (T_SLAM_OLD - 14.44)) / (23.30 - 14.32);   // the v06 run (landing 2 -> slam), scaled onto the 11 Dec take
const T_SLAM = wL(T_SLAM_OLD);                                                // "limits"
const LAND = [9.55, 14.44, ...OLD.map(M)].map(wL);
const T_SAY = wL(6.40), T_SUCC = wL(12.04), T_RUN = wL(M(21.40)), T_STOP = wL(M(22.50)), T_HDW = wL(27.04 - SH);
const T_SMOOTH = wL(M(22.4)), T_LAP2 = wL(14.1), T_LAPTXT = wL(7.68), T_KEYOUT = wL(12.6), T_LABOUT = wL(M(22.95));
const LAPS = ['1 month', '2 weeks', '1 week', '3½ days', '1¾ days', '21 hours', '10½ hours', '5¼ hours', '2½ hours', '79 minutes', '39 minutes',
  '20 minutes', '10 minutes', '5 minutes', '2½ minutes', '74 seconds', '37 seconds', '18 seconds', '9 seconds'];
// births: generation 1 is up from frame 0; generation j+1 is born where lap j lands (generation 2 waits for "successor")
const BORN = [0, T_SUCC, ...LAND.slice(1)];                                     // BORN[g-1] for generation g = 1..20
const VAL = BORN.map((_, i) => Math.pow(2, i));
const sig2 = (v: number) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / p) * p; };
const times = (v: number) => '×' + sig2(v).toLocaleString('en-US');

// raw head, in log2 v (k), before the u-phase
const kRaw = (t: number) => {
  if (t < T_SAY) return 0;
  if (t < LAND[0]) return (t - T_SAY) / (LAND[0] - T_SAY);
  if (t < T_SUCC) return 1;
  if (t < LAND[1]) return 1 + (t - T_SUCC) / (LAND[1] - T_SUCC);
  for (let j = 2; j < LAND.length; j++) if (t < LAND[j]) return j + (t - LAND[j - 1]) / (LAND[j] - LAND[j - 1]);
  return LAND.length;
};
// the comet's laps (Review 6, Geoff: "the orbiting dots must never pause; continuous, slightly accelerating"): lap j still ends
// on landing j, but the comet now runs from the ring's first frame (T_RING) and never waits: lap 1 = T_RING -> 9.60 (the first
// generation's month), lap 2 = 9.60 -> 14.32 (about half: "a couple of weeks"), then ever shorter. A monotone cubic (Fritsch-Carlson)
// through the landings keeps the speed continuous and rising; after the last landing it keeps its final speed (never slows).
const T_RING = 0.3;
const LAP_X = [T_RING, ...LAND], LAP_Y = LAP_X.map((_, i) => i);
const LAP_M = (() => { const n = LAP_X.length, d = LAP_X.slice(1).map((x, i) => 1 / (x - LAP_X[i])), m = new Array(n).fill(0);
  m[0] = d[0] * 0.8; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);       // harmonic mean: monotone, no overshoot
  return m; })();
const lapPhase = (t: number) => {
  const n = LAP_X.length;
  if (t <= T_RING) return 0;
  if (t >= LAP_X[n - 1]) return LAP_Y[n - 1] + LAP_M[n - 1] * (t - LAP_X[n - 1]);
  let i = 0; while (t > LAP_X[i + 1]) i++;
  const h = LAP_X[i + 1] - LAP_X[i], x = (t - LAP_X[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * LAP_Y[i] + (x3 - 2 * x2 + x) * h * LAP_M[i] + (-2 * x3 + 3 * x2) * LAP_Y[i + 1] + (x3 - x2) * h * LAP_M[i + 1];
};
// per-frame tables (pure functions of the frame; Remotion renders out of order)
const NF = Math.ceil(28 * FPS) + 8;
const TAB = (() => {
  const k = new Float64Array(NF), v = new Float64Array(NF), ly = new Float64Array(NF), mt = new Float64Array(NF), th = new Float64Array(NF);
  const kr = [...Array(NF).keys()].map((f) => kRaw(f / FPS));
  const vu = (t: number) => (t < LAND[LAND.length - 1] ? -1 : t < T_SLAM ? C * (0.524 + 0.466 * (1 - Math.pow(1 - (t - LAND[LAND.length - 1]) / (T_SLAM - LAND[LAND.length - 1]), 2)))
    : C * (1 - 0.01 * Math.exp(-(t - T_SLAM) / 2)));
  for (let f = 0; f < NF; f++) {
    const t = f / FPS; let kk = kr[f];
    if (t < T_SMOOTH) { let a = 0, n = 0; for (let d = -3; d <= 3; d++) { const g = f + d; if (g >= 0 && g < NF) { a += kr[g]; n++; } } kk = a / n; } // 0.3 s smoothing
    const u = vu(t); k[f] = u > 0 ? Math.log2(u) : kk; v[f] = u > 0 ? u : Math.pow(2, kk);
  }
  const ly0 = (f: number) => Math.max(Math.log2(2.5), k[f] + Math.log2(1.25));
  const fR = Math.round(T_RUN * FPS), fS = Math.round(T_STOP * FPS), p0 = ly0(fR), m0 = (ly0(fR) - ly0(fR - 1)) * FPS, p1 = Math.log2(1.15e6), D = (fS - fR) / FPS;
  for (let f = 0; f < NF; f++) {
    if (f <= fR) ly[f] = ly0(f);
    else if (f < fS) { const x = (f - fR) / (fS - fR), x2 = x * x, x3 = x2 * x; ly[f] = (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * D * m0 + (-2 * x3 + 3 * x2) * p1; }
    else ly[f] = p1;
  }
  // the minds' shared clock follows the generation rate (1× -> 4× cap), dropping back to 1× at the slam; the comet laps once per k
  mt[0] = 6; th[0] = 0;
  for (let f = 1; f < NF; f++) {
    const t = f / FPS, r = t < T_SLAM ? Math.min(4, 1 + 3 * c01((k[f] - 1) / 6)) : 1 + 3 * (1 - snap((t - T_SLAM) / (4 / FPS)));
    mt[f] = mt[f - 1] + r / FPS;
    th[f] = 2 * Math.PI * lapPhase(t);
  }
  return {k, v, ly, mt, th};
})();

const P = {l: 200, r: 1780, t: 180, b: 860}, PH = P.b - P.t, WMAX = 12;
const xp = (w: number) => P.l + (w / WMAX) * (P.r - P.l);
const LADDER: number[] = []; for (let e = 0; e <= 6; e++) for (const m of [1, 2, 5]) if (m * 10 ** e <= 1e6) LADDER.push(m * 10 ** e);
const ladderTxt = (v: number) => (v >= 1e6 ? '×1 million' : '×' + v.toLocaleString('en-US'));
const AX0 = 0.16, AX1 = 1.16, AX2 = 2.16;

// the bloom (Geoff, 10 Dec: "at the end we don't see the scale of the minds"): from the slam into the limit, a population of live
// minds spreads out from the newest generation until it fills the whole area under the curve, then holds, alive (MINDS rules:
// each mind runs its own epochs, hairline links between neighbours form and break, a bold relay hops across the field).
const BL_SP = 70, BL_T0 = T_SLAM + 0.04, BL_DUR = 1.15;
const curveAt = (fi: number, n = 260): [number, number][] => {                    // the drawn curve at table frame fi, in pixels
  const yM = Math.pow(2, TAB.ly[fi]), kH = TAB.k[fi], vH = TAB.v[fi], y = (v: number) => P.b - (v / yM) * PH, out: [number, number][] = [];
  const k19 = Math.min(kH, LAND.length); for (let i = 0; i <= n; i++) { const v = Math.pow(2, (k19 * i) / n); out.push([xp(wOf(v)), y(v)]); }
  if (vH > Math.pow(2, LAND.length)) { const v0 = Math.pow(2, LAND.length); for (let i = 1; i <= 120; i++) { const v = v0 + ((vH - v0) * i) / 120; out.push([xp(wOf(v)), y(v)]); } }
  return out;
};
const under = (pts: [number, number][], x: number, y: number) => {               // below the curve and left of its head
  if (x < pts[0][0] || x > pts[pts.length - 1][0] || y > P.b) return false;
  let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] <= x) lo = m; else hi = m; }
  const [ax, ay] = pts[lo], [bx, by] = pts[hi], cy = bx > ax ? ay + ((by - ay) * (x - ax)) / (bx - ax) : Math.min(ay, by);
  return y >= cy;
};
type Cell = {x: number; y: number; r: number; seed: number};
const BLOOM: Cell[] = (() => {                                                      // a jittered hex grid over the final area
  const fin = curveAt(NF - 1), cells: Cell[] = [];
  for (let j = 0; P.b - 18 - j * BL_SP * 0.87 > P.t - 60; j++) for (let i = 0; P.l + i * BL_SP < P.r + BL_SP; i++) {
    const x = P.l + i * BL_SP + (j % 2) * BL_SP * 0.5 + (hash(i, j * 7 + 1) - 0.5) * 30, y = P.b - 18 - j * BL_SP * 0.87 + (hash(i, j * 7 + 2) - 0.5) * 24;
    if ([[0, 10], [-22, 10], [22, 10], [0, 34]].some(([dx, dy]) => under(fin, x + dx, y + dy))) cells.push({x, y, r: 46 + 22 * hash(i, j * 7 + 3), seed: 7100 + i * 131 + j * 17});
  }
  return cells;
})();

export const FeedbackLoop: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS, f = Math.min(frame, NF - 1);
  const ref = useRef<HTMLCanvasElement>(null);
  const minds = useMemo(() => BORN.map((_, i) => (i === 0 ? buildMind(3100, 2200, 5000, 120, true) : buildMind(3100 + i * 977, 460, 900, 120, true))), []);
  const bloomMinds = useMemo(() => BLOOM.map((c) => buildMind(c.seed, 300, 520, 60, true)), []);
  const yMax = Math.pow(2, TAB.ly[f]), vH = TAB.v[f], kH = TAB.k[f], mt = TAB.mt[f];
  const yp = (v: number) => P.b - (v / yMax) * PH;
  const alive = BORN.filter((b, i) => b <= s && (i > 0 || true)).length;           // generations born so far (1..20)
  const slam = snap((s - T_SLAM) / (4 / FPS));
  // where each generation sits, its size (by height), and the ring around the newest
  const pos = (g: number): [number, number, number] => {                          // g = 0-based generation index
    const v = VAL[g], h = v / yMax, R = 110 * Math.sqrt(Math.min(h, 0.4) / 0.4) * (h > 0.4 ? 1 : 1);
    let x = xp(wOf(v)), y = yp(v), r = Math.max(10, R) * snap((s - BORN[g]) / 0.17 + (g === 0 ? 1 : 0));
    if (g === 0) { const m = snap((s - T_SAY) / (4 / FPS)); x = 960 + (x - 960) * m; y = 470 + (y - 470) * m; r = 260 + (110 - 260) * m; }
    return [x, y, r];
  };
  const newest = alive - 1;
  const ringAt = (g: number) => { const [x, y, r] = pos(g); return [x, y, r + 26]; };
  const ringT = s - BORN[newest], rk = newest > 0 ? snap(ringT / (4 / FPS)) : 1;
  let [rx, ry, rr] = ringAt(newest);
  if (newest > 0 && rk < 1) { const [px, py, pr] = ringAt(newest - 1); rx = px + (rx - px) * rk; ry = py + (ry - py) * rk; rr = pr + (rr - pr) * rk; }
  const hx = xp(wOf(vH)), hy = yp(vH);
  if (slam > 0) { rx = rx + (hx - rx) * slam; ry = ry + (hy - ry) * slam; }
  const ringOn = snap((s - T_RING) / 0.3), flat = 1 - 0.75 * slam;

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // gridlines: a 1-2-5 ladder that streams down as the camera pulls back (labels fade in between heights 0.08 and 0.16)
    const axA = c01((s - AX0) / (AX1 - AX0));
    for (const v of LADDER) { const h = v / yMax; if (h > 1.02 || h < 0.02) continue; const a = c01((h - 0.08) / 0.08) * axA; if (a <= 0) continue;
      ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = '#6B5546'; ctx.setLineDash([2, 6]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.l, yp(v)); ctx.lineTo(P.r, yp(v)); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // the limit: steel line at ×1 million with an "unknown" wash above it (slides in from the top as the camera arrives)
    const yl = yp(C);
    if (yl > P.t - 40) {
      ctx.save(); ctx.beginPath(); ctx.rect(P.l, P.t - 40, P.r - P.l, Math.max(0, yl - (P.t - 40))); ctx.clip();
      // G1 (no hatched infill): the region above the limit is a flat steel wash, fading upward
      const gr = ctx.createLinearGradient(0, yl, 0, P.t - 40); gr.addColorStop(0, 'rgba(122,132,152,0.30)'); gr.addColorStop(1, 'rgba(122,132,152,0.06)');
      ctx.fillStyle = gr; ctx.fillRect(P.l, P.t - 40, P.r - P.l, yl - (P.t - 40));
      ctx.restore(); ctx.globalAlpha = 1;
      ctx.strokeStyle = STEEL; ctx.lineWidth = 3 + 2 * slam; ctx.beginPath(); ctx.moveTo(P.l, yl); ctx.lineTo(P.r, yl); ctx.stroke();
    }
    // axes draw in on "Each generation …"
    ctx.strokeStyle = '#6B5546'; ctx.lineWidth = 1.5;
    if (axA > 0) { ctx.beginPath(); ctx.moveTo(P.l, P.b); ctx.lineTo(P.l, P.b - (PH + 20) * snap(axA)); ctx.stroke(); }
    const bx = c01((s - AX1) / (AX2 - AX1)); if (bx > 0) { ctx.beginPath(); ctx.moveTo(P.l, P.b); ctx.lineTo(P.l + (P.r - P.l) * snap(bx), P.b); ctx.stroke(); }
    // the bloom: the minds fill the area under the curve, growing out from the newest generation (clipped to the area)
    if (s >= BL_T0) {
      const cur = curveAt(f), [ox, oy] = pos(newest), dMax = Math.max(...BLOOM.map((c) => Math.hypot(c.x - ox, c.y - oy)));
      const gro = BLOOM.map((c, i) => snap((s - BL_T0 - BL_DUR * (Math.hypot(c.x - ox, c.y - oy) / dMax) * (0.85 + 0.15 * hash(i, 5))) / 0.3));
      const ins = BLOOM.map((c) => [[0, 10], [-22, 10], [22, 10], [0, 34]].some(([dx, dy]) => under(cur, c.x + dx, c.y + dy)));
      ctx.save(); ctx.beginPath(); ctx.moveTo(cur[0][0], P.b); for (const [x, y] of cur) ctx.lineTo(x, y); ctx.lineTo(cur[cur.length - 1][0], P.b); ctx.closePath(); ctx.clip();
      const ep2 = Math.floor(mt / 0.7), te2 = mt - ep2 * 0.7, k2 = snap(te2 / 0.17);
      ctx.lineWidth = 1;                                                                    // hairline links between neighbours, per epoch
      for (let a = 0; a < BLOOM.length; a++) { if (!ins[a] || gro[a] < 1) continue; for (let b = a + 1; b < BLOOM.length; b++) {
        if (!ins[b] || gro[b] < 1) continue; const A = BLOOM[a], B = BLOOM[b]; if (Math.hypot(A.x - B.x, A.y - B.y) > BL_SP * 1.3 || hash(a * 977 + b, ep2) > 0.4) continue;
        ctx.strokeStyle = INKS[1 + ((a + b + ep2) % 6)]; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + (B.x - A.x) * k2, A.y + (B.y - A.y) * k2); ctx.stroke(); } }
      ctx.globalAlpha = 1;
      BLOOM.forEach((c, i) => { if (!ins[i] || gro[i] <= 0) return; drawMind(ctx, bloomMinds[i], mt + i * 1.3, c.x, c.y, c.r * gro[i]); });
      // a bold relay hops across the grown field (a new path every 0.8 s, 0.09 s a hop)
      const live = BLOOM.map((c, i) => i).filter((i) => ins[i] && gro[i] >= 1);
      if (live.length > 4) {
        const re = Math.floor(s / 0.8), rt = s - re * 0.8, path = [live[Math.floor(hash(17, re) * live.length)]], hops = 4 + Math.floor(hash(19, re) * 4);
        while (path.length < hops) { const A = BLOOM[path[path.length - 1]]; let best = -1, bd = 1e9;
          for (const q of live) { if (path.includes(q)) continue; const d = Math.hypot(BLOOM[q].x - A.x, BLOOM[q].y - A.y) * (0.6 + hash(q * 5 + path.length, re)); if (d < bd) { bd = d; best = q; } }
          if (best < 0) break; path.push(best); }
        const shown = Math.min(path.length - 1, Math.floor(rt / 0.09)), ink = INKS[1 + Math.floor(hash(23, re) * 6)];
        ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.beginPath();
        for (let h = 0; h <= shown; h++) { const c = BLOOM[path[h]]; if (h) ctx.lineTo(c.x, c.y); else ctx.moveTo(c.x, c.y); } ctx.stroke();
        for (let h = 0; h <= shown; h++) { const c = BLOOM[path[h]]; ctx.fillRect(c.x - 5, c.y - 5, 10, 10); }
      }
      ctx.restore();
    }
    // the curve: all dashed (nothing here is measured), lime on a black keyline
    if (s >= T_SAY) {
      const pts: [number, number][] = [], k19 = Math.min(kH, LAND.length), n = 700;
      for (let i = 0; i <= n; i++) { const v = Math.pow(2, (k19 * i) / n); pts.push([xp(wOf(v)), yp(v)]); }
      if (vH > Math.pow(2, LAND.length)) { const v0 = Math.pow(2, LAND.length); for (let i = 1; i <= 120; i++) { const v = v0 + ((vH - v0) * i) / 120; pts.push([xp(wOf(v)), yp(v)]); } }
      ctx.save(); ctx.beginPath(); ctx.rect(P.l - 4, P.t - 60, P.r - P.l + 30, PH + 64); ctx.clip();
      const stroke = (c: string, lw: number, dash: number[]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.lineJoin = 'round'; ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
      stroke('#000', 8, []); stroke(INKS[1], 3, [14, 8]); ctx.setLineDash([]); ctx.restore();
    }
    // the generations: the newest 8 as live minds, older ones as squares that fall away down the curve
    const ep = Math.floor(mt / 0.8), te = mt - ep * 0.8, kk = snap(te / 0.17);
    const drawn: number[] = []; for (let g = Math.max(0, newest - 7); g <= newest; g++) drawn.push(g);
    ctx.lineWidth = 1;                                                                     // hairline links: form and break per epoch
    for (let a = 0; a < drawn.length; a++) for (let b = a + 1; b < drawn.length; b++) {
      if (hash(drawn[a] * 31 + drawn[b], ep) > 0.35) continue;
      const [ax, ay] = pos(drawn[a]), [bx2, by] = pos(drawn[b]); ctx.strokeStyle = INKS[1 + ((drawn[a] + drawn[b] + ep) % 6)]; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx2 - ax) * kk, ay + (by - ay) * kk); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let g = 0; g < Math.max(0, newest - 7); g++) { const [x, y] = pos(g); if (y > P.b + 6) continue; ctx.fillStyle = '#000'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = INKS[1 + (g % 6)]; ctx.fillRect(x - 2.5, y - 2.5, 5, 5); }
    for (const g of drawn) { const [x, y, r] = pos(g); if (r < 1) continue; drawMind(ctx, minds[g], mt + g * 1.7, x, y, r); }
    // the hand-over: a bold relay from the previous generation to each newborn
    for (let g = 1; g <= newest; g++) { const t = s - BORN[g]; if (t > 0.55) continue;
      const [ax, ay] = pos(g - 1), [bx2, by] = pos(g), q = snap(t / 0.2), ink = INKS[1 + ((g * 3) % 6)];
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx2 - ax) * q, ay + (by - ay) * q); ctx.stroke();
      ctx.fillRect(ax - 6, ay - 6, 12, 12); if (q >= 1) ctx.fillRect(bx2 - 6, by - 6, 12, 12); }
    // the ring and its comet (one lap = one generation's work); the trail lengthens with speed until it blurs into a ring
    if (ringOn > 0) {
      const R = rr * ringOn, A0 = -Math.PI / 2, th = TAB.th[f], w = (TAB.th[f] - TAB.th[Math.max(0, f - 1)]) * FPS;
      const at = (a: number): [number, number] => [rx + R * Math.cos(A0 + a), ry + R * flat * Math.sin(A0 + a)];
      ctx.strokeStyle = 'rgba(244,244,240,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(rx, ry, R, R * flat, 0, 0, Math.PI * 2); ctx.stroke();
      if (s >= T_RING) {
        const trail = Math.min(Math.max(w * 0.2, 0.5), Math.PI * 2 * 0.97), segs = 90, blur = c01((w - 15) / 25);
        for (let i = segs - 1; i >= 0; i--) {
          const a1 = th - (trail * i) / segs, a2 = th - (trail * (i + 1)) / segs, fr = 1 - i / segs, [x1, y1] = at(a1), [x2, y2] = at(a2);
          ctx.strokeStyle = INKS[6]; ctx.globalAlpha = Math.max(Math.pow(fr, 1.4), 0.7 * blur); ctx.lineWidth = 2 + 5 * fr + 2 * blur;
          ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x1, y1); ctx.stroke();
        }
        ctx.globalAlpha = 1; const [cx, cy] = at(th); ctx.fillStyle = '#000'; ctx.fillRect(cx - 10, cy - 10, 20, 20); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx - 7, cy - 7, 14, 14);
      }
    }
    // the head of the curve: the one pure white
    if (s >= T_SAY) { ctx.fillStyle = '#000'; ctx.fillRect(hx - 9, hy - 9, 18, 18); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(hx - 6, hy - 6, 12, 12); }
  }, [frame, minds, bloomMinds]); // eslint-disable-line

  // ---- type (≥ 24 px)
  const axA = c01((s - AX0) / (AX1 - AX0)), bxA = c01((s - AX1) / (AX2 - AX1));
  const lab = (t0: number, d = 0.2) => c01((s - t0) / d);
  const gNow = BORN.filter((b) => b <= s).length;                                // generation whose lap is running
  const lapGen = s < T_SUCC ? 1 : s < T_LAP2 ? 1 : gNow;
  const lapTxt = s < T_LAPTXT ? '' : lapGen <= LAPS.length ? `generation ${lapGen} · ${LAPS[lapGen - 1]}` : `generation ${LAPS.length} · ${LAPS[LAPS.length - 1]}`;
  const landed = LAND.filter((t) => t <= s).length, valTxt = times(Math.pow(2, landed));
  const lx = rx + rr + 30, right = lx + 420 < W - 40, labA = (1 - c01((s - T_LABOUT) / 0.2)) * lab(T_SAY);
  const steelFlash = s >= T_HDW && s < T_HDW + 1.0 ? 1 : 0;
  const KT: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
  const yl = yp(C), limA = c01((yl - (P.t - 10)) / 60);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%', position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={axA}>
        <text x={P.l - 90} y={96} fontFamily={F_NARRATOR} fontWeight={300} fontSize={34} fill={K.white} style={{fontStretch: '125%'}}>
          effective computing power of the <tspan fill={steelFlash ? STEEL : K.white} fontWeight={steelFlash ? 500 : 300}>same chips</tspan> <tspan fontFamily={F_MACHINE} fontSize={30}>(× start)</tspan></text>
        {LADDER.map((v) => { const h = v / yMax; if (h > 1.02 || h < 0.02) return null; const a = c01((h - 0.08) / 0.08); if (a <= 0) return null;
          return <Tag key={v} x={P.l - 16} y={yp(v) + 8} t={ladderTxt(v)} size={24} c={K.mist} mono anchor="end" />; })}
      </g>
      <g opacity={bxA}>
        {[[0, 'start'], [4, '1 month'], [8, '2 months'], [12, '3 months']].map(([w, t]) => <Tag key={t as string} x={xp(w as number)} y={P.b + 40} t={t as string} size={26} c={K.mist} mono anchor="middle" />)}
        </g>
      {/* the ring, the generation and its lap time, the value reached */}
      <KT x={right ? lx : rx - rr - 30} y={ry - 92} t="one lap = one generation's work" size={26} mono c={K.mist} anchor={right ? 'start' : 'end'} o={lab(T_SAY) * (1 - lab(T_KEYOUT, 0.3))} />
      {lapTxt && <KT x={right ? lx : rx - rr - 30} y={ry + 50} t={lapTxt} size={28} mono anchor={right ? 'start' : 'end'} o={labA} />}
      {landed > 0 && <KT x={hx + (hx < 1500 ? 24 : -24)} y={hy + 14} t={valTxt} size={42} mono anchor={hx < 1500 ? 'start' : 'end'} o={labA} />}
      {/* the limit */}
      {limA > 0 && <g opacity={limA}>
        <KT x={P.l + 30} y={yl + 46} t="limit of what these chips can do: unknown" size={32} c={STEEL} />
        <KT x={P.l + 30} y={yl + 82} t="drawn at ×1 million, the low end of published estimates" size={26} c={STEEL} mono /></g>}
      {/* caption: illustrative, and the two assumptions */}
      {['Illustrative model, not a forecast · after Forethought (Eth & Davidson 2025), Epoch · x: time since the loop starts · linear axes',
        'Assumption: each improvement takes half as long as the last (the fast end of estimates)',
        'Assumption: the limit drawn at ×1 million (the low end of published estimates); where it really lies is unknown'].map((t, i) =>
        <text key={i} x={P.l - 90} y={128 + i * 22} fontFamily={F_MACHINE} fontSize={17} fill={K.mist}>{t}</text>)}   {/* G9: under the axis title, not in the subtitle band */}
    </Svg>
  </AbsoluteFill>;
};
