// B1 v15 "The ruler is set" (Geoff, 14 Dec: "b1 needs to be fully fully replanned, way way too much info"; plan approved as
// "the ruler is set"; M2 narration, one L19 that now also carries the old L21). One idea on screen at a time: at most one label
// and one small source line at full strength (the one before recedes), no title, no definitions sidebar, no calendar.
//   "This film is a scenario."            black; the film's ruler draws across: the SAME ruler as the Part cards' gap ruler
//                                         (type/HeatFrames.tsx Ruler: 2026-2042, x 160-1760, y 810, ink #F5E6DE 1.5 px at 0.6,
//                                         yearly ticks 7 px / 14 px every fifth year at 0.7, 26 px mono labels 2026 2030 2035 2040
//                                         in #A8895C at y + 64 with the black keyline), plus a small "today · Dec 2026" tick.
//   "in 2027 an AI can do the work of the best researchers"
//                                         a pin drops on 2027, "automated AI researcher"; above it a small mind (the seven-ink
//                                         neural cluster, abstract/Neural.tsx, in its own seven inks as everywhere in the film) arrives on
//                                         "AI" and a person (abstract/People.tsx, ember) on "best": the SAME height = equal skill.
//   "within a year or two it becomes a superintelligence"
//                                         a soft band over 2028-29 sweeps in on "within"; "superintelligence" on its word; the mind
//                                         grows from "becomes" until it towers over the person (3.2x), drifting over the band.
//                                         Anthropic's economists (Dec 2026, better than even by the end of 2028) as an orange bar
//                                         that crosses a faint even-odds line at end-2028, with its source line.
//   "That timing follows AI 2027, a scenario from the AI Futures Project"
//                                         "AI 2027 · AI Futures Project" under the pin; on "Futures" the AI Futures forecasters' own
//                                         spread (data/aif_dists.json: mean of the team's four distributions, served 11 Dec 2026) as
//                                         a cumulative band; it crosses even odds in 2031 (the four medians: 2030.0-2031.75).
//   "and if it slips, most of what follows still happens later."
//                                         a faint copy of the pin, band and both figures slides three years right, same spacing,
//                                         then fades; on "most" the AI Impacts survey (1,580 AI researchers, Dec 2024: human-level
//                                         AI 10% by 2027, 50% by 2042) draws as the slow end of the range.
//   "I built a simulation ..."            hand-off: the B1 layer fades; the ruler stays and becomes the run chart's time axis
//                                         (Premise passes its own x mapping and axis height, so the ruler moves with the zoom and
//                                         the drop, and dissolves into the axis Premise draws).
// The three forecasts share one height scale: height = the chance the milestone has happened by that date (0 on the ruler,
// 100% = 150 px), so each crosses the even-odds line where its source puts the odds at one half. Each source measures its own
// milestone (AI Futures: AI fully automates coding; Anthropic: far more capable than the best humans at most thinking work;
// AI Impacts: human-level machine intelligence), said in its label or source line. Not simulated: no SIMULATION tag here.
import React, {useMemo} from 'react';
import {Easing} from 'remotion';
import {F_MACHINE, ease, easeInOut} from '../lib/theme';
import {Tag} from '../charts/ChartKit';
import {TODAY_TAG} from '../charts/curves';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {buildPerson, drawPerson} from '../abstract/People';
import {cue, lin, snap, useCanvas} from './kit';
import AIF from '../data/aif_dists.json';

const INK = '#F5E6DE', DIM = '#A8895C', STEEL = '#AFB7C2';                  // the Part card ruler's ink and label colours
const SRC = {aif: '#A07AF6', espai: '#1FA6B8', anth: '#DC7F45'};            // forecast sources (validated, dark; Premise.tsx)
const COOL = INKS;   // the film's own seven-ink mind (Geoff 14 Dec: the cool-only recolour broke the film's mind colours)
export const TODAY = 2026 + 11.5 / 12;
const PIN = 2027.5, SI: [number, number] = [2028, 2030], SLIP = 3;           // the premise: 2027; superintelligence 2028-29; slip 3 years
const PIN_TOP = 618, FIG_Y = 596;                                           // pin head; the figures' ground line
const P100 = 150;                                                           // forecast height scale: 100% = 150 px above the ruler
const PH = 150, GROW = 3.6;                                                 // the person's height (px); the mind's final multiple (v2: bigger, Geoff)
const settle = (t: number) => ease(Math.max(0, Math.min(1, t)));
const inOut = (t: number) => easeInOut(Math.max(0, Math.min(1, t)));
const arrive = Easing.bezier(0.34, 1.3, 0.64, 1);                          // the pin: a short overshoot, then rest

// AI Futures Project team: mean of the four published distributions (quarterly pdf from 2026 Q1), cumulative at each bin's end.
// Mass from 2050 on sits in the last bin, so the curve is drawn only to the ruler's end (2042).
const AIF_CDF = (() => {
  const P = Object.values((AIF as unknown as {pdf: Record<string, number[]>}).pdf), n = P[0].length;
  const pts: [number, number][] = [[AIF.bin0, 0]]; let c = 0;
  for (let i = 0; i < n; i++) { c += P.reduce((s, p) => s + p[i], 0) / P.length; pts.push([AIF.bin0 + AIF.step * (i + 1), c]); }
  return pts;
})();
const aifAt = (y: number) => { for (let i = 1; i < AIF_CDF.length; i++) if (AIF_CDF[i][0] >= y) { const [x0, c0] = AIF_CDF[i - 1], [x1, c1] = AIF_CDF[i]; return c0 + (c1 - c0) * (y - x0) / (x1 - x0); } return 1; };
const AIF_HALF = (() => { for (let y = 2026; y < 2042; y += 0.01) if (aifAt(y) >= 0.5) return y; return 2042; })();   // 2030.8
const ESPAI = {p10: 2027, p50: 2042};                                       // AI Impacts ESPAI 2024 (Premise.tsx): HLMI 10% / 50%
const ANTH = 2029.0;                                                        // Anthropic economists: better than even by end of 2028

export type RulerCues = ReturnType<typeof rulerCues>;
export const rulerCues = () => ({
  ruler: cue('L19', 'this') + 0.1, today: cue('L19', 'scenario'),
  pin: cue('L19', '2027'), pinLab: cue('L19', '2027') + 0.3,
  mind: cue('L19', 'AI'), person: cue('L19', 'best'),
  band: cue('L19', 'within'), siLab: cue('L19', 'superintelligence'), grow: cue('L19', 'becomes'),
  anth: cue('L19', 'superintelligence', 1, true) + 0.15,
  a27: cue('L19', 'follows'), aif: cue('L19', 'futures'), aifLab: cue('L19', 'project', 1, true),
  slip: cue('L19', 'slips'), espai: cue('L19', 'most'), later: cue('L19', 'later', 1, true),
});

/** B1. `xp` and `ty` are Premise's x mapping and axis height (equal to the Part card ruler's through B1; they zoom and drop at the
 *  hand-off). `out` fades the B1 layer, `rulerO` the ruler itself (it dissolves into Premise's axis). Drawn inside Premise's push. */
export const RulerSet: React.FC<{T: number; xp: (y: number) => number; ty: number; out: number; rulerO: number}> = ({T, xp, ty, out, rulerO}) => {
  const c = useMemo(rulerCues, []);
  // v2 (Geoff 14 Dec: "it should be moving, and look smarter once it gets bigger"): the mind's own clock runs through its growth, so
  // neurons are born and its clusters regroup as it grows (denser, busier = smarter), then keeps living at 1x; it breathes and bobs.
  const mind = useMemo(() => buildMind(2027, 2200, 0, 40, true), []);
  const person = useMemo(() => buildPerson(3), []);
  const pv = 0.815 * PH * person.hs;                                        // the person's drawn height (People.tsx: head over shoulders)
  // the mind's vertical extent in its own units (3rd-97th percentile of its neurons' rest positions), so "same height" is measured
  const ext = useMemo(() => {
    const ys: number[] = [];
    for (let i = 0; i < mind.n; i++) if (mind.cl[i] >= 0) ys.push(mind.py[i] + mind.anchors[mind.cl[i]][0][1]);
    ys.sort((a, b) => a - b); return [ys[Math.floor(ys.length * 0.03)], ys[Math.floor(ys.length * 0.97)]];
  }, [mind]);
  const extX = useMemo(() => {
    const xs: number[] = [];
    for (let i = 0; i < mind.n; i++) if (mind.cl[i] >= 0) { const A = mind.anchors[mind.cl[i]][0], x = mind.px[i] + A[0], z = mind.pz[i] + A[2]; xs.push(Math.hypot(x, z)); }
    xs.sort((a, b) => a - b); const h = xs[Math.floor(xs.length * 0.97)]; return [-h, h];   // screen half-width under any yaw
  }, [mind]);

  // ---- timings ----
  const draw = settle(lin(T, c.ruler, c.ruler + 1.7));                     // the ruler draws left to right
  const todayA = snap(lin(T, c.today, c.today + 0.3));
  const pinK = T < c.pin ? 0 : arrive(Math.min(1, (T - c.pin) / 0.45)), pinA = snap(lin(T, c.pin, c.pin + 0.15));
  const mindA = settle(lin(T, c.mind, c.mind + 0.7)), perA = settle(lin(T, c.person, c.person + 0.7));
  const bandK = settle(lin(T, c.band, c.band + 1.0));
  const g = inOut(lin(T, c.grow, c.grow + 2.4));                            // the mind grows: equal skill -> far beyond
  // v2 (Geoff): on the slip the pin, band and figures slide right as one; what they leave behind fades to black (no ghost stays)
  const slide = inOut(lin(T, c.slip, c.slip + 2.2)), ghostA = snap(lin(T, c.slip, c.slip + 0.3)), leftA = 1 - inOut(lin(T, c.slip + 0.2, c.slip + 1.8));
  const anthK = settle(lin(T, c.anth, c.anth + 0.8)), aifK = settle(lin(T, c.aif, c.aif + 1.4)), espK = settle(lin(T, c.espai, c.espai + 1.6));
  const evenA = anthK;                                                      // the even-odds line arrives with the first forecast
  // text: full on its cue; the one it replaces recedes (0.45) or leaves
  const on = (t: number, d = 0.3) => snap(lin(T, t, t + d));
  const recede = (t: number, to = 0.45) => 1 - (1 - to) * snap(lin(T, t, t + 0.4));
  const pinLabA = on(c.pinLab) * recede(c.siLab, 0);
  const siLabA = on(c.siLab) * recede(c.aifLab) * recede(c.slip, 0.6);
  const anthSrcA = on(c.anth + 0.3) * recede(c.a27, 0);
  const a27SrcA = on(c.a27) * recede(c.slip, 0.3);
  const aifLabA = on(c.aifLab) * recede(c.espai + 0.5);
  const espLabA = on(c.espai + 0.5);

  // ---- geometry ----
  const xPin = xp(PIN), xs0 = xp(SI[0]), xs1 = xp(SI[1]), dxSlip = (xp(PIN + SLIP) - xPin) * slide;
  const yP = (p: number) => ty - p * P100;
  const mindH = pv * (1 + (GROW - 1) * g);                                  // the mind's drawn height (equal to the person's at g = 0)
  const R = mindH / (ext[1] - ext[0]);                                      // drawMind radius for that drawn height
  // v2: as it grows it steps back and stands BEHIND the person, towering over them (drawn under the person)
  const px = xPin - 60;
  const xHalf = 0.5 * (extX[1] - extX[0]) * R, xMid = 0.5 * (extX[0] + extX[1]) * R;   // keep the whole mind inside the frame (left margin 70 px)
  const mx = Math.max(xPin + 50 + (px + 30 - xPin - 50) * g, 70 + xHalf - xMid), my = FIG_Y - ext[1] * R + 6 * Math.sin(T * 0.8) * (0.4 + 0.6 * g);
  const dimSlip = leftA;                                                    // the figures left behind fade to black

  // ---- canvases: the person (+ ghost), the mind, the ghost mind ----
  const people = useCanvas((ctx) => {
    if (out <= 0) return;
    if (perA > 0) drawPerson(ctx, person, T, px, FIG_Y, PH, {alpha: perA * out * dimSlip});
    if (ghostA > 0 && perA > 0) drawPerson(ctx, person, T, px + dxSlip, FIG_Y, PH, {alpha: ghostA * out});
  }, [T, out, ghostA, dxSlip, dimSlip]);
  const ms = 2 + (T - c.mind) + 26 * g;                                       // the mind's clock: 26 s of its life pass during the growth
  const breathe = 1 + 0.025 * Math.sin(T * 1.3);
  const mindC = useCanvas((ctx) => { if (mindA > 0 && out > 0) drawMind(ctx, mind, ms, mx, my, R * (0.85 + 0.15 * mindA) * breathe, COOL); }, [T, mx, my, R, mindA, out]);
  const ghostC = useCanvas((ctx) => { if (ghostA > 0 && mindA > 0 && out > 0) drawMind(ctx, mind, ms, mx + dxSlip, my, R * breathe, COOL); }, [T, ghostA, dxSlip, mx, my, R, out]);

  // ---- the ruler (HeatFrames Ruler, drawn on) ----
  const X0 = 2026, X1 = 2042, xEnd = xp(X0) + (xp(X1) - xp(X0)) * draw;
  const tickA = (yr: number) => Math.max(0, Math.min(1, (xEnd - xp(yr)) / 40));
  const ruler = <g opacity={rulerO}>
    <g stroke={INK} strokeWidth={1.5}>
      {draw > 0 && <line x1={xp(X0)} x2={xEnd} y1={ty} y2={ty} strokeOpacity={0.6} />}
      {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((yr) => tickA(yr) > 0 &&
        <line key={yr} x1={xp(yr)} x2={xp(yr)} y1={ty - (yr % 5 === 0 ? 14 : 7)} y2={ty + (yr % 5 === 0 ? 14 : 7)} strokeOpacity={0.7 * tickA(yr)} />)}
    </g>
    <g opacity={out} style={{fontFamily: F_MACHINE, fontSize: 26, letterSpacing: '0.02em', paintOrder: 'stroke'}} fill={DIM} stroke="#000" strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round">
      {[2026, 2030, 2035, 2040].map((yr) => <text key={yr} x={xp(yr)} y={ty + 64} textAnchor="middle" opacity={tickA(yr)}>{yr}</text>)}
    </g>
    {todayA > 0 && <g opacity={todayA * out}>
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={ty - 24} y2={ty + 24} stroke={INK} strokeWidth={1.5} />
      <Tag x={xp(TODAY) - 8} y={ty - 30} t={TODAY_TAG} size={19} c={STEEL} mono anchor="end" />
    </g>}
  </g>;

  // the premise marks (pin, band), drawn twice: in place, and as the slip's ghost
  const marks = (dx: number, o: number) => <g opacity={o} transform={`translate(${dx} 0)`}>
    {bandK > 0 && <rect x={xs0} y={PIN_TOP} width={(xs1 - xs0) * bandK} height={ty - PIN_TOP} fill="url(#b1band)" />}
    {bandK > 0 && <line x1={xs0} x2={xs0 + (xs1 - xs0) * bandK} y1={ty} y2={ty} stroke="#fff" strokeWidth={4} />}
    {pinA > 0 && <g transform={`translate(0 ${-90 * (1 - pinK)})`} opacity={pinA}>
      <line x1={xPin} x2={xPin} y1={PIN_TOP} y2={ty} stroke="#fff" strokeWidth={2} />
      <circle cx={xPin} cy={PIN_TOP} r={7} fill="#fff" />
    </g>}
  </g>;

  // the forecasts: cumulative bands on one scale, each crossing the even-odds line at its source's date
  const path = (f: (y: number) => number, a: number, b: number, k: number) => {
    const e = a + (b - a) * k; let d = `M${xp(a)},${yP(f(a))}`;
    for (let y = a; y < e; y += 0.05) d += `L${xp(y)},${yP(f(y))}`;
    return {line: d + `L${xp(e)},${yP(f(e))}`, area: d + `L${xp(e)},${yP(f(e))}L${xp(e)},${ty}L${xp(a)},${ty}Z`, end: e};
  };
  const esp = (y: number) => y <= ESPAI.p10 ? 0.1 * Math.max(0, (y - 2024.9) / (ESPAI.p10 - 2024.9)) : 0.1 + 0.4 * (y - ESPAI.p10) / (ESPAI.p50 - ESPAI.p10);
  const aifP = path(aifAt, 2026, X1, aifK), espP = path(esp, TODAY, X1, espK);
  const fc = (o: number) => o * out;

  return <>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="b1band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={0.16} /></linearGradient>
        <linearGradient id="b1anth" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={SRC.anth} stopOpacity={1} /><stop offset="0.5" stopColor={SRC.anth} stopOpacity={1} /><stop offset="1" stopColor={SRC.anth} stopOpacity={0} /></linearGradient>
      </defs>
      {ruler}
      <g opacity={out}>
        {/* the even-odds line: where each forecast crosses one half */}
        {evenA > 0 && <g opacity={evenA}>
          <line x1={xp(X0)} x2={xp(X1)} y1={yP(0.5)} y2={yP(0.5)} stroke={STEEL} strokeOpacity={0.3} strokeWidth={1} />
          <Tag x={xp(X0) - 10} y={yP(0.5) + 6} t="50%" size={17} c={STEEL} mono anchor="end" />
        </g>}
        {espK > 0 && <g opacity={0.9}>
          <path d={espP.area} fill={SRC.espai} fillOpacity={0.14} /><path d={espP.line} fill="none" stroke={SRC.espai} strokeWidth={2} />
          {[ESPAI.p10, ESPAI.p50].map((y) => y <= espP.end && <circle key={y} cx={xp(y)} cy={yP(esp(y))} r={5} fill={SRC.espai} />)}
        </g>}
        {aifK > 0 && <g opacity={0.9 - 0.25 * espK}>
          <path d={aifP.area} fill={SRC.aif} fillOpacity={0.16} /><path d={aifP.line} fill="none" stroke={SRC.aif} strokeWidth={2} />
          {AIF_HALF <= aifP.end && <circle cx={xp(AIF_HALF)} cy={yP(0.5)} r={5} fill={SRC.aif} />}
        </g>}
        {anthK > 0 && <g opacity={0.95 - 0.3 * aifK}>
          <rect x={xp(ANTH) - 2} y={yP(0.5 + 0.25 * anthK)} width={4} height={(0.5 + 0.25 * anthK) * P100 * anthK} fill="url(#b1anth)" />
          <circle cx={xp(ANTH)} cy={yP(0.5)} r={5} fill={SRC.anth} opacity={anthK} />
        </g>}
        {marks(0, leftA)}
        {ghostA > 0 && marks(dxSlip, ghostA)}
      </g>
    </svg>
    <div style={{position: 'absolute', inset: 0, opacity: mindA * out * dimSlip}}>{mindC}</div>
    <div style={{position: 'absolute', inset: 0, opacity: ghostA * out}}>{ghostC}</div>
    <div style={{position: 'absolute', inset: 0, opacity: out}}>{people}</div>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g opacity={out} stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}>
        {pinLabA > 0 && <g opacity={pinLabA}><Tag x={xPin + 16} y={PIN_TOP + 10} t="automated AI researcher" size={30} /></g>}
        {a27SrcA > 0 && <g opacity={a27SrcA}><Tag x={xPin + 16} y={PIN_TOP + 38} t="AI 2027 · AI Futures Project" size={19} c={STEEL} mono /></g>}
        {siLabA > 0 && <g opacity={siLabA}><Tag x={xs1 + 16} y={PIN_TOP + 10} t="superintelligence" size={30} /></g>}
        {anthSrcA > 0 && <g opacity={anthSrcA}><Tag x={xs1 + 16} y={PIN_TOP + 38} t="better than even odds by end of 2028 · Anthropic economists, Dec 2026" size={19} c={SRC.anth} mono /></g>}
        {aifLabA > 0 && <g opacity={aifLabA}><Tag x={xp(X1)} y={yP(aifAt(X1)) - 14} t="AI Futures forecasters, automated coding · 50% by 2031" size={20} c={SRC.aif} mono anchor="end" /></g>}
        {espLabA > 0 && <g opacity={espLabA}><Tag x={xp(X1)} y={yP(0.5) - 12} t="1,580 AI researchers, human-level AI · 50% by 2042" size={20} c={SRC.espai} mono anchor="end" /></g>}
      </g>
    </svg>
  </>;
};
