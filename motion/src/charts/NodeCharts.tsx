// "Machine graphs": charts for the stretch of Part One that sits inside the data centre (P1-012 to P1-017, P1-026, P1-029b).
// Built from the network itself (refs ROS3, ROS6, ROS10, ROS11): a bar is a column of nodes, gridlines are faint orbit arcs,
// signals travel the links. Colour keeps the film's rules and ramps: machine nodes are cool (blue-white), human work is warm
// (EMBER maroon), and the newest, highest values burn at the hot edge (EMBER orange), with a faint heat haze beneath.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from './ChartKit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
type Node = {x: number; y: number; r: number; ph: number; links: number[]};
const COOL = [196, 220, 255], WHITE = [245, 240, 236], HOT = [228, 108, 38], WARM = [140, 42, 31];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// jittered-grid scatter inside a rect, then each node links to its nearest neighbours (a sparse, organic graph)
const scatter = (x0: number, y0: number, x1: number, y1: number, pitch: number, seed: number, k = 2): Node[] => {
  const r = rng(seed), out: Node[] = [];
  for (let y = y0 + pitch / 2; y < y1; y += pitch) for (let x = x0 + pitch / 2; x < x1; x += pitch)
    out.push({x: x + (r() - 0.5) * pitch * 0.9, y: y + (r() - 0.5) * pitch * 0.9, r: 1.2 + r() * r() * 3.2, ph: r(), links: []});
  out.forEach((n, i) => {
    const near = out.map((m, j) => [j, (m.x - n.x) ** 2 + (m.y - n.y) ** 2] as const).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, k);
    n.links = near.filter(([, d]) => d < (pitch * 2.2) ** 2).map(([j]) => j);
  });
  return out;
};

const drawArcs = (ctx: CanvasRenderingContext2D, t: number) => { // gridlines as orbit arcs, slowly turning
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(245,230,222,${0.05 - i * 0.008})`;
    ctx.beginPath(); ctx.ellipse(W / 2, H * 1.25, 700 + i * 260, 380 + i * 150, 0.02 * Math.sin(t * 0.2 + i), Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
};
const haze = (ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, c: number[], a: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};
// draw a node set: colour per node from a function, links first, then signals, then nodes
const drawNodes = (ctx: CanvasRenderingContext2D, ns: Node[], t: number, col: (n: Node) => {c: number[]; a: number; on: boolean; pulse: number}) => {
  const st = ns.map(col);
  ctx.lineWidth = 0.8;
  ns.forEach((n, i) => { if (!st[i].on) return; n.links.forEach((j) => { if (!st[j].on || j < i) return;
    ctx.strokeStyle = rgba(st[i].c, 0.3 * Math.min(st[i].a, st[j].a)); ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(ns[j].x, ns[j].y); ctx.stroke(); }); });
  ns.forEach((n, i) => { if (!st[i].on || !st[i].pulse) return; n.links.forEach((j) => { if (!st[j].on) return;
    const u = (t * 0.55 + n.ph * 7 + j * 0.13) % 1, m = ns[j];
    ctx.fillStyle = rgba(WHITE, 0.75 * st[i].pulse * Math.sin(u * Math.PI)); ctx.beginPath(); ctx.arc(n.x + (m.x - n.x) * u, n.y + (m.y - n.y) * u, 1.3, 0, 7); ctx.fill(); }); });
  ns.forEach((n, i) => { if (!st[i].on) return; const tw = 0.75 + 0.25 * Math.sin(t * 2.1 + n.ph * 40);
    ctx.fillStyle = rgba(st[i].c, st[i].a * tw); ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill(); });
};
const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};
// slow push and drift on the whole plate (nodes and labels together): every shot moves
const Move: React.FC<{s: number; dur: number; children: React.ReactNode}> = ({s, dur, children}) =>
  <AbsoluteFill style={{transform: `scale(${1 + 0.035 * (s / dur)}) translateX(${-14 * (s / dur)}px)`, transformOrigin: '50% 55%'}}>{children}</AbsoluteFill>;

// P1-012 (L9): METR's November 2026 assessment of Anthropic: the models now improve about twice as fast
export const MachineTwiceAsFast: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  const base = 850, u = 250, bw = 250, xa = 600, xb = 1080;
  const A = useMemo(() => scatter(xa, base - u, xa + bw, base, 15, 7), []);
  const B = useMemo(() => scatter(xb, base - 2 * u, xb + bw, base, 15, 11), []);
  const ga = snap((s - 1.0) / 1.2), gb = snap((s - 3.0) / 1.6);
  const canvas = useCanvas((ctx) => {
    drawArcs(ctx, s);
    const ta = base - u * ga, tb = base - 2 * u * gb;
    if (ga > 0) haze(ctx, xa + bw / 2, ta + 30, 200, WARM, 0.18 * ga);
    if (gb > 0) haze(ctx, xb + bw / 2, tb + 30, 300, HOT, 0.16 * gb);
    const col = (top: number, hot: number) => (n: Node) => {
      const on = n.y >= top, d = n.y - top, edge = Math.max(0, 1 - d / 70);
      return {c: mix(mix(COOL, WHITE, 0.3), HOT, edge * hot), a: 0.55 + 0.4 * edge, on, pulse: 1};
    };
    drawNodes(ctx, A, s, col(ta, 0.35)); drawNodes(ctx, B, s, col(tb, 1));
  }, [f]);
  const done = gb > 0.98;
  return <AbsoluteFill style={{background: '#050405'}}><Move s={s} dur={11}>{canvas}
    <Svg>
      <line x1={480} x2={1450} y1={base + 14} y2={base + 14} stroke={K.line} strokeWidth={1.2} />
      <Tag x={xa + bw / 2} y={base + 56} t="before" size={24} c={K.mist} anchor="middle" mono />
      <Tag x={xb + bw / 2} y={base + 56} t="November 2026" size={24} c={K.mist} anchor="middle" mono />
      {done && <g opacity={interpolate(s, [4.8, 5.4], [0, 1], clamp)}>
        <line x1={xb + bw + 40} x2={xb + bw + 40} y1={base - u} y2={base - 2 * u} stroke={K.white} strokeWidth={1.5} />
        <line x1={xb + bw + 30} x2={xb + bw + 50} y1={base - 2 * u} y2={base - 2 * u} stroke={K.white} /><line x1={xb + bw + 30} x2={xb + bw + 50} y1={base - u} y2={base - u} stroke={K.white} />
        <Tag x={xb + bw + 64} y={base - 1.5 * u + 12} t="twice as fast" size={34} />
        <Tag x={xb + bw / 2} y={base - 2 * u - 34} t="mostly because AI helps build them" size={22} anchor="middle" mono c={K.mist} /></g>}
    </Svg></Move>
    <Title t="How fast the models improve" sub="Anthropic's models, assessed by METR, November 2026" />
  </AbsoluteFill>;
};

// P1-013 (L9): share of Anthropic's research work led by Claude: almost none at the start of 2026 -> about a quarter.
// All research starts as human work (warm, dim); the AI-led share turns cool and comes alive from the left.
export const MachineResearchShare: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  const L = 190, R = W - 190, y = 560, h = 210;
  const N = useMemo(() => scatter(L, y - h / 2, R, y + h / 2, 17, 23, 2), []);
  const p = interpolate(s, [1.2, 6.5], [0.5, 25], clamp), xp = (q: number) => L + (q / 100) * (R - L), front = xp(p);
  const canvas = useCanvas((ctx) => {
    drawArcs(ctx, s);
    haze(ctx, front - 40, y, 260, HOT, 0.12);
    drawNodes(ctx, N, s, (n) => {
      const ai = n.x <= front, edge = ai ? Math.max(0, 1 - (front - n.x) / 90) : 0;
      return ai ? {c: mix(mix(COOL, WHITE, 0.25), HOT, edge), a: 0.6 + 0.35 * edge, on: true, pulse: 1}
                : {c: WARM, a: 0.42, on: true, pulse: 0};
    });
  }, [f]);
  return <AbsoluteFill style={{background: '#050405'}}><Move s={s} dur={11}>{canvas}
    <Svg>
      <line x1={front} x2={front} y1={y - h / 2 - 24} y2={y + h / 2 + 24} stroke={K.white} strokeWidth={1.2} />
      <Tag x={front + 18} y={y - h / 2 - 36} t={`${Math.round(p)}% led by AI`} size={40} />
      <Tag x={L} y={y + h / 2 + 60} t="start of 2026 · almost none" size={22} mono c={K.mist} />
      <Tag x={R} y={y + h / 2 + 60} t="the rest: led by people" size={22} c={K.mist} mono anchor="end" />
    </Svg></Move>
    <Title t="Research led by AI, inside Anthropic" sub="share of its research work · as stated by Anthropic" />
  </AbsoluteFill>;
};
