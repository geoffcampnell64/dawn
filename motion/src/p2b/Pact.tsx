// The Pact: one living two-half diagram, ink (the takeoff, kept under control) and ember (people, sharing what it produces).
// It appears three times and is never the same twice (plan_P2 024+025 / 047):
//  'intro'    P2-024, L49 (span 46.7 -> 58.753): the takeoff; a hairline frame (the agreements); "the Pact"; it splits into
//             the international half (a boundary closes round the mind: under control) and the domestic half (people lit by
//             what flows across).
//  'domestic' L57 opening (span 167.453 -> 171.303): the international half now carries its parts (named since L51) and dims;
//             the domestic half lights fully, still empty of parts.
//  'complete' P2-047, L61 (span 241.853 -> 251.953): every part ticks on its word and the whole Pact is held, lit.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {buildMind, INKS} from '../abstract/Neural';
import {Caption, EMB, MIST, WHITE, cue, drawWith, hash, smooth, snap, u01, useCanvas, useT} from './kit';

type Stage = 'intro' | 'domestic' | 'complete';
const L0 = 110, MID = 960, R0 = 1810, T0 = 250, B0 = 930;
const MX = 535;
const INTL = ['chips that prove where they are', 'data centres open to inspection', 'outside testing before a successor', 'access in exchange for verification', 'a fixed share of computing for climate'];
const DOM = ['a national AI dividend fund', 'payments that step up automatically', 'a job for anyone who wants one', 'laws passed before 2030'];

export const Pact: React.FC<{stage: Stage; at: number}> = ({stage, at}) => {
  const t = useT(at);
  const MY = stage === 'intro' ? 600 : 470, MR = stage === 'intro' ? 330 : 250, BW = stage === 'intro' ? 640 : 470, BH = stage === 'intro' ? 520 : 360;
  const mind = useMemo(() => buildMind(4100 + 9 * 977, 1400, 2800, 60, true), []);     // the takeoff's last generation (as in L39-L41)
  const C = useMemo(() => {
    if (stage === 'intro') return {frame: cue('L49', 'set'), pact: cue('L49', 'Pact'), intl: cue('L49', 'international'), ctrl: cue('L49', 'under'), dom: cue('L49', 'domestic'), share: cue('L49', 'shares')};
    if (stage === 'domestic') return {frame: -1, pact: -1, intl: -1, ctrl: -1, dom: cue('L57', 'domestic'), share: -1, feel: cue('L57', 'feel')};
    return {frame: -1, pact: -1, intl: -1, ctrl: -1, dom: -1, share: -1, ver: cue('L61', 'verification'), test: cue('L61', 'testing'), treaty: cue('L61', 'treaty'), fair: cue('L61', 'fair'), supp: cue('L61', 'enormous')};
  }, [stage]);
  const on = (x: number, d = 0.4) => (x < 0 ? 1 : smooth(u01(t, x, x + d)));
  const frameK = stage === 'intro' ? snap(u01(t, C.frame, C.frame + 0.6)) : 1;
  const split = on(C.intl, 0.5), ctrl = stage === 'intro' ? snap(u01(t, C.ctrl - 0.1, C.ctrl + 0.5)) : 1;
  const domOn = on(C.dom), share = on(C.share, 0.8);
  const dimL = stage === 'domestic' ? 1 - 0.55 * smooth(u01(t, C.dom, C.dom + 0.6)) : 1;
  const feel = stage === 'intro' ? smooth(u01(t, C.share, C.share + 1.0)) : stage === 'domestic' ? smooth(u01(t, (C as {feel: number}).feel - 0.3, (C as {feel: number}).feel + 0.3)) : stage === 'complete' ? 1 : 0;
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(t / 0.8), te = t - ep * 0.8;
    // the frame (the agreements) and its split
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.8;
    if (frameK > 0) {
      const per = 2 * (R0 - L0) + 2 * (B0 - T0), len = per * frameK;
      ctx.beginPath(); ctx.moveTo(L0, T0);
      const pts: [number, number][] = [[R0, T0], [R0, B0], [L0, B0], [L0, T0]]; let px = L0, py = T0, left = len;
      for (const [x, y] of pts) { const d = Math.hypot(x - px, y - py); if (left >= d) { ctx.lineTo(x, y); left -= d; px = x; py = y; } else { ctx.lineTo(px + (x - px) * left / d, py + (y - py) * left / d); break; } }
      ctx.stroke();
    }
    if (split > 0) { ctx.beginPath(); ctx.moveTo(MID, T0 + (B0 - T0) * (1 - split) / 2); ctx.lineTo(MID, B0 - (B0 - T0) * (1 - split) / 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // people: ember squares in the domestic half, each lit by what reaches it
    const lit = stage === 'intro' ? share : 1;
    if (domOn > 0) {
      for (let r = 0; r < (stage === 'complete' ? 7 : 11); r++) for (let c = 0; c < 17; c++) {
        const i = r * 17 + c, x = MID + 90 + c * 44 + (r % 2) * 14, y = T0 + 200 + r * 44;
        const got = hash(i, 7) < lit * 1.05, tw = hash(i, ep) < 0.08 ? 0.6 : 1;
        ctx.globalAlpha = domOn * (got ? (0.55 + 0.45 * feel) * tw : 0.28);
        ctx.fillStyle = got ? (hash(i, 3) < 0.5 ? EMB.hot : EMB.ember) : EMB.dim; ctx.fillRect(x - 5, y - 5, 10, 10);
      }
      ctx.globalAlpha = 1;
    }
    // what flows across: ink packets from the mind to people, once the halves share
    if (lit > 0 && domOn > 0) {
      for (let q = 0; q < 24; q++) {
        const ph = ((t * 0.45 + hash(q, 1)) % 1), r = Math.floor(hash(q, 2) * (stage === 'complete' ? 7 : 11)), c = Math.floor(hash(q, 4) * 17);
        const x1 = MID + 90 + c * 44 + (r % 2) * 14, y1 = T0 + 200 + r * 44, x0 = MX + 210, y0 = MY + (hash(q, 5) - 0.5) * 160;
        const x = x0 + (x1 - x0) * ph, y = y0 + (y1 - y0) * ph + Math.sin(ph * 3.14) * -40;
        ctx.globalAlpha = lit * Math.min(1, Math.sin(ph * 3.14) * 2); ctx.fillStyle = INKS[1 + (q % 6)]; ctx.fillRect(x - 4, y - 4, 8, 8);
      }
      ctx.globalAlpha = 1;
    }
    // the takeoff (international half): one mind, always alive
    ctx.globalAlpha = dimL;
    drawWith(ctx, mind, 0, false, t + 14, MX, MY + 30, MR);
    // its boundary: kept under control
    if (ctrl > 0) {
      const w = BW - 120 * ctrl, h = BH - 80 * ctrl;
      ctx.strokeStyle = WHITE; ctx.lineWidth = 1.6; ctx.globalAlpha = dimL * (0.3 + 0.6 * ctrl);
      ctx.strokeRect(MX - w / 2, MY + 30 - h / 2, w, h);
      // relay checks: a bold hop along the boundary each epoch (the verification, alive)
      const side = Math.floor(hash(11, ep) * 4), k = snap(te / 0.3), u0 = hash(12, ep) * 0.6;
      const P = (u: number): [number, number] => side === 0 ? [MX - w / 2 + w * u, MY + 30 - h / 2] : side === 1 ? [MX + w / 2, MY + 30 - h / 2 + h * u] : side === 2 ? [MX - w / 2 + w * u, MY + 30 + h / 2] : [MX - w / 2, MY + 30 - h / 2 + h * u];
      const [ax, ay] = P(u0), [bx, by] = P(u0 + 0.35 * k);
      ctx.lineWidth = 3; ctx.strokeStyle = INKS[0]; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [t]);
  // the parts: international (named since L51) and domestic (L57-L59); ticks on L61's words
  const ticksI = stage === 'complete' ? [(C as {ver: number}).ver, (C as {ver: number}).ver + 0.25, (C as {test: number}).test, (C as {treaty: number}).treaty, (C as {treaty: number}).treaty + 0.3] : null;
  const ticksD = stage === 'complete' ? [(C as {fair: number}).fair, (C as {fair: number}).fair + 0.2, (C as {fair: number}).fair + 0.4, (C as {fair: number}).fair + 0.6] : null;
  const partsI = stage === 'intro' ? 0 : 1, partsD = stage === 'complete' ? 1 : 0;
  const item = (s: string, i: number, tick: number | null, x: number, y: number, op: number) => {
    const k = tick === null ? 0 : smooth(u01(t, tick, tick + 0.25));
    return <div key={s} style={{position: 'absolute', left: x, top: y + i * 34, fontFamily: F_MACHINE, fontSize: 21, color: k > 0.5 ? WHITE : MIST, opacity: op}}>{k > 0.5 ? '✓' : '·'} {s}</div>;
  };
  const head = (x: number, s: string, sub: string, o: number, glow = 1) => <div style={{position: 'absolute', left: x, top: T0 + 26, opacity: o}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE, opacity: glow}}>{s}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginTop: 4, opacity: glow}}>{sub}</div>
  </div>;
  const titleO = stage === 'intro' ? on(C.pact, 0.5) : 1;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <div style={{position: 'absolute', left: 110, top: 64, opacity: titleO}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE}}>The Pact</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{stage === 'complete' && t > (C as {supp: number}).supp ? 'all of it built in time: a supposition' : "this film's proposal"}</div>
    </div>
    {head(L0 + 34, 'international half', 'keeps the takeoff under control', split, dimL)}
    {head(MID + 40, 'domestic half', 'shares what the takeoff produces', domOn)}
    {partsI > 0 && INTL.map((s, i) => item(s, i, ticksI ? ticksI[i] : null, L0 + 34, B0 - 200, dimL))}
    {partsD > 0 && DOM.map((s, i) => item(s, i, ticksD ? ticksD[i] : null, MID + 40, B0 - 166, 1))}
    {stage === 'complete' && <div style={{position: 'absolute', left: MX + 120, top: MY - 150, fontFamily: F_MACHINE, fontSize: 21, color: WHITE, opacity: smooth(u01(t, (C as {treaty: number}).treaty + 0.4, (C as {treaty: number}).treaty + 0.8))}}>China inside</div>}
    <Caption t="The Pact: this film's proposal (illustrative). Ink = the machines' work; ember = people." o={stage === 'intro' ? on(C.pact, 0.5) : 1} />
  </AbsoluteFill>;
};
