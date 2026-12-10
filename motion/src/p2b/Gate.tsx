// P2-023 · L47 "The harder job is writing rules that trigger pauses like this as a matter of course, with room for a broader
// slowdown whenever the safety tools aren't ready." (span 23.6 -> 32.1). One continuous MINDS shot.
// Generations of minds spawn left to right. A written rule stands as a dashed hairline ahead of the newest one. On "trigger
// pauses" a dangerous capability lights in the newest mind and the rule snaps solid: the next generation waits at the line as
// a pulsing grey outline. On "as a matter of course" the defences are ready, the line lifts, and it spawns. On "broader
// slowdown" a steel gauge of the safety tools sits below its mark and the whole chain slows (every mind's clock runs at a
// third; the next spawn crawls), held on "aren't ready".
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {buildMind, INKS} from '../abstract/Neural';
import {Caption, Head, Lab, MIST, STEEL, WHITE, cue, drawWith, hash, smooth, snap, u01, useCanvas, useT} from './kit';

const AT = 23.6;
const GX = [210, 470, 760, 1080, 1420, 1760], GY = [560, 520, 560, 520, 555, 525], GR = [95, 110, 125, 140, 150, 160];
const RULE_X = 1250;

export const Gate: React.FC = () => {
  const t = useT(AT);
  const cTrig = cue('L47', 'trigger'), cCourse = cue('L47', 'course'), cBroad = cue('L47', 'broader'), cSafety = cue('L47', 'safety'), cReady = cue('L47', 'ready');
  const minds = useMemo(() => GR.map((R, i) => buildMind(7300 + i * 311, Math.round(300 + R * 3), Math.round(600 + R * 6), 40, true)), []);
  // the slowdown: mind time runs at 1/3 once the broader slowdown starts
  const tau = (x: number) => x - (2 / 3) * Math.max(0, x - (cBroad + 0.3));
  const BORN = [-20, -12, -6, AT - 1.6, cCourse + 0.25, cBroad + 0.9];
  const grow = (i: number) => i === 5 ? u01(tau(t), tau(BORN[5]), tau(BORN[5]) + 1.2) : u01(t, BORN[i], BORN[i] + 0.5);
  const solid = snap(u01(t, cTrig, cTrig + 0.2)), lift = smooth(u01(t, cCourse - 0.1, cCourse + 0.5));
  const cap = snap(u01(t, cTrig - 0.15, cTrig + 0.15));
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(tau(t) / 0.8), te = tau(t) - ep * 0.8;
    // hairline links between neighbouring generations, forming and breaking
    ctx.lineWidth = 1;
    for (let i = 0; i + 1 < GX.length; i++) {
      if (t < BORN[i + 1]) continue;
      for (let q = 0; q < 4; q++) {
        if (hash(i * 31 + q, ep) > 0.55) continue;
        const k = snap(te / 0.17);
        const ax = GX[i] + (hash(i * 7 + q, ep * 3) - 0.5) * GR[i], ay = GY[i] + (hash(i * 5 + q, ep * 5) - 0.5) * GR[i];
        const bx = GX[i + 1] + (hash(i * 3 + q, ep * 7) - 0.5) * GR[i + 1], by = GY[i + 1] + (hash(i * 11 + q, ep * 11) - 0.5) * GR[i + 1];
        ctx.strokeStyle = INKS[Math.floor(hash(i + q, ep) * INKS.length)]; ctx.globalAlpha = 0.45 * Math.min(1, grow(i + 1) * 2);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // one bold relay per epoch along the chain, hop by hop
    const alive = GX.filter((_, i) => t >= BORN[i] + 0.3).length;
    if (alive > 1) {
      const a = Math.floor(hash(3, ep) * (alive - 1)), shown = Math.min(1, te / 0.3);
      const x0 = GX[a] + (hash(5, ep) - 0.5) * GR[a] * 0.8, y0 = GY[a] + (hash(6, ep) - 0.5) * GR[a] * 0.6;
      const x1 = GX[a + 1] + (hash(7, ep) - 0.5) * GR[a + 1] * 0.8, y1 = GY[a + 1] + (hash(8, ep) - 0.5) * GR[a + 1] * 0.6;
      ctx.strokeStyle = INKS[1 + (ep % 6)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * shown, y0 + (y1 - y0) * shown); ctx.stroke();
      ctx.fillRect(x0 - 5, y0 - 5, 10, 10); if (shown >= 1) ctx.fillRect(x1 - 5, y1 - 5, 10, 10);
    }
    // the minds
    for (let i = 0; i < GX.length; i++) {
      const g = grow(i); if (g <= 0) continue;
      const local = Math.max(0.01, (i === 5 ? tau(t) - tau(BORN[5]) : t - BORN[i]) * (i === 5 ? 1 : 1)) * (i >= 4 ? 1 : 1);
      drawWith(ctx, minds[i], 0, false, i < 3 ? tau(t) + 9 + i * 3 : local + 0.4, GX[i], GY[i], GR[i] * 2.0 * (0.4 + 0.6 * g));
    }
    // the dangerous capability in the newest mind: a bold square ring round one cluster
    if (cap > 0) {
      const cx = GX[3] + 58, cy = GY[3] - 46, w = 64 * cap;
      ctx.strokeStyle = INKS[2]; ctx.lineWidth = 2.5; ctx.globalAlpha = t > cCourse + 0.4 ? 0.35 : 1; ctx.strokeRect(cx - w / 2, cy - w / 2, w, w); ctx.globalAlpha = 1;
    }
    // the next generation waiting at the rule: a grey outline, pulsing
    if (t >= cTrig + 0.2 && t < cCourse + 0.25) {
      const p = 0.35 + 0.35 * Math.abs(Math.sin((t - cTrig) * 3.2));
      ctx.strokeStyle = WHITE; ctx.globalAlpha = p; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(GX[4], GY[4], GR[4] * 0.95, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the rule: dashed while written, solid when it triggers, lifts away when the defences are ready
    if (lift < 1) {
      const y0 = 250 - 700 * lift, y1 = 840 - 700 * lift;
      ctx.strokeStyle = WHITE; ctx.globalAlpha = (0.55 + 0.45 * solid) * (1 - lift); ctx.lineWidth = 1.2 + 0.8 * solid;
      ctx.setLineDash(solid > 0.5 ? [] : [8, 8]); ctx.beginPath(); ctx.moveTo(RULE_X, y0); ctx.lineTo(RULE_X, y1); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the safety tools gauge (steel): appears on "broader slowdown", sits below its mark
    const ga = smooth(u01(t, cBroad, cBroad + 0.5));
    if (ga > 0) {
      const x0 = 610, x1 = 1310, y = 880, mark = x0 + (x1 - x0) * 0.8, lvl = x0 + (x1 - x0) * (0.18 + 0.4 * smooth(u01(t, cBroad + 0.3, cReady + 0.8)));
      ctx.globalAlpha = ga; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.strokeRect(x0, y - 9, x1 - x0, 18);
      ctx.fillStyle = STEEL; ctx.fillRect(x0 + 2, y - 7, lvl - x0 - 4, 14);
      ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mark, y - 22); ctx.lineTo(mark, y + 22); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const ga = a(cBroad);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Pauses as a matter of course" sub="illustrative" o={a(AT, 0.01)} />
    <Lab x={RULE_X + 14} y={262} t="a rule: pause on a dangerous capability" size={20} mono c={MIST} o={1 - a(cCourse - 0.1)} />
    <Lab x={GX[3] + 100} y={GY[3] - 132} t="dangerous capability" size={30} o={a(cTrig) * (1 - a(cCourse + 0.4))} />
    <Lab x={GX[4] - 60} y={GY[4] + 190} t="paused" size={30} o={a(cTrig + 0.25) * (1 - a(cCourse))} />
    <Lab x={GX[4] - 60} y={GY[4] + 190} t="defences ready: continue" size={30} o={a(cCourse + 0.1) * (1 - a(cBroad - 0.2))} />
    <Lab x={610} y={812} t="safety tools" size={30} o={ga} />
    <Lab x={610 + 700 * 0.8} y={912} t="ready" size={20} mono c={MIST} o={ga} center />
    <Lab x={1340} y={862} t="not ready: everything slows" size={30} o={a(cSafety)} />
    <Caption t="Illustrative: this film's proposal for automatic pause rules" o={a(AT + 0.3)} />
  </AbsoluteFill>;
};
