// P4-014 (L97 "... because the sunniest land is rarely where people live."), Review 6: the WHOLE world, uncut, in colours that
// feel like sunlight (one warm ramp, grey-blue where the sun is weakest to deep amber where it is strongest; recoloured from the
// Global Solar Atlas map by tools/data/p4_r6_data.py), on the film's slate sea. Then the real night lights (NASA) over it in the
// same geometry; the sun dims, and the shot HOLDS on where people live (it runs into the IEA sentence).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Svg, Tag} from '../charts/ChartKit';
import {DAY, DayTitle, SRC_Y, cue, fade, lerp, useT, useU} from './kit';

const MW = 1400, MH = 700, X = 260, Y = 222;                                    // plate carree, whole world, bottom at y = 922
const ll = (lon: number, lat: number): [number, number] => [X + (lon + 180) / 360 * MW, Y + (90 - lat) / 180 * MH];
export const SUN_CUE = {sunniest: cue('L97', 'sunniest'), rarely: cue('L97', 'rarely'), people: cue('L97', 'people')};
export const SunPeople: React.FC = () => {
  const s = useT(), u = useU(), k = lerp(1.0, 1.06, u), C = SUN_CUE;
  const g = 1, lights = fade(s, C.rarely - 0.2, C.rarely + 0.6), dim = 1 - 0.4 * lights;
  const [sx, sy] = ll(12, 23), [ax, ay] = ll(135, -25), [mx, my] = ll(45, 23), [ex, ey] = ll(8, 50), [ix, iy] = ll(80, 24), [cx, cy] = ll(114, 32), [nx, ny] = ll(-78, 40);
  const Mark: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => <circle cx={x} cy={y} r={30} fill="none" stroke={c} strokeWidth={3.5} />;
  return <AbsoluteFill style={{background: DAY.paper}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '58% 42%'}}>
      <div style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, background: '#2E4A66', opacity: g}} />
      <Img src={staticFile('p4/sun_world_v2.png')} style={{position: 'absolute', left: X, top: Y, width: MW, height: MH, opacity: dim, filter: 'none'}} />
      {/* NASA Black Marble 2016 (plate carree, 75N..58S), in the same whole-world frame */}
      <Img src={staticFile('p4/blackmarble.jpg')} style={{position: 'absolute', left: X, top: Y + (15 / 180) * MH, width: MW, height: (133 / 180) * MH, opacity: lights, mixBlendMode: 'screen', filter: 'grayscale(1) brightness(2.4) contrast(1.5)'}} />
      <Svg>
        <g opacity={fade(s, C.sunniest - 0.1, C.sunniest + 0.3) * (1 - 0.5 * lights)}><Mark x={sx} y={sy} c="#FFF4D6" /><Mark x={ax} y={ay} c="#FFF4D6" /><Mark x={mx} y={my} c="#FFF4D6" />
          <Tag x={sx} y={sy + 64} t="the sunniest land" size={32} c="#FFFFFF" anchor="middle" /></g>
        <g opacity={fade(s, C.people - 0.1, C.people + 0.3)}><Mark x={ex} y={ey} c="#FFFFFF" /><Mark x={ix} y={iy} c="#FFFFFF" /><Mark x={cx} y={cy} c="#FFFFFF" /><Mark x={nx} y={ny} c="#FFFFFF" />
          <Tag x={ex - 40} y={ey - 40} t="where people live" size={34} anchor="end" c="#FFFFFF" /></g>
      </Svg>
    </AbsoluteFill>
    <DayTitle t={s < C.rarely - 0.2 ? 'Sunlight' : 'Sunlight, and people'} sub={s < C.rarely - 0.2 ? 'yearly sunshine on flat ground' : 'night lights, where people live, over the sunlight map'} />
    {/* the ramp's key (one sequential warm hue), top-right */}
    <div style={{position: 'absolute', right: 110, top: 104, width: 300, height: 12, background: 'linear-gradient(90deg, #5C6876, #96927F, #D6BE78, #F6CE5C, #FAA834, #EC6E26)', opacity: 1 - 0.6 * lights}} />
    <Svg><g opacity={1 - 0.6 * lights}><Tag x={W_ - 410} y={140} t="less sun" size={17} c={DAY.mute} mono /><Tag x={W_ - 110} y={140} t="more sun" size={17} c={DAY.mute} anchor="end" mono /></g>
      <Tag x={110} y={SRC_Y} t="Global Solar Atlas 2.0, World Bank / ESMAP / Solargis (CC BY 4.0), re-projected and recoloured · lights: NASA Black Marble" size={17} c={DAY.mute} mono /></Svg>
  </AbsoluteFill>;
};
const W_ = 1920;
