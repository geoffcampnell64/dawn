// P3B charts. Kit grammar (ChartKit Title/Tag, Section A): black ground, crisp hairlines, direct labels, mono source bottom-left.
// Colour roles: ember = people (lives, years of life, waits), steel = neutral (mice). Linear axes. Measured solid; simulation and
// forecasts dashed from the "Dec 2026 · today" marker. Every value lands on its word (times are Part-local seconds, see P3B.tsx).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {EMBER, EMBER_D, ForecastTag, SimTag, Source, clamp, fade, smooth, snap, u01, useS, useT2} from './kit';
import {interpolate} from 'remotion';
import {w} from './time';
import q from './data/averted.json';
import le from './data/lifeexp.json';

const useT = (_at: number) => useS();               // Part-local time of this frame
const Src: React.FC<{t: string; top?: number}> = ({t, top}) => <Source t={t} top={top} />;                 // top-right, out of the subtitle band (G9)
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

// ---------------- L85 deaths averted (Review 6 + viz audit §2.3 C1): the simulation's quarterly rate (dashed, straight between its own quarters, from
// the today seam) builds the 37 M total as the area under it; then, beside it, one tall bar of every death the UN expects in 2040
// (80.0 M, WPP 2024 medium) from which the simulation's 5.5 M lift off: about 1 in 15. ----------------
const PTS = (q as [number, number][]).map(([yq, v]) => [yq + 0.25, v] as [number, number]);   // each quarter's rate at the quarter's end
const DEATHS_2040 = 79.95;                                                                       // UN WPP 2024 medium, world deaths in 2040 (millions)
export const Averted: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), s2 = useT2(), P = {l: 230, r: 1180, t: 250, b: 830}, X0 = 2024, X1 = 2041;   // s2: on twos, for the pens (C4, 14 Dec)
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / 6) * (P.b - P.t);
  const end = interpolate(s2, [193.3, 196.6], [TODAY, X1], {...clamp, easing: (u) => u * u * (3 - 2 * u)});
  // the line: straight between the run's own quarterly values (no smoothing), from zero at today
  const line = (upto: number) => { let d = `M${xp(TODAY)},${yp(0)}`; let px = TODAY, pv = 0;
    for (const [x, v] of PTS) { if (x <= TODAY) continue; if (x > upto) { const u = (upto - px) / (x - px); d += `L${xp(upto)},${yp(pv + (v - pv) * u)}`; break; } d += `L${xp(x)},${yp(v)}`; px = x; pv = v; } return d; };
  const fill = interpolate(s2, [201.3, 202.95], [TODAY, X1], clamp);
  let cum = 0; for (const [yq, v] of q as [number, number][]) if (yq + 0.25 <= fill + 1e-6) cum += v * 0.25;
  const lab = fade(s, 196.4, 196.9), lab2 = fade(s, 202.5, 202.95);
  // the 2040 bar: everyone expected to die that year; the averted 5.5 M lift off the top on "who would otherwise have died"
  const bar = fade(s, 196.9, 197.4), lift = smooth(u01(s, 198.2, 199.4)), BXl = 1360, BW = 120, bt = 230, bb = 830, by = (m: number) => bb - (m / DEATHS_2040) * (bb - bt);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#de531e" stopOpacity={0.55} /><stop offset="1" stopColor="#6d241c" stopOpacity={0.25} /></linearGradient></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1, 2, 3, 4, 5].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" /><Tag x={P.l - 18} y={yp(v) + 7} t={`${v} M`} size={20} c={K.mist} anchor="end" mono /></g>)}
    {[2025, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={K.white} strokeWidth={1} opacity={0.45} />
    <Tag x={xp(TODAY) - 12} y={P.t - 22} t="Dec 2026 · today" size={20} c={K.white} anchor="end" mono />
    {fill > TODAY && <path d={line(fill) + `L${xp(fill)},${yp(0)}Z`} fill="url(#ag)" />}
    {/* lift (#63): the lives averted glow at their edge, like a warm horizon (blurred ember along the curve) */}
    <defs><filter id="agGlow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="9" /></filter></defs>
    {fill > TODAY && <path d={line(fill)} fill="none" stroke="#FF8A4C" strokeWidth={16} opacity={0.4} filter="url(#agGlow)" />}
    <path d={line(end)} fill="none" stroke={EMBER} strokeWidth={3.5} strokeDasharray="14 9" />
    <g opacity={lab}><circle cx={xp(X1)} cy={yp(PTS[PTS.length - 1][1])} r={7} fill={EMBER} />
      <Tag x={xp(X1) - 14} y={yp(5.49) - 40} t="5.5 million a year" size={36} anchor="end" />
      <Tag x={xp(X1) - 14} y={yp(5.49) - 14} t="by the end of 2040" size={20} c={K.mist} anchor="end" mono /></g>
    {fill > TODAY + 0.5 && <g>
      <Tag x={xp(2035.2)} y={yp(1.25)} t={`${Math.round(cum * 10) / 10 >= 36.75 ? '37' : cum.toFixed(1)} million`} size={56} anchor="middle" c={K.white} />
      <Tag x={xp(2035.2)} y={yp(1.25) + 40} t="deaths averted, 2027 to 2040" size={22} anchor="middle" c={lab2 > 0.5 ? K.white : K.mist} mono />
    </g>}
    {/* the 2040 bar, on its own scale: a label says so (review #63: no dual scale without saying it) */}
    <g opacity={bar}>
      <Tag x={BXl + BW / 2} y={bt - 52} t="2040 · its own scale" size={22} c={K.white} anchor="middle" mono />
      <rect x={BXl} y={by(DEATHS_2040)} width={BW} height={bb - by(DEATHS_2040)} rx={4} fill="#3b4250" />
      <rect x={BXl + lift * 150} y={by(DEATHS_2040) - lift * 30} width={BW} height={by(DEATHS_2040 - 5.5) - by(DEATHS_2040)} rx={4} fill={EMBER} />
      <rect x={BXl} y={by(DEATHS_2040) + 2} width={BW} height={by(DEATHS_2040 - 5.5) - by(DEATHS_2040) - 2} rx={4} fill="#000" opacity={lift} />
      <Tag x={BXl + BW / 2} y={bb + 40} t="2040" size={20} c={K.mist} anchor="middle" mono />
      <Tag x={BXl - 18} y={by(40) + 8} t="80 million" size={30} anchor="end" />
      <Tag x={BXl - 18} y={by(40) + 36} t="deaths expected" size={18} c={K.mist} anchor="end" mono />
      <Tag x={BXl - 18} y={by(40) + 58} t="in 2040 (UN)" size={18} c={K.mist} anchor="end" mono />
    </g>
    <g opacity={lift}>
      <Tag x={BXl + 150 + BW + 16} y={by(DEATHS_2040) - 4} t="5.5 million alive" size={28} />
      <Tag x={BXl + 150 + BW + 16} y={by(DEATHS_2040) + 24} t="about 1 in 15" size={20} c={K.mist} mono />
    </g>
  </Svg><Src t="Simulation: typical good run (medoid), deaths averted a year by quarter, 2027–2040 · expected deaths 2040: UN WPP 2024 medium" /><Title t="Deaths averted" sub="people alive each year who would otherwise have died" /><SimTag at={193.3} /></AbsoluteFill>;
};

// ---------------- L85 life expectancy (viz audit §4 row 1): measured to 2023 (UN WPP 2024 via OWID) solid; on course (WPP 2024
// medium) dotted from the SAME knot; the film's forecast is a range band (+3 to +4 over today by 2040) that leaves the on-course line
// at today with gently curved edges and a dashed centre line. No gap, no jump. ----------------
const WPP: [number, number][] = [[2023, 73.17], [2024, 73.3], [2050, 77.4]];               // knot = last measured point; WPP medium after
const wpp = (y: number) => y <= 2024 ? 73.17 + (y - 2023) * (73.3 - 73.17) : 73.3 + ((y - 2024) / 26) * (77.4 - 73.3);
void WPP;
export const LifeExp: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), s2 = useT2(), P = {l: 230, r: W - 560, t: 250, b: 830}, z = snap((s - 206.7) / 1.1);   // s2: the pens on twos (C4); the zoom z on ones
  const X0 = lerp(1950, 2000, z), X1 = 2041, Y0 = lerp(45, 60, z), Y1 = 80;                 // linear zoom onto the recent years
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - Y0) / (Y1 - Y0)) * (P.b - P.t);
  const meas = (le as [number, number][]).filter(([y]) => y >= 1950);
  const mEnd = interpolate(s2, [205.4, 206.7], [1950, 2023], clamp);
  const md = meas.filter(([y]) => y <= mEnd && y >= X0 - 1).map(([y, v], i) => `${i ? 'L' : 'M'}${xp(Math.max(y, X0)).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const now = wpp(TODAY);
  const c = snap((s2 - 207.1) / 1.0), f = snap((s2 - 207.9) / 1.2);
  const cx = lerp(2023, 2041, c), fx = lerp(TODAY, 2041, f);
  // band edges: over on course from today, reaching +3 / +4 over today by 2040, with a gentle concave curve
  const band = (y: number, add: number) => { const u = Math.max(0, (y - TODAY) / (2040.92 - TODAY)); return wpp(y) + (now + add - wpp(2040.92)) * Math.pow(u, 0.8); };
  const N = 40, xs = Array.from({length: N + 1}, (_, i) => TODAY + (fx - TODAY) * (i / N));
  const upper = xs.map((x) => `${xp(x).toFixed(1)},${yp(band(x, 4)).toFixed(1)}`), lower = xs.slice().reverse().map((x) => `${xp(x).toFixed(1)},${yp(band(x, 3)).toFixed(1)}`);
  const mid = xs.map((x, i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(band(x, 3.5)).toFixed(1)}`).join('');
  const gap = fade(s, 211.0, 211.5), xe = xp(2041);
  const ticksY = z < 0.5 ? [50, 60, 70, 80] : [60, 65, 70, 75, 80], ticksX = z < 0.5 ? [1950, 1970, 1990, 2010, 2030] : [2000, 2010, 2020, 2030, 2040];
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><clipPath id="lec"><rect x={P.l} y={0} width={W} height={P.b} /></clipPath></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {ticksY.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" /><Tag x={P.l - 18} y={yp(v) + 7} t={`${v}`} size={20} c={K.mist} anchor="end" mono /></g>)}
    {ticksX.map((y) => <Tag key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={K.mist} anchor="middle" mono />)}
    <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={K.white} strokeWidth={1} opacity={0.45} />
    <Tag x={xp(TODAY) - 12} y={P.t - 22} t="Dec 2026 · today" size={20} anchor="end" mono />
    {/* sparkle (#64): the years a life holds, filled warm under the measured line (ember fading toward the axis), the edge glowing:
        the line's height reads as how far into a life people get */}
    <defs><linearGradient id="leYears" gradientUnits="userSpaceOnUse" x1={0} y1={P.t} x2={0} y2={P.b}><stop offset="0" stopColor={EMBER} stopOpacity={0.5} /><stop offset="1" stopColor={EMBER} stopOpacity={0.03} /></linearGradient>
      <filter id="leGlow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="7" /></filter></defs>
    {md && <g clipPath="url(#lec)"><path d={md + `L${xp(Math.min(mEnd, 2023)).toFixed(1)},${P.b} L${xp(Math.max(X0, 1950)).toFixed(1)},${P.b} Z`} fill="url(#leYears)" />
      <path d={md} fill="none" stroke="#FF9A5A" strokeWidth={12} opacity={0.35} filter="url(#leGlow)" /></g>}
    <g clipPath="url(#lec)"><path d={md} fill="none" stroke={EMBER} strokeWidth={3.5} /></g>
    {mEnd > 2022 && <Tag x={xp(2023) - 14} y={yp(73.17) - 26} t="73.2 · 2023, measured" size={24} anchor="end" />}
    {/* on course: from the measured knot */}
    {c > 0 && <path d={`M${xp(2023)},${yp(73.17)} L${xp(Math.min(cx, 2024))},${yp(wpp(Math.min(cx, 2024)))} L${xp(cx)},${yp(wpp(cx))}`} fill="none" stroke="#AFB7C2" strokeWidth={2.5} strokeDasharray="2 7" strokeLinecap="round" />}
    {c > 0.9 && <Tag x={xe + 30} y={yp(wpp(2041)) + 30} t={`UN on course · ${wpp(2040).toFixed(1)}`} size={22} c="#AFB7C2" mono />}
    {/* the film's forecast: a range band from today, dashed centre */}
    {f > 0 && <><polygon points={[...upper, ...lower].join(' ')} fill="rgba(228,108,38,0.22)" /><path d={mid} fill="none" stroke={EMBER} strokeWidth={3.5} strokeDasharray="14 9" /></>}
    {f > 0.9 && <><Tag x={xe + 30} y={yp(now + 3.5) - 6} t="3 to 4 years more" size={36} /><Tag x={xe + 30} y={yp(now + 3.5) + 24} t="than today, by 2040 · forecast" size={20} c={K.mist} mono /></>}
    <g opacity={gap}><path d={`M${xe + 10},${yp(wpp(2041))} h10 V${yp(now + 3.5)} h-10`} fill="none" stroke={K.white} strokeWidth={1.5} />
      <Tag x={xe + 30} y={yp(wpp(2041)) + 62} t="about 1 year more than on course" size={22} mono /></g>
  </Svg><Src t="Measured: UN World Population Prospects 2024 via Our World in Data (to 2023) · on course: WPP 2024 medium variant · forecast: this film's scenario" /><Title t="Life expectancy at birth, world" sub="years (axis from 60) · measured solid · forecast dashed from today" /><ForecastTag at={207.9} /></AbsoluteFill>;
};

// ---------------- L87 very old mice (viz audit §2.3 D2): a mouse's whole life as a ruler, 0-150 weeks. Treated at 124 weeks;
// median remaining life 8.9 weeks untreated vs 18.5 weeks treated (Macip et al. 2024). Then a linear zoom onto the end. ----------------
export const Mice: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), z = smooth(u01(s, 237.4, 238.6)), A0 = lerp(0, 100, z), A1 = 150, l = 300, r = W - 240;
  const xp = (wk: number) => l + ((wk - A0) / (A1 - A0)) * (r - l), y1 = 430, y2 = 610;
  const life = interpolate(s, [233.2, 234.5], [0, 124], clamp), tr = fade(s, 234.4, 234.8), u = interpolate(s, [234.9, 235.9], [0, 1], clamp), t2 = interpolate(s, [237.5, 239.0], [0, 1], {...clamp, easing: (q) => 1 - Math.pow(1 - q, 3)});
  const Line: React.FC<{y: number; rem: number; c: string; g: number; lab: string; sub: string}> = ({y, rem, c, g, lab, sub}) => <g>
    <line x1={xp(Math.max(A0, 0))} x2={xp(Math.max(A0, Math.min(124, life)))} y1={y} y2={y} stroke="#5d6470" strokeWidth={10} strokeLinecap="round" />
    {/* sparkle (#66): the rest of a life as a lit thread, glowing brighter toward its end */}
    {g > 0 && <><defs><linearGradient id={`th${y}`} gradientUnits="userSpaceOnUse" x1={xp(124)} y1={0} x2={xp(124 + rem)} y2={0}><stop offset="0" stopColor={c} stopOpacity={0.55} /><stop offset="1" stopColor={c} /></linearGradient>
      <filter id={`thg${y}`} x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="6" /></filter></defs>
      <line x1={xp(124)} x2={xp(124 + rem * g)} y1={y} y2={y} stroke={c} strokeWidth={22} strokeLinecap="round" opacity={0.35} filter={`url(#thg${y})`} />
      <line x1={xp(124)} x2={xp(124 + rem * g)} y1={y} y2={y} stroke={`url(#th${y})`} strokeWidth={10} strokeLinecap="round" /></>}
    {g > 0.98 && <><circle cx={xp(124 + rem)} cy={y} r={9} fill={c} /><Tag x={xp(124 + rem) + 22} y={y + 9} t={lab} size={30} c={c === '#9FE8FF' ? K.white : K.mist} /><Tag x={xp(124 + rem) + 22} y={y + 36} t={sub} size={18} c={K.mist} mono /></>}
  </g>;
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={l} x2={r} y1={760} y2={760} stroke={K.line} strokeWidth={1.5} />
    {[0, 25, 50, 75, 100, 110, 120, 125, 130, 140, 150].filter((v) => v >= A0 && (z > 0.5 || v % 25 === 0)).map((v) => <Tag key={v} x={xp(v)} y={800} t={`${v}`} size={20} c={K.mist} anchor="middle" mono />)}
    <Tag x={r} y={840} t="age in weeks · linear" size={20} c={K.mist} anchor="end" mono />
    <Tag x={l - 24} y={y1 + 10} t="untreated" size={28} anchor="end" c={K.mist} />
    <Tag x={l - 24} y={y2 + 10} t="gene therapy" size={28} anchor="end" />
    <Line y={y1} rem={8.86} c="#AFB7C2" g={u} lab="8.9 weeks more" sub="median" />
    <Line y={y2} rem={18.5} c="#9FE8FF" g={t2} lab="18.5 weeks more" sub="median · about double" />
    <g opacity={tr}><line x1={xp(124)} x2={xp(124)} y1={y1 - 70} y2={y2 + 40} stroke={K.white} strokeWidth={1.5} />
      <Tag x={xp(124) - 12} y={y1 - 80} t="treated at 124 weeks: very old for a mouse" size={22} anchor="end" mono /></g>
  </Svg><Src t={'Macip et al., "Gene therapy-mediated partial reprogramming extends lifespan and reverses age-related changes in aged mice", Cellular Reprogramming, 2024 · mice treated at 124 weeks · median remaining lifespan · one small study'} top={150} /><Title t="Remaining lifespan of very old mice" sub="weeks 100 to 150 of a mouse's life" /></AbsoluteFill>;
};

// ---------------- L87 close (viz audit §2.3 G1): a human life as a timeline, birth to 100. Today's average ~73 (world, 2023).
// A cancer cure adds a sliver (+2-3). Slowing ageing by a quarter adds +15 years at the end of the same life (14 Dec: it no longer
// stretches the earlier ages), most of them healthy. Then the Gap Ruler below: the payoff for most people alive today comes after 2040. ----------------
// Match cut into Part Four (12 Dec, docs/match_cuts_20261212.md; was a hard cut to the card): in the 2 s after the last word the chart
// clears (end-1.9 -> end-1.3) except its year axis, which slides and re-spaces (end-1.6 -> cut) into the Part card's Gap Ruler exactly
// as type/HeatFrames draws it at frame 0 with `carry` (y 810, 2026-2042 over x 160-1760, ticks 14/7, labels 26 px at y+64 in the card's
// dim ink); Part Four's planet then rises out of black under it (p4/PartCard enter.fade).
export const Ageing: React.FC<{at: number; end?: number}> = ({at, end = 1e9}) => {
  const s = useT(at), l = 230, r = W - 200, xp = (a: number) => l + (a / 100) * (r - l);
  const keep = 1 - fade(s, end - 1.9, end - 1.3), mr = smooth(u01(s, end - 1.6, end - 1 / FPS));
  const y1 = 300, y2 = 470, base = interpolate(s, [249.1, 250.2], [0, 73.2], clamp), st = smooth(u01(s, w('L87', 'fifteen') - 0.5, w('L87', 'fifteen') + 1.3));   // grows on "fifteen" (was 250.3-252.4)
  // 14 Dec notes (item 16, D10 A): the second life is the first one, unchanged (same milestones, nothing stretched), and the extra
  // years are ADDED at its end: 73.2 -> 88.2 grows on "fifteen", in a lighter warm tone (human years), labelled with the chart's number.
  const ext = 73.2 + 15 * st, ADD = '#F4A35E';
  const healthy = fade(s, w('L87', 'healthy') - 0.45, w('L87', 'healthy') + 0.05), ruler = fade(s, 255.0, 255.6), mk = snap((s - 256.8) / 0.9);
  const X0 = 2026, X1 = 2046, rl = 230, rr = W - 200, ry = 760, rx = (y: number) => rl + ((y - X0) / (X1 - X0)) * (rr - rl);
  const MS: [number, string][] = [[6, 'school'], [20, 'work'], [40, '40'], [50, '50'], [60, '60'], [70, '70']];
  // the year axis, morphing into the card's Gap Ruler (mr 0 -> 1)
  const cx = (y: number) => 160 + ((y - 2026) / 16) * (W - 320), mx = (y: number) => lerp(rx(y), cx(y), mr), my = lerp(ry, 810, mr);
  const axis = <g>
    <line x1={lerp(rl, 160, mr)} x2={lerp(rr, W - 160, mr)} y1={my} y2={my} stroke={K.white} strokeOpacity={0.6} strokeWidth={1.5} />
    {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((y) => { const tl = lerp(y % 5 === 0 ? 12 : 6, y % 5 === 0 ? 14 : 7, mr), past = y > 2042 ? 1 - fade(s, end - 1.6, end - 0.8) : 1;
      return <line key={y} x1={mx(y)} x2={mx(y)} y1={my - tl} y2={my + tl} stroke={K.white} strokeOpacity={0.7 * past} strokeWidth={1.5} />; })}
    {[2026, 2030, 2035, 2040, 2045].map((y) => <text key={y} x={mx(y)} y={my + lerp(40, 64, mr)} fill={K.mist} fontSize={lerp(20, 26, mr)} textAnchor="middle" fontFamily={F_MACHINE}
      letterSpacing={`${0.02 * mr}em`} stroke="#000" strokeOpacity={0.55 * mr} strokeWidth={4} strokeLinejoin="round" style={{paintOrder: 'stroke'}}
      opacity={y > 2042 ? 1 - fade(s, end - 1.6, end - 0.9) : 1}>{y}</text>)}
  </g>;
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <g opacity={keep}>
    <defs><EmberGrad id="bg" /></defs>
    {[0, 20, 40, 60, 80, 100].map((a) => <g key={a}><line x1={xp(a)} x2={xp(a)} y1={y1 - 60} y2={y2 + 60} stroke="rgba(255,255,255,0.06)" /><Tag x={xp(a)} y={y2 + 96} t={`${a}`} size={20} c={K.mist} anchor="middle" mono /></g>)}
    <Tag x={xp(100)} y={y2 + 126} t="age · linear" size={18} c={K.mist} anchor="end" mono />
    {/* today's average life */}
    <line x1={xp(0)} x2={xp(Math.max(0.01, base))} y1={y1} y2={y1} stroke={EMBER} strokeWidth={14} strokeLinecap="round" />
    {/* sparkle (#68): a life as a measuring rod: the ember bar gets a lit top edge and a shaded underside, like an enamelled ruler */}
    <line x1={xp(0) + 4} x2={xp(Math.max(0.01, base)) - 4} y1={y1 - 4} y2={y1 - 4} stroke="#FFD2A8" strokeWidth={2} strokeOpacity={0.55} />
    <line x1={xp(0) + 4} x2={xp(Math.max(0.01, base)) - 4} y1={y1 + 5} y2={y1 + 5} stroke="#000" strokeWidth={3} strokeOpacity={0.3} />
    <rect x={xp(73.2)} y={y1 - 7} width={xp(75.7) - xp(73.2)} height={14} fill="#AE2E1F" opacity={fade(s, 249.6, 250.0)} />
    <Tag x={xp(0)} y={y1 - 34} t="average life today · 73 years (world, 2023)" size={22} c={K.mist} mono />
    <Tag x={xp(75.9) + 14} y={y1 + 10} t="+2 to 3: curing cancer" size={28} c={K.mist} mono />
    {MS.map(([a, t]) => <g key={t} opacity={fade(s, 249.4, 249.8)}><line x1={xp(a)} x2={xp(a)} y1={y1 - 14} y2={y1 + 14} stroke={K.white} strokeWidth={1.5} /><Tag x={xp(a)} y={y1 + 40} t={t} size={18} anchor="middle" c={K.white} mono /></g>)}
    {/* slowing ageing by a quarter: the same milestones arrive later */}
    <g opacity={fade(s, 249.9, 250.3)}>
      <line x1={xp(0)} x2={xp(73.2)} y1={y2} y2={y2} stroke={EMBER} strokeWidth={14} strokeLinecap="round" />
      <line x1={xp(0) + 4} x2={xp(73.2) - 4} y1={y2 - 4} y2={y2 - 4} stroke="#FFD2A8" strokeWidth={2} strokeOpacity={0.55} />
      <line x1={xp(0) + 4} x2={xp(73.2) - 4} y1={y2 + 5} y2={y2 + 5} stroke="#000" strokeWidth={3} strokeOpacity={0.3} />
      {st > 0 && <line x1={xp(73.2)} x2={xp(ext)} y1={y2} y2={y2} stroke={ADD} strokeWidth={14} strokeLinecap="round" />}
      {st > 0 && <line x1={xp(73.2) + 4} x2={Math.max(xp(73.2) + 4, xp(ext) - 4)} y1={y2 - 4} y2={y2 - 4} stroke="#FFE3C4" strokeWidth={2} strokeOpacity={0.6} />}
      {MS.map(([a, t]) => <g key={t}><line x1={xp(a)} x2={xp(a)} y1={y2 - 14} y2={y2 + 14} stroke={K.white} strokeWidth={1.5} /><Tag x={xp(a)} y={y2 + 40} t={t} size={18} anchor="middle" c={K.white} mono /></g>)}
      <Tag x={xp(0)} y={y2 - 34} t="ageing slowed by a quarter" size={22} c={K.white} mono />
      {st > 0 && <g opacity={smooth(u01(st, 0.55, 1))}><Tag x={xp(ext) + 16} y={y2 + 10} t="+15 years" size={40} c={ADD} /></g>}
      <g opacity={healthy}><Tag x={xp(80.7)} y={y2 - 34} t="most of them healthy" size={22} c={ADD} anchor="middle" mono /></g>
    </g>
    </g>
    {/* the Gap Ruler: when the payoff arrives (its axis stays through the tail and becomes Part Four's card ruler) */}
    <g opacity={ruler}>{axis}</g>
    <g opacity={ruler * keep}>
      <line x1={rx(2026.92)} x2={rx(2026.92)} y1={ry - 30} y2={ry + 14} stroke={K.white} strokeOpacity={0.45} />
      <Tag x={rx(2026.92) + 10} y={ry - 34} t="Dec 2026 · today" size={19} mono />
    </g>
    {mk > 0 && <g opacity={keep}>
      <path d={`M${rx(2040.9)},${ry} H${lerp(rx(2040.9), rr, mk)}`} stroke={EMBER} strokeWidth={6} strokeDasharray="14 9" />
      {/* "the payoff, for most people alive today: after 2040" removed (labels audit REMOVE: the narration says it) */}
    </g>}
  </Svg><AbsoluteFill style={{opacity: keep}}><Src t="Estimates · cancer: Olshansky, Carnes & Cassel, Science 1990 · slowing ageing: the film's arithmetic (adult ageing slowed by 25%) · world life expectancy: UN WPP 2024" />
    <Title t="Where the larger gains are" sub="one human life, birth to 100" /><SimTag at={255.0} /></AbsoluteFill></AbsoluteFill>;
};
