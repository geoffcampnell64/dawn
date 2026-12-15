// P4 charts, Review 6 (Geoff's P4 v05 notes, batch 3; the expert data-viz pass). One daylight style for every Part Four chart:
// paper ground, ink type, hairline grid, direct labels, linear axes (zoom out, never log; one exception: 030 Gain, Geoff r7), one idea per phrase landing on its
// word (cue() reads vo/P4/words.json, so a re-take retimes itself). Solar marks wear the cell iridescence (kit SOL / SolarGrad);
// the planet's CO2 wears heat; machines wear cool. Projections and simulation: dashed lines + the SimTag chip (G10).
// Nothing that matters sits below y = 920 (G9: the subtitle band); only the small source line lives there.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Svg, Tag} from '../charts/ChartKit';
import lawson from './lawson.json';
import price from './price.json';
import sim from './sim.json';
import panelLayers from './solar_panel_layers.json';
import {DAY, DayTitle, FPS, HEAT, SOL, SRC_Y, SimTag, SolarGrad, cue, cueEnd, fade, hash, lerp, sector, settle, smooth, snap, u01, useT} from './kit';
import {SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

// v8 credits (option B, 15 Dec): chart footers stay under the title, in the faint small type of lib/Credit (16 px, 60 % receding to 45 %)
const Src: React.FC<{t: string; c?: string; size?: number; hold?: boolean; since?: number}> = ({t, c = DAY.mute, size = SOURCE_TYPE.fontSize, hold = false, since}) => { const f = useCurrentFrame(); return <g opacity={SOURCE_TYPE.opacity * (hold ? 1 : SOURCE_RECEDE(since ?? f / FPS))}><Tag x={110} y={SRC_Y} t={t} size={size} c={c} mono /></g>; };   // E1: recedes (`since`: seconds since the line appeared)
const pathOf = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');
// v8 (Geoff 15 Dec: "some of the graphs get stuttery at the end of their movement"): a line drawn by keeping only the data points
// up to the moving end advanced one sample at a time (a year, or half a year), so as its ease slowed the head and its tag jumped
// 10-57 px and then held for several frames (Price, Bet). These charts are meant to move smoothly (no "on twos" here), so a drawn
// line now always ends exactly at its moving end, its last point interpolated between the samples either side.
const upTo = (A: [number, number][], b: number): [number, number][] => {
  const out = A.filter(([x]) => x <= b + 1e-6), last = out[out.length - 1], nx = A.find(([x]) => x > b + 1e-6);
  if (last && nx && b - last[0] > 1e-6) out.push([b, last[1] + (nx[1] - last[1]) * (b - last[0]) / (nx[0] - last[0])]);
  return out;
};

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
  const P = {l: 520, r: 1760}, Y1 = 7.2, xp = (y: number) => P.l + (y / Y1) * (P.r - P.l);
  const clock = Y1 * smooth(u01(s, C.chips - 0.1, C.them + 0.25));
  const yC = 430, yG = 700, done = 6;                                     // gas plant: about 5-7 years, drawn at 6
  const build = Math.min(1, clock / done);
  return <AbsoluteFill style={{background: DAY.paper}}><Svg><defs><filter id="raceGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter></defs>
    <line x1={P.l} x2={P.r} y1={840} y2={840} stroke={DAY.ink2} strokeWidth={1.5} />{/* r7: axis lifted out of the subtitle band */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={832} y2={848} stroke={DAY.mute} />
      <Tag x={xp(y)} y={874} t={y === 0 ? 'ordered' : `${y} yr`} size={20} c={DAY.mute} anchor="middle" mono /></g>)}
    <line x1={xp(clock)} x2={xp(clock)} y1={300} y2={840} stroke={DAY.ink} strokeWidth={1.5} opacity={0.5} />
    {/* review_dataviz #69: the running clock is labelled */}
    <Tag x={xp(clock) - 8} y={296} t="time since the order" size={20} c={DAY.ink} anchor="end" mono />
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
      {/* lift (#69): once it runs, the plant gives off heat: a soft warm plume rising from the stack and a glow along the hall */}
      {build >= 1 && <g filter="url(#raceGlow)"><ellipse cx={51} cy={-215} rx={16} ry={30} fill={HEAT.hot} opacity={0.35} /><ellipse cx={58} cy={-262} rx={22} ry={28} fill={HEAT.hot} opacity={0.18} />
        <rect x={-70} y={-16} width={140} height={16} fill={HEAT.hot} opacity={0.25} /></g>}
    </g>
    <line x1={xp(0)} x2={xp(clock)} y1={yG + 80} y2={yG + 80} stroke={DAY.slate} strokeWidth={2} opacity={0.6} />
  </Svg>
    <DayTitle t="Chips arrive faster than power" sub="from the day each is ordered · linear time" />
    <Svg><Src t="Chips: a new data-centre GPU generation each year (Nvidia roadmap 2024–28) · gas plants: about 5–7 years from order to power, with turbine backlogs (2025 reports)" /></Svg>
  </AbsoluteFill>;
};

// =============== 005 (L93) the bet: ONE stock, two futures (docs/viz_audit.md §2.3 H1) ===============
// The y axis is the CO2 from the race's gas plants that is still in the air (1 = one year of all of them at full output); the
// x axis is linear and zooms out to 2527 on "centuries". The decay is the IPCC carbon-cycle response (Joos et al. 2013,
// multi-model mean: about a fifth stays for many centuries). Emission shapes are illustrative: if the clean build-out is fast
// and very large, the plants idle by ~2040 (a small hump that decays); if it isn't, they run their 40 years to ~2070.
export const BET_CUE = {
  bet: cue('L93', 'bet'), race: cue('L93', 'race'), clean: cue('L93', 'clean', 2), afterwards: cue('L93', 'afterwards,'), pays: cue('L93', 'pays'),
  fast: cue('L93', 'fast'), large: cue('L93', 'large.'), isnt: cue('L93', "isn't,"), keep: cue('L93', 'keep'), forty: cue('L93', 'forty'),
  carbon: cue('L93', 'carbon'), stays: cue('L93', 'stays'), centuries: cue('L93', 'centuries.'),
};
const emitGood = (y: number) => y < 2026.9 ? 0 : y < 2028 ? (y - 2026.9) / 1.1 : y < 2032 ? 1 : y < 2040 ? 1 - 0.95 * smooth((y - 2032) / 8) : y < 2060 ? 0.05 : 0;
const emitBad = (y: number) => y < 2026.9 ? 0 : y < 2028 ? (y - 2026.9) / 1.1 : y < 2070 ? 1 : 0;
const IRF = (t: number) => 0.2173 + 0.224 * Math.exp(-t / 394.4) + 0.2824 * Math.exp(-t / 36.54) + 0.2763 * Math.exp(-t / 4.304);
const airOf = (emit: (y: number) => number) => { const out: [number, number][] = [];
  for (let y = 2026; y <= 2527; y += y < 2080 ? 0.5 : 2) { let a = 0; for (let e = 2027; e <= Math.min(y, 2070); e += 0.25) a += emit(e) * 0.25 * IRF(y - e); out.push([y, a]); } return out; };
const AIR_G = airOf(emitGood), AIR_B = airOf(emitBad);
export const Bet: React.FC = () => {
  const s = useT(), C = BET_CUE;
  const z = smooth(u01(s, C.stays - 0.1, C.centuries + 0.5));
  const X0 = 2020, X1 = lerp(2085, 2527, z), P = {l: 250, r: 1480, t: 300, b: 830}, YM = 32;
  const xp = (y: number) => P.l + ((y - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (v / YM) * (P.b - P.t);
  // the shared trunk (both futures) draws with the race; then the good branch; then the bad branch runs on
  const trunk = lerp(2026, 2032, smooth(u01(s, C.race - 0.3, C.afterwards + 0.3)));
  const gEnd = Math.min(X1, lerp(2032, 2527, smooth(u01(s, C.clean, C.large + 0.6)) * (0.11 + 0.89 * z)));   // QA 12 Dec: never past the axis end
  const bEnd = lerp(2032, lerp(2085, 2527, z), smooth(u01(s, C.isnt, C.forty + 1.4)));
  const pick = (A: [number, number][], a: number, b: number) => upTo(A, b).filter(([y]) => y >= a).map(([y, v]) => [xp(y), yp(v)] as [number, number]);
  const pT = pick(AIR_B, 2026, trunk), pG = s >= C.clean ? pick(AIR_G, 2032, gEnd) : [], pB = s >= C.isnt ? pick(AIR_B, 2032, bEnd) : [];
  const area = (p: [number, number][]) => p.length < 2 ? '' : `M${p[0][0]},${P.b}` + p.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join('') + `L${p[p.length - 1][0]},${P.b}Z`;
  // the bet itself: the area between the two futures, shaded once both exist
  const both = fade(s, C.forty, C.forty + 0.8);
  const between = (() => { const m = Math.min(gEnd, bEnd), g = upTo(AIR_G, m).filter(([y]) => y >= 2032), b = upTo(AIR_B, m).filter(([y]) => y >= 2032);
    if (g.length < 2) return ''; return pathOf(b.map(([y, v]) => [xp(y), yp(v)])) + g.slice().reverse().map(([y, v]) => `L${xp(y).toFixed(1)},${yp(v).toFixed(1)}`).join('') + 'Z'; })();
  const ticks = z < 0.5 ? [2020, 2030, 2040, 2050, 2060, 2070, 2080] : [2100, 2200, 2300, 2400, 2500];
  const tickO = z < 0.5 ? 1 - z * 2 : z * 2 - 1;
  const RED = HEAT.red, AMBER = '#C98A2E', at = (A: [number, number][], y: number) => A.reduce((m, q) => Math.abs(q[0] - y) < Math.abs(m[0] - y) ? q : m, A[0])[1];
  const pk = AIR_B.reduce((m, q) => q[1] > m[1] ? q : m, AIR_B[0]);
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {[5, 10, 15, 20, 25, 30].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.3} />
      <Tag x={P.l - 14} y={yp(v) + 7} t={String(v)} size={19} c={DAY.mute} anchor="end" mono /></g>)}
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    <Tag x={P.l} y={P.t - 26} t="CO₂ from the race's gas plants still in the air" size={26} c={DAY.ink} />
    <Tag x={P.l} y={P.t - 2} t="CO₂ still in the air, in years' worth of the plants' emissions" size={18} c={DAY.mute} mono />
    {ticks.map((y) => <g key={y} opacity={tickO}><line x1={xp(y)} x2={xp(y)} y1={P.b} y2={P.b + 8} stroke={DAY.mute} />
      <Tag x={xp(y)} y={P.b + 34} t={String(y)} size={19} c={DAY.mute} anchor="middle" mono /></g>)}
    <line x1={xp(2026 + 11 / 12)} x2={xp(2026 + 11 / 12)} y1={P.t + 20} y2={P.b} stroke={DAY.ink} strokeWidth={1} opacity={0.45 * (1 - z)} />
    <Tag x={xp(2026 + 11 / 12) - 8} y={P.b - 12} t="today" size={18} c={DAY.mute} anchor="end" mono />
    {/* sparkle (#73): what stays in the air is smoke. A slow charcoal smoke texture (seeded noise, drifting up) inside the CO₂
        areas, darker where more of it remains; the lines and the areas' extents are unchanged */}
    <defs><filter id="betSmoke" filterUnits="userSpaceOnUse" x={P.l} y={P.t - 300} width={P.r - P.l + 10} height={P.b - P.t + 1200}>
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={23} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.14  0 0 0 0 0.13  0 0 0 1.4 -0.45" /></filter>
      <clipPath id="betAir">{pT.length > 1 && <path d={area(pT)} />}{pB.length > 1 && <path d={area(pB)} />}{pG.length > 1 && <path d={area(pG)} />}{between && <path d={between} />}</clipPath></defs>
    {pT.length > 1 && <g clipPath="url(#betAir)" opacity={0.5}><g transform={`translate(0 ${(-(s % 1000) * 3).toFixed(1)})`}><rect x={P.l} y={P.t - 300} width={P.r - P.l + 10} height={P.b - P.t + 1200} filter="url(#betSmoke)" /></g></g>}
    {between && <path d={between} fill={RED} fillOpacity={0.12 * both} />}
    {pT.length > 1 && <><path d={area(pT)} fill={RED} fillOpacity={0.12} /><path d={pathOf(pT)} fill="none" stroke={DAY.ink2} strokeWidth={3.5} strokeDasharray="14 9" /></>}
    {pB.length > 1 && <path d={pathOf(pB)} fill="none" stroke={RED} strokeWidth={3.5} strokeDasharray="14 9" />}
    {pG.length > 1 && <><path d={area(pG)} fill={AMBER} fillOpacity={0.18} /><path d={pathOf(pG)} fill="none" stroke={AMBER} strokeWidth={3.5} strokeDasharray="14 9" /></>}
    <g opacity={fade(s, C.race, C.race + 0.4) * (1 - fade(s, C.clean, C.clean + 0.4))}><Tag x={xp(2027)} y={yp(5) - 12} t="gas plants built for the race" size={24} c={DAY.ink} /></g>
    <g opacity={fade(s, C.fast - 0.2, C.fast + 0.4) * (1 - z)}><Tag x={xp(2041)} y={yp(at(AIR_G, 2041)) - 46} t="clean build-out fast and very large:" size={22} c={AMBER} />
      <Tag x={xp(2041)} y={yp(at(AIR_G, 2041)) - 20} t="the plants idle, the stock fades" size={22} c={AMBER} /></g>
    <g opacity={fade(s, C.forty - 0.2, C.forty + 0.4) * (1 - z)}>
      <path d={`M${xp(2030)},${yp(pk[1]) - 30} V${yp(pk[1]) - 40} H${xp(2070)} V${yp(pk[1]) - 30}`} fill="none" stroke={DAY.ink2} strokeWidth={1.5} />
      <Tag x={xp(2050)} y={yp(pk[1]) - 52} t="if it isn't: they run the 40 years they are built for" size={22} c={RED} anchor="middle" /></g>
    <g opacity={fade(s, C.carbon - 0.1, C.carbon + 0.4) * (1 - z)}><Tag x={xp(2071)} y={yp(pk[1]) + 95} t="then it decays slowly" size={20} c={DAY.mute} mono /></g>
    <g opacity={fade(s, C.centuries - 0.3, C.centuries + 0.3)}>
      <Tag x={P.r + 20} y={yp(at(AIR_B, 2527)) - 6} t="in 2527: a quarter of" size={24} c={RED} />
      <Tag x={P.r + 20} y={yp(at(AIR_B, 2527)) + 22} t="all it emitted" size={24} c={RED} />
      <Tag x={P.r + 20} y={yp(at(AIR_G, 2527)) + 28} t="if the bet pays: far less" size={20} c={AMBER} mono /></g>
  </Svg>
    <DayTitle t="The bet" sub={z > 0.5 ? 'illustrative · linear time, zoomed out to five centuries' : 'natural gas now, clean power later · illustrative · linear time'} />
    <Svg><Src t="Gas plant design life about 40 years (IEA) · CO₂ remaining: IPCC carbon-cycle impulse response (Joos et al. 2013, multi-model mean) · emission shapes illustrative" /></Svg>
  </AbsoluteFill>;
};

// =============== 007 (L95) the price: a panel's price per watt, then the price of the electricity it makes ===============
// A: module price (Our World in Data, 1975-2025), a price tag riding the line down; the axis rescales to 2010-25.
// B, on "in sunny places": the price of electricity from new plants (Lazard's yearly mean, US, unsubsidised, cents per kWh):
// solar's line falls through the grey band of new gas and coal and stays under it; the crossing is the claim; the record bid
// in a sunny place (Saudi Arabia, 2021) is the cheapest electricity ever sold. Right: the slot for Geoff's Blender panel.
const PR = price as [number, number][];
// Lazard LCOE (v14 2020 historical means, v15 2021), US$/MWh -> US cents/kWh
const LZ_YEARS = [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021];
const LZ_SOL = [35.9, 24.8, 15.7, 12.5, 9.8, 7.9, 6.4, 5.5, 5.0, 4.3, 4.0, 3.7, 3.6];
const LZ_GAS = [8.3, 8.3, 7.6, 7.5, 7.4, 7.4, 6.4, 6.3, 6.0, 5.8, 5.6, 5.9, 6.0];
const LZ_COAL = [11.1, 11.1, 11.1, 10.2, 10.5, 10.9, 10.8, 10.2, 10.2, 10.2, 10.9, 11.2, 10.8];
export const PRICE_CUE = {a: cue('L95', 'A'), factory: cue('L95', 'factory'), rising: cue('L95', 'rising'), steadily: cue('L95', 'steadily'),
  and: cue('L95', 'and', 2), sunny: cue('L95', 'sunny'), cheapest: cue('L95', 'cheapest'), ever: cue('L95', 'ever'), end: cue('L95', 'The', 3)};
// The panel (P4-007, tools/blender/solar_panel.py): an exploded crystalline-silicon module turning slowly, rendered at 2x with
// alpha (1120 x 1200, 252 frames from the shot's first frame) and shown at half size in the slot. Frames 1-36 the layers rise
// apart, then it turns 50 deg. Its layer labels are drawn here and ride the layers: each hangs off a point that stays visible
// for the whole turn (the front-right corner; the frame's right rail; the junction box's centre), read from the projected
// track in solar_panel_layers.json, with a short solid leader. They land one by one once the layers have opened.
type PanelPt = [number, number];
const PANEL = {x: 1250, y: 240, w: 560, h: 600, k: 0.5};
const P_TRACK = panelLayers.track as unknown as Record<string, Record<string, PanelPt[]>>;
const P_KEYS = Object.keys(P_TRACK).map(Number).sort((a, b) => a - b);
const panelAt = (layer: string, f: number, pick: (p: PanelPt[]) => PanelPt): PanelPt => {   // f: clip frame, 1-based like the PNGs
  const g = Math.max(P_KEYS[0], Math.min(P_KEYS[P_KEYS.length - 1], f));
  const j = Math.max(1, P_KEYS.findIndex((v) => v >= g)), a = P_KEYS[j - 1], b = P_KEYS[j], u = b > a ? (g - a) / (b - a) : 0;
  const pa = pick(P_TRACK[String(a)][layer]), pb = pick(P_TRACK[String(b)][layer]);
  return [PANEL.x + lerp(pa[0], pb[0], u) * PANEL.k, PANEL.y + lerp(pa[1], pb[1], u) * PANEL.k];
};
// track rows: [centre, corner -x-y, +x-y, +x+y, -x+y]; +x is the junction-box end, +x+y the corner nearest the label side
const corner = (p: PanelPt[]) => p[3];
const PANEL_LABELS: {key: string; t: string; pick: (p: PanelPt[]) => PanelPt; below?: boolean}[] = [
  {key: 'glass', t: 'glass', pick: corner},
  {key: 'eva_front', t: 'EVA', pick: corner},
  {key: 'cells', t: 'cells', pick: corner},
  {key: 'eva_back', t: 'EVA', pick: corner},
  {key: 'backsheet', t: 'backsheet', pick: corner},
  {key: 'frame', t: 'frame', pick: (p) => [(p[3][0] + p[4][0]) / 2, (p[3][1] + p[4][1]) / 2]},   // mid right rail (glass owns the corner)
  {key: 'jbox', t: 'junction box', pick: (p) => p[0], below: true},
];
const PANEL_LAND = 1.6, PANEL_STEP = 0.42;   // shot seconds: after the rise (1.5 s), one label every 0.42 s, the last by ~4.1 s ("steadily")
const PanelLabels: React.FC = () => {
  const f = useCurrentFrame(), sec = f / FPS;
  return <Svg>{PANEL_LABELS.map((l, i) => {
    const o = settle(u01(sec, PANEL_LAND + i * PANEL_STEP, PANEL_LAND + i * PANEL_STEP + 0.35));
    if (o <= 0) return null;
    const [ax, ay] = panelAt(l.key, f + 1, l.pick), d = snap(u01(sec, PANEL_LAND + i * PANEL_STEP, PANEL_LAND + i * PANEL_STEP + 0.2));
    const [ex, ey] = l.below ? [ax, ay + 10 + 16 * d] : [ax + 6 + 30 * d, ay];
    return <g key={l.key} opacity={o}>
      <circle cx={ax} cy={ay} r={2.4} fill={DAY.mute} />
      <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={DAY.mute} strokeWidth={1.4} />
      {l.below ? <Tag x={ax} y={ey + 19} t={l.t} size={18} c={DAY.mute} anchor="middle" mono /> : <Tag x={ex + 7} y={ay + 6} t={l.t} size={18} c={DAY.mute} mono />}
    </g>; })}</Svg>;
};
const PanelSlot: React.FC = () => <>
  <OffthreadVideo src={staticFile('p4/solar_panel.webm')} transparent muted style={{position: 'absolute', left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h}} />
  <PanelLabels />
</>;

export const Price: React.FC = () => {
  const s = useT(), C = PRICE_CUE;
  const z = smooth(u01(s, C.steadily - 0.3, C.steadily + 1.0)), B = smooth(u01(s, C.and - 0.2, C.sunny + 0.1));
  const P = {l: 230, r: 1030, t: 270, b: 820};   // QA 12 Dec: r 1150 -> 1030 so the price tag at the line's head ends left of the panel slot (x 1250)
  const X0 = lerp(1975, 2010, z), X1 = 2025.6, Y1 = lerp(140, 3, z);
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, Y1 * 1.1) / Y1) * (P.b - P.t);
  const end = lerp(1975, 2025, smooth(u01(s, C.factory - 0.2, C.steadily + 0.4)));
  const pts = upTo(PR, end).filter(([x]) => x >= X0 - 1);
  const dP = pathOf(pts.map(([x, v]) => [xp(x), yp(v)]));
  const head = pts[pts.length - 1] ?? PR[0];
  const yt = z < 0.5 ? [0, 20, 40, 60, 80, 100, 120, 140] : [0, 0.5, 1, 1.5, 2, 2.5, 3], xt = z < 0.5 ? [1975, 1985, 1995, 2005, 2015, 2025] : [2010, 2015, 2020, 2025];
  const to = z < 0.5 ? 1 - z * 2 : z * 2 - 1;
  const money = (v: number) => v >= 1 ? `$${v.toFixed(0)}` : `$${v.toFixed(2)}`;
  // B: electricity, cents per kWh; draws 2009 -> 2021 then zooms the y axis 0-36 -> 0-12 so the crossing and the record read
  const ez = smooth(u01(s, C.cheapest - 0.6, C.cheapest + 0.6)), EY = lerp(37, 12, ez);
  const ex = (y: number) => P.l + ((y - 2008.5) / (2022.5 - 2008.5)) * (P.r - P.l), ey = (c: number) => P.b - (Math.min(c, EY * 1.08) / EY) * (P.b - P.t);
  const eDraw = lerp(2009, 2021, smooth(u01(s, C.sunny - 0.1, C.cheapest + 0.1)));
  const ser = (v: number[]) => upTo(LZ_YEARS.map((y, i) => [y, v[i]] as [number, number]), eDraw);
  const sol = ser(LZ_SOL), gas = ser(LZ_GAS), coal = ser(LZ_COAL);
  const bandD = gas.length > 1 ? pathOf(coal.map(([y, v]) => [ex(y), ey(v)])) + gas.slice().reverse().map(([y, v]) => `L${ex(y).toFixed(1)},${ey(v).toFixed(1)}`).join('') + 'Z' : '';
  const rec = fade(s, C.ever - 0.3, C.ever + 0.2);
  return <AbsoluteFill style={{background: DAY.paper}}>
    <Svg><defs><linearGradient id="pv" gradientUnits="userSpaceOnUse" x1={P.l} y1={0} x2={P.r} y2={0}><stop offset="0" stopColor={SOL.deep} /><stop offset="0.35" stopColor={SOL.indigo} /><stop offset="0.6" stopColor={SOL.violet} /><stop offset="0.85" stopColor={SOL.teal} /><stop offset="1" stopColor={SOL.sheen} /></linearGradient><SolarGrad id="pvA" x1={0} y1={1} x2={1} y2={0} o={0.22} /></defs>
      {/* A: the panel */}
      <g opacity={1 - B}>
        <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
        <g opacity={to}>{yt.filter((v) => v <= Y1 * 1.02).map((v) => <g key={v}>{/* review_dataviz #74: during the rescale, ticks above the axis top are dropped (they piled up at the clamp and mislabelled the curve) */}<line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.35} />
          <Tag x={P.l - 16} y={yp(v) + 7} t={z < 0.5 ? `$${v}` : `$${v.toFixed(2)}`} size={19} c={DAY.mute} anchor="end" mono /></g>)}
          {xt.map((x) => <Tag key={x} x={xp(x)} y={P.b + 36} t={String(x)} size={19} c={DAY.mute} anchor="middle" mono />)}</g>
        <svg x={P.l} y={P.t - 40} width={P.r - P.l + 4} height={P.b - P.t + 41} viewBox={`${P.l} ${P.t - 40} ${P.r - P.l + 4} ${P.b - P.t + 41}`}>
          {pts.length > 1 && <path d={dP + `L${xp(head[0])},${P.b}L${xp(pts[0][0])},${P.b}Z`} fill="url(#pvA)" />}
          <path d={dP} fill="none" stroke="url(#pv)" strokeWidth={4} strokeLinejoin="round" />
        </svg>
        {s > C.factory - 0.1 && (() => { const x = xp(head[0]), y = Math.max(P.t - 20, yp(head[1])), lab = `${money(head[1])} a watt`;
          return <g transform={`translate(${x + 14},${y - 30})`}><path d={`M0,30 L18,6 H${36 + lab.length * 15.6} V54 H18 Z`} fill={DAY.ink} />
            <circle cx={18} cy={30} r={4} fill={DAY.paper} /><Tag x={30} y={40} t={lab} size={26} c="#FFFFFF" mono /></g>; })()}
        <g opacity={fade(s, C.steadily + 0.5, C.steadily + 0.9)}><Tag x={P.l + 30} y={P.t + 20} t="about 1,100 times cheaper than in 1975" size={30} c={DAY.ink} /></g>
      </g>
      {/* B: the electricity */}
      {B > 0 && <g opacity={B}>
        {(ez < 0.5 ? [0, 10, 20, 30] : [0, 2, 4, 6, 8, 10, 12]).map((c) => <g key={c} opacity={ez < 0.5 ? 1 - 2 * ez : 2 * ez - 1}>
          <line x1={P.l} x2={P.r} y1={ey(c)} y2={ey(c)} stroke={DAY.line} strokeOpacity={0.35} /><Tag x={P.l - 16} y={ey(c) + 7} t={`${c}¢`} size={19} c={DAY.mute} anchor="end" mono /></g>)}
        {[2010, 2013, 2016, 2019, 2022].map((y) => <Tag key={y} x={ex(y)} y={P.b + 36} t={String(y)} size={19} c={DAY.mute} anchor="middle" mono />)}
        <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
        <svg x={P.l} y={P.t - 40} width={P.r - P.l + 4} height={P.b - P.t + 41} viewBox={`${P.l} ${P.t - 40} ${P.r - P.l + 4} ${P.b - P.t + 41}`}>
          {bandD && <path d={bandD} fill={DAY.mute} fillOpacity={0.3} />}
          {/* lift (#75): the gas and coal band carries the smoke texture of #73 (new fossil plants), the solar line stays clean */}
          {bandD && <><defs><clipPath id="lzBand"><path d={bandD} /></clipPath><filter id="lzSmoke" filterUnits="userSpaceOnUse" x={P.l} y={P.t - 200} width={P.r - P.l} height={P.b - P.t + 1100}>
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.016" numOctaves={4} seed={29} /><feColorMatrix type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.17  0 0 0 0 0.16  0 0 0 1.4 -0.45" /></filter></defs>
            <g clipPath="url(#lzBand)" opacity={0.5}><g transform={`translate(0 ${(-(s % 1000) * 3).toFixed(1)})`}><rect x={P.l} y={P.t - 200} width={P.r - P.l} height={P.b - P.t + 1100} filter="url(#lzSmoke)" /></g></g></>}
          {sol.length > 1 && <path d={pathOf(sol.map(([y, v]) => [ex(y), ey(v)]))} fill="none" stroke="url(#pv)" strokeWidth={4.5} strokeLinejoin="round" />}
        </svg>
        {eDraw >= 2016 - 1e-6 && <Tag x={ex(2016.3)} y={ey(LZ_COAL[7]) - 14} t="new gas and coal plants" size={24} c={DAY.ink2} />}
        {sol.length > 1 && <Tag x={ex(sol[sol.length - 1][0]) + 14} y={ey(sol[sol.length - 1][1]) + 26} t="new solar" size={26} c={SOL.cell} />}
        <g opacity={fade(s, C.cheapest - 0.4, C.cheapest)}><circle cx={ex(2016)} cy={ey(5.9)} r={9} fill="none" stroke={DAY.ink} strokeWidth={2.5} />
          <Tag x={ex(2016) + 6} y={ey(5.9) - 22} t="cheaper than new gas and coal" size={22} c={DAY.ink} /></g>
        <g opacity={rec}><circle cx={ex(2021)} cy={ey(1.04)} r={10} fill="url(#pv)" stroke={DAY.paper} strokeWidth={3} />
          <Tag x={ex(2021) - 18} y={ey(1.04) - 20} t="1.04¢: the cheapest ever sold" size={26} c={SOL.cell} anchor="end" />
          <Tag x={ex(2021) - 18} y={ey(1.04) + 34} t="record bid, sunny Saudi Arabia, 2021" size={18} c={DAY.mute} anchor="end" mono /></g>
      </g>}
    </Svg>
    <PanelSlot />
    <DayTitle t={B > 0.5 ? 'The price of solar electricity' : 'The price of a solar panel'} sub={B > 0.5 ? 'US cents per kilowatt-hour from a new power plant · linear' : 'US dollars per watt of panel, adjusted for inflation · linear'} />
    <Svg><Src t={B > 0.5 ? 'Electricity from new plants: Lazard LCOE (v14, v15), yearly means, US, unsubsidised · record: Al Shuaibah PV tender, Saudi Arabia, 2021'
      : 'Solar PV module prices: IRENA and Nemet (2009), via Our World in Data · 2024 US$ per watt · axis rescaled to 2010–2025 (same data)'} since={B > 0.5 ? s - (C.and + C.sunny - 0.1) / 2 : undefined} /></Svg>
  </AbsoluteFill>;
};

// =============== 008 (L95) the solar fleet passes 3 TW; then solar's share of the world's electricity ===============
// Cumulative capacity at each year's end (IRENA; SolarPower Europe for 2025 and 2026, estimates lighter), area in the cell
// iridescence; the 3 TW line is crossed and passed. Then 2025's electricity as 100 cells (a module: 1 cell = 1%), ~8.6 lit.
const CAP: [number, number][] = [[2011, 0.041], [2012, 0.071], [2013, 0.101], [2014, 0.139], [2015, 0.179], [2016, 0.230], [2017, 0.306], [2018, 0.405],
  [2019, 0.509], [2020, 0.627], [2021, 0.771], [2022, 0.942], [2023, 1.177], [2024, 1.624], [2025, 2.221]];
const CAP_EST: [number, number][] = [[2025, 2.221], [2026, 2.85], [2026.25, 3.0], [2026.5, 3.17]];
export const CAP_CUE = {
  start: cue('L95', 'The', 3), fleet: cue('L95', 'fleet'), passed: cue('L95', 'passed'), three: cue('L95', 'three'), early: cue('L95', 'early'),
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
  const CELL = xp(2013) - xp(2011), G = 2.5, CH = 9;                       // #76: cell pitch = 2 years; backsheet gap; chamfer
  const ar = (p: [number, number][]) => p.length < 2 ? '' : `M${xp(p[0][0])},${P.b}` + p.map(([x, v]) => `L${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('') + `L${xp(p[p.length - 1][0])},${P.b}Z`;
  const ln = (p: [number, number][]) => pathOf(p.map(([x, v]) => [xp(x), yp(v)]));
  const three = fade(s, C.three - 0.1, C.three + 0.4), early = fade(s, C.early - 0.1, C.early + 0.4), was = fade(s, C.four - 0.3, C.four + 0.3);
  const x3 = fade(s, C.times - 0.2, C.times + 0.3);
  const mod = fade(s, C.even - 0.1, C.even + 0.5), lit = smooth(u01(s, C.tenth - 0.3, C.tenth + 0.9)) * 8.6;
  const M = {x: 1320, y: 330, c: 40, g: 4};                                // the module: 10 x 10 cells
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    <defs><SolarGrad id="pvF" x1={0} y1={1} x2={1} y2={0} /><SolarGrad id="pvE" x1={0} y1={1} x2={1} y2={0} o={0.45} /><SolarGrad id="pvC" x1={0} y1={1} x2={1} y2={0} /></defs>
    {[1, 2].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={DAY.line} strokeOpacity={0.4} />
      <Tag x={P.l - 16} y={yp(v) + 7} t={`${v} TW`} size={20} c={DAY.mute} anchor="end" mono /></g>)}
    {[2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].map((x) => <Tag key={x} x={xp(x)} y={P.b + 36} t={String(x)} size={19} c={DAY.mute} anchor="middle" mono />)}
    {/* Geoff 14 Dec (#76): the area is a solar panel surface. Monocrystalline cells (deep blue-black, small chamfered corners,
        faint silver busbars) on a light backsheet, one cell = 2 years wide and as many px tall, the grid anchored on the axes so
        whole cells sit on the baseline. The cell iridescence (pvF) is the light on the panel, screened over the cells. The
        clip is the area itself, so the cells are revealed as the curve draws. 2025-26 estimates: the same cells, lighter. */}
    <defs>
      <pattern id="pvCells" patternUnits="userSpaceOnUse" x={P.l} y={P.b} width={CELL} height={CELL}>
        <rect width={CELL} height={CELL} fill="#E7EAEE" />
        <path d={`M${G + CH},${G} H${CELL - G - CH} L${CELL - G},${G + CH} V${CELL - G - CH} L${CELL - G - CH},${CELL - G} H${G + CH} L${G},${CELL - G - CH} V${G + CH} Z`} fill="#0C1328" />
        {[1, 3, 5, 7].map((k) => <line key={k} x1={(CELL * k) / 8} x2={(CELL * k) / 8} y1={G + 2} y2={CELL - G - 2} stroke="#C9D3E0" strokeOpacity={0.16} strokeWidth={1.5} />)}
      </pattern>
      <clipPath id="pvMeasClip"><path d={ar(meas) || 'M0,0Z'} /></clipPath>
      <clipPath id="pvEstClip"><path d={ar(est) || 'M0,0Z'} /></clipPath>
    </defs>
    {meas.length > 1 && <g style={{isolation: 'isolate'}}>
      <rect x={P.l} y={P.t - 40} width={P.r - P.l + 20} height={P.b - P.t + 40} fill="url(#pvCells)" clipPath="url(#pvMeasClip)" />
      <path d={ar(meas)} fill="url(#pvF)" opacity={0.74} style={{mixBlendMode: 'screen'}} /></g>}
    {est.length > 1 && <g opacity={0.5} style={{isolation: 'isolate'}}>
      <rect x={P.l} y={P.t - 40} width={P.r - P.l + 20} height={P.b - P.t + 40} fill="url(#pvCells)" clipPath="url(#pvEstClip)" />
      <path d={ar(est)} fill="url(#pvF)" opacity={0.74} style={{mixBlendMode: 'screen'}} /></g>}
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
    <g opacity={x3 * (1 - mod)}><Tag x={xp(2015.3)} y={yp(2.2)} t="three times as much in four years" size={34} c={DAY.ink} /></g>
    {/* 2025: all the world's electricity as a module of 100 cells; solar's share lit */}
    <g opacity={mod}>
      <rect x={M.x - 14} y={M.y - 14} width={10 * (M.c + M.g) + 24} height={10 * (M.c + M.g) + 24} rx={6} fill="#C9CED6" stroke={DAY.ink2} strokeWidth={2} />
      {Array.from({length: 100}, (_, i) => { const cx = M.x + (i % 10) * (M.c + M.g), cy = M.y + Math.floor(i / 10) * (M.c + M.g), f = Math.max(0, Math.min(1, lit - i));
        return <g key={i}><rect x={cx} y={cy} width={M.c} height={M.c} rx={3} fill="#E8EBEF" />
          {f > 0 && <rect x={cx} y={cy} width={M.c * f} height={M.c} rx={3} fill="url(#pvC)" />}</g>; })}
      <Tag x={M.x - 14} y={M.y - 40} t="all the world's electricity, 2025" size={28} c={DAY.ink} />
      <Tag x={M.x - 14} y={M.y + 10 * (M.c + M.g) + 44} t="1 cell = 1%" size={20} c={DAY.mute} mono />
      <g opacity={fade(s, C.tenth + 0.2, C.tenth + 0.6)}><Tag x={M.x - 14} y={M.y + 10 * (M.c + M.g) + 86} t="solar: under a tenth" size={34} c={DAY.ink} /></g>
    </g>
  </Svg>
    <DayTitle t="The world's solar fleet" sub="installed capacity at each year's end · terawatts · linear" />
    <Svg><Src t="Capacity: IRENA; 2025–26 estimates (lighter, dashed): SolarPower Europe, Global Market Outlook · electricity 2025: Ember, Global Electricity Review (solar 8.6%)" /></Svg>
  </AbsoluteFill>;
};

// =============== 013 (L95) energy per kilogram (docs/viz_audit.md §2.3 I1, "the shift clock") ===============
// Left: the same 1 kg cell, the energy packed into it as dots (1 dot = 10 Wh): today's best ~300 Wh, the mid-2030s ~600 Wh,
// twice as dense in the same volume. Right: what that buys a humanoid robot with the same battery weight, on a 24-hour dial:
// about 4 hours a charge today (maker specs: 2-5 h), a full 8-hour shift at twice the density.
export const WH_CUE = {by: cue('L95', 'By', 3), mid: cue('L95', 'midtwenty'), best: cue('L95', 'best'), twice: cue('L95', 'twice'), kilogram: cue('L95', 'kilogram'), today: cue('L95', "today's,")};
export const WhKg: React.FC = () => {
  const s = useT(), C = WH_CUE;
  const a = smooth(u01(s, C.best - 0.3, C.best + 0.7)), b = smooth(u01(s, C.twice - 0.2, C.kilogram + 0.3));
  // the cell: 6 columns x 10 rows of slots; today's 30 dots sit in every other row, the mid-2030s fills the rest
  const cx0 = 520, cy0 = 270, cw = 380, chh = 560, cols = 6, rows = 10, px = (cw - 90) / (cols - 1), py = (chh - 110) / (rows - 1);
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    // v8 (stutter): k = the dot's rank in its own group, 0-29 (was floor(i / 2) over the whole grid, which skipped 3 numbers per row, so
    // the fill ran in bursts of 3 dots with 2-4 frame holds between rows)
    const i = r * cols + c, today = r % 2 === 0, k = today ? (r / 2) * cols + c : 30 + ((r - 1) / 2) * cols + c;
    // v8 (stutter): each dot grows in as the count passes it (was: popped whole, so as the count's ease slowed the last dots
    // arrived as isolated pops 2-4 frames apart); the fill now ends exactly when the ease does
    const g = Math.max(0, Math.min(1, today ? a * 30 - k : b * 30 - (k - 30)));
    if (g <= 0) continue;
    dots.push(<circle key={i} cx={cx0 + 45 + c * px} cy={cy0 + chh - 55 - r * py} r={14 * settle(g)} opacity={Math.min(1, 0.4 + g)} fill={today ? DAY.slate : DAY.cool} />);
  }
  const D = {x: 1420, y: 560, r: 260};
  const arc = (h0: number, h1: number, r: number) => { const p = (h: number) => [D.x + r * Math.sin(h / 24 * 2 * Math.PI), D.y - r * Math.cos(h / 24 * 2 * Math.PI)];
    const [x0, y0] = p(h0), [x1, y1] = p(h1); return `M${x0},${y0} A${r},${r} 0 ${h1 - h0 > 12 ? 1 : 0},1 ${x1},${y1}`; };
  const hA = 4 * a, hB = 4 + 4 * b, start = 8;                             // the shift starts at 08:00
  return <AbsoluteFill style={{background: DAY.paper}}><Svg>
    {/* the cell */}
    <g opacity={fade(s, C.by - 0.1, C.by + 0.4)}>
      <rect x={cx0} y={cy0 + 26} width={cw} height={chh} rx={28} fill={DAY.paper2} stroke={DAY.ink2} strokeWidth={3} />
      <rect x={cx0 + cw / 2 - 55} y={cy0} width={110} height={30} rx={6} fill={DAY.ink2} />
      {dots}
      <Tag x={cx0 + cw / 2} y={cy0 + chh + 62} t="1 kg of battery cell" size={30} c={DAY.ink} anchor="middle" />
      <circle cx={cx0 - 160} cy={cy0 + 100} r={14} fill={DAY.slate} /><Tag x={cx0 - 138} y={cy0 + 108} t="= 10 Wh" size={20} c={DAY.ink} mono />
      <g opacity={fade(s, C.best, C.best + 0.4)}><Tag x={cx0 - 30} y={cy0 + 210} t="today's best" size={26} c={DAY.ink} anchor="end" /><Tag x={cx0 - 30} y={cy0 + 240} t="~300 Wh" size={22} c={DAY.mute} anchor="end" mono /></g>
      <g opacity={fade(s, C.twice, C.twice + 0.4)}><circle cx={cx0 - 160} cy={cy0 + 320} r={14} fill={DAY.cool} /><Tag x={cx0 - 138} y={cy0 + 328} t="= 10 Wh" size={20} c={DAY.ink} mono />
        <Tag x={cx0 - 30} y={cy0 + 390} t="mid-2030s" size={26} c={DAY.coolD} anchor="end" /><Tag x={cx0 - 30} y={cy0 + 420} t="~600 Wh, same cell" size={22} c={DAY.mute} anchor="end" mono /></g>
    </g>
    {/* the shift clock */}
    <g opacity={fade(s, C.best - 0.2, C.best + 0.3)}>
      <circle cx={D.x} cy={D.y} r={D.r} fill="#FFFFFF" fillOpacity={0.5} stroke={DAY.ink2} strokeWidth={2} />
      {Array.from({length: 24}, (_, h) => { const an = h / 24 * 2 * Math.PI, r0 = D.r - (h % 6 === 0 ? 22 : 12);
        return <line key={h} x1={D.x + r0 * Math.sin(an)} y1={D.y - r0 * Math.cos(an)} x2={D.x + D.r * Math.sin(an)} y2={D.y - D.r * Math.cos(an)} stroke={DAY.ink2} strokeWidth={h % 6 === 0 ? 2 : 1} />; })}
      {[0, 6, 12, 18].map((h) => <Tag key={h} x={D.x + (D.r - 48) * Math.sin(h / 24 * 2 * Math.PI)} y={D.y - (D.r - 48) * Math.cos(h / 24 * 2 * Math.PI) + 8} t={`${String(h).padStart(2, '0')}:00`} size={18} c={DAY.mute} anchor="middle" mono />)}
      {hA > 0.05 && <path d={arc(start, start + hA, D.r - 70)} fill="none" stroke={DAY.slate} strokeWidth={34} />}
      {b > 0.01 && <path d={arc(start + 4, start + hB, D.r - 70)} fill="none" stroke={DAY.cool} strokeWidth={34} />}
      <Tag x={D.x} y={D.y - 10} t={b > 0.9 ? 'a full shift' : `${Math.round(hA + (hB - 4) * (b > 0 ? 1 : 0))} hours`} size={44} c={DAY.ink} anchor="middle" />
      <Tag x={D.x} y={D.y + 26} t="a humanoid robot, one charge" size={20} c={DAY.mute} anchor="middle" mono />
      <Tag x={D.x} y={D.y + 52} t="same battery weight" size={20} c={DAY.mute} anchor="middle" mono />
    </g>
  </Svg>
    <DayTitle t="Energy packed into a kilogram" sub="the same cell, twice the energy: twice the working hours" />
    <SimTag at={C.twice} light />
    <Svg><Src t="Best lithium-ion cells in mass production ≈ 250–300 Wh/kg (maker specs) · humanoid robots today ≈ 2–5 h a charge (maker specs) · ×2 by the mid-2030s: simulation" /></Svg>
  </AbsoluteFill>;
};

// =============== 015 (L97) 80 million km of power lines, to scale against the Earth-Sun distance ===============
// One linear axis in million km from the Earth to the Sun (149.6). The lines to add or replace by 2040 reach more than halfway;
// today's whole grid, the same length again, laid after them, runs past the Sun.
export const G80_CUE = {start: cue('L97', 'The', 4), adding: cue('L97', 'adding'), eighty: cue('L97', 'eighty'), km: cue('L97', 'kilometres'),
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
      <Tag x={x0} y={640} t="the Earth" size={30} c="#DDE7F2" anchor="middle" />
      <line x1={x0} x2={xs} y1={780} y2={780} stroke="#8FA2B6" strokeWidth={1} />
      {[0, 25, 50, 75, 100, 125, 149.6].map((m) => <g key={m}><line x1={km(m)} x2={km(m)} y1={772} y2={788} stroke="#8FA2B6" />
        <Tag x={km(m)} y={820} t={m === 149.6 ? '150' : String(m)} size={19} c="#8FA2B6" anchor="middle" mono /></g>)}
      <Tag x={x0} y={862} t="million km · linear · the Earth and the Sun are not to scale" size={19} c="#8FA2B6" mono />
      {a > 0.2 && cable(x0, km(a), y1, COP)}
      <g opacity={fade(s, C.adding, C.adding + 0.4)}><Tag x={km(Math.max(a, 8)) + 22} y={y1 + 10} t={`${Math.round(a)} million km`} size={30} c="#F3D2B3" mono />
        <Tag x={x0} y={y1 - 34} t="power lines to add or replace by 2040" size={26} c="#F3D2B3" /></g>
      <g opacity={fade(s, C.km, C.km + 0.4) * (1 - fade(s, C.as, C.as + 0.3))}><Tag x={km(80) + 22} y={y1 + 46} t="more than halfway to the Sun" size={24} c="#DDE7F2" mono /></g>
      {b > 0.2 && cable(km(80), km(80 + b), y2, '#8FA2B6')}
      <g opacity={fade(s, C.as, C.as + 0.4)}><Tag x={km(80)} y={y2 - 24} t="+ every power line that exists now" size={26} c="#DDE7F2" />
        <Tag x={1810} y={y2 + 52} t={b > 79 ? '160 million km: past the Sun' : `${Math.round(80 + b)} million km`} size={26} c="#DDE7F2" anchor="end" mono /></g>
    </Svg>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: 'inherit'}} />
    </div>
    <DayTitle t="Power lines" sub="lengths to scale · the Earth to the Sun" c="#EDF2F7" c2="#9FB0C2" />
    <Svg><Src c="#8FA2B6" t="IEA, Electricity Grids and Secure Energy Transitions (2023): ~80 million km added or refurbished by 2040, equal to the existing grid · Earth–Sun 149.6 million km" size={18} /></Svg>
  </AbsoluteFill>;
};

// =============== 024 (L99) how it fits: the disc budget (docs/viz_audit.md §2.3 L'1; P4's terawatt-disc motif from 003) ===============
// AI's electricity fills one-terawatt discs (cool) from a sliver at the start of 2027 to 4.35 discs at the end of 2040 (x85);
// inside, the computing it runs is grain: one dot = all the computing of today; the grain multiplies to 4,556 dots. The discs
// grow 85 times, the grain 4,556 times: about 50 times more computing per watt. Simulation (wargame v5, Pact, run 4316).
const SIM = sim as [number, number, number, number][];
export const FITS_CUE = {better: cue('L99', 'Better'), photonics: cue('L99', 'photonics'), how: cue('L99', 'how'), fits: cue('L99', 'fits'), power: cue('L99', 'power.')};
const simAt = (y: number, k: 2 | 3) => { for (let i = 1; i < SIM.length; i++) if (y <= SIM[i][0]) { const a = SIM[i - 1], b = SIM[i], u = (y - a[0]) / (b[0] - a[0]); return a[k] + (b[k] - a[k]) * u; } return SIM[SIM.length - 1][k]; };
const FD = {r: 150, y: 560, xs: [300, 630, 960, 1290, 1620]};
// #84: the dies on each wafer (7.8 px pitch, about 1,100 a disc): position, which disc, angle fraction clockwise from 12, a seeded key
const DIE = 7.8;
const DIES = (() => { const out: {x: number; y: number; d: number; a: number; key: number}[] = [];
  FD.xs.forEach((cx, d) => { for (let gy = -FD.r; gy <= FD.r; gy += DIE) for (let gx = -FD.r; gx <= FD.r; gx += DIE) { const px = gx + DIE / 2, py = gy + DIE / 2;
    if (Math.hypot(px, py) > FD.r - 5) continue; let a = Math.atan2(px, -py) / (2 * Math.PI); if (a < 0) a += 1;
    out.push({x: cx + px, y: FD.y + py, d, a, key: hash(out.length, 84)}); } });
  return out; })();
export const Fits: React.FC = () => {
  const s = useT(), C = FITS_CUE, f = useCurrentFrame(), ref = React.useRef<HTMLCanvasElement>(null);
  const yr = lerp(2027, 2040.75, smooth(u01(s, C.better - 0.2, C.fits)));
  const tw = simAt(yr, 2), comp = simAt(yr, 3), e0 = SIM[0][2], eEnd = SIM[SIM.length - 1][2], cEnd = SIM[SIM.length - 1][3];
  React.useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, 1920, 1080);
    // Geoff 14 Dec (#84), what each part means: a disc = 1 TW of the world's power, drawn as a silicon wafer; the cool sector =
    // the part of it AI uses (AI's electricity); a lit die = all of today's AI computing (exactly round(comp) dies are lit). So the
    // share of powered dies that are lit is computing per watt: sparse in 2027, nearly every die by 2040 (about 50x)
    const n = Math.round(comp), powered: number[] = [];
    for (let k = 0; k < DIES.length; k++) { const q = DIES[k]; if (q.d < Math.floor(tw) || (q.d === Math.floor(tw) && q.a < tw - q.d)) powered.push(k); }
    powered.sort((a, b) => DIES[a].key - DIES[b].key);
    ctx.fillStyle = 'rgba(14,52,72,0.55)';
    for (const k of powered) { const q = DIES[k]; ctx.fillRect(q.x - DIE / 2 + 0.6, q.y - DIE / 2 + 0.6, DIE - 1.2, DIE - 1.2); }
    ctx.save(); ctx.shadowColor = '#7FD6F2'; ctx.shadowBlur = 5; ctx.fillStyle = '#E9FBFF';
    for (let m = 0; m < Math.min(n, powered.length); m++) { const q = DIES[powered[m]]; ctx.fillRect(q.x - DIE / 2 + 0.6, q.y - DIE / 2 + 0.6, DIE - 1.2, DIE - 1.2); }
    ctx.restore();
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  const gap = fade(s, C.fits - 0.2, C.fits + 0.4);
  return <AbsoluteFill style={{background: DAY.paper}}>
    <Svg>
      {/* sparkle (#84): each terawatt disc is a silicon wafer (the Part's wafer photograph), pale and unpowered; AI's share of the
          electricity lights its sector in the old cool, over the same wafer, so the dies show through the colour */}
      <defs>{FD.xs.map((x, i) => <clipPath key={i} id={`wf${i}`}><circle cx={x} cy={FD.y} r={FD.r} /></clipPath>)}
        {FD.xs.map((x, i) => { const fr = Math.max(0, Math.min(1, tw - i)); return fr > 0 && <clipPath key={i} id={`wfs${i}`}><path d={sector(x, FD.y, FD.r, 0, fr)} /></clipPath>; })}</defs>
      {FD.xs.map((x, i) => { const fr = Math.max(0, Math.min(1, tw - i)), im = (f: string) => <image href={staticFile('p4/wafer.jpg')} x={x - FD.r * 1.9 - i * 37} y={FD.y - FD.r * 1.1 - (i % 2) * 40}
          width={FD.r * 4.2} height={FD.r * 4.2 * 0.6875} preserveAspectRatio="xMidYMid slice" style={{filter: f}} />;
        return <g key={i}>
          <g clipPath={`url(#wf${i})`}>{im('grayscale(1) brightness(1.55) contrast(0.7)')}<circle cx={x} cy={FD.y} r={FD.r} fill={DAY.pale} fillOpacity={0.35} /></g>
          {fr > 0 && <g clipPath={`url(#wfs${i})`}>{im('grayscale(1) brightness(1.2) contrast(1.35)')}<circle cx={x} cy={FD.y} r={FD.r} fill={DAY.cool} fillOpacity={0.5} /></g>}
          {fr > 0 && <path d={sector(x, FD.y, FD.r, 0, fr)} fill="none" stroke={DAY.paper} strokeWidth={2} />}
          <circle cx={x} cy={FD.y} r={FD.r} fill="none" stroke={DAY.ink2} strokeOpacity={0.55} strokeWidth={1.4} />
          <circle cx={x} cy={FD.y} r={FD.r - 4} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1} /></g>; })}
      <Tag x={FD.xs[0] - FD.r} y={FD.y - FD.r - 30} t="each disc: 1 TW, about China's whole power system today" size={20} c={DAY.mute} mono />
    </Svg>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <Tag x={FD.xs[4] + FD.r} y={FD.y - FD.r - 30} t={String(Math.floor(yr))} size={44} c={DAY.ink} anchor="end" mono />
      {/* review_dataviz #84 (text only): the key states AI's electricity from and to, and what one dot is; the end reads 'about 4,500×' */}
      <g opacity={fade(s, C.better - 0.2, C.better + 0.3)}>
        <rect x={FD.xs[0] - FD.r} y={FD.y + FD.r + 40} width={22} height={22} fill={DAY.cool} />
        <Tag x={FD.xs[0] - FD.r + 34} y={FD.y + FD.r + 59} t={`AI's electricity: ${e0.toFixed(2)} → ${tw.toFixed(2)} TW (×${Math.round(tw / e0)})`} size={26} c={DAY.ink} />
        <rect x={FD.xs[2] - FD.r + 4} y={FD.y + FD.r + 44} width={14} height={14} fill="#E9FBFF" stroke={DAY.cool} strokeWidth={2} />
        <Tag x={FD.xs[2] - FD.r + 34} y={FD.y + FD.r + 59} t={`${yr > 2040.6 ? 'computing: about 4,500×' : `computing ×${fmt(comp)}`} · 1 lit die = all of today's AI computing`} size={26} c={DAY.ink} />
      </g>
      <g opacity={gap}><Tag x={960} y={FD.y + FD.r + 130} t={`about ${Math.round(cEnd / (eEnd / e0) / 10) * 10} times more computing per watt`} size={40} c={DAY.ink} anchor="middle" />
        <Tag x={960} y={FD.y + FD.r + 166} t="better design, and photonics" size={22} c={DAY.mute} anchor="middle" mono /></g>
    </Svg>
    <DayTitle t="Computing per watt, 2027 to 2040" sub="AI's share of the world's power, and the computing it runs · start of 2027 to end of 2040" />
    <SimTag at={C.better} light />
    <Svg><Src t={`Simulation, typical run that goes well · not a forecast · computing ×${fmt(cEnd)} (H100-equivalents) · AI power from ${e0.toFixed(3)} to ${eEnd.toFixed(2)} TW (×${Math.round(eEnd / e0)})`} /></Svg>
  </AbsoluteFill>;
};

// =============== 030 (L101) fusion gain: the Lawson "onion" on LOG axes (Geoff, r7: a one-off exception to the linear rule) ======
// The standard Lawson plot: triple product (peak n·T·τE) against peak ion temperature, both axes logarithmic (marked "log scale"
// in the axis titles), so every measured record (Wurzel & Hsu 2022, Table 6) is visible at once, from the 1969 T-3 tokamak at the
// bottom-left to the 1990s deuterium-tritium machines just above Q = 0.1. The records arrive year by year (each lands with a ring)
// under the fixed onion of scientific-gain contours (Q = 0.1, 1, 2, 5, 10, ignition), labelled at their right
// ends; then the simulation's early-2030s reactor lands inside Q = 10 with the SIMULATION tag. NIF (laser fusion, gain > 1 in
// 2022) is measured differently: noted, not plotted. The axis transform is isolated in AX.
type LW = {contours: Record<string, [number, number][]>; records: [string, number, number, number][]};
const LWD = lawson as unknown as LW;
const BANDS: [string, string, string][] = [['0.1', '1', '#EDE3F2'], ['1', '2', '#DCC8EA'], ['2', '5', '#C6A6E0'], ['5', '10', '#A97FD2'], ['10', 'ign', '#8A56C0']];
const GX = [0.1, 100], GY = [1e16, 1e23];                                                              // keV · m⁻³ keV s
const AX = {x: (T: number) => (Math.log10(T) - Math.log10(GX[0])) / (Math.log10(GX[1]) - Math.log10(GX[0])),
  y: (v: number) => (Math.log10(v) - Math.log10(GY[0])) / (Math.log10(GY[1]) - Math.log10(GY[0]))};    // log (one-off exception)
const SUP: Record<string, string> = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻'};
const pow10 = (e: number) => `10${String(e).split('').map((c) => SUP[c]).join('')}`;
// contours carried to the plot's edges along their own log-log slope (they are straight there: slope ~1.23 at the hot end)
const extend = (c: [number, number][]): [number, number][] => {
  const lg = (q: [number, number]) => [Math.log10(q[0]), Math.log10(q[1])];
  const [a0, a1] = [lg(c[0]), lg(c[1])], [b0, b1] = [lg(c[c.length - 11]), lg(c[c.length - 1])];
  const sl = (b1[1] - b0[1]) / (b1[0] - b0[0]), sf = (a1[1] - a0[1]) / (a1[0] - a0[0]);
  const head: [number, number][] = []; for (let k = 6; k >= 1; k--) { const lx = a0[0] - 0.004 * k * k; head.push([10 ** lx, 10 ** (a0[1] + sf * (lx - a0[0]))]); }
  const tail: [number, number][] = []; for (let lx = b1[0] + 0.02; lx <= 2.0001; lx += 0.02) tail.push([10 ** lx, 10 ** (b1[1] + sl * (lx - b1[0]))]);
  return [...head, ...c, ...tail];
};
const CONT: Record<string, [number, number][]> = Object.fromEntries(Object.entries(LWD.contours).map(([k, c]) => [k, extend(c)]));
// the labelled machines: [device, record year, label dx, dy, anchor] (one label each; the rest are unlabelled dots)
const GLAB: [string, number, number, number, 'start' | 'end' | 'middle'][] = [
  ['T-3', 1969, 14, 6, 'start'], ['JET', 1991, -16, -22, 'end'], ['TFTR', 1995, 0, -20, 'middle'], ['JT-60U', 1996, 2, 38, 'end'],
  ['KSTAR', 2014, -12, -12, 'end'], ['EAST', 2017, 10, 24, 'start'], ['W7-X', 2017, 0, -18, 'middle']];
export const GAIN_CUE = {in: cue('L101', 'In', 3), early: cue('L101', 'early', 1), experimental: cue('L101', 'experimental', 2), releases: cue('L101', 'releases'),
  ten: cue('L101', 'ten'), heat: cue('L101', 'heat'), settles: cue('L101', 'settles'), physics: cue('L101', 'physics.')};
export const Gain: React.FC = () => {
  const s = useT(), C = GAIN_CUE;
  const year = lerp(1966, 2020, smooth(u01(s, C.in - 0.3, C.ten - 0.3)));
  const P = {l: 260, r: 1370, t: 268, b: 818};
  const xp = (T: number) => P.l + AX.x(T) * (P.r - P.l), yp = (v: number) => P.b - AX.y(v) * (P.b - P.t);
  const cpts = (k: string) => CONT[k].map(([T, v]) => [xp(T), yp(v)] as [number, number]);
  const TOP = P.t - 3000;
  const band = (a: string, b: string) => { const A = cpts(a), B = cpts(b).reverse();
    return pathOf(A) + `L${A[A.length - 1][0]},${TOP}L${A[0][0]},${TOP}Z` + pathOf(B) + `L${B[B.length - 1][0]},${TOP}L${B[0][0]},${TOP}Z`; };
  const simU = snap(u01(s, C.ten - 0.2, C.ten + 0.5)), SIMP: [number, number] = [21, 5.6e21];
  const onion = fade(s, C.in - 0.2, C.in + 0.5);
  // contour labels at the right ends, pushed apart to at least 26 px
  const ends = ([['ign', 'ignition'], ['10', 'Q = 10'], ['1', 'Q = 1 · breakeven'], ['0.1', 'Q = 0.1']] as [string, string][]).map(([k, t]) => { const c = CONT[k][CONT[k].length - 1]; return {k, t, y0: yp(c[1]), y: yp(c[1]) + 7}; });
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 26);
  const shown = LWD.records.filter((r) => r[1] <= year);
  return <AbsoluteFill style={{background: DAY.paper}}><Svg><defs><filter id="lawGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter></defs>
    <defs><clipPath id="plot"><rect x={P.l} y={P.t} width={P.r - P.l} height={P.b - P.t} /></clipPath></defs>
    <g clipPath="url(#plot)" opacity={onion}>
      {BANDS.map(([a, b, c]) => <path key={a} d={band(a, b)} fill={c} fillRule="evenodd" />)}
      <path d={pathOf(cpts('ign')) + `L${P.r + 10},${TOP}L${cpts('ign')[0][0]},${TOP}Z`} fill="#6A3A9E" />
      {['0.1', '1', '2', '5', '10', 'ign'].map((k) => <path key={k} d={pathOf(cpts(k))} fill="none" stroke={k === 'ign' ? '#3E1E66' : '#FFFFFF'} strokeWidth={k === '1' || k === 'ign' ? 2.5 : 1.2} strokeOpacity={0.9} />)}
    </g>
    {/* decade grid, hairline */}
    {[16, 17, 18, 19, 20, 21, 22, 23].map((e) => <g key={e}><line x1={P.l} x2={P.r} y1={yp(10 ** e)} y2={yp(10 ** e)} stroke={DAY.line} strokeOpacity={0.3} />
      <Tag x={P.l - 12} y={yp(10 ** e) + 7} t={pow10(e)} size={19} c={DAY.mute} anchor="end" mono /></g>)}
    {[0.1, 1, 10, 100].map((T) => <g key={T}><line x1={xp(T)} x2={xp(T)} y1={P.t} y2={P.b} stroke={DAY.line} strokeOpacity={0.3} />
      <Tag x={xp(T)} y={P.b + 30} t={String(T)} size={19} c={DAY.mute} anchor="middle" mono /></g>)}
    {[0.1, 1, 10].flatMap((d) => [2, 3, 4, 5, 6, 7, 8, 9].map((m) => <line key={d * m} x1={xp(d * m)} x2={xp(d * m)} y1={P.b} y2={P.b + 7} stroke={DAY.mute} />))}
    <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} /><line x1={P.l} x2={P.l} y1={P.t} y2={P.b} stroke={DAY.ink2} strokeWidth={1.5} />
    <Tag x={P.r} y={P.b + 58} t="temperature at the centre · keV (10 keV ≈ 116 million °C) · log scale" size={18} c={DAY.mute} anchor="end" mono />
    <Tag x={P.l} y={P.t - 14} t="density × temperature × confinement time (m⁻³ keV s) · log scale" size={18} c={DAY.mute} mono />
    <g opacity={onion}>{ends.map(({k, t, y0, y}) => <g key={k}><line x1={P.r} x2={P.r + 10} y1={y0} y2={y - 7} stroke={DAY.mute} />
      <Tag x={P.r + 14} y={y} t={t} size={20} c={DAY.ink} mono /></g>)}</g>
    {shown.map((r, i) => { const a = snap(u01(year, r[1], r[1] + 2)), g = u01(year, r[1], r[1] + 2.5);    // each record lands with a ring
      return <g key={i}><circle cx={xp(r[2])} cy={yp(r[3])} r={6.5 + 22 * g} fill="none" stroke={DAY.ink} strokeWidth={1.5} opacity={(1 - g) * 0.6} />
        {/* lift (#86): each record is a small hot plasma point: a violet-white glow behind the exact dark mark */}
        <circle cx={xp(r[2])} cy={yp(r[3])} r={13} fill="#B9A6FF" opacity={0.45 * a} filter="url(#lawGlow)" />
        <circle cx={xp(r[2])} cy={yp(r[3])} r={6.5} fill={DAY.ink} stroke={DAY.paper} strokeWidth={1.8} opacity={a} /></g>; })}
    {GLAB.map(([n, y, dx, dy, an]) => { const r = LWD.records.find((q) => q[0] === n && q[1] === y); if (!r || r[1] > year) return null;
      const x = xp(r[2]), yy = yp(r[3]), a = snap(u01(year, r[1] + 0.5, r[1] + 2.5));
      return <g key={n} opacity={a}>{Math.hypot(dx, dy) > 20 && <line x1={x + dx * 0.35} y1={yy + dy * 0.35} x2={x + dx * 0.8} y2={yy + dy * 0.62} stroke={DAY.ink2} strokeWidth={1} />}
        <Tag x={x + dx} y={yy + dy} t={`${n} ${r[1]}`} size={18} c={DAY.ink} anchor={an} mono /></g>; })}
    <Tag x={P.r} y={P.t - 12} t={String(Math.round(Math.min(2019, year)))} size={40} c={DAY.ink} anchor="end" mono />
    {simU > 0 && <g opacity={simU}><circle cx={xp(SIMP[0])} cy={yp(SIMP[1])} r={9} fill={DAY.cool} stroke="#FFFFFF" strokeWidth={2.5} />
      <path d={`M${xp(SIMP[0]) - 20},${yp(SIMP[1])} a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeDasharray="7 5" />
      <Tag x={xp(SIMP[0]) - 78} y={P.t + 36} t="early 2030s: Q > 10" size={27} c="#FFFFFF" />
      <Tag x={xp(SIMP[0]) - 78} y={P.t + 60} t="simulation" size={20} c="#FFFFFF" mono /></g>}
    <g opacity={fade(s, C.in, C.in + 0.4)}><Tag x={1440} y={540} t="Q: fusion power out" size={26} c={DAY.ink} /><Tag x={1440} y={572} t="÷ power used to heat" size={26} c={DAY.ink} />
      <Tag x={1440} y={604} t="the plasma" size={26} c={DAY.ink} /><circle cx={1450} cy={646} r={6.5} fill={DAY.ink} /><Tag x={1466} y={653} t="a record, measured" size={20} c={DAY.mute} mono /></g>
    <g opacity={fade(s, C.heat, C.heat + 0.4)}><Tag x={1440} y={712} t="laser fusion (NIF) passed" size={20} c={DAY.mute} mono /><Tag x={1440} y={738} t="gain 1 in 2022 on its own" size={20} c={DAY.mute} mono />
      <Tag x={1440} y={764} t="measure: not on this chart" size={20} c={DAY.mute} mono /></g>
    <g opacity={fade(s, C.settles, C.settles + 0.4)}><Tag x={1440} y={836} t="settles the physics" size={34} c={DAY.ink} /></g>
  </Svg>
    <DayTitle t="Fusion gain" sub="magnetic confinement · every dot a measured record" />
    <SimTag at={C.ten - 0.2} light />
    <Svg><Src t="Records and Q contours: Wurzel & Hsu, Phys. Plasmas 29, 062103 (2022); peaked profiles, low impurities · early-2030s point: simulation" /></Svg>
  </AbsoluteFill>;
};
