// The H2 humanoid stadium (Geoff's pick, 11 Dec; docs/stadium_demos_v2.md): a generic 60,000-seat bowl as a graphite voxel model with
// steel hairlines in a wire case under one lamp, every seat drawn. Ported from motion/scratch/stadium2 (engine.ts, full/scene.tsx) and
// motion/scratch/stadium/geo.ts. Also the look-at camera and floor/lamp helpers shared with the arm line (ArmLine.tsx).
// Stadium model (metres): pitch 105 x 68 m; a rounded-rectangle bowl in two tiers (24 rows, a 4 m concourse, 30 rows), rows 0.8 m
// deep, 28 radial aisles, seats per row in proportion to the row's free length, summing to exactly 60,000 (~0.47 m a seat).
export const PA = 52.5, PB = 34, N_SEATS = 60000, NB = 28, AISLE = 1.2, ROW_D = 0.8;
const SE = 4.5;
const se = (a: number, b: number, t: number): [number, number] => {
  const c = Math.cos(t), s = Math.sin(t);
  return [a * Math.sign(c) * Math.abs(c) ** (2 / SE), b * Math.sign(s) * Math.abs(s) ** (2 / SE)];
};
type Row = {a: number; b: number; z: number; tier: number};
const ROWS: Row[] = [];
for (let k = 0; k < 24; k++) { const d = k * ROW_D; ROWS.push({a: PA + 9 + d, b: PB + 7 + d, z: 0.8 + k * 0.42, tier: 0}); }
const Z1 = 0.8 + 23 * 0.42;
for (let k = 0; k < 30; k++) { const d = 24 * ROW_D + 4 + k * ROW_D; ROWS.push({a: PA + 9 + d, b: PB + 7 + d, z: Z1 + 4.5 + k * 0.6, tier: 1}); }
const TOP = ROWS[ROWS.length - 1];
export const RIM = {a: TOP.a + 1.5, b: TOP.b + 1.5, z: TOP.z + 2.2};   // parapet / facade top

// dense polyline of a ring, with cumulative arc length
const NS = 1440;
const ring = (a: number, b: number) => {
  const p: [number, number][] = []; const L: number[] = [0];
  for (let i = 0; i <= NS; i++) { p.push(se(a, b, (i / NS) * Math.PI * 2)); if (i) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  return {p, L, len: L[NS]};
};
// point at arc fraction f of a ring
const at = (r: ReturnType<typeof ring>, f: number): [number, number] => {
  const s = (((f % 1) + 1) % 1) * r.len; let lo = 0, hi = NS;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.L[m] < s) lo = m; else hi = m; }
  const u = (s - r.L[lo]) / (r.L[hi] - r.L[lo] || 1);
  return [r.p[lo][0] + (r.p[hi][0] - r.p[lo][0]) * u, r.p[lo][1] + (r.p[hi][1] - r.p[lo][1]) * u];
};

type Seat = {x: number; y: number; z: number; row: number; f: number};
const buildSeats = (): Seat[] => {
  const rings = ROWS.map((r) => ring(r.a, r.b));
  const free = rings.map((r) => r.len - NB * AISLE);
  const tot = free.reduce((a, b) => a + b, 0);
  const n = free.map((l) => Math.floor((l / tot) * N_SEATS)); n[n.length - 1] += N_SEATS - n.reduce((a, b) => a + b, 0);
  const out: Seat[] = [];
  ROWS.forEach((row, k) => {
    const r = rings[k], gap = AISLE / r.len, blk = 1 / NB - gap;      // fractions; aisles centred on j / NB
    for (let i = 0; i < n[k]; i++) {
      const q = (i + 0.5) / n[k] * NB, j = Math.floor(q), u = q - j;
      const f = j / NB + gap / 2 + u * blk;                             // block j spans [j/NB + gap/2, (j+1)/NB - gap/2]
      const [x, y] = at(r, f);
      out.push({x, y, z: row.z, row: k, f});
    }
  });
  return out;
};

export type V3 = [number, number, number];
export type Cam = (x: number, y: number, z: number) => [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
export const lookAt = (E: V3, Tg: V3, f: number, cx = 960, cy = 540): Cam => {
  const fw = norm(sub(Tg, E)), rt = norm(cross(fw, [0, 0, 1])), up = cross(rt, fw);
  return (x, y, z) => { const d: V3 = [x - E[0], y - E[1], z - E[2]]; const zc = Math.max(0.01, dot(d, fw)); return [cx + (f * dot(d, rt)) / zc, cy - (f * dot(d, up)) / zc, zc]; };
};
export const unit = (v: V3): V3 => norm(v);
export const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
export const rgb = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;
export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// film palette (theme/tokens.json, sectionA/voxelWorld.ts, abstract/Neural.tsx INKS, charts/ChartKit K)
export const MINT = '#19E3A1', YELLOW = '#FFE14D', EMBER = '#F06A2A', WHITE = '#F5E6DE', MIST = '#A8895C', STEEL = '#7A8498', STEEL_L = '#AFB7C2', INK = '#0B0D12';

let SEATS_: Seat[] | null = null;                 // built on first use (60,000 seats)
const seats = () => (SEATS_ ??= buildSeats());

// ---------- full detail: shaded quads (painter), seats drawn with their tread so near stands hide them ----------
type Poly = {p: V3[]; kind: 'tread' | 'riser' | 'wall' | 'flat'; row?: number; seg?: number};
const polyCache = new Map<number, Poly[]>();
export const bowlPolys = (NSEG: number): Poly[] => {
  if (polyCache.has(NSEG)) return polyCache.get(NSEG)!;
  const polys: Poly[] = [];
  const edge = (r: ReturnType<typeof ring>, j: number) => at(r, j / NSEG);
  let prevZ = 0, prevOuter = ring(ROWS[0].a - 0.4, ROWS[0].b - 0.4);
  ROWS.forEach((row, k) => {
    const inn = ring(row.a - 0.4, row.b - 0.4), out = ring(row.a + 0.4, row.b + 0.4);
    for (let j = 0; j < NSEG; j++) {
      const a0 = edge(inn, j), a1 = edge(inn, j + 1), b0 = edge(out, j), b1 = edge(out, j + 1);
      if (k === 24) { const p0 = edge(prevOuter, j), p1 = edge(prevOuter, j + 1);
        polys.push({p: [[p0[0], p0[1], prevZ], [p1[0], p1[1], prevZ], [a1[0], a1[1], prevZ], [a0[0], a0[1], prevZ]], kind: 'flat'}); }
      polys.push({p: [[a0[0], a0[1], prevZ], [a1[0], a1[1], prevZ], [a1[0], a1[1], row.z], [a0[0], a0[1], row.z]], kind: 'riser'});
      polys.push({p: [[a0[0], a0[1], row.z], [a1[0], a1[1], row.z], [b1[0], b1[1], row.z], [b0[0], b0[1], row.z]], kind: 'tread', row: k, seg: j});
    }
    prevZ = row.z; prevOuter = out;
  });
  const back = ring(TOP.a + 0.4, TOP.b + 0.4), rim = ring(RIM.a, RIM.b);
  for (let j = 0; j < NSEG; j++) {
    const a0 = edge(back, j), a1 = edge(back, j + 1), r0 = edge(rim, j), r1 = edge(rim, j + 1);
    polys.push({p: [[a0[0], a0[1], TOP.z], [a1[0], a1[1], TOP.z], [a1[0], a1[1], RIM.z], [a0[0], a0[1], RIM.z]], kind: 'riser'});
    polys.push({p: [[a0[0], a0[1], RIM.z], [a1[0], a1[1], RIM.z], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], kind: 'flat'});
    polys.push({p: [[r0[0], r0[1], 0], [r1[0], r1[1], 0], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], kind: 'wall'});
  }
  polyCache.set(NSEG, polys); return polys;
};

export type Style = {
  lit: number[]; shade: number[]; wallLit?: number[];  // structure colours under the key / in shadow
  edge?: string;                                       // hairline on every quad edge (wire / voxel language)
  seat: string; seatHi?: string; seatSize?: number;     // seat squares
  pitch: string; pitchLine: string;
  light?: (x: number, y: number, z: number) => number;  // practical-light falloff 0..1 (pool of the lamp)
  seatFrac?: number;                                   // fraction of seats lit (0..1), in sweeps by block
};

const normalOf = (q: Poly) => {
  const [A, B, C] = q.p; const u: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v: V3 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
  let n = norm(cross(u, v)); const cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2;
  if (q.kind === 'tread' || q.kind === 'flat') { if (n[2] < 0) n = [-n[0], -n[1], -n[2]]; }
  else if (q.kind === 'riser') { if (n[0] * cx + n[1] * cy > 0) n = [-n[0], -n[1], -n[2]]; }
  else if (n[0] * cx + n[1] * cy < 0) n = [-n[0], -n[1], -n[2]];
  return n;
};

const ringPts = (a: number, b: number, n = 96) => { const r = ring(a, b); return Array.from({length: n}, (_, i) => at(r, i / n)); };
export const RIM_PTS = ringPts(RIM.a, RIM.b);
export const PITCH_PTS = ringPts(ROWS[0].a - 0.4, ROWS[0].b - 0.4);

export const pathPts = (c: CanvasRenderingContext2D, P: Cam, pts: V3[]) => { c.beginPath(); pts.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath(); };

export const drawPitch = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, st: Style) => {
  pathPts(c, P, PITCH_PTS.map(([x, y]) => [x + ox, y + oy, 0])); c.fillStyle = st.pitch; c.fill();
  c.strokeStyle = st.pitchLine; c.lineWidth = 1;
  const L = (pts: V3[], close = false) => { c.beginPath(); pts.forEach(([x, y, z], i) => { const [u, v] = P(x + ox, y + oy, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); if (close) c.closePath(); c.stroke(); };
  L([[-PA, -PB, 0], [PA, -PB, 0], [PA, PB, 0], [-PA, PB, 0]], true); L([[0, -PB, 0], [0, PB, 0]]);
  L(Array.from({length: 41}, (_, i) => [Math.cos((i / 40) * 6.283) * 9.15, Math.sin((i / 40) * 6.283) * 9.15, 0] as V3));
  for (const s of [-1, 1]) L([[s * PA, -20.16, 0], [s * (PA - 16.5), -20.16, 0], [s * (PA - 16.5), 20.16, 0], [s * PA, 20.16, 0]]);
};

export const castShadow = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, L: V3, alpha: number) => {
  const sh = [-L[0] / L[2], -L[1] / L[2]];
  c.save(); c.globalAlpha = alpha; c.fillStyle = '#000';
  // union of the footprint and its sun-shifted rim (sweep a few steps so the shadow is solid)
  for (let s = 0; s <= 1.0001; s += 0.125) { pathPts(c, P, RIM_PTS.map(([x, y]) => [x + ox + sh[0] * RIM.z * s, y + oy + sh[1] * RIM.z * s, 0])); c.fill(); }
  c.restore();
};

const hash = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

export const drawBowlFull = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, L: V3, st: Style, NSEG = 240) => {
  const polys = bowlPolys(NSEG).map((q) => ({q, d: q.p.reduce((s, v) => s + P(v[0] + ox, v[1] + oy, v[2])[2], 0) / q.p.length}));
  polys.sort((a, b) => b.d - a.d);
  // stands' shadow on the pitch
  drawPitch(c, P, ox, oy, st);
  const sh = [-L[0] / L[2], -L[1] / L[2]];
  c.save(); c.beginPath();
  PITCH_PTS.forEach(([x, y], i) => { const [u, v] = P(x + ox, y + oy, 0); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
  RIM_PTS.forEach(([x, y], i) => { const [u, v] = P(x + ox + sh[0] * (RIM.z - 2), y + oy + sh[1] * (RIM.z - 2), 0); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
  c.fillStyle = 'rgba(0,0,0,0.62)'; c.fill('evenodd'); c.restore();
  const bins = new Map<number, number[]>();
  const SEATS = seats();
  SEATS.forEach((s, i) => { const key = s.row * NSEG + Math.min(NSEG - 1, Math.floor(s.f * NSEG)); (bins.get(key) ?? bins.set(key, []).get(key)!).push(i); });
  const frac = st.seatFrac ?? 1;
  for (const {q} of polys) {
    const n = normalOf(q); const lam = Math.max(0, dot(n, L));
    const [A, , C] = q.p; const lk = st.light ? st.light((A[0] + C[0]) / 2 + ox, (A[1] + C[1]) / 2 + oy, A[2]) : 1;
    const base = q.kind === 'wall' && st.wallLit ? st.wallLit : st.lit;
    const col = mix(st.shade, base, Math.min(1, lam * 1.15)).map((v) => v * lk);
    c.beginPath(); q.p.forEach(([x, y, z], i) => { const [U, W] = P(x + ox, y + oy, z); i ? c.lineTo(U, W) : c.moveTo(U, W); }); c.closePath();
    c.fillStyle = rgb(col); c.fill();
    if (st.edge) { c.strokeStyle = st.edge; c.lineWidth = 0.7; c.stroke(); } else { c.strokeStyle = rgb(col); c.lineWidth = 0.6; c.stroke(); }
    if (q.kind === 'tread') {
      const ids = bins.get(q.row! * NSEG + q.seg!); if (!ids) continue;
      for (const i of ids) {
        const s = SEATS[i]; if (frac < 1 && hash(Math.floor(s.f * 28), Math.floor(s.row / 8)) > frac) continue;
        const [x, y, d] = P(s.x + ox, s.y + oy, s.z + 0.35); const r = Math.max(0.9, (st.seatSize ?? 560) / d);
        c.fillStyle = st.seatHi && hash(i) < 0.06 ? st.seatHi : st.seat; c.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }
  }
};


export const L_KEY = unit([-0.65, -0.25, 0.72]);
export const H2STYLE = {lit: [120, 128, 142], shade: [12, 14, 19], wallLit: [96, 103, 116], edge: 'rgba(175,183,194,0.30)', seat: MINT, seatHi: '#9CF7D6', pitch: '#07080b', pitchLine: 'rgba(25,227,161,0.35)'};
export type CamP = {E: V3; Tg: V3; f: number; cx: number; cy: number};
export const camOf = (p: CamP): Cam => lookAt(p.E, p.Tg, p.f, p.cx, p.cy);
export const HUM: [number, number] = [0, -400];
export const H2CAM: CamP = {E: [HUM[0], HUM[1] - 470, 360], Tg: [HUM[0], HUM[1] + 10, -6], f: 1900, cx: 960, cy: 600};
export const floorGrid = (c: CanvasRenderingContext2D, P: Cam, x0: number, x1: number, y0: number, y1: number, step: number, alpha: number) => {
  c.lineWidth = 1;
  for (let x = Math.ceil(x0 / step) * step - step / 2; x <= x1; x += step) { const [u0, v0, d0] = P(x, y0, 0), [u1, v1, d1] = P(x, y1, 0); if (d0 < 1 || d1 < 1) continue;
    const g = c.createLinearGradient(u0, v0, u1, v1); g.addColorStop(0, `rgba(175,183,194,${alpha})`); g.addColorStop(1, 'rgba(175,183,194,0)'); c.strokeStyle = g; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  for (let y = Math.ceil(y0 / step) * step - step / 2; y <= y1; y += step) { const [u0, v0, d0] = P(x0, y, 0), [u1, v1, d1] = P(x1, y, 0); if (d0 < 1 || d1 < 1) continue;
    c.strokeStyle = `rgba(175,183,194,${alpha * Math.max(0, 1 - (y - y0) / (y1 - y0))})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
};
export const lampPool = (c: CanvasRenderingContext2D, P: Cam, x: number, y: number, r: number, a: number) => {
  const [u, v, d] = P(x, y, 0); const [u2, v2] = P(x + r, y, 0), [u3, v3] = P(x, y + r, 0);
  const rx = Math.hypot(u2 - u, v2 - v), ry = Math.max(1, Math.hypot(u3 - u, v3 - v)); if (d < 1 || rx < 1) return;
  c.save(); c.translate(u, v); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(58,64,76,${0.85 * a})`); g.addColorStop(0.55, `rgba(30,34,42,${0.55 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore();
};
export const wireCase = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, a: number) => {
  if (a <= 0) return; const X = RIM.a + 18, Y = RIM.b + 18, Z = 62;
  c.strokeStyle = `rgba(175,183,194,${0.45 * a})`; c.lineWidth = 1;
  const cs: V3[] = [[ox - X, oy - Y, 0], [ox + X, oy - Y, 0], [ox + X, oy + Y, 0], [ox - X, oy + Y, 0]];
  const seg = (p: V3, q: V3) => { const [u0, v0] = P(...p), [u1, v1] = P(...q); c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); };
  cs.forEach((p, i) => { const q = cs[(i + 1) % 4]; seg(p, q); seg([p[0], p[1], Z], [q[0], q[1], Z]); seg(p, [p[0], p[1], Z]); });
};
// the humanoid stadium in full detail (H2)
export const humStadium = (c: CanvasRenderingContext2D, P: Cam, seatFrac: number, caseA: number) => {
  lampPool(c, P, HUM[0] - 50, HUM[1] - 10, 330, 1);
  castShadow(c, P, HUM[0], HUM[1], L_KEY, 0.95);
  drawBowlFull(c, P, HUM[0], HUM[1], L_KEY, {...H2STYLE, seatSize: 640, seatFrac}, 120);
  wireCase(c, P, HUM[0], HUM[1], caseA);
};

