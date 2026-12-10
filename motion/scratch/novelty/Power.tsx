// #1 (P4-003, L91): electricity on a real map. Test frame at "A terawatt is about the output of a thousand large power stations."
// NASA Black Marble 2016 (equirectangular, 75N..58S); every plant of 1 GW or more in the WRI Global Power Plant Database (1,618) as a
// hairline ring sized by capacity (area ~ GW). A sweep runs west to east and fills rings until the counter reaches 1,000 (lands at ~103E).
// Steel = neutral quantity (TW), as in the P4 kit; the ledger top-right holds only what the narration has just said.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import plants from './data/plants.json';
import {Head, Lab, Source, STEEL, STEEL_D, WHITE} from './kit';

const P = plants as [number, number, number, string][];          // lon, lat, GW, fuel (sorted west -> east)
const MAP_W = 1920, MAP_H = 1920 * 1419 / 3840, TOP = 230, LAT0 = 75, LAT1 = -58;
const xy = (lon: number, lat: number): [number, number] => [(lon + 180) / 360 * MAP_W, TOP + (LAT0 - lat) / (LAT0 - LAT1) * MAP_H];
const N_LIT = 1000;                                              // the frame: the counter has just reached 1,000
const SWEEP = (P[N_LIT - 1][0] + P[N_LIT][0]) / 2;

export const Power: React.FC = () => {
  const [sx] = xy(SWEEP, 0);
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('blackmarble.jpg')} style={{position: 'absolute', left: 0, top: TOP, width: MAP_W, height: MAP_H, filter: 'brightness(0.62) contrast(1.08)'}} />
    {/* fade the map's top and bottom edges into black */}
    <AbsoluteFill style={{background: `linear-gradient(180deg, #000 ${TOP - 2}px, rgba(0,0,0,0) ${TOP + 70}px, rgba(0,0,0,0) ${TOP + MAP_H - 90}px, #000 ${TOP + MAP_H}px)`}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stopColor={STEEL} stopOpacity={0} /><stop offset="1" stopColor={STEEL} stopOpacity={0.16} /></linearGradient></defs>
      {/* the swept band (west of the sweep line) carries a faint wash, the line itself a hairline */}
      <rect x={sx - 220} y={TOP} width={220} height={MAP_H} fill="url(#sw)" />
      <line x1={sx} x2={sx} y1={TOP - 20} y2={TOP + MAP_H} stroke={WHITE} strokeWidth={1.2} strokeOpacity={0.75} />
      {P.map(([lon, lat, gw], i) => {
        const [x, y] = xy(lon, lat), r = 1.6 + 2.3 * Math.sqrt(gw), lit = i < N_LIT;
        return lit
          ? <circle key={i} cx={x} cy={y} r={r} fill={STEEL} fillOpacity={0.16} stroke="#E6ECF2" strokeWidth={1.1} strokeOpacity={0.92} />
          : <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={STEEL_D} strokeWidth={0.9} strokeOpacity={0.55} />;
      })}
    </svg>
    <Head t="A terawatt" sub="about the output of a thousand large power stations" />
    {/* the counter rides the sweep line */}
    <Lab x={sx + 16} y={TOP - 64} t="1,000" size={56} w={300} />
    <Lab x={sx + 18} y={TOP + 2} t="large power stations ≈ 1 TW" size={22} mono c="#E6ECF2" />
    {/* ledger: what the narration has said so far */}
    <div style={{position: 'absolute', right: 96, top: 74, textAlign: 'right', fontFamily: '"IBM Plex Mono", monospace', fontSize: 22, lineHeight: 1.6, color: '#D8D2CA', textShadow: '0 2px 8px #000'}}>
      <div>the world's data centres today: <span style={{color: WHITE}}>under 0.1 TW</span></div>
      <div>1–2% of the electricity humanity generates</div>
    </div>
    <Lab x={64} y={TOP + MAP_H + 18} t="every ring: a power station of 1 GW or more (1,618) · ring area = capacity · lit: the first 1,000, counted west to east" size={20} mono c="#BDB6AA" />
    <Source t="Power stations: WRI Global Power Plant Database v1.3.0 (2021), CC BY 4.0 · the 1,000 lit = 1.85 TW of capacity, about 1 TW of output at typical use · Night lights: NASA Earth Observatory, Black Marble 2016, public domain" />
  </AbsoluteFill>;
};
