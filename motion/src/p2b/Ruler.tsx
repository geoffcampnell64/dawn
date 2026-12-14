// The Gap Ruler, twice in Part Two, changed each time (plan_P2 037, 040):
// 'pact' L55 end (span 148.4 -> 154.0): linear 2026-2032 axis, "Dec 2026 · today". The technology arrives as the premise's
//   living ink band (2028 or 2029). "Almost none of this exists yet": the Pact's bar at today is a near-empty outline.
//   "in place before the technology arrives": a bracket runs from today to the band's left edge.
// 'laws' L57 end (span 173.8 -> 182.7): the same ruler, now with people's leverage draining as machine work arrives and its
//   inverse rising (batch 4: both from the simulation, shares of all work hours, dashed; SIMULATION tag), and the domestic
//   laws' deadline: 2030.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {INKS} from '../abstract/Neural';
import {SimTag} from '../lib/SimTag';                       // G10: premise dates = the film's scenario
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, hash, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const L = 190, R = 1730, Y0 = 700, X0 = 2026, X1 = 2032;
const xp = (x: number) => L + ((x - X0) / (X1 - X0)) * (R - L);
const TODAY = 2026 + 11.5 / 12;
const BAND = {x: xp(2028), w: xp(2030) - xp(2028), h: 230};
// Batch 4 (11 Dec), 'laws': people's leverage and its inverse, from the film's simulation (data/wargame_labour_by_year.csv,
// wargame v5 run 4316, values at 1 Jan): trillions of hours of work a year, [year, human thinking + physical, machine thinking +
// robot physical]. Shares of all work hours; machine hours interpolated log-linearly between years, human hours linearly.
const LAB: [number, number, number][] = [[2027, 2.056 + 6.169, 0.006476 + 0.009], [2028, 2.075 + 6.225, 0.9583 + 0.011], [2029, 2.094 + 6.281, 40.52 + 0.014],
  [2030, 2.112 + 6.337, 224.6 + 0.017], [2031, 2.131 + 6.394, 718.8 + 0.020], [2032, 2.150 + 6.450, 2036 + 0.025], [2033, 2.169 + 6.506, 3921 + 0.033]];
const machineShare = (yr: number) => { const y = Math.max(2027, Math.min(2032.999, yr)), i = Math.floor(y) - 2027, f = y - Math.floor(y), [, h0, m0] = LAB[i], [, h1, m1] = LAB[i + 1];
  const h = h0 + (h1 - h0) * f, m = Math.exp(Math.log(m0) + (Math.log(m1) - Math.log(m0)) * f); return m / (h + m); };
const SH = {lo: Y0 - 40, hi: Y0 - 340};                 // 0% and 100% of all work hours
const ys = (share: number) => SH.lo + (SH.hi - SH.lo) * share;
const COOL = '#3FA7C9';
const CROSS = (() => { for (let y = 2027; y < 2032; y += 0.001) if (machineShare(y) >= 0.5) return y; return 2028.6; })();   // shares cross (about 2028.6)

export const Ruler: React.FC<{stage: 'pact' | 'laws'; at: number}> = ({stage, at}) => {
  const t = useT(at);
  const c = useMemo(() => stage === 'pact'
    ? {none: cue('L55', 'Almost'), place: cue('L55', 'place'), before: cue('L55', 'before', 1), arr: cue('L55', 'arrives')}
    : {gains: cue('L57', 'gains'), lev: cue('L57', 'leverage', 3), laws: cue('L57', 'laws'), y2030: cue('L57', 'twenty')}, [stage]);
  const web = useMemo(() => { const r = rng(91); return Array.from({length: 260}, () => ({x: BAND.x + r() * BAND.w, y: Y0 - 4 - r() * (BAND.h - 8), c: 1 + Math.floor(r() * 6), ph: r() * 9})); }, []);
  const push = 1 + 0.03 * (t - at) / 9;
  const canvas = useCanvas((ctx) => {
    ctx.translate(960, Y0); ctx.scale(push, push); ctx.translate(-960, -Y0);
    const ep = Math.floor(t / 0.7), te = t - ep * 0.7;
    // the technology: a living web (links form and break each epoch, a bold relay)
    ctx.lineWidth = 0.8;
    for (let i = 0; i < web.length; i++) { const p = web[i]; for (const j of [(i + 1) % web.length, (i + 7) % web.length]) { const q = web[j]; if (Math.hypot(p.x - q.x, p.y - q.y) > 70 || hash(i * 5 + j, ep) > 0.6) continue; ctx.globalAlpha = 0.4; ctx.strokeStyle = INKS[p.c]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
    for (const p of web) { ctx.globalAlpha = 1; ctx.fillStyle = INKS[p.c]; ctx.fillRect(p.x + Math.sin(t + p.ph) * 2 - 1.5, p.y + Math.cos(t * 0.8 + p.ph) * 2 - 1.5, 3, 3); }
    const path = Array.from({length: 5}, (_, h) => web[Math.floor(hash(h, ep) * web.length)]).sort((a, b) => a.x - b.x), shown = Math.min(4, Math.floor(te / 0.08));
    ctx.strokeStyle = INKS[[1, 2, 3, 5, 6][ep % 5]]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y); for (let h = 1; h <= shown; h++) ctx.lineTo(path[h].x, path[h].y); ctx.stroke();
    ctx.globalAlpha = 1;
    // laws stage (simulation, dashed from today): people's share of all work hours (their leverage, warm) drains as the
    // machines' share (cool) rises; both draw left to right from "leverage", the machines' a beat later
    if (stage === 'laws') {
      const kP = smooth(u01(t, at + 0.2, at + 2.4)), kM = smooth(u01(t, at + 1.0, at + 3.2)), xEnd = (k: number) => xp(TODAY) + (R - xp(TODAY)) * k;
      // lift (#34): each share stands on its own heat field, people's warm, the machines' cool, from its line down to 0 %
      for (const [k, col, f] of [[kP, EMB.hot, (y: number) => 1 - machineShare(y)], [kM, COOL, machineShare]] as [number, string, (y: number) => number][]) {
        if (k <= 0) continue; const g = ctx.createLinearGradient(0, SH.hi, 0, SH.lo); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.beginPath(); ctx.moveTo(xp(TODAY), SH.lo);
        for (let x = xp(TODAY); x <= xEnd(k); x += 4) { const yr = X0 + (x - L) / (R - L) * (X1 - X0); ctx.lineTo(x, ys(f(yr))); }
        ctx.lineTo(xEnd(k), SH.lo); ctx.closePath(); ctx.globalAlpha = 0.2; ctx.fillStyle = g; ctx.filter = 'blur(2px)'; ctx.fill(); ctx.restore(); }
      ctx.setLineDash([14, 9]); ctx.lineWidth = 3.5;
      for (const [k, col, f] of [[kP, EMB.hot, (y: number) => 1 - machineShare(y)], [kM, COOL, machineShare]] as [number, string, (y: number) => number][]) {
        if (k <= 0) continue; ctx.strokeStyle = col; ctx.globalAlpha = 1; ctx.beginPath();
        for (let x = xp(TODAY); x <= xEnd(k); x += 4) { const yr = X0 + (x - L) / (R - L) * (X1 - X0), y = ys(f(yr)); if (x === xp(TODAY)) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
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
      <rect x={BAND.x} y={Y0 - BAND.h} width={BAND.w} height={BAND.h} fill="none" stroke={WHITE} strokeWidth={1} opacity={0.6} />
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
      {lc && <g opacity={a(lc.laws - 0.2)}><line x1={xp(TODAY) + 10} x2={xp(TODAY) + 10 + (xp(2030) - xp(TODAY) - 10) * snap(u01(t, lc.laws, lc.y2030 + 0.4))} y1={Y0 - 420} y2={Y0 - 420} stroke={EMB.hot} strokeWidth={3} />
        <line x1={xp(2030)} x2={xp(2030)} y1={Y0 - 440} y2={Y0} stroke={EMB.hot} strokeWidth={2} opacity={snap(u01(t, lc.y2030, lc.y2030 + 0.3))} /></g>}
    </svg>
    <Head t={pc ? 'Before superintelligence arrives' : "People's share of all work, 2026 to 2032"} sub={pc ? 'Dec 2026 to 2032' : ''} o={a(at, 0.01)} />
    <Lab x={BAND.x + BAND.w + 20} y={Y0 - BAND.h - 4} t="superintelligence · 2028 or 2029" size={30} />
    <Lab x={BAND.x + BAND.w + 20} y={Y0 - BAND.h + 40} t="this film's premise" size={20} mono c={MIST} />
    {pc && <Lab x={xp(TODAY) - 14} y={Y0 - 150} t="the Pact today:" size={24} o={a(pc.none)} right />}
    {pc && <Lab x={xp(TODAY) - 14} y={Y0 - 116} t="almost none exists" size={24} o={a(pc.none)} right />}
    {lc && <Lab x={xp(TODAY) + 30} y={SH.hi - 58} t="people's share of all work hours" size={24} c={EMB.hot} o={a(at + 0.4)} />}
    {lc && <Lab x={R - 4} y={SH.hi - 58} t="work done by AI and robots" size={24} c={COOL} right o={a(at + 2.6)} />}
    {lc && <Lab x={L - 14} y={SH.hi - 12} t="100%" size={18} mono c={MIST} right o={a(at + 0.4)} />}
    {lc && <Lab x={L - 14} y={SH.lo - 12} t="0%" size={18} mono c={MIST} right o={a(at + 0.4)} />}
    {lc && <Lab x={xp(TODAY) + 20} y={Y0 - 470} t="laws on sharing the gains: passed before 2030" size={30} o={a(lc.laws)} />}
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
