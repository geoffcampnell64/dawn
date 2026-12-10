// SCRATCH (docs/novelty_audit.md §3 #4): P2-004..006 under L39 as A LINEAGE WITH A SHRINKING REVIEW. Not the film's shot.
// "...people review a small sample of what it produces. If its goals have drifted slightly ... that drift is built into everything
// it hands down ... Each generation arrives faster than any team of people can check the last." (Part s 21.6 -> 49)
// A linear time axis across 2027-28. Generations (the film's living minds) arrive at shrinking intervals (months -> weeks).
// Under each: what it produces (cool, growing) and what people review (warm, the SAME size every time), so the checked share
// collapses. The goal line (DRIFT ink) slips a little further from the makers' intent (warm dashed) at each hand-down. ILLUSTRATIVE.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, W, H} from '../../src/lib/theme';
import {buildMind} from '../../src/abstract/Neural';
import {driftIndex, drawWith} from '../../src/p2a/Takeoff';
import {Caption, DRIFT, EMB, smooth, snap, u01} from '../../src/p2a/kit';

const AT = 21.6;
const MON = [0, 5, 8.5, 11, 12.8, 14.1, 15.0, 15.65, 16.1];          // months from Jan 2027 (illustrative)
const BORN = [21.6, 22.4, 32.9, 33.6, 34.3, 34.9, 35.4, 35.85, 36.25];   // Part s: the accelerating run lands on "Each generation arrives faster ... check the last"
const NG = MON.length;
const AX0 = 170, AX1 = 1750, AY = 940, PXM = (AX1 - AX0) / 18;
const gx = (i: number) => AX0 + MON[i] * PXM;
const OUT = Array.from({length: NG}, (_, i) => 64 * Math.pow(1.31, i)), REV = 11;
const DR = [0, 4, 9, 15, 22, 30, 39, 49, 60], IY = 236;
const COOL = '#3FA7C9', COOL_G = '#8FE3FF', MIST = '#A8895C', WHITE = '#F5E6DE', STEEL = '#AFB7C2';

export const Lineage: React.FC = () => {
  const t = AT + useCurrentFrame() / FPS;
  const minds = useMemo(() => MON.map((_, i) => buildMind(4100 + i * 977, 520, 900, 70, true)), []);
  const dIdx = useMemo(() => minds.map(driftIndex), [minds]);
  const ref = React.useRef<HTMLCanvasElement>(null);
  const born = BORN.map((b) => snap(u01(t, b, b + 0.35)));
  React.useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < NG; i++) if (born[i] > 0) drawWith(ctx, minds[i], dIdx[i], i > 0, 8 + t + i * 1.7, gx(i), IY + DR[i], (44 - 2.4 * i) * born[i]);
  }, [t]); // eslint-disable-line
  const ax = snap(u01(t, AT, AT + 0.6));
  const ticks = [[0, 'Jan 2027'], [6, 'Jul 2027'], [12, 'Jan 2028'], [18, 'Jul 2028']] as const;
  const gaps: [number, string][] = [[0, '5 months'], [1, '3½ months'], [2, '2½ months'], [7, '2 weeks']];
  const last = born.reduce((k, b, i) => (b > 0 ? i : k), 0);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * u01(t, AT, 49)})`, transformOrigin: '60% 55%'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* the makers' intent: warm (people), dashed reference */}
        <line x1={AX0 - 60} x2={AX1 + 30} y1={IY} y2={IY} stroke={EMB.hot} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.75 * ax} />
        <text x={AX0 - 60} y={IY - 74} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={22} opacity={ax}>what its makers intended</text>
        {/* bars: output (cool) with the people's review (warm) at its foot; hairline down from each mind */}
        {MON.map((_, i) => born[i] > 0 && <g key={i} opacity={born[i]}>
          <line x1={gx(i)} x2={gx(i)} y1={IY + DR[i] + 46} y2={AY - OUT[i] * born[i] - 6} stroke={STEEL} strokeWidth={1} opacity={0.22} />
          <rect x={gx(i) - 10} y={AY - OUT[i] * born[i]} width={20} height={OUT[i] * born[i]} fill={COOL} opacity={0.85} />
          <rect x={gx(i) - 10} y={AY - REV} width={20} height={REV} fill={EMB.hot} />
        </g>)}
        {/* the drift: the model's goal (DRIFT ink) slips a little further at each hand-down */}
        <polyline points={MON.slice(0, last + 1).map((_, i) => `${gx(i)},${IY + DR[i]}`).join(' ')} fill="none" stroke={DRIFT} strokeWidth={2} opacity={0.9} />
        {/* hand-downs: small arcs gen i -> i+1 */}
        {MON.slice(0, last).map((_, i) => { const a = gx(i), b = gx(i + 1), h = Math.min(70, (b - a) * 0.45); return <path key={i} d={`M ${a + 8} ${IY + DR[i] - 40} Q ${(a + b) / 2} ${IY + DR[i] - 40 - h} ${b - 6} ${IY + DR[i + 1] - 36}`} fill="none" stroke={STEEL} strokeWidth={1} opacity={0.5 * born[i + 1]} />; })}
        <text x={(gx(0) + gx(1)) / 2} y={IY - 92} fill={STEEL} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle" opacity={0.8 * born[1]}>trains</text>
        {/* intervals, months -> weeks */}
        {gaps.map(([i, s]) => born[i + 1] > 0 && <g key={i} opacity={born[i + 1]}>
          <line x1={gx(i)} x2={gx(i + 1)} y1={AY + 58} y2={AY + 58} stroke={WHITE} strokeWidth={1} opacity={0.6} />
          <line x1={gx(i)} x2={gx(i)} y1={AY + 52} y2={AY + 64} stroke={WHITE} opacity={0.6} /><line x1={gx(i + 1)} x2={gx(i + 1)} y1={AY + 52} y2={AY + 64} stroke={WHITE} opacity={0.6} />
          <text x={i === 7 ? gx(i + 1) + 12 : (gx(i) + gx(i + 1)) / 2} y={AY + 66} fill={WHITE} fontFamily={F_MACHINE} fontSize={20} textAnchor={i === 7 ? 'start' : 'middle'} dy={i === 7 ? 0 : 26}>{s}</text>
        </g>)}
        {/* time axis */}
        <g opacity={ax}>
          <line x1={AX0} x2={AX1} y1={AY} y2={AY} stroke={MIST} strokeWidth={1} />
          {ticks.map(([m, s]) => <g key={m}><line x1={AX0 + m * PXM} x2={AX0 + m * PXM} y1={AY} y2={AY + 10} stroke={MIST} />
            <text x={AX0 + m * PXM} y={AY + 34} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{s}</text></g>)}
        </g>
        {/* direct labels on the newest generation */}
        <g opacity={smooth(u01(t, BORN[NG - 1], BORN[NG - 1] + 0.6))}>
          <text x={gx(NG - 1) + 30} y={AY - OUT[NG - 1] + 22} fill={COOL_G} fontFamily={F_MACHINE} fontSize={22}>what it produces</text>
          <line x1={gx(NG - 1) + 14} x2={gx(NG - 1) + 26} y1={AY - 6} y2={AY - 6} stroke={EMB.hot} />
          <text x={gx(NG - 1) + 30} y={AY - 30} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={22}>what people review:</text>
          <text x={gx(NG - 1) + 30} y={AY - 2} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={22}>the same each time</text>
          <text x={gx(NG - 1) + 40} y={IY + DR[NG - 1] + 8} fill={DRIFT} fontFamily={F_MACHINE} fontSize={22}>its goals,</text>
          <text x={gx(NG - 1) + 40} y={IY + DR[NG - 1] + 36} fill={DRIFT} fontFamily={F_MACHINE} fontSize={22}>a little further off</text>
        </g>
      </svg>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>Each new model is trained by the one before it</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>illustrative · one mind = one generation · bars: its output (cool) and the part people review (warm)</div>
    </div>
    <Caption t="Illustrative, not simulation output: generation spacing, output sizes and drift are drawn to show the argument (generations arrive faster; the review stays the same size)" />
  </AbsoluteFill>;
};
