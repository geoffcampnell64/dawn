// L75 "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision and release males that
// produce no offspring, so the population shrinks with every generation."
// Footage: Geoff's supplied Debug clips only (F09a/b/c, 11 Dec), all at normal speed except F09c at 0.96 (paced VO, 12 Dec) (Review 6: no other larvae footage; nothing
// after the release shot but the chart). Every phrase changes the picture:
//   "raise mosquitoes by the million"  -> the larval tray + an adult emerging (F09a), a cage of millions (F09b); a count of males raised and released runs to Debug's real Fresno 2018 total (14.4 million)
//   "sort out the males with machine vision" -> machine vision (minds' inks) snaps onto adults in the cage (F09b), male/female (illustrative)
//   "release males that produce no offspring" -> (sorted: females drop out, males tagged release) a release tube in a street (F09c);
//     "their eggs never hatch"
//   "so the population shrinks with every generation" -> MEASURED (Geoff 11 Dec, viz_audit A1): weekly female Ae. aegypti per trap
//   through the 2018 season, the three release neighbourhoods vs the three untreated ones, from the paper's own Source Data
//   (Crawford et al., Nature Biotechnology 2020; tools/data/p3_fresno_traps.py -> data/fresno2018.json). Both solid (measured, no
//   SIMULATION tag); the untreated line rides the season to ~16, the release line stays near 1; the published peak suppression,
//   -95.5% (two-week window, 95% CI 93.7-97.0, Suppl. Table 5), brackets mid-July, where our re-computation from the raw counts gives 95.4%.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Clip, Lab, MIST, PAPER, Source, fade, smooth, snap, u01, useLive, useS} from './kit';
import {toNew} from './time';
import fres from './data/fresno2018.json';

// mosquitoes in the cage mid-shot of F09b (clip 1.08-2.2 s, a near-static frame; 1920 x 1080), and the class the overlay gives each.
// Females carry the red blood meal; the overlay is illustrative of Debug's machine-vision sex sorting.
const P = [
  {x: 890, y: 540, w: 150, h: 120, m: false}, {x: 255, y: 570, w: 140, h: 115, m: false}, {x: 470, y: 380, w: 150, h: 120, m: true},
  {x: 1300, y: 430, w: 150, h: 120, m: true}, {x: 1610, y: 520, w: 140, h: 115, m: true}, {x: 1080, y: 300, w: 130, h: 110, m: true},
];
// the measured season: weekly means per trap (null = no valid collections that week)
type Wk = {week: string; treated: number | null; untreated: number | null};
const mhash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const WEEKS = (fres as {weeks: Wk[]}).weeks.filter((x) => x.week >= '2018-04-02');
const day = (d: string) => (Date.parse(d) - Date.parse('2018-04-01')) / 864e5;   // days from 1 Apr 2018
const D1 = day('2018-12-10'), YMAX = 18;
const REL = (fres as {releases: string[]}).releases, PEAK = ['2018-07-16', '2018-07-30'];
const CH = {x: 700, y: 250, w: 1080, h: 540};                         // chart box (bottom 790; axis labels end above y 880)
const UNT = '#D8D2CA';
const HEAT = '#E8A64A';

export const Sorting: React.FC<{at: number}> = () => {
  const s = useS();
  const count = Math.round(14.4e6 * smooth(u01(s, 12.6, 15.2)) / 1000) * 1000;   // "raise mosquitoes by the million"
  const back = smooth(u01(s, 19.42, 19.7));                                         // the chart, straight after the release shot
  const g = D1 * smooth(u01(s, 19.65, 21.35));                                     // days of the season drawn so far
  const end = fade(s, 21.4, 21.75);
  const px = (d: number) => CH.x + (d / D1) * CH.w, py = (v: number) => CH.y + CH.h - (v / YMAX) * CH.h;
  const line = (k: 'treated' | 'untreated') => { let p = '', pen = false;
    for (const x of WEEKS) { const v = x[k], d = day(x.week) + 3; if (v === null) continue; if (d > g) break; p += `${pen ? 'L' : 'M'}${px(d).toFixed(1)},${py(v).toFixed(1)}`; pen = true; }
    return p; };
  const head = (k: 'treated' | 'untreated') => { let last: [number, number] | null = null; for (const x of WEEKS) { const v = x[k], d = day(x.week) + 3; if (v === null) continue; if (d > g) break; last = [px(d), py(v)]; } return last; };
  const PKX = (px(day(PEAK[0])) + px(day(PEAK[1]))) / 2;
  const dateAt = new Date(Date.parse('2018-04-01') + Math.min(g, D1 - 7) * 864e5).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
  const t0 = useLive() - useCurrentFrame() / FPS;                          // this shot's LIVE start (paced VO, 12 Dec: L75 is no longer v03 = live)
  const sf = (x: number) => Math.round((toNew(x) - t0) * FPS);           // shot-local frame of a v03 time
  const scan = (s - 15.8) / 0.7;                                          // a scan line crosses the cage on "sort out"
  const cut = [12.1, 13.31, 14.72, 15.76, 17.85, 19.42];                  // tray, emergence, cage of millions, sorting, release, chart
  return <AbsoluteFill style={{background: '#000'}}>
    {/* "raise mosquitoes by the million": the larval tray, an adult emerging, the cage of millions; then the sorting mid-shot */}
    <Sequence from={sf(cut[0])} durationInFrames={sf(cut[1]) - sf(cut[0])} layout="none"><Clip src="p3b/f09a_s24.mp4" from={0.79} push={0} /></Sequence>
    <Sequence from={sf(cut[1])} durationInFrames={sf(cut[2]) - sf(cut[1])} layout="none"><Clip src="p3b/f09a_s24.mp4" from={4.12} push={0} /></Sequence>
    <Sequence from={sf(cut[2])} durationInFrames={sf(cut[3]) - sf(cut[2])} layout="none"><Clip src="p3b/f09b_s24.mp4" from={0} push={0} /></Sequence>
    <Sequence from={sf(cut[3])} durationInFrames={sf(cut[4]) - sf(cut[3])} layout="none"><Clip src="p3b/f09b_s24.mp4" from={1.1} push={0} /></Sequence>
    {/* "release males": the release tube (F09c, 1.54 s; at 0.96 so it covers the 1.57 s shot) */}
    <Sequence from={sf(cut[4])} durationInFrames={sf(cut[5]) - sf(cut[4])} layout="none"><Clip src="p3b/f09c_s24.mp4" from={0} push={0} /></Sequence>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 100%)', opacity: s < cut[5] ? 1 : 0}} />
    {/* machine vision on the cage mid-shot (clip 1.1-2.2 s, before the camera moves in) */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - fade(s, 16.75, 16.95)}}>
      {scan > 0 && scan < 1 && <line x1={scan * 1920} x2={scan * 1920} y1={150} y2={900} stroke={INKS[1]} strokeWidth={2} opacity={0.85} />}
      {P.map((p, i) => {
        const on = snap((s - 15.85 - ((p.x + p.w / 2) / 1920) * 0.7) / 0.12), lab = fade(s, 16.05 + i * 0.04, 16.2 + i * 0.04);
        const dec = fade(s, 16.3, 16.45);                                  // "the males": kept males lock, females are flagged for removal
        const ink = p.m ? INKS[1] : '#FF5A4E';
        if (on <= 0) return null;
        const x = p.x + (1 - on) * p.w * 0.1, y = p.y + (1 - on) * p.h * 0.1, w = p.w * (1 - (1 - on) * 0.2), h = p.h * (1 - (1 - on) * 0.2), c = 26;
        return <g key={i}>
          <path d={`M${x},${y + c} V${y} H${x + c} M${x + w - c},${y} H${x + w} V${y + c} M${x + w},${y + h - c} V${y + h} H${x + w - c} M${x + c},${y + h} H${x} V${y + h - c}`}
            fill="none" stroke={ink} strokeWidth={dec && p.m ? 3.5 : 2.5} />
          <g opacity={lab}><rect x={x} y={y + h + 6} width={p.m ? 170 : 196} height={32} fill="#000" opacity={0.72} />
            <text x={x + 9} y={y + h + 29} fill={ink} fontFamily={F_MACHINE} fontSize={21}>{p.m ? (dec > 0.5 ? 'male · keep' : 'male 0.97') : (dec > 0.5 ? 'female · remove' : 'female 0.98')}</text></g>
        </g>;
      })}
    </svg>
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_MACHINE, fontSize: 24, color: INKS[1], opacity: fade(s, 15.85, 16.1) * (1 - fade(s, 17.6, 17.85)), textShadow: '0 1px 6px #000'}}>
      machine vision · sorting by sex<div style={{fontSize: 20, color: '#D8D2CA', marginTop: 6}}>only males are released: males do not bite</div></div>
    {/* "raise mosquitoes by the million" */}
    <div style={{position: 'absolute', right: 90, top: 56, padding: '12px 20px', background: 'rgba(0,0,0,0.62)', textAlign: 'right', fontFamily: F_MACHINE, color: PAPER, opacity: fade(s, 12.4, 12.8) * (1 - fade(s, 15.55, 15.8))}}>
      <div style={{fontSize: 20, color: '#D8D2CA'}}>male mosquitoes raised and released</div>
      <div style={{fontSize: 64, color: INKS[1], fontVariantNumeric: 'tabular-nums'}}>{count.toLocaleString('en-US')}</div>
      <div style={{fontSize: 20, color: '#D8D2CA', opacity: fade(s, 15.0, 15.4)}}>Debug · Fresno, California · 2018 season</div>
    </div>
    {/* "produce no offspring" */}
    <Lab x={110} y={150} t="their eggs never hatch" size={52} o={fade(s, 18.6, 18.95) * (1 - fade(s, 19.3, 19.42))} />
    {/* "so the population shrinks with every generation": the measured season */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: back}}>
      <rect x={px(day(REL[0]))} y={CH.y} width={px(day(REL[1])) - px(day(REL[0]))} height={CH.h} fill="rgba(232,166,74,0.07)" />
      <text x={px(day(REL[0])) + 8} y={CH.y + 22} fill={MIST} fontFamily={F_MACHINE} fontSize={18}>Debug's males released · 17 Apr – 17 Oct</text>
      <line x1={CH.x} y1={CH.y + CH.h} x2={CH.x + CH.w} y2={CH.y + CH.h} stroke={MIST} strokeWidth={1.5} />
      {[0, 5, 10, 15].map((v) => <g key={v}><line x1={CH.x - 8} x2={CH.x + CH.w} y1={py(v)} y2={py(v)} stroke={MIST} strokeOpacity={v ? 0.18 : 0} />
        <text x={CH.x - 16} y={py(v) + 7} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{v}</text></g>)}
      {['2018-05-01', '2018-07-01', '2018-09-01', '2018-11-01'].map((d) => <g key={d}><line x1={px(day(d))} x2={px(day(d))} y1={CH.y + CH.h} y2={CH.y + CH.h + 8} stroke={MIST} />
        <text x={px(day(d))} y={CH.y + CH.h + 34} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{new Date(d).toLocaleDateString('en-GB', {month: 'short', timeZone: 'UTC'})}</text></g>)}
      {/* sparkle (#46): the counts are biting females per trap, so they are drawn as mosquitoes: under each line, small mosquito
          silhouettes (a body and two wings) at the line's density, one per 0.8 per trap per week, hovering a little; the untreated
          side fills with a swarm, the release side stays almost empty */}
      {(['untreated', 'treated'] as const).map((k) => <g key={k} opacity={0.75}>{WEEKS.flatMap((x, wi) => { const v = x[k], d = day(x.week) + 3; if (v === null || d > g) return [];
        const n = Math.round(v / 0.8), col = k === 'treated' ? HEAT : UNT;
        return Array.from({length: n}, (_, j) => { const h1 = mhash(wi * 97 + j, k === 'treated' ? 3 : 1), h2 = mhash(wi * 131 + j, k === 'treated' ? 5 : 2), h3 = mhash(wi * 17 + j, 9);
          const mx = px(d - 3.5 + 7 * h1) + 2.5 * Math.sin(s * 3.1 + j), my = py(v * h2 * 0.96) + 2 * Math.cos(s * 2.7 + j * 1.3), rot = -30 + 60 * h3;
          return <g key={`${wi}-${j}`} transform={`translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${rot.toFixed(0)})`}>
            <line x1={-4} y1={0} x2={4} y2={0} stroke={col} strokeWidth={1.4} strokeLinecap="round" />
            <ellipse cx={-0.5} cy={-2.6} rx={3.2} ry={1.4} fill={col} opacity={0.55} transform="rotate(-25)" />
            <ellipse cx={-0.5} cy={2.6} rx={3.2} ry={1.4} fill={col} opacity={0.55} transform="rotate(25)" /></g>; }); })}</g>)}
      <path d={line('untreated')} fill="none" stroke={UNT} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={line('treated')} fill="none" stroke={HEAT} strokeWidth={4} strokeLinejoin="round" />
      {(['untreated', 'treated'] as const).map((k) => { const h = head(k); return h && g < D1 - 1 ? <circle key={k} cx={h[0]} cy={h[1]} r={6} fill={k === 'treated' ? HEAT : UNT} /> : null; })}
      <g opacity={end}>{/* the peak two-week window (16-29 Jul): untreated mean 12.9 vs release mean 0.59 per trap */}
        <rect x={px(day(PEAK[0]))} y={CH.y} width={px(day(PEAK[1])) - px(day(PEAK[0]))} height={CH.h} fill="rgba(245,230,222,0.06)" />
        <line x1={PKX} x2={PKX} y1={py(12.9)} y2={py(0.59)} stroke={PAPER} strokeWidth={1.6} />
        <line x1={PKX - 9} x2={PKX + 9} y1={py(12.9)} y2={py(12.9)} stroke={PAPER} strokeWidth={1.6} />
        <line x1={PKX - 9} x2={PKX + 9} y1={py(0.59)} y2={py(0.59)} stroke={PAPER} strokeWidth={1.6} />
      </g>
    </svg>
    <Lab x={CH.x + CH.w} right y={py(16.6) - 52} t="untreated neighbourhoods" size={24} mono c={UNT} o={back * fade(s, 20.9, 21.2)} />
    <Lab x={CH.x + CH.w} right y={py(1.2) - 46} t="where Debug's males were released" size={24} mono c={HEAT} o={back * fade(s, 20.9, 21.2)} />
    <div style={{position: 'absolute', left: 110, top: 250, opacity: back, fontFamily: F_MACHINE, color: PAPER}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 46, lineHeight: 1.1}}>Fresno, 2018<br />measured</div>
      <div style={{fontSize: 20, color: MIST, marginTop: 14, lineHeight: 1.45}}>female mosquitoes (the ones that bite)<br />per trap, weekly mean</div>
      <div style={{fontSize: 64, color: PAPER, marginTop: 40, fontVariantNumeric: 'tabular-nums'}}>{dateAt}</div>
      <div style={{fontSize: 20, color: MIST}}>2018 season</div>
    </div>
    <div style={{position: 'absolute', left: px(day(PEAK[0])) - 436, top: py(9.5) - 40, width: 420, textAlign: 'right', opacity: end, textShadow: '0 1px 6px #000'}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 72, color: HEAT, lineHeight: 1}}>−95.5%</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 21, color: PAPER, whiteSpace: 'nowrap', marginTop: 6}}>biting females at the July peak</div>
    </div>
    <Source t={back < 0.5 ? 'Debug (Verily) mosquito rearing, sorting and release · machine-vision overlay illustrative · Crawford et al., Nature Biotechnology 2020'
      : 'Data: Crawford et al., Nature Biotechnology 38, 482–492 (2020), Source Data: 2018 BG-trap counts, weekly means · −95.5% = peak two-week suppression (95% CI 93.7–97.0), Suppl. Table 5'} w={760} since={back < 0.5 ? undefined : s - 19.56} plate={back < 0.5} />
  </AbsoluteFill>;
};
