// ART-MATHS-5 "The molecule": problems as atoms bonded by real mathematical relations (implications, special cases,
// shared methods), clustered by field in the MINDS hairline style. Inset: the researcher-years measured in Eulers.
import React from 'react';
import {Box, Card, EMBER, FM, FN, GOLD, MINT, NAMED, PAPER, Panel, STEEL, STEEL_L, UNNAMED, colorOf, placeLabel, rnd} from './common';

const CENTRES: Record<string, [number, number]> = {
  'NUMBER THEORY': [590, 310], COMPLEXITY: [1030, 360], 'ANALYSIS & PDE': [420, 650], OPERATORS: [185, 375],
  ALGEBRA: [1100, 740], 'GEOMETRY & TOPOLOGY': [790, 860], COMBINATORICS: [205, 815], PHYSICS: [770, 570],
};
// Real relations (stated as the field states them); 'kind' is shown on the bond.
const BONDS: [string, string, string][] = [
  ['Strong ETH (SETH)', 'Exponential time hyp. (ETH)', 'SETH ⇒ ETH'],
  ['Exponential time hyp. (ETH)', 'P vs NP', 'ETH ⇒ P ≠ NP'],
  ['VP vs VNP', 'P vs NP', 'algebraic analogue'],
  ['Strong ETH (SETH)', '3SUM', 'fine-grained'],
  ['3SUM', 'APSP', 'fine-grained'],
  ['APSP', 'Strong ETH (SETH)', ''],
  ['Unique games', '2-to-1 games', 'relative'],
  ['Navier–Stokes', '3D Euler blow-up', 'zero viscosity'],
  ['Bochner–Riesz', 'Restriction', 'BR ⇒ restriction'],
  ['Restriction', 'Kakeya', 'restriction ⇒ Kakeya'],
  ['Riemann hypothesis', 'Landau–Siegel zeros', 'GRH ⇒ no Siegel zero'],
  ['Jacobian conjecture', 'Zariski cancellation', 'affine space'],
  ['Mahler', 'Log-Brunn–Minkowski', 'convex bodies'],
];

export const Card5Graph: React.FC = () => {
  const taken: Box[] = [[50, 70, 520, 190], [50, 958, 640, 1004]];
  const bounds: Box = [40, 70, 1300, 1004];
  const pos: Record<string, [number, number]> = {};
  const fields = Object.keys(CENTRES);
  fields.forEach((f) => {
    const m = NAMED.filter((p) => p.field === f).sort((a, b) => a.rank - b.rank);
    m.forEach((p, k) => {
      const r = (f === 'ANALYSIS & PDE' ? 56 : 48) * Math.sqrt(k + 0.35), a = k * 2.39996 + rnd(f.length) * 6;
      pos[p.name!] = [CENTRES[f][0] + r * Math.cos(a) * 1.25, CENTRES[f][1] + r * Math.sin(a)];
    });
  });
  // pull bonded pairs that sit in different fields a touch closer is not needed: fields are placed to keep bonds short.
  const nodes = NAMED.map((p) => ({p, xy: pos[p.name!], s: 3.5 + 9 * (1 - Math.sqrt(p.rank / 300))}));
  nodes.forEach((n) => taken.push([n.xy[0] - n.s, n.xy[1] - n.s, n.xy[0] + n.s, n.xy[1] + n.s]));
  const rh = pos['Riemann hypothesis'];
  const sats: [string, number, number][] = [['Lindelöf', rh[0] - 70, rh[1] - 70], ['density hyp.', rh[0] + 40, rh[1] - 92]];
  sats.forEach(([, x, y]) => taken.push([x - 4, y - 4, x + 4, y + 4]));
  // field-internal hairlines: each to its two nearest same-field neighbours
  const hair: [number, number, number, number, number][] = [];
  fields.forEach((f) => {
    const m = nodes.filter((n) => n.p.field === f);
    m.forEach((a, i) => {
      m.map((b, j) => ({b, j, d: Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1])})).filter((o) => o.j !== i).sort((x, y) => x.d - y.d).slice(0, 2)
        .forEach((o) => { if (i < o.j || rnd(i * 13 + o.j) > 0.5) hair.push([a.xy[0], a.xy[1], o.b.xy[0], o.b.xy[1], rnd(i * 7 + o.j)]); });
    });
  });
  const labels = [...nodes].sort((a, b) => a.p.rank - b.p.rank).map((n) => ({n, L: placeLabel(n.xy[0], n.xy[1], n.s + 1, n.p.name!, n.p.rank <= 10 ? 16 : 13.5, taken, bounds)}));
  // unnamed: free particles in the gaps, never bonded (their relations are unknown)
  const parts = UNNAMED.map((p) => {
    let x = 0, y = 0;
    for (let t = 0; t < 30; t++) {
      x = 70 + rnd(p.rank * 3.7 + t) * 1210; y = 200 + rnd(p.rank * 5.3 + t * 1.1) * 740;
      if (!nodes.some((n) => Math.hypot(n.xy[0] - x, n.xy[1] - y) < 34) && !taken.some((b) => x > b[0] - 4 && x < b[2] + 4 && y > b[1] - 4 && y < b[3] + 4)) break;
    }
    return {p, x, y};
  });
  return (
    <Card id="ART-MATHS-5" title="THE MOLECULE · problems bonded by real relations, clustered by field">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* field halos: hairline organic outlines */}
        {fields.map((f) => {
          const m = nodes.filter((n) => n.p.field === f);
          const R = 40 + 46 * Math.sqrt(m.length);
          const [cx, cy] = CENTRES[f];
          let d = '';
          for (let k = 0; k <= 48; k++) {
            const a = (k / 48) * Math.PI * 2;
            const rr = R * (1 + 0.08 * Math.sin(a * 3 + f.length) + 0.05 * Math.sin(a * 5 + f.length * 2));
            d += `${k ? 'L' : 'M'}${(cx + rr * Math.cos(a) * 1.22).toFixed(1)},${(cy + rr * Math.sin(a) * 0.95).toFixed(1)} `;
          }
          return (
            <g key={f}>
              <path d={d + 'Z'} fill="#FFFFFF" fillOpacity={0.02} stroke={STEEL_L} strokeOpacity={0.18} strokeDasharray="1 5" />
              <text x={cx} y={cy - R * 0.95 - 8} textAnchor="middle" fontFamily={FM} fontSize={13} letterSpacing={3} fill={STEEL_L}>{f}</text>
            </g>
          );
        })}
        {parts.map(({p, x, y}) => <circle key={p.rank} cx={x} cy={y} r={p.solved ? 2.4 : 1.5} fill={p.solved ? STEEL : '#000'} stroke={p.solved ? STEEL : STEEL_L} strokeOpacity={p.solved ? 1 : 0.35} strokeWidth={0.8} />)}
        {hair.map(([a, b, c, d, r], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={STEEL_L} strokeOpacity={0.18 + 0.25 * r} strokeWidth={0.8} strokeDasharray={r > 0.75 ? '2 4' : ''} />)}
        {/* bonds */}
        {BONDS.map(([a, b, k], i) => {
          const [x1, y1] = pos[a], [x2, y2] = pos[b];
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
          const rot = ang > 90 || ang < -90 ? ang + 180 : ang;
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={PAPER} strokeOpacity={0.85} strokeWidth={2.4} />
              {k && <text x={mx} y={my - 6} transform={`rotate(${rot} ${mx} ${my})`} textAnchor="middle" fontFamily={FM} fontSize={12} fill={PAPER} stroke="#000" strokeWidth={4} paintOrder="stroke">{k}</text>}
            </g>
          );
        })}
        {sats.map(([t, x, y]) => (
          <g key={t}>
            <line x1={rh[0]} y1={rh[1]} x2={x} y2={y} stroke={MINT} strokeOpacity={0.7} strokeDasharray="3 3" />
            <circle cx={x} cy={y} r={3.5} fill={MINT} fillOpacity={0.6} />
            <text x={x + (x < rh[0] ? -8 : 8)} y={y - 6} textAnchor={x < rh[0] ? 'end' : 'start'} fontFamily={FN} fontSize={12.5} fill={MINT} fillOpacity={0.8}>{t} (follows; not in the 300)</text>
          </g>
        ))}
        {nodes.map((n) => (
          <g key={n.p.rank}>
            <circle cx={n.xy[0]} cy={n.xy[1]} r={n.s} fill={n.p.solved ? colorOf(n.p) : '#000'} stroke={colorOf(n.p)} strokeWidth={1.6} />
            {n.p.solved && <circle cx={n.xy[0] + n.s * 0.3} cy={n.xy[1] + n.s * 0.3} r={n.s * 0.7} fill="#000" fillOpacity={0.35} />}
          </g>
        ))}
        {labels.map(({n, L}) => (
          <text key={n.p.rank} x={L.lx} y={L.ly} textAnchor={L.anchor} fontFamily={FN} fontSize={n.p.rank <= 10 ? 16 : 13.5} fontWeight={n.p.rank <= 10 ? 600 : 400}
            fill={n.p.solved ? MINT : PAPER} stroke="#000" strokeWidth={3} paintOrder="stroke">{n.p.name}</text>
        ))}
        <text x={56} y={110} fontFamily={FN} fontSize={40} fontWeight={600} fill={PAPER}>95 of 300 fell</text>
        <text x={56} y={146} fontFamily={FN} fontSize={22} fill={STEEL_L}>since May 2026 · a normal year: about 3</text>
        <text x={56} y={172} fontFamily={FN} fontSize={22} fill={STEEL_L}>32 of the top 100</text>
        <text x={56} y={980} fontFamily={FN} fontSize={15} fill={STEEL}>White bonds: known relations between problems. Hairlines: same field (our grouping).</text>
        <text x={56} y={1000} fontFamily={FN} fontSize={15} fill={STEEL}>Free particles: the {UNNAMED.length} Binder did not name (no bonds: unknown).</text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}><Eulers /></svg>
    </Card>
  );
};

// Inset: researcher-years measured against one famous working life. Linear, with a magnified first stretch.
const Eulers: React.FC = () => {
  const W = 530, H = 900, L = 30, R = W - 30;
  const xa = (v: number) => L + ((R - L) * v) / 35000;
  const ZM = 700; // zoomed range, years
  const xz = (v: number) => L + ((R - L) * v) / ZM;
  return (
    <Panel x={1340} y={80} w={W} h={H}>
      <text x={26} y={52} fontFamily={FN} fontSize={30} fontWeight={600} fill={PAPER}>210 to 614 Eulers</text>
      <text x={26} y={86} fontFamily={FN} fontSize={18} fill={STEEL_L}>Leonhard Euler, the most prolific mathematician,</text>
      <text x={26} y={110} fontFamily={FN} fontSize={18} fill={STEEL_L}>worked about 57 years (first paper 1726, died 1783).</text>
      {/* full scale */}
      <text x={L} y={196} fontFamily={FM} fontSize={14} fill={STEEL}>FULL SCALE · researcher-years</text>
      <rect x={xa(0)} y={214} width={xa(12000) - xa(0)} height={34} fill={EMBER} />
      <rect x={xa(12000)} y={214} width={xa(35000) - xa(12000)} height={34} fill="none" stroke={GOLD} strokeDasharray="4 3" />
      {[0, 10000, 20000, 30000].map((t) => <text key={t} x={xa(t)} y={272} textAnchor="middle" fontFamily={FM} fontSize={13} fill={STEEL}>{t.toLocaleString('en-GB')}</text>)}
      <text x={xa(12000)} y={206} textAnchor="middle" fontFamily={FM} fontSize={14} fill={EMBER}>12,000</text>
      <text x={xa(35000)} y={206} textAnchor="end" fontFamily={FM} fontSize={14} fill={GOLD}>35,000</text>
      <rect x={xa(0) - 0.5} y={208} width={Math.max(1.5, xa(57) - xa(0))} height={46} fill={PAPER} />
      <rect x={xa(0) - 2} y={206} width={xa(ZM) - xa(0) + 4} height={50} fill="none" stroke={PAPER} strokeOpacity={0.6} />
      {/* magnifier */}
      <path d={`M${xa(0) - 2},256 L${L},350 M${xa(ZM) + 2},256 L${R},350`} stroke={PAPER} strokeOpacity={0.3} />
      <text x={L} y={342} fontFamily={FM} fontSize={14} fill={STEEL}>MAGNIFIED ×50 · the first 700</text>
      <rect x={L} y={356} width={R - L} height={150} fill="none" stroke={PAPER} strokeOpacity={0.3} />
      <rect x={L} y={380} width={R - L} height={30} fill={EMBER} />
      <text x={R - 6} y={401} textAnchor="end" fontFamily={FM} fontSize={13} fill="#000" fontWeight={600}>… continues to 12,000 →</text>
      {[['Euler, ~57 years', 57], ['a 40-year career', 40], ['Riemann, ~20 years', 20]].map(([t, v], i) => (
        <g key={t as string}>
          <rect x={xz(0)} y={424 + i * 26} width={xz(v as number) - xz(0)} height={14} fill={PAPER} fillOpacity={1 - i * 0.25} />
          <text x={xz(v as number) + 8} y={436 + i * 26} fontFamily={FN} fontSize={15} fill={PAPER}>{t}</text>
        </g>
      ))}
      {[0, 100, 200, 300, 400, 500, 600, 700].map((t) => <text key={t} x={xz(t)} y={526} textAnchor="middle" fontFamily={FM} fontSize={12} fill={STEEL}>{t}</text>)}
      {/* the count, as Euler-lives laid end to end */}
      <text x={26} y={600} fontFamily={FN} fontSize={20} fill={PAPER}>Laid end to end, the work is</text>
      <text x={26} y={652} fontFamily={FM} fontSize={44} fill={EMBER}>210</text>
      <text x={130} y={652} fontFamily={FN} fontSize={18} fill={EMBER}>Euler working lives (12,000)</text>
      <text x={26} y={712} fontFamily={FM} fontSize={44} fill={GOLD}>614</text>
      <text x={130} y={712} fontFamily={FN} fontSize={18} fill={GOLD}>at the high estimate (35,000)</text>
      {Array.from({length: 614}).map((_, i) => (
        <line key={i} x1={26 + (i % 123) * 3.88} x2={26 + (i % 123) * 3.88} y1={746 + Math.floor(i / 123) * 22} y2={762 + Math.floor(i / 123) * 22}
          stroke={i < 210 ? EMBER : GOLD} strokeOpacity={i < 210 ? 1 : 0.55} strokeWidth={1.6} />
      ))}
      <text x={26} y={H - 14} fontFamily={FN} fontSize={13.5} fill={STEEL}>Binder's estimate for the 88 solved by AI or with it. Euler dates: standard biographies.</text>
    </Panel>
  );
};
