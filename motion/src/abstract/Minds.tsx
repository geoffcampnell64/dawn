// MINDS · test scene: many machine minds working together (Part Three onward).
// Every mind is its own seed: different cluster count, ink order, shape, epoch timing and spin. No two alike.
// Between minds, hairline links form and break each epoch; once per epoch a bold relay path hops mind to mind (the work
// being handed across). Same rules as P1-003: black, flat inks, no glow, motion that holds then snaps.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {rng} from './Network';
import {INKS, buildMind, drawMind} from './Neural';

const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));

type Slot = {x: number; y: number; R: number; seed: number; off: number};
const layout = (count: number, seed: number): Slot[] => {
  const r = rng(seed), out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < 5000) {
    const R = 70 + Math.pow(r(), 2.2) * 230; // a few big minds, many small ones
    const x = 120 + r() * (W - 240), y = 110 + r() * (H - 220);
    if (out.every((o) => Math.hypot(o.x - x, o.y - y) > (o.R + R) * 0.92)) out.push({x, y, R, seed: 1000 + Math.floor(r() * 1e6), off: r() * 40});
  }
  return out;
};

export const Minds: React.FC<{count?: number; seed?: number}> = ({count = 15, seed = 77}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const slots = useMemo(() => layout(count, seed), [count, seed]);
  const minds = useMemo(() => slots.map((o) => buildMind(o.seed, Math.round(260 + o.R * 2.6), Math.round(500 + o.R * 5), 60, true)), [slots]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const s = frame / FPS;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // global epochs for the links between minds: hold, then snap
    const ep = Math.floor(s / 0.8), te = s - ep * 0.8;
    const n = slots.length;
    ctx.lineWidth = 1;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const d = Math.hypot(slots[a].x - slots[b].x, slots[a].y - slots[b].y);
      if (d > 700 || hash(a * 97 + b, ep) > 0.33) continue;
      const k = snap(te / 0.17); // the link grows in 4 frames
      const A = slots[a], B = slots[b];
      const ax = A.x + (hash(a, ep * 3) - 0.5) * A.R * 0.6, ay = A.y + (hash(a, ep * 5) - 0.5) * A.R * 0.6;
      const bx = B.x + (hash(b, ep * 7) - 0.5) * B.R * 0.6, by = B.y + (hash(b, ep * 11) - 0.5) * B.R * 0.6;
      ctx.strokeStyle = INKS[Math.floor(hash(a + b, ep) * INKS.length)];
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the relay: one bold path per epoch through 4-6 minds, drawn hop by hop
    const hops = 4 + Math.floor(hash(5, ep) * 3);
    let cur = Math.floor(hash(9, ep) * n);
    const path = [cur];
    for (let h = 1; h < hops; h++) {
      let best = -1, bd = 1e9;
      for (let j = 0; j < n; j++) { if (path.includes(j)) continue; const d = Math.hypot(slots[j].x - slots[cur].x, slots[j].y - slots[cur].y) * (0.6 + hash(j * 13 + h, ep)); if (d < bd) { bd = d; best = j; } }
      if (best < 0) break; path.push(best); cur = best;
    }
    const shown = Math.min(path.length - 1, Math.floor(te / 0.09));
    ctx.strokeStyle = INKS[Math.floor(hash(17, ep) * INKS.length)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(slots[path[0]].x, slots[path[0]].y);
    for (let h = 1; h <= shown; h++) ctx.lineTo(slots[path[h]].x, slots[path[h]].y);
    ctx.stroke();
    for (let h = 0; h <= shown; h++) ctx.fillRect(slots[path[h]].x - 6, slots[path[h]].y - 6, 12, 12);
    // the minds themselves, each on its own clock
    slots.forEach((o, i) => drawMind(ctx, minds[i], s + o.off, o.x, o.y, o.R * 1.7));
  }, [frame, slots, minds]);
  return <AbsoluteFill style={{background: '#000'}}><canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} /></AbsoluteFill>;
};
