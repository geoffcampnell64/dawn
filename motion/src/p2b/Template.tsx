// P2-021 · L47 "The encryption episode is a useful template…" (span 0 -> 11.02 s).
// A living timeline that never stops: the main line of AI development grows left to right the whole shot (minds' inks,
// hairlines forming and breaking, a bold relay near its head). On "capability" one thread branches off and the real page
// already seen in L43 slides in beside it; on "pause" a hairline gate drops across the thread, which halts there, pulsing;
// on "defences were upgraded" the steel line of defences below steps up, with the NSA advisory page; the main line runs on.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, MIST, PageCard, STEEL, WHITE, hash, rng, snap, smooth, u01, useT} from './kit';

const W_CAP = 3.76, W_PAUSE = 6.56, W_UP = 8.08, W_REST = 9.0;
const X0 = 90, X1 = 1830, Y = 640;
const head = (t: number) => 360 + (1720 - 360) * (1 - Math.exp(-t / 9)) / (1 - Math.exp(-11.02 / 9));
const BX = head(W_CAP), GATE_Y = 430, DY = 860;

type Nd = {x: number; y: number; c: number; a: number; b: number};
const build = () => {
  const r = rng(4711), n: Nd[] = [];
  for (let x = X0; x < X1 + 40; x += 2.2) {
    const k = 1 + Math.floor(r() * 2);
    for (let j = 0; j < k; j++) { const g = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()); n.push({x: x + r() * 2, y: Y + g * 34, c: r() < 0.3 ? 0 : 1 + Math.floor(r() * 6), a: -1, b: -1}); }
  }
  for (let i = 0; i < n.length; i++) {                         // two near neighbours (sorted by x, so search a window)
    let b1 = -1, b2 = -1, d1 = 1e9, d2 = 1e9;
    for (let j = Math.max(0, i - 40); j < Math.min(n.length, i + 40); j++) { if (j === i) continue; const d = (n[i].x - n[j].x) ** 2 + (n[i].y - n[j].y) ** 2; if (d < d1) { b2 = b1; d2 = d1; b1 = j; d1 = d; } else if (d < d2) { b2 = j; d2 = d; } }
    n[i].a = b1; n[i].b = b2;
  }
  // the branch: nodes along a curve up from the line to the gate and beyond (only the part below the gate ever shows)
  const br: Nd[] = [];
  for (let i = 0; i < 170; i++) { const u = i / 170, g = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
    br.push({x: BX + 70 * u * u + g * 16, y: Y - 40 - (Y - 40 - (GATE_Y - 70)) * u + g * 4, c: 2, a: i > 0 ? i - 1 : -1, b: i > 3 ? i - 3 - Math.floor(r() * 3) : -1}); }
  return {n, br};
};

export const Template: React.FC = () => {
  const t = useT(0), ref = useRef<HTMLCanvasElement>(null);
  const {n, br} = useMemo(build, []);
  const hx = head(t), ep = Math.floor(t / 0.75), te = t - ep * 0.75;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // ---- the defences: a steel line that steps up on "upgraded" ----
    const up = snap(u01(t, W_UP - 0.1, W_UP + 0.25)), sx = head(W_UP);
    ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(X0, DY);
    if (t < W_UP - 0.1) ctx.lineTo(hx, DY); else { ctx.lineTo(sx, DY); ctx.lineTo(sx, DY - 46 * up); ctx.lineTo(Math.max(sx, hx), DY - 46 * up); }
    ctx.stroke(); ctx.globalAlpha = 1;
    // ---- the main line: hairlines alive per epoch, tinted by node ink ----
    ctx.lineWidth = 0.8;
    for (let i = 0; i < n.length; i++) {
      const p = n[i]; if (p.x > hx) continue;
      for (const j of [p.a, p.b]) { if (j < 0 || n[j].x > hx) continue;
        if (hash(i * 3 + (j & 7), ep) > 0.78) continue;
        ctx.globalAlpha = p.c ? 0.42 : 0.16; ctx.strokeStyle = INKS[p.c]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(n[j].x, n[j].y); ctx.stroke(); }
    }
    for (let i = 0; i < n.length; i++) { const p = n[i]; if (p.x > hx) continue;
      const tw = hash(i, ep) < 0.03 ? (hash(i, ep + 7) - 0.5) * 8 * snap(te / 0.17) : 0;     // a few twitch each epoch
      ctx.globalAlpha = p.c ? 0.95 : 0.5; ctx.fillStyle = INKS[p.c]; const w = p.c ? 2.6 : 1.4; ctx.fillRect(p.x - w / 2 + tw, p.y - w / 2, w, w); }
    // the growing head: newest nodes flash in
    // ---- the relay: one bold path per epoch hopping through the last stretch of the line ----
    const hops = 5, path: Nd[] = [];
    for (let h = 0; h < hops; h++) { const x = hx - 520 + h * 120 + (hash(h, ep) - 0.5) * 60; let best = n[0], bd = 1e9;
      for (let i = 0; i < n.length; i += 3) { const d = Math.abs(n[i].x - x) + Math.abs(n[i].y - Y - (hash(h + 9, ep) - 0.5) * 60); if (n[i].x <= hx && n[i].c && d < bd) { bd = d; best = n[i]; } } path.push(best); }
    const shown = Math.min(hops - 1, Math.floor(te / 0.08));
    ctx.globalAlpha = 1; ctx.strokeStyle = INKS[1 + (ep % 6)]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
    for (let h = 1; h <= shown; h++) ctx.lineTo(path[h].x, path[h].y); ctx.stroke();
    for (let h = 0; h <= shown; h++) ctx.fillRect(path[h].x - 5, path[h].y - 5, 10, 10);
    // ---- the branch: grows from "capability", halts at the gate on "pause", then holds, pulsing ----
    if (t > W_CAP) {
      const grow = Math.min(u01(t, W_CAP, W_CAP + 3.2), 1), cap = br.findIndex((b) => b.y < GATE_Y + 6);
      const nb = Math.min(Math.floor(br.length * grow), t > W_PAUSE ? cap : br.length);
      const held = t > W_PAUSE + 0.2, pulse = held ? 0.55 + 0.45 * Math.abs(Math.sin((t - W_PAUSE) * 3.1)) : 1;
      ctx.strokeStyle = INKS[2]; ctx.fillStyle = INKS[2]; ctx.lineWidth = 0.9;
      for (let i = 1; i < nb; i++) for (const j of [br[i].a, br[i].b]) { if (j < 0 || hash(i, ep) > 0.85) continue; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(br[i].x, br[i].y); ctx.lineTo(br[j].x, br[j].y); ctx.stroke(); }
      for (let i = 0; i < nb; i++) { const top = i > nb - 30; ctx.globalAlpha = top && held ? pulse : 0.95; const w = top ? 3.4 : 2.4; ctx.fillRect(br[i].x - w / 2, br[i].y - w / 2, w, w); }
      ctx.globalAlpha = 1;
    }
    // ---- the gate ----
    if (t > W_PAUSE - 0.05) {
      const g = snap(u01(t, W_PAUSE - 0.05, W_PAUSE + 0.2));
      ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(BX - 120 * g, GATE_Y); ctx.lineTo(BX + 200 * g, GATE_Y); ctx.stroke();
    }
  }, [t, hx]); // eslint-disable-line
  const a = (x: number) => smooth(u01(t, x, x + 0.5));
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>A template</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>the encryption episode, late 2026</div>
    </div>
    {/* the capability: the research page already seen in L43 slides in by its thread */}
    <PageCard src="paper/p2_anthropic_crypto_research_28jul_full.png" crop={[430, 20, 1060, 220]} w={520} x={BX + 180 + 60 * (1 - snap(u01(t, W_CAP + 0.2, W_CAP + 0.9)))} y={170} o={a(W_CAP + 0.2)} rot={-1.2} />
    <Lab x={BX + 110} y={GATE_Y + 64} t="a dangerous capability" o={a(W_CAP)} />
    <Lab x={BX - 140} y={GATE_Y - 18} t="paused" o={a(W_PAUSE)} anchorRight />
    <div style={{position: 'absolute', right: W - (BX - 140), top: GATE_Y + 6, opacity: a(W_PAUSE + 0.3), fontFamily: F_MACHINE, fontSize: 19, color: MIST, textAlign: 'right'}}>the NSA asked two labs to pause<br />(New York Times)</div>
    <PageCard src="paper/p2_nsa_pqc_advisory_2dec_1080.png" crop={[150, 225, 1100, 140]} w={520} x={1340} y={DY + 50 + 30 * (1 - snap(u01(t, W_UP, W_UP + 0.6)))} o={a(W_UP)} />
    <Lab x={head(W_UP) + 20} y={DY - 64} t="defences upgraded" o={a(W_UP - 0.2)} />
    <div style={{position: 'absolute', left: X0, top: DY + 14, fontFamily: F_MACHINE, fontSize: 19, color: STEEL, opacity: 0.8}}>encryption in use</div>
    <div style={{position: 'absolute', right: W - hx, top: Y + 70, opacity: a(W_REST), fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: WHITE}}>the rest of AI development carries on</div>
    <Caption t="Pages already shown: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times" o={a(1)} />
  </AbsoluteFill>;
};

const Lab: React.FC<{x: number; y: number; t: string; o: number; anchorRight?: boolean}> = ({x, y, t, o, anchorRight}) => (
  <div style={{position: 'absolute', ...(anchorRight ? {right: W - x} : {left: x}), top: y - 34, opacity: o, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: WHITE, whiteSpace: 'nowrap'}}>{t}</div>
);
