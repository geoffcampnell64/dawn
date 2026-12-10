// ART-MATHS-3 "Skyline of age": every named problem with a known year is a tower; height = years it stood open (linear).
// Hard key from the upper left throws long shadows. Inset: the researcher-years as teams racing back across the centuries.
import React from 'react';
import {Card, EMBER, FM, FN, GOLD, MINT, NAMED, PAPER, Panel, STEEL, STEEL_L, UNNAMED, rnd} from './common';

const GROUND = 820, X0 = 120, X1 = 1850, K = 1.68; // px per year open

const Teams: React.FC = () => {
  const W = 700, H = 430, ax0 = 150, ax1 = W - 34, Y0 = 1640, Y1 = 2026;
  const x = (yr: number) => ax0 + ((ax1 - ax0) * (yr - Y0)) / (Y1 - Y0);
  const rows: [string, number][] = [['10 people', 10], ['100 people', 100], ['1,000 people', 1000], ['10,000 people', 10000]];
  const rowY = (i: number) => 170 + i * 52;
  const marks: [number, string][] = [[1687, "Newton's Principia"], [1859, 'Riemann, 1859'], [1900, "Hilbert's 23 problems"]];
  return (
    <Panel x={1160} y={78} w={W} h={H}>
      <text x={24} y={46} fontFamily={FN} fontSize={30} fontWeight={600} fill={PAPER}>To finish today, start in…</text>
      <text x={24} y={78} fontFamily={FN} fontSize={17} fill={STEEL_L}>12,000–35,000 researcher-years shared by a full-time team</text>
      <text x={24} y={100} fontFamily={FN} fontSize={17} fill={STEEL_L}>(illustrative: real work does not split evenly)</text>
      {[1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000].map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={136} y2={rowY(3) + 20} stroke="#FFFFFF" strokeOpacity={0.08} />
          <text x={x(t)} y={rowY(3) + 40} textAnchor="middle" fontFamily={FM} fontSize={14} fill={STEEL}>{t}</text>
        </g>
      ))}
      <line x1={x(2026)} x2={x(2026)} y1={128} y2={rowY(3) + 22} stroke={PAPER} strokeOpacity={0.7} />
      <text x={x(2026)} y={124} textAnchor="end" fontFamily={FM} fontSize={14} fill={PAPER}>today</text>
      {marks.map(([yr]) => (
        <line key={yr} x1={x(yr)} x2={x(yr)} y1={136} y2={rowY(3) + 50} stroke={STEEL_L} strokeOpacity={0.35} strokeDasharray="2 4" />
      ))}
      {rows.map(([lab, n], i) => {
        const lo = 2026 - 12000 / n, hi = 2026 - 35000 / n;
        const y = rowY(i);
        const clipHi = Math.max(hi, Y0), clipLo = Math.max(lo, Y0);
        return (
          <g key={lab}>
            <text x={24} y={y + 6} fontFamily={FM} fontSize={16} fill={PAPER}>{lab}</text>
            <rect x={x(clipHi)} y={y - 9} width={x(clipLo) - x(clipHi)} height={18} fill="none" stroke={GOLD} strokeWidth={1.2} strokeDasharray="4 3" />
            <rect x={x(clipLo)} y={y - 9} width={x(2026) - x(clipLo)} height={18} fill={EMBER} />
            {hi < Y0 && <text x={x(Y0) - 6} y={y + 5} textAnchor="end" fontFamily={FM} fontSize={14} fill={GOLD}>◂</text>}
            {n === 10 ? (
              <text x={x(Y0) + 8} y={y + 5} fontFamily={FM} fontSize={14} fill="#000" fontWeight={600}>from c. 1475 BC (35k) or 826 AD (12k)</text>
            ) : n === 100 ? (
              <text x={x(hi)} y={y - 15} fontFamily={FM} fontSize={14} fill={GOLD}>start 1676 (35k) or 1906 (12k)</text>
            ) : (
              <text x={x(2026)} y={y - 15} textAnchor="end" fontFamily={FM} fontSize={14} fill={GOLD}>{n === 1000 ? '12–35 years' : '1.2–3.5 years'}</text>
            )}
          </g>
        );
      })}
      {marks.map(([yr, t], i) => (
        <text key={t} x={x(yr) + 4} y={rowY(3) + 64 + i * 0} textAnchor={i === 0 ? 'start' : i === 1 ? 'end' : 'start'} fontFamily={FN} fontSize={13} fill={STEEL_L}>
          {t}
        </text>
      ))}
    </Panel>
  );
};

export const Card3Skyline: React.FC = () => {
  const dated = NAMED.filter((p) => p.year).sort((a, b) => a.year! - b.year! || a.rank - b.rank);
  const undated = NAMED.filter((p) => !p.year).sort((a, b) => a.rank - b.rank);
  const step = (X1 - X0) / dated.length, TW = step * 0.52, DEP = step * 0.22;
  return (
    <Card id="ART-MATHS-3" title="SKYLINE · each tower is one problem, as tall as the years it stood open">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* axis: years open (linear) */}
        {[50, 100, 150, 200, 250, 300].map((t) => (
          <g key={t}>
            <line x1={X0 - 20} x2={X1} y1={GROUND - t * K} y2={GROUND - t * K} stroke="#FFFFFF" strokeOpacity={0.06} />
            <text x={X0 - 26} y={GROUND - t * K + 5} textAnchor="end" fontFamily={FM} fontSize={15} fill={STEEL}>{t}</text>
          </g>
        ))}
        <text x={X0 - 22} y={GROUND - 300 * K - 24} textAnchor="end" fontFamily={FM} fontSize={15} fill={STEEL}>years open</text>
        {/* shadows from a low key at upper left: thrown down-right on the ground */}
        {dated.map((p, i) => {
          const x = X0 + i * step, h = (2026 - p.year!) * K;
          const L = h * 0.32;
          return <path key={'s' + p.rank} d={`M${x + TW},${GROUND} L${x + TW + DEP},${GROUND - 2} L${x + TW + DEP + L},${GROUND + L * 0.16} L${x + TW + L * 0.9},${GROUND + L * 0.2} Z`} fill="#FFFFFF" fillOpacity={0.035} />;
        })}
        <line x1={X0 - 30} x2={X1 + 20} y1={GROUND} y2={GROUND} stroke={PAPER} strokeOpacity={0.5} />
        {dated.map((p, i) => {
          const x = X0 + i * step, h = (2026 - p.year!) * K, top = GROUND - h;
          const c = p.solved ? MINT : STEEL_L;
          const floors = Math.floor(h / 9);
          return (
            <g key={p.rank}>
              {/* side face (shadowed) */}
              <path d={`M${x + TW},${GROUND} L${x + TW},${top} L${x + TW + DEP},${top - DEP * 0.5} L${x + TW + DEP},${GROUND - DEP * 0.5} Z`} fill={p.solved ? '#0B3A2C' : '#15181D'} />
              {/* roof */}
              <path d={`M${x},${top} L${x + DEP},${top - DEP * 0.5} L${x + TW + DEP},${top - DEP * 0.5} L${x + TW},${top} Z`} fill={p.solved ? MINT : '#2A2F38'} />
              {/* lit face */}
              <rect x={x} y={top} width={TW} height={h} fill={p.solved ? '#0F5C45' : '#07080A'} stroke={c} strokeWidth={p.solved ? 1 : 1.2} />
              {/* floors: one hairline per ~4.4 years, lit for solved */}
              {Array.from({length: floors}).map((_, k) => (
                <line key={k} x1={x + 3} x2={x + TW - 3} y1={GROUND - 9 * (k + 1)} y2={GROUND - 9 * (k + 1)} stroke={c} strokeOpacity={p.solved ? (rnd(p.rank * 31 + k) > 0.35 ? 0.55 : 0.15) : 0.12} />
              ))}
              {/* label above */}
              <text x={x + TW / 2 + 5} y={top - DEP - 8} transform={`rotate(-90 ${x + TW / 2 + 5} ${top - DEP - 8})`} fontFamily={FN} fontSize={15}
                fontWeight={p.rank <= 10 ? 600 : 400} fill={p.solved ? MINT : PAPER}>
                {p.name} <tspan fill={STEEL} fontFamily={FM} fontSize={13}>{p.year}</tspan>
              </text>
              <text x={x + TW / 2} y={GROUND + 20} textAnchor="middle" fontFamily={FM} fontSize={12} fill={STEEL}>{2026 - p.year!}</text>
            </g>
          );
        })}
        {/* the unnamed: a far city of lights, ages unknown */}
        <text x={X0 - 30} y={GROUND + 62} fontFamily={FN} fontSize={16} fill={STEEL}>The {UNNAMED.length} Binder did not name (ages not published), by rank:</text>
        {UNNAMED.map((p, i) => (
          <circle key={p.rank} cx={X0 - 26 + i * 7.0} cy={GROUND + 82} r={p.solved ? 2.6 : 1.4} fill={p.solved ? STEEL_L : '#FFFFFF'} fillOpacity={p.solved ? 1 : 0.3} />
        ))}
        <text x={X0 - 30} y={GROUND + 118} fontFamily={FN} fontSize={16} fill={STEEL}>
          Named and solved, year posed not in our data ({undated.length}):
        </text>
        {[undated.slice(0, 9), undated.slice(9)].map((g, i) => (
          <text key={i} x={X0 - 30} y={GROUND + 142 + i * 22} fontFamily={FN} fontSize={16} fill={MINT}>{g.map((p) => p.name).join('  ·  ')}</text>
        ))}
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>Goldbach: 284 years</text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>Riemann stood 167 years, then fell in 2026.</text>
        <text x={56} y={174} fontFamily={FN} fontSize={22} fill={STEEL_L}>95 of 300 fell since May; a normal year: about 3.</text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><Teams /></svg>
    </Card>
  );
};
