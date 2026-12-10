// #5 (P7-013/014, L141): every language where it is spoken. Test frame at "More than four in ten of the world's seven thousand languages
// are endangered." 6,712 living spoken L1 languages from Glottolog 5.4 (CC BY 4.0) at their Glottolog coordinates; endangered
// (Glottolog AES: threatened, shifting, moribund, nearly extinct) in ember = people; the rest in steel. Base: NASA Blue Marble relief,
// darkened to a warm night. Equirectangular, 75N..58S, so a dot sits exactly at its coordinates.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import langs from './data/langs.json';
import {EMB, Head, Lab, Source, STEEL_D} from './kit';

const L = langs as [number, number, number, string][];          // lon, lat, endangered 0/1, macroarea
const MAP_W = 1920, MAP_H = 1920 * 1419 / 3840, TOP = 236, LAT0 = 75, LAT1 = -58;
const xy = (lon: number, lat: number): [number, number] => [(lon + 180) / 360 * MAP_W, TOP + (LAT0 - lat) / (LAT0 - LAT1) * MAP_H];

export const Languages: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Img src={staticFile('topo.jpg')} style={{position: 'absolute', left: 0, top: TOP, width: MAP_W, height: MAP_H,
    filter: 'grayscale(0.85) sepia(0.35) brightness(0.30) contrast(1.25)'}} />
  <AbsoluteFill style={{background: `linear-gradient(180deg, #000 ${TOP - 2}px, rgba(0,0,0,0) ${TOP + 60}px, rgba(0,0,0,0) ${TOP + MAP_H - 80}px, #000 ${TOP + MAP_H}px)`}} />
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {/* steel first, ember on top: the endangered share is what the eye reads */}
    {L.filter((l) => !l[2]).map(([lon, lat], i) => { const [x, y] = xy(lon, lat); return <circle key={'s' + i} cx={x} cy={y} r={1.9} fill={STEEL_D} fillOpacity={0.85} />; })}
    {L.filter((l) => l[2]).map(([lon, lat], i) => { const [x, y] = xy(lon, lat); return <circle key={'e' + i} cx={x} cy={y} r={2.1} fill={EMB.ember} fillOpacity={0.9} />; })}
  </svg>
  <Head t="About 7,000 languages" sub="each one dot, where it is spoken" />
  {/* direct labels on the two inks */}
  <div style={{position: 'absolute', right: 96, top: 74, textAlign: 'right'}}>
    <div style={{fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 48, color: EMB.hot, textShadow: '0 2px 10px #000'}}>more than 4 in 10 endangered</div>
  </div>
  {/* region callouts where the ember is densest (labels only, no numbers the narration does not say) */}
  <Lab x={xy(146, -6)[0] - 40} y={xy(146, -6)[1] + 34} t="New Guinea" size={22} mono c="#E8D9C8" />
  <Lab x={xy(-100, 18)[0] - 150} y={xy(-100, 18)[1] + 30} t="Mexico & Central America" size={22} mono c="#E8D9C8" />
  <Lab x={xy(-2, 4)[0] - 60} y={xy(-2, 4)[1] + 26} t="not endangered" size={22} mono c="#AFB7C2" />
  <Lab x={xy(134, -24)[0] - 50} y={xy(134, -24)[1] + 20} t="Australia" size={22} mono c="#E8D9C8" />
  <Source t="Languages: Glottolog 5.4 (Hammarström, Forkel, Haspelmath & Bank), CC BY 4.0: 6,712 living spoken languages at their Glottolog coordinates; endangered = Glottolog AES threatened to nearly extinct (4,082) · Relief: NASA Blue Marble Next Generation, public domain" />
</AbsoluteFill>;
