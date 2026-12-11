// P6 charts. Kit grammar (ChartKit Title/Tag as in Section A and P3B): black ground, crisp hairlines, direct labels, mono source
// bottom-left. Colour role: heat = the planet (CO2, temperature). Linear axes. Measured solid; the simulation dashed from the
// "Dec 2026 · today" marker. Every value lands on its word (cue() = Part seconds of a recorded word).
//  Emissions: one chart, three visits, each changed (P6-003a history -> P6-003b the simulation -> P6-018 removal on the same axis).
//  Temp: P6-004 measured anomaly with the 1.5 °C hairline; 2024 lands on its word; 2025-26 drawn (2026 a partial year).
//  Ppm: P6-024 the curve over Mauna Loa: the observatory photo, the Keeling curve in its sky, 350 ppm on the horizon (see below).
// Simulation numbers: ./data/climate.json sim = wargame v5, Pact typical run that went well (run 4316), via motion/scripts/build-data.mjs.
// On screen only what the narration says (18, more than two fifths, nearly 7, ~450 in 2039); exact values in the caption.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import climate from './data/climate.json';
import co2 from './data/co2_mlo.json';
import {Caption, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, WHITE, cue, fade, lerp, smooth, snap, u01, useT} from './kit';

const EM = climate.emis as [number, number][];
const TP = climate.temp as [number, number][];
const PPM = climate.ppm as [number, number][];
const SIM = (climate.sim as [number, number, number, number][]).map(([q, e, r, p]) => ({x: q + 0.25, e, r, p}));   // each quarter's value at its end
const LINEC = '#6B5546';
type Ax = {x0: number; x1: number; y0: number; y1: number};
const P = {l: 230, r: W - 330, t: 230, b: 860};
const mk = (a: Ax) => ({xp: (x: number) => P.l + ((x - a.x0) / (a.x1 - a.x0)) * (P.r - P.l), yp: (v: number) => P.b - ((v - a.y0) / (a.y1 - a.y0)) * (P.b - P.t)});
const path = (pts: [number, number][], xp: (x: number) => number, yp: (v: number) => number) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
// the points of a series up to x = head (the last segment interpolated)
const upTo = (pts: [number, number][], head: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] <= head) out.push(pts[i]);
    else { if (i > 0) { const [xa, va] = pts[i - 1], [xb, vb] = pts[i]; out.push([head, va + (vb - va) * (head - xa) / (xb - xa)]); } break; }
  }
  return out;
};
const T: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; mono?: boolean; w?: number}> = ({x, y, t, size = 22, c = MIST, anchor = 'start', o = 1, mono = true, w = 300}) =>
  <text x={x} y={y} fill={c} opacity={o} fontSize={size} textAnchor={anchor} fontFamily={mono ? F_MACHINE : F_NARRATOR} fontWeight={mono ? 400 : w}
    style={mono ? undefined : {fontStretch: '125%'}}>{t}</text>;

const Axes: React.FC<{a: Ax; xt: number[]; yt: number[]; yl: (v: number) => string; o?: number; xo?: (x: number) => number}> = ({a, xt, yt, yl, o = 1, xo}) => {
  const {xp, yp} = mk(a);
  return <g opacity={o}>
    {yt.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v === a.y0 ? 0.35 : 0.08} />
      <T x={P.l - 18} y={yp(v) + 7} t={yl(v)} anchor="end" size={20} /></g>)}
    {xt.map((x) => <g key={x} opacity={xo ? xo(x) : 1}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 10} stroke={MIST} /><T x={xp(x)} y={P.b + 40} t={String(x)} anchor="middle" size={20} /></g>)}
  </g>;
};
const Today: React.FC<{xp: (x: number) => number; o: number; top?: number}> = ({xp, o, top = P.t - 10}) => <g opacity={o}>
  <line x1={xp(TODAY)} x2={xp(TODAY)} y1={top} y2={P.b} stroke={WHITE} strokeWidth={1} strokeOpacity={0.55} />
  <T x={xp(TODAY)} y={top - 14} t="Dec 2026 · today" anchor="middle" size={20} />
</g>;

// ======================= EMISSIONS (P6-003a / P6-003b / P6-018) =======================
type Stage = 'history' | 'sim' | 'removal';
export const Emissions: React.FC<{stage: Stage; at: number}> = ({stage, at}) => {
  const s = useT(at);
  const C = useMemo(() => stage === 'history'
    ? {fortythree: cue('L123', 'forty-three'), tonnes: cue('L123', 'tonnes', 1, true), ever: cue('L123', 'ever', 2), before: cue('L123', 'before', 1, true)}
    : stage === 'sim'
      ? {sim: cue('L123', 'simulation'), stay: cue('L123', 'stay'), thirties: cue('L123', 'thirties', 1, true), by: cue('L123', 'By'), tf: cue('L123', 'eighteen'), tonnes: cue('L123', 'tonnes', 2, true), still: cue('L123', 'still')}
      : {none: cue('L131', 'None'), by: cue('L131', 'By'), four: cue('L131', 'nearly'), year: cue('L131', 'tonnes')}, [stage]);
  // the x window: the history chart, then (on "In the simulation") the recent decades and the simulation to the end of 2040
  const z = stage === 'history' ? 0 : stage === 'sim' ? smooth(u01(s, C.sim! - 0.3, C.sim! + 1.0)) : 1;
  const a: Ax = {x0: lerp(1850, 1980, z), x1: lerp(2030, 2042, z), y0: 0, y1: 50};
  const {xp, yp} = mk(a);
  const head = stage === 'history' ? lerp(1850, 2025, smooth(u01(s, at + 0.35, C.fortythree! + 1.1))) : 2025;
  const hist = upTo(EM, head).filter(([x]) => x >= a.x0 - 3);
  const last = EM[EM.length - 1];
  // the simulation path (dashed): flat to the early 2030s on "stay ... thirties", down to ~18 on "By 2040 ... eighteen billion tonnes"
  const simHead = stage === 'sim' ? (s < C.by! - 0.2 ? lerp(2027, 2032.5, smooth(u01(s, C.stay! - 0.1, C.thirties! + 0.2))) : lerp(2032.5, 2041, smooth(u01(s, C.by! - 0.1, C.tonnes! + 0.1)))) : stage === 'removal' ? 2041 : 2027;
  const simPts = upTo(SIM.map((q) => [q.x, q.e] as [number, number]), simHead);
  const remHead = stage === 'removal' ? lerp(2027, 2041, smooth(u01(s, C.by! + 0.4, C.year! - 0.3))) : 2027;
  const remPts = upTo(SIM.map((q) => [q.x, q.r] as [number, number]), remHead);
  const s25 = SIM[SIM.length - 1];
  const histO = stage === 'removal' ? 0.55 : 1;
  const simO = stage === 'removal' ? 0.55 : 1;
  const xt = [1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025, 1980, 1990, 2010, 2020, 2030, 2040].filter((x, i, A) => A.indexOf(x) === i);
  const xo = (x: number) => (x === 2025 ? 1 - z : x === 1950 || x === 1975 || x === 2000 ? 1 : x % 25 === 0 ? 1 - z : x === 2030 || x === 2040 || x === 1990 || x === 2010 || x === 2020 || x === 1980 ? z : 1);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="em"><rect x={P.l} y={0} width={P.r - P.l + 4} height={H} /></clipPath></defs>
      <Axes a={a} xt={xt.filter((x) => x >= a.x0 && x <= a.x1)} yt={[0, 10, 20, 30, 40, 50]} yl={(v) => `${v}`} o={fade(s, at, at + 0.4)} xo={xo} />
      <g clipPath="url(#em)">
        {/* measured: solid heat line */}
        {hist.length > 1 && <path d={path(hist, xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeLinejoin="round" opacity={histO} />}
        {/* the simulation, dashed from today; the 2026 gap is left open */}
        {stage !== 'history' && simPts.length > 1 && <path d={path(simPts, xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" opacity={simO} />}
        {/* removal (P6-018): on the same 0-50 axis, below the dashed ~18 */}
        {stage === 'removal' && remPts.length > 1 && <>
          <path d={path(remPts, xp, yp) + `L${xp(remPts[remPts.length - 1][0])},${yp(0)}L${xp(2027)},${yp(0)}Z`} fill={STEEL} fillOpacity={0.14} />
          <path d={path(remPts, xp, yp)} fill="none" stroke={STEEL} strokeWidth={4} strokeDasharray="14 10" /></>}
      </g>
      {/* history payoffs */}
      {stage === 'history' && <>
        <circle cx={xp(last[0])} cy={yp(last[1])} r={8} fill={HEAT.hot} opacity={snap(u01(s, C.tonnes! - 0.6, C.tonnes! - 0.3))} />
        <line x1={P.l} x2={xp(last[0])} y1={yp(last[1])} y2={yp(last[1])} stroke={WHITE} strokeOpacity={0.6} strokeDasharray="2 6"
          strokeDashoffset={0} opacity={snap(u01(s, C.ever! - 0.2, C.ever! + 0.4))} />
      </>}
      {stage !== 'history' && <Today xp={xp} o={stage === 'sim' ? fade(s, C.sim!, C.sim! + 0.5) : 1} />}
      {/* "more than two fifths of today": a bracket on the ~18 and the two-fifths mark of today's 43 */}
      {stage === 'sim' && (() => { const k = snap(u01(s, C.still! - 0.1, C.still! + 0.6)), x = xp(2041.3);
        return <g opacity={k}>
          <line x1={xp(2025)} x2={xp(2041.6)} y1={yp(last[1] * 2 / 5)} y2={yp(last[1] * 2 / 5)} stroke={WHITE} strokeOpacity={0.5} strokeDasharray="3 6" />
          <path d={`M${x - 10},${yp(s25.e)} H${x} V${yp(0)} H${x - 10}`} fill="none" stroke={WHITE} strokeWidth={1.5} />
        </g>; })()}
    </svg>
    <Head t="Carbon dioxide put into the air each year" sub="world · billion tonnes of CO₂ · fossil fuels, industry and land use" o={fade(s, at, at + 0.4)} />
    {/* direct labels */}
    {stage === 'history' && <>
      <Lab x={xp(last[0]) + 22} y={yp(last[1]) - 30} t="43" size={64} o={fade(s, C.tonnes! - 0.5, C.tonnes! - 0.1)} />
      <Lab x={xp(last[0]) + 26} y={yp(last[1]) + 44} t="billion tonnes · 2025" size={20} mono c={MIST} o={fade(s, C.tonnes! - 0.4, C.tonnes!)} />
      <Lab x={xp(1950)} y={yp(last[1]) - 44} t="more than ever before" size={30} o={fade(s, C.ever! + 0.1, C.ever! + 0.6)} />
      <Lab x={xp(1990)} y={yp(28) + 10} t="measured" size={22} mono c={MIST} o={fade(s, at + 1.6, at + 2.2)} />
    </>}
    {stage !== 'history' && <>
      <Lab x={xp(2025) - 12} y={yp(last[1]) - 50} t="43 · 2025" size={22} mono c={MIST} right o={histO} />
      <Lab x={xp(2027.2)} y={yp(42.2) - 52} t="simulation" size={22} mono c={MIST} o={stage === 'sim' ? fade(s, C.stay! - 0.2, C.stay! + 0.3) : simO} />
      <Lab x={xp(2025.4)} y={yp(36) + 6} t="2026: not yet measured" size={17} mono c={MIST} o={(stage === 'sim' ? fade(s, C.sim! + 0.6, C.sim! + 1.1) : 1) * 0.85} />
      <Lab x={xp(2041.3) + 24} y={yp(s25.e) - 34} t="18" size={56} o={stage === 'sim' ? fade(s, C.tf! + 0.3, C.tf! + 0.8) : simO} />
      <Lab x={xp(2041.3) + 26} y={yp(s25.e) + 30} t="end of 2040" size={20} mono c={MIST} o={stage === 'sim' ? fade(s, C.tf! + 0.4, C.tf! + 0.9) : simO} />
    </>}
    {stage === 'sim' && <>
      <Lab x={xp(2041.3) + 26} y={yp(s25.e) + 62} t="more than two fifths" size={28} o={fade(s, C.still! + 0.4, C.still! + 0.9)} />
      <Lab x={xp(2041.3) + 26} y={yp(s25.e) + 98} t="of today" size={28} o={fade(s, C.still! + 0.4, C.still! + 0.9)} />
      <Lab x={xp(2025.4)} y={yp(last[1] * 2 / 5) - 34} t="two fifths of today's 43" size={18} mono c={MIST} o={fade(s, C.still! + 0.2, C.still! + 0.7)} />
    </>}
    {stage === 'removal' && <>
      <Lab x={xp(2041.3) + 24} y={yp(s25.r) - 46} t="nearly 7" size={56} o={fade(s, C.year! - 0.5, C.year!)} />
      <Lab x={xp(2041.3) + 26} y={yp(s25.r) + 18} t="removed a year" size={22} c={WHITE} o={fade(s, C.year! - 0.4, C.year! + 0.1)} />
      <Lab x={xp(2041.3) + 26} y={yp(s25.r) + 48} t="simulation, end 2040" size={18} mono c={MIST} o={fade(s, C.year! - 0.4, C.year! + 0.1)} />
      <Lab x={xp(2031)} y={yp(4) - 2} t="removal" size={22} mono c={STEEL} o={fade(s, C.four! - 0.4, C.four!)} />
    </>}
    <Caption t={stage === 'history'
      ? 'Global Carbon Budget 2025 (Friedlingstein et al., ESSD), via Our World in Data · CO₂ from fossil fuels, industry and land-use change · linear axis'
      : `Measured: Global Carbon Budget 2025 · dashed: this film's simulation (Pact, typical run that went well; not a forecast), quarterly · end of 2040: net ${s25.e.toFixed(1)} Gt${stage === 'removal' ? `, removal ${s25.r.toFixed(2)} Gt` : ''} · linear axis`} o={fade(s, at, at + 0.4)} />
  </AbsoluteFill>;
};

// ======================= TEMPERATURE (P6-004) =======================
// least-squares trend (°C a year) over [a, b] of the measured series
const trend = (a: number, b: number) => { const P = TP.filter(([x]) => x >= a && x <= b), n = P.length, mx = P.reduce((q, [x]) => q + x, 0) / n, my = P.reduce((q, [, v]) => q + v, 0) / n;
  const k = P.reduce((q, [x, v]) => q + (x - mx) * (v - my), 0) / P.reduce((q, [x]) => q + (x - mx) ** 2, 0); return {k, f: (x: number) => my + k * (x - mx)}; };
const TR1 = trend(1970, 2010), TR2 = trend(2010, 2025);
// accel: P6-005 without a page (the publisher's site is blocked here): the same chart continues, Hansen's claim read off the data
export const Temp: React.FC<{at: number; accel?: boolean}> = ({at, accel = false}) => {
  const s = useT(at);
  const C = useMemo(() => ({half: cue('L123', 'one', 1), deg: cue('L123', 'degrees', 1, true), certain: cue('L123', 'certain', 1, true), tw: cue('L123', 'twenty', 1),
    first: cue('L123', 'first'), it: cue('L123', 'it.', 1, true), hansen: cue('L123', 'Hansen'), acc: cue('L123', 'accelerating'), record: cue('L123', 'record'), recent: cue('L123', 'recent', 1, true)}), []);
  const k1 = accel ? snap(u01(s, C.acc - 1.2, C.acc - 0.4)) : 0, k2 = accel ? snap(u01(s, C.acc + 0.1, C.acc + 0.9)) : 0, kr = accel ? snap(u01(s, C.record, C.recent)) : 0;
  const zx = accel ? smooth(u01(s, C.hansen - 0.6, C.hansen + 1.0)) : 0;               // the window narrows to the decades in question
  const a: Ax = {x0: lerp(1850, 1950, zx), x1: 2030, y0: -0.5, y1: 2.0};
  const {xp, yp} = mk(a);
  const lab24 = 1 - zx;
  const head = lerp(1850, 2023, smooth(u01(s, at + 0.2, C.tw - 0.15)));
  const pts = upTo(TP.filter(([x]) => x <= 2023), head);
  const y24 = TP.find(([x]) => x === 2024)![1], y25 = TP.find(([x]) => x === 2025)![1], y26 = TP.find(([x]) => x === 2026)![1];
  const k24 = snap(u01(s, C.tw - 0.1, C.tw + 0.35));
  const k26 = smooth(u01(s, C.it + 0.1, C.it + 0.9));
  const hair = snap(u01(s, C.half - 0.1, C.deg));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="tp"><rect x={P.l} y={0} width={P.r - P.l + 60} height={H} /></clipPath></defs>
      <Axes a={a} xt={[1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025].filter((x) => x >= a.x0)} yt={[-0.5, 0, 0.5, 1, 1.5, 2]} yl={(v) => (v > 0 ? `+${v}` : `${v}`)} o={fade(s, at, at + 0.4)} />
      <g clipPath="url(#tp)">
      <line x1={P.l} x2={P.l + (P.r - P.l) * hair} y1={yp(1.5)} y2={yp(1.5)} stroke={WHITE} strokeWidth={1.6} />
      {pts.length > 1 && <path d={path(pts, xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={3} strokeLinejoin="round" />}
      {k24 > 0 && <path d={`M${xp(2023)},${yp(TP.find(([x]) => x === 2023)![1])}L${xp(lerp(2023, 2024, k24))},${yp(lerp(TP.find(([x]) => x === 2023)![1], y24, k24))}`} stroke={HEAT.hot} strokeWidth={3} />}
      {k24 > 0.98 && <circle cx={xp(2024)} cy={yp(y24)} r={9} fill={HEAT.crest} />}
      {k26 > 0 && <path d={path(upTo([[2024, y24], [2025, y25], [2026, y26]], lerp(2024, 2026, k26)), xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={3} />}
      {k26 > 0.98 && <circle cx={xp(2026)} cy={yp(y26)} r={7} fill="#000" stroke={HEAT.hot} strokeWidth={2.5} />}
      {/* acceleration: the two trends, drawn on their words */}
      {k1 > 0 && <line x1={xp(1970)} y1={yp(TR1.f(1970))} x2={xp(lerp(1970, 2010, k1))} y2={yp(TR1.f(lerp(1970, 2010, k1)))} stroke={WHITE} strokeWidth={2.5} />}
      {k2 > 0 && <line x1={xp(2010)} y1={yp(TR2.f(2010))} x2={xp(lerp(2010, 2025, k2))} y2={yp(TR2.f(lerp(2010, 2025, k2)))} stroke={WHITE} strokeWidth={2.5} />}
      {/* the record years */}
      {kr > 0 && [2023, 2024].map((y) => <circle key={y} cx={xp(y)} cy={yp(TP.find(([x]) => x === y)![1])} r={16 + 30 * (1 - kr)} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={kr} />)}
      </g>
    </svg>
    <Head t="Global surface temperature" sub="°C above 1850-1900 · measured, yearly" o={fade(s, at, at + 0.4)} />
    <Lab x={P.l + 14} y={yp(1.5) - 44} t="1.5 °C" size={30} o={fade(s, C.half, C.deg)} />
    <Lab x={xp(2024) - 30} y={yp(y24) - 120} t="2024" size={44} right o={fade(s, C.tw + 0.2, C.tw + 0.6) * lab24} />
    <Lab x={xp(2024) - 30} y={yp(y24) - 66} t="first calendar year above 1.5" size={24} right o={fade(s, C.first, C.first + 0.5) * lab24} />
    <Lab x={xp(2024) - 30} y={yp(y24) - 36} t="1.53 °C here · 1.55 WMO · 1.60 Copernicus" size={17} mono c={MIST} right o={fade(s, C.first + 0.2, C.first + 0.7) * lab24} />
    <Lab x={xp(2026) + 18} y={yp(y26) + 4} t="2026 · partial year" size={18} mono c={MIST} o={fade(s, C.it + 0.8, C.it + 1.2) * (1 - 0.6 * zx)} />
    {accel && <>
      <Lab x={xp(1992)} y={yp(TR1.f(1992)) + 34} t={`+${(TR1.k * 10).toFixed(2)} °C a decade · 1970-2010`} size={20} mono c={WHITE} o={k1} />
      <Lab x={xp(2009)} y={yp(1.2) - 4} t={`+${(TR2.k * 10).toFixed(2)} °C a decade · 2010-2025`} size={20} mono c={WHITE} right o={k2} />
      <Lab x={xp(2009)} y={yp(1.2) - 52} t="accelerating" size={36} right o={k2} />
      <Lab x={xp(2023.5)} y={yp(1.95)} t="record heat" size={24} center o={kr} />
    </>}
    <Lab x={xp(1870)} y={yp(0.75)} t="measured" size={22} mono c={MIST} o={fade(s, at + 1.4, at + 2.0)} />
    <Caption t={accel && s > C.hansen - 0.3
      ? 'Hansen et al. 2025, "Global warming has accelerated" (Environment: Sci. & Policy for Sust. Dev.) · trends: least squares on HadCRUT5, this film'
      : 'Met Office HadCRUT5, via Our World in Data · 2024: WMO State of the Global Climate 2024; Copernicus Global Climate Highlights 2024 · linear axis'} o={fade(s, at, at + 0.4)} />
  </AbsoluteFill>;
};

// ======================= CO2 CONCENTRATION (P6-024): the curve over Mauna Loa (v04, Geoff 10 Dec, novelty #7) =======================
// The observatory itself: NOAA GML's photo of the Mauna Loa air-sampling tower (24 Jan 2022, public domain; public/p6/mlo_tower.jpg,
// the bottom 16:9 of the 4032 x 3024 original), graded down. The Keeling curve is drawn in its sky on linear axes with 350 ppm laid
// exactly on the sea horizon (y = HZ), so the years before 1988 sit below the horizon and everything since is sky.
// Measured (solid): NOAA monthly means Mar 1958 - Oct 2026 (hairline, with the seasonal cycle) and seasonally adjusted (bold).
// Simulation (dashed, from the last measured month / the Dec 2026 marker): Pact run 4316's quarterly ppm, joined smoothly to the measured
// trend (the run starts ~2.4 ppm below it; the offset fades out by 2035 with a smoothstep, so the line never dips and the 2039 peak of
// 448.5 is the run's own), sampled monthly with a small noise; the hairline carries on the measured seasonal cycle (mean 2016-25).
// The image only pushes about its horizon row, so the horizon stays on 350 the whole shot.
const MLO = co2 as [number, number, number][];                                        // [decimal year, monthly mean, seasonally adjusted]
const PK = SIM.reduce((m, q) => (q.p > m.p ? q : m), SIM[0]);                        // the simulated peak (x = end of its quarter)
const XJ = MLO[MLO.length - 1][0], DJ = MLO[MLO.length - 1][2];                       // the join: last measured month
const simAt = (x: number) => {                                                       // the run's ppm, linear between quarter ends (extrapolated back)
  const i = Math.max(1, SIM.findIndex((q) => q.x >= x)), a = SIM[i - 1], b = SIM[i] ?? SIM[SIM.length - 1];
  return a.p + (b.p - a.p) * (x - a.x) / (b.x - a.x || 1);
};
const OFF = DJ - simAt(XJ), X_OFF0 = 2035;
const vnoise = (x: number, sc: number, seed: number) => { const i = Math.floor(x / sc), f = x / sc - i, u = f * f * (3 - 2 * f);
  return lerp(hashN(i, seed), hashN(i + 1, seed), u) * 2 - 1; };
function hashN(i: number, s: number) { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(s + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
const SEAS = (() => { const sum = new Array(12).fill(0), n = new Array(12).fill(0);                      // mean seasonal cycle by month
  for (const [x, m, d] of MLO) if (x >= 2016 && x < 2026) { const k = Math.floor((x % 1) * 12); sum[k] += m - d; n[k]++; }
  return sum.map((v, k) => v / Math.max(1, n[k])); })();
const seasAt = (x: number) => { const f = (x % 1) * 12 - 0.5, k = Math.floor(f), u = f - k; return lerp(SEAS[(k + 12) % 12], SEAS[(k + 13) % 12], u); };
const SIM_M: [number, number, number][] = [];                                         // [x, trend + noise, monthly (seasonal) + noise]
for (let x = XJ; x <= 2041.0001; x += 1 / 12) {
  const k = x - XJ, fadeIn = Math.min(1, k / 0.5);                                    // the noise grows in over half a year (no jump at the join)
  const u = Math.min(1, Math.max(0, (x - XJ) / (X_OFF0 - XJ))), off = OFF * (1 - u * u * (3 - 2 * u));
  const tr = simAt(x) + off, nz = fadeIn * (0.22 * vnoise(x, 0.45, 3) + 0.09 * vnoise(x, 1 / 12, 9));
  SIM_M.push([x, tr + nz, tr + seasAt(x) + nz + fadeIn * 0.25 * vnoise(x, 1 / 12, 17)]);
}
const MLO_X0 = 1958, MLO_X1 = 2042, MLO_L = 120, MLO_R = 1790, HZ = 711, PPX = 4.6;  // 350 ppm on the sea horizon (row 711 of the frame)
const mx = (x: number) => MLO_L + (x - MLO_X0) / (MLO_X1 - MLO_X0) * (MLO_R - MLO_L);
const my = (v: number) => HZ - (v - 350) * PPX;
const mpath = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${mx(x).toFixed(1)},${my(v).toFixed(1)}`).join('');
const upToX = <T extends number[]>(pts: T[], head: number, col: number): [number, number][] => upTo(pts.map((p) => [p[0], p[col]] as [number, number]), head);
const V1988 = MLO.filter(([x]) => x >= 1988 && x < 1989).reduce((s, r) => s + r[1], 0) / 12;
const MONO = F_MACHINE;
export const Ppm: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({sim: cue('L133', 'simulation'), conc: cue('L133', 'concentration'), peak: cue('L133', 'peak'), fifty: cue('L133', 'fifty'), nine: cue('L133', 'thirty', 1, true),
    then: cue('L133', 'then'), fall: cue('L133', 'fall', 2, true), bring: cue('L133', 'Bringing'), three: cue('L133', 'three'), fifty2: cue('L133', 'fifty', 2, true),
    late: cue('L133', 'late'), eighties: cue('L133', 'eighties', 1, true), far: cue('L133', 'far'), harder: cue('L133', 'harder', 1, true)}), []);
  const head = lerp(1958.2, XJ, smooth(u01(s, at + 0.5, C.conc + 0.2)));                // the measured record draws from the ground up
  const simHead = s < C.then ? lerp(XJ, PK.x, smooth(u01(s, C.peak - 0.3, C.nine + 0.1))) : lerp(PK.x, 2041, smooth(u01(s, C.then, C.fall + 0.2)));
  const mM = upToX(MLO, head, 1), mD = upToX(MLO, head, 2);
  const sT = simHead > XJ ? upToX(SIM_M, simHead, 1) : [], sS = simHead > XJ ? upToX(SIM_M, simHead, 2) : [];
  const k350 = snap(u01(s, C.three - 0.1, C.fifty2 + 0.3));
  const kGap = snap(u01(s, C.far - 0.2, C.harder));
  const pk = fade(s, C.nine - 0.2, C.nine + 0.3) * (simHead >= PK.x ? 1 : 0);
  const push = lerp(1, 1.035, u01(s, at, at + 17.1));
  const endV = SIM_M[SIM_M.length - 1][1], xEnd = 2041.4;
  const lab = (x: number, y: number, t: string, o: number, anchor: 'start' | 'middle' | 'end' = 'start', size = 20) =>
    <text x={x} y={y} fill="#E6DDD0" fontSize={size} textAnchor={anchor} fontFamily={MONO} opacity={o} style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={4} strokeOpacity={0.55}>{t}</text>;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{opacity: fade(s, at, at + 0.6)}}>
      <Img src={staticFile('p6/mlo_tower.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, transform: `scale(${push})`, transformOrigin: `58% ${(HZ / H * 100).toFixed(2)}%`,
        filter: 'saturate(0.42) brightness(0.48) contrast(1.15)'}} />
      {/* deep sky at the top so the lines carry the light; the lava a little crushed */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(4,7,12,0.85) 0%, rgba(4,7,12,0.5) 30%, rgba(4,7,12,0.12) ${(HZ / H * 100 - 6).toFixed(1)}%, rgba(0,0,0,0) ${(HZ / H * 100).toFixed(1)}%, rgba(0,0,0,0.45) 100%)`}} />
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="mloGlow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
      {/* the horizon = 350 ppm: a hairline at first, it brightens left to right on "three hundred and fifty" */}
      <g opacity={fade(s, at + 0.2, at + 0.8)}>
        <line x1={MLO_L} x2={MLO_R} y1={HZ} y2={HZ} stroke={WHITE} strokeWidth={1} strokeOpacity={0.35} />
        {[1960, 1980, 2000, 2020, 2040].map((x) => <g key={x}><line x1={mx(x)} x2={mx(x)} y1={HZ} y2={HZ + 10} stroke={WHITE} strokeOpacity={0.7} />{lab(mx(x), HZ + 36, String(x), 1, 'middle')}</g>)}
        {[400, 450].map((v) => <g key={v}><line x1={MLO_R + 6} x2={MLO_R + 22} y1={my(v)} y2={my(v)} stroke={WHITE} strokeOpacity={0.7} />{lab(MLO_R + 30, my(v) + 7, String(v), 1)}</g>)}
        {lab(MLO_R + 30, HZ + 7, '350', 1)}
      </g>
      <line x1={MLO_L} x2={MLO_L + (MLO_R - MLO_L) * k350} y1={HZ} y2={HZ} stroke={WHITE} strokeWidth={2.2} />
      {/* today */}
      <g opacity={fade(s, C.conc - 0.3, C.conc + 0.3)}><line x1={mx(TODAY)} x2={mx(TODAY)} y1={my(470)} y2={HZ} stroke={WHITE} strokeWidth={1} strokeOpacity={0.55} />
        {lab(mx(TODAY), my(470) - 14, 'Dec 2026 · today', 1, 'middle')}</g>
      {/* glow under the lines (heat-field style), then the lines: measured solid, simulation dashed */}
      {mD.length > 1 && <path d={mpath(mD)} fill="none" stroke={HEAT.hot} strokeWidth={12} strokeOpacity={0.3} filter="url(#mloGlow)" />}
      {mD.length > 1 && <path d={mpath(mD)} fill="none" stroke="#000" strokeWidth={8} strokeOpacity={0.35} />}
      {mM.length > 1 && <path d={mpath(mM)} fill="none" stroke={HEAT.hot} strokeWidth={1.2} strokeOpacity={0.6} />}
      {mD.length > 1 && <path d={mpath(mD)} fill="none" stroke={HEAT.hot} strokeWidth={4} />}
      {sS.length > 1 && <path d={mpath(sS)} fill="none" stroke={HEAT.hot} strokeWidth={1.2} strokeOpacity={0.45} strokeDasharray="4 5" />}
      {sT.length > 1 && <path d={mpath(sT)} fill="none" stroke={HEAT.hot} strokeWidth={12} strokeOpacity={0.22} filter="url(#mloGlow)" />}
      {sT.length > 1 && <path d={mpath(sT)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />}
      <circle cx={mx(PK.x)} cy={my(PK.p)} r={7} fill={WHITE} opacity={pk} />
      <circle cx={mx(1988.5)} cy={my(V1988)} r={8} fill={WHITE} opacity={fade(s, C.late, C.late + 0.3)} />
      {/* how far back: from the end of the run down to the horizon */}
      <g opacity={kGap}><line x1={mx(xEnd)} x2={mx(xEnd)} y1={my(endV)} y2={lerp(my(endV), HZ, kGap)} stroke={WHITE} strokeWidth={2} />
        <path d={`M${mx(xEnd) - 9},${HZ - 14} L${mx(xEnd)},${HZ} L${mx(xEnd) + 9},${HZ - 14}`} fill="none" stroke={WHITE} strokeWidth={2} opacity={kGap > 0.97 ? 1 : 0} /></g>
      {lab(mx(1966), my(321) - 18, 'measured here', fade(s, at + 1.4, at + 2.0))}
    </svg>
    <Head t="Carbon dioxide over Mauna Loa" sub="parts per million · measured at this observatory since 1958" o={fade(s, at, at + 0.5)} />
    <Lab x={mx(PK.x) + 4} y={my(PK.p) - 92} t="450" size={60} right o={fade(s, C.fifty - 0.2, C.fifty + 0.3)} shadow />
    <Lab x={mx(PK.x) - 70} y={my(PK.p) + 22} t="peak 2039 · simulation" size={20} mono c="#E6DDD0" right o={fade(s, C.nine - 0.2, C.nine + 0.3)} shadow />
    <Lab x={mx(PK.x) - 70} y={my(PK.p) + 50} t="then starts to fall" size={20} mono c="#E6DDD0" right o={fade(s, C.then, C.fall)} shadow />
    <Lab x={mx(1988.5) - 14} y={HZ - 66} t="350 · late 1980s" size={34} right o={fade(s, C.late, C.eighties)} shadow />
    <Lab x={mx(xEnd) + 18} y={my(400) - 20} t="far harder" size={28} o={fade(s, C.far, C.harder)} shadow />
    <Caption t={`Photo: NOAA GML, the Mauna Loa Observatory air-sampling tower, Jan 2022 (public domain) · CO2: NOAA GML Mauna Loa monthly means, Mar 1958-Oct 2026 (hairline) and seasonally adjusted (bold) · dashed: this film's simulation (Pact, typical run that went well; not a forecast), joined to the measured trend, peak ${PK.p.toFixed(1)} ppm in ${Math.floor(PK.x - 0.25)}`} o={fade(s, at, at + 0.4)} />
  </AbsoluteFill>;
};
