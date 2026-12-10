// P4 fusion shots, in code.
//  Hot (L101 "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it."):
//    linear temperature bars: the Sun's core (~15 million °C) and a tokamak plasma (~150 million °C); the wall's melting point
//    (tungsten, 3,422 °C) is a hairline at this scale.
//  Steer (L101 "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control
//    systems."): the TCV tokamak's cross-section redrawn: a controller (the minds' inks, alive) sets 19 coil currents and the
//    plasma takes the shapes DeepMind and EPFL held with one learned controller (Degrave et al., Nature 2022): conventional,
//    elongated, negative triangularity, two droplets. Then the magnets, the wall materials and the controller light in turn.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {H, STEEL, STEEL_D, W, fade, hash, lerp, smooth, snap, useT} from './kit';

const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;

export const Hot: React.FC = () => {
  const s = useT(), P = {l: 560, r: W - 560, t: 250, b: 860}, Y1 = 160, yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const a = snap((s - 239.91) / 0.8), b = snap((s - 240.51) / 1.4), wall = fade(s, 242.91, 243.41);
  const bw = 220, xa = P.l + 60, xb = P.r - 60 - bw;
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[0, 50, 100, 150].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`${v}M °C`} size={20} c={K.mist} anchor="end" mono /></g>)}
    <rect x={xa} y={yp(15 * a)} width={bw} height={P.b - yp(15 * a)} fill={STEEL_D} />
    <Tag x={xa + bw / 2} y={P.b + 40} t="the Sun's core" size={28} anchor="middle" />
    <Tag x={xa + bw / 2} y={yp(15) - 20} t={a > 0.9 ? '~15 million °C' : ''} size={26} anchor="middle" mono />
    <rect x={xb} y={yp(150 * b)} width={bw} height={P.b - yp(150 * b)} fill={STEEL} />
    <Tag x={xb + bw / 2} y={P.b + 40} t="plasma in a tokamak" size={28} anchor="middle" c={b > 0 ? K.white : 'transparent'} />
    <Tag x={xb + bw / 2} y={yp(150) - 20} t={b > 0.9 ? '~150 million °C' : ''} size={26} anchor="middle" mono />
    <g opacity={wall}>
      <line x1={P.l - 30} x2={P.r + 30} y1={P.b - 1} y2={P.b - 1} stroke={K.white} strokeWidth={2} />
      <Tag x={P.r + 40} y={P.b - 30} t="the wall: tungsten melts" size={24} />
      <Tag x={P.r + 40} y={P.b - 2} t="at 3,422 °C, a hairline here" size={24} />
    </g>
  </Svg>
    <Title t="How hot" sub="temperature, million °C · linear" />
    <Svg><Src t="Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization) · tungsten melting point 3,422 °C" /></Svg>
  </AbsoluteFill>;
};

// Miller-shaped plasma boundary: major radius R0, minor a, elongation k, triangularity d; centre z
const shape = (R0: number, a: number, k: number, d: number, z: number, n = 72) =>
  Array.from({length: n + 1}, (_, i) => { const t = (i / n) * Math.PI * 2; return [R0 + a * Math.cos(t + Math.asin(Math.max(-0.9, Math.min(0.9, d))) * Math.sin(t)), z + k * a * Math.sin(t)] as [number, number]; });
type S = {a: number; k: number; d: number; two: number};
const SHAPES: S[] = [{a: 0.22, k: 1.3, d: 0.25, two: 0}, {a: 0.21, k: 2.2, d: 0.45, two: 0}, {a: 0.22, k: 1.5, d: -0.45, two: 0}, {a: 0.11, k: 1.2, d: 0.1, two: 1}];
const SNAMES = ['conventional', 'elongated', 'negative triangularity', 'two droplets'];

export const Steer: React.FC = () => {
  const s = useT();
  // shape schedule: hold, then snap (1.7 s each), from "steers plasma"
  const t = Math.max(0, s - 246.11), idx = Math.min(SHAPES.length - 1, Math.floor(t / 1.7)), nxt = Math.min(SHAPES.length - 1, idx + 1);
  const ku = idx === nxt ? 0 : snap(((t % 1.7) - 1.25) / 0.45);
  const A = SHAPES[idx], B = SHAPES[nxt], cur: S = {a: lerp(A.a, B.a, ku), k: lerp(A.k, B.k, ku), d: lerp(A.d, B.d, ku), two: lerp(A.two, B.two, ku)};
  // vessel geometry (metres, TCV-like: R 0.62-1.14 m, Z ±0.77 m) -> screen
  const sc = 460, cx = W / 2 - 160 - 0.88 * sc, cy = 610, X = (R: number) => cx + R * sc, Y = (Z: number) => cy - Z * sc;
  const path = (pts: [number, number][]) => pts.map(([R, Z], i) => `${i ? 'L' : 'M'}${X(R).toFixed(1)},${Y(Z).toFixed(1)}`).join('') + 'Z';
  const R0 = 0.88, mag = fade(s, 251.31, 251.71), mat = fade(s, 252.01, 252.41), ctl = fade(s, 253.21, 253.61);
  const ep = Math.floor(s / 0.5);
  // 16 shaping coils around the vessel + 3 central (TCV has 16 poloidal field coils plus ohmic coils)
  const coils: [number, number][] = [];
  for (let i = 0; i < 8; i++) { coils.push([0.5, -0.7 + i * 0.2]); coils.push([1.26, -0.7 + i * 0.2]); }
  const amps = coils.map((_, i) => 0.25 + 0.75 * hash(i, idx * 7 + (ku > 0.5 ? 3 : 0)));
  const plasmas = cur.two > 0.5 ? [shape(R0, cur.a, cur.k, cur.d, 0.24), shape(R0, cur.a, cur.k, cur.d, -0.24)] : [shape(R0, cur.a, cur.k, cur.d, 0)];
  const nodes = Array.from({length: 14}, (_, i) => [W - 520 + hash(i, 1) * 300, 330 + hash(i, 2) * 300] as [number, number]);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    {/* vessel wall (the materials) */}
    <rect x={X(0.62)} y={Y(0.77)} width={(1.14 - 0.62) * sc} height={1.54 * sc} fill="none" stroke={mat > 0 ? K.white : STEEL} strokeWidth={lerp(3, 7, mat)} />
    {/* coils (the magnets), sized by current */}
    {coils.map(([R, Z], i) => <rect key={i} x={X(R) - 22} y={Y(Z) - 22} width={44} height={44} fill={mag > 0 ? INKS[1] : STEEL_D} fillOpacity={0.15 + 0.7 * amps[i]} stroke={mag > 0 ? INKS[1] : STEEL} strokeWidth={1.5} />)}
    {/* the plasma: nested flux surfaces */}
    {plasmas.map((pts, j) => [1, 0.72, 0.45, 0.2].map((f, q) => <path key={`${j}_${q}`} d={path(pts.map(([R, Z]) => [R0 + (R - R0) * f, (j ? (cur.two > 0.5 ? -0.24 : 0) : (cur.two > 0.5 ? 0.24 : 0)) + (Z - (cur.two > 0.5 ? (j ? -0.24 : 0.24) : 0)) * f] as [number, number]))}
      fill={q === 0 ? 'rgba(255,61,127,0.16)' : 'none'} stroke={INKS[2]} strokeWidth={q === 0 ? 2.5 : 1} opacity={q === 0 ? 1 : 0.7} />))}
    <Tag x={X(1.26) + 50} y={Y(0) + 8} t={`${SNAMES[ku > 0.5 ? nxt : idx]}`} size={24} mono c={s > 245.91 ? K.white : 'transparent'} />
    {/* the controller: a small living ink network, relay lines to the coils every epoch */}
    <g opacity={fade(s, 245.51, 246.11)}>
      {nodes.map(([x, y], i) => nodes.slice(i + 1).map(([x2, y2], j) => hash(i * 31 + j, ep) > 0.8 && Math.hypot(x2 - x, y2 - y) < 200 ?
        <line key={`${i}_${j}`} x1={x} y1={y} x2={x2} y2={y2} stroke={INKS[1 + ((i + j + ep) % 6)]} strokeWidth={1} opacity={0.6} /> : null))}
      {nodes.map(([x, y], i) => <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill={INKS[1 + ((i + ep) % 6)]} />)}
      {[0, 1, 2].map((r) => { const ci = Math.floor(hash(r, ep) * coils.length), [x, y] = nodes[Math.floor(hash(r + 5, ep) * nodes.length)];
        return <line key={r} x1={x} y1={y} x2={X(coils[ci][0]) + 22} y2={Y(coils[ci][1])} stroke={INKS[1 + ((r + ep) % 6)]} strokeWidth={2} opacity={0.8} strokeDasharray="6 5" />; })}
      <rect x={W - 545} y={300} width={350} height={360} fill="none" stroke={ctl > 0 ? K.white : 'transparent'} strokeWidth={2} />
      <Tag x={W - 520} y={700} t="AI controller" size={26} />
      <Tag x={W - 520} y={730} t="sets 19 coil currents, 10,000 times a second" size={19} c={K.mist} mono />
    </g>
    <g opacity={mag}><Tag x={X(1.26) + 50} y={Y(0.7) + 8} t="the magnets" size={28} c={INKS[1]} /></g>
    <g opacity={mat}><Tag x={X(0.5) - 40} y={Y(0) + 8} t="the wall materials" size={28} anchor="end" /></g>
    <g opacity={ctl}><Tag x={W - 520} y={280} t="the control systems" size={28} /></g>
  </Svg>
    <Title t="AI already steers plasma" sub="TCV tokamak, Lausanne · cross-section, redrawn" />
    <Svg><Src t="Degrave et al., Nature 602, 414–419 (2022): a learned controller on the TCV tokamak (EPFL Swiss Plasma Center, DeepMind) held these plasma shapes · drawing illustrative" /></Svg>
  </AbsoluteFill>;
};
