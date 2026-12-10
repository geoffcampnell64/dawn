// P6-001 + P6-002 (Part 0 -> 9.05 s), one continuous shot.
// P6-001 "Part Six. The Home.": the approved Part card (heat-vision Earth + type/HeatFrames overlay, as P3A's card); Part Six's
// face is South Asia (plan_film_wide: "P6 South Asia burning, leads into P6-002"): the camera sits over the Arabian Sea looking east.
// P6-002 "All of this happens on a planet in crisis": the camera pulls straight back off the card (the card's exit) and eases into
// a slow, steady orbit of the whole disc (v02, Geoff: the old tracking move was too fast to read), while the heat vision gives way to
// what it stands for: NASA GISTEMP v4 measured anomalies (smoothed, five-year means), 1880 -> 2025. The year run uses the whole span
// from the end of "The Home." to the cut: 1880 held, the early decades brisk, the last forty-five years slowest, 2025 held to the cut.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HeatFrames} from '../type/HeatFrames';
import {Globe} from './Globe';
import {Caption, F_MACHINE, F_NARRATOR, FPS, Lab, MIST, WHITE, cue, fade, lerp, smooth, u01} from './kit';

export const CARD_END = 9.05;
const M0 = 3.1, M1 = 6.3;                    // the pull-back off the card, easing into the orbit
const O0 = 3.4, O1 = 5.8, OMEGA = 7;          // the orbit ramps up to OMEGA deg/s, then stays constant to the cut
// the year run (Part s -> year): 1880 held, then brisk -> slower toward today; 2025 held to the cut
const KN: [number, number][] = [[4.3, 1880], [5.35, 1930], [6.25, 1970], [7.3, 2000], [8.45, 2025]];
const yearAt = (s: number) => {
  if (s <= KN[0][0]) return KN[0][1];
  if (s >= KN[KN.length - 1][0]) return KN[KN.length - 1][1];
  let k = 0; while (s > KN[k + 1][0]) k++;
  const [a, ya] = KN[k], [b, yb] = KN[k + 1], u = (s - a) / (b - a);
  const e = k === 0 ? u * u * (2 - u) - u * u * (1 - u) : k === KN.length - 2 ? 1 - (1 - u) * (1 - u) * (1 - u) + (1 - u) * (1 - u) * u * 0 - 0 : u;
  return ya + (yb - ya) * Math.max(0, Math.min(1, e));
};
// degrees orbited by time s: 0 before O0, a smoothstep ramp in angular speed, then constant OMEGA
const orbit = (s: number) => {
  const D = O1 - O0;
  if (s <= O0) return 0;
  if (s <= O1) { const u = (s - O0) / D; return OMEGA * D * (u * u * u - u * u * u * u / 2); }
  return OMEGA * (D / 2 + (s - O1));
};

export const Card: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const m = smooth(u01(s, M0, M1)), drift = s * 0.25;
  const a = smooth(u01(s, M0 + 0.5, M0 + 1.7));                    // heat vision -> measured anomalies
  const yf = yearAt(s), year = Math.floor(yf + 1e-6);
  const typeO = 1 - fade(s, 3.25, 4.0);
  const crisis = cue('L123', 'crisis');
  const k0 = fade(s, 3.9, 4.4);                                    // the counter, ruler and key
  return <AbsoluteFill style={{background: '#000'}}>
    <Globe lat={lerp(17, 26, m)} lon={lerp(56, 76, m) + drift - orbit(s)} alt={lerp(0.6, 2.05, m)} pitch={lerp(52, 0, m)} heading={lerp(78, 0, m)}
      decl={-20} sunLon={140} heat={1 - a} heatR={1.45} shiftX={lerp(330, 300, m)} shiftY={lerp(30, 0, m)} dawn={1.2} anomMix={a} year={yf} />
    <div style={{opacity: typeO}}><HeatFrames variant="part" part={6} mode="thermal" overlay /></div>
    {/* the measured planet */}
    <div style={{position: 'absolute', left: 150, top: 300, opacity: k0}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST}}>measured · surface temperature vs 1951-1980</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '112%', fontSize: 220, color: WHITE, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 24px #000'}}>{year}</div>
      {/* the decade ruler: a tick per decade, the marker moving along it */}
      <svg width={460} height={46} style={{display: 'block', marginTop: 6, overflow: 'visible'}}>
        <line x1={0} x2={460} y1={10} y2={10} stroke={MIST} strokeOpacity={0.5} strokeWidth={2} />
        {Array.from({length: 15}, (_, i) => 1880 + i * 10).concat([2025]).map((d) => { const x = ((d - 1880) / 145) * 460, on = yf >= d - 1e-6;
          return <line key={d} x1={x} x2={x} y1={d % 50 === 0 || d === 1880 || d === 2025 ? 0 : 4} y2={d % 50 === 0 || d === 1880 || d === 2025 ? 20 : 16} stroke={on ? WHITE : MIST} strokeOpacity={on ? 0.95 : 0.5} strokeWidth={2} />; })}
        <line x1={0} x2={((yf - 1880) / 145) * 460} y1={10} y2={10} stroke={WHITE} strokeWidth={3} />
        {[1880, 1950, 2025].map((d) => <text key={d} x={((d - 1880) / 145) * 460} y={44} textAnchor={d === 1880 ? 'start' : d === 2025 ? 'end' : 'middle'} fontFamily={F_MACHINE} fontSize={19} fill={MIST}>{d}</text>)}
      </svg>
    </div>
    <Lab x={154} y={680} t="a planet in crisis" size={44} o={fade(s, crisis - 0.1, crisis + 0.5)} />
    {/* NASA's own colour key, cooler -> warmer */}
    <div style={{position: 'absolute', left: 154, top: 770, opacity: k0}}>
      <div style={{width: 360, height: 14, background: 'linear-gradient(90deg, #0b3b78, #5f9ccf, #f2f0ee, #d9895f, #7c0e0e)'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', width: 360, fontFamily: F_MACHINE, fontSize: 19, color: MIST, marginTop: 6}}><span>cooler</span><span>warmer</span></div>
    </div>
    <Caption t="NASA GISS Surface Temperature Analysis (GISTEMP v4), via NASA Scientific Visualization Studio (5603) · smoothed, five-year means · grey: no data" o={k0} />
  </AbsoluteFill>;
};
