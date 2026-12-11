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
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {SimTag} from '../lib/SimTag';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {cue, hash, lin, lineStart, smooth, snap, useCanvas, useT} from './kit';
import {CLIMB, CURVE, TODAY_TAG} from '../charts/curves';
import {C, GridAreas, GridTags, N, OUTCOME, Y, drawGrid, gridCues, makeDots} from './SimRuns';
import TR from '../data/wg5_traces.json';
import AIF from '../data/aif_dists.json';
import wg5 from '../data/wg5_runs.json';

const STEEL = '#AFB7C2', MISTC = '#A8895C', INK_W = CURVE.compute.ink;
const SRC = {aif: '#A07AF6', espai: '#1FA6B8', anth: '#DC7F45'};          // forecast sources (validated, dark)
const SIM_DASH = [14, 9];
const PR = 1800, PT = 250, Y0 = 840, TY0 = 800, X0 = 2026.6;
const PL19 = 640, PL21 = 200, X1_19 = 2044.6, X1_21 = 2040.5;
const LANE = [355, 515, 675];                                             // researcher · AGI · superintelligence (L19)
const TODAY = 2026 + 11.5 / 12;
const BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
const val = (yr: number) => { if (yr <= Y[0]) return 1; const t = (yr - Y[0]) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : v < 100 ? '×' + Math.round(v) : '×' + (Number(v.toPrecision(3))).toLocaleString('en-US');
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];

// ---- the three rungs: name, one-line definition, and the words that bring each in (first match wins; edit here after a re-take) ----
type Def = {term: string; def: string; at: () => number};
const DEFS: Def[] = [
  {term: 'automated AI researcher', def: 'an AI that does the work of the best AI researchers', at: () => cue('L19', ['automated', 'researcher'])},
  {term: 'AGI', def: 'matches a skilled professional at most thinking work', at: () => cue('L19', '2029', 1, true) + 0.35},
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
// ---- AI Futures Project team distributions (quarterly pdf from 2026.0; last bin = 2050 and later) ----
const AIFD = AIF as unknown as {bin0: number; step: number; pdf: Record<string, number[]>};
const AIF_NAMES = Object.keys(AIFD.pdf);
const AIF_MAX = Math.max(...AIF_NAMES.flatMap((k) => AIFD.pdf[k].slice(0, -1)));
const AIF_MED = AIF_NAMES.map((k) => { let c = 0; const a = AIFD.pdf[k]; for (let i = 0; i < a.length; i++) { c += a[i]; if (c >= 0.5) return AIFD.bin0 + (i + 1) * AIFD.step; } return 2050; });
const AIF_LATE = AIF_NAMES.map((k) => AIFD.pdf[k].reduce((a, p, i) => a + (AIFD.bin0 + i * AIFD.step >= X1_19 ? p : 0), 0));
// ---- ESPAI 2024 (AI Impacts): HLMI 10% by 2027, 50% by 2042 (mean aggregate forecast) ----
const ESPAI = {p10: 2027, p50: 2042};

export const Premise: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // ---- cues (absolute Part One seconds) ----
  const c27 = cue('L19', '2027'), c28 = cue('L19', '2028'), c29 = cue('L19', '2029');
  const cSlip = cue('L19', 'slip'), cLater = cue('L19', 'later', 1, true), cL21 = lineStart('L21'), c2040 = cue('L21', '2040');
  const c10k = cue('L21', ['ten thousand', '4,000', 'four thousand']), cShock = cue('L21', 'shocks'), cM = cue('L21', 'simulation', 2), gc = gridCues();
  const tL23 = lineStart('L23');
  const cFut = cue('L19', 'futures'), cEcon = cue('L19', ['December', 'economists']), cBet = cue('L19', 'better');
  const defAt = DEFS.map((d) => d.at());

  // ---- scales ----
  const drop = smooth(lin(T, cL21, cL21 + 1.4));
  const zk = smooth(lin(T, cL21, c2040 + 0.15));
  const TY = TY0 + (Y0 - TY0) * drop;
  const PL = PL19 + (PL21 - PL19) * zk, x1 = X1_19 + (X1_21 - X1_19) * zk;
  const xp = (x: number) => PL + ((x - X0) / (x1 - X0)) * (PR - PL);
  const pen = T < cL21 + 0.5 ? 2027 : 2027 + 13 * smooth(lin(T, cL21 + 0.5, c2040 + 0.3));
  const yMax = Math.max(6, val(pen) / 0.62);
  const yp = (v: number) => Y0 - (v / yMax) * (Y0 - PT);
  const yA = smooth(lin(T, cL21 + 0.5, cL21 + 1.4));
  const morph = smooth(lin(T, cM, cM + 0.7)), mo = 1 - morph;
  const retract = smooth(lin(T, cM, cM + 0.9));
  const push = 1 + 0.04 * (T - t0) / (tL23 - t0);
  const bigA = 1 - smooth(lin(T, cL21, cL21 + 0.9));                    // the L19 layer hands over to the run chart
  const calA = smooth(lin(T, t0, t0 + 0.6));
  const a27 = snap((T - c27) / 0.3), a28 = snap((T - c28) / 0.3), a29 = snap((T - c29) / 0.25);
  const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = snap(lin(T, cSlip, cSlip + 0.3)) * bigA;
  const laterA = snap(lin(T, cLater - 0.3, cLater)) * bigA;
  const fanA = snap(lin(T, c10k, c10k + 0.4)) * mo;
  const defA = defAt.map((t) => snap(lin(T, t, t + 0.4)) * bigA);
  const rungA = smooth(lin(T, t0 + 0.2, t0 + 0.9)) * bigA;              // the empty ladder (names) is up from the start
  const aifA = smooth(lin(T, cFut, cFut + 0.9)) * bigA, logoA = snap(lin(T, cFut - 0.1, cFut + 0.3)) * bigA;
  const espA = smooth(lin(T, defAt[1], defAt[1] + 0.8)) * bigA;
  const anthA = smooth(lin(T, cEcon, cEcon + 0.6)) * bigA, betA = snap(lin(T, cBet, cBet + 0.35)) * bigA;
  const simAt = cL21 + 0.5 - t0;

  const dots = useMemo(makeDots, []);
  const canvas = useCanvas((ctx) => {
    // 1. the forecasts (L19): AI Futures ridgelines on the researcher lane, the ESPAI ramp on the AGI lane, the Anthropic bar on the top lane
    if (aifA > 0.01) {
      const base = LANE[0] + 46, hMax = 92;
      AIF_NAMES.forEach((k, j) => {
        const a = AIFD.pdf[k], grow = smooth(lin(T, cFut + j * 0.12, cFut + 0.8 + j * 0.12));
        ctx.beginPath(); ctx.moveTo(xp(AIFD.bin0), base);
        for (let i = 0; i < a.length - 1; i++) { const x = AIFD.bin0 + (i + 0.5) * AIFD.step; if (x > x1) break; ctx.lineTo(xp(x), base - (a[i] / AIF_MAX) * hMax * grow); }
        ctx.lineTo(xp(Math.min(x1, AIFD.bin0 + (a.length - 1.5) * AIFD.step)), base); ctx.closePath();
        ctx.globalAlpha = 0.16 * aifA; ctx.fillStyle = SRC.aif; ctx.fill();
        ctx.globalAlpha = 0.9 * aifA; ctx.strokeStyle = SRC.aif; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.globalAlpha = aifA; ctx.fillStyle = SRC.aif;
      AIF_MED.forEach((m) => { ctx.fillRect(xp(m) - 1.5, base + 2, 3, 12); });
      ctx.globalAlpha = 1;
    }
    if (espA > 0.01) {                                                   // cumulative chance, a ramp whose height is the probability
      const base = LANE[1] + 46, hMax = 92, xe = Math.min(x1, X0 + (x1 - X0) * espA);
      ctx.beginPath(); ctx.moveTo(xp(TODAY), base);
      const P = (y: number) => (y <= ESPAI.p10 ? 0.1 * Math.max(0, (y - 2024.9) / (ESPAI.p10 - 2024.9)) : 0.1 + 0.4 * (y - ESPAI.p10) / (ESPAI.p50 - ESPAI.p10));
      for (let y = TODAY; y <= xe; y += 0.1) ctx.lineTo(xp(y), base - P(y) * 2 * hMax);
      ctx.lineTo(xp(xe), base); ctx.closePath();
      ctx.globalAlpha = 0.22; ctx.fillStyle = SRC.espai; ctx.fill(); ctx.globalAlpha = 0.95; ctx.strokeStyle = SRC.espai; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (anthA > 0.01) {
      const yb = LANE[2] + 14, xe = xp(TODAY) + (xp(2029) - xp(TODAY)) * anthA;
      ctx.globalAlpha = 0.85; ctx.fillStyle = SRC.anth; ctx.fillRect(xp(TODAY), yb, xe - xp(TODAY), 16); ctx.globalAlpha = 1;
    }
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
  const cap = T >= cM + 0.7 ? 'simulation (v5): the Pact’s policies, 10,000 runs · one dot = one run, coloured by outcome to 2040 · size = its AI computing power in 2040 · ring: the typical run that goes well (run 4316)'
    : T >= cL21 + 0.5 ? 'simulation (v5): AI computing power, × today (104 million H100-equivalents, 2027 Q1) · hairlines: all 10,000 runs of the Pact’s policies, coloured by outcome · dashed: the typical run that goes well (run 4316) · linear axes'
    : T >= c27 - 0.2 ? 'white: this film’s premise · forecasts: AI Futures Project team, aifutures.org (11 Dec 2026) · AI Impacts survey of 1,580 AI researchers (Dec 2024, pub. Sep 2026) · Anthropic economists (Dec 2026) · linear calendar' : '';
  const shift = 2 * slide;
  const premMark = (o: number, dx: number, ghost = false) => <g opacity={o}>
    {a27 > 0 && <g opacity={a27}><rect x={xp(2027 + dx)} y={LANE[0] - 10} width={xp(2028) - xp(2027)} height={20} fill={ghost ? 'none' : K.white} stroke={K.white} strokeWidth={ghost ? 2 : 0} /></g>}
    {a28 > 0 && <g opacity={a28}><rect x={xp(2028 + dx)} y={LANE[2] - 10} width={(xp(2029) - xp(2028)) * (1 + a29)} height={20} fill={ghost ? 'none' : K.white} stroke={K.white} strokeWidth={ghost ? 2 : 0} /></g>}
  </g>;

  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 600px'}}>
      <Svg>
        {/* ---- L19: the ladder's lanes and the left-column cards ---- */}
        {rungA > 0.01 && <g opacity={rungA}>
          {LANE.map((y, i) => <g key={i}>
            <line x1={PL} x2={PR} y1={y + 46} y2={y + 46} stroke={STEEL} strokeOpacity={0.18} />
            <text x={64} y={y - 6} fill={K.white} fillOpacity={0.35 + 0.65 * defA[i]} fontFamily={F_NARRATOR} fontWeight={500} fontSize={36} style={{fontStretch: '115%'}}>{DEFS[i].term}</text>
            <g opacity={defA[i]}><foreignObject x={64} y={y + 6} width={PL19 - 100} height={80}>
              <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontSize: 25, lineHeight: 1.3, color: '#D9D5CC'}}>{DEFS[i].def}</div></foreignObject></g>
          </g>)}
        </g>}
        {/* ---- the calendar: year cells, quarter ticks, today ---- */}
        <g opacity={calA * mo}>
          {years.map((y) => { const xa = xp(y), xb = Math.min(xp(y + 1), PR), w = xb - xa; if (w <= 2) return null;
            const hot = (y === 2027 && a27 > 0) || ((y === 2028 || y === 2029) && a28 > 0);
            return <g key={y}>
              <rect x={xa + 1} y={TY} width={w - 2} height={40} fill={hot ? '#3A3D35' : y % 2 ? '#15181D' : '#1D2128'} opacity={bigA * 0.95 + 0.05} />
              {[0.25, 0.5, 0.75].map((qq) => <line key={qq} x1={xa + w * qq} x2={xa + w * qq} y1={TY} y2={TY + 7} stroke={STEEL} strokeOpacity={0.45 * bigA} />)}
              <line x1={xa} x2={xa} y1={TY} y2={TY + 10} stroke={STEEL} strokeOpacity={1 - bigA} />
              <Tag x={xa + (bigA > 0.5 ? w / 2 : 0)} y={bigA > 0.5 ? TY + 28 : TY + 38} t={String(y)} size={19} c={hot && bigA > 0.5 ? K.white : y === 2040 && T > c2040 ? K.white : STEEL} mono anchor="middle" />
            </g>; })}
          <line x1={PL - 20} x2={PR + 20} y1={TY} y2={TY} stroke={STEEL} strokeWidth={1.5} />
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={(bigA > 0.01 ? LANE[0] - 60 : TY - 26) * bigA + (TY - 26 - (TY - PT) * yA) * (1 - bigA)} y2={TY + 40} stroke={K.white} strokeOpacity={0.45} strokeWidth={1} />
          <Tag x={xp(TODAY) + 8} y={(LANE[0] - 66) * bigA + (TY - 34 - (TY - PT - 20) * yA) * (1 - bigA)} t={TODAY_TAG} size={19} c={STEEL} mono anchor={bigA > 0.5 ? 'end' : 'start'} />
        </g>
        {/* ---- L19: the premise marks (white), the slip, the source labels ---- */}
        {bigA > 0.01 && <g opacity={bigA}>
          {premMark(gA > 0 ? 0.3 : 1, 0)}
          {gA > 0.01 && premMark(gA, shift, true)}
          {a27 > 0 && <g opacity={a27}><Tag x={xp(2027)} y={LANE[0] - 24} t="2027" size={44} /><Tag x={xp(2028) + 10} y={LANE[0] + 7} t="this film’s premise" size={19} c={K.white} mono /></g>}
          {a28 > 0 && <g opacity={a28}><Tag x={xp(2028)} y={LANE[2] - 24} t={a29 > 0.5 ? '2028–29' : '2028'} size={44} /><Tag x={xp(2030) + 10} y={LANE[2] + 7} t="this film’s premise" size={19} c={K.white} mono /></g>}
          {laterA > 0.01 && <g opacity={laterA}><Tag x={xp(2031.2)} y={LANE[1] - 16} t="if the dates slip: the same story, later · illustrative" size={22} c={MISTC} mono /></g>}
          {/* the sources, labelled directly on their lanes (right-aligned), each with its own colour swatch */}
          <g opacity={logoA}>
            <rect x={PR - 470} y={LANE[0] - 72} width={26} height={4} fill={SRC.aif} />
            <Tag x={PR} y={LANE[0] - 58} t="AI Futures Project team" size={30} anchor="end" />
            <Tag x={PR} y={LANE[0] - 30} t="when AI fully automates software engineering" size={19} c={STEEL} mono anchor="end" />
          </g>
          <g opacity={aifA}><Tag x={xp(2031)} y={LANE[0] + 72} t={`their medians: ${Math.floor(Math.min(...AIF_MED))}–${Math.floor(Math.max(...AIF_MED))}`} size={19} c={SRC.aif} mono anchor="middle" />
            <Tag x={PR} y={LANE[0] + 72} t={`→ after ${Math.floor(X1_19)}: ${Math.round(Math.min(...AIF_LATE) * 100)}–${Math.round(Math.max(...AIF_LATE) * 100)}%`} size={19} c={SRC.aif} mono anchor="end" /></g>
          <g opacity={espA}>
            <rect x={PR - 470} y={LANE[1] - 72} width={26} height={4} fill={SRC.espai} />
            <Tag x={PR} y={LANE[1] - 58} t="1,580 AI researchers, surveyed Dec 2024" size={30} anchor="end" />
            <Tag x={PR} y={LANE[1] - 30} t="human-level machine intelligence: chance it exists" size={19} c={STEEL} mono anchor="end" />
            <Tag x={xp(ESPAI.p10)} y={LANE[1] + 72} t="10% by 2027" size={19} c={SRC.espai} mono anchor="middle" />
            <Tag x={xp(ESPAI.p50)} y={LANE[1] + 72} t="50% by 2042" size={19} c={SRC.espai} mono anchor="middle" />
          </g>
          <g opacity={anthA}>
            <rect x={PR - 470} y={LANE[2] - 72} width={26} height={4} fill={SRC.anth} />
            <Tag x={PR} y={LANE[2] - 58} t="Anthropic economists, Dec 2026" size={30} anchor="end" />
            <g opacity={betA}><Tag x={xp(2029) + 12} y={LANE[2] + 28} t="better than even, by the end of 2028" size={19} c={SRC.anth} mono /></g>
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
      {logoA > 0.01 && <Img src={staticFile('logos/aifutures_white.svg')} style={{position: 'absolute', left: PR - 430, top: LANE[0] - 118, width: 64, height: 64, opacity: logoA}} />}
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        {tipA > 0.01 && <g opacity={tipA * (1 - 0.35 * fanA)}>
          <KT x={tipX + 16} y={tipY - 12} t={`2040 · ${fmt(val(2040))}`} size={26} mono />
          <KT x={tipX + 16} y={tipY + 18} t="a typical run" size={22} />
          <KT x={tipX + 16} y={tipY + 44} t="that goes well" size={22} />
        </g>}
        {fanA > 0.01 && <g opacity={fanA}>
          <KT x={xp(2040)} y={PT - 10} t="10,000 runs" size={34} anchor="end" />
          {([['went well', OUTCOME.well], ['fell short', OUTCOME.short], ['went badly', OUTCOME.bad]] as [string, string][]).map(([t, col], i) =>
            <g key={t}><rect x={PL + 30} y={PT - 28 + i * 34} width={26} height={4} fill={col} /><KT x={PL + 66} y={PT - 18 + i * 34} t={t} size={24} c={K.white} /></g>)}
        </g>}
      </Svg>
      {T >= cM && <GridTags T={T} dots={dots} c={gc} o={smooth(lin(T, cM + 0.6, cM + 1.2))} />}
    </AbsoluteFill>
    <GridAreas T={T} c={gc} />
    <div style={{opacity: morph}}><Title t="Ten thousand runs" sub="one set of policy choices · one dot = one simulated future, coloured by how it went" /></div>
    {cap && <div style={{position: 'absolute', left: morph > 0.5 ? 110 : 64, top: morph > 0.5 ? 196 : 22, right: 360, fontFamily: F_MACHINE, fontSize: 16, lineHeight: 1.35, color: MISTC}}>{cap}</div>}
    <SimTag at={simAt} />
  </AbsoluteFill>;
};

