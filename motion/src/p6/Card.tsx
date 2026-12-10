// P6-001 + P6-002 (Part 0 -> 9.05 s), one continuous shot.
// P6-001 "Part Six. The Home.": the approved Part card (heat-vision Earth + type/HeatFrames overlay, as P3A's card); Part Six's
// face is South Asia (plan_film_wide: "P6 South Asia burning, leads into P6-002"): the camera sits over the Arabian Sea looking east.
// P6-002 "All of this happens on a planet in crisis": the camera pulls straight back off the card until the whole disc is in frame,
// and the heat vision gives way to what it stands for: NASA GISTEMP v4 measured anomalies, 1880 -> 2025, a year counter running.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HeatFrames} from '../type/HeatFrames';
import {Globe} from './Globe';
import {Caption, F_MACHINE, F_NARRATOR, FPS, Lab, MIST, WHITE, cue, fade, lerp, smooth, u01} from './kit';

export const CARD_END = 9.05;
const M0 = 4.4, M1 = 8.7;                    // the pull-back
const Y0 = 5.0, Y1 = 8.4;                    // 1880 -> 2025

export const Card: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const m = smooth(u01(s, M0, M1)), drift = s * 0.25;
  const a = smooth(u01(s, M0 + 0.2, M0 + 1.4));                    // heat vision -> measured anomalies
  const year = Math.round(lerp(1880, 2025, u01(s, Y0, Y1)));
  const typeO = 1 - fade(s, M0 - 0.2, M0 + 0.6);
  const crisis = cue('L123', 'crisis');
  return <AbsoluteFill style={{background: '#000'}}>
    <Globe lat={lerp(17, 20, m)} lon={lerp(56, 72, m) + drift} alt={lerp(0.6, 2.75, m)} pitch={lerp(52, 0, m)} heading={lerp(78, 0, m)}
      decl={-20} sunLon={140} heat={1 - a} heatR={1.45} shiftX={lerp(330, 300, m)} shiftY={lerp(30, 0, m)} dawn={1.2} anomMix={a} year={year} />
    <div style={{opacity: typeO}}><HeatFrames variant="part" part={6} mode="thermal" overlay /></div>
    {/* the measured planet */}
    <div style={{position: 'absolute', left: 150, top: 330, opacity: fade(s, Y0 - 0.3, Y0 + 0.3)}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>measured · surface temperature vs 1951-1980</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '112%', fontSize: 190, color: WHITE, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{year}</div>
    </div>
    <Lab x={154} y={610} t="a planet in crisis" size={44} o={fade(s, crisis - 0.1, crisis + 0.5)} />
    {/* NASA's own colour key, cooler -> warmer */}
    <div style={{position: 'absolute', left: 154, top: 700, opacity: fade(s, Y0, Y0 + 0.5)}}>
      <div style={{width: 360, height: 14, background: 'linear-gradient(90deg, #0b3b78, #5f9ccf, #f2f0ee, #d9895f, #7c0e0e)'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', width: 360, fontFamily: F_MACHINE, fontSize: 19, color: MIST, marginTop: 6}}><span>cooler</span><span>warmer</span></div>
    </div>
    <Caption t="NASA GISS Surface Temperature Analysis (GISTEMP v4), via NASA Scientific Visualization Studio (5603) · grey: no data" o={fade(s, Y0, Y0 + 0.5)} />
  </AbsoluteFill>;
};
