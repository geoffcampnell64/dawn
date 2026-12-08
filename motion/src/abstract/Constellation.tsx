// P1-003 · L1 "doing more of its physical work" (cold open)
// Track CODE-ABSTRACT · Look C (refs ROS1, ROS4, ROS7 "Neurones", ROS9, DOG1, DOG8)
// v02: an alien intelligence growing out of darkness. Dendritic tendrils branch out from a few seeds,
// the whole structure writhes and twists, cross-links rewire themselves, colour waves pass through it.
// Palette stays on the cool side of the colour axis (cyan -> blue -> violet -> magenta), with rare gold sparks.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, H, W} from '../lib/theme';

// ---- deterministic RNG --------------------------------------------------------
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
type V3 = [number, number, number];
const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const randUnit = (r: () => number): V3 => { const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); return [s * Math.cos(th), u, s * Math.sin(th)]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// lineage hues (deg): cyan, electric blue, violet, magenta, teal-green, deep blue
const HUES = [192, 222, 262, 300, 168, 238];

type Node = {base: V3; parent: number; born: number; gen: number; lin: number; tip: boolean; spark: boolean};
type Link = {a: number; b: number; on: number; off: number; speed: number; phase: number};

const MAX = 3600;
const DURATION = 11;

export const build = () => {
  const r = rng(20261208);
  const nodes: Node[] = [];
  const dirs: V3[] = [];
  const spins: V3[] = [];
  // seeds: loose, off-centre, not on any sphere
  const seeds = 6;
  for (let i = 0; i < seeds; i++) {
    const p = randUnit(r).map((c) => c * (0.08 + r() * 0.18)) as V3;
    nodes.push({base: p, parent: -1, born: 0, gen: 0, lin: i, tip: false, spark: false});
    dirs.push(norm(p));
    spins.push(randUnit(r));
  }
  // grow breadth-first: tendrils persist in direction, curl around a per-lineage axis, and branch
  for (let i = 0; i < nodes.length && nodes.length < MAX; i++) {
    const n = nodes[i];
    const d = dirs[i];
    const dist = Math.hypot(...n.base);
    const branchP = n.gen < 3 ? 0.55 : 0.022 * Math.exp(-dist * 0.6);
    const contP = dist > 1.45 ? 0.5 : 0.996;
    const kids = (r() < contP ? 1 : 0) + (r() < branchP ? 1 : 0) + (n.gen < 2 && r() < 0.5 ? 1 : 0);
    for (let k = 0; k < kids && nodes.length < MAX; k++) {
      const spin = spins[n.lin];
      const curl = cross(d, spin);
      const jitter = randUnit(r);
      const bend = k === 0 ? 0.28 : 0.85; // branches peel away harder
      const nd = norm([
        d[0] + curl[0] * 0.18 + jitter[0] * bend,
        d[1] + curl[1] * 0.18 + jitter[1] * bend,
        d[2] + curl[2] * 0.18 + jitter[2] * bend,
      ]);
      const len = 0.022 + r() * 0.03;
      const p: V3 = [n.base[0] + nd[0] * len, n.base[1] + nd[1] * len * 0.85, n.base[2] + nd[2] * len];
      nodes.push({base: p, parent: i, born: n.born + 1, gen: n.gen + 1, lin: n.lin, tip: false, spark: r() < 0.012});
      dirs.push(nd);
    }
  }
  // tips = nodes with no children
  const hasKid = new Uint8Array(nodes.length);
  for (const n of nodes) if (n.parent >= 0) hasKid[n.parent] = 1;
  nodes.forEach((n, i) => (n.tip = !hasKid[i]));
  // birth times: rank order (parents always before children), growth that keeps accelerating
  const N = nodes.length;
  nodes.forEach((n, i) => (n.born = 0.6 + 8.6 * Math.pow(i / N, 0.75)));

  // cross-links that switch on and off (the system rewiring itself)
  const links: Link[] = [];
  for (let k = 0; k < 900; k++) {
    const a = Math.floor(r() * N);
    let best = -1, bd = 1e9;
    for (let c = 0; c < 50; c++) {
      const b = Math.floor(r() * N);
      if (b === a || nodes[b].lin === nodes[a].lin && r() < 0.7) continue;
      const pa = nodes[a].base, pb = nodes[b].base;
      const d = (pa[0] - pb[0]) ** 2 + (pa[1] - pb[1]) ** 2 + (pa[2] - pb[2]) ** 2;
      if (d < bd && d > 0.01) { bd = d; best = b; }
    }
    if (best < 0) continue;
    const on = Math.max(nodes[a].born, nodes[best].born) + r() * 3;
    links.push({a, b: best, on, off: on + 1.2 + r() * 3.5, speed: 0.4 + r() * 0.9, phase: r()});
  }
  return {nodes, links};
};

const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const hsla = (h: number, s: number, l: number, a: number) => `hsla(${h.toFixed(1)},${s}%,${l.toFixed(1)}%,${a.toFixed(3)})`;

export const Constellation: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const {nodes, links} = useMemo(build, []);

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    const N = nodes.length;

    // background: near-black with faint coloured nebula for depth
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, H);
    const neb = (x: number, y: number, rad: number, col: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const grow = sm(s / 7);
    neb(W * (0.42 + 0.03 * Math.sin(s * 0.3)), H * 0.45, H * 0.9, `rgba(40,30,110,${0.35 * grow})`);
    neb(W * (0.62 - 0.03 * Math.sin(s * 0.25)), H * 0.58, H * 0.7, `rgba(15,90,120,${0.3 * grow})`);
    neb(W * 0.3, H * 0.7, H * 0.5, `rgba(110,20,110,${0.18 * grow})`);

    // ---- live positions: grow-in from parent, then writhe in a flow field and twist ----
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const [bx, by, bz] = n.base;
      const rad = Math.hypot(bx, by, bz);
      // twist: outer parts rotate more, direction slowly reverses -> the shape keeps re-forming
      const tw = 0.55 * rad * Math.sin(s * 0.33 + rad * 2.2);
      const ct = Math.cos(tw), st = Math.sin(tw);
      let x = bx * ct - bz * st, z = bx * st + bz * ct, y = by;
      // organic flow field
      const A = 0.09 * rad + 0.01;
      x += A * Math.sin(y * 3.1 + s * 0.9 + n.lin);
      y += A * Math.sin(z * 2.7 + s * 0.7) * 1.2;
      z += A * Math.sin(x * 2.9 + s * 0.8 + 1.3);
      // breathing
      const br = 1 + 0.06 * Math.sin(s * 0.8 + n.lin * 1.7);
      x *= br; y *= br; z *= br;
      // grow out of the parent
      const g = sm((s - n.born) / 0.45);
      if (n.parent >= 0 && g < 1) {
        const p = n.parent * 3;
        x = pos[p] + (x - pos[p]) * g; y = pos[p + 1] + (y - pos[p + 1]) * g; z = pos[p + 2] + (z - pos[p + 2]) * g;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }

    // ---- camera: slow orbit, push-in, gentle drift ----
    const yaw = 0.4 + s * 0.07, pitch = -0.25 + 0.08 * Math.sin(s * 0.2);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const camDist = 3.4 - s * 0.09;
    const scale = H * 1.25;
    const ox = W * (0.5 + 0.02 * Math.sin(s * 0.15)), oy = H * 0.5;
    const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), pk = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const k = scale / (camDist + z2);
      px[i] = ox + x1 * k; py[i] = oy + y2 * k; pz[i] = z2; pk[i] = k / scale;
    }
    const depthF = (z: number) => 0.3 + 0.7 * sm((1.6 - z) / 3.2);

    // colour: lineage hue drifting over time and along generations; a few waves of light run outward
    const hueOf = (i: number) => {
      const n = nodes[i];
      return HUES[n.lin] + 38 * Math.sin(s * 0.42 + n.lin * 1.9 + n.gen * 0.045) + n.gen * 0.35;
    };
    const maxGen = 95;
    const wave = (gen: number) => {
      let w = 0;
      for (let k = 0; k < 3; k++) {
        const front = ((s * 22 + k * 47) % (maxGen + 30)) - 15;
        w += Math.exp(-((gen - front) ** 2) / 30);
      }
      return w;
    };

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // ---- tendrils (tree edges) ----
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      if (n.parent < 0 || s < n.born) continue;
      const p = n.parent;
      const f = depthF((pz[i] + pz[p]) / 2);
      const w = wave(n.gen);
      const h = hueOf(i);
      const width = (0.7 + 3.2 * Math.exp(-n.gen / 18)) * pk[i] * 3.3;
      ctx.strokeStyle = hsla(h, 90, 52 + 22 * w, (0.38 + 0.5 * w) * f);
      ctx.lineWidth = width * (1 + 0.6 * w);
      ctx.beginPath(); ctx.moveTo(px[p], py[p]); ctx.lineTo(px[i], py[i]); ctx.stroke();
    }

    // ---- rewiring cross-links with travelling sparks ----
    for (const L of links) {
      const life = sm((s - L.on) / 0.6) * (1 - sm((s - L.off) / 0.8));
      if (life <= 0.001) continue;
      const a = L.a, b = L.b;
      const f = depthF((pz[a] + pz[b]) / 2);
      const h = (hueOf(a) + hueOf(b)) / 2;
      const grow = sm((s - L.on) / 0.6);
      const ex = px[a] + (px[b] - px[a]) * grow, ey = py[a] + (py[b] - py[a]) * grow;
      // slight curve through a midpoint pushed sideways: more organic than a straight wire
      const mx = (px[a] + ex) / 2 + (ey - py[a]) * 0.12, my = (py[a] + ey) / 2 - (ex - px[a]) * 0.12;
      ctx.strokeStyle = hsla(h + 20, 85, 65, 0.16 * life * f);
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(px[a], py[a]); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
      const q = (L.phase + s * L.speed) % 1;
      const qx = (1 - q) * (1 - q) * px[a] + 2 * (1 - q) * q * mx + q * q * ex;
      const qy = (1 - q) * (1 - q) * py[a] + 2 * (1 - q) * q * my + q * q * ey;
      ctx.fillStyle = hsla(h + 20, 100, 80, 0.7 * life * f);
      ctx.beginPath(); ctx.arc(qx, qy, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // ---- nodes: growing tips flare, branch points and sparks glow ----
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const age = s - n.born;
      if (age < 0) continue;
      const f = depthF(pz[i]);
      const h = hueOf(i);
      const fresh = Math.exp(-age / 0.5); // the growing front is bright
      const w = wave(n.gen);
      const rad = pk[i] * 3.3;
      const glowR = (n.tip ? 7 : 3.2) * rad * (1 + 2.2 * fresh + w);
      const alpha = (n.tip ? 0.5 : 0.18) * f + 0.6 * fresh * f;
      if (alpha > 0.02 && (n.tip || fresh > 0.05 || w > 0.3 || n.spark)) {
        const col = n.spark ? '232,166,74' : null; // rare gold sparks
        const g = ctx.createRadialGradient(px[i], py[i], 0, px[i], py[i], glowR * (n.spark ? 2.2 : 1));
        g.addColorStop(0, col ? `rgba(${col},${0.7 * f})` : hsla(h, 95, 68, alpha));
        g.addColorStop(1, col ? `rgba(${col},0)` : hsla(h, 95, 50, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px[i], py[i], glowR * (n.spark ? 2.2 : 1), 0, Math.PI * 2); ctx.fill();
      }
      if (n.tip || fresh > 0.2) {
        ctx.fillStyle = hsla(h, 60, 92, Math.min(1, (0.55 + fresh) * f));
        ctx.beginPath(); ctx.arc(px[i], py[i], Math.max(0.9, rad * (n.tip ? 1.5 : 1)), 0, Math.PI * 2); ctx.fill();
      }
    }

    // seeds: hot cores
    for (let i = 0; i < 6; i++) {
      const r = 60 * pk[i] * 3.3 * (1 + 0.15 * Math.sin(s * 1.3 + i));
      const g = ctx.createRadialGradient(px[i], py[i], 0, px[i], py[i], r);
      g.addColorStop(0, hsla(hueOf(i), 80, 85, 0.5 * sm(s / 1.5)));
      g.addColorStop(1, hsla(hueOf(i), 90, 50, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px[i], py[i], r, 0, Math.PI * 2); ctx.fill();
    }

    // vignette + fade up from darkness
    ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.1);
    v.addColorStop(0, 'rgba(11,13,18,0)');
    v.addColorStop(1, 'rgba(11,13,18,0.9)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const up = sm(s / 1.2);
    if (up < 1) { ctx.fillStyle = `rgba(11,13,18,${1 - up})`; ctx.fillRect(0, 0, W, H); }
  }, [frame, nodes, links]);

  return (
    <AbsoluteFill style={{backgroundColor: C.ink}}>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};

export const CONSTELLATION_SEC = DURATION;
