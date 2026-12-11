// P4 fusion shots, in code.
//  Hot (L101 "The hard parts are holding a plasma many times hotter than the Sun's core and building walls that survive it."):
//    Geoff's plasma footage (F12) with a minimal linear comparison: a tokamak plasma (~150 million °C) vs the Sun's core (~15 million °C).
//  Steer (L101 "AI already steers plasma in experimental reactors, and ... designs the magnets, the materials and the control
//    systems."): the TCV tokamak's cross-section redrawn: a controller (the minds' inks, alive) sets 19 coil currents and the
//    plasma takes the shapes DeepMind and EPFL held with one learned controller (Degrave et al., Nature 2022): conventional,
//    elongated, negative triangularity, two droplets. Then the magnets, the wall materials and the controller light in turn.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import {Clip, H, STEEL, STEEL_D, Source, W, cue, fade, hash, lerp, smooth, snap, useT} from './kit';
import {F12_PLASMA} from './supplied';

const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;

export const Hot: React.FC = () => {
  // the plasma itself (Geoff's F12, src/p4/supplied.ts), with the temperature comparison kept minimal: two thin bars on one linear
  // scale, bottom-left, landing on "many times hotter" and "the Sun's core"
  const s = useT(), tP = cue('L101', 'many'), tS = cue('L101', "Sun's");
  const p = snap((s - tP) / 0.9), q = snap((s - tS) / 0.6), o = fade(s, tP - 0.2, tP + 0.3);
  const L = 600, x0 = 64, y0 = H - 210, px = (v: number) => (v / 150) * L;
  return <AbsoluteFill style={{background: '#000'}}>
    <Clip src={F12_PLASMA.src} from={F12_PLASMA.from} rate={F12_PLASMA.rate} push={0.05} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.62) 100%)', opacity: o}} />
    <Svg><g opacity={o}>
      <rect x={x0} y={y0} width={px(150 * p)} height={14} fill={STEEL} />
      <Tag x={x0} y={y0 - 14} t={p > 0.85 ? 'plasma in a tokamak  ~150 million °C' : ''} size={24} mono />
      <rect x={x0} y={y0 + 62} width={px(15 * q)} height={14} fill={STEEL_D} />
      <Tag x={x0} y={y0 + 48} t={q > 0.85 ? "the Sun's core  ~15 million °C" : ''} size={24} mono />
      <Tag x={x0 + L} y={y0 + 76} t="linear" size={16} c={K.mist} anchor="end" mono />
    </g></Svg>
    <Source t={`${F12_PLASMA.caption} · Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization)`} />
  </AbsoluteFill>;
};

// ---- Steer (Review 5 N54): a realistic tokamak cross-section (one poloidal plane, as in Degrave et al. 2022 for TCV): the
// D-shaped vacuum vessel with its first-wall tiles, the central solenoid on the inboard side, poloidal-field shaping coils round the
// vessel, the toroidal-field coil's D outside them. The plasma (deuterium glows pink-violet) is held and reshaped by an AI controller
// that reads the magnetic sensors and sets the coil currents. No network motif: the controller is one box with its sensor traces. ----
// Miller boundary: major radius R0, minor a, elongation k, triangularity d; centre z (metres)
const miller = (R0: number, a: number, k: number, d: number, z: number, n = 96) =>
  Array.from({length: n + 1}, (_, i) => { const t = (i / n) * Math.PI * 2; return [R0 + a * Math.cos(t + Math.asin(Math.max(-0.9, Math.min(0.9, d))) * Math.sin(t)), z + k * a * Math.sin(t)] as [number, number]; });
type S = {a: number; k: number; d: number; two: number; x: number};      // x: diverted (X-point below) 0..1
const SHAPES: S[] = [{a: 0.2, k: 1.35, d: 0.3, two: 0, x: 0}, {a: 0.19, k: 2.1, d: 0.45, two: 0, x: 1}, {a: 0.2, k: 1.5, d: -0.4, two: 0, x: 0}, {a: 0.11, k: 1.25, d: 0.15, two: 1, x: 0}];
const SNAMES = ['conventional', 'elongated, diverted', 'negative triangularity', 'two droplets'];
const VESSEL = miller(0.88, 0.27, 2.75, 0.32, 0, 140), VESSEL_O = miller(0.88, 0.31, 2.55, 0.3, 0, 140);
const R0 = 0.88;
// shaping coils: 16 round the vessel's outboard, top and bottom (TCV has 16 shaping coils); 6 solenoid segments inboard
const PF: [number, number][] = Array.from({length: 16}, (_, i) => { const t = -Math.PI / 2 - 1.25 + (i / 15) * (Math.PI + 2.5); const [R, Z] = [R0 + 0.42 * Math.cos(t + 0.3 * Math.sin(t)), 2.45 * 0.36 * Math.sin(t)]; return [Math.max(R, 0.62), Z] as [number, number]; });
const OH = Array.from({length: 6}, (_, i) => -0.66 + i * 0.264);
export const Steer: React.FC = () => {
  const s = useT();
  const t = Math.max(0, s - 246.11), idx = Math.min(SHAPES.length - 1, Math.floor(t / 1.7)), nxt = Math.min(SHAPES.length - 1, idx + 1);
  const ku = idx === nxt ? 0 : smooth(((t % 1.7) - 1.1) / 0.6);
  const A = SHAPES[idx], B = SHAPES[nxt], cur: S = {a: lerp(A.a, B.a, ku), k: lerp(A.k, B.k, ku), d: lerp(A.d, B.d, ku), two: lerp(A.two, B.two, ku), x: lerp(A.x, B.x, ku)};
  const sc = 470, cx = 640 - R0 * sc, cy = 590, X = (R: number) => cx + R * sc, Y = (Z: number) => cy - Z * sc;
  const path = (pts: [number, number][]) => pts.map(([R, Z], i) => `${i ? 'L' : 'M'}${X(R).toFixed(1)},${Y(Z).toFixed(1)}`).join('') + 'Z';
  const mag = fade(s, 251.31, 251.71), mat = fade(s, 252.01, 252.41), ctl = fade(s, 253.21, 253.61), on = fade(s, 245.11, 245.71);
  const amps = PF.map((_, i) => 0.25 + 0.75 * hash(i, idx * 7 + (ku > 0.5 ? 3 : 0)));
  const zs = cur.two > 0.5 ? [0.24, -0.24] : [0];
  const plasmas = zs.map((z) => miller(R0, cur.a, cur.k, cur.d, z));
  const flick = 0.92 + 0.08 * Math.sin(s * 23) * Math.sin(s * 7.1);
  // diverted shape: X-point under the plasma, two legs to the divertor tiles on the vessel floor
  const xp: [number, number] = [R0 + cur.d * 0.05, -cur.k * cur.a - 0.07];
  const ctrlX = 1270, ctrlY = 380, ctrlW = 480, ctrlH = 300;
  const sens = Array.from({length: 4}, (_, j) => Array.from({length: 60}, (_, i) => `${i ? 'L' : 'M'}${ctrlX + 30 + i * 7},${ctrlY + 70 + j * 48 + 14 * Math.sin(i * 0.4 + s * 6 + j * 1.7) * (0.4 + 0.6 * hash(j, idx))}`).join(''));
  return <AbsoluteFill style={{background: '#0B1119'}}><Svg>
    <defs>
      <radialGradient id="plg"><stop offset="0" stopColor="#FFD6F5" stopOpacity={0.95} /><stop offset="0.45" stopColor="#E88AF0" stopOpacity={0.6} /><stop offset="1" stopColor="#9A4FD8" stopOpacity={0.15} /></radialGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
    </defs>
    <g opacity={on}>
      {/* toroidal-field coil (one of many, round the torus): a thick D outside everything */}
      <path d={path(miller(0.92, 0.62, 1.55, 0.35, 0, 140))} fill="none" stroke="#5B4632" strokeWidth={26} opacity={0.9} />
      <path d={path(miller(0.92, 0.62, 1.55, 0.35, 0, 140))} fill="none" stroke="#B07A45" strokeWidth={1.2} opacity={0.6} />
      {/* central solenoid */}
      {OH.map((z, i) => <rect key={i} x={X(0.36)} y={Y(z + 0.12)} width={0.1 * sc} height={0.24 * sc} fill="#3A2A1C" stroke="#B07A45" strokeWidth={1.2} />)}
      {/* vacuum vessel: double wall; first-wall tiles; the materials light on "materials" */}
      <path d={path(VESSEL_O) + path(VESSEL)} fill="#2A323C" fillRule="evenodd" stroke="#8D99A6" strokeWidth={1.2} />
      {VESSEL.filter((_, i) => i % 4 === 0).map(([R, Z], i) => <circle key={i} cx={X(R)} cy={Y(Z)} r={2.4} fill={mat > 0 ? '#FFFFFF' : '#8D99A6'} opacity={0.6 + 0.4 * mat} />)}
      <path d={path(VESSEL)} fill="none" stroke={mat > 0 ? '#FFFFFF' : '#AEB8C4'} strokeWidth={lerp(2, 5, mat)} />
      {/* shaping coils: fill = current; cool while the controller sets them */}
      {PF.map(([R, Z], i) => <rect key={i} x={X(R) - 17} y={Y(Z) - 17} width={34} height={34} fill={COOL_C} fillOpacity={0.12 + 0.75 * amps[i]}
        stroke={mag > 0 ? '#FFFFFF' : '#B07A45'} strokeWidth={mag > 0 ? 2.5 : 1.5} />)}
      {/* the plasma: glow, nested flux surfaces, the last closed surface bright */}
      {plasmas.map((pts, j) => <g key={j}>
        <path d={path(pts)} fill="url(#plg)" opacity={0.85 * flick} filter="url(#glow)" />
        {[1, 0.75, 0.5, 0.25].map((f, q) => <path key={q} d={path(pts.map(([R, Z]) => [R0 + (R - R0) * f, zs[j] + (Z - zs[j]) * f] as [number, number]))}
          fill={q === 0 ? 'rgba(232,138,240,0.22)' : 'none'} stroke={q === 0 ? '#FFE3FA' : '#F0A6F2'} strokeWidth={q === 0 ? 2.2 : 1} opacity={q === 0 ? 0.95 : 0.55} />)}
      </g>)}
      {cur.x > 0.05 && <g opacity={cur.x}>
        <path d={`M${X(xp[0])},${Y(xp[1])} L${X(xp[0] - 0.1)},${Y(-0.74)} M${X(xp[0])},${Y(xp[1])} L${X(xp[0] + 0.12)},${Y(-0.73)}`} stroke="#F0A6F2" strokeWidth={2} fill="none" />
        <circle cx={X(xp[0])} cy={Y(xp[1])} r={4} fill="#FFE3FA" /></g>}
      <Tag x={X(1.3) + 30} y={Y(0) + 8} t={SNAMES[ku > 0.5 ? nxt : idx]} size={24} mono c={s > 245.91 ? '#FFE3FA' : 'transparent'} />
      <Tag x={X(0.41)} y={Y(-0.82) + 50} t="central solenoid" size={18} anchor="middle" c={K.mist} mono />
    </g>
    {/* the controller: magnetic sensors in, coil currents out, 10,000 times a second */}
    <g opacity={fade(s, 245.51, 246.11)}>
      <rect x={ctrlX} y={ctrlY} width={ctrlW} height={ctrlH} fill="#0F1A24" stroke={ctl > 0 ? '#FFFFFF' : COOL_C} strokeWidth={ctl > 0 ? 3 : 1.5} />
      <Tag x={ctrlX + 30} y={ctrlY + 40} t="magnetic sensors" size={18} c={K.mist} mono />
      {sens.map((d, j) => <path key={j} d={d} fill="none" stroke={COOL_C} strokeWidth={1.6} opacity={0.85} />)}
      {PF.filter((_, i) => i % 3 === 0).map(([R, Z], i) => { const ph = (s * 2.2 + i * 0.23) % 1, x2 = X(R) + 17, y2 = Y(Z);
        return <g key={i}><path d={`M${ctrlX},${ctrlY + 40 + i * 44} C${ctrlX - 160},${ctrlY + 40 + i * 44} ${x2 + 160},${y2} ${x2},${y2}`} fill="none" stroke={COOL_C} strokeWidth={1.2} opacity={0.45} />
          <circle cx={lerp(ctrlX, x2, ph)} cy={lerp(ctrlY + 40 + i * 44, y2, ph * ph * (3 - 2 * ph))} r={3} fill={COOL_C} /></g>; })}
      <Tag x={ctrlX} y={ctrlY + ctrlH + 44} t="AI controller" size={30} />
      <Tag x={ctrlX} y={ctrlY + ctrlH + 76} t="sets 19 coil currents, 10,000 times a second" size={19} c={K.mist} mono />
    </g>
    <g opacity={mag}><Tag x={X(1.3) + 30} y={Y(0.55)} t="the magnets" size={28} c={K.white} /></g>
    <g opacity={mat}><Tag x={X(1.3) + 30} y={Y(-0.45)} t="the wall materials" size={28} /></g>
    <g opacity={ctl}><Tag x={ctrlX} y={ctrlY - 24} t="the control systems" size={28} /></g>
  </Svg>
    <Title t="AI already steers plasma" sub="a tokamak, cross-section · after TCV, Lausanne" />
    <Svg><Src t="Degrave et al., Nature 602, 414–419 (2022): one learned controller on the TCV tokamak (EPFL Swiss Plasma Center, DeepMind) held these plasma shapes · drawing simplified" /></Svg>
  </AbsoluteFill>;
};
const COOL_C = '#3FA7C9';
