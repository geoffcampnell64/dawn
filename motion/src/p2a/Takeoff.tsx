// P2-003+005+006 · L39 "During the takeoff…" to "…leaders nobody elected": ONE continuous MINDS shot (10.6 -> 57.75 s).
// Generation 1 spawns generation 2 ("trained mostly by the one before it"). Four bold relays hand work across, each landing
// on its word: training data, practice tasks, grades, safety tests. A few ember squares (people) check a handful of nodes on
// "small sample". On "drifted" one of gen 1's inks shifts to a foreign ink (DRIFT); on "built into everything it hands
// down" the relays carry it and gen 2 "learns it". From "Each generation arrives faster" the spawns accelerate down the
// chain, every one born with the drift, while the people's checks fall behind. On "the private company that built it" a
// hairline boundary closes round the whole chain: "one private company". Held to the cut.
// Style = abstract/Minds + Neural: black, the seven stark inks, hairlines forming and breaking, bold relays, hold then snap.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {DRIFT, EMB, hash, smooth, snap, u01} from './kit';

const AT = 10.6;
const NG = 10;
// spawn times (Part s): gen 2 on "trained", then the accelerating run from "Each generation arrives faster" (33.39)
const BORN = [-20, 13.0, 33.4, 34.45, 35.3, 35.95, 36.5, 36.95, 37.32, 37.62];
const GR = Array.from({length: NG}, (_, i) => 175 + 9 * i);                       // each generation a little bigger
const GX = (() => { const x = [0]; for (let i = 1; i < NG; i++) x.push(x[i - 1] + (i === 1 ? 720 : 470)); return x; })();
const GY = Array.from({length: NG}, (_, i) => (i % 2 ? 40 : -30) * (i > 1 ? 1 : 0.4));
const RELAY_T = [16.99, 18.35, 18.99, 20.83];                                     // data, tasks, grades, safety tests
const RELAY_L = ['training data', 'practice tasks', 'grades', 'safety tests'];
const RELAY_INK = [1, 3, 5, 6];
const DRIFT_AT = 25.9, CARRY_AT = 28.43, LEARN_AT = 31.87, SAMPLE_AT = 22.63, FENCE_AT = 54.27;

// camera keyframes: Part time -> world centre and zoom (eased between)
const CAM: [number, number, number, number][] = [
  [10.6, 0, 0, 1.18], [12.7, 40, 0, 1.12], [14.6, 360, 10, 0.98], [32.6, 372, 10, 1.0],
  [38.6, GX[NG - 1] / 2 + 15, 40, 0.318], [57.8, GX[NG - 1] / 2 + 15, 40, 0.334],
];
const cam = (t: number) => {
  let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], u = smooth(u01(t, a[0], b[0]));
  // zoom eases in log space so the pull-back feels like constant camera speed
  return {x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, k: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * u)};
};
// the ink index that drifts in each mind: its least-used cluster ink that still holds >= 6% of the neurons
export const driftIndex = (m: ReturnType<typeof buildMind>) => {
  const cnt = new Array(INKS.length).fill(0); let n = 0;
  for (let i = 0; i < m.col.length; i++) if (m.neuron[i]) { cnt[m.col[i]]++; n++; }
  const c = [...cnt.keys()].filter((k) => k > 0 && cnt[k] > n * 0.06).sort((a, b) => cnt[a] - cnt[b]);
  return c[0] ?? 1;
};
export const drawWith = (ctx: CanvasRenderingContext2D, m: ReturnType<typeof buildMind>, d: number, drifted: boolean, s: number, x: number, y: number, R: number) => {
  const keep = INKS[d]; if (drifted) INKS[d] = DRIFT;
  drawMind(ctx, m, s, x, y, R);
  INKS[d] = keep;
};

// a relay's hops in world space: from inside gen i to inside gen i+1, its lane (q) kept, endpoints re-picked each epoch
const relayPts = (i: number, q: number, ep: number): [number, number][] => {
  const pts: [number, number][] = [], hop = 4, lane = (q - 1.5) * 74;
  for (let h = 0; h <= hop; h++) {
    const u = h / hop, x = GX[i] + (GX[i + 1] - GX[i]) * u, y = GY[i] + (GY[i + 1] - GY[i]) * u, end = h === 0 || h === hop;
    const R = h === 0 ? GR[i] : GR[i + 1];
    pts.push(end ? [x + (hash(q * 13 + h, ep + i * 101) - 0.5) * R * 0.6, y + lane * 0.6 + (hash(q * 17 + h, ep * 3 + i) - 0.5) * R * 0.5]
      : [x + (hash(q * 19 + h, ep + i) - 0.5) * 40, y + lane + (hash(q * 23 + h, ep * 5 + i) - 0.5) * 22]);
  }
  return pts;
};

export const Takeoff: React.FC = () => {
  const f = useCurrentFrame(), t = AT + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const minds = useMemo(() => GR.map((R, i) => buildMind(4100 + i * 977, Math.round(300 + R * 3.4), Math.round(600 + R * 6), 70, true)), []);
  const dIdx = useMemo(() => minds.map(driftIndex), [minds]);
  const c = cam(t);
  const sx = (x: number) => (x - c.x) * c.k + W / 2, sy = (y: number) => (y - c.y) * c.k + H / 2 + 20;
  const ep = Math.floor(t / 0.8), te = t - ep * 0.8;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const alive = (i: number) => t >= BORN[i];
    // hairline links between neighbouring generations: form and break each epoch (Minds)
    ctx.lineWidth = 1;
    for (let i = 0; i + 1 < NG; i++) {
      if (!alive(i + 1)) continue;
      for (let q = 0; q < 5; q++) {
        if (hash(i * 31 + q, ep) > 0.55) continue;
        const k = snap(te / 0.17);
        const ax = GX[i] + (hash(i * 7 + q, ep * 3) - 0.5) * GR[i] * 0.9, ay = GY[i] + (hash(i * 5 + q, ep * 5) - 0.5) * GR[i] * 0.9;
        const bx = GX[i + 1] + (hash(i * 3 + q, ep * 7) - 0.5) * GR[i + 1] * 0.9, by = GY[i + 1] + (hash(i * 11 + q, ep * 11) - 0.5) * GR[i + 1] * 0.9;
        ctx.strokeStyle = INKS[Math.floor(hash(i + q, ep) * INKS.length)]; ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(sx(ax), sy(ay)); ctx.lineTo(sx(ax + (bx - ax) * k), sy(ay + (by - ay) * k)); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // the bold relays: gen 1 -> gen 2 (four, on their words), then one per later generation. Alive: endpoints re-pick each epoch.
    const relay = (i: number, q: number, startT: number, ink: string) => {
      if (t < startT) return;
      const hop = 4, pts = relayPts(i, q, ep);
      const shown = Math.min(hop, (t - startT) / 0.09);                     // drawn hop by hop as it first lands
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = Math.max(2, 3 * Math.min(1, c.k * 1.4)); ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(sx(pts[0][0]), sy(pts[0][1]));
      for (let h = 1; h <= Math.ceil(shown); h++) { const p = pts[h - 1], n = pts[h], u = Math.min(1, shown - (h - 1)); ctx.lineTo(sx(p[0] + (n[0] - p[0]) * u), sy(p[1] + (n[1] - p[1]) * u)); }
      ctx.stroke();
      const w = Math.max(5, 10 * c.k);
      for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(sx(pts[h][0]) - w / 2, sy(pts[h][1]) - w / 2, w, w);
      return pts;
    };
    const carried = t >= CARRY_AT;
    RELAY_T.forEach((rt, q) => relay(0, q, rt, carried ? DRIFT : INKS[RELAY_INK[q]]));
    for (let i = 1; i + 1 < NG; i++) relay(i, 0, BORN[i + 1] - 0.15, DRIFT);
    // the minds
    for (let i = 0; i < NG; i++) {
      if (!alive(i)) continue;
      const drifted = i === 0 ? t >= DRIFT_AT : i === 1 ? t >= LEARN_AT : true;
      const local = t - BORN[i] + (i === 0 ? 0 : 0);
      drawWith(ctx, minds[i], dIdx[i], drifted, i === 0 ? t + 8 : local, sx(GX[i]), sy(GY[i]), GR[i] * 2.1 * c.k);
    }
    // the people: a few ember squares checking a handful of nodes; from "Each generation arrives faster" they move on
    // down the chain at a person's pace and fall behind
    if (t >= SAMPLE_AT - 0.5) {
      const nP = 6, a0 = smooth(u01(t, SAMPLE_AT - 0.5, SAMPLE_AT + 0.2));
      for (let p = 0; p < nP; p++) {
        const tgt = Math.min(NG - 1, 1 + Math.floor(Math.max(0, t - 33.0 - p * 0.6) / 4.2));            // a new generation every ~4 s
        const prog = Math.min(1, Math.max(0, t - 33.0 - p * 0.6) / 4.2 % 1 * 1.6);                         // walking to it
        const from = Math.max(1, tgt - 1), gx = GX[from] + (GX[tgt] - GX[from]) * smooth(prog), gy = GY[tgt];
        const px = gx + (p - (nP - 1) / 2) * 62, py = gy + GR[tgt] * 1.45 + 30 + (p % 2) * 22;
        ctx.globalAlpha = a0; ctx.fillStyle = EMB.hot; ctx.fillRect(sx(px) - 6, sy(py) - 6, 12, 12);
        // one check at a time, each held ~1.4 s (people are slower than the machines' epochs)
        const ce = Math.floor((t - SAMPLE_AT + p * 0.37) / 1.4), ct = (t - SAMPLE_AT + p * 0.37) - ce * 1.4;
        if (t >= SAMPLE_AT && prog >= 0.99 || (t >= SAMPLE_AT && t < 33)) {
          const nx = GX[tgt] + (hash(p * 7, ce) - 0.5) * GR[tgt] * 0.9, ny = GY[tgt] + (hash(p * 9, ce) - 0.5) * GR[tgt] * 0.7;
          const k = snap(ct / 0.3);
          ctx.strokeStyle = EMB.ember; ctx.lineWidth = 1.2; ctx.globalAlpha = a0 * 0.85;
          ctx.beginPath(); ctx.moveTo(sx(px), sy(py)); ctx.lineTo(sx(px + (nx - px) * k), sy(py + (ny - py) * k)); ctx.stroke();
          if (k > 0.98) { ctx.lineWidth = 2; ctx.strokeRect(sx(nx) - 7, sy(ny) - 7, 14, 14); }
        }
      }
      ctx.globalAlpha = 1;
    }
    // the boundary: one private company, closing round everything
    if (t >= FENCE_AT) {
      const x0 = sx(GX[0] - 330), x1 = sx(GX[NG - 1] + 360), y0 = sy(-430), y1 = sy(560);
      const per = 2 * (x1 - x0 + y1 - y0), L = per * smooth(u01(t, FENCE_AT, FENCE_AT + 1.1));
      const segs: [number, number, number, number][] = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
      let left = L; ctx.strokeStyle = '#F5E6DE'; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5; ctx.beginPath();
      for (const [a, b, cc, d] of segs) { if (left <= 0) break; const len = Math.hypot(cc - a, d - b), u = Math.min(1, left / len); ctx.moveTo(a, b); ctx.lineTo(a + (cc - a) * u, b + (d - b) * u); left -= len; }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }, [f, minds]); // eslint-disable-line
  // labels (crisp type over the canvas)
  const lab = (x: number, y: number, txt: string, col: string, o: number, size = 24) => o > 0 && <div key={txt} style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap'}}>{txt}</div>;
  const fence = smooth(u01(t, FENCE_AT + 0.5, FENCE_AT + 1.3));
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {RELAY_T.map((rt, q) => lab(sx(GX[0] + (GX[1] - GX[0]) * (0.36 + 0.02 * q)), sy((GY[0] + GY[1]) / 2 + (q - 1.5) * 74) - 38, RELAY_L[q], t >= CARRY_AT ? '#9FEFFF' : INKS[RELAY_INK[q]], u01(t, rt, rt + 0.25) * (1 - u01(t, 26.6, 27.4)), 24))}
    {lab(sx(GX[1]) - 150, sy(GY[1] + GR[1] * 1.45 + 30) + 30, 'people check a small sample', EMB.hot, u01(t, SAMPLE_AT, SAMPLE_AT + 0.3) * (1 - u01(t, 31.0, 31.8)), 24)}
    {lab(sx(GX[0]) - 120, sy(GY[0] - GR[0] * 1.05) - 40, 'goals drift slightly', DRIFT, u01(t, DRIFT_AT, DRIFT_AT + 0.3) * (1 - u01(t, 31.0, 31.8)), 24)}
    {lab(sx(GX[0]) - 40, sy(GY[0] - GR[0] * 1.45) - 30, 'generation 1', '#C9C2B6', u01(t, 10.8, 11.6) * (1 - u01(t, 32.6, 33.2)), 22)}
    {lab(sx(GX[1]) - 40, sy(GY[1] - GR[1] * 1.45) - 30, 'generation 2', '#C9C2B6', u01(t, 13.6, 14.2) * (1 - u01(t, 32.6, 33.2)), 22)}
    {lab(sx(GX[0] - 330) + 4, sy(-430) - 44, 'one private company', '#F5E6DE', fence, 28)}
  </AbsoluteFill>;
};
