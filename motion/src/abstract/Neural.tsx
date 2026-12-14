// P1-003 v04 · the machine's body, rethought as a mind searching for paths.
// Black. Flat colour clusters (ROS1/ROS5/ROS9). Neurons joined by lines that grow, die and re-route.
// Motion is quantised: the network holds still, then snaps (3-4 frames) to a new arrangement, like a stepper motor.
// Every "epoch" a few searches flood outward hop by hop; when one reaches its target the found path is drawn bold.
// No glow, no blur: crisp squares and hairlines only.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {rng} from './Network';

const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4)); // hard ease-out

// stark, varied, flat. No blue/orange pairing.
export const INKS = ['#F4F4F0', '#D4F000', '#FF3D7F', '#7A4DFF', '#FF3B1F', '#19E3A1', '#FFE14D'];

type Mind = {
  n: number; px: Float32Array; py: Float32Array; pz: Float32Array; cl: Int16Array; col: Uint8Array; neuron: Uint8Array; born: Float32Array;
  ea: Uint32Array; eb: Uint32Array; elong: Uint8Array; adj: number[][]; // adj: list of edge indices per node
  anchors: number[][][]; // per cluster, list of positions (one per move)
  epochs: number[]; // start times (s) of each epoch
};

// vary: each seed also gets its own cluster count, ink order and shape, so no two minds in a group are alike (P1-003 keeps vary=false)
export const buildMind = (seed: number, nNeuron = 2600, nDust = 7000, dur = 12, vary = false): Mind => {
  const r = rng(seed);
  const nc = vary ? 4 + Math.floor(r() * 9) : 11;
  const inkOff = vary ? Math.floor(r() * 6) : 0, flat = vary ? 0.45 + r() * 0.9 : 0.75;
  const anchors = Array.from({length: nc}, () => {
    const p = () => { const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = 0.2 + r() * 0.72; return [s * Math.cos(th) * rad, u * rad * flat, s * Math.sin(th) * rad]; };
    const a = [p()];
    for (let k = 1; k < 40; k++) { const q = a[k - 1]; a.push(q.map((c) => c * 0.85 + gauss(r) * 0.09)); }
    return a;
  });
  const n = nNeuron + nDust;
  const px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  const cl = new Int16Array(n), col = new Uint8Array(n), neuron = new Uint8Array(n), born = new Float32Array(n);
  const clCol = Array.from({length: nc}, (_, c) => (c === 0 ? 0 : 1 + ((c - 1 + inkOff) % (INKS.length - 1))));
  const spread = Array.from({length: nc}, () => 0.05 + r() * 0.11);
  for (let i = 0; i < n; i++) {
    const isN = i < nNeuron;
    const c = Math.floor(r() * nc);
    const stray = !isN && r() < 0.25;
    cl[i] = stray ? -1 : c;
    const sp = stray ? 0.5 : spread[c] * (isN ? 1.3 : 1);
    px[i] = gauss(r) * sp; py[i] = gauss(r) * sp * 0.85; pz[i] = gauss(r) * sp;
    neuron[i] = isN ? 1 : 0;
    col[i] = stray ? 0 : isN ? (r() < 0.88 ? clCol[c] : 0) : (r() < 0.7 ? clCol[c] : 0);
    born[i] = (c < 3 ? 0 : 0.4 + (c / nc) * 2.6) + Math.floor(r() * 6) * 0.25; // appears in bursts, not a fade
  }
  // edges: each neuron to its 2-3 nearest neurons in its cluster (sampled) + long axons between clusters
  const ea: number[] = [], eb: number[] = [], elong: number[] = [];
  const byC: number[][] = Array.from({length: nc}, () => []);
  for (let i = 0; i < nNeuron; i++) byC[cl[i]].push(i);
  for (let i = 0; i < nNeuron; i++) {
    const pool = byC[cl[i]];
    const cand: [number, number][] = [];
    for (let t = 0; t < 40; t++) {
      const j = pool[Math.floor(r() * pool.length)];
      if (j === i) continue;
      cand.push([(px[i] - px[j]) ** 2 + (py[i] - py[j]) ** 2 + (pz[i] - pz[j]) ** 2, j]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    const k = 2 + (r() < 0.5 ? 1 : 0);
    for (let q = 0; q < Math.min(k, cand.length); q++) { ea.push(i); eb.push(cand[q][1]); elong.push(0); }
  }
  for (let t = 0; t < Math.round(420 * nNeuron / 2600); t++) {
    const a = Math.floor(r() * nNeuron), b = Math.floor(r() * nNeuron);
    if (cl[a] !== cl[b]) { ea.push(a); eb.push(b); elong.push(1); }
  }
  const adj: number[][] = Array.from({length: nNeuron}, () => []);
  for (let e = 0; e < ea.length; e++) { adj[ea[e]].push(e); adj[eb[e]].push(e); }
  // irregular epochs: 0.45 - 1.3 s
  const epochs = [0];
  while (epochs[epochs.length - 1] < dur + 2) epochs.push(epochs[epochs.length - 1] + 0.45 + r() * 0.85);
  return {n, px, py, pz, cl, col, neuron, born, ea: new Uint32Array(ea), eb: new Uint32Array(eb), elong: new Uint8Array(elong), adj, anchors, epochs};
};

const SNAP = 4 / 24; // seconds a snap takes

// `inks` (optional, 7 colours): recolour the seven ink slots (e.g. sectionB/RulerSet's cool machine family); default inks
export const drawMind = (ctx: CanvasRenderingContext2D, m: Mind, s: number, ox: number, oy: number, R: number, inks: string[] = INKS) => {
  const {n, px, py, pz, cl, col, neuron, born, ea, eb, elong, adj, anchors, epochs} = m;
  let e = 0;
  while (e + 1 < epochs.length && epochs[e + 1] <= s) e++;
  const te = s - epochs[e]; // time into this epoch
  const k = snap(te / SNAP);

  // cluster positions: each cluster moves on some epochs only; position = previous target -> new target, snapped
  const nc = anchors.length;
  const cpos: number[][] = [];
  for (let c = 0; c < nc; c++) {
    const L = anchors[c].length - 1;
    let idx = 0;
    for (let q = 1; q <= e; q++) if (hash(c * 31 + 7, q) < 0.35) idx++;
    const moved = e > 0 && hash(c * 31 + 7, e) < 0.35;
    const B = anchors[c][Math.min(idx, L)], A = anchors[c][Math.min(moved ? idx - 1 : idx, L)];
    cpos.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]);
  }
  // camera yaw turns in steps, like a stepper
  let yawSteps = 0;
  for (let q = 1; q <= e; q++) if (hash(991, q) < 0.4) yawSteps++;
  const stepNow = e > 0 && hash(991, e) < 0.4;
  const yaw = 0.4 + 0.11 * (yawSteps - (stepNow ? 1 - k : 0));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), pit = -0.2, cp = Math.cos(pit), sp = Math.sin(pit);

  const X = new Float32Array(n), Y = new Float32Array(n), V = new Uint8Array(n), D = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (s < born[i]) continue;
    let x = px[i], y = py[i], z = pz[i];
    const c = cl[i];
    if (c >= 0) { x += cpos[c][0]; y += cpos[c][1]; z += cpos[c][2]; }
    // single neurons twitch: a few jump each epoch
    if (neuron[i] && hash(i, e) < 0.02) { const j = (hash(i, e + 99) - 0.5) * 0.06 * k; x += j; y -= j; }
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = 2.6 / (2.6 + z2);
    X[i] = ox + x1 * R * f; Y[i] = oy + y2 * R * f; D[i] = z2; V[i] = 1;
  }

  ctx.save();
  // ---- edges: alive per epoch; new ones grow from a to b, dying ones retract. Tinted by their neuron's ink ----
  const alive = (ed: number, q: number) => q >= 0 && hash(ed, q) < (elong[ed] ? 0.22 : 0.72);
  const lw = Math.max(0.7, R / 900);
  ctx.lineWidth = lw;
  for (let pc = 0; pc < inks.length; pc++) {
    ctx.strokeStyle = inks[pc];
    ctx.globalAlpha = pc === 0 ? 0.2 : 0.34;
    ctx.beginPath();
    for (let ed = 0; ed < ea.length; ed++) {
      const a = ea[ed], b = eb[ed];
      if (col[a] !== pc || !V[a] || !V[b]) continue;
      const now = alive(ed, e), was = alive(ed, e - 1);
      let f = 0;
      if (now && was) f = 1; else if (now) f = snap(te / 0.25); else if (was) f = 1 - snap(te / 0.12); else continue;
      if (f <= 0) continue;
      ctx.moveTo(X[a], Y[a]); ctx.lineTo(X[a] + (X[b] - X[a]) * f, Y[a] + (Y[b] - Y[a]) * f);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ---- searches: flood outward over live edges, hop by hop; the found path snaps bold, the flood vanishes ----
  const nNeu = adj.length;
  const HOPS = 2.6; // hops per frame
  for (let q = 0; q < 3; q++) {
    const src = Math.floor(hash(q + 1, e * 7) * nNeu);
    if (!V[src] || s < 2.2) continue;
    // full BFS once (cheap), then reveal it over time
    const prev = new Int32Array(nNeu).fill(-2), dep = new Int16Array(nNeu);
    prev[src] = -1;
    const order: number[] = [src];
    for (let h = 0; h < order.length; h++) {
      const u = order[h];
      for (const ed of adj[u]) {
        if (!alive(ed, e)) continue;
        const v = ea[ed] === u ? eb[ed] : ea[ed];
        if (prev[v] !== -2 || !V[v]) continue;
        prev[v] = u; dep[v] = dep[u] + 1; order.push(v);
      }
    }
    if (order.length < 40) continue;
    const want = 9 + Math.floor(hash(q + 3, e) * 16);
    let dst = order[order.length - 1];
    for (let h = order.length - 1; h > 0; h--) if (dep[order[h]] === want) { dst = order[h]; break; }
    const inkI = 1 + ((q + e) % (inks.length - 1));
    const depthNow = (te - 0.08) * FPS * HOPS;
    if (depthNow <= 0) continue;
    const found = depthNow >= dep[dst];
    const hold = te - 0.08 - dep[dst] / (FPS * HOPS); // seconds since found
    // flood (thin) — visible only while searching and for 3 frames after
    if (!found || hold < 3 / FPS) {
      ctx.strokeStyle = inks[inkI];
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let h = 1; h < order.length; h++) {
        const v = order[h], u = prev[v], d = dep[v];
        if (d > depthNow) break;
        const part = Math.min(1, depthNow - (d - 1));
        ctx.moveTo(X[u], Y[u]); ctx.lineTo(X[u] + (X[v] - X[u]) * part, Y[u] + (Y[v] - Y[u]) * part);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (found) {
      ctx.strokeStyle = inks[inkI];
      ctx.lineWidth = Math.max(2.5, R / 190);
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      let v = dst; ctx.moveTo(X[v], Y[v]);
      const nodes = [v];
      while (prev[v] >= 0) { v = prev[v]; ctx.lineTo(X[v], Y[v]); nodes.push(v); }
      ctx.stroke();
      ctx.fillStyle = inks[inkI];
      const w = Math.max(5, R / 95);
      for (const u of nodes) ctx.fillRect(X[u] - w / 2, Y[u] - w / 2, w, w);
      const W2 = w * 2.4;
      ctx.fillRect(X[dst] - W2 / 2, Y[dst] - W2 / 2, W2, W2);
      ctx.fillRect(X[src] - W2 / 2, Y[src] - W2 / 2, W2, W2);
    }
  }

  // ---- dots: crisp squares, batched by ink; neurons bigger ----
  const dot = Math.max(1, R / 320);
  for (let pc = 0; pc < inks.length; pc++) {
    ctx.fillStyle = inks[pc];
    for (let i = 0; i < n; i++) {
      if (!V[i] || col[i] !== pc) continue;
      const depth = 0.55 + 0.45 * Math.max(0, Math.min(1, (1.2 - D[i]) / 2));
      ctx.globalAlpha = neuron[i] ? depth : depth * 0.6;
      const w = dot * (neuron[i] ? 2.6 : 1.1);
      ctx.fillRect(X[i] - w / 2, Y[i] - w / 2, w, w);
    }
  }
  ctx.restore();
};

export const Neural: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const m = useMemo(() => buildMind(20261209), []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    drawMind(ctx, m, s, W / 2, H / 2, H * (0.5 + 0.03 * s / 12));
  }, [frame, m]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
