// C11 (L35 "Nobody can calculate the odds ... We wouldn't accept odds like that for a bridge or an airliner. Those odds are not
// fixed yet."). A linear 0-100% strip, "estimated chance of disaster". Lab leaders who have given a number are named, dated
// marks (verified reports; Hassabis and Altman have given none, so none is drawn). Bridge and airliner land at ~0 on their words,
// each with its source.
// v07 (Geoff review 5, N10: too much black before useful information): the strip is up from the first frame; on "calculate" a
// haze of possible answers covers the whole strip ("no one can calculate it precisely" on "precisely"); the leaders' names land
// on "people running the leading labs", "among the most optimistic" on its words; on "estimates" their marks land and the haze
// closes onto 10-25 % as "one in ten ... one in four" is said. The strip now holds through "Those odds are not fixed yet": the
// band's edges loosen (dashed) and it breathes; the coin follows on "They move ...".
// v8 (Geoff, 15 Dec: "include people like Daniel Kokotajlo ... the more dramatic predictions so that we can have the gulf ... further
// into the doom side and have more coins flipping? And can we make those coins look a little bit more real? Just slightly."):
// - on "among the most optimistic" the others who have given a number land below the leaders, one row each, ordered by estimate
//   (v8b: Hinton 10-20 % ... Kokotajlo 70 %, see below): the staircase toward doom is the gulf the narration implies. Each
//   person is ONE coin, flipping, at the middle of their stated range (the range drawn as a line with end marks, as the leaders').
//   On "estimates" they recede so the leaders' 1-in-10 to 1-in-4 leads again. Every figure, its framing and source:
//   motion/src/data/odds_2026.json; the outcomes and sources are on screen in a faint footer (SOURCE_TYPE).
// - the leaders' rows get their coin too (squares at the range ends kept).
// - every coin is now a sprite of THE coin (tools/coin/coin_sprites.py: the same Blender model and its lights, a new orthographic
//   camera 14 deg above it; one end-over-end turn in 48 frames, motion/public/coin/flip/00-47.png), lightly tinted as before
//   (heads warm gold, the skull face dark), so the coins turn with a real rim, edge and highlight.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F_NARRATOR} from '../lib/theme';
import {SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, IVORY, MIST, cue, hash, lin, smooth, snap, useCanvas, useT} from '../sectionB/kit';
import odds from '../data/odds_2026.json';

const L = 220, R = 1700, Y0 = 330;
const xp = (p: number) => L + (p / 100) * (R - L);
type Est = {who: string; role?: string; when: string; lo: number; hi: number};
const label = (m: Est) => (m.role ? `${m.who}, ${m.role.replace(/^CEO, /, '')}` : m.who);
const range = (m: Est) => m.lo === m.hi ? `${m.lo}%` : `${m.lo}–${m.hi}%`;
const LEAD = (odds.leaders as Est[]).map((m, i) => ({...m, y: Y0 + 114 + 36 * i}));
// Geoff (15 Dec, later): "use the odds between 10 and 70%": only the others whose stated range lies within 10-70 % are drawn
// (shown: true in odds_2026.json: Hinton, Bengio, Christiano, Kokotajlo); the survey median, Leike, Tegmark and Yampolskiy stay in the
// data file as research, marked not shown. Four rows now, spaced wider.
const OTHER_Y0 = LEAD[2].y + 142, OTHER_DY = 44;
const OTHERS = (odds.others as (Est & {shown: boolean})[]).filter((m) => m.shown).slice().sort((a, b) => (a.lo + a.hi) - (b.lo + b.hi)).map((m, i) => ({...m, y: OTHER_Y0 + OTHER_DY * i}));
const BRIDGE_Y = LEAD[2].y + 42;

// ---- the coin sprites: frame i = theta 90 + 7.5 i deg (heads square at 0, tails at 24); seen from 14 deg above, heads shows for
// i <= 10 and i >= 35 (sin(theta + 14) > 0) ----
const SPR = 48;
const frameOf = (phi: number) => ((Math.round(phi / (360 / SPR)) % SPR) + SPR) % SPR;
const headsUp = (i: number) => i <= 10 || i >= 35;
const TINT_H = 'sepia(0.85) saturate(1.9) hue-rotate(-10deg) brightness(1.0) contrast(1.08)';
const TINT_T = 'sepia(0.5) saturate(1.2) brightness(0.68) contrast(1.3)';
// phi: degrees turned from heads-square; r: the coin's radius on screen (the sprite frame is 2.16 coin radii across)
const Coin: React.FC<{x: number; y: number; r: number; phi: number; ring?: boolean}> = ({x, y, r, phi, ring}) => {
  const i = frameOf(phi), s = 2 * r * 1.08, h = headsUp(i);
  return <>
    <Img src={staticFile(`coin/flip/${String(i).padStart(2, '0')}.png`)}
      style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, filter: h ? TINT_H : TINT_T}} />
    {ring && <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box',
      border: '2px solid rgba(228,108,38,0.9)'}} />}
  </>;
};

export const OddsStrip: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cCalc = cue('L35', 'calculate'), cPeople = cue('L35', 'people'), cAmong = cue('L35', 'among');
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
  const coinA = smooth(lin(T, cOne - 0.6, cOne)), skullK = smooth(lin(T, cOne, cFour));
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
  // the others: one row each on "among the most optimistic", climbing toward doom; they recede on "estimates" (the leaders lead)
  const othA = (i: number) => snap((T - cAmong - i * 0.25) / 0.3);
  const recede = 1 - 0.45 * smooth(lin(T, cEst, cEst + 0.8));
  const spinOf = (k: number, since: number) => { const u = Math.max(0, T - since);        // degrees: eases up to its own rate
    return (u < 0.6 ? u * u / 1.2 : u - 0.3) * (150 + 140 * hash(k, 3)) + (k % 2 ? 180 : 0); };
  const rowCoinR = 14;
  const rowMarks = (m: Est & {y: number}, o: number, sw: number) => <g opacity={o}>
    {m.hi > m.lo && <line x1={xp(m.lo)} x2={xp(m.hi)} y1={m.y} y2={m.y} stroke={K.white} strokeWidth={sw} />}
    {m.hi > m.lo && <rect x={xp(m.lo) - 6} y={m.y - 6} width={12} height={12} fill={K.white} />}
    {m.hi > m.lo && <rect x={xp(m.hi) - 6} y={m.y - 6} width={12} height={12} fill={K.white} />}
  </g>;
  // label beside the range: to the right, or to the left when it would run off the frame
  const place = (m: Est, txt: string, size: number) => {
    const gap = (m.hi > m.lo ? 20 : rowCoinR + 12), w = txt.length * size * 0.6;
    return xp(m.hi) + gap + w < 1890 ? {x: xp(m.hi) + gap, anchor: 'start' as const} : {x: xp(m.lo) - gap, anchor: 'end' as const};
  };
  const othersSrc = 'others: Hinton: extinction within 30 years, BBC Today, Dec 2024 · Bengio: a catastrophic outcome, ABC News, Jul 2023 · '
    + 'Christiano: future irreversibly messed up within 10 years of powerful AI, LessWrong, Apr 2023 · '
    + 'Kokotajlo: AI goes horribly wrong, NYT Jun 2024, The Diary of a CEO Jul 2026 · Yudkowsky has given no figure';
  const othSrcA = othA(0);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {band > 0 && <rect x={xp(bLo)} y={Y0 - 60} width={(xp(bHi) - xp(bLo)) * band} height={LEAD[2].y - Y0 + 86} fill={IVORY} opacity={0.12} />}
      {loose > 0 && <g opacity={loose}>
        <line x1={xp(bLo)} x2={xp(bLo)} y1={Y0 - 60} y2={LEAD[2].y + 26} stroke={K.white} strokeWidth={1.5} strokeDasharray="6 6" />
        <line x1={xp(bHi)} x2={xp(bHi)} y1={Y0 - 60} y2={LEAD[2].y + 26} stroke={K.white} strokeWidth={1.5} strokeDasharray="6 6" />
      </g>}
      {coinA > 0 && <Tag x={xp(100)} y={Y0 + 82} t="1 coin = 5 points: a 1-in-20 chance" size={17} c={K.mist} mono anchor="end" />}
      <line x1={L} x2={L + (R - L) * draw} y1={Y0} y2={Y0} stroke={K.white} strokeWidth={2} />
      {[0, 10, 25, 50, 75, 100].map((p) => draw >= p / 100 && <g key={p}><line x1={xp(p)} x2={xp(p)} y1={Y0} y2={Y0 + 12} stroke={K.mist} /><Tag x={xp(p)} y={Y0 - 18} t={`${p}%`} size={20} c={K.mist} mono anchor="middle" /></g>)}
      <Tag x={xp(100)} y={Y0 - 58} t="estimated chance of disaster" size={28} anchor="end" />
      {LEAD.map((m, i) => { const n = nameA(i), v = valA(i); if (n <= 0) return null; const txt = `${label(m)} · ${m.when} · ${range(m)}`, pl = place(m, txt, 24);
        return <g key={i}>
          {rowMarks(m, v, 3)}
          {/* name first, value appended in place on "estimates" (one text run: nothing moves) */}
          <text x={pl.x} y={m.y + 8} fontSize={24} fill={K.white} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}} opacity={n} textAnchor={pl.anchor}>
            {`${label(m)} · ${m.when}`}<tspan opacity={v}>{` · ${range(m)}`}</tspan>
          </text>
        </g>; })}
      {OTHERS.some((_, i) => othA(i) > 0) && <g opacity={othA(0) * recede}>
        <Tag x={L} y={OTHER_Y0 - 32} t="others who have given a number from 10 to 70 %, by estimate" size={18} c={K.mist} mono />
        {/* the gulf: from the leaders' 1 in 4 out to the highest estimate */}
        <line x1={xp(25)} x2={xp(25)} y1={LEAD[2].y + 26} y2={OTHERS[OTHERS.length - 1].y + 16} stroke={K.mist} strokeWidth={1} strokeDasharray="2 6" opacity={0.7} />
      </g>}
      {OTHERS.map((m, i) => { const a = othA(i); if (a <= 0) return null; const txt = `${m.who} · ${m.when} · ${range(m)}`, pl = place(m, txt, 22);
        return <g key={m.who} opacity={recede}>
          {rowMarks(m, a, 2)}
          <text x={pl.x} y={m.y + 8} fontSize={22} fill={K.white} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}} opacity={a} textAnchor={pl.anchor}>{txt}</text>
        </g>; })}
      {band > 0.98 && <g><Tag x={xp(10)} y={Y0 - 58} t="1 in 10" size={30} anchor="middle" /><Tag x={xp(25)} y={Y0 - 58} t="1 in 4" size={30} anchor="middle" /></g>}
      {br > 0 && <g opacity={br}><line x1={xp(0)} x2={xp(0)} y1={Y0} y2={BRIDGE_Y} stroke={K.white} strokeWidth={1} strokeDasharray="3 5" opacity={0.6} />
        <circle cx={xp(0)} cy={BRIDGE_Y} r={7} fill={K.white} />
        <text x={xp(0) + 22} y={BRIDGE_Y + 8} fontSize={22} fill={K.white} fontFamily={F_NARRATOR} fontWeight={300} style={{fontStretch: '125%'}}>
          {'a bridge, as designed: about 1 in 14,000 over 50 years'}<tspan opacity={air}>{'  ·  an airliner flight: about 1 in 17 million'}</tspan>
        </text></g>}
    </Svg>
    {/* the coins: sprites of the film's coin. The strip (one coin per 5 points): on "one in ten ... one in four" the first two turn
        over to the skull face and stay; the next three, the 10-25 % the leaders disagree over, keep turning, never settling */}
    {coinA > 0 && <AbsoluteFill style={{opacity: coinA}}>{Array.from({length: 20}, (_, k) => {
      const sure = k < 2, open = k >= 2 && k < 5;
      const phi = sure ? 180 * skullK : open ? spinOf(k, cOne) - (k % 2 ? 180 : 0) : 0;
      return <Coin key={k} x={xp(k * 5 + 2.5)} y={Y0 + 40} r={22} phi={phi} ring={sure && skullK > 0.98} />; })}</AbsoluteFill>}
    {LEAD.map((m, i) => { const v = valA(i); return v > 0 && <AbsoluteFill key={`lc${i}`} style={{opacity: v}}>
      <Coin x={xp((m.lo + m.hi) / 2)} y={m.y} r={rowCoinR} phi={spinOf(20 + i, cEst + 0.2 + i * 0.3)} /></AbsoluteFill>; })}
    {OTHERS.map((m, i) => { const a = othA(i); return a > 0 && <AbsoluteFill key={`oc${i}`} style={{opacity: a * (0.35 + 0.65 * recede)}}>
      <Coin x={xp((m.lo + m.hi) / 2)} y={m.y} r={rowCoinR} phi={spinOf(30 + i, cAmong + i * 0.25)} /></AbsoluteFill>; })}
    <Title t="The odds" sub="lab leaders and others who have given a number · linear axis" />
    <Caption top t={'Amodei: Logan Bartlett Show, Oct 2023 (as reported); Axios AI+ Summit, Sep 2025 · Musk: Abundance Summit, Mar 2024 · Hassabis and Altman have given no figure\nbridge: Eurocode EN 1990 target reliability β = 3.8 over 50 years ≈ 7×10⁻⁵ · airliner: IATA Safety Report 2024, fatality risk 0.06 per million flights'} />
    {othSrcA > 0 && <div style={{position: 'absolute', left: 110, top: OTHERS[OTHERS.length - 1].y + 40, maxWidth: 1700, ...SOURCE_TYPE, lineHeight: 1.35, color: MIST,
      whiteSpace: 'pre-wrap', opacity: SOURCE_TYPE.opacity * othSrcA * SOURCE_RECEDE(T - cAmong)}}>{othersSrc}</div>}
  </AbsoluteFill>;
};
