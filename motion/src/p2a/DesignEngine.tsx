// P2-017 (batch 4 rethink) · L45 "Encryption is one case of a general problem. An AI that can design a new drug can help
// design a new pathogen." For a first-time viewer: ONE design engine (the film's mind, centre) and TWO targets.
//   "general problem"            the engine (the AI) on black; "one design engine, two targets".
//   "An AI that can design"      top row: the target slides in, a disease protein with a pocket; the aim line feeds it to
//                                the engine; candidates flicker in the result box while a "fit to target" bar climbs
//   "a new drug"                 it converges: a small molecule seated in the protein's pocket; "a medicine: binds the
//                                disease protein and blocks it" (green tick)
//   "can help design"            the aim line SWINGS to the second target (the only thing that changes): human cells
//   "a new pathogen"             the identical run (same flicker, same bar, same timing); it converges on a virus-like
//                                particle latched onto the cells: "a pathogen design: attacks people" (red); under the
//                                engine "same engine · same process · only the target changed"
// Iconic, not instructional: generic shapes, no sequences, no named agents. Real precedent in the caption.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {buildMind, drawMind, INKS} from '../abstract/Neural';
import {Caption, EMB, MIST, WHITE, hash, pcue, smooth, snap, u01} from './kit';

const GREEN = INKS[5], RED = INKS[4], PROT = '#8C84BE', CELL = EMB.ember;
const EX = 960, EY = 540;                                               // the engine
const BOX = {w: 400, h: 230}, TX = 110, RX = 1410, Y1 = 238, Y2 = 575;   // target boxes left, result boxes right; rows at Y1 / Y2
const cues = () => ({gen: pcue('L45', 'general'), ai: pcue('L45', 'AI'), des: pcue('L45', 'design'), drug: pcue('L45', 'drug'),
  help: pcue('L45', 'help'), des2: pcue('L45', 'design', 2), path: pcue('L45', 'pathogen')});

// a protein with a pocket on its right side (polar blob)
const protein = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, a: number) => {
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  for (let s = 0; s <= 96; s++) { const th = s / 96 * 6.283 - Math.PI, n = 1 + 0.1 * Math.sin(3 * th + 1) + 0.07 * Math.sin(5 * th + 2) + 0.05 * Math.sin(8 * th);
    const r = R * n * (1 - 0.42 * Math.exp(-Math.pow(th / 0.32, 2))); const px = x + Math.cos(th) * r, py = y + Math.sin(th) * r; if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.closePath(); const g = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R * 1.1); g.addColorStop(0, '#B2AADA'); g.addColorStop(1, '#5E5790');
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
};
// a small molecule: atoms + bonds; `seed` picks a candidate shape, seed -1 = the converged one (fits the pocket)
const molecule = (ctx: CanvasRenderingContext2D, x: number, y: number, sc: number, seed: number, col: string, a: number) => {
  const pts: [number, number][] = seed < 0 ? [[0, 0], [16, -10], [16, 10], [32, -4], [-14, 0]] :
    Array.from({length: 4 + Math.floor(hash(seed, 1) * 3)}, (_, i) => [i * 13 - 20 + (hash(seed, i + 2) - 0.5) * 10, (hash(seed, i + 9) - 0.5) * 34] as [number, number]);
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3 * sc;
  ctx.beginPath(); pts.forEach((p, i) => { if (i) { const q = pts[i === pts.length - 1 && seed < 0 ? 0 : i - 1]; ctx.moveTo(x + q[0] * sc, y + q[1] * sc); ctx.lineTo(x + p[0] * sc, y + p[1] * sc); } }); ctx.stroke();
  ctx.fillStyle = col; pts.forEach((p, i) => { ctx.beginPath(); ctx.arc(x + p[0] * sc, y + p[1] * sc, (i % 2 ? 5 : 6.5) * sc, 0, 6.283); ctx.fill(); });
  ctx.restore();
};
// a patch of human cell surface: membrane arc (warm: people) with receptors
const cells = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, a: number) => {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#3A1A12'; ctx.beginPath(); ctx.moveTo(x - w / 2, y + 70); ctx.quadraticCurveTo(x, y - 18, x + w / 2, y + 70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = CELL; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - w / 2, y + 70); ctx.quadraticCurveTo(x, y - 18, x + w / 2, y + 70); ctx.stroke();
  ctx.strokeStyle = EMB.hot; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, px = x - w / 2 + w * u, py = y + 70 - 4 * u * (1 - u) * 88 + 0, nx = (px - x) / w * 0.6;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + nx * 18, py - 18); ctx.moveTo(px + nx * 18, py - 18); ctx.lineTo(px + nx * 18 - 6, py - 26); ctx.moveTo(px + nx * 18, py - 18); ctx.lineTo(px + nx * 18 + 6, py - 26); ctx.stroke(); }
  ctx.restore();
};
// a virus-like particle (generic): a shell with spikes; seed varies the candidate
const particle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, col: string, a: number) => {
  const n = seed < 0 ? 12 : 7 + Math.floor(hash(seed, 3) * 9), rr = seed < 0 ? r : r * (0.75 + 0.5 * hash(seed, 4)), sl = seed < 0 ? 0.45 : 0.2 + 0.5 * hash(seed, 5);
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) { const an = i / n * 6.283 + (seed < 0 ? 0 : hash(seed, 6)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); ctx.lineTo(x + Math.cos(an) * rr * (1 + sl), y + Math.sin(an) * rr * (1 + sl)); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(an) * rr * (1 + sl), y + Math.sin(an) * rr * (1 + sl), 4, 0, 6.283); ctx.fill(); }
  const g = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 2, x, y, rr); g.addColorStop(0, '#FF8A6E'); g.addColorStop(1, '#8E1E10');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.283); ctx.fill();
  ctx.restore();
};
const box = (ctx: CanvasRenderingContext2D, x: number, y: number, a: number, col = 'rgba(175,183,194,0.45)') => {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,16,20,0.9)'; ctx.fillRect(x, y, BOX.w, BOX.h);
  ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, BOX.w, BOX.h); ctx.restore();
};
// a run of the engine: candidates flicker for the run window [r0, r1], then the converged design from r1
const run = (t: number, r0: number, r1: number) => ({on: t >= r0, done: t >= r1, cand: Math.floor((t - r0) / 0.1), fit: t < r0 ? 0 : t >= r1 ? 1 : 0.15 + 0.7 * u01(t, r0, r1) + 0.08 * Math.sin((t - r0) * 37)});

export const DesignEngine: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  const c = useMemo(cues, []);
  const ref = useRef<HTMLCanvasElement>(null);
  const mind = useMemo(() => buildMind(6262, 1500, 3000, 20, true), []);
  // timings (Part s)
  const head = smooth(u01(t, at + 0.15, at + 0.6)), eng = smooth(u01(t, at + 0.1, at + 0.9));
  const tgt1 = smooth(u01(t, c.ai - 0.15, c.ai + 0.3)), R1 = run(t, c.des - 0.1, c.drug), res1 = snap(u01(t, c.drug, c.drug + 0.3));
  const swing = smooth(u01(t, c.help - 0.25, c.help + 0.3)), tgt2 = smooth(u01(t, c.help - 0.1, c.help + 0.3)), R2 = run(t, c.des2 - 0.1, c.path), res2 = snap(u01(t, c.path, c.path + 0.3));
  const dim1 = 1 - 0.55 * swing;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#05070A'; ctx.fillRect(0, 0, W, H);
    // boxes
    box(ctx, TX, Y1, tgt1 * dim1); box(ctx, RX, Y1, (R1.on ? 1 : 0) * dim1, res1 > 0 ? GREEN : undefined);
    box(ctx, TX, Y2, tgt2); box(ctx, RX, Y2, R2.on ? 1 : 0, res2 > 0 ? RED : undefined);
    // the aim line: from the engine's intake to the active target (it swings: the one change); the output line to the result
    const inX = EX - 175, inY = EY, ang = (1 - swing) * Math.atan2(Y1 + BOX.h / 2 - inY, TX + BOX.w - inX) + swing * Math.atan2(Y2 + BOX.h / 2 - inY, TX + BOX.w - inX);
    const ty = (1 - swing) * (Y1 + BOX.h / 2) + swing * (Y2 + BOX.h / 2), tx = TX + BOX.w;
    if (tgt1 > 0) {
      ctx.save(); ctx.globalAlpha = tgt1; ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(inX, inY); ctx.stroke();
      ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(inX, inY, 7, 0, 6.283); ctx.fill();
      // pulses travelling in while a run is on
      [R1, R2].forEach((R, i) => { if (!R.on || R.done || (i === 0 && swing > 0.5)) return; for (let k = 0; k < 3; k++) { const u = ((t * 2.2 + k / 3) % 1); ctx.fillRect(tx + (inX - tx) * u - 5, ty + (inY - ty) * u - 5, 10, 10); } });
      void ang; ctx.restore();
    }
    const out = (y: number, R: ReturnType<typeof run>, a: number, col: string) => { if (!R.on || a <= 0) return; const ox = EX + 175; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = R.done ? col : '#AFB7C2'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ox, EY); ctx.lineTo(RX, y + BOX.h / 2); ctx.stroke(); if (!R.done) { ctx.fillStyle = '#AFB7C2'; for (let k = 0; k < 3; k++) { const u = ((t * 2.2 + k / 3) % 1); ctx.fillRect(ox + (RX - ox) * u - 5, EY + (y + BOX.h / 2 - EY) * u - 5, 10, 10); } } ctx.restore(); };
    out(Y1, R1, dim1, GREEN); out(Y2, R2, 1, RED);
    // the engine (the film's mind), busier while it designs
    ctx.save(); ctx.globalAlpha = eng; drawMind(ctx, mind, t * ((R1.on && !R1.done) || (R2.on && !R2.done) ? 1.6 : 1), EX, EY, 250); ctx.restore();
    // target 1: the disease protein; target 2: human cells
    protein(ctx, TX + 200, Y1 + 130, 74, tgt1 * dim1);
    cells(ctx, TX + 200, Y2 + 120, 300, tgt2);
    // results: candidates flicker (fit bar climbs), then the converged design
    const bar = (x: number, y: number, R: ReturnType<typeof run>, col: string, a: number) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#23272E'; ctx.fillRect(x, y, 170, 10); ctx.fillStyle = R.done ? col : '#AFB7C2'; ctx.fillRect(x, y, 170 * Math.min(1, R.fit), 10); ctx.restore(); };
    if (R1.on) {
      protein(ctx, RX + 150, Y1 + 125, 62, dim1);
      if (!R1.done) molecule(ctx, RX + 310, Y1 + 120, 1.05, R1.cand + 11, '#AFB7C2', 1);
      else molecule(ctx, RX + 150 + 62 * 0.62 + (1 - res1) * 120, Y1 + 125, 1.05, -1, GREEN, dim1);
      bar(RX + 210, Y1 + 204, R1, GREEN, dim1);
    }
    if (R2.on) {
      cells(ctx, RX + 200, Y2 + 120, 300, 1);
      if (!R2.done) particle(ctx, RX + 315, Y2 + 92, 22, R2.cand + 51, '#AFB7C2', 1);
      else particle(ctx, RX + 200 + (1 - res2) * 110, Y2 + 88 + (1 - res2) * 4, 25, -1, RED, 1);
      bar(RX + 210, Y2 + 204, R2, RED, 1);
    }
  }, [t]); // eslint-disable-line
  const mono = (x: number, y: number, s: string, col: string, o: number, size = 24, extra: React.CSSProperties = {}) => o > 0.005 &&
    <div key={s + x + y} style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap', ...extra}}>{s}</div>;
  const sameO = smooth(u01(t, c.path + 0.1, c.path + 0.45));
  return <AbsoluteFill>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {mono(110, 52, 'one design engine, two targets', WHITE, head, 32)}
    <Caption top={104} o={head} since={t - at - 0.15} t="Illustrative · a real precedent: Urbina et al., Nature Machine Intelligence (2022): a drug-discovery model, pointed the other way, proposed toxic molecules" />
    {/* target labels (box headers) */}
    {mono(TX + 16, Y1 + 12, 'target: a disease protein', PROT, tgt1 * dim1, 22)}
    {mono(TX + 16, Y2 + 12, 'target: human cells', EMB.hot, tgt2, 22)}
    {/* results */}
    {mono(RX + 16, Y1 + 12, R1.done ? 'result: a medicine' : 'designing…', R1.done ? GREEN : '#AFB7C2', (R1.on ? 1 : 0) * dim1, 22)}
    {mono(RX + 16, Y1 + 196, 'fit', MIST, (R1.on ? 1 : 0) * dim1, 20)}
    {mono(RX + 16, Y2 + 12, R2.done ? 'result: a pathogen design' : 'designing…', R2.done ? RED : '#AFB7C2', R2.on ? 1 : 0, 22)}
    {mono(RX + 16, Y2 + 196, 'fit', MIST, R2.on ? 1 : 0, 20)}
    {mono(RX, Y1 + BOX.h + 12, 'binds the disease protein, blocks it', GREEN, res1 * dim1, 22)}
    {mono(RX, Y2 + BOX.h + 12, 'binds human cells, attacks them', RED, res2, 22)}
    {/* the engine */}
    {mono(EX, EY + 190, 'the AI design engine', WHITE, eng * (1 - sameO), 26, {transform: 'translateX(-50%)'})}
    {mono(EX, EY + 190, 'same engine · same process', WHITE, sameO, 26, {transform: 'translateX(-50%)'})}
    {mono(EX, EY + 226, 'only the target changed', '#C9C2B6', sameO, 22, {transform: 'translateX(-50%)'})}
  </AbsoluteFill>;
};
