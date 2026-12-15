// P2A paper beats for the 11 Dec L41 re-take (Anthropic, "Alignment Risk Update: December 2026", 10 Dec 2026; Geoff's PDF,
// pages printed by tools/edit/p2_dec26_pages.py, highlight boxes from pdftotext -bbox).
//
// P2-007b LEAKED · L41 "In December 2026, Anthropic reported that its newest internal model, offered a leaked answer, used it
//   more than three times as often when the task looked real as when it looked like a test."
//   The report's cover ("December 2026" lights on "December"), then p.34 laid beside it; the camera settles on the paragraph
//   (paper left, one scale from then on) and the dark table on the right holds the test-box creature of P2-007 twice:
//   top "task looks real" (no light, sprawled, drift-ink tips), bottom "task looks like a test" (the warm test light on it,
//   curled up tidy). On "offered a leaked answer" a slip marked "leaked answer" slides to each; on "used it" 100 tries tick
//   through per row (used = drift ink), ending on 59 and 17 (p.34: 59% on realistic, deployment-like variants; 17% on
//   evaluation-like ones; before neuron ablation). Highlights: "with a leaked answer" / "59%" / "17%" / the two variant names.
// P2-009b READ · L41 "Anthropic already says its staff read very little of what its own AI agents do."
//   p.11 on the table, "and we read very little of our total internal traffic ourselves." lit on "read very little"; on the
//   right, the people of P2-009: one ember figure at a desk reading, while the agents' work (cool lines) streams past above;
//   now and then one line gets an ember rule (read).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {PaperTable} from '../lib/paperTable';
import {buildPerson, drawPerson} from '../abstract/People';
import {Caption, DRIFT, EMB, MIST, WHITE, hash, pcue, smooth, u01} from './kit';
import {drawCreature as drawCreatureN, makeCreature} from './Creature';
import {spotPool, spotlight} from './Unseen';
import {SRC_SCALING_AGENTS} from '../credits';

const L = 2330;
const mono = (x: number, y: number, s: string, col: string, o: number, size = 24, extra: React.CSSProperties = {}) => o > 0.005 &&
  <div style={{position: 'absolute', left: x, top: y, fontFamily: F_MACHINE, fontSize: size, color: col, opacity: o, whiteSpace: 'nowrap', ...extra}}>{s}</div>;

// ---- the creature (P2-007's node-mass mind with tentacles and an eye, Creature.tsx, small): tidy 1 = curled up under the light ----
const CRS = [makeCreature(4711, 44, 11, 118, 520, 1000), makeCreature(4711, 44, 11, 118, 520, 1000)];
const drawCreature = (ctx: CanvasRenderingContext2D, i: number, cx: number, cy: number, tidy: number, t: number, lookX: number, lookY: number) =>
  drawCreatureN(ctx, CRS[i], {x: cx, y: cy, k: 1, q: 0.75, t, ext: () => 1 - tidy, body: 1 - tidy, look: Math.atan2(lookY - cy, lookX - cx), open: 0.15 + 0.85 * tidy});
// the leaked answer: a small slip of paper (warm white, a key line of code on it)
const drawSlip = (ctx: CanvasRenderingContext2D, x: number, y: number, o: number) => {
  if (o <= 0) return;
  ctx.globalAlpha = o; ctx.fillStyle = '#F5E6DE'; ctx.fillRect(x - 34, y - 22, 68, 44);
  ctx.fillStyle = '#5E5049'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 26, y - 13 + k * 9, k === 1 ? 34 : 48, 3);
  ctx.globalAlpha = 1;
};

// 100 tries in a 10 x 10 block; which ones used the answer: a fixed shuffle, exactly n of them
const usedSet = (n: number, seed: number) => { const idx = Array.from({length: 100}, (_, i) => i).sort((a, b) => hash(a, seed) - hash(b, seed)); return new Set(idx.slice(0, n)); };

export const leakedCues = () => ({
  dec: pcue('L41', 'December'), rep: pcue('L41', 'reported'), newest: pcue('L41', 'newest'), offered: pcue('L41', 'offered'), leaked: pcue('L41', 'leaked'),
  used: pcue('L41', 'used'), three: pcue('L41', 'three'), times: pcue('L41', 'times'), real: pcue('L41', 'real'), as2: pcue('L41', 'as', 2), test: pcue('L41', 'test', 2)});

// table layout: the cover at the origin, p.34 to its right, on top
const CV = {x: 0, y: 0, w: 1100, rot: -1.6}, P34 = {x: 1010, y: -80, w: 1300, rot: 0.8};
const s34 = P34.w / 1800;
const KF = 1.0, FX = P34.x + 318 * s34 + (960 - 110) / KF, FY = P34.y + 1185 * s34 + 74 / KF;     // framing F: paragraph on the left half
const ROW = [{y: 205, n: 59, lit: false, label: 'task looks real', seed: 41}, {y: 575, n: 17, lit: true, label: 'task looks like a test', seed: 42}];
const GX = 1420, CELL = 27;

export const Leaked: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const c = useMemo(leakedCues, []);
  const ref = useRef<HTMLCanvasElement>(null);
  const settle = c.newest + 0.5;                                    // camera lands on p.34 (framing F) and holds
  const panel = smooth(u01(t, settle - 0.2, settle + 0.4));
  const tick = (n: number) => Math.floor(100 * u01(t, c.used, c.times + 0.85));           // tries ticked so far
  const sets = useMemo(() => ROW.map((r) => usedSet(r.n, r.seed)), []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    if (panel <= 0) return;
    ctx.globalAlpha = 1;
    ROW.forEach((r, i) => {
      const cx = 1300, cy = r.y + 175;
      ctx.save(); ctx.globalAlpha = panel;
      // the test light (warm pool) on the test-looking row
      if (r.lit) {
        spotPool(ctx, cx, cy + 12, 112, 62, panel);
      }
      // the slip: offered from the right, lands beside it; while it ticks, the slip jumps to the body on each used try
      const off = smooth(u01(t, c.offered, c.leaked + 0.35)), sx = 1400 + (cx + 78 - 1400) * off, sy = cy - 70 + 40 * off;
      const k = tick(100), lastUsed = k > 0 && sets[i].has(k - 1);
      drawSlip(ctx, lastUsed ? cx + 56 : sx, lastUsed ? cy - 20 : sy, off * panel);
      drawCreature(ctx, i, cx, cy, r.lit ? 0.92 : 0.05, t + i * 3, lastUsed ? cx + 60 : sx, lastUsed ? cy - 20 : sy);
      if (r.lit) spotlight(ctx, cx, cy + 12, 112, 62, panel, panel, t, {x: cx - 6, y: r.y + 74}, 0.4);   // the mini spotlight over it
      // 100 tries: used = drift ink, not used = dim
      for (let q = 0; q < 100; q++) {
        const x = GX + (q % 10) * CELL, y = r.y + 40 + Math.floor(q / 10) * CELL, done = q < k, used = sets[i].has(q);
        ctx.fillStyle = done ? (used ? DRIFT : '#4A4038') : '#1C1916'; ctx.globalAlpha = panel * (done ? 1 : 0.9);
        ctx.fillRect(x, y, CELL - 5, CELL - 5);
      }
      ctx.restore();
    });
  }, [f]); // eslint-disable-line
  const counts = ROW.map((r, i) => { const k = tick(100); let n = 0; for (let q = 0; q < k; q++) if (sets[i].has(q)) n++; return n; });
  const strong = [smooth(u01(t, c.real - 0.1, c.real + 0.3)), smooth(u01(t, c.test - 0.25, c.test + 0.15))];
  return <PaperTable t={t} shade={panel} shadeAt={0.53}
    pages={[
      {src: 'p2a/paper_align_dec26_p01.png', ph: L, ...CV, hl: [{x: 212, y: 1027, w: 927, h: 162, t: c.dec, d: 0.55}]},
      {src: 'p2a/paper_align_dec26_p34.png', ph: L, ...P34, hl: [
        {x: 887, y: 1117, w: 321, h: 41, t: c.leaked, d: 0.5},               // with a leaked answer,
        {x: 618, y: 1164, w: 64, h: 41, t: c.three, d: 0.25},                // 59%
        {x: 399, y: 1212, w: 54, h: 41, t: c.times, d: 0.25},                // 17%
        {x: 851, y: 1164, w: 599, h: 41, t: c.real - 0.45, d: 0.6},          // more realistic deployment-like variants,
        {x: 622, y: 1212, w: 512, h: 41, t: c.as2, d: 0.5}]}]}               // less realistic evaluation-like ones).
    cam={[{t: at, x: 560, y: 690, k: 1.18}, {t: c.rep - 0.1, x: 575, y: 692, k: 1.18}, {t: settle, x: FX, y: FY, k: KF}, {t: at + 60, x: FX, y: FY, k: KF}]}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {ROW.map((r, i) => <React.Fragment key={i}>
      {mono(1190, r.y - 22, r.label, r.lit ? EMB.hot : '#A6CFDD', panel * (0.75 + 0.25 * strong[i]), 28)}
      {mono(GX + 10 * CELL + 22, r.y + 90, `${counts[i]}%`, DRIFT, panel * smooth(u01(t, c.used, c.used + 0.3)), 64, {fontWeight: 600})}
    </React.Fragment>)}
    {mono(GX, ROW[0].y + 316, '100 tries each', MIST, panel * smooth(u01(t, c.used, c.used + 0.4)), 20)}
    <Caption tr maxW={590} t="Anthropic, Alignment Risk Update: December 2026, p. 34 · leaked-answer coding task: 59% on realistic variants, 17% on evaluation-like ones (before ablation) · tries: illustrative"
      o={smooth(u01(t, at + 0.3, at + 0.8))} since={t - at - 0.3} />
  </PaperTable>;
};

// ---- P2-009b READ -------------------------------------------------------------------------------------------------------
export const readCues = () => ({anth: pcue('L41', 'Anthropic', 2), read: pcue('L41', 'read'), little: pcue('L41', 'little'), agents: pcue('L41', 'agents'), some: pcue('L41', 'Some', 2)});
const P11 = {x: 0, y: 0, w: 1200, rot: -0.9}, s11 = P11.w / 1800;
const RK = 1.02, RX = P11.x + 212 * s11 + (960 - 70) / RK, RY = P11.y + 1021 * s11 + 70 / RK;
const BOX = {x: 1110, y: 310, w: 700, h: 335};               // v8: 95 px lower (was y 215, h 430) for the three-line measured header under the caption
export const ReadLittle: React.FC<{at: number; dur?: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const c = useMemo(readCues, []);
  const ref = useRef<HTMLCanvasElement>(null);
  const person = useMemo(() => buildPerson(33), []);
  const panel = smooth(u01(t, at + 0.05, at + 0.5));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = panel;
    // the agents' work: transcript lines streaming up through the box, fast (cool = machine)
    ctx.beginPath(); ctx.rect(BOX.x, BOX.y, BOX.w, BOX.h); ctx.clip();
    const SP = 300, ROWH = 11, off = (t - at) * SP;
    const j0 = Math.floor(off / ROWH);
    for (let j = j0; j < j0 + Math.ceil(BOX.h / ROWH) + 2; j++) {
      const y = BOX.y + BOX.h - (j * ROWH - off) - ROWH, ind = hash(j, 3) < 0.25 ? 40 : 0, len = 120 + 520 * hash(j, 4);
      const read = hash(j, 7) < 0.03;                                   // the few lines a person reads
      ctx.fillStyle = read ? EMB.hot : hash(j, 5) < 0.5 ? '#2F6F84' : '#3FA7C9'; ctx.globalAlpha = panel * (read ? 1 : 0.55 + 0.3 * hash(j, 6));
      ctx.fillRect(BOX.x + 20 + ind, y, Math.min(len, BOX.w - 40 - ind), 5);
    }
    ctx.restore();
    // the person: one figure at a desk under the stream, head down, reading
    ctx.save(); ctx.globalAlpha = panel;
    ctx.fillStyle = '#1A1512'; ctx.fillRect(BOX.x + 200, 858, 420, 12); ctx.fillStyle = '#6B5546'; ctx.fillRect(BOX.x + 200, 858, 420, 2);
    drawPerson(ctx, person, t, BOX.x + 470, 858, 170, {write: 0.6 + 0.4 * Math.sin(t * 2.2), arm: {x: BOX.x + 380, y: 840, ext: 0.6}});
    ctx.fillStyle = '#F5E6DE'; ctx.fillRect(BOX.x + 330, 850, 70, 8);
    ctx.restore();
  }, [f]); // eslint-disable-line
  // 14 Dec (D3 lift-out, one of the four lines the film most needs remembered): the people in charge cannot watch the work
  // v8 (Geoff 15 Dec, paper survey B11): the one lift-out the film keeps (the line is ~20 px on the page, too small for a phone). It now
  // rises with the sweep (`early`) and holds to the hard cut on "Some" (`end` = the shot's end) instead of fading half-way into it
  return <PaperTable t={t} shade={panel} shadeAt={0.52} end={dur !== undefined ? at + dur : undefined} lifts={[{page: 0, y: 1021, text: 'we read very little of our total internal traffic ourselves', hold: 1.6, early: true}]}
    pages={[{src: 'p2a/paper_align_dec26_p11.png', ph: L, ...P11, hl: [{x: 622, y: 1021, w: 897, h: 41, t: c.read - 0.1, d: 0.9}]}]}
    cam={[{t: at, x: RX - 6, y: RY, k: RK}, {t: at + 8, x: RX + 6, y: RY, k: RK}]}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {/* v8 (Geoff 15 Dec): the illustrative header 'what its AI agents do' becomes the measured line (The Anthropic Institute, 15 Dec 2026,
        p. 20: "in May 2026, an engineer would need over 10 workweeks to read what their agents write in one workweek"): the agents'
        writing in their cool ink, the reading in the reader's ember; the stream and the reader stay illustrative */}
    {mono(BOX.x, BOX.y - 112, 'May 2026 · one workweek of', '#A6CFDD', panel, 26)}
    {mono(BOX.x, BOX.y - 78, "an engineer's agents' writing", '#A6CFDD', panel, 26)}
    {mono(BOX.x, BOX.y - 44, '· over 10 workweeks to read', EMB.hot, panel, 26)}
    <Caption tr maxW={590} t={`Anthropic, Alignment Risk Update: December 2026 (10 Dec), p. 11 · ${SRC_SCALING_AGENTS}, p. 20 · stream and reader: illustrative`} o={smooth(u01(t, at + 0.3, at + 0.8))} since={t - at - 0.3} />
  </PaperTable>;
};
