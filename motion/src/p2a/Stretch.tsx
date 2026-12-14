// P2-002 (NEXT_IN ≈ 5.70 -> 10.6) · L39 "It's 2027, and the most dangerous stretch comes first." Replaces the Part One campus
// clip (audit R1: no clip reuse). A linear year line from today (Dec 2026) to 2040, the run-threads' axis; "2027" lands on its
// word over its year; on "the most dangerous stretch" the first stretch, the takeoff (2027-28), heats to heat-red (solid; no hatch, G1);
// on "comes first" generation 1 of the takeoff appears inside it and the camera dives into it, landing on P2-003's first frame
// (the same mind at the same place and size), so the Minds shot continues the move.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {buildMind, drawMind} from '../abstract/Neural';
import {MIST, W2, WHITE, smooth, u01} from './kit';
import {SimTag} from '../lib/SimTag';                       // G10: the premise dates are the film's scenario

const C_2027 = W2(6.83), C_MOST = W2(8.27), C_STRETCH = W2(8.99), C_FIRST = W2(9.71), END = W2(10.6);   // 12 Dec pacing: old Part times through W2
const X0 = 210, X1 = 1710, Y = 640, TODAY = 2026 + 11.5 / 12, YEND = 2041;
const xp = (y: number) => X0 + (y - TODAY) / (YEND - TODAY) * (X1 - X0);
export const STRETCH_Y = Y, STRETCH_TODAY = TODAY, stretchX = xp;   // the Part Two card's ruler lands on this line (p2a/Card ExitRuler)
const HEAT = '#C4402F';
// P2-003's first frame: generation 1 at (W/2, H/2 + 20), R = 175 * 2.1 * 1.18
const R_END = 175 * 2.1 * 1.18, MX = (xp(2027) + xp(2029)) / 2, MY = Y - 120, R0 = 58;

export const Stretch: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const mind = useMemo(() => buildMind(4100, Math.round(300 + 175 * 3.4), Math.round(600 + 175 * 6), 70, true), []);
  // the dive: scale about the mind so it lands centred at R_END exactly at END
  const dv = u01(t, C_FIRST + 0.15, END), e = dv * dv * (3 - 2 * dv);
  const S = Math.exp(Math.log(R_END / R0) * e), cx = MX + (W / 2 - MX) * e, cy = MY + (H / 2 + 20 - MY) * e;
  const tr = (x: number, y: number) => ({x: (x - MX) * S + cx, y: (y - MY) * S + cy});
  const ax = 1, yr =   // 12 Dec match cut: the card's ruler becomes this line, so it is up from the first frame (was a 0.5 s draw-in)
    smooth(u01(t, C_2027, C_2027 + 0.45));
  const band = smooth(u01(t, C_STRETCH - 0.3, C_STRETCH + 0.5)), mo = smooth(u01(t, C_FIRST - 0.35, C_FIRST + 0.1));
  const lab = smooth(u01(t, C_MOST, C_MOST + 0.4)) * (1 - smooth(u01(t, C_FIRST + 0.25, C_FIRST + 0.55)));
  const fade = 1 - smooth(u01(t, C_FIRST + 0.2, C_FIRST + 0.6));                // the year line clears as the dive starts
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // the takeoff stretch: heat-red, a solid glow rising from the line (11 Dec, G1: the hatch is gone)
    if (band > 0) {
      const a = tr(xp(2027), Y - 170), b = tr(xp(2029), Y);
      ctx.globalAlpha = 1 - e;
      ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, (b.x - a.x) * band, b.y - a.y); ctx.clip();
      const g = ctx.createLinearGradient(0, a.y, 0, b.y); g.addColorStop(0, 'rgba(196,64,47,0)'); g.addColorStop(1, 'rgba(196,64,47,0.55)');
      ctx.fillStyle = g; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
      ctx.restore(); ctx.globalAlpha = 1 - e;
      ctx.fillStyle = HEAT; ctx.fillRect(a.x, b.y - 3 * Math.min(S, 3), (b.x - a.x) * band, 3 * Math.min(S, 3)); ctx.globalAlpha = 1;
    }
    // generation 1, alive, inside the stretch (same mind and clock as P2-003: s = t + 8)
    if (mo > 0) { ctx.globalAlpha = mo; drawMind(ctx, mind, t + 8, cx, cy, R0 * S); ctx.globalAlpha = 1; }
  }, [f, mind]); // eslint-disable-line
  const p0 = tr(X0, Y), p1 = tr(X1, Y);
  const ticks = Array.from({length: 14}, (_, k) => 2027 + k);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ax * fade}}>
      <line x1={p0.x} x2={p0.x + (p1.x - p0.x) * ax} y1={p0.y} y2={p1.y} stroke={MIST} strokeWidth={1.2} />
      {ticks.map((y) => { const p = tr(xp(y), Y); return <g key={y}><line x1={p.x} x2={p.x} y1={p.y} y2={p.y + 10} stroke={MIST} />
        {(y % 2 === 1 || y === 2040) && <text x={p.x} y={p.y + 38} fill={MIST} fontFamily={F_MACHINE} fontSize={22} textAnchor="middle">{y}</text>}</g>; })}
      <line x1={tr(xp(TODAY), Y).x} x2={tr(xp(TODAY), Y).x} y1={Y - 26} y2={Y + 10} stroke={WHITE} strokeWidth={2} />
      <text x={tr(xp(TODAY), Y).x - 8} y={Y + 70} fill={WHITE} fontFamily={F_MACHINE} fontSize={22} textAnchor="end">today</text>
    </svg>
    {/* "2027" lands on its word, over its year */}
    <div style={{position: 'absolute', left: tr(xp(2027), Y).x - 6, top: Y - 330, fontFamily: F_NARRATOR, fontSize: 112, fontWeight: 600, letterSpacing: '0.02em',
      color: WHITE, opacity: yr * fade, transform: `translateY(${(1 - yr) * 14}px)`}}>2027</div>
    <div style={{position: 'absolute', left: tr(xp(2029), Y).x + 18, top: Y - 70, fontFamily: F_MACHINE, fontSize: 26, color: '#E8806E', opacity: lab, whiteSpace: 'nowrap'}}>
      the takeoff: the most dangerous stretch</div>
    <SimTag at={C_2027 - at} />
  </AbsoluteFill>;
};
