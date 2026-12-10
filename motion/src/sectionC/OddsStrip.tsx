// C11 (L35 "Nobody can calculate the odds ... We wouldn't accept odds like that for a bridge or an airliner.").
// A linear 0-100% strip, "estimated chance of disaster", draws on the opening words. On "estimates": named, dated marks,
// only for lab leaders who have given a number (verified reports; Hassabis and Altman have given none, so none is drawn).
// The 10-25% band builds from "one in ten" to "four" and is held. Bridge and airliner land at ~0 on their words, each with
// its source.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, cue, lin, smooth, snap, useT} from '../sectionB/kit';

const L = 220, R = 1700, Y0 = 470;
const xp = (p: number) => L + (p / 100) * (R - L);
const MARKS: {who: string; when: string; lo: number; hi: number; y: number}[] = [
  {who: 'Dario Amodei, Anthropic', when: 'Oct 2023', lo: 10, hi: 25, y: Y0 + 120},
  {who: 'Elon Musk, xAI', when: 'Mar 2024', lo: 10, hi: 20, y: Y0 + 190},
  {who: 'Dario Amodei, Anthropic', when: 'Sep 2025', lo: 25, hi: 25, y: Y0 + 260},
];

export const OddsStrip: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cPrec = cue('L35', 'precisely', 1, true), cEst = cue('L35', 'estimates'), cOne = cue('L35', 'one'), cFour = cue('L35', 'four', 1, true);
  const cBridge = cue('L35', 'bridge'), cAir = cue('L35', 'airliner');
  const draw = smooth(lin(T, t0 + 0.1, cPrec));
  const band = smooth(lin(T, cOne, cFour));
  const br = snap((T - cBridge) / 0.3), air = snap((T - cAir) / 0.3);
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      {band > 0 && <rect x={xp(10)} y={Y0 - 60} width={(xp(25) - xp(10)) * band} height={MARKS[2].y - Y0 + 100} fill="#F5E6DE" opacity={0.1} />}
      <line x1={L} x2={L + (R - L) * draw} y1={Y0} y2={Y0} stroke={K.white} strokeWidth={2} />
      {[0, 10, 25, 50, 75, 100].map((p) => draw >= p / 100 && <g key={p}><line x1={xp(p)} x2={xp(p)} y1={Y0} y2={Y0 + 12} stroke={K.mist} /><Tag x={xp(p)} y={Y0 - 18} t={`${p}%`} size={20} c={K.mist} mono anchor="middle" /></g>)}
      <g opacity={snap((T - t0 - 0.4) / 0.4)}><Tag x={L} y={Y0 - 70} t="estimated chance of disaster" size={30} /></g>
      {MARKS.map((m, i) => { const a = snap((T - cEst - i * 0.3) / 0.3); if (a <= 0) return null; return <g key={i} opacity={a}>
        {m.hi > m.lo && <line x1={xp(m.lo)} x2={xp(m.hi)} y1={m.y} y2={m.y} stroke={K.white} strokeWidth={3} />}
        <rect x={xp(m.lo) - 7} y={m.y - 7} width={14} height={14} fill={K.white} />
        {m.hi > m.lo && <rect x={xp(m.hi) - 7} y={m.y - 7} width={14} height={14} fill={K.white} />}
        <Tag x={xp(m.hi) + 24} y={m.y + 9} t={`${m.who} · ${m.when} · ${m.lo === m.hi ? `${m.lo}%` : `${m.lo}–${m.hi}%`}`} size={24} />
      </g>; })}
      {band > 0.98 && <g><Tag x={xp(10)} y={Y0 - 120} t="1 in 10" size={30} anchor="middle" /><Tag x={xp(25)} y={Y0 - 120} t="1 in 4" size={30} anchor="middle" /></g>}
      {br > 0 && <g opacity={br}><circle cx={xp(0)} cy={Y0 + 380} r={8} fill={K.white} /><Tag x={xp(0) + 24} y={Y0 + 388} t="a bridge, as designed: about 1 in 14,000 over 50 years" size={24} /></g>}
      {air > 0 && <g opacity={air}><circle cx={xp(0)} cy={Y0 + 440} r={8} fill={K.white} /><Tag x={xp(0) + 24} y={Y0 + 448} t="an airliner flight: about 1 in 17 million" size={24} /></g>}
      {br > 0 && <g opacity={br}><line x1={xp(0)} x2={xp(0)} y1={Y0} y2={Y0 + 440} stroke={K.white} strokeWidth={1} strokeDasharray="3 5" opacity={0.6} /></g>}
    </Svg>
    <Title t="The odds" sub="lab leaders who have given a number · linear axis" />
    <Caption t={'Amodei: Logan Bartlett Show, Oct 2023 (as reported); Axios AI+ Summit, Sep 2025 · Musk: Abundance Summit, Mar 2024 · Hassabis and Altman have given no figure\nbridge: Eurocode EN 1990 target reliability β = 3.8 over 50 years ≈ 7×10⁻⁵ · airliner: IATA Safety Report 2024, fatality risk 0.06 per million flights'} />
  </AbsoluteFill>;
};
