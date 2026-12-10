// SUPERSEDED (10 Dec, Geoff picked option A): kept for reference only, not imported. The film uses Premise.tsx.
// B1-B5 (L19-L21) "The bend" v09 (docs/design_premise.md, docs/design_curves.md): one continuous shot from the Part One card to B6.
// Geoff (after v06/v08): the curves didn't contain the singularity; one cohesive story; the web lagged and didn't move.
// v09 tells ONE story in The climb's grammar (sectionA/FeedbackLoop.tsx):
//  - "2027": a lime band opens at 2027 ("the climb") and a lens pops out of it: The climb in miniature, its own axes (weeks; × the
//    same chips), lime dashed 3 px on a black keyline, white square head with its ring and comet, generations as live minds. It
//    runs flat, then the wall, and slams into "limit of today's chips" as "2028-29" lands; the band ends at 2029.5, the typical
//    run's superintelligence. The minds then bloom under it (as in A), alive through the hold.
//  - Before "slip" the lens folds back into the band and a bold relay hands the baton to the white chip curve's head: from here
//    the physical world sets the pace. On L21 the chip curve (simulation, white dashed) runs to 2040 as the axes zoom outward
//    ("after the climb: chips and power set the pace"); the band stays as a sliver at 2027-29.
//  - The machine fill is The climb's: live minds ON the line (newest six as minds sized by height, older as squares, a hand-over
//    relay to each newborn, a crest relay hopping into the head) and a bloom of minds filling the area under the line, all
//    computed from the line's current head every frame (no lag), on a clock that speeds up while the line climbs.
// Honest labels: chip curve = simulation (v5, Pact typical good run 4316); the climb = illustrative model, own scale, not a forecast.
// Forecasters' bracket: not shown (aifutures.org does not support "all ... 2027"; the premise dates stand as "this film's premise").
// Numbers: data/wg5_compute.json (v5 Pact: all-run 10/50/90% and run 4316; tools/data/export_wg5_runs.py; × today = ÷ medoid[0]).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_NARRATOR, FPS, H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {buildMind, drawMind} from '../abstract/Neural';
import {Caption, INKS, cue, hash, lin, lineStart, smooth, snap, useCanvas, useT} from './kit';
import {CLIMB, CURVE, DASH, TODAY_TAG, climbW} from '../charts/curves';
import {C, Dot, GridAreas, GridTags, N, Y, at, drawGrid, gridCues, makeDots, ratio} from './SimRuns';

const STEEL = '#AFB7C2', MISTC = '#A8895C', AXW = '#6B5546', INK_W = CURVE.compute.ink, LIME = CLIMB.ink;
const PL = 200, PR = 1720, PT = 250, Y0 = 840, PH = Y0 - PT, X0 = 2026.5;
const TODAY = 2026 + 11.5 / 12;
const BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
/** the typical run (medoid), × today; flat at ×1 from the marker to the 2027 Q1 base; log-interpolated between quarters */
const val = (yr: number) => { if (yr <= Y[0]) return 1; const t = (yr - Y[0]) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : v < 100 ? '×' + Math.round(v) : '×' + (Number(v.toPrecision(3))).toLocaleString('en-US');
// fan samples: today, then each quarter 2027 .. 2040
const XS = [TODAY, ...Array.from({length: 53}, (_, k) => 2027 + k / 4)], NK = XS.length;
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
const DIG = 0.56;                               // digit advance (em) of Archivo at wdth 125, weight 300

// ---- the climb band: 2027 (the automated researcher) -> 2029.5 (the typical run's superintelligence, medoid) ----
const BAND0 = 2027, BAND1 = 2029.5;
// ---- the lens: The climb's own chart in miniature (x = weeks since the loop starts, y = × the same chips) ----
const LX0 = 1170, LX1 = 1700, LY0 = PT, LY1 = 574, LL = 1204, LR = 1672, LT = 336, LB = 532, LVMAX = 1.15e6;
const lx = (w: number) => LL + (w / CLIMB.wMax) * (LR - LL), ly = (v: number) => LB - (v / LVMAX) * (LB - LT);
const LIMY = ly(CLIMB.limit);
const LENS = (() => {                           // A's final shape: flat, the wall, the hook into the limit; arc-length parametrised
  const v: number[] = [], x: number[] = [], y: number[] = [], arc: number[] = [], kE = 19.9, n = 500;
  for (let i = 0; i <= n; i++) v.push(Math.pow(2, (kE * i) / n));
  const v0 = Math.pow(2, kE); for (let i = 1; i <= 60; i++) v.push(v0 + ((0.99e6 - v0) * i) / 60);
  let acc = 0;
  v.forEach((vv, i) => { x.push(lx(climbW(vv))); y.push(ly(vv)); if (i) acc += Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]); arc.push(acc); });
  return {v, x, y, arc: arc.map((a) => a / acc)};
})();
const lensAt = (a: number) => {                 // head at arc fraction a: [x, y, v, index]
  const A = LENS.arc; let lo = 0, hi = A.length - 1; if (a >= 1) return [LENS.x[hi], LENS.y[hi], LENS.v[hi], hi] as const;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= a) lo = m; else hi = m; }
  const u = A[hi] > A[lo] ? (a - A[lo]) / (A[hi] - A[lo]) : 0;
  return [LENS.x[lo] + (LENS.x[hi] - LENS.x[lo]) * u, LENS.y[lo] + (LENS.y[hi] - LENS.y[lo]) * u, LENS.v[lo] + (LENS.v[hi] - LENS.v[lo]) * u, lo] as const;
};
const lensUnder = (x: number, y: number) => {   // below the climb's final curve (A's bloom test)
  const X = LENS.x; if (x < X[0] || x > X[X.length - 1] || y > LB) return false;
  let lo = 0, hi = X.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (X[m] <= x) lo = m; else hi = m; }
  const cy = X[hi] > X[lo] ? LENS.y[lo] + ((LENS.y[hi] - LENS.y[lo]) * (x - X[lo])) / (X[hi] - X[lo]) : Math.min(LENS.y[lo], LENS.y[hi]);
  return y >= cy;
};
const LGF = Array.from({length: 9}, (_, j) => j / 8);   // the lens's generations, born as the head passes
type Cell = {x: number; y: number; r: number; seed: number};
const LCELLS: Cell[] = (() => { const out: Cell[] = [], sp = 22;
  for (let j = 0; LB - 8 - j * sp * 0.87 > LIMY - 10; j++) for (let i = 0; LL + i * sp < LR + sp; i++) {
    const x = LL + i * sp + (j % 2) * sp * 0.5 + (hash(i, j * 5 + 1) - 0.5) * 8, y = LB - 8 - j * sp * 0.87 + (hash(i, j * 5 + 2) - 0.5) * 6;
    if ([[0, 4], [-8, 4], [8, 4], [0, 12]].some(([dx, dy]) => lensUnder(x + dx, y + dy))) out.push({x, y, r: 12 + 5 * hash(i, j * 5 + 3), seed: 8300 + i * 53 + j * 11});
  } return out; })();
// ---- the chip curve's fill: a hex field of live minds (A's bloom), shown under the line's current head ----
const SP = 64;
const CELLS: Cell[] = (() => { const out: Cell[] = [];
  for (let j = 0; Y0 - 16 - j * SP * 0.87 > PT - 20; j++) for (let i = 0; PL + i * SP < PR + SP; i++)
    out.push({x: PL + i * SP + (j % 2) * SP * 0.5 + (hash(i, j * 7 + 1) - 0.5) * 26, y: Y0 - 16 - j * SP * 0.87 + (hash(i, j * 7 + 2) - 0.5) * 20, r: 36 + 16 * hash(i, j * 7 + 3), seed: 7100 + i * 131 + j * 17});
  return out; })();
const OFF = [[0, 10], [-20, 10], [20, 10], [0, 30]];
// minds on the line: one per half-year from today, born as the pen passes
const U = [TODAY, ...Array.from({length: 26}, (_, k) => 2027.5 + k / 2)];

export const Premise: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // ---- cues (absolute Part One seconds) ----
  const c27 = cue('L19', '2027'), cSup = cue('L19', 'super'), c28 = cue('L19', '2028'), c29 = cue('L19', '2029'), c29e = cue('L19', '2029', 1, true);
  const cSlip = cue('L19', 'slip'), cL21 = lineStart('L21'), c2040 = cue('L21', 'twenty');
  const c4k = cue('L21', 'ten'), cShock = cue('L21', 'shocks'), cM = cue('L21', 'simulation', 2), gc = gridCues();
  const zEnd = cL21 + 3.25;                     // x window and label shrink: 207.95 -> 211.2
  const cHold = zEnd;
  const tSlam = c29e + 0.1, tFold = cSlip - 1.0; // the climb slams into the limit as "2028-29" completes; the lens folds before "slip"

  // ---- scales (pure functions of T) ----
  const penAt = (T: number) => T < c27 - 0.25 ? TODAY : T < c27 ? TODAY + (2027 - TODAY) * lin(T, c27 - 0.25, c27) : T < c28 ? 2027 + lin(T, c27, c28)
    : T < c29e ? 2028 + 2 * (1 - Math.pow(1 - lin(T, c28, c29e), 1.3)) : T < cL21 ? 2030 : 2030 + 10 * smooth(lin(T, cL21, c2040 + 0.05));
  const x1At = (T: number) => 2032.5 + 8 * smooth(lin(T, cL21, zEnd));
  const yMaxAt = (T: number) => Math.max(6, val(penAt(T)) / 0.55);
  const xrAt = (T: number) => 2040 - (2040 - TODAY) * smooth(lin(T, cM, cM + 0.9));
  const climbA = (T: number) => { const q = lin(T, c27 + 0.1, tSlam); return 0.2 * q + 0.8 * q * q * q; };
  const pen = penAt(T);
  const zk = smooth(lin(T, cL21, zEnd));
  const x1 = x1At(T);
  const yMax = yMaxAt(T);
  const xp = (x: number) => PL + ((x - X0) / (x1 - X0)) * (PR - PL);
  const yp = (v: number) => Y0 - (v / yMax) * PH;
  const morph = smooth(lin(T, cM, cM + 0.7)), mo = 1 - morph;          // axes, labels and ink leave as the runs fly
  const push = 1 + 0.04 * (T - t0) / (lineStart('L23') - t0);

  // ---- data, built once ----
  const dots = useMemo(makeDots, []);
  const nF = Math.ceil((lineStart('L23') - t0) * FPS) + 4;
  const fi = Math.max(0, Math.min(nF - 1, Math.round((T - t0) * FPS)));
  // the minds' clock runs faster while the curve climbs (tempo = 1.25 + the pen's log-growth and year speed per second, ≤ 3.6), plus
  // the climb's own rush in the lens; integrated per frame so it never jumps, and still alive in every hold
  const TB = useMemo(() => {
    const tau = new Float64Array(nF), h = 0.5 / FPS, NC = CELLS.length, g = new Float32Array(nF * NC);
    let acc = 0;
    const gc0 = new Float32Array(NC);
    for (let f = 0; f < nF; f++) {
      const t = t0 + f / FPS, pa = penAt(t - h), pb = penAt(t + h);
      const gr = (Math.log(val(pb)) - Math.log(val(pa))) / (2 * h), y = (pb - pa) / (2 * h), cl = (climbA(t + h) - climbA(t - h)) / (2 * h);
      tau[f] = acc; acc += Math.min(3.6, 1.25 + 1.6 * gr + 0.4 * y + 2.0 * cl) / FPS;
      // which field cells lie under the line's current head (this frame's scales), growing in / out in 0.2 s
      const pn = penAt(t), X1 = x1At(t), YM = yMaxAt(t), uE = Math.min(pn, xrAt(t));
      for (let c = 0; c < NC; c++) {
        let ins = false;
        if (uE > TODAY) for (const [dx, dy] of OFF) {
          const X = CELLS[c].x + dx, Yy = CELLS[c].y + dy, u = X0 + ((X - PL) / (PR - PL)) * (X1 - X0);
          if (u < TODAY || u > uE || Yy > Y0) continue;
          if (Yy >= Y0 - (val(u) / YM) * PH) { ins = true; break; }
        }
        gc0[c] = Math.max(0, Math.min(1, gc0[c] + (ins ? 1 : -1) / (0.2 * FPS)));
        g[f * NC + c] = gc0[c];
      }
    }
    // birth times: line minds as the pen passes them; the lens's generations as its head passes them
    const bornU = U.map((u, j) => { if (j === 0) return -1e9; for (let f = 0; f < nF; f++) if (penAt(t0 + f / FPS) >= u) return t0 + f / FPS; return 1e9; });
    const bornL = LGF.map((a) => { for (let f = 0; f < nF; f++) if (climbA(t0 + f / FPS) >= a - 1e-9 && t0 + f / FPS >= c27 + 0.1) return t0 + f / FPS; return 1e9; });
    return {tau, g, bornU, bornL};
  }, [t0]);  // eslint-disable-line react-hooks/exhaustive-deps
  const s = TB.tau[fi], mt = 6 + s;
  const minds = useMemo(() => U.map((_, j) => buildMind(3100 + j * 977, j === 0 ? 900 : 460, j === 0 ? 1600 : 900, 120, true)), []);
  const fieldMinds = useMemo(() => CELLS.map((c) => buildMind(c.seed, 300, 520, 120, true)), []);
  const lensMinds = useMemo(() => LGF.map((_, j) => buildMind(5100 + j * 613, 260, 420, 120, true)), []);
  const lensField = useMemo(() => LCELLS.map((c) => buildMind(c.seed, 140, 220, 120, true)), []);
  const off = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  const fan = useMemo(() => {
    const base = new Float32Array(N * NK), kink = new Float32Array(N * NK);
    for (let i = 0; i < N; i++) {
      const d: Dot = dots[i];
      for (let k = 0; k < NK; k++) {
        const x = XS[k]; if (k === 0) { base[i * NK] = 1; continue; }
        const spread = (x - 2027) / 13, q = Math.min(0.99, Math.max(0.01, d.q + 0.05 * spread * Math.sin(d.w1 + x * d.w2 * 1.3)));
        base[i * NK + k] = (at(C.s50, x) * Math.exp(ratio(q, x))) / BASE;
      }
      // a shock: the run holds flat for 2-4 quarters, then snaps back to its path (illustrative; per-run traces not stored)
      const ks = 5 + Math.floor(hash(i, 3) * 36), hq = 2 + Math.floor(hash(i, 4) * 3);
      for (let k = 0; k < NK; k++) kink[i * NK + k] = k > ks && k <= ks + hq ? base[i * NK + ks] : base[i * NK + k];
    }
    return {base, kink};
  }, [dots]);

  // ---- the lens state ----
  const la = climbA(T);
  const lOpen = snap(lin(T, c27 - 0.1, c27 + 0.35)), lFold = smooth(lin(T, tFold, tFold + 0.7)), lk = lOpen * (1 - lFold);
  const AX = xp(BAND1), AY = PT;                // the lens grows out of (and folds back into) the band's top-right corner
  const lmap = (x: number, y: number): [number, number] => [AX + (x - AX) * lk, AY + (y - AY) * lk];
  const slamK = snap((T - tSlam) / (4 / FPS));

  // ---- canvas ----
  const canvas = useCanvas((ctx) => {
    const xr = xrAt(T), uEnd = Math.min(Math.max(pen, TODAY + 0.02), xr);
    const inkA = (1 - 0.65 * smooth(lin(T, c4k, c4k + 0.6))) * mo;
    // 1. the climb band (lime tint, period shading), its right edge following the lens's head until the slam
    const bA = snap(lin(T, c27 - 0.1, c27 + 0.3)) * mo * (1 - 0.4 * smooth(lin(T, c4k, c4k + 0.6)));
    if (bA > 0.01) {
      const bR = BAND0 + (BAND1 - BAND0) * Math.max(la, T > tSlam ? 1 : 0), xa = xp(BAND0), xb = xp(bR);
      ctx.globalAlpha = 0.045 * bA; ctx.fillStyle = LIME; ctx.fillRect(xa, PT, xb - xa, Y0 - PT);
      ctx.globalAlpha = 0.45 * bA; ctx.strokeStyle = LIME; ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(xa, Y0); ctx.lineTo(xa, PT); ctx.lineTo(xb, PT); ctx.lineTo(xb, Y0); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // the line's current outline, in pixels (from today to the head) -> the area every machine mark is bound to
    const pts: [number, number][] = [[xp(TODAY), yp(1)]];
    for (let x = 2027; x < uEnd; x += 1 / 24) pts.push([xp(x), yp(val(x))]);
    pts.push([xp(uEnd), yp(val(uEnd))]);
    // 2. the field: A's bloom, minds filling the area under the line up to its head, clipped at the line
    const NC = CELLS.length, gr = (c: number) => snap(TB.g[fi * NC + c]);
    if (uEnd > TODAY + 0.01 && mo > 0.01) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0], Y0); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.lineTo(pts[pts.length - 1][0], Y0); ctx.closePath(); ctx.clip();
      const ep = Math.floor(mt / 0.7), k2 = snap((mt - ep * 0.7) / 0.17);
      ctx.lineWidth = 1;
      for (let a = 0; a < NC; a++) { if (gr(a) < 1) continue; for (let b = a + 1; b < NC; b++) {
        if (gr(b) < 1) continue; const A = CELLS[a], B = CELLS[b]; if (Math.hypot(A.x - B.x, A.y - B.y) > SP * 1.3 || hash(a * 977 + b, ep) > 0.4) continue;
        ctx.strokeStyle = INKS[1 + ((a + b + ep) % 6)]; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + (B.x - A.x) * k2, A.y + (B.y - A.y) * k2); ctx.stroke(); } }
      ctx.globalAlpha = 1;
      for (let c = 0; c < NC; c++) { const q = gr(c); if (q <= 0.02) continue; drawMind(ctx, fieldMinds[c], mt + c * 1.3, CELLS[c].x, CELLS[c].y, CELLS[c].r * q); }
      // a bold relay hops across the grown field (a new path every 0.8 s of the clock, 0.09 s a hop)
      const live: number[] = []; for (let c = 0; c < NC; c++) if (gr(c) >= 1) live.push(c);
      if (live.length > 3) {
        const re = Math.floor(mt / 0.8), rt = mt - re * 0.8, path = [live[Math.floor(hash(17, re) * live.length)]], hops = 4 + Math.floor(hash(19, re) * 4);
        while (path.length < hops) { const A = CELLS[path[path.length - 1]]; let best = -1, bd = 1e9;
          for (const q of live) { if (path.includes(q)) continue; const d = Math.hypot(CELLS[q].x - A.x, CELLS[q].y - A.y) * (0.6 + hash(q * 5 + path.length, re)); if (d < bd) { bd = d; best = q; } }
          if (best < 0 || bd > SP * 2.2) break; path.push(best); }
        const shown = Math.min(path.length - 1, Math.floor(rt / 0.09)), ink = INKS[1 + Math.floor(hash(23, re) * 6)];
        ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.beginPath();
        for (let h = 0; h <= shown; h++) { const c = CELLS[path[h]]; if (h) ctx.lineTo(c.x, c.y); else ctx.moveTo(c.x, c.y); } ctx.stroke();
        for (let h = 0; h <= shown; h++) { const c = CELLS[path[h]]; ctx.fillRect(c.x - 5, c.y - 5, 10, 10); }
      }
      if (inkA < 0.999) { ctx.globalAlpha = 1 - inkA; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }   // dims under the fan
      ctx.restore();
    }
    // 3. slip ghost: dashed mist copy of the curve, sliding two years right; fades by 208.5
    const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = 0.6 * snap(lin(T, cSlip, cSlip + 0.3)) * (1 - smooth(lin(T, cL21, 208.5)));
    if (gA > 0.01) {
      ctx.globalAlpha = gA; ctx.strokeStyle = MISTC; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.beginPath();
      for (let x = TODAY; x <= 2030.001; x += 1 / 24) { const X = xp(x + 2 * slide), Yy = yp(val(x)); x === TODAY ? ctx.moveTo(X, Yy) : ctx.lineTo(X, Yy); }
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // 4. the 10,000 runs: four waves of white hairlines (α 0.035), kinks on "shocks", retracting as their ends fly
    const retract = smooth(lin(T, cM, cM + 0.9));
    if (T >= c4k && retract < 1) {
      const PX = XS.map(xp);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,244,240,0.035)';
      for (let w = 0; w < 4; w++) {
        const pw = smooth(lin(T, c4k + w * 0.4, c4k + w * 0.4 + 1.0)); if (pw <= 0) continue;
        const xe = Math.min(TODAY + (2040 - TODAY) * pw, xr);
        const kb = snap(lin(T, cShock + w * 0.12, cShock + w * 0.12 + 4 / 24));
        let kmax = 0; while (kmax + 1 < NK && XS[kmax + 1] <= xe) kmax++;
        const fr = kmax + 1 < NK ? (xe - XS[kmax]) / (XS[kmax + 1] - XS[kmax]) : 0;
        ctx.beginPath();
        for (let i = w * N / 4; i < (w + 1) * N / 4; i++) {
          const o = i * NK;
          for (let k = 0; k <= kmax; k++) { const v = fan.base[o + k] + (fan.kink[o + k] - fan.base[o + k]) * kb, Yy = yp(v); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); }
          if (fr > 0) { const a = fan.base[o + kmax] + (fan.kink[o + kmax] - fan.base[o + kmax]) * kb, b = fan.base[o + kmax + 1] + (fan.kink[o + kmax + 1] - fan.base[o + kmax + 1]) * kb; ctx.lineTo(PX[kmax] + (PX[kmax + 1] - PX[kmax]) * fr, yp(a + (b - a) * fr)); }
        }
        ctx.stroke();
      }
    }
    // 5. the typical run: white (compute), dashed from today (simulation), The climb's weight (3 px on an 8 px keyline)
    const xEnd = Math.min(pen, xr);
    if (T >= c27 - 0.25 && xEnd > TODAY && retract < 1) {
      ctx.strokeStyle = '#000'; ctx.lineWidth = CLIMB.key; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.85; ctx.beginPath();
      ctx.moveTo(xp(TODAY), yp(1)); for (let x = 2027; x < xEnd; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x))); ctx.lineTo(xp(xEnd), yp(val(xEnd))); ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = INK_W; ctx.lineWidth = CLIMB.lw; ctx.setLineDash(DASH.simulated); ctx.lineDashOffset = 0; ctx.stroke(); ctx.setLineDash([]);
    }
    // 6. minds ON the line (The climb's generations): newest six as live minds sized by height, older as squares; links form and
    //    break per epoch; a hand-over relay to each newborn; a crest relay hops along them into the head. Drawn off-screen so the
    //    whole layer can dim under the fan.
    const oc = off.getContext('2d')!; oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W, H);
    const born = U.map((u, j) => TB.bornU[j] <= T && u <= xr + 1e-6);
    const idx: number[] = []; born.forEach((b, j) => { if (b) idx.push(j); });
    if (idx.length && mo > 0.01) {
      const spacing = Math.abs(xp(2028) - xp(2027.5));
      const pos = (j: number): [number, number, number] => {
        const u = U[j], h = val(u) / yMax, gro = j === 0 ? 1 : snap((T - TB.bornU[j]) / 0.17);
        const R = j === 0 && T < c27 + 0.6 ? 40 - 16 * snap(lin(T, c27, c27 + 0.6)) : Math.min(0.46 * spacing, 16 + 44 * Math.sqrt(Math.min(h, 0.5) / 0.5));
        return [xp(u), yp(val(u)), Math.max(8, R) * gro];
      };
      const newest = idx[idx.length - 1], drawn = idx.slice(-6), older = idx.slice(0, -6);
      const ep = Math.floor(mt / 0.8), kk = snap((mt - ep * 0.8) / 0.17);
      oc.lineWidth = 1;
      const all = idx.slice(-9);
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        if (b - a > 3 || hash(all[a] * 31 + all[b], ep) > 0.45) continue;
        const [ax, ay] = pos(all[a]), [bx, by] = pos(all[b]); oc.strokeStyle = INKS[1 + ((all[a] + all[b] + ep) % 6)]; oc.globalAlpha = 0.5;
        oc.beginPath(); oc.moveTo(ax, ay); oc.lineTo(ax + (bx - ax) * kk, ay + (by - ay) * kk); oc.stroke();
      }
      oc.globalAlpha = 1;
      for (const j of older) { const [x, y] = pos(j); oc.fillStyle = '#000'; oc.fillRect(x - 5, y - 5, 10, 10); oc.fillStyle = INKS[1 + (j % 6)]; oc.fillRect(x - 3, y - 3, 6, 6); }
      for (const j of drawn) { const [x, y, r] = pos(j); if (r >= 1) drawMind(oc, minds[j], mt + j * 1.7, x, y, r); }
      // hand-over: a bold relay from the previous mind to each newborn (0.55 s)
      for (const j of idx) { if (j === 0) continue; const t = T - TB.bornU[j]; if (t > 0.55) continue;
        const [ax, ay] = pos(j - 1), [bx, by] = pos(j), q = snap(t / 0.2), ink = INKS[1 + ((j * 3) % 6)];
        oc.strokeStyle = ink; oc.fillStyle = ink; oc.lineWidth = 3; oc.beginPath(); oc.moveTo(ax, ay); oc.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q); oc.stroke();
        oc.fillRect(ax - 6, ay - 6, 12, 12); if (q >= 1) oc.fillRect(bx - 6, by - 6, 12, 12); }
      // crest relay: every 0.9 s of the clock a bold relay runs along the newest minds and into the head
      const ce = Math.floor(mt / 0.9), ct = mt - ce * 0.9, chain = idx.slice(-(3 + Math.floor(hash(29, ce) * 4))).map((j) => pos(j));
      if (T < cM) chain.push([xp(xEnd), yp(val(xEnd)), 0]);
      if (chain.length > 1) {
        const shown = Math.min(chain.length - 1, Math.floor(ct / 0.09)), ink = INKS[1 + Math.floor(hash(31, ce) * 6)];
        oc.strokeStyle = ink; oc.fillStyle = ink; oc.lineWidth = 3; oc.beginPath();
        for (let h = 0; h <= shown; h++) { const [x, y] = chain[h]; if (h) oc.lineTo(x, y); else oc.moveTo(x, y); } oc.stroke();
        for (let h = 0; h <= shown; h++) { const [x, y] = chain[h]; oc.fillRect(x - 5, y - 5, 10, 10); }
      }
      void newest;
      ctx.globalAlpha = inkA; ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
    }
    // 7. the head: The climb's white square (rides the pen from today, frame 0)
    if (T < cM) { const hx = xp(xEnd), hy = yp(val(xEnd)); ctx.fillStyle = '#000'; ctx.fillRect(hx - 9, hy - 9, 18, 18); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(hx - 6, hy - 6, 12, 12); }
    // 8. the lens: The climb in miniature, popping out of the band's corner (own axes; illustrative)
    if (lk > 0.005) {
      oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W, H);
      oc.setTransform(lk, 0, 0, lk, AX * (1 - lk), AY * (1 - lk));
      oc.fillStyle = '#000'; oc.fillRect(LX0, LY0, LX1 - LX0, LY1 - LY0);
      oc.strokeStyle = LIME; oc.globalAlpha = 0.55; oc.lineWidth = 1; oc.strokeRect(LX0 + 0.5, LY0 + 0.5, LX1 - LX0 - 1, LY1 - LY0 - 1); oc.globalAlpha = 1;
      // axes (A's warm hairlines), the limit with its "unknown" hatch
      oc.strokeStyle = AXW; oc.lineWidth = 1.5; oc.beginPath(); oc.moveTo(LL, LT - 14); oc.lineTo(LL, LB); oc.lineTo(LR, LB); oc.stroke();
      oc.save(); oc.beginPath(); oc.rect(LL, LT - 16, LR - LL, LIMY - LT + 16); oc.clip(); oc.strokeStyle = '#7A8498'; oc.globalAlpha = 0.4; oc.lineWidth = 1;
      for (let x = LL - 200; x < LR + 20; x += 12) { oc.beginPath(); oc.moveTo(x, LIMY); oc.lineTo(x + 200, LIMY - 200); oc.stroke(); }
      oc.restore(); oc.globalAlpha = 1;
      const flash = T >= tSlam && T < tSlam + 0.5 ? 1 - smooth(lin(T, tSlam + 0.2, tSlam + 0.5)) : 0;
      oc.strokeStyle = STEEL; oc.lineWidth = 2 + 3 * flash; oc.beginPath(); oc.moveTo(LL, LIMY); oc.lineTo(LR, LIMY); oc.stroke();
      const lmt = mt + 4 * la, [hx, hy, hv, hi] = lensAt(la);
      // the bloom after the slam: minds fill the area under the curve, growing out from the head (as in A)
      if (T > tSlam) {
        oc.save(); oc.beginPath(); oc.moveTo(LENS.x[0], LB); for (let i = 0; i < LENS.x.length; i++) oc.lineTo(LENS.x[i], LENS.y[i]); oc.lineTo(LENS.x[LENS.x.length - 1], LB); oc.closePath(); oc.clip();
        const dMax = Math.max(...LCELLS.map((c) => Math.hypot(c.x - hx, c.y - hy)));
        LCELLS.forEach((c, i) => { const q = snap((T - tSlam - 0.04 - 0.8 * (Math.hypot(c.x - hx, c.y - hy) / dMax) * (0.85 + 0.15 * hash(i, 5))) / 0.3);
          if (q > 0.02) drawMind(oc, lensField[i], lmt + i * 1.3, c.x, c.y, c.r * q); });
        const re = Math.floor(lmt / 0.8), rt = lmt - re * 0.8, n = LCELLS.length;
        if (n > 4 && T > tSlam + 1.2) { const path = [Math.floor(hash(17, re) * n)];
          while (path.length < 5) { const A = LCELLS[path[path.length - 1]]; let best = -1, bd = 1e9;
            for (let q = 0; q < n; q++) { if (path.includes(q)) continue; const d = Math.hypot(LCELLS[q].x - A.x, LCELLS[q].y - A.y) * (0.6 + hash(q * 5 + path.length, re)); if (d < bd) { bd = d; best = q; } }
            if (best < 0) break; path.push(best); }
          const shown = Math.min(path.length - 1, Math.floor(rt / 0.09)), ink = INKS[1 + Math.floor(hash(23, re) * 6)];
          oc.strokeStyle = ink; oc.fillStyle = ink; oc.lineWidth = 2; oc.beginPath();
          for (let h = 0; h <= shown; h++) { const c = LCELLS[path[h]]; if (h) oc.lineTo(c.x, c.y); else oc.moveTo(c.x, c.y); } oc.stroke();
          for (let h = 0; h <= shown; h++) { const c = LCELLS[path[h]]; oc.fillRect(c.x - 3, c.y - 3, 6, 6); } }
        oc.restore();
      }
      // the curve, drawn to the head: lime dashed on a black keyline
      if (T >= c27 + 0.1) {
        oc.beginPath(); oc.moveTo(LENS.x[0], LENS.y[0]); for (let i = 1; i <= hi; i++) oc.lineTo(LENS.x[i], LENS.y[i]); oc.lineTo(hx, hy);
        oc.lineJoin = 'round'; oc.strokeStyle = '#000'; oc.lineWidth = CLIMB.key; oc.stroke();
        oc.strokeStyle = LIME; oc.lineWidth = CLIMB.lw; oc.setLineDash(CLIMB.dash); oc.stroke(); oc.setLineDash([]);
      }
      // generations: born where the head passes; newest five as live minds, older as squares; links per epoch; hand-over relays
      const gp = (j: number): [number, number] => { const [x, y] = lensAt(LGF[j]); return [x, y]; };
      const gb = LGF.map((_, j) => TB.bornL[j] <= T), gl: number[] = []; gb.forEach((b, j) => { if (b) gl.push(j); });
      const gd = gl.slice(-5), go = gl.slice(0, -5), lep = Math.floor(lmt / 0.8), lkk = snap((lmt - lep * 0.8) / 0.17);
      oc.lineWidth = 1;
      for (let a = 0; a < gl.length; a++) for (let b = a + 1; b < gl.length; b++) { if (b - a > 2 || hash(gl[a] * 31 + gl[b], lep) > 0.55) continue;
        const [ax, ay] = gp(gl[a]), [bx, by] = gp(gl[b]); oc.strokeStyle = INKS[1 + ((gl[a] + gl[b] + lep) % 6)]; oc.globalAlpha = 0.45;
        oc.beginPath(); oc.moveTo(ax, ay); oc.lineTo(ax + (bx - ax) * lkk, ay + (by - ay) * lkk); oc.stroke(); }
      oc.globalAlpha = 1;
      for (const j of go) { const [x, y] = gp(j); oc.fillStyle = '#000'; oc.fillRect(x - 4, y - 4, 8, 8); oc.fillStyle = INKS[1 + (j % 6)]; oc.fillRect(x - 2.5, y - 2.5, 5, 5); }
      for (const j of gd) { const [x, y] = gp(j), r = (12 + 1.6 * j) * snap((T - TB.bornL[j]) / 0.17); if (r >= 1) drawMind(oc, lensMinds[j], lmt + j * 1.7, x, y, r); }
      for (const j of gl) { if (j === 0) continue; const t = T - TB.bornL[j]; if (t > 0.45) continue;
        const [ax, ay] = gp(j - 1), [bx, by] = gp(j), q = snap(t / 0.18), ink = INKS[1 + ((j * 3) % 6)];
        oc.strokeStyle = ink; oc.fillStyle = ink; oc.lineWidth = 2.5; oc.beginPath(); oc.moveTo(ax, ay); oc.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q); oc.stroke();
        oc.fillRect(ax - 4, ay - 4, 8, 8); if (q >= 1) oc.fillRect(bx - 4, by - 4, 8, 8); }
      // the ring and its comet (one lap = one doubling); flattens at the slam, as in A
      if (T >= c27 + 0.1) {
        const th = T <= tSlam ? 2 * Math.PI * Math.log2(Math.max(1, hv)) : 2 * Math.PI * 19.93 + (2 * Math.PI * (T - tSlam)) / 1.8;
        const R = 17, flat = 1 - 0.75 * slamK, A0 = -Math.PI / 2, trail = Math.min(0.5 + 5.6 * la * la, Math.PI * 2 * 0.97) * (1 - 0.6 * slamK);
        const ptA = (a: number): [number, number] => [hx + R * Math.cos(A0 + a), hy + R * flat * Math.sin(A0 + a)];
        oc.strokeStyle = 'rgba(244,244,240,0.25)'; oc.lineWidth = 1; oc.beginPath(); oc.ellipse(hx, hy, R, R * flat, 0, 0, Math.PI * 2); oc.stroke();
        for (let i = 23; i >= 0; i--) { const a1 = th - (trail * i) / 24, a2 = th - (trail * (i + 1)) / 24, fr = 1 - i / 24, [x1, y1] = ptA(a1), [x2, y2] = ptA(a2);
          oc.strokeStyle = INKS[6]; oc.globalAlpha = Math.pow(fr, 1.4); oc.lineWidth = 1.5 + 3 * fr; oc.beginPath(); oc.moveTo(x2, y2); oc.lineTo(x1, y1); oc.stroke(); }
        oc.globalAlpha = 1; oc.fillStyle = '#000'; oc.fillRect(hx - 8, hy - 8, 16, 16); oc.fillStyle = '#FFFFFF'; oc.fillRect(hx - 5, hy - 5, 10, 10);
      }
      ctx.globalAlpha = Math.min(1, lk * 1.4) * mo; ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
      oc.setTransform(1, 0, 0, 1, 0, 0);
    }
    // 9. the baton: as the lens folds, a bold lime relay runs from the climb's head to the chip curve's head
    if (T >= tFold && T < tFold + 1.0) {
      const [hx, hy] = lensAt(1), [ax, ay] = lmap(hx, hy), bx = xp(xEnd), by = yp(val(xEnd)), q = snap((T - tFold) / 0.3), fa = 1 - smooth(lin(T, tFold + 0.6, tFold + 1.0));
      ctx.globalAlpha = fa; ctx.strokeStyle = LIME; ctx.fillStyle = LIME; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q); ctx.stroke();
      ctx.fillRect(ax - 6, ay - 6, 12, 12); if (q >= 1) ctx.fillRect(bx - 7, by - 7, 14, 14); ctx.globalAlpha = 1;
    }
    // 10. the grid: from "The simulation" each run's 2040 end flies home, staggered
    if (T >= cM) {
      const sx = xp(2040);
      drawGrid(ctx, T, dots, gc, (i) => [sx, yp(fan.kink[i * NK + NK - 1]), smooth(lin(T, cM + 0.1 + 0.9 * hash(i, 9), cM + 0.8 + 0.9 * hash(i, 9)))]);
    }
  }, [T]);

  // ---- type (SVG, in the camera) ----
  const a27 = snap((T - c27) / 0.3), aSup = snap((T - cSup) / 0.45), a28 = snap((T - c28) / 0.3), a29 = snap((T - c29) / 0.25);
  const dS = 140 + (64 - 140) * zk, sS = 36 + (28 - 36) * zk;
  const Y27 = 610, BY = 300, Y28 = BY + 22 + 0.74 * dS;
  const sub27 = Y27 - 0.74 * dS - 18;
  const big = (x: number, y: number, t: React.ReactNode, o: number, anchor: 'start' | 'middle' = 'middle', s = 1) =>
    <text x={x} y={y} fill={K.white} fontSize={dS} textAnchor={anchor} fontFamily={F_NARRATOR} fontWeight={300} opacity={o * mo}
      style={{fontStretch: '125%'}} transform={`translate(${x},${y}) scale(${s}) translate(${-x},${-y})`}>{t}</text>;
  const w2028 = 4 * DIG * dS, x27 = Math.max(PL + 20, xp(2027) - w2028 / 2);   // 2027 stays clear of the y labels
  // y gridlines: 1-2-5 steps, the finest that fits ≤ 7.4 lines fading as it gets too dense
  const fine = STEPS.find((s) => yMax / s <= 7.4) ?? 2000, coarse = STEPS[STEPS.indexOf(fine) + 1] ?? 5000;
  const fineA = Math.min(1, Math.max(0, (7.4 - yMax / fine) / 0.8));
  const ylab = new Map<number, number>();
  for (let v = coarse; v <= yMax; v += coarse) ylab.set(v, 1 - fineA);   // crossfade, no 4-5-6 clutter
  for (let v = fine; v <= yMax; v += fine) ylab.set(v, Math.max(ylab.get(v) ?? 0, fineA));
  const years: number[] = []; for (let y = 2027; y <= Math.floor(x1); y++) years.push(y);
  const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = 0.6 * snap(lin(T, cSlip, cSlip + 0.3)) * (1 - smooth(lin(T, cL21, 208.5)));
  const laterA = snap(lin(T, cue('L19', 'later', 1, true) - 0.3, cue('L19', 'later', 1, true))) * (1 - smooth(lin(T, cL21, 208.5)));
  const tipX = xp(Math.min(pen, 2040)), tipY = yp(val(Math.min(pen, 2040)));
  const ride = T >= c27 && T < cHold + 0.25 ? Math.min(1, (T - c27) / 0.3) * (1 - smooth(lin(T, cHold, cHold + 0.25))) : 0;
  const hold = smooth(lin(T, cHold - 0.1, cHold + 0.25)) * mo;
  const fanA = snap(lin(T, c4k, c4k + 0.4)) * mo;
  const fy = (v: number) => yp(v);
  const s10 = at(C.s10, 2040) / BASE, s90 = at(C.s90, 2040) / BASE;
  const morphStart = T >= cM;

  // ---- captions (small mono, bottom-left) ----
  const cap = T >= cM + 0.7 ? 'simulation (v5): the Pact’s policies, 10,000 runs · one dot = one run · brightness = its AI computing power in 2040 · ring: the typical run that goes well (run 4316)'
    : T >= cHold ? 'simulation (v5): typical good run, 104 million → 476 billion H100-equivalents, start 2027 → 2040; spread = 10–90% of the 10,000 Pact runs; single lines illustrative · lime band: the climb, illustrative model'
    : T >= c27 - 0.25 ? 'white: simulation (v5), typical good run · × today = × 104 million H100-equivalents (2027 Q1) · dashed = simulated, from today (Dec 2026)\nlime: the climb, illustrative model (as shown earlier), its own axes; not a forecast' : '';
  // the climb's labels: band tag, the lens's own axes, and the hand-over to the chip curve
  const bandA = snap(lin(T, c27 - 0.1, c27 + 0.3)) * mo * (1 - 0.4 * fanA);
  const lensTxt = Math.min(1, lk * 1.4) * mo;
  const afterA1 = snap(lin(T, tFold + 0.3, tFold + 0.7)) * (1 - smooth(lin(T, cL21, cL21 + 0.4)));
  const afterA2 = snap(lin(pen, 2035.2, 2036.2)) * (1 - snap(lin(T, c4k, c4k + 0.3))) * mo;
  const KT: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;

  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 560px'}}>
      {/* axes: steel-light hairlines, white/steel type */}
      <Svg>
        <g opacity={mo}>
          {[...ylab.entries()].map(([v, a]) => <g key={v} opacity={a}>
            <line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.13} strokeWidth={1} />
            <Tag x={PL - 14} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" />
          </g>)}
          <Tag x={PL - 14} y={Y0 + 7} t="0" size={19} c={STEEL} mono anchor="end" />
          <Tag x={PL - 14} y={PT - 48} t={`${CURVE.compute.y}, × today`} size={20} c={STEEL} mono />
          <line x1={PL} x2={PR} y1={Y0} y2={Y0} stroke={STEEL} strokeWidth={1.5} />
          {years.map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={Y0} y2={Y0 + 10} stroke={STEEL} />
            <Tag x={xp(y)} y={Y0 + 38} t={String(y)} size={19} c={y === 2040 && T > c2040 ? K.white : STEEL} mono anchor="middle" /></g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT} y2={Y0} stroke={STEEL} strokeOpacity={0.55} strokeWidth={1} />
          <Tag x={xp(TODAY) - 8} y={PT - 12} t={TODAY_TAG} size={19} c={STEEL} mono anchor="end" />
        </g>
      </Svg>
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        <g opacity={mo}>
          {/* 2027: an automated AI researcher */}
          {a27 > 0 && <g>
            <line x1={xp(2027)} x2={xp(2027)} y1={Y27 + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.35 * a27} strokeWidth={1} />
            {big(x27, Y27, '2027', a27, 'start', 0.9 + 0.1 * a27)}
            <Tag x={x27} y={sub27} t="an automated AI researcher" size={sS} c={K.white} />
            <g opacity={a27}><Tag x={x27} y={sub27 - sS - 10} t="this film’s premise" size={19} c={MISTC} mono /></g>
          </g>}
          {/* 2028-29: superintelligence, bracket over 2028-2030 */}
          {aSup > 0 && <g opacity={Math.min(1, aSup * 1.5)}>
            {(() => { const m = (xp(2028) + xp(2030)) / 2, h = (xp(2030) - xp(2028)) / 2 * aSup; return <>
              <line x1={m - h} x2={m + h} y1={BY} y2={BY} stroke={STEEL} strokeWidth={1.5} />
              <line x1={m - h} x2={m - h} y1={BY} y2={BY + 14} stroke={STEEL} strokeWidth={1.5} />
              <line x1={m + h} x2={m + h} y1={BY} y2={BY + 14} stroke={STEEL} strokeWidth={1.5} />
              {aSup > 0.95 && <>
                <line x1={xp(2028)} x2={xp(2028)} y1={BY + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.18} />
                <line x1={xp(2030)} x2={xp(2030)} y1={BY + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.18} />
              </>}
            </>; })()}
            <Tag x={(xp(2028) + xp(2030)) / 2} y={BY - 16} t="superintelligence" size={sS} anchor="middle" />
          </g>}
          {a28 > 0 && <text x={xp(2028) - w2028 / 2} y={Y28} fill={K.white} fontSize={dS} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>
            <tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
          {/* the slip ghost: the marks, two years right (illustrative) */}
          {gA > 0.01 && <g opacity={gA} stroke={MISTC} strokeDasharray="6 6" strokeWidth={1.5}>
            <line x1={xp(2027 + 2 * slide)} x2={xp(2027 + 2 * slide)} y1={Y27 + 14} y2={Y0} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={BY} y2={BY} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2028 + 2 * slide)} y1={BY} y2={BY + 14} />
            <line x1={xp(2030 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={BY} y2={BY + 14} />
          </g>}
          {laterA > 0.01 && <g opacity={laterA}>
            <Tag x={xp(2029)} y={Y27} t="2029" size={34} c={MISTC} mono anchor="middle" />
            <Tag x={xp(2031)} y={BY + 50} t="2030–31" size={34} c={MISTC} mono anchor="middle" />
            <Tag x={xp(2031)} y={BY - 16} t="if the dates slip: much the same, two years later · illustrative" size={19} c={MISTC} mono anchor="middle" />
          </g>}
          {/* the climb: band tag; the lens's own axes and labels (same transform as its canvas) */}
          {bandA > 0.01 && <g opacity={bandA}><Tag x={xp(BAND0) + 8} y={PT - 12} t={lk > 0.5 ? 'the climb' : 'the climb: 2027 → superintelligence'} size={19} c={LIME} mono /></g>}
          {lensTxt > 0.01 && <g opacity={lensTxt} transform={`translate(${AX * (1 - lk)},${AY * (1 - lk)}) scale(${lk})`}>
            <Tag x={LX0 + 18} y={LY0 + 30} t="the climb, as shown earlier" size={20} c={LIME} mono />
            <Tag x={LX0 + 18} y={LY0 + 54} t="same chips, better software · illustrative model" size={16} c={K.mist} mono />
            <Tag x={LL + 10} y={LIMY - 9} t="limit of today’s chips (unknown)" size={16} c={STEEL} mono />
            <Tag x={LL} y={LB + 26} t="start: automated AI researcher" size={16} c={K.mist} mono />
            <Tag x={LR} y={LB + 26} t="weeks to months" size={16} c={K.mist} mono anchor="end" />
          </g>}
          {afterA1 > 0.01 && <KT x={xp(2030) + 20} y={yp(val(2030)) + 48} t="after the climb: chips and power set the pace" size={22} c={K.white} o={afterA1} />}
          {afterA2 > 0.01 && <KT x={xp(2032)} y={yp(val(2033.5)) - 64} t="after the climb: chips and power set the pace" size={22} c={K.white} o={afterA2} />}
          {/* the readout rides the pen */}
          {ride > 0 && <Tag x={tipX + 14} y={tipY - 14} t={fmt(val(Math.min(pen, 2040)))} size={26} c={K.white} mono />}
          {hold > 0 && <g opacity={hold}>
            <Tag x={tipX + 14} y={tipY - 14} t={`2040 · ${fmt(val(2040))}`} size={26} c={K.white} mono />
            <Tag x={tipX + 14} y={tipY + 18} t="a typical run" size={22} />
            <Tag x={tipX + 14} y={tipY + 46} t="that goes well" size={22} />
          </g>}
          {/* the runs: the real 10-90% band at 2040 */}
          {fanA > 0 && <g opacity={fanA}>
            <Tag x={xp(2040)} y={fy(s90) - 30} t="10,000 runs" size={34} anchor="end" />
            <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={fy(s90)} y2={fy(s90)} stroke={MISTC} />
            <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={fy(s10)} y2={fy(s10)} stroke={MISTC} />
            <Tag x={xp(2040) + 16} y={fy(s90) + 7} t={'×' + Math.round(s90).toLocaleString('en-US')} size={20} c={MISTC} mono />
            <Tag x={xp(2040) + 16} y={fy(s10) + 7} t={'×' + Math.round(s10).toLocaleString('en-US')} size={20} c={MISTC} mono />
            <Tag x={xp(2040) + 16} y={fy(s10) + 31} t="10–90% of runs" size={16} c={MISTC} mono />
          </g>}
        </g>
      </Svg>
      {morphStart && <GridTags T={T} dots={dots} c={gc} o={smooth(lin(T, cM + 0.6, cM + 1.2))} />}
    </AbsoluteFill>
    <GridAreas T={T} c={gc} />
    <div style={{opacity: mo}}><Title t="The premise" sub="simulation · linear axes · the climb shaded in lime" /></div>
    <div style={{opacity: morph}}><Title t="Ten thousand runs" sub="one set of policy choices · one dot = one simulated future · brightness = AI computing power in 2040" /></div>
    <Caption t={cap} />
  </AbsoluteFill>;
};
