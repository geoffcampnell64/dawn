// P2-041+042 · L59 "The package that holds up best … at the worst possible moment." (span 182.7 -> 207.1). One build.
// Top: the fund (steel = money) appears on "dividend fund" and pays every citizen (ember) "from the start"; the levies on
// computing and on AI model use (ink) flow into it on their words. Bottom: the stair. As work changes, the agency's measure
// (dashed) rises; each time it crosses a threshold the payment steps up by itself, from wage supports to a full dividend,
// and the citizens above are lit a little more. Labelled "Proposal, illustrative".
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, Head, Lab, MIST, STEEL, WHITE, cue, hash, rng, smooth, snap, u01, useCanvas, useT, D49, D55} from './kit';

const AT = 216.215 + D49 + D55;
const FUND = {x: 840, y: 285, w: 200, h: 170};
const SRC = [{x: 140, y: 250, w: 300, h: 90}, {x: 140, y: 410, w: 300, h: 90}];
const CIT = {x: 1300, y: 245, w: 500, h: 260};
const CH = {l: 300, r: 1640, t: 650, b: 940};

export const Dividend: React.FC = () => {
  const t = useT(AT);
  const c = useMemo(() => ({fund: cue('L59', 'dividend'), pays: cue('L59', 'pays'), start: cue('L59', 'start', 2), lev: cue('L59', 'Levies'), comp: cue('L59', 'computing'),
    use: cue('L59', 'use'), step: cue('L59', 'step'), work: cue('L59', 'work'), wage: cue('L59', 'wage'), full: cue('L59', 'full'), agency: cue('L59', 'independent'),
    trig: cue('L59', 'triggers'), fight: cue('L59', 'fight')}), []);
  const nodes = useMemo(() => SRC.map((b, k) => { const r = rng(300 + k); return Array.from({length: 60}, () => ({x: b.x + r() * b.w, y: b.y + r() * b.h, c: 1 + Math.floor(r() * 6), ph: r() * 9})); }), []);
  // the agency's measure (share of work changed) runs from "as work changes" to the end; steps when it crosses thresholds
  const m = (x: number) => smooth(u01(x, c.work - 0.6, AT + 24.0)) * 0.96;
  const TH = [0.12, 0.36, 0.62, 0.88];
  const tx = (x: number) => CH.l + (CH.r - CH.l) * Math.max(0, Math.min(1, (x - (c.work - 0.6)) / (AT + 24.0 - (c.work - 0.6))));
  const level = (x: number) => 1 + TH.filter((h) => m(x) >= h).length;       // 1 = from the start, 5 = full dividend
  const fundOn = smooth(u01(t, c.fund, c.fund + 0.5)), payOn = smooth(u01(t, c.pays, c.pays + 0.6));
  const levOn = [smooth(u01(t, c.comp, c.comp + 0.5)), smooth(u01(t, c.use, c.use + 0.5))];
  const chartOn = smooth(u01(t, c.step - 0.2, c.step + 0.4)), agency = smooth(u01(t, c.agency, c.agency + 0.5));
  const lv = level(t);
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(t / 0.7);
    // the levies: two living ink webs
    SRC.forEach((b, k) => {
      if (levOn[k] <= 0) return; ctx.globalAlpha = levOn[k];
      const ns = nodes[k]; ctx.lineWidth = 0.8;
      for (let i = 0; i < ns.length; i++) { const j = (i * 7 + 3) % ns.length; if (hash(i, ep) > 0.55 || Math.hypot(ns[i].x - ns[j].x, ns[i].y - ns[j].y) > 90) continue; ctx.strokeStyle = INKS[ns[i].c]; ctx.beginPath(); ctx.moveTo(ns[i].x, ns[i].y); ctx.lineTo(ns[j].x, ns[j].y); ctx.stroke(); }
      for (const p of ns) { ctx.fillStyle = INKS[p.c]; ctx.fillRect(p.x + Math.sin(t + p.ph) * 2 - 1.5, p.y - 1.5, 3, 3); }
      // levy packets into the fund
      for (let q = 0; q < 6; q++) { const ph = (t * 0.6 + hash(q, k)) % 1, x0 = b.x + b.w + 10, y0 = b.y + b.h / 2, x1 = FUND.x - 6, y1 = FUND.y + FUND.h / 2;
        ctx.fillStyle = INKS[1 + ((q + k) % 6)]; ctx.fillRect(x0 + (x1 - x0) * ph - 4, y0 + (y1 - y0) * ph - 4, 8, 8); }
      ctx.globalAlpha = 1;
    });
    // the fund
    if (fundOn > 0) { ctx.globalAlpha = fundOn; ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.strokeRect(FUND.x, FUND.y, FUND.w, FUND.h);
      const fill = 0.35 + 0.25 * Math.sin(t * 1.3) * 0.2 + 0.2 * (levOn[0] + levOn[1]) / 2; ctx.fillStyle = STEEL; ctx.globalAlpha = fundOn * 0.85; ctx.fillRect(FUND.x + 6, FUND.y + FUND.h - 6 - (FUND.h - 12) * fill, FUND.w - 12, (FUND.h - 12) * fill); ctx.globalAlpha = 1; }
    // the citizens: everyone gets a share from the start; brighter as the payment steps up
    const step = (lv - 1) / 4;
    for (let r = 0; r < 7; r++) for (let k = 0; k < 13; k++) {
      const i = r * 13 + k, x = CIT.x + k * 38 + (r % 2) * 12, y = CIT.y + 10 + r * 36;
      const lit = payOn > 0 && hash(i, 5) < payOn * 1.02;
      ctx.globalAlpha = lit ? 0.45 + 0.55 * step : 0.4; ctx.fillStyle = lit ? EMB.hot : EMB.dim; const s = 7 + 5 * (lit ? step : 0); ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    // payments out of the fund
    if (payOn > 0) for (let q = 0; q < 10; q++) { const ph = (t * 0.5 + hash(q, 9)) % 1, x0 = FUND.x + FUND.w + 8, y0 = FUND.y + FUND.h / 2, x1 = CIT.x - 20, y1 = CIT.y + 20 + hash(q, 4) * (CIT.h - 40);
      ctx.globalAlpha = payOn * Math.sin(ph * 3.14); ctx.fillStyle = STEEL; ctx.fillRect(x0 + (x1 - x0) * ph - 4, y0 + (y1 - y0) * ph - 4, 8, 8); }
    ctx.globalAlpha = 1;
    // the stair
    if (chartOn > 0) {
      ctx.globalAlpha = chartOn; ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(CH.l, CH.t - 20); ctx.lineTo(CH.l, CH.b); ctx.lineTo(CH.r + 40, CH.b); ctx.stroke();
      const yOf = (l: number) => CH.b - (CH.b - CH.t) * (l / 5);
      // thresholds the agency watches
      ctx.setLineDash([2, 6]); ctx.strokeStyle = MIST; ctx.globalAlpha = chartOn * 0.6;
      TH.forEach((h) => { const y = CH.b - (CH.b - CH.t) * h; ctx.beginPath(); ctx.moveTo(CH.l, y); ctx.lineTo(CH.r, y); ctx.stroke(); }); ctx.setLineDash([]);
      // the measure (dashed steel), drawn up to now
      ctx.globalAlpha = chartOn; ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.setLineDash([10, 7]); ctx.beginPath();
      for (let x = c.work - 0.6; x <= t; x += 0.1) { const X = tx(x), Y = CH.b - (CH.b - CH.t) * m(x); if (x === c.work - 0.6) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } ctx.stroke(); ctx.setLineDash([]);
      // the payment: solid steps (white)
      ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.beginPath(); let prev = 1; ctx.moveTo(CH.l, yOf(1));
      for (let x = c.work - 0.6; x <= t; x += 0.05) { const l = level(x); if (l !== prev) { const X = tx(x), k = snap(u01(t, x, x + 0.25)); ctx.lineTo(X, yOf(prev)); ctx.lineTo(X, yOf(prev) + (yOf(l) - yOf(prev)) * k); prev = l; if (k < 1) break; } }
      ctx.lineTo(Math.max(tx(t), CH.l + 40), yOf(prev)); ctx.stroke();
      // trigger marks
      TH.forEach((h) => { if (m(t) < h) return; let x = c.work - 0.6; while (m(x) < h) x += 0.05; const k = snap(u01(t, x, x + 0.3)); ctx.strokeStyle = agency > 0 ? WHITE : MIST; ctx.lineWidth = 1.5; ctx.globalAlpha = chartOn * (0.4 + 0.6 * agency); ctx.strokeRect(tx(x) - 8 * k, CH.b - (CH.b - CH.t) * h - 8 * k, 16 * k, 16 * k); });
      ctx.globalAlpha = 1;
    }
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="A national AI dividend" sub="proposal, illustrative" o={a(AT, 0.01)} />
    <Lab x={FUND.x + FUND.w / 2} y={FUND.y + FUND.h + 12} t="the fund" size={30} center o={fundOn} />
    <Lab x={CIT.x} y={CIT.y + CIT.h + 8} t="every citizen, from the start" size={30} o={payOn} />
    <Lab x={SRC[0].x} y={SRC[0].y - 40} t="levy on computing" size={26} o={levOn[0]} />
    <Lab x={SRC[1].x} y={SRC[1].y - 40} t="levy on AI model use" size={26} o={levOn[1]} />
    <Lab x={CH.l - 20} y={CH.b - (CH.b - CH.t) / 5 - 20} t="payment per person" size={20} mono c={MIST} right o={chartOn} />
    <Lab x={CH.r + 40} y={CH.b + 10} t="as work changes →" size={20} mono c={MIST} right o={chartOn} />
    <Lab x={tx(c.wage) + 20} y={CH.b - (CH.b - CH.t) * 0.4 - 4} t="stronger wage supports" size={26} o={a(c.wage)} />
    <Lab x={CH.r - 10} y={CH.t - 66} t="full dividend" size={30} right o={a(c.full)} />
    <Lab x={CH.l + 20} y={CH.t - 66} t="measured by an independent statistical agency: each crossing triggers a step" size={22} mono c={WHITE} o={agency} />
    <Lab x={CH.l + 20} y={CH.t - 36} t="no vote needed at the worst moment" size={22} mono c={MIST} o={a(c.fight - 0.6)} />
    <Caption t="Proposal, illustrative: no amounts or dates are implied" o={a(AT, 0.3)} />
  </AbsoluteFill>;
};
