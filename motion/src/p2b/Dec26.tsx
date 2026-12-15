// P2B paper beats for the 11 Dec L47 / L53 re-takes (Anthropic, "AI R&D Risk Update: December 2026", 10 Dec 2026; Geoff's PDF,
// pages printed by tools/edit/p2_dec26_pages.py at 1800 px, highlight boxes from pdftotext -bbox).
//
// P2-023c DELAY · L47 "In December 2026, Anthropic delayed its next major training run by at least six weeks, mainly to tighten
//   security. It also began waiting fourteen days before using each new model to improve the next."
//   The report's cover ("December 2026" on "December"), then p.20 (§3.2.1) and p.21 (§3.2.5) at one scale, paper on the left.
//   On the right, the Pacing calendar's own grammar (one page = one month of 30 day cells; ember days = time a human choice
//   buys; the cool marker = the machine's next step), so the cut into P2-023b continues it:
//   row 1 "next major training run": pages Nov 2026 / Dec 2026 / Jan 2027; on "at least six weeks" 42 day cells fill and push
//   the run's marker from November into January (start days illustrative; the report: "from November 2026 to January 2027").
//   row 2 "each new frontier model": a page whose first 14 cells fill on "fourteen days"; on "improve the next" the cool marker
//   steps off the 14th day.
// P2-030d METR · L53 "A team from METR already has access inside Anthropic comparable to an employee's."
//   p.21 §3.2.4 on the left ("A team from METR now has such access" on "A team from METR"; "…roughly comparable to that which an
//   employee assessing risk would have." on "inside Anthropic"); on the right the evaluation panel's world (P2-030): the lab's
//   line with the sealed model inside; three outside evaluators (ember) walk in through the line and sit at the model.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F_MACHINE} from '../lib/theme';
import {PaperTable} from '../lib/paperTable';
import {Caption, EMB, Lab, MIST, STEEL, WHITE, calFront, cue, smooth, u01, useCanvas, useT} from './kit';
import {ModelBox} from './Testing';

const L = 2330;

// ---- P2-023c ----------------------------------------------------------------------------------------------------------
export const DELAY_AT = () => cue('L47', 'December') - 0.2;
const CV = {x: -1400, y: 140, w: 1100, rot: -1.4}, P20 = {x: 0, y: 0, w: 1100, rot: -0.7}, P21 = {x: 40, y: 1240, w: 1100, rot: 0.6};
const sp = 1100 / 1800, KD = 1.1;
const camOn = (p: {x: number; y: number}, px: number, py: number, sx: number, sy: number) => ({x: p.x + px * sp + (960 - sx) / KD, y: p.y + py * sp + (540 - sy) / KD});
// the calendar (screen px), same page as Pacing: 136 x 150, 30 cells in six columns of five, step 152
const X0 = 1170, STEP = 152, PW = 136, PH = 150, DAYS = 30;   // QA 12 Dec: 1130 -> 1170 and source plates max 680 wide, clear of the page edge
const R1 = 250, R2 = 640;
const START1 = 20, WAIT1 = 42;                                     // planned start: day 21 of the November page (illustrative); 6 weeks

export const Delay: React.FC = () => {
  const AT = useMemo(DELAY_AT, []), t = useT(AT);
  const c = useMemo(() => ({dec: cue('L47', 'December'), anth: cue('L47', 'Anthropic'), delayed: cue('L47', 'delayed'), least: cue('L47', 'least'), six: cue('L47', 'six'),
    weeks: cue('L47', 'weeks'), tighten: cue('L47', 'tighten'), also: cue('L47', 'also'), fourteen: cue('L47', 'fourteen'), days: cue('L47', 'days'), using: cue('L47', 'using'),
    improve: cue('L47', 'improve'), next: cue('L47', 'next', 2)}), []);
  const onP20 = c.anth + 0.05, toP21 = c.also + 0.75;                    // camera: cover -> p.20 -> p.21
  const panel = smooth(u01(t, onP20 - 0.1, onP20 + 0.5));
  const r2 = smooth(u01(t, c.also - 0.1, c.also + 0.4));
  const fill1f = WAIT1 * u01(t, c.least - 0.1, c.weeks + 0.45), fill1 = Math.floor(fill1f);
  const fill2f = 14 * u01(t, c.fourteen, c.days + 0.3), fill2 = Math.floor(fill2f);
  const step = smooth(u01(t, c.improve - 0.1, c.improve + 0.4));
  const canvas = useCanvas((ctx) => {
    if (panel <= 0) return;
    const page = (x: number, y: number, filled: (d: number) => boolean, o: number, lit: boolean) => {
      ctx.globalAlpha = o * (lit ? 1 : 0.55); ctx.strokeStyle = lit ? WHITE : MIST; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, PW, PH);
      if (lit) { ctx.fillStyle = 'rgba(245,230,222,0.10)'; ctx.fillRect(x, y, PW, 34); }
      for (let d = 0; d < DAYS; d++) {
        const cx = x + 5 + Math.floor(d / 5) * 21, cy = y + 42 + (d % 5) * 21;
        if (filled(d)) { ctx.globalAlpha = o; ctx.fillStyle = EMB.hot; ctx.fillRect(cx, cy, 17, 17); }
        else { ctx.globalAlpha = o * 0.28; ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.strokeRect(cx + 0.5, cy + 0.5, 16, 16); }
      }
      ctx.globalAlpha = 1;
    };
    const marker = (x: number, y: number, o: number) => {
      ctx.globalAlpha = o; ctx.strokeStyle = C.machine_cool; ctx.fillStyle = C.machine_cool; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + PH + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 9, y - 26); ctx.lineTo(x + 9, y - 26); ctx.lineTo(x, y - 14); ctx.fill(); ctx.globalAlpha = 1;
    };
    // row 1: Nov, Dec, Jan; the 42 days from the planned start
    for (let m = 0; m < 3; m++) page(X0 + m * STEP, R1, (d) => { const k = m * 30 + d; return k >= START1 && k < START1 + fill1; }, panel, m === 0 || START1 + fill1 > m * 30);
    // QA phase 0 (16 Dec): both markers glide on the fill front (kit calFront), landing where the stepped ones rested
    marker(calFront(X0, STEP, START1 + fill1f, START1, START1 + WAIT1, X0 - 14), R1, panel);
    // row 2: one page; the first 14 days of each new model
    page(X0, R2, (d) => d < fill2, r2, true);
    const m0 = calFront(X0, STEP, fill2f, 0, 14, X0 - 2), mx = m0 + step * (X0 + PW + 14 - m0);
    marker(mx, R2, r2);
  }, [t], true);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const done1 = a(c.weeks + 0.35, 0.3), done2 = a(c.days + 0.2, 0.3);
  const F20 = camOn(P20, 212, 690, 70, 470), F21 = camOn(P21, 212, 1290, 70, 470), FC = camOn(CV, 212, 1100, 160, 520);
  // v8 (Geoff 15 Dec, paper survey B17 leftover): the cover is framed a little wider and higher (k 1.0 -> KC, centre moved by FCD) so the
  // whole cover head, logo to "December 10, 2026", sits between y ~50 and ~840 (house rule: nothing important below y 880; the date was
  // at y ~1010). Same keyframe times, so nothing moves against the narration.
  const KC = 0.78, FCD = {x: 180, y: 118}, FCW = {x: FC.x + FCD.x, y: FC.y + FCD.y};
  // v8 (Geoff 15 Dec, paper survey B18): the 14 Dec lift-out of "delay this training run by at least six weeks" is gone (it rose after
  // the narrator had moved on to "fourteen days"); the highlight and the calendar carry it
  return <PaperTable t={t} shade={panel} shadeAt={0.53}
    pages={[
      {src: 'p2b/paper_rnd_dec26_p01.png', ph: L, ...CV, hl: [{x: 212, y: 1091, w: 1056, h: 184, t: c.dec, d: 0.55}]},
      {src: 'p2b/paper_rnd_dec26_p20.png', ph: L, ...P20, hl: [
        {x: 689, y: 753, w: 332, h: 41, t: c.delayed, d: 0.55},              // delay this training run
        {x: 1029, y: 753, w: 312, h: 41, t: c.least - 0.2, d: 0.5},           // by at least six weeks,
        {x: 1349, y: 753, w: 237, h: 41, t: c.weeks + 0.25, d: 0.3}, {x: 212, y: 800, w: 322, h: 41, t: c.weeks + 0.55, d: 0.4},   // from November / 2026 to January 2027,
        {x: 1155, y: 800, w: 354, h: 41, t: c.tighten - 0.1, d: 0.4}, {x: 212, y: 848, w: 583, h: 41, t: c.tighten + 0.3, d: 0.5}]},   // strengthen the security / measures protecting its model weights
      {src: 'p2b/paper_rnd_dec26_p21.png', ph: L, ...P21, hl: [
        {x: 912, y: 1289, w: 674, h: 41, t: toP21 + 0.65, d: 0.55},           // for the first 14 days after training each model
        {x: 835, y: 1336, w: 741, h: 41, t: c.using - 0.1, d: 0.7}, {x: 212, y: 1384, w: 818, h: 41, t: c.using + 0.6, d: 0.6}]}]}   // we will not apply that model … future frontier AI models.
    // v8 (Geoff 15 Dec, paper survey B17): the cover holds 0.45 s longer (the glide to p.20 now runs onP20 - 0.1 -> onP20 + 0.45; the first
    // p.20 stroke, on "delayed", still lands after the camera)
    cam={[{t: AT, ...FCW, k: KC}, {t: onP20 - 0.1, ...FCW, k: KC}, {t: onP20 + 0.45, ...F20, k: KD}, {t: toP21, ...F20, k: KD}, {t: toP21 + 0.6, ...F21, k: KD}, {t: AT + 30, ...F21, k: KD}]}>
    {canvas}
    {['Nov 2026', 'Dec 2026', 'Jan 2027'].map((m, i) => <Lab key={m} x={X0 + i * STEP + PW / 2} y={R1 + 3} t={m} size={22} mono center c={i === 0 || START1 + fill1 > i * 30 ? WHITE : MIST} o={panel} />)}
    <Lab x={calFront(X0, STEP, START1 + fill1f, START1, START1 + WAIT1, X0 - 14)} y={R1 + PH + 22} t={fill1 > 0 ? 'now: January 2027' : 'planned: November 2026'} size={22} mono c={C.machine_cool} o={panel} center />
    <Lab x={X0 + PW / 2} y={R2 + 3} t="days 1-30" size={22} mono center c={WHITE} o={r2} />
    {/* v8 (paper survey B17 leftover): over the white cover and p.20 the caption gets the credit's faint dark plate, which fades out as the
        panel's shade comes in behind it */}
    <Caption tr shade top={44} maxW={680} back={1 - panel} t="Anthropic, AI R&D Risk Update: December 2026 (10 Dec), pp. 20-21 · day cells: one page = 30 days; the November start day is illustrative" o={a(AT + 0.3)} since={t - AT - 0.3} />
  </PaperTable>;
};

// ---- P2-030d METR -----------------------------------------------------------------------------------------------------
export const METR_AT = cue('L53', 'team') - 0.27;
export const METR_END = cue('L53', 'Most') - 0.196;
const P21M = {x: 0, y: 0, w: 1100, rot: 0.6}, KM = 1.1;
const LABB = {x: 1150, y: 260, w: 640, h: 470}, LINE_X = LABB.x;
const Fig: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => <g opacity={o} transform={`translate(${x} ${y})`}>
  <circle cx={0} cy={-30} r={11} fill={EMB.hot} /><path d="M -18 7 v -9 a 18 15 0 0 1 36 0 v 9 Z" fill={EMB.hot} /></g>;
export const Metr: React.FC = () => {
  const t = useT(METR_AT);
  const c = useMemo(() => ({team: cue('L53', 'team'), meter: cue('L53', 'Meter'), access: cue('L53', 'access'), inside: cue('L53', 'inside'), anth: cue('L53', 'Anthropic'),
    comp: cue('L53', 'comparable'), emp: cue('L53', 'employee')}), []);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const panel = a(METR_AT, 0.4), walk = smooth(u01(t, c.access - 0.1, c.anth + 0.2));
  const FM = {x: P21M.x + 212 * (1100 / 1800) + (960 - 70) / KM, y: P21M.y + 980 * (1100 / 1800) + (540 - 470) / KM};
  return <PaperTable t={t} shade={panel} shadeAt={0.53}
    pages={[{src: 'p2b/paper_rnd_dec26_p21.png', ph: L, ...P21M, hl: [
      // v8 (Geoff 15 Dec, paper survey B19): the lone 20 px "A" at the end of the line above is no longer lit (it joined two lines into one
      // group too wide for any punch), so "team from METR now has such access" is one group with a gentle punch; the second stroke is
      // trimmed to the spoken words "roughly comparable to that which an employee" (x 405-1113, pdftotext -bbox of p.21; was 212-1512)
      {x: 212, y: 1003, w: 574, h: 41, t: c.team, d: 0.75},                                                                // team from METR now has such access
      {x: 405, y: 956, w: 708, h: 41, t: c.inside - 0.1, d: 0.85}]}]}                                                       // roughly comparable to that which an employee
    cam={[{t: METR_AT, x: FM.x - 4, y: FM.y, k: KM}, {t: METR_AT + 6, x: FM.x + 4, y: FM.y, k: KM}]}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: panel}}>
      {/* the lab's line (steel), the sealed model inside */}
      <rect x={LABB.x} y={LABB.y} width={LABB.w} height={LABB.h} fill="rgba(20,24,30,0.6)" stroke={STEEL} strokeWidth={2} />
      <ModelBox x={LABB.x + 400} y={LABB.y + 170} s={150} />
      {/* three evaluators: from outside the line, in through it, to the model */}
      {[0, 1, 2].map((i) => { const x0 = LABB.x - 60 - i * 50, x1 = LABB.x + 300 - i * 14, y = LABB.y + 170 + i * 70;
        return <Fig key={i} x={x0 + (x1 - x0) * smooth(u01(walk, i * 0.12, 0.76 + i * 0.12))} y={y} />; })}
    </svg>
    <Caption tr shade maxW={680} t="Anthropic, AI R&D Risk Update: December 2026 (10 Dec), p. 21 · lab and evaluators: illustrative" o={a(METR_AT + 0.3)} since={t - METR_AT - 0.3} />
  </PaperTable>;
};
