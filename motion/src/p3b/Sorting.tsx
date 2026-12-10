// L75 "Projects like Debug ... raise mosquitoes by the million, sort out the males with machine vision and release males that
// produce no offspring, so the population shrinks with every generation."
// Real footage: Aedes aegypti pupae hanging from the water surface (CDC, public domain). Machine vision in the minds' inks snaps
// onto each pupa on "sort out", labels on "machine vision", the females drop out on "release males". The overlay is illustrative.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Clip, Source, fade, snap} from './kit';

// pupae in the 1920 x 1080 frame (from the footage), and the class the overlay gives each
const P = [
  {x: 160, y: 255, w: 400, h: 345, m: false}, {x: 640, y: 255, w: 270, h: 300, m: true}, {x: 1060, y: 280, w: 370, h: 285, m: false},
  {x: 1450, y: 300, w: 350, h: 290, m: true}, {x: 0, y: 240, w: 150, h: 300, m: true},
];
export const Sorting: React.FC<{at: number}> = ({at}) => {
  const s = useCurrentFrame() / FPS + at;
  const scan = (s - 15.7) / 0.9;                                          // a scan line crosses the frame on "sort out"
  return <AbsoluteFill>
    <Clip src="p3b/pupae.mp4" from={0} push={0.035} origin="50% 40%" />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {scan > 0 && scan < 1 && <line x1={scan * 1920} x2={scan * 1920} y1={180} y2={720} stroke={INKS[1]} strokeWidth={2} opacity={0.8} />}
      {P.map((p, i) => {
        const on = snap((s - 15.8 - ((p.x + p.w / 2) / 1920) * 0.9) / 0.15), lab = fade(s, 16.8 + i * 0.08, 16.95 + i * 0.08);
        const out = p.m ? 0 : fade(s, 17.9, 18.4), keep = p.m ? fade(s, 18.1, 18.3) : 0;
        const ink = p.m ? INKS[1] : INKS[2], jx = Math.sin(s * 1.3 + i) * 3, jy = Math.cos(s * 1.1 + i * 2) * 3;   // the boxes track the drifting pupae
        if (on <= 0) return null;
        const x = p.x + jx + (1 - on) * p.w * 0.08, y = p.y + jy + (1 - on) * p.h * 0.08, w = p.w * (1 - (1 - on) * 0.16), h = p.h * (1 - (1 - on) * 0.16), c = 26;
        return <g key={i} opacity={1 - out * 0.85}>
          <path d={`M${x},${y + c} V${y} H${x + c} M${x + w - c},${y} H${x + w} V${y + c} M${x + w},${y + h - c} V${y + h} H${x + w - c} M${x + c},${y + h} H${x} V${y + h - c}`}
            fill="none" stroke={ink} strokeWidth={keep ? 4 : 2.5} />
          <g opacity={lab}><rect x={x} y={y + h + 8} width={p.m ? 168 : 178} height={34} fill="#000" opacity={0.7} />
            <text x={x + 10} y={y + h + 32} fill={ink} fontFamily={F_MACHINE} fontSize={22}>{p.m ? (keep > 0.5 ? 'male · release' : 'male 0.97') : 'female 0.98'}</text></g>
        </g>;
      })}
    </svg>
    <Source t="Aedes aegypti pupae · CDC, public domain · machine-vision overlay illustrative (Debug: Crawford et al., Nature Biotechnology 2020)" />
  </AbsoluteFill>;
};
