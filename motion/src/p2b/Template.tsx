// P2-021 · L47 "The encryption episode is a useful template. A specific dangerous capability appeared, the government asked the
// labs to pause it, and the defences were upgraded while the rest of AI development carried on." (span 0 -> 11.02)
// Batch 4 (11 Dec): the capability tree is grown out of the film's node-mind network (nodeTree.ts): AI development is a steel
// trunk of nodes; each capability is a branch of nodes and hairline links (coding, language, mathematics, biology, robotics,
// two unnamed limbs), every one on its own clock with growth spurts, sprouting side shoots, cross-links re-routing each epoch
// and searches flooding out from the root until a pathway snaps bold. On "capability" a new branch (breaking encryption) races
// off low on the trunk toward the steel wall of the encryption in use; on "pause" the steel clamp closes on its leading tip:
// that branch's clock stops, it dims and pulses, its links stop re-routing. On "upgraded" the wall takes three new plates
// (post-quantum, NSA advisory 2 Dec 2026). The rest keeps growing past it. Slow push throughout.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, MIST, STEEL, WHITE, cue, smooth, snap, twos, u01, useCanvas, useT, ws} from './kit';
import {BranchSpec, drawClamp, drawForest, grow, mainAt} from './nodeTree';

const END = ws(11.02);
type P = [number, number];
const DANGER_COL = INKS[2], WALL_X = 1660, WALL_T = 470, WALL_B = 860, PAUSE_G = 0.7;
// [attach on trunk (0..1), end point, ink, growth from -> to (share of its steps), spurt rate, phase, label, label left]
const MAIN: [number, P, string, number, number, number, number, string, boolean][] = [
  [0.30, [380, 610], INKS[6], 0.50, 0.86, 1.3, 0.4, 'biology', true],
  [0.50, [330, 370], INKS[5], 0.55, 0.95, 2.1, 1.9, 'coding', true],
  [0.72, [620, 205], INKS[1], 0.58, 0.97, 1.6, 3.1, 'language', true],
  [0.82, [1230, 175], INKS[3], 0.45, 0.92, 1.1, 5.0, 'mathematics', false],
  [0.60, [1400, 360], INKS[0], 0.50, 0.92, 1.8, 2.4, 'robotics', false],
  [0.42, [1180, 560], INKS[5], 0.35, 0.80, 2.6, 4.1, '', false],
  [0.80, [700, 290], INKS[6], 0.40, 0.85, 1.4, 0.9, '', false],
  [0.66, [1090, 300], INKS[4], 0.30, 0.78, 2.0, 1.2, '', false],
];
const TRUNK_STEPS = 56, DANGER = MAIN.length + 1;
const SPECS: BranchSpec[] = [
  {ink: STEEL, root: [880, 860], dir: -Math.PI / 2, target: [868, 240], steps: TRUNK_STEPS, step: 11.5, seed: 4711, twig: 0.12, twigLen: 5, wander: 0.18},
  ...MAIN.map(([u, end, ink], k) => { const L = Math.hypot(end[0] - 880, end[1] - (860 - u * 620));
    return {ink, attach: {branch: 0, step: u * TRUNK_STEPS}, target: end, steps: Math.round(L / 9), step: 9, seed: 900 + k * 17, twig: 0.5, twigLen: 11} as BranchSpec; }),
  {ink: DANGER_COL, attach: {branch: 0, step: 0.14 * TRUNK_STEPS}, target: [1600, 720], steps: 80, step: 9, seed: 3301, twig: 0.5, twigLen: 8, wander: 0.3},
];

export const Template: React.FC = () => {
  const t = useT(0);
  const c = useMemo(() => ({cap: cue('L47', 'capability'), pause: cue('L47', 'pause'), up: cue('L47', 'upgraded'), rest: cue('L47', 'rest')}), []);
  const F = useMemo(() => grow(SPECS), []);
  // independent growth: each branch has its own spurts (monotonic: rate 1 + 0.8 cos)
  // visual tells C4 (14 Dec): the branches are a drawing, so their growth advances on twos (t2); the push and the sway stay on ones
  const t2 = twos(t);
  const g = (g0: number, g1: number, om: number, ph: number) => { const s = (x: number) => x + 0.8 * Math.sin(om * x + ph) / om; return g0 + (g1 - g0) * (s(t2) - s(0)) / (s(END) - s(0)); };
  const dSteps = SPECS[DANGER].steps;
  const gd = t2 < c.cap ? 0 : PAUSE_G * dSteps * Math.pow(Math.min(1, u01(t2, c.cap, c.pause)), 0.85) + 1;   // the dangerous branch: fast, then held
  const clock = [g(0.86, 1, 0.9, 0) * TRUNK_STEPS, ...MAIN.map(([, , , g0, g1, om, ph], k) => g(g0, g1, om, ph) * SPECS[k + 1].steps), gd];
  const clampK = snap(u01(t, c.pause - 0.08, c.pause + 0.18));
  const held = SPECS.map((_, b) => (b === DANGER ? smooth(u01(t, c.pause, c.pause + 0.4)) : 0));
  const push = 1 + 0.045 * t / END;
  const tip = useMemo(() => { const k = mainAt(F, DANGER, PAUSE_G * dSteps), k0 = mainAt(F, DANGER, PAUSE_G * dSteps - 2); return {x: F.x[k], y: F.y[k], ang: Math.atan2(F.y[k] - F.y[k0], F.x[k] - F.x[k0])}; }, [F, dSteps]);
  const canvas = useCanvas((ctx) => {
    ctx.translate(960, 540); ctx.scale(push, push); ctx.translate(-960, -540);
    ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(680, 862); ctx.lineTo(1080, 862); ctx.stroke(); ctx.globalAlpha = 1;
    // the encryption in use: a steel wall; three plates on "upgraded"
    ctx.fillStyle = STEEL; ctx.globalAlpha = 0.9; ctx.fillRect(WALL_X, WALL_T, 10, WALL_B - WALL_T);
    for (let k = 1; k <= 3; k++) { const p = snap(u01(t, c.up + 0.12 * (k - 1), c.up + 0.12 * (k - 1) + 0.3)); if (p <= 0) continue;
      ctx.globalAlpha = 0.9 * p; ctx.fillRect(WALL_X - 14 * k, WALL_T + 40 * (1 - p), 9, WALL_B - WALL_T); }
    ctx.globalAlpha = 1;
    const [PX, PY] = drawForest(ctx, F, {t, clock, held, inks: [INKS[0], INKS[1], INKS[5], INKS[6], INKS[3]], sway: 8, searches: 3});
    if (clampK > 0) { const k = mainAt(F, DANGER, PAUSE_G * dSteps); drawClamp(ctx, PX[k] + 6 * Math.cos(tip.ang), PY[k] + 6 * Math.sin(tip.ang), tip.ang, clampK, STEEL, 1.15); }
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  // labels sit by each branch's main line where it will have grown to by the middle of the shot (they move with the push)
  const labels = useMemo(() => MAIN.map(([, , ink, g0, g1, , , label, left], k) => { if (!label) return null; const i = mainAt(F, k + 1, g1 * SPECS[k + 1].steps); return {x: F.x[i], y: F.y[i], label, ink, left, k, full: g1 * SPECS[k + 1].steps}; }), [F]);
  const P = (x: number, y: number): P => [960 + (x - 960) * push, 540 + (y - 540) * push];
  const [tx, ty] = P(tip.x, tip.y);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="A template" sub="the encryption episode, late 2026" />
    <div style={{position: 'absolute', right: W - 860, top: 826, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>AI development</div>{/* G9: beside the trunk's base, not under it */}
    {labels.map((l) => { if (!l) return null; const [x, y] = P(l.x, l.y);
      return <div key={l.label} style={{position: 'absolute', ...(l.left ? {right: W - x + 34} : {left: x + 34}), top: y - 22, textShadow: '0 0 6px #000, 0 0 3px #000, 0 0 12px #000',
        fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: l.ink, whiteSpace: 'nowrap', opacity: 0.95 * a(0.2, 0.6) * smooth(u01(clock[l.k + 1] / l.full, 0.7, 0.86))}}>{l.label}</div>; })}
    <div style={{position: 'absolute', right: W - P(WALL_X + 10, 0)[0], top: P(0, WALL_T)[1] - 44, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>encryption in use</div>
    <Lab2 x={960} y={828} t="a dangerous capability" o={a(c.cap)} />
    <div style={{position: 'absolute', left: 960, top: 836, fontFamily: F_MACHINE, fontSize: 22, color: DANGER_COL, opacity: 0.9 * a(c.cap + 0.3), textShadow: HALO}}>breaking encryption</div>
    <Lab2 x={tx - 150} y={ty - 96} t="paused" o={a(c.pause)} />
    <div style={{position: 'absolute', left: tx - 150, top: ty - 92, opacity: a(c.pause + 0.3), fontFamily: F_MACHINE, fontSize: 22, color: MIST, lineHeight: 1.3, textShadow: HALO}}>the NSA asked two labs<br />to pause (New York Times)</div>
    <Lab2 x={P(WALL_X, 0)[0] - 60} y={530} t="defences upgraded" o={a(c.up - 0.1)} right />
    <div style={{position: 'absolute', right: W - P(WALL_X, 0)[0] + 60, top: 540, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: a(c.up + 0.3), whiteSpace: 'nowrap'}}>post-quantum encryption<br />(NSA advisory, 2 Dec 2026)</div>
    <Lab2 x={110} y={794} t="the rest of AI development carries on" o={a(c.rest)} />
    <Caption tr top={40} t="Illustrative: capabilities as branches of one network · sources: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times" o={a(0.3)} since={t - 0.3} />
  </AbsoluteFill>;
};

const HALO = '0 0 6px #000, 0 0 3px #000, 0 0 12px #000';
const Lab2: React.FC<{x: number; y: number; t: string; o: number; right?: boolean}> = ({x, y, t, o, right}) => (
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y - 34, opacity: o, textShadow: HALO, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: WHITE, whiteSpace: 'nowrap'}}>{t}</div>
);
