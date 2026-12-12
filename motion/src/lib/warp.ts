// Pacing warp (12 Dec 2026, tools/vo/pace_all.py): the narration got sentence pauses and longer line gaps, so every Part's
// timeline stretched. vo/<Part>/warp.json holds [old Part seconds, new Part seconds] control points (line starts, every word
// start/end, line ends). Times written as numbers in the motion code were measured on the OLD timeline: wrap them in the
// Part's warp, e.g. `a: W5(98.15 + D111)`. Times from cue()/lineStart() are already on the new timeline: never warp those.
// Between control points the map is linear; before the first and after the last it keeps slope 1.
export type WarpPts = number[][];

export const makeWarp = (pts: WarpPts) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), n = xs.length;
  return (t: number): number => {
    if (t <= xs[0]) return ys[0] + (t - xs[0]);
    if (t >= xs[n - 1]) return ys[n - 1] + (t - xs[n - 1]);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= t) lo = m; else hi = m; }
    const u = (t - xs[lo]) / (xs[hi] - xs[lo] || 1);
    return ys[lo] + u * (ys[hi] - ys[lo]);
  };
};
