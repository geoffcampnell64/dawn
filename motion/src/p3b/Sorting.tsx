// L75 "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision and release males that
// produce no offspring, so the population shrinks with every generation."
// Footage: Geoff's supplied Debug clips only (F09a/b/c, 11 Dec), all at normal speed (Review 6: no other larvae footage; nothing
// after the release shot but the chart). Every phrase changes the picture:
//   "raise mosquitoes by the million"  -> the larval tray + an adult emerging (F09a), a cage of millions (F09b); a count of males raised and released runs to Debug's real Fresno 2018 total (14.4 million)
//   "sort out the males with machine vision" -> machine vision (minds' inks) snaps onto adults in the cage (F09b), male/female (illustrative)
//   "release males that produce no offspring" -> (sorted: females drop out, males tagged release) a release tube in a street (F09c);
//     "their eggs never hatch"
//   "so the population shrinks with every generation" -> the footage steps back under a generation counter and a falling population
//   curve (dashed = illustrative) that ends on the MEASURED Fresno result, -95.5% biting females (Crawford et al. 2020), held.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Clip, Lab, MIST, PAPER, Source, fade, smooth, snap, u01, useS} from './kit';

// mosquitoes in the cage mid-shot of F09b (clip 1.08-2.2 s, a near-static frame; 1920 x 1080), and the class the overlay gives each.
// Females carry the red blood meal; the overlay is illustrative of Debug's machine-vision sex sorting.
const P = [
  {x: 890, y: 540, w: 150, h: 120, m: false}, {x: 255, y: 570, w: 140, h: 115, m: false}, {x: 470, y: 380, w: 150, h: 120, m: true},
  {x: 1300, y: 430, w: 150, h: 120, m: true}, {x: 1610, y: 520, w: 140, h: 115, m: true}, {x: 1080, y: 300, w: 130, h: 110, m: true},
];
// the population curve: wild biting females (% of untreated areas) over the generations of one release season. Shape illustrative;
// the endpoint is the measured season result in Fresno 2018 (-95.5%, 95% CI 93.6-96.9; Crawford et al., Nature Biotechnology 2020).
const GENS = 6, END = 4.5;
const pop = (g: number) => 100 - (100 - END) * (1 - Math.pow(1 - g / GENS, 2.1));
const CH = {x: 1010, y: 300, w: 760, h: 500};                          // chart box (right half)
const HEAT = '#E8A64A';

export const Sorting: React.FC<{at: number}> = ({at}) => {
  const s = useS();
  const count = Math.round(14.4e6 * smooth(u01(s, 12.6, 15.2)) / 1000) * 1000;   // "raise mosquitoes by the million"
  const back = smooth(u01(s, 19.42, 19.7));                                         // the chart, straight after the release shot
  const g = u01(s, 20.0, 21.9) * GENS;                                              // generations drawn so far
  const gen = Math.min(GENS, Math.floor(g) + (s >= 20.0 ? 1 : 0));
  const end = fade(s, 21.7, 22.0);
  const px = (x: number) => CH.x + (x / GENS) * CH.w, py = (v: number) => CH.y + CH.h - (v / 100) * CH.h;
  const curve = Array.from({length: 61}, (_, i) => (i / 60) * GENS).filter((x) => x <= g).map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)},${py(pop(x)).toFixed(1)}`).join(' ');
  const sf = (x: number) => Math.round((x - at) * FPS);                   // shot-local frame of a time (L75 is v03 = live)
  const scan = (s - 15.8) / 0.7;                                          // a scan line crosses the cage on "sort out"
  const cut = [12.1, 13.31, 14.72, 15.76, 17.85, 19.42];                  // tray, emergence, cage of millions, sorting, release, chart
  return <AbsoluteFill style={{background: '#000'}}>
    {/* "raise mosquitoes by the million": the larval tray, an adult emerging, the cage of millions; then the sorting mid-shot */}
    <Sequence from={sf(cut[0])} durationInFrames={sf(cut[1]) - sf(cut[0])} layout="none"><Clip src="p3b/f09a.mp4" from={0.79} push={0.02} /></Sequence>
    <Sequence from={sf(cut[1])} durationInFrames={sf(cut[2]) - sf(cut[1])} layout="none"><Clip src="p3b/f09a.mp4" from={4.12} push={0.02} /></Sequence>
    <Sequence from={sf(cut[2])} durationInFrames={sf(cut[3]) - sf(cut[2])} layout="none"><Clip src="p3b/f09b.mp4" from={0} push={0.02} /></Sequence>
    <Sequence from={sf(cut[3])} durationInFrames={sf(cut[4]) - sf(cut[3])} layout="none"><Clip src="p3b/f09b.mp4" from={1.1} push={0.0} /></Sequence>
    {/* "release males": the release tube (F09c, 1.54 s at normal speed) */}
    <Sequence from={sf(cut[4])} durationInFrames={sf(cut[5]) - sf(cut[4])} layout="none"><Clip src="p3b/f09c.mp4" from={0} push={0.02} /></Sequence>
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
    {/* "so the population shrinks with every generation" */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: back}}>
      <line x1={CH.x} y1={CH.y} x2={CH.x} y2={CH.y + CH.h} stroke={MIST} strokeWidth={1.5} />
      <line x1={CH.x} y1={CH.y + CH.h} x2={CH.x + CH.w} y2={CH.y + CH.h} stroke={MIST} strokeWidth={1.5} />
      {[0, 50, 100].map((v) => <g key={v}><line x1={CH.x - 8} x2={CH.x} y1={py(v)} y2={py(v)} stroke={MIST} />
        <text x={CH.x - 16} y={py(v) + 7} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{v}%</text></g>)}
      {Array.from({length: GENS}, (_, i) => i + 1).map((k) => <g key={k} opacity={k <= gen ? 1 : 0.3}>
        <line x1={px(k)} x2={px(k)} y1={CH.y + CH.h} y2={CH.y + CH.h + 8} stroke={MIST} />
        <text x={px(k)} y={CH.y + CH.h + 34} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{k}</text></g>)}
      <text x={CH.x + CH.w} y={CH.y + CH.h + 66} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>generations through one release season</text>
      <text x={CH.x} y={CH.y - 24} fill={MIST} fontFamily={F_MACHINE} fontSize={20}>wild females that bite (% of untreated areas)</text>
      <path d={curve} fill="none" stroke={HEAT} strokeWidth={4} strokeDasharray="12 9" />
      {g > 0 && g < GENS && <circle cx={px(g)} cy={py(pop(g))} r={7} fill={HEAT} />}
      <g opacity={end}>
        <circle cx={px(GENS)} cy={py(END)} r={10} fill={HEAT} stroke="#000" strokeWidth={2} />
        <line x1={px(GENS)} y1={py(END) - 16} x2={px(GENS) - 30} y2={py(END) - 150} stroke={PAPER} strokeWidth={1.4} />
      </g>
    </svg>
    <div style={{position: 'absolute', left: 110, top: 300, opacity: back, fontFamily: F_MACHINE, color: PAPER}}>
      <div style={{fontSize: 22, color: MIST}}>generation</div>
      <div style={{fontSize: 150, lineHeight: 1, color: PAPER, fontVariantNumeric: 'tabular-nums'}}>{Math.max(1, gen)}</div>
      <div style={{fontSize: 22, color: MIST, marginTop: 10}}>each one smaller than the last</div>
    </div>
    <div style={{position: 'absolute', left: CH.x + CH.w - 400, top: py(END) - 268, width: 380, textAlign: 'right', opacity: end, textShadow: '0 1px 6px #000'}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 72, color: HEAT}}>−95.5%</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 21, color: PAPER, whiteSpace: 'nowrap'}}>measured · Fresno 2018 season</div>
    </div>
    <Source t={back < 0.5 ? 'Debug (Verily) mosquito rearing, sorting and release · machine-vision overlay illustrative · Crawford et al., Nature Biotechnology 2020'
      : 'Curve shape illustrative (dashed); endpoint measured: −95.5% biting females, Fresno 2018 · Crawford et al., Nature Biotechnology 2020'} />
  </AbsoluteFill>;
};
