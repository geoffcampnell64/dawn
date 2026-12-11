// Stadium demos v2 (review/options/stadium2/, docs/stadium_demos_v2.md). Scratch only; not part of the film's Root; motion/src untouched.
// A small canvas 3D kit: look-at camera, the shared 60,000-seat bowl (../stadium/geo.ts) drawn at two levels of detail, hard key light.
import {ROWS, RIM, TOP, PA, PB, at, ring, buildSeats, Seat} from '../stadium/geo';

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

export const SEATS: Seat[] = buildSeats();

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

// ---------- low detail: nested ring fills (valid while the view is steeper than the rake, i.e. from above) ----------
const LOD_ROWS = ROWS.map((r) => ({z: r.z, pts: ringPts(r.a + 0.4, r.b + 0.4, 72)}));
const CONC = {z: ROWS[23].z, pts: ringPts(ROWS[24].a - 0.4, ROWS[24].b - 0.4, 72)};
const RIM72 = ringPts(RIM.a, RIM.b, 72);
export const drawBowlLOD = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, L: V3, st: Style & {seatA?: number}, lk = 1) => {
  const [, , d0] = P(ox, oy, 0);
  // facade: quads around the rim, far to near
  const segs = RIM72.map((p, i) => { const q = RIM72[(i + 1) % RIM72.length]; return {p, q, d: P((p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oy, 0)[2]}; }).sort((a, b) => b.d - a.d);
  for (const {p, q} of segs) {
    const nx = (p[0] + q[0]) / 2, ny = (p[1] + q[1]) / 2; const nn = norm([nx / (RIM.a * RIM.a), ny / (RIM.b * RIM.b), 0]);
    const lam = Math.max(0, dot(nn, L)); const col = mix(st.shade, st.wallLit ?? st.lit, Math.min(1, lam * 1.15)).map((v) => v * lk);
    c.beginPath(); for (const [x, y, z] of [[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], RIM.z], [p[0], p[1], RIM.z]] as V3[]) { const [u, v] = P(x + ox, y + oy, z); c.lineTo(u, v); }
    c.closePath(); c.fillStyle = rgb(col); c.fill(); c.strokeStyle = rgb(col); c.lineWidth = 0.5; c.stroke();
  }
  pathPts(c, P, RIM72.map(([x, y]) => [x + ox, y + oy, RIM.z])); c.fillStyle = rgb(mix(st.shade, st.lit, Math.max(0, L[2])).map((v) => v * lk)); c.fill();
  const seatC = hex(st.seat), dark = st.shade;
  const lw = 1 / Math.max(1, d0 / 4000);
  for (let k = ROWS.length - 1; k >= 0; k--) {
    if (k === 23) { pathPts(c, P, CONC.pts.map(([x, y]) => [x + ox, y + oy, CONC.z])); c.fillStyle = rgb(mix(st.shade, st.lit, 0.5).map((v) => v * lk)); c.fill(); }
    const r = LOD_ROWS[k]; pathPts(c, P, r.pts.map(([x, y]) => [x + ox, y + oy, r.z]));
    c.fillStyle = rgb(mix(dark, seatC, (k % 2 ? 0.92 : 0.78) * (st.seatA ?? 1)).map((v) => v * lk)); c.fill();
    if (k % 6 === 0 && d0 < 2500) { c.strokeStyle = rgb(dark, 0.5); c.lineWidth = lw; c.stroke(); }
  }
  drawPitch(c, P, ox, oy, st);
};

// load images into canvas (Remotion: wrap with delayRender)
export const loadImgs = (srcs: string[]) => Promise.all(srcs.map((s) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = s; })));
