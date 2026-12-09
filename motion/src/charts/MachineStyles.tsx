// Style frames (stills) for the "inside the machine" charts. Same data in each (P1-012: improvement about twice as fast).
// Palette and feel from the network refs: Colorpong Neurones (ROS1/4/7: multi-ink bursts), Spherism (ROS2/3/6/8: orbit
// spheres, lime and blue clusters), and the light streams (DOG1/2/8: blue bodies, red/orange heads).
// a: NEURON BARS. Each bar is a dense multi-ink neuron growth; height = value; colour climbs blue -> violet -> magenta -> orange.
// b: SPHERES. Two Spherism globes, diameter = value, lime/blue clusters inside, orbit rings.
// c: LIGHT STREAMS. Horizontal bundles of light from one origin; length = value; bright heads at the value.
// d: WORLD BEHIND. A plain, crisp chart in white, set over a deep multi-ink network field (the data stays simple).
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from './ChartKit';

const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const INK = {blue: [61, 123, 255], cyan: [57, 213, 255], violet: [122, 77, 255], magenta: [224, 53, 154], orange: [255, 122, 47], lime: [182, 240, 58], pink: [255, 138, 179], white: [245, 240, 236]};
type C3 = number[];
const lerp = (a: C3, b: C3, t: number) => a.map((v, i) => v + (b[i] - v) * t);
const ramp = (stops: C3[], t: number) => { t = Math.min(0.999, Math.max(0, t)) * (stops.length - 1); const i = Math.floor(t); return lerp(stops[i], stops[i + 1], t - i); };
const rgba = (c: C3, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// a branching growth (neuron): from a root, branches split and wander; returns segments with depth
const grow = (r: () => number, x: number, y: number, ang: number, len: number, depth: number, out: {x0: number; y0: number; x1: number; y1: number; d: number}[], max = 7) => {
  if (depth > max || len < 2) return;
  let cx = x, cy = y, a = ang;
  const steps = 3 + Math.floor(r() * 4);
  for (let k = 0; k < steps; k++) { a += (r() - 0.5) * 0.7; const nx = cx + Math.cos(a) * len, ny = cy + Math.sin(a) * len; out.push({x0: cx, y0: cy, x1: nx, y1: ny, d: depth}); cx = nx; cy = ny; }
  const kids = depth < 2 ? 3 : r() < 0.7 ? 2 : 1;
  for (let k = 0; k < kids; k++) grow(r, cx, cy, a + (r() - 0.5) * 1.6, len * (0.72 + r() * 0.15), depth + 1, out, max);
};
const glowDot = (ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, c: C3, a: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, rgba(c, a)); g.addColorStop(0.35, rgba(c, a * 0.35)); g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};

const BASE = 860, U = 250, XA = 600, XB = 1080, BW = 250; // shared layout: before = 1 unit, Nov 2026 = 2 units

const drawA = (ctx: CanvasRenderingContext2D) => {
  const r = rng(5);
  const bar = (x0: number, top: number, seed: number) => {
    const rr = rng(seed); const segs: {x0: number; y0: number; x1: number; y1: number; d: number}[] = [];
    for (let i = 0; i < 70; i++) grow(rr, x0 + rr() * BW, BASE - rr() * (BASE - top), -Math.PI / 2 + (rr() - 0.5) * 2.6, 6 + rr() * 6, 0, segs, 5);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 30, top - 40, BW + 60, BASE - top + 40); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of segs) {
      const h = (BASE - (s.y0 + s.y1) / 2) / (2 * U), edge = Math.max(0, 1 - Math.abs((s.y0 - top)) / 60);
      const c = ramp([INK.blue, INK.violet, INK.magenta, INK.orange], h * (2 * U) / (BASE - top) * 0.85 + edge * 0.15);
      const fade = Math.min(1, Math.max(0, (s.y0 - (top - 30)) / 40));
      ctx.strokeStyle = rgba(c, 0.22 * fade * (1 - s.d * 0.08)); ctx.lineWidth = Math.max(0.5, 1.6 - s.d * 0.22);
      ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke();
      if (s.d >= 4 && rr() < 0.25) glowDot(ctx, s.x1, s.y1, 5, c, 0.5 * fade);
    }
    for (let i = 0; i < 26; i++) glowDot(ctx, x0 + rr() * BW, top + rr() * 18, 8 + rr() * 14, ramp([INK.magenta, INK.orange, INK.white], rr()), 0.5);
    ctx.restore();
  };
  bar(XA, BASE - U, 11); bar(XB, BASE - 2 * U, 17); void r;
};

const drawB = (ctx: CanvasRenderingContext2D) => {
  const sph = (cx: number, cy: number, R: number, seed: number, hot: number) => {
    const r = rng(seed);
    ctx.strokeStyle = 'rgba(245,240,236,0.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(245,240,236,${0.1 - k * 0.025})`; ctx.beginPath(); ctx.ellipse(cx, cy, R * (1.25 + k * 0.22), R * (0.28 + k * 0.08), -0.35 + k * 0.2, 0, 7); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter';
    const clusters = 5 + Math.floor(R / 40);
    for (let c = 0; c < clusters; c++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.75, kx = cx + Math.cos(a) * d, ky = cy + Math.sin(a) * d * 0.9;
      const col = r() < hot ? INK.lime : r() < 0.5 ? INK.cyan : INK.blue, n = 60 + r() * 140;
      const pts: number[][] = [];
      for (let i = 0; i < n; i++) { const t = r() * 6.28, q = Math.pow(r(), 1.8) * R * 0.32; const px = kx + Math.cos(t) * q, py = ky + Math.sin(t) * q; if (Math.hypot(px - cx, py - cy) < R) pts.push([px, py]); }
      pts.forEach((p, i) => { glowDot(ctx, p[0], p[1], 3 + r() * 4, col, 0.55); if (i % 3 === 0 && pts[i + 1]) { ctx.strokeStyle = rgba(col, 0.15); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); } });
    }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, b = r() * 6.28; ctx.strokeStyle = 'rgba(245,240,236,0.06)'; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.quadraticCurveTo(cx, cy, cx + Math.cos(b) * R, cy + Math.sin(b) * R); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
  };
  sph(XA + BW / 2, BASE - U / 2, U / 2, 3, 0.15); sph(XB + BW / 2, BASE - U, U, 9, 0.45);
};

const drawC = (ctx: CanvasRenderingContext2D) => {
  const r = rng(21), ox = 260;
  ctx.globalCompositeOperation = 'lighter';
  const bundle = (cy: number, len: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const spread = (r() - 0.5) * (220 + len * 0.15), end = ox + len * (0.9 + r() * 0.1), ey = cy + spread, c0 = r() < 0.75 ? INK.blue : INK.cyan;
      const g = ctx.createLinearGradient(ox, cy, end, ey); g.addColorStop(0, rgba(c0, 0)); g.addColorStop(0.6, rgba(c0, 0.35)); g.addColorStop(1, rgba(r() < 0.3 ? INK.orange : r() < 0.5 ? INK.magenta : INK.white, 0.85));
      ctx.strokeStyle = g; ctx.lineWidth = 0.6 + r() * 1.4; ctx.beginPath(); ctx.moveTo(ox, cy + spread * 0.05); ctx.bezierCurveTo(ox + len * 0.4, cy + spread * 0.2, ox + len * 0.7, ey, end, ey); ctx.stroke();
      if (r() < 0.5) glowDot(ctx, end, ey, 4 + r() * 10, r() < 0.4 ? INK.orange : INK.white, 0.9);
    }
  };
  bundle(470, 560, 90); bundle(760, 1120, 150);
  // origin: a small dense sphere of nodes (DOG1)
  for (let i = 0; i < 500; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 70; glowDot(ctx, ox - 30 + Math.cos(a) * q * 0.6, 615 + Math.sin(a) * q * 2.4, 3, INK.white, 0.35); }
  ctx.globalCompositeOperation = 'source-over';
};

const drawD = (ctx: CanvasRenderingContext2D) => {
  const r = rng(77); ctx.globalCompositeOperation = 'lighter';
  const inks = [INK.orange, INK.magenta, INK.violet, INK.blue, INK.cyan, INK.pink, INK.lime];
  for (let b = 0; b < 14; b++) {
    const cx = r() * W, cy = r() * H, col = inks[b % inks.length], segs: {x0: number; y0: number; x1: number; y1: number; d: number}[] = [];
    for (let k = 0; k < 6; k++) grow(r, cx, cy, r() * 6.28, 14 + r() * 10, 0, segs, 6);
    for (const s of segs) { ctx.strokeStyle = rgba(col, 0.3 * (1 - s.d * 0.1)); ctx.lineWidth = Math.max(0.4, 1.4 - s.d * 0.18); ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke(); }
    for (let i = 0; i < 60; i++) glowDot(ctx, cx + (r() - 0.5) * 160, cy + (r() - 0.5) * 160, 3 + r() * 7, col, 0.6);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(4,4,6,0.2)'; ctx.fillRect(0, 0, W, H); // push the world back a little so the chart reads
};

export const MachineStyles: React.FC<{v?: 'a' | 'b' | 'c' | 'd'}> = ({v = 'a'}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, W, H); ({a: drawA, b: drawB, c: drawC, d: drawD})[v](ctx); }, [v]);
  const labelsBars = <>
    <line x1={480} x2={1450} y1={BASE + 14} y2={BASE + 14} stroke="rgba(245,240,236,0.35)" strokeWidth={1} />
    <Tag x={XA + BW / 2} y={BASE + 56} t="before" size={24} c={K.mist} anchor="middle" mono />
    <Tag x={XB + BW / 2} y={BASE + 56} t="November 2026" size={24} c={K.mist} anchor="middle" mono />
    <line x1={XB + BW + 60} x2={XB + BW + 60} y1={BASE - U} y2={BASE - 2 * U} stroke={K.white} strokeWidth={1.5} />
    <Tag x={XB + BW + 80} y={BASE - 1.5 * U + 12} t="twice as fast" size={34} /></>;
  return <AbsoluteFill style={{background: '#030305'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      {(v === 'a' || v === 'b') && labelsBars}
      {v === 'c' && <><line x1={260} x2={260} y1={380} y2={850} stroke="rgba(245,240,236,0.35)" />
        <Tag x={260 + 560 + 30} y={478} t="before" size={26} c={K.mist} mono /><Tag x={260 + 1120 + 30} y={768} t="November 2026" size={26} c={K.mist} mono />
        <Tag x={260 + 1120 + 30} y={808} t="twice as fast" size={34} /></>}
      {v === 'd' && <>
        <rect x={XA} y={BASE - U} width={BW} height={U} fill="rgba(245,240,236,0.06)" stroke={K.white} strokeWidth={1.5} />
        <rect x={XB} y={BASE - 2 * U} width={BW} height={2 * U} fill="rgba(255,122,47,0.10)" stroke="#FF7A2F" strokeWidth={2} />
        {labelsBars}</>}
    </Svg>
    <Title t="How fast the models improve" sub={`Anthropic's models, assessed by METR, November 2026 · style ${v.toUpperCase()}`} />
  </AbsoluteFill>;
};
