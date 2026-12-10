// #3b (P1 C7-C9, L31): the counting line. Test frame at "In the simulation the fleet reaches about thirty million by 2035."
// One isometric hairline production line. Robots step off its end and walk into the fleet; a return path carries some of them back to
// work on the line, so the line runs faster as the fleet grows: the spacing of the units on the exit path is 1 / (robots made that year),
// read from the film's simulation (v5 run 4316, motion/src/data/labour.json), so the crowding near the line's end is the acceleration.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import labour from '../../src/data/labour.json';
import {COOL, COOL_GLOW, Head, Lab, Source, STEEL, STEEL_D, WHITE} from './kit';

const F = (labour as {year: number; robot_fleet_millions: number}[]).map((r) => [r.year, r.robot_fleet_millions] as [number, number]);
const fleet = (y0: number) => { const y = Math.max(2027, Math.min(2044.99, y0)); const a = F.find((r) => r[0] === Math.floor(y))!, b = F.find((r) => r[0] === Math.floor(y) + 1)!; return a[1] + (b[1] - a[1]) * (y - Math.floor(y)); };
// isometric projection: x along the line, y across it, z up
const ISO = (x: number, y: number, z = 0): [number, number] => [230 + (x - y) * 0.65, 380 + (x + y) * 0.375 - z * 0.8];
const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
// a robot pictogram standing at iso (x, y): head, body, legs; cool ink
const Bot: React.FC<{x: number; y: number; o?: number; s?: number}> = ({x, y, o = 1, s = 1}) => {
  const [px, py] = ISO(x, y);
  return <g opacity={o} transform={`translate(${px},${py}) scale(${s})`}>
    <line x1={-3} y1={0} x2={-3} y2={-12} stroke={COOL} strokeWidth={2.4} /><line x1={3} y1={0} x2={3} y2={-12} stroke={COOL} strokeWidth={2.4} />
    <rect x={-5.5} y={-27} width={11} height={16} rx={2} fill={COOL} /><circle cx={0} cy={-32} r={4.2} fill={COOL_GLOW} />
  </g>;
};

export const CountLine: React.FC = () => {
  // the line: 0..620 along x, 0..60 across y; stations every 110
  const L0 = 0, L1 = 620, Y0 = 0, Y1 = 60;
  const belt = [ISO(L0, Y0, 22), ISO(L1, Y0, 22), ISO(L1, Y1, 22), ISO(L0, Y1, 22)];
  const stations = [70, 180, 290, 400, 510];
  // exit path: from the line's end, units walk on along x then turn toward the fleet; spacing from the simulated annual output
  const exitN = 26, walk: [number, number][] = [];
  for (let i = 0; i < exitN; i++) {
    const yr = 2035 - i * 0.33;                                   // the unit that left i steps ago left at this time
    const made = Math.max(0.3, fleet(yr + 1) - fleet(yr));        // robots made in the year around then (millions)
    const prev = walk.length ? walk[walk.length - 1][0] : L1 + 30;
    walk.push([prev + Math.min(70, 9 + 52 / Math.sqrt(made)), 30]);
  }
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 60%, #0d1219 0%, #000 72%)'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {/* floor grid, hairline */}
      {Array.from({length: 15}, (_, i) => i * 80 - 160).map((v) => <g key={v} stroke="#FFFFFF" strokeOpacity={0.05}>
        <polyline points={pts([ISO(v, -300), ISO(v, 500)])} /><polyline points={pts([ISO(-160, v - 140), ISO(1500, v - 140)])} /></g>)}
      {/* the line: belt top, legs, stations */}
      <polygon points={pts(belt)} fill="#0f151d" stroke={STEEL} strokeWidth={1.3} />
      {[L0, L1].map((x) => [Y0, Y1].map((y) => <line key={`${x}${y}`} x1={ISO(x, y, 22)[0]} y1={ISO(x, y, 22)[1]} x2={ISO(x, y)[0]} y2={ISO(x, y)[1]} stroke={STEEL_D} strokeWidth={1} />))}
      {stations.map((x) => <g key={x}>
        <polygon points={pts([ISO(x - 26, -30, 22), ISO(x + 26, -30, 22), ISO(x + 26, -30, 96), ISO(x - 26, -30, 96)])} fill="none" stroke={STEEL} strokeWidth={1} strokeOpacity={0.8} />
        <polyline points={pts([ISO(x - 26, -30, 96), ISO(x - 26, Y1 + 10, 96), ISO(x + 26, Y1 + 10, 96), ISO(x + 26, -30, 96)])} fill="none" stroke={STEEL} strokeWidth={1} strokeOpacity={0.45} />
      </g>)}
      {/* units in build on the belt (outline = not finished) */}
      {stations.map((x, i) => { const [px, py] = ISO(x, 30, 22); return <g key={'u' + i} transform={`translate(${px},${py})`} opacity={0.35 + i * 0.13}>
        <rect x={-5.5} y={-27} width={11} height={16} rx={2} fill="none" stroke={COOL_GLOW} strokeWidth={1.2} /><circle cx={0} cy={-32} r={4.2} fill="none" stroke={COOL_GLOW} strokeWidth={1.2} /></g>; })}
      {/* robots working the line: the ones the fleet sent back */}
      {stations.map((x) => <Bot key={'w' + x} x={x} y={-62} />)}
      {/* the exit path: finished units, crowding toward the line's end as output grows */}
      {walk.map(([x, y], i) => <Bot key={'e' + i} x={x} y={y} o={1 - i * 0.03} />)}
      {/* return path: from the fleet back along the far side to the stations */}
      <path d={`M${ISO(1500, -30)[0]},${ISO(1500, -30)[1]} L${ISO(560, -100)[0]},${ISO(560, -100)[1]}`} fill="none" stroke={COOL_GLOW} strokeWidth={1.4} strokeDasharray="3 7" strokeOpacity={0.8} />
      <path d={`M${ISO(575, -100)[0] + 10},${ISO(575, -100)[1] - 7} L${ISO(560, -100)[0]},${ISO(560, -100)[1]} L${ISO(575, -100)[0] + 1},${ISO(575, -100)[1] + 12}`} fill="none" stroke={COOL_GLOW} strokeWidth={1.4} />
    </svg>
    <Head t="Robots building robots" sub="the number made each year grows with the fleet itself" />
    <Lab x={ISO(900, -110)[0]} y={ISO(900, -110)[1] - 46} t="robots from the fleet work the line" size={22} mono c="#C8D3DC" />
    <Lab x={ISO(L1 + 60, 30)[0] - 250} y={ISO(L1 + 60, 30)[1] + 40} t="each one: a robot made" size={22} mono c="#C8D3DC" />
    <Lab x={ISO(L1 + 60, 30)[0] - 250} y={ISO(L1 + 60, 30)[1] + 68} t="closer together = made faster" size={22} mono c="#C8D3DC" />
    <Lab x={1500} y={930} t="into the fleet →" size={22} mono c="#C8D3DC" />
    <div style={{position: 'absolute', right: 110, top: 74, textAlign: 'right'}}>
      <div style={{fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 64, color: WHITE}}>about 30 million</div>
      <div style={{fontFamily: '"IBM Plex Mono", monospace', fontSize: 22, color: '#C8D3DC', marginTop: 4}}>the fleet by 2035 · simulation</div>
    </div>
    <Source t="Illustrative line; spacing on the exit path = 1 / robots made per year around each unit's exit (simulation v5, Pact run 4316: fleet 5.6 M in 2027, 28.6 M by 2035, 1,482 M by 2040)" />
  </AbsoluteFill>;
};
