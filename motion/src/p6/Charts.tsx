// P6 charts. Kit grammar (ChartKit Title/Tag as in Section A and P3B): black ground, crisp hairlines, direct labels, mono source
// bottom-left. Colour role: heat = the planet (CO2, temperature). Linear axes. Measured solid; the simulation dashed from the
// "Dec 2026 · today" marker. Every value lands on its word (cue() = Part seconds of a recorded word).
//  Emissions: one chart, three visits, each changed (P6-003a history -> P6-003b the simulation -> P6-018 removal on the same axis).
//  Temp: P6-004 measured anomaly with the 1.5 °C hairline; 2024 lands on its word; 2025-26 drawn (2026 a partial year).
//  Ppm: P6-024 the curve over Mauna Loa: the observatory photo, the Keeling curve in its sky, 350 ppm on the horizon (see below).
// Simulation numbers: ./data/climate.json sim = film climate layer v2 on the wargame v5 Pact run 4316 (tools/climate/sim_v2.py,
// docs/climate_sim_v2.md, path B). On screen only what the narration says (a third, nearly 7, ~455 in 2040); exact values in the caption.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import climate from './data/climate.json';
import {SimTag} from '../lib/SimTag';
import co2 from './data/co2_mlo.json';
import {Caption, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, W6, WHITE, cue, fade, hash, lerp, smooth, snap, twos, u01, useT} from './kit';

const EM = climate.emis as [number, number][];
const TP = climate.temp as [number, number][];
const PPM = climate.ppm as [number, number][];
const SIM = (climate.sim as [number, number, number, number, number][]).map(([q, e, r, p, g]) => ({x: q + 0.25, e, r, p, g}));   // value at the end of each quarter (net, removal, ppm, gross)
const LINEC = '#6B5546';
type Ax = {x0: number; x1: number; y0: number; y1: number};
const P = {l: 230, r: W - 330, t: 290, b: 830};   // G9 (QA 12 Dec): plot between the source line (y 180) and the subtitle band (was t 230, b 860)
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
// v06 (Review 5 N65/N66): the simulation = film climate layer v2 (tools/climate/sim_v2.py, docs/climate_sim_v2.md). Measured yearly
// totals sit at mid-year (2025 -> 2025.5), where the dashed simulation starts on the same value, so the two lines are one line.
// The sim beat is built for the drafted L123 wording (path B: "keep rising ... level off around 2033 ... a third of what we
// emit now"), cued on the words of the current take (stay / thirties / By / eighteen / still) until L123 is re-recorded.
type Stage = 'history' | 'sim' | 'removal';
const EMH: [number, number][] = EM.map(([y, v]) => [y + 0.5, v]);
const E25 = EMH[EMH.length - 1];
// the dashed simulation starts exactly on the last measurement and carries a small year-to-year wiggle (real emissions move ±0.5 Gt
// a year with the economy), growing in over the first year; the soft band = p10-p90 of the climate layer's ensemble (sim_v2.py)
const wig = (x: number) => { const f = Math.min(1, Math.max(0, (x - E25[0]) / 1.0)); const v = (u: number, sc: number, sd: number) => { const i = Math.floor(u / sc), t = u / sc - i, k = t * t * (3 - 2 * t);
  return (hash(i, sd) * (1 - k) + hash(i + 1, sd) * k) * 2 - 1; }; return f * (0.32 * v(x, 0.9, 41) + 0.12 * v(x, 0.35, 43)); };
const SIMG: [number, number][] = [[E25[0], E25[1]], ...SIM.filter((q) => q.x > E25[0] + 1e-6).map((q) => [q.x, q.g + wig(q.x)] as [number, number])];
const SIMN: [number, number][] = [[E25[0], E25[1]], ...SIM.filter((q) => q.x > E25[0] + 1e-6).map((q) => [q.x, q.e + wig(q.x)] as [number, number])];
const BAND = climate.sim_band as number[][];                                         // [t, net lo, net hi, gross lo, gross hi, ppm lo, ppm hi]
const bandPath = (head: number, lo: number, hi: number, xp: (x: number) => number, yp: (v: number) => number) => {
  const B = BAND.filter((r) => r[0] <= head + 1e-6); if (B.length < 2) return '';
  return B.map((r, i) => `${i ? 'L' : 'M'}${xp(r[0]).toFixed(1)},${yp(r[hi]).toFixed(1)}`).join('') + [...B].reverse().map((r) => `L${xp(r[0]).toFixed(1)},${yp(r[lo]).toFixed(1)}`).join('') + 'Z'; };
// "a sixth / a third of what we emit now": the simple fraction nearest to end-2040 net / 2025
const FR = (() => { const f = SIM[SIM.length - 1].e / EM[EM.length - 1][1], n = Math.max(2, Math.min(6, Math.round(1 / f)));
  return {n, word: ['', '', 'a half', 'a third', 'a quarter', 'a fifth', 'a sixth'][n], parts: ['', '', 'halves', 'thirds', 'quarters', 'fifths', 'sixths'][n]}; })();
const SIMR: [number, number][] = SIM.map((q) => [q.x, q.r] as [number, number]);
const SEND = SIM[SIM.length - 1];                                                     // end of 2040
const PEAKQ = SIM.reduce((m, q) => (q.g > m.g ? q : m), SIM[0]);
export const Emissions: React.FC<{stage: Stage; at: number}> = ({stage, at}) => {
  const s = useT(at);
  const C = useMemo(() => stage === 'history'
    ? {fortythree: cue('L123', 'forty-three'), tonnes: cue('L123', 'tonnes', 1, true), ever: cue('L123', 'ever', 2), before: cue('L123', 'before', 1, true)}
    : stage === 'sim'
      ? {sim: cue('L123', 'simulation'), stay: cue('L123', 'keep'), up: cue('L123', 'up.', 1, true), level: cue('L123', 'level'), thirties: cue('L123', 'thirty-three', 1, true), then: cue('L123', 'then'),
        over: cue('L123', 'over.', 2, true), by: cue('L123', 'By'), tf: cue('L123', 'third') - 0.4, still: cue('L123', 'third') - 0.3, now: cue('L123', 'now.', 3, true)}
      : {none: cue('L131', 'None'), by: cue('L131', 'By'), four: cue('L131', 'nearly'), year: cue('L131', 'tonnes')}, [stage]);
  // the x window: the history chart, then (on "In the simulation") the recent decades and the simulation to the end of 2040
  const z = stage === 'history' ? 0 : stage === 'sim' ? smooth(u01(s, C.sim! - 0.3, C.sim! + 1.0)) : 1;
  const a: Ax = {x0: lerp(1850, 1990, z), x1: lerp(2030, 2042.5, z), y0: 0, y1: 50};
  const {xp, yp} = mk(a);
  // visual tells C4 (14 Dec): the pens are drawings, so they advance on twos (`s2`); camera, haze and labels stay on ones
  const s2 = twos(s);
  const head = stage === 'history' ? lerp(1850.5, E25[0], smooth(u01(s2, at + 0.35, C.fortythree! + 1.1))) : E25[0];
  const hist = upTo(EMH, head).filter(([x]) => x >= a.x0 - 3);
  // the simulation (dashed), one continuous line from the last measurement: the rise and the level-off on "stay ... thirties",
  // the fall to the end of 2040 on "By 2040 ... tonnes"
  const simHead = stage === 'sim' ? (s2 < C.level! - 0.1 ? lerp(E25[0], 2031.5, smooth(u01(s2, C.stay! - 0.3, C.up!))) : s2 < C.then! - 0.1 ? lerp(2031.5, 2035, smooth(u01(s2, C.level! - 0.1, C.thirties! + 0.2)))
    : lerp(2035, 2041, smooth(u01(s2, C.then! - 0.1, C.over! + 0.2)))) : stage === 'removal' ? 2041 : E25[0];
  const simPts = upTo(stage === 'removal' ? SIMG : SIMN, simHead);
  const remHead = stage === 'removal' ? lerp(2025.5, 2041, smooth(u01(s2, C.by! + 0.4, C.year! - 0.3))) : 2025.5;
  const remPts = upTo(SIMR, remHead);
  const histO = stage === 'removal' ? 0.55 : 1;
  const simO = stage === 'removal' ? 0.55 : 1;
  const xt = [1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025, 1990, 2010, 2020, 2030, 2040].filter((x, i, A) => A.indexOf(x) === i);
  const xo = (x: number) => (x === 2025 ? 1 - z : x === 2000 ? 1 : x % 25 === 0 ? 1 - z : x === 2030 || x === 2040 || x === 1990 || x === 2010 || x === 2020 ? z : 1);
  // "a third of what we emit now" (path B): today's 43 as a thin ruler cut in FR.n, the bottom part lit = where the line ends
  const kSix = stage === 'sim' ? snap(u01(s, C.still! - 0.1, C.still! + 0.7)) : 0;
  const XR = xp(2042.1);
  const kPeak = stage === 'sim' ? fade(s, C.level! - 0.1, C.level! + 0.5) * (1 - fade(s, C.by! - 0.2, C.by! + 0.4)) : 0;
  // Geoff 14 Dec (#99): under the line, a soft haze of gas rising slowly (warm ember-to-smoke, low contrast). Its density follows the
  // emissions (a horizontal opacity ramp keyed to each year's value: thick on the 2019-2033 plateau, thinning as the line falls) and
  // the simulated part is fainter, like its band. Deterministic: fixed-seed feTurbulence, moved upward by Part time only.
  const hazeO = stage === 'sim' ? fade(s, C.sim! - 0.2, C.sim! + 0.8) : stage === 'history' ? fade(s, at + 0.6, at + 1.6) : 0.7 * fade(s, at + 0.3, at + 1.0);   // #97 history, #105 removal (fainter: the gross line is dimmed there)   // sparkle (#97): the same rising gas under the measured record
  const hazePts = stage !== 'history' ? [...hist, ...simPts.slice(1)].filter(([x]) => x >= a.x0 - 1) : hist;
  const hazeD = hazePts.length > 1 ? path(hazePts, xp, yp) + `L${xp(hazePts[hazePts.length - 1][0]).toFixed(1)},${yp(0)}L${xp(hazePts[0][0]).toFixed(1)},${yp(0)}Z` : '';
  const hazeStops = stage !== 'history' ? [...EMH.filter(([x]) => x >= a.x0 - 1 && x <= E25[0]), ...(stage === 'removal' ? SIMG : SIMN).slice(1).filter(([x]) => x <= 2041.5)] : EMH.filter(([x]) => x >= a.x0 - 1);
  const hazeX0 = xp(a.x0), hazeX1 = xp(a.x1), hazeRise = Math.max(0, s - at) * 9;   // px/s upward; the finer layer rises 1.8x faster (parallax)
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="em"><rect x={P.l} y={0} width={P.r - P.l + 4} height={H} /></clipPath>
        {hazeO > 0 && <>
          {/* two layers of rising wisps: vertically stretched, thresholded noise (gaps between plumes), warm smoke to ember */}
          {[['emHaze', 11, '0.010 0.0032', '1.9 -0.62'], ['emHaze2', 29, '0.018 0.0055', '2.2 -0.85']].map(([id, seed, bf, al]) => <filter key={id as string} id={id as string} filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H + 800}>
            <feTurbulence type="fractalNoise" baseFrequency={bf as string} numOctaves={3} seed={seed as number} />
            <feColorMatrix type="matrix" values={`0.55 0 0 0 0.36  0.12 0 0 0 0.25  0 0 0 0 0.2  0 0 0 ${al}`} />
            <feGaussianBlur stdDeviation="2" />
          </filter>)}
          {/* thin at the top: the gas fades as it rises toward the line */}
          <linearGradient id="emHazeUp" gradientUnits="userSpaceOnUse" x1={0} y1={P.b} x2={0} y2={P.t}><stop offset="0" stopColor="#FFF" /><stop offset="0.55" stopColor="#FFF" stopOpacity={0.7} /><stop offset="1" stopColor="#FFF" stopOpacity={0.15} /></linearGradient>
          <mask id="emHazeUpMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect x={0} y={0} width={W} height={H} fill="url(#emHazeUp)" /></mask>
          <linearGradient id="emHazeRamp" gradientUnits="userSpaceOnUse" x1={hazeX0} y1={0} x2={hazeX1} y2={0}>
            {hazeStops.map(([x, v], i) => <stop key={i} offset={Math.max(0, Math.min(1, (xp(x) - hazeX0) / (hazeX1 - hazeX0)))} stopColor="#FFF"
              stopOpacity={Math.pow(Math.max(0, v) / 45, 1.6) * (x > TODAY ? 0.55 : 1)} />)}
          </linearGradient>
          <mask id="emHazeMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><path d={hazeD} fill="url(#emHazeRamp)" /></mask>
        </>}
      </defs>
      {hazeO > 0 && hazeD && <g clipPath="url(#em)"><g mask="url(#emHazeMask)" opacity={0.66 * hazeO}><g mask="url(#emHazeUpMask)">
        <g transform={`translate(0 ${-hazeRise.toFixed(2)})`}><rect x={P.l} y={P.t - 60} width={P.r - P.l + 4} height={P.b - P.t + 500} filter="url(#emHaze)" /></g>
        <g transform={`translate(0 ${(-hazeRise * 1.8).toFixed(2)})`} opacity={0.75}><rect x={P.l} y={P.t - 60} width={P.r - P.l + 4} height={P.b - P.t + 700} filter="url(#emHaze2)" /></g></g></g></g>}
      <Axes a={a} xt={xt.filter((x) => x >= a.x0 && x <= a.x1)} yt={[0, 10, 20, 30, 40, 50]} yl={(v) => `${v}`} o={1} xo={xo} />{/* C2 (14 Dec): the frame is there at the cut (hard cut in) */}
      <g clipPath="url(#em)">
        {hist.length > 1 && <path d={path(hist, xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeLinejoin="round" opacity={histO} />}
        {stage !== 'history' && <path d={bandPath(simHead, stage === 'removal' ? 3 : 1, stage === 'removal' ? 4 : 2, xp, yp)} fill={HEAT.hot} fillOpacity={0.13 * simO} />}
        {stage !== 'history' && simPts.length > 1 && <path d={path(simPts, xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" strokeLinejoin="round" opacity={simO} />}
        {/* review_dataviz #99: 2025 -> today drawn solid (the GCB year-ahead projection), so the dash starts at the today marker */}
        {stage !== 'history' && simPts.length > 1 && <path d={path(upTo(stage === 'removal' ? SIMG : SIMN, Math.min(simHead, TODAY)), xp, yp)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeLinejoin="round" opacity={simO} />}
        {stage === 'removal' && remPts.length > 1 && <>
          {/* sparkle (#105): the removals are rock: the area is the crushed-stone photograph of Part Six's mining bars, lit cool */}
          <defs><pattern id="remStone" patternUnits="userSpaceOnUse" width={360} height={360}><image href={staticFile('p6/stone_rock.jpg')} width={360} height={360} /></pattern></defs>
          <path d={path(remPts, xp, yp) + `L${xp(remPts[remPts.length - 1][0])},${yp(0)}L${xp(remPts[0][0])},${yp(0)}Z`} fill="url(#remStone)" opacity={0.85} style={{filter: 'grayscale(0.4) brightness(0.9) contrast(1.15)'}} />
          <path d={path(remPts, xp, yp) + `L${xp(remPts[remPts.length - 1][0])},${yp(0)}L${xp(remPts[0][0])},${yp(0)}Z`} fill={STEEL} fillOpacity={0.12} />
          <path d={path(remPts, xp, yp)} fill="none" stroke={STEEL} strokeWidth={4} strokeDasharray="14 10" /></>}
      </g>
      {stage === 'history' && <>
        <circle cx={xp(E25[0])} cy={yp(E25[1])} r={8} fill={HEAT.hot} opacity={snap(u01(s, C.tonnes! - 0.6, C.tonnes! - 0.3))} />
        <line x1={P.l} x2={xp(E25[0])} y1={yp(E25[1])} y2={yp(E25[1])} stroke={WHITE} strokeOpacity={0.45} opacity={snap(u01(s, C.ever! - 0.2, C.ever! + 0.4))} />
      </>}
      {stage !== 'history' && <Today xp={xp} o={stage === 'sim' ? fade(s, C.sim!, C.sim! + 0.5) : 1} />}
      {/* the level-off: a short white hairline along the plateau */}
      {kPeak > 0 && <line x1={xp(2030.6)} x2={xp(2034.4)} y1={yp(PEAKQ.g) - 22} y2={yp(PEAKQ.g) - 22} stroke={WHITE} strokeWidth={1.5} opacity={kPeak} />}
      {kSix > 0 && <g opacity={kSix}>
        <line x1={XR} x2={XR} y1={yp(0)} y2={yp(E25[1])} stroke={WHITE} strokeOpacity={0.5} strokeWidth={1.5} />
        {Array.from({length: FR.n + 1}, (_, i) => <line key={i} x1={XR - 8} x2={XR + 8} y1={yp((E25[1] * i) / FR.n)} y2={yp((E25[1] * i) / FR.n)} stroke={WHITE} strokeOpacity={0.7} strokeWidth={1.5} />)}
        <line x1={XR} x2={XR} y1={yp(0)} y2={lerp(yp(0), yp(E25[1] / FR.n), kSix)} stroke={HEAT.crest} strokeWidth={6} />
        <line x1={xp(E25[0])} x2={XR} y1={yp(E25[1])} y2={yp(E25[1])} stroke={WHITE} strokeOpacity={0.25} strokeWidth={1} />
      </g>}
    </svg>
    <Head t="Carbon dioxide put into the air each year" sub="world · billion tonnes of CO₂ · fossil fuels, industry and land use" o={1} />
    {stage === 'history' && <>
      <Lab x={xp(E25[0]) + 22} y={yp(E25[1]) - 30} t="43" size={64} o={fade(s, C.tonnes! - 0.5, C.tonnes! - 0.1)} />
      <Lab x={xp(E25[0]) + 26} y={yp(E25[1]) + 44} t="billion tonnes · 2025" size={20} mono c={MIST} o={fade(s, C.tonnes! - 0.4, C.tonnes!)} />
      <Lab x={xp(1950)} y={yp(E25[1]) - 44} t="more than ever before" size={30} o={fade(s, C.ever! + 0.1, C.ever! + 0.6)} />
      <Lab x={xp(1990)} y={yp(28) + 10} t="measured" size={22} mono c={MIST} o={snap(u01(head, 1986, 1990))} />{/* C3: timed by the pen, not the clock */}
    </>}
    {stage !== 'history' && <>
      <Lab x={xp(E25[0]) - 14} y={yp(E25[1]) - 52} t="43 · 2025" size={22} mono c={MIST} right o={histO} />
      <Lab x={xp(2005)} y={yp(E25[1]) + 30} t="measured" size={22} mono c={MIST} o={histO} />
    </>}
    {stage === 'sim' && <>
      <Lab x={xp(2028.2)} y={yp(44.6) + 16} t="simulation" size={22} mono c={MIST} o={fade(s, C.stay! - 0.2, C.stay! + 0.3)} />
      {/* "rises, then levels off": cut (text audit: the dashed line shows the shape) */}
      <Lab x={XR + 26} y={yp(SEND.e) - 46} t={FR.word} size={56} o={fade(s, C.tf! + 0.3, C.tf! + 0.8)} />
      <Lab x={XR + 28} y={yp(SEND.e) + 22} t="of what we emit now" size={24} o={fade(s, C.tf! + 0.4, C.tf! + 0.9)} />
      <Lab x={XR + 28} y={yp(SEND.e) + 56} t={`net · ${SEND.e.toFixed(0)} Gt in 2040`} size={20} mono c={MIST} o={fade(s, C.tf! + 0.4, C.tf! + 0.9)} />
      <Lab x={XR + 26} y={yp(E25[1]) - 16} t={`today's 43, in ${FR.parts}`} size={18} mono c={MIST} o={kSix} />
    </>}
    {stage === 'removal' && <>
      <Lab x={XR + 24} y={yp(SEND.r) - 46} t="nearly 7" size={56} o={fade(s, C.year! - 0.5, C.year!)} />
      <Lab x={XR + 26} y={yp(SEND.r) + 18} t="removed a year" size={22} c={WHITE} o={fade(s, C.year! - 0.4, C.year! + 0.1)} />
      <Lab x={XR + 26} y={yp(SEND.r) + 48} t="simulation, end 2040" size={18} mono c={MIST} o={fade(s, C.year! - 0.4, C.year! + 0.1)} />
      {/* review_dataviz #105: this line is gross emissions (the earlier chart ended on net): say so, and show the sum */}
      <Lab x={XR + 24} y={yp(SEND.g) - 64} t={`emitted (gross) ${SEND.g.toFixed(1)}`} size={22} mono c={MIST} o={simO} />
      <Lab x={XR + 24} y={yp(SEND.g) - 34} t={`net ${SEND.e.toFixed(0)} = ${SEND.g.toFixed(1)} − ${SEND.r.toFixed(1)}`} size={20} mono c={MIST} o={fade(s, C.year! - 0.2, C.year! + 0.3)} />
      <Lab x={xp(2029)} y={yp(4) - 2} t={`removed · ${SEND.r.toFixed(1)}`} size={22} mono c={STEEL} o={fade(s, C.four! - 0.4, C.four!)} />
    </>}
    {stage !== 'history' && <SimTag at={(stage === 'sim' ? C.stay! : C.by!) - at} />}
    <Caption t={stage === 'history'
      ? 'Global Carbon Budget 2025 (Friedlingstein et al., ESSD), via Our World in Data · CO₂ from fossil fuels, industry and land-use change · linear axis'
      : `Measured: Global Carbon Budget 2025 · dashed: this film's simulation, typical run that goes well (not a forecast) · end of 2040: ${stage === 'removal' ? `emitted ${SEND.g.toFixed(1)} Gt, removed ${SEND.r.toFixed(1)} Gt` : `net ${SEND.e.toFixed(1)} Gt, peak ${PEAKQ.g.toFixed(1)} Gt in ${Math.floor(PEAKQ.x - 0.25)}`} · linear axis`} o={fade(s, at, at + 0.4)} since={s - at} />
  </AbsoluteFill>;
};

// ======================= TEMPERATURE (P6-004) =======================
// least-squares trend (°C a year) over [a, b] of the measured series
const trend = (a: number, b: number) => { const P = TP.filter(([x]) => x >= a && x <= b), n = P.length, mx = P.reduce((q, [x]) => q + x, 0) / n, my = P.reduce((q, [, v]) => q + v, 0) / n;
  const k = P.reduce((q, [x, v]) => q + (x - mx) * (v - my), 0) / P.reduce((q, [x]) => q + (x - mx) ** 2, 0); return {k, f: (x: number) => my + k * (x - mx)}; };
const TR1 = trend(1970, 2010), TR2 = trend(2010, 2025);
// accel: P6-005 without a page (the publisher's site is blocked here): the same chart continues, Hansen's claim read off the data
// #98: anomaly -> heat colour (cool steel-blue below 0, dark at 0, ember, crest at the record years)
// Geoff 14 Dec: "more heat effect": a thermal camera's ironbow (cold blue-black, violet, red, ember orange, yellow, white-hot)
const tpHeat = (v: number) => { const st: [number, number[]][] = [[-0.5, [20, 30, 70]], [0, [52, 22, 74]], [0.45, [150, 24, 60]], [0.9, [222, 80, 30]], [1.25, [250, 170, 40]], [1.6, [255, 244, 210]]];
  for (let i = 1; i < st.length; i++) if (v <= st[i][0]) { const [a0, c0] = st[i - 1], [a1, c1] = st[i], u = Math.max(0, (v - a0) / (a1 - a0));
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * u)).join(',')})`; } return 'rgb(245,211,160)'; };
export const Temp: React.FC<{at: number; accel?: boolean}> = ({at, accel = false}) => {
  const s = useT(at);
  const C = useMemo(() => ({half: cue('L123', 'one', 1), deg: cue('L123', 'degrees', 1, true), certain: cue('L123', 'certain', 1, true), tw: cue('L123', 'twenty', 1),
    first: cue('L123', 'first'), it: cue('L123', 'it.', 1, true), hansen: cue('L123', 'Hansen'), acc: cue('L123', 'accelerating'), record: cue('L123', 'record'), recent: cue('L123', 'recent', 1, true)}), []);
  const k1 = accel ? snap(u01(s, C.acc - 1.2, C.acc - 0.4)) : 0, k2 = accel ? snap(u01(s, C.acc + 0.1, C.acc + 0.9)) : 0, kr = accel ? snap(u01(s, C.record, C.recent)) : 0;
  const zx = accel ? smooth(u01(s, C.hansen - 0.6, C.hansen + 1.0)) : 0;               // the window narrows to the decades in question
  const a: Ax = {x0: lerp(1850, 1950, zx), x1: 2030, y0: -0.5, y1: 2.0};
  const {xp, yp} = mk(a);
  const lab24 = 1 - zx;
  const head = lerp(1850, 2023, smooth(u01(twos(s), at + 0.2, C.tw - 0.15)));   // C4: the pen on twos
  const pts = upTo(TP.filter(([x]) => x <= 2023), head);
  const y24 = TP.find(([x]) => x === 2024)![1], y25 = TP.find(([x]) => x === 2025)![1], y26 = TP.find(([x]) => x === 2026)![1];
  const k24 = snap(u01(s, C.tw - 0.1, C.tw + 0.35));
  const k26 = smooth(u01(s, C.it + 0.1, C.it + 0.9));
  const hair = snap(u01(s, C.half - 0.1, C.deg));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="tp"><rect x={P.l} y={0} width={P.r - P.l + 60} height={H} /></clipPath></defs>
      <Axes a={a} xt={[1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025].filter((x) => x >= a.x0)} yt={[-0.5, 0, 0.5, 1, 1.5, 2]} yl={(v) => (v > 0 ? `+${v}` : `${v}`)} o={1} />{/* C2: there at the cut */}
      {/* sparkle (#98): each year a column of heat from 0 °C to its value, coloured by the anomaly (cool below the 1850-1900 mean,
          ember above, crest at the hottest), soft-edged like a thermal image; the line stays the measurement */}
      <defs><filter id="tpGlow" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
        {/* heat haze: the columns' glow, wobbled by noise that rises (feOffset moves with Part time), above the hot years only */}
        <filter id="tpHaze" filterUnits="userSpaceOnUse" x={P.l} y={P.t - 700} width={P.r - P.l + 80} height={P.b - P.t + 760}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="g" />
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves={2} seed={4} result="n0" />
          <feOffset in="n0" dx={0} dy={-Math.max(0, s - at) * 12} result="n" />
          <feDisplacementMap in="g" in2="n" scale={26} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
      <g clipPath="url(#tp)">{(() => { const hx = Math.max(head, k24 > 0 ? 2023 + k24 : 0, k26 > 0 ? 2024 + 2 * k26 : 0);
        const cols = TP.filter(([x]) => x <= hx + 1e-6 && x >= a.x0 - 1).map(([x, v]) => ({x, v, c: tpHeat(v)}));
        const r = (o: number, blur?: boolean) => <g opacity={o} filter={blur ? 'url(#tpGlow)' : undefined}>{cols.map(({x, v, c}) =>
          <rect key={x} x={xp(x - 0.5)} y={Math.min(yp(0), yp(v))} width={xp(x + 0.5) - xp(x - 0.5) + 0.6} height={Math.abs(yp(v) - yp(0))} fill={c} />)}</g>;
        const hot = cols.filter(({v}) => v > 0.7);
        return <>{r(0.85, true)}{r(0.55)}
          <g filter="url(#tpHaze)" opacity={0.55} style={{mixBlendMode: 'screen'}} transform="translate(0 -26)">{hot.map(({x, v, c}) =>
            <rect key={x} x={xp(x - 0.5)} y={yp(v) - 10} width={xp(x + 0.5) - xp(x - 0.5)} height={Math.max(0, yp(0.7) - yp(v)) + 10} fill={c} />)}</g></>; })()}</g>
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
    <Head t="Global surface temperature" sub="°C above 1850-1900 · measured, yearly" o={1} />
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
    <Lab x={xp(1870)} y={yp(0.75)} t="measured" size={22} mono c={MIST} o={snap(u01(head, 1872, 1880))} />{/* C3: timed by the pen */}
    <Caption t={accel && s > C.hansen - 0.3
      ? 'Hansen et al. 2025, "Global warming has accelerated" (Environment: Sci. & Policy for Sust. Dev.) · trends: least squares on HadCRUT5, this film'
      : 'Met Office HadCRUT5, via Our World in Data · 2024: WMO State of the Global Climate 2024; Copernicus Global Climate Highlights 2024 · linear axis'} o={fade(s, at, at + 0.4)} since={accel && s > C.hansen - 0.3 ? s - C.hansen + 0.3 : s - at} />
  </AbsoluteFill>;
};

// ======================= CO2 CONCENTRATION (P6-024): the curve over Mauna Loa (v04, Geoff 10 Dec, novelty #7) =======================
// The observatory itself: NOAA GML's photo of the Mauna Loa air-sampling tower (24 Jan 2022, public domain; public/p6/mlo_tower.jpg,
// the bottom 16:9 of the 4032 x 3024 original), graded down. The Keeling curve is drawn in its sky on linear axes with 350 ppm laid
// exactly on the sea horizon (y = HZ), so the years before 1988 sit below the horizon and everything since is sky.
// Measured (solid): NOAA monthly means Mar 1958 - Oct 2026 (hairline, with the seasonal cycle) and seasonally adjusted (bold).
// Simulation (dashed, from the last measured month / the Dec 2026 marker): Pact run 4316's quarterly ppm, joined smoothly to the measured
// trend (v06: climate layer v2 path B starts ~0.6 ppm above it; the offset fades out by 2035 with a smoothstep, so the line never dips
// and the peak, 457 ppm in 2040, is the layer's own), sampled monthly with a small noise; the hairline carries on the measured seasonal cycle (mean 2016-25).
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
const PBAND = (climate.sim_band as number[][]).filter((r) => r[0] >= XJ - 0.3).map((r) => { const x = Math.max(r[0], XJ), u = Math.min(1, Math.max(0, (x - XJ) / (X_OFF0 - XJ))), off = OFF * (1 - u * u * (3 - 2 * u));
  return [x, r[5] + off, r[6] + off] as [number, number, number]; });
const MLO_X0 = 1958, MLO_X1 = 2042, MLO_L = 120, MLO_R = 1790, HZ = 711, PPX = 3.2;   // review_dataviz #106: 3.2 px/ppm so a true x axis at 310 ppm sits at y 839, above the subtitle band  // 350 ppm on the sea horizon (row 711 of the frame)
const mx = (x: number) => MLO_L + (x - MLO_X0) / (MLO_X1 - MLO_X0) * (MLO_R - MLO_L);
const my = (v: number) => HZ - (v - 350) * PPX;
const mpath = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${mx(x).toFixed(1)},${my(v).toFixed(1)}`).join('');
const upToX = <T extends number[]>(pts: T[], head: number, col: number): [number, number][] => upTo(pts.map((p) => [p[0], p[col]] as [number, number]), head);
const V1988 = MLO.filter(([x]) => x >= 1988 && x < 1989).reduce((s, r) => s + r[1], 0) / 12;
const MONO = F_MACHINE;
export const Ppm: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({sim: cue('L133', 'simulation'), conc: cue('L133', 'concentration'), peak: cue('L133', 'peak'), fifty: cue('L133', 'fifty'), nine: cue('L133', 'forty', 1, true),
    then: cue('L133', 'then'), fall: cue('L133', 'fall', 2, true), bring: cue('L133', 'Bringing'), three: cue('L133', 'three'), fifty2: cue('L133', 'fifty', 2, true),
    late: cue('L133', 'late'), eighties: cue('L133', 'eighties', 1, true), far: cue('L133', 'far'), harder: cue('L133', 'harder', 1, true)}), []);
  const s2 = twos(s);                                                                       // C4: the pens on twos
  const head = lerp(1958.2, XJ, smooth(u01(s2, at + 0.5, C.conc + 0.2)));                // the measured record draws from the ground up
  const simHead = s2 < C.then ? lerp(XJ, PK.x, smooth(u01(s2, C.peak - 0.3, C.nine + 0.1))) : lerp(PK.x, 2041, smooth(u01(s2, C.then, C.fall + 0.2)));
  const mM = upToX(MLO, head, 1), mD = upToX(MLO, head, 2);
  const sT = simHead > XJ ? upToX(SIM_M, simHead, 1) : [], sS = simHead > XJ ? upToX(SIM_M, simHead, 2) : [];
  const k350 = snap(u01(s, C.three - 0.1, C.fifty2 + 0.3));
  const kGap = snap(u01(s, C.far - 0.2, C.harder));
  const pk = fade(s, C.nine - 0.2, C.nine + 0.3) * (simHead >= PK.x ? 1 : 0);
  const push = lerp(1, 1.035, u01(s, at, W6(234.94)));                                // over the shot (old at + 17.1, warped)
  const endV = SIM_M[SIM_M.length - 1][1], xEnd = 2041.4;
  const lab = (x: number, y: number, t: string, o: number, anchor: 'start' | 'middle' | 'end' = 'start', size = 20) =>
    <text x={x} y={y} fill="#E6DDD0" fontSize={size} textAnchor={anchor} fontFamily={MONO} opacity={o} style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={4} strokeOpacity={0.55}>{t}</text>;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill>{/* C2: the photo is there at the cut */}
      <Img src={staticFile('p6/mlo_tower.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, transform: `scale(${push})`, transformOrigin: `58% ${(HZ / H * 100).toFixed(2)}%`,
        filter: 'saturate(0.42) brightness(0.48) contrast(1.15)'}} />
      {/* deep sky at the top so the lines carry the light; the lava a little crushed */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(4,7,12,0.85) 0%, rgba(4,7,12,0.5) 30%, rgba(4,7,12,0.12) ${(HZ / H * 100 - 6).toFixed(1)}%, rgba(0,0,0,0) ${(HZ / H * 100).toFixed(1)}%, rgba(0,0,0,0.45) 100%)`}} />
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="mloGlow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
      {/* the horizon = 350 ppm: a hairline at first, it brightens left to right on "three hundred and fifty" */}
      <g>{/* C2: the axes are there at the cut */}
        {/* review #106: a true x axis at 310 ppm (no data below the axis any more); 350 stays the named horizon line */}
        <line x1={MLO_L} x2={MLO_R} y1={my(310)} y2={my(310)} stroke={WHITE} strokeWidth={1.5} strokeOpacity={0.7} />
        {lab(MLO_R + 30, my(310) + 7, '310', 1)}
        <line x1={MLO_L} x2={MLO_R} y1={HZ} y2={HZ} stroke={WHITE} strokeWidth={1} strokeOpacity={0.35} />
        {[1960, 1980, 2000, 2020, 2040].map((x) => <g key={x}><line x1={mx(x)} x2={mx(x)} y1={my(310)} y2={my(310) + 10} stroke={WHITE} strokeOpacity={0.7} />{lab(mx(x), my(310) + 34, String(x), 1, 'middle')}</g>)}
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
      {simHead > XJ && (() => { const B = PBAND.filter((r) => r[0] <= simHead); if (B.length < 2) return null;
        return <path d={B.map((r, i) => `${i ? 'L' : 'M'}${mx(r[0]).toFixed(1)},${my(r[2]).toFixed(1)}`).join('') + [...B].reverse().map((r) => `L${mx(r[0]).toFixed(1)},${my(r[1]).toFixed(1)}`).join('') + 'Z'} fill={HEAT.hot} fillOpacity={0.16} />; })()}
      {sS.length > 1 && <path d={mpath(sS)} fill="none" stroke={HEAT.hot} strokeWidth={1.2} strokeOpacity={0.45} strokeDasharray="8 6" />}
      {sT.length > 1 && <path d={mpath(sT)} fill="none" stroke={HEAT.hot} strokeWidth={12} strokeOpacity={0.22} filter="url(#mloGlow)" />}
      {sT.length > 1 && <path d={mpath(sT)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />}
      <circle cx={mx(PK.x)} cy={my(PK.p)} r={7} fill={WHITE} opacity={pk} />
      <circle cx={mx(1988.5)} cy={my(V1988)} r={8} fill={WHITE} opacity={fade(s, C.late, C.late + 0.3)} />
      {/* how far back: from the end of the run down to the horizon */}
      <g opacity={kGap}><line x1={mx(xEnd)} x2={mx(xEnd)} y1={my(endV)} y2={lerp(my(endV), HZ, kGap)} stroke={WHITE} strokeWidth={2} />
        <path d={`M${mx(xEnd) - 9},${HZ - 14} L${mx(xEnd)},${HZ} L${mx(xEnd) + 9},${HZ - 14}`} fill="none" stroke={WHITE} strokeWidth={2} opacity={kGap > 0.97 ? 1 : 0} /></g>
      {lab(mx(1966), my(321) - 18, 'measured here', snap(u01(head, 1962, 1966)))}{/* C3: timed by the pen */}
    </svg>
    <Head t="Carbon dioxide over Mauna Loa" sub="parts per million · measured at this observatory since 1958" o={1} />
    <Lab x={mx(PK.x) + 4} y={my(PK.p) - 92} t={String(Math.round(PK.p / 5) * 5)} size={60} right o={fade(s, C.fifty - 0.2, C.fifty + 0.3)} shadow />
    <Lab x={mx(PK.x) + 20} y={my(PK.p) + 62} t={`peak ${Math.floor(PK.x + 1e-6)} · simulation`} size={20} mono c="#E6DDD0" right o={fade(s, C.nine - 0.2, C.nine + 0.3)} shadow />
    <Lab x={mx(PK.x) + 20} y={my(PK.p) + 90} t="then starts to fall" size={20} mono c="#E6DDD0" right o={fade(s, C.then, C.fall)} shadow />
    <Lab x={mx(1988.5) - 14} y={HZ - 66} t="350 · 1988" size={34} right o={fade(s, C.late, C.eighties)} shadow />
    {/* "far harder": cut (text audit: narration echo) */}
    <SimTag at={C.sim - at} />
    <Caption t={`CO₂: NOAA GML monthly means, Mar 1958 to Oct 2026 (hairline), seasonally adjusted (bold) · dashed: this film's simulation, typical run that goes well (not a forecast), joined to the measured trend; peak about ${Math.round(PK.p / 5) * 5} ppm (${PK.p.toFixed(1)}) in ${Math.floor(PK.x + 1e-6)}`} o={fade(s, at, at + 0.4)} since={s - at} w={1300} />
  </AbsoluteFill>;
};
