// P4 charts. Kit grammar (ChartKit Title/Tag/Svg): black ground, crisp hairlines, direct labels, mono source bottom-left.
// Colour roles: steel = neutral quantities (TW, $/W, km, Wh/kg); heat = the planet (CO2); the minds' inks = machines/compute.
// Linear axes only (zoom-outs and rescales instead of logs). Measured solid; simulation/projection dashed or outlined, from the
// "Dec 2026 · today" marker. Every value lands on its word (Part-time seconds from vo/P4/words.json); payoffs held.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import price from './price.json';
import sim from './sim.json';
import {H, HEAT, STEEL, STEEL_D, STEEL_DD, TODAY, W, clamp, fade, lerp, smooth, snap, useT} from './kit';

const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;
const Hatch: React.FC<{id: string; c: string}> = ({id, c}) => <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <line x1="0" y1="0" x2="0" y2="10" stroke={c} strokeWidth="2" strokeOpacity="0.45" /></pattern>;

// ---------------- 005-007 (L93) the bet: the race's natural gas power plants run 40 years; their CO2 stays for centuries ----------------
export const Bet: React.FC = () => {
  const s = useT();
  const z = smooth((s - 65.12) / 2.2);                                   // zoom out from 2020-2072 to 2020-2520 on "centuries"
  const X0 = 2020, X1 = lerp(2072, 2520, z), l = 180, r = W - 160;
  const xp = (y: number) => l + ((y - X0) / (X1 - X0)) * (r - l);
  const yA = 360, yB = 520, yC = 700, bh = 64;
  const ax = fade(s, 49.12, 49.72);
  const race = snap((s - 50.23) / 0.8);                                  // natural gas power plants built in the race, 2027-2030
  const clean = snap((s - 51.82) / 1.4), big = smooth((s - 56.54) / 1.0), fail = smooth((s - 58.33) / 0.6);
  const run = smooth((s - 61.47) / 2.2);                                 // the same plants run for 40 years
  const co2 = smooth((s - 64.61) / 1.4), co2far = smooth((s - 65.43) / 2.4);
  const ticks = z < 0.5 ? [2020, 2030, 2040, 2050, 2060, 2070] : [2100, 2200, 2300, 2400, 2500];
  const gasEnd = lerp(2030, 2070, run);
  const cEnd = lerp(2027, lerp(2070, 2520, co2far), co2);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><Hatch id="hs" c={STEEL} /><linearGradient id="co2" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor={HEAT.red} stopOpacity={0.95} /><stop offset="0.6" stopColor={HEAT.red} stopOpacity={0.7} /><stop offset="1" stopColor={HEAT.red} stopOpacity={0.35} /></linearGradient></defs>
    <g opacity={ax}>
      <line x1={l} x2={r} y1={840} y2={840} stroke={K.line} strokeWidth={1.5} />
      {ticks.map((y) => <g key={y} opacity={z < 0.5 ? 1 - z * 2 : z * 2 - 1}><line x1={xp(y)} x2={xp(y)} y1={832} y2={848} stroke={K.mist} />
        <Tag x={xp(y)} y={884} t={String(y)} size={20} c={K.mist} anchor="middle" mono /></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={250} y2={840} stroke={K.white} strokeWidth={1} strokeDasharray="3 6" opacity={0.7} />
      <Tag x={xp(TODAY) + 10} y={244} t="Dec 2026 · today" size={20} mono />
    </g>
    {/* A: natural gas power plants built for the race */}
    {race > 0 && <g>
      <rect x={xp(TODAY)} y={yA} width={(xp(lerp(TODAY, gasEnd, race)) - xp(TODAY))} height={bh} fill="url(#hs)" stroke={STEEL} strokeWidth={2} strokeDasharray="10 6" />
      <Tag x={xp(TODAY)} y={yA - 18} t="natural gas power plants built for the race" size={30} />
      {run > 0.05 && <Tag x={run > 0.98 ? xp(TODAY) : xp(gasEnd) + 16} y={run > 0.98 ? yA + bh + 34 : yA + 42} t={run > 0.98 ? 'still running in the 2070s: built to last about 40 years' : `${Math.round(gasEnd)}`} size={24} c={run > 0.98 ? K.white : K.mist} mono />}
    </g>}
    {/* B: the clean build-out that has to follow (illustrative, no number) */}
    {clean > 0 && <g opacity={1 - 0.7 * fail}>
      <rect x={xp(2030)} y={yB + bh / 2 - (bh / 2) * (1 + 0.9 * big)} width={(xp(2046) - xp(2030)) * clean} height={bh * (1 + 0.9 * big)} fill="none" stroke={INKS[5]} strokeWidth={2} strokeDasharray="10 6" />
      <Tag x={xp(2030)} y={yB + bh / 2 - (bh / 2) * (1 + 0.9 * big) - 16} t="the clean build-out that follows" size={30} />
      <Tag x={xp(2046) + 16} y={yB + bh / 2 + 10} t={fail > 0.5 ? "if it isn't fast and very large ..." : big > 0.5 ? 'fast and very large' : ''} size={24} c={K.mist} mono />
    </g>}
    {/* C: the carbon */}
    {co2 > 0 && <g>
      <rect x={xp(2027)} y={yC} width={xp(cEnd) - xp(2027)} height={bh} fill="url(#co2)" />
      <Tag x={xp(2027)} y={yC - 18} t="CO₂ from the takeoff" size={30} />
      <Tag x={Math.min(xp(cEnd) + 16, r - 520)} y={yC + bh + 40} t={co2far > 0.9 ? 'a large share is still in the air centuries later' : ''} size={26} c={K.white} />
    </g>}
  </Svg>
    <Title t="The bet" sub="natural gas now, clean later · illustrative timeline" />
    <Svg><Src t="Natural gas power plant design life ~40 years (IEA) · CO₂ lifetime: 15–40% of an emitted pulse remains after 1,000 years (IPCC AR6 WG1, ch. 5) · linear time axis, zoomed out" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 009 (L95) module price: draws forward 1975-2025, then the axis rescales to 2010-25; the 2021-22 rise stays ----------------
const PR = price as [number, number][];
export const Price: React.FC = () => {
  const s = useT();
  const z = smooth((s - 78.49) / 1.6);
  const X0 = lerp(1975, 2010, z), X1 = 2025.6, Y1 = lerp(140, 3, z);
  const P = {l: 230, r: W - 560, t: 250, b: 850};
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, Y1 * 1.15) / Y1) * (P.b - P.t);
  const end = lerp(1975, 2025, smooth((s - 75.31) / 2.8));
  const pts = PR.filter(([x]) => x <= end + 1e-6 && x >= X0 - 1);
  const d = pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const yt = z < 0.5 ? [0, 20, 40, 60, 80, 100, 120, 140] : [0, 0.5, 1, 1.5, 2, 2.5, 3];
  const xt = z < 0.5 ? [1975, 1985, 1995, 2005, 2015, 2025] : [2010, 2013, 2016, 2019, 2022, 2025];
  const to = z < 0.5 ? 1 - z * 2 : z * 2 - 1;
  const last = PR[PR.length - 1];
  const q = fade(s, 80.43, 80.94);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} opacity={fade(s, 73.25, 73.75)} />
    <g opacity={to * fade(s, 73.25, 73.75)}>
      {yt.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" />
        <Tag x={P.l - 16} y={yp(v) + 7} t={z < 0.5 ? `$${v}` : `$${v.toFixed(2)}`} size={20} c={K.mist} anchor="end" mono /></g>)}
      {xt.map((x) => <Tag key={x} x={xp(x)} y={P.b + 40} t={String(x)} size={20} c={K.mist} anchor="middle" mono />)}
    </g>
    <svg x={P.l} y={P.t - 60} width={P.r - P.l + 10} height={P.b - P.t + 61} viewBox={`${P.l} ${P.t - 60} ${P.r - P.l + 10} ${P.b - P.t + 61}`}>
      <path d={d} fill="none" stroke={STEEL} strokeWidth={3.5} />
    </svg>
    <g opacity={fade(s, 75.31, 75.72) * (1 - z)}><Tag x={xp(1975) + 18} y={yp(132.4) + 8} t="$132 per watt, 1975" size={30} /></g>
    {end > 2024.9 && <g opacity={fade(s, 77.86, 78.29)}>
      <circle cx={xp(last[0])} cy={yp(last[1])} r={7} fill={STEEL} />
      <Tag x={xp(last[0]) + 18} y={yp(last[1]) + (z > 0.5 ? 10 : -16)} t="$0.12, 2025" size={34} />
    </g>}
    <g opacity={fade(s, 79.68, 80.03)}>
      <Tag x={xp(2022) + 14} y={yp(0.367) - 24} t="2021–22: prices rose for a while" size={22} c={K.mist} mono />
    </g>
    <g opacity={q}>
      <Tag x={P.r + 40} y={330} t="“some of the lowest-cost" size={30} />
      <Tag x={P.r + 40} y={368} t="electricity ever seen”" size={30} />
      <Tag x={P.r + 40} y={406} t="IEA, World Energy Outlook 2020:" size={19} c={K.mist} mono />
      <Tag x={P.r + 40} y={430} t="solar in sunny places with" size={19} c={K.mist} mono />
      <Tag x={P.r + 40} y={454} t="low-cost finance" size={19} c={K.mist} mono />
    </g>
  </Svg>
    <Title t="The price of a solar panel" sub="US dollars per watt of module capacity, adjusted for inflation · linear axis" />
    <Svg><Src t="Solar PV module prices: IRENA and Nemet (2009), via Our World in Data · 2024 US$ per watt · axis rescaled to 2010–2025 (same data)" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 010 (L95) capacity bars to 3 TW, the ~1 TW of four years earlier, then one absolute bar of 2025 electricity ----------------
const CAP: [number, number][] = [[2010, 0.041], [2011, 0.071], [2012, 0.101], [2013, 0.139], [2014, 0.179], [2015, 0.230], [2016, 0.306], [2017, 0.405],
  [2018, 0.509], [2019, 0.627], [2020, 0.771], [2021, 0.942], [2022, 1.177], [2023, 1.624], [2024, 2.221], [2025, 2.85]];
export const Capacity: React.FC = () => {
  const s = useT();
  const sh = smooth((s - 91.07) / 1.0);                                   // the bars make room for the electricity bar
  const P = {l: 230, r: W - 380, t: 250, b: lerp(870, 560, sh)};
  const bw = (P.r - P.l) / CAP.length, Y1 = 3.3;
  const yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const three = fade(s, 88.47, 88.94);
  const grow = (i: number) => snap((s - (83.31 + i * 0.09)) / 0.45);
  const e = snap((s - 92.17) / 0.9), sol = snap((s - 93.09) / 0.6);
  const EL = {l: 230, r: W - 230, y: 760, h: 90}, TOT = 31500;            // world generation 2025, TWh (rounded estimate)
  const ex = (v: number) => EL.l + (v / 32000) * (EL.r - EL.l);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><Hatch id="hc" c={STEEL} /></defs>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[1, 2, 3].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`${v} TW`} size={20} c={K.mist} anchor="end" mono /></g>)}
    {CAP.map(([y, v], i) => { const g = grow(i), lit = three > 0 && (y === 2021 || y === 2025), est = y === 2025;
      return <g key={y}>
        <rect x={P.l + i * bw + bw * 0.16} y={yp(v * g)} width={bw * 0.68} height={P.b - yp(v * g)} fill={est ? 'url(#hc)' : lit ? STEEL : STEEL_DD}
          stroke={lit || est ? STEEL : 'none'} strokeWidth={2} strokeDasharray={est ? '6 4' : undefined} opacity={0.4 + 0.6 * g} />
        {(i % 3 === 0 || y === 2025) && <Tag x={P.l + (i + 0.5) * bw} y={P.b + 34} t={String(y)} size={19} c={K.mist} anchor="middle" mono />}
      </g>; })}
    {/* 3 TW passed in early 2026 */}
    <g opacity={fade(s, 84.75, 85.21)}>
      <line x1={P.l} x2={P.r + 40} y1={yp(3)} y2={yp(3)} stroke={K.white} strokeWidth={1.5} strokeDasharray="4 5" />
      <Tag x={P.r + 50} y={yp(3) + 8} t="3 TW" size={34} />
      <Tag x={P.r + 50} y={yp(3) + 38} t="passed, early 2026" size={20} c={K.mist} mono />
    </g>
    <g opacity={three}>
      <Tag x={P.l + 11.5 * bw} y={yp(0.942) - 18} t="~1 TW" size={28} anchor="middle" />
      <Tag x={P.l + 11.5 * bw} y={yp(0.942) - 50} t="early 2022" size={19} anchor="middle" c={K.mist} mono />
      <Tag x={P.r + 50} y={yp(3) + 84} t="three times as much as four years earlier" size={24} />
    </g>
    {/* one absolute bar: all the world's electricity in 2025, solar's part of it */}
    {e > 0 && <g opacity={fade(s, 92.07, 92.47)}>
      <Tag x={EL.l} y={EL.y - 22} t="all the world's electricity, 2025" size={30} />
      <rect x={EL.l} y={EL.y} width={(ex(TOT) - EL.l) * e} height={EL.h} fill={STEEL_DD} stroke={STEEL_D} strokeWidth={1} />
      {sol > 0 && <rect x={EL.l} y={EL.y} width={(ex(TOT * 0.086) - EL.l) * sol} height={EL.h} fill={STEEL} />}
      {[0, 10000, 20000, 30000].map((v) => <Tag key={v} x={ex(v)} y={EL.y + EL.h + 32} t={`${v / 1000}k TWh`} size={18} c={K.mist} anchor="middle" mono />)}
      <g opacity={fade(s, 93.45, 93.87)}><Tag x={ex(TOT * 0.086) + 16} y={EL.y + EL.h / 2 + 12} t="solar: under a tenth" size={32} c={K.white} /></g>
    </g>}
  </Svg>
    <Title t="The world's solar fleet" sub="installed capacity, end of each year · 2025 estimate hatched" />
    <Svg><Src t="Capacity: SolarPower Europe Global Market Outlook (DC), IRENA · 2025 and the 3 TW milestone are estimates · electricity 2025: Ember Global Electricity Review (rounded)" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 014b (L95) energy per kilogram: today's best cells, twice that by the mid-2030s (simulation) ----------------
export const WhKg: React.FC = () => {
  const s = useT(), l = 560, r = W - 380, xp = (v: number) => l + (v / 650) * (r - l), y1 = 380, y2 = 600, bh = 110;
  const a = snap((s - 124.67) / 0.8), b = snap((s - 125.63) / 1.1);
  const t1 = fade(s, 128.33, 128.75), t2 = fade(s, 130.53, 131.17);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={l} x2={l} y1={y1 - 40} y2={y2 + bh + 40} stroke={K.line} strokeWidth={1.5} />
    {[0, 100, 200, 300, 400, 500, 600].map((v) => <g key={v} opacity={fade(s, 123.05, 123.55)}><line x1={xp(v)} x2={xp(v)} y1={y2 + bh + 40} y2={y2 + bh + 52} stroke={K.mist} />
      <Tag x={xp(v)} y={y2 + bh + 84} t={String(v)} size={20} c={K.mist} anchor="middle" mono /></g>)}
    <g opacity={fade(s, 124.53, 124.83)}>
      <Tag x={l - 28} y={y1 + bh / 2 - 4} t="best cells today" size={32} anchor="end" />
      <Tag x={l - 28} y={y1 + bh / 2 + 28} t="lithium-ion, in production" size={19} anchor="end" c={K.mist} mono />
      <rect x={l} y={y1} width={(xp(300) - l) * a} height={bh} fill={STEEL} opacity={0.85} />
      <Tag x={xp(300 * a) + 18} y={y1 + bh / 2 + 12} t="~300 Wh/kg" size={34} mono />
    </g>
    <g opacity={fade(s, 125.49, 125.83)}>
      <Tag x={l - 28} y={y2 + bh / 2 - 4} t="mid-2030s" size={32} anchor="end" />
      <Tag x={l - 28} y={y2 + bh / 2 + 28} t="simulation" size={19} anchor="end" c={K.mist} mono />
      <rect x={l} y={y2} width={(xp(600) - l) * b} height={bh} fill="none" stroke={STEEL} strokeWidth={2.5} strokeDasharray="12 7" />
      <Tag x={xp(600 * b) + 18} y={y2 + bh / 2 + 12} t="~600 Wh/kg  × 2" size={34} mono />
    </g>
    <g><Tag x={xp(600) - 10} y={y2 - 64} t="enough for electric long-haul trucks" size={26} anchor="end" c={t1 > 0.5 ? K.white : 'transparent'} />
      <Tag x={xp(600) - 10} y={y2 - 28} t="and robots that work a full shift" size={26} anchor="end" c={t2 > 0.5 ? K.white : 'transparent'} /></g>
  </Svg>
    <Title t="Energy stored per kilogram" sub="battery cells, watt-hours per kilogram · linear axis" />
    <Svg><Src t="Best lithium-ion cells in mass production ≈ 250–300 Wh/kg (maker specifications) · sodium-ion ≈ 175 Wh/kg (CATL Naxtra, 2025) · ×2 is the simulation" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 016 (L97) 80 million km: the grid that exists now, and what has to be added or replaced by 2040 ----------------
export const Grid80: React.FC = () => {
  const s = useT(), l = 560, r = W - 300, y1 = 390, y2 = 600, bh = 110;
  const a = snap((s - 141.28) / 1.4), b = snap((s - 145.98) / 1.6), eq = fade(s, 149.48, 149.98), earth = fade(s, 150.48, 150.98);
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <defs><Hatch id="hg" c={STEEL} /></defs>
    <line x1={l} x2={l} y1={y1 - 40} y2={y2 + bh + 40} stroke={K.line} strokeWidth={1.5} />
    <g opacity={fade(s, 140.48, 140.98)}>
      <Tag x={l - 28} y={y1 + bh / 2 - 4} t="all the power lines" size={32} anchor="end" />
      <Tag x={l - 28} y={y1 + bh / 2 + 28} t="that exist now" size={19} anchor="end" c={K.mist} mono />
      <rect x={l} y={y1} width={(r - l) * a} height={bh} fill={STEEL} opacity={0.85} />
      <Tag x={l + 24} y={y1 + bh / 2 + 13} t={a > 0.95 ? '~80 million km' : ''} size={36} c="#0B0D12" mono />
    </g>
    <g opacity={fade(s, 144.58, 144.98)}>
      <Tag x={l - 28} y={y2 + bh / 2 - 4} t="added or replaced" size={32} anchor="end" />
      <Tag x={l - 28} y={y2 + bh / 2 + 28} t="by 2040, to meet climate pledges" size={19} anchor="end" c={K.mist} mono />
      <rect x={l} y={y2} width={(r - l) * b} height={bh} fill="url(#hg)" stroke={STEEL} strokeWidth={2.5} strokeDasharray="12 7" />
      <Tag x={l + 24} y={y2 + bh / 2 + 13} t={b > 0.95 ? '~80 million km' : ''} size={36} mono />
    </g>
    <g opacity={eq}>
      <path d={`M${r + 18},${y1} H${r + 36} V${y2 + bh} H${r + 18}`} fill="none" stroke={K.white} strokeWidth={1.5} />
      <Tag x={r + 50} y={(y1 + y2 + bh) / 2 + 14} t="=" size={48} />
    </g>
    <g opacity={earth}><Tag x={l} y={y2 + bh + 90} t="80 million km is about 2,000 times around the Earth" size={26} c={K.mist} mono /></g>
  </Svg>
    <Title t="Power lines" sub="kilometres · linear" />
    <Svg><Src t="IEA, Electricity Grids and Secure Energy Transitions (2023): 80 million km added or refurbished by 2040 to meet national pledges, equal to the existing global grid" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 021 (L99) computing power: one block for the start of 2027, ~4,500 blocks by the end of 2040 ----------------
// p4/sim.json = wargame v5, Pact typical run that went well (run 4316): x4,556. On screen what is said ("roughly four and a half thousand").
const SIM = sim as [number, number, number, number][];
const M1 = SIM[SIM.length - 1][3];                                     // the final multiple: the grid is sized so it fits 1,240 x 735 px
const G_COLS = Math.round(Math.sqrt(M1 * 1240 / 735)), G_P = Math.min(1240 / G_COLS, 735 / Math.ceil(M1 / G_COLS));
export const ComputeBlocks: React.FC = () => {
  const s = useT();
  const u = smooth((s - 184.78) / 3.4);
  const yr = lerp(2027, 2040.75, u);
  let m = 1; for (let i = 0; i < SIM.length - 1; i++) if (yr >= SIM[i][0]) m = lerp(SIM[i][3], SIM[i + 1][3], Math.min(1, (yr - SIM[i][0]) / 0.25));
  if (yr >= 2040.75) m = SIM[SIM.length - 1][3];
  const n = Math.round(m), COLS = G_COLS, pitch = Math.min(300, G_P * Math.sqrt(M1 / Math.max(1, m))), kz = (300 - pitch) / (300 - G_P);
  const gx = lerp(W / 2 - 150, 110, kz), gy = lerp(H / 2 - 130, 250, kz);
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i % COLS) * pitch, y = Math.floor(i / COLS) * pitch;
    if (gy + y > H + 40) break;
    const c = INKS[1 + ((i * 7 + Math.floor(i / COLS) * 3) % 6)];
    cells.push(<rect key={i} x={gx + x} y={gy + y} width={pitch * 0.78} height={pitch * 0.78} fill={i === 0 ? '#F4F4F0' : 'none'} stroke={i === 0 ? 'none' : c} strokeWidth={pitch > 60 ? 2 : 1.1} opacity={0.9} />);
  }
  const done = fade(s, 188.04, 188.54);                                     // after "... thousand times"
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    {/* the grid keeps clear of the labels on the right while it zooms out */}
    <defs><clipPath id="cgrid"><rect x={0} y={0} width={110 + 1240 + 20} height={H} /></clipPath></defs>
    <g clipPath="url(#cgrid)">{cells}</g>
    <g opacity={1 - done}><Tag x={W - 110} y={330} t={`× ${n.toLocaleString('en-US')}`} size={56} anchor="end" mono /></g>
    <Tag x={W - 110} y={lerp(366, 420, done)} t={yr >= 2040.74 ? 'end of 2040 · simulation' : `${Math.floor(yr)} · simulation`} size={22} anchor="end" c={K.mist} mono />
    {n === 1 && <Tag x={W / 2 + 170} y={gy + 160} t="all the world's AI computing power, start of 2027" size={26} />}
    <g opacity={done}><Tag x={W - 110} y={330} t="about 4,500 times" size={40} anchor="end" />
      <Tag x={W - 110} y={374} t="as much" size={40} anchor="end" /></g>
  </Svg>
    <Title t="Computing power" sub="one square = the world's AI computing at the start of 2027" />
    <Svg><Src t={`Simulation (Pact) · typical run that went well · not a forecast · H100-equivalents, ×${Math.round(M1).toLocaleString('en-US')} between the start of 2027 and the last quarter of 2040 · linear`} /></Svg>
  </AbsoluteFill>;
};

// ---------------- (L99) how it fits: computing ×4,556 against AI's electricity ×85, 2027 -> end of 2040 (labels rounded; exact in the source line) ----------------
export const Fits: React.FC = () => {
  const s = useT(), l = 560, r = W - 260, xp = (v: number) => l + (v / 4800) * (r - l), y1 = 400, y2 = 600, bh = 100;
  const a = snap((s - 212.54) / 1.2), b = snap((s - 214.18) / 0.8), gap = fade(s, 215.36, 215.94);
  const c0 = SIM[0], c1 = SIM[SIM.length - 1], eMul = c1[2] / c0[2];
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={l} x2={l} y1={y1 - 40} y2={y2 + bh + 40} stroke={K.line} strokeWidth={1.5} />
    {[0, 1000, 2000, 3000, 4000].map((v) => <g key={v}><line x1={xp(v)} x2={xp(v)} y1={y2 + bh + 40} y2={y2 + bh + 52} stroke={K.mist} />
      <Tag x={xp(v)} y={y2 + bh + 84} t={`×${v.toLocaleString('en-US')}`} size={20} c={K.mist} anchor="middle" mono /></g>)}
    <Tag x={l - 28} y={y1 + bh / 2 + 10} t="computing power" size={32} anchor="end" />
    <rect x={l} y={y1} width={(xp(c1[3]) - l) * a} height={bh} fill="none" stroke={INKS[1]} strokeWidth={2.5} strokeDasharray="12 7" />
    <Tag x={xp(c1[3] * a) - 16} y={y1 + bh / 2 + 12} t={a > 0.9 ? 'about ×4,500' : ''} size={34} anchor="end" mono />
    <g opacity={fade(s, 213.98, 214.28)}>
      <Tag x={l - 28} y={y2 + bh / 2 - 4} t="AI's electricity" size={32} anchor="end" />
      <rect x={l} y={y2} width={Math.max(3, (xp(eMul) - l) * b)} height={bh} fill="none" stroke={STEEL} strokeWidth={2.5} strokeDasharray="12 7" />
      <Tag x={xp(eMul) + 18} y={y2 + bh / 2 + 12} t={`about ×${Math.round(eMul / 5) * 5}`} size={34} mono />
    </g>
    <g opacity={gap}><Tag x={xp(2400)} y={y2 + bh / 2 - 4} t={`about ${Math.round(c1[3] / eMul / 10) * 10} times more computing per watt`} size={30} />
      <Tag x={xp(2400)} y={y2 + bh / 2 + 28} t="better design, and light" size={20} c={K.mist} mono /></g>
  </Svg>
    <Title t="How it fits" sub="growth from the start of 2027 to the end of 2040 · simulation · linear" />
    <Svg><Src t={`Simulation (Pact) · typical run that went well · not a forecast · computing ×${Math.round(c1[3]).toLocaleString('en-US')} · AI power ${c0[2].toFixed(3)} → ${c1[2].toFixed(2)} TW (×${Math.round(eMul)}) · computing in H100-equivalents`} /></Svg>
  </AbsoluteFill>;
};

// ---------------- 027 (L101) fusion gain: JET's 1997 record, breakeven, and the simulation's >10 in the early 2030s ----------------
export const Gain: React.FC = () => {
  const s = useT(), P = {l: 520, r: W - 520, t: 240, b: 860}, Y1 = 12, yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const a = snap((s - 253.57) / 0.8), q1 = fade(s, 254.77, 255.27), b = snap((s - 256.57) / 1.2), held = fade(s, 259.47, 259.97);
  const bw = 200, xa = P.l + 90, xb = P.r - 90 - bw;
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={K.line} strokeWidth={1.5} />
    {[0, 2, 4, 6, 8, 10, 12].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="rgba(255,255,255,0.06)" />
      <Tag x={P.l - 16} y={yp(v) + 7} t={String(v)} size={20} c={K.mist} anchor="end" mono /></g>)}
    <rect x={xa} y={yp(0.67 * a)} width={bw} height={P.b - yp(0.67 * a)} fill={STEEL} />
    <Tag x={xa + bw / 2} y={P.b + 40} t="JET, 1997" size={26} anchor="middle" />
    <Tag x={xa + bw / 2} y={yp(0.67) - 18 - 40} t={a > 0.9 ? '0.67' : ''} size={34} anchor="middle" mono />
    <g opacity={q1}><line x1={P.l} x2={P.r + 40} y1={yp(1)} y2={yp(1)} stroke={K.white} strokeWidth={1.5} strokeDasharray="4 5" />
      <Tag x={P.r + 50} y={yp(1) + 8} t="1 = breakeven" size={24} mono /></g>
    {b > 0 && <><rect x={xb} y={yp(10 * b)} width={bw} height={P.b - yp(10 * b)} fill="none" stroke={STEEL} strokeWidth={2.5} strokeDasharray="12 7" />
      <path d={`M${xb + bw / 2 - 18},${yp(10 * b) - 14} L${xb + bw / 2},${yp(10 * b) - 34} L${xb + bw / 2 + 18},${yp(10 * b) - 14}`} fill="none" stroke={STEEL} strokeWidth={2.5} />
      <Tag x={xb + bw / 2} y={yp(10 * b) - 52} t={b > 0.9 ? 'more than 10' : ''} size={34} anchor="middle" mono /></>}
    <Tag x={xb + bw / 2} y={P.b + 40} t="early 2030s" size={26} anchor="middle" c={b > 0 ? K.white : 'transparent'} />
    <Tag x={xb + bw / 2} y={P.b + 70} t="simulation" size={19} anchor="middle" c={b > 0 ? K.mist : 'transparent'} mono />
    <g opacity={held}><Tag x={P.r + 50} y={yp(10) + 8} t="settles the physics" size={26} /></g>
  </Svg>
    <Title t="Fusion gain" sub="fusion power out ÷ power used to heat the plasma · magnetic-confinement reactors · linear" />
    <Svg><Src t="JET 1997: 16 MW fusion from 24 MW heating (EUROfusion) · laser fusion (NIF) passed 1 on a different measure, not shown · >10: simulation (cf. SPARC, Creely et al. 2020)" /></Svg>
  </AbsoluteFill>;
};
export {clamp};
