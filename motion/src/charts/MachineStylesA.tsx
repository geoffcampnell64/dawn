// Style A variants (stills), colours sampled from the ROS contact sheet (refs/sheets/ROS_1.jpg), brightened only for cores.
// Neurones (ROS1/4/5/7): steel blue, indigo, purple, copper, teal inks on black, white cores, very fine radiating dendrites.
// Spherism (ROS2/3/6/8/10/11): grey-white node webs, accents of lime, gold, steel blue; ROS9 dusty pink.
// a1 NEURONES: each bar is a stack of single-ink neuron bursts (one ink per burst, as in ROS1/ROS7).
// a2 SPHERISM: each bar is a grey-white node web with lime / gold / steel-blue clusters; orbit arcs behind.
// a3 NEURONES BY HEIGHT: inks climb with the value: teal and steel blue at the base, indigo and purple, copper at the crest.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from './ChartKit';
import {INKS} from '../abstract/Neural';

const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
type C3 = number[];
const hex = (h: string): C3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// sampled (line tone) and core (same hue, lifted) per ink
const INK: Record<string, {line: C3; core: C3}> = {
  steel: {line: hex('#3B4F81'), core: hex('#8FA8E8')}, indigo: {line: hex('#554787'), core: hex('#A99AE6')},
  purple: {line: hex('#774189'), core: hex('#C895DD')}, copper: {line: hex('#835A44'), core: hex('#E3B08E')},
  teal: {line: hex('#47687A'), core: hex('#9CC9DC')}, lime: {line: hex('#7A9546'), core: hex('#C8E58A')},
  gold: {line: hex('#B39A2A'), core: hex('#EBD27A')}, grey: {line: hex('#7A7F81'), core: hex('#E4E7E8')}, pink: {line: hex('#85615F'), core: hex('#E7B9B4')},
};
const rgba = (c: C3, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, c: C3, a: number) => { ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); };
const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, c: C3, a: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
};

const BASE = 860, U = 250, XA = 600, XB = 1080, BW = 250;

// a neuron burst (ROS1): a dense white-ish core, many fine branches radiating, splitting, ending in tiny nodes
const burst = (ctx: CanvasRenderingContext2D, r: () => number, cx: number, cy: number, R: number, ink: {line: C3; core: C3}) => {
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, cx, cy, R * 0.22, ink.core, 0.12);
  const mid = ink.line.map((v, i) => v + (ink.core[i] - v) * 0.55);
  const arms = 40 + Math.floor(r() * 30);
  for (let k = 0; k < arms; k++) {
    let x = cx, y = cy, a = r() * 6.28; const L = R * (0.4 + r() * 0.6), steps = 14;
    const stack: [number, number, number, number][] = [];
    for (let i = 0; i < steps; i++) {
      a += (r() - 0.5) * 0.45; const st = L / steps, nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st, t = i / steps;
      ctx.strokeStyle = rgba(t < 0.15 ? ink.core : mid, 0.7 * (1 - t * 0.5)); ctx.lineWidth = Math.max(0.35, 1.1 * (1 - t));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke(); x = nx; y = ny;
      if (r() < 0.35) stack.push([x, y, a + (r() < 0.5 ? 0.6 : -0.6), L * (1 - t) * 0.5]);
    }
    dot(ctx, x, y, 0.9 + r() * 1.4, ink.core, 0.9);
    for (const [bx, by, ba, bl] of stack) { let px = bx, py = by, pa = ba; for (let j = 0; j < 6; j++) { pa += (r() - 0.5) * 0.5; const nx = px + Math.cos(pa) * bl / 6, ny = py + Math.sin(pa) * bl / 6; ctx.strokeStyle = rgba(mid, 0.5); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny; } dot(ctx, px, py, 0.8, ink.core, 0.8); }
  }
  for (let i = 0; i < 10; i++) { const q = Math.pow(r(), 2) * R * 0.12, t = r() * 6.28; dot(ctx, cx + Math.cos(t) * q, cy + Math.sin(t) * q, 0.8 + r() * 1.5, hex('#F4F2F0'), 0.8); }
  ctx.globalCompositeOperation = 'source-over';
};
const clipBar = (ctx: CanvasRenderingContext2D, x0: number, top: number, fn: () => void) => {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, BW, BASE - top); ctx.clip(); fn(); ctx.restore();
};

const neuronBar = (ctx: CanvasRenderingContext2D, x0: number, units: number, seed: number, inkAt: (h: number, r: () => number) => {line: C3; core: C3}) => {
  const r = rng(seed), top = BASE - units * U;
  clipBar(ctx, x0, top, () => {
    const n = Math.round(units * 16);
    for (let i = 0; i < n; i++) { const cy = i < 4 * units ? top + 10 + r() * 40 : BASE - 20 - r() * (BASE - top - 30), h = (BASE - cy) / (2 * U); burst(ctx, r, x0 + 20 + r() * (BW - 40), cy, 90 + r() * 80, inkAt(h, r)); }
  });
};

const drawA1 = (ctx: CanvasRenderingContext2D) => {
  const inks = [INK.steel, INK.indigo, INK.purple, INK.copper, INK.teal];
  neuronBar(ctx, XA, 1, 3, (_h, r) => inks[Math.floor(r() * inks.length)]);
  neuronBar(ctx, XB, 2, 8, (_h, r) => inks[Math.floor(r() * inks.length)]);
};
const drawA3 = (ctx: CanvasRenderingContext2D) => {
  const byH = (h: number, r: () => number) => { const j = h + (r() - 0.5) * 0.18; return j < 0.22 ? INK.teal : j < 0.42 ? INK.steel : j < 0.62 ? INK.indigo : j < 0.82 ? INK.purple : INK.copper; };
  neuronBar(ctx, XA, 1, 3, (h, r) => byH(h * 2 * 0.5, r));            // the smaller bar only reaches the lower inks
  neuronBar(ctx, XB, 2, 8, byH);
};
const drawA2 = (ctx: CanvasRenderingContext2D) => {
  // orbit arcs behind (Spherism)
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) { ctx.strokeStyle = `rgba(228,231,232,${0.07 - k * 0.012})`; ctx.beginPath(); ctx.ellipse(W / 2 + 60, BASE - U, 520 + k * 140, 330 + k * 70, -0.18 + k * 0.1, 0, 7); ctx.stroke(); }
  const web = (x0: number, units: number, seed: number, accents: number) => {
    const r = rng(seed), top = BASE - units * U, pts: {x: number; y: number; c: {line: C3; core: C3}}[] = [];
    const nC = Math.round(4 * units), cl = [...Array(nC)].map(() => ({x: x0 + 20 + r() * (BW - 40), y: top + 20 + r() * (BASE - top - 40), c: [INK.lime, INK.gold, INK.steel, INK.lime][Math.floor(r() * 4)]}));
    for (let i = 0; i < 1500 * units; i++) {
      const useC = r() < accents, c = cl[Math.floor(r() * cl.length)];
      const x = useC ? c.x + (r() - 0.5) * 70 * Math.pow(r(), 0.7) : x0 + r() * BW, y = useC ? c.y + (r() - 0.5) * 70 * Math.pow(r(), 0.7) : top + r() * (BASE - top);
      if (x < x0 || x > x0 + BW || y < top || y > BASE) continue; pts.push({x, y, c: useC ? c.c : INK.grey});
    }
    ctx.globalCompositeOperation = 'lighter';
    pts.forEach((p, i) => { const q = pts[(i * 7 + 3) % pts.length]; if (Math.hypot(q.x - p.x, q.y - p.y) < 45) { ctx.strokeStyle = rgba(INK.grey.core, 0.18); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } });
    for (let i = 0; i < 26 * units; i++) { const a = pts[Math.floor(r() * pts.length)], b = pts[Math.floor(r() * pts.length)]; ctx.strokeStyle = rgba(INK.grey.line, 0.12); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2 + 40, (a.y + b.y) / 2, b.x, b.y); ctx.stroke(); }
    pts.forEach((p) => { const big = r() < 0.04; if (p.c !== INK.grey && big) glow(ctx, p.x, p.y, 12, p.c.core, 0.45); dot(ctx, p.x, p.y, big ? 2.8 : 0.7 + r() * 1.5, p.c.core, p.c === INK.grey ? 0.7 : 0.95); });
    ctx.globalCompositeOperation = 'source-over';
  };
  web(XA, 1, 5, 0.35); web(XB, 2, 12, 0.5);
};


// a2b: A2's structure (Spherism web + orbit arcs) with the minds' stark flat inks (INKS from the MINDS render): each cluster
// mixes inks around a dominant one, hairline links in node colour, no glow; a bold relay path hops between clusters.
const drawA2b = (ctx: CanvasRenderingContext2D) => {
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) { ctx.strokeStyle = `rgba(228,231,232,${0.08 - k * 0.014})`; ctx.beginPath(); ctx.ellipse(W / 2 + 60, BASE - U, 520 + k * 140, 330 + k * 70, -0.18 + k * 0.1, 0, 7); ctx.stroke(); }
  const web = (x0: number, units: number, seed: number) => {
    const r = rng(seed), top = BASE - units * U, inside = (x: number, y: number) => x >= x0 && x <= x0 + BW && y >= top && y <= BASE;
    const nC = Math.round(8 * units), centres: {x: number; y: number}[] = [];
    // sparse pale base web filling the bar
    const base: number[][] = []; for (let i = 0; i < 260 * units; i++) base.push([x0 + r() * BW, top + r() * (BASE - top)]);
    ctx.strokeStyle = 'rgba(244,244,240,0.10)'; ctx.lineWidth = 0.5;
    base.forEach((p, i) => { const q = base[(i * 13 + 5) % base.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 50) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } });
    base.forEach((p) => dot(ctx, p[0], p[1], 0.8, hex('#F4F4F0'), 0.55));
    for (let c = 0; c < nC; c++) {
      const cx = x0 + 20 + ((c % 3) + r()) * (BW - 40) / 3, cy = top + 25 + ((Math.floor(c / 3) + r()) / Math.ceil(nC / 3)) * (BASE - top - 50); centres.push({x: cx, y: cy});
      const dom = Math.floor(r() * INKS.length), pts: {x: number; y: number; col: string}[] = [], R = 34 + r() * 30;
      for (let i = 0; i < 90 + r() * 90; i++) {
        const a = r() * 6.28, d = Math.pow(r(), 0.8) * R, x = cx + Math.cos(a) * d * 1.2, y = cy + Math.sin(a) * d;
        if (!inside(x, y)) continue; pts.push({x, y, col: INKS[r() < 0.55 ? dom : Math.floor(r() * INKS.length)]});
      }
      ctx.lineWidth = 0.6;
      pts.forEach((p) => { const near = pts.map((q) => [q, (q.x - p.x) ** 2 + (q.y - p.y) ** 2] as const).sort((a, b) => a[1] - b[1]).slice(1, 3);
        for (const [q] of near) { ctx.strokeStyle = p.col; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } });
      ctx.globalAlpha = 1;
      pts.forEach((p) => { ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 0.9 + r() * 1.8, 0, 7); ctx.fill(); });
    }
    // hairline links between clusters, and one bold relay path hopping cluster to cluster
    ctx.lineWidth = 0.6; ctx.globalAlpha = 0.35;
    centres.forEach((a, i) => { const b = centres[(i + 2) % centres.length]; ctx.strokeStyle = INKS[i % INKS.length]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    ctx.globalAlpha = 1; ctx.lineWidth = 2.5; ctx.strokeStyle = INKS[seed % INKS.length]; ctx.beginPath();
    centres.slice(0, Math.min(4, centres.length)).sort((a, b) => b.y - a.y).forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y))); ctx.stroke();
    centres.slice(0, 4).forEach((c) => { ctx.fillStyle = ctx.strokeStyle as string; ctx.fillRect(c.x - 4, c.y - 4, 8, 8); });
  };
  web(XA, 1, 5); web(XB, 2, 12);
};

export const MachineStylesA: React.FC<{v?: 'a1' | 'a2' | 'a2b' | 'a3'}> = ({v = 'a1'}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ({a1: drawA1, a2: drawA2, a2b: drawA2b, a3: drawA3})[v](ctx); }, [v]);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <line x1={480} x2={1450} y1={BASE + 14} y2={BASE + 14} stroke="rgba(228,231,232,0.35)" strokeWidth={1} />
      <Tag x={XA + BW / 2} y={BASE + 56} t="before" size={24} c="#9FA5A8" anchor="middle" mono />
      <Tag x={XB + BW / 2} y={BASE + 56} t="November 2026" size={24} c="#9FA5A8" anchor="middle" mono />
      <line x1={XB + BW + 60} x2={XB + BW + 60} y1={BASE - U} y2={BASE - 2 * U} stroke={K.white} strokeWidth={1.5} />
      <Tag x={XB + BW + 80} y={BASE - 1.5 * U + 12} t="twice as fast" size={34} />
    </Svg>
    <Title t="How fast the models improve" sub={`Anthropic's models, assessed by METR, November 2026 · style ${v.toUpperCase()}`} />
  </AbsoluteFill>;
};
