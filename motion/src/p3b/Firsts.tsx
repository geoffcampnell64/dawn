// L83 "Then comes a run of firsts ..." One continuous move along a rail of years, left to right, never back: each first is a real
// image (micrograph, lab footage) that the camera arrives at on its words. Only the years the narration says are marked.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W, easeInOut} from '../lib/theme';
import {EMBER, MIST, PAPER, fade} from './kit';

type P = {t: number; src: string; vid?: boolean; from?: number; rate?: number; year?: string; label: string; src2: string; fit?: string};
export const PANELS: P[] = [
  {t: 165.0, src: 'p3b/f_liver.jpg', year: '2032', label: 'one gene edit lowers cholesterol for life', src2: 'liver cells'},
  {t: 171.0, src: 'p3b/f_blood.mp4', vid: true, from: 2, label: "Alzheimer's caught by a blood test, years before symptoms", src2: 'blood samples'},
  {t: 176.1, src: 'p3b/f_islet.jpg', label: 'lab-grown insulin cells, no immune-suppressing drugs', src2: 'human pancreatic islet'},
  {t: 181.7, src: 'p3b/f_heart.mp4', vid: true, from: 0, label: 'damaged hearts regrown', src2: 'beating heart-muscle cells grown from stem cells'},
  {t: 184.2, src: 'p3b/f_hiv.jpg', year: 'late 2030s', label: 'a functional cure for HIV', src2: 'HIV on a T cell'},
  {t: 187.5, src: 'p3b/f_cancer.jpg', year: '2040', label: 'drugs that stop cancer before it becomes a tumour', src2: 'cancer cells'},
];
const GAP = 900, PW = 760, PH = 470, Y0 = 200;

export const Firsts: React.FC<{at: number; credits?: string}> = ({at, credits}) => {
  const f = useCurrentFrame(), s = f / FPS + at;
  // camera: holds on each panel, travels between them (0.9 s, eased); before the first it drifts in from the left
  let cx = -GAP * 0.55 + (GAP * 0.55) * easeInOut(Math.min(1, Math.max(0, (s - 162.8) / 2.2)));
  for (let i = 1; i < PANELS.length; i++) { const t0 = PANELS[i].t - 0.7; cx += GAP * easeInOut(Math.min(1, Math.max(0, (s - t0) / 0.9))); }
  cx += 18 * (s - 162.8) / 30;                                             // never fully still
  const rail = interpolate(s, [162.8, 164.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const xOf = (i: number) => W / 2 + i * GAP - cx;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* the rail */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={0} x2={W * rail + (rail >= 1 ? 0 : 0)} y1={Y0 + PH + 150} y2={Y0 + PH + 150} stroke="rgba(245,230,222,0.35)" strokeWidth={1.5} />
      {PANELS.map((p, i) => { const x = xOf(i); if (x < -GAP || x > W + GAP) return null; const o = fade(s, p.t - 0.4, p.t);
        return <g key={i}><line x1={x} x2={x} y1={Y0 + PH + 138} y2={Y0 + PH + 162} stroke={PAPER} strokeWidth={1.5} opacity={0.4 + 0.6 * o} />
          {p.year && <text x={x} y={Y0 + PH + 206} textAnchor="middle" fill={o > 0.5 ? PAPER : MIST} fontFamily={F_MACHINE} fontSize={26}>{p.year}</text>}</g>; })}
    </svg>
    {PANELS.map((p, i) => {
      const x = xOf(i); if (x < -PW || x > W + PW) return null;
      const on = fade(s, p.t - 0.5, p.t), past = fade(s, (PANELS[i + 1]?.t ?? 999) - 0.4, (PANELS[i + 1]?.t ?? 999) + 0.4);
      const lit = 0.35 + 0.65 * on - 0.4 * past, k = 1.0 + 0.06 * Math.max(0, Math.min(1, (s - p.t + 1) / 8));
      return <div key={i} style={{position: 'absolute', left: x - PW / 2, top: Y0, width: PW, height: PH, overflow: 'hidden', opacity: Math.max(0.15, lit),
        outline: `1.5px solid ${on > 0.5 && past < 0.5 ? EMBER : 'rgba(245,230,222,0.25)'}`}}>
        <div style={{width: '100%', height: '100%', transform: `scale(${k})`}}>
          {p.vid ? <OffthreadVideo src={staticFile(p.src)} startFrom={Math.round((p.from ?? 0) * FPS)} playbackRate={p.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            : <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
        </div>
      </div>;
    })}
    {PANELS.map((p, i) => { const x = xOf(i); if (x < -PW || x > W + PW) return null; const on = fade(s, p.t - 0.3, p.t + 0.2);
      return <div key={'l' + i} style={{position: 'absolute', left: x - PW / 2, top: Y0 + PH + 22, width: PW, opacity: 0.25 + 0.75 * on}}>
        <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: PAPER, lineHeight: 1.2}}>{p.label}</div>
        <div style={{fontFamily: F_MACHINE, fontSize: 18, color: MIST, marginTop: 8}}>{p.src2}</div>
      </div>; })}
    <div style={{position: 'absolute', left: 64, bottom: 40, fontFamily: F_MACHINE, fontSize: 19, color: MIST}}>{credits ?? ''}</div>
  </AbsoluteFill>;
};
