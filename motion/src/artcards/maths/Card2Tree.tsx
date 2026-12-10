// ART-MATHS-2 "The tree of mathematics": a radial dendrogram. Above ground: every named problem is a leaf on its
// field's branch. Below ground: the 246 Binder did not name are the roots (fields unknown, so they stay unsorted).
// Inset: the researcher-years as whole careers, a crowd of people.
import React from 'react';
import {Card, EMBER, FM, FN, GOLD, MINT, NAMED, PAPER, Panel, Person, STEEL, STEEL_L, UNNAMED, colorOf, rnd} from './common';

const CX = 690, CY = 650, GROUND = 712, RF = 165, RL = 392;
const ORDER = ['NUMBER THEORY', 'PHYSICS', 'ANALYSIS & PDE', 'OPERATORS', 'GEOMETRY & TOPOLOGY', 'ALGEBRA', 'COMBINATORICS', 'COMPLEXITY'];
const A0 = Math.PI + 0.12, A1 = 2 * Math.PI - 0.12;

const pol = (a: number, r: number) => [CX + r * Math.cos(a), CY + r * Math.sin(a)] as [number, number];
const link = (a1: number, r1: number, a2: number, r2: number) => {
  const m = (r1 + r2) / 2;
  const [x1, y1] = pol(a1, r1), [c1x, c1y] = pol(a1, m), [c2x, c2y] = pol(a2, m), [x2, y2] = pol(a2, r2);
  return `M${x1},${y1} C${c1x},${c1y} ${c2x},${c2y} ${x2},${y2}`;
};

const Careers: React.FC = () => {
  const W = 480, H = 900, COLS = 25, CW = 17.4, RH = 17.2, X0 = 22, Y0 = 238;
  const N = 875;
  const at = (i: number) => {
    const c = i % COLS, r = Math.floor(i / COLS);
    return [X0 + 8 + c * CW + (r % 2) * 5 + (rnd(i * 3.3) - 0.5) * 3, Y0 + 10 + r * RH + (rnd(i * 7.1) - 0.5) * 3] as [number, number];
  };
  const r300 = Y0 + 10 + (300 / COLS - 1) * RH;
  return (
    <Panel x={1390} y={80} w={W} h={H}>
      <text x={26} y={50} fontFamily={FN} fontSize={30} fontWeight={600} fill={PAPER}>300 to 875 careers</text>
      <text x={26} y={84} fontFamily={FN} fontSize={18} fill={STEEL_L}>Each figure: one mathematician's whole</text>
      <text x={26} y={106} fontFamily={FN} fontSize={18} fill={STEEL_L}>working life (40 years, our assumption).</text>
      <text x={26} y={150} fontFamily={FM} fontSize={17} fill={EMBER}>12,000 researcher-years = 300</text>
      <text x={26} y={174} fontFamily={FM} fontSize={17} fill={GOLD}>35,000 researcher-years = 875</text>
      <text x={26} y={214} fontFamily={FN} fontSize={15} fill={STEEL}>Binder's estimate for the 88 solved by AI or with it</text>
      {Array.from({length: N}).map((_, i) => {
        const [x, y] = at(i);
        return i < 300 ? <Person key={i} x={x} y={y} s={1.05} fill={EMBER} /> : <Person key={i} x={x} y={y} s={1.05} stroke={GOLD} sw={0.8} />;
      })}
      <line x1={20} x2={W - 20} y1={r300 + 13} y2={r300 + 13} stroke={EMBER} strokeWidth={1} strokeDasharray="3 4" />
      <text x={W - 24} y={r300 + 18} textAnchor="end" fontFamily={FN} fontSize={15} fill={EMBER} stroke="#050608" strokeWidth={6} paintOrder="stroke">↑ 300 (straight-line fit)</text>
      <text x={W - 24} y={at(N - 1)[1] + 32} textAnchor="end" fontFamily={FN} fontSize={15} fill={GOLD}>↑ 875 (logarithmic fit)</text>
    </Panel>
  );
};

export const Card2Tree: React.FC = () => {
  // leaves in field order, with gaps between fields
  const slots: {p: (typeof NAMED)[number] | null}[] = [];
  ORDER.forEach((f, i) => {
    if (i) slots.push({p: null}, {p: null});
    NAMED.filter((p) => p.field === f).sort((a, b) => a.rank - b.rank).forEach((p) => slots.push({p}));
  });
  const ang = (i: number) => A0 + ((A1 - A0) * (i + 0.5)) / slots.length;
  const leaves = slots.map((s, i) => ({...s, a: ang(i)})).filter((s) => s.p) as {p: (typeof NAMED)[number]; a: number}[];
  const fieldA: Record<string, number> = {};
  ORDER.forEach((f) => { const l = leaves.filter((x) => x.p.field === f); fieldA[f] = (l[0].a + l[l.length - 1].a) / 2; });
  const wOf = (rank: number) => 0.8 + 2.6 * (1 - Math.sqrt(rank / 300));
  return (
    <Card id="ART-MATHS-2" title="THE TREE · every named problem a leaf, the unnamed are the roots">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* ground */}
        <line x1={60} x2={1340} y1={GROUND} y2={GROUND} stroke="#FFFFFF" strokeOpacity={0.35} />
        <text x={1336} y={GROUND - 10} textAnchor="end" fontFamily={FM} fontSize={14} fill={STEEL}>named in Binder's post: 54</text>
        <text x={1336} y={GROUND + 22} textAnchor="end" fontFamily={FM} fontSize={14} fill={STEEL}>not named: 246</text>
        {/* trunk */}
        <path d={`M${CX - 9},${GROUND} C${CX - 6},${CY + 30} ${CX - 3},${CY + 10} ${CX},${CY} C${CX + 3},${CY + 10} ${CX + 6},${CY + 30} ${CX + 9},${GROUND} Z`} fill={STEEL_L} fillOpacity={0.8} />
        {/* field limbs */}
        {ORDER.map((f) => (
          <path key={f} d={link(-Math.PI / 2, 0, fieldA[f], RF)} fill="none" stroke={STEEL_L} strokeOpacity={0.75}
            strokeWidth={1.2 + 0.25 * leaves.filter((l) => l.p.field === f).length} strokeLinecap="round" />
        ))}
        {/* twigs */}
        {leaves.map(({p, a}) => (
          <path key={p.rank} d={link(fieldA[p.field!], RF, a, RL)} fill="none" stroke={p.solved ? MINT : STEEL_L}
            strokeOpacity={p.solved ? 0.8 : 0.55} strokeWidth={wOf(p.rank)} />
        ))}
        {/* leaves + radial labels */}
        {leaves.map(({p, a}) => {
          const [x, y] = pol(a, RL);
          const [lx, ly] = pol(a, RL + 12);
          const deg = (a * 180) / Math.PI;
          const left = Math.cos(a) < 0;
          const s = 2.5 + 5 * (1 - Math.sqrt(p.rank / 300));
          return (
            <g key={p.rank}>
              <circle cx={x} cy={y} r={s} fill={p.solved ? colorOf(p) : '#000'} stroke={colorOf(p)} strokeWidth={1.5} />
              <text x={lx} y={ly} transform={`rotate(${left ? deg + 180 : deg} ${lx} ${ly})`} textAnchor={left ? 'end' : 'start'} dominantBaseline="middle"
                fontFamily={FN} fontSize={p.rank <= 10 ? 16 : 14.5} fontWeight={p.rank <= 10 ? 600 : 400} fill={p.solved ? MINT : PAPER}>
                {p.name}{p.rank <= 10 ? `  #${p.rank}` : ''}
              </text>
            </g>
          );
        })}
        {/* field names on the limbs */}
        {ORDER.map((f) => {
          const a = fieldA[f];
          const [x, y] = pol(a, RF + 6);
          const left = Math.cos(a) < 0;
          const deg = (a * 180) / Math.PI;
          return (
            <text key={f} x={x} y={y} transform={`rotate(${left ? deg + 180 : deg} ${x} ${y})`} textAnchor={left ? 'end' : 'start'} dominantBaseline="middle"
              fontFamily={FM} fontSize={13} letterSpacing={2} fill={STEEL_L} stroke="#000" strokeWidth={4} paintOrder="stroke">
              {f}
            </text>
          );
        })}
        {/* roots: the 246 unnamed, by rank left to right, depth by nothing (unknown) */}
        {UNNAMED.map((p, i) => {
          const t = (i + 0.5) / UNNAMED.length;
          const a = Math.PI * (0.06 + 0.88 * (1 - t));
          const ex = CX + 600 * Math.cos(a), ey = GROUND + 18 + 225 * Math.sin(a) * (0.6 + 0.4 * rnd(p.rank));
          const mx = CX + (60 + 160 * rnd(p.rank * 5)) * Math.cos(a), my = GROUND + 60 + 110 * rnd(p.rank * 9);
          return (
            <path key={p.rank} d={`M${CX + (rnd(p.rank * 2) - 0.5) * 14},${GROUND} Q${mx},${my} ${ex},${ey}`} fill="none"
              stroke={p.solved ? STEEL_L : '#FFFFFF'} strokeOpacity={p.solved ? 0.95 : 0.1} strokeWidth={p.solved ? 1.8 : 0.8} />
          );
        })}
        <text x={CX} y={GROUND + 272} textAnchor="middle" fontFamily={FN} fontSize={16} fill={STEEL}>
          Roots: the 246 Binder did not name, rank 11 (left) to 300 (right). Brighter roots: 46 solved; solver and seat not given.
        </text>
        {/* headline */}
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>95 of 300</text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>fell since May 2026;</text>
        <text x={56} y={172} fontFamily={FN} fontSize={22} fill={STEEL_L}>a normal year: about 3</text>
        <text x={56} y={640} fontFamily={FN} fontSize={15} fill={STEEL}>Fields: our grouping.</text>
        <text x={56} y={660} fontFamily={FN} fontSize={15} fill={STEEL}>Twig weight: rank.</text>
        <text x={56} y={680} fontFamily={FN} fontSize={15} fill={STEEL}>+1 open top-ten fell, unnamed.</text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><Careers /></svg>
    </Card>
  );
};
