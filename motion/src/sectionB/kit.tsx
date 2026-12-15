// Shared kit for Part One Sections B and C: word cues on the Part One timeline, a living ink web (machine work, always
// moving: nodes drift and snap, links form and break each epoch, one bold relay per epoch), ember fill (human work),
// small mono captions bottom-left, and the canvas hook. Times are ABSOLUTE Part One seconds (vo/P1/lines.json starts +
// vo/P1/words.json offsets); each shot gets its absolute start `t0` and computes T = t0 + frame / FPS.
import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import lines from '../../../vo/P1/lines.json';
import words from '../../../vo/P1/words.json';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {cueIn} from './spoken';
import {onScreen} from '../credits';
import {Credit, SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export {INKS};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const lin = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
export const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const EMBER = ['#3a0f08', '#6d241c', '#ae2e1f', '#de531e', '#e46c26'];
export const IVORY = '#F5E6DE', MIST = '#A8895C', LINE = '#6B5546', HAIR = 'rgba(245,230,222,0.35)';

// ---- word cues ----
const START: Record<string, number> = Object.fromEntries((lines as {lines: {line: string; start: number}[]}).lines.map((l) => [l.line, l.start]));
const WORDS = words as unknown as Record<string, [string, number, number][]>;
export const lineStart = (L: string) => START[L];
/** absolute start time of the n-th occurrence of word/phrase `w` in line L (digits or spelled-out numbers both match; see
 *  spoken.ts); `w` may be a list of alternatives, the first found wins */
export const cue = (L: string, w: string | string[], n = 1, end = false) => START[L] + cueIn(WORDS[L], L, w, n, end);
export const lineEnd = (L: string) => { const ws = WORDS[L]; return START[L] + ws[ws.length - 1][2]; };

export const useT = (t0: number) => t0 + useCurrentFrame() / FPS;

// visual tells C1 (14 Dec, from the p6/kit prototype): a motion vocabulary instead of one curve for everything.
//   snap   (above) things that are stated: numbers, ticks, markers. 3-5 frames, hard ease-out.
//   settle things that land and stay: labels, panels. Fast off, long cubic tail (for draws over ~3 s prefer 1-(1-t)^2).
//   drift  camera and fields: smooth (in-out), seconds long.
//   twos   a drawing being drawn: time advances in 2-frame steps (12 drawings a second, as hand animation). Never on camera
//          moves, pans or fields.
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
export const drift = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const twos = (s: number) => Math.floor(s * FPS / 2 + 1e-6) * 2 / FPS;      // quantise a time (s) to 12 fps
export const useT2 = (t0: number) => t0 + twos(useCurrentFrame() / FPS);      // Part One time on twos (useT for drawings)

export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[], w = W, h = H) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

// ---- small mono caption, bottom-left (sources, "simulation", "illustrative") ----
// G9 (Review 6): `under` puts the line top-right, right-aligned under the SIMULATION tag (lib/SimTag), out of the subtitle band
// QA 12 Dec (G9, Section C): `top` puts it top-left as the third line of a chart title block (x 110, under the ChartKit Title's
// subtitle, as Section A's chart captions), `maxW` caps its width (wraps before a picture on the right).
// visual tells E1 (14 Dec): read once, then recede. A source line arrives at full strength, holds 3.5 s and by 4.5 s after it FIRST
// APPEARS drops to 45 % over charts and black grounds, 60 % over footage and photo plates (`plate`), so the held frame carries two
// text tiers, not four (it stays legible). The clock is the shot's (its Sequence's) unless `since` gives the seconds since the line
// first appeared (a line that fades in or is mounted mid-shot passes it), so it never arrives receded. `hold` opts out.
export const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * smooth(lin(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (60 %, receding to 45 %), no box; `credit` = a picture
// credit (photo, footage, agency): bottom-left in lib/Credit.
// The `under` line keeps its place top-right but loses its grey box (rgba 0.72).
export const Caption: React.FC<{t: string; o?: number; y?: number; under?: boolean; top?: boolean; maxW?: number; hold?: boolean; since?: number; plate?: boolean; credit?: boolean}> = ({t, o: o0 = 1, y = 34, under = false, top = false, maxW, hold = false, since, credit = false}) => { const f = useCurrentFrame(), o = SOURCE_TYPE.opacity * o0 * (hold ? 1 : SOURCE_RECEDE(since ?? f / FPS));
  if (credit) return <Credit t={t} o={o0} since={since} />;
  return (
  <div style={under ? {position: 'absolute', right: 56, top: 82, maxWidth: maxW ?? 1100, textAlign: 'right', ...SOURCE_TYPE, lineHeight: 1.35, color: MIST, opacity: o, whiteSpace: 'pre-wrap'}
    : top ? {position: 'absolute', left: 110, top: 184, maxWidth: maxW ?? W - 174, ...SOURCE_TYPE, lineHeight: 1.35, color: MIST, opacity: o, whiteSpace: 'pre-wrap'}
    : {position: 'absolute', left: 64, bottom: y, maxWidth: W - 128, ...SOURCE_TYPE, lineHeight: 1.35, color: MIST, opacity: o, whiteSpace: 'pre-wrap'}}>{onScreen(t)}</div>); };

// ---- the living ink web: nodes scattered in a region (rects), drifting, snapping each epoch; links form and break ----
export type LiveWeb = {x: Float32Array; y: Float32Array; c: Uint8Array; ph: Float32Array; cl: Int32Array; nb: Int32Array; n: number};
export const makeLive = (rects: {x: number; y: number; w: number; h: number}[], density = 1, seed = 7): LiveWeb => {
  const r = rng(seed), X: number[] = [], Y: number[] = [], C: number[] = [], P: number[] = [], CL: number[] = [];
  let k = 0;
  for (const b of rects) {
    const area = b.w * b.h, nC = Math.max(1, Math.round((area / 7000) * density));
    for (let q = 0; q < nC; q++, k++) {
      const ox = b.x + r() * b.w, oy = b.y + r() * b.h, R = Math.min(34, Math.max(6, Math.sqrt(area / nC) * 0.55)), dom = 1 + Math.floor(r() * (INKS.length - 1));
      const n = 6 + Math.floor(r() * 10);
      for (let i = 0; i < n; i++) {
        const a = r() * 6.283, d = Math.pow(r(), 0.7) * R;
        X.push(Math.min(b.x + b.w - 1, Math.max(b.x + 1, ox + Math.cos(a) * d * 1.2))); Y.push(Math.min(b.y + b.h - 1, Math.max(b.y + 1, oy + Math.sin(a) * d)));
        C.push(r() < 0.6 ? dom : r() < 0.5 ? 0 : Math.floor(r() * INKS.length)); P.push(r() * 1000); CL.push(k);
      }
    }
  }
  const n = X.length, nb = new Int32Array(n * 3).fill(-1);
  for (let i = 0; i < n; i++) {
    const best: [number, number][] = [];
    for (let j = Math.max(0, i - 40); j < Math.min(n, i + 40); j++) { if (j === i) continue; const d = (X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2; best.push([d * (CL[i] === CL[j] ? 1 : 3), j]); }
    best.sort((a, b) => a[0] - b[0]); for (let q = 0; q < 3 && q < best.length; q++) nb[i * 3 + q] = best[q][1];
  }
  return {x: Float32Array.from(X), y: Float32Array.from(Y), c: Uint8Array.from(C), ph: Float32Array.from(P), cl: Int32Array.from(CL), nb, n};
};
/** draw the web at time s (seconds); `inside` clips nodes; `alpha` fades; epochs hold then snap */
/** `amp` scales the drift and snap jumps; `relays` = bold relay paths per epoch. Returns the drawn (jittered) positions. */
export const drawLive = (ctx: CanvasRenderingContext2D, web: LiveWeb, s: number, inside: (x: number, y: number) => boolean = () => true, alpha = 1, relay = true, epochLen = 0.7, amp = 1, relays = 1) => {
  const {x, y, c, ph, nb, n} = web; if (alpha <= 0) return null;
  const ep = Math.floor(s / epochLen), te = s - ep * epochLen, k = snap(te / 0.17);
  const X = new Float32Array(n), Y = new Float32Array(n), ok = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    // drift (slow wobble) + a snap jump on some epochs
    const j0 = hash(i, ep - 1) < 0.25 ? 1 : 0, j1 = hash(i, ep) < 0.25 ? 1 : 0;
    const J = 7 * amp, ax = (hash(i * 3, ep - 1) - 0.5) * J * j0, ay = (hash(i * 5, ep - 1) - 0.5) * J * j0, bx = (hash(i * 3, ep) - 0.5) * J * j1, by = (hash(i * 5, ep) - 0.5) * J * j1;
    X[i] = x[i] + Math.sin(s * 0.9 + ph[i]) * 2.2 * amp + ax + (bx - ax) * k; Y[i] = y[i] + Math.cos(s * 0.7 + ph[i] * 1.3) * 2.2 * amp + ay + (by - ay) * k;
    ok[i] = inside(x[i], y[i]) ? 1 : 0;
  }
  ctx.lineWidth = 0.7;
  for (let pc = 0; pc < INKS.length; pc++) {
    ctx.strokeStyle = INKS[pc]; ctx.globalAlpha = alpha * (pc === 0 ? 0.18 : 0.42); ctx.beginPath();
    for (let i = 0; i < n; i++) {
      if (!ok[i] || c[i] !== pc) continue;
      for (let q = 0; q < 3; q++) {
        const j = nb[i * 3 + q]; if (j < 0 || !ok[j]) continue;
        const now = hash(i * 7 + q, ep) < 0.6, was = hash(i * 7 + q, ep - 1) < 0.6;
        let f = 0; if (now && was) f = 1; else if (now) f = snap(te / 0.25); else if (was) f = 1 - snap(te / 0.12); else continue;
        ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] + (X[j] - X[i]) * f, Y[i] + (Y[j] - Y[i]) * f);
      }
    }
    ctx.stroke();
  }
  for (let pc = 0; pc < INKS.length; pc++) {
    ctx.fillStyle = INKS[pc]; ctx.globalAlpha = alpha * (pc === 0 ? 0.55 : 1);
    for (let i = 0; i < n; i++) { if (!ok[i] || c[i] !== pc) continue; const w = pc === 0 ? 1.6 : 2.4 + (i % 3) * 0.6; ctx.fillRect(X[i] - w / 2, Y[i] - w / 2, w, w); }
  }
  if (relay) {             // one bold relay per epoch: 4-6 hops through visible nodes, drawn hop by hop
    const vis: number[] = []; for (let i = 0; i < n; i += 3) if (ok[i]) vis.push(i);
    if (vis.length > 8) for (let r = 0; r < relays; r++) {
      const sd = r * 977;
      let cur = vis[Math.floor(hash(91 + sd, ep) * vis.length)]; const path = [cur];
      for (let h = 0; h < 5; h++) { let best = -1, bd = 1e9; for (let t = 0; t < 24; t++) { const j = vis[Math.floor(hash(h * 31 + t + sd, ep * 7) * vis.length)]; if (path.includes(j)) continue; const d = Math.hypot(X[j] - X[cur], Y[j] - Y[cur]); if (d > 12 && d < bd) { bd = d; best = j; } } if (best < 0) break; path.push(best); cur = best; }
      const shown = Math.min(path.length - 1, Math.floor(te / 0.07));
      ctx.globalAlpha = alpha; ctx.strokeStyle = INKS[1 + ((ep + r * 2) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(X[path[0]], Y[path[0]]); for (let h = 1; h <= shown; h++) ctx.lineTo(X[path[h]], Y[path[h]]); ctx.stroke();
      for (let h = 0; h <= shown; h++) ctx.fillRect(X[path[h]] - 3.5, Y[path[h]] - 3.5, 7, 7);
    }
  }
  ctx.globalAlpha = 1;
  return {X, Y, ok};
};

// ---- the curve web (docs/design_curves.md): the living ink web bound to a growth curve, the film's one fill for machine curves.
// Nodes live in curve space: u = the x value (e.g. year), d = depth below the line (0 = on the line, 1 = the axis), biased
// toward the line so the web hugs it. Each frame they are mapped through the chart's own scales, so the fill moves with the line
// and every zoom (never lags); it is clipped to the area under the line up to the pen; a crest relay runs along the line into
// the pen. Columns thinner than `minH` px (crushed by a zoom-out) are left empty rather than smeared along the axis.
export type CurveWeb = {web: LiveWeb; u: Float32Array; d: Float32Array; near: Int32Array};
export const makeCurveWeb = (u0: number, u1: number, pxPerU = 250, density = 3, seed = 23, bias = 1.8): CurveWeb => {
  const H0 = 300, web = makeLive([{x: 0, y: 0, w: (u1 - u0) * pxPerU, h: H0}], density, seed);
  const u = new Float32Array(web.n), d = new Float32Array(web.n), nr: number[] = [];
  for (let i = 0; i < web.n; i++) { u[i] = u0 + web.x[i] / pxPerU; d[i] = Math.pow(web.y[i] / H0, bias); if (d[i] < 0.06) nr.push(i); }
  nr.sort((a, b) => u[a] - u[b]);
  return {web, u, d, near: Int32Array.from(nr)};
};
export type CurveWebOpts = {s: number; xOf: (u: number) => number; yLine: (u: number) => number; yBase: number; uStart: number; uEnd: number;
  alpha?: number; amp?: number; relays?: number; epochLen?: number; minH?: number; crest?: number};
export const drawCurveWeb = (ctx: CanvasRenderingContext2D, cw: CurveWeb, o: CurveWebOpts) => {
  const {web, u, d} = cw, n = web.n, a = o.alpha ?? 1; if (a <= 0.01 || o.uEnd <= o.uStart) return;
  const minH = o.minH ?? 6, X = new Float32Array(n), Y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (u[i] > o.uEnd || u[i] < o.uStart) { X[i] = -1e5; Y[i] = 0; continue; }
    const yl = o.yLine(u[i]), h = o.yBase - yl;
    if (h < minH) { X[i] = -1e5; Y[i] = 0; continue; }
    X[i] = o.xOf(u[i]); Y[i] = yl + 2 + d[i] * (h - 2);
  }
  // clip: the area under the line, from the start to the pen (1 px above the line so the top row of nodes sits on it)
  const xe = o.xOf(o.uEnd), x0 = o.xOf(o.uStart), step = Math.max(1e-4, (o.uEnd - o.uStart) / Math.max(8, Math.ceil((xe - x0) / 4)));
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0, o.yBase + 4);
  for (let x = o.uStart; x < o.uEnd; x += step) ctx.lineTo(o.xOf(x), o.yLine(x) - 1);
  ctx.lineTo(xe, o.yLine(o.uEnd) - 1); ctx.lineTo(xe + 1, o.yBase + 4); ctx.closePath(); ctx.clip();
  const r = drawLive(ctx, {...web, x: X, y: Y}, o.s, (x) => x > -1e4, a, true, o.epochLen ?? 0.7, o.amp ?? 1, o.relays ?? 1);
  // the crest: relays riding just under the line from the start into the pen, hop by hop through the near-line nodes
  const crests = o.crest ?? 2;
  if (r && crests > 0) {
    const hops: number[] = []; let lx = -1e9;
    for (let q = 0; q < cw.near.length; q++) { const i = cw.near[q]; if (!r.ok[i]) continue; if (r.X[i] - lx >= 22) { hops.push(i); lx = r.X[i]; } }
    if (hops.length > 4) for (let c = 0; c < crests; c++) {
      const cyc = o.s / 1.1 + c / crests, k = Math.floor(cyc), p = Math.pow(cyc - k, 0.85), head = Math.floor(p * (hops.length + 3));
      ctx.globalAlpha = a; ctx.strokeStyle = INKS[1 + ((k * 3 + c * 2) % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.4; ctx.beginPath();
      let first = true;
      for (let h = Math.max(0, head - 6); h <= Math.min(hops.length - 1, head); h++) { const i = hops[h]; first ? ctx.moveTo(r.X[i], r.Y[i]) : ctx.lineTo(r.X[i], r.Y[i]); first = false; }
      ctx.stroke();
      for (let h = Math.max(0, head - 6); h <= Math.min(hops.length - 1, head); h++) { const i = hops[h], w = h === head ? 8 : 6; ctx.fillRect(r.X[i] - w / 2, r.Y[i] - w / 2, w, w); }
    }
  }
  ctx.restore(); ctx.globalAlpha = 1;
};

// ember (human work): warm body with a hot top edge
export const drawEmber = (ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, a = 1) => {
  if (w <= 0 || h <= 0) return;
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x0, y0, x0, y0 + Math.max(h, 1)); g.addColorStop(0, EMBER[3]); g.addColorStop(Math.min(0.5, 14 / Math.max(h, 1)), EMBER[2]); g.addColorStop(0.6, EMBER[1]); g.addColorStop(1, EMBER[0]);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = EMBER[4]; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, Math.max(0, w - 2), Math.max(0, h - 2));
  ctx.globalAlpha = 1;
};

// a placeholder slot (to be swapped by another team's render): black, small label
export const Placeholder: React.FC<{label: string; note?: string}> = ({label, note}) => (
  <div style={{position: 'absolute', inset: 0, background: '#000'}}>
    <div style={{position: 'absolute', left: 64, top: 52, fontFamily: F_MACHINE, fontSize: 22, color: '#777'}}>{label}</div>
    {note && <div style={{position: 'absolute', left: 64, top: 86, fontFamily: F_MACHINE, fontSize: 16, color: '#555'}}>{note}</div>}
  </div>);
