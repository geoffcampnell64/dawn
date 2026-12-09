// A network shaped as a sphere: between the early Spherism refs (ROS2/3/6/8: a sphere outline, orbit rings, clustered
// nodes) and our minds style (Neural.tsx: the seven stark INKS, flat dots, hairline links in node colour, bold relay paths).
// Clusters sit on and inside the sphere; the whole thing turns slowly. Used as a burst circle (its outline is the circle)
// and available as its own shot.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {INKS} from './Neural';

const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
type Net = {p: [number, number, number][]; col: number[]; links: [number, number][]; relay: number[][]};

export const buildNet = (seed: number): Net => {
  const r = rng(seed), nc = 26, p: [number, number, number][] = [], col: number[] = [], cl: number[] = [];
  const centres = Array.from({length: nc}, (_, c) => {   // cluster centres: mostly on the shell, a few inside
    const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = c < 20 ? 0.9 + r() * 0.08 : 0.35 + r() * 0.4;
    return [s * Math.cos(th) * rad, u * rad, s * Math.sin(th) * rad] as [number, number, number];
  });
  const dom = centres.map(() => Math.floor(r() * INKS.length));
  for (let c = 0; c < nc; c++) {
    const n = 60 + Math.floor(r() * 110), sp = 0.05 + r() * 0.08;
    for (let i = 0; i < n; i++) {
      const q: [number, number, number] = [centres[c][0] + gauss(r) * sp, centres[c][1] + gauss(r) * sp, centres[c][2] + gauss(r) * sp];
      const L = Math.hypot(...q); if (L > 1) q.forEach((_, k) => (q[k] /= L));        // nothing leaves the sphere
      p.push(q); cl.push(c); col.push(r() < 0.6 ? dom[c] : Math.floor(r() * INKS.length));
    }
  }
  for (let i = 0; i < 900; i++) {                                                       // a sparse pale shell (Spherism)
    const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.push([s * Math.cos(th), u, s * Math.sin(th)]); cl.push(-1); col.push(0);
  }
  const links: [number, number][] = [];
  for (let i = 0; i < p.length; i++) {                                                  // 2 nearest in the same cluster
    if (cl[i] < 0) continue; let best: [number, number][] = [];
    for (let j = Math.max(0, i - 120); j < Math.min(p.length, i + 120); j++) {
      if (j === i || cl[j] !== cl[i]) continue; const d = (p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2 + (p[i][2] - p[j][2]) ** 2;
      best.push([d, j]);
    }
    best.sort((a, b) => a[0] - b[0]); best.slice(0, 2).forEach(([, j]) => links.push([i, j]));
  }
  // relay paths hop between cluster centres (the minds' bold paths), as great-circle-ish chains of first nodes
  const first = centres.map((_, c) => cl.indexOf(c));
  const relay = [0, 1, 2].map((k) => {                                                 // walk to the nearest unvisited cluster
    let c = (k * 7) % 20; const seen = new Set([c]), path = [first[c]];
    for (let h = 0; h < 4; h++) {
      let best = -1, bd = 9;
      centres.forEach((q, j) => { if (seen.has(j)) return; const d = Math.hypot(q[0] - centres[c][0], q[1] - centres[c][1], q[2] - centres[c][2]); if (d < bd) { bd = d; best = j; } });
      seen.add(best); c = best; path.push(first[c]);
    }
    return path;
  });
  return {p, col, links, relay};
};

// draw one network sphere centred at (cx, cy), radius R, turned by angle a (radians); alpha fades it; small ones skip detail
export const drawNet = (ctx: CanvasRenderingContext2D, net: Net, cx: number, cy: number, R: number, a: number, alpha = 1, rings = true, tSec = 0) => {
  const tilt = 0.35, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
  const proj = net.p.map(([x, y, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    const k = 1 / (1 + 0.25 * z2); return [cx + x1 * R * k, cy - y1 * R * k, z2]; });
  ctx.lineWidth = 1; ctx.strokeStyle = `rgba(244,244,240,${0.18 * alpha})`; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  if (rings) for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(244,244,240,${(0.1 - k * 0.025) * alpha})`; ctx.beginPath(); ctx.ellipse(cx, cy, R * (1.18 + k * 0.16), R * (0.22 + k * 0.07), -0.35 + k * 0.25 + tSec * 0.02, 0, 7); ctx.stroke(); }
  const depth = (z: number) => 0.35 + 0.65 * (1 - (z + 1) / 2);
  const small = R < 70;
  if (!small) { ctx.lineWidth = 0.6;
    for (const [i, j] of net.links) { const A = proj[i], B = proj[j]; ctx.globalAlpha = 0.35 * depth(A[2]) * alpha; ctx.strokeStyle = INKS[net.col[i]];
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); } }
  const dotK = Math.min(1, Math.max(0.45, R / 380));
  net.p.forEach((_, i) => { if (small && i % 3) return; const P = proj[i]; ctx.globalAlpha = depth(P[2]) * alpha; ctx.fillStyle = INKS[net.col[i]];
    ctx.beginPath(); ctx.arc(P[0], P[1], (net.col[i] === 0 ? 0.8 : 1.2 + (i % 5) * 0.25) * dotK, 0, 7); ctx.fill(); });
  ctx.globalAlpha = alpha; ctx.lineWidth = Math.max(1.2, 2.5 * dotK);
  net.relay.forEach((path, k) => { ctx.strokeStyle = INKS[(k * 2 + 1) % INKS.length]; ctx.beginPath();
    path.forEach((i, h) => (h ? ctx.lineTo(proj[i][0], proj[i][1]) : ctx.moveTo(proj[i][0], proj[i][1]))); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle as string; const q = 3.5 * dotK; path.forEach((i) => ctx.fillRect(proj[i][0] - q, proj[i][1] - q, 2 * q, 2 * q)); });
  ctx.globalAlpha = 1;
};

export const NetSphere: React.FC<{diameter?: number; seed?: number; spin?: number}> = ({diameter = 760, seed = 7, spin = 0.12}) => {
  const f = useCurrentFrame(), s = f / FPS;
  const net = useMemo(() => buildNet(seed), [seed]);
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    drawNet(ctx, net, W / 2, H / 2, diameter / 2, s * spin * 2 * Math.PI, 1, true, s);
  }, [f, diameter]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}><canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
