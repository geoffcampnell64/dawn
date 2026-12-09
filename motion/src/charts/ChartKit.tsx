// CHART KIT · one grammar for all 65 chart shots (style sheet). Terra surface (ref DOG11):
// every quantity is a cool indigo BODY; its edge burns where it is changing fastest (heat means change); the dusty ground is
// lit only near the bodies and falls to true black. Marks on top (axes, ticks, labels, median lines) are crisp hairlines. No glow.
// Real history solid, simulation dashed/banded. Linear axes only. Labels sit on the data, no legends.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import labour from '../data/labour.json';
import wg4 from '../data/wg4.json';
import {F_MACHINE, F_NARRATOR, H, W} from '../lib/theme';
import {TERRA_DAWN, DAWN, DEEP, EMBER, FURNACE, FieldOpts, SLATE, SPECTRAL, Stop, TERRA, blotch, fbm, grain, groundV, lut, paintField, rim} from '../lib/thermal';
import real from '../data/real.json';

// the surface for this render (set by ChartKit from its `surface` prop): the ramp and the form ripen Part by Part
export let SURF: {stops: Stop[]; table: Uint8ClampedArray; opts: FieldOpts} = {stops: TERRA, table: lut(TERRA), opts: {radiate: 520}};
export const SURFACES: Record<string, {stops: Stop[]; opts: FieldOpts; label: string}> = {
  p1: {stops: EMBER, opts: {radiate: 520}, label: 'Part One · night · EMBER · bodies'},
  p2: {stops: DEEP, opts: {radiate: 380}, label: 'Part Two · deepest night · DEEP · bodies, barely lit'},
  p3: {stops: SPECTRAL, opts: {form: 'dots', pitch: 22}, label: 'Part Three · discovery · SPECTRAL · dots'},
  p4: {stops: TERRA, opts: {form: 'contour', levels: 16}, label: 'Part Four · TERRA (DOG11) · contours'},
  p5: {stops: SLATE, opts: {radiate: 520}, label: 'Part Five · SLATE (DOG4/12) · bodies with a pale rim'},
  p6: {stops: FURNACE, opts: {radiate: 600}, label: 'Part Six · FURNACE (DOG9) · open field'},
  p7: {stops: DAWN, opts: {radiate: 600}, label: 'Ending · DAWN · bodies lifting to first light'},
  terra: {stops: TERRA, opts: {radiate: 560}, label: 'TERRA (DOG11) · the master gradient'},
  terra_dawn: {stops: TERRA_DAWN, opts: {radiate: 0}, label: 'Ending · TERRA lifted to morning'},
};
export const K = {white: '#F5E6DE', mist: '#A8895C', line: '#6B5546'};
export type Rect = {x0: number; y0: number; x1: number; y1: number; heat: number};

// one body per rect: burning top edge (heat), crisp sides, a floor; haze outside
export const bodyV = (r: Rect, x: number, y: number) => {
  const h = r.y1 - r.y0, w = r.x1 - r.x0, inner = Math.min(110, 0.45 * h + 4);
  const outer = Math.min(18 + 40 * r.heat, 0.12 * Math.min(w, h) + 2); // small marks stay crisp: haze scales with the body
  if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) {
    let v = Math.min(rim(y - r.y0, r.heat, inner, outer), rim(Math.min(x - r.x0, r.x1 - x), 0.25, 5, 12), rim(r.y1 - y, 0.5, 6, 16));
    if (v > 0.88 && SURF.opts.form !== 'contour') v += blotch(x, y, 0);
    return v;
  }
  const d = Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1));
  return d > outer * 5 ? 0 : rim(-d, r.heat * 0.9, inner, outer);
};
export const rectsField = (rs: Rect[]) => (x: number, y: number) => {
  let v = groundV(x, y, 0);
  for (const r of rs) { if (x < r.x0 - 250 || x > r.x1 + 250 || y < r.y0 - 250 || y > r.y1 + 250) continue; v = Math.max(v, bodyV(r, x, y)); }
  return v;
};

export const Field: React.FC<{f: (x: number, y: number) => number}> = ({f}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; paintField(ctx, W, H, f, SURF.stops, 3, SURF.table, SURF.opts); grain(ctx, W, H, 7, 9); }, [f]);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

export const Title: React.FC<{t: string; sub: string}> = ({t, sub}) => (
  <div style={{position: 'absolute', left: 110, top: 64}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: K.white, letterSpacing: '-0.01em'}}>{t}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 24, color: K.mist, marginTop: 6}}>{sub}</div>
  </div>
);
export const Tag: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean}> = ({x, y, t, size = 26, c = K.white, anchor = 'start', mono}) => (
  <text x={x} y={y} fill={c} fontSize={size} textAnchor={anchor} fontFamily={mono ? F_MACHINE : F_NARRATOR} fontWeight={mono ? 400 : 300} style={{fontStretch: mono ? undefined : '125%'}}>{t}</text>
);
export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{children}</svg>;
const STYLE = (t: string) => <div style={{position: 'absolute', right: 40, bottom: 28, fontFamily: F_MACHINE, fontSize: 18, color: K.mist, opacity: 0.8}}>{t}</div>;

// ---------- 1. bars: robot fleet (simulation medoid, millions) ----------
const Bars: React.FC = () => {
  const rows = labour.filter((r) => r.year <= 2040);
  const P = {l: 170, r: W - 140, t: 230, b: 900};
  const max = Math.max(...rows.map((r) => r.robot_fleet_millions)) * 1.08;
  const bw = (P.r - P.l) / rows.length;
  const rects: Rect[] = rows.map((r, i) => {
    const prev = i ? rows[i - 1].robot_fleet_millions : r.robot_fleet_millions, g = r.robot_fleet_millions / prev - 1;
    return {x0: P.l + i * bw + bw * 0.18, x1: P.l + (i + 1) * bw - bw * 0.18, y0: P.b - (r.robot_fleet_millions / max) * (P.b - P.t), y1: P.b, heat: Math.min(1, 0.3 + g * 1.6)};
  });
  const f = useMemo(() => rectsField(rects), []); // eslint-disable-line
  const last = rows[rows.length - 1];
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {rows.map((r, i) => (i % 2 === 0 || i === rows.length - 1) && <Tag key={i} x={P.l + (i + 0.5) * bw} y={P.b + 40} t={String(r.year)} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={rects[0].x0} y={rects[0].y0 - 16} t={`${rows[0].robot_fleet_millions}M`} size={22} mono />
    <Tag x={rects[rects.length - 1].x1} y={rects[rects.length - 1].y0 - 16} t={`${Math.round(last.robot_fleet_millions)}M`} size={30} anchor="end" />
  </Svg><Title t="Robots at work" sub="millions · simulation (medoid run)" />{STYLE('CHART KIT · bars · burn = growth that year')}</AbsoluteFill>;
};

// ---------- 2. stacked area: world electricity with AI's share on top ----------
const Area: React.FC = () => {
  const Y = wg4.years, tot = wg4.elec.medoid as number[], ai = (wg4.ai_gw.medoid as number[]).map((v) => v / 1000);
  const P = {l: 170, r: W - 250, t: 230, b: 900}, x0 = Y[0], x1 = Y[Y.length - 1], max = Math.max(...tot) * 1.1;
  const xp = (y: number) => P.l + ((y - x0) / (x1 - x0)) * (P.r - P.l), yp = (v: number) => P.b - (v / max) * (P.b - P.t);
  const at = (arr: number[], x: number) => { const t = ((x - P.l) / (P.r - P.l)) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = t - i; return arr[i] + (arr[i + 1] - arr[i]) * u; };
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0);
    if (x < P.l || x > P.r) return g;
    const yt = yp(at(tot, x)), ya = yp(at(tot, x) - at(ai, x)), band = Math.max(10, ya - yt);
    let v = 0;
    if (y > P.b) v = rim(P.b - y, 0.5, 8, 20);
    else if (y >= yt) { v = Math.min(rim(y - yt, 1, band * 1.4, 50), rim(P.b - y, 0.5, 8, 20)); if (v > 0.88 && SURF.opts.form !== 'contour') v += blotch(x, y, 0); }
    else v = rim(y - yt, 0.9, band, 50);
    return Math.max(g, v);
  }, []); // eslint-disable-line
  const path = (arr: number[]) => Y.map((y, i) => `${i ? 'L' : 'M'}${xp(y).toFixed(1)},${yp(arr[i]).toFixed(1)}`).join('');
  const n = Y.length - 1;
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={path(tot)} fill="none" stroke={K.white} strokeWidth={2} />
    <path d={path(tot.map((v, i) => v - ai[i]))} fill="none" stroke={K.white} strokeWidth={1} strokeDasharray="6 6" opacity={0.8} />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[2027, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={xp(Y[n]) + 18} y={yp(tot[n]) + 8} t={`${tot[n].toFixed(1)} TW`} size={30} />
    <Tag x={xp(Y[n]) + 18} y={yp(tot[n]) + 42} t={`AI ${(ai[n]).toFixed(1)} TW`} size={22} c={K.mist} mono />
    <Tag x={xp(Y[0])} y={yp(tot[0]) - 18} t={`${tot[0].toFixed(1)} TW`} size={22} mono />
  </Svg><Title t="World electricity" sub="terawatts · AI's share is the burning top band · simulation" />{STYLE('CHART KIT · stacked area')}</AbsoluteFill>;
};

// ---------- 3. band: emissions, s10-s90 across all runs, median line ----------
const Band: React.FC = () => {
  const Y = wg4.years, lo = wg4.emis.s10 as number[], mid = wg4.emis.s50 as number[], hi = wg4.emis.s90 as number[];
  const P = {l: 170, r: W - 250, t: 230, b: 900}, x0 = Y[0], x1 = Y[Y.length - 1], max = 50;
  const xp = (y: number) => P.l + ((y - x0) / (x1 - x0)) * (P.r - P.l), yp = (v: number) => P.b - (v / max) * (P.b - P.t);
  const at = (arr: number[], x: number) => { const t = ((x - P.l) / (P.r - P.l)) * (Y.length - 1), i = Math.max(0, Math.min(Y.length - 2, Math.floor(t))), u = t - i; return arr[i] + (arr[i + 1] - arr[i]) * u; };
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0);
    if (x < P.l || x > P.r) return g;
    const yh = yp(Math.max(at(hi, x), at(lo, x))), yl = yp(Math.min(at(hi, x), at(lo, x)));
    const sd = Math.min(y - yh, yl - y), w = (yl - yh) / 2;
    return Math.max(g, sd >= 0 ? rim(sd, 0.8, Math.max(8, w * 0.7), 40) + (sd > w * 0.7 ? blotch(x, y, 0) : 0) : rim(sd, 0.8, 20, 40));
  }, []); // eslint-disable-line
  const path = (arr: number[]) => Y.map((y, i) => `${i ? 'L' : 'M'}${xp(y).toFixed(1)},${yp(arr[i]).toFixed(1)}`).join('');
  const n = Y.length - 1;
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={path(mid)} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[2027, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    {[10, 20, 30, 40].map((v) => <Tag key={v} x={P.l - 24} y={yp(v) + 7} t={String(v)} size={20} c={K.mist} anchor="end" mono />)}
    <Tag x={xp(Y[n]) + 18} y={yp(mid[n]) + 8} t={`${mid[n].toFixed(0)} Gt median`} size={28} />
    <Tag x={xp(Y[n]) + 18} y={yp(hi[n]) + 6} t="90th" size={18} c={K.mist} mono /><Tag x={xp(Y[n]) + 18} y={yp(lo[n]) + 6} t="10th" size={18} c={K.mist} mono />
  </Svg><Title t="Net CO₂ emissions" sub="Gt a year · 10th–90th percentile of all runs · median dashed" />{STYLE('CHART KIT · band (the spread of runs is the body)')}</AbsoluteFill>;
};

// ---------- 4. 100% share bar: heavy industry on new processes ----------
const Share: React.FC = () => {
  const m = wg4.ind_share.medoid as number[], a = m[0], b = m[m.length - 1];
  const P = {l: 170, r: W - 170, y: 560, h: 150}, xp = (p: number) => P.l + (p / 100) * (P.r - P.l);
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0);
    const r: Rect = {x0: P.l, x1: xp(b), y0: P.y - P.h / 2, y1: P.y + P.h / 2, heat: 1};
    const inside = x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
    // the leading (right) edge is the change, so it burns
    const v = inside ? Math.min(rim(r.x1 - x, 1, 90, 50), rim(Math.min(y - r.y0, r.y1 - y), 0.35, 8, 14), rim(x - r.x0, 0.3, 6, 12)) + blotch(x, y, 0) * 0.5
      : rim(-Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1)), 0.85, 90, 50);
    return Math.max(g, v);
  }, []); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <rect x={P.l} y={P.y - P.h / 2} width={P.r - P.l} height={P.h} fill="none" stroke={K.line} strokeWidth={1.5} />
    <line x1={xp(a)} x2={xp(a)} y1={P.y - P.h / 2 - 20} y2={P.y + P.h / 2 + 20} stroke={K.white} strokeWidth={1.5} />
    <Tag x={xp(a)} y={P.y + P.h / 2 + 56} t={`2027 · ${a.toFixed(0)}%`} size={22} mono anchor="middle" />
    <Tag x={xp(b) + 20} y={P.y + 12} t={`2040 · ${b.toFixed(0)}%`} size={40} />
    <Tag x={P.r} y={P.y + P.h / 2 + 56} t="100%" size={22} c={K.mist} mono anchor="end" />
  </Svg><Title t="Heavy industry on new processes" sub="share of output · simulation" />{STYLE('CHART KIT · 100% bar · the leading edge burns')}</AbsoluteFill>;
};

// ---------- 5. unit grid: 300 open problems ----------
const rnd = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const Units: React.FC = () => {
  const cols = 25, rows = 12, cell = 56, gx = (W - cols * cell) / 2, gy = 250;
  const r = rnd(5), lit = new Set<number>();
  const top: number[] = [...Array(100).keys()].sort(() => r() - 0.5).slice(0, 32); top.forEach((i) => lit.add(i));
  [...Array(200).keys()].map((i) => i + 100).sort(() => r() - 0.5).slice(0, 63).forEach((i) => lit.add(i));
  const rects: Rect[] = [...lit].map((i) => { const c = i % cols, w = Math.floor(i / cols); return {x0: gx + c * cell + 6, x1: gx + (c + 1) * cell - 6, y0: gy + w * cell + 6, y1: gy + (w + 1) * cell - 6, heat: 0.7}; });
  const f = useMemo(() => rectsField(rects), []); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    {[...Array(cols * rows).keys()].filter((i) => !lit.has(i)).map((i) => <rect key={i} x={gx + (i % cols) * cell + 6} y={gy + Math.floor(i / cols) * cell + 6} width={cell - 12} height={cell - 12} fill="none" stroke={K.line} strokeWidth={1} />)}
    <line x1={gx} x2={gx + cols * cell} y1={gy + 4 * cell} y2={gy + 4 * cell} stroke={K.white} strokeWidth={1} strokeDasharray="4 6" />
    <Tag x={gx + cols * cell} y={gy - 18} t="the top 100 · 32 solved" size={22} mono anchor="end" />
    <Tag x={gx} y={gy + rows * cell + 50} t="300 most-studied open problems · about 3 fall in an average year · nearly a third since May 2026" size={22} c={K.mist} mono />
  </Svg><Title t="Open problems, solved" sub="one square = one problem" />{STYLE('CHART KIT · unit grid · counts approximate for style')}</AbsoluteFill>;
};

// ---------- 6. NEW (L29): robots today. 1 square = 10,000 robots ----------
const Robots: React.FC = () => {
  const cell = 30, cols = 25, gx = 170, gy = 300;
  const arms: Rect[] = [...Array(500).keys()].map((i) => ({x0: gx + (i % cols) * cell + 3, x1: gx + (i % cols + 1) * cell - 3, y0: gy + Math.floor(i / cols) * cell + 3, y1: gy + (Math.floor(i / cols) + 1) * cell - 3, heat: 0.3}));
  const hx = 1260, hum: Rect[] = [...Array(6).keys()].map((i) => ({x0: hx + i * cell + 3, x1: hx + (i + 1) * cell - 3, y0: gy + 19 * cell + 3, y1: gy + 20 * cell - 3, heat: 1}));
  const f = useMemo(() => { const a = rectsField(arms), b = rectsField(hum); return (x: number, y: number) => Math.max(a(x, y), b(x, y)); }, []); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <Tag x={gx} y={gy - 24} t="industrial robots at work · over 5 million" size={26} />
    <Tag x={hx} y={gy + 19 * cell - 24} t="humanoids shipped in 2026 · about 60,000" size={26} />
    <Tag x={hx} y={gy + 20 * cell + 36} t="newest, and the fastest-growing: the edge burns" size={20} c={K.mist} mono />
    <Tag x={gx} y={gy + 20 * cell + 36} t="one square = 10,000 robots" size={20} c={K.mist} mono />
  </Svg><Title t="Robots today" sub="end of 2026" />{STYLE('CHART KIT · unit comparison · NEW shot for L29')}</AbsoluteFill>;
};

// ---------- 7. NEW (L3): the working week, built as arithmetic ----------
const Week: React.FC = () => {
  const rects: Rect[] = [...Array(8).keys()].map((i) => ({x0: 170 + i * 78, x1: 170 + i * 78 + 62, y0: 760, y1: 822, heat: 0.45}));
  const f = useMemo(() => rectsField(rects), []); // eslint-disable-line
  const row = (y: number, a: string, b: string, big = false) => (
    <g><Tag x={170} y={y} t={a} size={big ? 96 : 64} /><Tag x={big ? 170 : 900} y={big ? y + 46 : y} t={b} size={22} c={K.mist} mono /></g>);
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    {row(300, '3.5 billion', 'people go to work')}
    {row(400, 'x  40+ hours', 'a week each')}
    {row(500, 'x  52 weeks', '')}
    <line x1={170} x2={1100} y1={545} y2={545} stroke={K.white} strokeWidth={1.5} />
    {row(660, '≈ 8 trillion hours', 'of paid work a year', true)}
    <Tag x={820} y={800} t="one cube = one trillion hours" size={20} c={K.mist} mono />
  </Svg><Title t="An ordinary week" sub="" />{STYLE('CHART KIT · arithmetic card · NEW shot for L3, sets the cube unit')}</AbsoluteFill>;
};

// ---------- 8. map: land as the DOG11 body, coasts as hairlines ----------
const MapF: React.FC = () => {
  const land = feature(land110 as any, (land110 as any).objects.land) as any;
  const proj = geoEqualEarth().fitExtent([[110, 200], [W - 110, H - 60]], land);
  const d = geoPath(proj)(land) ?? '';
  const f = useMemo(() => {
    const res = 3, gw = Math.ceil(W / res) + 1, gh = Math.ceil(H / res) + 1;
    const c = document.createElement('canvas'); c.width = gw; c.height = gh; const g = c.getContext('2d')!;
    g.scale(1 / res, 1 / res); g.fillStyle = '#fff'; g.fill(new Path2D(d));
    const m = g.getImageData(0, 0, gw, gh).data, N = gw * gh, din = new Float32Array(N), dout = new Float32Array(N);
    for (let i = 0; i < N; i++) { const inL = m[i * 4] > 127; din[i] = inL ? 1e6 : 0; dout[i] = inL ? 0 : 1e6; }
    const chamfer = (D: Float32Array) => { // two-pass distance transform, in grid cells
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; let v = D[i]; if (x) v = Math.min(v, D[i - 1] + 1); if (y) v = Math.min(v, D[i - gw] + 1); if (x && y) v = Math.min(v, D[i - gw - 1] + 1.414); if (y && x < gw - 1) v = Math.min(v, D[i - gw + 1] + 1.414); D[i] = v; }
      for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) { const i = y * gw + x; let v = D[i]; if (x < gw - 1) v = Math.min(v, D[i + 1] + 1); if (y < gh - 1) v = Math.min(v, D[i + gw] + 1); if (x < gw - 1 && y < gh - 1) v = Math.min(v, D[i + gw + 1] + 1.414); if (y < gh - 1 && x) v = Math.min(v, D[i + gw - 1] + 1.414); D[i] = v; }
    };
    chamfer(din); chamfer(dout);
    const [hx, hy] = proj([78, 22])!; // placeholder hot region (South Asia), style only
    return (x: number, y: number) => {
      const i = Math.min(gh - 1, Math.round(y / res)) * gw + Math.min(gw - 1, Math.round(x / res));
      const sd = din[i] > 0 ? din[i] * res : -dout[i] * res;
      const heat = Math.min(1, 0.32 + 0.9 * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (2 * 90 ** 2)));
      let v = rim(sd, heat, 12 + 50 * heat, 14 + 30 * heat);
      if (v > 0.88) v += blotch(x, y, 0);
      return Math.max(groundV(x, y, 0), v);
    };
  }, [d]);
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={d} fill="none" stroke={K.white} strokeWidth={0.8} opacity={0.55} />
  </Svg><Title t="The map" sub="land is the cool body; heat burns in from its coasts where things change" />{STYLE('CHART KIT · map · hot region is a placeholder, not data')}</AbsoluteFill>;
};

// ---------- P2: Alaska dividend per person, real history (bars) ----------
const Pfd: React.FC = () => {
  const rows = (real.pfd as number[][]).filter(([y]) => y >= 1982);
  const P = {l: 170, r: W - 140, t: 250, b: 900}, max = 3400, bw = (P.r - P.l) / rows.length;
  const rects: Rect[] = rows.map(([, v], i) => ({x0: P.l + i * bw + bw * 0.15, x1: P.l + (i + 1) * bw - bw * 0.15, y0: P.b - (v / max) * (P.b - P.t), y1: P.b, heat: 0.45}));
  const f = useMemo(() => rectsField(rects), []); // eslint-disable-line
  const at = (y: number) => rows.findIndex((r) => r[0] === y);
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1982, 1990, 2000, 2010, 2020, 2025].map((y) => <Tag key={y} x={P.l + (at(y) + 0.5) * bw} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    {[[2008, 'energy rebate year'], [2022, '$3,284 · highest']].map(([y, t]) => { const i = at(y as number); return <Tag key={String(y)} x={P.l + (i + 0.5) * bw} y={rects[i].y0 - 16} t={t as string} size={20} anchor="middle" mono />; })}
  </Svg><Title t="Alaska's dividend" sub="dollars per resident, every year since 1982 · pfd.alaska.gov" /></AbsoluteFill>;
};

// ---------- P3: open problems as dots on a gradient (Spectral) ----------
const Problems: React.FC = () => {
  const cols = 30, rows = 10, pitch = 50, gx = (W - cols * pitch) / 2 + pitch / 2, gy = 330;
  const r = rnd(5), lit = new Set<number>();
  [...Array(100).keys()].sort(() => r() - 0.5).slice(0, 32).forEach((i) => lit.add(i));
  [...Array(200).keys()].map((i) => i + 100).sort(() => r() - 0.5).slice(0, 63).forEach((i) => lit.add(i));
  const L = lut(SPECTRAL), col = (v: number) => { const k = Math.round(Math.min(1, Math.max(0, v)) * 1023) * 3; return `rgb(${L[k]},${L[k + 1]},${L[k + 2]})`; };
  return <AbsoluteFill style={{background: '#EDEAE3'}}><Svg>
    {[...Array(cols * rows).keys()].map((i) => {
      const c = i % cols, w = Math.floor(i / cols), x = gx + c * pitch, y = gy + w * pitch;
      const v = 0.3 + 0.75 * fbm(x / 520, y / 380); // one smooth gradient across the grid; solved problems take its colour
      return lit.has(i) ? <circle key={i} cx={x} cy={y} r={17} fill={col(v)} /> : <circle key={i} cx={x} cy={y} r={3} fill="#9A9184" />;
    })}
    <line x1={gx - pitch / 2} x2={gx + (cols - 0.5) * pitch} y1={gy + 3.5 * pitch - 25 + pitch / 2 - 25} y2={gy + 3.5 * pitch - 25 + pitch / 2 - 25} stroke="#111110" strokeWidth={1} strokeDasharray="3 6" opacity={0} />
    <text x={gx - pitch / 2} y={gy - 50} fill="#111110" fontSize={22} fontFamily={F_MACHINE}>300 most-studied open problems · solved since May 2026: about a third (32 of the top 100)</text>
    <text x={110} y={110} fill="#111110" fontSize={64} fontFamily={F_NARRATOR} fontWeight={200} style={{fontStretch: '125%'}}>Open problems, solved</text>
  </Svg></AbsoluteFill>;
};

// ---------- P6: wet-bulb map, REAL DATA (Kong et al. 2026), open field ----------
const WetBulb: React.FC = () => {
  const wb = real.wetbulb as {lat0: number; dlat: number; lon0: number; dlon: number; w: number; h: number; v: number[]};
  const land = feature(land110 as any, (land110 as any).objects.land) as any;
  const proj = geoEqualEarth().fitExtent([[110, 200], [W - 110, H - 60]], land);
  const d = geoPath(proj)(land) ?? '';
  const f = useMemo(() => {
    const res = 3, gw = Math.ceil(W / res) + 1, gh = Math.ceil(H / res) + 1;
    const c = document.createElement('canvas'); c.width = gw; c.height = gh; const g = c.getContext('2d')!;
    g.scale(1 / res, 1 / res); g.fillStyle = '#fff'; g.fill(new Path2D(d));
    const m = g.getImageData(0, 0, gw, gh).data, N = gw * gh, din = new Float32Array(N), dout = new Float32Array(N);
    for (let i = 0; i < N; i++) { const inL = m[i * 4] > 127; din[i] = inL ? 1e6 : 0; dout[i] = inL ? 0 : 1e6; }
    const chamfer = (D: Float32Array) => {
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; let v = D[i]; if (x) v = Math.min(v, D[i - 1] + 1); if (y) v = Math.min(v, D[i - gw] + 1); if (x && y) v = Math.min(v, D[i - gw - 1] + 1.414); if (y && x < gw - 1) v = Math.min(v, D[i - gw + 1] + 1.414); D[i] = v; }
      for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) { const i = y * gw + x; let v = D[i]; if (x < gw - 1) v = Math.min(v, D[i + 1] + 1); if (y < gh - 1) v = Math.min(v, D[i + gw] + 1); if (x < gw - 1 && y < gh - 1) v = Math.min(v, D[i + gw + 1] + 1.414); if (y < gh - 1 && x) v = Math.min(v, D[i + gw - 1] + 1.414); D[i] = v; }
    };
    chamfer(din); chamfer(dout);
    // data heat per grid cell, smoothed a little so it reads as a field, not pixels
    const hot = new Float32Array(N);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x; if (!din[i]) continue;
      const ll = proj.invert!([x * res, y * res]); if (!ll) continue;
      const a = Math.round((ll[1] - wb.lat0) / wb.dlat), b = Math.round((ll[0] - wb.lon0) / wb.dlon);
      const v = a >= 0 && a < wb.h && b >= 0 && b < wb.w ? wb.v[a * wb.w + b] : 0; hot[i] = Math.sqrt(Math.max(0, v) / 450);
    }
    return (x: number, y: number) => {
      const i = Math.min(gh - 1, Math.round(y / res)) * gw + Math.min(gw - 1, Math.round(x / res));
      const sd = din[i] > 0 ? din[i] * res : -dout[i] * res, h = Math.min(1, hot[i]);
      // land is the cool DOG11 body; where humid heat passes the body's limit, the burn reaches far inland
      let v = sd > 0 ? Math.min(rim(sd, 0.42 + 0.58 * h, 12 + 260 * h, 24), 1 - 0.62 * h) : rim(sd, 0.42, 12, 22);
      if (v > 0.88) v += blotch(x, y, 0);
      return Math.max(groundV(x, y, 0), v);
    };
  }, [d]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={d} fill="none" stroke={K.white} strokeWidth={0.6} opacity={0.4} />
  </Svg><Title t="Heat the body cannot shed" sub="hours a year beyond human limits · adults · 2.3°C of warming (interpolated) · Kong et al. 2026" /></AbsoluteFill>;
};

// ---------- Ending: CO2 in the air, real + simulation, levelling off ----------
const Ppm: React.FC = () => {
  const K0 = real.keeling as number[][], Y = wg4.years as number[], ppm = wg4.ppm as {s10: number[]; s50: number[]; s90: number[]};
  const off = (K0[K0.length - 1][1] + 2.6 * 2) - ppm.s50[0]; // rebase: simulation starts from the real 2027 trend
  const P = {l: 170, r: W - 420, t: 240, b: 900}, x0 = 1959, x1 = 2041, lo = 300, hi = 470;
  const xp = (y: number) => P.l + ((y - x0) / (x1 - x0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - lo) / (hi - lo)) * (P.b - P.t);
  const series: [number, number][] = [...K0.map(([y, v]) => [y + 0.5, v] as [number, number]), ...Y.map((y, i) => [y, ppm.s50[i] + off] as [number, number])];
  const at = (x: number) => { let k = 0; while (k < series.length - 2 && xp(series[k + 1][0]) < x) k++; const [a, b] = [series[k], series[k + 1]]; const u = (x - xp(a[0])) / (xp(b[0]) - xp(a[0]) || 1); return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, u)); };
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0); if (x < P.l || x > xp(2040.75)) return g;
    const yt = yp(at(x)); let v;
    if (y > P.b) v = rim(P.b - y, 0.5, 8, 20); else if (y >= yt) { v = Math.min(rim(y - yt, 0.8, 70, 40), rim(P.b - y, 0.5, 8, 20)); if (v > 0.88) v += blotch(x, y, 0); } else v = rim(y - yt, 0.8, 40, 40);
    return Math.max(g, v);
  }, []); // eslint-disable-line
  const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${xp(a).toFixed(1)},${yp(b).toFixed(1)}`).join('');
  const sim = Y.map((y, i) => [y, ppm.s50[i] + off] as [number, number]);
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={path(K0.map(([y, v]) => [y + 0.5, v]))} fill="none" stroke={K.white} strokeWidth={2} />
    <path d={path(sim)} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />
    <line x1={xp(2026.9)} x2={xp(2026.9)} y1={P.t} y2={P.b} stroke={K.white} strokeWidth={1} opacity={0.6} />
    <Tag x={xp(2026.9) + 10} y={P.t + 20} t="today" size={20} c={K.mist} mono />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1960, 1980, 2000, 2020, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={xp(1959) + 10} y={yp(K0[0][1]) - 16} t={`${K0[0][1].toFixed(0)} ppm · 1959`} size={22} mono />
    <Tag x={xp(2040.75) + 18} y={yp(sim[sim.length - 1][1]) + 8} t={`${sim[sim.length - 1][1].toFixed(0)} ppm`} size={30} /><Tag x={xp(2040.75) + 18} y={yp(sim[sim.length - 1][1]) + 40} t="levelling off" size={20} c={K.mist} mono />
    <Tag x={P.l} y={P.b + 80} t={`Mauna Loa (NOAA) solid · simulation median dashed, rebased to the real trend (+${off.toFixed(1)} ppm)`} size={18} c={K.mist} mono />
  </Svg><Title t="Carbon dioxide in the air" sub="parts per million" /></AbsoluteFill>;
};

const Emis: React.FC = () => {
  const R0 = (real.emis_luc as number[][]).filter(([y]) => y >= 1900), Y = wg4.years as number[], m = wg4.emis.s50 as number[];
  const off = R0[R0.length - 1][1] - m[0]; // the simulation's first year starts from the real 2025 value
  const P = {l: 170, r: W - 380, t: 240, b: 900}, x0 = 1900, x1 = 2041, max = 50;
  const xp = (y: number) => P.l + ((y - x0) / (x1 - x0)) * (P.r - P.l), yp = (v: number) => P.b - (v / max) * (P.b - P.t);
  const series: [number, number][] = [...R0.map(([y, v]) => [y, v] as [number, number]), ...Y.map((y, i) => [y, m[i] + off] as [number, number])];
  const at = (x: number) => { let k = 0; while (k < series.length - 2 && xp(series[k + 1][0]) < x) k++; const [a, b] = [series[k], series[k + 1]]; const u = (x - xp(a[0])) / (xp(b[0]) - xp(a[0]) || 1); return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, u)); };
  const f = useMemo(() => (x: number, y: number) => {
    const g = groundV(x, y, 0); if (x < P.l || x > xp(2040.75)) return g;
    const yt = yp(at(x)), slope = Math.abs(yp(at(x + 60)) - yp(at(x - 60))) / 120, heat = Math.min(1, 0.45 + slope * 3); // the edge burns where emissions change fastest
    let v; if (y > P.b) v = rim(P.b - y, 0.5, 8, 20); else if (y >= yt) { v = Math.min(rim(y - yt, heat, 60, 40), rim(P.b - y, 0.5, 8, 20)); if (v > 0.88) v += blotch(x, y, 0); } else v = rim(y - yt, heat, 40, 40);
    return Math.max(g, v);
  }, []); // eslint-disable-line
  const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${xp(a).toFixed(1)},${yp(b).toFixed(1)}`).join('');
  const sim = Y.map((y, i) => [y, m[i] + off] as [number, number]), last = R0[R0.length - 1];
  return <AbsoluteFill style={{background: '#000'}}><Field f={f} /><Svg>
    <path d={path(R0 as [number, number][])} fill="none" stroke={K.white} strokeWidth={2} />
    <path d={path([[last[0], last[1]] as [number, number], ...sim])} fill="none" stroke={K.white} strokeWidth={2} strokeDasharray="10 7" />
    <line x1={xp(2026.9)} x2={xp(2026.9)} y1={P.t} y2={P.b} stroke={K.white} strokeWidth={1} opacity={0.6} /><Tag x={xp(2026.9) - 10} y={P.t + 20} t="today" size={20} c={K.mist} mono anchor="end" />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1900, 1950, 2000, 2025, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={xp(last[0]) - 14} y={yp(last[1]) - 18} t={`${last[1].toFixed(1)} Gt · 2025, a record`} size={24} anchor="end" />
    <Tag x={xp(2040.75) + 18} y={yp(sim[sim.length - 1][1]) + 8} t={`${sim[sim.length - 1][1].toFixed(0)} Gt`} size={30} /><Tag x={xp(2040.75) + 18} y={yp(sim[sim.length - 1][1]) + 40} t="2040, simulation" size={20} c={K.mist} mono />
    <Tag x={P.l} y={P.b + 80} t={`Global Carbon Project, fossil + land use (solid) · simulation median dashed, started from the real 2025 value (+${off.toFixed(1)} Gt)`} size={18} c={K.mist} mono />
  </Svg><Title t="Carbon dioxide we add each year" sub="billion tonnes" /></AbsoluteFill>;
};

const KIT: Record<string, React.FC> = {emis: Emis, bars: Bars, area: Area, band: Band, share: Share, units: Units, robots: Robots, week: Week, map: MapF, pfd: Pfd, problems: Problems, wetbulb: WetBulb, ppm: Ppm};
export const setSurface = (id: string) => { const S = SURFACES[id]; SURF = S ? {stops: S.stops, table: lut(S.stops), opts: S.opts} : SURF; };
export const ChartKit: React.FC<{type?: string; surface?: string}> = ({type = 'bars', surface}) => {
  const S = SURFACES[surface ?? ''];
  SURF = S ? {stops: S.stops, table: lut(S.stops), opts: S.opts} : {stops: TERRA, table: lut(TERRA), opts: {radiate: 520}};
  const C = KIT[type];
  return <><C />{S && <div style={{position: 'absolute', left: 110, bottom: 28, fontFamily: F_MACHINE, fontSize: 20, color: type === 'problems' ? '#111110' : K.mist}}>{S.label}</div>}</>;
};
