// P2-023 · L47 "The harder job is writing rules that trigger pauses like this as a matter of course, with room for a broader
// slowdown whenever the safety tools aren't ready." (span 23.68 -> 32.16). N32 (review 5): no minds, no nodes.
// A rule card and the mechanism it drives. Five capability stems (the tree's branches, straightened) climb toward a dashed
// danger line, sap pulses rising in each. "writing rules": rule 1 types onto the card (IF a capability crosses its danger
// line / THEN pause that branch until defences are ready). "trigger pauses like this": breaking encryption crosses the line,
// rule 1 lights and the same steel clamp as P2-021 snaps on its tip, by itself. "as a matter of course": biology crosses, the
// rule fires again, the clamp closes again: routine. "broader slowdown": rule 2 types (IF the safety tools aren't ready /
// THEN slow everything); a dial for the pace of all AI development swings from full toward slow and every stem's sap and
// growth visibly crawl. "safety tools aren't ready": a steel gauge sits below its ready mark; rule 2 lights. Illustrative.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, Lab, MIST, STEEL, WHITE, cue, smooth, snap, u01, useCanvas, useT} from './kit';

const AT = 23.52;                        // 11 Dec L47 re-take ("The harder" at 23.60; was 23.68)
const BASE = 790, LINE = 290, X0 = 980, X1 = 1830;   // G9 (11 Dec (2)): raised 90 px so the stem labels end above y 880
// stems: x, label, ink, height at AT (px above base), rate (px/s), crossing cue (or null)
const STEMS: {x: number; label: string; col: string; h0: number; v: number; cross: null | [string, number]}[] = [
  {x: 1065, label: 'coding', col: INKS[5], h0: 300, v: 22, cross: null},
  {x: 1235, label: 'breaking\nencryption', col: INKS[2], h0: 380, v: 0, cross: ['trigger', 1]},
  {x: 1405, label: 'language', col: INKS[1], h0: 250, v: 28, cross: null},
  {x: 1575, label: 'biology', col: INKS[6], h0: 300, v: 0, cross: ['course', 1]},
  {x: 1745, label: 'robotics', col: INKS[0], h0: 200, v: 30, cross: null},
];
const R1 = ['IF   a capability crosses its danger line', 'THEN pause that branch until defences are ready'];
const R2 = ['IF   the safety tools aren\'t ready', 'THEN slow everything down'];
const CARD = {x: 110, y: 214, w: 850};
const DIAL = {x: 330, y: 820, r: 150};

export const Gate: React.FC = () => {
  const t = useT(AT);
  const c = useMemo(() => ({writ: cue('L47', 'writing'), trig: cue('L47', 'trigger'), course: cue('L47', 'course'), broad: cue('L47', 'broader'),
    slow: cue('L47', 'slowdown'), safety: cue('L47', 'safety'), arent: cue('L47', 'aren'), ready: cue('L47', 'ready')}), []);
  const S0 = c.broad + 0.3, tau = (x: number) => x - 0.72 * Math.max(0, x - S0);        // the slowdown: every stem's clock at 0.28
  const stems = STEMS.map((s) => { if (!s.cross) return {...s, v: s.v, at: Infinity};
    const at = cue('L47', s.cross[0], s.cross[1]) + 0.05; return {...s, v: (BASE - LINE - s.h0) / (at - AT), at}; });
  const hOf = (k: number, x: number) => { const s = stems[k]; const h = s.h0 + s.v * (tau(x) - AT) + 6 * Math.sin(x * 1.7 + k); return s.cross ? Math.min(h, BASE - LINE) : h; };
  const fired = stems.map((s) => snap(u01(t, s.at, s.at + 0.22)));
  const pace = 0.92 - 0.62 * smooth(u01(t, c.slow, c.slow + 1.3));
  const canvas = useCanvas((ctx) => {
    ctx.lineCap = 'round';
    // the danger line
    ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.4; ctx.setLineDash([10, 9]);
    ctx.beginPath(); ctx.moveTo(X0, LINE); ctx.lineTo(X1, LINE); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, BASE); ctx.lineTo(X1, BASE); ctx.stroke(); ctx.globalAlpha = 1;
    stems.forEach((s, k) => {
      const h = hOf(k, t), top = BASE - h, held = fired[k] > 0.5, dim = held ? 0.55 + 0.2 * Math.abs(Math.sin((t - s.at) * 2.2)) : 1;
      // the stem: a tapered stroke with a gentle lean, small leaves where it has grown
      const xAt = (y: number) => s.x + 10 * Math.sin((BASE - y) / 160 + k);
      ctx.strokeStyle = s.col; ctx.globalAlpha = 0.95 * dim;
      // drawn in a few long runs (not short segments), so a dimmed stem stays one even stroke
      for (let y = BASE; y > top; y -= 64) { const yE = Math.max(top, y - 64); ctx.lineWidth = 9 - 5 * (BASE - y) / 500; ctx.beginPath(); ctx.moveTo(xAt(y), y);
        for (let yy = y - 8; yy > yE - 8; yy -= 8) ctx.lineTo(xAt(Math.max(yE, yy)), Math.max(yE, yy)); ctx.stroke(); }
      for (let q = 1; q < 9; q++) { const y = BASE - q * 55; if (y < top + 30) break; const sd = q % 2 ? 1 : -1, L = 26 + 10 * ((q * 7 + k) % 3);
        ctx.lineWidth = 2; ctx.globalAlpha = 0.7 * dim; ctx.beginPath(); ctx.moveTo(xAt(y), y); ctx.quadraticCurveTo(xAt(y) + sd * L * 0.6, y - 6, xAt(y) + sd * L, y - 20); ctx.stroke(); }
      // sap: pulses rising up the stem; they crawl once the slowdown is on
      ctx.fillStyle = s.col; ctx.globalAlpha = held ? 0 : 0.9;
      for (let q = 0; q < 4; q++) { const ph = ((tau(t) * 0.55 + q / 4 + k * 0.13) % 1), y = BASE - ph * h; ctx.fillRect(xAt(y) - 4, y - 4, 8, 8); }
      // the bud
      ctx.globalAlpha = dim; ctx.beginPath(); ctx.arc(xAt(top), top, 7, 0, 6.283); ctx.fill();
      // the clamp (as in P2-021): two steel jaws across the tip, joined behind it
      if (fired[k] > 0) {
        const gap = 34 - 22 * fired[k];
        ctx.save(); ctx.translate(xAt(top), top); ctx.rotate(-Math.PI / 2); ctx.scale(1.5, 1.5); ctx.globalAlpha = fired[k]; ctx.fillStyle = STEEL;
        ctx.fillRect(-4, -gap - 20, 12, 20); ctx.fillRect(-4, gap, 12, 20); ctx.fillRect(8, -gap - 20, 6, 2 * gap + 40); ctx.restore();
        // the line flashes where it was crossed
        const fl = 1 - u01(t, s.at, s.at + 0.8); if (fl > 0) { ctx.globalAlpha = fl; ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x - 70, LINE); ctx.lineTo(s.x + 70, LINE); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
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
    <Lab x={X1} y={LINE - 44} t="danger line" size={24} mono c={WHITE} o={0.85} right />
    {stems.map((s) => <React.Fragment key={s.label}>
      <div style={{position: 'absolute', left: s.x, top: BASE + 12, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'pre', fontFamily: '"Archivo Variable", "Inter", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 28, lineHeight: 1.1, color: s.col}}>{s.label}</div>
      {s.cross && <Lab x={s.x} y={LINE - 104} t="paused" size={30} o={a(s.at + 0.15)} center />}
    </React.Fragment>)}
    <Lab x={DIAL.x - DIAL.r - 12} y={DIAL.y - 34} t="slow" size={24} mono c={MIST} o={a(c.broad - 0.1)} right />
    <Lab x={DIAL.x + DIAL.r + 12} y={DIAL.y - 34} t="full" size={24} mono c={MIST} o={a(c.broad - 0.1)} />
    <Lab x={DIAL.x} y={DIAL.y + 28} t="pace of all AI development" size={28} o={a(c.broad - 0.1)} center />
    <Lab x={590} y={700} t="safety tools" size={28} o={a(c.safety - 0.1)} />
    <Lab x={590 + 310 * 0.8} y={790} t="ready" size={24} mono c={MIST} o={a(c.safety - 0.1)} center />
    <Lab x={590} y={800} t="not ready" size={28} c={WHITE} o={a(c.arent)} />
    <Caption t="Illustrative: this film's proposal for automatic pause rules" o={a(AT + 0.3)} />
  </AbsoluteFill>;
};
