// P2-011 racing (92.51 -> 98.93) · L41 "In the simulation, runs where labs and governments simply raced lost control nearly half
// the time." (docs/novelty_audit.md #2, approved 10 Dec). RUN THREADS: every one of the 10,000 real wargame v5 'no action' runs
// is one thread from today (Dec 2026) to the end of 2040 on a linear time axis (simulation). A thread's brightness is its own
// run's AI computing power at that date (real per-run series), so the bundle heats up as the labs race. Lost runs sit at the
// bottom, earliest loss first: when the cut sweeps through, each one stops at its real loss-of-control quarter and the void left
// behind IS the count lost by each date (2,245 by the end of 2030; 4,548 = 45% by 2040).
// Beats (Part s): "In the simulation" 92.56 axis + today, threads leave the today knot; "runs … raced" -> 95.9 they race out to 2040, brightening;
// "lost control" 96.12 the cut sweeps 2027 -> 2040 and the lost runs go dark past their loss point (a spark where each stops);
// "nearly" 96.91 the bracket; "half" 97.23 "45%"; held with a slow push to the cut.
// Style variants: 'trail' (default; long-exposure light trails, additive cool on black), 'loom' (yarns of 50 runs, woven on a
// weft, frayed where runs stop), 'paper' (engraved ink hairlines on paper). Data: data/wg5_noact_threads.json
// (tools/data/export_wg5_threads.py; loss flags asserted equal to wg5_runs.json).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {Caption, hash, smooth, snap, u01} from './kit';
import {SimTag} from '../lib/SimTag';                       // G10: replaces the ad-hoc 'simulated →'
import D from '../data/wg5_noact_threads.json';

export type ThreadStyle = 'trail' | 'loom' | 'paper';
const C_SIM = 92.62, C_RACED = 95.9, C_LOST = 96.12, C_NEARLY = 96.91, C_HALF = 97.23, C_END = 98.93;
const CUT0 = 96.05, CUT1 = 97.05;                              // the cut sweeps 2027 -> 2040 under "lost control nearly"
const TODAY = 2026 + 11.5 / 12, END = 2041.0;
const PL = 190, PR = 1560, PT = 285, PB = 770;              // G9 (11 Dec): plot lifted, axis years and labels above the subtitle band
const xp = (y: number) => PL + (y - TODAY) / (END - TODAY) * (PR - PL);
const N = 10000, NS = 28;                                      // runs; half-year samples of AI computing power
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
// half-year segment boundaries in years: today, mid 2027, end 2027, ... end 2040
const SEG = Array.from({length: NS + 1}, (_, k) => (k === 0 ? TODAY : 2027 + 0.5 * k));

// rows: bottom = lost runs, earliest loss first; above them the runs that kept control, in run order
const R = (() => {
  const q = D.q as number[], lost: [number, number][] = [], kept: number[] = [];
  q.forEach((v, i) => (v >= 0 ? lost.push([v + hash(i, 5) * 0.999, i]) : kept.push(i)));
  lost.sort((a, b) => a[0] - b[0]);
  const end = new Float32Array(N), run = new Int32Array(N), I = new Float32Array(N * NS);
  lost.forEach(([v, i], r) => { end[r] = 2027 + Math.floor(v) / 4 + 0.03 + 0.19 * (v % 1); run[r] = i; });   // inside its loss quarter
  kept.forEach((i, k) => { end[lost.length + k] = END; run[lost.length + k] = i; });
  for (let r = 0; r < N; r++) for (let k = 0; k < NS; k++) I[r * NS + k] = B64.indexOf((D.c as string)[run[r] * NS + k]) / 63;
  return {end, run, I, NL: lost.length};
})();
const rowY = (r: number) => PB - (r + 0.5) / N * (PB - PT);
const lostBy = (y: number) => { let n = 0; for (let r = 0; r < R.NL; r++) if (R.end[r] <= y) n++; return n; };
const N30 = lostBy(2031.0);

type Pal = {bg: string; ink: string; mist: string; steel: string; lost: string; lostHi: string; today: string};
const PAL: Record<ThreadStyle, Pal> = {
  trail: {bg: '#030406', ink: '#F5E6DE', mist: '#A8895C', steel: '#AFB7C2', lost: '#8FE3FF', lostHi: '#E8FBFF', today: '#F5E6DE'},
  loom: {bg: '#07080B', ink: '#F5E6DE', mist: '#A8895C', steel: '#AFB7C2', lost: '#8FE3FF', lostHi: '#E8FBFF', today: '#F5E6DE'},
  paper: {bg: '#EDEBE4', ink: '#0B0D12', mist: '#6B5546', steel: '#4A5060', lost: '#1F7FA6', lostHi: '#0E5A7A', today: '#0B0D12'},
};

// how far the race pen and the cut have got (years)
const racePen = (t: number) => TODAY + (END - TODAY) * smooth(u01(t, C_SIM, C_RACED));
const cutPen = (t: number) => TODAY + (END - TODAY) * smooth(u01(t, CUT0, CUT1));
const cutTime = (y: number) => {                               // Part time at which the cut reaches year y (inverse of cutPen)
  const g = (y - TODAY) / (END - TODAY); let lo = 0, hi = 1;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (smooth(m) < g) lo = m; else hi = m; }
  return CUT0 + (CUT1 - CUT0) * lo;
};
const TAIL_FADE = 0.28;
// one segment [a, b] of a thread whose loss is at e: whole before e, the tail past e at alpha `tail` (dropped when dark)
const pieces = (a: number, b: number, e: number, tail: number): [number, number, number][] => {
  if (b <= e) return [[a, b, 1]];
  const out: [number, number, number][] = [];
  if (a < e) out.push([a, e, 1]);
  if (tail > 0.01) out.push([Math.max(a, e), b, tail]);
  return out;
};                                        // a lost thread's tail (past its loss) goes dark this fast

// ---- the three looks ------------------------------------------------------------------------------------------------
// ---- trail + paper: every thread splatted into a float density buffer (no 8-bit banding), then tone-mapped --------------
// A thread's weight = its own gain (heavy-tailed: most threads faint, a few glow, so it reads as fibres) x its run's AI
// computing power at that date (interpolated between half-year samples). All threads leave one knot at "today" and fan out
// to their rows by mid 2027 (one present, many futures); rows are only an ordering, never a value.
const X0 = Math.ceil(xp(TODAY)), X1 = Math.floor(xp(END)), NX = X1 - X0 + 1, YC = (PT + PB) / 2;
const COL = (() => {          // per pixel column: year, half-year sample index + fraction, fan
  const yr = new Float32Array(NX), k0 = new Int32Array(NX), fk = new Float32Array(NX), fan = new Float32Array(NX);
  for (let j = 0; j < NX; j++) {
    const y = TODAY + (X0 + j - PL) / (PR - PL) * (END - TODAY); yr[j] = y;
    const s = Math.max(0, Math.min(NS - 1.001, (y - 2027.5) * 2)); k0[j] = Math.floor(s); fk[j] = s - k0[j];
    fan[j] = smooth(u01(y, TODAY, 2027.7));
  }
  return {yr, k0, fk, fan};
})();
const TH = (() => {           // per thread: gain, wobble, knot offset
  const g = new Float32Array(N), amp = new Float32Array(N), ph = new Float32Array(N), fr = new Float32Array(N), kn = new Float32Array(N);
  for (let r = 0; r < N; r++) { const i = R.run[r]; g[r] = 0.22 + 3.2 * Math.pow(hash(i, 11), 7); amp[r] = 1.5 + 6 * hash(i, 2); ph[r] = 6.28 * hash(i, 3); fr[r] = 0.9 + 1.4 * hash(i, 4); kn[r] = (hash(i, 6) - 0.5) * 14; }
  return {g, amp, ph, fr, kn};
})();
const lerpHex = (stops: [number, string][]) => {   // 256-entry LUT from colour stops
  const rgb = (h: string) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16));
  const L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) { const x = v / 255; let k = 0; while (k < stops.length - 2 && x > stops[k + 1][0]) k++;
    const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = Math.max(0, Math.min(1, (x - a) / (b - a))), A = rgb(ca), B = rgb(cb);
    for (let c = 0; c < 3; c++) L[v * 3 + c] = A[c] + (B[c] - A[c]) * u; }
  return L;
};
const LUT_TRAIL = lerpHex([[0, '#030406'], [0.18, '#062634'], [0.42, '#16698C'], [0.66, '#3FA7C9'], [0.84, '#8FE3FF'], [1, '#F4FDFF']]);
const LUT_PAPER = lerpHex([[0, '#EDEBE4'], [0.25, '#BDBDB8'], [0.55, '#6E7378'], [0.8, '#2A2F37'], [1, '#0B0D12']]);
let BUF: Float32Array | null = null, IMG: ImageData | null = null;

const drawDensity = (ctx: CanvasRenderingContext2D, off: HTMLCanvasElement, t: number, mode: 'trail' | 'paper') => {
  if (!BUF) BUF = new Float32Array(W * H); BUF.fill(0);
  const pen = racePen(t), jPen = Math.min(NX - 1, Math.floor(xp(pen) - X0)), tw = 0.35 * t;
  for (let r = 0; r < N; r++) {
    const lostR = r < R.NL, e = R.end[r], tc = lostR ? cutTime(e) : 1e9, tail = lostR ? 1 - u01(t, tc, tc + TAIL_FADE) : 1;
    const jEnd = lostR && tail <= 0.01 ? Math.min(jPen, Math.floor(xp(e) - X0)) : jPen, jLoss = lostR ? xp(e) - X0 : 1e9;
    const y0 = rowY(r), yk = YC + TH.kn[r], g = TH.g[r], amp = TH.amp[r], ph = TH.ph[r] + tw, fr = TH.fr[r], base = r * NS;
    for (let j = 0; j <= jEnd; j++) {
      const k = COL.k0[j], I = R.I[base + k] + (R.I[base + Math.min(NS - 1, k + 1)] - R.I[base + k]) * COL.fk[j];
      const head = 1 + 2.2 * Math.exp(-(jPen - j) / 18) * (pen < END - 0.01 ? 1 : 0);         // the racing front glows
      const w = g * (0.05 + I * I * 1.1) * (j > jLoss ? tail : 1) * head;
      const yy = yk + (y0 - yk) * COL.fan[j] + amp * Math.sin(ph + fr * COL.yr[j]) * COL.fan[j];
      const iy = yy | 0, fy = yy - iy, p = iy * W + X0 + j;
      BUF[p] += w * (1 - fy); BUF[p + W] += w * fy;
    }
  }
  if (!IMG) IMG = new ImageData(W, H);
  const d = IMG.data, L = mode === 'trail' ? LUT_TRAIL : LUT_PAPER, G = mode === 'trail' ? 0.12 : 0.12;
  for (let p = 0; p < W * H; p++) {
    const v = BUF[p]; if (v <= 0) { d[p * 4 + 3] = 0; continue; }
    const a = Math.min(255, Math.round(255 * (1 - Math.exp(-v * G)))), q = a * 3;
    d[p * 4] = L[q]; d[p * 4 + 1] = L[q + 1]; d[p * 4 + 2] = L[q + 2]; d[p * 4 + 3] = mode === 'trail' ? 255 : Math.min(255, a * 3);
  }
  const o = off.getContext('2d')!; o.putImageData(IMG, 0, 0);
  if (mode === 'trail') {
    ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.28; ctx.drawImage(off, 0, 0);   // visual tells B3 (14 Dec): bloom a breath, not a halo (was blur 10 px at 0.7). The palette is chart #23's own and stays
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  } else { ctx.drawImage(off, 0, 0); }
  // where each lost run stops: a spark (trail) or an ink nick (paper), bright as the cut passes, then settled
  for (let r = 0; r < R.NL; r++) {
    const tc = cutTime(R.end[r]); if (t < tc) continue;
    const fl = Math.max(0, 1 - (t - tc) / 0.5), x = xp(R.end[r]), fan = smooth(u01(R.end[r], TODAY, 2027.7)), s = 1.3 + 3 * fl;
    const y = YC + TH.kn[r] + (rowY(r) - YC - TH.kn[r]) * fan;          // on the thread, also inside the opening fan
    ctx.fillStyle = mode === 'trail' ? `rgba(200,245,255,${0.12 + 0.6 * fl})` : `rgba(31,127,166,${0.35 + 0.55 * fl})`;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
};

const YARN = 50, NY = N / YARN, YP = (PB - PT) / NY;           // 200 yarns of 50 runs each, 2.8 px apart
const drawLoom = (ctx: CanvasRenderingContext2D, t: number) => {
  const pen = racePen(t), cp = cutPen(t);
  // weft: one fine vertical thread per quarter, under the yarns
  ctx.strokeStyle = 'rgba(168,137,92,0.16)'; ctx.lineWidth = 1;
  for (let q = 0; q <= 56; q++) { const x = xp(2027 + q / 4); if (x > xp(pen)) break; ctx.beginPath(); ctx.moveTo(x, PT - 6); ctx.lineTo(x, PB + 4); ctx.stroke(); }
  // yarns: thickness = share of its 50 runs still running at that date (after the cut), brightness = its runs' mean compute
  for (let y = 0; y < NY; y++) {
    const r0 = y * YARN, yc = PB - (y + 0.5) * YP, wob = (x: number) => 0.6 * Math.sin(x * 1.7 + y * 0.9 + 0.4 * t);
    for (let k = 0; k < NS * 2; k++) {
      const a = TODAY + (END - TODAY) * k / (NS * 2), b = TODAY + (END - TODAY) * (k + 1) / (NS * 2); if (a >= pen) break;
      const bb = Math.min(b, pen), m = (a + bb) / 2;
      let alive = 0, I = 0;
      for (let r = r0; r < r0 + YARN; r++) { if (r < R.NL && R.end[r] <= m && m <= cp) continue; alive++; I += R.I[r * NS + Math.min(NS - 1, Math.floor((m - 2027) * 2))]; }
      if (!alive) continue;
      I /= alive; const w = YP * 0.92 * alive / YARN, L = Math.round(120 + 110 * I);
      ctx.strokeStyle = `rgb(${L},${L + 6},${L + 14})`; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(xp(a), yc + wob(a)); ctx.lineTo(xp(bb), yc + wob(bb)); ctx.stroke();
      // ply: a short diagonal highlight every few px gives the twisted-yarn texture
      if (w > 1.2) { ctx.strokeStyle = `rgba(255,250,240,${0.18 + 0.25 * I})`; ctx.lineWidth = 0.7; ctx.beginPath();
        for (let x = xp(a) + ((y * 3) % 6); x < xp(bb); x += 6) { ctx.moveTo(x - 1.2, yc + w / 2 + wob(a)); ctx.lineTo(x + 1.2, yc - w / 2 + wob(a)); } ctx.stroke(); }
    }
  }
  // weft over: the quarter threads pass over every other yarn (a plain weave)
  ctx.fillStyle = 'rgba(168,137,92,0.55)';
  for (let q = 0; q <= 56; q++) { const yr = 2027 + q / 4, x = xp(yr); if (yr > pen) break;
    for (let y = q % 2; y < NY; y += 2) { const r0 = y * YARN; let alive = 0; for (let r = r0; r < r0 + YARN; r++) if (!(r < R.NL && R.end[r] <= yr && yr <= cp)) alive++; if (alive) ctx.fillRect(x - 0.5, PB - (y + 1) * YP + 0.3, 1, YP - 0.6); } }
  // frays: each lost run leaves a loose fibre where it stopped
  for (let r = 0; r < R.NL; r++) {
    if (R.end[r] > cp) continue;
    const tc = cutTime(R.end[r]), fl = Math.max(0, 1 - (t - tc) / 0.5), x = xp(R.end[r]), y = rowY(r), i = R.run[r];
    const ang = -0.9 + 1.8 * hash(i, 7), len = 4 + 7 * hash(i, 8);
    ctx.strokeStyle = `rgba(143,227,255,${0.35 + 0.6 * fl})`; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len * Math.cos(ang), y + len * Math.sin(ang)); ctx.stroke();
  }
};

// paper grain (fixed): fine fibres + mottling, drawn once
const grain = (() => { let c: HTMLCanvasElement | null = null; return () => {
  if (c) return c; c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  for (let p = 0; p < W * H; p++) { const v = (hash(p, 1) - 0.5) * 14 + (hash(p >> 6, 2) - 0.5) * 6; img.data[p * 4] = 237 + v; img.data[p * 4 + 1] = 235 + v; img.data[p * 4 + 2] = 228 + v; img.data[p * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c; }; })();

export const Racing: React.FC<{at: number; variant?: ThreadStyle}> = ({at, variant = 'trail'}) => {
  const f = useCurrentFrame(), t = at + f / FPS, P = PAL[variant];
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMemo(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    if (variant === 'paper') ctx.drawImage(grain(), 0, 0); else { ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H); }
    if (variant === 'loom') drawLoom(ctx, t); else drawDensity(ctx, off, t, variant);
    const cp = cutPen(t);       // the cut: a fine line sweeping through
    if (t > CUT0 && cp < END - 0.02) { ctx.strokeStyle = variant === 'paper' ? 'rgba(11,13,18,0.6)' : 'rgba(232,251,255,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(xp(cp), PT - 14); ctx.lineTo(xp(cp), PB + 6); ctx.stroke(); }
  }, [f, variant]); // eslint-disable-line

  const ax = snap(u01(t, at, at + 0.5)), cp = cutPen(t);
  const lab = smooth(u01(t, C_LOST, C_LOST + 0.4)), brk = snap(u01(t, C_NEARLY, C_NEARLY + 0.35)), pct = snap(u01(t, C_HALF, C_HALF + 0.3));
  const nNow = Math.min(R.NL, lostBy(cp)), yLost = PB - R.NL / N * (PB - PT);
  const years = Array.from({length: 15}, (_, k) => 2027 + k);
  const mono = (x: number, y: number, s: string, c: string, o = 1, size = 22, anchor: 'start' | 'middle' = 'start') =>
    <text x={x} y={y} fill={c} fontFamily={F_MACHINE} fontSize={size} opacity={o} textAnchor={anchor}>{s}</text>;
  return <AbsoluteFill style={{background: P.bg}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * u01(t, at, C_END)})`, transformOrigin: '45% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g opacity={ax}>
          <line x1={PL} x2={PR} y1={PB + 8} y2={PB + 8} stroke={P.mist} strokeWidth={1} opacity={0.7} />
          {years.map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={PB + 8} y2={PB + 18} stroke={P.mist} />
            {[2027, 2030, 2035, 2040].includes(y) && mono(xp(y), PB + 44, String(y), P.mist, 1, 20, 'middle')}</g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT - 30} y2={PB + 18} stroke={P.today} strokeWidth={1} opacity={0.45} />
          {mono(xp(TODAY) + 8, PT - 10, 'Dec 2026 · today', P.mist, 1, 20)}
        </g>
        {/* the void = runs lost by each date: one direct label on its steep part, when the cut passes 2031 */}
        <g opacity={lab * snap(u01(cp, 2031.0, 2031.4))}>
          <line x1={xp(2031.0)} x2={xp(2031.0)} y1={PB - N30 / N * (PB - PT)} y2={PB} stroke={P.lost} strokeWidth={1} opacity={0.6} />
          {mono(xp(2031.0) + 12, PB - 24, `${N30.toLocaleString('en-US')} lost control by the end of 2030`, P.lost)}
        </g>
        <g opacity={lab}>
          {mono(PR + 36, yLost + 36, `${nNow.toLocaleString('en-US')} lost control`, P.lost, 1, 26)}
          {mono(PR + 36, yLost + 68, 'of AI by 2040', P.lost, 1, 26)}
        </g>
        <g opacity={brk}>
          <line x1={PR + 18} x2={PR + 18} y1={yLost} y2={PB} stroke={P.lost} strokeWidth={2} />
          <line x1={PR + 12} x2={PR + 18} y1={yLost} y2={yLost} stroke={P.lost} strokeWidth={2} /><line x1={PR + 12} x2={PR + 18} y1={PB} y2={PB} stroke={P.lost} strokeWidth={2} />
          <line x1={PR + 18} x2={PR + 18} y1={PT} y2={yLost - 8} stroke={P.steel} strokeWidth={1} opacity={0.6} />
          {mono(PR + 36, PT + 30, `${(N - R.NL).toLocaleString('en-US')} kept control`, P.steel)}
          {mono(PR + 36, PT + 58, 'to the end of 2040', P.steel, 0.8)}
        </g>
        <text x={PR + 32} y={yLost + 156} fill={P.lost} fontFamily={F_NARRATOR} fontWeight={300} fontSize={74} style={{fontStretch: '125%'}} opacity={pct}>45.5%</text>
        {mono(PR + 36, yLost + 186, 'nearly half', P.lost, pct * 0.85, 20)}
      </svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: P.ink}}>Simulated runs where labs and governments race</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: P.mist, marginTop: 6}}>{variant === 'loom'
        ? 'one yarn = 50 simulated futures, from today to 2040 · it thins where runs lost control of AI'
        : 'one thread = one simulated future, from today to 2040 · brighter = more AI computing power'}</div>
    </div>
    <SimTag at={Math.max(0, C_SIM - at)} light={variant === 'paper'} />
    <Caption c={variant === 'paper' ? '#3A3530' : undefined} t="Simulation: all 10,000 runs with no coordinated action · loss of control of AI by the end of 2040, any route: 4,548 runs (45.5%) · lost runs at the bottom, ordered by date · not a forecast" />
  </AbsoluteFill>;
};
