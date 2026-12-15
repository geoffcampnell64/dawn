// B1 v8 (Geoff 15 Dec): the simulation against the AI Futures Project's newest forecast (docs/v8/ai2027_chart.md, sketch
// docs/v8/ai2027_chart_sketch.png). Replaces the v15 ruler (mind beside a person, the Dec 2025 automated-coding curve, the AI
// Impacts survey and the Anthropic economists bar: none of them was what L19 says, and the AI Futures curve put its milestone
// four years after the pin). One linear time axis, 2026.5-2030.5, that zooms out to 2040 on "years to 2040" and becomes the
// run chart's axis (Premise passes its x mapping and axis height, as before). One label at full strength at a time; the one
// before recedes to 45 %.
//   "This film is a scenario."            the axis draws on with its yearly ticks (26 px mono years), the y axis "thinking work,
//                                         cubes a year" (linear, 0-8), the people line (warm, solid: measured, ~2 cubes, L5) to
//                                         the "today · Dec 2026" tick; "people" labelled at its start.
//   "in 2027 an AI can do the work of the best researchers"
//                                         a white pin drops on "2027"; "AI as good as the best researchers · 2027" on "best".
//   "within a year or two it becomes a superintelligence"
//                                         from today a pen draws both simulated lines dashed (people warm, machines cool) on
//                                         "within", with the SIMULATION tag; machines cross people (open ring; "machines do more
//                                         thinking work than all people · 2028" on "two") and leave the top (arrow; "about 40 cubes
//                                         a year by 2029, off this scale" on "becomes"); the dashed superintelligence tick drops
//                                         at 2028.68 and "superintelligence · late 2028" lands on its word.
//   "That timing follows AI 2027, a scenario from the AI Futures Project whose forecasts have mostly held so far"
//                                         EXPERT FORECAST strip above the plot (purple, the EXPERT FORECAST tag on "follows"):
//                                         "AI Futures Project forecasters, Nov 2026"; row 1, a band over 2027 on the second "2027"
//                                         ("all six: likely in 2027", directly above the pin); row 2, the five TED-AI medians drop
//                                         in one by one from "Futures" (snap), labelled on "whose"; faint guides draw down to the
//                                         simulation's crossover and superintelligence on "forecasts". "have mostly held": hold.
//   "and if it slips, most of what follows still happens later."
//                                         a faint copy of the machine line, the crossover and the superintelligence tick slides
//                                         two years right and fades; the forecast strip stays put.
//   "I built a simulation ..."            hand-off: the B1 layer fades; the axis stays and becomes the run chart's time axis.
// Data: motion/src/data/labour.json (= data/wargame_labour_by_year.csv, v5 typical good run 4316; machines interpolated
// log-linear, people linear, as sectionC/Fleet), superintelligence 2028.68 (V5_RESULTS); forecasts motion/src/data/aif_q35_2026.json
// (Q3.5 Timelines Update, 10 Nov 2026; every figure with its source; the Datawrapper table's per-author SAR dates and
// percentiles could not be opened, so row 1 shows only what the post's text states). Source line: credits.ts SRC_B1 (Premise).
import React, {useMemo} from 'react';
import {C, easeInOut} from '../lib/theme';
import {Tag} from '../charts/ChartKit';
import {TODAY_TAG} from '../charts/curves';
import {cue, lin, snap, settle} from './kit';
import labour from '../data/labour.json';
import Q35 from '../data/aif_q35_2026.json';

const INK = '#F5E6DE', DIM = '#A8895C', STEEL = '#AFB7C2';                  // the ruler's ink and label colours (type/HeatFrames)
const AIF = '#A07AF6';                                                      // forecast source (validated, dark; Premise.tsx)
const WARM = C.human_warm, COOL = C.machine_cool;                          // human work warm, machine work cool (tokens)
export const TODAY = 2026 + 11.5 / 12;
const XL = 2026.5, XR = 2030.5;                                             // the B1 window (Premise zooms it out to 2040)
const PIN = 2027.5, SLIP = 2;                                               // the premise: "in 2027"; the slip: two years
const UNIT = 53.75, VMAX = 8, VTOP = 8.4;                                   // cubes a year: 8 = 430 px above the axis
const TITLE_Y = 150, ROW1_Y = 196, ROW2_Y = 272;                            // the EXPERT FORECAST strip, above the plot
const SIM_DASH = '14 9';
const inOut = (t: number) => easeInOut(Math.max(0, Math.min(1, t)));

// ---- the simulation's thinking work (cubes a year), typical good run ----
type Row = {year: number; human_thinking_Thr: number; machine_thinking_Thr: number};
const ROWS = labour as Row[];
const at = (y: number) => ROWS.find((r) => r.year === y)!;
const seg = (x: number) => { const a = Math.max(2027, Math.min(2044, Math.floor(x))); return [a, x - a] as const; };
const people = (x: number) => { const [a, u] = seg(x), p = at(a).human_thinking_Thr, q = at(a + 1).human_thinking_Thr; return p + (q - p) * u; };
const machines = (x: number) => { const [a, u] = seg(x), p = at(a).machine_thinking_Thr, q = at(a + 1).machine_thinking_Thr; return p * Math.pow(q / p, u); };
const firstX = (f: (x: number) => boolean, a: number, b: number) => { for (let x = a; x < b; x += 0.0005) if (f(x)) return x; return b; };
const CROSS = firstX((x) => machines(x) >= people(x), 2027.5, 2029.5);            // 2028.21 (lib/series THINK_X 2028.2)
const EXIT = firstX((x) => machines(x) >= VTOP, 2028, 2029.5);                     // 2028.58: the machine line leaves the plot
const SI = Q35.simulation.superintelligence;                                      // 2028.68
const TED = Q35.ted_ai.medians.map((m) => m.t);                                   // Sep 2027 · Apr 2028 x2 · Sep 2028 x2

export type RulerCues = ReturnType<typeof rulerCues>;
export const rulerCues = () => ({
  ruler: cue('L19', 'this') + 0.1, today: cue('L19', 'scenario'),
  pin: cue('L19', '2027'), pinLab: cue('L19', 'best'),
  pen: cue('L19', 'within'), crossLab: cue('L19', 'two'), machLab: cue('L19', 'becomes'), si: cue('L19', 'superintelligence'),
  strip: cue('L19', 'follows'), row1: cue('L19', '2027', 2), dots: cue('L19', 'futures'), row2Lab: cue('L19', 'whose'),
  guides: cue('L19', 'forecasts'), slip: cue('L19', 'slips'), later: cue('L19', 'later', 1, true),
});

/** B1. `xp` and `ty` are Premise's x mapping and axis height (they zoom and drop at the hand-off). `out` fades the B1 layer,
 *  `rulerO` the axis itself (it dissolves into the axis Premise draws). Drawn inside Premise's push. */
export const RulerSet: React.FC<{T: number; xp: (y: number) => number; ty: number; out: number; rulerO: number}> = ({T, xp, ty, out, rulerO}) => {
  const c = useMemo(rulerCues, []);
  const yC = (v: number) => ty - v * UNIT;

  // ---- timings ----
  const draw = settle(lin(T, c.ruler, c.ruler + 1.7));                     // the axis draws left to right
  const gridA = settle(lin(T, c.ruler + 0.4, c.ruler + 1.4));
  const todayA = snap(lin(T, c.today, c.today + 0.3));
  const pinK = snap(lin(T, c.pin, c.pin + 0.4)), pinA = snap(lin(T, c.pin, c.pin + 0.15));
  const pen = TODAY + (XR - TODAY) * settle(lin(T, c.pen, c.pen + 2.6));   // the simulated lines draw from today
  const passed = (x: number) => pen >= x;
  const siK = snap(lin(T, c.si, c.si + 0.35));                              // the superintelligence tick drops on its word
  const ghostA = 0.5 * snap(lin(T, c.slip, c.slip + 0.3)) * (1 - inOut(lin(T, c.slip + 1.6, c.later + 0.2)));
  const slide = inOut(lin(T, c.slip, c.slip + 2.2));
  const dotA = TED.map((_, i) => snap(lin(T, c.dots + 0.2 * i, c.dots + 0.2 * i + 0.25)));
  const guideK = settle(lin(T, c.guides, c.guides + 0.8));
  // text: full on its cue; the one before recedes (0.45)
  const on = (t: number, d = 0.3) => snap(lin(T, t, t + d));
  const recede = (t: number, to = 0.45) => 1 - (1 - to) * snap(lin(T, t, t + 0.4));
  const pinLabA = on(c.pinLab) * recede(c.pen);
  const crossLabA = on(Math.max(c.crossLab, c.pen + 0.6)) * recede(c.machLab);
  const machLabA = on(c.machLab) * recede(c.si);
  const siLabA = on(c.si) * recede(c.strip);
  const titleA = on(c.strip) * recede(c.row1, 0.7);
  const row1A = on(c.row1, 0.25), row1LabA = row1A * recede(c.row2Lab);
  const row2LabA = on(c.row2Lab);

  // ---- geometry ----
  const xL = xp(XL), xR = xp(XR), pxYr = xp(2028) - xp(2027);
  const path = (f: (x: number) => number, a: number, b: number, n = 120) => {
    if (b <= a) return '';
    let d = ''; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yC(f(x)).toFixed(1)}`; }
    return d;
  };
  const xEndYr = XL + (XR - XL) * draw;                                    // where the axis draw has reached (years)
  const peopleSolid = path(people, XL, Math.min(TODAY, xEndYr), 20);
  const peopleSim = path(people, TODAY, pen, 60);
  const machSim = (to: number) => path(machines, TODAY, Math.min(to, EXIT), 160);
  const xC = xp(CROSS), yX = yC(people(CROSS)), xSI = xp(SI), siTop = yC(6.6), xE = xp(EXIT), yTop = yC(VTOP);
  const dx = SLIP * pxYr * slide;

  // ---- the axis (drawn on; its ticks and years follow the zoom) ----
  const yrs: number[] = []; for (let y = 2026; y <= 2042; y++) if (xp(y) >= xL - 1 && xp(y) <= xR + 1) yrs.push(y);
  const tickA = (yr: number) => Math.max(0, Math.min(1, (xL + (xR - xL) * draw - xp(yr)) / 40));
  const qA = Math.max(0, Math.min(1, (pxYr - 160) / 120));                 // quarter ticks fade as the axis zooms out
  const axis = <g opacity={rulerO}>
    <g stroke={INK} strokeWidth={1.5}>
      {draw > 0 && <line x1={xL} x2={xL + (xR - xL) * draw} y1={ty} y2={ty} strokeOpacity={0.6} />}
      {yrs.map((yr) => tickA(yr) > 0 && <g key={yr}>
        <line x1={xp(yr)} x2={xp(yr)} y1={ty - 12} y2={ty + 12} strokeOpacity={0.7 * tickA(yr)} />
        {qA > 0 && [0.25, 0.5, 0.75].map((q) => xp(yr + q) <= xR && <line key={q} x1={xp(yr + q)} x2={xp(yr + q)} y1={ty - 5} y2={ty + 5} strokeOpacity={0.5 * qA * tickA(yr + q)} />)}
      </g>)}
    </g>
    <g opacity={out} style={{paintOrder: 'stroke'}} stroke="#000" strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round">
      {yrs.map((yr) => <g key={yr} opacity={tickA(yr)}><Tag x={xp(yr)} y={ty + 52} t={String(yr)} size={26} c={DIM} mono anchor="middle" /></g>)}
    </g>
    {todayA > 0 && <g opacity={todayA * out}>
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={ty - 30} y2={ty + 24} stroke={INK} strokeWidth={1.5} />
    </g>}
  </g>;

  // the simulated marks (machine line, crossover, superintelligence tick): drawn in place, and as the slip's ghost
  const sim = (o: number, ghost: boolean) => <g opacity={o}>
    {passed(TODAY + 0.01) && <>
      {!ghost && <path d={machSim(pen)} fill="none" stroke="#000" strokeWidth={9} strokeOpacity={0.85} />}
      <path d={machSim(pen)} fill="none" stroke={COOL} strokeWidth={4} strokeDasharray={SIM_DASH} />
    </>}
    {passed(EXIT) && <path d={`M${xE - 9},${yTop + 4} L${xE},${yTop - 12} L${xE + 9},${yTop + 4} Z`} fill={COOL} />}
    {passed(CROSS) && <circle cx={xC} cy={yX} r={8} fill="#000" stroke={INK} strokeWidth={2.5} />}
    {siK > 0 && <g stroke={INK} strokeWidth={2} strokeDasharray="6 6" strokeOpacity={0.85}>   {/* breaks under the crossover label */}
      <line x1={xSI} x2={xSI} y1={siTop} y2={Math.min(siTop + (ty - siTop) * siK, ghost ? ty : yX + 18)} />
      {siTop + (ty - siTop) * siK > yX + 96 && !ghost && <line x1={xSI} x2={xSI} y1={yX + 96} y2={siTop + (ty - siTop) * siK} />}
    </g>}
  </g>;

  const KT: React.FC<{o: number; x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'end' | 'middle'; mono?: boolean}> = ({o, ...p}) =>
    o > 0.005 ? <g stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}>
      <g opacity={Math.min(1, 3 * o)}><Tag {...p} c="#000" /></g><g opacity={o}><Tag {...p} /></g></g> : null;   // a receded label keeps its full keyline
  const ted = TED.map((t, i) => ({x: xp(t), y: ROW2_Y - 20 * TED.slice(0, i).filter((u) => u === t).length}));   // a repeated date stacks up

  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <defs><clipPath id="b1plot"><rect x={xL} y={0} width={xR - xL + 90} height={1080} /></clipPath></defs>
    {/* the y axis: thinking work, cubes a year (linear) */}
    <g opacity={gridA * out}>
      {[2, 4, 6, 8].map((v) => <g key={v}>
        <line x1={xL} x2={xR} y1={yC(v)} y2={yC(v)} stroke={STEEL} strokeOpacity={0.13} />
        <Tag x={xL - 14} y={yC(v) + 7} t={String(v)} size={20} c={STEEL} mono anchor="end" />
      </g>)}
      <Tag x={xL} y={yC(VMAX) - 30} t="thinking work, cubes a year (1 cube = 1 trillion hours)" size={20} c={STEEL} mono />
    </g>
    {axis}
    <g opacity={out}>
      {/* the forecasts' guides down to the simulation's dates (under everything else) */}
      {guideK > 0 && <g stroke={AIF} strokeWidth={1.5} strokeDasharray="2 6" strokeOpacity={0.55}>
        <line x1={xC} x2={xC} y1={ROW2_Y + 16} y2={ROW2_Y + 16 + (yX - 14 - ROW2_Y - 16) * guideK} />
        <line x1={xSI} x2={xSI} y1={ROW2_Y + 16} y2={ROW2_Y + 16 + (siTop - 4 - ROW2_Y - 16) * guideK} />
      </g>}
      {/* people: measured to today (solid), simulated after (dashed) */}
      {peopleSolid && <><path d={peopleSolid} fill="none" stroke="#000" strokeWidth={9} strokeOpacity={0.85} /><path d={peopleSolid} fill="none" stroke={WARM} strokeWidth={4} /></>}
      {peopleSim && <><path d={peopleSim} fill="none" stroke="#000" strokeWidth={9} strokeOpacity={0.85} /><path d={peopleSim} fill="none" stroke={WARM} strokeWidth={4} strokeDasharray={SIM_DASH} /></>}
      {ghostA > 0 && <g clipPath="url(#b1plot)"><g transform={`translate(${dx} 0)`}>{sim(ghostA, true)}</g></g>}
      {sim(1, false)}
      {/* the premise pin */}
      {pinA > 0 && <g transform={`translate(0 ${-70 * (1 - pinK)})`} opacity={pinA}>
        <line x1={xp(PIN)} x2={xp(PIN)} y1={yC(5)} y2={ty} stroke="#fff" strokeWidth={2} />
        <circle cx={xp(PIN)} cy={yC(5)} r={7} fill="#fff" />
      </g>}
      {/* the EXPERT FORECAST strip: AI Futures Project forecasters, Nov 2026 */}
      {row1A > 0 && <g opacity={row1A}>
        <rect x={xp(2027)} y={ROW1_Y - 12} width={(xp(2028) - xp(2027)) * row1A} height={24} fill={AIF} fillOpacity={0.2} stroke={AIF} strokeWidth={2} />
      </g>}
      {dotA[0] > 0 && <line x1={ted[0].x} x2={Math.max(...ted.map((d, i) => ted[0].x + (d.x - ted[0].x) * dotA[i]))} y1={ROW2_Y} y2={ROW2_Y} stroke={AIF} strokeWidth={2} strokeOpacity={0.8} />}
      {ted.map((d, i) => dotA[i] > 0 && <circle key={i} cx={d.x} cy={d.y - 40 * (1 - dotA[i])} r={8} fill={AIF} stroke="#000" strokeWidth={2} opacity={dotA[i]} />)}
    </g>
    {/* labels, on a black keyline */}
    <g opacity={out}>
      <KT o={todayA} x={xp(TODAY) - 10} y={ty - 38} t={TODAY_TAG} size={20} c={STEEL} mono anchor="end" />
      <KT o={pinLabA} x={xp(PIN) - 14} y={yC(5) - 9} t="AI as good as the" size={30} anchor="end" />
      <KT o={pinLabA} x={xp(PIN) - 14} y={yC(5) + 25} t="best researchers · 2027" size={30} anchor="end" />
      <KT o={gridA} x={xL + 8} y={yC(people(XL)) - 18} t="people" size={30} c={WARM} />
      <KT o={crossLabA} x={xC + 18} y={yX + 48} t="machines do more thinking work" size={30} />
      <KT o={crossLabA} x={xC + 18} y={yX + 82} t="than all people · 2028" size={30} />
      <KT o={on(c.machLab)} x={xE + 20} y={yC(7.55)} t="machines" size={30} c={COOL} />
      <KT o={machLabA} x={xE + 20} y={yC(7.55) + 32} t="about 40 cubes a year by 2029, off this scale" size={22} c={COOL} mono />
      <KT o={siLabA} x={xSI + 14} y={siTop + 26} t="superintelligence · late 2028" size={30} />
      <KT o={titleA} x={xL} y={TITLE_Y} t="AI Futures Project forecasters, Nov 2026" size={34} c={AIF} />
      <KT o={row1LabA} x={xp(2028) + 16} y={ROW1_Y + 8} t="AI as good as the best researchers · all six: likely in 2027" size={24} c={AIF} mono />
      <KT o={row2LabA} x={ted[TED.length - 1].x + 20} y={ROW2_Y + 8} t="AI that can do all white-collar work" size={24} c={AIF} mono />
      <KT o={row2LabA * 0.85} x={ted[TED.length - 1].x + 20} y={ROW2_Y + 38} t="Sep 2027 – Sep 2028 · one dot = one forecaster’s median" size={20} c={AIF} mono />
    </g>
  </svg>;
};
