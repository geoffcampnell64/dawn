// B1-B5 (L19-L21) "The bend" (docs/design_premise.md): one continuous shot from the Part One card to the corridor (B6).
// The two premise dates land large on their words while the typical run's AI computing power (simulation, dashed from the
// Dec 2026 "today" marker) bends upward under them, with living ink (machine work) under the curve. On "slip" a dashed mist
// ghost slides two years right (illustrative). On L21 the same curve runs to 2040 while both linear axes zoom outward, so
// 2027-30 flattens to a sliver; on "4,000" it becomes 4,000 runs (envelope = the real 10-90% band); on "The simulation" each
// run's 2040 end flies into the approved SimGrid (white ink), which then sorts, rings and dims as approved.
// Forecasters' bracket: not shown. aifutures.org (checked 10 Dec 2026) shows the team's distributions for fully automating
// software engineering, undated, with medians after 2027; it does not support "all ... superhuman AI researcher ... 2027",
// so the premise dates stand unattributed ("this film's premise").
// Numbers: wg4.json compute (= data/wargame_medoid_quarterly.csv compute_H100e; × today = ÷ 104,047,536, the 2027 Q1 base).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_NARRATOR, FPS} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, cue, drawCurveWeb, hash, lin, lineStart, makeCurveWeb, smooth, snap, useCanvas, useT} from './kit';
import {CURVE, DASH, TODAY_TAG} from '../charts/curves';
import {C, Dot, GridAreas, GridTags, N, Y, at, drawGrid, gridCues, makeDots, ratio} from './SimRuns';

const STEEL = '#AFB7C2', MISTC = '#A8895C', INK_W = CURVE.compute.ink;
const PL = 200, PR = 1720, PT = 250, Y0 = 840, PH = Y0 - PT, X0 = 2026.5;
const TODAY = 2026 + 11.5 / 12;
const BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
/** the typical run (medoid), × today; flat at ×1 from the marker to the 2027 Q1 base; log-interpolated between quarters */
const val = (yr: number) => { if (yr <= Y[0]) return 1; const t = (yr - Y[0]) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : v < 100 ? '×' + Math.round(v) : '×' + (Number(v.toPrecision(3))).toLocaleString('en-US');
// fan samples: today, then each quarter 2027 .. 2040
const XS = [TODAY, ...Array.from({length: 53}, (_, k) => 2027 + k / 4)], NK = XS.length;
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
const DIG = 0.56;                               // digit advance (em) of Archivo at wdth 125, weight 300

export const Premise: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // ---- cues (absolute Part One seconds) ----
  const c27 = cue('L19', '2027'), cSup = cue('L19', 'super'), c28 = cue('L19', '2028'), c29 = cue('L19', '2029'), c29e = cue('L19', '2029', 1, true);
  const cSlip = cue('L19', 'slip'), cL21 = lineStart('L21'), c2040 = cue('L21', '2040');
  const c4k = cue('L21', '4'), cShock = cue('L21', 'shocks'), cM = cue('L21', 'simulation', 2), gc = gridCues();
  const zEnd = cL21 + 3.25;                     // x window and label shrink: 207.95 -> 211.2
  const cHold = zEnd;

  // ---- scales ----
  const penAt = (T: number) => T < c27 - 0.25 ? TODAY : T < c27 ? TODAY + (2027 - TODAY) * lin(T, c27 - 0.25, c27) : T < c28 ? 2027 + lin(T, c27, c28)
    : T < c29e ? 2028 + 2 * (1 - Math.pow(1 - lin(T, c28, c29e), 1.3)) : T < cL21 ? 2030 : 2030 + 10 * smooth(lin(T, cL21, c2040 + 0.05));
  const pen = penAt(T);
  const zk = smooth(lin(T, cL21, zEnd));
  const x1 = 2032.5 + 8 * zk;
  const yMax = Math.max(6, val(pen) / 0.55);
  const xp = (x: number) => PL + ((x - X0) / (x1 - X0)) * (PR - PL);
  const yp = (v: number) => Y0 - (v / yMax) * PH;
  const morph = smooth(lin(T, cM, cM + 0.7)), mo = 1 - morph;          // axes, labels and ink leave as the runs fly
  const push = 1 + 0.04 * (T - t0) / (lineStart('L23') - t0);

  // ---- data, built once ----
  const dots = useMemo(makeDots, []);
  // the curve web: nodes in (year, depth below the line), biased to the line (docs/design_curves.md)
  const cweb = useMemo(() => makeCurveWeb(TODAY, 2040.2, 250, 3.4, 23, 1.8), []);
  // the web's clock runs faster while the curve climbs (tempo = 1.25 + the pen's log-growth and year speed per second, ≤ 3.6),
  // integrated per frame so it never jumps; activity moves in lockstep with the line, and is still alive in every hold
  const tau = useMemo(() => {
    const nF = Math.ceil((lineStart('L23') - t0) * FPS) + 4, out = new Float64Array(nF), h = 0.5 / FPS;
    let acc = 0;
    for (let f = 0; f < nF; f++) {
      const t = t0 + f / FPS, pa = penAt(t - h), pb = penAt(t + h);
      const g = (Math.log(val(pb)) - Math.log(val(pa))) / (2 * h), y = (pb - pa) / (2 * h);
      out[f] = acc; acc += Math.min(3.6, 1.25 + 1.6 * g + 0.4 * y) / FPS;
    }
    return out;
  }, [t0]);  // eslint-disable-line react-hooks/exhaustive-deps
  const s = tau[Math.max(0, Math.min(tau.length - 1, Math.round((T - t0) * FPS)))];
  const fan = useMemo(() => {
    const base = new Float32Array(N * NK), kink = new Float32Array(N * NK);
    for (let i = 0; i < N; i++) {
      const d: Dot = dots[i];
      for (let k = 0; k < NK; k++) {
        const x = XS[k]; if (k === 0) { base[i * NK] = 1; continue; }
        const spread = (x - 2027) / 13, q = Math.min(0.99, Math.max(0.01, d.q + 0.05 * spread * Math.sin(d.w1 + x * d.w2 * 1.3)));
        base[i * NK + k] = (at(C.s50, x) * Math.exp(ratio(q, x))) / BASE;
      }
      // a shock: the run holds flat for 2-4 quarters, then snaps back to its path (illustrative; per-run traces not stored)
      const ks = 5 + Math.floor(hash(i, 3) * 36), hq = 2 + Math.floor(hash(i, 4) * 3);
      for (let k = 0; k < NK; k++) kink[i * NK + k] = k > ks && k <= ks + hq ? base[i * NK + ks] : base[i * NK + k];
    }
    return {base, kink};
  }, [dots]);

  // ---- canvas: ink, ghost, fan, typical run, dots ----
  const canvas = useCanvas((ctx) => {
    const retract = smooth(lin(T, cM, cM + 0.9)), xr = 2040 - (2040 - TODAY) * retract;
    // the curve web: bound to the typical run, filled exactly to the pen on every frame (a seed mind at today before the line
    // starts), mapped through this frame's scales so it rides every zoom; dims under the fan, retracts with the line
    const inkA = (1 - 0.65 * smooth(lin(T, c4k, c4k + 0.6))) * mo;
    drawCurveWeb(ctx, cweb, {s, xOf: xp, yLine: (u) => yp(val(u)), yBase: Y0, uStart: TODAY, uEnd: Math.min(Math.max(pen, TODAY + 0.15), xr),
      alpha: inkA, amp: 1.8, relays: 3, epochLen: 0.6, minH: 6, crest: 2});
    // slip ghost: dashed mist copy of the curve, sliding two years right; fades by 208.5
    const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = 0.6 * snap(lin(T, cSlip, cSlip + 0.3)) * (1 - smooth(lin(T, cL21, 208.5)));
    if (gA > 0.01) {
      ctx.globalAlpha = gA; ctx.strokeStyle = MISTC; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.beginPath();
      for (let x = TODAY; x <= 2030.001; x += 1 / 24) { const X = xp(x + 2 * slide), Yy = yp(val(x)); x === TODAY ? ctx.moveTo(X, Yy) : ctx.lineTo(X, Yy); }
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the 4,000 runs: four waves of white hairlines (α 0.06), kinks on "shocks", retracting as their ends fly
    if (T >= c4k && retract < 1) {
      const PX = XS.map(xp);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,244,240,0.06)';
      for (let w = 0; w < 4; w++) {
        const pw = smooth(lin(T, c4k + w * 0.4, c4k + w * 0.4 + 1.0)); if (pw <= 0) continue;
        const xe = Math.min(TODAY + (2040 - TODAY) * pw, xr);
        const kb = snap(lin(T, cShock + w * 0.12, cShock + w * 0.12 + 4 / 24));
        let kmax = 0; while (kmax + 1 < NK && XS[kmax + 1] <= xe) kmax++;
        const fr = kmax + 1 < NK ? (xe - XS[kmax]) / (XS[kmax + 1] - XS[kmax]) : 0;
        ctx.beginPath();
        for (let i = w * 1000; i < (w + 1) * 1000; i++) {
          const o = i * NK;
          for (let k = 0; k <= kmax; k++) { const v = fan.base[o + k] + (fan.kink[o + k] - fan.base[o + k]) * kb, Yy = yp(v); k ? ctx.lineTo(PX[k], Yy) : ctx.moveTo(PX[k], Yy); }
          if (fr > 0) { const a = fan.base[o + kmax] + (fan.kink[o + kmax] - fan.base[o + kmax]) * kb, b = fan.base[o + kmax + 1] + (fan.kink[o + kmax + 1] - fan.base[o + kmax + 1]) * kb; ctx.lineTo(PX[kmax] + (PX[kmax + 1] - PX[kmax]) * fr, yp(a + (b - a) * fr)); }
        }
        ctx.stroke();
      }
    }
    // the typical run: white (compute), 4 px, dashed 12/8 from today (simulation); retracts with the runs. The pen sits at
    // today ×1 from the first frame.
    const xEnd = Math.min(pen, xr);
    if (T >= c27 - 0.25 && xEnd > TODAY && retract < 1) {
      ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.lineCap = 'butt'; ctx.globalAlpha = 0.85; ctx.beginPath();          // keyline over the web
      ctx.moveTo(xp(TODAY), yp(1)); for (let x = 2027; x < xEnd; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x))); ctx.lineTo(xp(xEnd), yp(val(xEnd))); ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = INK_W; ctx.lineWidth = 4; ctx.setLineDash(DASH.simulated); ctx.lineDashOffset = 0; ctx.stroke(); ctx.setLineDash([]);
    }
    if (T < cM) { ctx.fillStyle = INK_W; ctx.beginPath(); ctx.arc(xp(xEnd), yp(val(xEnd)), 5, 0, 7); ctx.fill(); }   // the pen
    // the grid: from "The simulation" each run's 2040 end flies home, staggered
    if (T >= cM) {
      const sx = xp(2040);
      drawGrid(ctx, T, dots, gc, (i) => [sx, yp(fan.kink[i * NK + NK - 1]), smooth(lin(T, cM + 0.1 + 0.9 * hash(i, 9), cM + 0.8 + 0.9 * hash(i, 9)))]);
    }
  }, [T]);

  // ---- type (SVG, in the camera) ----
  const a27 = snap((T - c27) / 0.3), aSup = snap((T - cSup) / 0.45), a28 = snap((T - c28) / 0.3), a29 = snap((T - c29) / 0.25);
  const dS = 140 + (64 - 140) * zk, sS = 36 + (28 - 36) * zk;
  const Y27 = 610, BY = 300, Y28 = BY + 22 + 0.74 * dS;
  const sub27 = Y27 - 0.74 * dS - 18;
  const big = (x: number, y: number, t: React.ReactNode, o: number, anchor: 'start' | 'middle' = 'middle', s = 1) =>
    <text x={x} y={y} fill={K.white} fontSize={dS} textAnchor={anchor} fontFamily={F_NARRATOR} fontWeight={300} opacity={o * mo}
      style={{fontStretch: '125%'}} transform={`translate(${x},${y}) scale(${s}) translate(${-x},${-y})`}>{t}</text>;
  const w2028 = 4 * DIG * dS, x27 = Math.max(PL + 20, xp(2027) - w2028 / 2);   // 2027 stays clear of the y labels
  // y gridlines: 1-2-5 steps, the finest that fits ≤ 7.4 lines fading as it gets too dense
  const fine = STEPS.find((s) => yMax / s <= 7.4) ?? 2000, coarse = STEPS[STEPS.indexOf(fine) + 1] ?? 5000;
  const fineA = Math.min(1, Math.max(0, (7.4 - yMax / fine) / 0.8));
  const ylab = new Map<number, number>();
  for (let v = coarse; v <= yMax; v += coarse) ylab.set(v, 1 - fineA);   // crossfade, no 4-5-6 clutter
  for (let v = fine; v <= yMax; v += fine) ylab.set(v, Math.max(ylab.get(v) ?? 0, fineA));
  const years: number[] = []; for (let y = 2027; y <= Math.floor(x1); y++) years.push(y);
  const slide = smooth(lin(T, cSlip, cSlip + 2.4)), gA = 0.6 * snap(lin(T, cSlip, cSlip + 0.3)) * (1 - smooth(lin(T, cL21, 208.5)));
  const laterA = snap(lin(T, cue('L19', 'later', 1, true) - 0.3, cue('L19', 'later', 1, true))) * (1 - smooth(lin(T, cL21, 208.5)));
  const tipX = xp(Math.min(pen, 2040)), tipY = yp(val(Math.min(pen, 2040)));
  const ride = T >= c27 && T < cHold + 0.25 ? Math.min(1, (T - c27) / 0.3) * (1 - smooth(lin(T, cHold, cHold + 0.25))) : 0;
  const hold = smooth(lin(T, cHold - 0.1, cHold + 0.25)) * mo;
  const fanA = snap(lin(T, c4k, c4k + 0.4)) * mo;
  const fy = (v: number) => yp(v);
  const s10 = at(C.s10, 2040) / BASE, s90 = at(C.s90, 2040) / BASE;
  const morphStart = T >= cM;

  // ---- captions (small mono, bottom-left) ----
  const cap = T >= cM + 0.7 ? 'simulation (round 4) · one dot = one run · brightness = its AI computing power in 2040, drawn from the simulation’s 10–90% range (per-run data not stored)'
    : T >= cHold ? 'simulation (round 4): typical good run, 104 million → 151 billion H100-equivalents, start 2027 → 2040; spread = 10–90% of 4,000 runs; single lines illustrative (per-run traces not stored)'
    : T >= c27 - 0.25 ? 'simulation (round 4): typical good run · × today = × 104 million H100-equivalents (2027 Q1) · dashed = simulated, from today (Dec 2026)' : '';

  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '600px 560px'}}>
      {/* axes: steel-light hairlines, white/steel type */}
      <Svg>
        <g opacity={mo}>
          {[...ylab.entries()].map(([v, a]) => <g key={v} opacity={a}>
            <line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.13} strokeWidth={1} />
            <Tag x={PL - 14} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" />
          </g>)}
          <Tag x={PL - 14} y={Y0 + 7} t="0" size={19} c={STEEL} mono anchor="end" />
          <Tag x={PL - 14} y={PT - 48} t={`${CURVE.compute.y}, × today`} size={20} c={STEEL} mono />
          <line x1={PL} x2={PR} y1={Y0} y2={Y0} stroke={STEEL} strokeWidth={1.5} />
          {years.map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={Y0} y2={Y0 + 10} stroke={STEEL} />
            <Tag x={xp(y)} y={Y0 + 38} t={String(y)} size={19} c={y === 2040 && T > c2040 ? K.white : STEEL} mono anchor="middle" /></g>)}
          <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT} y2={Y0} stroke={STEEL} strokeOpacity={0.55} strokeWidth={1} />
          <Tag x={xp(TODAY) - 8} y={PT - 12} t={TODAY_TAG} size={19} c={STEEL} mono anchor="end" />
        </g>
      </Svg>
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        <g opacity={mo}>
          {/* 2027: an automated AI researcher */}
          {a27 > 0 && <g>
            <line x1={xp(2027)} x2={xp(2027)} y1={Y27 + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.35 * a27} strokeWidth={1} />
            {big(x27, Y27, '2027', a27, 'start', 0.9 + 0.1 * a27)}
            <Tag x={x27} y={sub27} t="an automated AI researcher" size={sS} c={K.white} />
            <g opacity={a27}><Tag x={x27} y={sub27 - sS - 10} t="this film’s premise" size={19} c={MISTC} mono /></g>
          </g>}
          {/* 2028-29: superintelligence, bracket over 2028-2030 */}
          {aSup > 0 && <g opacity={Math.min(1, aSup * 1.5)}>
            {(() => { const m = (xp(2028) + xp(2030)) / 2, h = (xp(2030) - xp(2028)) / 2 * aSup; return <>
              <line x1={m - h} x2={m + h} y1={BY} y2={BY} stroke={STEEL} strokeWidth={1.5} />
              <line x1={m - h} x2={m - h} y1={BY} y2={BY + 14} stroke={STEEL} strokeWidth={1.5} />
              <line x1={m + h} x2={m + h} y1={BY} y2={BY + 14} stroke={STEEL} strokeWidth={1.5} />
              {aSup > 0.95 && <>
                <line x1={xp(2028)} x2={xp(2028)} y1={BY + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.18} />
                <line x1={xp(2030)} x2={xp(2030)} y1={BY + 14} y2={Y0} stroke={STEEL} strokeOpacity={0.18} />
              </>}
            </>; })()}
            <Tag x={(xp(2028) + xp(2030)) / 2} y={BY - 16} t="superintelligence" size={sS} anchor="middle" />
          </g>}
          {a28 > 0 && <text x={xp(2028) - w2028 / 2} y={Y28} fill={K.white} fontSize={dS} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>
            <tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
          {/* the slip ghost: the marks, two years right (illustrative) */}
          {gA > 0.01 && <g opacity={gA} stroke={MISTC} strokeDasharray="6 6" strokeWidth={1.5}>
            <line x1={xp(2027 + 2 * slide)} x2={xp(2027 + 2 * slide)} y1={Y27 + 14} y2={Y0} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={BY} y2={BY} />
            <line x1={xp(2028 + 2 * slide)} x2={xp(2028 + 2 * slide)} y1={BY} y2={BY + 14} />
            <line x1={xp(2030 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={BY} y2={BY + 14} />
          </g>}
          {laterA > 0.01 && <g opacity={laterA}>
            <Tag x={xp(2029)} y={Y27} t="2029" size={34} c={MISTC} mono anchor="middle" />
            <Tag x={xp(2031)} y={BY + 50} t="2030–31" size={34} c={MISTC} mono anchor="middle" />
            <Tag x={xp(2031)} y={BY - 16} t="if the dates slip: much the same, two years later · illustrative" size={19} c={MISTC} mono anchor="middle" />
          </g>}
          {/* the readout rides the pen */}
          {ride > 0 && <Tag x={tipX + 14} y={tipY - 14} t={fmt(val(Math.min(pen, 2040)))} size={26} c={K.white} mono />}
          {hold > 0 && <g opacity={hold}>
            <Tag x={tipX + 14} y={tipY - 14} t={`2040 · ${fmt(val(2040))}`} size={26} c={K.white} mono />
            <Tag x={tipX + 14} y={tipY + 18} t="a typical run" size={22} />
            <Tag x={tipX + 14} y={tipY + 46} t="that goes well" size={22} />
          </g>}
          {/* the runs: the real 10-90% band at 2040 */}
          {fanA > 0 && <g opacity={fanA}>
            <Tag x={xp(2040)} y={fy(s90) - 30} t="4,000 runs" size={34} anchor="end" />
            <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={fy(s90)} y2={fy(s90)} stroke={MISTC} />
            <line x1={xp(2040) + 4} x2={xp(2040) + 12} y1={fy(s10)} y2={fy(s10)} stroke={MISTC} />
            <Tag x={xp(2040) + 16} y={fy(s90) + 7} t={'×' + Math.round(s90).toLocaleString('en-US')} size={20} c={MISTC} mono />
            <Tag x={xp(2040) + 16} y={fy(s10) + 7} t={'×' + Math.round(s10).toLocaleString('en-US')} size={20} c={MISTC} mono />
            <Tag x={xp(2040) + 16} y={fy(s10) + 31} t="10–90% of runs" size={16} c={MISTC} mono />
          </g>}
        </g>
      </Svg>
      {morphStart && <GridTags T={T} dots={dots} c={gc} o={smooth(lin(T, cM + 0.6, cM + 1.2))} />}
    </AbsoluteFill>
    <GridAreas T={T} c={gc} />
    <div style={{opacity: mo}}><Title t="The premise" sub="simulation · linear axes · machine work in ink" /></div>
    <div style={{opacity: morph}}><Title t="About four thousand runs" sub="one dot = one simulated future · brightness = AI computing power in 2040" /></div>
    <Caption t={cap} />
  </AbsoluteFill>;
};
