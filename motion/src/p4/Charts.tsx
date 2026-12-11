// P4 charts, Review 6 (Geoff's P4 v05 notes, batch 3; the expert data-viz pass). One daylight style for every Part Four chart:
// paper ground, ink type, hairline grid, direct labels, linear axes (zoom out, never log), one idea per phrase landing on its
// word (cue() reads vo/P4/words.json, so a re-take retimes itself). Solar marks wear the cell iridescence (kit SOL / SolarGrad);
// the planet's CO2 wears heat; machines wear cool. Projections and simulation: dashed lines + the SimTag chip (G10).
// Nothing that matters sits below y = 920 (G9: the subtitle band); only the small source line lives there.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Svg, Tag} from '../charts/ChartKit';
import lawson from './lawson.json';
import price from './price.json';
import sim from './sim.json';
import {DAY, DayTitle, H, HEAT, Placeholder, SOL, SimTag, SolarGrad, W, cue, cueEnd, fade, lerp, smooth, snap, u01, useT} from './kit';

const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={DAY.mute} mono />;
const pathOf = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');

// =============== 002b (L91 "because chips can be built faster than the power plants to run them") ===============
// A race on one linear clock from the day both are ordered: a new data-centre chip generation lands every year while one gas
// power plant is still being built (turbine backlogs included). Icons, not bars.
export const RACE_CUE = {because: cue('L91', 'because'), chips: cue('L91', 'chips'), faster: cue('L91', 'faster'), plants: cue('L91', 'plants'), them: cueEnd('L91', 'them.')};
const ChipIcon: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => <g opacity={o} transform={`translate(${x},${y}) scale(${s})`}>
  {Array.from({length: 5}, (_, i) => <g key={i}><line x1={-26} x2={-34} y1={-16 + i * 8} y2={-16 + i * 8} stroke={DAY.ink2} strokeWidth={2} />
    <line x1={26} x2={34} y1={-16 + i * 8} y2={-16 + i * 8} stroke={DAY.ink2} strokeWidth={2} />
    <line y1={-26} y2={-34} x1={-16 + i * 8} x2={-16 + i * 8} stroke={DAY.ink2} strokeWidth={2} /><line y1={26} y2={34} x1={-16 + i * 8} x2={-16 + i * 8} stroke={DAY.ink2} strokeWidth={2} /></g>)}
  <rect x={-26} y={-26} width={52} height={52} rx={4} fill={DAY.ink} /><rect x={-15} y={-15} width={30} height={30} rx={2} fill={DAY.cool} />
</g>;
export const Race: React.FC = () => {
  const s = useT(), C = RACE_CUE;
  const P = {l: 250, r: 1700}, Y1 = 7.2, xp = (y: number) => P.l + (y / Y1) * (P.r - P.l);
  const clock = Y1 * smooth(u01(s, C.chips - 0.1, C.them + 0.25));
  const yC = 430, yG = 700, done = 6;                                     // gas plant: about 5-7 years, drawn at 6
  const build = Math.min(1, clock / done);
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    <line x1={P.l} x2={P.r} y1={860} y2={860} stroke={DAY.ink2} strokeWidth={1.5} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={852} y2={868} stroke={DAY.mute} />
      <Tag x={xp(y)} y={898} t={y === 0 ? 'ordered' : `${y} yr`} size={20} c={DAY.mute} anchor="middle" mono /></g>)}
    <line x1={xp(clock)} x2={xp(clock)} y1={300} y2={860} stroke={DAY.ink} strokeWidth={1.5} opacity={0.5} />
    <Tag x={P.l - 30} y={yC + 10} t="AI chips" size={34} anchor="end" c={DAY.ink} />
    <Tag x={P.l - 30} y={yC + 40} t="a new generation every year" size={19} anchor="end" c={DAY.mute} mono />
    {[1, 2, 3, 4, 5, 6, 7].map((y) => { const a = snap(u01(clock, y - 0.15, y + 0.15)); return a > 0 && <ChipIcon key={y} x={xp(y)} y={yC} s={0.6 + 0.4 * a} o={a} />; })}
    <Tag x={P.l - 30} y={yG + 10} t="a gas power plant" size={34} anchor="end" c={DAY.ink} />
    <Tag x={P.l - 30} y={yG + 40} t="5–7 years, order to power" size={19} anchor="end" c={DAY.mute} mono />
    {/* the plant: a turbine hall and its stack, built up from the ground as the years pass; it runs at the end */}
    <g transform={`translate(${xp(done)},${yG + 60})`}>
      <rect x={-70} y={-70} width={140} height={70} fill="none" stroke={DAY.ink2} strokeWidth={1.5} strokeOpacity={0.35} />
      <rect x={40} y={-170} width={22} height={170} fill="none" stroke={DAY.ink2} strokeWidth={1.5} strokeOpacity={0.35} />
      <clipPath id="rise"><rect x={-80} y={-180 * build} width={160} height={180 * build + 1} /></clipPath>
      <g clipPath="url(#rise)"><rect x={-70} y={-70} width={140} height={70} fill={DAY.slate} /><rect x={40} y={-170} width={22} height={170} fill={DAY.slate} /></g>
      {build >= 1 && <circle cx={51} cy={-190} r={14} fill={HEAT.hot} opacity={0.7} />}
    </g>
    <line x1={xp(0)} x2={xp(clock)} y1={yG + 80} y2={yG + 80} stroke={DAY.slate} strokeWidth={2} opacity={0.6} />
  </Svg>
    <DayTitle t="Chips arrive faster than power" sub="from the day each is ordered · linear time" />
    <Svg><Src t="Chips: one data-centre GPU generation a year (Nvidia roadmap, 2024–2028) · gas plants: about 5–7 years from order to power, turbine backlogs included (2025 utility and maker reports)" /></Svg>
  </AbsoluteFill>;
};

// =============== 005 (L93) the bet: two futures for the race's gas plants, and the carbon that stays ===============
// Top: CO2 the race's gas plants emit each year (1 = all of them at full output). Bottom: how much of it is still in the air,
// from the IPCC's carbon-cycle response (Joos et al. 2013, multi-model mean: 21.7% stays for many centuries). Illustrative
// emissions shapes; the decay is real. The axis zooms out to 2525 on "centuries".
export const BET_CUE = {
  bet: cue('L93', 'bet'), race: cue('L93', 'race'), clean: cue('L93', 'clean'), afterwards: cue('L93', 'afterwards,'), pays: cue('L93', 'pays'),
  fast: cue('L93', 'fast'), large: cue('L93', 'large.'), isnt: cue('L93', "isn't,"), keep: cue('L93', 'keep'), forty: cue('L93', 'forty'),
  carbon: cue('L93', 'carbon'), stays: cue('L93', 'stays'), centuries: cue('L93', 'centuries.'), end: cue('L95', 'In'),
};
const emitGood = (y: number) => y < 2026.9 ? 0 : y < 2028 ? (y - 2026.9) / 1.1 : y < 2032 ? 1 : y < 2040 ? 1 - 0.9 * smooth((y - 2032) / 8) : y < 2070 ? 0.1 : 0;
const emitBad = (y: number) => y < 2026.9 ? 0 : y < 2028 ? (y - 2026.9) / 1.1 : y < 2070 ? 1 : 0;
const IRF = (t: number) => 0.2173 + 0.224 * Math.exp(-t / 394.4) + 0.2824 * Math.exp(-t / 36.54) + 0.2763 * Math.exp(-t / 4.304);
const airOf = (emit: (y: number) => number) => { const out: [number, number][] = []; for (let y = 2026; y <= 2526; y += 2) { let a = 0; for (let e = 2027; e <= Math.min(y, 2070); e += 0.5) a += emit(e) * 0.5 * IRF(y - e); out.push([y, a]); } return out; };
const AIR_G = airOf(emitGood), AIR_B = airOf(emitBad);
export const Bet: React.FC = () => {
  const s = useT(), C = BET_CUE;
  const z = smooth(u01(s, C.stays - 0.1, C.centuries + 0.6));
  const X0 = 2020, X1 = lerp(2080, 2526, z), l = 250, r = 1560;
  const xp = (y: number) => l + ((y - X0) / (X1 - X0)) * (r - l);
  const T = {t: 250, b: 520}, B = {t: 610, b: 880}, yT = (v: number) => T.b - v / 1.15 * (T.b - T.t), AMAX = 34, yB = (v: number) => B.b - v / AMAX * (B.b - B.t);
  const race = smooth(u01(s, C.race - 0.2, C.afterwards + 0.2)), good = smooth(u01(s, C.clean, C.large + 0.3)), bad = smooth(u01(s, C.isnt, C.forty + 1.0));
  const air = fade(s, C.carbon - 0.3, C.carbon + 0.3), airDraw = smooth(u01(s, C.carbon, C.centuries + 0.7));
  const line = (f: (y: number) => number, y0: number, y1: number) => { const p: [number, number][] = []; for (let y = y0; y <= y1 + 1e-6; y += 0.25) p.push([xp(y), yT(f(y))]); return p; };
  const area = (p: [number, number][], base: number) => p.length < 2 ? '' : `M${p[0][0]},${base}` + p.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join('') + `L${p[p.length - 1][0]},${base}Z`;
  const tRace = lerp(2026.9, 2032, race), tGood = lerp(2032, 2072, good), tBad = lerp(2032, 2072, bad);
  const pRace = line(emitBad, 2026.9, tRace), pGood = good > 0 ? line(emitGood, 2032, tGood) : [], pBad = bad > 0 ? line(emitBad, 2032, tBad) : [];
  const aEnd = lerp(2026, 2526, airDraw), aG = AIR_G.filter(([y]) => y <= aEnd).map(([y, v]) => [xp(y), yB(v)] as [number, number]), aB = AIR_B.filter(([y]) => y <= aEnd).map(([y, v]) => [xp(y), yB(v)] as [number, number]);
  const ticks = z < 0.5 ? [2020, 2030, 2040, 2050, 2060, 2070, 2080] : [2100, 2200, 2300, 2400, 2500];
  const tickO = z < 0.5 ? 1 - z * 2 : z * 2 - 1, last = (p: [number, number][]) => p[p.length - 1];
  const RED = HEAT.red, AMBER = '#C98A2E';
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {/* top panel */}
    <line x1={l} x2={r} y1={T.b} y2={T.b} stroke={DAY.ink2} strokeWidth={1.5} />
    <line x1={l} x2={r} y1={yT(1)} y2={yT(1)} stroke={DAY.line} strokeOpacity={0.5} />
    <Tag x={l - 16} y={yT(1) + 7} t="full output" size={19} c={DAY.mute} anchor="end" mono /><Tag x={l - 16} y={T.b + 7} t="0" size={19} c={DAY.mute} anchor="end" mono />
    <Tag x={l} y={T.t - 22} t="CO₂ the race's gas plants emit each year" size={26} c={DAY.ink} />
    <line x1={xp(2026 + 11 / 12)} x2={xp(2026 + 11 / 12)} y1={T.t - 10} y2={B.b} stroke={DAY.ink} strokeWidth={1} opacity={0.35 * (1 - z)} />
    <Tag x={xp(2026 + 11 / 12) - 8} y={T.b - 12} t="today" size={18} c={DAY.mute} anchor="end" mono />
    {pRace.length > 1 && <><path d={area(pRace, T.b)} fill={RED} fillOpacity={0.14} /><path d={pathOf(pRace)} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="10 7" /></>}
    <g opacity={fade(s, C.race, C.race + 0.4) * (1 - z)}><Tag x={xp(2027.2)} y={yT(1) - 16} t="built for the race" size={24} c={DAY.ink} /></g>
    {pBad.length > 1 && <><path d={area(pBad, T.b)} fill={RED} fillOpacity={0.14} /><path d={pathOf(pBad)} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="10 7" /></>}
    {pGood.length > 1 && <><path d={area(pGood, T.b)} fill={AMBER} fillOpacity={0.18} /><path d={pathOf(pGood)} fill="none" stroke={AMBER} strokeWidth={3} strokeDasharray="10 7" /></>}
    <g opacity={fade(s, C.fast - 0.2, C.fast + 0.4) * (1 - z)}><Tag x={xp(2041)} y={yT(0.1) - 18} t="if the clean build-out is fast and very large: the plants sit idle" size={22} c={AMBER} /></g>
    <g opacity={fade(s, C.forty - 0.2, C.forty + 0.4) * (1 - z)}>
      <path d={`M${xp(2030)},${yT(1) - 50} V${yT(1) - 60} H${xp(2070)} V${yT(1) - 50}`} fill="none" stroke={DAY.ink2} strokeWidth={1.5} />
      <Tag x={xp(2050)} y={yT(1) - 70} t="if it isn't: they run the 40 years they are built for" size={22} c={RED} anchor="middle" /></g>
    {/* bottom panel: still in the air */}
    <g opacity={air}>
      <line x1={l} x2={r} y1={B.b} y2={B.b} stroke={DAY.ink2} strokeWidth={1.5} />
      <Tag x={l} y={B.t - 22} t="… and how much of it is still in the air" size={26} c={DAY.ink} />
      {aB.length > 1 && <><path d={area(aB, B.b)} fill={RED} fillOpacity={0.14} /><path d={pathOf(aB)} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="10 7" /></>}
      {aG.length > 1 && <><path d={area(aG, B.b)} fill={AMBER} fillOpacity={0.2} /><path d={pathOf(aG)} fill="none" stroke={AMBER} strokeWidth={3} strokeDasharray="10 7" /></>}
      {aB.length > 1 && <circle cx={last(aB)[0]} cy={last(aB)[1]} r={5} fill={RED} stroke={DAY.paper} strokeWidth={2} />}
      {aG.length > 1 && <circle cx={last(aG)[0]} cy={last(aG)[1]} r={5} fill={AMBER} stroke={DAY.paper} strokeWidth={2} />}
    </g>
    <g opacity={fade(s, C.centuries - 0.2, C.centuries + 0.5)}>
      <Tag x={r + 24} y={yB(AIR_B[AIR_B.length - 1][1]) - 4} t="a quarter or more still there" size={24} c={RED} />
      <Tag x={r + 24} y={yB(AIR_B[AIR_B.length - 1][1]) + 24} t="in the 2500s" size={24} c={RED} />
      <Tag x={r + 24} y={yB(AIR_G[AIR_G.length - 1][1]) + 26} t="far less if the bet pays" size={20} c={AMBER} mono />
    </g>
    <g opacity={fade(s, C.bet - 0.2, C.bet + 0.4)}>
      <line x1={l} x2={r} y1={B.b + 40} y2={B.b + 40} stroke={DAY.ink2} strokeWidth={0} />
      {ticks.map((y) => <Tag key={y} x={xp(y)} y={B.b + 34} t={String(y)} size={19} c={DAY.mute} anchor="middle" mono />)}
      {ticks.map((y) => <line key={'t' + y} x1={xp(y)} x2={xp(y)} y1={B.b} y2={B.b + 8} stroke={DAY.mute} opacity={tickO} />)}
    </g>
  </Svg>
    <DayTitle t="The bet" sub={z > 0.5 ? 'linear time, zoomed out to five centuries' : 'natural gas now, clean power later · linear time'} />
    <SimTag t="illustrative" o={fade(s, C.bet - 0.2, C.bet + 0.4)} />
    <Svg><Src t="Gas plant design life ~40 years (IEA) · CO₂ still in the air: IPCC carbon-cycle impulse response (Joos et al. 2013, multi-model mean) · emission shapes illustrative, not the simulation" /></Svg>
  </AbsoluteFill>;
};

// =============== 007 (L95) the price: a panel's price per watt, then the price of the electricity it makes ===============
// Left: module price (Our World in Data, 1975-2025) with a price tag riding the line down; the axis rescales to 2010-25.
// Then, on "in sunny places", the same space shows the price of electricity per kWh: new gas plants (a range), solar's world
// average, solar's record bid. Right: the slot for Geoff's Blender exploded panel (docs/blender_prompts.md).
const PR = price as [number, number][];
export const PRICE_CUE = {a: cue('L95', 'A'), factory: cue('L95', 'factory'), rising: cue('L95', 'rising'), steadily: cue('L95', 'steadily'),
  and: cue('L95', 'and', 2), sunny: cue('L95', 'sunny'), cheapest: cue('L95', 'cheapest'), ever: cue('L95', 'ever'), end: cue('L95', 'The', 2)};
export const Price: React.FC = () => {
  const s = useT(), C = PRICE_CUE;
  const z = smooth(u01(s, C.steadily - 0.3, C.steadily + 1.2)), B = smooth(u01(s, C.and - 0.1, C.sunny + 0.3));
  const P = {l: 230, r: 1150, t: 270, b: 820};
  const X0 = lerp(1975, 2010, z), X1 = 2025.6, Y1 = lerp(140, 3, z);
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, Y1 * 1.1) / Y1) * (P.b - P.t);
  const end = lerp(1975, 2025, smooth(u01(s, C.factory - 0.2, C.steadily + 0.4)));
  const pts = PR.filter(([x]) => x <= end + 1e-6 && x >= X0 - 1);
  const dP = pathOf(pts.map(([x, v]) => [xp(x), yp(v)]));
  const head = pts[pts.length - 1] ?? PR[0];
  const yt = z < 0.5 ? [0, 20, 40, 60, 80, 100, 120, 140] : [0, 0.5, 1, 1.5, 2, 2.5, 3], xt = z < 0.5 ? [1975, 1985, 1995, 2005, 2015, 2025] : [2010, 2015, 2020, 2025];
  const to = z < 0.5 ? 1 - z * 2 : z * 2 - 1;
  const money = (v: number) => v >= 1 ? `$${v.toFixed(0)}` : `$${v.toFixed(2)}`;
  // electricity, US cents per kWh
  const E = {l: 330, r: 1150}, ex = (c: number) => E.l + (c / 12) * (E.r - E.l);
  const rows: [string, string, number, number][] = [['new gas power plants', 'US, unsubsidised (Lazard 2024)', 4.5, 10.8], ['solar, world average', 'utility scale, 2024 (IRENA)', 4.3, 4.3], ['solar in sunny places', 'record bid, Saudi Arabia 2021', 1.04, 1.04]];
  return <AbsoluteFill style={{background: DAY.paper}}>
    <Svg><defs><SolarGrad id="pv" x1={0} y1={1} x2={1} y2={0} /><SolarGrad id="pvA" x1={0} y1={1} x2={1} y2={0} o={0.22} /></defs>
      {/* A: the panel */}
      <g opacity={1 - B}>
        <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
        <g opacity={to}>{yt.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.35} />
          <Tag x={P.l - 16} y={yp(v) + 7} t={z < 0.5 ? `$${v}` : `$${v.toFixed(2)}`} size={19} c={DAY.mute} anchor="end" mono /></g>)}
          {xt.map((x) => <Tag key={x} x={xp(x)} y={P.b + 36} t={String(x)} size={19} c={DAY.mute} anchor="middle" mono />)}</g>
        <svg x={P.l} y={P.t - 40} width={P.r - P.l + 4} height={P.b - P.t + 41} viewBox={`${P.l} ${P.t - 40} ${P.r - P.l + 4} ${P.b - P.t + 41}`}>
          {pts.length > 1 && <path d={dP + `L${xp(head[0])},${P.b}L${xp(pts[0][0])},${P.b}Z`} fill="url(#pvA)" />}
          <path d={dP} fill="none" stroke="url(#pv)" strokeWidth={4} strokeLinejoin="round" />
        </svg>
        {/* the price tag rides the line */}
        {s > C.factory - 0.1 && (() => { const x = xp(head[0]), y = Math.max(P.t - 20, yp(head[1])), lab = `${money(head[1])} a watt`;
          return <g transform={`translate(${x + 14},${y - 30})`}><path d={`M0,30 L18,6 H${30 + lab.length * 15} V54 H18 Z`} fill={DAY.ink} />
            <circle cx={18} cy={30} r={4} fill={DAY.paper} /><Tag x={30} y={40} t={lab} size={26} c="#FFFFFF" mono /></g>; })()}
        <g opacity={fade(s, C.steadily + 0.6, C.steadily + 1.0)}><Tag x={P.l + 20} y={P.t + 10} t="about 1,100 times cheaper than in 1975" size={30} c={DAY.ink} /></g>
      </g>
      {/* B: the electricity */}
      {B > 0 && <g opacity={B}>
        <line x1={E.l} x2={E.r} y1={760} y2={760} stroke={DAY.ink2} strokeWidth={1.5} />
        {[0, 2, 4, 6, 8, 10, 12].map((c) => <g key={c}><line x1={ex(c)} x2={ex(c)} y1={330} y2={760} stroke={DAY.line} strokeOpacity={0.3} />
          <Tag x={ex(c)} y={796} t={`${c}¢`} size={20} c={DAY.mute} anchor="middle" mono /></g>)}
        {rows.map(([n, sub, a, b], i) => { const y = 400 + i * 130, o = fade(s, C.sunny - 0.2 + i * 0.5, C.sunny + 0.2 + i * 0.5), solar = i > 0;
          return <g key={n} opacity={o}>
            <Tag x={E.l - 24} y={y + 4} t={n} size={28} c={DAY.ink} anchor="end" /><Tag x={E.l - 24} y={y + 32} t={sub} size={17} c={DAY.mute} anchor="end" mono />
            {a !== b ? <line x1={ex(a)} x2={ex(b)} y1={y - 4} y2={y - 4} stroke={DAY.slate} strokeWidth={12} strokeLinecap="round" />
              : <circle cx={ex(a)} cy={y - 4} r={12} fill={solar ? 'url(#pv)' : DAY.slate} stroke={DAY.paper} strokeWidth={3} />}
            <Tag x={(a !== b ? ex(b) : ex(a)) + 22} y={y + 4} t={a !== b ? `${a}–${b}¢` : `${a}¢`} size={26} c={DAY.ink} mono />
          </g>; })}
        <g opacity={fade(s, C.cheapest, C.cheapest + 0.4)}><Tag x={ex(1.04) - 14} y={700} t="the cheapest electricity ever sold" size={26} c={SOL.cell} /></g>
        <Tag x={E.l} y={862} t="US cents per kilowatt-hour of electricity · linear" size={20} c={DAY.mute} mono />
      </g>}
    </Svg>
    <Placeholder inset={[1250, 240, 560, 600]} t="exploded, rotating solar panel: glass, EVA, cells, EVA, backsheet, frame, junction box" note="Blender, Geoff's local session · docs/blender_prompts.md" />
    <DayTitle t={B > 0.5 ? 'The price of solar electricity' : 'The price of a solar panel'} sub={B > 0.5 ? 'what a kilowatt-hour costs from a new plant' : 'US dollars per watt of panel, adjusted for inflation · linear'} />
    <Svg><Src t={B > 0.5 ? 'Electricity cost of new plants: Lazard LCOE+ 2024 (US, unsubsidised) · IRENA Renewable Power Generation Costs 2024 · record: Al Shuaibah PV tender, Saudi Arabia, 2021'
      : 'Solar PV module prices: IRENA and Nemet (2009), via Our World in Data · 2024 US$ per watt · axis rescaled to 2010–2025 (same data)'} /></Svg>
  </AbsoluteFill>;
};

// =============== 008 (L95) the solar fleet passes 3 TW; then solar's share of the world's electricity ===============
// Cumulative capacity at each year's end (IRENA; SolarPower Europe for 2025 and 2026, estimates lighter), area in the cell
// iridescence; the 3 TW line is crossed and passed. Then 2025's electricity as 100 cells (a module: 1 cell = 1%), ~8.6 lit.
const CAP: [number, number][] = [[2011, 0.041], [2012, 0.071], [2013, 0.101], [2014, 0.139], [2015, 0.179], [2016, 0.230], [2017, 0.306], [2018, 0.405],
  [2019, 0.509], [2020, 0.627], [2021, 0.771], [2022, 0.942], [2023, 1.177], [2024, 1.624], [2025, 2.221]];
const CAP_EST: [number, number][] = [[2025, 2.221], [2026, 2.85], [2026.25, 3.0], [2026.5, 3.17]];
export const CAP_CUE = {
  start: cue('L95', 'The', 2), fleet: cue('L95', 'fleet'), passed: cue('L95', 'passed'), three: cue('L95', 'three'), early: cue('L95', 'early'),
  times: cue('L95', 'times'), four: cue('L95', 'four'), even: cue('L95', 'Even'), tenth: cue('L95', 'tenth'), elec: cue('L95', 'electricity', 2),
};
const capAt = (x: number) => { const all = [...CAP, ...CAP_EST.slice(1)]; for (let i = 1; i < all.length; i++) if (x <= all[i][0]) { const [a, va] = all[i - 1], [b, vb] = all[i]; return va + (vb - va) * (x - a) / (b - a); } return all[all.length - 1][1]; };
export const Capacity: React.FC = () => {
  const s = useT(), C = CAP_CUE;
  const P = {l: 230, r: 1180, t: 250, b: 840}, X0 = 2011, X1 = 2026.7, Y1 = 3.5;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const draw = lerp(X0, 2026.5, smooth(u01(s, C.fleet - 0.3, C.three + 0.6)));
  const meas = CAP.filter(([x]) => x <= Math.min(draw, 2025)).concat(draw < 2025 ? [[draw, capAt(draw)]] : []);
  const est = draw > 2025 ? CAP_EST.filter(([x]) => x <= draw).concat([[draw, capAt(draw)]]) : [];
  const ar = (p: [number, number][]) => p.length < 2 ? '' : `M${xp(p[0][0])},${P.b}` + p.map(([x, v]) => `L${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('') + `L${xp(p[p.length - 1][0])},${P.b}Z`;
  const ln = (p: [number, number][]) => pathOf(p.map(([x, v]) => [xp(x), yp(v)]));
  const three = fade(s, C.three - 0.1, C.three + 0.4), early = fade(s, C.early - 0.1, C.early + 0.4), was = fade(s, C.four - 0.3, C.four + 0.3);
  const x3 = fade(s, C.times - 0.2, C.times + 0.3);
  const mod = fade(s, C.even - 0.1, C.even + 0.5), lit = smooth(u01(s, C.tenth - 0.3, C.tenth + 0.9)) * 8.6;
  const M = {x: 1290, y: 300, c: 46, g: 4};                                // the module: 10 x 10 cells
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    <defs><SolarGrad id="pvF" x1={0} y1={1} x2={1} y2={0} /><SolarGrad id="pvE" x1={0} y1={1} x2={1} y2={0} o={0.45} /><SolarGrad id="pvC" x1={0} y1={1} x2={1} y2={0} /></defs>
    {[1, 2].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.4} />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`${v} TW`} size={20} c={DAY.mute} anchor="end" mono /></g>)}
    {[2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].map((x) => <Tag key={x} x={xp(x)} y={P.b + 36} t={String(x)} size={19} c={DAY.mute} anchor="middle" mono />)}
    <path d={ar(meas)} fill="url(#pvF)" />
    {est.length > 1 && <path d={ar(est)} fill="url(#pvE)" />}
    <path d={ln(meas)} fill="none" stroke={SOL.deep} strokeWidth={2.5} />
    {est.length > 1 && <path d={ln(est)} fill="none" stroke={SOL.deep} strokeWidth={2.5} strokeDasharray="8 6" />}
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    {/* the 3 TW line, crossed */}
    <line x1={P.l} x2={P.r + 20} y1={yp(3)} y2={yp(3)} stroke={DAY.ink} strokeWidth={2} strokeDasharray="7 5" opacity={0.25 + 0.75 * three} />
    <Tag x={P.l - 16} y={yp(3) + 8} t="3 TW" size={26} c={DAY.ink} anchor="end" mono />
    <g opacity={three}><circle cx={xp(2026.25)} cy={yp(3)} r={8} fill={DAY.paper} stroke={DAY.ink} strokeWidth={3} />
      <Tag x={xp(2026.25) - 20} y={yp(3) - 26} t="passed 3 TW" size={40} c={DAY.ink} anchor="end" />
      <g opacity={early}><Tag x={xp(2026.25) - 20} y={yp(3) + 40} t="early 2026" size={26} c={DAY.ink2} anchor="end" /></g></g>
    <g opacity={was}><circle cx={xp(2022)} cy={yp(0.942)} r={7} fill={DAY.paper} stroke={DAY.ink} strokeWidth={3} />
      <Tag x={xp(2022) - 18} y={yp(0.942) - 22} t="about 1 TW, early 2022" size={26} c={DAY.ink} anchor="end" /></g>
    <g opacity={x3 * (1 - mod)}><Tag x={xp(2016)} y={yp(2.2)} t="×3 in four years" size={44} c={DAY.ink} /></g>
    {/* 2025: all the world's electricity as a module of 100 cells; solar's share lit */}
    <g opacity={mod}>
      <rect x={M.x - 14} y={M.y - 14} width={10 * (M.c + M.g) + 24} height={10 * (M.c + M.g) + 24} rx={6} fill="#C9CED6" stroke={DAY.ink2} strokeWidth={2} />
      {Array.from({length: 100}, (_, i) => { const cx = M.x + (i % 10) * (M.c + M.g), cy = M.y + Math.floor(i / 10) * (M.c + M.g), f = Math.max(0, Math.min(1, lit - i));
        return <g key={i}><rect x={cx} y={cy} width={M.c} height={M.c} rx={3} fill="#E8EBEF" />
          {f > 0 && <rect x={cx} y={cy} width={M.c * f} height={M.c} rx={3} fill="url(#pvC)" />}</g>; })}
      <Tag x={M.x - 14} y={M.y - 40} t="all the world's electricity, 2025" size={28} c={DAY.ink} />
      <Tag x={M.x - 14} y={M.y + 10 * (M.c + M.g) + 52} t="1 cell = 1%" size={20} c={DAY.mute} mono />
      <g opacity={fade(s, C.tenth + 0.2, C.tenth + 0.6)}><Tag x={M.x - 14} y={M.y + 10 * (M.c + M.g) + 92} t="solar: under a tenth (about 8.6%)" size={32} c={DAY.ink} /></g>
    </g>
  </Svg>
    <DayTitle t="The world's solar fleet" sub="installed capacity at each year's end · terawatts · linear" />
    <Svg><Src t="Capacity: IRENA; 2025–26 estimates (lighter, dashed): SolarPower Europe Global Market Outlook · electricity 2025: Ember Global Electricity Review (solar ≈ 8.6%)" /></Svg>
  </AbsoluteFill>;
};

// =============== 013 (L95) energy per kilogram: the same 1 kg cell, the energy packed into it (1 dot = 10 Wh) ===============
export const WH_CUE = {by: cue('L95', 'By'), best: cue('L95', 'best'), twice: cue('L95', 'twice'), kilogram: cue('L95', 'kilogram'), today: cue('L95', "today's,")};
export const WhKg: React.FC = () => {
  const s = useT(), C = WH_CUE;
  const cw = 360, chh = 560, y0 = 250, xa = 520, xb = 1140;
  const Cell: React.FC<{x: number; n: number; u: number; label: string; sub: string; sim?: boolean}> = ({x, n, u, label, sub, sim}) => {
    const cols = sim ? 6 : 6, rows = Math.ceil(n / cols), shown = Math.round(n * u);
    const px = (cw - 80) / (cols - 1), py = (chh - 120) / Math.max(1, (sim ? 10 : 10) - 1);
    return <g>
      <rect x={x} y={y0 + 24} width={cw} height={chh} rx={26} fill={DAY.paper2} stroke={DAY.ink2} strokeWidth={3} />
      <rect x={x + cw / 2 - 50} y={y0} width={100} height={28} rx={6} fill={DAY.ink2} />
      {Array.from({length: shown}, (_, i) => { const c = i % cols, r = Math.floor(i / cols), yy = y0 + 24 + chh - 60 - r * (py / (sim ? 1 : 2)) * (sim ? 1 : 1);
        const k = sim ? 1 : 2;   // today's 30 dots spread over the whole cell (half as dense); the mid-2030s 60 fill the same volume
        const yv = y0 + 24 + chh - 60 - (r * k) * (py / 2) * (sim ? 1 : 1);
        return <circle key={i} cx={x + 40 + c * px} cy={sim ? yy : yv} r={13} fill={sim ? DAY.cool : DAY.slate} opacity={sim ? 0.95 : 1} />; })}
      <Tag x={x + cw / 2} y={y0 + chh + 80} t={label} size={34} c={DAY.ink} anchor="middle" />
      <Tag x={x + cw / 2} y={y0 + chh + 112} t={sub} size={20} c={DAY.mute} anchor="middle" mono />
      <rect x={x - 62} y={y0 + chh / 2 - 10} width={50} height={40} rx={6} fill="none" stroke={DAY.mute} strokeWidth={1.5} />
      <Tag x={x - 37} y={y0 + chh / 2 + 17} t="1 kg" size={17} c={DAY.mute} anchor="middle" mono />
      {void rows}
    </g>;
  };
  const a = smooth(u01(s, C.best - 0.2, C.best + 1.0)), b = smooth(u01(s, C.twice - 0.1, C.kilogram + 0.4));
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    <g opacity={fade(s, C.by - 0.1, C.by + 0.4)}><Cell x={xa} n={30} u={a} label="best cells today" sub="~300 Wh per kg · lithium-ion" /></g>
    <g opacity={fade(s, C.twice - 0.3, C.twice + 0.1)}><Cell x={xb} n={60} u={b} label="mid-2030s" sub="~600 Wh per kg · simulation" sim /></g>
    <g opacity={fade(s, C.kilogram, C.kilogram + 0.4)}><Tag x={(xa + cw + xb) / 2} y={y0 + chh / 2 + 40} t="×2" size={84} c={DAY.ink} anchor="middle" /></g>
    <g opacity={fade(s, C.by, C.by + 0.4)}><circle cx={1640} cy={y0 + 60} r={13} fill={DAY.slate} /><Tag x={1664} y={y0 + 68} t="= 10 Wh" size={24} c={DAY.ink} mono />
      <Tag x={1626} y={y0 + 110} t="same size," size={22} c={DAY.mute} mono /><Tag x={1626} y={y0 + 138} t="same weight" size={22} c={DAY.mute} mono /></g>
  </Svg>
    <DayTitle t="Energy packed into a kilogram" sub="battery cells of the same weight · each dot is 10 watt-hours" />
    <SimTag o={fade(s, C.twice - 0.3, C.twice + 0.1)} />
    <Svg><Src t="Best lithium-ion cells in mass production ≈ 250–300 Wh/kg (maker specifications) · sodium-ion ≈ 175 Wh/kg (CATL Naxtra, 2025) · ×2 by the mid-2030s is the simulation" /></Svg>
  </AbsoluteFill>;
};

// =============== 015 (L97) 80 million km of power lines, to scale against the Earth-Sun distance ===============
// One linear axis in million km from the Earth to the Sun (149.6). The lines to add or replace by 2040 reach more than halfway;
// today's whole grid, the same length again, laid after them, runs past the Sun.
export const G80_CUE = {start: cue('L97', 'The', 2), adding: cue('L97', 'adding'), eighty: cue('L97', 'eighty'), km: cue('L97', 'kilometres'),
  by: cue('L97', 'by'), as: cue('L97', 'as', 3), entire: cue('L97', 'entire'), now: cue('L97', 'now.')};
export const Grid80: React.FC = () => {
  const s = useT(), C = G80_CUE;
  const x0 = 200, xs = 1580, km = (m: number) => x0 + (m / 149.6) * (xs - x0), y1 = 520, y2 = 640;
  const a = 80 * smooth(u01(s, C.adding - 0.1, C.km + 0.6)), b = 80 * smooth(u01(s, C.as - 0.1, C.now + 0.2));
  const cable = (xa: number, xb: number, y: number, c: string) => <g><line x1={xa} x2={xb} y1={y} y2={y} stroke={c} strokeWidth={10} strokeLinecap="round" />
    <line x1={xa} x2={xb} y1={y - 2} y2={y - 2} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" /></g>;
  const COP = '#B8692E';
  return <AbsoluteFill style={{background: '#0D1A2E'}}>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${xs}px 580px, rgba(255,220,140,0.55) 0px, rgba(255,170,60,0.22) 120px, rgba(13,26,46,0) 420px)`}} />
    <Svg>
      {/* the Sun (not to scale) and the Earth (not to scale) at their true distance on this axis */}
      <circle cx={xs} cy={580} r={46} fill="#FFE7A8" /><circle cx={xs} cy={580} r={38} fill="#FFF6DA" />
      <Tag x={xs} y={480} t="the Sun" size={30} c="#FFF2CF" anchor="middle" />
      <circle cx={x0} cy={580} r={16} fill="#3D7BC4" /><circle cx={x0 - 4} cy={576} r={7} fill="#7FB0E0" opacity={0.6} />
      <Tag x={x0} y={480} t="the Earth" size={30} c="#DDE7F2" anchor="middle" />
      <line x1={x0} x2={xs} y1={780} y2={780} stroke="#8FA2B6" strokeWidth={1} />
      {[0, 25, 50, 75, 100, 125, 149.6].map((m) => <g key={m}><line x1={km(m)} x2={km(m)} y1={772} y2={788} stroke="#8FA2B6" />
        <Tag x={km(m)} y={820} t={m === 149.6 ? '150' : String(m)} size={19} c="#8FA2B6" anchor="middle" mono /></g>)}
      <Tag x={x0} y={862} t="million km · linear · the Earth and the Sun are not to scale" size={19} c="#8FA2B6" mono />
      {a > 0.2 && cable(x0, km(a), y1, COP)}
      <g opacity={fade(s, C.adding, C.adding + 0.4)}><Tag x={km(Math.max(a, 8)) + 22} y={y1 + 10} t={`${Math.round(a)} million km`} size={30} c="#F3D2B3" mono />
        <Tag x={x0} y={y1 - 34} t="power lines to add or replace by 2040" size={26} c="#F3D2B3" /></g>
      <g opacity={fade(s, C.km, C.km + 0.4) * (1 - fade(s, C.as, C.as + 0.3))}><Tag x={km(80) + 22} y={y1 + 46} t="more than halfway to the Sun" size={24} c="#DDE7F2" mono /></g>
      {b > 0.2 && cable(km(80), km(80 + b), y2, '#8FA2B6')}
      <g opacity={fade(s, C.as, C.as + 0.4)}><Tag x={km(80)} y={y2 + 52} t="+ every power line that exists now" size={26} c="#DDE7F2" />
        <Tag x={km(80 + b) + 22} y={y2 + 10} t={b > 79 ? '160 million km: past the Sun' : `${Math.round(80 + b)} million km`} size={26} c="#DDE7F2" mono /></g>
    </Svg>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: 'inherit'}} />
    </div>
    <DayTitle t="Power lines" sub="lengths to scale · the Earth to the Sun" c="#EDF2F7" c2="#9FB0C2" />
    <Svg><Tag x={110} y={H - 40} t="IEA, Electricity Grids and Secure Energy Transitions (2023): ~80 million km added or refurbished by 2040, equal to the existing grid · Earth–Sun 149.6 million km" size={18} c="#8FA2B6" mono /></Svg>
  </AbsoluteFill>;
};

// =============== 024 (L99) how it fits: computing and AI's electricity, both indexed to 1 at the start of 2027 ===============
// One linear axis. Computing climbs to ×4,556; AI's electricity (×85) barely leaves the floor. Simulation: dashed from "today".
const SIM = sim as [number, number, number, number][];
export const FITS_CUE = {better: cue('L99', 'Better'), photonics: cue('L99', 'photonics'), how: cue('L99', 'how'), fits: cue('L99', 'fits'), power: cue('L99', 'power.')};
export const Fits: React.FC = () => {
  const s = useT(), C = FITS_CUE;
  const P = {l: 250, r: 1400, t: 240, b: 830}, Y1 = 5000, xp = (y: number) => P.l + ((y - 2027) / (2041 - 2027)) * (P.r - P.l), yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const e0 = SIM[0][2], eMul = SIM[SIM.length - 1][2] / e0, cMul = SIM[SIM.length - 1][3];
  const dA = lerp(2027, 2040.75, smooth(u01(s, C.better - 0.4, C.photonics + 0.4))), dB = lerp(2027, 2040.75, smooth(u01(s, C.photonics, C.how + 0.4)));
  const pc = SIM.filter((r) => r[0] <= dA).map((r) => [xp(r[0]), yp(r[3])] as [number, number]);
  const pe = SIM.filter((r) => r[0] <= dB).map((r) => [xp(r[0]), yp(r[2] / e0)] as [number, number]);
  const gap = fade(s, C.fits - 0.2, C.fits + 0.4);
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {[1000, 2000, 3000, 4000, 5000].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.35} />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`×${fmt(v)}`} size={19} c={DAY.mute} anchor="end" mono /></g>)}
    <Tag x={P.l - 16} y={P.b + 7} t="×1" size={19} c={DAY.mute} anchor="end" mono />
    {[2027, 2030, 2033, 2036, 2039].map((y) => <Tag key={y} x={xp(y)} y={P.b + 36} t={String(y)} size={19} c={DAY.mute} anchor="middle" mono />)}
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    <Tag x={xp(2027)} y={P.b - 14} t="today = 1" size={18} c={DAY.mute} mono />
    {pc.length > 1 && <path d={pathOf(pc)} fill="none" stroke={DAY.cool} strokeWidth={4} strokeDasharray="12 7" />}
    {pe.length > 1 && <path d={pathOf(pe)} fill="none" stroke={DAY.slate} strokeWidth={4} strokeDasharray="12 7" />}
    {pc.length > 1 && <g><circle cx={pc[pc.length - 1][0]} cy={pc[pc.length - 1][1]} r={6} fill={DAY.cool} stroke={DAY.paper} strokeWidth={2} />
      <Tag x={pc[pc.length - 1][0] + 18} y={pc[pc.length - 1][1] + 10} t={dA > 2040.7 ? `computing ×${fmt(cMul)}` : 'computing'} size={32} c={DAY.coolD} /></g>}
    {pe.length > 1 && <g><circle cx={pe[pe.length - 1][0]} cy={pe[pe.length - 1][1]} r={6} fill={DAY.slate} stroke={DAY.paper} strokeWidth={2} />
      <Tag x={pe[pe.length - 1][0] + 18} y={pe[pe.length - 1][1] - 10} t={dB > 2040.7 ? `AI's electricity ×${Math.round(eMul)}` : "AI's electricity"} size={32} c={DAY.ink} /></g>}
    <g opacity={gap}>
      <path d={`M${P.r + 6},${yp(eMul) - 34} V${yp(cMul) + 30}`} stroke={DAY.ink2} strokeWidth={1.5} />
      <Tag x={P.r + 24} y={yp(2300)} t={`about ${Math.round(cMul / eMul / 10) * 10} times more`} size={34} c={DAY.ink} />
      <Tag x={P.r + 24} y={yp(2300) + 38} t="computing per watt" size={34} c={DAY.ink} />
      <Tag x={P.r + 24} y={yp(2300) + 76} t="better design, and photonics" size={20} c={DAY.mute} mono />
    </g>
  </Svg>
    <DayTitle t="How it fits" sub="growth from the start of 2027, both indexed to 1 · linear" />
    <SimTag />
    <Svg><Src t={`Simulation (Pact) · typical run that went well · not a forecast · computing ×${fmt(cMul)} (H100-equivalents) · AI power ${e0.toFixed(3)} → ${SIM[SIM.length - 1][2].toFixed(2)} TW (×${Math.round(eMul)})`} /></Svg>
  </AbsoluteFill>;
};

// =============== 030 (L101) fusion gain: the Lawson "onion" ===============
// Triple product (peak n·T·τE) against peak ion temperature, both linear. The contours of scientific gain Q radiate in nested
// bands toward ignition; the measured records (Wurzel & Hsu 2022, Table 6) arrive year by year, every device's best climbing
// toward the bands; the axes zoom out from the region where all experiments sit to show ignition; the simulation's early-2030s
// reactor (Q > 10) lands, ringed. Laser fusion (NIF, gain > 1 in 2022) uses a different measure and is noted, not plotted.
type LW = {contours: Record<string, [number, number][]>; records: [string, number, number, number][]};
const LWD = lawson as unknown as LW;
const BANDS: [string, string, string][] = [['0.1', '1', '#EDE3F2'], ['1', '2', '#DCC8EA'], ['2', '5', '#C6A6E0'], ['5', '10', '#A97FD2'], ['10', 'ign', '#8A56C0']];
const NAMED = new Set(['JET', 'JT-60U', 'TFTR', 'KSTAR', 'EAST', 'W7-X', 'DIII-D']);
export const GAIN_CUE = {in: cue('L101', 'In', 1), early: cue('L101', 'early', 1), experimental: cue('L101', 'experimental', 2), releases: cue('L101', 'releases'),
  ten: cue('L101', 'ten'), heat: cue('L101', 'heat'), settles: cue('L101', 'settles'), physics: cue('L101', 'physics.')};
export const Gain: React.FC = () => {
  const s = useT(), C = GAIN_CUE;
  const z = smooth(u01(s, C.experimental - 0.2, C.releases + 0.9));
  const P = {l: 240, r: 1380, t: 230, b: 850}, X1 = 50, Y1 = lerp(9e20, 1.25e22, z);
  const xp = (T: number) => P.l + (T / X1) * (P.r - P.l), yp = (v: number) => P.b - (v / Y1) * (P.b - P.t);
  const year = lerp(1966, 2020, smooth(u01(s, C.in - 0.3, C.experimental - 0.1)));
  const cpath = (k: string) => pathOf(LWD.contours[k].map(([T, v]) => [xp(T), yp(v)]));
  // a band: between contour a (lower) and contour b (upper), closed along the top of the plot
  const band = (a: string, b: string) => { const A = LWD.contours[a].map(([T, v]) => [xp(T), yp(v)] as [number, number]), B = LWD.contours[b].map(([T, v]) => [xp(T), yp(v)] as [number, number]).reverse();
    return pathOf(A) + `L${A[A.length - 1][0]},${P.t - 400}L${B[0][0]},${P.t - 400}` + B.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join('') + `L${B[B.length - 1][0]},${P.t - 400}L${A[0][0]},${P.t - 400}Z`; };
  const recs = LWD.records.filter((r) => r[1] <= year);
  const best = new Map<string, [string, number, number, number][]>(); for (const r of LWD.records) { if (!best.has(r[0])) best.set(r[0], []); best.get(r[0])!.push(r); }
  const simU = snap(u01(s, C.ten - 0.3, C.ten + 0.6)), SIMP: [number, number] = [21, 5.6e21];
  const labelAt = (k: string, T: number) => { const c = LWD.contours[k]; const p = c.reduce((m, q) => Math.abs(q[0] - T) < Math.abs(m[0] - T) ? q : m, c[0]); return [xp(p[0]), yp(p[1])]; };
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    <defs><clipPath id="plot"><rect x={P.l} y={P.t} width={P.r - P.l} height={P.b - P.t} /></clipPath></defs>
    <g clipPath="url(#plot)">
      {BANDS.map(([a, b, c]) => <path key={a} d={band(a, b)} fill={c} fillRule="evenodd" />)}
      <path d={cpath('ign') + `L${xp(60)},${P.t - 400}L${xp(2)},${P.t - 400}Z`} fill="#6A3A9E" />
      {['0.1', '1', '2', '5', '10', 'ign'].map((k) => <path key={k} d={cpath(k)} fill="none" stroke={k === 'ign' ? '#3E1E66' : '#FFFFFF'} strokeWidth={k === '1' || k === 'ign' ? 2.5 : 1.2} strokeOpacity={0.9} />)}
    </g>
    {/* contour names */}
    {[['1', 'Q = 1 · breakeven', 40, 0], ['10', 'Q = 10', 44, z], ['ign', 'ignition', 40, z], ['0.1', 'Q = 0.1', 44, 1 - z]].map(([k, t, T, o]) => { const [x, y] = labelAt(k as string, T as number);
      return y > P.t + 10 && y < P.b - 10 ? <g key={k as string} opacity={o as number}><Tag x={x + 10} y={y - 10} t={t as string} size={22} c={k === 'ign' || k === '10' ? '#FFFFFF' : DAY.ink} mono /></g> : null; })}
    {/* axes */}
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} /><line x1={P.l} x2={P.l} y1={P.t} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    {[0, 10, 20, 30, 40, 50].map((T) => <Tag key={T} x={xp(T)} y={P.b + 34} t={String(T)} size={19} c={DAY.mute} anchor="middle" mono />)}
    <Tag x={P.r} y={P.b + 70} t="plasma temperature at the centre · keV (10 keV ≈ 116 million °C)" size={19} c={DAY.mute} anchor="end" mono />
    {(z < 0.5 ? [2e20, 4e20, 6e20, 8e20] : [2e21, 4e21, 6e21, 8e21, 10e21, 12e21]).map((v) => <g key={v} opacity={z < 0.5 ? 1 - 2 * z : 2 * z - 1}>
      <Tag x={P.l - 14} y={yp(v) + 7} t={v < 1e21 ? `${v / 1e20}×10²⁰` : `${v / 1e21}×10²¹`} size={18} c={DAY.mute} anchor="end" mono /></g>)}
    <Tag x={P.l} y={P.t - 16} t="density × temperature × confinement time (m⁻³ keV s)" size={19} c={DAY.mute} mono />
    {/* every device's best, joined in time order */}
    {[...best.entries()].filter(([n]) => NAMED.has(n)).map(([n, rs]) => { const v = rs.filter((r) => r[1] <= year); if (v.length < 2) return null;
      return <path key={n} d={pathOf(v.map((r) => [xp(r[2]), yp(r[3])]))} fill="none" stroke={DAY.ink2} strokeWidth={1.2} strokeOpacity={0.6} />; })}
    {recs.map((r, i) => { const a = snap(u01(year, r[1], r[1] + 2.5)), [x, y] = [xp(r[2]), yp(r[3])], last = best.get(r[0])!.filter((q) => q[1] <= year).slice(-1)[0] === r;
      return <g key={i} opacity={a}><circle cx={x} cy={y} r={7} fill={DAY.ink} stroke={DAY.paper} strokeWidth={2} />
        {last && NAMED.has(r[0]) && <Tag x={x + 12} y={y - 10} t={`${r[0]} ${r[1]}`} size={19} c={DAY.ink} mono />}</g>; })}
    <Tag x={P.r - 10} y={P.t + 40} t={String(Math.round(Math.min(2019, year)))} size={44} c={DAY.ink} anchor="end" mono />
    {simU > 0 && <g opacity={simU}><circle cx={xp(SIMP[0])} cy={yp(SIMP[1])} r={10} fill={DAY.cool} stroke="#FFFFFF" strokeWidth={2.5} />
      <circle cx={xp(SIMP[0])} cy={yp(SIMP[1])} r={22 + 6 * Math.sin(s * 3)} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="6 5" />
      <Tag x={xp(SIMP[0]) + 34} y={yp(SIMP[1]) - 4} t="early 2030s: Q > 10" size={28} c="#FFFFFF" />
      <Tag x={xp(SIMP[0]) + 34} y={yp(SIMP[1]) + 24} t="simulation" size={20} c="#FFFFFF" mono /></g>}
    {/* right column */}
    <g opacity={fade(s, C.in, C.in + 0.4)}><Tag x={1440} y={330} t="Q: fusion power out" size={26} c={DAY.ink} /><Tag x={1440} y={362} t="÷ power used to heat" size={26} c={DAY.ink} />
      <Tag x={1440} y={394} t="the plasma" size={26} c={DAY.ink} /><circle cx={1450} cy={440} r={7} fill={DAY.ink} /><Tag x={1466} y={447} t="a record, measured" size={20} c={DAY.mute} mono /></g>
    <g opacity={fade(s, C.heat, C.heat + 0.4)}><Tag x={1440} y={540} t="laser fusion (NIF) passed" size={20} c={DAY.mute} mono /><Tag x={1440} y={566} t="gain 1 in 2022 on its own" size={20} c={DAY.mute} mono />
      <Tag x={1440} y={592} t="measure: not on this chart" size={20} c={DAY.mute} mono /></g>
    <g opacity={fade(s, C.settles, C.settles + 0.4)}><Tag x={1440} y={700} t="settles the physics" size={34} c={DAY.ink} /></g>
  </Svg>
    <DayTitle t="Fusion gain" sub={z > 0.5 ? 'magnetic confinement · zoomed out to ignition · linear' : 'magnetic confinement · every dot a measured record · linear'} />
    <SimTag o={simU} />
    <Svg><Src t="Records and Q contours: Wurzel & Hsu, Physics of Plasmas 29, 062103 (2022), peak values; contours for peaked profiles, low impurities · the early-2030s point is the simulation" /></Svg>
  </AbsoluteFill>;
};
