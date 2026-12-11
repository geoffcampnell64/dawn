// L75 "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision and release males that
// produce no offspring, so the population shrinks with every generation."
// Footage: Geoff's supplied mosquito-factory clips (F09a/b/c, 11 Dec, source TBC) + Aedes aegypti pupae (CDC, public domain) under the
// machine-vision overlay. Every phrase changes the picture:
//   "raise mosquitoes by the million"  -> pupae + an adult emerging (F09a), a cage of millions (F09b); a count of males raised and released runs to Debug's real Fresno 2018 total (14.4 million)
//   "sort out the males with machine vision" -> machine vision (minds' inks) snaps onto each pupa, labels male/female (illustrative)
//   "release males that produce no offspring" -> (sorted: females drop out, males tagged release) a release tube in a street (F09c);
//     "their eggs never hatch"
//   "so the population shrinks with every generation" -> the footage steps back under a generation counter and a falling population
//   curve (dashed = illustrative) that ends on the MEASURED Fresno result, -95.5% biting females (Crawford et al. 2020), held.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Clip, Lab, MIST, PAPER, Source, fade, smooth, snap, u01} from './kit';

// pupae in the 1920 x 1080 frame (from the footage), and the class the overlay gives each
const P = [
  {x: 160, y: 255, w: 400, h: 345, m: false}, {x: 640, y: 255, w: 270, h: 300, m: true}, {x: 1060, y: 280, w: 370, h: 285, m: false},
  {x: 1450, y: 300, w: 350, h: 290, m: true}, {x: 0, y: 240, w: 150, h: 260, m: true},
];
// the population curve: wild biting females (% of untreated areas) over the generations of one release season. Shape illustrative;
// the endpoint is the measured season result in Fresno 2018 (-95.5%, 95% CI 93.6-96.9; Crawford et al., Nature Biotechnology 2020).
const GENS = 6, END = 4.5;
const pop = (g: number) => 100 - (100 - END) * (1 - Math.pow(1 - g / GENS, 2.1));
const CH = {x: 1010, y: 300, w: 760, h: 500};                          // chart box (right half)
const HEAT = '#E8A64A';

export const Sorting: React.FC<{at: number}> = ({at}) => {
  const s = useCurrentFrame() / FPS + at;
  const count = Math.round(14.4e6 * smooth(u01(s, 12.6, 15.2)) / 1000) * 1000;   // "raise mosquitoes by the million"
  const back = smooth(u01(s, 19.7, 20.3));                                          // "so the population shrinks": footage steps back
  const g = u01(s, 20.0, 21.9) * GENS;                                              // generations drawn so far
  const gen = Math.min(GENS, Math.floor(g) + (s >= 20.0 ? 1 : 0));
  const end = fade(s, 21.7, 22.0);
  const px = (x: number) => CH.x + (x / GENS) * CH.w, py = (v: number) => CH.y + CH.h - (v / 100) * CH.h;
  const curve = Array.from({length: 61}, (_, i) => (i / 60) * GENS).filter((x) => x <= g).map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)},${py(pop(x)).toFixed(1)}`).join(' ');
  const sf = (x: number) => Math.round((x - at) * FPS);                   // shot-local frame of a time
  const scan = (s - 15.7) / 0.9;                                          // a scan line crosses the frame on "sort out"
  return <AbsoluteFill>
    <Clip src="p3b/pupae.mp4" from={0} push={0.035} origin="50% 40%" />
    {/* Geoff's supplied factory footage (source TBC) on "raise mosquitoes by the million": pupae with an adult emerging, then a cage of
        millions; the CDC pupae clip keeps running underneath so the machine-vision boxes stay on their pupae */}
    <Sequence from={0} durationInFrames={sf(13.75)} layout="none"><Clip src="p3b/f09a.mp4" from={3.88} rate={0.92} push={0.03} /></Sequence>
    <Sequence from={sf(13.75)} durationInFrames={sf(15.7) - sf(13.75)} layout="none"><Clip src="p3b/f09b.mp4" from={0} push={0.04} /></Sequence>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {scan > 0 && scan < 1 && <line x1={scan * 1920} x2={scan * 1920} y1={180} y2={720} stroke={INKS[1]} strokeWidth={2} opacity={0.8} />}
      {P.map((p, i) => {
        const on = snap((s - 15.8 - ((p.x + p.w / 2) / 1920) * 0.9) / 0.15), lab = fade(s, 16.45 + i * 0.06, 16.6 + i * 0.06);
        const out = p.m ? 0 : fade(s, 17.25, 17.6), keep = p.m ? fade(s, 17.35, 17.55) : 0;   // sorted before the cut to the release
        const ink = p.m ? INKS[1] : INKS[2], jx = Math.sin(s * 1.3 + i) * 3, jy = Math.cos(s * 1.1 + i * 2) * 3;   // the boxes track the drifting pupae
        if (on <= 0) return null;
        const x = p.x + jx + (1 - on) * p.w * 0.08, y = p.y + jy + (1 - on) * p.h * 0.08, w = p.w * (1 - (1 - on) * 0.16), h = p.h * (1 - (1 - on) * 0.16), c = 40;
        return <g key={i} opacity={(1 - out * 0.85) * (1 - back)}>
          <path d={`M${x},${y + c} V${y} H${x + c} M${x + w - c},${y} H${x + w} V${y + c} M${x + w},${y + h - c} V${y + h} H${x + w - c} M${x + c},${y + h} H${x} V${y + h - c}`}
            fill="none" stroke={ink} strokeWidth={keep ? 4 : 2.5} />
          <g opacity={lab}><rect x={x} y={y + h + 8} width={p.m ? 168 : 178} height={34} fill="#000" opacity={0.7} />
            <text x={x + 10} y={y + h + 32} fill={ink} fontFamily={F_MACHINE} fontSize={22}>{p.m ? (keep > 0.5 ? 'male · release' : 'male 0.97') : 'female 0.98'}</text></g>
        </g>;
      })}
    </svg>
    {/* "release males": a release tube opened in a street (supplied footage, slowed slightly) */}
    <Sequence from={sf(17.85)} durationInFrames={sf(19.75) - sf(17.85)} layout="none"><Clip src="p3b/f09c.mp4" from={0} rate={0.8} push={0.03} /></Sequence>
    {/* "raise mosquitoes by the million" */}
    <div style={{position: 'absolute', right: 90, top: 56, padding: '12px 20px', background: 'rgba(0,0,0,0.62)', textAlign: 'right', fontFamily: F_MACHINE, color: PAPER, opacity: fade(s, 12.4, 12.8) * (1 - back)}}>
      <div style={{fontSize: 20, color: '#D8D2CA'}}>male mosquitoes raised and released</div>
      <div style={{fontSize: 64, color: INKS[1], fontVariantNumeric: 'tabular-nums'}}>{count.toLocaleString('en-US')}</div>
      <div style={{fontSize: 20, color: '#D8D2CA', opacity: fade(s, 15.0, 15.4)}}>Debug · Fresno, California · 2018 season</div>
    </div>
    {/* "produce no offspring" */}
    <Lab x={110} y={820} t="their eggs never hatch" size={44} o={fade(s, 18.6, 18.95) * (1 - back)} />
    {/* "so the population shrinks with every generation" */}
    <AbsoluteFill style={{background: '#000', opacity: back * 0.86}} />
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
    <Source t={s < 15.7 ? 'Mosquito rearing · supplied footage, source TBC · Debug: Crawford et al., Nature Biotechnology 2020'
      : s >= 17.85 && s < 19.75 ? 'A release of male mosquitoes · supplied footage, source TBC'
      : back < 0.5 ? 'Aedes aegypti pupae · CDC, public domain · machine-vision overlay illustrative · Debug: Crawford et al., Nature Biotechnology 2020'
      : 'Curve shape illustrative (dashed); endpoint measured: −95.5% biting females, Fresno 2018 · Crawford et al., Nature Biotechnology 2020'} />
  </AbsoluteFill>;
};
