// P4-003 (L91 "Today the world's data centres draw ... About a quarter of it goes to AI."): electricity on a real map.
// NASA Black Marble 2016 night Earth; every real power station of 1 GW or more in the WRI Global Power Plant Database (1,618 plants,
// 3.07 TW of capacity) is a hairline ring, ring area ~ capacity. One idea per phrase (all cues in CUE, from vo/P4/words.json):
//   "the world's data centres"         -> the largest data-centre markets light as cool points
//   "draw well under a tenth of a TW"  -> 47 cool rings near them: the output of about 47 large power stations (47 GW, IEA 2024)
//   "one and two percent of the electricity humanity generates" -> the night lights themselves come up (humanity's electricity)
//   "A terawatt"                       -> all 1,618 rings appear
//   "the output of a thousand large power stations" -> a sweep counts 1,000 rings west to east (1.85 TW of capacity, about
//                                         1 TW of output at typical use)
//   "By the end of 2040, in the simulation" -> the map steps aside; the 1,000 rings pour into one block, 1 TW, on a linear column
//   "about seventeen terawatts"        -> the column grows, dashed (simulated), to 17.4 TW
//   "more than four times what it uses now" -> today's 3.5 TW fills solid at its foot
//   "About a quarter of it goes to AI" -> the top 4.35 TW in the minds' inks
// Steel = neutral quantity (TW); cool = data centres; the minds' inks = AI. Linear column; measured solid, simulation dashed.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {INKS} from '../abstract/Neural';
import plants from './plants.json';
import sim from './sim.json';
import {H, STEEL, STEEL_D, W, cue, cueEnd, fade, hash, lerp, smooth, snap, u01, useT} from './kit';

const PL = plants as [number, number, number, string][];                 // lon, lat, GW, fuel; sorted west -> east
const END = (sim as number[][])[(sim as number[][]).length - 1];         // [2040.75, world TW, AI TW, compute x]
const NOW_TW = 3.53, DC_GW = 47, N_COUNT = 1000;                          // Ember 2024 (~30,900 TWh); IEA 2024 (415 TWh)
const COOL = '#3FA7C9', COOL_G = '#8FE3FF', RING = '#E6ECF2';

// every cue of the shot in one table (Part seconds)
const CUE = {
  dc: cue('L91', 'data'), draw: cue('L91', 'draw'), tenth: cue('L91', 'tenth'), pct: cue('L91', 'between'), humanity: cue('L91', 'humanity'),
  tw: cue('L91', 'terawatt', 2), output: cue('L91', 'output'), thousand: cue('L91', 'thousand'), stations: cue('L91', 'stations.'),
  by: cue('L91', 'by'), sim: cue('L91', 'simulation,'), seventeen: cue('L91', 'seventeen'),
  four: cue('L91', 'four'), now: cue('L91', 'now.'), quarter: cue('L91', 'quarter'), ai: cue('L91', 'AI.', 2),
};

// the map in base screen space: equirectangular 75N..58S, full width; then a camera (k, tx, ty)
const MAP_W = 1920, MAP_H = 1920 * 1419 / 3840, TOP = 235, LAT0 = 75, LAT1 = -58;
const geo = (lon: number, lat: number): [number, number] => [(lon + 180) / 360 * MAP_W, TOP + (LAT0 - lat) / (LAT0 - LAT1) * MAP_H];
const camAt = (s: number): [number, number, number] => {
  const p = smooth(u01(s, 12.96, CUE.by)), a = smooth(u01(s, CUE.by, CUE.by + 1.8));
  const k1 = lerp(1.0, 1.045, p), cx = 960, cy = TOP + MAP_H / 2;
  const kp = lerp(k1, 0.735, a), tx = lerp(cx - cx * k1, 26, a), ty = lerp(cy - cy * k1, 580 - cy * 0.735, a);
  return [kp, tx, ty];
};

// the largest data-centre markets (CBRE Global Data Center Trends 2024) and how many of the 47 cool rings sit nearest each
const HUBS: [string, number, number, number][] = [
  ['N. Virginia', -77.49, 39.04, 6], ['Dallas', -96.8, 32.8, 3], ['Phoenix', -112.07, 33.45, 3], ['Chicago', -87.63, 41.88, 3],
  ['Atlanta', -84.39, 33.75, 3], ['Silicon Valley', -121.9, 37.37, 2], ['Oregon', -122.99, 45.52, 2], ['Columbus', -82.99, 39.96, 2],
  ['London', -0.12, 51.5, 3], ['Frankfurt', 8.68, 50.11, 3], ['Amsterdam', 4.9, 52.37, 2], ['Paris', 2.35, 48.86, 1], ['Dublin', -6.26, 53.35, 2],
  ['Beijing', 116.4, 39.9, 2], ['Shanghai', 121.47, 31.23, 2], ['Tokyo', 139.69, 35.68, 2], ['Singapore', 103.82, 1.35, 2],
  ['Mumbai', 72.88, 19.07, 2], ['Sydney', 151.21, -33.87, 1], ['São Paulo', -46.63, -23.55, 1],
];
const DC_RINGS = (() => {                                                 // greedy: each hub takes its nearest untaken rings
  const taken = new Set<number>();
  for (const [, lon, lat, n] of HUBS) {
    const order = PL.map((p, i) => [i, (p[0] - lon) ** 2 * Math.cos(lat * Math.PI / 180) ** 2 + (p[1] - lat) ** 2] as [number, number]).sort((a, b) => a[1] - b[1]);
    let k = 0; for (const [i] of order) { if (k >= n) break; if (!taken.has(i)) { taken.add(i); k++; } }
  }
  return taken;
})();
const CAP_1000 = PL.slice(0, N_COUNT).reduce((a, p) => a + p[2], 0);    // 1.85 TW of capacity

// the column (right): linear, 0..18 TW
const CX0 = 1520, CX1 = 1700, CB = 930, PX_TW = 37;
const cy = (tw: number) => CB - tw * PX_TW;

export const Power: React.FC = () => {
  const s = useT(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [k, tx, ty] = camAt(s);
  const toS = ([x, y]: [number, number]): [number, number] => [x * k + tx, y * k + ty];
  // beats
  const hubs = fade(s, CUE.dc - 0.1, CUE.dc + 0.6) * (1 - fade(s, CUE.tw, CUE.tw + 0.6));
  const dcR = u01(s, CUE.tenth - 0.6, CUE.tenth + 0.6);                    // the 47 rings draw in on "tenth"
  const lights = lerp(0.42, 1.0, smooth(u01(s, CUE.pct + 0.3, CUE.humanity + 0.6)));
  const all = fade(s, CUE.tw - 0.05, CUE.tw + 0.7);
  const nCount = Math.round(N_COUNT * smooth(u01(s, CUE.output, CUE.stations + 0.15)));
  const counting = s >= CUE.output && s < CUE.by + 0.4;
  const pour = u01(s, CUE.by, CUE.by + 2.0);                               // the counted rings fly into the 1 TW block
  const col = fade(s, CUE.by + 0.2, CUE.by + 0.9);
  const grow = smooth(u01(s, CUE.seventeen - 0.15, CUE.seventeen + 1.3));
  const total = lerp(1, END[1], grow);
  const nowF = smooth(u01(s, CUE.four - 0.2, CUE.four + 0.9));
  const aiF = smooth(u01(s, CUE.quarter - 0.2, CUE.quarter + 0.8));
  const sweepLon = nCount <= 0 ? -180 : nCount >= PL.length ? 180 : (PL[nCount - 1][0] + PL[Math.min(PL.length - 1, nCount)][0]) / 2;

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    const rr = (gw: number) => (1.5 + 2.2 * Math.sqrt(gw)) * Math.max(0.8, k);
    // the uncounted / counted rings
    for (let i = 0; i < PL.length; i++) {
      const [lon, lat, gw] = PL[i];
      let [x, y] = toS(geo(lon, lat)), r = rr(gw);
      const isDC = DC_RINGS.has(i), counted = i < nCount && s >= CUE.output;
      let a = all * (counted ? 0.95 : 0.5), stroke = counted ? RING : STEEL_D, fill = counted ? 0.14 : 0;
      // the cool data-centre rings, before the count
      if (isDC && s < CUE.tw + 0.6) {
        const d = smooth(dcR * 1.3 - hash(i, 3) * 0.3);
        const back = fade(s, CUE.tw, CUE.tw + 0.6);
        if (d > 0) { ctx.globalAlpha = d * (1 - back) ; ctx.strokeStyle = COOL_G; ctx.lineWidth = 1.6; ctx.fillStyle = COOL;
          ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, d * 1.2)); ctx.stroke();
          ctx.globalAlpha = 0.22 * d * (1 - back); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      }
      // pour: counted rings shrink and fly into the 1 TW block
      if (counted && pour > 0) {
        const st = hash(i, 11) * 0.45, u = snap(u01(pour, st, st + 0.55));
        const bx = CX0 + 6 + hash(i, 5) * (CX1 - CX0 - 12), by = cy(1) + 4 + hash(i, 6) * (PX_TW - 8);
        x = lerp(x, bx, u); y = lerp(y, by, u); r = lerp(r, 1.2, u); a = lerp(a, u >= 1 ? 0 : 0.9, u);
        if (u >= 1) continue;
      }
      if (a <= 0.01) continue;
      ctx.globalAlpha = a * (counted ? 1 : 1 - 0.55 * fade(s, CUE.by, CUE.by + 1));
      ctx.strokeStyle = stroke; ctx.lineWidth = counted ? 1.15 : 0.9;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      if (fill) { ctx.globalAlpha = a * fill; ctx.fillStyle = STEEL; ctx.fill(); }
    }
    // the column: today's measured 3.5 TW solid (steel), the simulated total dashed, AI's quarter in the minds' inks
    if (col > 0) {
      ctx.globalAlpha = col;
      // 1 TW block: filled by the pour
      const filled = smooth(u01(pour, 0.35, 1));
      ctx.fillStyle = STEEL; ctx.globalAlpha = col * 0.85 * filled * (1 - nowF);
      ctx.fillRect(CX0, cy(1), CX1 - CX0, PX_TW);
      // now: 3.5 TW solid
      if (nowF > 0) { ctx.globalAlpha = 0.85; ctx.fillStyle = STEEL; ctx.fillRect(CX0, cy(NOW_TW * nowF + (1 - nowF) * 1), CX1 - CX0, (NOW_TW * nowF + (1 - nowF)) * PX_TW); }
      // the simulated total: open, dashed
      ctx.globalAlpha = col; ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.setLineDash([10, 7]);
      ctx.strokeRect(CX0, cy(total), CX1 - CX0, total * PX_TW); ctx.setLineDash([]);
      // AI: the top 4.35 TW, alive (held-then-snapped twinkle, like the minds)
      if (aiF > 0) {
        const top = cy(END[1]), h = END[2] * PX_TW * aiF, ep = Math.floor(s / 0.7);
        const nx = 30, ny = Math.max(1, Math.round(h / 6)), pw = (CX1 - CX0) / nx, ph = h / ny;
        for (let a2 = 0; a2 < nx; a2++) for (let b2 = 0; b2 < ny; b2++) {
          const c = INKS[1 + Math.floor(hash(Math.floor(a2 / 5) + Math.floor(b2 / 4) * 7, hash(a2, b2) > 0.9 ? ep : 5) * (INKS.length - 1))];
          ctx.globalAlpha = 0.55 + 0.35 * (hash(a2 * 31 + b2, ep) > 0.85 ? 1 : 0); ctx.fillStyle = c;
          ctx.fillRect(CX0 + a2 * pw + 0.8, top + b2 * ph + 0.8, pw - 1.6, ph - 1.6);
        }
      }
      // TW rungs every 1 TW (hairlines), axis labels at 0, 5, 10, 15
      ctx.globalAlpha = col * 0.35; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
      for (let t = 1; t < total; t++) { ctx.beginPath(); ctx.moveTo(CX0, cy(t)); ctx.lineTo(CX1, cy(t)); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line

  const [sx] = toS(geo(sweepLon, 0)), mapTop = toS([0, TOP])[1], mapBot = toS([0, TOP + MAP_H])[1], mapR = toS([MAP_W, 0])[0];
  const mapO = fade(s, 12.96, 13.6);
  const title = s < CUE.tw - 0.1 ? ["The world's data centres", 'today'] : s < CUE.by - 0.1 ? ['A terawatt', 'every ring: a real power station of 1 GW or more'] : ['Electricity, end of 2040', 'simulation · linear'];
  const lCount = fade(s, CUE.output, CUE.output + 0.3) * (1 - fade(s, CUE.by, CUE.by + 0.5));
  const lDC = fade(s, CUE.tenth - 0.2, CUE.tenth + 0.4) * (1 - fade(s, CUE.tw - 0.3, CUE.tw + 0.2));
  const lPct = fade(s, CUE.pct, CUE.pct + 0.5) * (1 - fade(s, CUE.tw - 0.3, CUE.tw + 0.2));
  const l17 = fade(s, CUE.seventeen, CUE.seventeen + 0.5), l4 = fade(s, CUE.four, CUE.four + 0.6), lAI = fade(s, CUE.quarter, CUE.quarter + 0.6);
  const lOne = fade(s, CUE.by + 1.4, CUE.by + 1.9) * (1 - l4);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* the night Earth; its lights come up on "the electricity humanity generates" */}
    <Img src={staticFile('p4/blackmarble.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: '0 0',
      transform: `translate(${tx}px, ${ty + TOP * k}px) scale(${k})`, opacity: mapO, filter: `brightness(${lights * 1.05}) contrast(1.15) saturate(${lerp(0.6, 1, lights)})`}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty + TOP * k}px) scale(${k})`,
      background: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 10%, rgba(0,0,0,0) 86%, #000 100%)'}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty + TOP * k}px) scale(${k})`,
      background: 'linear-gradient(90deg, rgba(0,0,0,0) 90%, #000 100%)', opacity: fade(s, CUE.by, CUE.by + 1)}} />
    {/* east of the sweep: not yet counted, a stop darker */}
    {counting && <div style={{position: 'absolute', left: sx, top: mapTop, width: Math.max(0, mapR - sx), height: mapBot - mapTop, background: 'rgba(0,0,0,0.42)', opacity: lCount}} />}
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <Svg>
      {/* the data-centre markets: cool points */}
      <g opacity={hubs}>{HUBS.map(([n, lon, lat], i) => { const [x, y] = toS(geo(lon, lat)), a = fade(s, CUE.dc + i * 0.05, CUE.dc + 0.4 + i * 0.05);
        return <g key={n} opacity={a}><circle cx={x} cy={y} r={7} fill={COOL} fillOpacity={0.25} /><circle cx={x} cy={y} r={2.6} fill={COOL_G} /></g>; })}</g>
      <g opacity={lDC}>
        <Tag x={W - 110} y={156} t="draw: under 0.1 TW" size={40} anchor="end" c={COOL_G} />
        <Tag x={W - 110} y={190} t="about 47 GW · the output of 47 large power stations" size={22} anchor="end" c={K.mist} mono />
      </g>
      <g opacity={lPct}><Tag x={W - 110} y={228} t="1–2% of the electricity humanity generates" size={28} anchor="end" /></g>
      {/* the sweep and its counter */}
      <g opacity={lCount}>
        <line x1={sx} x2={sx} y1={mapTop - 30} y2={mapBot - 40} stroke={K.white} strokeWidth={1.2} strokeOpacity={0.8} />
        <Tag x={sx + (sx > 1300 ? -14 : 14)} y={mapTop - 2} t={nCount.toLocaleString('en-US')} size={54} anchor={sx > 1300 ? 'end' : 'start'} />
        <g opacity={fade(s, CUE.stations - 0.1, CUE.stations + 0.3)}><Tag x={sx + (sx > 1300 ? -16 : 16)} y={mapTop + 30} t="large power stations ≈ 1 TW" size={24} c={RING} mono anchor={sx > 1300 ? 'end' : 'start'} /></g>
      </g>
      {/* the column */}
      <g opacity={col}>
        <line x1={CX0 - 14} x2={CX1 + 14} y1={CB} y2={CB} stroke={K.line} strokeWidth={1.5} />
        {[0, 5, 10, 15].map((v) => <g key={v} opacity={v === 0 || v <= total ? 1 : 0}><line x1={CX1 + 6} x2={CX1 + 16} y1={cy(v)} y2={cy(v)} stroke={K.mist} />
          <Tag x={CX1 + 24} y={cy(v) + 7} t={`${v} TW`} size={19} c={K.mist} mono /></g>)}
        <g opacity={lOne}><Tag x={CX0 - 16} y={cy(1) + 26} t="1 TW" size={30} anchor="end" />
          <Tag x={CX0 - 16} y={cy(1) + 52} t="the 1,000 stations" size={19} anchor="end" c={K.mist} mono /></g>
        <Tag x={(CX0 + CX1) / 2} y={CB + 40} t="end of 2040" size={22} anchor="middle" mono c={K.white} />
        <g opacity={fade(s, CUE.sim, CUE.sim + 0.5)}><Tag x={(CX0 + CX1) / 2} y={CB + 66} t="simulation" size={19} anchor="middle" c={K.mist} mono /></g>
      </g>
      <g opacity={l17}><Tag x={(CX0 + CX1) / 2} y={cy(total) - 18} t="about 17 TW" size={40} anchor="middle" /></g>
      <g opacity={l4}>
        <path d={`M${CX0 - 10},${cy(0)} H${CX0 - 22} V${cy(NOW_TW)} H${CX0 - 10}`} fill="none" stroke={K.white} strokeWidth={1.5} />
        <Tag x={CX0 - 30} y={cy(NOW_TW / 2) + 2} t="now: about 3.5 TW" size={24} anchor="end" mono />
        <Tag x={CX0 - 30} y={cy(NOW_TW / 2) + 30} t="more than four times as much" size={20} anchor="end" c={K.mist} mono />
        {/* today's amount, stacked four times inside the 2040 total */}
        {[2, 3, 4].map((m) => <g key={m} opacity={fade(s, CUE.four + 0.1 * m, CUE.four + 0.3 + 0.1 * m)}>
          <line x1={CX0} x2={CX1} y1={cy(NOW_TW * m)} y2={cy(NOW_TW * m)} stroke={K.white} strokeWidth={1.2} strokeDasharray="3 4" />
          <Tag x={CX1 - 8} y={cy(NOW_TW * m) + 22} t={`×${m}`} size={18} anchor="end" c={K.white} mono /></g>)}
      </g>
      <g opacity={lAI}>
        <path d={`M${CX0 - 10},${cy(END[1])} H${CX0 - 22} V${cy(END[1] - END[2])} H${CX0 - 10}`} fill="none" stroke={K.white} strokeWidth={1.5} />
        <Tag x={CX0 - 30} y={cy(END[1] - END[2] / 2) + 12} t="AI: about a quarter" size={34} anchor="end" />
      </g>
      {(s < CUE.by ? [`Power stations of 1 GW or more: WRI Global Power Plant Database v1.3 (2021), CC BY 4.0 · the 1,000 counted: ${(CAP_1000 / 1000).toFixed(2)} TW of capacity, about 1 TW of output`,
        'Data centres: IEA, Energy and AI (2025), 415 TWh in 2024 · cool rings: near the largest data-centre markets · Night lights: NASA Black Marble 2016, public domain']
        : [`Simulation (Pact) · typical run that went well · not a forecast · end of 2040: ${END[1].toFixed(1)} TW, AI ${END[2].toFixed(2)} TW (${Math.round(END[2] / END[1] * 100)}%)`,
        'Now: Ember, about 30,900 TWh generated in 2024 · Map: NASA Black Marble 2016 · Power stations: WRI Global Power Plant Database, CC BY 4.0']).map((t, i) =>
        <Tag key={i} x={110} y={H - 62 + i * 24} t={t} size={17} c={K.mist} mono />)}
    </Svg>
    <Title t={title[0]} sub={title[1]} />
  </AbsoluteFill>;
};
