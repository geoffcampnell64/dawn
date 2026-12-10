// ART-MATHS-4 "Orbits": the 300 as bodies on four orbits, one per rank band (top 10 innermost). Solved bodies leave a
// trail; the camera can dive to any body. Inset: one person's work wound as a clock spiral, one turn = 1,000 years.
import React from 'react';
import {Box, Card, EMBER, FM, FN, GOLD, MINT, PAPER, PROBLEMS, Panel, STEEL, STEEL_L, colorOf, placeLabel, rnd} from './common';

const CX = 660, CY = 565, TILT = 0.47;
const BANDS: [number, number, number, string][] = [[1, 10, 185, 'TOP 10'], [11, 30, 315, '11–30'], [31, 100, 445, '31–100'], [101, 300, 590, '101–300']];
const SOLVED_IN = [5, 4, 23, 63];

const bandOf = (rank: number) => BANDS.findIndex(([lo, hi]) => rank >= lo && rank <= hi);
const angOf = (rank: number) => {
  const [lo, hi] = BANDS[bandOf(rank)];
  const n = hi - lo + 1;
  return ((rank - lo) / n) * Math.PI * 2 + bandOf(rank) * 0.7 + 0.3;
};
const at = (rx: number, a: number) => [CX + rx * Math.cos(a), CY + rx * TILT * Math.sin(a)] as [number, number];

const Spiral: React.FC = () => {
  const W = 540, H = 900, sx = 270, sy = 500, r0 = 16, dr = 6.6;
  const pathTo = (t0: number, t1: number) => {
    let d = '';
    for (let t = t0; t <= t1 + 1e-6; t += 0.005) {
      const a = -Math.PI / 2 + t * Math.PI * 2, r = r0 + dr * t;
      d += `${d ? 'L' : 'M'}${(sx + r * Math.cos(a)).toFixed(1)},${(sy + r * Math.sin(a)).toFixed(1)} `;
    }
    return d;
  };
  const pt = (t: number, dr2 = 0) => { const a = -Math.PI / 2 + t * Math.PI * 2, r = r0 + dr * t + dr2; return [sx + r * Math.cos(a), sy + r * Math.sin(a)]; };
  const [c1x, c1y] = pt(0.04);
  const [e12x, e12y] = pt(12), [e35x, e35y] = pt(35);
  return (
    <Panel x={1330} y={80} w={W} h={H}>
      <text x={26} y={50} fontFamily={FN} fontSize={30} fontWeight={600} fill={PAPER}>One person, winding back</text>
      <text x={26} y={84} fontFamily={FN} fontSize={18} fill={STEEL_L}>Like a clock hand: one turn = 1,000 years</text>
      <text x={26} y={108} fontFamily={FN} fontSize={18} fill={STEEL_L}>of one mathematician working full time.</text>
      {/* 12 o'clock ray */}
      <line x1={sx} y1={sy} x2={sx} y2={sy - r0 - dr * 35 - 10} stroke="#FFFFFF" strokeOpacity={0.15} />
      <path d={pathTo(12, 35)} fill="none" stroke={GOLD} strokeOpacity={0.75} strokeWidth={1} strokeDasharray="2 3" />
      <path d={pathTo(0, 12)} fill="none" stroke={EMBER} strokeWidth={2.4} />
      <circle cx={sx} cy={sy - r0} r={3} fill={PAPER} />
      <path d={pathTo(0, 0.04)} fill="none" stroke={PAPER} strokeWidth={5} />
      <line x1={c1x} y1={c1y} x2={sx + 70} y2={sy - 150} stroke={PAPER} strokeOpacity={0.6} />
      <text x={sx + 74} y={sy - 154} fontFamily={FN} fontSize={15} fill={PAPER}>one 40-year career</text>
      <circle cx={e12x} cy={e12y} r={4} fill={EMBER} />
      <circle cx={e35x} cy={e35y} r={4} fill={GOLD} />
      <text x={sx + 8} y={e12y - 8} fontFamily={FM} fontSize={15} fill={EMBER} stroke="#050608" strokeWidth={5} paintOrder="stroke">12 turns: 12,000</text>
      <text x={sx + 8} y={e35y - 8} fontFamily={FM} fontSize={15} fill={GOLD} stroke="#050608" strokeWidth={5} paintOrder="stroke">35 turns: 35,000</text>
      <text x={26} y={H - 104} fontFamily={FN} fontSize={16} fill={EMBER}>Solid: 12,000 researcher-years (straight-line fit)</text>
      <text x={26} y={H - 80} fontFamily={FN} fontSize={16} fill={GOLD}>Dashed: 35,000 (logarithmic fit)</text>
      <text x={26} y={H - 46} fontFamily={FN} fontSize={14} fill={STEEL}>Binder's estimate of the human work in the 88</text>
      <text x={26} y={H - 26} fontFamily={FN} fontSize={14} fill={STEEL}>problems solved by AI or with it, since May 2026.</text>
    </Panel>
  );
};

export const Card4Orbits: React.FC = () => {
  const taken: Box[] = [[50, 70, 560, 180], [50, 880, 560, 1000]];
  const bounds: Box = [40, 70, 1315, 1000];
  const bodies = PROBLEMS.map((p) => {
    const b = bandOf(p.rank), rx = BANDS[b][2], a = angOf(p.rank);
    const [x, y] = at(rx, a);
    const front = Math.sin(a); // -1 back … 1 front
    const s = (p.named ? [9, 7, 5.2, 4.2][b] : [6, 4.2, 3.0, 2.3][b]) * (0.8 + 0.3 * front);
    return {p, b, rx, a, x, y, front, s};
  });
  bodies.filter((q) => q.p.named).forEach((q) => taken.push([q.x - q.s, q.y - q.s, q.x + q.s, q.y + q.s]));
  BANDS.forEach(([, , rx]) => taken.push([CX - 150, CY - rx * TILT - 40, CX + 150, CY - rx * TILT - 16]));
  taken.push([CX - 90, CY - 6, CX + 90, CY + 28]);
  const order = [...bodies].sort((a, b) => a.front - b.front);
  const labels = bodies.filter((q) => q.p.named).sort((a, b) => a.p.rank - b.p.rank)
    .map((q) => ({q, L: placeLabel(q.x, q.y, q.s + 1, q.p.name!, q.p.rank <= 10 ? 16 : 13.5, taken, bounds)}));
  const arc = (rx: number, a0: number, a1: number) => {
    let d = '';
    for (let k = 0; k <= 24; k++) { const a = a0 + ((a1 - a0) * k) / 24; const [x, y] = at(rx, a); d += `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `; }
    return d;
  };
  return (
    <Card id="ART-MATHS-4" title="ORBITS · four rank bands, every problem a body; solved ones leave a trail">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* orbits */}
        {BANDS.map(([lo, hi, rx, name], b) => (
          <g key={name}>
            <ellipse cx={CX} cy={CY} rx={rx} ry={rx * TILT} fill="none" stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={b === 0 ? 30 : 22} />
            <ellipse cx={CX} cy={CY} rx={rx} ry={rx * TILT} fill="none" stroke="#FFFFFF" strokeOpacity={0.2} />
            <text x={CX} y={CY - rx * TILT - 22} textAnchor="middle" fontFamily={FM} fontSize={14} letterSpacing={2} fill={STEEL_L} stroke="#000" strokeWidth={5} paintOrder="stroke">
              {name} <tspan fill={MINT} letterSpacing={0}>· {SOLVED_IN[b]} of {hi - lo + 1} fell</tspan>
            </text>
          </g>
        ))}
        {/* centre mark */}
        <circle cx={CX} cy={CY} r={3} fill={PAPER} />
        <text x={CX} y={CY + 22} textAnchor="middle" fontFamily={FM} fontSize={12} fill={STEEL}>rank 1 band innermost</text>
        {/* trails behind solved bodies (orbits run anticlockwise on screen) */}
        {bodies.filter((q) => q.p.solved).map((q) => (
          <path key={'t' + q.p.rank} d={arc(q.rx, q.a - (q.p.named ? 0.55 : 0.3) * (150 / q.rx) ** 0.5, q.a)} fill="none" stroke={colorOf(q.p)}
            strokeOpacity={q.p.named ? 0.55 : 0.4} strokeWidth={q.p.named ? 2 : 1.2} strokeLinecap="round" />
        ))}
        {/* bodies, back to front */}
        {order.map((q) => {
          const c = colorOf(q.p);
          const dim = 0.55 + 0.45 * (q.front + 1) / 2;
          if (!q.p.named) return <circle key={q.p.rank} cx={q.x} cy={q.y} r={q.s} fill={q.p.solved ? c : '#000'} stroke={c} strokeOpacity={q.p.solved ? dim : 0.45 * dim} fillOpacity={dim} strokeWidth={0.9} />;
          return (
            <g key={q.p.rank} opacity={dim}>
              {/* hard key from upper left: lit crescent */}
              <circle cx={q.x} cy={q.y} r={q.s} fill={q.p.solved ? c : '#000'} stroke={c} strokeWidth={1.5} />
              {q.p.solved && <circle cx={q.x + q.s * 0.35} cy={q.y + q.s * 0.35} r={q.s * 0.72} fill="#000" fillOpacity={0.45} />}
            </g>
          );
        })}
        {labels.map(({q, L}) => (
          <text key={q.p.rank} x={L.lx} y={L.ly} textAnchor={L.anchor} fontFamily={FN} fontSize={q.p.rank <= 10 ? 16 : 13.5} fontWeight={q.p.rank <= 10 ? 600 : 400}
            fill={q.p.solved ? MINT : PAPER} fillOpacity={0.6 + 0.4 * (q.front + 1) / 2}>{q.p.name}</text>
        ))}
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>95 of 300 <tspan fontSize={26} fontWeight={400} fill={STEEL_L}>since May 2026</tspan></text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>32 of the top 100 · a normal year: about 3</text>
        {['Each body: one of Binder\'s 300, on its band\'s orbit in rank order.', 'Named: 54. Faint: the 246 he did not name.', 'Top ten: 5 fell; the fifth is one of the six open-looking, not named.'].map((t, i) => (
          <text key={i} x={56} y={930 + i * 22} fontFamily={FN} fontSize={15} fill={STEEL}>{t}</text>
        ))}
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><Spiral /></svg>
    </Card>
  );
};
export const _r = rnd;
