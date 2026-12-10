// ART-MATHS-1 "The sky of 300": a planisphere. Distance from the pole = rank (area-true, so each band holds its
// real share of sky); constellations = fields; every problem is its own star. Inset: one mathematician alone, back through time.
import React from 'react';
import {Box, Card, EMBER, FM, FN, GOLD, MINT, NAMED, PAPER, PROBLEMS, Panel, STEEL, STEEL_L, UNNAMED, colorOf, placeLabel, rnd} from './common';

const CX = 640, CY = 560, R = 430;
const FIELDS = ['NUMBER THEORY', 'COMPLEXITY', 'ANALYSIS & PDE', 'OPERATORS', 'PHYSICS', 'GEOMETRY & TOPOLOGY', 'ALGEBRA', 'COMBINATORICS'];
const SECT: Record<string, [number, number]> = {}; // start, width (radians)
{
  const w = [0.9, 1.25, 1.2, 0.5, 0.35, 0.6, 0.7, 0.78];
  const tot = w.reduce((a, b) => a + b, 0);
  let a = -Math.PI / 2 - 0.2;
  FIELDS.forEach((f, i) => { const d = (w[i] / tot) * Math.PI * 2; SECT[f] = [a, d]; a += d; });
}
const rr = (rank: number) => R * Math.sqrt((rank - 0.4) / 300);
const pos = (rank: number, field: string | null) => {
  const r = rr(rank);
  let th: number;
  if (field) { const [a, d] = SECT[field]; th = a + d * (0.12 + 0.76 * rnd(rank * 3.1)); }
  else th = rnd(rank * 1.7) * Math.PI * 2;
  return [CX + r * Math.cos(th), CY + r * Math.sin(th)] as [number, number];
};
const size = (rank: number) => 2.2 + 8.5 * (1 - Math.sqrt(rank / 300));

const Star: React.FC<{x: number; y: number; s: number; c: string; filled: boolean}> = ({x, y, s, c, filled}) => (
  <g>
    <path d={`M${x - s * 2.2},${y} L${x + s * 2.2},${y} M${x},${y - s * 2.2} L${x},${y + s * 2.2}`} stroke={c} strokeWidth={1} opacity={0.7} />
    <circle cx={x} cy={y} r={s} fill={filled ? c : '#000'} stroke={c} strokeWidth={1.4} />
  </g>
);

// Deep-time ruler: one person doing the 12,000-35,000 researcher-years alone, counting back from today. Linear.
const DeepTime: React.FC = () => {
  const W = 610, H = 900, top = 150, bot = 850, X = 250;
  const y = (yearsAgo: number) => top + ((bot - top) * yearsAgo) / 36000;
  const marks: [number, string, string][] = [
    [167, 'Riemann poses his hypothesis, 1859', STEEL_L],
    [4590, 'Great Pyramid of Giza, c. 2560 BC', STEEL_L],
    [11500, 'farming begins (Fertile Crescent), c. 9500 BC', STEEL_L],
    [36000, 'oldest Chauvet cave paintings, c. 34,000 BC', STEEL_L],
  ];
  return (
    <Panel x={1250} y={80} w={W} h={H}>
      <text x={28} y={50} fontFamily={FN} fontSize={30} fontWeight={600} fill={PAPER}>If one mathematician did it alone</text>
      <text x={28} y={84} fontFamily={FN} fontSize={19} fill={STEEL_L}>the work of the 88 problems solved with AI,</text>
      <text x={28} y={108} fontFamily={FN} fontSize={19} fill={STEEL_L}>one person-year per calendar year, counting back</text>
      {/* axis */}
      <line x1={X} x2={X} y1={top} y2={bot} stroke="#FFFFFF30" />
      {[0, 5000, 10000, 15000, 20000, 25000, 30000, 35000].map((t) => (
        <g key={t}>
          <line x1={X - 6} x2={X} y1={y(t)} y2={y(t)} stroke="#FFFFFF50" />
          <text x={X - 12} y={y(t) + 6} textAnchor="end" fontFamily={FM} fontSize={15} fill={STEEL}>{t === 0 ? 'today' : `${(t / 1000).toFixed(0)},000 yrs ago`}</text>
        </g>
      ))}
      {/* the work */}
      <rect x={X + 6} y={y(0)} width={22} height={y(12000) - y(0)} fill={EMBER} />
      <rect x={X + 6} y={y(12000)} width={22} height={y(35000) - y(12000)} fill="none" stroke={EMBER} strokeWidth={1.5} strokeDasharray="5 5" />
      <line x1={X + 2} x2={X + 40} y1={y(12000)} y2={y(12000)} stroke={EMBER} strokeWidth={2} />
      <line x1={X + 2} x2={X + 40} y1={y(35000)} y2={y(35000)} stroke={EMBER} strokeWidth={2} />
      <text x={X + 48} y={y(12000) - 4} fontFamily={FM} fontSize={22} fill={EMBER}>start 9,974 BC</text>
      <text x={X + 48} y={y(12000) + 20} fontFamily={FN} fontSize={16} fill={GOLD}>12,000 years (straight-line fit)</text>
      <text x={X + 48} y={y(35000) - 4} fontFamily={FM} fontSize={22} fill={EMBER}>or 32,974 BC</text>
      <text x={X + 48} y={y(35000) + 20} fontFamily={FN} fontSize={16} fill={GOLD}>35,000 years (logarithmic fit)</text>
      {/* history marks, on the right of the bar */}
      {marks.map(([ya, t, c], i) => (
        <g key={i}>
          <circle cx={X + 17} cy={y(ya)} r={3} fill="#000" stroke={PAPER} strokeWidth={1.5} />
          <line x1={X + 22} x2={X + 44} y1={y(ya)} y2={y(ya) + (i === 0 ? 22 : i === 3 ? -2 : 0)} stroke="#FFFFFF60" />
          <text x={X + 48} y={y(ya) + (i === 0 ? 28 : i === 3 ? 28 : 6)} fontFamily={FN} fontSize={16} fill={c}>{t}</text>
        </g>
      ))}
      <text x={28} y={H - 18} fontFamily={FN} fontSize={14} fill={STEEL}>Binder's estimate, for the 88 solved by AI or with it. Dates approximate.</text>
    </Panel>
  );
};

export const Card1Stars: React.FC = () => {
  const taken: Box[] = [];
  const bounds: Box = [40, 80, 1235, 1010];
  // star points first, so labels avoid them
  const pts = PROBLEMS.map((p) => ({p, xy: pos(p.rank, p.field), s: p.named ? size(p.rank) : 1.6 + 2.2 * (1 - p.rank / 300)}));
  pts.filter((q) => q.p.named).forEach((q) => taken.push([q.xy[0] - q.s, q.xy[1] - q.s, q.xy[0] + q.s, q.xy[1] + q.s]));
  // constellation lines: nearest-neighbour tree inside each field
  const lines: [number, number, number, number][] = [];
  for (const f of FIELDS) {
    const g = pts.filter((q) => q.p.field === f);
    const inT = [g[0]];
    const rest = g.slice(1);
    while (rest.length) {
      let best = 1e9, bi = 0, bj = 0;
      rest.forEach((a, i) => inT.forEach((b, j) => { const d = Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]); if (d < best) { best = d; bi = i; bj = j; } }));
      lines.push([rest[bi].xy[0], rest[bi].xy[1], inT[bj].xy[0], inT[bj].xy[1]]);
      inT.push(rest.splice(bi, 1)[0]);
    }
  }
  const labelled = pts.filter((q) => q.p.named).sort((a, b) => a.p.rank - b.p.rank)
    .map((q) => ({q, L: placeLabel(q.xy[0], q.xy[1], q.s * 1.4, q.p.name!, q.p.rank <= 10 ? 17 : 14, taken, bounds)}));
  return (
    <Card id="ART-MATHS-1" title="THE SKY OF 300 · constellations of the open problems">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* graticule: rank circles (area-true) and hour lines */}
        {[10, 30, 100, 300].map((n) => (
          <g key={n}>
            <circle cx={CX} cy={CY} r={R * Math.sqrt(n / 300)} fill="none" stroke="#FFFFFF" strokeOpacity={n === 300 ? 0.28 : 0.12} strokeDasharray={n === 300 ? '' : '2 6'} />
            <text x={CX + R * Math.sqrt(n / 300) * 0.707 + 4} y={CY - R * Math.sqrt(n / 300) * 0.707 - 4} fontFamily={FM} fontSize={14} fill={STEEL}>{n === 300 ? 'all 300' : `top ${n}`}</text>
          </g>
        ))}
        {Array.from({length: 24}).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={CX + 28 * Math.cos(a)} y1={CY + 28 * Math.sin(a)} x2={CX + R * Math.cos(a)} y2={CY + R * Math.sin(a)} stroke="#FFFFFF" strokeOpacity={0.05} />;
        })}
        {/* sector boundaries + field names on the rim */}
        {FIELDS.map((f) => {
          const [a, d] = SECT[f];
          const m = a + d / 2;
          const lx = CX + (R + 26) * Math.cos(m), ly = CY + (R + 26) * Math.sin(m);
          const deg = (m * 180) / Math.PI + 90;
          const flip = Math.cos(m) < -0.02 || Math.sin(m) > 0.5;
          return (
            <g key={f}>
              <line x1={CX + 30 * Math.cos(a)} y1={CY + 30 * Math.sin(a)} x2={CX + (R + 8) * Math.cos(a)} y2={CY + (R + 8) * Math.sin(a)} stroke="#FFFFFF" strokeOpacity={0.14} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${flip && Math.sin(m) > 0 ? deg + 180 : deg} ${lx} ${ly})`}
                fontFamily={FM} fontSize={15} letterSpacing={3} fill={STEEL_L}>{f}</text>
            </g>
          );
        })}
        {lines.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={STEEL_L} strokeOpacity={0.35} strokeWidth={1} />)}
        {/* unnamed stars: the 246 whose names Binder did not publish */}
        {pts.filter((q) => !q.p.named).map((q) => (
          <circle key={q.p.rank} cx={q.xy[0]} cy={q.xy[1]} r={q.s} fill={q.p.solved ? STEEL : 'none'} stroke={q.p.solved ? STEEL : STEEL_L} strokeOpacity={q.p.solved ? 1 : 0.45} strokeWidth={0.9} />
        ))}
        {pts.filter((q) => q.p.named).map((q) => <Star key={q.p.rank} x={q.xy[0]} y={q.xy[1]} s={q.s} c={colorOf(q.p)} filled={q.p.solved} />)}
        {labelled.map(({q, L}) => (
          <text key={q.p.rank} x={L.lx} y={L.ly} textAnchor={L.anchor} fontFamily={FN} fontSize={q.p.rank <= 10 ? 17 : 14} fontWeight={q.p.rank <= 10 ? 600 : 400}
            fill={q.p.solved ? MINT : PAPER} fillOpacity={q.p.solved ? 1 : 0.85}>{q.p.name}</text>
        ))}
        {/* headline */}
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>95 of 300 <tspan fill={STEEL_L} fontWeight={400} fontSize={26}>fell since May 2026</tspan></text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>a normal year: about 3 (1%)</text>
        <text x={56} y={940} fontFamily={FN} fontSize={16} fill={STEEL}>Distance from the centre = Binder's rank (equal area per problem).</text>
        <text x={56} y={962} fontFamily={FN} fontSize={16} fill={STEEL}>Faint stars: the {UNNAMED.length} problems Binder did not name. Constellations: fields, our grouping.</text>
        <text x={56} y={984} fontFamily={FN} fontSize={16} fill={STEEL}>+1 of the six open-looking top ten fell; not named.</text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><DeepTime /></svg>
    </Card>
  );
};
export const N_NAMED = NAMED.length;
