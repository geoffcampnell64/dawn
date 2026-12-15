// P6-006 (L125, 45.13 -> 60.88): where humid heat passes what an adult body can cool by sweating.
// v06 (Review 5 N67, G7): the heat-field map: the whole South Asia region in context (Arabia to Indochina, the Himalaya to Sri
// Lanka), land as the cool indigo body (look D, DOG11), the sea a dusty slate ground, the heat burning into the land with a soft glow (v8: no longer; see below).
// No world zoom, no black-on-black; the three countries are lit on their names. Kong et al. 2026 (Zenodo
// 19898481): annual hours beyond the middle-aged limit, mean of 15 CMIP6 models, at 1.5 and 2.0 °C of global warming (the
// published layers; no interpolation). World -> a push into India, Pakistan and Bangladesh only (each lit on its name); the layer
// builds 1.5 -> 2.0 on "approaching the point". Alive: a slow push, and Delhi's season plays in an inset (the same paper's hourly
// exceedance probability, summed per day), its cursor sweeping the year.
// 14 Dec notes (item 8, D8): it opens on the WHOLE WORLD (the Kong layer is global) during "Most of the danger falls on people who
// did little to cause it", then moves in slowly to South Asia on "Across India, Pakistan and Bangladesh" (one straight zoom about
// the fixed point of the two views, scale eased in log space), then the slow push holds. Restyled: a dark ocean, land a dark neutral,
// thin coastlines (world-atlas land-50m) with faint borders, the published classes in their own warm ramp (the PNGs' colours), a
// clean key. The labels audit removes "India · Pakistan · Bangladesh" and the population line (the narration says them).
// v8 (Geoff 15 Dec: "remove the flames motif but keep the vibe"): the blurred glow under the classes and the fire ramp (dark red ->
// orange -> pale yellow) read as flames. Now: no blur, the same published classes recoloured 1:1 into one calm rose-red ramp that only
// gets lighter with more hours (tools/edit/heat_calm_pngs.py -> *_calm.png), crisp edges, and one slow, shallow breath in the heat
// layer's strength (6.5 s period, +-4 %) so the field stays alive without any flicker.
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import land50 from 'world-atlas/land-50m.json';
import climate from './data/climate.json';
import {Caption, F_MACHINE, Lab, MIST, W, W6, H, WHITE, cue, fade, lerp, smooth, u01, useT} from './kit';

const proj = geoEquirectangular().scale(1800 / Math.PI).translate([1800, 900]);    // map space: x = (lon + 180) * 10, y = (90 - lat) * 10
const gp = geoPath(proj);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FC = feature(countries50 as any, (countries50 as any).objects.countries) as unknown as {features: {id: string; properties: {name: string}}[]};
const D_ALL = FC.features.map((f) => gp(f as never) ?? '').join('');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D_LAND = gp(feature(land50 as any, (land50 as any).objects.land) as never) ?? '';
const ID = {india: '356', pakistan: '586', bangladesh: '050'};
const dOf = (id: string) => gp(FC.features.find((f) => f.id === id) as never) ?? '';
const CLASSES: [string, string][] = [['1-50', '#7A3238'], ['50-200', '#A83C3E'], ['200-500', '#D45E52'], ['500+', '#F2A08C']];   // = tools/edit/heat_calm_pngs.py
const INK = '#D45E52';   // the inset's season line, the 200-500 class
const DELHI = {lon: 77.2, lat: 28.6};
const mx = (lon: number) => (lon + 180) * 10, my = (lat: number) => (90 - lat) * 10;

export const Heat: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({across: cue('L125', 'Across'), india: cue('L125', 'India'), pak: cue('L125', 'Pakistan'), bang: cue('L125', 'Bangladesh'), home: cue('L125', 'home'),
    people: cue('L125', 'people', 2, true), heat: cue('L125', 'heat'), approach: cue('L125', 'approaching'), stop: cue('L125', 'stop'), sweat: cue('L125', 'sweating', 1, true)}), []);
  const D3 = useMemo(() => [dOf(ID.india), dOf(ID.pakistan), dOf(ID.bangladesh)], []);
  // camera in map space (x = (lon + 180) * 10, y = (90 - lat) * 10). View 0: the whole world (3600 px wide -> 1920), its top under the
  // title; view 1: South Asia, the subcontinent right of the text (as before). screen = map * k + t. The move is a zoom about the
  // fixed point p of the two views (p * k0 + t0 = p * k1 + t1), k eased in log space, so the region grows straight out of the world.
  const k0 = W / 3600, t0: [number, number] = [0, 200 - 60 * k0];
  const kA = 2.55, cx = 2585, cy = 665, t1: [number, number] = [W * 0.6 - cx * kA, H * 0.53 - cy * kA];
  const mv = smooth(u01(s, C.across - 0.6, C.bang + 1.4));                 // the move in, on the narration (~4 s)
  const push = 1 + 0.05 * smooth(u01(s, C.bang + 1.4, W6(67.39)));         // then the slow push, as before
  const pX = (t1[0] - t0[0]) / (k0 - kA), pY = (t1[1] - t0[1]) / (k0 - kA), qX = pX * k0 + t0[0], qY = pY * k0 + t0[1];
  const kM = Math.exp(lerp(Math.log(k0), Math.log(kA), mv));
  let tx = qX - pX * kM, ty = qY - pY * kM, k = kM;
  if (push > 1) { const fx = W * 0.6, fy = H * 0.53; tx = fx - (fx - tx) * push; ty = fy - (fy - ty) * push; k = kM * push; }
  const lit = [fade(s, C.india, C.india + 0.4), fade(s, C.pak, C.pak + 0.4), fade(s, C.bang, C.bang + 0.4)];
  const b20 = smooth(u01(s, C.approach - 0.3, C.stop + 0.3));            // 1.5 -> 2.0 °C
  const only3 = fade(s, C.india, C.bang + 0.4);                          // the neighbours ease back a little (still readable)
  const sw = 1 / k;
  const breath = 0.96 + 0.04 * Math.cos((2 * Math.PI * (s - at)) / 6.5);   // slow and shallow: a breath, never a flicker
  const Layer: React.FC<{x: '1p5' | '2p0'; o: number}> = ({x, o}) => <g opacity={o}>
    <g clipPath="url(#land)"><image href={staticFile(`p6/kong/world_${x}_calm.png`)} x={0} y={0} width={3600} height={1800} preserveAspectRatio="none" />
      <image href={staticFile(`p6/kong/sasia_${x}_calm.png`)} x={mx(55)} y={my(45)} width={500} height={450} preserveAspectRatio="none" /></g>
  </g>;
  // Delhi's season (expected hours a day beyond the limit), the cursor sweeping the year
  const dh = (climate.delhi as Record<string, number[]>)[b20 > 0.5 ? '2.0' : '1.5'];
  const day = Math.floor(((s - at) * 34) % 365);
  const IW = 420, IH = 110, ix = 110, iy = 700;   // G9 (QA 12 Dec): the inset out of the subtitle band (was iy 800)
  const dmax = Math.max(...dh) * 1.15;
  const ip = dh.map((v, i) => `${i ? 'L' : 'M'}${(ix + (i / 364) * IW).toFixed(1)},${(iy + IH - (v / dmax) * IH).toFixed(1)}`).join('');
  const insetO = fade(s, C.heat, C.heat + 0.6);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="land"><path d={D_ALL} /></clipPath>
        <radialGradient id="sea" cx="58%" cy="45%" r="75%"><stop offset="0%" stopColor="#0B1119" /><stop offset="100%" stopColor="#05080C" /></radialGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#sea)" />
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        {/* land: a dark neutral body; the three countries a shade lighter once named */}
        <path d={D_LAND} fill="#1C2026" />
        {D3.map((d, i) => <path key={i} d={d} fill="#272C34" opacity={lit[i]} />)}
        {/* the heat: steady, crisp class fields (v8: the blurred glow under them is gone), breathing slowly */}
        <g opacity={(1 - 0.3 * only3) * breath}><Layer x="1p5" o={1 - b20} /><Layer x="2p0" o={b20} /></g>
        <g clipPath="url(#three)" opacity={breath}>{/* the three countries at full strength */}
          <Layer x="1p5" o={(1 - b20) * only3} /><Layer x="2p0" o={b20 * only3} /></g>
        <path d={D_ALL} fill="none" stroke="#8E97A8" strokeOpacity={0.18} strokeWidth={0.5 * sw} />{/* borders, faint */}
        <path d={D_LAND} fill="none" stroke="#B9C1CE" strokeOpacity={0.7} strokeWidth={0.75 * sw} />{/* coastlines, thin */}
        {D3.map((d, i) => <path key={i} d={d} fill="none" stroke={WHITE} strokeWidth={1.4 * sw} opacity={lit[i] * 0.9} />)}
        <circle cx={mx(DELHI.lon)} cy={my(DELHI.lat)} r={5 * sw} fill={WHITE} opacity={insetO} />
      </g>
      <defs><clipPath id="three">{D3.map((d, i) => <path key={i} d={d} />)}</clipPath></defs>
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {/* the season inset */}
      <g opacity={insetO}>
        <rect x={ix - 20} y={iy - 70} width={IW + 40} height={IH + 120} fill="rgba(6,9,13,0.86)" />
        <path d={ip} fill="none" stroke={INK} strokeWidth={2} />
        <line x1={ix} x2={ix + IW} y1={iy + IH} y2={iy + IH} stroke={MIST} strokeOpacity={0.6} />
        <line x1={ix + (day / 364) * IW} x2={ix + (day / 364) * IW} y1={iy} y2={iy + IH} stroke={WHITE} strokeOpacity={0.8} />
        <circle cx={ix + (day / 364) * IW} cy={iy + IH - (dh[day] / dmax) * IH} r={4} fill={WHITE} />
        {['Jan', 'Apr', 'Jul', 'Oct'].map((m, i) => <text key={m} x={ix + (i * 91 / 364) * IW} y={iy + IH + 26} fill={MIST} fontSize={17} fontFamily={F_MACHINE}>{m}</text>)}
      </g>
    </svg>
    <Lab x={ix} y={iy - 60} t="Delhi through the year" size={22} o={insetO} />
    <Lab x={ix} y={iy - 30} t={`expected hours a day beyond the limit · ${b20 > 0.5 ? '2.0' : '1.5'} °C`} size={16} mono c={MIST} o={insetO} />
    {/* titles and labels */}
    <div style={{position: 'absolute', left: 110, top: 64, opacity: fade(s, at, at + 0.5), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>
      <div style={{fontFamily: '"Archivo Variable"', fontWeight: 200, fontStretch: '125%', fontSize: 54, color: WHITE}}>Heat the body cannot sweat away</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 21, color: '#E6DDD0', marginTop: 6}}>projection · hours a year beyond what an adult's body can cool · mean of 15 climate models</div>
    </div>
    <Lab x={110} y={250} t={b20 > 0.5 ? 'at 2.0 °C of global warming' : 'at 1.5 °C of global warming'} size={34} shadow o={fade(s, at + 0.3, at + 0.9)} />
    {/* class key: one horizontal ramp, the classes' own colours, the hours under each step */}
    <div style={{position: 'absolute', left: 110, top: 312, opacity: fade(s, at + 0.3, at + 0.9), textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 17, color: '#C9C2B6', marginBottom: 8}}>hours a year beyond the limit</div>
      <div style={{display: 'flex', gap: 3}}>{CLASSES.map(([t, c]) => <div key={t} style={{width: 92}}>
        <div style={{height: 12, background: c}} /><div style={{fontFamily: F_MACHINE, fontSize: 17, color: WHITE, marginTop: 6}}>{t}</div></div>)}</div>
    </div>
    <Caption t="Kong et al. 2026 (Zenodo 19898481), 15 CMIP6 models, middle-aged adults · physiology: Vecellio et al. 2022 · population: UN WPP 2024" o={fade(s, at, at + 0.5)} since={s - at} />
  </AbsoluteFill>;
};
