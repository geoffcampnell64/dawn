// P4 grid shots, all in code on real geography:
//  Forecast (L95 "Hour by hour, AI forecasts weather and demand ...")  Europe as a dot map: loads in ember sized by the real
//    night lights (NASA Black Marble), solar supply in machine cool, an illustrative weather field drifting over it with the AI's
//    forecast of it as a dashed ink contour; the grid between them in steel (P4's network behaviour: hairline links form and
//    break, relay paths snap). Supply and demand readouts match every second.
//  Route (L97 "A single new line can take a decade ... environmental reviews that now take years.")  SunZia, New Mexico to
//    Arizona, over real SRTM terrain: the 17 years from proposal to construction, then candidate routes searched in ink, one
//    snaps; the review bar: years -> days.
//  Supergrid (L97 "... join national grids into continental supergrids.")  real HVDC links (solid steel) and simulated ones
//    (dashed ink), with pulses always running.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {geoConicConformal, geoInterpolate, geoMercator, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import dots from './europe_dots_v2.json';
import terr from './terrain.json';
import {DAY, DayTitle, EMB, H, STEEL, W, cue, fade, hash, lerp, smooth, snap, useT} from './kit';

const COOL = '#3FA7C9';
const Src: React.FC<{t: string}> = ({t}) => <Tag x={110} y={H - 40} t={t} size={18} c={K.mist} mono />;
const borders = mesh(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never;
const land = feature(countries50 as never, (countries50 as never as {objects: {land?: never; countries: never}}).objects.countries) as never;

// value noise / fbm for the illustrative weather
const vh = (x: number, y: number) => hash(x * 374761 + y * 668265, 7);
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = vh(i, j), b = vh(i + 1, j), c = vh(i, j + 1), d = vh(i + 1, j + 1);
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
const fbm = (x: number, y: number) => 0.55 * vn(x, y) + 0.28 * vn(x * 2.1 + 5, y * 2.1) + 0.17 * vn(x * 4.3, y * 4.3 + 9);

// all of Europe (Review 5 N46): a conformal conic like the usual maps of Europe, Iceland to the Urals' foot, Crete to the North Cape
const allEurope = (box: [[number, number], [number, number]]) => geoConicConformal().rotate([-12, 0]).parallels([38, 64]).fitExtent(box,
  {type: 'MultiPoint', coordinates: [[-24, 35], [42, 35], [-24, 70.5], [42, 70.5], [10, 71.2], [10, 34], [44, 55]]} as never);
// ---------------- 011 forecast and balance ----------------
type Dot = {x: number; y: number; lon: number; light: number; sup: boolean};
export const Forecast: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const proj = useMemo(() => allEurope([[70, 150], [1330, 1060]]), []);
  const D = useMemo(() => (dots as [number, number, number][]).map(([lon, lat, l], i): Dot => {
    const [x, y] = proj([lon, lat])!; return {x, y, lon, light: l, sup: l < 0.06 && hash(i, 3) < 0.10 + 0.22 * Math.max(0, (50 - lat) / 15)};
  }), [proj]);
  const path = useMemo(() => geoPath(proj)(borders) ?? '', [proj]);
  const landPath = useMemo(() => new Path2D(geoPath(proj)(land) ?? ''), [proj]);
  const hour = lerp(6, 20, smooth((s - 108.87) / 8.2));                    // the day passes hour by hour
  const wind = s * 0.22;
  const cloud = (x: number, y: number, dt = 0) => fbm(x / 260 - wind - dt * 0.6, y / 260 + 3.1);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    // the real map: sea, land (Natural Earth via world-atlas), then the dots on it
    ctx.fillStyle = '#123150'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2C3946'; ctx.fill(landPath); ctx.strokeStyle = '#8FA2B6'; ctx.lineWidth = 1; ctx.stroke(landPath);
    // weather: cloud cover as soft grey cells (illustrative)
    const CS = 20, cw = Math.ceil(W / CS), ch = Math.ceil(H / CS);
    const off = document.createElement('canvas'); off.width = cw; off.height = ch;
    const oc = off.getContext('2d')!, im = oc.createImageData(cw, ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const c = cloud(i * CS, j * CS), a = Math.max(0, Math.min(0.34, (c - 0.5) * 1.3)), k = (j * cw + i) * 4;
      im.data[k] = 150; im.data[k + 1] = 158; im.data[k + 2] = 170; im.data[k + 3] = Math.round(a * 255); }
    oc.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(off, 0, 0, cw * CS, ch * CS);
    // the AI's forecast of where the cloud will be: a dashed ink contour (marching edges on the coarse grid)
    const fo = fade(s, 110.07, 110.75);
    if (fo > 0) {
      ctx.strokeStyle = INKS[1]; ctx.globalAlpha = 0.85 * fo; ctx.lineWidth = 1.8; ctx.beginPath();
      const G = 24, th = 0.6;
      for (let gy = 150; gy < 1030; gy += G) for (let gx = 90; gx < 1830; gx += G) {
        const a = cloud(gx, gy, 1) > th, b = cloud(gx + G, gy, 1) > th, c = cloud(gx, gy + G, 1) > th;
        if (a !== b) { ctx.moveTo(gx + G, gy); ctx.lineTo(gx + G, gy + G); }
        if (a !== c) { ctx.moveTo(gx, gy + G); ctx.lineTo(gx + G, gy + G); }
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    // dots: loads (ember, sized by night lights, flickering each second) and solar supply (cool, lit by the sun, dimmed by cloud)
    const sec = Math.floor(s);
    for (let i = 0; i < D.length; i++) {
      const d = D[i];
      if (d.sup) {
        const local = hour + d.lon / 15;                                  // local solar time
        const sun = Math.max(0, Math.sin(Math.PI * (local - 6) / 12)) * (1 - 0.7 * smooth((cloud(d.x, d.y) - 0.45) / 0.25));
        ctx.fillStyle = COOL; ctx.globalAlpha = 0.18 + 0.82 * sun;
        const r = 2 + 3 * sun; ctx.fillRect(d.x - r, d.y - r, 2 * r, 2 * r);
      } else if (d.light > 0.02) {
        const v = Math.min(1, d.light / 0.25) * (0.8 + 0.2 * hash(i, sec));
        ctx.fillStyle = v > 0.55 ? EMB.hot : v > 0.25 ? EMB.ember : EMB.red; ctx.globalAlpha = 0.35 + 0.65 * v;
        const r = 1.2 + 3.2 * v; ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.fill();
      } else { ctx.fillStyle = '#6E7D8C'; ctx.globalAlpha = 0.5; ctx.fillRect(d.x - 0.9, d.y - 0.9, 1.8, 1.8); }
    }
    ctx.globalAlpha = 1;
    // the grid in steel: links form and break per epoch; a relay path snaps along supply -> loads
    const ep = Math.floor(s / 0.6), te = s - ep * 0.6, ki = snap(te / 0.15);
    const sup = D.filter((d) => d.sup), big = D.filter((d) => d.light > 0.16);
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
    for (let k = 0; k < 70; k++) {
      const a = sup[Math.floor(hash(k, ep) * sup.length)], b = big[Math.floor(hash(k + 99, ep) * big.length)];
      if (!a || !b || Math.hypot(a.x - b.x, a.y - b.y) > 420) continue;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(lerp(a.x, b.x, ki), lerp(a.y, b.y, ki)); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = WHITEISH;
    let cur = sup[Math.floor(hash(5, ep) * sup.length)]; const hops = Math.min(5, Math.floor(te / 0.08));
    ctx.beginPath(); ctx.moveTo(cur.x, cur.y);
    for (let h = 0; h < hops; h++) { const nx = big[Math.floor(hash(h * 31 + 7, ep) * big.length)]; if (Math.hypot(nx.x - cur.x, nx.y - cur.y) > 520) continue; ctx.lineTo(nx.x, nx.y); cur = nx; }
    ctx.stroke();
  }, [f]); // eslint-disable-line
  // supply and demand readouts: matched every second
  const sec = Math.floor(s), dem = 0.62 + 0.18 * Math.sin((hour - 8) / 3) + 0.04 * (hash(sec, 1) - 0.5);
  const bal = fade(s, 112.59, 113.09);
  const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
  return <AbsoluteFill style={{background: '#123150'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <path d={path} fill="none" stroke="#A9B7C6" strokeWidth={0.9} opacity={0.6} />
      <Tag x={W - 110} y={200} t={`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`} size={56} anchor="end" mono />
      <Tag x={W - 110} y={236} t="one day, hour by hour" size={20} anchor="end" c={K.mist} mono />
      <g opacity={fade(s, 110.07, 110.75)}><line x1={W - 520} x2={W - 470} y1={300} y2={300} stroke={INKS[1]} strokeWidth={2} />
        <Tag x={W - 455} y={307} t="AI forecast: cloud, an hour ahead" size={20} mono /></g>
      <g opacity={fade(s, 109.17, 109.67)}><rect x={W - 515} y={330} width={12} height={12} fill={COOL} /><Tag x={W - 455} y={343} t="solar supply" size={20} mono />
        <circle cx={W - 509} cy={372} r={6} fill={EMB.hot} /><Tag x={W - 455} y={379} t="demand (night lights)" size={20} mono /></g>
      <g opacity={bal}>
        <Tag x={W - 520} y={880} t="supply" size={20} c={K.mist} mono /><rect x={W - 420} y={866} width={310 * dem} height={18} fill={COOL} />
        <Tag x={W - 520} y={914} t="demand" size={20} c={K.mist} mono /><rect x={W - 420} y={900} width={310 * dem} height={18} fill={EMB.ember} />
        <Tag x={W - 110} y={954} t="balanced every second" size={24} anchor="end" />
      </g>
    </Svg>
    <Title t="Balancing the grid" sub="Europe, one day · illustrative" />
    <Svg><Src t="Map: Natural Earth · demand: NASA night lights (real) · solar sites and weather are illustrative, not real data · each dot ≈ 35 km" /></Svg>
  </AbsoluteFill>;
};
const WHITEISH = '#F4F4F0';

// ---------------- 016 the slow line, and the fast one ----------------
const T = terr as {X0: number; Y0: number; sx: number; N: number};
const merc = (lon: number, lat: number): [number, number] => {
  const x = (lon + 180) / 360 * T.N, y = (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * T.N;
  return [(x - T.X0) * T.sx, (y - T.Y0) * T.sx];
};
const SUNZIA: [number, number][] = [[34.25, -105.6], [34.05, -106.2], [33.75, -106.85], [33.2, -107.2], [32.55, -107.55], [32.3, -108.4], [32.3, -109.2], [32.25, -109.85], [32.55, -110.45], [32.95, -111.55]];
const SZ = SUNZIA.map(([la, lo]) => merc(lo, la));
const polyLen = (p: [number, number][]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const partial = (p: [number, number][], u: number) => {
  const L = polyLen(p) * u; let acc = 0; const out: [number, number][] = [p[0]];
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (acc + d >= L) { const k = (L - acc) / d; out.push([lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]); break; } acc += d; out.push(p[i]); }
  return out;
};
const dstr = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
// a candidate route: same ends, wandering waypoints (seeded)
const cand = (seed: number): [number, number][] => {
  const A = SZ[0], B = SZ[SZ.length - 1], out: [number, number][] = [A];
  for (let i = 1; i < 9; i++) { const u = i / 9, base = SZ[Math.round(u * (SZ.length - 1))];
    out.push([base[0] + (hash(seed, i) - 0.5) * 90, base[1] + (hash(seed, i + 50) - 0.5) * 80]); }
  out.push(B); return out;
};

export const Route: React.FC = () => {
  const s = useT();
  const tl = snap((s - 152.48) / 1.6);                                     // the 17-year strip
  const dim = fade(s, 155.68, 156.28);
  const search = s >= 158.18 && s < 161.28, chosen = snap((s - 161.18) / 0.9);
  const day = Math.min(7, 1 + Math.floor(Math.max(0, s - 158.28) / (3.0 / 7)));
  const ep = Math.floor(s / 0.25);
  const rev = fade(s, 161.78, 162.28), days = snap((s - 162.58) / 0.6);
  const old = partial(SZ, smooth((s - 152.38) / 1.8));
  const X0 = 2004, X1 = 2027, sl = 160, sr = 980, sy = 300, xs = (y: number) => sl + ((y - X0) / (X1 - X0)) * (sr - sl);
  return <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('p4/sunzia_terrain.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'brightness(1.5)', opacity: fade(s, 152.13, 152.78)}} />
    <Svg>
      {/* the real line's corridor (approximate) */}
      <path d={dstr(old)} fill="none" stroke={STEEL} strokeWidth={3} opacity={1 - 0.6 * dim} />
      <circle cx={SZ[0][0]} cy={SZ[0][1]} r={7} fill={STEEL} /><circle cx={SZ[SZ.length - 1][0]} cy={SZ[SZ.length - 1][1]} r={7} fill={STEEL} />
      <Tag x={SZ[0][0] + 16} y={SZ[0][1] - 14} t="central New Mexico" size={22} mono />
      <Tag x={SZ[SZ.length - 1][0] - 16} y={SZ[SZ.length - 1][1] - 18} t="Pinal County, Arizona" size={22} anchor="end" mono />
      {/* the AI's search: candidate routes flash in ink, a week of days */}
      {search && Array.from({length: 9}, (_, i) => <path key={i} d={dstr(cand(ep * 13 + i))} fill="none" stroke={INKS[1 + ((i + ep) % 6)]} strokeWidth={1.2} opacity={0.75} />)}
      {chosen > 0 && <path d={dstr(partial(cand(4242), chosen))} fill="none" stroke={INKS[5]} strokeWidth={4} />}
      {s >= 158.18 && <g><Tag x={W - 110} y={200} t={`day ${day}`} size={56} anchor="end" mono />
        <Tag x={W - 110} y={236} t={chosen > 0.9 ? 'about 900 km surveyed and routed · forecast' : 'surveying and routing'} size={20} anchor="end" c={K.mist} mono /></g>}
      {/* a decade to approve: SunZia's 17 years */}
      <g opacity={tl * (1 - 0.65 * dim)}>
        <line x1={sl} x2={sr} y1={sy} y2={sy} stroke={K.line} strokeWidth={1.5} />
        {[2005, 2010, 2015, 2020, 2025].map((y) => <Tag key={y} x={xs(y)} y={sy + 34} t={String(y)} size={18} c={K.mist} anchor="middle" mono />)}
        <rect x={xs(2006)} y={sy - 36} width={(xs(2023.7) - xs(2006)) * tl} height={26} fill={STEEL} opacity={0.85} />
        <Tag x={xs(2006)} y={sy - 50} t="SunZia: proposed 2006, construction began 2023 · 17 years" size={24} />
      </g>
      {/* environmental review: years -> days */}
      <g opacity={rev}>
        <Tag x={160} y={sy + 600} t="an environmental impact statement" size={24} />
        <rect x={160} y={sy + 620} width={4.5 * 150} height={26} fill={STEEL} opacity={0.85} /><Tag x={160 + 4.5 * 150 + 12} y={sy + 641} t="4.5 years" size={22} mono />
        <rect x={160} y={sy + 658} width={Math.max(2, 3 * 150 * 7 / 365 * days)} height={26} fill={INKS[5]} />
        <Tag x={160 + 20} y={sy + 679} t={days > 0.5 ? 'days · forecast' : ''} size={22} mono c={INKS[5]} />
      </g>
    </Svg>
    <Title t="A new power line" sub="SunZia, New Mexico to Arizona · terrain from SRTM" />
    <Svg><Src t="Terrain: SRTM (AWS Terrain Tiles) · SunZia route approximate (BLM) · EIS average: CEQ, EIS Timelines 2010–2018 (2020) · AI routing: forecast" /></Svg>
  </AbsoluteFill>;
};

// ---------------- 020 supergrids (Review 5 N52/G7): on a real daylight map of Europe and Asia (Natural Earth). Solid slate: real
// high-voltage DC links in service (endpoints approximate, drawn as great circles); dashed cool: the simulation's continental links
// (illustrative routes, not plans). Pulses always run. ----------------
type Link = [string, [number, number], [number, number]];
const REAL: Link[] = [
  ['North Sea Link', [6.65, 59.53], [-1.51, 55.13]], ['NordLink', [6.72, 58.67], [9.37, 53.92]], ['Viking Link', [-0.17, 52.93], [9.15, 55.5]],
  ['NorNed', [6.83, 58.27], [6.87, 53.43]], ['BritNed', [0.71, 51.44], [4.03, 51.95]], ['', [0.98, 51.1], [1.85, 50.9]], ['', [14.85, 56.15], [17.03, 54.47]],
  ['', [24.65, 60.2], [24.6, 59.4]], ['SAPEI', [8.3, 40.85], [12.9, 41.45]], ['', [18.17, 40.17], [21.0, 39.2]],
  ['Changji–Guquan, 1,100 kV, 3,300 km', [87.3, 44.0], [118.75, 30.95]], ['', [104.4, 28.6], [121.45, 30.9]], ['', [101.8, 27.9], [120.6, 31.3]],
  ['', [93.5, 42.8], [113.6, 34.7]], ['', [98.5, 39.7], [112.9, 27.8]], ['', [116.1, 43.9], [119.9, 32.5]], ['', [100.6, 36.3], [114.0, 33.0]],
  ['', [102.9, 27.2], [120.7, 31.6]], ['', [109.6, 37.8], [118.0, 30.5]],
  ['Raigarh–Pugalur, India', [83.4, 21.9], [77.7, 11.0]], ['', [82.7, 22.0], [76.8, 29.97]], ['', [93.0, 26.7], [78.0, 27.2]],
];
const SIMS: [[number, number], [number, number]][] = [
  [[-5.6, 35.8], [-3.5, 50.6]], [[10.1, 36.8], [12.5, 41.9]], [[31.2, 30.0], [23.7, 38.0]], [[13.4, 52.5], [37.6, 55.7]], [[37.6, 55.7], [71.4, 51.2]],
  [[71.4, 51.2], [87.3, 44.0]], [[116.4, 39.9], [126.98, 37.57]], [[121.5, 31.2], [130.4, 33.6]], [[113.3, 23.1], [100.5, 13.75]], [[100.5, 13.75], [103.8, 1.35]],
  [[77.2, 28.6], [56.3, 25.1]], [[56.3, 25.1], [46.7, 24.7]], [[46.7, 24.7], [31.2, 30.0]], [[77.2, 28.6], [90.4, 23.8]], [[2.35, 48.8], [13.4, 52.5]],
  [[-3.7, 40.4], [2.35, 48.8]], [[13.4, 52.5], [18.0, 59.3]], [[28.97, 41.0], [44.8, 41.7]], [[44.8, 41.7], [69.2, 41.3]], [[69.2, 41.3], [87.3, 44.0]],
];
export const SG_CUE = {start: 178.78, over: cue('L97', 'over'), join: cue('L97', 'join'), supergrids: cue('L97', 'supergrids.')};
export const Supergrid: React.FC = () => {
  const s = useT(), C = SG_CUE;
  const proj = useMemo(() => geoMercator().fitExtent([[50, 190], [1870, 1030]], {type: 'MultiPoint', coordinates: [[-14, 66], [128, 66], [-14, 2], [128, 2]]} as never), []);
  const gp = useMemo(() => geoPath(proj), [proj]);
  const bord = useMemo(() => gp(borders) ?? '', [gp]), landP = useMemo(() => gp(land) ?? '', [gp]);
  const line = (a: [number, number], b: [number, number], u: number) => { const ip = geoInterpolate(a, b); return Array.from({length: 33}, (_, i) => ip((i / 32) * u)); };
  const dstrG = (pts: [number, number][]) => gp({type: 'LineString', coordinates: pts} as never) ?? '';
  const simU = smooth((s - C.join + 0.1) / 1.8);
  return <AbsoluteFill style={{background: DAY.sea}}><Svg>
    <path d={landP} fill={DAY.land} stroke={DAY.border} strokeWidth={0.8} />
    <path d={bord} fill="none" stroke={DAY.border} strokeWidth={0.7} opacity={0.8} />
    {REAL.map(([n, a, b], i) => {
      const u = snap((s - C.start - 0.1 - i * 0.05) / 0.8); if (u <= 0) return null;
      const pts = line(a, b, u), ph = (s * 0.5 + i * 0.37) % 1, [px, py] = proj(geoInterpolate(a, b)(ph))!;
      const [mx, my] = proj(geoInterpolate(a, b)(0.5))!;
      return <g key={i}>
        <path d={dstrG(pts)} fill="none" stroke={DAY.ink} strokeWidth={3.2} strokeLinecap="round" />
        {u > 0.98 && <circle cx={px} cy={py} r={4.5} fill={DAY.paper} stroke={DAY.ink} strokeWidth={1.5} />}
        {n && u > 0.9 && <Tag x={mx + 12} y={my - 10} t={n} size={18} c={DAY.ink} mono />}
      </g>;
    })}
    {simU > 0 && SIMS.map(([a, b], i) => { const ph = (s * 0.5 + i * 0.29) % 1, [px, py] = proj(geoInterpolate(a, b)(ph))!;
      return <g key={i}><path d={dstrG(line(a, b, simU))} fill="none" stroke={DAY.cool} strokeWidth={3} strokeDasharray="12 7" strokeLinecap="round" />
        {simU > 0.98 && <circle cx={px} cy={py} r={4.5} fill={DAY.cool} />}</g>; })}
    <g opacity={fade(s, C.start + 0.3, C.start + 0.8)}><rect x={W - 600} y={190} width={500} height={92} fill={DAY.paper} opacity={0.9} />
      <line x1={W - 580} x2={W - 530} y1={224} y2={224} stroke={DAY.ink} strokeWidth={3.2} /><Tag x={W - 515} y={231} t="DC links in service today" size={22} c={DAY.ink} mono />
      <g opacity={fade(s, C.join, C.join + 0.5)}><line x1={W - 580} x2={W - 530} y1={260} y2={260} stroke={DAY.cool} strokeWidth={3} strokeDasharray="12 7" />
        <Tag x={W - 515} y={267} t="continental supergrids · simulation" size={22} c={DAY.coolD} mono /></g></g>
    <Tag x={110} y={H - 40} t="Map: Natural Earth · in service: European interconnectors (ENTSO-E), China's ultra-high-voltage DC lines (State Grid), India's ±800 kV links · endpoints approximate · dashed: illustrative" size={18} c={DAY.mute} mono />
  </Svg>
    <DayTitle t="Continental supergrids" sub="Europe and Asia" />
  </AbsoluteFill>;
};
