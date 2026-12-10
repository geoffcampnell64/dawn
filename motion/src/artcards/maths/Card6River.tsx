// ART-MATHS-6 "The river": time runs left to right on a linear axis (1740 → 2026). Each named problem is a thread
// that joins the river in the year it was posed and flows to today; at the falls (May 2026 onward) solved threads end
// in mint. Below, the problems with no published year flow in from the haze. Inset: iso-effort curves, team × years.
import React from 'react';
import {Card, EMBER, FM, FN, GOLD, MINT, NAMED, PAPER, Panel, STEEL, STEEL_L, UNNAMED, rnd} from './common';

const T0 = 1740, T1 = 2026, XL = 90, XR = 1400, YC = 372;
const X = (t: number) => XL + ((XR - XL) * (t - T0)) / (T1 - T0);
const gap = (t: number) => 2.2 + 12.8 * Math.pow((t - T0) / (T1 - T0), 2.2);

const smooth = (pts: [number, number][]) => {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

const IsoEffort: React.FC = () => {
  const W = 1000, H = 172, L = 270, R = W - 30, TOP = 26, BOT = H - 34;
  const xn = (n: number) => L + ((R - L) * n) / 2000;
  const yy = (y: number) => BOT - ((BOT - TOP) * Math.min(y, 420)) / 400;
  const curve = (E: number) => {
    const pts: [number, number][] = [];
    for (let n = E / 420; n <= 2000; n *= 1.04) pts.push([xn(n), yy(E / n)]);
    pts.push([xn(2000), yy(E / 2000)]);
    return pts;
  };
  const c12 = curve(12000), c35 = curve(35000);
  const band = 'M' + c35.map((p) => p.join(',')).join(' L') + ' L' + [...c12].reverse().map((p) => p.join(',')).join(' L') + ' Z';
  return (
    <Panel x={56} y={836} w={W} h={H}>
      <text x={20} y={28} fontFamily={FN} fontSize={20} fontWeight={600} fill={PAPER}>Same work, any crew</text>
      <text x={20} y={52} fontFamily={FN} fontSize={13.5} fill={STEEL_L}>team size × years</text>
      <text x={20} y={70} fontFamily={FN} fontSize={13.5} fill={STEEL_L}>= 12,000 to 35,000</text>
      <text x={20} y={88} fontFamily={FN} fontSize={13.5} fill={STEEL_L}>researcher-years</text>
      <text x={20} y={112} fontFamily={FN} fontSize={12} fill={STEEL}>illustrative: work</text>
      <text x={20} y={127} fontFamily={FN} fontSize={12} fill={STEEL}>does not split evenly</text>
      {[0, 100, 200, 300, 400].map((t) => (
        <g key={t}>
          <line x1={L} x2={R} y1={yy(t)} y2={yy(t)} stroke="#FFFFFF" strokeOpacity={0.07} />
          <text x={L - 8} y={yy(t) + 4} textAnchor="end" fontFamily={FM} fontSize={11} fill={STEEL}>{t}</text>
        </g>
      ))}
      {[0, 500, 1000, 1500, 2000].map((t) => <text key={t} x={xn(t)} y={BOT + 16} textAnchor="middle" fontFamily={FM} fontSize={11} fill={STEEL}>{t.toLocaleString('en-GB')}</text>)}
      <text x={R} y={BOT + 32} textAnchor="end" fontFamily={FM} fontSize={11} fill={STEEL}>mathematicians, full time →</text>
      <text x={L + 4} y={TOP - 8} fontFamily={FM} fontSize={11} fill={STEEL}>years ↑</text>
      <path d={band} fill={EMBER} fillOpacity={0.22} />
      <path d={'M' + c12.map((p) => p.join(',')).join(' L')} fill="none" stroke={EMBER} strokeWidth={2} />
      <path d={'M' + c35.map((p) => p.join(',')).join(' L')} fill="none" stroke={GOLD} strokeWidth={1.4} strokeDasharray="4 3" />
      {[[100, '100 people: 120–350 years'], [1000, '1,000 people: 12–35 years']].map(([n, t]) => (
        <g key={n as number}>
          <line x1={xn(n as number)} x2={xn(n as number)} y1={yy(12000 / (n as number))} y2={yy(35000 / (n as number))} stroke={PAPER} strokeWidth={1.5} />
          <circle cx={xn(n as number)} cy={yy(12000 / (n as number))} r={3.5} fill={EMBER} />
          <circle cx={xn(n as number)} cy={yy(35000 / (n as number))} r={3.5} fill={GOLD} />
          <text x={xn(n as number) + 10} y={yy(35000 / (n as number)) - (n === 100 ? -8 : 8)} fontFamily={FM} fontSize={13} fill={PAPER}>{t}</text>
        </g>
      ))}
      <text x={xn(300)} y={TOP + 4} fontFamily={FM} fontSize={12} fill={GOLD}>↑ 1 person: 12,000–35,000 years</text>
    </Panel>
  );
};

export const Card6River: React.FC = () => {
  const dated = NAMED.filter((p) => p.year).sort((a, b) => a.year! - b.year! || a.rank - b.rank);
  const undated = NAMED.filter((p) => !p.year);
  const n = dated.length;
  const threads = dated.map((p, i) => {
    const pts: [number, number][] = [];
    const yAt = (t: number) => {
      // continuous count of threads already in the river (each eases in over 8 years)
      const born = dated.reduce((a, q) => a + Math.min(1, Math.max(0, (t - q.year!) / 8)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (t - q.year!) / 8))), 0);
      const age = t - p.year!;
      const join = age < 8 ? (1 - age / 8) ** 2 * 22 : 0; // tributary joins from below
      return YC + (i - Math.max(0, born - 1) / 2) * gap(t) + join;
    };
    for (let t = p.year!; t < T1; t += 1.5) pts.push([X(t), yAt(t)]);
    pts.push([X(T1), YC + (i - (n - 1) / 2) * gap(T1)]);
    return {p, d: smooth(pts), end: pts[pts.length - 1], start: pts[0]};
  });
  // lower channel: problems whose year posed is not published (246 unnamed + 18 named without a year in our data)
  const LOW = [...UNNAMED.map((p) => ({p, named: false})), ...undated.map((p) => ({p, named: true}))].sort((a, b) => a.p.rank - b.p.rank);
  const LY0 = 690, LG = 0.42;
  return (
    <Card id="ART-MATHS-6" title="THE RIVER · each problem flows from the year it was posed; solved threads end at the falls">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="haze" x1="0" x2="1">
            <stop offset="0" stopColor="#FFF" stopOpacity={0} />
            <stop offset="1" stopColor="#FFF" stopOpacity={1} />
          </linearGradient>
          <mask id="hazeMask"><rect x={XL} y={0} width={XR - XL + 80} height={1080} fill="url(#haze)" /></mask>
        </defs>
        {/* axis */}
        {[1750, 1800, 1850, 1900, 1950, 2000].map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={84} y2={800} stroke="#FFFFFF" strokeOpacity={0.06} />
            <text x={X(t)} y={818} textAnchor="middle" fontFamily={FM} fontSize={14} fill={STEEL}>{t}</text>
          </g>
        ))}
        {/* the falls */}
        <rect x={X(T1) - 1} y={84} width={3} height={716} fill={MINT} fillOpacity={0.9} />
        <text x={X(T1) - 8} y={800} textAnchor="end" fontFamily={FM} fontSize={14} fill={MINT}>since May 2026</text>
        {threads.map(({p, d}) => (
          <path key={p.rank} d={d} fill="none" stroke={p.solved ? MINT : PAPER} strokeOpacity={p.solved ? 0.7 : 0.6} strokeWidth={p.rank <= 10 ? 2.2 : 1.3} />
        ))}
        {threads.map(({p, end}) => (
          <g key={'e' + p.rank}>
            {p.solved ? <circle cx={end[0]} cy={end[1]} r={3.4} fill={MINT} /> : <path d={`M${end[0]},${end[1]} L${end[0] + 26},${end[1]}`} stroke={PAPER} strokeDasharray="3 3" strokeWidth={1.3} />}
            <text x={end[0] + 34} y={end[1] + 4.5} fontFamily={FN} fontSize={13.5} fontWeight={p.rank <= 10 ? 600 : 400} fill={p.solved ? MINT : PAPER}>
              {p.name} <tspan fontFamily={FM} fontSize={11.5} fill={STEEL}>{p.year}{p.solved ? '' : ' · open'}</tspan>
            </text>
          </g>
        ))}
        {/* birth marks for the oldest */}
        {threads.filter(({p}) => p.year! < 1945).map(({p, start}, k) => (
          <text key={'b' + p.rank} x={start[0] - 4} y={start[1] + 20 + (p.year! > 1925 ? (k - 3) * 17 : 0)} fontFamily={FN} fontSize={13.5} fill={p.solved ? MINT : PAPER} fillOpacity={0.9}>
            ↑ {p.name}, {p.year}
          </text>
        ))}
        {/* lower channel */}
        <g mask="url(#hazeMask)">
          {LOW.map(({p, named}, k) => {
            const y = LY0 + k * LG;
            return <path key={p.rank} d={`M${X(1900)},${y + (rnd(p.rank) - 0.5) * 40} C${X(1960)},${y} ${X(1990)},${y} ${X(T1)},${y}`} fill="none"
              stroke={named ? MINT : p.solved ? STEEL_L : '#FFFFFF'} strokeOpacity={named ? 0.8 : p.solved ? 0.7 : 0.12} strokeWidth={named ? 1.1 : 0.7} />;
          })}
        </g>
        {LOW.map(({p, named}, k) => (p.solved ? <circle key={'l' + p.rank} cx={X(T1) + 4} cy={LY0 + k * LG} r={named ? 2 : 1.4} fill={named ? MINT : STEEL_L} /> : null))}
        <text x={X(T1) + 34} y={LY0 + 20} fontFamily={FN} fontSize={14} fill={STEEL_L}>Year posed not published:</text>
        <text x={X(T1) + 34} y={LY0 + 40} fontFamily={FN} fontSize={14} fill={STEEL_L}>{UNNAMED.length} unnamed (46 solved) and</text>
        <text x={X(T1) + 34} y={LY0 + 60} fontFamily={FN} fontSize={14} fill={MINT}>{undated.length} named solves, e.g. Kakeya,</text>
        <text x={X(T1) + 34} y={LY0 + 80} fontFamily={FN} fontSize={14} fill={MINT}>Restriction, 3SUM, APSP</text>
        <text x={X(1900) - 10} y={LY0 + 60} textAnchor="end" fontFamily={FN} fontSize={14} fill={STEEL}>origins not published →</text>
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>95 of 300 fell</text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>since May 2026; a normal year: about 3</text>
        <text x={1120} y={872} fontFamily={FN} fontSize={15} fill={STEEL}>Linear time. Each thread joins in the year its problem was</text>
        <text x={1120} y={892} fontFamily={FN} fontSize={15} fill={STEEL}>posed; the river widens as problems accumulate.</text>
        <text x={1120} y={922} fontFamily={FN} fontSize={15} fill={STEEL}>Thread order = year posed (oldest at the top).</text>
        <text x={1120} y={952} fontFamily={FN} fontSize={15} fill={STEEL}>+1 open-looking top-ten problem fell; not named.</text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><IsoEffort /></svg>
    </Card>
  );
};
