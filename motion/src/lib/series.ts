// Smooth interpolation for yearly simulation points.
// Growth series are interpolated as a monotone cubic in log space (no kinks, no overshoot);
// near-flat series use a monotone cubic in linear space.
export type Pt = {x: number; y: number};

const monotone = (pts: Pt[]) => {
  const n = pts.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1].y - pts[i].y) / (pts[i + 1].x - pts[i].x));
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x: number) => {
    if (x <= pts[0].x) return pts[0].y;
    if (x >= pts[n - 1].x) return pts[n - 1].y;
    let i = 0;
    while (x > pts[i + 1].x) i++;
    const h = pts[i + 1].x - pts[i].x, t = (x - pts[i].x) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i].y + (t3 - 2 * t2 + t) * h * m[i]
      + (-2 * t3 + 3 * t2) * pts[i + 1].y + (t3 - t2) * h * m[i + 1];
  };
};

export const linearSeries = (pts: Pt[]) => monotone(pts);
export const logSeries = (pts: Pt[]) => {
  const f = monotone(pts.map((p) => ({x: p.x, y: Math.log(p.y)})));
  return (x: number) => Math.exp(f(x));
};

// First x in [a,b] where f(x) - g(x) changes sign (bisection).
export const crossing = (f: (x: number) => number, g: (x: number) => number, a: number, b: number) => {
  let lo = a, hi = b;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if ((f(lo) - g(lo)) * (f(mid) - g(mid)) <= 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
};

// "Nice" axis step for ~n ticks
export const niceStep = (max: number, n = 5) => {
  const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
};

// One set of simulation dates for the whole film (review_dataviz_20261212 §3.1): the v5 typical good run crosses people in
// thinking work at 2028.2 (sectionC/Fleet computes it) and the narration says "in 2028". Every ruler and label reads these.
export const THINK_X = 2028.2;
export const THINK_LABEL = '2028';
