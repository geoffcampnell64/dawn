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
// v04 (review 3, docs/river_v4.md): type for a 1080p laptop viewer. Every label on screen is >= 28 px (key figures 48-72 px)
// except the 18 px source line; anything not spoken and not needed to read the picture was cut (the 54-name label column,
// band counts, ζ statement, legends, the iso-effort curves, the axis ticks of the chart); method notes moved to the source line.
// v06 (Geoff 11 Dec: "clunky … grappling with what I'm looking at … the check is a subtle hatch … the researcher-years bar is
// dull"; docs/river_v6.md). What the viewer must get: famous problems stayed open for generations (each line runs from the year
// it was posed to today), and since May 2026 AI has closed dozens of them at once. So:
//  * ONE strand first, on a still wide frame: Goldbach draws 1742 -> today with "posed 1742 / open for N years" counting as it
//    runs, ember figures standing where people made real progress, "still open" at today. Then the Riemann strand the same way
//    ("open since 1859" draws it), with the primes on a number line as spoken. The other strands only arrive on "three hundred"
//    (the two intro strands morph from their flat layout into the river).
//  * Solved = a drawn mint check mark: a big one lands on "day." (confirmed), then one on each solved strand's end in the burst.
//  * Researcher-years = a crowd of 100 mathematician figures (abstract/People.tsx) who would have had to start in 1906 (12,000)
//    or 1676 (35,000) and work to today, against a mint sliver for May -> Nov 2026.
import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {PROBLEMS} from '../artcards/maths/data';
import {buildPerson, drawPerson, idleWrite, Person} from '../abstract/People';
import {FPS, L} from './timing';
import l65 from '../../../vo/P3/L65.words.json';

export const RIVER_END = L.L69 + 1.6;
const A = L.L65, B = L.L67;                                   // word time -> Part time: A + s (L65), B + s (L67)
// L65 cues come from the take's own word times (vo/P3/L65.words.json, VO v5 re-record), so a new take re-syncs itself;
// w(word, n) = Part time of the n-th occurrence (0-based) of that exact word token. Throws if the take no longer says it.
const W65 = l65 as [string, number, number][];
const w = (word: string, n = 0) => { const h = W65.filter((x) => x[0] === word)[n]; if (!h) throw new Error(`L65: no "${word}" #${n}`); return A + h[1]; };
const EMBER = '#F06A2A', MINT = '#19E3A1', STEEL = '#7A8498', STEEL_L = '#AFB7C2', PAPER = '#F2F2EE';

// ---- helpers
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const rp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const snap = (t: number, a: number) => { const u = cl((t - a) / (4 / FPS)); return 1 - Math.pow(1 - u, 3); };  // 4-frame snap
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
// type scale (screen px at 1920 x 1080): nothing a viewer must read is under 28 px; the source line is the only small text
const TY = {src: 18, label: 28, body: 32, title: 32, key: 48, hero: 72};
// L65 re-record (VO v5: "...confirmed it within a day. Five days later, another team rewrote it in seventy-six thousand lines.").
// Part time of "Five"; null switches the beat off. "rewrote" -> "thousand": the 17 strands compress into one 76,000-line bar at
// true scale; "5 days later, another team's rewrite:" lands on "Five", "76,000 lines" (48 px) on "seventy-six".
export const L65_76K: number | null = w('Five');
const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${cl(a).toFixed(3)})`;

// ---- world layout (zoom 1 = this 1920 x 1080 layout)
const T0 = 1640, TE = 2026.9, TF = 2026.37, XL = 100, XR = 1400;   // Nov 2026 at XR; the falls (May 2026) at XF
const X = (t: number) => XL + ((XR - XL) * (t - T0)) / (TE - T0);
const XF = X(TF), YC = 300, AXY = 724;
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
const GB = RIVER[0];                                                     // Goldbach (1742), the first strand a viewer meets

// ---- v06 intro: Goldbach and Riemann alone, flat, before the river. Each has a flat layout (FLAT_Y) that morphs into its river
// layout from L67's start (morph), when the other strands arrive.
const FLAT_Y = new Map<Th, number>([[GB, 300], [RH, 372]]);
const FPTS = new Map<Th, [number, number][]>([...FLAT_Y].map(([th, y0]) => [th, th.pts.map(([x], k): [number, number] => {
  const tt = T0 + ((x - XL) * (TE - T0)) / (XR - XL), age = tt - th.year!;
  return [x, y0 + (k < th.pts.length - 1 && age < 8 ? (1 - age / 8) ** 2 * 22 : 0)];
})]));
// real progress on each problem (ember figures on the strand; names in the source line)
const TRIED = new Map<Th, number[]>([[GB, [1923, 1930, 1937, 1973, 2013]], [RH, [1896, 1914, 1942, 1974, 1989]]]);
const CROWD: Person[] = Array.from({length: 100}, (_, k) => buildPerson(k + 301));
const TRIED_P: Person[] = Array.from({length: 10}, (_, k) => buildPerson(k + 77));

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
const T_RH = w('day.');                                                // v06: RH is solved (its check lands) on "confirmed it within a day"
const fallTime: number[] = ORDER.map((_, k) => (k === 0 ? T_RH : T_FALL0 + ((T_FALL1 - T_FALL0) * (k - 1)) / (ORDER.length - 2)));
ORDER.forEach((o, k) => { if (o !== 'plus1') o.fallAt = fallTime[k]; });
const PLUS1_AT = fallTime[ORDER.indexOf('plus1')];
const OPEN_TOP = RIVER.filter((r) => r.rank <= 10 && !r.solved);

// ---- camera: monotone cubic through keys (Part time, centre x, centre y, zoom)
// v06: a still wide frame (1684 -> beyond today) for the two intro strands, a push into the Riemann strand's end for the proof,
// then the v05 moves for L67. FL_RHE = the Riemann strand's end in its flat (intro) layout.
const FL_RHE: [number, number] = [XR, FLAT_Y.get(RH)!];
const WIDE: [number, number, number] = [950, 461, 1.37];
const KEYS: [number, number, number, number][] = [
  [A - 0.8, WIDE[0], WIDE[1], WIDE[2] - 0.03],
  [w('mathematics,'), WIDE[0], WIDE[1], WIDE[2]],                          // Goldbach draws itself across the centuries
  [w('had'), WIDE[0] + 4, WIDE[1], WIDE[2] + 0.05],                         // "had been open since 1859": Riemann draws
  [w('The', 1) + 0.25, WIDE[0] + 14, WIDE[1] - 4, WIDE[2] + 0.1],
  [w('million') + 0.08, FL_RHE[0] + 96, FL_RHE[1] + 42, 5.0],               // into the Riemann strand's end: the proof
  [B - 0.2, FL_RHE[0] + 96, FL_RHE[1] + 42, 5.5],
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
// v06: each strand is drawn up to its own head year. Goldbach runs 1742 -> today from "mathematics" to the end of "laboratory";
// Riemann springs on "Riemann" and runs to today on "had been open since 1859"; every other strand arrives on "three hundred".
const T_MATH = w('mathematics,');
const G_RUN: [number, number] = [T_MATH + 0.1, w('laboratory.') + 0.35];
const R_RUN: [number, number] = [w('had') - 0.05, w('fifty-nine.') + 0.55];
const T_ALL = B + 2.24;
const lin = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return u < 0.1 ? (u * u) / 0.2 : u > 0.9 ? 1 - ((1 - u) * (1 - u)) / 0.2 : u; };
const headYear = (th: Th, t: number) => {
  if (th === GB) return t < G_RUN[0] ? -Infinity : th.year! + (TE - th.year!) * lin(t, G_RUN[0], G_RUN[1]);
  if (th === RH) { if (t < w('Riemann')) return -Infinity; return 1859 + 7 * sm((t - w('Riemann')) / 0.6) + (TE - 1866) * lin(t, R_RUN[0], R_RUN[1]); }
  return t < T_ALL ? -Infinity : T0 + (TE + 1 - T0) * lin(t, T_ALL, T_ALL + 1.4);
};
const morphAt = (t: number) => rp(t, B + 0.3, B + 2.5);
// a strand's points as drawn now: the two intro strands ease from their flat layout into the river
const live = (th: Th, m: number): Th => {
  const f = FPTS.get(th); if (!f || m >= 1) return th;
  const pts = th.pts.map(([x, y], k): [number, number] => [x, f[k][1] + (y - f[k][1]) * m]), cum = arc(pts);
  return {...th, pts, cum, len: cum[cum.length - 1], end: pts[pts.length - 1]};
};
// a drawn check mark centred at (x, y), `size` px tall; p 0..1 draws it (short stroke, then the long one)
const check = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, p: number, col: string, o: number) => {
  if (p <= 0 || o <= 0.003) return;
  const P: [number, number][] = [[-0.42, 0.02], [-0.12, 0.34], [0.48, -0.4]].map(([a, b]) => [x + a * size, y + b * size]);
  const l1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), l2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), d = cl(p) * (l1 + l2);
  ctx.strokeStyle = rgba(col, o); ctx.lineWidth = Math.max(2.5, size * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
  if (d <= l1) ctx.lineTo(P[0][0] + (P[1][0] - P[0][0]) * d / l1, P[0][1] + (P[1][1] - P[0][1]) * d / l1);
  else { ctx.lineTo(P[1][0], P[1][1]); const u = (d - l1) / l2; ctx.lineTo(P[1][0] + (P[2][0] - P[1][0]) * u, P[1][1] + (P[2][1] - P[1][1]) * u); }
  ctx.stroke(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
};
const drawP = (t: number, a: number, dur = 0.22) => cl((t - a) / dur);

const at = (th: Th, s: number): [number, number, number] => {                       // point + heading at arc length s
  let lo = 0, hi = th.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (th.cum[m] <= s) lo = m; else hi = m; }
  const a = th.pts[lo], b = th.pts[hi], u = (s - th.cum[lo]) / Math.max(1e-6, th.cum[hi] - th.cum[lo]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
};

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
  const m = morphAt(t), gbL = live(GB, m), rhL = live(RH, m);
  const lv = (th: Th) => (th === GB ? gbL : th === RH ? rhL : th);
  const introOn = 1 - rp(t, B + 0.2, B + 1.4);                            // intro labels and figures leave as the river arrives
  const rySec = rp(t, B + 19.9, B + 20.8);                                 // researcher-years: the river steps back
  const ls = Math.min(15 * z, 25);                                         // label size (screen px)

  // ---- 1992-2025 vs May-Nov 2026 (on the same linear axis)
  const span = rp(t, B + 16.3, B + 16.9) * (1 - rp(t, B + 20.6, B + 21.6));
  if (span > 0) {
    const x0 = SX(X(1992)), x1 = SX(X(2026)), y0 = SY(36), y1 = SY(704);
    ctx.fillStyle = rgba(EMBER, 0.09 * span); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = rgba(EMBER, 0.6 * span); ctx.fillRect(x0, y0, 1, y1 - y0); ctx.fillRect(x1 - 1, y0, 1, y1 - y0);
    ctx.fillStyle = rgba(MINT, 0.5 * span); ctx.fillRect(SX(XF), y0, Math.max(2, SX(XR) - SX(XF)), y1 - y0);
    text(ctx, 'previous three decades:', x1 - 10, y0 - 54, TY.body, EMBER, span, {align: 'right'});
    text(ctx, 'fewer than 32', x1 - 10, y0 - 14, TY.body, EMBER, span, {align: 'right', w: 600});
    text(ctx, 'since May: 32', SX(XR) + 12, y0 - 14, TY.body, MINT, span, {w: 600});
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

  // ---- the river of named, dated problems: each strand drawn up to its own head year
  RIVER.forEach((th0, i) => {
    const hy = headYear(th0, t); if (hy < th0.year!) return;
    const th = lv(th0), hxW = hy > TE ? Infinity : X(hy);
    const hero = th0 === RH || th0 === GB ? introOn : 0;
    const o = dimOf(th.rank) * (0.5 + 0.45 * hero + 0.1 * Number(th.rank <= 10)) * (1 - 0.45 * rySec);
    ctx.strokeStyle = rgba(PAPER, o); ctx.lineWidth = (th.rank <= 10 ? 1.5 : 1.0) * wl + 1.4 * hero;
    ctx.beginPath(); let hx = 0, hy2 = 0;
    for (let k = 0; k < th.pts.length; k++) { const p = th.pts[k]; if (p[0] > hxW) break; hx = SX(p[0]); hy2 = SY(p[1]); if (k) ctx.lineTo(hx, hy2); else ctx.moveTo(hx, hy2); }
    ctx.stroke();
    if (hxW < th.end[0]) { ctx.fillStyle = rgba('#FFFFFF', 0.95); ctx.beginPath(); ctx.arc(hx, hy2, 2.4 * wl + 2 * hero, 0, 6.283); ctx.fill(); }   // the drawing head
    // flowing particles: a sparse layer always, a dense one when close
    const dense = rp(z, 2.6, 4);
    for (const [sp, oo, ln] of [[110, 0.9, 7], [26, 0.55 * dense, 4]] as [number, number, number][]) {
      if (oo <= 0) continue;
      for (let s = (flow + hash(i * 3 + sp) * sp) % sp; s < th.len; s += sp) {
        const [x, y, a] = at(th, s), X0 = SX(x), Y0 = SY(y);
        if (x > hxW) break;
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
    text(ctx, 'since May 2026', SX(XF) - 10, Math.min(SY(AXY), 1004) - 12, TY.label, MINT, fallsOn, {align: 'right'});   // above the pinned axis
  }
  // solved: each solved strand of the river ends in a mint check mark (it lands at its fall); the unnamed lower channel, too
  // dense for marks, keeps its small drop over the falls
  ALL.forEach((th0) => {
    if (!th0.solved || t < th0.fallAt) return;
    const th = lv(th0), [ex, ey] = th.end, o = dimOf(th.rank) * (th.band >= 0 ? lowOn : 1) * (1 - 0.45 * rySec);
    if (th.band < 0) {
      const big = th0 === RH ? rp(t, B + 0.4, B + 1.4) : 1;                // the Riemann strand's own mark joins once the proof's big one leaves
      check(ctx, SX(ex) + 9 + 11 * Math.min(z, 1.6), SY(ey), 14 * Math.min(z, 1.6), drawP(t, th0.fallAt, 0.16), MINT, o * big);
      return;
    }
    const u = snap(t, th.fallAt), col = th.named ? MINT : STEEL_L;
    ctx.strokeStyle = rgba(col, o); ctx.lineWidth = 0.8 * wl;
    ctx.beginPath(); ctx.moveTo(SX(ex - 10), SY(ey)); ctx.quadraticCurveTo(SX(ex), SY(ey), SX(ex + 2), SY(ey + 7 * u)); ctx.stroke();
  });
  // open threads run on past the falls, dashed
  const runOn = rp(t, T_FALL1, T_FALL1 + 0.5);
  if (runOn > 0) RIVER.filter((r) => !r.solved && r !== GB).forEach((th) => {
    ctx.strokeStyle = rgba(PAPER, runOn * dimOf(th.rank) * 0.8); ctx.lineWidth = 1.2 * wl; ctx.setLineDash([3 * wl, 3 * wl]);
    ctx.beginPath(); ctx.moveTo(SX(XR), SY(th.end[1])); ctx.lineTo(SX(XR + 26 * runOn), SY(th.end[1])); ctx.stroke(); ctx.setLineDash([]);
  });

  // ---- Goldbach stays open: a dashed run-on from today, once its strand has reached today
  {
    const g = rp(headYear(GB, t), TE - 0.5, TE + 0.01);
    if (g > 0) { ctx.strokeStyle = rgba(PAPER, g * 0.85); ctx.lineWidth = 1.4 * wl + 1.4 * introOn; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(SX(XR) + 4, SY(gbL.end[1])); ctx.lineTo(SX(XR) + 4 + 34 * g, SY(gbL.end[1])); ctx.stroke(); ctx.setLineDash([]); }
  }
  // ---- right-hand labels in the river (from "three hundred"): the two strands the viewer met, and one more solve, with their age
  if (labels > 0) {
    const lab = (th0: Th, s: string, col: string, o: number, dy: number) => {
      const y = SY(lv(th0).end[1]) + TY.label * 0.33 + dy;
      if (y > -30 && y < 1110) text(ctx, s, SX(XR) + 46, y, TY.label, col, o * (1 - 0.45 * rySec), {w: 500});
    };
    lab(GB, 'Goldbach: still open, 284 years', PAPER, labels, -5);
    lab(RH, 'Riemann: solved after 167 years', MINT, labels, 5);
    const hw = RIVER.find((r) => r.name === 'Hadwiger');
    if (hw) lab(hw, 'Hadwiger: solved after 83 years', MINT, labels * rp(t, hw.fallAt + 0.3, hw.fallAt + 0.8) * dimOf(hw.rank), 0);
  }

  // ---- the intro: one strand at a time, with plain labels under its spring and the people who made progress on it
  const block = (th: Th, name: string, nameOn: number, posedOn: number, countOn: number) => {
    const o = introOn; if (o <= 0 || nameOn <= 0) return;
    const [x] = th.pts[0], y = SY(FLAT_Y.get(th)!), sx = SX(x);
    ctx.fillStyle = rgba(PAPER, o * nameOn * 0.5); ctx.fillRect(sx - 0.5, y + 12, 1, 22);
    text(ctx, name, sx - 2, y + 70, TY.body, PAPER, o * nameOn, {w: 600});
    text(ctx, `posed ${th.year}`, sx - 2, y + 108, TY.label, STEEL_L, o * posedOn, {mono: true});
    const n = Math.max(0, Math.floor(Math.min(TE, headYear(th, t)) - th.year!));
    text(ctx, `open for ${n} years`, sx - 2, y + 150, TY.body, PAPER, o * countOn, {w: 500});
  };
  const gOn = rp(t, T_MATH - 0.1, T_MATH + 0.4), rOn = rp(t, w('Riemann'), w('Riemann') + 0.45);
  block(GB, 'Goldbach conjecture', gOn, gOn, gOn);
  block(RH, 'Riemann hypothesis', rOn, rOn, rp(t, R_RUN[0], R_RUN[0] + 0.3));
  // figures where people made real progress (names in the source line); one ember key the first time
  for (const [th0, ys] of TRIED) {
    const th = lv(th0), head = headYear(th0, t);
    ys.forEach((yr, k) => {
      const on = rp(head, yr, yr + 6) * introOn; if (on <= 0) return;
      const q = th.pts[Math.min(th.pts.length - 1, Math.round((yr - th0.year!) / 0.75))], pp = TRIED_P[k + (th0 === RH ? 5 : 0)];
      drawPerson(ctx, pp, t, SX(q[0]), SY(q[1]) - 3, 30 * Math.min(1.25, z / 1.37), {alpha: on, write: idleWrite(pp, t)});
    });
  }
  {
    const q = gbL.pts[Math.round((1923 - 1742) / 0.75)], o = rp(headYear(GB, t), 1923, 1929) * (1 - rp(t, w('Riemann') - 0.5, w('Riemann')));
    text(ctx, 'people who made progress', SX(q[0]) - 14, SY(q[1]) - 54, TY.label, EMBER, o);
  }
  // still open (Goldbach) at today, during the intro
  text(ctx, 'still open', SX(XR) + 50, SY(gbL.end[1]) + 10, TY.label, PAPER, introOn * rp(headYear(GB, t), TE - 0.3, TE + 0.01) * rp(1 / z, 1 / 2, 1 / 1.6));
  // today marker
  {
    const o = rp(t, w('November'), w('November') + 0.5) * introOn * rp(1 / z, 1 / 2, 1 / 1.6), ay = Math.min(SY(AXY), 1004);
    ctx.fillStyle = rgba(PAPER, 0.35 * o); ctx.fillRect(SX(XR) - 0.5, SY(230), 1, ay - SY(230));
    text(ctx, 'Nov 2026', SX(XR), ay + 34, TY.label, PAPER, o, {mono: true, align: 'center'});
  }
  // "how prime numbers are spread along the number line": a number line under the Riemann strand, primes stand up and are numbered
  {
    const o = introOn * (1 - rp(t, w('The', 1) - 0.1, w('The', 1) + 0.4));
    const pr = cl((t - w('prime')) / 1.6), x0 = SX(RH.pts[0][0]), y0 = SY(FLAT_Y.get(RH)!) + 250, step = 21;
    if (o > 0 && pr > 0) {
      ctx.fillStyle = rgba(PAPER, o * 0.25); ctx.fillRect(x0 - 10, y0, Math.min(1, pr * 1.05) * (50 * step + 10), 1);
      for (let n2 = 1; n2 <= 50; n2++) {
        const show = rp(pr * 50, n2 - 1, n2); if (show <= 0) break;
        const sx = x0 + (n2 - 1) * step, p = PRIMES.has(n2);
        ctx.fillStyle = rgba(PAPER, o * show * (p ? 1 : 0.45)); ctx.fillRect(sx - 1, y0 - (p ? 20 : 6), 2, p ? 20 : 6);
        if (p) text(ctx, String(n2), sx, y0 + 34, 24, PAPER, o * show, {mono: true, align: 'center'});
      }
    }
  }

  // ---- the waterfall of code at the end of the Riemann thread (screen-anchored to it, scales with zoom)
  const wf = rp(t, w('seventeen') - 0.08, w('seventeen') + 0.42) * (1 - rp(t, B + 0.2, B + 1.6));
  if (wf > 0) {
    const s = z / 5, ox = SX(rhL.end[0]) + 40 * s, oy = SY(rhL.end[1]) + 12 * s, H = 560, scroll = (t - A) * 34;
    const sweep = rp(t, w('confirmed'), w('day.') + 0.04), reader = t - w('Alpöge');
    // the 76,000-line rewrite: on "rewrote ... lines." a copy of the 17 strands squeezes into one bar at true scale (one strand =
    // 1,000,000 lines = H px, so 76,000 lines = 7.6% of one strand); the 17,000,000 stays behind as a dimmer ghost.
    const on76 = L65_76K !== null, hh = H * 0.076, rx = ox + (17 * 30 + 44) * s, bx = rx, by = oy + 404 * s;
    const cu = on76 ? sm((t - w('rewrote')) / (w('thousand') - w('rewrote'))) : 0, ghost = 1 - 0.55 * cu;
    const strand = (k: number, h: number, x0: number, y0: number, sx: number, sy: number, a: (yy: number) => string | null) => {
      const base = Math.floor(scroll / 4), frac = scroll % 4;
      for (let j = 0; j * 4 < h; j++) {
        const yy = j * 4 + frac; if (yy > h) break;
        const id = j - base, ind = Math.floor(hash(k * 7919 + id) * 3) * 3, len = 3 + hash(k * 131 + id * 7) * (14 - ind), c = a(yy);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + ind * sx, y0 + yy * sy, len * sx, Math.max(0.8, 1.6 * Math.min(s, sy * 3))); }
      }
    };
    for (let k = 0; k < 17; k++) {
      const grow = sm((t - (w('seventeen') + k * 0.038)) / 0.5); if (grow <= 0) continue;
      strand(k, H * grow, ox + k * 30 * s, oy, s, s, (yy) => {
        const checked = yy < H * sweep, read = k === 0 && reader > 0 && yy < 20 + reader * 24;
        return read ? rgba(EMBER, wf * 0.95) : rgba(MINT, wf * ghost * (checked ? 0.85 : 0.32));
      });
    }
    if (cu > 0) {                                                          // the copy in flight: x, y and scale ease to the bar
      const e = cu, sy = s * (1 + (hh / H - 1) * e), y0 = oy + (by - oy) * e;
      for (let k = 0; k < 17; k++) {
        const x0 = ox + k * 30 * s + (bx + (k * 26 * s) / 17 - ox - k * 30 * s) * e, sx = s * (1 + (0.11 - 1) * e);
        strand(k, H, x0, y0, sx, sy, () => rgba(MINT, wf * 0.95));
      }
      const solid = rp(cu, 0.8, 1);
      if (solid > 0) { ctx.fillStyle = rgba(MINT, wf * solid); ctx.fillRect(bx, by, 26 * s, hh * s); }
    }
    if (sweep > 0 && sweep < 1) { ctx.fillStyle = rgba('#FFFFFF', wf * 0.9); ctx.fillRect(ox - 6 * s, oy + H * sweep * s, (17 * 30 + 6) * s, 1.5); }
    if (reader > 0) {                                                      // Alpöge, still reading
      const ry = oy + Math.min(H, 20 + reader * 24) * s;
      ctx.fillStyle = rgba(EMBER, wf); ctx.beginPath(); ctx.arc(ox - 8 * s, ry, 4.5 * s, 0, 6.283); ctx.fill();
      const ro = wf * rp(t, w('Alpöge') + 0.14, w('Alpöge') + 0.64), rs = 'Alpöge, still reading';      // on a black plate: it sits over the river's threads
      if (ro > 0) { ctx.font = font(400, TY.label * s); const rw = ctx.measureText(rs).width;
        ctx.fillStyle = `rgba(0,0,0,${(0.85 * ro).toFixed(3)})`; ctx.fillRect(ox - 26 * s - rw, ry - 24 * s, rw + 14 * s, 42 * s); }
      text(ctx, rs, ox - 18 * s, ry + 9 * s, TY.label * s, EMBER, ro, {align: 'right'});
    }
    text(ctx, '17,000,000', ox, oy - 62 * s, TY.hero * s, MINT, wf * snap(t, w('million')), {w: 600});
    // "lines of Lean, a language for proofs that a computer can check": Lean is named on screen as it is spoken
    const c1 = 'lines of Lean, ';
    text(ctx, c1, ox, oy - 18 * s, TY.body * s, PAPER, wf * rp(t, w('lines'), w('Lean,')), {w: 600});
    ctx.font = font(600, TY.body * s); const c1w = ctx.measureText(c1).width;
    text(ctx, 'a language for proofs that a computer can check', ox + c1w, oy - 18 * s, TY.body * s, PAPER, wf * rp(t, w('language'), w('language') + 0.5));
    // v06: solved = a big drawn check mark that lands on "day." (the proof confirmed), the words beside it
    const ok = snap(t, w('day.')) * wf;
    check(ctx, rx + 62 * s, oy + 232 * s, 128 * s, drawP(t, w('day.') - 0.06, 0.24), MINT, wf);
    text(ctx, 'confirmed within a day', rx + 150 * s, oy + 250 * s, TY.key * s, MINT, ok, {w: 600});
    text(ctx, 'by the Lean and Mathlib teams', rx + 150 * s, oy + 296 * s, TY.label * s, PAPER, ok);
    if (on76) {                                                            // the re-record's beat: the same proof in 76,000 lines
      text(ctx, '5 days later, another team’s rewrite:', rx, oy + 374 * s, TY.body * s, PAPER, wf * rp(t, L65_76K!, L65_76K! + 0.5));
      text(ctx, '76,000 lines', bx + 44 * s, by + hh * s, TY.key * s, MINT, wf * snap(t, w('seventy-six')), {w: 600});
    }
  }

  // ---- researcher-years (v06): a crowd of 100 mathematicians who would have had to start in 1906 (12,000 researcher-years =
  // 100 people x 120 years) or in 1676 (35,000 = 100 x 350) and work full time until today; their work runs as an ember band on
  // the same linear time axis as the river, against the machines' mint sliver since May 2026.
  if (rySec > 0) {
    const crowdOn = rp(t, B + 22.16, B + 22.7);                          // "human mathematicians"
    const t12 = rp(t, B + 23.68, B + 24.5), t35 = rp(t, B + 25.08, B + 26.2);
    const yStart = 2026.9 - 120.9 * t12 - 230 * t35 * t12;                 // where the crowd stands (start year)
    const start0 = crowdOn > 0 && t12 <= 0 ? 1906 : yStart;
    const bx0 = SX(X(t12 > 0 ? start0 : 1906)), bx1 = SX(XR), by0 = Math.min(SY(AXY), 1004) + 118, by1 = by0 + 112;
    // the work band: filled from the start year forward to today (12,000), then back to 1676 (up to 35,000, lighter)
    const fill12 = t12, x12 = SX(X(1906)), x35 = SX(X(yStart));
    if (fill12 > 0) {
      ctx.fillStyle = rgba(EMBER, 0.22 * rySec); ctx.fillRect(x12, by0, (bx1 - x12) * fill12, by1 - by0);
      ctx.strokeStyle = rgba(EMBER, 0.8 * rySec); ctx.lineWidth = 1.5; ctx.strokeRect(x12, by0, (bx1 - x12) * fill12, by1 - by0);
      for (let r = 0; r < 12; r++) for (let k = 0; k < 40; k++) {              // work flowing toward today
        const xx = x12 + ((flow * 1.6 + hash(r * 97 + k) * 4000 + k * 37) % Math.max(1, (bx1 - x12) * fill12));
        ctx.fillStyle = rgba(EMBER, 0.55 * rySec); ctx.fillRect(xx, by0 + 6 + r * 8.6, 6, 1.4);
      }
    }
    if (t35 > 0) {
      ctx.fillStyle = rgba(EMBER, 0.1 * rySec); ctx.fillRect(x35, by0, x12 - x35, by1 - by0);
      ctx.setLineDash([6, 5]); ctx.strokeStyle = rgba(EMBER, 0.7 * rySec); ctx.lineWidth = 1.5; ctx.strokeRect(x35, by0, x12 - x35, by1 - by0); ctx.setLineDash([]);
    }
    // the machines: May -> Nov 2026, a sliver at the end of the same axis
    const mo = rp(t, B + 26.6, B + 27.2) * rySec;
    if (mo > 0) {
      ctx.fillStyle = rgba(MINT, mo); ctx.fillRect(SX(XF) - 1, by0 - 6, Math.max(4, SX(XR) - SX(XF) + 2), by1 - by0 + 12);
      text(ctx, 'AI, since May 2026', SX(XR) + 18, by0 + 66, TY.body, MINT, mo, {w: 600});
    }
    // start-year labels under the band (they stay where they land)
    text(ctx, '1906', x12, by1 + 36, TY.label, EMBER, rySec * rp(t, B + 24.2, B + 24.6), {mono: true, align: 'center'});
    text(ctx, '1676', SX(X(1676)), by1 + 36, TY.label, EMBER, rySec * rp(t, B + 25.9, B + 26.3), {mono: true, align: 'center'});
    // the crowd: 100 figures, 5 rows x 20, at the start year, writing; they walk back to 1676 on "thirty-five thousand"
    const cxw = t12 > 0 ? SX(X(yStart)) : x12, CW = 15.5, RH2 = 21;
    for (let k = 0; k < 100; k++) {
      const row = Math.floor(k / 20), col = k % 20, pp = CROWD[k];
      const lag = t35 > 0 && t35 < 1 ? (hash(k + 5) - 0.5) * 14 * Math.sin(Math.PI * t35) : 0;
      const x = cxw - 10 * CW + col * CW + (row % 2) * CW * 0.5 + lag, y = by0 + 22 + row * RH2;
      const a = crowdOn * rySec * (0.55 + 0.45 * (row / 4)) * rp(crowdOn * 100, k * 0.6, k * 0.6 + 8);
      drawPerson(ctx, pp, t, x, y, 30, {alpha: a, write: idleWrite(pp, t + k)});
    }
    // one caption, fixed in place; the second figure is appended, nothing reflows
    const c1 = '100 mathematicians, full time: ', c2 = '120 years', c3 = ' to 350 years';
    const cy0 = Math.min(SY(AXY), 1004) + 80;
    text(ctx, c1, 80, cy0 - 10, TY.body, EMBER, rySec * crowdOn, {w: 500});
    ctx.font = font(500, TY.body); const w1 = ctx.measureText(c1).width;
    text(ctx, c2, 80 + w1, cy0 - 10, TY.body, EMBER, rySec * rp(t, B + 23.9, B + 24.4), {w: 700});
    ctx.font = font(700, TY.body); const w2 = ctx.measureText(c2).width;
    text(ctx, c3, 80 + w1 + w2, cy0 - 10, TY.body, EMBER, rySec * rp(t, B + 25.6, B + 26.1), {w: 700});
    void bx0; void start0;
  }

  // ---- time axis: sticks to the bottom of the frame when the river is close
  {
    const pxYr = z * (XR - XL) / (TE - T0), stepY = [1, 5, 10, 25, 50, 100].find((s) => s * pxYr >= 190) ?? 100;
    const ay = Math.min(SY(AXY), 1004), o = Math.max(rp(t, w('mathematics,'), w('mathematics,') + 0.8), rp(t, B + 2.2, B + 3));
    ctx.fillStyle = rgba('#FFFFFF', 0.12 * o); ctx.fillRect(0, ay, 1920, 1);
    const tStart = Math.max(1650, Math.ceil((T0 + (cx - 960 / z - XL) / ((XR - XL) / (TE - T0))) / stepY) * stepY);
    for (let y = tStart; y <= 2020; y += stepY) {
      const x = SX(X(y)); if (x > 1920) break;
      ctx.fillStyle = rgba('#FFFFFF', 0.18 * o); ctx.fillRect(x, ay - 4, 1, 8);
      text(ctx, String(y), x, ay + 34, TY.label, STEEL_L, o * 0.9, {mono: true, align: 'center'});
    }
  }

  // ---- the frame's own captions (screen space, top left): a title line, then the spoken figure, then one supporting line
  const title = (s: string, o: number) => text(ctx, s, 80, 84, TY.title, STEEL_L, o, {w: 500});
  {
    const o = rp(t, w('mathematics,'), w('mathematics,') + 0.8) * (1 - rp(t, w('Levent') - 0.36, w('Levent') + 0.04));
    title('Open problems in mathematics', o);
  }
  {
    const o = rp(t, w('Levent'), w('Levent') + 0.54) * (1 - rp(t, B - 0.6, B));
    text(ctx, 'Levent Alpöge (Anthropic), with Claude', 80, 84, 40, PAPER, o, {w: 500});
    text(ctx, 'Riemann hypothesis · proof released Nov 2026', 80, 128, TY.label, STEEL_L, o * rp(t, w('Riemann'), w('Riemann') + 0.5));
  }
  const binder = rp(t, B + 1.2, B + 1.8) * (1 - rp(t, B + 19.6, B + 20.2));
  title('Damon Binder: the 300 most-studied open problems', binder);
  if (binder > 0) {
    const counting = rp(t, T_FALL0 - 0.3, T_FALL0);
    const n = ORDER.filter((_, k) => t >= fallTime[k]).length;
    const big = counting > 0 ? String(n) : '300', sub = counting > 0 ? 'of 300 have fallen since May 2026' : 'problems';
    const bo = binder * rp(t, B + 2.24, B + 2.6);
    text(ctx, big, 80, 186, TY.hero, counting > 0 ? MINT : PAPER, bo, {w: 600});
    ctx.font = font(600, TY.hero); const bw = ctx.measureText(big).width;
    text(ctx, sub, 80 + bw + 18, 186, TY.body, STEEL_L, bo);
    // the strip: 300 hairlines, one per problem (a count, not seats); 3 ember = a normal year
    const normal = rp(t, B + 7.36, B + 7.8) * (1 - rp(t, T_FALL0 - 0.4, T_FALL0));
    for (let k = 0; k < 300; k++) {
      const o = ORDER[k], lit = k < n && counting > 0;
      const col = lit ? (o === 'plus1' ? STEEL_L : (o as Th).named ? MINT : STEEL_L) : k < 3 && normal > 0 ? EMBER : '#FFFFFF';
      const a = lit ? 1 : k < 3 && normal > 0 ? normal : 0.16;
      ctx.fillStyle = rgba(col, bo * a); ctx.fillRect(80 + k * 2.2, 212, 1.2, lit || (k < 3 && normal > 0) ? 30 : 22);
    }
    const third = rp(t, B + 11.96, B + 12.4);
    ctx.fillStyle = rgba(PAPER, bo * third); ctx.fillRect(80 + 100 * 2.2 - 1, 204, 2, 46);
    text(ctx, 'almost a third', 80 + 100 * 2.2 - 6, 280, TY.label, PAPER, bo * third);
    text(ctx, 'a normal year: about 1%', 80, 290, TY.body, EMBER, bo * normal);
    const top = rp(t, B + 14.24, B + 14.7);
    text(ctx, '32 of the top 100', 80, 340, TY.key, MINT, bo * top, {w: 600});
  }
  const est = rp(t, B + 19.92, B + 20.6);
  title('Binder’s estimate of the human work', est);
  if (est > 0) {
    text(ctx, '12,000', 80, 186, TY.hero, EMBER, snap(t, B + 24.16), {w: 600});
    ctx.font = font(600, TY.hero); const w12 = ctx.measureText('12,000 ').width;
    text(ctx, 'to 35,000', 80 + w12, 186, TY.hero, EMBER, snap(t, B + 25.92), {w: 600});
    text(ctx, 'researcher-years', 80, 236, 40, PAPER, rp(t, B + 26.4, B + 26.9));
  }
  // source line (the only small text): sources plus the method notes the frame no longer carries
  const srcB = (a: number, b: number) => rp(t, a, a + 0.4) * (1 - rp(t, b, b + 0.4));
  const src1 = srcB(w('Riemann'), B - 0.6) * (1 - srcB(R_RUN[0], w('The', 1) + 0.4));
  const sl = (s: string, o: number) => text(ctx, s, 80, 1058, TY.src, STEEL, o * 0.9, {mono: true});
  sl('Figures: progress on Goldbach by Hardy & Littlewood 1923 · Schnirelmann 1930 · Vinogradov 1937 · Chen 1973 · Helfgott 2013', srcB(G_RUN[0] + 1.2, w('Riemann') - 0.4));
  sl('Figures: progress on Riemann by Hadamard & de la Vallée Poussin 1896 · Hardy 1914 · Selberg 1942 · Levinson 1974 · Conrey 1989', srcB(R_RUN[0], w('The', 1) + 0.4));
  sl('Proof: L. Alpöge, Nov 2026 · Lean archive audit: arXiv 2611.37492', src1);
  sl('Source: Damon Binder, "Quantifying the mathocalypse", LessWrong, 2 Dec 2026 · years posed: data/binder_problems.csv', srcB(B + 1.2, T_FALL0 - 0.4));
  sl('Binder, 2 Dec 2026 · solves shown in rank order (no dates published) · mint: AI involved · grey: solver not named', srcB(T_FALL0 - 0.4, B + 14.0));
  sl('Binder, 2 Dec 2026 · 32 = 31 named here + 1 top-ten solve Binder does not name · ranks over 100 dimmed', srcB(B + 14.0, B + 19.6));
  sl('Binder\'s straight-line and logarithmic fits, for the 88 problems solved by AI or with it · 12,000 = 100 people x 120 years · 35,000 = 100 x 350', rp(t, B + 20.0, B + 20.6));

  // one hard key from the upper left: a brightness falloff (no blur, no glow)
  const kg = ctx.createRadialGradient(150, 0, 0, 150, 0, 2400);
  kg.addColorStop(0, 'rgba(0,0,0,0)'); kg.addColorStop(0.6, 'rgba(0,0,0,0.1)'); kg.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = kg; ctx.fillRect(0, 0, 1920, 1080);
}
