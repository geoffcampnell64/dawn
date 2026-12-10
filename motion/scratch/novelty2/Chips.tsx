// SCRATCH (docs/novelty_audit.md §3 #8): P4-021/022 under L99 as a CUT-AWAY TO THE REAL OBJECT. Not the film's shots.
// A "By the end of 2040 there's roughly four and a half thousand times as much computing power in the world as there is today."
//   (Part s, VO v6: 183.98 -> 191.3): a typographic beat over the real wafer (Part One's a14_wafer clip, re-graded).
// B "...chips are stacked into three-dimensional blocks with coolant running through them, so data travels millimetres instead
//   of centimetres." (191.3 -> ~200.5): a real cross-section micrograph of copper through-silicon vias (the vertical wiring that
//   lets dies stack), with code rulers taken from its own 100 µm scale bar (28 px native): 1 mm fits; 1 cm runs off the screen.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../../src/lib/theme';
import {Source, WHITE, MIST, STEEL, fade, smooth, u01} from '../../src/p4/kit';

const COOL = '#3FA7C9', COOL_G = '#8FE3FF';

export const Times: React.FC = () => {
  const t = 183.98 + useCurrentFrame() / FPS;
  const n = smooth(u01(t, 186.41, 188.0));                       // "four and a half thousand" counts in on the words
  const v = Math.round(1 + 4499 * Math.pow(n, 2.2));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * u01(t, 183.98, 191.3)})`, transformOrigin: '70% 50%'}}>
      <Img src={staticFile('wafer.jpg')} style={{width: 1920, height: 1080, filter: 'saturate(0.8) brightness(0.85) contrast(1.05)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 72%)'}} />
    <div style={{position: 'absolute', left: 110, top: 300, opacity: fade(t, 184.2, 184.8)}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST}}>computing power in the world, end of 2040</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 300, lineHeight: 1.05, color: COOL_G, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em'}}>
        {v >= 4500 ? '4,500' : v.toLocaleString('en-US')}×</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE}}>as much as today</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#C9C2B6', marginTop: 14, opacity: fade(t, 190.0, 190.6)}}>simulation · typical run that went well: ×4,556 (2027 Q1 to 2040 Q4)</div>
    </div>
    <Source t="Silicon wafer, the Part One clip (sectionA/a14_wafer), re-graded · Simulation (wargame v5, Pact), run 4316, H100-equivalents · not a forecast" />
  </AbsoluteFill>;
};

const S = 2.4;                    // micrograph scale on screen (770 px native -> 1848 px)
const MM = 278 * S;               // 1 mm in screen px (100 µm bar = 27.8 px native)
const MX = 36, MY = 250;          // micrograph band placement (770 x 150 native)
export const Section: React.FC = () => {
  const t = 191.3 + useCurrentFrame() / FPS;
  const k = 1 + 0.04 * u01(t, 191.3, 200.6);
  const mm = smooth(u01(t, 197.61, 198.25 + 0.3)), cm = smooth(u01(t, 198.97, 199.37 + 0.9));
  const y1 = 790, y2 = 880, X0 = 120;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '40% 40%'}}>
      <Img src={staticFile('tsv_band.png')} style={{position: 'absolute', left: MX, top: MY, width: 770 * S, height: 150 * S, filter: 'saturate(0.85) contrast(1.05)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* direct labels on the real object */}
        <g opacity={fade(t, 193.3, 194.0)}>
          <line x1={MX + 410 * S} x2={MX + 410 * S} y1={MY + 30 * S} y2={MY - 26} stroke={WHITE} strokeWidth={1} />
          <text x={MX + 410 * S + 10} y={MY - 30} fill={WHITE} fontFamily={F_MACHINE} fontSize={22}>copper, straight through the silicon</text>
          <line x1={MX + 330 * S} x2={MX + 330 * S} y1={MY + 70 * S} y2={MY + 150 * S + 30} stroke={WHITE} strokeWidth={1} />
          <text x={MX + 330 * S + 10} y={MY + 150 * S + 34} fill={WHITE} fontFamily={F_MACHINE} fontSize={22}>silicon wafer, ≈ 0.3 mm thick</text>
        </g>
        {/* rulers from the micrograph's own scale bar */}
        <g opacity={mm}>
          <line x1={X0} x2={X0 + MM * mm} y1={y1} y2={y1} stroke={COOL_G} strokeWidth={4} />
          <line x1={X0} x2={X0} y1={y1 - 12} y2={y1 + 12} stroke={COOL_G} strokeWidth={2} /><line x1={X0 + MM * mm} x2={X0 + MM * mm} y1={y1 - 12} y2={y1 + 12} stroke={COOL_G} strokeWidth={2} />
          <text x={X0 + MM + 24} y={y1 + 9} fill={COOL_G} fontFamily={F_NARRATOR} fontWeight={300} fontSize={38} style={{fontStretch: '125%'}}>1 mm</text>
          <text x={X0 + MM + 150} y={y1 + 7} fill={COOL_G} fontFamily={F_MACHINE} fontSize={22}>up through a stack</text>
        </g>
        <g opacity={cm}>
          <line x1={X0} x2={X0 + 10 * MM * cm} y1={y2} y2={y2} stroke={STEEL} strokeWidth={4} />
          <line x1={X0} x2={X0} y1={y2 - 12} y2={y2 + 12} stroke={STEEL} strokeWidth={2} />
          <text x={X0} y={y2 + 46} fill={STEEL} fontFamily={F_NARRATOR} fontWeight={300} fontSize={38} style={{fontStretch: '125%'}}>1 cm</text>
          <text x={X0 + 110} y={y2 + 44} fill={STEEL} fontFamily={F_MACHINE} fontSize={22}>across a circuit board: ten times as far, off the screen →</text>
        </g>
      </svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>Chips, stacked and wired straight through</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>a real cross-section: copper through-silicon vias, the vertical wiring that lets chips stack</div>
    </div>
    <Source t="Optical cross-section of through-silicon vias, METU MEMS Center: Soydan, Yüksel, Akcakaya & Külah, IEEE Sensors 2019, Fig. 3d (zenodo 6968162), CC BY 4.0 · rulers from its 100 µm scale bar" />
  </AbsoluteFill>;
};
