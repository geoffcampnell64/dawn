// The Gap Ruler, twice in Part Two, changed each time (plan_P2 037, 040):
// 'pact' L55 end (span 148.4 -> 154.0): linear 2026-2032 axis, "Dec 2026 · today". The technology arrives as the premise's
//   living ink band (2028 or 2029). "Almost none of this exists yet": the Pact's bar at today is a near-empty outline.
//   "in place before the technology arrives": a bracket runs from today to the band's left edge.
// 'laws' L57 end (span 173.8 -> 182.7): the same ruler, now with people's leverage (ember, illustrative) draining as machine
//   work arrives, and the domestic laws' deadline: 2030.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {INKS} from '../abstract/Neural';
import {SimTag} from '../lib/SimTag';                       // G10: premise dates = the film's scenario
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, hash, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const L = 190, R = 1730, Y0 = 700, X0 = 2026, X1 = 2032;
const xp = (x: number) => L + ((x - X0) / (X1 - X0)) * (R - L);
const TODAY = 2026 + 11.5 / 12;
const BAND = {x: xp(2028), w: xp(2030) - xp(2028), h: 230};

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
    // people's leverage (laws stage): ember, high today, draining as the band arrives (illustrative shape)
    if (stage === 'laws') {
      const k = smooth(u01(t, at, at + 1.2));
      ctx.strokeStyle = EMB.hot; ctx.lineWidth = 3; ctx.globalAlpha = k; ctx.beginPath();
      for (let x = xp(TODAY); x <= R; x += 6) { const yr = X0 + (x - L) / (R - L) * (X1 - X0); const lev = 1 / (1 + Math.exp((yr - 2028.9) * 2.6)); const y = Y0 - 40 - 300 * lev; if (x === xp(TODAY)) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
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
      {pc && <g opacity={a(pc.none)}><rect x={xp(TODAY) + 8} y={Y0 - 150} width={34} height={150} fill="none" stroke={WHITE} strokeWidth={1.5} /><rect x={xp(TODAY) + 8} y={Y0 - 8} width={34} height={8} fill={WHITE} /></g>}
      {/* in place before it arrives */}
      {pc && brK > 0 && <g><line x1={xp(TODAY) + 50} x2={xp(TODAY) + 50 + (BAND.x - 12 - xp(TODAY) - 50) * brK} y1={Y0 - 190} y2={Y0 - 190} stroke={WHITE} strokeWidth={3} />
        {brK > 0.98 && <line x1={BAND.x - 12} x2={BAND.x - 12} y1={Y0 - 210} y2={Y0 - 170} stroke={WHITE} strokeWidth={2} />}</g>}
      {/* the domestic laws: before 2030 */}
      {lc && <g opacity={a(lc.laws - 0.2)}><line x1={xp(TODAY) + 10} x2={xp(TODAY) + 10 + (xp(2030) - xp(TODAY) - 10) * snap(u01(t, lc.laws, lc.y2030 + 0.4))} y1={Y0 - 420} y2={Y0 - 420} stroke={EMB.hot} strokeWidth={3} />
        <line x1={xp(2030)} x2={xp(2030)} y1={Y0 - 440} y2={Y0} stroke={EMB.hot} strokeWidth={2} opacity={snap(u01(t, lc.y2030, lc.y2030 + 0.3))} /></g>}
    </svg>
    <Head t={pc ? 'Before it arrives' : 'While people still have leverage'} sub="linear axis" o={a(at, 0.01)} />
    <Lab x={BAND.x + BAND.w + 20} y={Y0 - BAND.h - 4} t="superintelligence · 2028 or 2029" size={30} />
    <Lab x={BAND.x + BAND.w + 20} y={Y0 - BAND.h + 40} t="this film's premise" size={20} mono c={MIST} />
    {pc && <Lab x={xp(TODAY) - 14} y={Y0 - 150} t="the Pact today:" size={24} o={a(pc.none)} right />}
    {pc && <Lab x={xp(TODAY) - 14} y={Y0 - 116} t="almost none exists" size={24} o={a(pc.none)} right />}
    {pc && <Lab x={xp(TODAY) + 52} y={Y0 - 240} t="has to be in place before" size={30} o={a(pc.before + 0.5)} />}
    {lc && <Lab x={xp(TODAY) + 30} y={Y0 - 370} t="people's leverage: their work (illustrative)" size={24} c={EMB.hot} o={a(at + 0.4)} />}
    {lc && <Lab x={xp(TODAY) + 20} y={Y0 - 470} t="laws on sharing the gains: passed before 2030" size={30} o={a(lc.laws)} />}
    <SimTag at={0.3} />
    <Caption t="Premise dates as in Part One (AI Futures Project forecasts, Nov 2026, and the film's simulation). Illustrative." o={a(at, 0.3)} />
  </AbsoluteFill>;
};
