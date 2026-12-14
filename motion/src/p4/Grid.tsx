// P4 grid shots, all in code on real geography (Review 6):
//  Forecast (L95 "Hour by hour, AI forecasts weather and demand ...")  all of Europe on the film's map ground; the real sun's
//    terminator, drifting cloud and the AI's forecast of it, solar farms, wind, cities, hydro/storage, and the power flowing
//    on the lines between them (a DC power-flow solution), shunted as the sun moves and clouds pass.
//  Route (L97 "A single new line can take a decade ... environmental reviews that now take years.")  SunZia country from
//    above (locator, state line, towns), then a 3D survey over real SRTM terrain: 60 least-cost candidate routes, one chosen;
//    an impact statement writing itself; 17 year-pages folding into days.
//  Supergrid (L97 "... join national grids into continental supergrids.")  real HVDC links (solid) and simulated ones
//    (dashed cool), with pulses always running, on a daylight Natural Earth map.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {geoConicConformal, geoInterpolate, geoMercator, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import {Svg, Tag} from '../charts/ChartKit';
import dots from './europe_dots_v2.json';
import terr from './terrain.json';
import routes from './routes.json';
import {DAY, DayTitle, EMB, H, HEAT, SOL, SRC_Y, SimTag, W, cue, fade, hash, lerp, smooth, snap, twos, u01, useT} from './kit';

const borders = mesh(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never;
const land = feature(countries50 as never, (countries50 as never as {objects: {land?: never; countries: never}}).objects.countries) as never;
const land50 = land;

// value noise / fbm for the illustrative weather
const vh = (x: number, y: number) => hash(x * 374761 + y * 668265, 7);
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = vh(i, j), b = vh(i + 1, j), c = vh(i, j + 1), d = vh(i + 1, j + 1);
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
const fbm = (x: number, y: number) => 0.55 * vn(x, y) + 0.28 * vn(x * 2.1 + 5, y * 2.1) + 0.17 * vn(x * 4.3, y * 4.3 + 9);

// all of Europe (Review 5 N46): a conformal conic like the usual maps of Europe, Iceland to the Urals' foot, Crete to the North Cape
const allEurope = (box: [[number, number], [number, number]]) => geoConicConformal().rotate([-12, 0]).parallels([38, 64]).fitExtent(box,
  {type: 'MultiPoint', coordinates: [[-24, 35], [42, 35], [-24, 70.5], [42, 70.5], [10, 71.2], [10, 34], [44, 55]]} as never);
// ---------------- 011 forecast and balance (Review 6: more map-like, more colour, power visibly flowing and being shunted) ----------------
// All of Europe on the film's map ground (slate sea, light land, borders). The day passes hour by hour: the real sun's
// terminator sweeps west, solar hubs brighten and fade with it and with the drifting cloud; wind farms in the north follow the
// weather; cities draw power (ember, sized by demand). Hydro and storage take up the difference every moment, so supply always
// equals demand, and the flows on the lines between them are a real DC power-flow solution of that network (illustrative
// network and numbers): as the sun moves and clouds pass, the flows change size and direction; a reversal is ringed.
type GN = {n: string; lon: number; lat: number; k: 'city' | 'sun' | 'wind' | 'hydro'; w: number};
const NODES: GN[] = ([
  ['London', -0.12, 51.5, 'city', 8], ['Paris', 2.35, 48.86, 'city', 8], ['Madrid', -3.7, 40.4, 'city', 5], ['Barcelona', 2.17, 41.39, 'city', 4], ['Lisbon', -9.14, 38.72, 'city', 3],
  ['Milan', 9.19, 45.46, 'city', 5], ['Rome', 12.5, 41.9, 'city', 4], ['Naples', 14.27, 40.85, 'city', 3], ['Berlin', 13.4, 52.52, 'city', 5], ['Hamburg', 10, 53.55, 'city', 3],
  ['Munich', 11.58, 48.14, 'city', 4], ['Rhine-Ruhr', 7.0, 51.2, 'city', 8], ['Amsterdam', 4.9, 52.37, 'city', 4], ['Brussels', 4.35, 50.85, 'city', 3], ['Lyon', 4.83, 45.76, 'city', 3],
  ['Vienna', 16.37, 48.21, 'city', 3], ['Prague', 14.42, 50.08, 'city', 2], ['Warsaw', 21.0, 52.23, 'city', 4], ['Budapest', 19.04, 47.5, 'city', 2], ['Bucharest', 26.1, 44.43, 'city', 2],
  ['Athens', 23.73, 37.98, 'city', 3], ['Stockholm', 18.07, 59.33, 'city', 2], ['Copenhagen', 12.57, 55.68, 'city', 2], ['Helsinki', 24.94, 60.17, 'city', 2], ['Dublin', -6.26, 53.35, 'city', 2],
  ['Manchester', -2.24, 53.48, 'city', 4], ['Zurich', 8.54, 47.37, 'city', 2], ['Belgrade', 20.46, 44.8, 'city', 1.5], ['Istanbul', 28.97, 41.0, 'city', 6], ['Kyiv', 30.52, 50.45, 'city', 3],
  ['', -5.0, 37.6, 'sun', 9], ['', -6.3, 39.0, 'sun', 7], ['', -3.0, 39.5, 'sun', 8], ['', -7.9, 38.3, 'sun', 5], ['', -1.2, 38.0, 'sun', 6], ['', 14.2, 37.5, 'sun', 5],
  ['', 16.5, 41.0, 'sun', 5], ['', 22.0, 39.0, 'sun', 5], ['', 33.0, 37.5, 'sun', 7], ['', 5.5, 44.0, 'sun', 5], ['', 12.0, 48.8, 'sun', 5], ['', 25.0, 44.5, 'sun', 4], ['', 19.5, 46.8, 'sun', 4],
  ['', 3.5, 55.0, 'wind', 8], ['', 8.0, 55.2, 'wind', 6], ['', -3.5, 57.2, 'wind', 6], ['', 14.5, 55.0, 'wind', 4],
  ['', 7.5, 60.6, 'hydro', 9], ['', 9.8, 46.6, 'hydro', 6], ['', 15.5, 63.0, 'hydro', 6], ['', 0.5, 42.6, 'hydro', 3],
] as [string, number, number, GN['k'], number][]).map(([n, lon, lat, k, w]) => ({n, lon, lat, k, w}));
const solve = (A: number[][], b: number[]) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let v = M[r][n]; for (let k = r + 1; k < n; k++) v -= M[r][k] * x[k]; x[r] = v / M[r][r]; } return x; };
const sunEl = (lon: number, lat: number, utc: number) => { const ha = ((utc + lon / 15) - 12) * 15 * Math.PI / 180; return Math.cos(lat * Math.PI / 180) * Math.cos(ha); };  // equinox
export const FC_CUE = {hour: cue('L95', 'Hour'), ai: cue('L95', 'AI', 1), forecasts: cue('L95', 'forecasts'), demand: cue('L95', 'demand,'), balances: cue('L95', 'balances'),
  sunshine: cue('L95', 'sunshine'), millions: cue('L95', 'millions'), second: cue('L95', 'second.'), end: cue('L95', 'Cheap')};
export const Forecast: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), C = FC_CUE;
  const proj = useMemo(() => allEurope([[60, 150], [1500, 1040]]), []);
  const G = useMemo(() => {
    const P = NODES.map((n) => proj([n.lon, n.lat])!);
    const E: [number, number, number][] = [];
    P.forEach((a, i) => { const near = P.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(([d, j]) => j !== i && d < 330).sort((x, y) => x[0] - y[0]).slice(0, 3);
      for (const [d, j] of near) if (!E.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) E.push([i, j, d]); });
    const land = new Path2D(geoPath(proj)(land50) ?? ''), bord = geoPath(proj)(borders) ?? '';
    // a coarse lon/lat grid for the day-night shading
    const GW = 96, GH = 54, LL: [number, number][] = []; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) LL.push(proj.invert!([(i + 0.5) * 20, (j + 0.5) * 20]) as [number, number]);
    const D = (dots as [number, number, number][]).filter((d) => d[2] > 0.05).map(([lon, lat, l]) => [...proj([lon, lat])!, l] as [number, number, number]);
    return {P, E, land, bord, LL, GW, GH, D};
  }, [proj]);
  const utc = lerp(5.5, 18.5, smooth(u01(s, C.hour - 0.6, C.end)));
  const wind = s * 0.22, cloud = (x: number, y: number, dt = 0) => fbm(x / 240 - wind - dt * 0.6, y / 240 + 3.1);
  const cover = (x: number, y: number) => Math.max(0, Math.min(1, (cloud(x, y) - 0.5) * 2.6));
  // generation, demand, balance, flow
  const st = useMemo(() => {
    const n = NODES.length, p = new Array(n).fill(0);
    let dem = 0, ren = 0;
    NODES.forEach((nd, i) => { const [x, y] = G.P[i];
      if (nd.k === 'city') { const local = utc + nd.lon / 15, prof = 0.75 + 0.2 * Math.sin((local - 8) / 24 * 2 * Math.PI) + 0.12 * Math.exp(-(((local - 19) / 2) ** 2)); p[i] = -nd.w * prof; dem += nd.w * prof; }
      if (nd.k === 'sun') { const g = nd.w * 1.9 * Math.max(0, sunEl(nd.lon, nd.lat, utc)) * (1 - 0.8 * cover(x, y)); p[i] = g; ren += g; }
      if (nd.k === 'wind') { const g = nd.w * (0.25 + 0.75 * fbm(s * 0.35 + i, 2.3)); p[i] = g; ren += g; } });
    const hyd = NODES.map((nd, i) => nd.k === 'hydro' ? i : -1).filter((i) => i >= 0), hw = hyd.reduce((a, i) => a + NODES[i].w, 0);
    for (const i of hyd) p[i] = (dem - ren) * NODES[i].w / hw;            // storage and hydro take up the difference (negative: they store)
    const L = Array.from({length: n - 1}, () => new Array(n - 1).fill(0));
    for (const [a, b, d] of G.E) { const y = 300 / d; if (a > 0) L[a - 1][a - 1] += y; if (b > 0) L[b - 1][b - 1] += y; if (a > 0 && b > 0) { L[a - 1][b - 1] -= y; L[b - 1][a - 1] -= y; } }
    const th = [0, ...solve(L, p.slice(1))];
    return {p, dem, ren, fl: G.E.map(([a, b, d]) => (th[a] - th[b]) * 300 / d)};
  }, [utc, s, G]); // eslint-disable-line
  const prev = useMemo(() => { const u2 = utc - 0.6; return u2; }, [utc]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#5B7C99'; ctx.fillRect(0, 0, W, H);                                  // sea: slate blue
    ctx.fillStyle = '#ECE5D5'; ctx.fill(G.land);
    // night: the real terminator (equinox), sweeping west as the hours pass
    const off = document.createElement('canvas'); off.width = G.GW; off.height = G.GH; const oc = off.getContext('2d')!, im = oc.createImageData(G.GW, G.GH);
    G.LL.forEach(([lon, lat], k) => { const e = sunEl(lon, lat, utc), dk = Math.max(0, Math.min(1, (0.12 - e) / 0.24)); im.data[k * 4] = 18; im.data[k * 4 + 1] = 28; im.data[k * 4 + 2] = 56; im.data[k * 4 + 3] = Math.round(dk * 120); });
    oc.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    // demand texture: the real night lights, faint ember
    for (const [x, y, l] of G.D) { ctx.fillStyle = EMB.ember; ctx.globalAlpha = Math.min(0.5, l * 1.5); ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
    ctx.globalAlpha = 1;
    // clouds (white, soft) and the AI's forecast of them an hour ahead (cool tint)
    const CS = 8, cw = Math.ceil(W / CS), ch = Math.ceil(H / CS), c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch;
    const cc = c2.getContext('2d')!, i1 = cc.createImageData(cw, ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const a = cover(i * CS, j * CS), k = (j * cw + i) * 4; i1.data[k] = 250; i1.data[k + 1] = 251; i1.data[k + 2] = 253; i1.data[k + 3] = Math.round(Math.min(0.62, a * 0.75) * 255); }
    cc.putImageData(i1, 0, 0); ctx.filter = 'blur(9px)'; ctx.drawImage(c2, 0, 0, cw * CS, ch * CS); ctx.filter = 'none';
    const fo = fade(s, C.forecasts - 0.2, C.forecasts + 0.5);
    if (fo > 0) { const i2 = cc.createImageData(cw, ch);
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const c = cloud(i * CS, j * CS, 1), a = Math.max(0, Math.min(1, (c - 0.56) * 8)), k = (j * cw + i) * 4;
        i2.data[k] = 29; i2.data[k + 1] = 141; i2.data[k + 2] = 186; i2.data[k + 3] = Math.round(a * 70); }
      cc.putImageData(i2, 0, 0); ctx.globalAlpha = fo; ctx.filter = 'blur(4px)'; ctx.drawImage(c2, 0, 0, cw * CS, ch * CS); ctx.filter = 'none'; ctx.globalAlpha = 1; }
    // the lines and the power on them
    const fmax = Math.max(...st.fl.map(Math.abs), 1e-6);
    G.E.forEach(([a, b], e) => { const [x0, y0] = G.P[a], [x1, y1] = G.P[b], q = st.fl[e], m = Math.abs(q) / fmax;
      ctx.strokeStyle = '#4A5566'; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = '#E8A020'; ctx.globalAlpha = 0.35 + 0.5 * m; ctx.lineWidth = 1 + 7 * m; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const len = Math.hypot(x1 - x0, y1 - y0), k = Math.max(2, Math.round(len / 34)), dir = q >= 0 ? 1 : -1;
      for (let j = 0; j < k; j++) { const ph = (((s * (0.25 + 1.4 * m) * dir + j / k) % 1) + 1) % 1, x = lerp(x0, x1, ph), y = lerp(y0, y1, ph);
        ctx.globalAlpha = 0.3 + 0.7 * m; ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.6 * m, 0, 7); ctx.fill(); } });
    ctx.globalAlpha = 1;
    // nodes
    NODES.forEach((nd, i) => { const [x, y] = G.P[i], v = st.p[i];
      if (nd.k === 'city') { const r = 3 + 1.6 * Math.sqrt(-v); ctx.fillStyle = EMB.hot; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke(); }
      else if (nd.k === 'sun') { const r = 3 + 2.2 * Math.sqrt(Math.max(0, v)); const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,214,90,0.95)'); g.addColorStop(1, 'rgba(255,214,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill(); ctx.fillStyle = SOL.indigo; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2; ctx.strokeRect(x - 5, y - 5, 10, 10); }
      else if (nd.k === 'wind') { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; const a0 = s * 3 * (0.4 + Math.max(0, v) / 8); for (let b = 0; b < 3; b++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 11 * Math.cos(a0 + b * 2.094), y + 11 * Math.sin(a0 + b * 2.094)); ctx.stroke(); } }
      else { ctx.fillStyle = v >= 0 ? DAY.cool : '#7FC6E0'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y + 7); ctx.lineTo(x - 9, y + 7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke(); } });
  }, [f]); // eslint-disable-line
  void prev;
  const hh = Math.floor(utc + 1), mm = Math.floor((utc + 1 - hh) * 60);                    // Central European Time
  const lab = (t0: number) => fade(s, t0 - 0.1, t0 + 0.4);
  return <AbsoluteFill style={{background: '#5B7C99'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <path d={G.bord} fill="none" stroke="#9A9385" strokeWidth={0.9} />
      <rect x={1520} y={250} width={300} height={560} rx={6} fill={DAY.paper} opacity={0.93 * lab(C.hour)} />
      <g opacity={lab(C.hour)}><Tag x={1790} y={318} t={`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`} size={60} anchor="end" c={DAY.ink} mono />
        <Tag x={1790} y={348} t="Central European Time" size={17} anchor="end" c={DAY.mute} mono />
        <circle cx={1550} cy={392} r={7} fill={EMB.hot} stroke="#FFFFFF" strokeWidth={1.5} /><Tag x={1570} y={399} t="cities: demand" size={20} c={DAY.ink} mono />
        <rect x={1545} y={418} width={10} height={10} fill={SOL.indigo} /><circle cx={1550} cy={423} r={11} fill="rgba(255,214,90,0.5)" /><Tag x={1570} y={430} t="solar farms" size={20} c={DAY.ink} mono />
        <Tag x={1570} y={461} t="wind farms" size={20} c={DAY.ink} mono /><path d="M1550,454 l0,-9 M1550,454 l8,5 M1550,454 l-8,5" stroke={DAY.ink2} strokeWidth={2} />
        <path d="M1550,483 l8,13 h-16 Z" fill={DAY.cool} /><Tag x={1570} y={494} t="hydro and storage" size={20} c={DAY.ink} mono /></g>
      <g opacity={lab(C.forecasts)}><rect x={1542} y={515} width={18} height={14} fill={DAY.cool} opacity={0.35} /><Tag x={1570} y={528} t="AI forecast: cloud," size={20} c={DAY.ink} mono />
        <Tag x={1570} y={552} t="an hour ahead" size={20} c={DAY.ink} mono /></g>
      <g opacity={lab(C.balances)}><line x1={1540} x2={1562} y1={586} y2={586} stroke="#E8A020" strokeWidth={5} /><circle cx={1552} cy={586} r={3} fill="#FFF3C4" />
        <Tag x={1570} y={593} t="power flowing" size={20} c={DAY.ink} mono /><Tag x={1570} y={617} t="(width = how much)" size={18} c={DAY.mute} mono /></g>
      <g opacity={lab(C.millions)}>
        <Tag x={1545} y={680} t="supply" size={20} c={DAY.mute} mono /><rect x={1640} y={666} width={150 * st.dem / 110} height={16} fill="#E8A020" />
        <Tag x={1545} y={714} t="demand" size={20} c={DAY.mute} mono /><rect x={1640} y={700} width={150 * st.dem / 110} height={16} fill={EMB.hot} />
        <Tag x={1790} y={770} t="equal, every second" size={24} anchor="end" c={DAY.ink} /></g>
    </Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(36,54,74,0.82) 0px, rgba(36,54,74,0.6) 200px, rgba(36,54,74,0) 280px)'}} />
    <DayTitle t="Balancing the grid" sub="Europe, one day · illustrative network" c="#FFFFFF" c2="#E6EDF4" />
    <Svg><Tag x={110} y={SRC_Y} t="Map: Natural Earth · demand texture: NASA night lights · network, solar farms and weather illustrative · flows: DC power-flow solution" size={17} c="#EDF2F7" mono /></Svg>
  </AbsoluteFill>;
};

// ---------------- 016 the slow line, and the fast one (Review 6: a 3D survey on real terrain, reviews being written, a locator) ----------------
// The real ground between central New Mexico and Pinal County, Arizona (SRTM heights, tools/data/p4_r6_data.py), first seen
// from straight above as a map (locator, state line, towns, SunZia's corridor and its 17 years), then the camera tilts into a
// 3D survey: 60 candidate routes, each a least-cost path over the real slopes with its own weighting, are drawn and weighed day
// by day, and one is chosen. On "environmental reviews" an impact statement writes itself, and the 17 year-pages of SunZia's
// approval fold into a few day cells. The AI survey is the simulation's (tag).
const T = terr as {X0: number; Y0: number; sx: number; N: number};
const merc = (lon: number, lat: number): [number, number] => {
  const x = (lon + 180) / 360 * T.N, y = (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * T.N;
  return [(x - T.X0) * T.sx, (y - T.Y0) * T.sx];
};
const SUNZIA: [number, number][] = [[34.25, -105.6], [34.05, -106.2], [33.75, -106.85], [33.2, -107.2], [32.55, -107.55], [32.3, -108.4], [32.3, -109.2], [32.25, -109.85], [32.55, -110.45], [32.95, -111.55]];
const SZ = SUNZIA.map(([la, lo]) => merc(lo, la));
const RT = routes as unknown as {ends: [number, number][]; zmin: number; zmax: number; cands: [number, number][][]; best: [number, number][]};
const TOWNS: [string, number, number][] = [['Albuquerque', -106.65, 35.08], ['El Paso', -106.49, 31.76], ['Tucson', -110.97, 32.22], ['Phoenix', -112.07, 33.45]];
const AZ_NM: [number, number][] = [[-109.05, 37.2], [-109.05, 31.33]];
const USMX = (() => { const t = countries50 as never as {objects: {countries: never}}; const m = mesh(countries50 as never, t.objects.countries, (a: {id?: string | number}, b: {id?: string | number}) => (a.id === "840" && b.id === "484") || (a.id === "484" && b.id === "840")) as unknown as {coordinates: [number, number][][]};
  return m.coordinates.map((l) => l.filter(([lo]) => lo > -115 && lo < -103)).filter((l) => l.length > 1); })();
const PW = 16, PH = 9, EXAG = 7;                                              // plane in world units; vertical exaggeration
export const RT_CUE = {start: cue('L97', 'A', 1), decade: cue('L97', 'decade'), approve: cue('L97', 'approve.'), super: cue('L97', 'Superintelligence'),
  survey: cue('L97', 'survey'), route: cue('L97', 'route'), week: cue('L97', 'week,'), prepare: cue('L97', 'prepare'), days: cue('L97', 'days'),
  reviews: cue('L97', 'reviews'), years: cue('L97', 'years.'), end: cue('L97', 'From')};
export const Route: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), C = RT_CUE, host = useRef<HTMLDivElement>(null);
  const [handle] = React.useState(() => delayRender('route terrain'));
  const [dem, setDem] = React.useState<{z: Float32Array; w: number; h: number} | null>(null);
  const rig = useMemo(() => {
    const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W, H, false); renderer.setClearColor(new THREE.Color('#C9D3DC'));
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(new THREE.Color('#C9D3DC'), 18, 34);
    const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
    return {renderer, scene, camera, built: false, cands: [] as THREE.Mesh[], best: null as THREE.Mesh | null};
  }, []);
  // world <-> frame: x in [-8, 8] (west..east), y in [-4.5, 4.5] (south..north), z up
  const hAt = (u: number, v: number) => { if (!dem) return 0; const x = Math.max(0, Math.min(dem.w - 1, u * (dem.w - 1))), y = Math.max(0, Math.min(dem.h - 1, v * (dem.h - 1)));
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, Z = (ii: number, jj: number) => dem.z[Math.min(dem.h - 1, jj) * dem.w + Math.min(dem.w - 1, ii)];
    return (Z(i, j) * (1 - a) * (1 - b) + Z(i + 1, j) * a * (1 - b) + Z(i, j + 1) * (1 - a) * b + Z(i + 1, j + 1) * a * b); };
  const wpt = (u: number, v: number, lift = 0.015) => new THREE.Vector3((u - 0.5) * PW, (0.5 - v) * PH, hAt(u, v) + lift);
  useLayoutEffect(() => {
    const img = new Image(); img.crossOrigin = 'anonymous'; img.src = staticFile('p4/sunzia_dem.png');
    const tex = new THREE.TextureLoader().loadAsync(staticFile('p4/sunzia_tex.jpg'));
    img.onload = () => tex.then((t) => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height).data, z = new Float32Array(img.width * img.height), span = (RT.zmax - RT.zmin) / 54600 * EXAG;  // km per unit: 873/16
      for (let i = 0; i < z.length; i++) z[i] = ((d[i * 4] * 256 + d[i * 4 + 1]) / 65535) * span;
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const g = new THREE.PlaneGeometry(PW, PH, img.width - 1, img.height - 1), pos = g.attributes.position;
      for (let k = 0; k < pos.count; k++) { const i = k % img.width, j = Math.floor(k / img.width); pos.setZ(k, z[j * img.width + i]); }
      g.computeVertexNormals();
      rig.scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({map: t})));
      setDem({z, w: img.width, h: img.height}); continueRender(handle);
    });
  }, [rig, handle]);
  useLayoutEffect(() => {
    if (!dem || rig.built) return; rig.built = true;
    RT.cands.forEach((p) => { const c = new THREE.CatmullRomCurve3(p.map(([u, v]) => wpt(u, v, 0.02)));
      const l = new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.011, 4, false), new THREE.MeshBasicMaterial({color: new THREE.Color('#1D8DBA'), transparent: true, opacity: 0})); rig.cands.push(l); rig.scene.add(l); });
    const curve = new THREE.CatmullRomCurve3(RT.best.map(([u, v]) => wpt(u, v, 0.03)));
    rig.best = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.028, 6, false), new THREE.MeshBasicMaterial({color: new THREE.Color('#FFFFFF'), transparent: true, opacity: 0}));
    rig.scene.add(rig.best);
  }, [dem]); // eslint-disable-line
  useLayoutEffect(() => { const el = rig.renderer.domElement; el.style.width = '100%'; el.style.height = '100%'; if (host.current && !host.current.contains(el)) host.current.appendChild(el); }, [rig]);
  // the camera: straight down (the plane exactly fills the frame), then tilting into an oblique survey view, turning slowly
  const tilt = smooth(u01(s, C.super - 0.3, C.survey + 0.4)), turn = u01(s, C.super, C.end);
  const pitch = lerp(0, 1.0, tilt), yaw = lerp(0, -0.35, turn * tilt), dist = lerp(4.5 / Math.tan(15 * Math.PI / 180), 12.5, tilt);
  const tgt = new THREE.Vector3(lerp(0, -0.9, tilt), lerp(0, 0.5, tilt), 0);
  rig.camera.position.set(tgt.x + dist * Math.sin(pitch) * Math.sin(yaw), tgt.y - dist * Math.sin(pitch) * Math.cos(yaw), dist * Math.cos(pitch));
  rig.camera.up.set(0, 1, 0); if (pitch > 0.001) rig.camera.up.set(0, 0, 1); rig.camera.lookAt(tgt); rig.camera.updateMatrixWorld(); rig.camera.updateProjectionMatrix();
  const scr = (v3: THREE.Vector3): [number, number] => { const p = v3.clone().project(rig.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const day = Math.min(7, 1 + Math.floor(Math.max(0, s - C.survey) / ((C.week - C.survey) / 7)));
  const searchU = u01(twos(s), C.survey - 0.2, C.week) /* C4: drawn in on twos */, chosen = smooth(u01(s, C.week - 0.4, C.week + 0.4));
  useLayoutEffect(() => {
    if (!dem) return;
    rig.cands.forEach((l, i) => { const on = searchU > i / 60 * 0.85, flick = 0.35 + 0.45 * hash(i, Math.floor(s * 6));
      (l.material as THREE.MeshBasicMaterial).opacity = on ? flick * (1 - 0.6 * chosen) : 0; });
    if (rig.best) (rig.best.material as THREE.MeshBasicMaterial).opacity = chosen;
    rig.renderer.render(rig.scene, rig.camera);
  }, [f, dem]); // eslint-disable-line
  // overlays: map marks while the view is from above; 3D-anchored labels after
  const flat = 1 - tilt, szPath = SZ.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const tl = smooth(u01(s, C.start - 0.1, C.approve));
  const rev = smooth(u01(s, C.prepare - 0.2, C.years)), fold = smooth(u01(s, C.days - 0.1, C.reviews + 0.6));
  const A3 = wpt(RT.ends[0][0], RT.ends[0][1], 0.05), B3 = wpt(RT.ends[1][0], RT.ends[1][1], 0.05), [ax, ay] = scr(A3), [bx, by] = scr(B3);
  const pages = Math.round(lerp(1, 1240, rev ** 1.4));
  return <AbsoluteFill style={{background: '#C9D3DC'}}>
    <div ref={host} style={{position: 'absolute', inset: 0}} />
    <Svg>
      <g opacity={flat}>
        <path d={`M${merc(...AZ_NM[0])[0]},${merc(...AZ_NM[0])[1]}L${merc(...AZ_NM[1])[0]},${merc(...AZ_NM[1])[1]}`} stroke={DAY.ink} strokeWidth={1.6} strokeDasharray="10 6" opacity={0.7} />
        {USMX.map((l, i) => <path key={i} d={l.map(([lo, la], k) => `${k ? 'L' : 'M'}${merc(lo, la)[0].toFixed(1)},${merc(lo, la)[1].toFixed(1)}`).join('')} fill="none" stroke={DAY.ink} strokeWidth={1.6} opacity={0.7} />)}
        <Tag x={merc(-109.05, 36.0)[0] - 14} y={merc(-109.05, 36.0)[1]} t="ARIZONA" size={22} c={DAY.ink2} anchor="end" mono />
        <Tag x={merc(-109.05, 36.0)[0] + 14} y={merc(-109.05, 36.0)[1]} t="NEW MEXICO" size={22} c={DAY.ink2} mono />
        {merc(-107.5, 31.1)[1] < 870 && <Tag x={merc(-107.5, 31.1)[0]} y={merc(-107.5, 31.1)[1]} t="MEXICO" size={22} c={DAY.ink2} mono />}{/* r7: never in the subtitle band */}
        {TOWNS.map(([n, lo, la]) => { const [x, y] = merc(lo, la); return <g key={n}><circle cx={x} cy={y} r={5} fill={DAY.ink} /><Tag x={x + 10} y={Math.min(y - 8, 874)} t={n} size={20} c={DAY.ink} /></g>; })}
        <path d={szPath} fill="none" stroke={DAY.ink} strokeWidth={4} strokeLinecap="round" />
        <Tag x={SZ[4][0]} y={SZ[4][1] + 36} t="SunZia, about 880 km" size={24} c={DAY.ink} />
      </g>
      {/* locator: the US South-West, with this frame boxed */}
      <g opacity={flat * fade(s, C.start - 0.2, C.start + 0.3)} transform="translate(1530,236)">
        <rect x={0} y={0} width={280} height={190} fill={DAY.paper} stroke={DAY.ink2} strokeWidth={1.2} />
        <Locator />
      </g>
      {/* 17 year-pages of approval, folding into days (QA 12 Dec: d1-d3 land side by side, centred; they were stacked on one spot) */}
      <g opacity={tl}>
        <rect x={540} y={222} width={17 * 46 + 24} height={96} rx={4} fill={DAY.paper} opacity={0.92} />
        {Array.from({length: 17}, (_, i) => { const x0 = 560 + i * 46, xf = 560 + 46 * (7 + i), x = lerp(x0, xf, fold), o = i < 3 ? 1 : 1 - fold;
          return <g key={i} opacity={o}><rect x={x} y={262} width={40} height={50} rx={3} fill={i < 3 && fold > 0.5 ? DAY.cool : DAY.paper} stroke={DAY.ink2} strokeWidth={1.2} />
            <Tag x={x + 20} y={293} t={fold > 0.5 ? (i < 3 ? `d${i + 1}` : '') : String(2006 + i)} size={13} c={DAY.ink2} anchor="middle" mono /></g>; })}
        <Tag x={560} y={250} t={fold > 0.5 ? 'the review: days · simulation' : 'SunZia: proposed 2006, built from 2023 · 17 years'} size={22} c={DAY.ink} />
      </g>
      {/* the environmental impact statement, writing itself */}
      {rev > 0 && <g opacity={fade(s, C.prepare - 0.2, C.prepare + 0.3)} transform="translate(1440,420)">
        <rect x={0} y={0} width={380} height={440} fill="#FFFFFF" stroke={DAY.ink2} strokeWidth={1.2} />
        <Tag x={24} y={40} t="ENVIRONMENTAL IMPACT STATEMENT" size={14} c={DAY.ink} mono />
        <Tag x={24} y={62} t="Transmission line, Section 4.2" size={13} c={DAY.mute} mono />
        {Array.from({length: 21}, (_, i) => { const w = 300 * (0.55 + 0.45 * hash(i, pages >> 4)), on = i < (rev * 420) % 22 ? 1 : 0;
          return <rect key={i} x={24} y={84 + i * 16} width={w * on} height={6} fill={DAY.ink2} opacity={0.5} />; })}
        <Tag x={24} y={426} t={`page ${pages.toLocaleString('en-US')}`} size={18} c={DAY.ink} mono />
      </g>}
      {/* 3D labels */}
      <g opacity={tilt}>
        <circle cx={ax} cy={ay} r={7} fill="#FFFFFF" stroke={DAY.ink} strokeWidth={2} /><circle cx={bx} cy={by} r={7} fill="#FFFFFF" stroke={DAY.ink} strokeWidth={2} />
        <Tag x={ax - 14} y={ay - 14} t="central New Mexico" size={22} c={DAY.ink} anchor="end" /><Tag x={bx + 4} y={by + 34} t="Pinal County, Arizona" size={22} c={DAY.ink} />
        <rect x={110} y={330} width={370} height={100} fill={DAY.paper} opacity={0.9} />{/* QA 12 Dec: wide enough for "60 routes weighed · one chosen" */}
        <Tag x={130} y={392} t={`day ${day}`} size={52} c={DAY.ink} mono />
        <Tag x={130} y={420} t={chosen > 0.5 ? '60 routes weighed · one chosen' : `${Math.round(60 * searchU)} routes over real terrain`} size={18} c={DAY.mute} mono />
      </g>
    </Svg>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${DAY.paper} 0px, ${DAY.paper} 222px, rgba(239,234,224,0) 236px)`}} />
    <DayTitle t="A new power line" sub={tilt > 0.5 ? 'SunZia country, New Mexico to Arizona · 3D, heights ×7' : 'SunZia, New Mexico to Arizona · terrain from SRTM'} />
    <SimTag at={C.super} light />
    <Svg><Tag x={110} y={SRC_Y} t="Terrain: SRTM (AWS Terrain Tiles) · SunZia: proposed 2006 (BLM), construction 2023 · candidate routes: least-cost paths over the real slopes · AI survey: simulation" size={17} c={DAY.mute} mono /></Svg>
  </AbsoluteFill>;
};
// the locator: the US-Mexico border region, Arizona and New Mexico outlined, the shot's frame boxed
const LOC = geoMercator().fitExtent([[10, 10], [270, 180]], {type: 'MultiPoint', coordinates: [[-121, 38.5], [-96, 38.5], [-121, 27.5], [-96, 27.5]]} as never);
const LOC_P = (() => { const g = geoPath(LOC); const t = countries50 as never as {objects: {countries: {geometries: {id: string}[]}}};
  return {land: g(feature(countries50 as never, {...t.objects.countries, geometries: t.objects.countries.geometries.filter((q) => q.id === '840' || q.id === '484')} as never) as never) ?? '',
    az: g({type: 'Polygon', coordinates: [[[-114.8, 37], [-109.05, 37], [-109.05, 31.33], [-111.07, 31.33], [-114.82, 32.5], [-114.6, 35.1], [-114.8, 37]]]} as never) ?? '',
    nm: g({type: 'Polygon', coordinates: [[[-109.05, 37], [-103.0, 37], [-103.0, 32.0], [-106.62, 32.0], [-106.53, 31.78], [-108.21, 31.78], [-108.21, 31.33], [-109.05, 31.33], [-109.05, 37]]]} as never) ?? ''}; })();
const Locator: React.FC = () => { const [x0, y0] = LOC([-113.25, 35.4])!, [x1, y1] = LOC([-103.8, 31.0])!;
  return <g><svg x={0} y={0} width={280} height={190}><rect x={0} y={0} width={280} height={190} fill="#9DBACD" /><path d={LOC_P.land} fill={DAY.land} stroke={DAY.border} strokeWidth={0.8} />
    <path d={LOC_P.az} fill="#E4D3B5" stroke={DAY.ink2} strokeWidth={1} /><path d={LOC_P.nm} fill="#E4D3B5" stroke={DAY.ink2} strokeWidth={1} />
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={HEAT.red} strokeWidth={2.5} />
    <Tag x={12} y={180} t="USA · Mexico" size={13} c={DAY.ink2} mono /></svg></g>; };

// ---------------- 020 supergrids (Review 5 N52/G7): on a real daylight map of Europe and Asia (Natural Earth). Solid slate: real
// high-voltage DC links in service (endpoints approximate, drawn as great circles); dashed cool: the simulation's continental links
// (illustrative routes, not plans). Pulses always run. ----------------
type Link = [string, [number, number], [number, number]];
const REAL: Link[] = [
  ['', [6.65, 59.53], [-1.51, 55.13]], ['', [6.72, 58.67], [9.37, 53.92]], ['', [-0.17, 52.93], [9.15, 55.5]],
  ['', [6.83, 58.27], [6.87, 53.43]], ['', [0.71, 51.44], [4.03, 51.95]], ['', [0.98, 51.1], [1.85, 50.9]], ['', [14.85, 56.15], [17.03, 54.47]],
  ['', [24.65, 60.2], [24.6, 59.4]], ['', [8.3, 40.85], [12.9, 41.45]], ['', [18.17, 40.17], [21.0, 39.2]],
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
export const SG_CUE = {start: cue('L97', 'high-voltage') - 0.1, over: cue('L97', 'over'), join: cue('L97', 'join'), supergrids: cue('L97', 'supergrids.')};
export const Supergrid: React.FC = () => {
  const s = useT(), C = SG_CUE;
  const proj = useMemo(() => geoMercator().fitExtent([[50, 190], [1870, 1030]], {type: 'MultiPoint', coordinates: [[-14, 66], [128, 66], [-14, 2], [128, 2]]} as never), []);
  const gp = useMemo(() => geoPath(proj), [proj]);
  const bord = useMemo(() => gp(borders) ?? '', [gp]), landP = useMemo(() => gp(land) ?? '', [gp]);
  const line = (a: [number, number], b: [number, number], u: number) => { const ip = geoInterpolate(a, b); return Array.from({length: 33}, (_, i) => ip((i / 32) * u)); };
  const dstrG = (pts: [number, number][]) => gp({type: 'LineString', coordinates: pts} as never) ?? '';
  const simU = smooth((s - C.join + 0.1) / 1.8);
  return <AbsoluteFill style={{background: DAY.sea}}><Svg>
    <defs><filter id="sgGlow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
    <path d={landP} fill={DAY.land} stroke={DAY.border} strokeWidth={0.8} />
    <path d={bord} fill="none" stroke={DAY.border} strokeWidth={0.7} opacity={0.8} />
    {REAL.map(([n, a, b], i) => {
      const u = snap((s - C.start - 0.1 - i * 0.05) / 0.8); if (u <= 0) return null;
      const pts = line(a, b, u), ph = (s * 0.5 + i * 0.37) % 1, [px, py] = proj(geoInterpolate(a, b)(ph))!;
      const [mx, my] = proj(geoInterpolate(a, b)(0.5))!;
      return <g key={i}>
        {/* sparkle (#82): an HVDC line is a cable carrying a lot of power: a soft warm current glow under the dark cable, and a lit
            sheen along its top edge (the in-service links); the simulated routes get the same glow in their cool */}
        <path d={dstrG(pts)} fill="none" stroke="#F2B35A" strokeWidth={11} strokeOpacity={0.35} strokeLinecap="round" filter="url(#sgGlow)" />
        <path d={dstrG(pts)} fill="none" stroke={DAY.ink} strokeWidth={3.2} strokeLinecap="round" />
        <path d={dstrG(pts)} fill="none" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={0.9} strokeLinecap="round" transform="translate(-0.6 -0.9)" />
        {u > 0.98 && <circle cx={px} cy={py} r={4.5} fill={DAY.paper} stroke={DAY.ink} strokeWidth={1.5} />}
        {n && u > 0.9 && <Tag x={mx + 12} y={my - 10} t={n} size={18} c={DAY.ink} mono />}
      </g>;
    })}
    {simU > 0 && SIMS.map(([a, b], i) => { const ph = (s * 0.5 + i * 0.29) % 1, [px, py] = proj(geoInterpolate(a, b)(ph))!;
      return <g key={i}><path d={dstrG(line(a, b, simU))} fill="none" stroke={DAY.cool} strokeWidth={12} strokeOpacity={0.3} strokeLinecap="round" filter="url(#sgGlow)" />
        <path d={dstrG(line(a, b, simU))} fill="none" stroke={DAY.cool} strokeWidth={3} strokeDasharray="12 7" strokeLinecap="round" />
        {simU > 0.98 && <circle cx={px} cy={py} r={4.5} fill={DAY.cool} />}</g>; })}
    <g opacity={fade(s, C.start + 0.3, C.start + 0.8)}><rect x={W - 600} y={250} width={500} height={92} fill={DAY.paper} opacity={0.9} />
      <line x1={W - 580} x2={W - 530} y1={284} y2={284} stroke={DAY.ink} strokeWidth={3.2} /><Tag x={W - 515} y={291} t="DC links in service today" size={22} c={DAY.ink} mono />
      <g opacity={fade(s, C.join, C.join + 0.5)}><line x1={W - 580} x2={W - 530} y1={320} y2={320} stroke={DAY.cool} strokeWidth={3} strokeDasharray="12 7" />
        <Tag x={W - 515} y={327} t="continental supergrids · simulation" size={22} c={DAY.coolD} mono /></g></g>
  </Svg>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${DAY.paper} 0px, ${DAY.paper} 215px, rgba(239,234,224,0) 250px)`}} />
    <DayTitle t="Continental supergrids" sub="Europe and Asia" />
    <Svg><Tag x={110} y={SRC_Y} t="Map: Natural Earth · in service: European interconnectors, China's and India's ultra-high-voltage DC lines · endpoints approximate · dashed: illustrative routes" size={17} c={DAY.mute} mono /></Svg>
    <SimTag at={C.join} light />
  </AbsoluteFill>;
};
