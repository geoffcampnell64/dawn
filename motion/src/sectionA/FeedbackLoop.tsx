// A17-A19 (L13): the feedback loop, in the agreed MINDS style (abstract/Minds.tsx: organic minds in the seven stark inks on
// black, hairline links that form and break, bold relay paths handed mind to mind, no glow, motion that holds then snaps).
// Generations arrive faster and faster around a ring (the loop), until a chip outline appears and the ring presses
// against it: the limits of the chips. Frame 0 = the start of L13 (word-timed from vo/P1/words.json).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';

const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// generation arrivals (s into L13): the first works for "a month", the next takes "a couple of weeks", then faster and faster
const ARR = [0.2, 11.86, 14.0, 15.3, 15.95, 16.45, 16.85, 17.15, 17.36, 17.52, 17.64, 17.74, 17.82];
const LABEL: [number, string][] = [[7.54, '1 month'], [12.72, '2 weeks'], [15.3, '1 week'], [15.95, '3 days'], [16.45, '1 day'], [16.85, 'hours'], [17.36, 'minutes']];
const N = ARR.length, CX = W / 2, CY = H / 2;
const HALF = 440;                                    // the chip outline (half its side)
const T_CHIP = 19.68, T_LIMIT = 23.3, T_HELD = 23.9;

export const FeedbackLoop: React.FC = () => {
  const frame = useCurrentFrame(), s = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const minds = useMemo(() => ARR.map((_, k) => (k === 0 ? buildMind(3100, 2200, 5000, 40, true) : buildMind(3100 + k * 977, 420 + k * 20, 800, 40, true))), []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const grow = snap(clamp01((s - (T_CHIP + 1.2)) / (T_LIMIT - T_CHIP - 1.2)));        // the ring pushes out to the chip's edge
    const ringR = 285 + 30 * grow;                                   // ring + minds just meet the chip's inner edge at the limit
    const pos = (k: number) => { const a = -Math.PI / 2 - 0.9 + (k / N) * Math.PI * 2; return [CX + ringR * Math.cos(a), CY + ringR * Math.sin(a)]; };
    const alive = ARR.filter((a) => a <= s).length;
    // the chip: a thin die outline with its pins, appearing when the hardware is mentioned
    const chipA = clamp01((s - T_CHIP) / 0.5);
    if (chipA > 0) {
      const pressed = clamp01((s - T_LIMIT) / 0.3);
      ctx.strokeStyle = `rgba(244,244,240,${0.35 * chipA + 0.4 * pressed})`; ctx.lineWidth = 1.5 + 1.5 * pressed;
      ctx.strokeRect(CX - HALF, CY - HALF, HALF * 2, HALF * 2);
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(244,244,240,${0.22 * chipA})`;
      for (let i = 0; i < 24; i++) { const u = -HALF + (i + 0.5) * (HALF * 2) / 24;
        ctx.beginPath(); ctx.moveTo(CX + u, CY - HALF); ctx.lineTo(CX + u, CY - HALF - 18); ctx.moveTo(CX + u, CY + HALF); ctx.lineTo(CX + u, CY + HALF + 18);
        ctx.moveTo(CX - HALF, CY + u); ctx.lineTo(CX - HALF - 18, CY + u); ctx.moveTo(CX + HALF, CY + u); ctx.lineTo(CX + HALF + 18, CY + u); ctx.stroke(); }
    }
    // hairline links between living generations: form and break each epoch (as in MINDS)
    const ep = Math.floor(s / 0.8), te = s - ep * 0.8;
    ctx.lineWidth = 1;
    for (let a = 0; a < alive; a++) for (let b = a + 1; b < alive; b++) {
      if (((a * 31 + b * 17 + ep * 7) % 5) > 1) continue;
      const [ax, ay] = pos(a), [bx, by] = pos(b), k = snap(te / 0.17);
      ctx.strokeStyle = INKS[(a + b + ep) % INKS.length]; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the relay: each arrival is handed over along a bold path from the generation before; after the loop closes the
    // relay runs round the ring, faster and faster; at the chip's limit it stalls into slow, held snaps
    const relay = (from: number, to: number, k: number, ink: string) => {
      const [ax, ay] = pos(from), [bx, by] = pos(to); ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
      ctx.fillRect(ax - 6, ay - 6, 12, 12); if (k >= 1) ctx.fillRect(bx - 6, by - 6, 12, 12);
    };
    for (let k = 1; k < alive; k++) { const t = s - ARR[k]; if (t < 0.6) relay(k - 1, k, snap((t + 0.25) / 0.2), INKS[(k * 3) % INKS.length]); }
    if (s > ARR[N - 1]) {
      const held = s > T_HELD, hop = held ? 0.7 : Math.max(0.06, 0.3 - (s - ARR[N - 1]) * 0.08);
      const base = held ? T_HELD : ARR[N - 1];
      const i = Math.floor((s - base) / hop), t = ((s - base) % hop) / hop;
      relay(i % N, (i + 1) % N, snap(t / 0.6), INKS[i % INKS.length]);
      if (!held) relay((i + N - 1) % N, i % N, 1, INKS[(i + N - 1) % INKS.length]);
    }
    // the generations themselves, each snapping in and growing to fill the chip at the end
    for (let k = 0; k < alive; k++) {
      const t = s - ARR[k]; let [x, y] = pos(k), R = (118 + 22 * grow) * snap(t / 0.17);
      if (k === 0) {                                               // the first generation works alone, large and centred, for "a month"
        const m = snap(clamp01((s - 11.4) / 0.4)); x = CX + (x - CX) * m; y = CY - 30 + (y - CY + 30) * m; R = 300 + (R - 300) * m;
      }
      drawMind(ctx, minds[k], s + k * 1.7, x, y, R);
    }
  }, [frame, minds]); // eslint-disable-line
  // the interval to the next improvement, in mono at the centre of the ring (gone once the chips set the limit)
  let label = ''; for (const [t, l] of LABEL) if (s >= t) label = l;
  const la = clamp01((s - 7.54) / 0.3) * (1 - clamp01((s - (T_CHIP - 0.6)) / 0.5));
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: s < 11.8 ? H / 2 + 300 : H / 2 - 22, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 40, color: '#F4F4F0', opacity: la, letterSpacing: '0.04em'}}>{label}</div>
  </AbsoluteFill>;
};
