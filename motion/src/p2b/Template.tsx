// P2-021 · L47 "The encryption episode is a useful template. A specific dangerous capability appeared, the government asked the
// labs to pause it, and the defences were upgraded while the rest of AI development carried on." (span 0 -> 11.18)
// N30 (review 5): a TREE of capabilities, not one tube. AI development is the trunk; each capability is a branch with its own
// growth spurts (coding, language, mathematics, biology, robotics, two unnamed limbs), twigs sprouting as they go. On
// "capability" a new shoot (breaking encryption) springs off low on the trunk and races toward the steel wall of the
// encryption in use. On "pause" a steel clamp closes on its tip: that one branch stops, dimmed, pulsing. On "upgraded" the
// wall takes three new plates (post-quantum, NSA advisory 2 Dec 2026). On "the rest ... carried on" every other branch keeps
// growing past it. The steel clamp is the pause device P2-023 turns into a rule. No page cards (both pages were already
// shown in L43 / P2-015: no reuse). Strokes and buds, no nodes or hairline mesh (N14).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, MIST, STEEL, WHITE, cue, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const END = 11.18;
type P = [number, number];
export const bez = (a: P, b: P, c: P, d: P, u: number): P => { const v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; };
type Br = {par: number; u: number; P: [P, P, P, P]; w0: number; w1: number; col: string; g0: number; g1: number; om: number; ph: number; label?: string; lu?: number; right?: boolean};

const TRUNK: [P, P, P, P] = [[760, 900], [774, 700], [728, 470], [748, 250]];
const DANGER_COL = INKS[2], WALL_X = 1660, WALL_T = 470, WALL_B = 880, PAUSE_G = 0.7;
// [attach on trunk, end point, bend, ink, growth from -> to, spurt rate, phase, label, label point along the branch, label left]
const MAIN: [number, P, number, string, number, number, number, number, string, number, boolean][] = [
  [0.30, [300, 600], 60, INKS[6], 0.55, 0.88, 1.3, 0.4, 'biology', 0.62, true],
  [0.50, [250, 360], 70, INKS[5], 0.60, 0.97, 2.1, 1.9, 'coding', 0.6, true],
  [0.70, [520, 215], 40, INKS[1], 0.66, 0.99, 1.6, 3.1, 'language', 0.55, true],
  [0.80, [1030, 150], -50, INKS[3], 0.48, 0.93, 1.1, 5.0, 'mathematics', 0.62, false],
  [0.62, [1180, 380], -70, INKS[0], 0.55, 0.94, 1.8, 2.4, 'robotics', 0.62, false],
  [0.40, [960, 585], -40, INKS[5], 0.35, 0.80, 2.6, 4.1, '', 0, false],
  [0.78, [560, 300], 30, INKS[6], 0.40, 0.85, 1.4, 0.9, '', 0, false],
];

export const ctrl = (a: P, d: P, bend: number): [P, P, P, P] => {
  const dx = d[0] - a[0], dy = d[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = ny > 0 ? -1 : 1;   // bend upward
  return [a, [a[0] + dx * 0.3 + nx * bend * s, a[1] + dy * 0.3 + ny * bend * s - 30], [a[0] + dx * 0.7 + nx * bend * 0.5 * s, a[1] + dy * 0.7 + ny * bend * 0.5 * s - 10], d];
};

const build = () => {
  const r = rng(4711), br: Br[] = [];
  br.push({par: -1, u: 0, P: TRUNK, w0: 24, w1: 7, col: STEEL, g0: 0.82, g1: 1, om: 0.9, ph: 0});
  // twigs: alternate sides, leaning up, each with its own spurts; a second order on the longer ones
  const twigs = (k: number, n: number, lmin: number, lvar: number, w0: number, depth: number) => {
    for (let q = 0; q < n; q++) {
      const tu = 0.22 + q * (0.66 / n) + r() * 0.06, p0 = bez(...br[k].P, tu), p1 = bez(...br[k].P, tu + 0.02);
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (q % 2 ? 1 : -1) * (0.5 + r() * 0.4);
      const len = lmin + r() * lvar, d: P = [p0[0] + Math.cos(ang) * len, p0[1] + Math.sin(ang) * len - 20];
      const j = br.length;
      br.push({par: k, u: tu, P: ctrl(p0, d, 8 + r() * 14), w0, w1: 1, col: br[k].col, g0: 0.1 + r() * 0.3, g1: 0.75 + r() * 0.25, om: 1 + r() * 1.6, ph: r() * 6});
      if (depth > 1 && len > 110) twigs(j, 2, 30, 40, 1.6, depth - 1);
    }
  };
  for (const [u, end, bend, col, g0, g1, om, ph, label, lu, right] of MAIN) {
    const k = br.length;
    br.push({par: 0, u, P: ctrl(bez(...TRUNK, u), end, bend), w0: 11 - u * 4, w1: 2.6, col, g0, g1, om, ph, label: label || undefined, lu, right});
    twigs(k, 5, 80, 110, 3.2, 2);
  }
  return br;
};

export const Template: React.FC = () => {
  const t = useT(0);
  const c = useMemo(() => ({cap: cue('L47', 'capability'), pause: cue('L47', 'pause'), up: cue('L47', 'upgraded'), rest: cue('L47', 'rest')}), []);
  const br = useMemo(build, []);
  const DP = useMemo(() => ctrl(bez(...TRUNK, 0.16), [1470, 690], 50), []);
  // independent growth: each branch has its own spurts (monotonic: rate 1 + 0.8 cos)
  const grow = (b: Br) => { const s = (x: number) => x + 0.8 * Math.sin(b.om * x + b.ph) / b.om; return b.g0 + (b.g1 - b.g0) * (s(t) - s(0)) / (s(END) - s(0)); };
  const gd = t < c.cap ? 0 : PAUSE_G * Math.pow(Math.min(1, u01(t, c.cap, c.pause)), 0.85);     // the dangerous shoot: fast, then held
  const clampK = snap(u01(t, c.pause - 0.08, c.pause + 0.18));
  const canvas = useCanvas((ctx) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(560, 900); ctx.lineTo(960, 900); ctx.stroke(); ctx.globalAlpha = 1;
    // the encryption in use: a steel wall; three plates on "upgraded"
    ctx.fillStyle = STEEL; ctx.globalAlpha = 0.9; ctx.fillRect(WALL_X, WALL_T, 10, WALL_B - WALL_T);
    for (let k = 1; k <= 3; k++) { const p = snap(u01(t, c.up + 0.12 * (k - 1), c.up + 0.12 * (k - 1) + 0.3)); if (p <= 0) continue;
      ctx.globalAlpha = 0.9 * p; ctx.fillRect(WALL_X - 14 * k, WALL_T + 40 * (1 - p), 9, WALL_B - WALL_T); }
    ctx.globalAlpha = 1;
    const stroke = (P4: [P, P, P, P], w0: number, w1: number, col: string, g: number, alpha: number) => {
      const K = 36; let prev = P4[0];
      ctx.strokeStyle = col; ctx.globalAlpha = alpha;
      for (let k0 = 0; k0 < K; k0 += 6) {          // a few long runs (not short segments): a dimmed branch stays one even stroke
        ctx.lineWidth = w0 + (w1 - w0) * g * (k0 + 3) / K; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]);
        for (let k = k0 + 1; k <= Math.min(K, k0 + 6); k++) { prev = bez(...P4, g * k / K); ctx.lineTo(prev[0], prev[1]); }
        ctx.stroke(); }
    };
    // shown growth: a branch or twig waits for its parent's shown tip to pass it (parents come first in the list)
    const E: number[] = [];
    br.forEach((b, i) => { const g = grow(b); E[i] = b.par < 0 ? g : E[b.par] < b.u ? 0 : Math.min(g, (E[b.par] - b.u) * (b.par > 0 ? 2.2 : 4)); });
    br.forEach((b, i) => {
      const g = E[i]; if (g <= 0.01) return;
      stroke(b.P, b.w0, b.w1, b.col, g, b.par > 0 ? 0.75 : 0.95);
      const tp = bez(...b.P, g), sp = 0.5 + 0.5 * Math.cos(b.om * t + b.ph);       // the bud: a small pulse on each spurt
      ctx.globalAlpha = 1; ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(tp[0], tp[1], (b.par > 0 ? 2.4 : 4.2) + (b.par === 0 ? 1.6 * sp : 0), 0, 6.283); ctx.fill();
    });
    // the dangerous shoot
    if (gd > 0) {
      const held = t > c.pause + 0.15, dim = held ? 0.55 + 0.2 * Math.abs(Math.sin((t - c.pause) * 2.2)) : 1;
      stroke(DP, 10, 5, DANGER_COL, gd, dim);
      const tp = bez(...DP, gd), t2 = bez(...DP, gd - 0.01);
      ctx.globalAlpha = dim; ctx.fillStyle = DANGER_COL; ctx.beginPath(); ctx.arc(tp[0], tp[1], 8, 0, 6.283); ctx.fill();
      if (clampK > 0) {                                              // the clamp: two steel jaws close across the tip, joined behind it
        const ang = Math.atan2(tp[1] - t2[1], tp[0] - t2[0]), gap = 34 - 22 * clampK;
        ctx.save(); ctx.translate(tp[0], tp[1]); ctx.rotate(ang); ctx.globalAlpha = clampK; ctx.fillStyle = STEEL;
        ctx.fillRect(-4, -gap - 20, 12, 20); ctx.fillRect(-4, gap, 12, 20); ctx.fillRect(8, -gap - 20, 6, 2 * gap + 40);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="A template" sub="the encryption episode, late 2026" />
    <div style={{position: 'absolute', right: W - 734, top: 846, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>AI development</div>{/* G9: beside the trunk's base, not under it */}
    {br.filter((b) => b.label).map((b) => { const [lx, ly] = b.P[3], near = smooth(u01(Math.min(grow(b), (grow(br[0]) - b.u) * 4) / b.g1, 0.45, 0.6));
      return <div key={b.label} style={{position: 'absolute', ...(b.right ? {right: W - lx + 14} : {left: lx + 14}), top: ly - 20, textShadow: '0 0 6px #000, 0 0 3px #000, 0 0 12px #000',
        fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: b.col, whiteSpace: 'nowrap', opacity: 0.95 * near}}>{b.label}</div>; })}
    <div style={{position: 'absolute', right: W - WALL_X - 10, top: WALL_T - 44, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>encryption in use</div>
    <Lab2 x={930} y={840} t="a dangerous capability" o={a(c.cap)} />
    <div style={{position: 'absolute', left: 930, top: 848, fontFamily: F_MACHINE, fontSize: 22, color: DANGER_COL, opacity: 0.9 * a(c.cap + 0.3)}}>breaking encryption</div>
    <Lab2 x={1330} y={690} t="paused" o={a(c.pause)} />
    <div style={{position: 'absolute', left: 1330, top: 700, opacity: a(c.pause + 0.3), fontFamily: F_MACHINE, fontSize: 22, color: MIST, whiteSpace: 'nowrap'}}>the NSA asked<br />two labs to pause<br />(New York Times)</div>
    <Lab2 x={WALL_X - 60} y={540} t="defences upgraded" o={a(c.up - 0.1)} right />
    <div style={{position: 'absolute', right: W - WALL_X + 60, top: 550, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: a(c.up + 0.3), whiteSpace: 'nowrap'}}>post-quantum encryption<br />(NSA advisory, 2 Dec 2026)</div>
    <Lab2 x={1190} y={120} t="the rest of AI development carries on" o={a(c.rest)} />
    <Caption tr top={40} t="Illustrative: capabilities as branches · sources: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times" o={a(0.3)} />
  </AbsoluteFill>;
};

const Lab2: React.FC<{x: number; y: number; t: string; o: number; right?: boolean}> = ({x, y, t, o, right}) => (
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y - 34, opacity: o, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: WHITE, whiteSpace: 'nowrap'}}>{t}</div>
);
