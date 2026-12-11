// P4-014 (L97 "... because the sunniest land is rarely where people live."), Review 5 N48/G7: the WHOLE world, no cropped
// hemispheres. Plate carree, 1760 x 880. The real solar resource (Global Solar Atlas 2.0, World Bank / ESMAP / Solargis, CC BY 4.0;
// re-projected from its own graticule onto real land by tools/data/p4_r5_data.py; land beyond its coverage, above ~60N and below
// ~55S, shaded in its lowest colour), then the real night lights (NASA) laid over it in the same geometry; the sun dims, the gap is held.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Svg, Tag} from '../charts/ChartKit';
import {DAY, DayTitle, H, cue, fade, lerp, useT, useU} from './kit';

const MW = 1760, MH = 880, X = 80, Y = 180;
const ll = (lon: number, lat: number): [number, number] => [X + (lon + 180) / 360 * MW, Y + (90 - lat) / 180 * MH];
export const SUN_CUE = {start: 132.83, sunniest: cue('L97', 'sunniest'), rarely: cue('L97', 'rarely'), people: cue('L97', 'people')};
export const SunPeople: React.FC = () => {
  const s = useT(), u = useU(), k = lerp(1.0, 1.035, u), C = SUN_CUE;
  const g = fade(s, C.start, C.start + 0.7), lights = fade(s, C.rarely - 0.2, C.rarely + 0.6), dim = 1 - 0.72 * lights;
  const [sx, sy] = ll(12, 23), [ax, ay] = ll(135, -25), [ex, ey] = ll(8, 50), [ix, iy] = ll(80, 24), [cx, cy] = ll(114, 32);
  const Mark: React.FC<{x: number; y: number}> = ({x, y}) => <circle cx={x} cy={y} r={34} fill="none" stroke="#FFFFFF" strokeWidth={3} />;
  return <AbsoluteFill style={{background: DAY.paper}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 56%'}}>
      <div style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, background: '#2A4E6C', opacity: g}} />
      <Img src={staticFile('p4/sun_world.png')} style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, opacity: g * dim, filter: `saturate(${1 - 0.45 * lights})`}} />
      {/* NASA Black Marble 2016 (plate carree, 75N..58S): placed in the same whole-world frame; there are no lights beyond it */}
      <Img src={staticFile('p4/blackmarble.jpg')} style={{position: 'absolute', left: X, top: Y + (15 / 180) * MH, width: MW, height: (133 / 180) * MH, opacity: lights, mixBlendMode: 'screen', filter: 'brightness(1.9) contrast(1.25)'}} />
      <Svg>
        <g opacity={fade(s, C.sunniest - 0.1, C.sunniest + 0.3)}><Mark x={sx} y={sy} /><Mark x={ax} y={ay} />
          <Tag x={sx + 46} y={sy + 10} t="the sunniest land" size={34} c="#FFFFFF" /></g>
        <g opacity={fade(s, C.people - 0.1, C.people + 0.3)}><Mark x={ex} y={ey} /><Mark x={ix} y={iy} /><Mark x={cx} y={cy} />
          <Tag x={ex - 46} y={ey - 36} t="where people live" size={34} anchor="end" c="#FFFFFF" /></g>
      </Svg>
    </AbsoluteFill>
    <DayTitle t={s < C.rarely - 0.2 ? 'Sunlight' : 'Sunlight, and people'} sub={s < C.rarely - 0.2 ? 'yearly solar energy on flat ground: green low, red and pink high' : 'night lights, where people live, over the sunlight map'} />
    <Svg><Tag x={110} y={H - 40} t="Global Solar Atlas 2.0, World Bank / ESMAP / Solargis (CC BY 4.0), re-projected; polar land beyond its coverage shaded low · lights: NASA Black Marble" size={18} c={DAY.mute} mono /></Svg>
  </AbsoluteFill>;
};
