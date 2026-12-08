// P1-003 · L1 "doing more of its physical work" (cold open)
// Track CODE-ABSTRACT · Look C (refs ROS3, ROS6, ROS10, DOG1) · neural constellation forming out of darkness
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, H, W} from '../lib/theme';

// deterministic RNG so every render is identical
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());

type Node = {x: number; y: number; z: number; born: number; size: number; hot: boolean};
type Edge = {a: number; b: number; born: number; phase: number; speed: number};

const N = 1500;
const K = 3; // neighbours per node

const build = () => {
  const r = rng(20261207);
  // clusters on and inside a sphere, like the Spherism refs
  const centers = Array.from({length: 9}, () => {
    const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = 0.35 + r() * 0.55;
    const s = Math.sqrt(1 - u * u);
    return {x: s * Math.cos(th) * rad, y: u * rad, z: s * Math.sin(th) * rad, spread: 0.07 + r() * 0.12};
  });
  const nodes: Node[] = [];
  for (let i = 0; i < N; i++) {
    let x, y, z;
    if (r() < 0.78) {
      const c = centers[Math.floor(r() * centers.length)];
      x = c.x + gauss(r) * c.spread; y = c.y + gauss(r) * c.spread; z = c.z + gauss(r) * c.spread;
    } else {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = 0.98 + r() * 0.04;
      x = s * Math.cos(th) * rad; y = u * rad; z = s * Math.sin(th) * rad; // shell
    }
    const d = Math.hypot(x, y, z);
    // birth spreads outward from the core, with jitter
    const born = 0.4 + d * 5.2 + r() * 2.2;
    nodes.push({x, y, z, born, size: 0.6 + Math.pow(r(), 6) * 3.2, hot: r() < 0.035});
  }
  const edges: Edge[] = [];
  for (let i = 0; i < N; i++) {
    const near: [number, number][] = [];
    for (let j = 0; j < N; j++) {
      if (i === j) continue;
      const a = nodes[i], b = nodes[j];
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
      if (near.length < K) { near.push([d, j]); near.sort((p, q) => p[0] - q[0]); }
      else if (d < near[K - 1][0]) { near[K - 1] = [d, j]; near.sort((p, q) => p[0] - q[0]); }
    }
    for (const [, j] of near) if (j > i || r() < 0.5)
      edges.push({a: i, b: j, born: Math.max(nodes[i].born, nodes[j].born) + 0.3 + r() * 0.8, phase: r(), speed: 0.25 + r() * 0.6});
  }
  // a few long-range "streams" between clusters
  for (let k = 0; k < 70; k++) {
    const a = Math.floor(r() * N), b = Math.floor(r() * N);
    edges.push({a, b, born: 4 + r() * 5, phase: r(), speed: 0.12 + r() * 0.2});
  }
  return {nodes, edges};
};

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export const Constellation: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const {nodes, edges} = useMemo(build, []);

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);

    // slow orbit + push-in
    const yaw = 0.35 + s * 0.045, pitch = -0.22 + s * 0.006;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const camDist = 3.1 - s * 0.03;
    const scale = H * 1.05;
    const proj = nodes.map((n) => {
      const x1 = n.x * cy - n.z * sy, z1 = n.x * sy + n.z * cy;
      const y2 = n.y * cp - z1 * sp, z2 = n.y * sp + z1 * cp;
      const k = scale / (camDist + z2);
      return {px: W * 0.5 + x1 * k, py: H * 0.52 + y2 * k, depth: z2, k};
    });
    const depthFade = (z: number) => 0.35 + 0.65 * smooth((1.2 - z) / 2.4);

    // faint orbit ring (ROS refs)
    ctx.globalCompositeOperation = 'lighter';
    const ringO = 0.10 * smooth((s - 1.5) / 4);
    if (ringO > 0) {
      ctx.strokeStyle = `rgba(175,183,194,${ringO})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.52, scale / camDist * 1.12, scale / camDist * 1.12 * 0.98, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // edges
    for (const e of edges) {
      const t = smooth((s - e.born) / 1.4);
      if (t <= 0) continue;
      const a = proj[e.a], b = proj[e.b];
      const f = depthFade((a.depth + b.depth) / 2);
      ctx.strokeStyle = `rgba(63,167,201,${0.22 * t * f})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(a.px + (b.px - a.px) * t, a.py + (b.py - a.py) * t);
      ctx.stroke();
      // a pulse of light travelling the edge
      if (t >= 1) {
        const p = (e.phase + s * e.speed) % 1;
        const x = a.px + (b.px - a.px) * p, y = a.py + (b.py - a.py) * p;
        ctx.fillStyle = `rgba(143,227,255,${0.55 * f})`;
        ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // nodes (glow + core)
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i], q = proj[i];
      const t = smooth((s - n.born) / 1.1);
      if (t <= 0) continue;
      const flick = 0.85 + 0.15 * Math.sin(s * 2.1 + i * 1.7);
      const f = depthFade(q.depth) * t * flick;
      const r = n.size * (q.k / scale) * 3.2;
      const glow = n.hot ? '143,227,255' : '63,167,201';
      const g = ctx.createRadialGradient(q.px, q.py, 0, q.px, q.py, r * 6);
      g.addColorStop(0, `rgba(${glow},${0.35 * f})`);
      g.addColorStop(1, `rgba(${glow},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(q.px, q.py, r * 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = n.hot ? `rgba(242,242,238,${f})` : `rgba(175,183,194,${0.85 * f})`;
      ctx.beginPath(); ctx.arc(q.px, q.py, Math.max(0.8, r), 0, Math.PI * 2); ctx.fill();
    }

    // vignette back to black
    ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    v.addColorStop(0, 'rgba(11,13,18,0)');
    v.addColorStop(1, 'rgba(11,13,18,0.85)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    // fade up from darkness
    const up = smooth(s / 1.5);
    if (up < 1) { ctx.fillStyle = `rgba(11,13,18,${1 - up})`; ctx.fillRect(0, 0, W, H); }
  }, [frame, nodes, edges]);

  return (
    <AbsoluteFill style={{backgroundColor: C.ink}}>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
