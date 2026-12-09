// A02 thinking work: the blackboard carries the real Riemann hypothesis (the proof Part Three announces). The board plate is
// generated and wiped clean (no people); the mathematics is written by tools/edit/chalk_math.py (Hershey single-stroke
// glyphs with hand jitter, laid out like real maths, every symbol correct), roughened into chalk, laid onto the board in perspective and lit by the plate's own shaft of light.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut} from '../lib/theme';

// homography: board rectangle (0,0)-(BW,BH) -> the board's four corners on screen (1920x1080), as a CSS matrix3d
const BW = 2400, BH = 1300;
const QUAD: [number, number][] = [[0, -540], [1700, 200], [1736, 874], [0, 1030]];   // TL, TR, BR, BL (measured on the plate)
const matrix3d = () => {
  const src: [number, number][] = [[0, 0], [BW, 0], [BW, BH], [0, BH]];
  const A: number[][] = [], b: number[] = [];
  src.forEach(([x, y], i) => {
    const [u, v] = QUAD[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  });
  for (let c = 0; c < 8; c++) {                                   // Gaussian elimination
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
};
const M = matrix3d();


export const Blackboard: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.0 + 0.12 * u, tx = -60 * u, ty = 20 * u;                      // slow push along the lit band
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} result="grain" />
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.7 1.32" result="mask" />
        <feMorphology in="SourceGraphic" operator="dilate" radius={1.1} result="thick" />
        <feComposite in="thick" in2="mask" operator="in" result="chalky" />
        <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={1} seed={7} result="wobble" />
        <feDisplacementMap in="chalky" in2="wobble" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '45% 50%'}}>
      <Img src={staticFile('sectionA/blackboard_clean.png')} style={{width: '100%', height: '100%'}} />
      {/* the chalk: in board space, mapped onto the slate, then lit by the plate's own light */}
      <AbsoluteFill style={{mixBlendMode: 'screen', WebkitMaskImage: `url(${staticFile('sectionA/blackboard_light_a.png')})`, WebkitMaskSize: '100% 100%',
        maskImage: `url(${staticFile('sectionA/blackboard_light_a.png')})`, maskSize: '100% 100%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, transformOrigin: '0 0', transform: M}}>
          <Img src={staticFile('sectionA/chalk_math.svg')} style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, filter: 'url(#chalk) blur(0.35px)'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  </AbsoluteFill>;
};
