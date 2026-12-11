// P4 charts. Kit grammar (ChartKit Title/Tag/Svg): black ground, crisp hairlines, direct labels, mono source bottom-left.
// Colour roles: steel = neutral quantities (TW, $/W, km, Wh/kg); heat = the planet (CO2); the minds' inks = machines/compute.
// Linear axes only (zoom-outs and rescales instead of logs). Measured solid; simulation/projection dashed or outlined, from the
// "Dec 2026 · today" marker. Every value lands on its word (Part-time seconds from vo/P4/words.json); payoffs held.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoCircle, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import price from './price.json';
import sim from './sim.json';
import {DAY, DayTitle, H, HEAT, STEEL, STEEL_D, STEEL_DD, TODAY, W, clamp, cue, fade, lerp, sector, smooth, snap, u01, useT} from './kit';

const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;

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
    <defs><linearGradient id="co2" x1="0" x2="1" y1="0" y2="0">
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
      <rect x={xp(TODAY)} y={yA} width={(xp(lerp(TODAY, gasEnd, race)) - xp(TODAY))} height={bh} fill={STEEL} fillOpacity={0.55} stroke={STEEL} strokeWidth={2} />
      <Tag x={xp(TODAY)} y={yA - 18} t="natural gas power plants built for the race" size={30} />
      {run > 0.05 && <Tag x={run > 0.98 ? xp(TODAY) : xp(gasEnd) + 16} y={run > 0.98 ? yA + bh + 34 : yA + 42} t={run > 0.98 ? 'still running in the 2070s: built to last about 40 years' : `${Math.round(gasEnd)}`} size={24} c={run > 0.98 ? K.white : K.mist} mono />}
    </g>}
    {/* B: the clean build-out that has to follow (illustrative, no number) */}
    {clean > 0 && <g opacity={1 - 0.7 * fail}>
      <rect x={xp(2030)} y={yB + bh / 2 - (bh / 2) * (1 + 0.9 * big)} width={(xp(2046) - xp(2030)) * clean} height={bh * (1 + 0.9 * big)} fill={INKS[5]} fillOpacity={0.3} stroke={INKS[5]} strokeWidth={2} />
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
    <Svg><Src t="Natural gas power plant design life ~40 years (IEA) · 15–40% of emitted CO₂ remains after 1,000 years (IPCC AR6 WG1, ch. 5) · linear time axis, zoomed out" /></Svg>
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

// ---------------- 008 (L95, Review 5 N45/G4) the solar fleet, daylight: installed capacity as one filled area (no bars) to the
// 3 TW passed in early 2026, the ~1 TW of four years earlier, then one disc of 2025 electricity with solar's wedge ----------------
const CAP: [number, number][] = [[2010, 0.041], [2011, 0.071], [2012, 0.101], [2013, 0.139], [2014, 0.179], [2015, 0.230], [2016, 0.306], [2017, 0.405],
  [2018, 0.509], [2019, 0.627], [2020, 0.771], [2021, 0.942], [2022, 1.177], [2023, 1.624], [2024, 2.221], [2025, 2.85], [2025.25, 3.0]];
export const CAP_CUE = {
  start: 83.06, fleet: cue('L95', 'fleet'), passed: cue('L95', 'passed'), three: cue('L95', 'three'), early: cue('L95', 'early'),
  times: cue('L95', 'times'), four: cue('L95', 'four'), even: cue('L95', 'Even'), tenth: cue('L95', 'tenth'), elec: cue('L95', 'electricity', 2),
};
export const Capacity: React.FC = () => {
  const s = useT(), C = CAP_CUE;
  const P = {l: 230, r: 1220, t: 270, b: 860};
  const X0 = 2010, X1 = 2026.4, Y1 = 3.4;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const draw = lerp(2010, 2025.25, smooth(u01(s, C.start + 0.2, C.passed + 0.5)));
  const pts = CAP.filter(([x]) => x <= draw).concat([[draw, interpCap(draw)]]);
  const area = `M${xp(2010)},${P.b}` + pts.map(([x, v]) => `L${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('') + `L${xp(draw)},${P.b}Z`;
  const top = pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const est = `M${xp(2025)},${P.b}L${xp(2025)},${yp(2.85)}L${xp(Math.max(2025, draw))},${yp(interpCap(Math.max(2025, draw)))}L${xp(Math.max(2025, draw))},${P.b}Z`;
  const three = fade(s, C.three - 0.1, C.three + 0.4), early = fade(s, C.early - 0.1, C.early + 0.4), was = fade(s, C.four - 0.3, C.four + 0.3);
  const x3 = fade(s, C.times - 0.2, C.times + 0.3);
  const disc = fade(s, C.even, C.even + 0.6), wedge = smooth(u01(s, C.tenth - 0.2, C.tenth + 0.7)), readout = 1 - disc;
  const D = {x: 1560, y: 560, r: 200}, TOT = 31500, SOL = 0.086;          // Ember: ~31,500 TWh generated in 2025; solar ~8.6%
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {[1, 2, 3].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.45} />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`${v} TW`} size={20} c={DAY.mute} anchor="end" mono /></g>)}
    {[2010, 2014, 2018, 2022, 2026].map((x) => <Tag key={x} x={xp(x)} y={P.b + 36} t={String(x)} size={20} c={DAY.mute} anchor="middle" mono />)}
    <path d={area} fill={DAY.slate} />
    {draw > 2025 && <path d={est} fill={DAY.ink2} opacity={0.75} />}
    <path d={top} fill="none" stroke={DAY.ink} strokeWidth={3} />
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    {/* 3 TW, early 2026 */}
    <g opacity={three}>
      <circle cx={xp(2025.25)} cy={yp(3)} r={9} fill={DAY.paper} stroke={DAY.ink} strokeWidth={3} />
      <line x1={xp(2025.25) + 12} x2={1330} y1={yp(3)} y2={yp(3)} stroke={DAY.ink} strokeWidth={1.5} opacity={readout} />
      <g opacity={readout}><Tag x={1350} y={yp(3) + 30} t="3 TW" size={96} c={DAY.ink} />
        <g opacity={early}><Tag x={1354} y={yp(3) + 72} t="passed in early 2026" size={30} c={DAY.ink2} /></g></g>
    </g>
    {/* four years earlier: about 1 TW */}
    <g opacity={was}>
      <circle cx={xp(2022)} cy={yp(0.942)} r={8} fill={DAY.paper} stroke={DAY.ink} strokeWidth={3} />
      <Tag x={xp(2022) - 22} y={yp(0.942) - 46} t="about 1 TW, early 2022" size={26} c={DAY.ink} anchor="end" />
    </g>
    <g opacity={x3 * readout}>
      <path d={`M1330,${yp(0.942)} H1346 V${yp(3) + 110}`} fill="none" stroke={DAY.ink2} strokeWidth={1.5} />
      <line x1={xp(2022) + 12} x2={1330} y1={yp(0.942)} y2={yp(0.942)} stroke={DAY.ink2} strokeWidth={1} strokeOpacity={0.6} />
      <Tag x={1366} y={yp(1.9) + 10} t="×3 in four years" size={40} c={DAY.ink} />
    </g>
    {/* 2025: all the world's electricity, solar's wedge */}
    {disc > 0 && <g opacity={disc}>
      <circle cx={D.x} cy={D.y} r={D.r} fill={DAY.pale} stroke={DAY.ink2} strokeWidth={1.5} />
      {wedge > 0 && <path d={sector(D.x, D.y, D.r, 0, SOL * wedge)} fill={DAY.slate} stroke={DAY.paper} strokeWidth={2} />}
      <Tag x={D.x} y={D.y - D.r - 56} t="all the world's electricity" size={30} c={DAY.ink} anchor="middle" />
      <Tag x={D.x} y={D.y - D.r - 24} t="2025" size={22} c={DAY.mute} anchor="middle" mono />
      <g opacity={fade(s, C.tenth + 0.2, C.tenth + 0.6)}><Tag x={D.x} y={D.y + D.r + 50} t="solar: under a tenth" size={36} c={DAY.ink} anchor="middle" />
        <Tag x={D.x} y={D.y + D.r + 82} t={`about ${Math.round(TOT * SOL / 100) * 100} of ${TOT.toLocaleString('en-US')} TWh`} size={20} c={DAY.mute} anchor="middle" mono /></g>
    </g>}
    <Tag x={110} y={H - 40} t="Capacity: IRENA, SolarPower Europe Global Market Outlook (DC) · 2025 and early 2026: estimates (lighter) · electricity 2025: Ember Global Electricity Review (rounded)" size={18} c={DAY.mute} mono />
  </Svg>
    <DayTitle t="The world's solar fleet" sub="installed capacity · terawatts · linear" />
  </AbsoluteFill>;
};
const interpCap = (x: number) => { for (let i = 1; i < CAP.length; i++) if (x <= CAP[i][0]) { const [a, va] = CAP[i - 1], [b, vb] = CAP[i]; return va + (vb - va) * (x - a) / (b - a); } return CAP[CAP.length - 1][1]; };

// ---------------- 013 (L95, Review 5 G4/N44 style) energy per kilogram, daylight: two battery cells of the same mass, filled to
// what they hold (linear: the cell's full length is 650 Wh/kg), today's best and the simulation's mid-2030s ----------------
export const WhKg: React.FC = () => {
  const s = useT(), l = 560, r = W - 420, xp = (v: number) => l + (v / 650) * (r - l), y1 = 360, y2 = 610, bh = 140;
  const a = snap((s - 124.67) / 0.8), b = snap((s - 125.63) / 1.1);
  const Cell: React.FC<{y: number; v: number; c: string; o: number}> = ({y, v, c, o}) => <g>
    <rect x={l} y={y} width={r - l} height={bh} rx={18} fill={DAY.paper2} stroke={DAY.ink2} strokeWidth={3} />
    <rect x={r} y={y + bh * 0.3} width={22} height={bh * 0.4} rx={5} fill={DAY.ink2} />
    <rect x={l + 8} y={y + 8} width={Math.max(0, xp(v) - l - 8)} height={bh - 16} rx={12} fill={c} opacity={o} />
  </g>;
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {[0, 100, 200, 300, 400, 500, 600].map((v) => <g key={v} opacity={fade(s, 123.05, 123.55)}><line x1={xp(v)} x2={xp(v)} y1={y2 + bh + 30} y2={y2 + bh + 42} stroke={DAY.mute} />
      <Tag x={xp(v)} y={y2 + bh + 74} t={String(v)} size={20} c={DAY.mute} anchor="middle" mono /></g>)}
    <g opacity={fade(s, 124.53, 124.83)}>
      <Tag x={l - 28} y={y1 + bh / 2 - 4} t="best cells today" size={32} anchor="end" c={DAY.ink} />
      <Tag x={l - 28} y={y1 + bh / 2 + 28} t="lithium-ion, in production" size={19} anchor="end" c={DAY.mute} mono />
      <Cell y={y1} v={300 * a} c={DAY.slate} o={1} />
      <Tag x={xp(300 * a) + 18} y={y1 + bh / 2 + 12} t="~300 Wh/kg" size={34} mono c={DAY.ink} />
    </g>
    <g opacity={fade(s, 125.49, 125.83)}>
      <Tag x={l - 28} y={y2 + bh / 2 - 4} t="mid-2030s" size={32} anchor="end" c={DAY.ink} />
      <Tag x={l - 28} y={y2 + bh / 2 + 28} t="simulation" size={19} anchor="end" c={DAY.mute} mono />
      <Cell y={y2} v={600 * b} c={DAY.slate} o={0.55} />
      <Tag x={Math.min(xp(600 * b), r - 30) - 18} y={y2 + bh / 2 + 12} t={b > 0.6 ? '~600 Wh/kg  × 2' : ''} size={34} mono c="#FFFFFF" anchor="end" />
    </g>
  </Svg>
    <DayTitle t="Energy stored per kilogram" sub="battery cells of the same weight · watt-hours per kilogram · linear" />
    <Svg><Tag x={110} y={H - 40} t="Best lithium-ion cells in mass production ≈ 250–300 Wh/kg (maker specifications) · sodium-ion ≈ 175 Wh/kg (CATL Naxtra, 2025) · ×2 is the simulation" size={18} c={DAY.mute} mono /></Svg>
  </AbsoluteFill>;
};

// ---------------- 015 (L97, Review 5 N49/G4) 80 million km, on the globe (no bars): the lines to add or replace by 2040 wind
// round a real Earth (one wrap = 40,000 km; 2,000 wraps), then today's whole grid winds a second Earth beside it: the same ----------------
const WRAPS = 2000, KM_WRAP = 40075;
const RINGS = (() => { let seed = 7; const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  return Array.from({length: WRAPS}, () => ({type: 'LineString', coordinates: (geoCircle().center([r() * 360 - 180, Math.asin(2 * r() - 1) * 180 / Math.PI]).radius(90).precision(8)() as {coordinates: number[][][]}).coordinates[0]})); })();
const LAND110 = feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never;
export const G80_CUE = {start: 140.23, adding: cue('L97', 'adding'), eighty: cue('L97', 'eighty'), km: cue('L97', 'kilometres'),
  by: cue('L97', 'by'), as: cue('L97', 'as', 3), entire: cue('L97', 'entire'), now: cue('L97', 'now.')};
const Globe: React.FC<{x: number; y: number; r: number; rot: number; n: number; c: string; head?: number}> = ({x, y, r, rot, n, c, head}) => {
  const ref = React.useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  React.useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!, S = 2 * r + 40; ctx.clearRect(0, 0, S, S);
    const proj = geoOrthographic().scale(r).translate([S / 2, S / 2]).rotate([rot, -18]).clipAngle(90), path = geoPath(proj, ctx);
    // ocean, land, a soft sphere light
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, 7); ctx.fillStyle = DAY.sea; ctx.fill();
    ctx.beginPath(); path(LAND110); ctx.fillStyle = DAY.land; ctx.fill(); ctx.strokeStyle = DAY.border; ctx.lineWidth = 0.8; ctx.stroke();
    const g = ctx.createRadialGradient(S / 2 - r * 0.35, S / 2 - r * 0.4, r * 0.1, S / 2, S / 2, r);
    g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,39,51,0.22)');
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, 7); ctx.fillStyle = g; ctx.fill();
    // the wraps: whole ones, then the one being wound (front half only: it is a ball of line)
    const whole = Math.floor(n);
    ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.globalAlpha = Math.max(0.028, Math.min(0.5, 10 / (whole + 1) ** 0.6));
    ctx.beginPath(); for (let i = 0; i < whole; i++) path(RINGS[i] as never); ctx.stroke();
    if (head !== undefined && n > 0 && whole < WRAPS) {
      const ring = RINGS[whole], m = Math.max(2, Math.floor(ring.coordinates.length * (n - whole)));
      ctx.globalAlpha = 1; ctx.lineWidth = 2.5; ctx.beginPath(); path({type: 'LineString', coordinates: ring.coordinates.slice(0, m)} as never); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, 7); ctx.strokeStyle = DAY.ink2; ctx.lineWidth = 1.2; ctx.stroke();
  }, [f, x, y, r, rot, n]); // eslint-disable-line
  return <canvas ref={ref} width={2 * r + 40} height={2 * r + 40} style={{position: 'absolute', left: x - r - 20, top: y - r - 20}} />;
};
export const Grid80: React.FC = () => {
  const s = useT(), C = G80_CUE;
  // wraps accelerate: one slow turn first, then the count runs to 2,000 by "kilometres"
  const w = u01(s, C.adding, C.km + 0.5), nB = w <= 0 ? 0 : w < 0.25 ? w / 0.25 : 1 + (WRAPS - 1) * Math.pow((w - 0.25) / 0.75, 2.2);
  const two = smooth(u01(s, C.as - 0.1, C.as + 1.0)), nA = WRAPS * smooth(u01(s, C.as + 0.3, C.entire + 0.4));
  const rot = -10 + s * 6;
  const bx = lerp(960, 1340, two), r = lerp(330, 290, two), y = 590;
  const km = Math.round(nB * KM_WRAP / 1e6);
  return <AbsoluteFill style={{background: DAY.paper}}>
    <AbsoluteFill style={{opacity: fade(s, C.start, C.start + 0.6)}}><Globe x={bx} y={y} r={r} rot={rot} n={nB} c={DAY.copper} head={1} /></AbsoluteFill>
    {two > 0 && <AbsoluteFill style={{opacity: two}}><Globe x={580} y={y} r={r} rot={rot + 40} n={nA} c={DAY.slate} head={1} /></AbsoluteFill>}
    <Svg>
      <g opacity={fade(s, C.adding, C.adding + 0.4)}>
        <Tag x={bx} y={y + r + 62} t={nB < 1.5 ? 'one turn: 40,000 km' : `${Math.round(nB).toLocaleString('en-US')} turns · ${km} million km`} size={30} anchor="middle" c={DAY.ink} mono />
        <Tag x={bx} y={y + r + 98} t="added or replaced by 2040" size={30} anchor="middle" c={DAY.copper} />
      </g>
      <g opacity={fade(s, C.km, C.km + 0.5) * (1 - two)}><Tag x={1440} y={330} t="80 million km" size={56} c={DAY.ink} />
        <Tag x={1444} y={372} t="about 2,000 times round the Earth" size={24} c={DAY.mute} mono /></g>
      <g opacity={two}>
        <Tag x={580} y={y + r + 62} t={`${Math.round(nA).toLocaleString('en-US')} turns · ${Math.round(nA * KM_WRAP / 1e6)} million km`} size={30} anchor="middle" c={DAY.ink} mono />
        <Tag x={580} y={y + r + 98} t="all the power lines that exist now" size={30} anchor="middle" c={DAY.slate} />
        <Tag x={(580 + bx) / 2} y={y + 22} t="=" size={72} anchor="middle" c={DAY.ink} />
      </g>
      <Tag x={110} y={H - 40} t="IEA, Electricity Grids and Secure Energy Transitions (2023): ~80 million km added or refurbished by 2040, equal to the existing grid · one turn = 40,075 km" size={18} c={DAY.mute} mono />
    </Svg>
    <DayTitle t="Power lines" sub="lengths to scale: each turn is once round the Earth" />
  </AbsoluteFill>;
};

// simulation series for Fits: [year, world TW, AI TW, compute x]
// p4/sim.json = wargame v5, Pact typical run that went well (run 4316): x4,556. On screen what is said ("roughly four and a half thousand").
const SIM = sim as [number, number, number, number][];
const M1 = SIM[SIM.length - 1][3];                                     // the final multiple: the grid is sized so it fits 1,240 x 735 px
const G_COLS = Math.round(Math.sqrt(M1 * 1240 / 735)), G_P = Math.min(1240 / G_COLS, 735 / Math.ceil(M1 / G_COLS));
// ---------------- (L99) how it fits: computing ×4,556 against AI's electricity ×85, 2027 -> end of 2040 (labels rounded; exact in the source line) ----------------
export const Fits: React.FC = () => {
  const s = useT(), l = 560, r = W - 260, xp = (v: number) => l + (v / 4800) * (r - l), y1 = 400, y2 = 600, bh = 100;
  const a = snap((s - 213.91) / 1.2), b = snap((s - 215.7) / 0.8), gap = fade(s, 216.86, 217.38);
  const c0 = SIM[0], c1 = SIM[SIM.length - 1], eMul = c1[2] / c0[2];
  return <AbsoluteFill style={{background: '#000'}}><Svg>
    <line x1={l} x2={l} y1={y1 - 40} y2={y2 + bh + 40} stroke={K.line} strokeWidth={1.5} />
    {[0, 1000, 2000, 3000, 4000].map((v) => <g key={v}><line x1={xp(v)} x2={xp(v)} y1={y2 + bh + 40} y2={y2 + bh + 52} stroke={K.mist} />
      <Tag x={xp(v)} y={y2 + bh + 84} t={`×${v.toLocaleString('en-US')}`} size={20} c={K.mist} anchor="middle" mono /></g>)}
    <Tag x={l - 28} y={y1 + bh / 2 + 10} t="computing power" size={32} anchor="end" />
    <rect x={l} y={y1} width={(xp(c1[3]) - l) * a} height={bh} fill={INKS[1]} fillOpacity={0.3} stroke={INKS[1]} strokeWidth={2.5} />
    <Tag x={xp(c1[3] * a) - 16} y={y1 + bh / 2 + 12} t={a > 0.9 ? 'about ×4,500' : ''} size={34} anchor="end" mono />
    <g opacity={fade(s, 215.5, 215.8)}>
      <Tag x={l - 28} y={y2 + bh / 2 - 4} t="AI's electricity" size={32} anchor="end" />
      <rect x={l} y={y2} width={Math.max(3, (xp(eMul) - l) * b)} height={bh} fill={STEEL} fillOpacity={0.35} stroke={STEEL} strokeWidth={2.5} />
      <Tag x={xp(eMul) + 18} y={y2 + bh / 2 + 12} t={`about ×${Math.round(eMul / 5) * 5}`} size={34} mono />
    </g>
    <g opacity={gap}><Tag x={xp(2400)} y={y2 + bh / 2 - 4} t={`about ${Math.round(c1[3] / eMul / 10) * 10} times more computing per watt`} size={30} />
      <Tag x={xp(2400)} y={y2 + bh / 2 + 28} t="better design, and photonics" size={20} c={K.mist} mono /></g>
  </Svg>
    <Title t="How it fits" sub="growth from the start of 2027 to the end of 2040 · simulation · linear" />
    <Svg><Src t={`Simulation (Pact) · typical run that went well · not a forecast · computing ×${Math.round(c1[3]).toLocaleString('en-US')} · AI power ${c0[2].toFixed(3)} → ${c1[2].toFixed(2)} TW (×${Math.round(eMul)}) · computing in H100-equivalents`} /></Svg>
  </AbsoluteFill>;
};

// ---------------- 027 (L101) fusion gain: JET's 1997 record, breakeven, and the simulation's >10 in the early 2030s ----------------
export const Gain: React.FC = () => {
  const s = useT(), P = {l: 520, r: W - 520, t: 240, b: 860}, Y1 = 12, yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  // opens on "releases" after the NIF clip (P4-030a, shots.tsx); the >10 bar still lands on "ten" (258.11) as before
  const a = snap((s - 257.42) / 0.6), q1 = fade(s, 257.75, 258.05), b = snap((s - 258.11) / 1.2), held = fade(s, 261.01, 261.51);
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
    {b > 0 && <><rect x={xb} y={yp(10 * b)} width={bw} height={P.b - yp(10 * b)} fill={STEEL} fillOpacity={0.35} stroke={STEEL} strokeWidth={2.5} />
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
