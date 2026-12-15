// P7 code shots, part 2 (L145): the physical-work crossover closing the gap, and the CO2
// chart zooming out in time to the century-scale drawdown.
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {easeInOut} from '../lib/theme';
import climate from './data/climate.json';
import {SimTag} from '../lib/SimTag';
import {THINK_LABEL, THINK_X as THINK_SHARED} from '../lib/series';
import labourData from '../data/labour.json';
import {Caption, EMB, F_MACHINE, H, HEAT, Head, Lab, MIST, TODAY, W, WHITE, cue, cueAny, fade, lerp, smooth, twos, u01, useCanvas, useT} from './kit';

// P7-018 SolarLens and P7-019b RingExo: ./Lens.tsx; P7-020 Probes: ./Probes.tsx (14 Dec notes #13, real optics and orbits).

// ======================= P7-021 · L145 "Around 2040, machines pass people in physical work too, and the gap this film has lived in closes."
// Batch 4 (Geoff; dataviz pass): the timeline showed nothing. Now the actual data, one linear axis: physical work per year, people
// (ember, about 6-7 trillion hours, steady) and machines (cool, from almost nothing), 2027-2042, simulation v5 (Pact typical good run
// 4316, ../data/labour.json, 1 Jan values). The curves draw from today; the GAP (red) is the stretch the film has lived in: from late
// 2028, when machines passed people in thinking work, until they pass them in physical work too. It is shaded as the vertical distance
// between the two physical-work lines, so it visibly narrows; on "pass" the machine line crosses the people line (around 2040: the run
// crosses at 2039.8) and on "closes" the gap's band shuts along the ruler beneath (as P5's Gap Ruler) and turns to the dawn's gold.
// Palette (ember #E46C26, cool #3FA7C9 on black) validated with the dataviz validator: all checks pass; both lines labelled directly.
const LB = labourData as {year: number; human_physical_Thr: number; robot_physical_Thr: number}[];
const THINK_X = THINK_SHARED, PHYS_X = (() => { for (let i = 1; i < LB.length; i++) { const a = LB[i - 1], b = LB[i]; const da = a.robot_physical_Thr - a.human_physical_Thr, db = b.robot_physical_Thr - b.human_physical_Thr;
  if (da < 0 && db >= 0) return a.year + -da / (db - da); } return 2040; })();
const lerpY = (key: 'human_physical_Thr' | 'robot_physical_Thr', y: number) => { const i = Math.max(0, Math.min(LB.length - 2, Math.floor(y - LB[0].year))); const a = LB[i], b = LB[i + 1];
  return lerp(a[key], b[key], (y - a.year) / (b.year - a.year)); };
const G = {l: 250, r: 1640, t: 300, b: 720, x0: 2027, x1: 2042, y0: 0, y1: 14};
export const GapCloses: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({around: cueAny('L145', ['Around', 'By'], at + 0.2), pass: cueAny('L145', ['pass'], at + 2.2), physical: cueAny('L145', ['physical'], at + 2.9),
    gap: cueAny('L145', ['gap'], at + 4.7), closes: cueAny('L145', ['closes', 'close'], at + 6.1)}), [at]);
  const xp = (x: number) => G.l + ((x - G.x0) / (G.x1 - G.x0)) * (G.r - G.l), yp = (v: number) => G.b - ((v - G.y0) / (G.y1 - G.y0)) * (G.b - G.t);
  const head = lerp(2027, G.x1, smooth(u01(twos(t), at + 0.1, C.pass + 0.25)));    // the lines draw to the crossover on "pass", then on (C4: on twos)
  const headX = Math.min(head, G.x1);
  const line = (key: 'human_physical_Thr' | 'robot_physical_Thr') => { const pts: string[] = []; for (let y = 2027; y <= headX + 1e-6; y += 0.1) pts.push(`${xp(y).toFixed(1)},${yp(lerpY(key, Math.min(y, headX))).toFixed(1)}`);
    return pts.length > 1 ? 'M' + pts.join(' L') : ''; };
  // the gap: between the lines, from late 2028 to the crossover (as far as drawn)
  const gEnd = Math.min(headX, PHYS_X), close = smooth(u01(t, C.closes - 0.3, C.closes + 0.9));
  const gap = (() => { if (gEnd <= THINK_X) return ''; const top: string[] = [], bot: string[] = [];
    for (let y = THINK_X; y <= gEnd + 1e-6; y += 0.1) { const yy = Math.min(y, gEnd); top.push(`${xp(yy).toFixed(1)},${yp(lerpY('human_physical_Thr', yy)).toFixed(1)}`); bot.unshift(`${xp(yy).toFixed(1)},${yp(lerpY('robot_physical_Thr', yy)).toFixed(1)}`); }
    return `M${top.join(' L')} L${bot.join(' L')} Z`; })();
  const crossed = fade(t, C.pass - 0.1, C.pass + 0.3);
  const RY = 800;                                                                   // the Gap Ruler under the chart
  const bandL = lerp(xp(THINK_X), xp(PHYS_X), close);
  const gold = close;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{background: `linear-gradient(0deg, rgba(232,166,74,${0.32 * gold}) 0%, rgba(240,106,42,${0.14 * gold}) 14%, rgba(0,0,0,0) 34%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[0, 5, 10].map((v) => <g key={v}><line x1={G.l} x2={G.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v ? 0.09 : 0.4} />
        <text x={G.l - 16} y={yp(v) + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">{v}</text></g>)}
      {[2027, 2030, 2035, 2040].map((x) => <text key={x} x={xp(x)} y={G.b + 34} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{x}</text>)}
      {/* sparkle (#117): two heats. People's physical work glows ember under their line, the machines' glows cool under theirs, so the
          crossover reads as one heat overtaking the other (the #16/#17 family); the gap keeps its red */}
      <defs><filter id="gcGlow" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
        <linearGradient id="gcWarm" gradientUnits="userSpaceOnUse" x1={0} y1={yp(8)} x2={0} y2={yp(0)}><stop offset="0" stopColor={EMB.hot} stopOpacity={0.55} /><stop offset="1" stopColor={EMB.hot} stopOpacity={0.04} /></linearGradient>
        <linearGradient id="gcCool" gradientUnits="userSpaceOnUse" x1={0} y1={yp(12)} x2={0} y2={yp(0)}><stop offset="0" stopColor="#3FA7C9" stopOpacity={0.6} /><stop offset="1" stopColor="#3FA7C9" stopOpacity={0.05} /></linearGradient></defs>
      {(() => { const ar = (key: 'human_physical_Thr' | 'robot_physical_Thr') => { const l = line(key); return l ? `${l} L${xp(headX).toFixed(1)},${yp(0)} L${xp(2027)},${yp(0)} Z` : ''; };
        const hw = ar('human_physical_Thr'), mc = ar('robot_physical_Thr');
        return <g opacity={fade(t, at + 0.2, at + 0.9)}><path d={hw} fill="url(#gcWarm)" /><path d={hw} fill="url(#gcWarm)" filter="url(#gcGlow)" opacity={0.7} />
          <path d={mc} fill="url(#gcCool)" /><path d={mc} fill="url(#gcCool)" filter="url(#gcGlow)" opacity={0.8} /></g>; })()}
      <path d={gap} fill="#D03A1F" opacity={0.42 * (1 - close)} />
      <path d={line('human_physical_Thr')} fill="none" stroke={EMB.hot} strokeWidth={4} strokeDasharray="14 9" />
      <path d={line('robot_physical_Thr')} fill="none" stroke="#3FA7C9" strokeWidth={4} strokeDasharray="14 9" />
      {/* the thinking crossover (late 2028) and the physical crossover (the run's, ~2039.8) */}
      <line x1={xp(THINK_X)} x2={xp(THINK_X)} y1={G.t - 10} y2={RY} stroke={WHITE} strokeOpacity={0.35} strokeDasharray="4 6" />
      <g opacity={crossed}><line x1={xp(PHYS_X)} x2={xp(PHYS_X)} y1={G.t - 10} y2={RY} stroke={WHITE} strokeOpacity={0.7} strokeDasharray="4 6" />
        <circle cx={xp(PHYS_X)} cy={yp(lerpY('human_physical_Thr', PHYS_X))} r={10} fill="none" stroke={WHITE} strokeWidth={3} /></g>
      {/* the Gap Ruler: the red band from thinking to physical crossover; on "closes" it shuts from the left into the crossover, turning gold */}
      <line x1={G.l} x2={G.r} y1={RY} y2={RY} stroke={WHITE} strokeOpacity={0.4} />
      <rect x={bandL} y={RY - 6} width={Math.max(0, xp(PHYS_X) - bandL)} height={12} fill="#D03A1F" opacity={fade(t, at + 0.3, at + 0.8) * (1 - gold * 0.9)} />
      <circle cx={xp(PHYS_X)} cy={RY} r={8 + 10 * gold} fill="#E8A64A" opacity={gold} />
    </svg>
    <Head t="Physical work, people and machines" sub="trillion hours a year · simulation, typical run that goes well" o={1} />{/* C2 (14 Dec): there at the cut */}
    <SimTag at={0.3} />
    <Lab x={xp(2030.5)} y={yp(lerpY('human_physical_Thr', 2030.5)) - 48} t="people" size={26} mono c={EMB.hot} o={fade(t, at + 0.4, at + 0.9)} />
    <Lab x={xp(Math.min(headX, 2041.6)) + 12} y={yp(lerpY('robot_physical_Thr', Math.min(headX, 2041.6))) - 12} t="machines" size={26} mono c="#3FA7C9" o={fade(t, at + 0.8, at + 1.3)} />
    <Lab x={xp(2034)} y={yp(3.4)} t="the gap" size={30} c="#F08A6A" center o={fade(t, at + 1.0, at + 1.6) * (1 - close)} />
    <Lab x={xp(THINK_X)} y={RY + 22} t={`thinking work passed · ${THINK_LABEL}`} size={20} mono c={MIST} center o={fade(t, at + 0.5, at + 1.0)} />
    <Lab x={xp(PHYS_X) - 10} y={RY + 22} t="physical · around 2040" size={20} mono c={WHITE} right o={crossed} />
    {/* 14 Dec notes (D14): "machines pass people" repeated the narration: removed */}
    {/* "the gap closes": cut (text audit: narration echo) */}
    <Caption t={`This film's simulation (typical run that goes well, not a forecast): physical work done by people and by machines, trillion hours a year · machines passed people in thinking work in 2028 and pass them in physical work in ${PHYS_X.toFixed(1)}`} top={190} o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} />
  </AbsoluteFill>;
};

// ======================= P7-022 · L145 "The carbon we've started removing can be brought all the way down" · Part Six's CO2 chart (NOAA
// measured, solid; the simulation dashed to its end-2040 plateau). Batch 4 (Geoff): the drop was a vertical arrow; now the time axis
// zooms out (one linear axis, wider) from 2042 to 2300 and the drawdown is drawn on its real time scale: from the 2040 plateau back to
// 350 ppm (the late 1980s) over 100 to 250 years of rock weathering at mining scale (L133), as a range, not a forecast line
// (no simulation beyond 2040).
const PPM = (climate.ppm as [number, number][]).map(([y, v]) => [y + 0.5, v] as [number, number]);
const SIMP = (climate.sim as [number, number][]).map(([q, p]) => [q + 0.25, p] as [number, number]);
const SPK = SIMP.reduce((m, q) => (q[1] > m[1] ? q : m), SIMP[0]), SEND = SIMP[SIMP.length - 1];
const V1988 = PPM.find(([x]) => x === 1988.5)![1];
const P = {l: 230, r: W - 300, t: 300, b: 800};   // QA 12 Dec: t 270 -> 300, the today label clear of the two-line source
// the drawdown from the plateau to 350 in n years (an S-curve: slow start as the industry scales, slow end as the air thins)
const down = (n: number, y: number) => { const u = Math.max(0, Math.min(1, (y - SEND[0]) / n)); return SEND[1] - (SEND[1] - 350) * (u * u * (3 - 2 * u)); };
export const Co2: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({removing: cueAny('L145', ['removing', 'carbon'], at + 1.2), brought: cueAny('L145', ['brought'], at + 2.0), down: cueAny('L145', ['down'], at + 2.9, true)}), [at]);
  const zx = easeInOut(u01(t, C.removing - 0.6, C.brought + 0.1));
  const a = {x0: 1955, x1: lerp(2042, 2300, zx), y0: 280, y1: 470};
  const xp = (x: number) => P.l + ((x - a.x0) / (a.x1 - a.x0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - a.y0) / (a.y1 - a.y0)) * (P.b - P.t);
  const path = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const kd = smooth(u01(twos(t), C.brought - 0.2, C.down + 0.5));       // C4 (14 Dec): the range is drawn on twos; the zoom-out (zx) stays on ones
  const yEnd = SEND[0] + 250 * kd;                                                // the range drawn left to right
  const band = (() => { const up: string[] = [], lo: string[] = [];
    for (let y = SEND[0]; y <= yEnd + 1e-6; y += 2) { const yy = Math.min(y, yEnd); up.push(`${xp(yy).toFixed(1)},${yp(down(250, yy)).toFixed(1)}`); lo.unshift(`${xp(yy).toFixed(1)},${yp(down(100, yy)).toFixed(1)}`); }
    return up.length > 1 ? `M${up.join(' L')} L${lo.join(' L')} Z` : ''; })();
  const ticks = zx < 0.5 ? [1960, 1980, 2000, 2020, 2040] : [2000, 2050, 2100, 2150, 2200, 2250, 2300];
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[280, 350, 400, 450].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v === 280 ? 0.35 : 0.08} />
        <text x={P.l - 18} y={yp(v) + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">{v}</text></g>)}
      {ticks.map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 10} stroke={MIST} />
        <text x={xp(x)} y={P.b + 40} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{x}</text></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeOpacity={0.55} />
      <text x={xp(TODAY)} y={P.t - 24} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor={zx > 0.3 ? 'end' : 'middle'}>Dec 2026 · today</text>
      <path d={path(PPM)} fill="none" stroke={HEAT.hot} strokeWidth={4} />
      <path d={path(SIMP)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />
      <line x1={P.l} x2={P.r} y1={yp(350)} y2={yp(350)} stroke={WHITE} strokeWidth={1.6} />
      <circle cx={xp(1988.5)} cy={yp(V1988)} r={8} fill={WHITE} />
      {/* the drawdown: a range (100 to 250 years), dotted edges, no simulation. sparkle (#118): the range is made of the rock that
          does the work (rock weathering): the crushed-stone photograph of Part Six, warmed by the old ember tint */}
      <defs><pattern id="co2Stone" patternUnits="userSpaceOnUse" width={300} height={300}><image href={staticFile('p6/stone_rock.jpg')} width={300} height={300} /></pattern>
        <clipPath id="co2Band"><path d={band} /></clipPath></defs>
      {band && <g clipPath="url(#co2Band)"><rect x={P.l} y={P.t} width={P.r - P.l} height={P.b - P.t} fill="url(#co2Stone)" opacity={0.55} style={{filter: 'grayscale(0.6) brightness(0.8)'}} /></g>}
      <path d={band} fill={HEAT.hot} opacity={0.2} />
      {kd > 0 && <path d={path(Array.from({length: Math.floor((yEnd - SEND[0]) / 2) + 1}, (_, i) => [SEND[0] + i * 2, down(100, SEND[0] + i * 2)] as [number, number]))} fill="none" stroke={HEAT.hot} strokeWidth={2} strokeDasharray="3 7" />}
      {kd > 0 && <path d={path(Array.from({length: Math.floor((yEnd - SEND[0]) / 2) + 1}, (_, i) => [SEND[0] + i * 2, down(250, SEND[0] + i * 2)] as [number, number]))} fill="none" stroke={HEAT.hot} strokeWidth={2} strokeDasharray="3 7" />}
    </svg>
    <Head t="Carbon dioxide in the air" sub="parts per million · Mauna Loa, Hawaii" />
    <Lab x={xp(1975)} y={yp(330) + 6} t="measured" size={22} mono c={MIST} o={1 - fade(t, C.removing - 0.6, C.removing)} />
    <Lab x={xp(2029)} y={yp(426) - 40} t={`simulation: peak about ${Math.round(SPK[1] / 5) * 5} ppm in ${Math.floor(SPK[0] + 1e-6)}`} size={20} mono c={MIST} right={zx > 0.5} o={1 - fade(t, C.removing - 0.6, C.removing)} />
    <Lab x={xp(1988.5) + 16} y={yp(350) + 16} t="350 · 1988" size={30} />
    <Lab x={xp(2140) + 10} y={yp(420)} t="back to 350: 100 to 250 years" size={30} o={fade(t, C.brought, C.down)} />
    <Lab x={xp(2140) + 10} y={yp(420) + 44} t="rock weathering at the scale of all mining today" size={20} mono c={MIST} o={fade(t, C.brought + 0.2, C.brought + 0.8)} />   {/* QA 12 Dec: was in only ~0.3 s before the cut */}
    <Lab x={P.l + 14} y={yp(280) - 40} t="280 · pre-industrial" size={20} mono c={MIST} />
    <Lab x={xp(SEND[0] + 22)} y={yp(down(175, SEND[0] + 45)) - 12} t="illustrative range" size={20} mono c={WHITE} o={fade(t, C.brought + 0.2, C.brought + 0.6)} />
    <SimTag at={0.3} />
    <Caption t="NOAA GML Mauna Loa annual means, 1959–2025 · dashed: this film's simulation to the end of 2040 (typical run that goes well, not a forecast) · beyond 2040: the range Part Six gives (100 to 250 years to 350 ppm), illustrative, not simulated" top={190} />
  </AbsoluteFill>;
};
