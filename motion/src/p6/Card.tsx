// P6-001 + P6-002 (Part 0 -> 8.89 s), one continuous shot.
// P6-001 "Part Six. The Home.": the approved Part card (heat-vision Earth + type/HeatFrames overlay, as P3A's card); Part Six's
// face is South Asia (plan_film_wide: "P6 South Asia burning, leads into P6-002"): the camera sits over the Arabian Sea looking east.
// P6-002 "All of this happens on a planet in crisis": the camera pulls straight back off the card (the card's exit) and eases into
// a slow, steady orbit of the whole disc (v02, Geoff: the old tracking move was too fast to read), while the heat vision gives way to
// what it stands for: NASA GISTEMP v4 measured anomalies (smoothed, five-year means), 1980 -> 2025 in one continuous run.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HeatFrames} from '../type/HeatFrames';
import {Globe} from './Globe';
import {cardStage} from '../cardout/CardExit';
import {Caption, F_MACHINE, F_NARRATOR, FPS, Lab, MIST, WHITE, cue, fade, lerp, smooth, u01} from './kit';

export const CARD_END = 8.89;
// Card progression k = 0.8 (cardout/CardExit cardStage, docs/card_progression.md): the card starts higher, with more of the disc
// up and the sun at mid-morning; the pull-back then carries on from there to the whole measured planet.
const ST = cardStage(6, 56);
// the card's frame 0, as the Globe below draws it at s = 0 (m = 0, no drift, no orbit): P5's last shot climbs onto exactly this
// (match cut, 12 Dec, docs/match_cuts_20261212.md)
export const CARD6_AT0 = {lat: 17, lon: 56, alt: ST.alt, pitch: ST.pitch, heading: 78, decl: -20, sunLon: ST.sunLon, heat: 1, heatR: 1.45,
  shiftX: ST.shiftX, shiftY: ST.shiftY, dawn: ST.dawn, anomMix: 0, year: 1980};
const M0 = 3.1, M1 = 6.26;                   // the pull-back off the card, easing into the orbit
const O0 = 3.4, O1 = 5.77, OMEGA = 7;         // the orbit ramps up to OMEGA deg/s, then stays constant to the cut
// the year run (v06, Review 5 N64: "random jumps; smooth, recent years only"): one continuous, eased run 1980 -> 2025 over
// ST0..ST1 on the five-year means; the shader cross-fades neighbouring years every frame, so it reads as a tide.
const Y0R = 1980, Y1R = 2025, ST0 = 4.5, ST1 = 8.5;
const yearsAt = (s: number) => { const u = smooth(u01(s, ST0, ST1)); const y = lerp(Y0R, Y1R, u); return {y}; };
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
  const Y = yearsAt(s), yf = Y.y, year = Math.floor(yf + 1e-6);
  const typeO = 1 - fade(s, 3.25, 4.0);
  const crisis = cue('L123', 'crisis');
  const k0 = fade(s, 3.9, 4.4);                                    // the counter, ruler and key
  return <AbsoluteFill style={{background: '#000'}}>
    <Globe lat={lerp(17, 26, m)} lon={lerp(56, 76, m) + drift - orbit(s)} alt={lerp(ST.alt, 2.05, m)} pitch={lerp(ST.pitch, 0, m)} heading={lerp(78, 0, m)}
      decl={-20} sunLon={ST.sunLon} heat={1 - a} heatR={1.45} shiftX={lerp(ST.shiftX, 300, m)} shiftY={lerp(ST.shiftY, 0, m)} dawn={ST.dawn} anomMix={a} year={yf} />
    <div style={{opacity: typeO}}><HeatFrames variant="part" part={6} mode="thermal" overlay /></div>
    {/* the measured planet */}
    <div style={{position: 'absolute', left: 150, top: 300, opacity: k0}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: MIST}}>measured · surface temperature vs 1951-1980</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '112%', fontSize: 220, color: WHITE, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', textShadow: '0 0 24px #000'}}>{year}</div>
      {/* the ruler, 1980-2025: a tick every five years, the marker gliding along it */}
      <svg width={460} height={46} style={{display: 'block', marginTop: 6, overflow: 'visible'}}>
        <line x1={0} x2={460} y1={10} y2={10} stroke={MIST} strokeOpacity={0.5} strokeWidth={2} />
        {Array.from({length: 10}, (_, i) => Y0R + i * 5).map((d) => { const x = ((d - Y0R) / (Y1R - Y0R)) * 460, on = yf >= d - 1e-6, big = d % 10 === 0 || d === Y1R;
          return <line key={d} x1={x} x2={x} y1={big ? 0 : 4} y2={big ? 20 : 16} stroke={on ? WHITE : MIST} strokeOpacity={on ? 0.95 : 0.5} strokeWidth={2} />; })}
        <line x1={0} x2={((yf - Y0R) / (Y1R - Y0R)) * 460} y1={10} y2={10} stroke={WHITE} strokeWidth={3} />
        {[Y0R, 2000, Y1R].map((d) => <text key={d} x={((d - Y0R) / (Y1R - Y0R)) * 460} y={44} textAnchor={d === Y0R ? 'start' : d === Y1R ? 'end' : 'middle'} fontFamily={F_MACHINE} fontSize={19} fill={MIST}>{d}</text>)}
      </svg>
    </div>
    <Lab x={154} y={680} t="a planet in crisis" size={44} o={fade(s, crisis - 0.1, crisis + 0.5)} />
    {/* NASA's own colour key, cooler -> warmer */}
    <div style={{position: 'absolute', left: 154, top: 770, opacity: k0}}>
      <div style={{width: 360, height: 14, background: 'linear-gradient(90deg, #0b3b78, #5f9ccf, #f2f0ee, #d9895f, #7c0e0e)'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', width: 360, fontFamily: F_MACHINE, fontSize: 19, color: MIST, marginTop: 6}}><span>cooler</span><span>warmer</span></div>
    </div>
    <Caption t="NASA GISS Surface Temperature Analysis (GISTEMP v4), via NASA Scientific Visualization Studio (5603) · smoothed, five-year means · grey: no data" o={k0} w={720} since={s - 3.9} />
  </AbsoluteFill>;
};
