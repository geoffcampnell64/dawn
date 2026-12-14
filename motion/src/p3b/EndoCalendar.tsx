// L79 "... in many countries it still takes seven to ten years to diagnose. Through those years they're often told the pain is
// normal. With an AI that takes those symptoms seriously at the first visit, and biological models built on women's own data, that
// wait falls to months." (Review 5, N42: not a PowerPoint chart.) One woman's years as a calendar: a month per box, ten rows.
// Each month her pain comes back (ember); each appointment is a ringed month with what she was told, all dismissed, until surgery
// finds endometriosis in year 8. Then the AI version: one year, first visit taken seriously, a diagnosis in months (cool).
// The visits are illustrative of the pattern reported in studies (e.g. Agarwal et al., AJOG 2019).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {EMBER, Head, MIST, PAPER, Source, fade, snap, useS} from './kit';

const useT = (_at: number) => useS();
const COOL = '#9FE8FF';
const CX = 230, CY = 250, CW = 52, CHt = 46, GX = 8, GY = 12;          // calendar cell geometry: 12 columns x 10 rows
const DIAG = 7 * 12 + 2;                                                // diagnosed in year 8, month 3 (index)
// appointments: [month index, what she was told]
const VISITS: [number, string][] = [
  [2, '"period pain is normal"'], [9, '"take painkillers"'], [19, '"probably a stomach bug"'], [27, '"it\'s stress"'],
  [37, '"try the pill"'], [46, 'scan: "all clear"'], [58, '"normal for some women"'], [71, 'referred · 9-month wait'], [DIAG, 'keyhole surgery: endometriosis'],
];
const cell = (m: number) => ({x: CX + (m % 12) * (CW + GX), y: CY + Math.floor(m / 12) * (CHt + GY)});
const MONTHS = 'JFMAMJJASOND';

export const EndoCalendar: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const grid = fade(s, 119.65, 120.2);
  const sweep = Math.max(0, Math.min(120, (s - 119.75) / 1.5 * 120));    // months shown with pain (all ten years)
  const vis = (i: number) => fade(s, 122.1 + i * 0.27, 122.35 + i * 0.27);
  const diag = fade(s, 124.6, 125.0);
  const ai = fade(s, 125.4, 125.9), m1 = fade(s, 126.2, 126.6), m2 = fade(s, 128.8, 129.2), m4 = fade(s, 131.55, 131.9);
  const dimL = 1 - 0.45 * ai;
  // the AI panel: one year, 4 x 3 boxes
  const AX = 1380, AY = 300, AW = 92, AH = 70;
  const acell = (m: number) => ({x: AX + (m % 4) * (AW + 12), y: AY + Math.floor(m / 4) * (AH + 16)});
  return <AbsoluteFill style={{background: '#000'}}>
    <Head t="Waiting for a diagnosis" sub="endometriosis · about 1 in 10 women of reproductive age" o={fade(s, 119.65, 120.1)} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="diaryPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2C241D" /><stop offset="1" stopColor="#17120E" /></linearGradient></defs>
      <g opacity={dimL}>
        {/* month letters and year labels */}
        {Array.from({length: 12}, (_, c) => <text key={c} x={CX + c * (CW + GX) + CW / 2} y={CY - 14} fill={MIST} fontFamily={F_MACHINE} fontSize={16} textAnchor="middle" opacity={grid}>{MONTHS[c]}</text>)}
        {Array.from({length: 10}, (_, r) => <text key={r} x={CX - 16} y={CY + r * (CHt + GY) + CHt / 2 + 6} fill={r >= 7 ? PAPER : MIST} fontFamily={F_MACHINE} fontSize={18} textAnchor="end" opacity={grid}>year {r + 1}</text>)}
        {Array.from({length: 120}, (_, m) => {
          const {x, y} = cell(m), shown = m < sweep, after = m > DIAG;
          const pain = shown && !(after && diag > 0) ? 1 : 0;
          return <g key={m} opacity={grid}>
            {/* sparkle (#58): ten years of a worn appointment diary: each month a page (warm paper-dark, lit from the top, one faint ruled
                line), the pain written in on it as a slanted ember stroke, the way a symptom diary is kept */}
            <rect x={x} y={y} width={CW} height={CHt} rx={5} fill={after && diag > 0 ? '#101010' : 'url(#diaryPage)'} stroke="#4a3e34" strokeWidth={1} />
            {!(after && diag > 0) && <line x1={x + 5} x2={x + CW - 5} y1={y + CHt * 0.42} y2={y + CHt * 0.42} stroke="#C9B9A2" strokeOpacity={0.12} />}
            {pain > 0 && <rect x={x + 6} y={y + CHt - 15} width={(CW - 12) * (0.45 + 0.5 * ((m * 7) % 5) / 4)} height={7} rx={3.5} fill={EMBER} opacity={0.55 + 0.45 * ((m * 3) % 4) / 3}
              transform={`rotate(${(((m * 11) % 7) - 3) * 0.9} ${x + CW / 2} ${y + CHt - 11})`} />}
          </g>;
        })}
        {/* the appointments: a ring on the month, and what she was told at the end of that row */}
        {VISITS.map(([m, txt], i) => { const o = i < VISITS.length - 1 ? vis(i) : diag, {x, y} = cell(m), last = i === VISITS.length - 1;
          const row = Math.floor(m / 12), sameRow = VISITS.filter(([q]) => Math.floor(q / 12) === row), k = sameRow.findIndex(([q]) => q === m);
          return <g key={m} opacity={o}>
            <rect x={x - 3} y={y - 3} width={CW + 6} height={CHt + 6} rx={7} fill={last ? 'rgba(228,108,38,0.35)' : 'none'} stroke={last ? EMBER : PAPER} strokeWidth={2.5} />
            <text x={CX + 12 * (CW + GX) + 14 + k * 0} y={y + CHt / 2 + 7 + (sameRow.length > 1 ? (k - (sameRow.length - 1) / 2) * 25 : 0)} fill={last ? EMBER : PAPER} fontFamily={F_NARRATOR} fontSize={20} fontWeight={300}>{txt}</text>
          </g>; })}
      </g>
      {/* the AI version */}
      <g opacity={ai}>
        {Array.from({length: 12}, (_, m) => { const {x, y} = acell(m), done = m > 3 && m4 > 0;
          return <rect key={m} x={x} y={y} width={AW} height={AH} rx={6} fill={done ? '#0b0f12' : '#0f1418'} stroke="#2b3a44" strokeWidth={1} />; })}
        {[[0, m1, 'first visit: every symptom, taken seriously'], [1, m2, 'tests read by models built on women\'s own data'], [3, m4, 'diagnosed']].map(([m, o, txt], i) => {
          const {x, y} = acell(m as number);
          return <g key={i} opacity={o as number}>
            <rect x={x - 3} y={y - 3} width={AW + 6} height={AH + 6} rx={8} fill={i === 2 ? 'rgba(159,232,255,0.3)' : 'none'} stroke={COOL} strokeWidth={2.5} />
          </g>; })}
      </g>
    </svg>
    {/* AI panel text (fixed column) */}
    <div style={{position: 'absolute', left: 1380, top: 236, fontFamily: F_MACHINE, fontSize: 20, color: COOL, opacity: ai}}>with an AI at the first visit · forecast</div>
    <div style={{position: 'absolute', left: 1380, top: 580, width: 440, fontFamily: F_MACHINE, fontSize: 20, lineHeight: 1.5, color: PAPER}}>
      <div style={{opacity: m1}}><span style={{color: COOL}}>month 1</span> · every symptom taken seriously</div>
      <div style={{opacity: m2}}><span style={{color: COOL}}>month 2</span> · tests read by models built on women's own data</div>
      <div style={{opacity: m4}}><span style={{color: COOL}}>month 4</span> · diagnosed</div>
    </div>
    <div style={{position: 'absolute', left: 1380, top: 760, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 64, color: COOL, opacity: m4}}>months</div>
    <div style={{position: 'absolute', left: CX, top: CY + 10 * (CHt + GY) + 8, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: PAPER, opacity: fade(s, 120.4, 120.9) * dimL}}>7 to 10 years</div>
    <div style={{position: 'absolute', left: CX + 330, top: CY + 10 * (CHt + GY) + 22, fontFamily: F_MACHINE, fontSize: 20, color: MIST, opacity: fade(s, 120.4, 120.9) * dimL}}>one box = one month of her life</div>
    <Source t="WHO fact sheet: endometriosis (2023) · delay as reported in many countries (e.g. Agarwal et al., AJOG 2019) · one woman's visits, illustrative · 'months' is this film's forecast"  dark />
  </AbsoluteFill>;
};
