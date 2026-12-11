// P2-021 · L47 "The encryption episode is a useful template. A specific dangerous capability appeared, the government asked the
// labs to pause it, and the defences were upgraded while the rest of AI development carried on." (span 0 -> 11.18)
// N30 (review 5): a TREE of capabilities, not one tube. AI development is the trunk; each capability is a branch with its own
// growth spurts (coding, language, mathematics, biology, robotics), twigs sprouting as they go. On "capability" a new shoot
// (breaking encryption) springs off low on the trunk and races toward the steel wall of the encryption in use; the research
// page already seen in L43 slides in. On "pause" a steel clamp closes on its tip: that one branch stops, dimmed, pulsing.
// On "defences upgraded" the wall takes three new plates, with the NSA advisory page. On "the rest ... carried on" every
// other branch keeps growing past it. The steel clamp is the pause device P2-023 then turns into a rule.
// Strokes and buds, no nodes or hairline mesh (N14: the minds motif is kept for the minds themselves).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, MIST, PageCard, STEEL, WHITE, cue, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const END = 11.18;
type P = [number, number];
const bez = (a: P, b: P, c: P, d: P, u: number): P => { const v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; };
type Br = {par: number; u: number; P: [P, P, P, P]; w0: number; w1: number; col: string; g0: number; g1: number; om: number; ph: number; label?: string; lx?: number; ly?: number; right?: boolean};

const TRUNK: [P, P, P, P] = [[720, 950], [732, 760], [688, 520], [706, 290]];
const DANGER_COL = INKS[2], WALL_X = 1430, WALL_T = 480, WALL_B = 900, PAUSE_G = 0.7;
// the named capabilities: [attach on trunk, end point, bend, ink, growth from -> to, spurt rate, phase, label, label anchor]
const MAIN: [number, P, number, string, number, number, number, number, string, number, number, boolean][] = [
  [0.30, [380, 660], 60, INKS[6], 0.50, 0.86, 1.3, 0.4, 'biology', 360, 620, true],
  [0.50, [300, 440], 70, INKS[5], 0.58, 0.97, 2.1, 1.9, 'coding', 280, 400, true],
  [0.73, [470, 245], 40, INKS[1], 0.66, 0.99, 1.6, 3.1, 'language', 450, 200, true],
  [0.87, [935, 215], -50, INKS[3], 0.42, 0.92, 1.1, 5.0, 'mathematics', 958, 192, false],
  [0.60, [1065, 430], -70, INKS[0], 0.52, 0.93, 1.8, 2.4, 'robotics', 1088, 404, false],
];

const ctrl = (a: P, d: P, bend: number): [P, P, P, P] => {
  const dx = d[0] - a[0], dy = d[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = ny > 0 ? -1 : 1;  // bend upward
  return [a, [a[0] + dx * 0.3 + nx * bend * s, a[1] + dy * 0.3 + ny * bend * s - 30], [a[0] + dx * 0.7 + nx * bend * 0.5 * s, a[1] + dy * 0.7 + ny * bend * 0.5 * s - 10], d];
};

const build = () => {
  const r = rng(4711), br: Br[] = [];
  br.push({par: -1, u: 0, P: TRUNK, w0: 17, w1: 6, col: STEEL, g0: 0.80, g1: 1, om: 0.9, ph: 0});
  for (const [u, end, bend, col, g0, g1, om, ph, label, lx, ly, right] of MAIN) {
    const a = bez(...TRUNK, u), k = br.length;
    br.push({par: 0, u, P: ctrl(a, end, bend), w0: 8 - u * 3, w1: 2.4, col, g0, g1, om, ph, label, lx, ly, right});
    // twigs: alternate sides, leaning up, each with its own spurts
    for (let q = 0; q < 4; q++) {
      const tu = 0.28 + q * 0.17 + r() * 0.06, p0 = bez(...br[k].P, tu), p1 = bez(...br[k].P, tu + 0.02);
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (q % 2 ? 1 : -1) * (0.55 + r() * 0.35);
      const len = 70 + r() * 90, d: P = [p0[0] + Math.cos(ang) * len, p0[1] + Math.sin(ang) * len - 25];
      br.push({par: k, u: tu, P: ctrl(p0, d, 12 + r() * 14), w0: 3, w1: 1.1, col, g0: 0.1 + r() * 0.3, g1: 0.75 + r() * 0.25, om: 1 + r() * 1.6, ph: r() * 6});
    }
  }
  return br;
};

export const Template: React.FC = () => {
  const t = useT(0);
  const c = useMemo(() => ({cap: cue('L47', 'capability'), pause: cue('L47', 'pause'), def: cue('L47', 'defences'), up: cue('L47', 'upgraded'), rest: cue('L47', 'rest')}), []);
  const br = useMemo(build, []);
  // independent growth: each branch has its own spurts (monotonic: rate 1 + 0.8 cos)
  const grow = (b: Br) => { const s = (x: number) => x + 0.8 * Math.sin(b.om * x + b.ph) / b.om; return b.g0 + (b.g1 - b.g0) * (s(t) - s(0)) / (s(END) - s(0)); };
  const gd = t < c.cap ? 0 : PAUSE_G * Math.pow(Math.min(1, u01(t, c.cap, c.pause)), 0.85);     // the dangerous shoot: fast, then held
  const DP = useMemo(() => ctrl(bez(...TRUNK, 0.2), [1395, 690], 40), []);
  const clampK = snap(u01(t, c.pause - 0.08, c.pause + 0.18));
  const canvas = useCanvas((ctx) => {
    ctx.lineCap = 'round';
    // the ground
    ctx.strokeStyle = STEEL; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(520, 950); ctx.lineTo(920, 950); ctx.stroke(); ctx.globalAlpha = 1;
    // the encryption in use: a steel wall; three plates on "upgraded"
    ctx.fillStyle = STEEL; ctx.globalAlpha = 0.9; ctx.fillRect(WALL_X, WALL_T, 10, WALL_B - WALL_T);
    for (let k = 1; k <= 3; k++) { const p = snap(u01(t, c.up + 0.12 * (k - 1), c.up + 0.12 * (k - 1) + 0.3)); if (p <= 0) continue;
      ctx.globalAlpha = 0.9 * p; ctx.fillRect(WALL_X - 14 * k, WALL_T + 40 * (1 - p), 9, (WALL_B - WALL_T)); }
    ctx.globalAlpha = 1;
    const tipOf = (b: Br, g: number) => bez(...b.P, g);
    const stroke = (b: Br, g: number, alpha: number) => {
      const K = 36; let prev = b.P[0];
      ctx.strokeStyle = b.col; ctx.globalAlpha = alpha;
      for (let k = 1; k <= K; k++) { const u = g * k / K, p = bez(...b.P, u); ctx.lineWidth = b.w0 + (b.w1 - b.w0) * u;
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); prev = p; }
    };
    const G = br.map((b) => grow(b));
    br.forEach((b, i) => {
      if (b.par >= 0 && G[b.par] < b.u) return;                    // a twig waits for its branch to reach it
      const g = b.par > 0 ? Math.min(G[i], (G[b.par] - b.u) * 2.2) : G[i]; if (g <= 0.01) return;
      stroke(b, g, b.par > 0 ? 0.75 : 0.95);
      // the bud: bright while it grows, a small pulse on each spurt
      const tp = tipOf(b, g), sp = 0.5 + 0.5 * Math.cos(b.om * t + b.ph);
      ctx.globalAlpha = 1; ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(tp[0], tp[1], (b.par > 0 ? 2.4 : 4.2) + (b.par === 0 ? 1.6 * sp : 0), 0, 6.283); ctx.fill();
    });
    // the dangerous shoot
    if (gd > 0) {
      const held = t > c.pause + 0.15, dim = held ? 0.55 + 0.2 * Math.abs(Math.sin((t - c.pause) * 2.2)) : 1;
      stroke({par: 0, u: 0.2, P: DP, w0: 6, w1: 3, col: DANGER_COL, g0: 0, g1: 0, om: 1, ph: 0}, gd, dim);
      const tp = tipOf({P: DP} as Br, gd), t2 = tipOf({P: DP} as Br, gd - 0.01);
      ctx.globalAlpha = dim; ctx.fillStyle = DANGER_COL; ctx.beginPath(); ctx.arc(tp[0], tp[1], 6.5, 0, 6.283); ctx.fill();
      // the clamp: two steel jaws close across the tip, joined behind it
      if (clampK > 0) {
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
    <div style={{position: 'absolute', left: 720, top: 962, transform: 'translateX(-50%)', fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>AI development</div>
    {br.filter((b) => b.label).map((b) => <div key={b.label} style={{position: 'absolute', ...(b.right ? {right: W - b.lx!} : {left: b.lx}), top: b.ly! - 20,
      fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: b.col, whiteSpace: 'nowrap', opacity: 0.9 * smooth(u01(t, 0, 0.6))}}>{b.label}</div>)}
    <div style={{position: 'absolute', left: WALL_X + 24, top: WALL_T - 10, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>encryption in use</div>
    {/* the capability: the research page already seen in L43 slides in */}
    <PageCard src="paper/p2_anthropic_crypto_research_28jul_full.png" crop={[430, 20, 1060, 220]} w={500} x={1340 + 50 * (1 - snap(u01(t, c.cap + 0.2, c.cap + 0.9)))} y={300} o={a(c.cap + 0.2)} rot={-1.2} />
    <Lab2 x={880} y={792} t="a dangerous capability" o={a(c.cap)} />
    <div style={{position: 'absolute', left: 880, top: 842, fontFamily: F_MACHINE, fontSize: 22, color: DANGER_COL, opacity: 0.9 * a(c.cap + 0.3)}}>breaking encryption</div>
    <Lab2 x={1150} y={600} t="paused" o={a(c.pause)} right />
    <div style={{position: 'absolute', right: W - 1150, top: 650, opacity: a(c.pause + 0.3), fontFamily: F_MACHINE, fontSize: 22, color: MIST, textAlign: 'right', whiteSpace: 'nowrap'}}>the NSA asked two labs to pause (New York Times)</div>
    <Lab2 x={WALL_X + 24} y={700} t="defences upgraded" o={a(c.up - 0.1)} />
    <PageCard src="paper/p2_nsa_pqc_advisory_2dec_1080.png" crop={[150, 225, 1100, 140]} w={460} x={WALL_X + 24} y={780 + 30 * (1 - snap(u01(t, c.up, c.up + 0.6)))} o={a(c.up)} />
    <Lab2 x={1010} y={112} t="the rest of AI development carries on" o={a(c.rest)} />
    <Caption t="Pages already shown: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times · branches illustrative" o={a(0.3)} />
  </AbsoluteFill>;
};

const Lab2: React.FC<{x: number; y: number; t: string; o: number; right?: boolean}> = ({x, y, t, o, right}) => (
  <div style={{position: 'absolute', ...(right ? {right: W - x} : {left: x}), top: y - 34, opacity: o, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: WHITE, whiteSpace: 'nowrap'}}>{t}</div>
);
