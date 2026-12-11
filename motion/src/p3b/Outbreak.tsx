// L77 "A global network of sensors catches a new outbreak within a week of the first cases" (Review 5, N41: no network lines;
// show what the sensors are). A whole, bright world map. The sensors: real wastewater-sampling sites (WastewaterSCAN US sites,
// NICD South Africa, ESR New Zealand: data/p3_wastewater_sites.json) and major international airports (air and aircraft-wastewater
// sampling), no links between them. Then an illustrative outbreak: first cases in one city, the city's wastewater sample is
// sequenced (metagenomics), an unknown sequence is flagged as a never-before-seen virus, and a day counter stops under a week.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries from 'world-atlas/countries-110m.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {EMBER, MIST, PAPER, fade, hash, snap, useCanvas, useS} from './kit';
import ww from './data/wastewater_sites.json';
import {toOld, w, wl} from './time';

const useT = (_at: number) => useS();
const COOL = '#7FE3FF', FLAG = '#FF3D7F';
const C = feature(countries as any, (countries as any).objects.countries) as any;
// major international airports (lon, lat): public locations
const AIRPORTS: [number, number][] = [[-0.45, 51.47], [2.55, 49.01], [8.56, 50.03], [4.76, 52.31], [55.36, 25.25], [51.61, 25.27], [103.99, 1.36], [113.91, 22.31],
  [139.78, 35.55], [126.45, 37.46], [121.81, 31.14], [116.6, 40.08], [77.1, 28.56], [72.87, 19.09], [100.75, 13.69], [106.65, -6.13], [151.18, -33.95], [144.84, -37.67],
  [174.79, -37.01], [28.24, -26.14], [18.6, -33.97], [3.32, 6.58], [36.93, -1.32], [31.4, 30.12], [38.8, 8.98], [-73.78, 40.64], [-118.41, 33.94], [-87.9, 41.98],
  [-84.43, 33.64], [-79.63, 43.68], [-99.07, 19.44], [-46.47, -23.43], [-58.54, -34.82], [-77.11, -12.02], [-74.15, 4.7], [-43.25, -22.81], [28.81, 41.26], [37.41, 55.97], [-3.57, 40.49], [12.25, 41.8]];
const HOME: [number, number] = [174.76, -36.85];                           // the illustrative outbreak city (Auckland area)
// cues from the live L77 words (re-take 11 Dec: "Sensors that read the genetic material in sewage and airport air around the world spot a
// never-before-seen virus or bacterium within a week of the first cases"), in v03 time
// v07: the shot now opens just before "sewage" (P3B WEAR_END); sites land on "sewage", airports on "airport" (live words)
const SENS = w('L77', 'Sensors') - 0.15, WW = toOld(wl('L77', 'sewage') + 0.05), AIRP = toOld(wl('L77', 'airport') - 0.1), CASES = w('L77', 'world', 2), SEQ = w('L77', 'spot') - 0.1,
  HIT = w('L77', 'never-before-seen'), FLAGT = w('L77', 'week');
const DAY = (s: number) => Math.max(0, Math.min(5, Math.floor((s - CASES) / ((HIT + 0.25 - CASES) / 5.2))));   // day 5 as the unknown sequence is flagged
const BASES = 'ACGT', BCOL: Record<string, string> = {A: '#7FE3FF', C: '#D4F000', G: '#F5E6DE', T: '#7A9CFF'};

export const Outbreak: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const proj = useMemo(() => geoEqualEarth().fitExtent([[300, 168], [1620, 812]], {type: 'Sphere'} as any), []);
  const sites = useMemo(() => (ww as {sites: {lat: number; lon: number}[]}).sites.map((p) => proj([p.lon, p.lat])!), [proj]);
  const air = useMemo(() => AIRPORTS.map((p) => proj(p)!), [proj]);
  const home = useMemo(() => proj(HOME)!, [proj]);
  const sens = fade(s, SENS, SENS + 0.4), cases = s > CASES, d = DAY(s);
  const hit = snap((s - HIT) / 0.35), flagged = s > FLAGT;
  const canvas = useCanvas((ctx) => {
    const path = geoPath(proj, ctx);
    ctx.fillStyle = '#16283A'; ctx.beginPath(); path({type: 'Sphere'} as any); ctx.fill();
    ctx.fillStyle = '#C5CCD3'; ctx.beginPath(); path(C); ctx.fill();
    ctx.strokeStyle = '#8D97A1'; ctx.lineWidth = 0.7; ctx.beginPath(); path(C); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); path({type: 'Sphere'} as any); ctx.stroke();
    // the sensors: wastewater sites (drop) and airports (diamond), popping in; no lines between them
    sites.forEach(([x, y], i) => { const a = snap((s - WW - hash(i, 3) * 0.5) / 0.2); if (a <= 0) return;
      ctx.globalAlpha = a; ctx.fillStyle = '#0E5E86'; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 7); ctx.fill(); ctx.fillStyle = COOL; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); });
    air.forEach(([x, y], i) => { const a = snap((s - AIRP - hash(i, 9) * 0.4) / 0.2); if (a <= 0) return;
      ctx.globalAlpha = a; ctx.fillStyle = '#0E5E86'; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E8FBFF'; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill(); });
    ctx.globalAlpha = 1;
    // the first cases (people, ember) in one city
    if (cases) for (let i = 0; i < 9; i++) { const a = snap((s - CASES - i * 0.05) / 0.2); if (a <= 0) continue;
      const an = hash(i, 1) * 6.28, r = 6 + hash(i, 2) * 16; ctx.fillStyle = EMBER; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(home[0] - 18 + Math.cos(an) * r, home[1] + Math.sin(an) * r, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // the city's sample: ring on the nearest wastewater site when the unknown sequence is found
    if (hit > 0) { ctx.strokeStyle = FLAG; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(home[0], home[1], 14 + 26 * (1 - hit) + 4 * Math.sin(s * 8), 0, 7); ctx.stroke(); }
  }, [s]);
  // the sequencing readout (bottom band)
  const reads = Array.from({length: 4}, (_, r) => Array.from({length: 46}, (_, k) => BASES[Math.floor(hash(k + Math.floor(s * 9) * 3, r * 17 + 5) * 4)]));
  const seqOn = fade(s, SEQ, SEQ + 0.25);
  const parts: [string, number, string][] = [['human', 0.62, '#5C6B78'], ['known bacteria', 0.31, '#3E7C99'], ['known viruses', 0.066, '#79B8D6'], ['unknown', 0.004, FLAG]];
  return <AbsoluteFill style={{background: '#0A1018'}}>
    {canvas}
    <div style={{position: 'absolute', left: 110, top: 56, fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 48, color: PAPER, opacity: sens}}>Sensors that read the sewage and the air</div>
    <div style={{position: 'absolute', left: 112, top: 122, fontFamily: F_MACHINE, fontSize: 20, color: MIST, opacity: sens}}>sampled and sequenced every day, looking for anything new</div>
    {/* direct labels: the two kinds of sensor */}
    <div style={{position: 'absolute', left: proj([-128, 47])![0] - 300, top: proj([-128, 47])![1] - 14, width: 300, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.25, color: COOL, opacity: fade(s, WW, WW + 0.3), background: 'rgba(10,18,28,0.85)', padding: '4px 8px', borderRadius: 6}}>wastewater plants<br />(real sampling sites)</div>
    <div style={{position: 'absolute', left: proj([-52, 24])![0], top: proj([-52, 24])![1], width: 260, fontFamily: F_MACHINE, fontSize: 19, lineHeight: 1.25, color: '#E8FBFF', opacity: fade(s, AIRP, AIRP + 0.3), background: 'rgba(10,18,28,0.85)', padding: '4px 8px', borderRadius: 6}}>airports: air and<br />aircraft wastewater</div>
    {/* the day counter */}
    <div style={{position: 'absolute', right: 64, top: 96, textAlign: 'right', opacity: cases ? 1 : 0}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: flagged ? COOL : MIST}}>{flagged ? 'caught in under a week' : 'since the first cases'}</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 72, color: flagged ? COOL : PAPER, fontVariantNumeric: 'tabular-nums'}}>day {d}</div>
    </div>
    <div style={{position: 'absolute', left: home[0] - 330, top: home[1] - 80, width: 300, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 19, color: EMBER, opacity: fade(s, CASES + 0.05, CASES + 0.3)}}><span style={{background: 'rgba(10,18,28,0.85)', padding: '4px 8px', borderRadius: 6}}>first cases</span></div>
    {/* sequencing band */}
    <div style={{position: 'absolute', left: 110, top: 728, width: W - 220, height: 170, opacity: seqOn, background: 'rgba(10,16,24,0.82)', borderRadius: 8, padding: '6px 10px'}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 18, color: MIST}}>the city's wastewater, sampled and sequenced every day · real sites: WastewaterSCAN (US), NICD (South Africa), ESR (New Zealand) · outbreak illustrative</div>
      <div style={{position: 'absolute', left: 0, top: 34, fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, letterSpacing: 1}}>
        {reads.map((r, i) => <div key={i}>{r.map((b, k) => <span key={k} style={{color: BCOL[b]}}>{b}</span>)}</div>)}
      </div>
      <div style={{position: 'absolute', left: 700, top: 40, width: 640, height: 30, display: 'flex'}}>
        {parts.map(([n, f, c]) => <div key={n} style={{width: `${Math.max(f, 0.012) * 100}%`, background: c, height: 30}} />)}
      </div>
      <div style={{position: 'absolute', left: 700, top: 80, width: 640, fontFamily: F_MACHINE, fontSize: 16, color: MIST}}>human 62% · known bacteria 31% · known viruses 6.6% · <span style={{color: FLAG}}>unknown 0.4%</span></div>
      <div style={{position: 'absolute', left: 1380, top: 30, width: 330, fontFamily: F_MACHINE, fontSize: 21, lineHeight: 1.3, color: FLAG, opacity: fade(s, HIT, HIT + 0.25)}}>no match in any database: a new virus</div>
      <div style={{position: 'absolute', left: 1380, top: 100, width: 400, fontFamily: F_MACHINE, fontSize: 21, color: COOL, opacity: fade(s, HIT + 0.3, HIT + 0.5)}}>flagged on day 5</div>
    </div>
  </AbsoluteFill>;
};
