// A capability tree grown out of the film's node-mind network (batch 4, 11 Dec): not strokes but nodes and hairline links,
// as in abstract/Neural (crisp squares, hairlines, no glow). Each main branch is simulated once (seeded): a leading tip steers
// toward its target, wanders, and sprouts side shoots that sprout again; cross-links join near nodes of the same branch and
// re-route every epoch; searches flood out from the root and the found pathway snaps bold, as the minds do.
// Growth is continuous: every branch has its own clock (in simulation steps); a link extends from its parent over one step
// and the node lands at its end. A clamped branch simply stops its clock. Used by P2-021 Template and P2-023 Gate.
export type P = [number, number];
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));

export type BranchSpec = {
  ink: string; target: P; steps: number; step: number; seed: number;
  root?: P; dir?: number;                                   // a free root, or:
  attach?: {branch: number; step: number};                  // grows out of another branch's main line at that step
  twig?: number;                                            // side-shoot rate per step (main line); default 0.22
  twigLen?: number;                                         // side-shoot length (steps); default 9
  wander?: number;                                          // heading noise; default 0.35
  keep?: (p: P) => boolean;                                 // a tip that leaves this region dies
};
export type Forest = {
  n: number; x: Float32Array; y: Float32Array; par: Int32Array; born: Float32Array; br: Uint8Array; ord: Uint8Array; hop: Uint16Array; main: Int32Array[];
  cross: [number, number][]; dust: {i: number; dx: number; dy: number}[]; specs: BranchSpec[]; ph: Float32Array;
};

export const grow = (specs: BranchSpec[]): Forest => {
  const X: number[] = [], Y: number[] = [], PAR: number[] = [], BORN: number[] = [], BR: number[] = [], ORD: number[] = [], HOP: number[] = [];
  const main: number[][] = [];
  specs.forEach((s, b) => {
    const r = rng(s.seed), wander = s.wander ?? 0.35, twig = s.twig ?? 0.22, tl = s.twigLen ?? 9;
    let rootI = -1, p0: P = s.root ?? [960, 540];
    if (s.attach) { const m = main[s.attach.branch]; rootI = m[Math.min(m.length - 1, Math.max(0, Math.round(s.attach.step)))]; p0 = [X[rootI], Y[rootI]]; }
    const d0 = s.dir ?? Math.atan2(s.target[1] - p0[1], s.target[0] - p0[0]);
    type Tip = {x: number; y: number; th: number; node: number; ord: number; life: number; tx: number; ty: number};
    const tips: Tip[] = [{x: p0[0], y: p0[1], th: d0, node: rootI, ord: 0, life: s.steps, tx: s.target[0], ty: s.target[1]}];
    const ml: number[] = [];
    for (let st = 1; st <= s.steps; st++) {
      const n0 = tips.length;
      for (let k = 0; k < n0; k++) {
        const tp = tips[k]; if (tp.life <= 0) continue;
        const want = Math.atan2(tp.ty - tp.y, tp.tx - tp.x); let dth = want - tp.th; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
        tp.th += (tp.ord === 0 ? 0.22 : 0.1) * dth + wander * (r() - 0.5) * (tp.ord === 0 ? 1 : 1.5);
        const L = s.step * (tp.ord === 0 ? 1 : tp.ord === 1 ? 0.72 : 0.55) * (0.8 + 0.4 * r());
        if (tp.ord === 0 && Math.hypot(tp.tx - tp.x, tp.ty - tp.y) < L * 0.8) { tp.life = 0; continue; }
        tp.x += Math.cos(tp.th) * L; tp.y += Math.sin(tp.th) * L;
        if (s.keep && !s.keep([tp.x, tp.y])) { tp.life = 0; continue; }
        const i = X.length; X.push(tp.x); Y.push(tp.y); PAR.push(tp.node); BORN.push(st - 1 + (tp.ord ? 0.25 * r() : 0)); BR.push(b); ORD.push(tp.ord);
        HOP.push(tp.node >= 0 ? HOP[tp.node] + 1 : 0);
        tp.node = i; tp.life--;
        if (tp.ord === 0) ml.push(i);
        const pb = tp.ord === 0 ? twig : tp.ord === 1 ? 0.3 : 0;
        if (r() < pb) {
          const side = r() < 0.5 ? -1 : 1, th = tp.th + side * (0.55 + 0.5 * r()), len = (tp.ord === 0 ? tl : tl * 0.5) * (0.6 + 0.8 * r());
          tips.push({x: tp.x, y: tp.y, th, node: i, ord: tp.ord + 1, life: Math.round(len), tx: tp.x + Math.cos(th) * len * s.step * 1.4, ty: tp.y + Math.sin(th) * len * s.step * 1.4 - 10});
        }
      }
    }
    main.push(ml);
  });
  const n = X.length;
  // cross-links: each node to one near node of its own branch that is not its parent or child (a mesh, not a bare tree)
  const cross: [number, number][] = [], cell = 40, grid = new Map<number, number[]>();
  for (let i = 0; i < n; i++) { const k = Math.floor(X[i] / cell) * 1000 + Math.floor(Y[i] / cell); (grid.get(k) ?? grid.set(k, []).get(k)!).push(i); }
  for (let i = 0; i < n; i++) {
    const cx = Math.floor(X[i] / cell), cy = Math.floor(Y[i] / cell); let best = -1, bd = 1e9;
    for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) for (const j of grid.get((cx + ax) * 1000 + cy + ay) ?? []) {
      if (j <= i || BR[j] !== BR[i] || PAR[j] === i || PAR[i] === j || Math.abs(HOP[i] - HOP[j]) < 3) continue;
      const d = Math.hypot(X[i] - X[j], Y[i] - Y[j]); if (d < 34 && d < bd && hash(i, j) < 0.7) { bd = d; best = j; }
    }
    if (best >= 0) cross.push([i, best]);
  }
  const r = rng(77), dust: {i: number; dx: number; dy: number}[] = [];
  for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) { const a = r() * 6.283, d = 5 + r() * 16; dust.push({i, dx: Math.cos(a) * d, dy: Math.sin(a) * d}); }
  const ph = new Float32Array(n); for (let i = 0; i < n; i++) ph[i] = hash(i, 5) * 6.283;
  return {n, x: Float32Array.from(X), y: Float32Array.from(Y), par: Int32Array.from(PAR), born: Float32Array.from(BORN), br: Uint8Array.from(BR), ord: Uint8Array.from(ORD),
    hop: Uint16Array.from(HOP), main: main.map((m) => Int32Array.from(m)), cross, dust, specs, ph};
};

// the step at which a branch first reaches above `line` (y), or Infinity
export const crossStep = (f: Forest, b: number, line: number) => { let s = Infinity; for (let i = 0; i < f.n; i++) if (f.br[i] === b && f.y[i] < line) s = Math.min(s, f.born[i] + 1); return s; };
// the node where it does
export const crossNode = (f: Forest, b: number, line: number) => { let s = Infinity, k = -1; for (let i = 0; i < f.n; i++) if (f.br[i] === b && f.y[i] < line && f.born[i] < s) { s = f.born[i]; k = i; } return k; };
// a main-line node of a branch at step `st` (clamped)
export const mainAt = (f: Forest, b: number, st: number) => { const m = f.main[b]; return m[Math.max(0, Math.min(m.length - 1, Math.round(st)))]; };

export type DrawOpts = {
  t: number;                           // seconds (drives sway, epochs, searches)
  clock: number[];                     // per branch: growth in steps
  held?: number[];                     // per branch 0..1: clamped (dims and pulses, no searches)
  dim?: number[];                      // per branch alpha multiplier
  inks?: string[];                     // search inks
  sway?: number;                       // px of bend at the tips
  searches?: number;                   // per epoch
};
// node positions at time t (sway grows with hop count, plus a small breathing jitter), cached per call
const place = (f: Forest, o: DrawOpts) => {
  const PX = new Float32Array(f.n), PY = new Float32Array(f.n), sw = o.sway ?? 7;
  for (let i = 0; i < f.n; i++) {
    const h = Math.min(1, f.hop[i] / 60), b = f.br[i];
    PX[i] = f.x[i] + sw * h * h * Math.sin(o.t * 0.55 + b * 1.7) + 1.3 * Math.sin(o.t * 1.6 + f.ph[i]);
    PY[i] = f.y[i] + 0.5 * sw * h * h * Math.cos(o.t * 0.43 + b * 2.3) + 1.3 * Math.cos(o.t * 1.3 + f.ph[i] * 1.3);
  }
  return [PX, PY] as const;
};

export const drawForest = (ctx: CanvasRenderingContext2D, f: Forest, o: DrawOpts) => {
  const [PX, PY] = place(f, o), B = f.specs.length;
  const held = o.held ?? [], dim = o.dim ?? [];
  const alphaB = Array.from({length: B}, (_, b) => (dim[b] ?? 1) * (held[b] ? 1 - 0.45 * held[b] + 0.2 * held[b] * Math.abs(Math.sin(o.t * 2.2)) : 1));
  const grownF = (i: number) => { const c = o.clock[f.br[i]] - f.born[i]; return c <= 0 ? 0 : c >= 1 ? 1 : snap(c); };
  // epochs: irregular 0.5-1.1 s
  let e = 0, e0 = 0; while (true) { const len = 0.5 + 0.6 * hash(e, 31); if (e0 + len > o.t) break; e0 += len; e++; }
  const te = o.t - e0;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // ---- tree links, batched by branch and order (main-line width tapers in 3 classes) ----
  for (let b = 0; b < B; b++) {
    const ink = f.specs[b].ink, a = alphaB[b];
    for (const [ord, wcls] of [[2, 0], [1, 0], [0, 2], [0, 1], [0, 0]] as [number, number][]) {
      ctx.strokeStyle = ink; ctx.globalAlpha = a * (ord === 0 ? 0.95 : ord === 1 ? 0.7 : 0.55);
      ctx.lineWidth = ord === 2 ? 0.9 : ord === 1 ? 1.4 : [2.2, 3.4, 4.8][wcls];
      ctx.beginPath(); let any = false;
      for (let i = 0; i < f.n; i++) {
        if (f.br[i] !== b || f.ord[i] !== ord) continue;
        if (ord === 0) { const cls = f.hop[i] < 14 ? 2 : f.hop[i] < 34 ? 1 : 0; if (cls !== wcls) continue; }
        const g = grownF(i), p = f.par[i]; if (g <= 0 || p < 0) continue;
        ctx.moveTo(PX[p], PY[p]); ctx.lineTo(PX[p] + (PX[i] - PX[p]) * g, PY[p] + (PY[i] - PY[p]) * g); any = true;
      }
      if (any) ctx.stroke();
    }
  }
  // ---- cross-links: alive per epoch, grow in and retract (the network re-routing) ----
  ctx.lineWidth = 0.8;
  for (let b = 0; b < B; b++) {
    ctx.strokeStyle = f.specs[b].ink; ctx.globalAlpha = 0.32 * alphaB[b] * (held[b] ? 0.5 : 1); ctx.beginPath();
    for (let q = 0; q < f.cross.length; q++) {
      const [i, j] = f.cross[q]; if (f.br[i] !== b || grownF(i) < 1 || grownF(j) < 1) continue;
      const fz = held[b] ? 0 : 1;                                   // a clamped branch stops re-routing: its links hold
      const now = hash(q, e * fz) < 0.6, was = hash(q, (e - 1) * fz) < 0.6;
      const k = now && was ? 1 : now ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0; if (k <= 0) continue;
      ctx.moveTo(PX[i], PY[i]); ctx.lineTo(PX[i] + (PX[j] - PX[i]) * k, PY[i] + (PY[j] - PY[i]) * k);
    }
    ctx.stroke();
  }
  // ---- dust and nodes ----
  for (let b = 0; b < B; b++) {
    ctx.fillStyle = f.specs[b].ink;
    ctx.globalAlpha = 0.45 * alphaB[b];
    for (const d of f.dust) { if (f.br[d.i] !== b || grownF(d.i) < 1) continue; ctx.fillRect(PX[d.i] + d.dx - 0.8, PY[d.i] + d.dy - 0.8, 1.6, 1.6); }
    ctx.globalAlpha = alphaB[b];
    for (let i = 0; i < f.n; i++) {
      if (f.br[i] !== b) continue; const g = grownF(i); if (g < 1) continue;
      const young = o.clock[b] - f.born[i] < 2.5 && !held[b];       // the growing front: bigger, a short pulse
      const w = (f.ord[i] === 0 ? 4.6 : f.ord[i] === 1 ? 3.2 : 2.3) + (young ? 2.2 : 0);
      ctx.fillRect(PX[i] - w / 2, PY[i] - w / 2, w, w);
    }
  }
  // ---- searches: a flood runs out from a branch's root over its links, hop by hop; the found pathway snaps bold ----
  const inks = o.inks ?? ['#F4F4F0'], NS = o.searches ?? 3;
  for (let q = 0; q < NS; q++) {
    const b = Math.floor(hash(q + 11, e) * B); if (held[b] || (dim[b] ?? 1) < 0.5) continue;
    // the target: a grown node deep in that branch
    let dst = -1;
    for (let tries = 0; tries < 40 && dst < 0; tries++) { const i = Math.floor(hash(q * 97 + tries, e + 500) * f.n); if (f.br[i] === b && grownF(i) >= 1 && f.hop[i] > 10) dst = i; }
    if (dst < 0) continue;
    const path: number[] = []; for (let v = dst; v >= 0; v = f.par[v]) path.push(v);
    path.reverse();                                                    // root (possibly on the trunk) -> target
    const H = path.length, hopNow = (te - 0.06) * 70; if (hopNow <= 0) continue;
    const found = hopNow >= H, ink = inks[(q + e) % inks.length], h0 = f.hop[path[0]];
    if (!found) {                                                      // the flood: every grown node of the branch within reach
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < f.n; i++) { if (f.br[i] !== b || f.par[i] < 0 || grownF(i) < 1) continue; const d = f.hop[i] - h0; if (d > hopNow || d < 0) continue;
        const p = f.par[i]; ctx.moveTo(PX[p], PY[p]); ctx.lineTo(PX[i], PY[i]); }
      ctx.stroke();
    }
    const upto = Math.min(H - 1, Math.floor(hopNow));
    ctx.strokeStyle = ink; ctx.globalAlpha = found ? 1 : 0.85; ctx.lineWidth = found ? 3 : 2; ctx.beginPath(); ctx.moveTo(PX[path[0]], PY[path[0]]);
    for (let k = 1; k <= upto; k++) ctx.lineTo(PX[path[k]], PY[path[k]]);
    ctx.stroke();
    if (found) { ctx.fillStyle = ink; for (const v of path) ctx.fillRect(PX[v] - 3, PY[v] - 3, 6, 6); ctx.fillRect(PX[dst] - 7, PY[dst] - 7, 14, 14); }
  }
  ctx.restore();
  return [PX, PY] as const;
};

// the steel clamp (the pause device; P2-021 and P2-023 share it): two jaws closing across a tip, joined behind it
export const drawClamp = (ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, k: number, col: string, scale = 1) => {
  if (k <= 0) return;
  const gap = 34 - 22 * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale); ctx.globalAlpha = k; ctx.fillStyle = col;
  ctx.fillRect(-4, -gap - 20, 12, 20); ctx.fillRect(-4, gap, 12, 20); ctx.fillRect(8, -gap - 20, 6, 2 * gap + 40);
  ctx.restore();
};
