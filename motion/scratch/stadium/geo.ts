// Shared model of a generic 60,000-seat football stadium (metres), used by the three simulated styles (blueprint, diorama, engraving).
// Pitch 105 x 68 m; a rounded-rectangle (superellipse) bowl in two tiers: 24 rows, a 4 m concourse, 30 rows; rows 0.8 m deep.
// 28 radial aisles (1.2 m) per row, aligned across rows. Seats per row in proportion to the row's free length, summing to exactly 60,000
// (works out at ~0.47 m a seat, a real stadium seat width).
export const PA = 52.5, PB = 34, SEATS = 60000, NB = 28, AISLE = 1.2, ROW_D = 0.8;
const SE = 4.5;
export const se = (a: number, b: number, t: number): [number, number] => {
  const c = Math.cos(t), s = Math.sin(t);
  return [a * Math.sign(c) * Math.abs(c) ** (2 / SE), b * Math.sign(s) * Math.abs(s) ** (2 / SE)];
};
export type Row = {a: number; b: number; z: number; tier: number};
export const ROWS: Row[] = [];
for (let k = 0; k < 24; k++) { const d = k * ROW_D; ROWS.push({a: PA + 9 + d, b: PB + 7 + d, z: 0.8 + k * 0.42, tier: 0}); }
const Z1 = 0.8 + 23 * 0.42;
for (let k = 0; k < 30; k++) { const d = 24 * ROW_D + 4 + k * ROW_D; ROWS.push({a: PA + 9 + d, b: PB + 7 + d, z: Z1 + 4.5 + k * 0.6, tier: 1}); }
export const TOP = ROWS[ROWS.length - 1];
export const RIM = {a: TOP.a + 1.5, b: TOP.b + 1.5, z: TOP.z + 2.2};   // parapet / facade top

// dense polyline of a ring, with cumulative arc length
const NS = 1440;
export const ring = (a: number, b: number) => {
  const p: [number, number][] = []; const L: number[] = [0];
  for (let i = 0; i <= NS; i++) { p.push(se(a, b, (i / NS) * Math.PI * 2)); if (i) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  return {p, L, len: L[NS]};
};
// point at arc fraction f of a ring
export const at = (r: ReturnType<typeof ring>, f: number): [number, number] => {
  const s = (((f % 1) + 1) % 1) * r.len; let lo = 0, hi = NS;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.L[m] < s) lo = m; else hi = m; }
  const u = (s - r.L[lo]) / (r.L[hi] - r.L[lo] || 1);
  return [r.p[lo][0] + (r.p[hi][0] - r.p[lo][0]) * u, r.p[lo][1] + (r.p[hi][1] - r.p[lo][1]) * u];
};

export type Seat = {x: number; y: number; z: number; row: number; f: number};
export const buildSeats = (): Seat[] => {
  const rings = ROWS.map((r) => ring(r.a, r.b));
  const free = rings.map((r) => r.len - NB * AISLE);
  const tot = free.reduce((a, b) => a + b, 0);
  const n = free.map((l) => Math.floor((l / tot) * SEATS)); n[n.length - 1] += SEATS - n.reduce((a, b) => a + b, 0);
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

// a simple pinhole camera looking at the origin from (0, -dist*cos(el), dist*sin(el)) rotated by yaw; returns screen px + depth
export const camera = (o: {cx: number; cy: number; f: number; dist: number; el: number; yaw: number; tz?: number}) => {
  const ce = Math.cos(o.el), sn = Math.sin(o.el), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
  return (x: number, y: number, z: number): [number, number, number] => {
    const X = x * cy - y * sy, Y = x * sy + y * cy, Z = z - (o.tz ?? 0);
    // camera sits on -Y side, elevated; view axis points toward the origin
    const vz = Y * ce - Z * sn + o.dist;        // depth
    const vy = Y * sn + Z * ce;                 // up
    return [o.cx + (X * o.f) / vz, o.cy - (vy * o.f) / vz, vz];
  };
};
