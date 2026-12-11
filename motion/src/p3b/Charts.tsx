// P3B charts. Kit grammar (ChartKit Title/Tag, Section A): black ground, crisp hairlines, direct labels, mono source bottom-left.
// Colour roles: ember = people (lives, years of life, waits), steel = neutral (mice). Linear axes. Measured solid; simulation and
// forecasts dashed from the "Dec 2026 · today" marker. Every value lands on its word (times are Part-local seconds, see P3B.tsx).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {EMBER, EMBER_D, clamp, fade, snap} from './kit';
import {interpolate} from 'remotion';
import q from './data/averted.json';
import le from './data/lifeexp.json';

const useT = (at: number) => useCurrentFrame() / FPS + at;               // Part-local time of this frame
const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 44} t={t} size={18} c={K.mist} mono />;
const TODAY = 2026 + 11 / 12;                                            // Dec 2026
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const EmberGrad: React.FC<{id: string; v?: boolean}> = ({id, v}) => <linearGradient id={id} x1="0" y1="0" x2={v ? '0' : '1'} y2={v ? '1' : '0'}>
  <stop offset="0" stopColor="#de531e" /><stop offset="0.5" stopColor="#ae2e1f" /><stop offset="1" stopColor="#6d241c" /></linearGradient>;

// L79 endometriosis: moved to EndoCalendar.tsx (Review 5, N42; the old bar chart with its hatched 7-10 year extension is gone, G1)

// ---------------- L81 the biggest killers: WHO Global Health Estimates 2021, heart disease and stroke lit, 16 million ----------------
const CAUSES: [string, number, number][] = [['Ischaemic heart disease', 9.1, 145.5], ['Stroke', 7.0, 146.4], ['Chronic obstructive lung disease', 3.5, 147.25], ['Lower respiratory infections', 2.5, 147.45]];
export const Causes: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), l = 620, r = W - 480, xp = (v: number) => l + (v / 10) * (r - l), y0 = 300, bh = 96, gap = 44;
  const br = snap((s - 148.9) / 0.6);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><EmberGrad id="cg" /></defs>
    {CAUSES.map(([n, v, t], i) => { const k = snap((s - t) / 0.7), y = y0 + i * (bh + gap), lit = i < 2;
      return <g key={n} opacity={fade(s, t - 0.15, t + 0.1)}>
        <Tag x={l - 28} y={y + bh / 2 + 10} t={n} size={30} anchor="end" c={lit ? K.white : K.mist} />
        <rect x={l} y={y} width={(xp(v) - l) * k} height={bh} fill={lit ? 'url(#cg)' : '#2a1a14'} stroke={lit ? '#e46c26' : '#4a3328'} strokeWidth={lit ? 2 : 1} />
        <Tag x={xp(v) * 1 + 18 - (1 - k) * (xp(v) - l)} y={y + bh / 2 + 12} t={`${v.toFixed(1)} M`} size={30} c={lit ? K.white : K.mist} mono />
      </g>; })}
    {/* the two together */}
    <g opacity={br}>
      <path d={`M${xp(9.1) + 130},${y0} H${xp(9.1) + 150} V${y0 + 2 * bh + gap} H${xp(9.1) + 130}`} fill="none" stroke={K.white} strokeWidth={1.5} />
      <Tag x={xp(9.1) + 172} y={y0 + bh + gap / 2 + 10} t="16 million" size={44} />
      <Tag x={xp(9.1) + 172} y={y0 + bh + gap / 2 + 46} t="a year, together" size={22} c={K.mist} mono />
    </g>
    <line x1={l} x2={l} y1={y0 - 20} y2={y0 + 4 * (bh + gap)} stroke={K.line} strokeWidth={1.5} />
    <Src t="WHO Global Health Estimates, deaths in 2021 (COVID-19 not shown) · millions a year · linear axis" />
  </Svg><Title t="What kills the most people" sub="deaths a year, worldwide" /></AbsoluteFill>;
};

// ---------------- L85 deaths averted: simulation dashed from today, reaching 5.5 M a year only at the end of 2040; 37 M in total ----------------
const PTS = (q as [number, number][]).map(([yq, v]) => [yq + 0.25, v] as [number, number]);   // each quarter's rate at the quarter's end
export const Averted: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), P = {l: 230, r: W - 430, t: 250, b: 860}, X0 = 2024, X1 = 2041;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / 6) * (P.b - P.t);
  const end = interpolate(s, [193.3, 196.6], [TODAY, X1], {...clamp, easing: (u) => u * u * (3 - 2 * u)});
  const pts = [[TODAY, 0] as [number, number], ...PTS.filter(([x]) => x <= end)];
  const vAt = (x: number) => { let i = 0; while (i < PTS.length - 1 && PTS[i + 1][0] < x) i++; if (x <= PTS[0][0]) return PTS[0][1] * Math.max(0, (x - TODAY) / (PTS[0][0] - TODAY));
    const a = PTS[i], b = PTS[Math.min(i + 1, PTS.length - 1)]; return b[0] > a[0] ? lerp(a[1], b[1], Math.min(1, (x - a[0]) / (b[0] - a[0]))) : a[1]; };
  if (end > pts[pts.length - 1][0]) pts.push([end, vAt(end)]);
  const d = pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const fill = interpolate(s, [201.3, 202.95], [TODAY, X1], clamp), fp = [[TODAY, 0] as [number, number], ...PTS.filter(([x]) => x <= fill), [fill, vAt(fill)] as [number, number]];
  const area = fp.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('') + `L${xp(fill)},${yp(0)}Z`;
  let cum = 0; for (const [yq, v] of q as [number, number][]) if (yq + 0.25 <= fill + 1e-6) cum += v * 0.25;
  const lab = fade(s, 196.4, 196.9), lab2 = fade(s, 202.5, 202.95);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#de531e" stopOpacity={0.55} /><stop offset="1" stopColor="#6d241c" stopOpacity={0.25} /></linearGradient></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1, 2, 3, 4, 5].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" /><Tag x={P.l - 18} y={yp(v) + 7} t={`${v} M`} size={20} c={K.mist} anchor="end" mono /></g>)}
    {[2025, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    {/* today */}
    <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={K.white} strokeWidth={1} strokeDasharray="3 6" opacity={0.7} />
    <Tag x={xp(TODAY) - 12} y={P.t - 22} t="Dec 2026 · today" size={20} c={K.white} anchor="end" mono />
    <line x1={xp(X1)} x2={xp(X1)} y1={P.b - 8} y2={P.b + 8} stroke={K.mist} />
    <Tag x={xp(X1)} y={P.b + 70} t="end of 2040" size={20} c={K.mist} anchor="middle" mono />
    {fill > TODAY && <path d={area} fill="url(#ag)" />}
    <path d={d} fill="none" stroke={EMBER} strokeWidth={3.5} strokeDasharray="14 9" />
    <g opacity={lab}><circle cx={xp(X1)} cy={yp(PTS[PTS.length - 1][1])} r={7} fill={EMBER} />
      <Tag x={xp(X1) + 22} y={yp(5.49) + 12} t="5.5 million" size={42} />
      <Tag x={xp(X1) + 22} y={yp(5.49) + 46} t="a year, by the end of 2040" size={22} c={K.mist} mono /></g>
    {fill > TODAY + 0.5 && <g>
      <Tag x={xp(2035.6)} y={yp(1.25)} t={`${Math.round(cum * 10) / 10 >= 36.75 ? '37' : cum.toFixed(1)} million`} size={56} anchor="middle" c={K.white} />
      <Tag x={xp(2035.6)} y={yp(1.25) + 40} t="deaths averted, 2027 to 2040" size={22} anchor="middle" c={lab2 > 0.5 ? K.white : K.mist} mono />
    </g>}
    <Src t="Simulation · typical good run (medoid) · not a forecast · deaths averted a year, by quarter · total 36.8 million, 2027 to end-2040" />
  </Svg><Title t="Deaths averted" sub="people alive each year who would otherwise have died · simulation dashed from today" /></AbsoluteFill>;
};

// ---------------- L85 life expectancy: measured world (UN WPP via OWID) solid; on course (WPP 2024 medium) dotted; forecast band dashed ----------------
export const LifeExp: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), P = {l: 230, r: W - 560, t: 250, b: 860}, z = snap((s - 206.7) / 1.1);
  const X0 = lerp(1950, 2000, z), X1 = 2041, Y0 = lerp(45, 62, z), Y1 = 80;                 // linear zoom onto the recent years
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - Y0) / (Y1 - Y0)) * (P.b - P.t);
  const meas = (le as [number, number][]).filter(([y]) => y >= 1950);
  const mEnd = interpolate(s, [205.4, 206.7], [1950, 2023], clamp);
  const md = meas.filter(([y]) => y <= mEnd && y >= X0 - 1).map(([y, v], i) => `${i ? 'L' : 'M'}${xp(Math.max(y, X0)).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  // UN WPP 2024 medium: 73.3 in 2024 -> 77.4 in 2050 (linear between); today (Dec 2026) ~73.8
  const wpp = (y: number) => 73.3 + ((y - 2024) / 26) * (77.4 - 73.3), now = wpp(TODAY);
  const f = snap((s - 207.1) / 1.0), c = snap((s - 209.9) / 1.1);
  const fx = lerp(TODAY, 2041, f), cx = lerp(2023, 2041, c);
  const gap = fade(s, 211.0, 211.5), xe = xp(2041);
  const ticksY = z < 0.5 ? [50, 60, 70, 80] : [65, 70, 75, 80], ticksX = z < 0.5 ? [1950, 1970, 1990, 2010, 2030] : [2000, 2010, 2020, 2030, 2040];
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><clipPath id="lec"><rect x={P.l} y={0} width={W} height={P.b} /></clipPath></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {ticksY.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" /><Tag x={P.l - 18} y={yp(v) + 7} t={`${v}`} size={20} c={K.mist} anchor="end" mono /></g>)}
    {ticksX.map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={K.white} strokeWidth={1} strokeDasharray="3 6" opacity={0.7} />
    <Tag x={xp(TODAY) - 12} y={P.t - 22} t="Dec 2026 · today" size={20} anchor="end" mono />
    <g clipPath="url(#lec)"><path d={md} fill="none" stroke={EMBER} strokeWidth={3.5} /></g>
    {mEnd > 2022 && <Tag x={xp(2023) + 16} y={yp(73.17) + 46} t="73 years · 2023" size={26} />}
    {/* forecast band: +3 to +4 years over today by 2040 */}
    {f > 0 && <path d={`M${xp(TODAY)},${yp(now)} L${xp(fx)},${yp(now + 4 * (fx - TODAY) / (2041 - TODAY))} L${xp(fx)},${yp(now + 3 * (fx - TODAY) / (2041 - TODAY))} Z`} fill="rgba(228,108,38,0.28)" stroke={EMBER} strokeWidth={2} />}
    {f > 0.9 && <><Tag x={xe + 60} y={yp(now + 3.5) + 4} t="3 to 4 years more" size={36} /><Tag x={xe + 60} y={yp(now + 3.5) + 36} t="this film's forecast, 2040" size={20} c={K.mist} mono /></>}
    {/* on course */}
    {c > 0 && <path d={`M${xp(2023)},${yp(73.17)} L${xp(cx)},${yp(wpp(cx))}`} fill="none" stroke="#AFB7C2" strokeWidth={2.5} strokeDasharray="2 7" strokeLinecap="round" />}
    {c > 0.9 && <Tag x={xe + 60} y={yp(wpp(2041)) + 62} t={`on course · ${wpp(2040).toFixed(1)} (UN)`} size={22} c="#AFB7C2" mono />}
    <g opacity={gap}><path d={`M${xe + 14},${yp(wpp(2041))} h14 V${yp(now + 3)} h-14`} fill="none" stroke={K.white} strokeWidth={1.5} />
      <Tag x={xe + 40} y={(yp(wpp(2041)) + yp(now + 3)) / 2 + 30} t="" size={22} mono /></g>
    <g opacity={gap}><Tag x={xe + 60} y={yp(wpp(2041)) + 96} t="about 1 year apart" size={22} mono /></g>
    <Src t="Measured: UN World Population Prospects 2024 via Our World in Data · on course: WPP 2024 medium variant (73.3 in 2024, 77.4 in 2050) · axes zoom, linear" />
  </Svg><Title t="Life expectancy at birth, world" sub="years · measured solid · forecast dashed from today" /></AbsoluteFill>;
};

// ---------------- L87 old mice: remaining lifespan 8.9 -> 18.5 weeks (Macip et al. 2024) ----------------
export const Mice: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), l = 520, r = W - 360, xp = (v: number) => l + (v / 20) * (r - l), y1 = 420, y2 = 620, bh = 100;
  const a = snap((s - 233.6) / 0.7), b = interpolate(s, [235.4, 238.1], [0, 1], {...clamp, easing: (u) => 1 - Math.pow(1 - u, 3)});
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={l} x2={r} y1={800} y2={800} stroke={K.line} strokeWidth={1.5} />
    {[0, 5, 10, 15, 20].map((v) => <Tag key={v} x={xp(v)} y={840} t={`${v} wks`} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={l - 28} y={y1 + bh / 2 + 10} t="untreated" size={32} anchor="end" c={K.mist} />
    <rect x={l} y={y1} width={(xp(8.86) - l) * a} height={bh} fill="#3b4250" stroke="#7A8498" strokeWidth={1.5} />
    {a > 0.9 && <Tag x={xp(8.86) + 18} y={y1 + bh / 2 + 12} t="8.9 weeks" size={32} c={K.mist} />}
    <g opacity={fade(s, 235.2, 235.5)}>
      <Tag x={l - 28} y={y2 + bh / 2 + 10} t="gene therapy" size={32} anchor="end" />
      <rect x={l} y={y2} width={(xp(18.5) - l) * b} height={bh} fill="#7A8498" stroke="#AFB7C2" strokeWidth={1.5} />
      <line x1={xp(8.86)} x2={xp(8.86)} y1={y2 - 10} y2={y2 + bh + 10} stroke={K.white} strokeDasharray="3 5" opacity={b > 0.46 ? 0.8 : 0} />
      {b > 0.98 && <Tag x={xp(18.5) + 18} y={y2 + bh / 2 + 12} t="18.5 weeks" size={32} />}
    </g>
    <g opacity={fade(s, 238.1, 238.5)}><Tag x={xp(18.5) + 18} y={y2 + bh / 2 + 52} t="about double" size={24} c={K.white} mono /></g>
    <Src t="Macip et al. 2024, Cellular Reprogramming · mice treated at 124 weeks old · median remaining lifespan · one small study" />
  </Svg><Title t="Very old mice: life remaining" sub="weeks, from the start of treatment" /></AbsoluteFill>;
};

// ---------------- L87 close: cancer cure vs slowing ageing (estimates) -> the Gap Ruler runs past its right edge for the first time ----------------
export const Ageing: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), l = 760, r = W - 260, xp = (v: number) => l + (v / 16) * (r - l), bh = 84;
  const up = snap((s - 255.0) / 1.2), lift = -110 * up;
  const y1 = 400 + lift, y2 = 540 + lift;
  const a = snap((s - 249.2) / 0.7), b = interpolate(s, [250.3, 252.6], [0, 1], {...clamp, easing: (u) => 1 - Math.pow(1 - u, 3)});
  // the Gap Ruler (Part One style): 2026 -> 2042, the gap bar from late 2028 to 2041; then it runs on past the edge
  const X0 = 2026, X1 = 2042, rl = 160, rr = W - 160, ry = 800, rx = (y: number) => rl + ((y - X0) / (X1 - X0)) * (rr - rl);
  const ro = fade(s, 255.2, 256.0), ext = snap((s - 256.9) / 1.0), mk = snap((s - 257.85) / 0.6);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><EmberGrad id="bg" /></defs>
    <g opacity={a}><Tag x={l - 28} y={y1 + bh / 2 + 10} t="curing cancer outright" size={30} anchor="end" c={K.mist} />
      <rect x={l} y={y1} width={(xp(2.5) - l) * a} height={bh} fill="#2a1a14" stroke="#ae2e1f" strokeWidth={1.5} />
      <Tag x={xp(2.5) + 18} y={y1 + bh / 2 + 11} t="+2 to 3 years" size={30} c={K.mist} /></g>
    <g opacity={fade(s, 249.6, 249.9)}><Tag x={l - 28} y={y2 + bh / 2 + 10} t="slowing ageing by a quarter" size={30} anchor="end" />
      <rect x={l} y={y2} width={(xp(15) - l) * b} height={bh} fill="url(#bg)" stroke="#e46c26" strokeWidth={2} />
      {b > 0.97 && <Tag x={xp(15) + 18} y={y2 + bh / 2 + 11} t="+15 years" size={36} />}</g>
    <g opacity={ro} stroke={K.white} strokeWidth={1.5}>
      <line x1={rl} x2={rr + (W + 40 - rr) * ext} y1={ry} y2={ry} strokeOpacity={0.6} />
      {Array.from({length: X1 - X0 + 1 + Math.round(ext * 4)}, (_, i) => X0 + i).map((y) => rx(y) < W + 20 && <line key={y} x1={rx(y)} x2={rx(y)} y1={ry - (y % 5 === 0 ? 14 : 7)} y2={ry + (y % 5 === 0 ? 14 : 7)} strokeOpacity={0.7} />)}
      <rect x={rx(2028.8)} y={ry - 3} width={(rx(2041.1) - rx(2028.8)) * fade(s, 255.5, 256.6)} height={6} fill="#D03A1F" stroke="none" />
    </g>
    <g opacity={ro} fontFamily={F_MACHINE}>
      {[2026, 2030, 2035, 2040].map((y) => <text key={y} x={rx(y)} y={ry + 64} textAnchor="middle" fill={K.mist} fontSize={22}>{y}</text>)}
      <text x={rx(2028.8)} y={ry - 62} textAnchor="middle" fill={K.white} fontSize={22}>thinking · late 2028</text>
      <text x={rx(2041.1)} y={ry - 62} textAnchor="end" fill={K.white} fontSize={22}>physical · 2041</text>
    </g>
    {mk > 0 && <g>
      <path d={`M${rx(2041.1) + 20},${ry} H${lerp(rx(2041.1) + 20, W - 70, mk)}`} stroke={EMBER} strokeWidth={6} strokeDasharray="14 9" />
      <polygon points={`${lerp(rx(2041.1) + 20, W - 70, mk)},${ry - 14} ${lerp(rx(2041.1) + 20, W - 70, mk) + 24},${ry} ${lerp(rx(2041.1) + 20, W - 70, mk)},${ry + 14}`} fill={EMBER} />
      <text x={W - 70} y={ry + 120} textAnchor="end" fill={K.white} fontFamily={F_MACHINE} fontSize={22} opacity={mk}>the payoff for most people alive today: after 2040</text>
    </g>}
    <Src t="Estimates · cancer: Olshansky, Carnes & Cassel, Science 1990 · slowing ageing: the film's arithmetic (adult ageing slowed by 25%) · ruler: simulation crossovers" />
  </Svg><Title t="Where the larger gains are" sub="years added to average life expectancy · estimates" /></AbsoluteFill>;
};
