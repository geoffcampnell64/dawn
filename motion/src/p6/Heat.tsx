// P6-006 (L125, 45.13 -> 60.88): where humid heat passes what an adult body can cool by sweating.
// v06 (Review 5 N67, G7): the heat-field map: the whole South Asia region in context (Arabia to Indochina, the Himalaya to Sri
// Lanka), land as the cool indigo body (look D, DOG11), the sea a dusty slate ground, the heat burning into the land with a soft glow.
// No world zoom, no black-on-black; the three countries are lit on their names. Kong et al. 2026 (Zenodo
// 19898481): annual hours beyond the middle-aged limit, mean of 15 CMIP6 models, at 1.5 and 2.0 °C of global warming (the
// published layers; no interpolation). World -> a push into India, Pakistan and Bangladesh only (each lit on its name); the layer
// builds 1.5 -> 2.0 on "approaching the point". Alive: a slow push, and Delhi's season plays in an inset (the same paper's hourly
// exceedance probability, summed per day), its cursor sweeping the year.
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import climate from './data/climate.json';
import {Caption, F_MACHINE, HEAT, Lab, MIST, W, W6, H, WHITE, cue, fade, lerp, smooth, u01, useT} from './kit';

const proj = geoEquirectangular().scale(1800 / Math.PI).translate([1800, 900]);    // map space: x = (lon + 180) * 10, y = (90 - lat) * 10
const gp = geoPath(proj);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FC = feature(countries50 as any, (countries50 as any).objects.countries) as unknown as {features: {id: string; properties: {name: string}}[]};
const D_ALL = FC.features.map((f) => gp(f as never) ?? '').join('');
const ID = {india: '356', pakistan: '586', bangladesh: '050'};
const dOf = (id: string) => gp(FC.features.find((f) => f.id === id) as never) ?? '';
const CLASSES: [string, string][] = [['1-50', '#8C2A1F'], ['50-200', '#CD3313'], ['200-500', '#E46C26'], ['500+', '#F5D3A0']];
const DELHI = {lon: 77.2, lat: 28.6};
const mx = (lon: number) => (lon + 180) * 10, my = (lat: number) => (90 - lat) * 10;

export const Heat: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({across: cue('L125', 'Across'), india: cue('L125', 'India'), pak: cue('L125', 'Pakistan'), bang: cue('L125', 'Bangladesh'), home: cue('L125', 'home'),
    people: cue('L125', 'people', 2, true), heat: cue('L125', 'heat'), approach: cue('L125', 'approaching'), stop: cue('L125', 'stop'), sweat: cue('L125', 'sweating', 1, true)}), []);
  const D3 = useMemo(() => [dOf(ID.india), dOf(ID.pakistan), dOf(ID.bangladesh)], []);
  // camera in map space: the region, centred so the subcontinent sits right of the text, a slow push
  const k = 2.55 * (1 + 0.06 * smooth(u01(s, at, W6(67.39))));   // over the shot (old at + 15.7, warped)
  const cx = 2585, cy = 665;
  const tx = W * 0.6 - cx * k, ty = H * 0.53 - cy * k;
  const lit = [fade(s, C.india, C.india + 0.4), fade(s, C.pak, C.pak + 0.4), fade(s, C.bang, C.bang + 0.4)];
  const b20 = smooth(u01(s, C.approach - 0.3, C.stop + 0.3));            // 1.5 -> 2.0 °C
  const only3 = fade(s, C.india, C.bang + 0.4);                          // the neighbours ease back a little (still readable)
  const sw = 1 / k;
  const Layer: React.FC<{x: '1p5' | '2p0'; o: number; glow?: boolean}> = ({x, o, glow}) => <g opacity={o} filter={glow ? 'url(#hglow)' : undefined}>
    <g clipPath="url(#land)"><image href={staticFile(`p6/kong/world_${x}.png`)} x={0} y={0} width={3600} height={1800} preserveAspectRatio="none" />
      <image href={staticFile(`p6/kong/sasia_${x}.png`)} x={mx(55)} y={my(45)} width={500} height={450} preserveAspectRatio="none" /></g>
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
        <radialGradient id="sea" cx="58%" cy="45%" r="75%"><stop offset="0%" stopColor="#1E2638" /><stop offset="100%" stopColor="#121826" /></radialGradient>
        <filter id="hglow" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2" /></filter></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#sea)" />
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        {/* land: the cool body; the three countries a shade lighter */}
        <path d={D_ALL} fill="#3B4263" stroke="#7E88AE" strokeOpacity={0.55} strokeWidth={0.7 * sw} />
        {D3.map((d, i) => <path key={i} d={d} fill="#475077" />)}
        {/* the heat: a soft glow under the crisp classes (heat-field look) */}
        <g opacity={1 - 0.3 * only3}><Layer x="1p5" o={(1 - b20) * 0.9} glow /><Layer x="2p0" o={b20 * 0.9} glow /></g>
        <g opacity={0.88 - 0.3 * only3}><Layer x="1p5" o={1 - b20} /><Layer x="2p0" o={b20} /></g>
        <g clipPath="url(#three)">{/* the three countries at full strength */}
          <Layer x="1p5" o={(1 - b20) * only3} /><Layer x="2p0" o={b20 * only3} /></g>
        <path d={D_ALL} fill="none" stroke="#9AA3C6" strokeOpacity={0.35} strokeWidth={0.6 * sw} />
        {D3.map((d, i) => <path key={i} d={d} fill="none" stroke={WHITE} strokeWidth={1.8 * sw} opacity={lit[i]} />)}
        <circle cx={mx(DELHI.lon)} cy={my(DELHI.lat)} r={5 * sw} fill={WHITE} opacity={insetO} />
      </g>
      <defs><clipPath id="three">{D3.map((d, i) => <path key={i} d={d} />)}</clipPath></defs>
    </svg>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {/* the season inset */}
      <g opacity={insetO}>
        <rect x={ix - 20} y={iy - 70} width={IW + 40} height={IH + 120} fill="rgba(14,18,28,0.82)" stroke="#7E88AE" strokeOpacity={0.35} />
        <path d={ip} fill="none" stroke={HEAT.hot} strokeWidth={2} />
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
    <Lab x={110} y={300} t="India · Pakistan · Bangladesh" size={28} shadow o={fade(s, C.india, C.bang + 0.4)} />
    <Lab x={110} y={340} t="1.9 billion people (UN, 2024)" size={20} mono c="#E6DDD0" shadow o={fade(s, C.home, C.people)} />
    {/* class key */}
    <div style={{position: 'absolute', left: 110, top: 410, opacity: fade(s, at + 0.3, at + 0.9), padding: '10px 14px', background: 'rgba(14,18,28,0.8)'}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 17, color: MIST, marginBottom: 8}}>hours a year</div>
      {CLASSES.map(([t, c]) => <div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6, fontFamily: F_MACHINE, fontSize: 18, color: WHITE}}>
        <div style={{width: 26, height: 16, background: c}} />{t}</div>)}
    </div>
    <Caption t="Kong et al. 2026 (Zenodo 19898481), 15 CMIP6 models, middle-aged adults · physiology: Vecellio et al. 2022 · population: UN WPP 2024" o={fade(s, at, at + 0.5)} since={s - at} />
  </AbsoluteFill>;
};
