// SCRATCH MOCKS (docs/design_premise_hall_v2.md): three alternatives for B1-B5 "The bend". Not the final shot.
// Each is a function of absolute Part One time T (same cues as sectionB/Premise.tsx), so stills land on the exact words.
//  A "Timeline, then the fan": L19 is a bare year line with two events (no y axis); on L21 the line drops to become the x axis and
//    4,000 white runs grow out of 2027 to 2040.
//  B "One curve": v09 subtracted: one white dashed typical run on linear axes, the dates on it, a living mind riding the head; no lens,
//    no band, no fill. On L21 the same zoom and fan as v09.
//  C "Into the distance": the 4,000 runs laid out in depth (one run per depth row, sorted by outcome), a long-lens 3/4 view; x stays
//    linear years, y linear compute; the date marks are planes standing across every future.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../../src/lib/theme';
import {K, Svg, Tag} from '../../src/charts/ChartKit';
import {buildMind, drawMind} from '../../src/abstract/Neural';
import {CLIMB} from '../../src/charts/curves';
import {Caption, INKS, cue, hash, lin, lineStart, smooth, snap, useCanvas} from '../../src/sectionB/kit';
import {C, N, at, makeDots, ratio} from '../../src/sectionB/SimRuns';

const STEEL = '#AFB7C2', MIST = '#A8895C', LIME = CLIMB.ink;
const TODAY = 2026 + 11.5 / 12, BASE = C.medoid[0];
const LM = C.medoid.map((v) => Math.log(v / BASE));
const Y0Q = 2027;
const val = (yr: number) => { if (yr <= Y0Q) return 1; const t = (yr - Y0Q) * 4, i = Math.min(LM.length - 2, Math.floor(t)), u = Math.min(1, t - i); return Math.exp(LM[i] + (LM[i + 1] - LM[i]) * u); };
const XS = [TODAY, ...Array.from({length: 53}, (_, k) => 2027 + k / 4)], NK = XS.length;

const useCues = () => ({
  c27: cue('L19', '2027'), cSup: cue('L19', 'super'), c28: cue('L19', '2028'), c29: cue('L19', '2029'), c29e: cue('L19', '2029', 1, true),
  cSlip: cue('L19', 'slip'), cLater: cue('L19', 'later', 1, true), cL21: lineStart('L21'), c2040: cue('L21', '2040'),
  c4k: cue('L21', '4'), cShock: cue('L21', 'shocks'),
});
const useFan = () => useMemo(() => {
  const dots = makeDots(), base = new Float32Array(N * NK), kink = new Float32Array(N * NK);
  for (let i = 0; i < N; i++) {
    const d = dots[i];
    for (let k = 0; k < NK; k++) {
      const x = XS[k]; if (k === 0) { base[i * NK] = 1; continue; }
      const spread = (x - 2027) / 13, q = Math.min(0.99, Math.max(0.01, d.q + 0.05 * spread * Math.sin(d.w1 + x * d.w2 * 1.3)));
      base[i * NK + k] = (at(C.s50, x) * Math.exp(ratio(q, x))) / BASE;
    }
    const ks = 5 + Math.floor(hash(i, 3) * 36), hq = 2 + Math.floor(hash(i, 4) * 3);
    for (let k = 0; k < NK; k++) kink[i * NK + k] = k > ks && k <= ks + hq ? base[i * NK + ks] : base[i * NK + k];
  }
  return {dots, base, kink};
}, []);
const fmt = (v: number) => v < 10 ? '×' + v.toFixed(1) : '×' + Math.round(v).toLocaleString('en-US');
const Big: React.FC<{x: number; y: number; t: string; s: number; o?: number; anchor?: 'start' | 'middle' | 'end'; c?: string}> = ({x, y, t, s, o = 1, anchor = 'middle', c = K.white}) =>
  <text x={x} y={y} fill={c} fontSize={s} textAnchor={anchor} fontFamily={F_NARRATOR} fontWeight={300} opacity={o} style={{fontStretch: '125%'}}>{t}</text>;
const KT: React.FC<React.ComponentProps<typeof Tag> & {o?: number}> = ({o = 1, ...p}) =>
  <g opacity={o} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Tag {...p} /></g>;

// ======================================================================================= A
export const OptA: React.FC = () => {
  const T = lineStart('L19') + useCurrentFrame() / FPS, q = useCues(), fan = useFan();
  const mR = useMemo(() => buildMind(2027, 420, 800, 120, true), []), mS = useMemo(() => buildMind(2029, 900, 1600, 120, true), []);
  const PL = 200, PR = 1720, Y0 = 860;
  const drop = smooth(lin(T, q.cL21, q.cL21 + 1.4)), zk = smooth(lin(T, q.cL21, q.cL21 + 3.25));
  const TY = 600 + (Y0 - 600) * drop, x1 = 2031.0 + 9.5 * zk;
  const xp = (x: number) => PL + ((x - 2026.6) / (x1 - 2026.6)) * (PR - PL);
  const pen = T < q.cL21 ? 2027 : 2027 + 13 * smooth(lin(T, q.cL21 + 0.6, q.c2040 + 0.1));
  const yMax = Math.max(6, val(Math.min(pen, 2040.75)) / 0.62) * (T > q.c4k ? 1 : 1), PH = Y0 - 230;
  const yp = (v: number) => Y0 - (v / yMax) * PH;
  const yA = smooth(lin(T, q.cL21 + 0.6, q.cL21 + 1.4));         // the y axis grows out of the line on L21
  const a27 = snap((T - q.c27) / 0.3), aS = snap((T - q.cSup) / 0.4), a28 = snap((T - q.c28) / 0.3), a29 = snap((T - q.c29) / 0.25);
  const climb = smooth(lin(T, q.c27 + 0.2, q.c29e));
  const slide = smooth(lin(T, q.cSlip, q.cSlip + 2.4)), gA = 0.7 * snap(lin(T, q.cSlip, q.cSlip + 0.3)) * (1 - smooth(lin(T, q.cL21, q.cL21 + 0.8)));
  const dS = 110, bigA = 1 - smooth(lin(T, q.cL21, q.cL21 + 0.9));   // the big dates hand over to small axis tags on L21
  const canvas = useCanvas((ctx) => {
    // the climb: a lime dotted hop under the line, 2027 -> 2028-29 (illustrative, shown earlier)
    if (climb > 0 && zk < 1) {
      ctx.globalAlpha = 1 - zk; ctx.strokeStyle = LIME; ctx.lineWidth = 3; ctx.setLineDash(DASHL); ctx.beginPath();
      const ax = xp(2027), bx = xp(2029.5);                 // the climb lies ON the timeline: 2027 -> the typical run's superintelligence
      ctx.lineWidth = 4; ctx.moveTo(ax, TY); ctx.lineTo(ax + (bx - ax) * climb, TY);
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // the runs (L21): white hairlines from 2027 to 2040
    if (T >= q.c4k) {
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,244,240,0.06)';
      const kb = snap(lin(T, q.cShock, q.cShock + 4 / 24));
      for (let w = 0; w < 4; w++) {
        const pw = smooth(lin(T, q.c4k + w * 0.4, q.c4k + w * 0.4 + 1.0)); if (pw <= 0) continue;
        const xe = TODAY + (2040 - TODAY) * pw; ctx.beginPath();
        for (let i = w * 1000; i < (w + 1) * 1000; i++) { const o = i * NK;
          for (let k = 0; k < NK && XS[k] <= xe; k++) { const v = fan.base[o + k] + (fan.kink[o + k] - fan.base[o + k]) * kb; k ? ctx.lineTo(xp(XS[k]), yp(v)) : ctx.moveTo(xp(XS[k]), yp(v)); } }
        ctx.stroke();
      }
    }
    // the typical good run: white dashed from today
    if (T >= q.cL21 + 0.6) {
      const xe = Math.min(pen, 2040); ctx.beginPath(); ctx.moveTo(xp(TODAY), yp(1));
      for (let x = 2027; x <= xe; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x)));
      ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#000'; ctx.fillRect(xp(xe) - 9, yp(val(xe)) - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(xp(xe) - 6, yp(val(xe)) - 6, 12, 12);
    }
    // the two events as living minds on the line (machine = inks); they shrink into the axis on L21
    const mk = 1 - 0.75 * zk;
    if (a27 > 0) drawMind(ctx, mR, 6 + T, xp(2027), TY, 26 * a27 * mk);
    if (a28 > 0) drawMind(ctx, mS, 9 + T * 1.3, xp(2029), TY, 52 * a28 * mk);
  }, [T]);
  const mid = xp(2029), h = (xp(2030) - xp(2028)) / 2;
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      {/* the year line (becomes the x axis), today, ticks */}
      <line x1={PL - 40} x2={PR + 40} y1={TY} y2={TY} stroke={STEEL} strokeWidth={1.5} />
      {Array.from({length: Math.floor(x1) - 2026}, (_, i) => 2027 + i).map((y) => <g key={y}>
        <line x1={xp(y)} x2={xp(y)} y1={TY} y2={TY + 10} stroke={STEEL} /><Tag x={xp(y)} y={TY + 40} t={String(y)} size={20} c={STEEL} mono anchor="middle" /></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={TY - 26} y2={TY + 4} stroke={STEEL} strokeOpacity={0.7} />
      <Tag x={xp(TODAY) - 8} y={TY - 34} t="today · Dec 2026" size={19} c={STEEL} mono anchor="end" />
      {/* y axis on L21 */}
      {yA > 0 && <g opacity={yA}>
        {niceTicks(yMax).map((v) => { return <g key={v}><line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.12} />
          <Tag x={PL - 12} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" /></g>; })}
        <Tag x={PL - 40} y={210} t="AI computing power, × start of 2027 · simulation" size={20} c={STEEL} mono />
      </g>}
      {/* the events */}
      {a27 > 0 && <g opacity={a27}>
        <line x1={xp(2027)} x2={xp(2027)} y1={TY - 40 * (1 - zk)} y2={TY} stroke={STEEL} />
        <Big x={xp(2027) - 8} y={TY - 70} t="2027" s={dS} anchor="start" o={bigA} />
        <g opacity={bigA}><Tag x={xp(2027) - 4} y={TY - 70 - 0.74 * dS - 22} t="an automated AI researcher" size={32} /></g>
      </g>}
      {aS > 0 && <g opacity={aS * (1 - zk)}>
        <line x1={mid - h * aS} x2={mid + h * aS} y1={TY - 46} y2={TY - 46} stroke={STEEL} strokeWidth={1.5} />
        <line x1={mid - h} x2={mid - h} y1={TY - 46} y2={TY} stroke={STEEL} strokeOpacity={0.5} /><line x1={mid + h} x2={mid + h} y1={TY - 46} y2={TY} stroke={STEEL} strokeOpacity={0.5} />
        <Tag x={mid} y={TY - 70 - 0.74 * 110 - 22} t="superintelligence" size={32} anchor="middle" />
      </g>}
      {a28 > 0 && bigA > 0 && <text x={mid} y={TY - 70} opacity={bigA} fill={K.white} fontSize={dS} textAnchor="middle" fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>
        <tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
      {climb > 0.2 && zk < 0.9 && <Tag x={xp(2027)} y={TY + 74} t="the climb (shown earlier): same chips, better software · illustrative" size={19} c={LIME} mono o={1 - zk} />}
      {/* the slip */}
      {gA > 0.01 && <g opacity={gA}>
        <g stroke={MIST} strokeDasharray="6 6" strokeWidth={1.5}>
          <line x1={xp(2027 + 2 * slide)} x2={xp(2027 + 2 * slide)} y1={TY - 40} y2={TY} />
          <line x1={xp(2028 + 2 * slide)} x2={xp(2030 + 2 * slide)} y1={TY - 46} y2={TY - 46} />
        </g>
        <Tag x={xp(2029)} y={TY + 140} t="2029" size={34} c={MIST} mono anchor="middle" />
        <Tag x={xp(2031)} y={TY + 140} t="2030–31" size={34} c={MIST} mono anchor="middle" />
        <Tag x={xp(2030)} y={TY + 180} t="if the dates slip: the same story, two years later" size={20} c={MIST} mono anchor="middle" />
      </g>}
    </Svg>
    {canvas}
    <Svg>
      {T >= q.c4k && (() => { const s90 = at(C.s90, 2040) / BASE, s10 = at(C.s10, 2040) / BASE, xe = xp(2040), o = snap(lin(T, q.c4k, q.c4k + 0.4)); return <g opacity={o}>
        <KT x={xe} y={yp(s90) - 26} t="4,000 runs" size={34} anchor="end" />
        <KT x={xe + 16} y={yp(val(2040)) - 12} t={`${fmt(val(2040))}`} size={26} mono />
        <KT x={xe + 16} y={yp(val(2040)) + 18} t="a typical run" size={22} />
        <KT x={xe + 16} y={yp(val(2040)) + 44} t="that goes well" size={22} />
        <Tag x={xe + 16} y={yp(s90) + 7} t={'×' + Math.round(s90).toLocaleString('en-US')} size={19} c={MIST} mono />
        <Tag x={xe + 16} y={yp(s10) + 7} t={'×' + Math.round(s10).toLocaleString('en-US')} size={19} c={MIST} mono />
      </g>; })()}
      {zk > 0.3 && <g opacity={smooth(lin(zk, 0.3, 0.8))}>
        <line x1={xp(2027)} x2={xp(2027)} y1={Y0 - 150} y2={Y0} stroke={STEEL} strokeOpacity={0.5} />
        <rect x={xp(2028)} y={Y0 - 96} width={xp(2030) - xp(2028)} height={96} fill={STEEL} fillOpacity={0.07} />
        <KT x={xp(2027) + 8} y={Y0 - 132} t="2027 · automated AI researcher" size={20} mono />
        <KT x={xp(2028) + 8} y={Y0 - 74} t="2028–29 · superintelligence" size={20} mono />
      </g>}
    </Svg>
    <Caption t={T < q.cL21 ? 'this film’s premise' : 'simulation (round 4) · dashed = simulated, from today · spread = 10–90% of 4,000 runs (single lines illustrative)'} />
  </AbsoluteFill>;
};
const DASHL = [2, 7];
const niceTicks = (m: number) => { const raw = m / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw)!; const o: number[] = []; for (let v = st; v <= m; v += st) o.push(v); return o; };

// ======================================================================================= B
export const OptB: React.FC = () => {
  const T = lineStart('L19') + useCurrentFrame() / FPS, q = useCues(), fan = useFan();
  const head = useMemo(() => buildMind(2028, 900, 1600, 120, true), []);
  const PL = 200, PR = 1720, PT = 250, Y0 = 840, PH = Y0 - PT;
  const zk = smooth(lin(T, q.cL21, q.cL21 + 3.25)), x1 = 2032.5 + 8 * zk;
  const pen = T < q.c27 ? TODAY : T < q.c28 ? 2027 + lin(T, q.c27, q.c28) : T < q.c29e ? 2028 + 2 * lin(T, q.c28, q.c29e) : T < q.cL21 ? 2030 : 2030 + 10 * smooth(lin(T, q.cL21, q.c2040 + 0.05));
  const yMax = Math.max(6, val(pen) / 0.55);
  const xp = (x: number) => PL + ((x - 2026.5) / (x1 - 2026.5)) * (PR - PL), yp = (v: number) => Y0 - (v / yMax) * PH;
  const a27 = snap((T - q.c27) / 0.3), aS = snap((T - q.cSup) / 0.4), a28 = snap((T - q.c28) / 0.3), a29 = snap((T - q.c29) / 0.25);
  const slide = smooth(lin(T, q.cSlip, q.cSlip + 2.4)), gA = 0.7 * snap(lin(T, q.cSlip, q.cSlip + 0.3)) * (1 - smooth(lin(T, q.cL21, q.cL21 + 0.8)));
  const dS = 140 + (56 - 140) * zk;
  const canvas = useCanvas((ctx) => {
    if (T >= q.c4k) {
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,244,240,0.06)'; const kb = snap(lin(T, q.cShock, q.cShock + 4 / 24));
      for (let w = 0; w < 4; w++) { const pw = smooth(lin(T, q.c4k + w * 0.4, q.c4k + w * 0.4 + 1.0)); if (pw <= 0) continue; const xe = TODAY + (2040 - TODAY) * pw; ctx.beginPath();
        for (let i = w * 1000; i < (w + 1) * 1000; i++) { const o = i * NK; for (let k = 0; k < NK && XS[k] <= xe; k++) { const v = fan.base[o + k] + (fan.kink[o + k] - fan.base[o + k]) * kb; k ? ctx.lineTo(xp(XS[k]), yp(v)) : ctx.moveTo(xp(XS[k]), yp(v)); } }
        ctx.stroke(); }
    }
    // slip ghost of the curve
    if (gA > 0.01) { ctx.globalAlpha = gA; ctx.strokeStyle = MIST; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.beginPath();
      for (let x = TODAY; x <= 2030; x += 1 / 24) { const X = xp(x + 2 * slide), Yy = yp(val(x)); x === TODAY ? ctx.moveTo(X, Yy) : ctx.lineTo(X, Yy); } ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    const xe = Math.min(pen, 2040); ctx.beginPath(); ctx.moveTo(xp(TODAY), yp(1)); for (let x = 2027; x <= xe; x += 1 / 24) ctx.lineTo(xp(x), yp(val(x))); ctx.lineTo(xp(xe), yp(val(xe)));
    ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
    // one living mind rides the head (the only machine ink in the frame); grows through the bracket
    const R = T < q.cL21 ? 18 + 34 * smooth(lin(pen, 2027, 2030)) : 52 - 30 * zk;
    drawMind(ctx, head, 6 + T * 1.4, xp(xe), yp(val(xe)), R);
  }, [T]);
  const mid = (xp(2028) + xp(2030)) / 2, hh = (xp(2030) - xp(2028)) / 2, BY = 300;
  const s90 = at(C.s90, 2040) / BASE, s10 = at(C.s10, 2040) / BASE, fo = snap(lin(T, q.c4k, q.c4k + 0.4));
  const ticks = niceTicks(yMax);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      {ticks.map((v) => <g key={v}><line x1={PL} x2={PR} y1={yp(v)} y2={yp(v)} stroke={STEEL} strokeOpacity={0.12} /><Tag x={PL - 12} y={yp(v) + 7} t={'×' + v.toLocaleString('en-US')} size={19} c={STEEL} mono anchor="end" /></g>)}
      <line x1={PL} x2={PR} y1={Y0} y2={Y0} stroke={STEEL} strokeWidth={1.5} />
      {Array.from({length: Math.floor(x1) - 2026}, (_, i) => 2027 + i).map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={Y0} y2={Y0 + 10} stroke={STEEL} /><Tag x={xp(y)} y={Y0 + 38} t={String(y)} size={19} c={STEEL} mono anchor="middle" /></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT} y2={Y0} stroke={STEEL} strokeOpacity={0.5} />
      <Tag x={xp(TODAY) - 8} y={PT - 12} t="today · Dec 2026" size={19} c={STEEL} mono anchor="end" />
      <Tag x={PL - 40} y={PT - 50} t="AI computing power, × today · simulation, typical run" size={20} c={STEEL} mono />
    </Svg>
    {canvas}
    <Svg>
      {a27 > 0 && <g opacity={a27}><line x1={xp(2027)} x2={xp(2027)} y1={620} y2={Y0} stroke={STEEL} strokeOpacity={0.35} />
        <Big x={xp(2027) + 14} y={600} t="2027" s={dS} anchor="start" />
        {zk < 0.99 && <Tag x={xp(2027) + 18} y={600 - 0.74 * dS - 18} t="an automated AI researcher" size={36} o={1 - zk} />}</g>}
      {aS > 0 && <g opacity={aS}>
        <line x1={mid - hh * aS} x2={mid + hh * aS} y1={BY} y2={BY} stroke={STEEL} strokeWidth={1.5} />
        <line x1={xp(2028)} x2={xp(2028)} y1={BY} y2={Y0} stroke={STEEL} strokeOpacity={0.18} /><line x1={xp(2030)} x2={xp(2030)} y1={BY} y2={Y0} stroke={STEEL} strokeOpacity={0.18} />
        <Tag x={mid} y={BY - 16} t="superintelligence" size={36 - 8 * zk} anchor="middle" /></g>}
      {a28 > 0 && <text x={xp(2028) + 14} y={BY + 22 + 0.74 * dS} fill={K.white} fontSize={dS} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}><tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
      {gA > 0.01 && <g opacity={gA}><Tag x={xp(2031)} y={BY + 60} t="if the dates slip:" size={22} c={MIST} mono anchor="start" /><Tag x={xp(2031)} y={BY + 90} t="the same story, two years later" size={22} c={MIST} mono anchor="start" /></g>}
      {fo > 0 && <g opacity={fo}>
        <KT x={xp(2040)} y={yp(s90) - 26} t="4,000 runs" size={34} anchor="end" />
        <KT x={xp(2040) + 16} y={yp(val(2040)) - 12} t={fmt(val(2040))} size={26} mono /><KT x={xp(2040) + 16} y={yp(val(2040)) + 18} t="a typical run" size={22} /><KT x={xp(2040) + 16} y={yp(val(2040)) + 44} t="that goes well" size={22} />
        <Tag x={xp(2040) + 16} y={yp(s90) + 7} t={'×' + Math.round(s90).toLocaleString('en-US')} size={19} c={MIST} mono /><Tag x={xp(2040) + 16} y={yp(s10) + 7} t={'×' + Math.round(s10).toLocaleString('en-US')} size={19} c={MIST} mono />
      </g>}
    </Svg>
    <Caption t="simulation (round 4), typical good run · × today = × 104 million H100-equivalents · dashed = simulated, from today" />
  </AbsoluteFill>;
};

// ======================================================================================= C
// 3D: X = years (linear), Y = × today (linear, scaled), Z = run depth (rank by 2040 outcome, best at the back). Long lens.
type V3 = [number, number, number];
export const OptC: React.FC = () => {
  const T = lineStart('L19') + useCurrentFrame() / FPS, q = useCues(), fan = useFan();
  const head = useMemo(() => buildMind(2028, 900, 1600, 120, true), []);
  const order = useMemo(() => { const o = [...Array(N).keys()].sort((a, b) => fan.base[a * NK + NK - 1] - fan.base[b * NK + NK - 1]); const r = new Float32Array(N); o.forEach((i, k) => { r[i] = k / (N - 1); }); return r; }, [fan]);
  const zMed = useMemo(() => { let c = 0; for (let i = 0; i < N; i++) if (fan.base[i * NK + NK - 1] < val(2040)) c++; return 8 + (c / N) * 130; }, [fan]);
  const zk = smooth(lin(T, q.cL21, q.cL21 + 3.25)), x1 = 2031.5 + 9 * zk;
  const pen = T < q.c27 ? TODAY : T < q.c29e ? 2027 + 3 * lin(T, q.c27, q.c29e) : T < q.cL21 ? 2030 : 2030 + 10 * smooth(lin(T, q.cL21, q.c2040 + 0.05));
  const yMax = Math.max(6, val(Math.min(pen, 2040)) / 0.62);
  // world: x in [0, 100] across the window; y in [0, 50]; z in [0, 140] (depth of the run sheet)
  const X = (yr: number) => ((yr - 2026.5) / (x1 - 2026.5)) * 100, Yv = (v: number) => (v / yMax) * 50, ZD = 140;
  // camera: long lens from front-left, slightly above; slow drift as the sheet grows
  const camC: V3 = [50, 34, 175 + 15 * zk], camT: V3 = [50, 16, -60], f = 2600;   // one-point: the year axis stays parallel to the screen
  const Fw = norm(sub(camT, camC)), Rt = norm(cross(Fw, [0, 1, 0])), Dn = cross(Fw, Rt);
  const P = (p: V3): [number, number] => { const d = sub([p[0], p[1], -p[2]], camC), z = dot(d, Fw); return [W / 2 + (f * dot(d, Rt)) / z, H / 2 + 60 + (f * dot(d, Dn)) / z]; };
  const a27 = snap((T - q.c27) / 0.3), aS = snap((T - q.cSup) / 0.4), a28 = snap((T - q.c28) / 0.3), a29 = snap((T - q.c29) / 0.25);
  const slide = smooth(lin(T, q.cSlip, q.cSlip + 2.4)), gA = 0.7 * snap(lin(T, q.cSlip, q.cSlip + 0.3)) * (1 - smooth(lin(T, q.cL21, q.cL21 + 0.8)));
  const canvas = useCanvas((ctx) => {
    // floor: year lines running into depth
    ctx.lineWidth = 1;
    for (let y = 2027; y <= Math.floor(x1); y++) { const a = P([X(y), 0, 0]), b = P([X(y), 0, ZD]); ctx.strokeStyle = 'rgba(175,183,194,0.22)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const e0 = P([0, 0, 0]), e1 = P([100, 0, 0]); ctx.strokeStyle = STEEL; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.stroke();
    // date planes: 2027 (a standing hairline frame across all depth), 2028-30 (a translucent slab)
    const plane = (yr0: number, yr1: number, a: number, col: string) => { if (a <= 0) return; const h = 22;
      const c = [P([X(yr0), 0, 0]), P([X(yr0), 0, ZD]), P([X(yr1), 0, ZD]), P([X(yr1), 0, 0])], t = [P([X(yr0), h, 0]), P([X(yr0), h, ZD]), P([X(yr1), h, ZD]), P([X(yr1), h, 0])];
      ctx.globalAlpha = 0.03 * a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]); ctx.lineTo(t[0][0], t[0][1]); ctx.lineTo(t[1][0], t[1][1]); ctx.lineTo(c[1][0], c[1][1]); ctx.closePath(); ctx.fill();
      if (yr1 > yr0) { ctx.beginPath(); ctx.moveTo(t[0][0], t[0][1]); ctx.lineTo(t[1][0], t[1][1]); ctx.lineTo(t[2][0], t[2][1]); ctx.lineTo(t[3][0], t[3][1]); ctx.closePath(); ctx.fill(); }
      ctx.globalAlpha = 0.35 * a; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath();
      for (const s of [c, t]) { ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(s[1][0], s[1][1]); if (yr1 > yr0) { ctx.lineTo(s[2][0], s[2][1]); ctx.lineTo(s[3][0], s[3][1]); ctx.lineTo(s[0][0], s[0][1]); } }
      ctx.moveTo(c[0][0], c[0][1]); ctx.lineTo(t[0][0], t[0][1]); if (yr1 > yr0) { ctx.moveTo(c[3][0], c[3][1]); ctx.lineTo(t[3][0], t[3][1]); } ctx.stroke(); ctx.globalAlpha = 1; };
    plane(2027, 2027, a27 * (1 - 0.6 * zk), STEEL); plane(2028, 2030, aS * (1 - 0.6 * zk), STEEL);
    if (gA > 0.01) { ctx.setLineDash([6, 6]); plane(2027 + 2 * slide, 2027 + 2 * slide, gA, MIST); plane(2028 + 2 * slide, 2030 + 2 * slide, gA, MIST); ctx.setLineDash([]); }
    // the runs: each at its own depth (back = best), far ones fainter: the white lines going off into the distance
    if (T >= q.c4k) {
      const kb = snap(lin(T, q.cShock, q.cShock + 4 / 24));
      for (let w = 0; w < 4; w++) { const pw = smooth(lin(T, q.c4k + w * 0.4, q.c4k + w * 0.4 + 1.0)); if (pw <= 0) continue; const xe = TODAY + (2040 - TODAY) * pw;
        for (let band = 0; band < 4; band++) { ctx.strokeStyle = `rgba(244,244,240,${[0.07, 0.05, 0.035, 0.025][band]})`; ctx.lineWidth = 1; ctx.beginPath();
          for (let i = w * 1000; i < (w + 1) * 1000; i++) { const z = 8 + order[i] * (ZD - 10); if (Math.min(3, Math.floor(order[i] * 4)) !== band) continue; const o = i * NK;
            for (let k = 0; k < NK && XS[k] <= xe; k += 2) { const v = fan.base[o + k] + (fan.kink[o + k] - fan.base[o + k]) * kb, p = P([X(XS[k]), Yv(v), z]); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
          ctx.stroke(); }
      }
    }
    // the typical run, at the front, bold dashed; a mind on its head
    const xe = Math.min(pen, 2040);
    const zt = zMed * smooth(lin(T, q.c4k, q.c4k + 1.2));      // the typical run steps back into its place among the runs
    if (T >= q.c27) { ctx.beginPath(); let p = P([X(TODAY), Yv(1), zt]); ctx.moveTo(p[0], p[1]); for (let x = 2027; x <= xe; x += 1 / 24) { p = P([X(x), Yv(val(x)), zt]); ctx.lineTo(p[0], p[1]); }
      ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
      drawMind(ctx, head, 6 + T * 1.4, p[0], p[1], T < q.cL21 ? 20 + 26 * smooth(lin(pen, 2027, 2030)) : 46 - 22 * zk); }
  }, [T]);
  const L27 = P([X(2027), 34, 0]), L28 = P([X(2029), 34, 0]), L40 = P([X(2040), Yv(val(2040)), zMed * smooth(lin(T, q.c4k, q.c4k + 1.2))]);
  const dS = 110 * (1 - zk) + 44 * zk;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {zk > 0.3 && (() => { const a = P([X(2027), 0, 0]), b = P([X(2028), 0, 0]); return <g opacity={smooth(lin(zk, 0.3, 0.8))}>
        <KT x={a[0] + 6} y={a[1] - 130} t="2027 · automated AI researcher" size={20} mono /><line x1={a[0]} x2={a[0]} y1={a[1] - 150} y2={a[1]} stroke={STEEL} strokeOpacity={0.5} />
        <KT x={b[0] + 6} y={b[1] - 74} t="2028–29 · superintelligence" size={20} mono /></g>; })()}
      {a27 > 0 && zk < 0.6 && <g opacity={a27 * (1 - smooth(lin(zk, 0, 0.5)))}><Big x={L27[0]} y={L27[1] - 20} t="2027" s={dS} anchor="middle" />{zk < 0.9 && <Tag x={L27[0]} y={L27[1] - 20 - 0.74 * dS - 18} t="an automated AI researcher" size={30} anchor="middle" o={1 - zk} />}</g>}
      {a28 > 0 && zk < 0.6 && <text opacity={1 - smooth(lin(zk, 0, 0.5))} x={L28[0]} y={L28[1] - 20} fill={K.white} fontSize={dS} textAnchor="middle" fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}><tspan opacity={a28}>2028</tspan><tspan opacity={a29}>–29</tspan></text>}
      {aS > 0 && zk < 0.9 && <Tag x={L28[0]} y={L28[1] - 20 - 0.74 * dS - 18} t="superintelligence" size={30} anchor="middle" o={aS * (1 - zk)} />}
      {gA > 0.01 && <Tag x={P([X(2030), 0, 0])[0]} y={P([X(2030), 0, 0])[1] + 56} t="if the dates slip: the same story, two years later" size={20} c={MIST} mono anchor="middle" o={gA} />}
      {(() => { const y0 = P([X(2027), 0, 0]); return Array.from({length: Math.floor(x1) - 2026}, (_, i) => 2027 + i).map((y) => { const p = P([X(y), 0, 0]); return <Tag key={y} x={p[0]} y={p[1] + 30} t={String(y)} size={19} c={STEEL} mono anchor="middle" />; }).concat(<Tag key="t" x={y0[0] - 20} y={y0[1] + 60} t="today · Dec 2026" size={19} c={STEEL} mono anchor="end" />); })()}
      {T >= q.c4k && <g opacity={snap(lin(T, q.c4k, q.c4k + 0.4))}>
        <KT x={L40[0] - 24} y={L40[1] - 8} t={fmt(val(2040))} size={26} mono anchor="end" /><KT x={L40[0] - 24} y={L40[1] + 22} t="a typical run that goes well" size={22} anchor="end" />
        {(() => { const p = P([X(2040), Yv(at(C.s90, 2040) / BASE), ZD]); return <KT x={p[0]} y={p[1] - 24} t="4,000 runs, one behind another" size={30} anchor="end" />; })()}
      </g>}
    </Svg>
    <Caption t="simulation (round 4) · linear years × linear computing power · runs stacked in depth by 2040 outcome · single lines illustrative" />
  </AbsoluteFill>;
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
export const PREMISE_FRAMES = Math.ceil((lineStart('L23') - lineStart('L19')) * FPS);
void INKS; void F_MACHINE;
