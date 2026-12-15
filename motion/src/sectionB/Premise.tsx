// v8 (Geoff 15 Dec): B1 is the simulation against the AI Futures Project's Q3.5 forecast (RulerSet.tsx; docs/v8/ai2027_chart.md).
//  The L19 window is 2026.5-2030.5 now (X0_19/X1_19/PL19), zooming out to the run chart's 2026.6-2040.5 on "years to 2040"
//  exactly as before (same zk, same hand-off). B1 carries its own source line (credits.ts SRC_B1) from "within" and shows the
//  SIMULATION tag (from "within") and the EXPERT FORECAST tag (from "follows") while it is on screen; both leave with the B1
//  layer and come back at "this mark" / "this one" as before.
// v15 (14 Dec, M2 narration + "the ruler is set"): L19 and L21 are ONE line now (vo/P1, 14 Dec take; L21 removed). B1 is
//  sectionB/RulerSet.tsx (B1_RULER = true): the film's ruler, one pin, one band, a mind beside a person, the forecasts as
//  cumulative bands, the slip; its ruler becomes this chart's time axis at "I built a simulation". The v14 ladder/calendar below
//  stays reachable with B1_RULER = false (its cues fall back to "never" where the M2 take lacks the words). B2-B5 are re-cued to
//  the M2 words (no look change): hand-off on "built", the pen lands on "2040", the fan on "ten thousand", no shock flash (the
//  line no longer says "shocks"), the grid from "goes well." (SimRuns gridCues), the SIMULATION tag on "this mark" and the
//  EXPERT FORECAST tag (lib/ForecastTag) under it on "this one". AGI is not in B1; it lands in the Hall on L23's "AGI" (HallV3,
//  DEFS below).
// v14 (11 Dec batch 4, L19 re-take "This film is a scenario ... That first step follows AI 2027 ..."):
//  - "This film is a scenario": a title line (centre, 104 px light) on the opening words, "built on one assumption about timing" under
//    it; on "timing" it lifts into a small header top-left and stays through L19 while the ladder and calendar fade up (out of the
//    subtitle band, outside the push).
//  - researcher lane: the AI 2027 SCENARIO's milestones instead of the forecasters' distributions (ai-2027.com, milestone table, read
//    11 Dec 2026): superhuman coder Mar 2027 · superhuman AI researcher Aug 2027 · artificial superintelligence Dec 2027, as a purple
//    staircase from today, labelled directly; "AI 2027 scenario" lands on "follows AI 2027", the logo + "AI Futures Project" on
//    "Futures", the researcher step lights on "automated within that year". AI Impacts + Anthropic lanes and the DEFS unchanged;
//    "unless progress is deliberately slowed" lands under the Anthropic label on "unless".
// B1-B5 (L19-L21) v12 "The ladder, then the fan" (Review 6, Geoff 11 Dec: add AGI; the chart is bland; a vivid timeline/calendar;
// a better depiction of the forecasts; the AI Futures Project logo when it is named; define the three terms on screen; the 10,000
// runs in colour). Supersedes PremiseV11.tsx. One continuous shot, L19 -> L23.
//  - L19, a calendar and a three-rung ladder. A year-by-year calendar band (quarter ticks, "today" seam = solid hairline) and,
//    above it, one lane per rung: automated AI researcher · AGI · superintelligence. Each rung's name and a one-line definition sit
//    in the left column (DEFS: text and cue words in one table, so a rewritten L19 only changes that table). The film's premise
//    lands as bold white marks on its words: 2027 on the researcher lane, 2028-29 on the superintelligence lane.
//  - Published forecasts on the same calendar, coloured by source and labelled directly (palette validated with the dataviz
//    validator, dark mode: #A07AF6 / #1FA6B8 / #DC7F45, all checks pass):
//      researcher lane: the AI Futures Project team's four distributions (aifutures.org, served 11 Dec 2026; quarterly pdfs
//        extracted from the page: when AI fully automates software engineering), as overlaid ridgelines; the logo (aifutures.org
//        /aif-logo.svg, recoloured white) with the name on "AI Futures Project". Their medians fall in 2030-32, so the premise sits
//        at the early edge of their spread (honest picture; docs/premise_audit.md proposal 4).
//      AGI lane: AI Impacts' survey of 1,580 AI researchers (ESPAI, Dec 2024, published Sep 2026; data/raw/ESPAI2024_aiimpacts.pdf):
//        human-level machine intelligence 10% by 2027, 50% by 2042 (mean aggregate forecast), as a cumulative ramp.
//      superintelligence lane: Anthropic's economists, Dec 2026, "better than even" by the end of 2028, a bar from today.
//    "If the dates slip": the premise marks slide two years right (solid, ghosted), "the same story, later · illustrative".
//  - L21: the lanes and cards fade, the calendar drops to become the x axis and the window closes to 2040; a linear y axis rises
//    and the typical good run (white, dashed 14 9 from today) draws to 2040. "ten thousand times": the 10,000 runs of the Pact's
//    policies grow out of today as hairlines COLOURED BY OUTCOME (went well #33AB80 / fell short #C78B2C / went badly #E0507C,
//    data/wg5_runs.json classes; validated, dark mode); "random shocks": the hardest stalls flash; "The simulation": each run's
//    2040 end flies home into the SimGrid (SimRuns.tsx), now in the same outcome colours. SIMULATION tag (lib/SimTag) from the
//    first run line. Captions sit at the top (G9: nothing in the subtitle band).
// Data: every run line is a REAL v5 run (motion/src/data/wg5_traces.json, tools/data/export_wg5_traces.py), x today = / run 4316's
// 2027 Q1 value; the dashed run = run 4316. Cues are robust to spelled-out numbers.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F_MACHINE, F_NARRATOR, H} from '../lib/theme';
import {SimTag} from '../lib/SimTag';
import {ForecastTag} from '../lib/ForecastTag';
import {RulerSet, rulerCues} from './RulerSet';
import {SRC_B1} from '../credits';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {cue, hash, lin, lineStart, smooth, snap, useCanvas, useT} from './kit';
import {CLIMB, CURVE, TODAY_TAG} from '../charts/curves';
import {C, Dot, GridAreas, GridCues, GridTags, N, OUTCOME, Y, drawGrid, gridCues, makeDots, pos} from './SimRuns';
import TR from '../data/wg5_traces.json';
import wg5 from '../data/wg5_runs.json';

export const B1_RULER = true;                                            // v15 B1 (RulerSet.tsx); false = the v14 ladder and calendar
const STEEL = '#AFB7C2', MISTC = '#A8895C', INK_W = CURVE.compute.ink;
const SRC = {aif: '#A07AF6', espai: '#1FA6B8', anth: '#DC7F45'};          // forecast sources (validated, dark)
const SIM_DASH = [14, 9];
const PR = 1800, PT = 250, Y0 = 840, TY0 = B1_RULER ? 810 : 812, X0_21 = 2026.6;
// v8: with B1_RULER the L19 window is 2026.5-2030.5 over x 200-1800 (400 px a year; RulerSet), at the Part card ruler's y 810
const PL19 = B1_RULER ? 200 : 640, PL21 = 200, X1_19 = B1_RULER ? 2030.5 : 2044.6, X1_21 = 2040.5, X0_19 = B1_RULER ? 2026.5 : X0_21;
const LANE = [400, 572, 744];                                             // lane baselines: researcher · AGI · superintelligence (L19)
const HMAX = 100;                                                         // forecast height above a baseline
const TODAY = 2026 + 11.5 / 12;
const BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
const val = (yr: number) => { if (yr <= Y[0]) return 1; const t = (yr - Y[0]) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : v < 100 ? '×' + Math.round(v) : '×' + (Number(v.toPrecision(3))).toLocaleString('en-US');
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];

// ---- the three rungs: name, one-line definition, and the words that bring each in (first match wins; edit here after a re-take) ----
// `long`/`said` (11 Dec r7 L23 take, "Many people call that point AGI, artificial general intelligence."): the Hall (HallV3.tsx) lands the
// same AGI definition on the spoken "AGI"; the ladder here keeps it from L19 so the AI Impacts lane has its name.
type Def = {term: string; def: string; at: () => number; long?: string; said?: () => number};
export const DEFS: Def[] = [
  {term: 'automated AI researcher', def: 'an AI that does the work of the best AI researchers', at: () => cue('L19', ['automated', 'researcher'])},
  {term: 'AGI', def: 'matches a skilled professional at most thinking work', at: () => cue('L19', '2029', 1, true) + 0.35,
    long: 'artificial general intelligence', said: () => cue('L23', 'AGI')},
  {term: 'superintelligence', def: 'far beyond the best people at almost all thinking work', at: () => cue('L19', ['super', 'superintelligence'])},
];

// ---- the 10,000 real runs: decode once (u16 = ln(x) * 4096 + 4096), quarters 2027 Q1 .. 2040 Q1 ----
const TRY = TR.years as number[];
const NK = TRY.findIndex((y) => y > 2040.001);
const XS = [TODAY, ...TRY.slice(0, NK)];
const RUNS = (() => {
  const bin = atob(TR.q as string), nQ = TRY.length, out = new Float32Array(N * (NK + 1));
  for (let i = 0; i < N; i++) {
    out[i * (NK + 1)] = 1;
    for (let k = 0; k < NK; k++) { const o = 2 * (i * nQ + k), q = bin.charCodeAt(o) | (bin.charCodeAt(o + 1) << 8); out[i * (NK + 1) + 1 + k] = Math.exp((q - 4096) / 4096); }
  }
  return out;
})();
const NP = NK + 1;
const CLS = (wg5 as unknown as {arms: {Pact: {cls: string}}}).arms.Pact.cls;
const SHOCKED = (() => {
  const s: [number, number][] = [];
  for (let i = 0; i < N; i++) { let m = 1e9; for (let k = 9; k < NP; k++) m = Math.min(m, RUNS[i * NP + k] / RUNS[i * NP + k - 4]); s.push([m, i]); }
  return s.sort((a, b) => a[0] - b[0]).slice(0, 16).map((p) => p[1]);
})();
// ---- the AI 2027 scenario's milestones (ai-2027.com milestone table; mid-month), a staircase above the researcher lane ----
const A27: {t: number; h: number; name: string; when: string}[] = [
  {t: 2027 + 2.5 / 12, h: 26, name: 'superhuman coder', when: 'Mar 2027'},
  {t: 2027 + 7.5 / 12, h: 58, name: 'superhuman AI researcher', when: 'Aug 2027'},
  {t: 2027 + 11.5 / 12, h: 90, name: 'superintelligence', when: 'Dec 2027'},
];
const A27_LX = 2029.0;                                                    // label column (calendar years), right of the staircase
// ---- ESPAI 2024 (AI Impacts): HLMI 10% by 2027, 50% by 2042 (mean aggregate forecast) ----
const ESPAI = {p10: 2027, p50: 2042};

export const Premise: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // ---- cues (absolute Part One seconds) ----
  // v14 B1 cues (the ladder; B1_RULER = false): words the M2 take no longer says resolve to "never" (Infinity)
  const cs = (w: string | string[], n = 1, end = false) => { try { return cue('L19', w, n, end); } catch { return Infinity; } };
  const c27 = cs('2027'), c28 = cs('2028'), c29 = cs('2029');
  const cSlip = cs('slip'), cLater = cs('later', 1, true);
  // B2-B5 on the M2 words: "I built a simulation of the years to 2040, ran each set of policy choices ten thousand times, and follow
  // one typical run that goes well. ... On screen, the simulation's numbers carry this mark and the forecasts carry this one."
  const cL21 = cue('L19', 'built') - 0.2, c2040 = cue('L19', '2040');
  const c10k = cue('L19', ['ten thousand', '10,000']), cShock = Infinity, cM = cue('L19', 'well', 1, true) + 0.1, gc = gridCues();
  const tL23 = lineStart('L23'), cThisOne = cue('L19', 'this one');
  const cFut = cs('futures'), cA27 = cs('follows'), cAuto = cs('automated', 2), cUnless = cs('unless');
  const cScen = cs('scenario'), cBuilt = cs('built'), cTiming = cs('timing', 1, true);
  const cEcon = cs(['December', 'economists']), cBet = cs('better');
  const defAt = DEFS.map((d) => { try { return d.at(); } catch { return Infinity; } });

  // ---- scales ----
  const drop = smooth(lin(T, cL21, cL21 + 1.4));
  const zk = smooth(lin(T, cL21, c2040 + 0.15));
  const TY = TY0 + (Y0 - TY0) * drop;
  const PL = PL19 + (PL21 - PL19) * zk, x1 = X1_19 + (X1_21 - X1_19) * zk, X0 = X0_19 + (X0_21 - X0_19) * zk;
  const xp = (x: number) => PL + ((x - X0) / (x1 - X0)) * (PR - PL);
  const pen = T < cL21 + 0.5 ? 2027 : 2027 + 13 * smooth(lin(T, cL21 + 0.5, c2040 + 0.3));
  const yMax = Math.max(6, val(pen) / 0.62);
  const yp = (v: number) => Y0 - (v / yMax) * (Y0 - PT);
  const yA = smooth(lin(T, cL21 + 0.5, cL21 + 1.4));
  const morph = smooth(lin(T, cM, cM + 0.7)), mo = 1 - morph;
  const retract = smooth(lin(T, cM, cM + 0.9));
  const push = 1 + 0.04 * (T - t0) / (tL23 - t0);
  const bigA = 1 - smooth(lin(T, cL21, cL21 + 0.9));                    // the L19 layer hands over to the run chart
  const calA = B1_RULER ? smooth(lin(T, cL21 + 0.2, cL21 + 1.0)) : smooth(lin(T, cTiming - 0.15, cTiming + 0.45));
  const calB = B1_RULER ? 0 : bigA;                                       // the calendar's L19 dress (cells, centred labels): v14 only
  const oldB1 = B1_RULER ? 0 : 1;
  const a27 = snap((T - c27) / 0.3), a28 = snap((T - c28) / 0.3), a29 = snap((T - c29) / 0.25);
  const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = snap(lin(T, cSlip, cSlip + 0.3)) * bigA;
  const laterA = snap(lin(T, cLater - 0.3, cLater)) * bigA;
  const fanA = snap(lin(T, c10k, c10k + 0.4)) * mo;
  const defA = defAt.map((t) => snap(lin(T, t, t + 0.4)) * bigA);
  const rungA = smooth(lin(T, cTiming - 0.15, cTiming + 0.45)) * bigA * oldB1;    // the empty ladder (names) comes up as the title lifts
  const aifA = smooth(lin(T, cA27, cA27 + 0.6)) * bigA * oldB1, logoA = snap(lin(T, cFut - 0.1, cFut + 0.3)) * bigA * oldB1;
  const stepA = A27.map((_, j) => smooth(lin(T, cA27 + 0.5 + j * 0.45, cA27 + 1.0 + j * 0.45)) * bigA);
  const autoA = snap(lin(T, cAuto, cAuto + 0.3)) * (1 - smooth(lin(T, cAuto + 2.6, cAuto + 3.4)));   // "automated within that year"
  const unlessA = snap(lin(T, cUnless, cUnless + 0.35)) * bigA;
  // the title: "This film is a scenario" (centre) -> a header top-left from "timing" until the L19 layer hands over
  const ttlA = smooth(lin(T, t0, t0 + 0.35)) * bigA * oldB1, scenA = snap(lin(T, cScen - 0.05, cScen + 0.3)), subA = snap(lin(T, cBuilt, cBuilt + 0.35));
  const lift = smooth(lin(T, cTiming - 0.7, cTiming + 0.1));
  const espA = smooth(lin(T, defAt[1], defAt[1] + 0.8)) * bigA * oldB1;
  const anthA = smooth(lin(T, cEcon, cEcon + 0.6)) * bigA * oldB1, betA = snap(lin(T, cBet, cBet + 0.35)) * bigA;
  // the tag's birth (L21 "carries this mark"): the ringed typical run leaves the grid on "carries" and flies to the top-right corner,
  // where it flattens into the tag's dash glyph and the SIMULATION tag (lib/SimTag) comes up on "mark"
  const simAt = gc.land - t0;

  const dots = useMemo(makeDots, []);
  const rc = useMemo(rulerCues, []), b1Out = 1 - smooth(lin(T, cL21 - 0.5, cL21 + 0.3));   // v8: B1 (RulerSet) cues and fade
  const canvas = useCanvas((ctx) => {
    // 1. the forecasts (L19), each ABOVE its lane's baseline: AI Futures ridgelines, the ESPAI cumulative ramp, the Anthropic bar
    ctx.save(); ctx.beginPath(); ctx.rect(xp(TODAY), 0, PR - xp(TODAY), H); ctx.clip();
    if (aifA > 0.01) {                                                    // the AI 2027 staircase: today -> Mar -> Aug -> Dec 2027
      const base = LANE[0], xs = [xp(TODAY), ...A27.map((m) => xp(m.t))], end = xp(A27_LX) - 14;
      const hs = [0, ...A27.map((m, j) => m.h * stepA[j])];
      ctx.beginPath(); ctx.moveTo(xs[0], base);
      for (let j = 1; j < xs.length; j++) { ctx.lineTo(xs[j], base - hs[j - 1]); ctx.lineTo(xs[j], base - hs[j]); }
      ctx.lineTo(end, base - hs[3]);
      const path = new Path2D(); path.moveTo(xs[0], base);
      for (let j = 1; j < xs.length; j++) { path.lineTo(xs[j], base - hs[j - 1]); path.lineTo(xs[j], base - hs[j]); }
      path.lineTo(end, base - hs[3]); path.lineTo(end, base); path.closePath();
      ctx.globalAlpha = 0.2 * aifA; ctx.fillStyle = SRC.aif; ctx.fill(path);
      ctx.globalAlpha = 0.95 * aifA; ctx.strokeStyle = SRC.aif; ctx.lineWidth = 2.5; ctx.stroke();
      A27.forEach((m, j) => {                                             // a diamond on each milestone, a leader to its label
        if (stepA[j] < 0.01) return;
        const x = xp(m.t), y = base - m.h * stepA[j], r = j === 1 ? 7 + 3 * autoA : 7;
        ctx.globalAlpha = stepA[j]; ctx.strokeStyle = SRC.aif; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(x + 9, base - m.h); ctx.lineTo(xp(A27_LX) - 6, base - m.h); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = j === 1 && autoA > 0.5 ? '#fff' : SRC.aif;
        ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
      });
    }
    if (espA > 0.01) {
      const base = LANE[1], xe = Math.min(x1 + 0.3, TODAY + (x1 + 0.3 - TODAY) * espA);
      const P = (y: number) => (y <= ESPAI.p10 ? 0.1 * Math.max(0, (y - 2024.9) / (ESPAI.p10 - 2024.9)) : 0.1 + 0.4 * (y - ESPAI.p10) / (ESPAI.p50 - ESPAI.p10));
      const hy = (y: number) => base - (P(y) / 0.5) * HMAX;
      ctx.beginPath(); ctx.moveTo(xp(TODAY), base); for (let y = TODAY; y <= xe; y += 0.1) ctx.lineTo(xp(y), hy(y)); ctx.lineTo(xp(xe), base); ctx.closePath();
      ctx.globalAlpha = 0.2; ctx.fillStyle = SRC.espai; ctx.fill();
      ctx.beginPath(); ctx.moveTo(xp(TODAY), hy(TODAY)); for (let y = TODAY; y <= xe; y += 0.1) ctx.lineTo(xp(y), hy(y));
      ctx.globalAlpha = 0.95; ctx.strokeStyle = SRC.espai; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = SRC.espai; for (const y of [ESPAI.p10, ESPAI.p50]) if (y <= xe) { ctx.beginPath(); ctx.arc(xp(y), hy(y), 5, 0, 7); ctx.fill(); }
    }
    if (anthA > 0.01) {
      const xe = xp(TODAY) + (xp(2029) - xp(TODAY)) * anthA;
      ctx.globalAlpha = 0.22; ctx.fillStyle = SRC.anth; ctx.fillRect(xp(TODAY), LANE[2] - HMAX * 0.55, xe - xp(TODAY), HMAX * 0.55);
      ctx.globalAlpha = 0.95; ctx.fillRect(xp(TODAY), LANE[2] - HMAX * 0.55, xe - xp(TODAY), 3);
    }
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); ctx.rect(0, PT - 60, 1920, 1080); ctx.clip();
    // 2. the 10,000 runs, coloured by outcome, in four waves from today out to 2040; retracting as their ends fly home
    if (T >= c10k && retract < 1) {
      const PX = XS.map(xp), xr = 2040 - (2040 - TODAY) * retract;
      ctx.lineWidth = 1;
      for (const [cl, col] of [['b', OUTCOME.bad], ['s', OUTCOME.short], ['w', OUTCOME.well]] as [string, string][]) {
        ctx.strokeStyle = col; ctx.globalAlpha = 0.035;
        for (let w = 0; w < 4; w++) {
          const pw = smooth(lin(T, c10k + w * 0.4, c10k + w * 0.4 + 1.0)); if (pw <= 0) continue;
          const xe = Math.min(TODAY + (2040 - TODAY) * pw, xr);
          let kmax = 0; while (kmax + 1 < NP && XS[kmax + 1] <= xe) kmax++;
          const fr = kmax + 1 < NP ? (xe - XS[kmax]) / (XS[kmax + 1] - XS[kmax]) : 0;
          ctx.beginPath();
          for (let i = w * N / 4; i < (w + 1) * N / 4; i++) {
            if (CLS[i] !== cl) continue;
            const o = i * NP;
            for (let k = 0; k <= kmax; k++) { const Yy = yp(RUNS[o + k]); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); }
            if (fr > 0) { const a = RUNS[o + kmax], b = RUNS[o + kmax + 1]; ctx.lineTo(PX[kmax] + (PX[kmax + 1] - PX[kmax]) * fr, yp(a * Math.pow(b / a, fr))); }
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      const sh = snap(lin(T, cShock, cShock + 0.2)) * (1 - smooth(lin(T, cShock + 1.6, cShock + 2.4))) * (1 - retract);
      if (sh > 0.01) {
        ctx.strokeStyle = '#F4F4F0'; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.6 * sh; ctx.beginPath();
        for (const i of SHOCKED) { const o = i * NP; for (let k = 0; k < NP && XS[k] <= xr; k++) { const Yy = yp(RUNS[o + k]); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); } }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    // 3. the typical good run: white, dashed (14 9) from today, on a black keyline
    if (T >= cL21 + 0.5 && retract < 1) {
      const xe = Math.min(pen, 2040 - (2040 - TODAY) * retract);
      ctx.beginPath(); ctx.moveTo(xp(TODAY), yp(1));
      for (let x = 2027; x < xe; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x)));
      ctx.lineTo(xp(xe), yp(val(xe)));
      ctx.strokeStyle = '#000'; ctx.lineWidth = CLIMB.key; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = INK_W; ctx.lineWidth = 3.5; ctx.setLineDash(SIM_DASH); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#000'; ctx.fillRect(xp(xe) - 9, yp(val(xe)) - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(xp(xe) - 6, yp(val(xe)) - 6, 12, 12);
    }
    ctx.restore();
    // 4. the grid: from "The simulation" each run's 2040 end flies home, staggered
    if (T >= cM) {
      const sx = xp(2040);
      drawGrid(ctx, T, dots, gc, (i) => [sx, Math.max(PT - 50, yp(RUNS[i * NP + NP - 1])), smooth(lin(T, cM + 0.1 + 0.9 * hash(i, 9), cM + 0.8 + 0.9 * hash(i, 9)))]);
    }
  }, [T]);

  // ---- type ----
  const fine = STEPS.find((s) => yMax / s <= 7.4) ?? 5000, coarse = STEPS[STEPS.indexOf(fine) + 1] ?? 10000;
  const fineA = Math.min(1, Math.max(0, (7.4 - yMax / fine) / 0.8));
  const ylab = new Map<number, number>();
  for (let v = coarse; v <= yMax; v += coarse) ylab.set(v, 1 - fineA);
  for (let v = fine; v <= yMax; v += fine) ylab.set(v, Math.max(ylab.get(v) ?? 0, fineA));
  const years: number[] = []; for (let y = 2027; y <= Math.floor(x1 + 1e-6); y++) years.push(y);
  const tipX = xp(Math.min(pen, 2040)), tipY = yp(val(Math.min(pen, 2040)));
  const tipA = snap(lin(T, c2040 + 0.3, c2040 + 0.7)) * mo;
  const tagA = smooth(lin(zk, 0.3, 0.8)) * mo;
  const KT: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
  const b1Cap = B1_RULER && T < cL21 + 0.3 ? snap(lin(T, rc.pen, rc.pen + 0.3)) * b1Out : 0;      // v8: B1's own source line
  const cap = T >= cM + 0.7 ? 'simulation (v5): the Pact’s policies, 10,000 runs · one dot = one run, coloured by outcome to 2040 · size = its AI computing power in 2040 · ring: the typical run that goes well (run 4316)'
    : T >= cL21 + 0.5 ? 'simulation (v5): AI computing power, × today (104 million H100-equivalents, 2027 Q1) · hairlines: all 10,000 runs of the Pact’s policies, coloured by outcome · dashed: the typical run that goes well (run 4316) · linear axes'
    : b1Cap > 0 ? SRC_B1
    : !B1_RULER && T >= c27 - 0.2 ? 'white: this film’s premise · AI 2027 scenario, AI Futures Project (ai-2027.com, milestone table) · AI Impacts survey of 1,580 AI researchers (Dec 2024, pub. Sep 2026) · Anthropic economists (Dec 2026) · linear calendar' : '';
  const shift = 2 * slide;
  const premMark = (o: number, dx: number) => <g opacity={o}>
    {a27 > 0 && <rect x={xp(2027 + dx)} y={LANE[0] + 6} width={(xp(2028) - xp(2027)) * a27} height={16} fill={K.white} />}
    {a28 > 0 && <rect x={xp(2028 + dx)} y={LANE[2] + 6} width={(xp(2029) - xp(2028)) * (a28 + a29)} height={16} fill={K.white} />}
  </g>;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 600px'}}>
      <Svg>
        {/* ---- L19: the ladder's lanes and the left-column cards ---- */}
        {rungA > 0.01 && <g opacity={rungA}>
          {LANE.map((y, i) => <g key={i}>
            <line x1={PL} x2={PR} y1={y} y2={y} stroke={STEEL} strokeOpacity={0.35} />
            <text x={64} y={y - 52} fill={K.white} fillOpacity={0.35 + 0.65 * defA[i]} fontFamily={F_NARRATOR} fontWeight={500} fontSize={36} style={{fontStretch: '115%'}}>{DEFS[i].term}</text>
            <g opacity={defA[i]}><foreignObject x={64} y={y - 40} width={PL19 - 100} height={80}>
              <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontSize: 25, lineHeight: 1.3, color: '#D9D5CC'}}>{i === 0 ? '' : DEFS[i].def}</div></foreignObject></g>   {/* 14 Dec labels audit: the automated AI researcher's definition is removed (L19 says it); the lane name stays */}
          </g>)}
        </g>}
        {/* ---- the calendar: year cells, quarter ticks, today ---- */}
        <g opacity={calA * mo}>
          {years.map((y) => { const xa = xp(y), xb = Math.min(xp(y + 1), PR), w = xb - xa; if (w <= 2) return null;
            const hot = !B1_RULER && ((y === 2027 && a27 > 0) || ((y === 2028 || y === 2029) && a28 > 0));
            return <g key={y}>
              {!B1_RULER && <rect x={xa + 1} y={TY} width={w - 2} height={40} fill={y % 2 ? '#1A2333' : '#222D40'} opacity={bigA * 0.95 + 0.05} />}
              {hot && <rect x={xa + 1} y={TY} width={w - 2} height={4} fill={K.white} opacity={bigA} />}
              {[0.25, 0.5, 0.75].map((qq) => <line key={qq} x1={xa + w * qq} x2={xa + w * qq} y1={TY} y2={TY + 7} stroke={STEEL} strokeOpacity={0.45 * calB} />)}
              <line x1={xa} x2={xa} y1={TY} y2={TY + 10} stroke={STEEL} strokeOpacity={1 - calB} />
              <Tag x={xa + (calB > 0.5 ? w / 2 : 0)} y={calB > 0.5 ? TY + 28 : TY + 38} t={String(y)} size={19} c={hot && calB > 0.5 ? K.white : y === 2040 && T > c2040 ? K.white : STEEL} mono anchor="middle" />
            </g>; })}
          <line x1={PL - 20} x2={PR + 20} y1={TY} y2={TY} stroke={STEEL} strokeWidth={1.5} />
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={(LANE[0] - HMAX - 30) * calB + (TY - 26 - (TY - PT) * yA) * (1 - calB)} y2={TY + 40} stroke={K.white} strokeOpacity={0.45} strokeWidth={1} />
          <Tag x={xp(TODAY) + 8} y={(LANE[0] - HMAX - 36) * calB + (TY - 34 - (TY - PT - 20) * yA) * (1 - calB)} t={TODAY_TAG} size={19} c={STEEL} mono anchor={calB > 0.5 ? 'end' : 'start'} />
        </g>
        {/* ---- L19: the premise (white rug under each baseline), the slip, the sources (labelled directly, right-aligned) ---- */}
        {!B1_RULER && bigA > 0.01 && <g opacity={bigA}>
          {premMark(gA > 0 ? 1 - 0.6 * gA : 1, 0)}
          {gA > 0.01 && premMark(0.55 * gA, shift)}
          {a27 > 0 && <g opacity={a27 * (1 - gA)}><Tag x={xp(2028) + 12} y={LANE[0] + 22} t="2027 · this film’s premise" size={20} c={K.white} mono /></g>}
          {a28 > 0 && <g opacity={a28 * (1 - gA)}><Tag x={xp(2030) + 12} y={LANE[2] + 22} t={`${a29 > 0.5 ? '2028–29' : '2028'} · this film’s premise`} size={20} c={K.white} mono /></g>}
          {/* QA 12 Dec: beside the bottom lane's shifted mark (2030-32; the "2028-29" label's place, which fades as the marks slide): on the top
              lane it ran into "1,580 AI researchers, surveyed Dec 2024" */}
          <g opacity={aifA}>
            <Tag x={PR} y={LANE[0] - HMAX - 34} t="AI 2027 scenario" size={30} anchor="end" />
            <g opacity={logoA}><Tag x={PR} y={LANE[0] - HMAX - 8} t="AI Futures Project · ai-2027.com · the milestones in their scenario" size={19} c={STEEL} mono anchor="end" /></g>
          </g>
          {A27.map((m, j) => stepA[j] > 0.01 && <g key={m.name} opacity={stepA[j]}>
            <KT x={xp(A27_LX)} y={LANE[0] - m.h + 7} t={`${m.when} · ${m.name}`} size={20} c={j === 1 && autoA > 0.5 ? K.white : SRC.aif} mono />
          </g>)}
          {autoA > 0.01 && <g opacity={autoA}>
            <KT x={xp(A27_LX) + 462} y={LANE[0] - A27[1].h + 7} t="← AI research automated within 2027" size={20} c={K.white} mono />
          </g>}
          <g opacity={espA}>
            <Tag x={PR} y={LANE[1] - HMAX - 34} t="1,580 AI researchers, surveyed Dec 2024" size={30} anchor="end" />
            <Tag x={PR} y={LANE[1] - HMAX - 8} t="chance that human-level AI exists (AI Impacts survey)" size={19} c={STEEL} mono anchor="end" />
            <KT x={xp(ESPAI.p10) + 10} y={LANE[1] - 28} t="10% by 2027" size={20} c={SRC.espai} mono />
            <KT x={xp(ESPAI.p50) + 10} y={LANE[1] - HMAX + 26} t="50% by 2042" size={20} c={SRC.espai} mono />
          </g>
          <g opacity={anthA}>
            <Tag x={PR} y={LANE[2] - HMAX - 34} t="Anthropic economists, Dec 2026" size={30} anchor="end" />
            <g opacity={betA}><Tag x={xp(2029) + 12} y={LANE[2] - HMAX * 0.55 + 18} t="better than even, by the end of 2028" size={20} c={SRC.anth} mono /></g>
            <g opacity={unlessA}><Tag x={xp(2029) + 12} y={LANE[2] - HMAX * 0.55 + 44} t="unless progress is deliberately slowed" size={19} c={STEEL} mono /></g>
          </g>
        </g>}
        {/* ---- L21: the y axis, risen out of the calendar ---- */}
        <g opacity={mo}>
          {yA > 0 && <g opacity={yA}>
            {[...ylab.entries()].map(([v, a]) => <g key={v} opacity={a}>
              <line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.13} />
              <Tag x={PL - 14} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" />
            </g>)}
            <Tag x={PL - 14} y={PT - 56} t="AI computing power, × today" size={20} c={STEEL} mono />
          </g>}
        </g>
        {tagA > 0.01 && <g opacity={tagA}>
          <line x1={xp(2027)} x2={xp(2027)} y1={Y0 - 150} y2={Y0} stroke={STEEL} strokeOpacity={0.5} />
          <rect x={xp(2028)} y={Y0 - 96} width={xp(2030) - xp(2028)} height={96} fill={STEEL} fillOpacity={0.07} />
          <KT x={xp(2027) + 8} y={Y0 - 132} t="2027 · automated AI researcher" size={20} mono />
          <KT x={xp(2028) + 8} y={Y0 - 74} t="2028–29 · superintelligence" size={20} mono />
        </g>}
      </Svg>
      {B1_RULER && T < cL21 + 1.2 && <RulerSet T={T} xp={xp} ty={TY} out={b1Out} rulerO={1 - smooth(lin(T, cL21 + 0.2, cL21 + 1.0))} />}
      {logoA > 0.01 && <Img src={staticFile('logos/aifutures_white.svg')} style={{position: 'absolute', left: PR - 360, top: LANE[0] - HMAX - 86, width: 72, height: 72, opacity: logoA}} />}
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        {tipA > 0.01 && <g opacity={tipA * (1 - 0.35 * fanA)}>
          <KT x={tipX - 18} y={tipY + 40} t={`start of 2040 · ${fmt(val(2040))}`} size={26} mono anchor="end" />
          <KT x={tipX - 18} y={tipY + 70} t="a typical run that goes well" size={22} anchor="end" />
        </g>}
        {fanA > 0.01 && <g opacity={fanA}>
          <KT x={xp(2040)} y={PT - 10} t="10,000 runs" size={34} anchor="end" />
          {([['went well', OUTCOME.well], ['fell short', OUTCOME.short], ['went badly', OUTCOME.bad]] as [string, string][]).map(([t, col], i) =>
            <g key={t}><rect x={xp(2029.6)} y={PT - 28 + i * 34} width={26} height={4} fill={col} /><KT x={xp(2029.6) + 36} y={PT - 18 + i * 34} t={t} size={24} c={K.white} /></g>)}
        </g>}
      </Svg>
      {T >= cM && <GridTags T={T} dots={dots} c={gc} o={smooth(lin(T, cM + 0.6, cM + 1.2))} />}
    </AbsoluteFill>
    <GridAreas T={T} c={gc} />
    {ttlA > 0.01 && <div style={{position: 'absolute', left: 64 + (960 - 64) * (1 - lift), top: 112 + (400 - 112) * (1 - lift),
      transform: `translateX(${-50 * (1 - lift)}%)`, textAlign: lift > 0.5 ? 'left' : 'center', opacity: ttlA, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 104 - 60 * lift, color: K.white, letterSpacing: '-0.01em'}}>
        This film is a <span style={{opacity: 0.25 + 0.75 * scenA, color: scenA > 0.5 && lift < 0.5 ? '#F4E3C8' : K.white}}>scenario</span></div>
      <div style={{fontFamily: F_MACHINE, fontSize: 30 - 12 * lift, color: K.mist, marginTop: 14 - 10 * lift, opacity: subA}}>built on one assumption about timing</div>
    </div>}
    <div style={{opacity: morph}}><Title t="Ten thousand runs" sub="one set of policy choices · one dot = one simulated future, coloured by how it went" /></div>
    {cap && <div style={{position: 'absolute', left: morph > 0.5 ? 110 : 64, top: morph > 0.5 ? 196 : 22, right: 360, fontFamily: F_MACHINE, fontSize: b1Cap > 0 ? 17 : 16, lineHeight: 1.35, color: MISTC, opacity: b1Cap > 0 ? b1Cap : 1}}>{cap}</div>}
    <TagFlight T={T} t0={t0} gc={gc} dots={dots} push={push} />
    {B1_RULER && T < cL21 + 0.3 && <div style={{position: 'absolute', inset: 0, opacity: b1Out}}>   {/* v8: B1's own marks, leave with B1 */}
      <SimTag at={rc.pen - t0} /><ForecastTag at={rc.strip - t0} top={84} /></div>}
    <SimTag at={simAt} />
    <ForecastTag at={cThisOne - t0} top={84} />
  </AbsoluteFill>;
};


// the ring's flight (screen px): from the typical run's dot in the grid (inside the shot's push, origin 600,600) to the tag's dash glyph
// (lib/SimTag: right-aligned at 1856, 20 px mono "SIMULATION" with 0.18 em tracking = 156 px, a 10 px gap, the 23 x 4 glyph: centre
// ~1678, 60). On the way the ring shrinks; in the last 40 % it flattens into a dashed bar the width of the glyph, then hands over.
const GLYPH: [number, number] = [1678.5, 60];
const TagFlight: React.FC<{T: number; t0: number; gc: GridCues; dots: Dot[]; push: number}> = ({T, gc, dots, push}) => {
  if (T < gc.fly || T > gc.land + 0.4) return null;
  const m = dots.find((d) => d.med)!, [gx, gy] = pos(m.dest);
  const x0 = 600 + (gx - 600) * push, y0 = 600 + (gy - 600) * push;
  const u = lin(T, gc.fly, gc.land), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const x = x0 + (GLYPH[0] - x0) * e, y = y0 + (GLYPH[1] - y0) * e - 120 * Math.sin(Math.PI * e);   // a shallow arc up and over
  const flat = smooth(lin(u, 0.6, 1)), r = 14 - 2.5 * smooth(lin(u, 0, 0.6));
  const rx = r + (11.5 - r) * flat, ry = r * (1 - flat) + 2 * flat, g = smooth(lin(flat, 0.45, 0.85));   // ring -> the two dashes
  const o = 1 - lin(T, gc.land, gc.land + 8 / 24);                       // out as the tag's own 8-frame fade comes in
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <g opacity={o}>
      <g opacity={1 - g}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="rgba(245,230,222,1)" strokeWidth={2} />
        <circle cx={x} cy={y} r={3.2} fill={OUTCOME.well} /></g>
      <g opacity={g} fill="rgba(230,225,216,0.85)"><rect x={x - 11.5} y={y - 1.5} width={9} height={3} /><rect x={x + 2.5} y={y - 1.5} width={9} height={3} /></g>
    </g>
  </svg>;
};
