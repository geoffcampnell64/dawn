// P2-003 → P2-006 · L39 "During the takeoff…" to "…leaders nobody elected": ONE continuous shot (10.6 -> 57.75 s), never cut.
// MINDS (10.6 -> 21.63): generation 1 spawns generation 2 ("trained mostly by the one before it"); four bold relays hand work
// across on their words: training data, practice tasks, grades, safety tests.
// LINEAGE (21.63 -> 51.99, docs/novelty_audit.md #4, approved 10 Dec): on "while people review" the same two minds glide down
// onto a linear 2027-28 time axis and the shot becomes a lineage you can read. ILLUSTRATIVE (caption says so). One beat per phrase:
//   "people review a small sample of what it produces"  batch 4: a flood of its outputs (documents, code, data; cool) pours onto a
//                                growing heap that spills against a desk where three people grab, hold up and tick one item each
//                                (warm) as fast as they can; counters: produced thousands, checked a handful (camera sits lower, F_*)
//   "If its goals have drifted slightly"                its goal line (DRIFT ink) slips a hair below…
//   "from what its makers intended"                     …the makers' intent (warm dashed), drawn from the makers at its left end
//   "that drift is built into everything it hands down" the hand-down carries training data, tasks, grades, tests in DRIFT ink
//   "and the new model learns it"                       generation 2 turns DRIFT; its goal sits further off
//   "Each generation arrives faster than any team of people can check the last"
//                                                       generations 3-10 land at shrinking gaps (5 months -> 2 weeks), output
//                                                       growing, people's review the same size; people still on generation 3
//   "Researchers call a system like that misaligned"    bracket on the newest gap: "misaligned"
//   "…no reason to expect the problem to be visible from outside"  the drift ink and goal line vanish: it all looks fine
//   "Even a model that does exactly what its makers intend"        the goal line lifts onto the intent line
//   "leaves open whose intentions those are"            the makers at the line's root: "whose intentions?"
//   "People have never agreed on what counts as good"   a crowd, each with its own dashed line of "good"
// MINDS again (51.99 -> 57.75): the minds glide back into the chain; "the first superintelligence" names the newest; on
// "the private company that built it" a boundary closes round everything; "whose leaders nobody elected".
// Style = abstract/Minds + Neural: black, the seven stark inks, hairlines forming and breaking, bold relays, hold then snap.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {Caption, DRIFT, EMB, W2, hash, smooth, snap, u01} from './kit';
import {buildPerson, drawPerson} from '../abstract/People';

const AT = W2(10.6);                                  // 12 Dec pacing: every Part time below was measured on the old timeline: W2 (fades keep their length)
const NG = 10;
// spawn times (Part s): gen 2 on "trained", then the accelerating run on "Each generation arrives faster … check the last"
const BORN = [-20, 13.0, 33.39, 34.0, 34.5, 34.95, 35.35, 35.7, 36.0, 36.3].map((b) => (b < 0 ? b : W2(b)));
const GR = Array.from({length: NG}, (_, i) => 175 + 9 * i);                       // each generation a little bigger
const GX = (() => { const x = [0]; for (let i = 1; i < NG; i++) x.push(x[i - 1] + (i === 1 ? 720 : 470)); return x; })();
const GY = Array.from({length: NG}, (_, i) => (i % 2 ? 40 : -30) * (i > 1 ? 1 : 0.4));
const RELAY_T = [16.99, 18.35, 18.99, 20.83].map(W2);                                     // data, tasks, grades, safety tests
const RELAY_L = ['training data', 'practice tasks', 'grades', 'safety tests'];
const RELAY_INK = [1, 3, 5, 6];
const CARRY_AT = W2(28.43), FENCE_AT = W2(54.27), SI_AT = W2(52.67), ELECT_AT = W2(56.15);

// ---- the lineage (illustrative) --------------------------------------------------------------------------------------
const L_IN0 = W2(21.63), L_IN1 = W2(22.75), L_OUT0 = W2(51.99), L_OUT1 = W2(53.0);
const lam = (t: number) => smooth(u01(t, L_IN0, L_IN1)) * (1 - smooth(u01(t, L_OUT0, L_OUT1)));
// the Minds-only marks (links, relays, people, labels) clear quickly as the lineage forms and return once the minds are home
const mOnly = (t: number) => (t < W2(40) ? 1 - smooth(u01(t, L_IN0, L_IN0 + 0.3)) : smooth(u01(t, L_OUT1 - 0.35, L_OUT1)));
// lineage camera: framed on generations 1-2, then pulled back to the whole axis as "Each generation arrives faster"
const lcam = (t: number) => { const u = smooth(u01(t, W2(32.91), W2(36.6))), fl = 1 - smooth(u01(t, F_OUT0, F_OUT0 + 0.95));
  return {s: 1.75 + (1 - 1.75) * u, cx: 560 + (960 - 560) * u, cy: 405 + 65 * fl + (540 - 405) * u}; };
const V = (t: number, x: number, y: number) => { const c = lcam(t); return {x: (x - c.cx) * c.s + W / 2, y: (y - c.cy) * c.s + H / 2, s: c.s}; };
const MON = [0, 5, 8.5, 11, 12.8, 14.1, 15.05, 15.75, 16.25, 16.7];               // months from Jan 2027 (gaps 5 -> ½)
const AX0 = 210, AX1 = 1650, AY = 760, IY = 380, YB = 540, PXM = (AX1 - AX0) / 18;   // YB: where output bars hang from
const gx = (i: number) => AX0 + MON[i] * PXM;
const RL = Array.from({length: NG}, (_, i) => 66 - 2.2 * i);                      // lineage mind size (drawMind R)
const OUT = Array.from({length: NG}, (_, i) => 34 * Math.pow(1.28, i)), REV = 13; // output grows; review stays the same
const DR = [8, 22, 42, 70, 106, 150, 205, 270, 345, 430].map((d) => d * 0.72);                        // goal offset below the intent line (px): compounding (review 5 N15)
const C_PEOPLE = W2(21.87), C_SAMPLE = W2(22.63), C_PRODUCES = W2(23.39), C_GOALS = W2(25.07), C_DRIFTED = W2(25.51), C_INTENDED = W2(26.59),
  C_MAKERS = W2(26.99), C_DRIFT = W2(28.43), C_EVERY = W2(29.63), C_LEARNS = W2(31.87), C_EACH = W2(32.91), C_FASTER = W2(34.32), C_TEAM = W2(35.23),
  C_CHECK = W2(36.11), C_SYSTEM = W2(38.19), C_MIS = W2(39.15), C_VISIBLE = W2(42.19), C_OUTSIDE = W2(42.59), C_EVEN = W2(43.79), C_EXACTLY = W2(44.75),
  C_WHOSE = W2(47.39), C_INTENTIONS = W2(47.75), C_PEOPLE2 = W2(49.27), C_AGREED = W2(49.83), C_GOOD = W2(50.59);
// drift offset of generation i at time t (px below the intent line); 0 while it still matches
const drOff = (i: number, t: number) => {
  const on = i === 0 ? smooth(u01(t, C_DRIFTED, C_DRIFTED + 0.7)) : i === 1 ? smooth(u01(t, C_LEARNS, C_LEARNS + 0.5)) : 1;
  return DR[i] * on * (1 - smooth(u01(t, C_EXACTLY - 0.15, C_EXACTLY + 0.85)));
};
// which ink a mind shows: drifted (foreign DRIFT ink) or its own. "Visible from outside": the drift does not show.
const driftedAt = (i: number, t: number) => {
  if (t >= C_OUTSIDE && t < L_OUT0) return false;
  return i === 0 ? t >= W2(25.9) : i === 1 ? t >= C_LEARNS : true;
};
// the generation people are still checking: generation 1 at first; from "Each generation" they move on at a person's pace
const checking = (t: number) => (t < W2(33.0) ? 0 : t < W2(35.0) ? 1 : 2);

// camera keyframes for the MINDS parts: Part time -> world centre and zoom (eased between)
const CAM: [number, number, number, number][] = [
  [W2(10.6), 0, 0, 1.18], [W2(12.7), 40, 0, 1.12], [W2(14.6), 360, 10, 0.98], [W2(32.6), 372, 10, 1.0],
  [W2(38.6), GX[NG - 1] / 2 + 15, 40, 0.318], [W2(57.8), GX[NG - 1] / 2 + 15, 40, 0.334],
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



// ---- lineage people and pages (canvas, lineage world units through V) -------------------------------------------------
// the makers: three figures at the root of the intent line; the crowd of "what counts as good": 18 more round them
const MK = {x: AX0 - 120, y: IY + 26};
const CROWD = Array.from({length: 18}, (_, p) => ({x: 34 + (p % 3) * 52 + (hash(p, 9) - 0.5) * 12, y: 190 + Math.floor(p / 3) * 92 + (p % 3) * 30, d: 0.25 * p + 0.6 * hash(p, 2), h: (hash(p, 3) - 0.5) * 520}));
// ---- the flood (batch 4): "while people review a small sample of what it produces" --------------------------------------
// Generation 1 pours out its work (documents, code, data tables: cool, machine) in a torrent that lands on a growing heap;
// three reviewers at a desk beside it grab one item each, hold it up, tick it (warm) and put it on a small checked stack,
// as fast as they can. The heap outgrows them, spills against their desk; the counters say it: produced thousands, checked a few.
const F_IN = W2(21.7), F_OUT0 = W2(24.95), F_OUT1 = W2(25.35);
const FLOOR = 640, PILE_X = 300, DESK = {x0: 548, x1: 790}, STACK_X = 770;
const SLOTS: [number, number][] = (() => { const a: [number, number, number][] = [];
  for (let r = 0; r < 18; r++) { const w = 380 - r * 20, n = Math.floor(w / 12); for (let q = 0; q < n; q++) a.push([PILE_X - w / 2 + (q + 0.5) * (w / n) + (hash(r, q) - 0.5) * 6, FLOOR - 6 - r * 9 + (hash(q, r) - 0.5) * 4, r + 2.5 * hash(q * 7 + r, 3)]); }
  for (let j = 0; j < 72; j++) { const r = Math.floor(j / 8); a.push([478 + (j % 8) * 9 + r * 3 + (hash(j, 8) - 0.5) * 5, FLOOR - 6 - r * 8, 21 + r + hash(j, 9)]); }   // the spill: it slides up against their desk
  return a.sort((p, q) => p[2] - q[2]).map(([x, y]) => [x, y] as [number, number]); })();
const emitT = (k: number) => F_IN + Math.pow(k / 115, 1 / 1.15);                       // the torrent speeds up
const produced = (t: number) => (t <= F_IN ? 0 : Math.floor(115 * Math.pow(t - F_IN, 1.15)));
const FLY = 0.55;
// one output: 0 document, 1 code, 2 data table; drawn centred at (x, y), sc px per world unit
const drawItem = (ctx: CanvasRenderingContext2D, kind: number, x: number, y: number, sc: number, rot: number, a: number, seed: number, tick = 0) => {
  const w = 18 * sc, h = 23 * sc;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
  if (kind === 0) { ctx.fillStyle = '#CFEFFA'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#4F7C8C'; for (let l = 0; l < 5; l++) ctx.fillRect(-w * 0.36, -h * 0.36 + l * h * 0.16, w * (l === 4 ? 0.4 : 0.72), Math.max(1, h * 0.05)); }
  else if (kind === 1) { ctx.fillStyle = '#0D2C38'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#3FA7C9'; ctx.lineWidth = Math.max(1, sc * 0.7); ctx.strokeRect(-w / 2, -h / 2, w, h);
    for (let l = 0; l < 5; l++) { ctx.fillStyle = l % 2 ? '#19E3A1' : '#8FE3FF'; const ind = (hash(seed, l) < 0.5 ? 0.12 : 0) * w; ctx.fillRect(-w * 0.36 + ind, -h * 0.36 + l * h * 0.16, w * (0.3 + 0.35 * hash(seed, l + 9)), Math.max(1, h * 0.05)); } }
  else { ctx.fillStyle = '#123848'; ctx.fillRect(-w / 2, -h / 2, w, h); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { ctx.fillStyle = hash(seed + r, q) < 0.3 ? '#8FE3FF' : '#2F6F84'; ctx.fillRect(-w * 0.38 + q * w * 0.27, -h * 0.38 + r * h * 0.2, w * 0.22, h * 0.14); } }
  if (tick > 0) { ctx.strokeStyle = EMB.hot; ctx.lineWidth = Math.max(1.6, sc * 1.6); ctx.lineCap = 'round'; ctx.globalAlpha = a * tick; ctx.beginPath(); ctx.moveTo(-w * 0.28, 0); ctx.lineTo(-w * 0.05, h * 0.24); ctx.lineTo(w * 0.34, -h * 0.3); ctx.stroke(); }
  ctx.restore();
};
// a reviewer's cycle (P s): reach into the heap, lift the item to the eye, tick it, drop it on the checked stack
const REV_P = 1.05, REV_T0 = W2(22.05);
const REVX = [600, 662, 724];
const revCycle = (i: number, t: number) => { const s = t - REV_T0 - i * 0.33; return s < 0 ? {n: 0, u: -1} : {n: Math.floor(s / REV_P), u: (s % REV_P) / REV_P}; };
export const checkedAt = (t: number) => [0, 1, 2].reduce((n, i) => n + revCycle(i, t).n, 0);
const floodScene = (ctx: CanvasRenderingContext2D, t: number, L: number, ppl: ReturnType<typeof buildPerson>[]) => {
  const fo = smooth(u01(t, F_IN - 0.1, F_IN + 0.3)) * (1 - smooth(u01(t, F_OUT0, F_OUT1))) * L;
  if (fo <= 0.01) return;
  const vs = V(t, 0, 0).s, N = produced(t), sp = {x: gx(0) + 38, y: IY + 34};
  // the heap (landed items), then the items in flight
  for (let k = 0; k < Math.min(N, SLOTS.length * 3); k++) {
    const te = emitT(k), u = (t - te) / FLY; if (u < 0) break;
    const sl = SLOTS[k % SLOTS.length], kind = Math.floor(hash(k, 21) * 3), rot = (hash(k, 22) - 0.5) * (u >= 1 ? 1.1 : 6 * u);
    if (k >= SLOTS.length && u >= 1) continue;                                       // past the spill: the heap just stays buried
    const uu = Math.min(1, u), x0 = sp.x + (hash(k, 23) - 0.5) * 30, y0 = sp.y + (hash(k, 24) - 0.5) * 20;
    const x = x0 + (sl[0] - x0) * uu, y = y0 + (sl[1] - y0) * uu * uu - 70 * Math.sin(Math.PI * uu) * (0.5 + hash(k, 25));
    const v = V(t, x, y); drawItem(ctx, kind, v.x, v.y, v.s, rot, fo * (u >= 1 ? 0.95 : 1), k);
  }
  // the desk (a plank), the reviewers and their checked stack
  const d0 = V(t, DESK.x0, FLOOR), d1 = V(t, DESK.x1, FLOOR);
  ctx.globalAlpha = fo; ctx.fillStyle = '#3A2A22'; ctx.fillRect(d0.x, d0.y, d1.x - d0.x, 7 * vs); ctx.fillStyle = '#5A3E30'; ctx.fillRect(d0.x, d0.y, d1.x - d0.x, 2 * vs);
  const nc = checkedAt(t);
  for (let q = 0; q < nc; q++) { const v = V(t, STACK_X + (hash(q, 31) - 0.5) * 6, FLOOR - 13 - q * 3.2); drawItem(ctx, Math.floor(hash(q, 32) * 3), v.x, v.y, v.s * 0.8, (hash(q, 33) - 0.5) * 0.2, fo, q + 900, 1); }
  REVX.forEach((rx, i) => {
    const c = revCycle(i, t), p = V(t, rx, FLOOR), h = 64 * vs, on = smooth(u01(t, W2(21.87) + i * 0.1, W2(22.2) + i * 0.1));
    if (on <= 0) return;
    let arm: {x: number; y: number; ext: number} | undefined, item: [number, number, number] | undefined, turn = -0.6, write = 0.2;
    if (c.u >= 0) {
      const grab = V(t, 520 + (hash(c.n, i) - 0.5) * 30, FLOOR - 30 - hash(i, c.n) * 40), eye = V(t, rx - 22, FLOOR - 54), stk = V(t, STACK_X, FLOOR - 20 - nc * 3.2);
      if (c.u < 0.28) { const e = smooth(c.u / 0.28); arm = {x: grab.x, y: grab.y, ext: e}; turn = -1; write = 0.1; }
      else if (c.u < 0.5) { const e = smooth((c.u - 0.28) / 0.22); const x = grab.x + (eye.x - grab.x) * e, y = grab.y + (eye.y - grab.y) * e; arm = {x, y, ext: 1}; item = [x, y, 0]; turn = -0.7; }
      else if (c.u < 0.78) { arm = {x: eye.x, y: eye.y, ext: 1}; item = [eye.x, eye.y, smooth((c.u - 0.6) / 0.12)]; write = 0.6 + 0.3 * Math.sin(c.u * 60); turn = -0.3 + 0.2 * Math.sin(c.u * 40); }
      else { const e = smooth((c.u - 0.78) / 0.22); const x = eye.x + (stk.x - eye.x) * e, y = eye.y + (stk.y - eye.y) * e; arm = {x, y, ext: 1 - 0.3 * e}; item = [x, y, 1]; turn = 0.8; }
    }
    drawPerson(ctx, ppl[i], t * 2.2, p.x, p.y, h, {alpha: fo * on, arm, turn, write});
    if (item) drawItem(ctx, Math.floor(hash(c.n * 3 + i, 41) * 3), item[0], item[1], vs * 1.2, -0.15, fo * on, c.n * 3 + i, item[2]);
  });
  ctx.globalAlpha = 1;
};
const lineagePeople = (ctx: CanvasRenderingContext2D, t: number, L: number, ppl: ReturnType<typeof buildPerson>[]) => {
  floodScene(ctx, t, L, ppl);
  // later, the reviewers again: still on an early generation while the lineage runs away from them
  const ro = smooth(u01(t, C_EACH, C_EACH + 0.4)) * (1 - smooth(u01(t, C_VISIBLE, C_VISIBLE + 0.4))) * L;
  if (ro > 0.01) {
    const p = {x: gx(checking(t)) - 150, y: IY - 105};
    [0, 1, 2].forEach((i) => { const v = V(t, p.x + 125 + i * 34, p.y); drawPerson(ctx, ppl[i], t, v.x, v.y, 46 * v.s, {alpha: ro, write: 0.3 * Math.max(0, Math.sin(t * 1.3 + i))}); });
  }
  // the makers, at the root of the intent line
  const mo = smooth(u01(t, C_INTENDED, C_INTENDED + 0.6)) * L;
  if (mo > 0.01) [0, 1, 2].forEach((i) => { const v = V(t, MK.x - 26 + i * 26, MK.y + (i === 1 ? -6 : 0)); drawPerson(ctx, ppl[3 + i], t, v.x, v.y, 40 * v.s, {alpha: mo}); });
  // the crowd: everyone with their own idea of good
  CROWD.forEach((c, k) => {
    const o = smooth(u01(t, C_PEOPLE2 + c.d * 0.12, C_PEOPLE2 + c.d * 0.12 + 0.3)) * L; if (o <= 0.01) return;
    const v = V(t, c.x, c.y); drawPerson(ctx, ppl[6 + k % 18], t, v.x, v.y, 40 * v.s, {alpha: o * 0.95, turn: hash(k, 6) - 0.5});
  });
  ctx.globalAlpha = 1;
};

export const Takeoff: React.FC<{at?: number}> = ({at = AT}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const ppl = useMemo(() => Array.from({length: 24}, (_, i) => buildPerson(700 + i)), []);
  const minds = useMemo(() => GR.map((R, i) => buildMind(4100 + i * 977, Math.round(300 + R * 3.4), Math.round(600 + R * 6), 70, true)), []);
  const dIdx = useMemo(() => minds.map(driftIndex), [minds]);
  const c = cam(t), L = lam(t), M = 1 - L;
  const sx = (x: number) => (x - c.x) * c.k + W / 2, sy = (y: number) => (y - c.y) * c.k + H / 2 + 20;
  // a mind's place: the Minds camera blended into its spot on the lineage
  const mpos = (i: number) => { const v = V(t, gx(i), IY + drOff(i, t)); return {x: sx(GX[i]) * M + v.x * L, y: sy(GY[i]) * M + v.y * L, R: GR[i] * 2.1 * c.k * M + RL[i] * v.s * L}; };
  const lpos = (i: number) => ({x: gx(i), y: IY + drOff(i, t), R: RL[i]});        // the same, in lineage world units
  const Mo = mOnly(t);
  const ep = Math.floor(t / 0.8), te = t - ep * 0.8;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const alive = (i: number) => t >= BORN[i];
    // hairline links between neighbouring generations: form and break each epoch (Minds)
    ctx.lineWidth = 1;
    if (Mo > 0.01) for (let i = 0; i + 1 < NG; i++) {
      if (!alive(i + 1)) continue;
      for (let q = 0; q < 5; q++) {
        if (hash(i * 31 + q, ep) > 0.55) continue;
        const k = snap(te / 0.17);
        const ax = GX[i] + (hash(i * 7 + q, ep * 3) - 0.5) * GR[i] * 0.9, ay = GY[i] + (hash(i * 5 + q, ep * 5) - 0.5) * GR[i] * 0.9;
        const bx = GX[i + 1] + (hash(i * 3 + q, ep * 7) - 0.5) * GR[i + 1] * 0.9, by = GY[i + 1] + (hash(i * 11 + q, ep * 11) - 0.5) * GR[i + 1] * 0.9;
        ctx.strokeStyle = INKS[Math.floor(hash(i + q, ep) * INKS.length)]; ctx.globalAlpha = 0.45 * Mo;
        ctx.beginPath(); ctx.moveTo(sx(ax), sy(ay)); ctx.lineTo(sx(ax + (bx - ax) * k), sy(ay + (by - ay) * k)); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // the bold relays: gen 1 -> gen 2 (four, on their words), then one per later generation. Alive: endpoints re-pick each epoch.
    const relay = (i: number, q: number, startT: number, ink: string) => {
      if (t < startT || Mo < 0.01) return;
      const hop = 4, pts = relayPts(i, q, ep);
      const shown = Math.min(hop, (t - startT) / 0.09);                     // drawn hop by hop as it first lands
      ctx.globalAlpha = Mo; ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = Math.max(2, 3 * Math.min(1, c.k * 1.4)); ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(sx(pts[0][0]), sy(pts[0][1]));
      for (let h = 1; h <= Math.ceil(shown); h++) { const p = pts[h - 1], n = pts[h], u = Math.min(1, shown - (h - 1)); ctx.lineTo(sx(p[0] + (n[0] - p[0]) * u), sy(p[1] + (n[1] - p[1]) * u)); }
      ctx.stroke();
      const w = Math.max(5, 10 * c.k);
      for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(sx(pts[h][0]) - w / 2, sy(pts[h][1]) - w / 2, w, w);
      ctx.globalAlpha = 1;
    };
    const carried = t >= CARRY_AT;
    RELAY_T.forEach((rt, q) => relay(0, q, rt, carried ? DRIFT : INKS[RELAY_INK[q]]));
    for (let i = 1; i + 1 < NG; i++) relay(i, 0, BORN[i + 1] - 0.15, DRIFT);
    // the minds (alive the whole time; on the lineage they sit on their goal line)
    for (let i = 0; i < NG; i++) {
      if (!alive(i)) continue;
      const p = mpos(i);
      drawWith(ctx, minds[i], dIdx[i], driftedAt(i, t), i === 0 ? t + 8 : t - BORN[i], p.x, p.y, p.R);
    }
    // LINEAGE: the film's people (abstract/People.tsx) and what generation 1 produces (review 5 N15: no bar graph, no bare dots)
    if (L > 0.005) lineagePeople(ctx, t, L, ppl);
    // the boundary: one private company, closing round everything
    if (t >= FENCE_AT) {
      const x0 = sx(GX[0] - 330), x1 = sx(GX[NG - 1] + 360), y0 = sy(-430), y1 = sy(560);
      const per = 2 * (x1 - x0 + y1 - y0), Ln = per * smooth(u01(t, FENCE_AT, FENCE_AT + 1.1));
      const segs: [number, number, number, number][] = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
      let left = Ln; ctx.strokeStyle = '#F5E6DE'; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5; ctx.beginPath();
      for (const [a, b, cc, d] of segs) { if (left <= 0) break; const len = Math.hypot(cc - a, d - b), u = Math.min(1, left / len); ctx.moveTo(a, b); ctx.lineTo(a + (cc - a) * u, b + (d - b) * u); left -= len; }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }, [f, minds]); // eslint-disable-line
  // labels (crisp type over the canvas)
  const lab = (x: number, y: number, txt: string, col: string, o: number, size = 24) => o > 0.005 && <div key={txt} style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap'}}>{txt}</div>;
  const fence = smooth(u01(t, FENCE_AT + 0.5, FENCE_AT + 1.3));
  const si = mpos(NG - 1);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {L > 0.005 && <Lineage t={t} L={L} mpos={lpos} />}
    {RELAY_T.map((rt, q) => lab(sx(GX[0] + (GX[1] - GX[0]) * (0.36 + 0.02 * q)), sy((GY[0] + GY[1]) / 2 + (q - 1.5) * 74) - 38, RELAY_L[q], t >= CARRY_AT ? '#9FEFFF' : INKS[RELAY_INK[q]], u01(t, rt, rt + 0.25) * (1 - u01(t, W2(26.6), W2(27.4))) * Mo, 24))}
    {lab(sx(GX[0]) - 40, sy(GY[0] - GR[0] * 1.45) - 30, 'generation 1', '#C9C2B6', u01(t, W2(10.8), W2(11.6)) * (1 - u01(t, W2(33.2) - 0.6, W2(33.2))) * Mo, 22)}
    {lab(sx(GX[1]) - 40, sy(GY[1] - GR[1] * 1.45) - 30, 'generation 2', '#C9C2B6', u01(t, W2(13.6), W2(14.2)) * (1 - u01(t, W2(33.2) - 0.6, W2(33.2))) * Mo, 22)}
    {lab(Math.min(si.x - 150, W - 470), si.y - si.R * 1.05 - 46, 'the first superintelligence', '#F5E6DE', smooth(u01(t, SI_AT, SI_AT + 0.4)) * Mo, 26)}
    {lab(sx(GX[0] - 330) + 4, sy(-430) - 44, 'one private company', '#F5E6DE', fence, 28)}
    {lab(sx(GX[0] - 330) + 4, sy(560) + 16, 'whose leaders nobody elected', '#F5E6DE', smooth(u01(t, ELECT_AT, ELECT_AT + 0.4)), 26)}
  </AbsoluteFill>;
};

// ---- the lineage overlay: axis, bars, goal and intent lines, labels (SVG; the minds themselves are on the canvas) -------
const Lineage: React.FC<{t: number; L: number; mpos: (i: number) => {x: number; y: number; R: number}}> = ({t, L, mpos}) => {
  const COOL = '#3FA7C9', COOL_G = '#8FE3FF', MIST = '#A8895C', WHITE = '#F5E6DE', STEEL = '#AFB7C2', HOT = EMB.hot;
  const born = BORN.map((b, i) => (i < 2 ? 1 : snap(u01(t, b, b + 0.35))));
  const last = born.reduce((k, b, i) => (b > 0 ? i : k), 0);
  const grow = (i: number) => (i < 2 ? smooth(u01(t, L_IN0 + 0.3, L_IN1 + 0.2)) : snap(u01(t, BORN[i] + 0.05, BORN[i] + 0.5)));
  const ax = smooth(u01(t, L_IN0 + 0.2, L_IN1)), axT = smooth(u01(t, W2(35.4), W2(36.2)));             // the dates arrive as the camera settles
  const fadeAt = (a: number, b: number) => smooth(u01(t, a, a + 0.35)) * (1 - smooth(u01(t, b, b + 0.4)));
  const outside = 1 - 0.85 * smooth(u01(t, C_VISIBLE, C_OUTSIDE + 0.2));                   // drift hidden from outside
  const goalVis = smooth(u01(t, C_GOALS, C_GOALS + 0.3)) * outside * (1 - smooth(u01(t, C_EXACTLY + 0.6, C_EXACTLY + 1.2)));
  const intent = smooth(u01(t, C_INTENDED, C_INTENDED + 0.7));                              // draws from the makers, left to right
  const lc0 = lcam(t);
  const mono = (x: number, y: number, s: string, col: string, o: number, size = 24, anchor: 'start' | 'middle' | 'end' = 'start', weight = 400) =>
    o > 0.005 && <text x={x} y={y} fill={col} fontFamily={F_MACHINE} fontSize={size / lc0.s} opacity={o} textAnchor={anchor} fontWeight={weight}>{s}</text>;
  const cw = (n: number, size: number) => n * 0.6 * size / lc0.s;                                 // width of n mono characters (world)
  const ticks = [[0, 'Jan 2027'], [6, 'Jul 2027'], [12, 'Jan 2028'], [18, 'Jul 2028']] as const;
  const gaps: [number, string, number][] = [[0, '5 months', C_FASTER], [1, '3½ months', C_FASTER + 0.15], [2, '2½ months', C_FASTER + 0.3], [8, '2 weeks', BORN[9]]];
  const kc = checking(t), kcx = gx(kc);
  const mk = {x: AX0 - 120, y: IY};                                                          // the makers, at the root of the intent line
  const nb = mpos(NG - 1), lc = lcam(t);
  return <><Caption top={64} o={ax * L} t="Illustrative, not simulation output: one mind = one model generation; spacing, sizes and drift are drawn to show the argument" />
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: L}}><g transform={`translate(${W / 2 - lc.cx * lc.s} ${H / 2 - lc.cy * lc.s}) scale(${lc.s})`}>
    {/* time axis (linear), the whole lineage on Jan 2027 - Jul 2028 */}
    <g opacity={axT}>
      <line x1={AX0} x2={AX1} y1={AY} y2={AY} stroke={MIST} strokeWidth={1} />
      {ticks.map(([m, s]) => <g key={m}><line x1={AX0 + m * PXM} x2={AX0 + m * PXM} y1={AY} y2={AY + 10} stroke={MIST} />{mono(AX0 + m * PXM, AY + 36, s, MIST, 1, 22, 'middle')}</g>)}
    </g>
    {/* the makers' intent: warm (people), dashed, drawn out of the makers */}
    <line x1={mk.x + 30} x2={mk.x + 30 + (AX1 + 60 - mk.x) * intent} y1={IY} y2={IY} stroke={HOT} strokeWidth={2} strokeDasharray="7 8" opacity={0.85} />
    {mono(gx(1) + 80, IY - 14, 'what its makers intended', HOT, fadeAt(C_MAKERS, C_EACH), 26)}
    {mono(AX1 + 60, IY - 75, 'what its makers intended', HOT, fadeAt(W2(36.3), C_EVEN - 0.3), 26, 'end')}
    {mono(AX1 + 60, IY - 75, 'what its makers intend, exactly', HOT, fadeAt(C_EXACTLY, C_WHOSE - 0.2), 26, 'end')}
    {mono(mk.x - 52, IY - 30, 'its makers', HOT, Math.max(fadeAt(C_INTENDED + 0.2, C_EACH), fadeAt(C_WHOSE, C_PEOPLE2 - 0.2)), 24)}
    {mono(mk.x - 20, IY + 96, 'whose intentions?', WHITE, fadeAt(C_INTENTIONS, C_PEOPLE2 - 0.2), 32)}
    {/* "People have never agreed on what counts as good": a crowd, each with its own line of good */}
    {CROWD.map((p, k) => { const o = smooth(u01(t, C_PEOPLE2 + p.d * 0.12, C_PEOPLE2 + p.d * 0.12 + 0.3)), ln = smooth(u01(t, C_AGREED + p.d * 0.1, C_AGREED + p.d * 0.1 + 0.9));
      return o > 0 && <g key={k} opacity={o * 0.9}>
        <path d={`M ${p.x + 16} ${p.y - 30} C ${p.x + 300} ${p.y - 30}, ${p.x + 500} ${IY + p.h * 0.3}, ${p.x + 16 + 1500 * ln} ${IY + p.h}`} fill="none" stroke={HOT} strokeWidth={1.6} strokeDasharray="5 7" opacity={0.75} /></g>; })}
    {mono(AX1 - 20, 196, 'what counts as good?', HOT, fadeAt(C_GOOD, L_OUT0), 26, 'end')}
    {/* what generation 1 produces (a stream of pages onto a heap, canvas) and the people reviewing one page of it */}
    {mono(REVX[0] - 30, 530, 'people review', HOT, fadeAt(C_PEOPLE, F_OUT0 - 0.2), 26)}
    {mono(REVX[0] - 30, 530 + cw(1, 26) * 2.3, 'a small sample', HOT, fadeAt(C_SAMPLE, F_OUT0 - 0.2), 26)}
    {mono(835, 590, 'what it produced  ' + (produced(t) * 7).toLocaleString('en-US'), COOL_G, fadeAt(C_SAMPLE + 0.2, F_OUT0 - 0.2), 24)}
    {mono(835, 590 + cw(1, 24) * 2.3, 'people checked    ' + checkedAt(t), HOT, fadeAt(C_SAMPLE + 0.2, F_OUT0 - 0.2), 24)}
    {mono(gx(kc) - 25, IY - 175, 'people: still checking generation ' + (kc + 1), HOT, fadeAt(C_CHECK, C_VISIBLE), 24)}
    {/* the gap between what it was meant to want and what it wants: it compounds at every hand-down */}
    <polygon points={[`${gx(0) - 95},${IY}`, `${gx(last)},${IY}`, ...MON.slice(0, last + 1).map((_, i) => `${gx(i)},${IY + drOff(i, t)}`).reverse(), `${gx(0) - 95},${IY + drOff(0, t)}`].join(' ')}
      fill={DRIFT} opacity={0.13 * goalVis} />
    {/* the goal line (DRIFT ink): through each mind; it slips a little further below the intent at each hand-down */}
    <g opacity={goalVis}>
      <polyline points={[`${gx(0) - 95},${IY + drOff(0, t)}`, ...MON.slice(0, last + 1).map((_, i) => `${gx(i)},${IY + drOff(i, t)}`)].join(' ')} fill="none" stroke={DRIFT} strokeWidth={2.2} opacity={0.95} />
      {mono(gx(0) + 78, IY + drOff(0, t) + 30, 'its goals', DRIFT, fadeAt(C_GOALS, C_EACH), 24)}
      {mono(gx(0) + 78 + cw(10, 24), IY + drOff(0, t) + 30, '· drifted slightly', DRIFT, fadeAt(C_DRIFTED + 0.3, C_EACH), 24)}
    </g>
    {/* hand-downs: arcs gen i -> i+1. The first carries everything it hands down, in the drift ink */}
    {MON.slice(0, NG - 1).map((_, i) => { const a = mpos(i), b = mpos(i + 1), o = i === 0 ? ax : born[i + 1]; if (o <= 0) return null;
      const h = Math.min(50, (b.x - a.x) * 0.45), col = i === 0 && t < C_DRIFT ? STEEL : DRIFT, op = i === 0 && t < C_DRIFT ? 0.5 : 0.8 * outside;
      return <path key={i} d={`M ${a.x + 8} ${a.y - 46} Q ${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 46 - h} ${b.x - 6} ${b.y - 42}`} fill="none" stroke={col} strokeWidth={i === 0 ? 2 : 1.4} opacity={op * o} />; })}
    {mono((gx(0) + gx(1)) / 2, IY - 100, 'trains', STEEL, fadeAt(L_IN1, C_DRIFT), 22, 'middle')}
    {RELAY_L.map((s, q) => mono((gx(0) + gx(1)) / 2, IY - 152 + q * 23, s, DRIFT, fadeAt(C_EVERY + q * 0.18, C_EACH), 22, 'middle'))}
    {mono((gx(0) + gx(1)) / 2, IY - 178, 'everything it hands down:', '#9FEFFF', fadeAt(C_DRIFT, C_EACH), 22, 'middle')}
    {mono(gx(1) + 50, IY + DR[1] + 40, 'generation 2 learns it', DRIFT, fadeAt(C_LEARNS, C_EACH + 0.3), 24)}
    {/* gaps between generations: months -> weeks */}
    {gaps.map(([i, s, at]) => { const o = smooth(u01(t, Math.max(at, BORN[i + 1], W2(35.6)), Math.max(at, BORN[i + 1], W2(35.6)) + 0.3)); return o > 0 && <g key={i} opacity={o}>
      <line x1={gx(i)} x2={gx(i + 1)} y1={AY + 62} y2={AY + 62} stroke={WHITE} strokeWidth={1} opacity={0.6} />
      <line x1={gx(i)} x2={gx(i)} y1={AY + 56} y2={AY + 68} stroke={WHITE} opacity={0.6} /><line x1={gx(i + 1)} x2={gx(i + 1)} y1={AY + 56} y2={AY + 68} stroke={WHITE} opacity={0.6} />
      {mono(i === 8 ? gx(i + 1) + 12 : (gx(i) + gx(i + 1)) / 2, i === 8 ? AY + 70 : AY + 92, s, WHITE, 1, 22, i === 8 ? 'start' : 'middle')}</g>; })}
    {/* the newest generation: direct labels */}
    {/* "a system like that": ring the newest; "misaligned": the gap between its goal and the intent */}
    <circle cx={nb.x} cy={nb.y} r={nb.R * 0.95} fill="none" stroke={WHITE} strokeWidth={1} opacity={0.6 * fadeAt(C_SYSTEM, C_VISIBLE)} />
    <g opacity={fadeAt(C_MIS, C_VISIBLE)}>
      <line x1={nb.x + 60} x2={nb.x + 60} y1={IY} y2={IY + DR[NG - 1]} stroke={DRIFT} strokeWidth={2} />
      <line x1={nb.x + 54} x2={nb.x + 66} y1={IY} y2={IY} stroke={DRIFT} strokeWidth={2} /><line x1={nb.x + 54} x2={nb.x + 66} y1={IY + DR[NG - 1]} y2={IY + DR[NG - 1]} stroke={DRIFT} strokeWidth={2} />
      {mono(nb.x + 76, IY + DR[NG - 1] / 2 + 12, 'misaligned', DRIFT, 1, 34)}
    </g>
    {/* "no reason to expect the problem to be visible from outside": what an outsider sees: every generation on target */}
    <g opacity={fadeAt(C_VISIBLE, C_EVEN)}>
      <rect x={AX0 - 120} y={IY + 22} width={AX1 - AX0 + 260} height={AY - IY - 30} fill="#000" opacity={0.8} />
      {MON.map((_, i) => <circle key={i} cx={gx(i)} cy={IY} r={RL[i] * 0.8} fill="none" stroke={STEEL} strokeWidth={1.2} opacity={0.7} />)}
    </g>
    {mono(1870, 200, 'seen from outside: every generation looks on target', STEEL, fadeAt(C_OUTSIDE, C_EVEN), 26, 'end')}
    {/* header */}
  </g></svg></>;
};
