// SCRATCH (docs/novelty_audit.md §3 #6): P6-022 under L131 as THE BOULDER BECOMES A FIELD. Not the film's shot.
// "The process is slow because a boulder exposes very little surface to the rain. Grind the same rock as fine as flour and spread
// it on farmland, ..." (Part s 189.9 -> 197.62). Beat 1 (motion only): the real basalt (P6-020a's Iceland clip) with "6 m²".
// Beat 2 (this frame): real farmland from space, drawn to scale. A 1 m cube ground into 20 µm grains (the Grind shot's own
// figure, after Beerling et al. 2020) has 6 × 1 m / 20 µm = 300,000 m² of surface: a 548 m square, grown out of a point.
// Plate: Landsat 7 ETM+ (25 Sep 2000) near Garden City, Kansas (NASA GSFC, public domain), native crop x 2600-3320, y 2602-3007,
// scaled 2.667x, re-toned warm (Earth). Scale: the 1-mile road grid = 216 px native -> 7.45 m/px -> 0.358 screen px per metre.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../../src/lib/theme';
import {Caption, Lab, WHITE, MIST, fade, smooth, u01} from '../../src/p6/kit';

const AT = 189.9, END = 197.62;
const C_GRIND = 194.67, C_FLOUR = 196.31, C_FARM = 197.31;
const PXM = (1920 / 720) / 7.45;                 // screen px per metre
const CX = 962, CY = 541;                        // the half-mile pivot circle (native 2960, 2805)
const SIDE = Math.sqrt(300000) * PXM;            // 548 m -> 196 px
const CREST = '#F5D3A0', GOLD = '#E8A64A';

export const Field: React.FC = () => {
  const t = AT + useCurrentFrame() / FPS;
  const k = 1.0 + 0.05 * u01(t, 192.0, END + 1.0);
  const g = smooth(u01(t, C_GRIND, C_FLOUR + 0.4));                      // the outline grows from the boulder's point to the flour's area
  const area = 6 + (300000 - 6) * Math.pow(g, 3), s = Math.sqrt(area) * PXM;
  const lab = fade(t, C_FLOUR, C_FLOUR + 0.5), dot = fade(t, 192.2, 192.8);
  const bar = 500 * PXM;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: `${CX}px ${CY}px`}}>
      <Img src={staticFile('kansas_duo.jpg')} style={{width: 1920, height: 1080}} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 46%), linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.6) 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect x={CX - s / 2} y={CY - s / 2} width={s} height={s} fill="rgba(232,166,74,0.10)" stroke="#000" strokeWidth={6} opacity={0.7 * Math.min(1, g * 4)} />
        <rect x={CX - s / 2} y={CY - s / 2} width={s} height={s} fill="none" stroke={CREST} strokeWidth={2.5} opacity={Math.min(1, g * 4)} />
        {/* the boulder itself: 6 m² is under one pixel here */}
        <circle cx={CX} cy={CY} r={2.2} fill={WHITE} opacity={dot} />
        <polyline points={`${CX + 4},${CY + 4} ${CX + 150},${CY + 150} ${CX + 380},${CY + 150}`} fill="none" stroke={WHITE} strokeWidth={1} opacity={0.8 * dot} />
        {/* scale bar, from the road grid */}
        <g opacity={fade(t, AT, AT + 0.6)}>
          <line x1={1760 - bar} x2={1760} y1={960} y2={960} stroke={WHITE} strokeWidth={2} />
          <line x1={1760 - bar} x2={1760 - bar} y1={952} y2={968} stroke={WHITE} strokeWidth={2} /><line x1={1760} x2={1760} y1={952} y2={968} stroke={WHITE} strokeWidth={2} />
          <text x={1760 - bar / 2} y={940} fill={WHITE} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">500 m</text>
        </g>
      </svg>
      <Lab x={CX + 150} y={CY + 158} t="the boulder: 6 m², less than a pixel here" mono size={21} o={dot} shadow />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>The same rock, as fine as flour</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>the surface the rain can reach, drawn to scale on real farmland</div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 430, opacity: lab}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST}}>one cubic metre of basalt, ground to 20 µm grains</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 96, color: CREST, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums'}}>{Math.round(area / 1000) * 1000 >= 1000 ? (Math.round(area / 1000) * 1000).toLocaleString('en-US') : Math.round(area)} m²</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: WHITE, marginTop: 4}}>≈ 30 hectares · about 40 football pitches</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: GOLD, marginTop: 10}}>as one block: 6 m²</div>
    </div>
    <Caption t="Landsat 7 ETM+, 25 Sep 2000: irrigated cropland near Garden City, Kansas (NASA/GSFC, public domain), re-toned · scale from the 1-mile road grid · 1 m cube cut into 20 µm grains: 6 × 1 m ÷ 20 µm = 300,000 m² (arithmetic; grain size after Beerling et al. 2020, Nature)" />
  </AbsoluteFill>;
};
