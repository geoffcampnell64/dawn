// SUPERSEDED (Review 6, 11 Dec): v11 premise kept for reference; SectionB uses Premise.tsx (v12). Not imported anywhere.
// B1-B5 (L19-L21) "The bend" v10 = option A of docs/design_premise_hall_v2.md (Geoff's pick, 10 Dec): "Timeline, then the fan".
//  - L19: a bare year line, no y axis, no box. "2027": an automated AI researcher (a small living mind on the line); "2028 or 2029":
//    superintelligence, a bracket over 2028-29 with a larger living mind. The climb (shown earlier in A17-A19) is a lime dotted stretch
//    of the line itself, 2027 -> 2029, labelled illustrative. "slip": mist copies of both marks slide two years right.
//  - L19 sources (VO 10 Dec RSI re-take, same continuous shot): on "AI Futures Project" a small tag pins under 2027; on "December" (L19 re-take 11 Dec: "In December 2026, economists at Anthropic") a
//    second small tag pins under the end of 2028 (the 2028 half of the bracket brightens on "end of 2028"). Both leave on "If the
//    dates slip", before the slip marks come in.
//  - L21: the line drops to become the x axis and the window opens out to 2040 ("the years to 2040"); a linear y axis rises out of it
//    and the typical good run (white, dashed from today) draws to 2040. The big dates shrink to two mono tags on the axis.
//    "ten thousand times": the 10,000 runs of the Pact's policies grow out of today to 2040 as white hairlines, in four waves (the runs
//    Geoff likes, going off into the distance). "random shocks": the runs with the hardest stalls flash. "The simulation": each run's
//    2040 end flies home into the SimGrid (SimRuns.tsx), which carries the rest of L21 as before.
// Data: every line is a REAL v5 run (data/wargame/v5 timeseries_Pact_*, quarterly compute; motion/src/data/wg5_traces.json from
// tools/data/export_wg5_traces.py), x today = / run 4316's 2027 Q1 value; the dashed run = run 4316 (wg5_compute.json medoid).
// Living minds stay alive in every hold (drawMind); a slow 4% push keeps the frame moving. Cues are robust to spelled-out numbers.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_NARRATOR, FPS} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {buildMind, drawMind} from '../abstract/Neural';
import {Caption, cue, hash, lin, lineStart, smooth, snap, useCanvas, useT} from './kit';
import {CLIMB, CURVE, DASH, TODAY_TAG} from '../charts/curves';
import {C, GridAreas, GridTags, N, Y, drawGrid, gridCues, makeDots} from './SimRuns';
import TR from '../data/wg5_traces.json';

const STEEL = '#AFB7C2', MISTC = '#A8895C', INK_W = CURVE.compute.ink, LIME = CLIMB.ink;
const PL = 200, PR = 1720, PT = 250, Y0 = 840, TY0 = 600, X0 = 2026.6;
const TODAY = 2026 + 11.5 / 12;
const BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
/** the typical good run (4316), × today; flat at ×1 from the marker to 2027 Q1; log-interpolated between quarters */
const val = (yr: number) => { if (yr <= Y[0]) return 1; const t = (yr - Y[0]) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : v < 100 ? '×' + Math.round(v) : '×' + (Number(v.toPrecision(3))).toLocaleString('en-US');
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
const DIG = 0.56;                                  // digit advance (em) of Archivo at wdth 125, weight 300
const SI_MARK = 2029;                              // the premise's "2028 or 2029": the bracket's centre

// ---- the 10,000 real runs: decode once (u16 = ln(x) * 4096 + 4096), quarters 2027 Q1 .. 2040 Q1 used (the axis ends at 2040) ----
const TRY = TR.years as number[];
const NK = TRY.findIndex((y) => y > 2040.001);     // 53 points: 2027.00 .. 2040.00
const XS = [TODAY, ...TRY.slice(0, NK)];           // + today at ×1
const RUNS = (() => {
  const bin = atob(TR.q as string), nQ = TRY.length, out = new Float32Array(N * (NK + 1));
  for (let i = 0; i < N; i++) {
    out[i * (NK + 1)] = 1;
    for (let k = 0; k < NK; k++) { const o = 2 * (i * nQ + k), q = bin.charCodeAt(o) | (bin.charCodeAt(o + 1) << 8); out[i * (NK + 1) + 1 + k] = Math.exp((q - 4096) / 4096); }
  }
  return out;
})();
const NP = NK + 1;
// "random shocks": the 16 runs whose growth stalled hardest (lowest one-year growth after 2028), shown bright for a moment
const SHOCKED = (() => {
  const s: [number, number][] = [];
  for (let i = 0; i < N; i++) { let m = 1e9; for (let k = 9; k < NP; k++) m = Math.min(m, RUNS[i * NP + k] / RUNS[i * NP + k - 4]); s.push([m, i]); }
  return s.sort((a, b) => a[0] - b[0]).slice(0, 16).map((p) => p[1]);
})();

export const PremiseV11: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // ---- cues (absolute Part One seconds; digits or spelled-out numbers both match) ----
  const c27 = cue('L19', '2027'), cSup = cue('L19', 'super'), c28 = cue('L19', '2028'), c29 = cue('L19', '2029'), c29e = cue('L19', '2029', 1, true);
  const cSlip = cue('L19', 'slip'), cLater = cue('L19', 'later', 1, true), cL21 = lineStart('L21'), c2040 = cue('L21', '2040');
  const c10k = cue('L21', ['ten thousand', '4,000', 'four thousand']), cShock = cue('L21', 'shocks'), cM = cue('L21', 'simulation', 2), gc = gridCues();
  const tL23 = lineStart('L23');
  const cFut = cue('L19', 'futures'), cEcon = cue('L19', ['December', 'economists']), cBet = cue('L19', 'better'), cEnd28 = cue('L19', 'end');

  // ---- scales (pure functions of T) ----
  const drop = smooth(lin(T, cL21, cL21 + 1.4));                       // the year line drops to become the x axis
  const zk = smooth(lin(T, cL21, c2040 + 0.15));                      // the window opens out to 2040 as "2040" is said
  const TY = TY0 + (Y0 - TY0) * drop;
  const x1 = 2031.0 + 9.5 * zk;
  const xp = (x: number) => PL + ((x - X0) / (x1 - X0)) * (PR - PL);
  const pen = T < cL21 + 0.5 ? 2027 : 2027 + 13 * smooth(lin(T, cL21 + 0.5, c2040 + 0.3));   // the typical run's pen
  const yMax = Math.max(6, val(pen) / 0.62);
  const yp = (v: number) => Y0 - (v / yMax) * (Y0 - PT);
  const yA = smooth(lin(T, cL21 + 0.5, cL21 + 1.4));                  // the y axis grows out of the line
  const morph = smooth(lin(T, cM, cM + 0.7)), mo = 1 - morph;          // axes and labels leave as the runs fly home
  const retract = smooth(lin(T, cM, cM + 0.9));
  const push = 1 + 0.04 * (T - t0) / (tL23 - t0);

  const a27 = snap((T - c27) / 0.3), aS = snap((T - cSup) / 0.4), a28 = snap((T - c28) / 0.3), a29 = snap((T - c29) / 0.25);
  const climb = smooth(lin(T, c27 + 0.2, c29e));
  const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = 0.7 * snap(lin(T, cSlip, cSlip + 0.3)) * (1 - smooth(lin(T, cL21, cL21 + 0.8)));
  const laterA = snap(lin(T, cLater - 0.3, cLater)) * (1 - smooth(lin(T, cL21, cL21 + 0.8)));
  const bigA = 1 - smooth(lin(T, cL21, cL21 + 0.9));                  // the big dates hand over to small tags on the axis
  const fanA = snap(lin(T, c10k, c10k + 0.4)) * mo;
  const srcOut = 1 - smooth(lin(T, cSlip - 0.9, cSlip - 0.3));       // the two source tags leave on "If the dates slip"
  const futA = snap(lin(T, cFut, cFut + 0.35)) * srcOut, econA = snap(lin(T, cEcon, cEcon + 0.35)) * srcOut;
  const betA = snap(lin(T, cBet, cBet + 0.35)) * srcOut, e28A = smooth(lin(T, cEnd28, cEnd28 + 0.6)) * srcOut;

  const dots = useMemo(makeDots, []);
  const mR = useMemo(() => buildMind(2027, 420, 800, 120, true), []), mS = useMemo(() => buildMind(2029, 900, 1600, 120, true), []);

  const canvas = useCanvas((ctx) => {
    ctx.save(); ctx.beginPath(); ctx.rect(0, PT - 60, 1920, 1080); ctx.clip();       // runs above the plot run off into the dark
    // 1. the climb: a lime dotted stretch of the line itself, 2027 -> 2029 (illustrative, shown earlier); gone as the window opens
    if (climb > 0 && zk < 1) {
      ctx.globalAlpha = (1 - zk) * mo; ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.setLineDash([2, 7]); ctx.beginPath();
      const ax = xp(2027), bx = xp(SI_MARK); ctx.moveTo(ax, TY); ctx.lineTo(ax + (bx - ax) * climb, TY); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // 2. the 10,000 runs: four waves of white hairlines from today, out to 2040; retracting as their ends fly home
    if (T >= c10k && retract < 1) {
      const PX = XS.map(xp), xr = 2040 - (2040 - TODAY) * retract;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,244,240,0.011)';     // real runs crowd a narrow band: very faint each
      for (let w = 0; w < 4; w++) {
        const pw = smooth(lin(T, c10k + w * 0.4, c10k + w * 0.4 + 1.0)); if (pw <= 0) continue;
        const xe = Math.min(TODAY + (2040 - TODAY) * pw, xr);
        let kmax = 0; while (kmax + 1 < NP && XS[kmax + 1] <= xe) kmax++;
        const fr = kmax + 1 < NP ? (xe - XS[kmax]) / (XS[kmax + 1] - XS[kmax]) : 0;
        ctx.beginPath();
        for (let i = w * N / 4; i < (w + 1) * N / 4; i++) {
          const o = i * NP;
          for (let k = 0; k <= kmax; k++) { const Yy = yp(RUNS[o + k]); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); }
          if (fr > 0) { const a = RUNS[o + kmax], b = RUNS[o + kmax + 1]; ctx.lineTo(PX[kmax] + (PX[kmax + 1] - PX[kmax]) * fr, yp(a * Math.pow(b / a, fr))); }
        }
        ctx.stroke();
      }
      // "random shocks": the runs that stalled hardest light up for a moment, then sink back into the crowd
      const sh = snap(lin(T, cShock, cShock + 0.2)) * (1 - smooth(lin(T, cShock + 1.6, cShock + 2.4))) * (1 - retract);
      if (sh > 0.01) {
        ctx.strokeStyle = '#F4F4F0'; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.6 * sh; ctx.beginPath();
        for (const i of SHOCKED) { const o = i * NP; for (let k = 0; k < NP && XS[k] <= xr; k++) { const Yy = yp(RUNS[o + k]); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); } }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    // 3. the typical good run: white, dashed from today (simulation), on a black keyline
    if (T >= cL21 + 0.5 && retract < 1) {
      const xe = Math.min(pen, 2040 - (2040 - TODAY) * retract);
      ctx.beginPath(); ctx.moveTo(xp(TODAY), yp(1));
      for (let x = 2027; x < xe; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x)));
      ctx.lineTo(xp(xe), yp(val(xe)));
      ctx.strokeStyle = '#000'; ctx.lineWidth = CLIMB.key; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = INK_W; ctx.lineWidth = CLIMB.lw; ctx.setLineDash(DASH.simulated); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#000'; ctx.fillRect(xp(xe) - 9, yp(val(xe)) - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(xp(xe) - 6, yp(val(xe)) - 6, 12, 12);
    }
    ctx.restore();
    // 4. the two events as living minds on the line (machine work = inks); they shrink into the axis on L21 and leave with it
    const mk = (1 - 0.7 * zk) * mo;
    if (a27 > 0 && mk > 0.01) drawMind(ctx, mR, 6 + T, xp(2027), TY, 26 * a27 * mk);
    if (a28 > 0 && mk > 0.01) drawMind(ctx, mS, 9 + T * 1.3, xp(SI_MARK), TY, 52 * a28 * mk);
    // 5. the grid: from "The simulation" each run's 2040 end flies home, staggered
    if (T >= cM) {
      const sx = xp(2040);
      drawGrid(ctx, T, dots, gc, (i) => [sx, Math.max(PT - 50, yp(RUNS[i * NP + NP - 1])), smooth(lin(T, cM + 0.1 + 0.9 * hash(i, 9), cM + 0.8 + 0.9 * hash(i, 9)))]);
    }
  }, [T]);

  // ---- type ----
  const dS = 110, mid = xp(SI_MARK), hb = (xp(2030) - xp(2028)) / 2;
  const w27 = 4 * DIG * dS;
  const fine = STEPS.find((s) => yMax / s <= 7.4) ?? 5000, coarse = STEPS[STEPS.indexOf(fine) + 1] ?? 10000;
  const fineA = Math.min(1, Math.max(0, (7.4 - yMax / fine) / 0.8));
  const ylab = new Map<number, number>();
  for (let v = coarse; v <= yMax; v += coarse) ylab.set(v, 1 - fineA);
  for (let v = fine; v <= yMax; v += fine) ylab.set(v, Math.max(ylab.get(v) ?? 0, fineA));
  const years: number[] = []; for (let y = 2027; y <= Math.floor(x1 + 1e-6); y++) years.push(y);
  const tipX = xp(Math.min(pen, 2040)), tipY = yp(val(Math.min(pen, 2040)));
  const tipA = snap(lin(T, c2040 + 0.3, c2040 + 0.7)) * mo;
  const s90 = RUNS_P(0.9), s10 = RUNS_P(0.1);
  const tagA = smooth(lin(zk, 0.3, 0.8)) * mo;
  const KT: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean; o?: number}> = ({o = 1, ...p}) =>
    <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;
  const cap = T >= cM + 0.7 ? 'simulation (v5): the Pact’s policies, 10,000 runs · one dot = one run · brightness = its AI computing power in 2040 · ring: the typical run that goes well (run 4316)'
    : T >= cL21 + 0.5 ? 'simulation (v5): AI computing power, × today (104 million H100-equivalents, 2027 Q1) · white hairlines: all 10,000 runs of the Pact’s policies\ndashed: the typical run that goes well (run 4316), simulated from today (Dec 2026) · linear axes'
    : T >= cEcon && T < cSlip - 0.3 ? 'this film’s premise · lime: the climb (illustrative model) · tags: AI Futures Project, Nov 2026; Jones et al., Anthropic Institute WP 2026-04, 10 Dec 2026'
    : T >= cFut && T < cSlip - 0.3 ? 'this film’s premise · lime: the climb, as shown earlier (illustrative model) · tag: AI Futures Project forecasts (Nov 2026)'
    : T >= c27 - 0.2 ? 'this film’s premise · lime: the climb, as shown earlier (illustrative model)' : '';

  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 600px'}}>
      <Svg>
        <g opacity={mo}>
          {/* the y axis, risen out of the line on L21 */}
          {yA > 0 && <g opacity={yA}>
            {[...ylab.entries()].map(([v, a]) => <g key={v} opacity={a}>
              <line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.13} />
              <Tag x={PL - 14} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" />
            </g>)}
            <Tag x={PL - 14} y={PT - 56} t="AI computing power, × today · simulation" size={20} c={STEEL} mono />
          </g>}
          {/* the year line (becomes the x axis), ticks, today */}
          <line x1={PL - 40} x2={PR + 40} y1={TY} y2={TY} stroke={STEEL} strokeWidth={1.5} />
          {years.map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={TY} y2={TY + 10} stroke={STEEL} />
            <Tag x={xp(y)} y={TY + 38} t={String(y)} size={19} c={y === 2040 && T > c2040 ? K.white : STEEL} mono anchor="middle" /></g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={TY - 26 - (TY - PT) * yA} y2={TY + 4} stroke={STEEL} strokeOpacity={0.6} />
          <Tag x={xp(TODAY) + (yA > 0.5 ? 8 : -8)} y={TY - 34 - (TY - PT - 20) * yA} t={TODAY_TAG} size={19} c={STEEL} mono anchor={yA > 0.5 ? 'start' : 'end'} />
        </g>
        {/* the events (L19) */}
        {a27 > 0 && bigA > 0 && <g opacity={a27 * bigA}>
          <line x1={xp(2027)} x2={xp(2027)} y1={TY - 40} y2={TY} stroke={STEEL} />
          <text x={Math.max(PL - 30, xp(2027) - w27 * 0.12)} y={TY - 70} fill={K.white} fontSize={dS} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>2027</text>
          <Tag x={Math.max(PL - 30, xp(2027) - w27 * 0.12) + 4} y={TY - 70 - 0.74 * dS - 22} t="an automated AI researcher" size={32} />
        </g>}
        {aS > 0 && bigA > 0 && <g opacity={aS * bigA}>
          <line x1={mid - hb * aS} x2={mid + hb * aS} y1={TY - 46} y2={TY - 46} stroke={STEEL} strokeWidth={1.5} />
          <line x1={mid - hb} x2={mid - hb} y1={TY - 46} y2={TY} stroke={STEEL} strokeOpacity={0.5} /><line x1={mid + hb} x2={mid + hb} y1={TY - 46} y2={TY} stroke={STEEL} strokeOpacity={0.5} />
          <Tag x={mid} y={TY - 70 - 0.74 * dS - 22} t="superintelligence" size={32} anchor="middle" />
        </g>}
        {a28 > 0 && bigA > 0 && <text x={mid} y={TY - 70} opacity={bigA} fill={K.white} fontSize={dS} textAnchor="middle" fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>
          <tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
        {climb > 0.2 && bigA > 0 && <g opacity={bigA}><Tag x={xp(2027)} y={TY + 76} t="the climb, as shown earlier · illustrative" size={19} c={LIME} mono /></g>}
        {/* the two sources, small tags pinned under their dates */}
        {futA > 0.01 && <g opacity={futA}>
          <line x1={xp(2027)} x2={xp(2027)} y1={TY + 94} y2={TY + 154} stroke={STEEL} strokeWidth={1.5} />
          <Tag x={xp(2027) + 12} y={TY + 118} t="AI Futures Project forecasters" size={22} c={K.white} />
          <Tag x={xp(2027) + 12} y={TY + 146} t="as of Nov 2026" size={18} c={STEEL} mono />
        </g>}
        {e28A > 0.01 && <line x1={xp(2028)} x2={xp(2029)} y1={TY - 46} y2={TY - 46} stroke={K.white} strokeWidth={5} opacity={e28A} />}
        {econA > 0.01 && <g opacity={econA}>
          <line x1={xp(2029)} x2={xp(2029)} y1={TY + 94} y2={TY + 154} stroke={STEEL} strokeWidth={1.5} />
          <Tag x={xp(2029) + 12} y={TY + 118} t="Anthropic economists, Dec 2026" size={22} c={K.white} />
          <g opacity={betA}><Tag x={xp(2029) + 12} y={TY + 146} t="better than even, by end of 2028" size={18} c={STEEL} mono /></g>
        </g>}
        {/* the slip: both marks, two years later (illustrative) */}
        {gA > 0.01 && <g opacity={gA}>
          <g stroke={MISTC} strokeDasharray="6 6" strokeWidth={1.5} fill="none">
            <line x1={xp(2027 + 2 * slide)} x2={xp(2027 + 2 * slide)} y1={TY - 40} y2={TY} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={TY - 46} y2={TY - 46} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2028 + 2 * slide)} y1={TY - 46} y2={TY} />
            <line x1={xp(2030 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={TY - 46} y2={TY} />
          </g>
        </g>}
        {laterA > 0.01 && <g opacity={laterA}>
          <Tag x={xp(2029)} y={TY + 140} t="2029" size={34} c={MISTC} mono anchor="middle" />
          <Tag x={xp(2031)} y={TY + 140} t="2030–31" size={34} c={MISTC} mono anchor="middle" />
          <Tag x={xp(2030)} y={TY + 180} t="if the dates slip: much the same, two years later · illustrative" size={20} c={MISTC} mono anchor="middle" />
        </g>}
        {/* L21: the dates as two tags on the axis */}
        {tagA > 0.01 && <g opacity={tagA}>
          <line x1={xp(2027)} x2={xp(2027)} y1={Y0 - 150} y2={Y0} stroke={STEEL} strokeOpacity={0.5} />
          <rect x={xp(2028)} y={Y0 - 96} width={xp(2030) - xp(2028)} height={96} fill={STEEL} fillOpacity={0.07} />
          <KT x={xp(2027) + 8} y={Y0 - 132} t="2027 · automated AI researcher" size={20} mono />
          <KT x={xp(2028) + 8} y={Y0 - 74} t="2028–29 · superintelligence" size={20} mono />
        </g>}
      </Svg>
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        {tipA > 0.01 && <g opacity={tipA * (1 - 0.35 * fanA)}>
          <KT x={tipX + 16} y={tipY - 12} t={`2040 · ${fmt(val(2040))}`} size={26} mono />
          <KT x={tipX + 16} y={tipY + 18} t="a typical run" size={22} />
          <KT x={tipX + 16} y={tipY + 44} t="that goes well" size={22} />
        </g>}
        {fanA > 0.01 && <g opacity={fanA}>
          <KT x={xp(2040)} y={Math.max(PT - 10, yp(s90) - 30)} t="10,000 runs" size={34} anchor="end" />
          <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={yp(s90)} y2={yp(s90)} stroke={MISTC} />
          <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={yp(s10)} y2={yp(s10)} stroke={MISTC} />
          <Tag x={xp(2040) + 16} y={yp(s90) + 7} t={'×' + Math.round(s90).toLocaleString('en-US')} size={20} c={MISTC} mono />
          <Tag x={xp(2040) + 16} y={yp(s10) + 7} t={'×' + Math.round(s10).toLocaleString('en-US')} size={20} c={MISTC} mono />
          <Tag x={xp(2040) + 16} y={yp(s10) + 31} t="10–90% of runs" size={16} c={MISTC} mono />
        </g>}
      </Svg>
      {T >= cM && <GridTags T={T} dots={dots} c={gc} o={smooth(lin(T, cM + 0.6, cM + 1.2))} />}
    </AbsoluteFill>
    <GridAreas T={T} c={gc} />
    <div style={{opacity: morph}}><Title t="Ten thousand runs" sub="one set of policy choices · one dot = one simulated future · brightness = AI computing power in 2040" /></div>
    <Caption t={cap} />
  </AbsoluteFill>;
};

// the runs' own percentile at 2040 (the last point drawn), from the real traces
const P2040 = (() => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = RUNS[i * NP + NP - 1]; return a.sort(); })();
function RUNS_P(p: number) { return P2040[Math.min(N - 1, Math.floor(p * N))]; }
