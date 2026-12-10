// P5 charts. Kit grammar: black ground, crisp hairlines, direct labels, mono source bottom-left, linear axes that zoom out,
// every value lands on its word (cue() = Part seconds of a recorded word), payoffs held. Simulation dashed; measured solid.
// Colours: ember = people, inks = machines (alive: units drift and twitch on every frame), steel = money and tonnes,
// heat = the planet (CO2).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {INKS} from '../abstract/Neural';
import labour from '../data/labour.json';
import wg4 from '../data/wg4.json';
import {Caption, COOL, EMB, H, HEAT, Head, LINE, MIST, STEEL, STEEL_D, Svg, T, TODAY, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const grid = 'rgba(255,255,255,0.07)';
const Src: React.FC<{t: string}> = ({t}) => <Caption t={t} c={MIST} />;
// a zoomed linear scale: max value eases between keyframes [time, max]
const zoom = (s: number, keys: [number, number, number][]) => {          // [t0, t1, max]: from t0 to t1 the max eases to `max`
  let m = keys[0][2];
  for (let i = 1; i < keys.length; i++) { const [a, b, v] = keys[i]; m = lerp(m, v, smooth(u01(s, a, b))); }
  return m;
};
const ticks = (max: number, n = 4) => { const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  const out: number[] = []; for (let v = st; v <= max * 1.001; v += st) out.push(+v.toFixed(6)); return {st, out}; };

// ======================= P5-007 · capacity doubling (illustrative): each square is one factory cell =======================
// "The copy then does the same … capacity in the zones doubles roughly every year." No series in the simulation measures zone
// capacity, so this is labelled illustrative: a yearly doubling, cells as units, on a linear axis that zooms out twice.
export const Doubling: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const YRS = [2034, 2035, 2036, 2037, 2038, 2039], N = [1, 2, 4, 8, 16, 32];
  const land = [at + 0.25, cue('L107', 'same'), cue('L107', 'grows'), cue('L107', 'machines', 3), cue('L107', 'thirties', 2), cue('L107', 'doubles')];
  const P = {l: 300, r: 1500, t: 250, b: 880};
  const max = zoom(s, [[0, 0, 2.4], [land[2] - 0.2, land[2] + 0.6, 5], [land[3] - 0.2, land[3] + 0.6, 10], [land[4] - 0.2, land[4] + 0.7, 36]]);
  const yp = (v: number) => P.b - (v / max) * (P.b - P.t), bw = (P.r - P.l) / YRS.length;
  const shown = land.filter((t) => s >= t).length;
  const canvas = useCanvas((ctx) => {
    for (let k = 0; k < shown; k++) {
      const grow = snap((s - land[k]) / 0.5), n = N[k], cols = n >= 16 ? 4 : n >= 4 ? 2 : 1, rows = Math.ceil(n / cols);
      const x0 = P.l + bw * k + bw * 0.2, w = bw * 0.6, cw = w / cols, ch = (P.b - yp(n)) / rows;
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols); if (r > rows * grow) continue;
        const ink = INKS[1 + Math.floor(hash(k * 97 + i, 3) * 6)], ep = Math.floor(s / 0.6);
        const tw = hash(k * 131 + i, ep) < 0.08 ? (hash(i, ep + 7) - 0.5) * 3 : 0;          // a cell twitches now and then (alive)
        const g = Math.max(1, Math.min(cw, ch) * 0.08);
        ctx.fillStyle = ink; ctx.globalAlpha = 0.9;
        ctx.fillRect(x0 + c * cw + g + tw, P.b - (r + 1) * ch + g, cw - 2 * g, ch - 2 * g);
      }
    }
  }, [s, shown, max]);
  const lab = fade(s, land[5] + 0.3, land[5] + 0.8);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={LINE} strokeWidth={1.5} />
      {ticks(max, 4).out.map((v) => <g key={v} opacity={v <= max ? 1 : 0}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={grid} />
        <T x={P.l - 18} y={yp(v) + 7} t={`${v}`} size={20} c={MIST} anchor="end" mono /></g>)}
      {YRS.map((y, k) => <T key={y} x={P.l + bw * (k + 0.5)} y={P.b + 40} t={String(y)} size={20} c={MIST} anchor="middle" mono />)}
      {YRS.slice(0, shown).map((y, k) => <T key={y} x={P.l + bw * (k + 0.5)} y={yp(N[k]) - 16} t={`${N[k]}`} size={30} anchor="middle" o={fade(s, land[k] + 0.3, land[k] + 0.6)} />)}
      <g opacity={lab}><T x={P.r + 40} y={yp(32) + 10} t="doubling every year" size={40} /><T x={P.r + 40} y={yp(32) + 44} t="1 square = 1 factory cell" size={21} c={MIST} mono /></g>
    </Svg>
    <Head t="Factory cells in a zone" sub="illustrative: a yearly doubling, not a simulation series · linear axis, zooming out" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Illustrative only · the film's simulation has no series for zone capacity; this shows what 'doubles roughly every year' means on a linear scale" />
  </AbsoluteFill>;
};

// ======================= P5-008 · robots added each year (simulation, dashed outlines) =======================
// ../data/labour.json (= data/wargame_labour_by_year.csv, wargame v5 Pact run 4316) robot_fleet_millions, the fleet at 1 Jan of each year.
// Added during year Y = fleet(1 Jan Y+1) - fleet(1 Jan Y): 1.0 (2031) … 476 (2038). All types: the model has no humanoid-only series.
// L107 (v6 take): "about a million a year in 2031. By 2038 it reaches nearly five hundred million a year." = v5's 1.0 and 476 M.
const FLEET: Record<number, number> = Object.fromEntries((labour as {year: number; robot_fleet_millions: number}[]).map((r) => [r.year, r.robot_fleet_millions]));
export const Robots: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const YRS = [2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038], V = YRS.map((y) => +(FLEET[y + 1] - FLEET[y]).toFixed(1));
  // 2031 lands on "a million"; 2032-2038 climb across "By 2038 it reaches", the 2038 bar on "reaches"; its label on "nearly"
  const t31 = cue('L107', 'million'), t38a = cue('L107', 'by', 3), t38 = cue('L107', 'reaches'), tNear = cue('L107', 'nearly');
  const land = YRS.map((_, k) => (k === 0 ? t31 : lerp(t38a, t38, (k - 1) / 6)));
  const P = {l: 300, r: 1480, t: 250, b: 860};
  const max = zoom(s, [[0, 0, 2], [land[3] - 0.1, land[7] + 0.4, Math.max(...V) * 1.15]]);
  const yp = (v: number) => P.b - (Math.min(v, max * 1.02) / max) * (P.b - P.t), bw = (P.r - P.l) / YRS.length;
  const canvas = useCanvas((ctx) => {                                    // inside each bar: a few ink nodes alive (machines)
    YRS.forEach((_, k) => {
      if (s < land[k]) return; const g = snap((s - land[k]) / 0.45), x0 = P.l + bw * k + bw * 0.18, w = bw * 0.64, top = lerp(P.b, yp(V[k]), g);
      const r = rng(800 + k), n = Math.max(4, Math.min(160, Math.round((P.b - top) * w / 900)));
      for (let i = 0; i < n; i++) { const px = x0 + 6 + r() * (w - 12), py = top + 6 + r() * Math.max(0, P.b - top - 12), ph = r() * 6.28, c = INKS[1 + Math.floor(r() * 6)];
        ctx.globalAlpha = 0.85; ctx.fillStyle = c; ctx.fillRect(px + Math.sin(s * 1.1 + ph) * 2, py + Math.cos(s * 0.9 + ph) * 2, 3, 3); }
    });
  }, [s, max]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={LINE} strokeWidth={1.5} />
      {ticks(max, 4).out.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={grid} /><T x={P.l - 18} y={yp(v) + 7} t={`${v} M`} size={20} c={MIST} anchor="end" mono /></g>)}
      {YRS.map((y, k) => <T key={y} x={P.l + bw * (k + 0.5)} y={P.b + 40} t={String(y)} size={20} c={MIST} anchor="middle" mono />)}
      {YRS.map((y, k) => { if (s < land[k]) return null; const g = snap((s - land[k]) / 0.45), x0 = P.l + bw * k + bw * 0.18, w = bw * 0.64, top = lerp(P.b, yp(V[k]), g);
        return <rect key={y} x={x0} y={top} width={w} height={P.b - top} fill="rgba(212,240,0,0.08)" stroke={INKS[1]} strokeWidth={2} strokeDasharray="9 6" />; })}
      <g opacity={fade(s, land[0] + 0.2, land[0] + 0.6) * (1 - fade(s, land[3], land[3] + 0.3))}><T x={P.l + bw * 0.5} y={yp(V[0]) - 18} t={`about ${Math.round(V[0])} million`} size={30} anchor="middle" /></g>
      <g opacity={fade(s, land[0] + 0.6, land[0] + 0.9)}><T x={P.l + bw * 0.5} y={P.b + 76} t={`${V[0].toFixed(1)} M`} size={20} c={WHITE} anchor="middle" mono /></g>
      <g opacity={fade(s, tNear, tNear + 0.4)}><T x={P.l + bw * 7.5} y={yp(V[7]) - 18} t={`nearly ${Math.ceil(V[7] / 100) * 100} million a year`} size={34} anchor="middle" />
        <T x={P.r + 30} y={yp(V[7]) + 60} t="robots added" size={22} c={MIST} mono /><T x={P.r + 30} y={yp(V[7]) + 88} t="in 2038" size={22} c={MIST} mono /></g>
    </Svg>
    <Head t="Robots added each year" sub="millions · simulation (all dashed: every year here is after Dec 2026)" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t={`Simulation (Pact) · typical run that went well · not a forecast · growth of the world robot fleet, all types (the model has no humanoid-only series) · ${V[7].toFixed(1)} M added in 2038`} />
  </AbsoluteFill>;
};

// ======================= P5-013 · thinking work: people (ember) and machines (ink); the dividend starts mid-2031 =======================
// Human and machine thinking work, trillion hours a year (machine = human-equivalent hours), simulation 2027-2040.
const LAB: [number, number, number][] = [[2027, 2.055, 0.0006721], [2028, 2.073, 0.05713], [2029, 2.091, 4.984], [2030, 2.110, 123.0], [2031, 2.129, 866.9],
  [2032, 2.148, 2121], [2033, 2.167, 3890], [2034, 2.187, 7114], [2035, 2.206, 11560], [2036, 2.224, 16990], [2037, 2.243, 26100], [2038, 2.261, 42090], [2039, 2.279, 67330], [2040, 2.298, 108200]];
const ser = (k: 1 | 2) => (x: number) => { if (x <= 2027) return LAB[0][k]; if (x >= 2040) return LAB[13][k]; const i = Math.floor(x - 2027), u = x - 2027 - i;
  const a = LAB[i][k], b = LAB[i + 1][k]; return k === 2 && a > 0 ? Math.exp(lerp(Math.log(a), Math.log(b), u)) : lerp(a, b, u); };
export const Dividend: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), hum = ser(1), mac = ser(2);
  const tDiv = cue('L109', 'dividend'), tJob = cue('L109', 'job'), tGrow = cue('L109', 'grow'), tEnd = cue('L109', 'disappear', 1, true);
  const P = {l: 260, r: 1500, t: 250, b: 860};
  const zx = smooth(u01(s, tGrow - 0.4, tEnd)), X1 = lerp(2032, 2040, zx);
  const Y1 = zoom(s, [[0, 0, 6], [at + 2.3, tDiv, 1000], [tGrow - 0.4, tEnd, 120000]]);
  const xp = (x: number) => P.l + ((x - 2026.5) / (X1 - 2026.5)) * (P.r - P.l), yp = (v: number) => P.b - (Math.min(v, Y1 * 1.05) / Y1) * (P.b - P.t);
  const hEnd = lerp(2027, X1, smooth(u01(s, at + 0.2, at + 1.6)));
  const mEnd = Math.min(X1, s < at + 2.3 ? lerp(2027, 2029.6, smooth(u01(s, at + 0.6, at + 2.3))) : lerp(2029.6, 2040, smooth(u01(s, at + 2.3, tEnd))));
  const path = (f: (x: number) => number, a: number, b: number) => { let d = ''; for (let x = a; x <= b + 1e-6; x += 0.05) d += `${d ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(f(x)).toFixed(1)}`; return d; };
  const cross = 2028.77;                                                   // machine > human: between 2028 (0.06) and 2029 (4.98)
  const divOn = fade(s, tDiv, tDiv + 0.5), jobOn = fade(s, tJob, tJob + 0.5), end = fade(s, tEnd - 0.4, tEnd + 0.2);
  const yT = ticks(Y1, 4);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      <defs><clipPath id="dvc"><rect x={P.l} y={P.t - 40} width={P.r - P.l + 4} height={P.b - P.t + 40} /></clipPath></defs>
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={LINE} strokeWidth={1.5} />
      {yT.out.map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke={grid} /><T x={P.l - 18} y={yp(v) + 7} t={v >= 1000 ? `${v / 1000}k` : `${v}`} size={20} c={MIST} anchor="end" mono /></g>)}
      {[2027, 2029, 2031, 2033, 2035, 2037, 2039].filter((y) => y <= X1).map((y) => <T key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={MIST} anchor="middle" mono />)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeWidth={1} strokeDasharray="3 6" opacity={0.6} />
      <T x={xp(TODAY) + 10} y={P.t - 16} t="Dec 2026 · today" size={19} mono o={0.8} />
      <g clipPath="url(#dvc)">
        <path d={path(hum, 2027, hEnd)} fill="none" stroke={EMB.hot} strokeWidth={4} strokeDasharray="14 9" />
        <path d={path(mac, 2027, mEnd)} fill="none" stroke={INKS[5]} strokeWidth={4} strokeDasharray="14 9" />
      </g>
      <g opacity={fade(s, at + 1.2, at + 1.7) * (1 - fade(s, tGrow - 0.4, tGrow))}><T x={xp(2027.2)} y={yp(2.1) - 18} t="people's thinking work · 2.1" size={26} c={EMB.hot} /></g>
      <g opacity={fade(s, tGrow, tGrow + 0.6)}><T x={xp(2027.2)} y={P.b - 18} t="people · about 2 trillion hours" size={22} c={EMB.hot} mono /></g>
      {mEnd > 2029 && <g opacity={1 - fade(s, at + 3.2, at + 3.7)}><circle cx={xp(cross)} cy={yp(hum(cross))} r={6} fill={WHITE} /><T x={xp(cross) + 14} y={yp(hum(cross)) - 40} t="machines pass people · 2029" size={24} /></g>}
      <g opacity={divOn}>
        <line x1={xp(2031.5)} x2={xp(2031.5)} y1={P.t + 40} y2={P.b} stroke={STEEL} strokeWidth={2} />
        <T x={xp(2031.5) + 12} y={P.t + 64} t="dividend starts · mid-2031" size={26} c={STEEL} />
        <T x={xp(2031.5) + 12} y={P.t + 100} t="+ job guarantee" size={26} c={STEEL} o={jobOn} />
      </g>
      <g opacity={end}><circle cx={xp(2040)} cy={yp(mac(2040))} r={7} fill={INKS[5]} />
        <T x={xp(2040) - 16} y={yp(mac(2040)) + 46} t="machines · 108,000 trillion hours" size={30} anchor="end" />
        <T x={xp(2040) - 16} y={yp(mac(2040)) + 78} t="a year by 2040 (human-equivalent)" size={21} c={MIST} anchor="end" mono /></g>
    </Svg>
    <Head t="Thinking work, people and machines" sub="trillion hours a year · simulation dashed from today · linear axis, zooming out" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Simulation · typical good run · not a forecast · machine hours in human-equivalent hours · dividend start: the run's Pact timeline (mid-2031)" />
  </AbsoluteFill>;
};

// ======================= P5-014 · steel's share of the world's CO2 (one measured bar, the 7-9 % range shaded) =======================
// Global Carbon Project via OWID (data/co2_emissions_world_gcp.csv): fossil + industry CO2, 2025 = 39.0 Gt. Steel 7-9 % (worldsteel; IEA).
export const Steel: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), TOT = 39.0, a = 0.07 * TOT, b = 0.09 * TOT;
  const P = {l: 200, r: 1720, y: 520, h: 150}, xp = (v: number) => P.l + (v / TOT) * (P.r - P.l);
  const g = snap((s - at - 0.15) / 0.8), t7 = cue('L111', 'seven'), t9 = cue('L111', 'nine'), tCo = cue('L111', 'carbon');
  const s7 = snap((s - t7) / 0.4), s9 = snap((s - t9) / 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      <defs><pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="rgba(196,64,47,0.25)" /><line x1="0" y1="0" x2="0" y2="10" stroke="#F0A090" strokeWidth="3" /></pattern></defs>
      <rect x={P.l} y={P.y} width={(P.r - P.l) * g} height={P.h} fill="#5a1d15" />
      <rect x={P.l} y={P.y} width={(xp(a) - P.l) * s7} height={P.h} fill={HEAT} />
      <rect x={xp(a)} y={P.y} width={(xp(b) - xp(a)) * s9} height={P.h} fill="url(#hatch)" />
      {[0, 10, 20, 30].map((v) => <g key={v} opacity={g}><line x1={xp(v)} x2={xp(v)} y1={P.y + P.h} y2={P.y + P.h + 12} stroke={MIST} /><T x={xp(v)} y={P.y + P.h + 42} t={`${v} Gt`} size={20} c={MIST} anchor="middle" mono /></g>)}
      <g opacity={fade(s, at + 0.6, at + 1.0)}><T x={P.r} y={P.y - 26} t="world CO₂ from fossil fuels and industry, 2025 · 39 Gt" size={28} anchor="end" c={WHITE} /></g>
      <g opacity={fade(s, t7, t7 + 0.4)}><line x1={xp(a / 2)} x2={xp(a / 2)} y1={P.y} y2={P.y - 120} stroke={WHITE} strokeWidth={1} />
        <T x={xp(a / 2) - 8} y={P.y - 134} t="steel" size={44} /></g>
      <g opacity={fade(s, t9, t9 + 0.4)}><T x={xp(b) + 16} y={P.y + P.h / 2 + 4} t="7 to 9 %" size={44} />
        <T x={xp(b) + 16} y={P.y + P.h / 2 + 40} t="≈ 2.7 to 3.5 Gt a year" size={22} c={MIST} mono /></g>
      <g opacity={fade(s, tCo, tCo + 0.5)}><T x={xp(a / 2) - 8} y={P.y + P.h + 120} t="the range is shaded: estimates differ by how much of the supply chain they count" size={21} c={MIST} mono /></g>
    </Svg>
    <Head t="Steel's share of the world's CO₂" sub="measured · one bar, linear" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="World total: Global Carbon Project 2025, via Our World in Data · steel 7-9 %: worldsteel, 'Climate change and the production of iron and steel'; IEA Iron and Steel Technology Roadmap" />
  </AbsoluteFill>;
};

// ======================= P5-017 · heavy industry on new, cleaner processes (simulation, quarterly), to the start of 2040 =======================
// ../data/wg4.json ind_share medoid = wargame v5 Pact run 4316 (row k = year 2027 + k/4, as the v4 table it replaces). On screen: what is said.
const IND = wg4.ind_share.medoid as number[];
export const Industry: React.FC<{at: number; series?: number[]}> = ({at, series}) => {
  const S = series ?? IND, s = useT(at);
  const v = (x: number) => { const i = (x - 2027) * 4, k = Math.max(0, Math.min(S.length - 2, Math.floor(i))); return lerp(S[k], S[k + 1], Math.max(0, Math.min(1, i - k))); };
  const tThird = cue('L111', 'third'), t40 = cue('L111', 'forty', 1);
  const end = lerp(2027, 2040, smooth(u01(s, at + 0.8, tThird)));
  const P = {l: 260, r: 1480, t: 240, b: 860};
  const Y1 = zoom(s, [[0, 0, 12], [at + 6.5, at + 9.0, 40]]);
  const xp = (x: number) => P.l + ((x - 2026) / (2041 - 2026)) * (P.r - P.l), yp = (y: number) => P.b - (Math.min(y, Y1 * 1.05) / Y1) * (P.b - P.t);
  let d = ''; for (let x = 2027; x <= end + 1e-6; x += 0.05) d += `${d ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v(x)).toFixed(1)}`;
  const third = fade(s, cue('L111', 'more', 1), cue('L111', 'more', 1) + 0.5), payoff = fade(s, tThird, tThird + 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      <defs><clipPath id="inc"><rect x={P.l} y={P.t - 60} width={P.r - P.l + 10} height={P.b - P.t + 60} /></clipPath></defs>
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={LINE} strokeWidth={1.5} />
      {ticks(Y1, 4).out.map((y) => <g key={y}><line x1={P.l} x2={P.r} y1={yp(y)} y2={yp(y)} stroke={grid} /><T x={P.l - 18} y={yp(y) + 7} t={`${y} %`} size={20} c={MIST} anchor="end" mono /></g>)}
      {[2027, 2030, 2035, 2040].map((y) => <T key={y} x={xp(y)} y={P.b + 40} t={String(y)} size={20} c={MIST} anchor="middle" mono />)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeWidth={1} strokeDasharray="3 6" opacity={0.6} />
      <T x={xp(TODAY) + 10} y={P.t - 16} t="Dec 2026 · today" size={19} mono o={0.8} />
      <g opacity={third}><line x1={P.l} x2={P.r} y1={yp(100 / 3)} y2={yp(100 / 3)} stroke={STEEL} strokeWidth={1.5} strokeDasharray="2 6" />
        <T x={P.l + 12} y={yp(100 / 3) - 12} t="one third" size={22} c={STEEL} mono /></g>
      <g clipPath="url(#inc)"><path d={d} fill="none" stroke={INKS[5]} strokeWidth={4} strokeDasharray="14 9" /></g>
      <circle cx={xp(2027)} cy={yp(S[0])} r={6} fill={INKS[5]} />
      <g opacity={fade(s, at + 0.5, at + 1.0) * (1 - fade(s, at + 6.5, at + 7.0))}><T x={xp(2027) + 14} y={yp(S[0]) - 18} t="3 % · 2027" size={26} /></g>
      <g opacity={payoff}><circle cx={xp(2040)} cy={yp(v(2040))} r={8} fill={INKS[5]} /><T x={xp(2040) + 18} y={yp(v(2040)) + 10} t="more than a third" size={40} />
        <T x={xp(2040) + 18} y={yp(v(2040)) + 44} t="start of 2040" size={21} c={MIST} mono /></g>
      <g opacity={fade(s, t40 + 1.2, t40 + 1.8)}><T x={xp(2031)} y={yp(24)} t="share of the world's heavy industry" size={26} c={WHITE} /><T x={xp(2031)} y={yp(24) + 34} t="running on new, cleaner processes" size={26} c={WHITE} /></g>
    </Svg>
    <Head t="Heavy industry on new processes" sub="share of world output · simulation dashed from today · linear axis, zooming out" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t={`Simulation (Pact) · typical run that went well, quarterly · not a forecast · ${IND[52].toFixed(1)} % at the start of 2040 (${IND[55].toFixed(1)} % by its end)`} />
  </AbsoluteFill>;
};

// ======================= P5-020 · desalination cost, US$ per cubic metre (bars land on their words) =======================
export const Desal: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const t40 = cue('L113', 'forty'), t1 = cue('L113', 'dollar'), t20 = cue('L113', 'twenty', 1), tAff = cue('L113', 'afford');
  const P = {l: 520, r: 1640, y0: 330, gap: 175, h: 96}, X1 = 1.25, xp = (v: number) => P.l + (v / X1) * (P.r - P.l);
  const rows: {t: number; v: number; lab: string; sub: string; sim?: boolean; more?: boolean}[] = [
    {t: t40, v: 0.365, lab: 'best plants today', sub: 'under 40 ¢ · Hassyan, Dubai: 36.5 ¢'},
    {t: t1, v: 1.05, lab: 'many others today', sub: 'more than $1', more: true},
    {t: t20, v: 0.20, lab: 'mid-2030s, this version', sub: 'about 20 ¢', sim: true},
  ];
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      <defs><linearGradient id="more" x1="0" x2="1"><stop offset="0.8" stopColor={STEEL_D} /><stop offset="1" stopColor={STEEL_D} stopOpacity={0} /></linearGradient></defs>
      <line x1={P.l} x2={P.l} y1={P.y0 - 40} y2={P.y0 + 3 * P.gap - 40} stroke={LINE} strokeWidth={1.5} />
      {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v} opacity={fade(s, at + 0.2, at + 0.7)}><line x1={xp(v)} x2={xp(v)} y1={P.y0 - 40} y2={P.y0 + 3 * P.gap - 40} stroke={grid} />
        <T x={xp(v)} y={P.y0 + 3 * P.gap - 6} t={v === 0 ? '$0' : v === 1 ? '$1.00' : `${Math.round(v * 100)} ¢`} size={20} c={MIST} anchor="middle" mono /></g>)}
      {rows.map((r, k) => { const g = snap((s - r.t) / 0.5), y = P.y0 + k * P.gap - 20; if (s < r.t - 0.2) return null;
        return <g key={k}>
          <T x={P.l - 24} y={y + P.h / 2 + 2} t={r.lab} size={28} anchor="end" o={fade(s, r.t - 0.2, r.t + 0.2)} />
          {r.sim ? <rect x={P.l} y={y} width={(xp(r.v) - P.l) * g} height={P.h} fill="rgba(175,183,194,0.12)" stroke={STEEL} strokeWidth={2} strokeDasharray="9 6" />
            : <rect x={P.l} y={y} width={(xp(r.v) - P.l) * g} height={P.h} fill={r.more ? 'url(#more)' : STEEL_D} />}
          <T x={xp(r.v) + (r.more ? 10 : 18)} y={y + P.h / 2 + 12} t={r.sub} size={30} o={fade(s, r.t + 0.3, r.t + 0.7)} />
        </g>; })}
      <g opacity={fade(s, tAff - 0.6, tAff)}><T x={xp(0.2) + 18} y={P.y0 + 2 * P.gap - 20 + P.h + 34} t="affordable for any coastal city" size={22} c={MIST} mono /></g>
    </Svg>
    <Head t="Turning seawater into fresh water" sub="cost, US$ per cubic metre · measured solid · this film's scenario dashed" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Hassyan IWP, Dubai (DEWA, 2023 award): $0.365/m³ · many older and smaller plants: over $1/m³ (World Bank, 'The Role of Desalination in an Increasingly Water-Scarce World', 2019) · mid-2030s: scenario" />
  </AbsoluteFill>;
};

// ======================= P5-023 · one in every four tonnes recycled (four tonne blocks; one turns machine-cool) =======================
export const Tonnes: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tOne = cue('L115', 'one', 1), tFour = cue('L115', 'four'), tRec = cue('L115', 'recycled');
  const B = 250, gap = 60, x0 = (W - 4 * B - 3 * gap) / 2, y0 = 360;
  const drop = (k: number) => snap((s - (tOne + k * 0.22)) / 0.45);
  const rec = smooth(u01(s, tRec, tRec + 0.6));
  const canvas = useCanvas((ctx) => {                                     // the recycled tonne fills with machine-made flakes (alive)
    if (rec <= 0) return;
    const r = rng(41), x = x0 + 3 * (B + gap), y = y0;
    for (let i = 0; i < 260; i++) { const px = x + 10 + r() * (B - 20), py = y + 10 + r() * (B - 20), ph = r() * 6.28, c = INKS[1 + Math.floor(r() * 6)];
      if (r() > rec) continue; ctx.globalAlpha = 0.9; ctx.fillStyle = c; ctx.fillRect(px + Math.sin(s * 1.3 + ph) * 2.5, py + Math.cos(s * 1.1 + ph) * 2.5, 4, 4); }
  }, [s, rec], false);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {[0, 1, 2, 3].map((k) => { const d = drop(k), x = x0 + k * (B + gap), y = y0 - (1 - d) * 80;
        return <g key={k} opacity={d}>
          <rect x={x} y={y} width={B} height={B} fill={k === 3 ? `rgba(63,167,201,${0.18 * rec})` : 'rgba(122,132,152,0.35)'} stroke={k === 3 && rec > 0.5 ? COOL : STEEL} strokeWidth={2} />
          <T x={x + B / 2} y={y + B + 44} t="1 tonne" size={22} c={MIST} anchor="middle" mono />
        </g>; })}
      <g opacity={fade(s, tFour, tFour + 0.4)}><T x={x0} y={y0 - 70} t="every four tonnes of critical minerals the world uses" size={30} c={WHITE} /></g>
      <g opacity={fade(s, tRec + 0.3, tRec + 0.8)}><T x={x0 + 3 * (B + gap) + B / 2} y={y0 + B + 100} t="one recycled" size={40} c={COOL_TXT} anchor="middle" /></g>
      <g opacity={fade(s, tFour + 0.4, tFour + 0.8)}><T x={x0 + (3 * B + 2 * gap) / 2} y={y0 + B + 100} t="three newly mined" size={30} c={STEEL} anchor="middle" /></g>
    </Svg>
    <Head t="Critical minerals, late 2030s" sub="in this version · 1 block = 1 tonne used" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="This film's scenario (late 2030s), not a measured share · lithium, nickel, cobalt, copper, rare earths · compare IEA Global Critical Minerals Outlook 2024, recycling cases" />
  </AbsoluteFill>;
};
const COOL_TXT = '#8FE3FF';

// ======================= P5-025 · tens of billions of animals (1 dot = 1 billion, drifting) =======================
export const Animals: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tTens = cue('L117', 'tens'), tSight = cue('L117', 'sight');
  const N = 80, cols = 16, pitch = 64, x0 = (W - (cols - 1) * pitch) / 2, y0 = 330;
  const canvas = useCanvas((ctx) => {
    const r = rng(77);
    for (let i = 0; i < N; i++) {
      const c = i % cols, rr = Math.floor(i / cols), ph = r() * 6.28, sp = 0.4 + r() * 0.5;
      const on = snap((s - (tTens + i * 0.018)) / 0.3); if (on <= 0) continue;
      const dim = 1 - 0.55 * smooth(u01(s, tSight - 0.2, tSight + 1.6) * 1.4 - (c / cols) * 0.4);
      const x = x0 + c * pitch + Math.sin(s * sp + ph) * 6, y = y0 + rr * pitch + Math.cos(s * sp * 0.8 + ph) * 6;
      ctx.globalAlpha = on * dim; ctx.fillStyle = '#E8DCCB'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 6.283); ctx.fill();
    }
  }, [s]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={fade(s, tTens + 1.0, tTens + 1.5)}><T x={x0 - 13} y={y0 + 5 * pitch + 30} t="≈ 80 billion land animals slaughtered for meat a year" size={34} />
        <T x={x0 - 13} y={y0 + 5 * pitch + 66} t="1 dot = 1 billion animals · most of them chickens, most raised in factory farms" size={21} c={MIST} mono /></g>
    </Svg>
    <Head t="Farmed land animals" sub="measured, 2022" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="FAO, FAOSTAT livestock primary, 2022 (≈ 76 billion chickens) · factory-farm share: Sentience Institute, global estimates" />
  </AbsoluteFill>;
};

// ======================= P5-029 · the two gravity wells, to scale (energy to escape, per kilogram) =======================
export const Wells: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tFrac = cue('L119', 'fraction'), tEarth = cue('L119', 'Earth');
  const E = 62.6, M = 2.8, D = 620, top = 300;                      // well depth in px per MJ/kg: Earth 620 px, Moon 28 px
  const k = D / E, dE = snap((s - at - 0.3) / 1.2) * D, dM = snap((s - tFrac) / 0.8) * M * k;
  const well = (cx: number, depth: number, R: number) => {          // a 1/r potential profile, cut at the planet's radius
    let d = ''; for (let i = -1; i <= 1.0001; i += 0.01) { const x = cx + i * 520, r = Math.max(R, Math.abs(i * 520)); const y = top + depth * (R / r);
      d += `${d ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; } return d; };
  const cE = 600, cM = 1400;
  const canvas = useCanvas((ctx) => {                                // a few loads climbing out of each well, all the time
    const r = rng(9);
    for (let i = 0; i < 14; i++) { const ph = r(), side = r() < 0.5 ? -1 : 1, which = i < 7 ? 0 : 1, cx = which ? cM : cE, depth = which ? dM : dE, R = which ? 26 : 110;
      const u = (ph + s * 0.08) % 1, rr = R + u * 400, y = top + depth * (R / rr), x = cx + side * rr;
      ctx.globalAlpha = 0.85 * (1 - u); ctx.fillStyle = STEEL; ctx.fillRect(x - 3, y - 3, 6, 6); }
  }, [s, dE, dM], false);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <line x1={80} x2={W - 80} y1={top} y2={top} stroke={LINE} strokeWidth={1} strokeDasharray="3 6" />
      <T x={W - 80} y={top - 14} t="free space" size={20} c={MIST} anchor="end" mono />
      <path d={well(cE, dE, 110)} fill="none" stroke={WHITE} strokeWidth={2} />
      <path d={well(cM, dM, 26)} fill="none" stroke={WHITE} strokeWidth={2} opacity={fade(s, tFrac - 0.3, tFrac)} />
      <g opacity={fade(s, at + 1.0, at + 1.5)}><T x={cE} y={top + dE + 60} t="Earth · 62.6 MJ per kg" size={32} anchor="middle" /></g>
      <g opacity={fade(s, tFrac + 0.4, tFrac + 0.8)}><T x={cM} y={top + 90} t="Moon · 2.8 MJ per kg" size={32} anchor="middle" />
        <T x={cM} y={top + 128} t="about 1/22 of Earth's" size={22} c={MIST} anchor="middle" mono /></g>
      <g opacity={fade(s, tEarth, tEarth + 0.5)}><T x={cM} y={top + 400} t="the Moon's well is about 4.5 % as deep" size={22} c={MIST} anchor="middle" mono /></g>
    </Svg>
    <Head t="Lifting a tonne off the surface" sub="energy to escape each body's gravity, per kilogram · depths to scale" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Escape energy = v²/2: Earth 11.19 km/s → 62.6 MJ/kg; Moon 2.38 km/s → 2.8 MJ/kg (NASA planetary fact sheets) · reaching orbit takes less from either, in about the same ratio" />
  </AbsoluteFill>;
};
