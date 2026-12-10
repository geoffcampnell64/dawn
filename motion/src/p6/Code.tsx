// P6 code shots:
//  Termination  P6-016 (L129, 126.18 -> 151.63): ONE illustrative panel, kept apart from the measured charts. x = years after the
//               releases start (no dates). Releases hold the line flat while the warming they hide grows underneath; every release
//               is a tick, checked ("monitored"); on "end suddenly" the ticks stop and the line jumps back within a few years. Dashed.
//  PactCooling  P6-017 (L129, 151.63 -> 157.83): the Pact returns (same two-half frame as Part Two); planetary cooling takes its place
//               in the international half: a shared control every country is linked to, none alone.
//  Ruler2290    P6-025 (L133, 220.49 -> 228.09): the Gap Ruler zooms out (linear) to 2300; 2140 and 2290 land on their words.
//  Grind        P6-022 (L131, 189.9 -> 197.62): look B. A 1 m basalt cube in rain; it splits x8, x64, ... and the exposed
//               surface is counted (6 n m² for n cuts a side) up to flour (20 µm grains: 300,000 m²).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {buildMind, drawMind, INKS} from '../abstract/Neural';
import {Caption, EMB, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const T: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'middle' | 'end'; o?: number}> = ({x, y, t, size = 20, c = MIST, anchor = 'start', o = 1}) =>
  <text x={x} y={y} fill={c} opacity={o} fontSize={size} textAnchor={anchor} fontFamily={F_MACHINE}>{t}</text>;

// ======================= TERMINATION (illustrative) =======================
const TS = 16;                                                                 // the releases stop (years after start)
const T0 = 1.5;
const hidden = (t: number) => (t < 0 ? T0 + 0.035 * t : T0 + 0.9 * (1 - Math.exp(-t / 10)));
const actual = (t: number) => (t <= 0 ? hidden(t) : t <= TS ? T0 : hidden(t) - (hidden(t) - T0) * Math.exp(-(t - TS) / 1.2));
export const Termination: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({full: cue('L129', 'full'), stop: cue('L129', 'stop'), em: cue('L129', 'emissions'), map: cue('L129', 'map'), ozone: cue('L129', 'ozone'), every: cue('L129', 'every'),
    mon: cue('L129', 'monitored', 1, true), danger: cue('L129', 'danger'), fall: cue('L129', 'fall'), two: cue('L129', 'two.', 1, true), end: cue('L129', 'end'), sudden: cue('L129', 'suddenly', 1, true),
    warming: cue('L129', 'warming', 1), back: cue('L129', 'back', 2), years: cue('L129', 'years.', 1, true)}), []);
  const P = {l: 230, r: W - 300, t: 240, b: 670};
  const X0 = -8, X1 = 30, Y0 = 1.0, Y1 = 2.6;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - Y0) / (Y1 - Y0)) * (P.b - P.t);
  // the head of time: before -> the releases (one year a second) -> stop -> the rebound landing on "years"
  const head = s < C.full ? lerp(X0, 0, smooth(u01(s, at + 0.2, C.full))) : s < C.sudden ? lerp(0, TS, u01(s, C.full + 0.3, C.end)) : lerp(TS, 22, smooth(u01(s, C.sudden, C.years)));
  const line = (f: (t: number) => number, a: number, b: number) => { let d = ''; for (let t = a; t <= b + 1e-6; t += 0.1) d += `${d ? 'L' : 'M'}${xp(t).toFixed(1)},${yp(f(t)).toFixed(1)}`; return d; };
  const hidO = fade(s, C.em - 0.2, C.em + 0.6);
  const rel = Array.from({length: TS * 2}, (_, i) => i / 2 + 0.25).filter((t) => t <= Math.min(head, TS));
  const chk = fade(s, C.every, C.mon);
  const veil = (t: number) => (t <= 0 ? 0 : t <= TS ? 1 : Math.exp(-(t - TS) / 1.0));
  const SY = 850;                                                               // the release strip
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke="#FFFFFF" strokeOpacity={0.35} />
      <line x1={P.l} x2={P.l} y1={P.t} y2={P.b} stroke="#FFFFFF" strokeOpacity={0.35} />
      {[0, 5, 10, 15, 20, 25, 30].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 10} stroke={MIST} /><T x={xp(x)} y={P.b + 38} t={String(x)} anchor="middle" /></g>)}
      <T x={xp(15)} y={P.b + 70} t="years after the releases start" anchor="middle" />
      <line x1={xp(0)} x2={xp(0)} y1={P.t - 20} y2={SY + 30} stroke={WHITE} strokeOpacity={0.4} strokeDasharray="3 5" opacity={fade(s, C.full - 0.3, C.full)} />
      {/* what the cooling hides: the gap between the two lines */}
      {head > 0 && <path d={(() => { const hE = Math.min(head, 30); let d = ''; for (let t = 0; t <= hE + 1e-6; t += 0.1) d += `${d ? 'L' : 'M'}${xp(t).toFixed(1)},${yp(hidden(t)).toFixed(1)}`;
        for (let t = hE; t >= -1e-6; t -= 0.1) d += `L${xp(t).toFixed(1)},${yp(actual(t)).toFixed(1)}`; return d + 'Z'; })()} fill={HEAT.hot} fillOpacity={0.12 * hidO} />}
      {head > 0 && <path d={line(hidden, 0, Math.min(head, 30))} fill="none" stroke={MIST} strokeWidth={2} strokeDasharray="8 8" opacity={hidO} />}
      <path d={line(actual, X0, head)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />
      {/* the veil of particles: kept up by the releases, gone within a year or two of stopping */}
      {head > 0 && <path d={(() => { let d = `M${xp(0)},${SY - 40}`; for (let t = 0; t <= Math.min(head, 30); t += 0.1) d += `L${xp(t).toFixed(1)},${(SY - 40 - 34 * veil(t)).toFixed(1)}`; return d + `L${xp(Math.min(head, 30))},${SY - 40}Z`; })()}
        fill={STEEL} fillOpacity={0.28} opacity={fade(s, C.fall - 0.3, C.fall + 0.3) * 0.8 + 0.2} />}
      {/* releases: one tick every half year, each checked once "every release is monitored" */}
      {rel.map((t, i) => <g key={i}>
        <rect x={xp(t) - 2} y={SY - 14} width={4} height={28} fill={STEEL} opacity={0.5 + 0.5 * snap(u01(s, C.full + 0.3 + t / (TS / (C.end - C.full - 0.3)), C.full + 0.45 + t / (TS / (C.end - C.full - 0.3))))} />
        <path d={`M${xp(t) - 5},${SY + 24} l4,5 l7,-10`} fill="none" stroke={WHITE} strokeWidth={1.4} opacity={chk * (hash(i, 3) < 1 ? 1 : 0) * smooth(u01(s, C.every + i * 0.02, C.every + 0.3 + i * 0.02))} />
      </g>)}
      {head > TS + 0.05 && <g><line x1={xp(TS) + 8} x2={xp(TS) + 8} y1={SY - 22} y2={SY + 22} stroke={WHITE} strokeWidth={2} />
        <line x1={xp(TS) + 14} x2={xp(TS) + 14} y1={SY - 22} y2={SY + 22} stroke={WHITE} strokeWidth={2} /></g>}
    </svg>
    <Head t="If the cooling stops" sub="illustrative · not a projection" o={fade(s, at, at + 0.5)} />
    <Lab x={P.l - 16} y={P.t - 6} t="warmer" size={20} mono c={MIST} right o={fade(s, at, at + 0.5)} />
    <Lab x={xp(0) + 12} y={yp(T0) + 14} t="held flat" size={28} o={fade(s, C.stop, C.stop + 0.5) * (1 - fade(s, C.sudden, C.sudden + 0.5))} />
    <Lab x={xp(9)} y={yp(hidden(9)) - 50} t="the warming it hides" size={24} c={MIST} o={hidO} />
    <Lab x={P.l + 10} y={SY - 70} t="releases" size={20} mono c={STEEL} o={fade(s, C.full, C.full + 0.5)} />
    <Lab x={P.l + 10} y={SY + 34} t="every release monitored" size={20} mono c={WHITE} o={chk} />
    <Lab x={P.l + 10} y={SY + 64} t="side effects modelled: rainfall · ozone layer" size={20} mono c={MIST} o={fade(s, C.map, C.ozone + 0.4)} />
    <Lab x={xp(TS) + 30} y={SY - 96} t="particles fall out in a year or two" size={20} mono c={STEEL} o={fade(s, C.fall, C.two)} />
    <Lab x={xp(TS) + 30} y={SY - 18} t="releases end" size={24} o={fade(s, C.end, C.sudden)} />
    <Lab x={xp(22) + 20} y={yp(actual(22)) - 30} t="back within a few years" size={30} o={fade(s, C.years - 0.6, C.years)} />
    <Caption t="Illustrative shape after Trisos et al. 2018 (Nature Ecology & Evolution) and Parker & Irvine 2018 (Earth's Future) · not a simulation result" o={fade(s, at, at + 0.5)} />
  </AbsoluteFill>;
};

// ======================= THE PACT, with cooling =======================
const L0 = 110, MID = 960, R0 = 1810, T0P = 250, B0 = 930;
const INTL = ['chips that prove where they are', 'data centres open to inspection', 'outside testing before a successor', 'access in exchange for verification', 'a fixed share of computing for climate'];
const DOM = ['a national AI dividend fund', 'payments that step up automatically', 'a job for anyone who wants one', 'laws passed before 2030'];
export const PactCooling: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({pact: cue('L129', 'Pact'), single: cue('L129', 'single'), temp: cue('L129', 'temperature', 2), sw: cue('L129', 'switch'), off: cue('L129', 'off', 1, true)}), []);
  const mind = useMemo(() => buildMind(4100 + 9 * 977, 1400, 2800, 60, true), []);
  const ring = useMemo(() => { const r = rng(606); return Array.from({length: 16}, (_, i) => ({a: (i / 16) * Math.PI * 2 + (r() - 0.5) * 0.15, rr: 1 + (r() - 0.5) * 0.12})); }, []);
  const coolK = snap(u01(t, C.pact - 0.2, C.pact + 0.5));
  const CX = 735, CY = 560, CR = 150;
  const canvas = useCanvas((ctx) => {
    const ep = Math.floor(t / 0.7), te = t - ep * 0.7;
    // frame and split (as left at the end of Part Two)
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.8; ctx.strokeRect(L0, T0P, R0 - L0, B0 - T0P);
    ctx.beginPath(); ctx.moveTo(MID, T0P); ctx.lineTo(MID, B0); ctx.stroke(); ctx.globalAlpha = 1;
    // people (domestic half), dimmed: this Part is about the other half
    for (let r = 0; r < 7; r++) for (let c = 0; c < 17; c++) { const i = r * 17 + c, x = MID + 90 + c * 44 + (r % 2) * 14, y = T0P + 200 + r * 44;
      ctx.globalAlpha = 0.35 * (hash(i, ep) < 0.08 ? 0.6 : 1); ctx.fillStyle = hash(i, 3) < 0.5 ? EMB.hot : EMB.ember; ctx.fillRect(x - 5, y - 5, 10, 10); }
    ctx.globalAlpha = 0.75;
    drawMind(ctx, mind, t - at + 14, 330, 560, 190);
    ctx.globalAlpha = 1;
    // planetary cooling: one shared control (heat disc), every member country (steel) linked to it; links re-form each epoch
    if (coolK > 0) {
      const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, 46); g.addColorStop(0, HEAT.crest); g.addColorStop(0.5, HEAT.hot); g.addColorStop(1, HEAT.deep);
      ctx.globalAlpha = coolK; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, 46 * coolK, 0, Math.PI * 2); ctx.fill();
      ring.forEach((p, i) => {
        const x = CX + Math.cos(p.a) * CR * p.rr * (0.6 + 0.4 * coolK) + Math.sin(t * 0.8 + i) * 2, y = CY + Math.sin(p.a) * CR * p.rr * (0.6 + 0.4 * coolK) + Math.cos(t * 0.7 + i) * 2;
        const on = hash(i, ep) < 0.85, was = hash(i, ep - 1) < 0.85, f = on && was ? 1 : on ? snap(te / 0.25) : was ? 1 - snap(te / 0.12) : 0;
        ctx.globalAlpha = coolK * 0.6; ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (CX - x) * f * 0.72, y + (CY - y) * f * 0.72); ctx.stroke();
        ctx.globalAlpha = coolK; ctx.fillStyle = STEEL; ctx.fillRect(x - 6, y - 6, 12, 12);
      });
      // a relay: a check hops round the ring every epoch (joint monitoring, alive)
      const i0 = Math.floor(hash(5, ep) * 16), hops = Math.min(4, Math.floor(te / 0.08));
      ctx.globalAlpha = coolK; ctx.strokeStyle = INKS[0]; ctx.lineWidth = 3; ctx.beginPath();
      for (let h = 0; h <= hops; h++) { const p = ring[(i0 + h) % 16], x = CX + Math.cos(p.a) * CR * p.rr, y = CY + Math.sin(p.a) * CR * p.rr; if (h) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }, [t]);
  const item = (s: string, i: number, x: number, y: number, op: number, c = MIST) => <div key={s} style={{position: 'absolute', left: x, top: y + i * 32, fontFamily: F_MACHINE, fontSize: 20, color: c, opacity: op}}>✓ {s}</div>;
  const head = (x: number, s: string, sub: string, o: number) => <div style={{position: 'absolute', left: x, top: T0P + 26, opacity: o}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE}}>{s}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginTop: 4}}>{sub}</div>
  </div>;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE}}>The Pact</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>this film's proposal</div>
    </div>
    {head(L0 + 34, 'international half', 'keeps the takeoff under control', 1)}
    {head(MID + 40, 'domestic half', 'shares what the takeoff produces', 0.4)}
    {INTL.map((s, i) => item(s, i, L0 + 34, B0 - 226, 0.55))}
    {item('planetary cooling, run jointly', 5, L0 + 34, B0 - 226, coolK, WHITE)}
    {DOM.map((s, i) => item(s, i, MID + 40, B0 - 166, 0.35))}
    <Lab x={CX} y={CY + CR + 30} t="planetary cooling" size={26} center o={coolK} />
    <Lab x={CX} y={CY - CR - 100} t="no single country sets it" size={24} center o={fade(t, C.single, C.temp)} />
    <Lab x={CX} y={CY - CR - 68} t="or can switch it off" size={24} center o={fade(t, C.sw, C.off)} />
    <Caption t="The Pact: this film's proposal (illustrative). Ink = the machines' work; ember = people; steel = member countries; heat = the planet." />
  </AbsoluteFill>;
};

// ======================= GAP RULER TO 2290 =======================
export const Ruler2290: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({grind: cue('L133', 'grinding'), tens: cue('L133', 'tens'), year: cue('L133', 'year', 1, true), hund: cue('L133', 'hundred', 3), two: cue('L133', 'two'), years: cue('L133', 'years.', 1)}), []);
  const z = smooth(u01(s, C.grind - 0.2, C.year - 0.2));
  const X0 = lerp(2024, 2000, z), X1 = lerp(2044, 2310, z);
  const l = 160, r = W - 160, y = 620;
  const xp = (x: number) => l + ((x - X0) / (X1 - X0)) * (r - l);
  const k100 = snap(u01(s, C.hund - 0.2, C.hund + 0.5)), k250 = snap(u01(s, C.two - 0.1, C.years + 0.1));
  const ticks = z < 0.5 ? Array.from({length: 21}, (_, i) => 2024 + i) : Array.from({length: 33}, (_, i) => 2000 + i * 10);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={l} x2={r} y1={y} y2={y} stroke={WHITE} strokeOpacity={0.6} strokeWidth={1.5} />
      {ticks.map((t) => <line key={t} x1={xp(t)} x2={xp(t)} y1={y - (t % 50 === 0 ? 16 : 7)} y2={y + (t % 50 === 0 ? 16 : 7)} stroke={WHITE} strokeOpacity={0.6} />)}
      {(z < 0.5 ? [2026, 2030, 2035, 2040] : [2000, 2050, 2100, 2150, 2200, 2250, 2300]).map((t) => <text key={t} x={xp(t)} y={y + 54} fill={MIST} fontSize={22} textAnchor="middle" fontFamily={F_MACHINE} opacity={z < 0.5 ? 1 - 2 * z : 2 * z - 1}>{t}</text>)}
      {/* this film's span: from today to the end of 2040 */}
      <rect x={xp(TODAY)} y={y - 5} width={xp(2041) - xp(TODAY)} height={10} fill={HEAT.red} />
      {/* the rock weathering to bring CO2 back to 350: 100 to 250 years after 2040 */}
      <rect x={xp(2041)} y={y - 120} width={(xp(2140) - xp(2041)) * k100} height={70} fill={HEAT.hot} fillOpacity={0.85} />
      <rect x={xp(2140)} y={y - 120} width={(xp(2290) - xp(2140)) * k250} height={70} fill="none" stroke={HEAT.hot} strokeWidth={2} strokeDasharray="10 8" />
      {k100 > 0.98 && <line x1={xp(2140)} x2={xp(2140)} y1={y - 140} y2={y} stroke={WHITE} strokeWidth={1.5} />}
      {k250 > 0.98 && <line x1={xp(2290)} x2={xp(2290)} y1={y - 140} y2={y} stroke={WHITE} strokeWidth={1.5} />}
    </svg>
    <Head t="Back to 350 parts per million" sub="linear axis" o={fade(s, at, at + 0.4)} />
    <Lab x={xp(TODAY)} y={y + 84} t="this film: today to 2040" size={22} mono c={MIST} o={z} />
    <Lab x={xp(2041) + 4} y={y - 190} t="tens of billions of tonnes of rock a year" size={30} o={fade(s, C.tens, C.year)} />
    <Lab x={xp(2140)} y={y - 40} t="2140 · 100 years" size={24} center o={k100} />
    <Lab x={xp(2290)} y={y - 40} t="2290 · 250 years" size={24} center o={fade(s, C.years, C.years + 0.4)} />
    <Caption t="Duration as narrated: the film's rough estimate for enhanced rock weathering at mining scale (not from the simulation) · linear axis" o={fade(s, at, at + 0.4)} />
  </AbsoluteFill>;
};

// ======================= GRIND: surface =======================
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');
export const Grind: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({surf: cue('L131', 'exposes'), rain: cue('L131', 'rain.', 2, true), grind: cue('L131', 'Grind'), flour: cue('L131', 'flour'), flourE: cue('L131', 'flour', 1, true)}), []);
  // cuts a side: 1 -> 2 -> 4 -> 8 -> 16 on "Grind the same rock as fine", then flour
  const steps = [C.grind, C.grind + 0.3, C.grind + 0.6, C.grind + 0.9];
  const lvl = steps.filter((x) => s >= x).length, n = 2 ** lvl;
  const ex = lvl === 0 ? 0 : snap(u01(s, steps[lvl - 1], steps[lvl - 1] + 0.22));
  const flour = smooth(u01(s, C.flour - 0.35, C.flourE));
  const area = flour > 0 ? lerp(6 * 16, 300000, Math.pow(flour, 3)) : 6 * n;
  const L = 330, push = 1 + 0.06 * u01(s, at, at + 8);
  const canvas = useCanvas((ctx) => {
    ctx.translate(W * 0.58, H * 0.56); ctx.scale(push, push);
    const c30 = Math.cos(Math.PI / 6), s30 = 0.5;
    const P = (x: number, y: number, z: number): [number, number] => [(x - z) * c30, (x + z) * s30 - y];
    // rain: thin streaks falling onto the top face (before the grind)
    const rainO = 1 - flour;
    const rr = rng(77);
    ctx.strokeStyle = '#9FB3C8'; ctx.lineWidth = 1;
    for (let i = 0; i < 140; i++) { const x0 = (rr() - 0.5) * 1300, sp = 900 + rr() * 300, ph = rr();
      const y = ((s * sp / 1000 + ph) % 1) * 1100 - 750; ctx.globalAlpha = 0.25 * rainO; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - 6, y + 34); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (flour < 0.6) {
      const m = n, d = L / m, g = lvl === 0 ? 0 : ex * d * Math.min(0.38, 1.6 / m);
      const span = m * d + (m - 1) * g, o = -span / 2;
      const cells: [number, number, number][] = [];
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) cells.push([i, j, k]);
      cells.sort((a, b) => (a[0] + a[2] - a[1]) - (b[0] + b[2] - b[1]));
      ctx.globalAlpha = 1 - flour / 0.6; ctx.lineWidth = m > 8 ? 0.4 : 1;
      const hl = fade(s, C.surf, C.surf + 0.6) * (1 - fade(s, C.grind, C.grind + 0.3));
      for (const [i, j, k] of cells) {
        const x = o + i * (d + g), y = o + j * (d + g), z = o + k * (d + g);
        const face = (pts: [number, number, number][], fill: string) => { ctx.beginPath(); pts.forEach(([a, b, c], q) => { const [px, py] = P(a, b, c); if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(200,210,220,0.35)'; ctx.stroke(); };
        face([[x, y + d, z], [x + d, y + d, z], [x + d, y + d, z + d], [x, y + d, z + d]], '#4E535A');     // top
        face([[x, y, z + d], [x + d, y, z + d], [x + d, y + d, z + d], [x, y + d, z + d]], '#2C2F34');     // front-left
        face([[x + d, y, z], [x + d, y, z + d], [x + d, y + d, z + d], [x + d, y + d, z]], '#3A3E44');     // front-right
      }
      if (hl > 0) {                                                             // the outer surface: all the rain can reach
        ctx.globalAlpha = hl; ctx.strokeStyle = '#3FA7C9'; ctx.lineWidth = 3;
        const h = L / 2, box: [number, number, number][][] = [[[-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h]], [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]], [[h, -h, -h], [h, -h, h], [h, h, h], [h, h, -h]]];
        for (const f of box) { ctx.beginPath(); f.forEach(([a, b, c], q) => { const [px, py] = P(a, b, c); if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.closePath(); ctx.stroke(); }
      }
    }
    if (flour > 0) {                                                            // flour: a cloud of grains, settling
      const r = rng(9); ctx.fillStyle = '#8E949C';
      for (let i = 0; i < 9000; i++) { const x = (r() - 0.5) * L * 1.5, y = (r() - 0.5) * L * 1.5, z = (r() - 0.5) * L * 1.5; const [px, py] = P(x, y - flour * 40 * r(), z);
        ctx.globalAlpha = flour * (0.4 + 0.6 * r()); const w = 1 + r() * 1.6; ctx.fillRect(px, py, w, w); }
    }
    ctx.globalAlpha = 1;
  }, [s]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Surface the rain can reach" sub="one cubic metre of basalt" o={fade(s, at, at + 0.4)} />
    <div style={{position: 'absolute', left: 110, top: 380}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST}}>{flour > 0.5 ? 'flour: grains about 0.02 mm across' : lvl === 0 ? 'one block' : `${fmt(n ** 3)} pieces`}</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '112%', fontSize: 120, color: WHITE, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{fmt(area)} m²</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: fade(s, C.flourE - 0.1, C.flourE + 0.3)}}>about 40 football pitches</div>
    </div>
    <Caption t="Exposed surface of a 1 m cube cut into n pieces a side: 6n m² (arithmetic) · flour taken as 20 µm grains · after Beerling et al. 2020 (Nature)" o={fade(s, at, at + 0.4)} />
  </AbsoluteFill>;
};
