// Part One charts (EMBER surface: embers on black). Real data where it exists.
// P1-010/011 METR: task length an AI can finish on its own (50% success), measured points solid, the trend dashed.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import metr from '../data/metr.json';
import {FPS, H, W} from '../lib/theme';
import {blotch, groundV, rim} from '../lib/thermal';
import {Field, K, Svg, Tag, Title, setSurface} from './ChartKit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const yr = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return y + (m - 1) / 12 + (dd - 1) / 365; };
const PTS = (metr as [string, string, number][]).map(([n, d, v]) => ({n, x: yr(d), v}));
const LAST = PTS[PTS.length - 1];
const DOUBLING = 3.5 / 12; // years: the script's "about every three and a half months" (recent METR trend)
const trend = (x: number) => LAST.v * Math.pow(2, (x - LAST.x) / DOUBLING);
const TODAY = 2026 + 10.9 / 12;
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const fmt = (m: number) => (m < 1 ? `${Math.round(m * 60)} seconds` : m < 90 ? `${Math.round(m)} minutes` : m < 60 * 36 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`);

export const Metr: React.FC<{phase?: 'a' | 'b'}> = ({phase = 'a'}) => {
  setSurface('p1');
  const s = useCurrentFrame() / FPS;
  const P = {l: 190, r: W - 330, t: 230, b: 900};
  // phase a: the points arrive one by one on a linear axis (a flat line, then a wall)
  // phase b: the axis steps out (hours -> days) and the trend runs dashed past today
  const shown = phase === 'a' ? Math.floor(interpolate(s, [0.6, 10], [0, PTS.length], clamp)) : PTS.length;
  const steps = [1200, 5400, 18000];
  const k = phase === 'b' ? (s < 3 ? 0 : s < 6.5 ? 1 + snap((s - 3) / 0.25) - 1 : 2 - (1 - snap((s - 6.5) / 0.25))) : 0;
  const yMax = phase === 'b' ? (s < 3 ? steps[0] : s < 6.5 ? steps[0] + (steps[1] - steps[0]) * snap((s - 3) / 0.25) : steps[1] + (steps[2] - steps[1]) * snap((s - 6.5) / 0.25)) : steps[0];
  const x1 = phase === 'b' ? 2019 + (2027.6 - 2019) * 1 : 2026.75;
  const xp = (x: number) => P.l + ((x - 2019) / (x1 - 2019)) * (P.r - P.l), yp = (v: number) => P.b - (v / yMax) * (P.b - P.t);
  const trendEnd = phase === 'b' ? interpolate(s, [7.2, 11.5], [LAST.x, 2027.5], clamp) : LAST.x;
  const pts = PTS.slice(0, Math.max(1, shown));
  const curve = (x: number) => { // the measured line, then the trend
    if (x > LAST.x) return trend(x);
    let i = 0; while (i < pts.length - 2 && pts[i + 1].x < x) i++;
    const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; const u = b.x > a.x ? (x - a.x) / (b.x - a.x) : 0;
    return a.v + (b.v - a.v) * Math.min(1, Math.max(0, u));
  };
  const head = phase === 'b' ? trendEnd : pts[pts.length - 1].x;
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0);
    const X = 2019 + ((x - P.l) / (P.r - P.l)) * (x1 - 2019); if (X < 2019 || X > head) return g;
    const yt = yp(Math.min(curve(X), yMax * 1.3)), slope = Math.abs(yp(curve(X + 0.08)) - yp(curve(X - 0.08))) / 40, heat = Math.min(1, 0.35 + slope * 2.5);
    let v; if (y > P.b) v = rim(P.b - y, 0.5, 8, 20); else if (y >= yt) { v = Math.min(rim(y - yt, heat, 50, 40), rim(P.b - y, 0.5, 8, 20)); if (v > 0.88) v += blotch(x, y, 0); } else v = rim(y - yt, heat, 40, 40);
    return Math.max(g, v > 0.8 ? Math.max(0.52, 0.8 - (v - 0.8) * 1.6) : v); // ember: hot edge, deep-red core
  }, [shown, yMax, head]); // eslint-disable-line
  const path = (a: number, b: number, n = 160) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(Math.min(curve(x), yMax * 1.25)).toFixed(1)}`; }).join('');
  const ticks = yMax <= 1500 ? [[60, '1 hour'], [480, '8 hours'], [960, '16 hours']] : yMax <= 6000 ? [[1440, '1 day'], [2880, '2 days'], [4320, '3 days']] : [[1440, '1 day'], [10080, '1 week'], [14400, '10 days']];
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {ticks.map(([v, t]) => yp(v as number) > P.t - 10 && <g key={String(t)}><line x1={P.l - 12} x2={P.l} y1={yp(v as number)} y2={yp(v as number)} stroke={K.mist} /><Tag x={P.l - 20} y={yp(v as number) + 7} t={t as string} size={20} c={K.mist} mono anchor="end" /></g>)}
    {[2019, 2021, 2023, 2025, 2027].filter((y) => y <= x1).map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <path d={path(PTS[0].x, Math.min(head, LAST.x))} fill="none" stroke={K.white} strokeWidth={2} />
    {phase === 'b' && trendEnd > LAST.x && <path d={path(LAST.x, trendEnd, 80)} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />}
    {pts.map((p) => <rect key={p.n} x={xp(p.x) - 4} y={yp(p.v) - 4} width={8} height={8} fill={K.white} />)}
    {shown >= 1 && <Tag x={xp(PTS[0].x) + 14} y={yp(PTS[0].v) - 18} t={`GPT-2, 2019: ${fmt(PTS[0].v)}`} size={20} mono />}
    {shown >= PTS.length && <Tag x={xp(LAST.x) - 16} y={yp(LAST.v) - 18} t={`${fmt(LAST.v)} · April 2026`} size={26} anchor="end" />}
    {phase === 'b' && <><line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t} y2={P.b} stroke={K.white} strokeWidth={1} opacity={0.5} /><Tag x={xp(TODAY) + 8} y={P.t + 20} t="today" size={20} c={K.mist} mono /></>}
    {phase === 'b' && trendEnd > 2027 && <Tag x={xp(trendEnd) - 18} y={P.t + 4} t={`${fmt(trend(trendEnd))}, if the trend holds`} size={26} anchor="end" />}
    <Tag x={P.l} y={P.b + 80} t={`METR time horizon v1.1, frontier models (50% task success), linear axis · trend: doubling every 3.5 months`} size={18} c={K.mist} mono />
  </Svg><Title t="How long a task AI can finish on its own" sub="the length of task, timed by how long it takes a skilled person" /></AbsoluteFill>;
};

// ---------- shared: animated rect bodies on the EMBER surface ----------
import labour from '../data/labour.json';
import wg4 from '../data/wg4.json';
import {rectsField, Rect} from './ChartKit';
const ember = (v: number) => (v > 0.8 ? Math.max(0.52, 0.8 - (v - 0.8) * 1.6) : v); // the edge burns brightest; the core cools back to deep red
const cap = (f: (x: number, y: number) => number) => (x: number, y: number) => ember(f(x, y));
const Frame: React.FC<{title: string; sub: string; f: (x: number, y: number) => number; children?: React.ReactNode; note?: string}> = ({title, sub, f, children, note}) => (
  <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>{children}{note && <Tag x={190} y={H - 60} t={note} size={18} c={K.mist} mono />}</Svg><Title t={title} sub={sub} /></AbsoluteFill>);

// P1-012 (L9): METR's November 2026 assessment of Anthropic: models improving about twice as fast as before
export const TwiceAsFast: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const g = snap((s - 1.2) / 0.4), g2 = snap((s - 3.2) / 0.5);
  const base = 860, u = 230, bw = 260;
  const rs: Rect[] = [{x0: 560, x1: 560 + bw, y0: base - u * g, y1: base, heat: 0.35}, {x0: 1100, x1: 1100 + bw, y0: base - 2 * u * g2, y1: base, heat: 0.95}];
  const f = useMemo(() => cap(rectsField(rs.filter((r) => r.y1 - r.y0 > 2))), [g, g2]); // eslint-disable-line
  return <Frame title="How fast the models improve" sub="Anthropic's models, assessed by METR, November 2026" f={f}>
    <line x1={460} x2={1460} y1={base} y2={base} stroke={K.line} strokeWidth={1.5} />
    <Tag x={560 + bw / 2} y={base + 44} t="before" size={24} c={K.mist} anchor="middle" mono />
    <Tag x={1100 + bw / 2} y={base + 44} t="November 2026" size={24} c={K.mist} anchor="middle" mono />
    {g2 > 0.95 && <><line x1={1400} x2={1400} y1={base - u} y2={base - 2 * u} stroke={K.white} strokeWidth={1.5} /><line x1={1390} x2={1410} y1={base - 2 * u} y2={base - 2 * u} stroke={K.white} /><line x1={1390} x2={1410} y1={base - u} y2={base - u} stroke={K.white} /><Tag x={1424} y={base - 1.5 * u + 12} t="twice as fast" size={34} /></>}
    {g2 > 0.95 && <Tag x={1100 + bw / 2} y={base - 2 * u - 30} t="mostly because AI helps build them" size={22} anchor="middle" mono c={K.mist} />}
  </Frame>;
};

// P1-013 (L9): share of Anthropic's research work led by Claude: almost none at the start of 2026 -> about a quarter
export const ResearchShare: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const p = interpolate(s, [1.2, 6.5], [0.5, 25], {...clamp}), L = 190, R = W - 190, y = 560, h = 150, xp = (q: number) => L + (q / 100) * (R - L);
  const f = useMemo(() => cap((x: number, yy: number) => {
    const g = groundV(x, yy, 0); const x1 = xp(p);
    const inside = x >= L && x <= x1 && yy >= y - h / 2 && yy <= y + h / 2;
    const d = inside ? 0 : Math.hypot(Math.max(L - x, 0, x - x1), Math.max(y - h / 2 - yy, 0, yy - y - h / 2));
    const v = inside ? Math.min(rim(x1 - x, 1, 80, 50), rim(Math.min(yy - (y - h / 2), y + h / 2 - yy), 0.35, 8, 14)) : rim(-d, 0.85, 80, 50);
    return Math.max(g, v);
  }), [p]); // eslint-disable-line
  return <Frame title="Research led by AI, inside Anthropic" sub="share of its research work · as stated by Anthropic" f={f}>
    <rect x={L} y={y - h / 2} width={R - L} height={h} fill="none" stroke={K.line} strokeWidth={1.5} />
    <Tag x={L} y={y + h / 2 + 50} t="start of 2026 · almost none" size={22} mono />
    <Tag x={xp(p) + 20} y={y + 14} t={`${Math.round(p)}%`} size={48} />
    <Tag x={R} y={y + h / 2 + 50} t="100%" size={22} c={K.mist} mono anchor="end" />
  </Frame>;
};

// P1-015 (L11): one working week -> ten times faster -> never stops: about forty working weeks every week
export const FortyWeeks: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const n = s < 3 ? 1 : s < 6 ? 10 : 40, cell = 74, gap = 14, cols = 10, ox = (W - cols * (cell + gap)) / 2, oy = 330;
  const k = snap((s - (s < 6 ? 3 : 6)) / 0.3);
  const rs: Rect[] = [...Array(n).keys()].map((i) => { const c = i % cols, r = Math.floor(i / cols); return {x0: ox + c * (cell + gap), x1: ox + c * (cell + gap) + cell, y0: oy + r * (cell + gap), y1: oy + r * (cell + gap) + cell, heat: i === 0 ? 0.3 : 0.4 + 0.5 * k}; });
  const f = useMemo(() => cap(rectsField(rs)), [n, k]); // eslint-disable-line
  const line = s < 3 ? 'one person, one working week' : s < 6 ? 'ten times faster: ten weeks of work' : 'and it never stops: about forty working weeks, every week';
  return <Frame title="One AI researcher, one week" sub="one square = one person's working week of research" f={f}>
    <Tag x={W / 2} y={oy + 4 * (cell + gap) + 70} t={line} size={34} anchor="middle" />
  </Frame>;
};

// P1-022 (L19): the Gap Ruler with the film's premise placed on it
export const PremiseRuler: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const L = 190, R = W - 190, y = 600, x0 = 2026, x1 = 2042, xp = (x: number) => L + ((x - x0) / (x1 - x0)) * (R - L);
  const a = snap((s - 1.5) / 0.3), b = snap((s - 4) / 0.3);
  const rs: Rect[] = [];
  if (a > 0) rs.push({x0: xp(2027) - 6, x1: xp(2027.99) , y0: y - 10 - 40 * a, y1: y, heat: 0.7});
  if (b > 0) rs.push({x0: xp(2028), x1: xp(2029.99), y0: y - 10 - 70 * b, y1: y, heat: 1});
  const f = useMemo(() => cap(rs.length ? rectsField(rs) : (x: number, yy: number) => groundV(x, yy, 0)), [a, b]); // eslint-disable-line
  return <Frame title="The premise" sub="AI Futures Project forecasters, as of November 2026" f={f}>
    <line x1={L} x2={R} y1={y} y2={y} stroke={K.white} strokeWidth={1.5} />
    {[2026, 2028, 2030, 2035, 2040].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={y} y2={y + 14} stroke={K.mist} /><Tag x={xp(x)} y={y + 46} t={String(x)} size={20} c={K.mist} mono anchor="middle" /></g>)}
    {a > 0.9 && <Tag x={xp(2027)} y={y + 100} t="an automated AI researcher · 2027" size={26} />}
    {b > 0.9 && <Tag x={xp(2028)} y={y - 100} t="superintelligence · 2028 or 2029" size={26} />}
  </Frame>;
};

// P1-023/024 (L21): ~4,000 runs: the spread (10th-90th percentile) of AI computing power, then the typical good run
export const Runs: React.FC<{phase?: 'a' | 'b'}> = ({phase = 'a'}) => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const Y = wg4.years as number[], c = wg4.compute as {s10: number[]; s50: number[]; s90: number[]; medoid: number[]};
  const P = {l: 190, r: W - 330, t: 240, b: 880}, mx = Math.max(...c.s90) * 1.05;
  const head = phase === 'a' ? interpolate(s, [0.8, 9], [Y[0], Y[Y.length - 1]], clamp) : Y[Y.length - 1];
  const xp = (y: number) => P.l + ((y - Y[0]) / (Y[Y.length - 1] - Y[0])) * (P.r - P.l), yp = (v: number) => P.b - (v / mx) * (P.b - P.t);
  const at = (a: number[], x: number) => { const t = ((x - Y[0]) / (Y[Y.length - 1] - Y[0])) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = t - i; return a[i] + (a[i + 1] - a[i]) * u; };
  const dim = phase === 'b' ? snap((s - 1.5) / 0.2) : 0;
  const f = useMemo(() => cap((x: number, y: number) => {
    const g = groundV(x, y, 0), X = Y[0] + ((x - P.l) / (P.r - P.l)) * (Y[Y.length - 1] - Y[0]); if (X < Y[0] || X > head) return g;
    const yh = yp(at(c.s90, X)), yl = yp(at(c.s10, X)), sd = Math.min(y - yh, yl - y), w = (yl - yh) / 2;
    const v = sd >= 0 ? rim(sd, 0.8, Math.max(8, w * 0.7), 40) : rim(sd, 0.8, 20, 40);
    return Math.max(g, v * (1 - 0.55 * dim));
  }), [head, dim]); // eslint-disable-line
  const path = (a: number[]) => Y.filter((y) => y <= head).map((y, i) => `${i ? 'L' : 'M'}${xp(y).toFixed(1)},${yp(a[Y.indexOf(y)]).toFixed(1)}`).join('');
  return <Frame title="About four thousand runs" sub="AI computing power in each simulated future · 10th to 90th percentile" f={f} note="simulation · H100-equivalents · every run shares the same starting point, today">
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[2027, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    {phase === 'b' && <path d={path(c.medoid)} fill="none" stroke={K.white} strokeWidth={4 * dim + 1} strokeDasharray="12 8" />}
    {phase === 'b' && dim > 0.9 && <Tag x={xp(Y[Y.length - 1]) - 24} y={yp(c.medoid[c.medoid.length - 1]) + 8} t="a typical run that goes well" size={26} anchor="end" />}
    {phase === 'b' && dim > 0.9 && <Tag x={xp(Y[Y.length - 1]) - 24} y={yp(c.medoid[c.medoid.length - 1]) + 42} t="2,000 times today's computing by 2040" size={20} c={K.mist} mono anchor="end" />}
  </Frame>;
};

// P1-037 (L31): the physical crossover, robots pass people around 2041
export const PhysicalCrossover: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const rows = (labour as {year: number; human_physical_Thr: number; robot_physical_Thr: number}[]).filter((r) => r.year <= 2045);
  const P = {l: 190, r: W - 330, t: 240, b: 880}, X0 = 2027, X1 = 2045, mx = 20;
  const head = interpolate(s, [0.8, 8.5], [X0, X1], clamp);
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / mx) * (P.b - P.t);
  const at = (k: 'human_physical_Thr' | 'robot_physical_Thr', x: number) => { let i = 0; while (i < rows.length - 2 && rows[i + 1].year < x) i++; const a = rows[i], b = rows[i + 1]; const u = (x - a.year) / (b.year - a.year); return a[k] + (b[k] - a[k]) * Math.min(1, Math.max(0, u)); };
  let cx = 2041; for (let x = 2035; x < 2045; x += 0.01) if (at('robot_physical_Thr', x) >= at('human_physical_Thr', x)) { cx = x; break; }
  const f = useMemo(() => cap((x: number, y: number) => {
    const g = groundV(x, y, 0), X = X0 + ((x - P.l) / (P.r - P.l)) * (X1 - X0); if (X < X0 || X > head) return g;
    const yt = yp(at('robot_physical_Thr', X)), slope = Math.abs(yp(at('robot_physical_Thr', X + 0.3)) - yp(at('robot_physical_Thr', X - 0.3))) / 30, heat = Math.min(1, 0.35 + slope * 3);
    let v; if (y > P.b) v = rim(P.b - y, 0.5, 8, 20); else if (y >= yt) v = Math.min(rim(y - yt, heat, 50, 40), rim(P.b - y, 0.5, 8, 20)); else v = rim(y - yt, heat, 40, 40);
    return Math.max(g, v);
  }), [head]); // eslint-disable-line
  const line = (k: 'human_physical_Thr' | 'robot_physical_Thr') => [...Array(161).keys()].map((i) => { const x = X0 + ((Math.min(head, X1) - X0) * i) / 160; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(at(k, x)).toFixed(1)}`; }).join('');
  return <Frame title="Physical work" sub="trillion hours a year · simulation" f={f}>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[2027, 2030, 2035, 2040, 2045].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <path d={line('human_physical_Thr')} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />
    <path d={line('robot_physical_Thr')} fill="none" stroke={K.white} strokeWidth={2} />
    {head >= X1 - 0.01 && <><Tag x={xp(X1) + 16} y={yp(at('robot_physical_Thr', X1)) + 8} t="Robots" size={28} /><Tag x={xp(X1) + 16} y={yp(at('human_physical_Thr', X1)) + 8} t="People" size={28} /></>}
    {head > cx + 0.3 && <><circle cx={xp(cx)} cy={yp(at('human_physical_Thr', cx))} r={12} fill="none" stroke={K.white} strokeWidth={1.5} /><Tag x={xp(cx) - 20} y={yp(at('human_physical_Thr', cx)) - 28} t="around 2041" size={28} anchor="end" /></>}
  </Frame>;
};

// P1-038 (L33) and P1-040 (L35): the two crossovers as one ruler; the odds bracket
export const TwoCrossovers: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const L = 190, R = W - 190, y = 600, x0 = 2026, x1 = 2042, xp = (x: number) => L + ((x - x0) / (x1 - x0)) * (R - L);
  const g = snap((s - 2.5) / 0.6), A = 2028.83, B = 2041.3;
  const rs: Rect[] = g > 0 ? [{x0: xp(A), x1: xp(A) + (xp(B) - xp(A)) * g, y0: y - 6, y1: y + 6, heat: 1}] : [];
  const f = useMemo(() => cap(rs.length ? rectsField(rs) : (x: number, yy: number) => groundV(x, yy, 0)), [g]); // eslint-disable-line
  return <Frame title="Two crossovers" sub="about twelve years apart" f={f}>
    <line x1={L} x2={R} y1={y} y2={y} stroke={K.white} strokeWidth={1.5} />
    {[2026, 2030, 2035, 2040].map((x) => <Tag key={x} x={xp(x)} y={y + 46} t={String(x)} size={20} c={K.mist} mono anchor="middle" />)}
    <line x1={xp(A)} x2={xp(A)} y1={y - 40} y2={y + 20} stroke={K.white} strokeWidth={1.5} /><Tag x={xp(A)} y={y - 56} t="thinking work · late 2028" size={24} anchor="middle" />
    {s > 1.2 && <><line x1={xp(B)} x2={xp(B)} y1={y - 40} y2={y + 20} stroke={K.white} strokeWidth={1.5} /><Tag x={xp(B)} y={y - 56} t="physical work · 2041" size={24} anchor="middle" /></>}
    {g > 0.95 && <Tag x={(xp(A) + xp(B)) / 2} y={y + 110} t="the gap: we can design far more than we can build" size={30} anchor="middle" />}
  </Frame>;
};
export const Odds: React.FC = () => {
  setSurface('p1'); const s = useCurrentFrame() / FPS;
  const L = 190, R = W - 190, y = 600, xp = (p: number) => L + (p / 100) * (R - L), g = snap((s - 2) / 0.5);
  const rs: Rect[] = g > 0 ? [{x0: xp(10), x1: xp(10) + (xp(25) - xp(10)) * g, y0: y - 40, y1: y + 40, heat: 1}] : [];
  const f = useMemo(() => cap(rs.length ? rectsField(rs) : (x: number, yy: number) => groundV(x, yy, 0)), [g]); // eslint-disable-line
  return <Frame title="The odds of disaster" sub="as estimated by the people running the leading labs" f={f}>
    <line x1={L} x2={R} y1={y} y2={y} stroke={K.white} strokeWidth={1.5} />
    {[0, 25, 50, 75, 100].map((p) => <g key={p}><line x1={xp(p)} x2={xp(p)} y1={y} y2={y + 14} stroke={K.mist} /><Tag x={xp(p)} y={y + 46} t={`${p}%`} size={20} c={K.mist} mono anchor="middle" /></g>)}
    {g > 0.95 && <><Tag x={xp(10)} y={y - 64} t="1 in 10" size={30} anchor="middle" /><Tag x={xp(25)} y={y - 64} t="1 in 4" size={30} anchor="middle" /></>}
    {s > 5 && <Tag x={xp(0)} y={y + 110} t="what we accept for a bridge or an airliner: so close to zero it would not show on this line" size={24} c={K.mist} />}
  </Frame>;
};
