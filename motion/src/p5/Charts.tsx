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

// ======================= P5-014 · steel's share of the world's CO2 (one measured bar, the 7-9 % range shaded) =======================
// Global Carbon Project via OWID (data/co2_emissions_world_gcp.csv): fossil + industry CO2, 2025 = 39.0 Gt. Steel 7-9 % (worldsteel; IEA).
export const Steel: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), TOT = 39.0, a = 0.07 * TOT, b = 0.09 * TOT;
  const P = {l: 200, r: 1720, y: 520, h: 150}, xp = (v: number) => P.l + (v / TOT) * (P.r - P.l);
  const g = snap((s - at - 0.15) / 0.8), t7 = cue('L111', 'seven'), t9 = cue('L111', 'nine'), tCo = cue('L111', 'carbon');
  const s7 = snap((s - t7) / 0.4), s9 = snap((s - t9) / 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
            <rect x={P.l} y={P.y} width={(P.r - P.l) * g} height={P.h} fill="#5a1d15" />
      <rect x={P.l} y={P.y} width={(xp(a) - P.l) * s7} height={P.h} fill={HEAT} />
      <rect x={xp(a)} y={P.y} width={(xp(b) - xp(a)) * s9} height={P.h} fill="#E58A73" />
      {[0, 10, 20, 30].map((v) => <g key={v} opacity={g}><line x1={xp(v)} x2={xp(v)} y1={P.y + P.h} y2={P.y + P.h + 12} stroke={MIST} /><T x={xp(v)} y={P.y + P.h + 42} t={`${v} Gt`} size={20} c={MIST} anchor="middle" mono /></g>)}
      <g opacity={fade(s, at + 0.6, at + 1.0)}><T x={P.r} y={P.y - 26} t="world CO₂ from fossil fuels and industry, 2025 · 39 Gt" size={28} anchor="end" c={WHITE} /></g>
      <g opacity={fade(s, t7, t7 + 0.4)}><line x1={xp(a / 2)} x2={xp(a / 2)} y1={P.y} y2={P.y - 120} stroke={WHITE} strokeWidth={1} />
        <T x={xp(a / 2) - 8} y={P.y - 134} t="steel" size={44} /></g>
      <g opacity={fade(s, t9, t9 + 0.4)}><T x={xp(b) + 16} y={P.y + P.h / 2 + 4} t="7 to 9 %" size={44} />
        <T x={xp(b) + 16} y={P.y + P.h / 2 + 40} t="≈ 2.7 to 3.5 Gt a year" size={22} c={MIST} mono /></g>
      <g opacity={fade(s, tCo, tCo + 0.5)}><T x={xp(a / 2) - 8} y={P.y + P.h + 120} t="the lighter part is the range: estimates differ by how much of the supply chain they count" size={21} c={MIST} mono /></g>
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
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeWidth={1} opacity={0.45} />
      <T x={xp(TODAY) + 10} y={P.t - 16} t="Dec 2026 · today" size={19} mono o={0.8} />
      <g opacity={third}><line x1={P.l} x2={P.r} y1={yp(100 / 3)} y2={yp(100 / 3)} stroke={STEEL} strokeWidth={1} strokeOpacity={0.7} />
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
          {r.sim ? <rect x={P.l} y={y} width={(xp(r.v) - P.l) * g} height={P.h} fill={STEEL} />
            : <rect x={P.l} y={y} width={(xp(r.v) - P.l) * g} height={P.h} fill={r.more ? 'url(#more)' : STEEL_D} />}
          <T x={xp(r.v) + (r.more ? 10 : 18)} y={y + P.h / 2 + 12} t={r.sub} size={30} o={fade(s, r.t + 0.3, r.t + 0.7)} />
        </g>; })}
      <g opacity={fade(s, tAff - 0.6, tAff)}><T x={xp(0.2) + 18} y={P.y0 + 2 * P.gap - 20 + P.h + 34} t="affordable for any coastal city" size={22} c={MIST} mono /></g>
    </Svg>
    <Head t="Turning seawater into fresh water" sub="cost, US$ per cubic metre · measured dark · this film's scenario light" o={fade(s, at + 0.1, at + 0.6)} />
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
      <line x1={80} x2={W - 80} y1={top} y2={top} stroke={LINE} strokeWidth={1} />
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
