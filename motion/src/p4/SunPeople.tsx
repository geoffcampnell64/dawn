// P4-015 (L97 "... because the sunniest land is rarely where people live."): the real solar resource map (Global Solar Atlas,
// World Bank / ESMAP / Solargis, CC BY 4.0: data only, its legend and logos cropped off), then the real night lights (NASA Black
// Marble) laid over it in the same geometry; the sun dims and the gap is held. Slow push throughout.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {H, W, fade, lerp, useT, useU} from './kit';

const MW = 1800, MH = 711, X = (W - MW) / 2, Y = 250;
const ll = (lon: number, lat: number): [number, number] => {           // the map's own geometry (fitted to its graticule)
  const px = 90 + (lon + 165) * 3.4394, LAT = [60, 45, 30, 15, 0, -15, -30, -45, -60], PY = [128, 200, 258, 312, 365, 415, 470, 530, 590];
  let i = 0; while (i < LAT.length - 2 && lat < LAT[i + 1]) i++;
  const py = lerp(PY[i], PY[i + 1], (LAT[i] - lat) / (LAT[i] - LAT[i + 1]));
  return [X + (px - 62) * (MW / (1225 - 62)), Y + (py - 122) * (MH / (582 - 122))];
};
export const SunPeople: React.FC = () => {
  const s = useT(), u = useU(), k = lerp(1.0, 1.06, u);
  const g = fade(s, 131.44, 132.14), lights = fade(s, 137.14, 137.84), dim = 1 - 0.75 * lights;
  const [sx, sy] = ll(12, 23), [ex, ey] = ll(10, 50), [ix, iy] = ll(78, 25);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '52% 55%'}}>
      <Img src={staticFile('p4/ghi.png')} style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, opacity: g * dim, filter: `saturate(${1 - 0.5 * lights})`}} />
      <Img src={staticFile('p4/lights.png')} style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, opacity: lights, mixBlendMode: 'screen', filter: 'brightness(3.4) contrast(1.15)'}} />
      <Svg>
        <g opacity={fade(s, 136.29, 136.74)}><circle cx={sx} cy={sy} r={8} fill="none" stroke={K.white} strokeWidth={2} />
          <Tag x={sx + 18} y={sy + 8} t="the sunniest land" size={30} /></g>
        <g opacity={lights}><circle cx={ex} cy={ey} r={8} fill="none" stroke={K.white} strokeWidth={2} /><Tag x={ex + 18} y={ey - 10} t="where people live" size={30} />
          <circle cx={ix} cy={iy} r={8} fill="none" stroke={K.white} strokeWidth={2} /></g>
      </Svg>
    </AbsoluteFill>
    <Title t={s < 137.14 ? 'Sunlight' : 'Sunlight, and people'} sub={s < 137.14 ? 'yearly solar energy on flat ground: green low, red and pink high' : 'night lights (where people live) over the sunlight map'} />
    <Svg><Tag x={110} y={H - 40} t="Global Solar Atlas 2.0, World Bank / ESMAP / Solargis (CC BY 4.0), legend cropped · lights: NASA Black Marble · same map geometry" size={18} c={K.mist} mono /></Svg>
  </AbsoluteFill>;
};
