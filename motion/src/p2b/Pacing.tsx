// P2-023b · L47 end "In an economic model published by Anthropic this month, freezing computing power and staff delayed the
// fastest takeoffs by only about three months. Waiting three months before using each new model to build the next delayed
// them by about eight." (span 32.1 -> 46.7, held into the first words of L49).
// Two bars on a linear months axis (0-12). Model results, so the bars are ember outlines with a hatch, never solid: a human
// policy choice (ember) acting on machine progress (the cool zero line = the fastest takeoffs with no pacing). Bar 1 lands on
// "three", bar 2 on "eight". Values drawn at the paper's medians (3.4, 7.9 months), labelled "about 3" / "about 8" as said.
// Source: Jones et al., "Recursive Self-Improvement and the Pace of AI Progress", Anthropic Institute WP 2026-04, Table 1
// (explosive cases, median delay to AECI 300).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../lib/theme';
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, smooth, u01, useT} from './kit';

const AT = 32.1, END = 46.7;
const L = 230, R = 1700, MMAX = 12, AY = 820;                 // axis: 0-12 months, linear
const xm = (m: number) => L + (m / MMAX) * (R - L);
const BARS = [
  {v: 3.4, y: 410, h: 100, label: 'freeze compute and staff', val: 'about 3 months'},
  {v: 7.9, y: 630, h: 100, label: 'wait 3 months before using each new model', val: 'about 8 months'},
];

export const Pacing: React.FC = () => {
  const t = useT(AT);
  const c = {
    model: cue('L47', 'economic'), freeze: cue('L47', 'freezing'), d1: cue('L47', 'delayed', 1), three: cue('L47', 'three', 1),
    wait: cue('L47', 'Waiting'), build: cue('L47', 'build'), eight: cue('L47', 'eight'),
  };
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const grow = [smooth(u01(t, c.d1, c.three)), smooth(u01(t, c.build, c.eight))];
  const lab = [a(c.freeze - 0.1), a(c.wait - 0.1)], val = [a(c.three, 0.3), a(c.eight, 0.3)];
  const axis = smooth(u01(t, AT, AT + 1.2));
  const push = 1 + 0.03 * (t - AT) / (END - AT);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '960px 600px'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="pacing-hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={14} stroke={EMB.hot} strokeWidth={2} opacity={0.8} />
          </pattern>
        </defs>
        {/* the axis: months later, linear */}
        <line x1={L} x2={L + (R - L) * axis} y1={AY} y2={AY} stroke={WHITE} strokeWidth={1.5} />
        {Array.from({length: MMAX + 1}, (_, m) => <g key={m} opacity={smooth(u01(t, AT + 0.1 * m, AT + 0.1 * m + 0.3))}>
          <line x1={xm(m)} x2={xm(m)} y1={AY} y2={AY + (m % 3 === 0 ? 14 : 8)} stroke={MIST} />
          {m % 3 === 0 && <text x={xm(m)} y={AY + 50} fill={MIST} fontSize={28} textAnchor="middle" fontFamily="IBM Plex Mono">{m}</text>}
        </g>)}
        <text x={R} y={AY + 96} fill={MIST} fontSize={28} textAnchor="end" fontFamily="IBM Plex Mono" opacity={axis}>months later</text>
        {/* zero: the fastest takeoffs with no pacing (machine progress, cool) */}
        <line x1={L} x2={L} y1={AY - (AY - 330) * axis} y2={AY} stroke={C.machine_cool} strokeWidth={3} />
        {/* the bars: model results, outline + hatch */}
        {BARS.map((b, i) => { const w = (xm(b.v) - L) * grow[i]; return w > 0.5 && <g key={i}>
          <rect x={L} y={b.y} width={w} height={b.h} fill="url(#pacing-hatch)" />
          <rect x={L + 1.25} y={b.y + 1.25} width={Math.max(0, w - 2.5)} height={b.h - 2.5} fill="none" stroke={EMB.hot} strokeWidth={2.5} />
        </g>; })}
      </svg>
      <Lab x={L - 14} y={296} t="no pacing" size={28} mono c={C.machine_cool} o={a(AT + 0.6)} right />
      {BARS.map((b, i) => <React.Fragment key={i}>
        <Lab x={L} y={b.y - 54} t={b.label} size={34} o={lab[i]} />
        <Lab x={xm(b.v) + 24} y={b.y + b.h / 2 - 26} t={b.val} size={42} o={val[i]} />
      </React.Fragment>)}
    </AbsoluteFill>
    <Head t="How much later the fastest takeoffs arrive" sub="economic model · linear axis" o={a(AT, 0.01)} />
    <Caption t="Median delay in the fastest-takeoff cases · Jones et al., Anthropic Institute Working Paper 2026-04, Table 1 (economic model)" o={a(AT + 0.3)} />
  </AbsoluteFill>;
};
