// C11 (L35 "Nobody can calculate the odds ... We wouldn't accept odds like that for a bridge or an airliner. Those odds are not
// fixed yet."). A linear 0-100% strip, "estimated chance of disaster". Lab leaders who have given a number are named, dated
// marks (verified reports; Hassabis and Altman have given none, so none is drawn). Bridge and airliner land at ~0 on their words,
// each with its source.
// v07 (Geoff review 5, N10: too much black before useful information): the strip is up from the first frame; on "calculate" a
// haze of possible answers covers the whole strip ("no one can calculate it precisely" on "precisely"); the leaders' names land
// on "people running the leading labs", "among the most optimistic" on its words; on "estimates" their marks land and the haze
// closes onto 10-25 % as "one in ten ... one in four" is said. The strip now holds through "Those odds are not fixed yet": the
// band's edges loosen (dashed) and it breathes; the coin follows on "They move ...".
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, IVORY, cue, hash, lin, smooth, snap, useCanvas, useT} from '../sectionB/kit';

const L = 220, R = 1700, Y0 = 470;
const xp = (p: number) => L + (p / 100) * (R - L);
const MARKS: {who: string; when: string; lo: number; hi: number; y: number}[] = [
  {who: 'Dario Amodei, Anthropic', when: 'Oct 2023', lo: 10, hi: 25, y: Y0 + 120},
  {who: 'Elon Musk, xAI', when: 'Mar 2024', lo: 10, hi: 20, y: Y0 + 190},
  {who: 'Dario Amodei, Anthropic', when: 'Sep 2025', lo: 25, hi: 25, y: Y0 + 260},
];

export const OddsStrip: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cCalc = cue('L35', 'calculate'), cPrec = cue('L35', 'precisely'), cPeople = cue('L35', 'people'), cOpt = cue('L35', 'optimistic');
  const cEst = cue('L35', 'estimates'), cOne = cue('L35', 'one'), cFour = cue('L35', 'four', 1, true);
  const cBridge = cue('L35', 'bridge'), cAir = cue('L35', 'airliner'), cFixed = cue('L35', 'not');
  const draw = 1;                                                                // the strip is up from the first frame
  const haze = snap((T - cCalc) / 0.5);
  const close = smooth(lin(T, cEst, cFour));                                     // the haze closes onto the 10-25 % band
  const lo = 0 + 10 * close, hi = 100 - 75 * close;
  const band = smooth(lin(T, cOne, cFour));
  const loose = snap((T - cFixed) / 0.5);                                        // "not fixed yet"
  const breathe = loose * 1.2 * Math.sin((T - cFixed) * 2.4);
  const bLo = 10 - breathe, bHi = 25 + breathe;
  const br = snap((T - cBridge) / 0.3), air = snap((T - cAir) / 0.3);
  const coinA = smooth(lin(T, cOne - 0.6, cOne)) * (1 - 0.0 * haze), skullK = smooth(lin(T, cOne, cFour));
  const canvas = useCanvas((ctx) => {
    if (haze <= 0) return;
    // a haze of possible answers: hairline strokes across the strip, each flickering on its own; it fades as the band takes over
    const a = haze * (1 - smooth(lin(T, cOne - 0.6, cOne))), ep = Math.floor(T / 0.12);
    ctx.fillStyle = IVORY;
    for (let k = 0; k < 360; k++) {
      const u = (k + 0.5) / 360, p = lo + (hi - lo) * u, x = xp(p);
      const h = 26 + 50 * hash(k, ep), al = a * (0.14 + 0.34 * hash(k * 7, ep));   // below the axis, clear of the % labels
      ctx.globalAlpha = al; ctx.fillRect(x - 0.7, Y0 + 14, 1.4, h);
    }
    ctx.globalAlpha = 1;
  }, [T]);
  const nameA = (i: number) => snap((T - cPeople - i * 0.3) / 0.3), valA = (i: number) => snap((T - cEst - 0.2 - i * 0.3) / 0.3);
  const range = (m: typeof MARKS[0]) => m.lo === m.hi ? `${m.lo}%` : `${m.lo}–${m.hi}%`;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {band > 0 && <rect x={xp(bLo)} y={Y0 - 60} width={(xp(bHi) - xp(bLo)) * band} height={MARKS[2].y - Y0 + 100} fill={IVORY} opacity={0.12} />}
      {loose > 0 && <g opacity={loose}>
        <line x1={xp(bLo)} x2={xp(bLo)} y1={Y0 - 60} y2={MARKS[2].y + 40} stroke={K.white} strokeWidth={1.5} strokeDasharray="6 6" />
        <line x1={xp(bHi)} x2={xp(bHi)} y1={Y0 - 60} y2={MARKS[2].y + 40} stroke={K.white} strokeWidth={1.5} strokeDasharray="6 6" />
        <Tag x={xp(40)} y={Y0 - 120} t="not fixed yet" size={30} />
      </g>}
      {/* Geoff 14 Dec (#19, "cook harder"): the odds as the film's own coin. Twenty coins under the strip, one per 5 points of the axis
          (1 coin = a 1-in-20 chance). On "one in ten ... one in four" the first two turn to the skull face, and the next three, the
          10-25 % the leaders disagree over, keep turning, never settling: odds you wouldn't accept for a bridge */}
      {coinA > 0 && <g opacity={coinA}>{Array.from({length: 20}, (_, k) => { const cx = xp(k * 5 + 2.5), cy = Y0 + 50, r = 29;
        const sure = k < 2, open = k >= 2 && k < 5, spin = open ? Math.cos((T - cOne) * (1.3 + 0.37 * k) + k * 1.7) : 1;
        const skull = sure ? skullK > 0.5 : open ? skullK > 0.5 && spin < 0 : false, sx = open && skullK > 0 ? Math.max(0.08, Math.abs(spin)) : 1;
        return <g key={k} transform={`translate(${cx} ${cy}) scale(${sx.toFixed(3)} 1)`}>
          <clipPath id={`coin${k}`}><circle cx={0} cy={0} r={r} /></clipPath>
          <image href={staticFile(skull ? 'coin/tails_patina.png' : 'coin/heads_patina.png')} x={-r} y={-r} width={2 * r} height={2 * r} clipPath={`url(#coin${k})`}
            style={{filter: skull ? 'sepia(0.5) brightness(0.6) contrast(1.35)' : 'sepia(1) saturate(2.4) hue-rotate(-10deg) brightness(0.92) contrast(1.1)'}} />
          <circle cx={0} cy={0} r={r} fill="none" stroke={skull ? '#E46C26' : '#F2D58A'} strokeOpacity={skull ? 0.9 : 0.5} strokeWidth={skull ? 2 : 1.2} /></g>; })}
        <Tag x={xp(100)} y={Y0 + 104} t="1 coin = 5 points: a 1-in-20 chance" size={18} c={K.mist} mono anchor="end" /></g>}
      <line x1={L} x2={L + (R - L) * draw} y1={Y0} y2={Y0} stroke={K.white} strokeWidth={2} />
      {[0, 10, 25, 50, 75, 100].map((p) => draw >= p / 100 && <g key={p}><line x1={xp(p)} x2={xp(p)} y1={Y0} y2={Y0 + 12} stroke={K.mist} /><Tag x={xp(p)} y={Y0 - 18} t={`${p}%`} size={20} c={K.mist} mono anchor="middle" /></g>)}
      <Tag x={L} y={Y0 - 70} t="estimated chance of disaster" size={30} />
      <g opacity={snap((T - cPrec) / 0.3) * (1 - snap((T - cEst) / 0.4))}><Tag x={xp(50)} y={Y0 - 120} t="no one can calculate it precisely" size={30} anchor="middle" /></g>
      {MARKS.map((m, i) => { const n = nameA(i), v = valA(i); if (n <= 0) return null; return <g key={i}>
        <g opacity={v}>
          {m.hi > m.lo && <line x1={xp(m.lo)} x2={xp(m.hi)} y1={m.y} y2={m.y} stroke={K.white} strokeWidth={3} />}
          <rect x={xp(m.lo) - 7} y={m.y - 7} width={14} height={14} fill={K.white} />
          {m.hi > m.lo && <rect x={xp(m.hi) - 7} y={m.y - 7} width={14} height={14} fill={K.white} />}
        </g>
        {/* name first, value appended in place on "estimates" (one text run: nothing moves) */}
        <text x={xp(m.hi) + 24} y={m.y + 9} fontSize={24} fill={K.white} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}} opacity={n}>
          {`${m.who} · ${m.when}`}<tspan opacity={v}>{` · ${range(m)}`}</tspan>
        </text>
      </g>; })}
      <g opacity={snap((T - cOpt) / 0.3)}><text x={1330} y={Y0 + 199} fontSize={22} fill={K.mist} fontFamily={F_MACHINE}>among the most optimistic</text></g>
      {band > 0.98 && <g><Tag x={xp(10)} y={Y0 - 120} t="1 in 10" size={30} anchor="middle" /><Tag x={xp(25)} y={Y0 - 120} t="1 in 4" size={30} anchor="middle" /></g>}
      {br > 0 && <g opacity={br}><circle cx={xp(0)} cy={Y0 + 330} r={8} fill={K.white} /><Tag x={xp(0) + 24} y={Y0 + 338} t="a bridge, as designed: about 1 in 14,000 over 50 years" size={24} /></g>}
      {air > 0 && <g opacity={air}><circle cx={xp(0)} cy={Y0 + 380} r={8} fill={K.white} /><Tag x={xp(0) + 24} y={Y0 + 388} t="an airliner flight: about 1 in 17 million" size={24} /></g>}
      {br > 0 && <g opacity={br}><line x1={xp(0)} x2={xp(0)} y1={Y0} y2={Y0 + 380} stroke={K.white} strokeWidth={1} strokeDasharray="3 5" opacity={0.6} /></g>}
    </Svg>
    <Title t="The odds" sub="lab leaders who have given a number · linear axis" />
    <Caption top t={'Amodei: Logan Bartlett Show, Oct 2023 (as reported); Axios AI+ Summit, Sep 2025 · Musk: Abundance Summit, Mar 2024 · Hassabis and Altman have given no figure\nbridge: Eurocode EN 1990 target reliability β = 3.8 over 50 years ≈ 7×10⁻⁵ · airliner: IATA Safety Report 2024, fatality risk 0.06 per million flights'} />
  </AbsoluteFill>;
};
