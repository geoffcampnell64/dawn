// P6 code shots:
//  Termination  P6-016 (L129, 126.18 -> 151.63): v06 "Held": the managed outcome on real years over the Pinatubo veil photo (below).
//  PactCooling  P6-017 (L129, 151.63 -> 157.83): v06: the Pact charter from Part Two, a cooling clause written in (below).
//  Ruler2290    P6-025 (L133, 220.49 -> 228.09): the Gap Ruler zooms out (linear) to 2300; 2140 and 2290 land on their words.
//  Grind        P6-022 (L131, 189.9 -> 197.62): look B. A 1 m basalt cube in rain; it splits x8, x64, ... and the exposed
//               surface is counted (6 n m² for n cuts a side) up to flour (20 µm grains: 300,000 m²).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import climate from './data/climate.json';
import {Caption, EMB, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, W6, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const T: React.FC<{x: number; y: number; t: string; size?: number; c?: string; anchor?: 'start' | 'middle' | 'end'; o?: number}> = ({x, y, t, size = 20, c = MIST, anchor = 'start', o = 1}) =>
  <text x={x} y={y} fill={c} opacity={o} fontSize={size} textAnchor={anchor} fontFamily={F_MACHINE}>{t}</text>;

const upTo = (pts: [number, number][], head: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] <= head) out.push(pts[i]);
    else { if (i > 0) { const [xa, va] = pts[i - 1], [xb, vb] = pts[i]; out.push([head, va + (vb - va) * (head - xa) / (xb - xa)]); } break; }
  }
  return out;
};
// ======================= HELD (P6-016, v06 for Review 5 N69: the managed outcome, not the shock) =======================
// The real Pinatubo veil (NASA STS-047 photo of the stratospheric aerosol layers over the limb, public/p6/limb_veil.jpg) levelled so
// the layers run straight across the lower frame; the chart lives in the dark above them. Real years, this film's simulation
// (climate layer v2, data/climate_sim_v2.csv): measured HadCRUT5 to 2026 (solid), then two dashed paths: without the releases the
// warming carries on (faint), with them it is held flat from full scale (bright); the warming they hold back is the soft glow between.
// Below the limb, net CO2 emissions fall over the same years ("while emissions come down"). Each release is a point of light in
// the layer under its year; on "every release is monitored" a ring passes along them. v07 (L129 re-recorded): no termination beat;
// "removals grow" adds removal to the strip; "the particles fall out" renews the points; "scaled down step by step as carbon dioxide
// falls" draws the release level stepping down after the peak (an illustrative inset: the simulation ends in 2040).
const TS = climate.temp_sim as [number, number, number, number][];
const TM = (climate.temp as [number, number][]).filter(([y]) => y >= 2015).map(([y, v]) => [y + 0.5, v] as [number, number]);
const EMN = (climate.sim as number[][]).map((r) => [r[0] + 0.25, r[1] + (r[0] + 0.25 > 2025.6 ? 0.32 * (hash(Math.round(r[0] * 4), 61) - 0.5) * Math.min(1, (r[0] - 2025.25)) : 0)] as [number, number]);
// v06b: the dashed paths start exactly on the last measured point (2026, plotted mid-year) and carry a small natural wiggle
// (El Niño / La Niña, ±0.03 °C, the same in both paths) that grows in over the first year
const TLAST = TM[TM.length - 1];
const tsAt = (k: 1 | 2, x: number) => { const i = Math.max(1, TS.findIndex((r) => r[0] >= x)); const a = TS[i - 1], b = TS[i] ?? TS[TS.length - 1]; return a[k] + (b[k] - a[k]) * (x - a[0]) / ((b[0] - a[0]) || 1); };
const OFF_T = TLAST[1] - tsAt(2, TLAST[0]);
const offT = (x: number) => OFF_T * (1 - smooth(u01(x, TLAST[0], TLAST[0] + 4)));
const wigT = (x: number) => { const f = Math.min(1, Math.max(0, (x - TLAST[0]) / 1.0)); const v = (u: number, sc: number, sd: number) => { const i = Math.floor(u / sc), t = u / sc - i, k = t * t * (3 - 2 * t);
  return (hash(i, sd) * (1 - k) + hash(i + 1, sd) * k) * 2 - 1; }; return f * 0.03 * v(x, 1.6, 51); };
const XS = [TLAST[0], ...TS.map((r) => r[0]).filter((x) => x > TLAST[0] + 1e-6)];
const SIM_N: [number, number][] = XS.map((x) => [x, tsAt(1, x) + offT(x) + wigT(x)]);
const SIM_S: [number, number][] = XS.map((x) => [x, tsAt(2, x) + offT(x) + wigT(x)]);
const tAt = (P: [number, number][], x: number) => { const i = Math.max(1, P.findIndex((p) => p[0] >= x)); const a = P[i - 1], b = P[i] ?? P[P.length - 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / ((b[0] - a[0]) || 1); };
const REM = (climate.sim as number[][]).map((r) => [r[0] + 0.25, r[2]] as [number, number]);
const SAI0 = TS.find(([, , , k]) => k > 0)![0];
const RELEASES = TS.filter(([x, , , k]) => k > 0).map(([x]) => x);
export const Termination: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({full: cue('L129', 'full'), scale: cue('L129', 'scale', 1, true), enough: cue('L129', 'enough'), stop: cue('L129', 'stop'), temp: cue('L129', 'temperature', 1, true),
    em: cue('L129', 'emissions'), down: cue('L129', 'down.', 1, true), map: cue('L129', 'map'), every: cue('L129', 'every'), mon: cue('L129', 'monitored', 1, true),
    with: cue('L129', 'With'), worse: cue('L129', 'worse', 1, true), rem: cue('L129', 'removals'), grow: cue('L129', 'grow', 1, true), part: cue('L129', 'particles', 2),
    two: cue('L129', 'two', 1, true), scaled: cue('L129', 'scaled'), step: cue('L129', 'step', 2, true), falls: cue('L129', 'falls', 1, true)}), []);
  const P = {l: 230, r: 1600, t: 280, b: 580};                                       // G9 (QA 12 Dec): t 200 -> 280, under the source line
  const X0 = 2015, X1 = 2041.5, Y0 = 1.1, Y1 = 2.0;
  const xp = (x: number) => P.l + ((x - X0) / (X1 - X0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - Y0) / (Y1 - Y0)) * (P.b - P.t);
  const pth = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const LIMB = 662, PHOTO_LIMB = 680;                                               // the levelled aerosol layers (white band) on screen
  const EY0 = 770, EY1 = 850;                                                        // the emissions strip under the limb (0..50 Gt); G9 (QA 12 Dec): was 850-950, in the subtitle band
  const IY = 466;                                                                    // G9 (QA 12 Dec): the step-down inset moved above the limb (was under it, LIMB + 20), clear of the lifted strip
  const ey = (v: number) => EY1 - (v / 50) * (EY1 - EY0);
  // heads: measured + the shared path to full scale, then the two paths part on "enough to stop the rise"
  const mHead = lerp(2015.5, 2026.5, smooth(u01(s, at + 0.2, at + 1.4)));
  const h1 = lerp(TLAST[0], SAI0 + 2.4, smooth(u01(s, at + 1.2, C.scale + 0.2)));
  const h2 = lerp(SAI0 + 2.4, 2041, smooth(u01(s, C.enough - 0.1, C.temp + 0.3)));
  const head = s < C.enough - 0.1 ? h1 : h2;
  const sN = upTo(SIM_N, head), sS = upTo(SIM_S, head);
  const gap = head > SAI0 ? [...upTo(SIM_N, head).filter(([x]) => x >= SAI0), ...upTo(SIM_S, head).filter(([x]) => x >= SAI0).reverse()] : [];
  const eHead = lerp(2025.5, 2041, smooth(u01(s, C.em - 0.2, C.down + 0.2)));
  const eP = upTo(EMN, eHead);
  const relO = fade(s, C.full - 0.2, C.scale);
  const ring = u01(s, C.every - 0.1, C.mon + 0.5);                                   // the check passing along the releases
  const rHead = lerp(2025.5, 2041, smooth(u01(s, C.rem - 0.3, C.grow + 0.2)));      // "and removals grow"
  const stair = smooth(u01(s, C.scaled - 0.2, C.step + 0.3));                        // "scaled down step by step"
  const blink = s > C.part - 0.2 && s < C.two + 0.6;                                  // "the particles fall out": the points renew
  const push = lerp(1, 1.03, u01(s, at, W6(165.51)));                                // over the shot (old at + 25.5, warped)
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{opacity: fade(s, at, at + 0.6)}}>
      {/* the photo levelled: its layers rise 5.5° to the right; rotate them flat and put them on LIMB */}
      <Img src={staticFile('p6/limb_veil.jpg')} style={{position: 'absolute', left: -96, top: PHOTO_LIMB - 0.42 * H * 1.1 - 12, width: W * 1.1, height: H * 1.1,
        transform: `rotate(5.4deg) scale(${push})`, transformOrigin: '50% 42%', filter: 'brightness(0.85) saturate(0.9)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) ${((LIMB - 60) / H * 100).toFixed(1)}%, rgba(0,0,0,0) ${(LIMB / H * 100).toFixed(1)}%, rgba(0,0,0,0.25) ${((LIMB + 120) / H * 100).toFixed(1)}%, rgba(0,0,0,0.8) ${((LIMB + 200) / H * 100).toFixed(1)}%)`}} />
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="hglow2" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="10" /></filter></defs>
      <g opacity={fade(s, at + 0.2, at + 0.8)}>
        {[1.5, 2.0].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v === 1.5 ? 0.22 : 0.1} />
          <T x={P.l - 16} y={yp(v) + 7} t={`+${v.toFixed(1)} °C`} anchor="end" c="#E6DDD0" /></g>)}
        {[2020, 2025, 2030, 2035, 2040].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 8} stroke="#E6DDD0" strokeOpacity={0.6} />
          <T x={xp(x)} y={P.b + 34} t={String(x)} anchor="middle" c="#E6DDD0" /></g>)}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeOpacity={0.45} />
        <T x={xp(TODAY)} y={P.t - 22} t="Dec 2026 · today" anchor="middle" c="#E6DDD0" />
      </g>
      {/* what the releases hold back: a soft glow between the two paths */}
      {gap.length > 2 && <path d={pth(gap) + 'Z'} fill={HEAT.hot} fillOpacity={0.45} filter="url(#hglow2)" />}
      {gap.length > 2 && <path d={pth(gap) + 'Z'} fill={HEAT.hot} fillOpacity={0.18} />}
      <path d={pth(upTo(TM, mHead))} fill="none" stroke={HEAT.hot} strokeWidth={3} strokeLinejoin="round" />
      {sN.length > 1 && <path d={pth(sN)} fill="none" stroke={HEAT.hot} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="10 9" />}
      {sS.length > 1 && <path d={pth(sS)} fill="none" stroke={HEAT.crest} strokeWidth={4.5} strokeDasharray="14 10" />}
      {/* releases: a point of light in the aerosol layer under each quarter of deployment; the monitoring ring passes along them */}
      {RELEASES.map((x, i) => { const on = relO * smooth(u01(s, C.full + (i / RELEASES.length) * 1.4, C.full + 0.25 + (i / RELEASES.length) * 1.4));
        const r = Math.abs(ring * (RELEASES.length + 4) - 2 - i) < 1.2 ? 1 : 0, off = blink ? 0.35 + 0.65 * Math.abs(Math.sin((s - C.part) * 2.2 + i * 0.9)) : 1;
        return <g key={x} opacity={on * off}><circle cx={xp(x)} cy={LIMB} r={5} fill="#7FD3F0" stroke="#0B1A24" strokeWidth={1.5} />
          {r > 0 && <circle cx={xp(x)} cy={LIMB} r={15} fill="none" stroke="#BFE6F2" strokeWidth={2.5} />}</g>; })}
      {/* net emissions under the limb, same years */}
      <g opacity={fade(s, C.em - 0.4, C.em + 0.1)}>
        <line x1={xp(2025.5)} x2={xp(2041)} y1={EY1} y2={EY1} stroke="#E6DDD0" strokeOpacity={0.35} />
        {eP.length > 1 && <path d={eP.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${ey(v).toFixed(1)}`).join('')} fill="none" stroke={HEAT.hot} strokeWidth={3} strokeDasharray="10 8" />}
        {rHead > 2025.6 && <path d={upTo(REM, rHead).map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${ey(v).toFixed(1)}`).join('')} fill="none" stroke={STEEL} strokeWidth={3} strokeDasharray="10 8" />}
      </g>
      {/* later: releases scaled down step by step as CO2 falls (illustrative; after the simulation's window) */}
      {stair > 0 && (() => { const X0s = 1350, X1s = 1850, Y0s = IY + 98, Y1s = IY + 50, n = 5;
        let d = `M${X0s},${Y1s} L${X0s + 110},${Y1s}`; for (let k = 1; k <= n; k++) { const xa = X0s + 110 + (k - 1) * ((X1s - X0s - 110) / n), xb = xa + (X1s - X0s - 110) / n, y = lerp(Y1s, Y0s, k / n); d += ` L${xa},${y} L${xb},${y}`; }
        return <g opacity={fade(s, C.scaled - 0.3, C.scaled + 0.1)}>
          <rect x={X0s - 24} y={IY} width={X1s - X0s + 48} height={124} fill="rgba(8,10,16,0.78)" />
          <line x1={X0s} x2={X1s} y1={Y0s} y2={Y0s} stroke="#E6DDD0" strokeOpacity={0.4} />
          <clipPath id="stairc"><rect x={X0s - 4} y={Y1s - 10} width={(X1s - X0s + 8) * stair} height={Y0s - Y1s + 20} /></clipPath>
          <path d={d} fill="none" stroke="#7FD3F0" strokeWidth={3.5} clipPath="url(#stairc)" />
        </g>; })()}
    </svg>
    <Head t="Holding the temperature while emissions fall" sub="global surface temperature, °C above 1850-1900 · this film's simulation" o={fade(s, at, at + 0.5)} />
    <Lab x={xp(2016.2)} y={yp(1.36) + 8} t="measured" size={20} mono c="#E6DDD0" o={fade(s, at + 0.8, at + 1.4)} shadow />
    <Lab x={xp(2041) + 16} y={yp(tAt(SIM_S, 2041)) - 22} t="held" size={44} o={fade(s, C.stop, C.temp + 0.2)} shadow />
    <Lab x={xp(2041) + 18} y={yp(tAt(SIM_S, 2041)) + 34} t="heat stops getting worse" size={18} mono c="#E6DDD0" o={fade(s, C.with, C.worse)} shadow />
    <Lab x={xp(2041) + 18} y={yp(tAt(SIM_N, 2041)) - 30} t="without the releases" size={20} mono c="#E6DDD0" o={fade(s, C.temp - 0.2, C.temp + 0.4)} shadow />
    <Lab x={xp(2036.4)} y={yp(1.84) - 14} t="the warming they hold back" size={22} c="#F5D3A0" right o={fade(s, C.temp, C.temp + 0.6)} shadow />
    <Lab x={xp(SAI0) - 16} y={LIMB + 22} t="releases from 2035, full scale by 2038" size={20} mono c="#E6DDD0" right o={relO * (1 - fade(s, C.map - 0.3, C.map))} shadow />
    <Lab x={xp(SAI0) - 16} y={LIMB + 22} t="side effects mapped: rainfall · ozone layer" size={20} mono c="#E6DDD0" right o={fade(s, C.map - 0.2, C.map + 0.3) * (1 - fade(s, C.every - 0.3, C.every))} shadow />
    <Lab x={xp(SAI0) - 16} y={LIMB + 22} t="every release monitored" size={22} c="#BFE6F2" right o={fade(s, C.every - 0.1, C.every + 0.3) * (1 - fade(s, C.part - 0.3, C.part))} shadow />
    <Lab x={xp(SAI0) - 16} y={LIMB + 22} t="the particles fall out within a year or two" size={20} mono c="#E6DDD0" right o={fade(s, C.part - 0.3, C.part + 0.2)} shadow />
    <Lab x={1350} y={IY + 8} t="later: scaled down step by step as CO₂ falls" size={22} o={fade(s, C.scaled - 0.2, C.scaled + 0.3)} />
    <Lab x={1350} y={IY + 102} t="release level · illustrative, after the peak" size={16} mono c="#E6DDD0" o={fade(s, C.scaled, C.scaled + 0.4)} />
    <Lab x={xp(2038.2)} y={EY1 + 4} t="removals, growing" size={18} mono c={STEEL} right o={fade(s, C.rem - 0.2, C.grow)} shadow />
    <Lab x={xp(2025.5) - 14} y={ey(43.3) - 14} t="net CO₂ emissions" size={20} mono c="#E6DDD0" right o={fade(s, C.em - 0.4, C.em + 0.1)} shadow />
    <Lab x={xp(2041) + 14} y={ey(EMN[EMN.length - 1][1]) - 16} t="falling" size={24} o={fade(s, C.down - 0.3, C.down + 0.3)} shadow />
    <Caption t="Measured: HadCRUT5 · dashed: this film's simulation (two-box energy balance on its emissions; releases hold the warming flat at full scale; not a forecast)" o={fade(s, at, at + 0.5)} />
  </AbsoluteFill>;
};

// ======================= THE PACT, with cooling (P6-017, v06 for Review 5 N70) =======================
// The Pact's own motif from Part Two (p2b/Pact.tsx: a two-leaf charter on black, editorial type, one hard light from the upper left;
// copied, not imported). No network, no bars. It is open as Part Two left it, every clause written; on "the Pact" a new clause is
// written into the international leaf, "planetary cooling, run jointly", with its two conditions under it on their words; on
// "switch it off" a row of seals is stamped across it: it moves only when the members act together.
const INK = '#0B0D12', PAPER = '#F2F2EE', RULE = 'rgba(11,13,18,0.22)', COOL = '#3E6E8E';
const INTL = ['chips that prove where they are', 'data centres open to inspection', 'outside testing before a successor', 'access in exchange for verification', 'a fixed share of computing for climate'];
const DOM = ['a national AI dividend fund', 'payments that step up automatically', 'a job for anyone who wants one', 'laws passed before 2030'];
const LW = 760, LH = 700, SPINE = 960, TOP = 250;
const Seal6: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k <= 0 ? null : <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${y}) scale(${1.5 - 0.5 * k}) rotate(${-12 + 8 * k})`}>
  <circle r={17} fill={EMB.ember} /><circle r={12} fill="none" stroke={EMB.dim} strokeWidth={1.5} /><circle r={5} fill="none" stroke={EMB.dim} strokeWidth={1.5} /></g>;
export const PactCooling: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({pact: cue('L129', 'Pact'), single: cue('L129', 'single'), temp: cue('L129', 'temperature', 2), sw: cue('L129', 'switch'), off: cue('L129', 'off', 1, true)}), []);
  const w6 = smooth(u01(t, C.pact - 0.1, C.pact + 0.9));
  const c1 = smooth(u01(t, C.single - 0.2, C.temp + 0.2)), c2 = smooth(u01(t, C.sw - 0.3, C.off));
  const tick = snap(u01(t, C.off - 0.1, C.off + 0.3));
  const light = u01(t, at, W6(171.71));                                              // old at + 6.2, warped
  const clause = (s: string, i: number, w: number, hi = false) => { const y = 200 + i * 62;
    return <React.Fragment key={s}>
      <div style={{position: 'absolute', left: 56, top: y, fontFamily: F_MACHINE, fontSize: 24, color: hi ? COOL : INK, opacity: hi ? 1 : 0.55}}>§{i + 1}</div>
      <div style={{position: 'absolute', left: 120, top: y + 28, width: LW - 260, height: 2, background: RULE, opacity: 1 - w}} />
      <div style={{position: 'absolute', left: 120, top: y, fontFamily: F_MACHINE, fontSize: 24, color: INK, opacity: hi ? 1 : 0.55, whiteSpace: 'nowrap', clipPath: `inset(0 ${100 * (1 - w)}% 0 0)`}}>{s}</div>
    </React.Fragment>; };
  const leaf = (x: number, title: string, sub: string, rule: string, dim: number, body: React.ReactNode) =>
    <div style={{position: 'absolute', left: x, top: TOP, width: LW, height: LH, opacity: dim}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${125 + 10 * light}deg, #FBFBF7 0%, ${PAPER} 45%, #D9D9D2 100%)`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 56, top: 48, fontFamily: F_MACHINE, fontSize: 24, letterSpacing: 5, color: INK}}>{title}</div>
        <div style={{position: 'absolute', left: 56, top: 92, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: INK}}>{sub}</div>
        <div style={{position: 'absolute', left: 56, top: 152, width: LW - 112, height: 6, background: rule}} />
        {body}
      </div>
    </div>;
  const y6 = 200 + 5 * 62;
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1 + 0.025 * light})`, transformOrigin: '30% 60%'}}>
      {leaf(SPINE - LW - 10, 'INTERNATIONAL', 'keeps the takeoff under control', COOL, 1, <>
        {INTL.map((s, i) => clause(s, i, 1))}
        {clause('planetary cooling, run jointly', 5, w6, true)}
        <div style={{position: 'absolute', left: 120, top: y6 + 44, fontFamily: F_MACHINE, fontSize: 21, color: INK, whiteSpace: 'nowrap', clipPath: `inset(0 ${100 * (1 - c1)}% 0 0)`}}>no single country sets the temperature</div>
        <div style={{position: 'absolute', left: 120, top: y6 + 78, fontFamily: F_MACHINE, fontSize: 21, color: INK, whiteSpace: 'nowrap', clipPath: `inset(0 ${100 * (1 - c2)}% 0 0)`}}>or can switch it off</div>
        <svg width={LW} height={LH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {Array.from({length: 7}, (_, i) => <Seal6 key={i} x={130 + i * 46} y={y6 + 150} k={smooth(u01(t, C.off - 0.25 + i * 0.07, C.off + 0.15 + i * 0.07))} />)}
          {tick > 0 && <text x={16} y={y6 + 26} fontFamily={F_NARRATOR} fontWeight={600} fontSize={32} fill={COOL} opacity={tick}>✓</text>}
        </svg>
      </>)}
      {leaf(SPINE + 10, 'DOMESTIC', 'shares what the takeoff produces', EMB.ember, 0.45, <>{DOM.map((s, i) => clause(s, i, 1))}</>)}
    </div>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE}}>The Pact</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>this film's proposal</div>
    </div>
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
