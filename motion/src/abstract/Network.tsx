// Look C v03, modelled closely on refs ROS3, ROS10, ROS11 (Spherism) and ROS6 (orbit rings):
// stark black, thousands of tiny crisp dots in dense clusters, hairline grey links, orthogonal "data tree" traces,
// faint orbit ellipses, sparse colour accents (pale blue, lime, pink, orange). Almost no glow.
// Motion is slow: a pulse running through the network, clusters gradually growing and re-forming.
import {FPS} from '../lib/theme';

export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());

// palettes taken from the refs: mostly white/grey, one or two accent clusters
export const PALETTES: string[][] = [
  ['#FFFFFF', '#D9DEE6', '#9AA3AE', '#7FB2E5', '#C6F25A'], // ROS11: white + blue + lime
  ['#FFFFFF', '#D9DEE6', '#9AA3AE', '#6FA8DC', '#5B8DEF'], // ROS3: white + blue
  ['#FFFFFF', '#E8D6DA', '#A89AA0', '#F2A5B5', '#E87C9A'], // ROS9: white + pink
  ['#FFFFFF', '#D9DEE6', '#9AA3AE', '#C6F25A', '#A6E22E'], // ROS2: lime
  ['#FFFFFF', '#D9DEE6', '#9AA3AE', '#F08A3C', '#8B6CF0'], // ROS1/7 Neurones: orange + violet
  ['#FFFFFF', '#D9DEE6', '#9AA3AE', '#57C7C1', '#7FB2E5'], // teal
];

type Cluster = {a: number[]; b: number[]; spread: number; tint: number; born: number};
export type Net = {
  px: Float32Array; py: Float32Array; pz: Float32Array; cl: Int16Array; born: Float32Array; col: Uint8Array; size: Float32Array;
  edges: Uint32Array; clusters: Cluster[]; rings: {tilt: number; rot: number; r: number; ry: number}[]; pal: string[];
};

export const buildNet = (seed: number, n = 7000, palette = 0): Net => {
  const r = rng(seed);
  const nc = 7 + Math.floor(r() * 4);
  const clusters: Cluster[] = Array.from({length: nc}, (_, i) => {
    const pos = () => { const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = 0.15 + r() * 0.75; return [s * Math.cos(th) * rad, u * rad * 0.8, s * Math.sin(th) * rad]; };
    const a = pos();
    // re-forming: each cluster slowly travels to a nearby second position
    const b = a.map((c) => c + gauss(r) * 0.16);
    return {a, b, spread: 0.04 + Math.pow(r(), 2) * 0.13, tint: r() < 0.5 ? 3 + (r() < 0.5 ? 1 : 0) : 0, born: i < 3 ? 0 : 0.8 + r() * 5};
  });
  const px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  const cl = new Int16Array(n), born = new Float32Array(n), col = new Uint8Array(n), size = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const sparse = r() < 0.06;
    const c = Math.floor(r() * nc);
    cl[i] = sparse ? -1 : c;
    const k = clusters[c];
    // clusters are lumpy: gaussian core + a few sub-knots
    const sub = r() < 0.35 ? 0.5 : 1;
    const sp = sparse ? 0.45 : k.spread * sub;
    px[i] = gauss(r) * sp; py[i] = gauss(r) * sp * 0.9; pz[i] = gauss(r) * sp;
    if (sub < 1) { px[i] += gauss(r) * k.spread; py[i] += gauss(r) * k.spread; pz[i] += gauss(r) * k.spread; }
    const tinted = !sparse && k.tint && r() < 0.9;
    col[i] = tinted ? k.tint : r() < 0.5 ? 0 : r() < 0.6 ? 1 : 2;
    size[i] = r() < 0.015 ? 2.6 : r() < 0.2 ? 1.5 : 1;
    born[i] = Math.max(k.born, 0) + Math.pow(r(), 1.6) * 6.5; // clusters fill in gradually
  }
  // hairline links: each point to its nearest neighbour inside a random sample of its cluster
  const edges: number[] = [];
  for (let i = 0; i < n; i += 2) {
    let best = -1, bd = 1e9;
    for (let t = 0; t < 24; t++) {
      const j = Math.floor(r() * n);
      if (j === i || cl[j] !== cl[i]) continue;
      const d = (px[i] - px[j]) ** 2 + (py[i] - py[j]) ** 2 + (pz[i] - pz[j]) ** 2;
      if (d < bd) { bd = d; best = j; }
    }
    if (best >= 0) edges.push(i, best);
  }
  // long links between clusters (ROS9)
  for (let t = 0; t < 260; t++) edges.push(Math.floor(r() * n), Math.floor(r() * n));
  const rings = Array.from({length: 3}, () => ({tilt: (r() - 0.5) * 1.2, rot: r() * Math.PI, r: 1.05 + r() * 0.35, ry: 0.85 + r() * 0.2}));
  return {px, py, pz, cl, born, col, size, edges: new Uint32Array(edges), clusters, rings, pal: PALETTES[palette]};
};

const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// Draw the network into ctx centred at (ox, oy) with radius R (px). s = seconds. grow: 0..1 overrides growth.
export const drawNet = (ctx: CanvasRenderingContext2D, net: Net, s: number, ox: number, oy: number, R: number, opts: {grow?: number; yaw?: number; detail?: number} = {}) => {
  const {px, py, pz, cl, born, col, size, edges, clusters, rings, pal} = net;
  const n = px.length;
  const yaw = opts.yaw ?? 0.3 + s * 0.025;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), pitch = -0.18, cp = Math.cos(pitch), sp = Math.sin(pitch);
  const reform = sm((Math.sin(s * 0.12) + 1) / 2); // slow, continuous re-forming
  const X = new Float32Array(n), Y = new Float32Array(n), A = new Float32Array(n);
  const tGrow = opts.grow !== undefined ? opts.grow * 8 : s;
  for (let i = 0; i < n; i++) {
    const age = tGrow - born[i];
    if (age <= 0) { A[i] = 0; continue; }
    let x = px[i], y = py[i], z = pz[i];
    const c = cl[i];
    if (c >= 0) {
      const k = clusters[c];
      x += k.a[0] + (k.b[0] - k.a[0]) * reform; y += k.a[1] + (k.b[1] - k.a[1]) * reform; z += k.a[2] + (k.b[2] - k.a[2]) * reform;
    }
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const k = 2.6 / (2.6 + z2);
    X[i] = ox + x1 * R * k; Y[i] = oy + y2 * R * k;
    // pulse: a slow wave travelling outward through each cluster
    const d = Math.hypot(px[i], py[i], pz[i]);
    const pulse = 0.8 + 0.2 * Math.sin(s * 1.6 - d * 22 + (c + 1) * 1.3);
    A[i] = sm(age / 0.8) * pulse * (0.7 + 0.3 * sm((1.4 - z2) / 2.2));
  }
  ctx.save();
  // orbit rings (ROS3/ROS6)
  ctx.lineWidth = 1;
  for (const g of rings) {
    ctx.strokeStyle = `rgba(200,205,212,${0.16 * sm(tGrow / 3)})`;
    ctx.beginPath();
    ctx.ellipse(ox, oy, R * g.r, R * g.r * g.ry * Math.abs(Math.cos(g.tilt + s * 0.01)), g.rot + s * 0.008, 0, Math.PI * 2);
    ctx.stroke();
  }
  // links
  if ((opts.detail ?? 1) > 0.3) {
    ctx.lineWidth = Math.max(0.5, R / 1400);
    ctx.strokeStyle = 'rgba(190,196,204,0.13)';
    ctx.beginPath();
    for (let e = 0; e < edges.length; e += 2) {
      const a = edges[e], b = edges[e + 1];
      if (A[a] <= 0.05 || A[b] <= 0.05) continue;
      ctx.moveTo(X[a], Y[a]); ctx.lineTo(X[b], Y[b]);
    }
    ctx.stroke();
    // orthogonal data-tree traces between cluster hubs (ROS10)
    ctx.strokeStyle = 'rgba(190,196,204,0.16)';
    ctx.beginPath();
    for (let c = 0; c + 1 < clusters.length; c += 2) {
      const hub = (cc: number) => { for (let i = 0; i < n; i++) if (cl[i] === cc && A[i] > 0) return i; return -1; };
      const h1 = hub(c), h2 = hub(c + 1);
      if (h1 < 0 || h2 < 0) continue;
      const mx = (X[h1] + X[h2]) / 2;
      ctx.moveTo(X[h1], Y[h1]); ctx.lineTo(mx, Y[h1]); ctx.lineTo(mx, Y[h2]); ctx.lineTo(X[h2], Y[h2]);
    }
    ctx.stroke();
  }
  // dots: crisp, tiny. Batch by colour.
  const dot = Math.max(1, R / 330);
  for (let pc = 0; pc < pal.length; pc++) {
    ctx.fillStyle = pal[pc];
    for (let i = 0; i < n; i++) {
      if (col[i] !== pc || A[i] <= 0.02) continue;
      ctx.globalAlpha = Math.min(1, A[i]);
      const w = dot * size[i];
      ctx.fillRect(X[i] - w / 2, Y[i] - w / 2, w, w);
    }
  }
  // the brightest few nodes get a whisper of halo (only these)
  ctx.globalAlpha = 1;
  for (let i = 0; i < n; i++) {
    if (size[i] < 2.5 || A[i] <= 0.1 || R < 200) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.08 * A[i]})`;
    ctx.beginPath(); ctx.arc(X[i], Y[i], dot * 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

export const SEC = (frame: number) => frame / FPS;
