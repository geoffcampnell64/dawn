// The Gap Ruler, twice in Part Two, changed each time (plan_P2 037, 040):
// 'pact' L55 end (span 148.4 -> 154.0): linear 2026-2032 axis, "Dec 2026 · today". The technology arrives as the premise's
//   living ink band (2028 or 2029). "Almost none of this exists yet": the Pact's bar at today is a near-empty outline.
//   "in place before the technology arrives": a bracket runs from today to the band's left edge.
// 'laws' L57 end (span 173.8 -> 182.7): the same ruler, now with people's leverage draining as machine work arrives and its
//   inverse rising (batch 4: both from the simulation, shares of all work hours, dashed; SIMULATION tag), and the domestic
//   laws' deadline: 2030.
// 14 Dec note 9 (D11 A): 'laws' is ONE 100% area of all work hours (people warm below, machines cool above, dashed boundary from
//   today: simulation), and the premise is no longer a 2028-2030 box but a cool RAMP: superintelligence's capability starts
//   rising in 2027-28 and keeps rising to the right edge (a capability, not a window). In 'pact' the ramp stands on the axis where
//   the box was; in 'laws' it is a slim strip above the 100% area. The ramp keeps the premise's living web, in cool inks.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {INKS} from '../abstract/Neural';
import {SimTag} from '../lib/SimTag';                       // G10: premise dates = the film's scenario
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, hash, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const L = 190, R = 1730, Y0 = 700, X0 = 2026, X1 = 2032;
const xp = (x: number) => L + ((x - X0) / (X1 - X0)) * (R - L);
const TODAY = 2026 + 11.5 / 12;
const BAND = {x: xp(2028), w: xp(2030) - xp(2028), h: 230};   // 'pact': the in-place bracket still ends at 2028 (BAND.x)
// the premise ramp: 0 before mid-2027, most of its height by 2029.5, still rising at 2032 (fraction of its full height)
const RAMP0 = 2027.5;
const rampF = (yr: number) => yr <= RAMP0 ? 0 : 0.75 * smooth(Math.min(1, (yr - RAMP0) / 2)) + 0.25 * (yr - RAMP0) / (X1 - RAMP0);
const COOLS = ['#3FA7C9', '#7FD3EA', '#2B7FA6', '#A9E6F5', '#5BC0DE', '#CDEFF8'];
// Batch 4 (11 Dec), 'laws': people's leverage and its inverse, from the film's simulation (data/wargame_labour_by_year.csv,
// wargame v5 run 4316, values at 1 Jan): trillions of hours of work a year, [year, human thinking + physical, machine thinking +
// robot physical]. Shares of all work hours; machine hours interpolated log-linearly between years, human hours linearly.
const LAB: [number, number, number][] = [[2027, 2.056 + 6.169, 0.006476 + 0.009], [2028, 2.075 + 6.225, 0.9583 + 0.011], [2029, 2.094 + 6.281, 40.52 + 0.014],
  [2030, 2.112 + 6.337, 224.6 + 0.017], [2031, 2.131 + 6.394, 718.8 + 0.020], [2032, 2.150 + 6.450, 2036 + 0.025], [2033, 2.169 + 6.506, 3921 + 0.033]];
const machineShare = (yr: number) => { const y = Math.max(2027, Math.min(2032.999, yr)), i = Math.floor(y) - 2027, f = y - Math.floor(y), [, h0, m0] = LAB[i], [, h1, m1] = LAB[i + 1];
  const h = h0 + (h1 - h0) * f, m = Math.exp(Math.log(m0) + (Math.log(m1) - Math.log(m0)) * f); return m / (h + m); };
const SH = {lo: Y0 - 20, hi: Y0 - 330};                 // 0% and 100% of all work hours
const RB = {pact: {base: Y0, h: 230}, laws: {base: SH.hi - 22, h: 56}};   // the ramp: baseline and full height per stage
const ys = (share: number) => SH.lo + (SH.hi - SH.lo) * share;
const COOL = '#3FA7C9';
const CROSS = (() => { for (let y = 2027; y < 2032; y += 0.001) if (machineShare(y) >= 0.5) return y; return 2028.6; })();   // shares cross (about 2028.6)

export const Ruler: React.FC<{stage: 'pact' | 'laws'; at: number}> = ({stage, at}) => {
  const t = useT(at);
  const c = useMemo(() => stage === 'pact'
    ? {none: cue('L55', 'Almost'), place: cue('L55', 'place'), before: cue('L55', 'before', 1), arr: cue('L55', 'arrives')}
    : {gains: cue('L57', 'gains'), lev: cue('L57', 'leverage', 3), laws: cue('L57', 'laws'), y2030: cue('L57', 'twenty')}, [stage]);
  const rb = RB[stage], rampY = (yr: number) => rb.base - rb.h * rampF(yr);
  const web = useMemo(() => { const r = rng(91); return Array.from({length: 320}, () => { const x = xp(RAMP0) + r() * (R - xp(RAMP0)), yr = X0 + (x - L) / (R - L) * (X1 - X0);
    return {x, y: rb.base - 3 - r() * Math.max(0, rb.h * rampF(yr) - 6), c: Math.floor(r() * COOLS.length), ph: r() * 9}; }).filter((p) => p.y < rb.base - 2); }, [stage]); // eslint-disable-line
  const push = 1 + 0.03 * (t - at) / 9;
  const canvas = useCanvas((ctx) => {
    ctx.translate(960, Y0); ctx.scale(push, push); ctx.translate(-960, -Y0);
    // the premise: a cool ramp from mid-2027, still rising at the right edge; its living web (links form and break each epoch)
    const ramp = new Path2D(); ramp.moveTo(xp(RAMP0), rb.base);
    for (let x = xp(RAMP0); x <= R; x += 4) ramp.lineTo(x, rampY(X0 + (x - L) / (R - L) * (X1 - X0)));
    ramp.lineTo(R, rampY(X1)); ramp.lineTo(R, rb.base); ramp.closePath();
    const rg = ctx.createLinearGradient(xp(RAMP0), 0, R, 0); rg.addColorStop(0, 'rgba(63,167,201,0.05)'); rg.addColorStop(0.35, 'rgba(63,167,201,0.22)'); rg.addColorStop(1, 'rgba(63,167,201,0.34)');
    ctx.fillStyle = rg; ctx.fill(ramp);
    ctx.save(); ctx.clip(ramp);
    const ep = Math.floor(t / 0.7), te = t - ep * 0.7;
    ctx.lineWidth = 0.8;
    for (let i = 0; i < web.length; i++) { const p = web[i]; for (const j of [(i + 1) % web.length, (i + 7) % web.length]) { const q = web[j]; if (Math.hypot(p.x - q.x, p.y - q.y) > 70 || hash(i * 5 + j, ep) > 0.6) continue; ctx.globalAlpha = 0.4; ctx.strokeStyle = COOLS[p.c]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
    for (const p of web) { ctx.globalAlpha = 0.9; ctx.fillStyle = COOLS[p.c]; ctx.fillRect(p.x + Math.sin(t + p.ph) * 2 - 1.5, p.y + Math.cos(t * 0.8 + p.ph) * 2 - 1.5, 3, 3); }
    if (stage === 'pact') { const path = Array.from({length: 5}, (_, h) => web[Math.floor(hash(h, ep) * web.length)]).sort((a, b) => a.x - b.x), shown = Math.min(4, Math.floor(te / 0.08));
      ctx.strokeStyle = COOLS[[1, 3, 5][ep % 3]]; ctx.lineWidth = 3; ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y); for (let h = 1; h <= shown; h++) ctx.lineTo(path[h].x, path[h].y); ctx.stroke(); }
    ctx.restore();
    // its rising edge, crisp (open at the right: it keeps going)
    ctx.strokeStyle = '#7FD3EA'; ctx.lineWidth = 2; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(xp(RAMP0), rb.base);
    for (let x = xp(RAMP0); x <= R; x += 4) ctx.lineTo(x, rampY(X0 + (x - L) / (R - L) * (X1 - X0)));
    ctx.stroke(); ctx.globalAlpha = 1;
    if (stage === 'laws') { ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(xp(RAMP0), rb.base); ctx.lineTo(R, rb.base); ctx.stroke(); ctx.globalAlpha = 1; }
    // laws stage (simulation, from today): ONE 100% area of all work hours: people's share (warm) below, the machines' share
    // (cool) above, revealed left to right from the shot's start; the boundary between them dashed (simulation)
    if (stage === 'laws') {
      const k = smooth(u01(t, at + 0.2, at + 2.8)), xe = xp(TODAY) + (R - xp(TODAY)) * k;
      if (k > 0) {
        const pts: [number, number][] = [];
        for (let x = xp(TODAY); x < xe; x += 4) pts.push([x, ys(1 - machineShare(X0 + (x - L) / (R - L) * (X1 - X0)))]);
        pts.push([xe, ys(1 - machineShare(X0 + (xe - L) / (R - L) * (X1 - X0)))]);
        const area = (top: number) => { ctx.beginPath(); ctx.moveTo(xp(TODAY), top); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(xe, top); ctx.closePath(); };
        area(SH.lo); ctx.fillStyle = EMB.hot; ctx.globalAlpha = 0.5; ctx.fill();
        area(SH.hi); ctx.fillStyle = COOL; ctx.globalAlpha = 0.5; ctx.fill();
        ctx.globalAlpha = 0.7; ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xp(TODAY), SH.hi); ctx.lineTo(xe, SH.hi); ctx.moveTo(xp(TODAY), SH.lo); ctx.lineTo(xe, SH.lo); ctx.stroke();
        ctx.setLineDash([14, 9]); ctx.lineWidth = 3; ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.95; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
    }
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const pc = stage === 'pact' ? c as {none: number; place: number; before: number; arr: number} : null;
  const lc = stage === 'laws' ? c as {gains: number; lev: number; laws: number; y2030: number} : null;
  const brK = pc ? snap(u01(t, pc.before, pc.before + 0.8)) : 1;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `960px ${Y0}px`}}>
      <line x1={L} x2={R} y1={Y0} y2={Y0} stroke={WHITE} strokeWidth={1.5} />
      {[2026, 2027, 2028, 2029, 2030, 2031, 2032].map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={Y0} y2={Y0 + 12} stroke={MIST} />
        <text x={xp(y)} y={Y0 + 44} fill={lc && y === 2030 ? WHITE : MIST} fontSize={lc && y === 2030 ? 26 : 20} textAnchor="middle" fontFamily="IBM Plex Mono">{y}</text></g>)}
      <line x1={xp(TODAY)} x2={xp(TODAY)} y1={Y0 - 380} y2={Y0 + 12} stroke={WHITE} strokeWidth={1} opacity={0.5} />
      <text x={xp(TODAY) - 10} y={Y0 + 84} fill={MIST} fontSize={20} textAnchor="middle" fontFamily="IBM Plex Mono">Dec 2026 · today</text>
      {/* the Pact today: an almost empty outline */}
      <defs><filter id="pactGlow" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="7" /></filter></defs>
      {pc && <g opacity={a(pc.none)}><rect x={xp(TODAY) + 8} y={Y0 - 150} width={34} height={150} fill="none" stroke={WHITE} strokeWidth={1.5} /><rect x={xp(TODAY) + 8} y={Y0 - 8} width={34} height={8} fill={WHITE} />
        {/* lift (#33): the little that exists of the Pact glows warm at the bottom of an empty glass column */}
        <rect x={xp(TODAY) + 4} y={Y0 - 30} width={42} height={30} fill={EMB.hot} opacity={0.35} filter="url(#pactGlow)" />
        <rect x={xp(TODAY) + 9} y={Y0 - 149} width={3} height={148} fill="#FFFFFF" opacity={0.18} /></g>}
      {/* in place before it arrives */}
      {pc && brK > 0 && <g><line x1={xp(TODAY) + 50} x2={xp(TODAY) + 50 + (BAND.x - 12 - xp(TODAY) - 50) * brK} y1={Y0 - 190} y2={Y0 - 190} stroke={WHITE} strokeWidth={3} />
        {brK > 0.98 && <line x1={BAND.x - 12} x2={BAND.x - 12} y1={Y0 - 210} y2={Y0 - 170} stroke={WHITE} strokeWidth={2} />}</g>}
      {/* the domestic laws: before 2030 */}
      {lc && <g opacity={a(lc.laws - 0.2)}><line x1={xp(TODAY) + 10} x2={xp(TODAY) + 10 + (xp(2030) - xp(TODAY) - 10) * snap(u01(t, lc.laws, lc.y2030 + 0.4))} y1={Y0 - 450} y2={Y0 - 450} stroke={EMB.hot} strokeWidth={3} />
        <line x1={xp(2030)} x2={xp(2030)} y1={Y0 - 470} y2={Y0} stroke={EMB.hot} strokeWidth={2} opacity={snap(u01(t, lc.y2030, lc.y2030 + 0.3))} /></g>}
    </svg>
    <Head t={pc ? 'Before superintelligence arrives' : "People's share of all work, 2026 to 2032"} sub={pc ? 'Dec 2026 to 2032' : ''} o={a(at, 0.01)} />
    {/* the premise ramp, labelled directly at its right end */}
    {pc && <Lab x={R} y={Y0 - BAND.h - 84} t="superintelligence · 2028 or 2029" size={30} right />}
    {pc && <Lab x={R} y={Y0 - BAND.h - 42} t="this film's premise, still rising" size={20} mono c={MIST} right />}
    {lc && <Lab x={R} y={rb.base - rb.h - 86} t="superintelligence · 2028 or 2029" size={24} c={'#A9E6F5'} right o={a(at + 0.2)} />}
    {lc && <Lab x={R} y={rb.base - rb.h - 52} t="this film's premise, still rising" size={18} mono c={MIST} right o={a(at + 0.2)} />}
    {lc && <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000'}}>
      <Lab x={xp(TODAY) + 24} y={SH.lo - 64} t="people's share of all work hours" size={26} c={WHITE} o={a(at + 0.6)} />
      <Lab x={R - 24} y={SH.lo - 150} t="work done by AI and robots" size={26} c={WHITE} right o={a(at + 2.6)} /></div>}
    {lc && <Lab x={L - 14} y={SH.hi - 12} t="100%" size={18} mono c={MIST} right o={a(at + 0.4)} />}
    {lc && <Lab x={L - 14} y={SH.lo - 12} t="0%" size={18} mono c={MIST} right o={a(at + 0.4)} />}
    {/* review #33: premise dates are the film's assumption, not simulation output, so the tag shows only on the simulated shares */}
    {lc && <SimTag at={0.3} />}
    {lc && <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `960px ${Y0}px`, opacity: a(at + 3.2)}}>
      {/* review #34: the crossing of the two shares is labelled (a leader to the crossing; no added ring) */}
      <line x1={xp(CROSS) + 12} y1={ys(0.5) - 12} x2={xp(CROSS) + 34} y2={ys(0.5) - 80} stroke={WHITE} strokeWidth={1.5} />
    </svg>}
    {lc && <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000, 0 0 2px #000'}}><Lab x={xp(CROSS) + 34} y={ys(0.5) - 118} t="machines do most of the work · 2028" size={26} o={a(at + 3.2)} /></div>}
    <Caption t={lc ? "Shares of all work hours a year, thinking and physical · this film's simulation, typical run that goes well" : "Premise dates as in Part One (AI 2027 scenario; Anthropic economists, Dec 2026) · illustrative"} o={a(at, 0.3)} since={t - at} />
  </AbsoluteFill>;
};
