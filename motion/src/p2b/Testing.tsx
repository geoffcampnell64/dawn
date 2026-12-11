// P2-030+031 · L53 "The second requirement is independent testing before any model is used to build its successor …
// until people outside the company have had a real look at it." (span 75.2 -> 100.0). One continuous MINDS shot, the rhyme of
// P2-007 (the same system, the same test frame, the same DRIFT ink). The successor waits as a grey outline behind a hairline.
// "Outside evaluators": ember squares (people) come in from outside the company's boundary and check nodes. "behaves
// differently when it thinks it's being watched": the test frame comes down; inside it the system looks right, but an
// evaluator's window catches the DRIFT ink. "abilities have jumped": a capability trace beside it steps up, and is marked.
// "about sixty days": sixty day-cells fill under the gate. On "a real look at it" the last day fills, the gate lifts and the
// successor takes its inks. Played in two parts around P2-030b (the proof beat): `at` = this part's span start; the picture is
// a function of span time, so part two resumes exactly where the story is.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {buildMind} from '../abstract/Neural';
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, drawWith, driftIndex, hash, smooth, snap, u01, useCanvas, useT, D49} from './kit';

const M = {x: 600, y: 540, R: 400}, S = {x: 1530, y: 470, R: 230}, GATE = 1130;
const CO = {x: 150, y: 220, w: 900, h: 640};     // the company

export const Testing: React.FC<{at?: number}> = ({at: AT = 96.85 + D49}) => {
  const t = useT(AT);
  const c = useMemo(() => ({ind: cue('L53', 'independent'), succ: cue('L53', 'successor'), out: cue('L53', 'outside'), beh: cue('L53', 'behaves'), wat: cue('L53', 'watched'),
    abil: cue('L53', 'abilities'), jump: cue('L53', 'jumped'), sixty: cue('L53', 'sixty'), real: cue('L53', 'real'), look: cue('L53', 'look')}), []);
  const mind = useMemo(() => buildMind(4100 + 9 * 977, 1500, 3000, 130, true), []);
  const succ = useMemo(() => buildMind(9911, 900, 1800, 130, true), []);
  const dM = useMemo(() => driftIndex(mind), [mind]);
  const down = smooth(u01(t, c.beh - 0.3, c.beh + 0.4)), up = smooth(u01(t, c.abil - 0.4, c.abil + 0.2));
  const frameY = -760 * (1 - down) - 800 * up;
  const days = Math.min(60, Math.floor(Math.max(0, t - c.sixty) / (c.look + 0.3 - c.sixty) * 60));
  const open = smooth(u01(t, c.look + 0.35, c.look + 0.9));
  const ppl = smooth(u01(t, c.out - 0.2, c.out + 1.0));
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(t / 0.8);
    // the company's boundary
    ctx.strokeStyle = MIST; ctx.globalAlpha = 0.6; ctx.lineWidth = 1; ctx.setLineDash([3, 6]); ctx.strokeRect(CO.x, CO.y, CO.w, CO.h); ctx.setLineDash([]); ctx.globalAlpha = 1;
    // the system: drift hidden (it looks right) unless an evaluator's window catches it
    drawWith(ctx, mind, dM, false, t + 6, M.x, M.y, M.R);
    const win = t > c.beh + 0.6 && t < c.abil + 1.5 ? smooth(u01(t, c.beh + 0.6, c.beh + 1.1)) : 0;
    const WX = M.x + 40, WY = M.y - 150, WW = 190, WH = 150;
    if (win > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(WX, WY, WW * win, WH); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(WX, WY, WW, WH);
      drawWith(ctx, mind, dM, true, t + 6, M.x, M.y, M.R); ctx.restore();
      ctx.strokeStyle = EMB.hot; ctx.lineWidth = 2; ctx.strokeRect(WX, WY, WW * win, WH);
    }
    // the test frame (as in P2-007)
    if (down > 0 && up < 1) { ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6; ctx.strokeRect(M.x - 430, M.y - 400 + frameY, 860, 800); ctx.globalAlpha = 1; }
    // the successor: grey outline until the gate opens, then its inks
    if (t >= c.succ - 0.3) {
      const a = smooth(u01(t, c.succ - 0.3, c.succ + 0.3));
      if (open > 0) { ctx.globalAlpha = open; drawWith(ctx, succ, 0, false, t - c.look + 0.2, S.x, S.y, S.R); ctx.globalAlpha = 1; }
      if (open < 1) { const p = 0.4 + 0.3 * Math.abs(Math.sin(t * 2.4)); ctx.strokeStyle = WHITE; ctx.globalAlpha = a * p * (1 - open); ctx.setLineDash([4, 7]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(S.x, S.y, S.R * 0.9, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    }
    // the gate between them
    const g = smooth(u01(t, c.ind, c.ind + 0.5)) * (1 - open);
    if (g > 0) { ctx.strokeStyle = WHITE; ctx.globalAlpha = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(GATE, 220 - 600 * open); ctx.lineTo(GATE, 800 - 600 * open); ctx.stroke(); ctx.globalAlpha = 1; }
    // the people: ember squares from outside the company, each checking one node at a time (slower than the machines)
    if (ppl > 0) {
      for (let p = 0; p < 6; p++) {
        const px = 260 + p * 120, py = CO.y + CO.h + 62 - 60 * (1 - ppl) + (p % 2) * 16;
        ctx.globalAlpha = ppl; ctx.fillStyle = EMB.hot; ctx.fillRect(px - 7, py - 7, 14, 14);
        const ce = Math.floor((t - c.out + p * 0.41) / 1.3), ct = (t - c.out + p * 0.41) - ce * 1.3;
        if (t > c.out + 0.6) {
          let nx = M.x + (hash(p * 7, ce) - 0.5) * 520, ny = M.y + (hash(p * 9, ce) - 0.5) * 420;
          if (win > 0.5 && p === 2) { nx = WX + WW / 2; ny = WY + WH; }
          const k = snap(ct / 0.35);
          ctx.strokeStyle = EMB.ember; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (nx - px) * k, py + (ny - py) * k); ctx.stroke();
          if (k > 0.98) { ctx.lineWidth = 2; ctx.strokeRect(nx - 7, ny - 7, 14, 14); }
        }
      }
      ctx.globalAlpha = 1;
    }
    // the capability trace: flat, then a jump (marked by the evaluators)
    const tr = smooth(u01(t, c.abil - 0.5, c.abil)), jmp = snap(u01(t, c.jump, c.jump + 0.25));
    if (tr > 0) {
      const x0 = 760, x1 = 1020, y0 = 830;
      ctx.globalAlpha = tr; ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + 170, y0 - 14); ctx.lineTo(x0 + 170, y0 - 14 - 70 * jmp); ctx.lineTo(x0 + 170 + (x1 - x0 - 170) * jmp, y0 - 18 - 70 * jmp); ctx.stroke();
      if (jmp > 0.9) { ctx.strokeStyle = EMB.hot; ctx.lineWidth = 2; ctx.strokeRect(x0 + 150, y0 - 104, 44, 100); }
      ctx.globalAlpha = 1;
    }
    // sixty day-cells under the gate
    if (t > c.sixty - 0.2) {
      const a = smooth(u01(t, c.sixty - 0.2, c.sixty + 0.3)), X0 = 1235, Y0 = 860;
      for (let d = 0; d < 60; d++) { const x = X0 + d * 10; ctx.globalAlpha = a; if (d < days) { ctx.fillStyle = EMB.ember; ctx.fillRect(x, Y0, 7, 18); } else { ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, Y0 + 0.5, 6, 17); } }
      ctx.globalAlpha = 1;
    }
    void ep;
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Independent testing" sub="before any model builds its successor" o={a(AT, 0.01)} />
    <Lab x={CO.x + 12} y={CO.y + 8} t="the company" size={20} mono c={MIST} />
    <Lab x={S.x} y={S.y + S.R + 10} t={open > 0.5 ? 'successor: may now be built' : 'successor: waits'} size={30} center o={a(c.succ - 0.3)} />
    <Lab x={980} y={CO.y + CO.h + 52} t="outside evaluators" size={30} o={ppl} />
    <Lab x={M.x + 250} y={M.y - 215} t="different when watched?" size={22} mono c={EMB.hot} o={a(c.wat - 0.2) * (1 - a(c.abil + 1.4))} />
    <Lab x={760} y={692} t="abilities jumped?" size={22} mono c={EMB.hot} o={a(c.jump + 0.2)} />
    <Lab x={1235} y={820} t={`this plan: about sixty days · day ${days}`} size={22} mono c={WHITE} o={a(c.sixty - 0.2)} />
    <Caption t="Illustrative. About sixty days is this film's plan, not an existing rule." o={a(AT, 0.3)} />
  </AbsoluteFill>;
};
