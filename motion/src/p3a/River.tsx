// P3A maths, L65 -> L67 (+ the first 1.6 s of L69) as ONE continuous shot: ART-MATHS-6 "The river" (Geoff's pick, review 2).
// Linear time 1640 -> Nov 2026 runs left to right. Each of Binder's named problems with a published year is a thread that
// springs in the year it was posed (data/binder_problems.csv via artcards/maths/data.ts); the ranks Binder does not name, and
// the named solves with no year in our data, flow in a lower channel out of a haze ("year posed: not published").
// Camera (v06; never backwards in time): a still wide frame for the Goldbach and Riemann strands, a push into the Riemann strand's
// end at Nov 2026 where it falls into a waterfall of code (17 strands x 1,000,000 lines, checked in a sweep, an ember reader
// crawling it), then out to the whole river of 300.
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
// v10 (Geoff 11 Dec, review 7): Riemann first (draws on "mathematics"), the proof, then out to reveal Goldbach drawing back to 1742;
// ALL 300 problems are threads (264 with no published year fade in from a haze); solved = mint last stretch + dot, open = dashed
// run-on, so the right edge shows the true share (95 of 300, almost a third); researcher-years = a grid of career figures
// (1 figure = 40 years; 300 -> 875) against a 40-year bar and the machines' 6-month sliver. Earlier notes above are history.
import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {PROBLEMS} from '../artcards/maths/data';
import {buildPerson, drawPerson, idleWrite, Person} from '../abstract/People';
import {FPS, L, wo} from './timing';
import l65 from '../../../vo/P3/L65.words.json';

export const RIVER_END = wo('L69', 1.6);
const A = L.L65, B = L.L67;                                   // word time -> Part time: A + s (L65), B + s (L67)
// L67 beats were set as old in-line offsets (pre-pace line timing): b67(s) warps them onto the paced Part timeline (timing.ts wo)
const b67 = (s: number) => wo('L67', s);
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

type Th = {rank: number; name: string; year: number | null; key: number; solved: boolean; named: boolean; dated: boolean; seat: number;
  pts: [number, number][]; cum: number[]; len: number; end: [number, number]; fallAt: number};
// v10 (Geoff 11 Dec: "show all ~300 lines, thin is fine, and accurately a third solved"): ONE river of all 300 of Binder's problems,
// each a hairline at its own seat. A problem with a published year springs in that year; the 264 whose year is not published fade
// in out of a haze between 1885 and 1960 (key = a seeded year, only for the drawing). Seats are a seeded shuffle, so solved and open
// threads mix down the river exactly in the data's proportion (95 of 300 incl. the unnamed top-ten solve: almost a third). Goldbach,
// Riemann and Hadwiger get fixed seats so their labels never collide.
const SEAT0 = 64, SEATP = 2.12, YMID = 384;
const fan = (t: number) => 0.16 + 0.84 * Math.pow(cl((t - 1700) / (TE - 1700)), 1.6);
const arc = (pts: [number, number][]) => { const c = [0]; for (let k = 1; k < pts.length; k++) c.push(c[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return c; };
const FIXSEAT: Record<string, number> = {'Goldbach': 40, 'Riemann hypothesis': 124, 'Hadwiger': 214};
const SEATS = new Map<number, number>();
{
  const fixed = new Set(Object.values(FIXSEAT)); let next = 0;
  PROBLEMS.forEach((p) => { if (p.name && FIXSEAT[p.name] !== undefined) SEATS.set(p.rank, FIXSEAT[p.name]); });
  [...PROBLEMS].filter((p) => !SEATS.has(p.rank)).sort((p, q) => hash(p.rank * 31 + 5) - hash(q.rank * 31 + 5)).forEach((p) => {
    while (fixed.has(next)) next++; SEATS.set(p.rank, next++);
  });
}
const ALL: Th[] = PROBLEMS.map((p) => {
  const dated = !!(p.named && p.year), key = dated ? p.year! : 1885 + 75 * hash(p.rank * 13 + 7), seat = SEATS.get(p.rank)!, yf = SEAT0 + seat * SEATP;
  const pts: [number, number][] = [];
  for (let t = key; t < TE; t += dated ? 0.75 : 1.5) { const age = t - key; pts.push([X(t), YMID + (yf - YMID) * fan(t) + (dated && age < 8 ? (1 - age / 8) ** 2 * 22 : 0)]); }
  pts.push([XR, yf]);
  const cum = arc(pts);
  return {rank: p.rank, name: p.name ?? '', year: dated ? p.year : null, key, solved: p.solved, named: p.named, dated, seat, pts, cum, len: cum[cum.length - 1], end: pts[pts.length - 1], fallAt: 0};
});
const RH = ALL.find((r) => r.rank === 1)!;
const GB = ALL.find((r) => r.name === 'Goldbach')!;                 // Goldbach (1742): revealed as the frame opens out from Riemann
const HW = ALL.find((r) => r.name === 'Hadwiger');

// ---- the intro strands: Riemann first (on "mathematics"), alone, flat; Goldbach is revealed further back in time as the frame
// opens out after the proof. Each has a flat layout (FLAT_Y) that morphs into its river seat when the other 298 arrive.
const FLAT_Y = new Map<Th, number>([[GB, 210], [RH, 372]]);
const FPTS = new Map<Th, [number, number][]>([...FLAT_Y].map(([th, y0]) => [th, th.pts.map(([x], k): [number, number] => {
  const tt = T0 + ((x - XL) * (TE - T0)) / (XR - XL), age = tt - th.year!;
  return [x, y0 + (k < th.pts.length - 1 && age < 8 ? (1 - age / 8) ** 2 * 22 : 0)];
})]));
// real progress on each problem (ember figures on the strand; names in the source line)
const TRIED = new Map<Th, number[]>([[GB, [1923, 1930, 1937, 1973, 2013]], [RH, [1896, 1914, 1942, 1974, 1989]]]);
const TRIED_P: Person[] = Array.from({length: 10}, (_, k) => buildPerson(k + 77));
// researcher-years (v10): 1 figure = one 40-year full-time career; 12,000 = 300 figures, 35,000 = 875 (same grid, same scale)
const CAREER = 40, N12 = 12000 / CAREER, N35 = 35000 / CAREER, GROWS = 20;
const CROWD: Person[] = Array.from({length: N35}, (_, k) => buildPerson(k + 301));

// falls, in rank order (the data has no solve dates), from "Since" to just before "fallen"; the unnamed top-ten solve is a count
const T_FALL0 = b67(9.62), T_FALL1 = b67(11.9);
const SOLVED = ALL.filter((r) => r.solved && r.rank !== 1).sort((a, b) => a.rank - b.rank);
const ORDER: (Th | 'plus1')[] = [RH];
SOLVED.forEach((r) => { if (r.rank > 10 && !ORDER.includes('plus1')) ORDER.push('plus1'); ORDER.push(r); });
const T_RH = w('day.');                                                // v06: RH is solved (its check lands) on "confirmed it within a day"
const fallTime: number[] = ORDER.map((_, k) => (k === 0 ? T_RH : T_FALL0 + ((T_FALL1 - T_FALL0) * (k - 1)) / (ORDER.length - 2)));
ORDER.forEach((o, k) => { if (o !== 'plus1') o.fallAt = fallTime[k]; });
const PLUS1_AT = fallTime[ORDER.indexOf('plus1')];

// ---- camera: monotone cubic through keys (Part time, centre x, centre y, zoom)
// v10 (Geoff 11 Dec: "open on the Riemann hypothesis first, then zoom out to show Goldbach going back further"): a close frame on
// 1810 -> today for the Riemann strand alone, the push into its end for the proof, back out to that frame, then on out to 1684 as
// Goldbach draws back to 1742, then the whole river. FL_RHE = the Riemann strand's end in its flat (intro) layout.
const FL_RHE: [number, number] = [XR, FLAT_Y.get(RH)!];
const WIDE: [number, number, number] = [950, 400, 1.37];
const RWIDE: [number, number, number] = [1120, 400, 2.15];
const T_OUT = w('mathematics') + 0.3;                                    // "...absorb the mathematics it draws on": the pull-out starts
const KEYS: [number, number, number, number][] = [
  [A - 0.8, RWIDE[0], RWIDE[1], RWIDE[2] - 0.04],
  [w('mathematics,'), RWIDE[0], RWIDE[1], RWIDE[2]],                       // Riemann draws itself 1859 -> today
  [w('had'), RWIDE[0] + 4, RWIDE[1], RWIDE[2] + 0.04],
  [w('The', 1) + 0.25, RWIDE[0] + 10, RWIDE[1] - 2, RWIDE[2] + 0.08],
  [w('million') + 0.08, FL_RHE[0] + 96, FL_RHE[1] + 42, 5.0],               // into the Riemann strand's end: the proof
  [T_OUT, FL_RHE[0] + 96, FL_RHE[1] + 42, 5.5],
  [b67(0.2), RWIDE[0], RWIDE[1], RWIDE[2]],                                  // back out to the Riemann frame
  [b67(2.3), WIDE[0], WIDE[1], WIDE[2]],                                     // on out: Goldbach draws back to 1742
  [b67(2.9), WIDE[0] - 4, WIDE[1], WIDE[2] - 0.02],
  [b67(4.6), 980, 392, 1.0],                                        // "three hundred ... open problems": the whole river
  [b67(9.4), 990, 392, 1.04],
  [b67(10.9), 1250, 392, 1.22],                                      // the falls (v10: the whole height of the river stays in frame)
  [b67(15.6), 1256, 392, 1.24],
  [b67(17.4), 960, 392, 1.0],                                       // three decades vs six months
  [b67(19.9), 960, 400, 1.0],
  [RIVER_END + 0.1, 960, 400, 1.01],                               // researcher-years: the river recedes behind the careers grid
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
// v10: Riemann runs 1859 -> today from "mathematics" to the end of "laboratory" (posed 1859, open for N years counting); "had been
// open since 1859" sends a bright pulse along it. Goldbach draws BACKWARDS from today to 1742 as the frame opens out after the
// proof (it is older); every other strand arrives on "three hundred ... open problems".
const T_MATH = w('mathematics,');
const R_RUN: [number, number] = [T_MATH + 0.1, w('laboratory.') + 0.35];
const G_RUN: [number, number] = [b67(0.45), b67(2.35)];
const T_ALL = b67(2.9);
const lin = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return u < 0.1 ? (u * u) / 0.2 : u > 0.9 ? 1 - ((1 - u) * (1 - u)) / 0.2 : u; };
// the drawn span of a strand now: [from year, to year] (nothing before it starts)
const span = (th: Th, t: number): [number, number] => {
  if (th === GB) return t < G_RUN[0] ? [Infinity, -Infinity] : [TE - (TE - 1742) * lin(t, G_RUN[0], G_RUN[1]), TE + 1];
  if (th === RH) return t < R_RUN[0] ? [Infinity, -Infinity] : [1859, 1859 + (TE + 1 - 1859) * lin(t, R_RUN[0], R_RUN[1])];
  return t < T_ALL ? [Infinity, -Infinity] : [th.key, T0 + (TE + 1 - T0) * lin(t, T_ALL, T_ALL + 1.4)];
};
const headYear = (th: Th, t: number) => span(th, t)[1];
const morphAt = (t: number) => rp(t, T_ALL - 0.1, T_ALL + 1.7);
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
  const top100 = rp(t, b67(14.24), b67(14.8)) - rp(t, b67(19.6), b67(20.4)); // "thirty-two of the top hundred": rank > 100 dims
  const dimOf = (rank: number) => 1 - 0.72 * top100 * Number(rank > 100);
  const labels = rp(t, T_ALL + 1.0, T_ALL + 1.8);                          // the right-hand column, once the river is in
  const fallsOn = rp(t, b67(9.56), b67(9.9));
  const m = morphAt(t), gbL = live(GB, m), rhL = live(RH, m);
  const lv = (th: Th) => (th === GB ? gbL : th === RH ? rhL : th);
  const introOn = 1 - rp(t, T_ALL, T_ALL + 1.0);                           // intro labels and figures leave as the river arrives
  const rySec = rp(t, b67(19.9), b67(20.8));                                 // researcher-years: the river recedes
  const back = 1 - 0.95 * rySec;
  const AYP = 830;                                                          // the axis pins here when the river is close (clear of subtitles)
  const zGate = rp(1 / z, 1 / 3.2, 1 / 2.6);                                // today-line labels: off while pushed into the proof

  // ---- 1992-2025 vs May-Nov 2026 (on the same linear axis)
  const spanO = rp(t, b67(16.3), b67(16.9)) * (1 - rp(t, b67(20.6), b67(21.6)));
  if (spanO > 0) {
    const x0 = SX(X(1992)), x1 = SX(X(2026)), y0 = SY(36), y1 = SY(704);
    ctx.fillStyle = rgba(EMBER, 0.09 * spanO); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = rgba(EMBER, 0.6 * spanO); ctx.fillRect(x0, y0, 1, y1 - y0); ctx.fillRect(x1 - 1, y0, 1, y1 - y0);
    ctx.fillStyle = rgba(MINT, 0.5 * spanO); ctx.fillRect(SX(XF), y0, Math.max(2, SX(XR) - SX(XF)), y1 - y0);
    // review_dataviz #40: the two counts alone read as a tie; each now carries its time span (Binder publishes no exact earlier count)
    text(ctx, '1992 to 2025, 34 years:', x1 - 10, y0 - 54, TY.body, EMBER, spanO, {align: 'right'});
    text(ctx, 'fewer than 32 solved', x1 - 10, y0 - 14, TY.body, EMBER, spanO, {align: 'right', w: 600});
    text(ctx, 'May to Nov 2026:', SX(XR) + 12, y0 - 54, TY.body, MINT, spanO, {w: 600});
    text(ctx, '32 in 7 months', SX(XR) + 12, y0 - 14, TY.body, MINT, spanO, {w: 600});
  }

  // ---- the river: all 300 threads, each drawn over its own span; the 264 with no published year fade in out of a haze
  ALL.forEach((th0, i) => {
    const [ya, yb] = span(th0, t); if (yb <= ya || yb < th0.key) return;
    const th = lv(th0), xa = ya <= th0.key ? -Infinity : X(ya), xb = yb > TE ? Infinity : X(yb);
    const hero = th0 === RH || th0 === GB ? introOn : 0;
    const o = dimOf(th.rank) * (th0.dated ? 0.62 : 0.5) * back + 0.4 * hero;
    if (th0.dated || hero > 0) ctx.strokeStyle = rgba(PAPER, o);
    else {                                                                  // haze: transparent at its key year, full 45 years later
      const g = ctx.createLinearGradient(SX(X(th0.key)), 0, SX(X(th0.key + 45)), 0);
      g.addColorStop(0, rgba(PAPER, 0)); g.addColorStop(1, rgba(PAPER, o)); ctx.strokeStyle = g;
    }
    ctx.lineWidth = 0.85 * wl + 1.8 * hero;
    ctx.beginPath(); let hx = 0, hy2 = 0, started = false;
    for (let k = 0; k < th.pts.length; k++) {
      const p = th.pts[k]; if (p[0] < xa) continue; if (p[0] > xb) break;
      hx = SX(p[0]); hy2 = SY(p[1]); if (started) ctx.lineTo(hx, hy2); else { ctx.moveTo(hx, hy2); started = true; }
    }
    ctx.stroke();
    if (started && hero > 0 && (xb < th.end[0] || (th0 === GB && ya > 1742.5))) {       // the drawing head (Goldbach's runs backwards)
      const hp = th0 === GB ? th.pts.find((p) => p[0] >= xa)! : [0, 0];
      const px = th0 === GB ? SX(hp[0]) : hx, py = th0 === GB ? SY(hp[1]) : hy2;
      ctx.fillStyle = rgba('#FFFFFF', 0.95); ctx.beginPath(); ctx.arc(px, py, 2.4 * wl + 2 * hero, 0, 6.283); ctx.fill();
    }
    // flowing particles: a sparse layer always, a dense one when close
    const dense = rp(z, 2.6, 4);
    for (const [sp, oo, ln] of [[th0.dated || hero > 0 ? 110 : 190, 0.9, 7], [26, 0.55 * dense, 4]] as [number, number, number][]) {
      if (oo <= 0) continue;
      for (let s = (flow + hash(i * 3 + sp) * sp) % sp; s < th.len; s += sp) {
        const [x, y, a] = at(th, s), X0 = SX(x), Y0 = SY(y);
        if (x > xb) break; if (x < xa || (!th0.dated && x < X(th0.key + 30))) continue;
        if (X0 < -20 || X0 > 1940 || Y0 < -20 || Y0 > 1100) continue;
        ctx.strokeStyle = rgba(PAPER, oo * Math.min(1, o * 1.4)); ctx.lineWidth = 1.4 * wl;
        ctx.beginPath(); ctx.moveTo(X0 - Math.cos(a) * ln, Y0 - Math.sin(a) * ln); ctx.lineTo(X0, Y0); ctx.stroke();
      }
    }
  });
  // "had been open since 1859": a bright pulse runs along the Riemann strand from 1859 to today
  {
    const u = (t - w('since')) / 1.3;
    if (u > 0 && u < 1.2) {
      const th = rhL, s1 = th.len * Math.min(1, u), s0 = Math.max(0, s1 - 90), o = 1 - rp(u, 1, 1.2);
      ctx.strokeStyle = rgba(EMBER, 0.95 * o); ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath();
      for (let s = s0; s <= s1; s += 4) { const [x, y] = at(th, s); if (s === s0) ctx.moveTo(SX(x), SY(y)); else ctx.lineTo(SX(x), SY(y)); }
      ctx.stroke(); ctx.lineCap = 'butt';
    }
  }

  // ---- the falls (since May 2026)
  if (fallsOn > 0) {
    const fo = fallsOn * back;
    ctx.fillStyle = rgba(MINT, 0.85 * fo); ctx.fillRect(SX(XF) - 1, SY(40), 2, SY(708) - SY(40));
    for (let k = 0; k < 40; k++) {                                         // water running down the falls
      const y = 40 + ((flow * 2.2 + k * 17) % 668);
      ctx.fillStyle = rgba(MINT, fo * 0.9); ctx.fillRect(SX(XF) - 1.5, SY(y), 3, 5 * wl);
    }
    text(ctx, 'since May 2026', SX(XF) - 10, Math.min(SY(AXY), AYP) - 12, TY.label, MINT, fallsOn * (1 - rySec), {align: 'right'});   // above the pinned axis
  }
  // solved: each solved thread turns mint over its last stretch as it falls and ends in a mint dot (the Riemann strand also keeps
  // its drawn check); open threads stay paper and run on past today, dashed. Mint vs paper at the right edge = the solved share.
  const TIP = 46;
  ALL.forEach((th0) => {
    if (!th0.solved || t < th0.fallAt) return;
    const th = lv(th0), [ex, ey] = th.end, o = dimOf(th.rank) * back, u = snap(t, th0.fallAt);
    ctx.strokeStyle = rgba(MINT, Math.min(1, 0.95 * o)); ctx.lineWidth = 1.5 * wl; ctx.beginPath();
    let first = true;
    for (let s = Math.max(0, th.len - TIP * u); s <= th.len; s += 6) { const [x, y] = at(th, Math.min(s, th.len)); if (first) { ctx.moveTo(SX(x), SY(y)); first = false; } else ctx.lineTo(SX(x), SY(y)); }
    ctx.lineTo(SX(ex), SY(ey)); ctx.stroke();
    ctx.fillStyle = rgba(MINT, o * u); ctx.beginPath(); ctx.arc(SX(ex), SY(ey), 1.6 * wl, 0, 6.283); ctx.fill();
    if (th0 === RH) check(ctx, SX(ex) + 9 + 11 * Math.min(z, 1.6), SY(ey), 14 * Math.min(z, 1.6), drawP(t, th0.fallAt, 0.16), MINT, o * rp(t, T_OUT + 0.3, b67(0.3)));
  });
  // open threads run on past the falls, dashed
  const runOn = rp(t, T_FALL1, T_FALL1 + 0.5);
  if (runOn > 0) {
    ctx.lineWidth = 1.1 * wl; ctx.setLineDash([3 * wl, 3 * wl]);
    ALL.filter((r) => !r.solved && r !== GB).forEach((th) => {
      ctx.strokeStyle = rgba(PAPER, runOn * dimOf(th.rank) * 0.7 * back);
      ctx.beginPath(); ctx.moveTo(SX(XR), SY(th.end[1])); ctx.lineTo(SX(XR + 26 * runOn), SY(th.end[1])); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // ---- Goldbach stays open: a dashed run-on from today, from the moment it appears
  {
    const g = rp(t, G_RUN[0], G_RUN[0] + 0.3) * back;
    if (g > 0) { ctx.strokeStyle = rgba(PAPER, g * 0.85); ctx.lineWidth = 1.4 * wl + 1.4 * introOn; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(SX(XR) + 4, SY(gbL.end[1])); ctx.lineTo(SX(XR) + 4 + 34 * g, SY(gbL.end[1])); ctx.stroke(); ctx.setLineDash([]); }
  }
  // ---- right-hand labels in the river: the two strands the viewer met, and one more solve, with their age
  if (labels > 0) {
    const lab = (th0: Th, s: string, col: string, o: number) => {
      const y = SY(lv(th0).end[1]) + TY.label * 0.33;
      if (y > -30 && y < 1110) text(ctx, s, SX(XR) + 46, y, TY.label, col, o * (1 - rySec), {w: 500});
    };
    lab(GB, 'Goldbach: still open, 284 years', PAPER, labels);
    lab(RH, 'Riemann: solved after 167 years', MINT, labels);
    if (HW) lab(HW, 'Hadwiger: solved after 83 years', MINT, labels * rp(t, HW.fallAt + 0.3, HW.fallAt + 0.8) * dimOf(HW.rank));
  }

  // ---- the intro: one strand at a time, with plain labels under its start and the people who made progress on it
  const block = (th: Th, name: string, nameOn: number, posedOn: number, countOn: number) => {
    const o = introOn; if (o <= 0 || nameOn <= 0) return;
    const [ya, yb] = span(th, t), x = X(Math.max(th.year!, Math.min(ya, TE))), y = SY(FLAT_Y.get(th)!), sx = SX(x);
    ctx.fillStyle = rgba(PAPER, o * nameOn * 0.5); ctx.fillRect(sx - 0.5, y + 12, 1, 22);
    text(ctx, name, sx - 2, y + 70, TY.body, PAPER, o * nameOn, {w: 600});
    text(ctx, `posed ${th.year}`, sx - 2, y + 108, TY.label, STEEL_L, o * posedOn, {mono: true});
    const n = Math.max(0, Math.floor(Math.min(TE, yb) - Math.max(th.year!, ya))), sv = th === RH ? rp(t, T_OUT + 0.3, b67(0.3)) : 0;
    text(ctx, `open for ${n} years`, sx - 2, y + 150, TY.body, PAPER, o * countOn * (1 - sv), {w: 500});
    text(ctx, `solved after ${n} years`, sx - 2, y + 150, TY.body, MINT, o * countOn * sv, {w: 600});
  };
  const rOn = rp(t, T_MATH - 0.1, T_MATH + 0.4), gOn = rp(t, G_RUN[0], G_RUN[0] + 0.4);
  block(RH, 'Riemann hypothesis', rOn, rOn, rOn);
  block(GB, 'Goldbach conjecture', gOn, rp(t, G_RUN[1] - 0.3, G_RUN[1] + 0.1), gOn);
  // figures where people made real progress (names in the source line); one ember key the first time
  for (const [th0, ys] of TRIED) {
    const th = lv(th0), [ya, yb] = span(th0, t);
    ys.forEach((yr, k) => {
      const on = (th0 === GB ? rp(-ya, -yr, -yr + 6) : rp(yb, yr, yr + 6)) * introOn; if (on <= 0) return;
      const q = th.pts[Math.min(th.pts.length - 1, Math.round((yr - th0.year!) / 0.75))], pp = TRIED_P[k + (th0 === RH ? 5 : 0)];
      drawPerson(ctx, pp, t, SX(q[0]), SY(q[1]) - 3, 42 * Math.min(1.25, z / 1.37), {alpha: on, write: idleWrite(pp, t)});
    });
  }
  {
    const q = rhL.pts[Math.round((1896 - 1859) / 0.75)], o = rp(headYear(RH, t), 1896, 1902) * (1 - rp(t, w('Levent') - 0.4, w('Levent')));
    text(ctx, 'people who made progress', SX(q[0]) - 14, SY(q[1]) - 66 * Math.min(1.25, z / 1.37), TY.label, EMBER, o);
  }
  // still open (Goldbach) at today, once it appears
  text(ctx, 'still open', SX(XR) + 50, SY(gbL.end[1]) + 10, TY.label, PAPER, introOn * rp(t, G_RUN[0], G_RUN[0] + 0.4) * zGate);
  // today marker
  {
    const o = rp(t, w('November'), w('November') + 0.5) * introOn * zGate, ay = Math.min(SY(AXY), AYP);
    ctx.fillStyle = rgba(PAPER, 0.35 * o); ctx.fillRect(SX(XR) - 0.5, Math.max(130, SY(160)), 1, ay - Math.max(130, SY(160)));
    text(ctx, 'Nov 2026', SX(XR), Math.max(130, SY(160)) - 14, TY.label, PAPER, o, {mono: true, align: 'center'});   // above the strands, clear of the axis years
  }
  // "how prime numbers are spread along the number line": a number line under the Riemann strand, primes stand up and are numbered
  {
    const o = introOn * (1 - rp(t, w('The', 1) - 0.1, w('The', 1) + 0.4));
    const pr = cl((t - w('prime')) / 1.6), x0 = SX(RH.pts[0][0]), y0 = SY(FLAT_Y.get(RH)!) + 250, step = 19, N = 40;   // ends before the today line
    if (o > 0 && pr > 0) {
      ctx.fillStyle = rgba(PAPER, o * 0.25); ctx.fillRect(x0 - 10, y0, Math.min(1, pr * 1.05) * (N * step + 10), 1);
      for (let n2 = 1; n2 <= N; n2++) {
        const show = rp(pr * N, n2 - 1, n2); if (show <= 0) break;
        const sx = x0 + (n2 - 1) * step, p = PRIMES.has(n2);
        ctx.fillStyle = rgba(PAPER, o * show * (p ? 1 : 0.45)); ctx.fillRect(sx - 1, y0 - (p ? 20 : 6), 2, p ? 20 : 6);
        if (p) text(ctx, String(n2), sx, y0 + 34, 24, PAPER, o * show, {mono: true, align: 'center'});
      }
    }
  }

  // ---- the waterfall of code at the end of the Riemann thread (screen-anchored to it, scales with zoom)
  const wf = rp(t, w('seventeen') - 0.08, w('seventeen') + 0.42) * (1 - rp(t, T_OUT - 0.2, b67(0.1)));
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

  // ---- researcher-years (v10; Geoff 11 Dec: "the crowd moving right-to-left doesn't read as a change in scale"): unit figures.
  // 1 figure = one mathematician's 40-year full-time career. "twelve thousand" fills 300 figures (15 columns of 20); the block keeps
  // its outline as a fixed reference while "thirty-five thousand" grows the same grid to 875 (44 columns). Key on the right: one
  // career = 40 years as a bar, against the machines' May -> Nov 2026 at the same scale (a 6-month sliver).
  if (rySec > 0) {
    const keyOn = rp(t, b67(22.16), b67(22.7)) * rySec;                      // "human mathematicians"
    const T12 = b67(23.68), T35 = b67(25.08), PX = 23, PYR = 23, gx0 = 110, gy0 = 380;
    const appear = (k: number) => (k < N12 ? T12 + 0.9 * (k / N12) : T35 + 1.2 * ((k - N12) / (N35 - N12)));
    for (let k = 0; k < N35; k++) {
      const u = (t - appear(k)) / 0.18; if (u <= 0) continue;
      const col = Math.floor(k / GROWS), row = k % GROWS, pp = CROWD[k];
      drawPerson(ctx, pp, t, gx0 + 12 + col * PX, gy0 + row * PYR - 6 * (1 - cl(u)), 22.5, {alpha: rySec * cl(u) * (k < N12 ? 1 : 0.85), write: idleWrite(pp, t + k)});
    }
    const c12 = Math.ceil(N12 / GROWS), c35 = Math.ceil(N35 / GROWS);
    const o12 = rp(t, T12 + 0.2, T12 + 0.6) * rySec, o35 = rp(t, T35 + 0.3, T35 + 0.8) * rySec;
    const xEnd12 = gx0 + c12 * PX, grow = cl((t - T35) / 1.2), xEnd = xEnd12 + (c35 - c12) * PX * (o35 > 0 ? grow : 0);
    if (o12 > 0) {                                                          // the 12,000 block: an outline that stays as the reference
      ctx.strokeStyle = rgba(EMBER, 0.9 * o12); ctx.lineWidth = 2; ctx.strokeRect(gx0 - 4, gy0 - 30, xEnd12 - gx0 + 4, GROWS * PYR + 14);
    }
    // dimension line above the grid: a tick at 300 careers, the line growing on to 875
    const dy = 340;
    if (o12 > 0) {
      ctx.fillStyle = rgba(PAPER, 0.75 * o12); ctx.fillRect(gx0, dy, xEnd - gx0, 1.5); ctx.fillRect(gx0, dy - 7, 1.5, 15); ctx.fillRect(xEnd12 - 1.5, dy - 7, 1.5, 15);
      if (o35 > 0) ctx.fillRect(xEnd - 1.5, dy - 7, 1.5, 15);
      text(ctx, '12,000 = 300 careers', gx0, dy - 16, TY.body, EMBER, o12, {w: 600});
      text(ctx, '35,000 = 875 careers', xEnd, dy - 16, TY.body, EMBER, o35 * rp(grow, 0.7, 1), {w: 600, align: 'right'});
    }
    // the key and the time reference (right column)
    const kx = 1260;
    if (keyOn > 0) {
      drawPerson(ctx, CROWD[0], t, kx + 22, 452, 62, {alpha: keyOn, write: idleWrite(CROWD[0], t)});
      text(ctx, '1 figure = one mathematician’s', kx + 70, 412, TY.body, PAPER, keyOn);
      text(ctx, 'career: 40 years, full time', kx + 70, 450, TY.body, PAPER, keyOn);
      const bw = 440;
      ctx.fillStyle = rgba(EMBER, 0.85 * keyOn); ctx.fillRect(kx, 520, bw, 18);
      text(ctx, '40 years', kx + bw + 14, 537, TY.label, EMBER, keyOn, {mono: true});
      const mo = rp(t, b67(26.6), b67(27.2)) * rySec;
      if (mo > 0) {
        ctx.fillStyle = rgba(MINT, mo); ctx.fillRect(kx, 600, Math.max(3, bw * (TE - TF) / CAREER), 18);
        text(ctx, 'AI: May to Nov 2026', kx + 22, 617, TY.label, MINT, mo, {w: 600});
      }
    }
  }

  // ---- time axis: sticks to the bottom of the frame when the river is close
  {
    const pxYr = z * (XR - XL) / (TE - T0), stepY = [1, 5, 10, 25, 50, 100].find((s) => s * pxYr >= 190) ?? 100;
    const ay = Math.min(SY(AXY), 830), o = Math.max(rp(t, w('mathematics,'), w('mathematics,') + 0.8), rp(t, b67(2.2), b67(3))) * (1 - rySec);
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
  const binder = rp(t, b67(1.2), b67(1.8)) * (1 - rp(t, b67(19.6), b67(20.2)));
  title('The 300 most-studied open problems (Damon Binder)', binder);
  if (binder > 0) {
    const counting = rp(t, T_FALL0 - 0.3, T_FALL0);
    const n = ORDER.filter((_, k) => t >= fallTime[k]).length;
    const big = counting > 0 ? String(n) : '300', sub = counting > 0 ? 'of 300 have fallen since May 2026' : 'problems';
    const bo = binder * rp(t, b67(2.24), b67(2.6));
    text(ctx, big, 80, 186, TY.hero, counting > 0 ? MINT : PAPER, bo, {w: 600});
    ctx.font = font(600, TY.hero); const bw = ctx.measureText(big).width;
    text(ctx, sub, 80 + bw + 18, 186, TY.body, STEEL_L, bo);
    // the strip: 300 hairlines, one per problem (a count, not seats); 3 ember = a normal year
    const normal = rp(t, b67(7.36), b67(7.8)) * (1 - rp(t, T_FALL0 - 0.4, T_FALL0));
    for (let k = 0; k < 300; k++) {
      const o = ORDER[k], lit = k < n && counting > 0;
      const col = lit ? MINT : k < 3 && normal > 0 ? EMBER : '#FFFFFF';
      const a = lit ? 1 : k < 3 && normal > 0 ? normal : 0.16;
      ctx.fillStyle = rgba(col, bo * a); ctx.fillRect(80 + k * 2.2, 212, 1.2, lit || (k < 3 && normal > 0) ? 30 : 22);
    }
    const third = rp(t, b67(11.96), b67(12.4));
    ctx.fillStyle = rgba(PAPER, bo * third); ctx.fillRect(80 + 100 * 2.2 - 1, 204, 2, 46);
    text(ctx, 'almost a third', 80 + 100 * 2.2 - 6, 280, TY.label, PAPER, bo * third);
    text(ctx, 'a normal year: about 1%', 80, 290, TY.body, EMBER, bo * normal);
    const top = rp(t, b67(14.24), b67(14.7));
    text(ctx, '32 of the top 100', 80, 340, TY.key, MINT, bo * top, {w: 600});
  }
  const est = rp(t, b67(20.2), b67(20.8));                                // after the Binder title is fully out (QA 12 Dec: no title-on-title dissolve)
  title('Binder’s estimate of the human work', est);
  if (est > 0) {
    text(ctx, '12,000', 80, 186, TY.hero, EMBER, snap(t, b67(24.16)), {w: 600});
    ctx.font = font(600, TY.hero); const w12 = ctx.measureText('12,000 ').width;
    text(ctx, 'to 35,000', 80 + w12, 186, TY.hero, EMBER, snap(t, b67(25.92)), {w: 600});
    text(ctx, 'researcher-years', 80, 236, 40, PAPER, rp(t, b67(26.4), b67(26.9)));
  }
  // source line (the only small text): sources plus the method notes the frame no longer carries
  const srcB = (a: number, b: number) => rp(t, a, a + 0.4) * (1 - rp(t, b, b + 0.4));
  // G9 (QA 12 Dec): source lines top-right, right-aligned and wrapped (were at y 1058, in the subtitle band)
  const sl = (s: string, o: number) => {
    if (o <= 0.003) return;
    ctx.font = font(400, TY.src, true); const lines: string[] = []; let cur = '';
    for (const wd of s.split(' ')) { const nx = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(nx).width > 760) { lines.push(cur); cur = wd; } else cur = nx; }
    if (cur) lines.push(cur);
    lines.forEach((ln, i) => text(ctx, ln, 1856, 52 + i * 24, TY.src, STEEL_L, o * 0.9, {mono: true, align: 'right'}));
  };
  sl('Figures: progress on Riemann by Hadamard & de la Vallée Poussin 1896 · Hardy 1914 · Selberg 1942 · Levinson 1974 · Conrey 1989', srcB(T_MATH + 1.0, w('Levent') - 0.4));
  sl('Proof: L. Alpöge, Nov 2026 · Lean archive audit: arXiv 2611.37492', srcB(w('Levent'), T_OUT - 0.2));
  sl('Figures: progress on Goldbach by Hardy & Littlewood 1923 · Schnirelmann 1930 · Vinogradov 1937 · Chen 1973 · Helfgott 2013', srcB(T_OUT, T_ALL - 0.4));
  sl('Source: Damon Binder, "Quantifying the mathocalypse", LessWrong, 2 Dec 2026 · all 300 shown · year posed where published, else faded in', srcB(T_ALL, T_FALL0 - 0.4));
  sl('Binder, 2 Dec 2026 · solves shown in rank order (no dates published) · green: solved since May 2026 · 95 of 300 = almost a third', srcB(T_FALL0 - 0.4, b67(14.0)));
  sl('Binder, 2 Dec 2026 · 32 = 31 named + 1 top-ten solve Binder does not name · ranks over 100 dimmed', srcB(b67(14.0), b67(19.6)));
  sl('Binder\'s straight-line and logarithmic fits, for the 88 problems solved by AI or with it · 1 figure = 40 researcher-years (one career; our unit)', rp(t, b67(20.0), b67(20.6)));

  // one hard key from the upper left: a brightness falloff (no blur, no glow)
  const kg = ctx.createRadialGradient(150, 0, 0, 150, 0, 2400);
  kg.addColorStop(0, 'rgba(0,0,0,0)'); kg.addColorStop(0.6, 'rgba(0,0,0,0.1)'); kg.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = kg; ctx.fillRect(0, 0, 1920, 1080);
}
