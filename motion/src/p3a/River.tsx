// P3A maths, L65 -> L67 (+ the first 1.6 s of L69) as ONE continuous shot: ART-MATHS-6 "The river" (Geoff's pick, review 2).
// Linear time 1640 -> Nov 2026 runs left to right. Each of Binder's named problems with a published year is a thread that
// springs in the year it was posed (data/binder_problems.csv via artcards/maths/data.ts); the ranks Binder does not name, and
// the named solves with no year in our data, flow in a lower channel out of a haze ("year posed: not published").
// Camera (one move, never backwards in time): close on Goldbach's spring (1742), drift downstream, in on the Riemann thread at
// 1859 (its statement, the primes along a number line), along it to Nov 2026 where it falls into a waterfall of code
// (17 strands x 1,000,000 lines, checked in a sweep, an ember reader crawling it), then out to the whole river of 300.
// L67: Binder's 300; a normal year = 3 (1%); since May 2026 the solved threads drop over the falls in RANK order (no dates in
// the data), named = ink, unnamed = steel counted per rank band; 32 of the top 100 (31 shown + 1 top-ten solve he does not
// name, one of six open threads); 1992-2025 vs May-Nov 2026 as spans on the same linear axis; then researcher-years as
// constant-area rectangles hanging from the axis (team size x years; 1 dot = 10 researcher-years; 12,000 then 35,000).
// Colour: true black; ember = human work, mint ink = machine (named solves all involve AI), steel = solver not named.
import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {PROBLEMS} from '../artcards/maths/data';
import {FPS, L} from './timing';

export const RIVER_END = L.L69 + 1.6;
const A = L.L65, B = L.L67;                                   // word time -> Part time: A + s (L65), B + s (L67)
const EMBER = '#F06A2A', MINT = '#19E3A1', STEEL = '#7A8498', STEEL_L = '#AFB7C2', PAPER = '#F2F2EE';

// ---- helpers
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const rp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const snap = (t: number, a: number) => { const u = cl((t - a) / (4 / FPS)); return 1 - Math.pow(1 - u, 3); };  // 4-frame snap
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${cl(a).toFixed(3)})`;

// ---- world layout (zoom 1 = this 1920 x 1080 layout)
const T0 = 1640, TE = 2026.9, TF = 2026.37, XL = 100, XR = 1400;   // Nov 2026 at XR; the falls (May 2026) at XF
const X = (t: number) => XL + ((XR - XL) * (t - T0)) / (TE - T0);
const XF = X(TF), YC = 300, AXY = 724, CH0 = 756, PPL = 0.28;      // chart: team size hangs down from CH0, 0.28 px / person
const gap = (t: number) => 1.6 + 11.9 * Math.pow(cl((t - 1740) / (TE - 1740)), 2.2);

type Th = {rank: number; name: string; year: number | null; solved: boolean; named: boolean; pts: [number, number][]; cum: number[]; len: number;
  end: [number, number]; band: number; fallAt: number};
const named = PROBLEMS.filter((p) => p.named && p.year).sort((a, b) => a.year! - b.year! || a.rank - b.rank);
const born = (t: number) => named.reduce((a, q) => a + sm((t - q.year!) / 8), 0);
const threadY = (i: number, t: number) => {
  const age = t - named[i].year!;
  return YC + (i - Math.max(0, born(t) - 1) / 2) * gap(t) + (age < 8 ? (1 - age / 8) ** 2 * 22 : 0);
};
const arc = (pts: [number, number][]) => { const c = [0]; for (let k = 1; k < pts.length; k++) c.push(c[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return c; };
const RIVER: Th[] = named.map((p, i) => {
  const pts: [number, number][] = [];
  for (let t = p.year!; t < TE; t += 0.75) pts.push([X(t), threadY(i, t)]);
  pts.push([XR, YC + (i - (named.length - 1) / 2) * gap(TE)]);
  const cum = arc(pts);
  return {rank: p.rank, name: p.name!, year: p.year, solved: p.solved, named: true, pts, cum, len: cum[cum.length - 1], end: pts[pts.length - 1], band: -1, fallAt: 0};
});
const RH = RIVER.find((r) => r.rank === 1)!, RHI = RIVER.indexOf(RH);

// lower channel: 4 bands, solved first inside each band (their seat is not published, so they are grouped, not placed)
const BANDS: {label: string; items: typeof PROBLEMS; named: boolean}[] = [
  {label: 'named, year posed not in our data', items: PROBLEMS.filter((p) => p.named && !p.year), named: true},
  {label: 'ranks 11–30, not named', items: PROBLEMS.filter((p) => !p.named && p.rank <= 30), named: false},
  {label: 'ranks 31–100, not named', items: PROBLEMS.filter((p) => !p.named && p.rank > 30 && p.rank <= 100), named: false},
  {label: 'ranks 101–300, not named', items: PROBLEMS.filter((p) => !p.named && p.rank > 100), named: false},
];
const LOW: Th[] = [];
const BAND_Y: [number, number][] = [];
{
  let y = 576;
  BANDS.forEach((b, bi) => {
    const items = [...b.items].sort((p, q) => Number(q.solved) - Number(p.solved) || p.rank - q.rank);
    const y0 = y;
    items.forEach((p) => {
      const pts: [number, number][] = [], y1 = y, sx = X(1885 + 10 * hash(p.rank)), dy = (hash(p.rank + 999) - 0.5) * 70;
      for (let x = sx; x < XR; x += 14) { const u = sm((x - sx) / (X(1985) - sx)); pts.push([x, y1 + dy * (1 - u)]); }
      pts.push([XR, y1]);
      const cum = arc(pts);
      LOW.push({rank: p.rank, name: p.name ?? '', year: null, solved: p.solved, named: b.named, pts, cum, len: cum[cum.length - 1], end: [XR, y1], band: bi, fallAt: 0});
      y += 0.44;
    });
    BAND_Y.push([y0, y]); y += 7;
  });
}
const ALL = [...RIVER, ...LOW];

// falls, in rank order (the data has no solve dates), from "Since" to just before "fallen"; the unnamed top-ten solve is a count
const T_FALL0 = B + 9.62, T_FALL1 = B + 11.9;
const SOLVED = ALL.filter((r) => r.solved && r.rank !== 1).sort((a, b) => a.rank - b.rank);
const ORDER: (Th | 'plus1')[] = [RH];
SOLVED.forEach((r) => { if (r.rank > 10 && !ORDER.includes('plus1')) ORDER.push('plus1'); ORDER.push(r); });
const T_RH = A + 28.48;                                            // RH falls as its proof arrives ("seventeen")
const fallTime: number[] = ORDER.map((_, k) => (k === 0 ? T_RH : T_FALL0 + ((T_FALL1 - T_FALL0) * (k - 1)) / (ORDER.length - 2)));
ORDER.forEach((o, k) => { if (o !== 'plus1') o.fallAt = fallTime[k]; });
const PLUS1_AT = fallTime[ORDER.indexOf('plus1')];
const OPEN_TOP = RIVER.filter((r) => r.rank <= 10 && !r.solved);

// ---- camera: monotone cubic through keys (Part time, centre x, centre y, zoom)
const yRH = (t: number) => threadY(RHI, t);
const RHE = RH.end;
const KEYS: [number, number, number, number][] = [
  [A - 0.8, X(1739.5), YC + 4, 5.2],
  [A + 9.2, X(1764), YC + 3, 4.3],                                 // "mathematics": Goldbach and Waring labelled
  [A + 16.2, X(1828), YC + 4, 4.4],
  [A + 18.4, X(1861), yRH(1866) + 12, 6.4],                        // "Riemann"
  [A + 21.6, X(1866.5), yRH(1870) + 7, 8.2],                       // the primes
  [A + 24.9, X(1869), yRH(1872) + 6, 8.6],
  [A + 26.3, X(1866), yRH(1868) + 10, 6.2],                        // "1859"
  [A + 27.8, X(1952), 230, 2.3],                                   // downstream through 167 years
  [A + 29.2, RHE[0] + 96, RHE[1] + 42, 5.0],                       // the falls of the Riemann thread
  [B - 0.2, RHE[0] + 96, RHE[1] + 42, 5.5],
  [B + 2.6, 980, 392, 1.0],                                        // "three hundred": the whole river
  [B + 9.4, 990, 392, 1.04],
  [B + 10.9, 1360, 376, 1.58],                                      // the falls
  [B + 15.6, 1370, 376, 1.6],
  [B + 17.4, 960, 392, 1.0],                                       // three decades vs six months
  [B + 19.9, 960, 400, 1.0],
  [B + 22.2, 960, 546, 1.0],                                       // researcher-years under the axis
  [RIVER_END + 0.1, 960, 552, 1.02],
];
const mono = (xs: number[], ys: number[]) => {
  const n = xs.length, d = xs.slice(1).map((x, k) => (ys[k + 1] - ys[k]) / (x - xs[k]));
  const m = xs.map((_, k) => (k === 0 || k === n - 1 || d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2));
  for (let k = 0; k < n - 1; k++) { if (d[k] === 0) { m[k] = m[k + 1] = 0; continue; } const a = m[k] / d[k], b = m[k + 1] / d[k], s = a * a + b * b;
    if (s > 9) { const tau = 3 / Math.sqrt(s); m[k] = tau * a * d[k]; m[k + 1] = tau * b * d[k]; } }
  return (x: number) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let k = 0; while (x > xs[k + 1]) k++;
    const h = xs[k + 1] - xs[k], u = (x - xs[k]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[k] + (u3 - 2 * u2 + u) * h * m[k] + (-2 * u3 + 3 * u2) * ys[k + 1] + (u3 - u2) * h * m[k + 1];
  };
};
const KT = KEYS.map((k) => k[0]);
const camX = mono(KT, KEYS.map((k) => k[1])), camY = mono(KT, KEYS.map((k) => k[2])), camZ = mono(KT, KEYS.map((k) => Math.log(k[3])));
const cam = (t: number) => ({cx: camX(t), cy: camY(t), z: Math.exp(camZ(t))});
// flow distance (world px) of the particles: a steady ~55 screen px/s at any zoom
const FLOW: number[] = [0];
for (let f = 1; f < 2400; f++) FLOW.push(FLOW[f - 1] + 55 / cam(A - 1 + f / FPS).z / FPS);
const flowAt = (t: number) => { const f = cl((t - (A - 1)) * FPS, 0, 2398), i = Math.floor(f); return FLOW[i] + (FLOW[i + 1] - FLOW[i]) * (f - i); };

const at = (th: Th, s: number): [number, number, number] => {                       // point + heading at arc length s
  let lo = 0, hi = th.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (th.cum[m] <= s) lo = m; else hi = m; }
  const a = th.pts[lo], b = th.pts[hi], u = (s - th.cum[lo]) / Math.max(1e-6, th.cum[hi] - th.cum[lo]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
};

// researcher-years dots: Hammersley set over (work, team share) so any rectangle E x N is filled evenly; 1 dot = 10 years
const DOTS = Array.from({length: 3500}, (_, k) => {
  let v = 0, f = 0.5, i = k; while (i) { v += f * (i & 1); i >>= 1; f /= 2; }
  return {a: (k + hash(k)) * 10, v: cl(v + (hash(k + 7) - 0.5) / 3500), ph: hash(k + 13) * 6.283};
});

const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);

export const River: React.FC<{at?: number}> = ({at: start = A}) => {
  const frame = useCurrentFrame();
  const t = start + frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
    draw(ctx, t);
  }, [t]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

const font = (w: number, px: number, mono = false) => `${w} ${px.toFixed(1)}px ${mono ? F_MACHINE : F_NARRATOR}`;
const text = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color: string, o: number, opt: {w?: number; mono?: boolean; align?: CanvasTextAlign} = {}) => {
  if (o <= 0.003) return;
  ctx.font = font(opt.w ?? 400, px, opt.mono); ctx.textAlign = opt.align ?? 'left'; ctx.fillStyle = rgba(color, o); ctx.fillText(s, x, y);
};

function draw(ctx: CanvasRenderingContext2D, t: number) {
  const {cx, cy, z} = cam(t);
  const SX = (x: number) => (x - cx) * z + 960, SY = (y: number) => (y - cy) * z + 540;
  const flow = flowAt(t);
  const wl = Math.min(2, Math.sqrt(z));                                     // hairline weight grows a little with zoom
  const top100 = rp(t, B + 14.24, B + 14.8) - rp(t, B + 19.6, B + 20.4); // "thirty-two of the top hundred": rank > 100 dims
  const dimOf = (rank: number) => 1 - 0.72 * top100 * Number(rank > 100);
  const labels = rp(t, B + 2.2, B + 3.0);                                  // the right-hand column, from "three hundred"
  const lowOn = rp(t, B + 2.24, B + 3.4);                                  // the lower channel streams in
  const fallsOn = rp(t, B + 9.56, B + 9.9);
  const ls = Math.min(15 * z, 25);                                         // label size (screen px)

  // ---- 1992-2025 vs May-Nov 2026 (on the same linear axis)
  const span = rp(t, B + 16.3, B + 16.9) * (1 - rp(t, B + 20.6, B + 21.6));
  if (span > 0) {
    const x0 = SX(X(1992)), x1 = SX(X(2026)), y0 = SY(36), y1 = SY(704);
    ctx.fillStyle = rgba(EMBER, 0.09 * span); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = rgba(EMBER, 0.6 * span); ctx.fillRect(x0, y0, 1, y1 - y0); ctx.fillRect(x1 - 1, y0, 1, y1 - y0);
    ctx.fillStyle = rgba(MINT, 0.5 * span); ctx.fillRect(SX(XF), y0, Math.max(2, SX(XR) - SX(XF)), y1 - y0);
    text(ctx, '1992–2025 · 34 years: fewer than 32', x1 - 8, y0 - 12, 21, EMBER, span, {align: 'right'});
    text(ctx, 'May–Nov 2026: 32', SX(XR) + 10, y0 - 12, 21, MINT, span, {w: 600});
  }

  // ---- lower channel (origins not published): fades in from the haze
  if (lowOn > 0) {
    const g = ctx.createLinearGradient(SX(X(1885)), 0, SX(X(1960)), 0);
    LOW.forEach((th) => {
      const fell = th.solved && t >= th.fallAt, o = lowOn * dimOf(th.rank) * (th.named ? 0.45 : fell ? 0.38 : 0.06);
      const col = th.named ? MINT : fell ? STEEL_L : '#FFFFFF';
      ctx.strokeStyle = rgba(col, o); ctx.lineWidth = th.named ? 0.9 : 0.6;
      ctx.beginPath(); th.pts.forEach((p, k) => (k ? ctx.lineTo(SX(p[0]), SY(p[1])) : ctx.moveTo(SX(p[0]), SY(p[1])))); ctx.stroke();
    });
    // haze: black fade over the left ends
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(SX(X(1870)), SY(560), SX(X(1960)) - SX(X(1870)), SY(712) - SY(560));
    // particles
    LOW.forEach((th, i) => {
      const o = lowOn * dimOf(th.rank) * (th.named || th.solved ? 0.5 : 0.25);
      for (let s = (flow * 0.8 + hash(i) * 200) % 200; s < th.len; s += 200) {
        if (s < th.len * 0.25) continue;
        const [x, y] = at(th, s); ctx.fillStyle = rgba(th.named ? MINT : PAPER, o); ctx.fillRect(SX(x), SY(y) - 0.5, 3 * wl, 1);
      }
    });
  }

  // ---- the river of named, dated problems
  RIVER.forEach((th, i) => {
    const hero = th === RH ? 1 - 0.35 * rp(t, B, B + 2) : 0;
    const o = dimOf(th.rank) * (0.5 + 0.4 * hero + 0.1 * Number(th.rank <= 10));
    ctx.strokeStyle = rgba(PAPER, o); ctx.lineWidth = (th.rank <= 10 ? 1.5 : 1.0) * wl + 0.8 * hero;
    ctx.beginPath(); th.pts.forEach((p, k) => (k ? ctx.lineTo(SX(p[0]), SY(p[1])) : ctx.moveTo(SX(p[0]), SY(p[1])))); ctx.stroke();
    // flowing particles: a sparse layer always, a dense one when close
    const dense = rp(z, 2.6, 4);
    for (const [sp, oo, ln] of [[110, 0.9, 7], [26, 0.55 * dense, 4]] as [number, number, number][]) {
      if (oo <= 0) continue;
      for (let s = (flow + hash(i * 3 + sp) * sp) % sp; s < th.len; s += sp) {
        const [x, y, a] = at(th, s), X0 = SX(x), Y0 = SY(y);
        if (X0 < -20 || X0 > 1940 || Y0 < -20 || Y0 > 1100) continue;
        ctx.strokeStyle = rgba(PAPER, oo * o * 1.4); ctx.lineWidth = 1.6 * wl;
        ctx.beginPath(); ctx.moveTo(X0 - Math.cos(a) * ln, Y0 - Math.sin(a) * ln); ctx.lineTo(X0, Y0); ctx.stroke();
      }
    }
  });

  // ---- the falls (since May 2026)
  if (fallsOn > 0) {
    ctx.fillStyle = rgba(MINT, 0.85 * fallsOn); ctx.fillRect(SX(XF) - 1, SY(40), 2, SY(708) - SY(40));
    for (let k = 0; k < 40; k++) {                                         // water running down the falls
      const y = 40 + ((flow * 2.2 + k * 17) % 668);
      ctx.fillStyle = rgba(MINT, fallsOn * 0.9); ctx.fillRect(SX(XF) - 1.5, SY(y), 3, 5 * wl);
    }
    text(ctx, 'since May 2026', SX(XF) - 8, SY(AXY) - 6, 16, MINT, fallsOn, {mono: true, align: 'right'});
  }
  // drops: each solved thread snaps over the falls in ink (named) or steel (not named)
  ALL.forEach((th) => {
    if (!th.solved || t < th.fallAt) return;
    const u = snap(t, th.fallAt), [ex, ey] = th.end, col = th.named ? MINT : STEEL_L, o = dimOf(th.rank) * (th.band >= 0 ? lowOn : 1);
    ctx.strokeStyle = rgba(col, o); ctx.lineWidth = (th.band >= 0 ? 0.8 : 1.8) * wl;
    ctx.beginPath(); ctx.moveTo(SX(ex - 10), SY(ey)); ctx.quadraticCurveTo(SX(ex), SY(ey), SX(ex + 2), SY(ey + 7 * u)); ctx.stroke();
    if (th.band < 0) { ctx.fillStyle = rgba(col, o); ctx.beginPath(); ctx.arc(SX(ex + 2), SY(ey + 7 * u), 2.2 * wl, 0, 6.283); ctx.fill(); }
  });
  // open threads run on past the falls, dashed
  const runOn = rp(t, T_FALL1, T_FALL1 + 0.5);
  if (runOn > 0) RIVER.filter((r) => !r.solved).forEach((th) => {
    ctx.strokeStyle = rgba(PAPER, runOn * dimOf(th.rank) * 0.8); ctx.lineWidth = 1.2 * wl; ctx.setLineDash([3 * wl, 3 * wl]);
    ctx.beginPath(); ctx.moveTo(SX(XR), SY(th.end[1])); ctx.lineTo(SX(XR + 26 * runOn), SY(th.end[1])); ctx.stroke(); ctx.setLineDash([]);
  });

  // ---- right-hand labels (world-anchored)
  if (labels > 0) {
    RIVER.forEach((th) => {
      const fell = th.solved && t >= th.fallAt, x = SX(XR + 34), y = SY(th.end[1]) + ls * 0.33, o = labels * dimOf(th.rank);
      if (y < -30 || y > 1110) return;
      ctx.font = font(th.rank <= 10 ? 600 : 400, ls); ctx.textAlign = 'left';
      ctx.fillStyle = rgba(fell ? MINT : PAPER, o * (fell ? 1 : 0.85)); ctx.fillText(th.name, x, y);
      const w = ctx.measureText(th.name + ' ').width;
      text(ctx, `${th.year}${!th.solved && runOn > 0 ? ' · open' : ''}`, x + w, y, ls * 0.78, STEEL, o, {mono: true});
    });
    const ring = rp(t, PLUS1_AT, PLUS1_AT + 0.3) * (1 - 0.6 * rp(t, B + 21, B + 22));
    OPEN_TOP.forEach((th) => {                                             // one of these six fell; Binder does not say which
      if (ring <= 0) return;
      const r = (3.2 + 0.8 * Math.sin(t * 3 + th.rank)) * wl;
      ctx.strokeStyle = rgba(STEEL_L, ring); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(SX(XR + 34) - 10 - ls * 0.15, SY(th.end[1]), r, 0, 6.283); ctx.stroke();
    });
    // lower channel: counts, never seats
    const lsz = Math.min(12 * z, 19);
    BANDS.forEach((b, bi) => {
      const [y0, y1] = BAND_Y[bi], items = LOW.filter((r) => r.band === bi), fell = items.filter((r) => r.solved && t >= r.fallAt).length;
      const y = SY((y0 + y1) / 2) + lsz * 0.35, o = labels * lowOn * (bi === 3 ? 1 - 0.72 * top100 : 1);
      const lab = `${b.label}: ${items.length}`;
      text(ctx, lab, SX(XR + 34), y, lsz, b.named ? MINT : STEEL_L, o * 0.9);
      ctx.font = font(400, lsz); const lw = ctx.measureText(lab + '  ').width;
      if (fallsOn > 0) text(ctx, `· ${fell} fell`, SX(XR + 34) + lw, y, lsz * 0.9, b.named ? MINT : STEEL_L, o * fallsOn, {mono: true});
    });
    const names = LOW.filter((r) => r.band === 0).sort((a, b) => a.rank - b.rank), nsz = Math.min(10.5 * z, 17);
    names.forEach((th, k) => {
      const fell = t >= th.fallAt, x = SX(1660 + (k % 2) * 128), y = SY(BAND_Y[0][0] + 16 + Math.floor(k / 2) * 12.2) + nsz * 0.35;
      text(ctx, th.name, x, y, nsz, fell ? MINT : STEEL_L, labels * lowOn * dimOf(th.rank) * (fell ? 0.95 : 0.5));
    });
    text(ctx, 'origins not published →', SX(X(1880)), SY(640) + 5, Math.min(14 * z, 20), STEEL, lowOn * labels, {align: 'right'});
  }

  // ---- the opening: spring labels, the statement, the primes, 1859
  const close = rp(z, 2.4, 3.4);
  const spring = (th: Th, s: string, on: number, sub?: string, subOn = 0) => {
    const [x, y] = th.pts[0], o = on * close;
    if (o <= 0) return;
    ctx.strokeStyle = rgba(PAPER, o * 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(SX(x), SY(y) + 6); ctx.lineTo(SX(x), SY(y) + 30); ctx.stroke();
    text(ctx, s, SX(x) - 2, SY(y) + 58, 30, PAPER, o, {w: 500});
    if (sub) text(ctx, sub, SX(x) - 2, SY(y) + 98, 30, PAPER, o * subOn, {mono: true});
  };
  const mathOn = rp(t, A + 9.2, A + 9.9);
  spring(RIVER[0], 'Goldbach', mathOn, '1742', 1);
  if (RIVER[1].name.startsWith('Waring')) spring(RIVER[1], "Waring's problem", mathOn, '1770', 1);
  spring(RH, 'Riemann hypothesis', rp(t, A + 18.4, A + 18.9) * (1 - rp(t, A + 27.4, A + 28)), 'posed 1859', rp(t, A + 25.8, A + 26.3));
  {
    const o = close * (1 - rp(t, A + 27.3, A + 27.9));
    const stmt = 'every non-trivial zero of ζ(s) has real part ½';
    const n = Math.floor(stmt.length * cl((t - (A + 18.7)) / 2.2));
    if (n > 0) text(ctx, stmt.slice(0, n), SX(X(1866)), SY(yRH(1866)) + 84, 24, PAPER, o * 0.9, {mono: true});
    // the number line along the thread: integers tick, primes stand up and are numbered
    const pr = cl((t - (A + 22.64)) / 1.4), x0 = X(1866.2), step = 26 / 8.4;
    for (let n2 = 1; n2 <= 60; n2++) {
      const show = rp(pr * 60, n2 - 1, n2); if (show <= 0) break;
      const wx = x0 + (n2 - 1) * step, sx = SX(wx), sy = SY(yRH(T0 + ((wx - XL) * (TE - T0)) / (XR - XL)));
      const p = PRIMES.has(n2);
      ctx.fillStyle = rgba(PAPER, o * show * (p ? 1 : 0.45)); ctx.fillRect(sx - 0.75, sy + 3, 1.5, p ? 13 : 5);
      if (p) text(ctx, String(n2), sx, sy + 34, 15, PAPER, o * show, {mono: true, align: 'center'});
    }
  }

  // ---- the waterfall of code at the end of the Riemann thread (screen-anchored to it, scales with zoom)
  const wf = rp(t, A + 28.4, A + 28.9) * (1 - rp(t, B + 0.2, B + 1.6));
  if (wf > 0) {
    const s = z / 5, ox = SX(RHE[0]) + 40 * s, oy = SY(RHE[1]) + 12 * s, H = 560, scroll = (t - A) * 34;
    const sweep = rp(t, A + 34.64, A + 35.8), reader = t - (A + 36.76);
    for (let k = 0; k < 17; k++) {
      const grow = sm((t - (A + 28.48 + k * 0.038)) / 0.5); if (grow <= 0) continue;
      const x = ox + k * 30 * s, h = H * grow, base = Math.floor(scroll / 4), frac = scroll % 4;
      for (let j = 0; j * 4 < h; j++) {
        const yy = j * 4 + frac; if (yy > h) break;
        const id = j - base, ind = Math.floor(hash(k * 7919 + id) * 3) * 3, len = 3 + hash(k * 131 + id * 7) * (14 - ind);
        const checked = yy < H * sweep, read = k === 0 && reader > 0 && yy < 20 + reader * 24;
        ctx.fillStyle = read ? rgba(EMBER, wf * 0.95) : rgba(MINT, wf * (checked ? 0.85 : 0.32));
        ctx.fillRect(x + ind * s, oy + yy * s, len * s, Math.max(0.8, 1.6 * s));
      }
    }
    if (sweep > 0 && sweep < 1) { ctx.fillStyle = rgba('#FFFFFF', wf * 0.9); ctx.fillRect(ox - 6 * s, oy + H * sweep * s, (17 * 30 + 6) * s, 1.5); }
    if (reader > 0) {                                                      // Alpöge, still reading
      const ry = oy + Math.min(H, 20 + reader * 24) * s;
      ctx.fillStyle = rgba(EMBER, wf); ctx.beginPath(); ctx.arc(ox - 8 * s, ry, 4.5 * s, 0, 6.283); ctx.fill();
      text(ctx, 'Alpöge, reading', ox - 18 * s, ry + 5 * s, 17 * s, EMBER, wf * rp(t, A + 36.9, A + 37.4), {mono: true, align: 'right'});
    }
    text(ctx, '17,000,000', ox, oy - 54 * s, 46 * s, MINT, wf * snap(t, A + 29.12), {w: 600});
    text(ctx, 'lines of code a computer can check', ox, oy - 20 * s, 22 * s, PAPER, wf * rp(t, A + 29.52, A + 30.0));
    text(ctx, '17 strands × 1,000,000 lines', ox, oy + (H + 30) * s, 17 * s, STEEL_L, wf * rp(t, A + 29.6, A + 30.2), {mono: true});
    const ok = snap(t, A + 35.76) * wf, rx = ox + (17 * 30 + 40) * s;
    text(ctx, '✓ accepted by Lean’s kernel', rx, oy + 250 * s, 30 * s, MINT, ok, {w: 600});
    text(ctx, 'within a day', rx, oy + 292 * s, 30 * s, PAPER, ok);
    text(ctx, 'Lean FRO · Mathlib Initiative', rx, oy + 330 * s, 17 * s, STEEL_L, ok, {mono: true});
  }

  // ---- researcher-years: constant-area rectangles hanging from the axis (team size down, years back from today)
  const ry = rp(t, B + 19.9, B + 20.8);
  if (ry > 0) {
    const grow = rp(t, B + 23.68, B + 24.3), E = 12000 + 23000 * rp(t, B + 25.08, B + 26.0);
    const lnN = Math.log(1000) + (Math.log(100) - Math.log(1000)) * rp(t, B + 24.3, B + 25.0) + (Math.log(400) - Math.log(100)) * rp(t, B + 26.3, RIVER_END - 0.2);
    const N = Math.exp(lnN), yrs = E / N, k = (XR - XL) / (TE - T0);
    const PX = (n: number) => SY(CH0) + n * PPL * z, YX = (back: number) => SX(XR - back * k);
    // axes
    ctx.fillStyle = rgba(STEEL, ry * 0.8); ctx.fillRect(SX(XR) + 8, SY(CH0), 1, 1000 * PPL * z);
    [0, 250, 500, 750, 1000].forEach((n) => {
      ctx.fillStyle = rgba('#FFFFFF', ry * 0.07); ctx.fillRect(SX(XL), PX(n), SX(XR) - SX(XL), 1);
      text(ctx, fmt(n), SX(XR) + 16, PX(n) + 5, 14, STEEL_L, ry, {mono: true});
    });
    text(ctx, 'mathematicians working full time ↓', SX(XR) + 70, PX(1000) + 5, 14, STEEL_L, ry, {mono: true});
    // iso-effort curves: 12,000 solid, 35,000 dashed
    const curve = (EE: number, nTo: number, o: number, dash: boolean) => {
      if (o <= 0) return;
      ctx.strokeStyle = rgba(EMBER, o); ctx.lineWidth = 1.6; ctx.setLineDash(dash ? [6, 5] : []);
      ctx.beginPath(); let first = true;
      for (let lnn = Math.log(1000); lnn >= Math.log(nTo) - 1e-6; lnn -= 0.01) {
        const n = Math.exp(lnn), x = YX(EE / n); if (x < SX(XL) - 2) break;
        if (first) { ctx.moveTo(x, PX(n)); first = false; } else ctx.lineTo(x, PX(n));
      }
      ctx.stroke(); ctx.setLineDash([]);
    };
    curve(12000, t > B + 25.1 ? 30 : Math.max(N, 30), ry * grow * 0.9, false);
    curve(35000, 30, ry * rp(t, B + 25.9, B + 26.4) * 0.9, true);
    // the rectangle and its dots (1 dot = 10 researcher-years)
    const w = yrs * grow, x0 = YX(w), x1 = SX(XR), y0 = PX(0), y1 = PX(N);
    if (grow > 0) {
      ctx.fillStyle = rgba(EMBER, 0.1 * ry); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.strokeStyle = rgba(EMBER, ry); ctx.lineWidth = 1.4; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      const shown = E * grow;
      DOTS.forEach((d) => {
        if (d.a >= shown) return;
        const x = YX(d.a / N), y = y0 + d.v * (y1 - y0), tw = 0.55 + 0.45 * Math.sin(t * 2.1 + d.ph);
        ctx.fillStyle = rgba(EMBER, ry * tw * (d.a < 12000 ? 1 : 0.8)); ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
      });
      const nR = N >= 300 ? Math.round(N / 50) * 50 : Math.round(N / 10) * 10, yR = Math.round(E / nR);
      const lx = Math.max(x0, SX(XL) + 4), lab = `${fmt(nR)} mathematicians × ${fmt(yR)} years: start in ${Math.round(2026 - yR)}`;
      const tx = Math.min(lx, x1 - 470);
      text(ctx, lab, tx, y1 + 24, 18, EMBER, ry * grow, {mono: true});
      text(ctx, '1 dot = 10 researcher-years · if the work split evenly (it would not)', tx, y1 + 46, 14, STEEL_L, ry * grow, {mono: true});
    }
    // one person alone: a hairline one mathematician tall, running off the chart to the left
    const alone = rp(t, B + 26.4, B + 27.2);
    if (alone > 0) {
      ctx.fillStyle = rgba(EMBER, alone); ctx.fillRect(SX(XR) - (SX(XR) - (SX(XL) - 120)) * alone, PX(0) - 1, (SX(XR) - (SX(XL) - 120)) * alone, 1.5);
      text(ctx, '← 1 mathematician alone (the hairline at the top): 12,000 to 35,000 years', SX(XL), PX(0) + 150, 16, EMBER, alone, {mono: true});
    }
  }

  // ---- time axis: sticks to the bottom of the frame when the river is close
  {
    const pxYr = z * (XR - XL) / (TE - T0), stepY = [1, 5, 10, 25, 50].find((s) => s * pxYr >= 110) ?? 50;
    const ay = Math.min(SY(AXY), 1004), o = Math.max(rp(t, A + 9.2, A + 10), rp(t, B + 2.2, B + 3));
    ctx.fillStyle = rgba('#FFFFFF', 0.12 * o); ctx.fillRect(0, ay, 1920, 1);
    const tStart = Math.max(1650, Math.ceil((T0 + (cx - 960 / z - XL) / ((XR - XL) / (TE - T0))) / stepY) * stepY);
    for (let y = tStart; y <= 2020; y += stepY) {
      const x = SX(X(y)); if (x > 1920) break;
      ctx.fillStyle = rgba('#FFFFFF', 0.18 * o); ctx.fillRect(x, ay - 4, 1, 8);
      text(ctx, String(y), x, ay + 22, 15, STEEL, o, {mono: true, align: 'center'});
    }
  }

  // ---- the frame's own captions (screen space, top left)
  const hd = (s: string, o: number) => text(ctx, s, 80, 70, 17, STEEL_L, o, {mono: true});
  hd('OPEN PROBLEMS IN MATHEMATICS · each line starts in the year its problem was posed', rp(t, A + 9.2, A + 10) * (1 - rp(t, B - 0.6, B)));
  {
    const o = rp(t, A + 14.56, A + 15.1) * (1 - rp(t, B - 0.6, B));
    text(ctx, 'Levent Alpöge (Anthropic), with Claude', 80, 116, 32, PAPER, o, {w: 500});
    text(ctx, 'released 20 Nov 2026 · Lean archive audit: arXiv 2611.37492', 80, 150, 17, STEEL_L, o * rp(t, A + 15.84, A + 16.4), {mono: true});
  }
  const binder = rp(t, B + 1.2, B + 1.8) * (1 - rp(t, B + 19.6, B + 20.2));
  hd('DAMON BINDER · the 300 most-studied open problems in mathematics', binder);
  if (binder > 0) {
    const counting = rp(t, T_FALL0 - 0.3, T_FALL0);
    const n = ORDER.filter((_, k) => t >= fallTime[k]).length;
    const big = counting > 0 ? String(n) : '300', sub = counting > 0 ? 'of 300 have fallen since May 2026' : 'problems';
    const bo = binder * rp(t, B + 2.24, B + 2.6);
    text(ctx, big, 80, 150, 64, counting > 0 ? MINT : PAPER, bo, {w: 600});
    ctx.font = font(600, 64); const bw = ctx.measureText(big).width;
    text(ctx, sub, 80 + bw + 16, 150, 24, STEEL_L, bo);
    // the strip: 300 hairlines, one per problem (a count, not seats); 3 ember = a normal year
    const normal = rp(t, B + 7.36, B + 7.8) * (1 - rp(t, T_FALL0 - 0.4, T_FALL0));
    for (let k = 0; k < 300; k++) {
      const o = ORDER[k], lit = k < n && counting > 0;
      const col = lit ? (o === 'plus1' ? STEEL_L : (o as Th).named ? MINT : STEEL_L) : k < 3 && normal > 0 ? EMBER : '#FFFFFF';
      const a = lit ? 1 : k < 3 && normal > 0 ? normal : 0.16;
      ctx.fillStyle = rgba(col, bo * a); ctx.fillRect(80 + k * 2.2, 172, 1.2, lit || (k < 3 && normal > 0) ? 26 : 18);
    }
    const third = rp(t, B + 11.96, B + 12.4);
    ctx.fillStyle = rgba(PAPER, bo * third); ctx.fillRect(80 + 100 * 2.2 - 1, 166, 1.5, 38);
    text(ctx, '⅓', 80 + 100 * 2.2 + 6, 166, 16, PAPER, bo * third, {mono: true});
    text(ctx, 'a normal year: about 3 (1%)', 80, 232, 24, EMBER, bo * normal);
    const after = rp(t, B + 12.76, B + 13.2);
    text(ctx, '88 by AI or with it · 7 by people alone', 80, 232, 22, PAPER, bo * after);
    text(ctx, 'shown in rank order (the data has no dates)', 80, 258, 14, STEEL, bo * after, {mono: true});
    text(ctx, 'ink: named, AI involved · steel: solver not named', 80, 276, 14, STEEL, bo * after, {mono: true});
    const top = rp(t, B + 14.24, B + 14.7);
    text(ctx, '32 of the top 100', 80, 316, 30, MINT, bo * top, {w: 600});
    text(ctx, `31 shown + 1 top-ten solve Binder does not name: one of the six ◦`, 80, 342, 16, STEEL_L, bo * top * rp(t, B + 15.1, B + 15.6), {mono: true});
  }
  const est = rp(t, B + 19.92, B + 20.6);
  hd("BINDER'S ESTIMATE · the human work these solves would have taken", est);
  if (est > 0) {
    text(ctx, '12,000', 80, 150, 64, EMBER, snap(t, B + 24.16), {w: 600});
    text(ctx, '– 35,000', 300, 150, 64, EMBER, snap(t, B + 25.92), {w: 600});
    text(ctx, 'researcher-years', 80, 190, 26, PAPER, rp(t, B + 26.4, B + 26.9));
    text(ctx, 'straight-line fit · logarithmic fit · for the 88 solved by AI or with it', 80, 220, 15, STEEL, rp(t, B + 26.4, B + 26.9), {mono: true});
  }
  // source line
  const src1 = rp(t, A + 14.56, A + 15.1) * (1 - rp(t, B - 0.6, B)), src2 = rp(t, B + 1.2, B + 1.8);
  text(ctx, 'Proof: L. Alpöge, Nov 2026 (via Binder’s link) · arXiv 2611.37492', 80, 1058, 15, STEEL, src1 * 0.9, {mono: true});
  text(ctx, 'Source: Damon Binder, "Quantifying the mathocalypse", LessWrong, 2 Dec 2026 · years posed: data/binder_problems.csv', 80, 1058, 15, STEEL, src2 * 0.9, {mono: true});

  // one hard key from the upper left: a brightness falloff (no blur, no glow)
  const kg = ctx.createRadialGradient(150, 0, 0, 150, 0, 2400);
  kg.addColorStop(0, 'rgba(0,0,0,0)'); kg.addColorStop(0.6, 'rgba(0,0,0,0.1)'); kg.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = kg; ctx.fillRect(0, 0, 1920, 1080);
}
