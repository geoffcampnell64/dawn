// #7 (P6-024, L133): the curve over Mauna Loa. Test frame at "Bringing it back to three hundred and fifty, where it was in the late 1980s".
// The observatory's own north webcam (NOAA GML, 10 Dec 2026, public domain): the intake tower, the buildings, Maunakea behind.
// The chart is laid on the view with linear axes: 350 ppm sits on the horizon (the cloud-sea line), so everything before 1988 is below
// the horizon and everything since is sky. Measured monthly means solid (with their seasonal wiggle), the film's simulation dashed from
// the Dec 2026 "today" marker to the 2039 peak and the start of the fall. Heat colour = the planet's CO2, as in Part Six's other charts.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import co2 from './data/co2_mlo.json';
import climate from '../../src/p6/data/climate.json';
import {Head, Lab, Source, HEAT, WHITE} from './kit';

const M = (co2 as number[][]).map(([x, v]) => [x, v] as [number, number]);
const D = (co2 as number[][]).map(([x, , d]) => [x, d] as [number, number]);   // seasonally adjusted
const SIM = (climate.sim as number[][]).map(([q, , , p]) => [q + 0.25, p] as [number, number]);
const X0 = 1958, X1 = 2042, L = 120, R = 1790, HZ = 590, PX = 4.2;           // 350 ppm on the horizon line; 4.2 px per ppm
const xp = (x: number) => L + (x - X0) / (X1 - X0) * (R - L);
const yp = (v: number) => HZ - (v - 350) * PX;
const path = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
const TODAY = 2026 + 11 / 12;
const PK = SIM.reduce((a, b) => (b[1] > a[1] ? b : a));
const v1988 = M.filter(([x]) => x >= 1988 && x < 1989).reduce((s, [, v]) => s + v, 0) / 12;

export const MaunaLoa: React.FC = () => {
  const sim: [number, number][] = [[TODAY, 428.4], ...SIM];
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile('mlo_raw.jpg')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, transform: 'scale(1.03)', transformOrigin: '40% 55%',
      filter: 'saturate(0.45) brightness(0.5) contrast(1.18)'}} />
    {/* graduated sky: deep at the top so the line carries the light; ground crushed a little */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,7,12,0.82) 0%, rgba(4,7,12,0.45) 35%, rgba(4,7,12,0.05) 54%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
      {/* the horizon = 350 ppm, across the whole view */}
      <line x1={L} x2={R} y1={HZ} y2={HZ} stroke={WHITE} strokeWidth={1.6} strokeOpacity={0.9} />
      {[1960, 1980, 2000, 2020, 2040].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={HZ} y2={HZ + 10} stroke={WHITE} strokeOpacity={0.7} />
        <text x={xp(x)} y={HZ + 36} fill="#E6DDD0" fontSize={20} textAnchor="middle" fontFamily='"IBM Plex Mono", monospace' style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={4} strokeOpacity={0.6}>{x}</text></g>)}
      {/* y ticks at the right edge (linear) */}
      {[400, 450].map((v) => <g key={v}><line x1={R + 6} x2={R + 22} y1={yp(v)} y2={yp(v)} stroke={WHITE} strokeOpacity={0.7} />
        <text x={R + 30} y={yp(v) + 7} fill="#E6DDD0" fontSize={20} fontFamily='"IBM Plex Mono", monospace'>{v}</text></g>)}
      <text x={R + 30} y={HZ + 7} fill="#E6DDD0" fontSize={20} fontFamily='"IBM Plex Mono", monospace'>350</text>
      {/* today marker */}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={yp(474)} y2={HZ} stroke={WHITE} strokeWidth={1} strokeOpacity={0.55} />
      {/* glow under the lines (heat-field style), then the lines */}
      <path d={path(D)} fill="none" stroke={HEAT.hot} strokeWidth={12} strokeOpacity={0.3} filter="url(#glow)" />
      <path d={path(D)} fill="none" stroke="#000" strokeWidth={8} strokeOpacity={0.35} />
      <path d={path(M)} fill="none" stroke={HEAT.hot} strokeWidth={1.2} strokeOpacity={0.55} />
      <path d={path(D)} fill="none" stroke={HEAT.hot} strokeWidth={4} />
      <path d={path(sim)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />
      <circle cx={xp(PK[0])} cy={yp(PK[1])} r={7} fill={WHITE} />
      <circle cx={xp(1988.5)} cy={yp(v1988)} r={8} fill={WHITE} />
    </svg>
    <Head t="Carbon dioxide over Mauna Loa" sub="parts per million · measured here since 1958" />
    <Lab x={xp(TODAY)} y={yp(474) - 34} t="Dec 2026 · today" size={20} mono c="#E6DDD0" center />
    <Lab x={xp(PK[0]) + 4} y={yp(PK[1]) - 84} t="450" size={56} right />
    <Lab x={xp(PK[0]) + 4} y={yp(PK[1]) + 20} t="peak 2039" size={20} mono c="#E6DDD0" right />
    <Lab x={xp(PK[0]) + 4} y={yp(PK[1]) + 46} t="simulation" size={20} mono c="#E6DDD0" right />
    <Lab x={xp(1988.5) - 14} y={HZ - 64} t="350 · late 1980s" size={34} right />
    <Lab x={xp(1966)} y={yp(321) - 44} t="measured" size={22} mono c="#E6DDD0" />
    <Source t="Photo: NOAA GML Mauna Loa Observatory north webcam, 10 Dec 2026, public domain · CO2: NOAA GML Mauna Loa monthly means, Mar 1958–Oct 2026 (hairline) and seasonally adjusted (bold) · dashed: this film's simulation (wargame v5, Pact run 4316), peak 448.5 ppm in 2039" />
  </AbsoluteFill>;
};
