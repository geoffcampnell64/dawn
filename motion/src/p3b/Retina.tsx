// L87 "Therapies like it entered human trials in 2026, starting with eye disease, and whole-body rejuvenation trials follow in the
// mid-2030s." A real fundus photograph (National Eye Institute, public domain) on black: the camera pushes slowly into the optic
// nerve head (where the first reprogramming trial works); a hairline ring finds it on "eye disease". The photo is only 900 x 630,
// so it is shown as the round fundus it is, not blown up to fill the frame.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_MACHINE, FPS, easeInOut} from '../lib/theme';
import {PAPER, Says, Source, fade, snap, useS} from './kit';

const IW = 900, IH = 630, CX = 456, CY = 316, R = 374;              // the fundus circle in the photo
const DX = 122, DY = 246;                                          // the optic disc in the photo
const K0 = 1.3, SX = 960, SY = 520;                                 // base scale; where the photo's centre sits on screen

export const Retina: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = useS(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1 + 0.32 * u;                                            // slow push toward the optic disc (it stays put on screen)
  const dx = SX + (DX - CX) * K0, dy = SY + (DY - CY) * K0;          // disc on screen
  const ring = snap((s - 243.95) / 0.35), lab = fade(s, 244.1, 244.4);
  const drift = Math.sin(s * 0.5) * 0.004;                           // a breath of rotation, so the photo is never still
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: SX - CX * K0, top: SY - CY * K0, width: IW * K0, height: IH * K0,
      transformOrigin: `${DX * K0}px ${DY * K0}px`, transform: `scale(${k}) rotate(${drift}rad)`}}>
      <Img src={staticFile('p3b/retina.jpg')} style={{width: IW * K0, height: IH * K0, clipPath: `circle(${R * K0}px at ${CX * K0}px ${CY * K0}px)`}} />
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {ring > 0 && <circle cx={dx} cy={dy} r={(70 + 30 * (1 - ring)) * k} fill="none" stroke={PAPER} strokeWidth={1.5} opacity={0.9 * ring} />}
      <g opacity={lab}><line x1={dx - 80 * k} y1={dy - 50 * k} x2={dx - 250} y2={dy - 160} stroke={PAPER} strokeWidth={1.2} />
        <text x={dx - 260} y={dy - 172} textAnchor="end" fill={PAPER} fontFamily={F_MACHINE} fontSize={24}>optic nerve</text></g>
    </svg>
    <Says at={241.3} big="first human trials · 2026" small="a cell-reprogramming therapy, starting with an eye disease" until={244.9} />
    <Says at={245.1} big="whole-body trials · mid-2030s" small="forecast" until={250} />
    <Source t="Normal human retina, fundus photograph · National Eye Institute, NIH, public domain" />
  </AbsoluteFill>;
};
