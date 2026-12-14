// P2-023 · L47 "The harder job is writing rules that trigger pauses like this as a matter of course, with room for a broader
// slowdown whenever the safety tools aren't ready." (span 23.68 -> 32.16). N32 (review 5): no minds, no nodes.
// A rule card and the mechanism it drives. Five capability stems (the tree's branches, straightened) climb toward a
// danger line, sap pulses rising in each. "writing rules": rule 1 types onto the card (IF a capability crosses its danger
// line / THEN pause that branch until defences are ready). "trigger pauses like this": breaking encryption crosses the line,
// rule 1 lights and the same steel clamp as P2-021 snaps on its tip, by itself. "as a matter of course": biology crosses, the
// rule fires again, the clamp closes again: routine. "broader slowdown": rule 2 types (IF the safety tools aren't ready /
// THEN slow everything); a dial for the pace of all AI development swings from full toward slow and every stem's sap and
// growth visibly crawl. "safety tools aren't ready": a steel gauge sits below its ready mark; rule 2 lights. Illustrative.
// Batch 4 (11 Dec): the stems are now the same node-tree render as P2-021 (nodeTree.ts): a steel trunk of nodes fans into five
// capability branches of nodes and hairline links, growing (side shoots, cross-links re-routing, searches finding pathways)
// toward the danger line. Each branch that reaches it is clamped right there and stops (encryption on "trigger", biology on
// "course"); after "broader slowdown" every branch's clock runs at 0.28. The danger line is a solid hairline (no dashes).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, Lab, MIST, STEEL, WHITE, cue, smooth, snap, u01, useCanvas, useT, ws} from './kit';
import {BranchSpec, crossNode, crossStep, drawClamp, drawForest, grow} from './nodeTree';

const AT = ws(23.52);                        // 11 Dec L47 re-take ("The harder" at 23.60; was 23.68)
const BASE = 830, LINE = 290, X0 = 990, X1 = 1740;   // G9: labels end above y 880
// branches: target x on the line, label, ink, crossing cue (or null)
const STEMS: {x: number; label: string; col: string; cross: null | [string, number]}[] = [
  {x: 1030, label: 'coding', col: INKS[5], cross: null},
  {x: 1200, label: 'breaking encryption', col: INKS[2], cross: ['trigger', 1]},
  {x: 1375, label: 'language', col: INKS[1], cross: null},
  {x: 1550, label: 'biology', col: INKS[6], cross: ['course', 1]},
  {x: 1715, label: 'robotics', col: INKS[0], cross: null},
];
const TR = 19;
const SPECS: BranchSpec[] = [
  {ink: STEEL, root: [1370, BASE], dir: -Math.PI / 2, target: [1370, 640], steps: TR, step: 9.5, seed: 61, twig: 0.15, twigLen: 4, wander: 0.15},
  ...STEMS.map((s, k) => ({ink: s.col, attach: {branch: 0, step: TR - 1 - [6, 2, 0, 2, 6][k]}, target: [s.x, 200] as [number, number], steps: 70, step: 8.5, seed: 120 + 31 * k, twig: 0.5, twigLen: 7, wander: 0.22,
    keep: s.cross ? (p: [number, number]) => p[0] > X0 - 40 && p[0] < X1 + 60 : (p: [number, number]) => p[1] > LINE + 10 && p[0] > X0 - 40 && p[0] < X1 + 60})),
];
const R1 = ['IF   a capability crosses its danger line', 'THEN pause that branch until defences are ready'];
const R2 = ['IF   the safety tools aren\'t ready', 'THEN slow everything down'];
const CARD = {x: 110, y: 214, w: 850};
const DIAL = {x: 330, y: 790, r: 150};

export const Gate: React.FC = () => {
  const t = useT(AT);
  const c = useMemo(() => ({writ: cue('L47', 'writing'), trig: cue('L47', 'trigger'), course: cue('L47', 'course'), broad: cue('L47', 'broader'),
    slow: cue('L47', 'slowdown'), safety: cue('L47', 'safety'), arent: cue('L47', 'aren'), ready: cue('L47', 'ready')}), []);
  const S0 = c.broad + 0.3, tau = (x: number) => x - 0.72 * Math.max(0, x - S0);        // the slowdown: every branch's clock at 0.28
  const F = useMemo(() => grow(SPECS), []);
  const END = cue('L47', 'December') - 0.2;
  const stems = useMemo(() => STEMS.map((s, k) => {
    if (!s.cross) return {...s, at: Infinity, s0: 14 + 5 * (k % 2), sStar: Infinity, node: -1};
    const sStar = crossStep(F, k + 1, LINE); return {...s, at: cue('L47', s.cross[0], s.cross[1]) + 0.05, s0: 0.55 * sStar, sStar, node: crossNode(F, k + 1, LINE)};
  }), [F]);
  const clockOf = (k: number, x: number) => { const s = stems[k];
    if (s.cross) return Math.min(s.sStar, s.s0 + (s.sStar - s.s0) * (x - AT) / (s.at - AT));
    return s.s0 + (40 - s.s0) * (tau(x) - AT) / (tau(END) - AT); };
  const clock = [TR + 1, ...stems.map((_, k) => clockOf(k, t))];
  const fired = stems.map((s) => snap(u01(t, s.at, s.at + 0.22)));
  const held = [0, ...fired.map((f) => smooth(f))];
  const pace = 0.92 - 0.62 * smooth(u01(t, c.slow, c.slow + 1.3));
  const canvas = useCanvas((ctx) => {
    ctx.lineCap = 'round';
    // the danger line (solid hairline)
    ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(X0 - 40, LINE); ctx.lineTo(X1 + 40, LINE); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1155, BASE + 2); ctx.lineTo(1555, BASE + 2); ctx.stroke(); ctx.globalAlpha = 1;
    const [PX, PY] = drawForest(ctx, F, {t: tau(t), clock, held, inks: [INKS[0], INKS[1], INKS[5], INKS[6]], sway: 6, searches: 3});
    stems.forEach((s, k) => {
      if (fired[k] <= 0 || s.node < 0) return;
      drawClamp(ctx, PX[s.node], PY[s.node] - 4, -Math.PI / 2, fired[k], STEEL, 1.4);
      const fl = 1 - u01(t, s.at, s.at + 0.8); if (fl > 0) { ctx.globalAlpha = fl; ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PX[s.node] - 70, LINE); ctx.lineTo(PX[s.node] + 70, LINE); ctx.stroke(); ctx.globalAlpha = 1; }
    });
    // the dial: the pace of all AI development
    const dO = smooth(u01(t, c.broad - 0.1, c.broad + 0.4));
    if (dO > 0) {
      ctx.globalAlpha = dO; ctx.strokeStyle = STEEL; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(DIAL.x, DIAL.y, DIAL.r, Math.PI, 2 * Math.PI); ctx.stroke();
      for (let q = 0; q <= 10; q++) { const an = Math.PI + Math.PI * q / 10, r0 = DIAL.r - (q % 5 ? 12 : 22);
        ctx.beginPath(); ctx.moveTo(DIAL.x + Math.cos(an) * r0, DIAL.y + Math.sin(an) * r0); ctx.lineTo(DIAL.x + Math.cos(an) * DIAL.r, DIAL.y + Math.sin(an) * DIAL.r); ctx.stroke(); }
      const an = Math.PI + Math.PI * pace;
      ctx.strokeStyle = WHITE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(DIAL.x, DIAL.y); ctx.lineTo(DIAL.x + Math.cos(an) * (DIAL.r - 18), DIAL.y + Math.sin(an) * (DIAL.r - 18)); ctx.stroke();
      ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(DIAL.x, DIAL.y, 8, 0, 6.283); ctx.fill();
    }
    // the safety tools: a steel gauge below its ready mark
    const gO = smooth(u01(t, c.safety - 0.1, c.safety + 0.3));
    if (gO > 0) {
      const x0 = 590, x1 = 900, y = 760, lvl = x0 + (x1 - x0) * (0.18 + 0.22 * smooth(u01(t, c.safety, c.ready + 0.6))), mark = x0 + (x1 - x0) * 0.8;
      ctx.globalAlpha = gO; ctx.strokeStyle = STEEL; ctx.lineWidth = 1.2; ctx.strokeRect(x0, y - 10, x1 - x0, 20);
      ctx.fillStyle = STEEL; ctx.fillRect(x0 + 3, y - 7, lvl - x0 - 6, 14);
      ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mark, y - 24); ctx.lineTo(mark, y + 24); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  // typing: each line is laid out in full and revealed left to right (no reflow; the text never changes size)
  const typed = (s: string, a0: number, a1: number) => <span style={{clipPath: `inset(0 ${100 * (1 - u01(t, a0, a1))}% 0 0)`, display: 'inline-block'}}>{s}</span>;
  const fire1 = Math.max(...stems.map((s) => (t > s.at && t < s.at + 1.0 ? 1 - u01(t, s.at + 0.3, s.at + 1.0) : 0)));
  const fire2 = a(c.arent, 0.3);
  const nFired = stems.filter((s) => t > s.at).length;
  const ruleRow = (lines: string[], a0: number, a1: number, lit: number, n: number, y: number) => <div style={{position: 'absolute', left: 24, top: y, right: 24, padding: '6px 10px',
    background: `rgba(175,183,194,${0.22 * lit})`, fontFamily: F_MACHINE, fontSize: 26, lineHeight: 1.45, color: WHITE}}>
    <span style={{position: 'absolute', left: -2, top: 6, color: MIST, opacity: u01(t, a0 - 0.2, a0)}}>{n}</span>
    <div style={{marginLeft: 26}}>{typed(lines[0], a0, a0 + (a1 - a0) * 0.45)}</div>
    <div style={{marginLeft: 26}}>{typed(lines[1], a0 + (a1 - a0) * 0.5, a1)}</div>
  </div>;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Pauses as a matter of course" sub="illustrative" />
    <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 300, background: '#151922', outline: '1px solid rgba(175,183,194,0.45)'}}>
      <div style={{position: 'absolute', left: 24, top: 16, fontFamily: F_MACHINE, fontSize: 22, letterSpacing: 4, color: MIST}}>RULES</div>
      {ruleRow(R1, c.writ, c.writ + 1.0, fire1, 1, 58)}
      {ruleRow(R2, c.broad, c.broad + 1.2, fire2, 2, 170)}
      {nFired > 0 && <div style={{position: 'absolute', right: 24, top: 16, fontFamily: F_MACHINE, fontSize: 22, color: WHITE}}>rule 1 fired: {nFired}×</div>}
    </div>
    <div style={{position: 'absolute', left: X1 + 52, top: LINE - 28, fontFamily: F_MACHINE, fontSize: 22, lineHeight: 1.15, color: WHITE, opacity: 0.85}}>danger<br />line</div>
    {stems.map((s) => <React.Fragment key={s.label}>
      <div style={{position: 'absolute', left: s.x, top: LINE - 56, transform: 'translate(-50%, -100%)', textAlign: 'center', whiteSpace: 'pre', fontFamily: '"Archivo Variable", "Inter", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 26, lineHeight: 1.1, color: s.col}}>{s.label.replace(' ', '\n')}</div>
      {s.cross && <Lab x={s.x} y={LINE - 176} t="paused" size={30} o={a(s.at + 0.15)} center />}
    </React.Fragment>)}
    <Lab x={DIAL.x - DIAL.r - 12} y={DIAL.y - 34} t="slow" size={24} mono c={MIST} o={a(c.broad - 0.1)} right />
    <Lab x={DIAL.x + DIAL.r + 12} y={DIAL.y - 34} t="full" size={24} mono c={MIST} o={a(c.broad - 0.1)} />
    <Lab x={DIAL.x} y={DIAL.y + 28} t="pace of all AI development" size={28} o={a(c.broad - 0.1)} center />
    <Lab x={590} y={700} t="safety tools" size={28} o={a(c.safety - 0.1)} />
    <Lab x={590 + 310 * 0.8} y={790} t="ready" size={24} mono c={MIST} o={a(c.safety - 0.1)} center />
    <Lab x={590} y={800} t="not ready" size={28} c={WHITE} o={a(c.arent)} />
    <Caption t="Illustrative: this film's proposal for automatic pause rules" o={a(AT + 0.3)} since={t - AT - 0.3} />
  </AbsoluteFill>;
};
