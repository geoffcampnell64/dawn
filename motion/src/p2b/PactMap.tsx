// P2-034-036 · L55 "None of it holds if it stays national. … starting with the climate." (span ≈163.8 -> 199.5). Batch 4 (11 Dec):
// the Pact globe re-framed. Not the Pacific: the north-polar view (the UN-emblem projection, azimuthal equidistant) puts all of the
// United States and all of China side by side across the Arctic, with Europe, India, Japan, Korea, Canada and Mexico around them.
// Ground = NASA Blue Marble reprojected offline (tools/edit/p2b_pact_map.py -> public/p2b/pact_azeq.jpg), hairline borders, the
// two countries outlined. One continuous shot, slow turn and push.
//  "stays national": each country's data-centre hubs glow alone. "access in exchange for verification": the Pact's core between
//  the two: access (chips, cool) one way, verification (inspection rings, white) the other. "Countries that accept chip
//  accounting and inspected data centres": the other hubs are ringed one by one; "China included" rings China. "guaranteed access
//  to computing power (chips) and capable models (model glyphs), and a share of the revenue (coins)": streams of those glyphs flow
//  from the US and China to everyone, each named once beside its stream. "In September 2026 … a channel for reporting AI
//  incidents": the flows dim; one warm line (people: governments) joins Washington and Beijing, a report crosses it.
//  "A fixed share of that computing goes to problems no country will pay to solve alone, starting with the climate": every hub
//  shows its output as a ring with one fixed slice in green; green compute peels off every hub into a shared climate panel over
//  the Arctic (climate models, carbon removal, power grids), each fed and visibly working. Illustrative (no percentage).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {Caption, Lab, MIST, STEEL, WHITE, cue, hash, smooth, u01, useT, D49, D55, ws} from './kit';

const AT = ws(146.113 + D49 + D55);   // 12 Dec pacing: old span times through ws()
const K = 9.2, KIMG = 12, RIMG = 118, OFF = 87;          // px per degree on screen at scale 1; the image's own scale; US at -11°, China at 191°
const CX = 960, CY = 478;
const COOL = '#3FA7C9', GLOW = '#A6CFDD', WARM = '#F06A2A', GREEN = '#19E3A1', COIN = '#E8C27A';
type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
// map space (before the shot's turn and push): origin at the pole
const mp = (lat: number, lon: number): V => { const r = (90 - lat) * K, a = rad(lon + OFF); return [r * Math.cos(a), -r * Math.sin(a)]; };

const C50 = feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as unknown as {features: {id: string; geometry: {type: string; coordinates: number[][][] | number[][][][]}}[]};
const ringsOf = (g: {type: string; coordinates: number[][][] | number[][][][]}) => (g.type === 'Polygon' ? [g.coordinates as number[][][]] : (g.coordinates as number[][][][]));
const pathOf = (ids: ((id: string) => boolean)) => {
  let d = '';
  for (const f of C50.features) { if (!f.geometry || !ids(f.id)) continue;
    for (const poly of ringsOf(f.geometry)) for (const ring of poly) { let pen = false;
      for (let i = 0; i < ring.length; i += 1) { const [lo, la] = ring[i]; if (la < -28) { pen = false; continue; } const [x, y] = mp(la, lo); d += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true; } } }
  return d;
};
const BORDERS = pathOf((id) => id !== '840' && id !== '156'), US_P = pathOf((id) => id === '840'), CN_P = pathOf((id) => id === '156');

// data-centre hubs (real regions, approximate): the US, China, and countries that accept verification (order = ringing order)
type Hub = {n: string; lat: number; lon: number};
const US_H: Hub[] = [{n: 'N. Virginia', lat: 39.0, lon: -77.5}, {n: 'Texas', lat: 32.4, lon: -99.7}, {n: 'Oregon', lat: 45.6, lon: -121.2}, {n: 'Iowa', lat: 41.3, lon: -95.9}];
const CN_H: Hub[] = [{n: 'Inner Mongolia', lat: 41.0, lon: 113.1}, {n: 'Guizhou', lat: 26.4, lon: 106.6}, {n: 'Ningxia', lat: 37.5, lon: 105.2}, {n: 'Shanghai', lat: 31.2, lon: 121.5}];
const OTHERS: (Hub & {lab: string; dx: number; dy: number})[] = [
  {n: 'EU', lab: 'European Union', lat: 50.1, lon: 8.7, dx: -18, dy: 12} /* QA 12 Dec: left of its hub (the UK's ring sat on it) */, {n: 'UK', lab: 'United Kingdom', lat: 51.5, lon: -0.1, dx: 18, dy: -4},
  {n: 'Canada', lab: 'Canada', lat: 45.5, lon: -73.6, dx: 16, dy: -30}, {n: 'Japan', lab: 'Japan', lat: 35.7, lon: 139.7, dx: 16, dy: -12},
  {n: 'Korea', lab: 'South Korea', lat: 37.6, lon: 127.0, dx: -16, dy: 14}, {n: 'India', lab: 'India', lat: 19.1, lon: 72.9, dx: 16, dy: -12},
  {n: 'Mexico', lab: 'Mexico', lat: 20.6, lon: -100.4, dx: -16, dy: 10},
];
const DC_US: Hub = {n: 'Washington', lat: 38.9, lon: -77.0}, DC_CN: Hub = {n: 'Beijing', lat: 39.9, lon: 116.4};
const US_C: V = mp(40, -98), CN_C: V = mp(35, 104);

// a curve between two map points, bowed toward the pole (the short way between these countries runs over the Arctic)
const bow = (a: V, b: V, k = 0.25): [V, V, V] => { const m: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1]; return [a, [m[0] - dy * k, m[1] + dx * k], b]; };
const qAt = ([a, c, b]: [V, V, V], u: number): V => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
const qPath = (q: [V, V, V], k = 1) => { let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`; for (let i = 1; i <= 40; i++) { const u = (i / 40) * k, [x, y] = qAt(q, u); d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };

// glyphs (map space, upright after the turn is undone by the caller's counter-rotation)
const Chip: React.FC<{x: number; y: number; o: number; s?: number}> = ({x, y, o, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
  <rect x={-6} y={-6} width={12} height={12} fill={COOL} /><rect x={-3} y={-3} width={6} height={6} fill="#0B1620" />
  {[-4, 0, 4].map((p) => <g key={p}><rect x={p - 0.8} y={-9} width={1.6} height={3} fill={COOL} /><rect x={p - 0.8} y={6} width={1.6} height={3} fill={COOL} /><rect x={-9} y={p - 0.8} width={3} height={1.6} fill={COOL} /><rect x={6} y={p - 0.8} width={3} height={1.6} fill={COOL} /></g>)}
</g>;
const Model: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => <g transform={`translate(${x} ${y})`} opacity={o} stroke={GLOW} strokeWidth={1.2} fill={GLOW}>
  <line x1={-6} y1={4} x2={0} y2={-6} /><line x1={0} y1={-6} x2={6} y2={4} /><line x1={-6} y1={4} x2={6} y2={4} />
  <rect x={-8.5} y={1.5} width={5} height={5} stroke="none" /><rect x={-2.5} y={-8.5} width={5} height={5} stroke="none" /><rect x={3.5} y={1.5} width={5} height={5} stroke="none" />
</g>;
const Coin: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => <g transform={`translate(${x} ${y})`} opacity={o}>
  <circle r={7.5} fill={COIN} /><circle r={4.6} fill="none" stroke="#7A5A1E" strokeWidth={1.3} />
</g>;
const Ring: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => <g transform={`translate(${x} ${y})`} opacity={o} fill="none" stroke={WHITE} strokeWidth={1.6}>
  <circle r={6.5} /><path d="M-3 0 L-0.8 2.5 L3.5 -2.5" />
</g>;

export const PactMap: React.FC = () => {
  const t = useT(AT);
  const c = useMemo(() => ({core: cue('L55', 'core'), acc: cue('L55', 'access'), ver: cue('L55', 'verification'), ctry: cue('L55', 'Countries'), chip: cue('L55', 'chip'), insp: cue('L55', 'inspected'),
    china: cue('L55', 'China'), guar: cue('L55', 'guaranteed'), comp: cue('L55', 'computing'), models: cue('L55', 'models'), rev: cue('L55', 'revenue'), lead: cue('L55', 'China', 2),
    sept: cue('L55', 'September'), agreed: cue('L55', 'agreed'), chan: cue('L55', 'channel'), rep: cue('L55', 'reporting'), inc: cue('L55', 'incidents'),
    fixed: cue('L55', 'fixed'), probs: cue('L55', 'problems'), alone: cue('L55', 'alone'), clim: cue('L55', 'climate')}), []);
  const END = ws(181.853 + D49 + D55);   // the shot's end (was AT + 35.74 on the old span)
  // the shot's slow turn and push (map space -> screen)
  const u = u01(t, AT, END), rot = -4 + 7 * u, sc = 1 + 0.05 * (u * u * (3 - 2 * u));
  const scr = (p: V): V => { const a = rad(rot), x = p[0] * Math.cos(a) + p[1] * Math.sin(a), y = -p[0] * Math.sin(a) + p[1] * Math.cos(a); return [CX + sc * x, CY + sc * y]; };
  const lab = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  // phases
  const national = 1 - lab(c.acc - 0.3, 0.6);
  const kA = smooth(u01(t, c.acc, c.acc + 0.9)), kV = smooth(u01(t, c.ver, c.ver + 0.9));
  const ringK = (i: number) => smooth(u01(t, c.ctry + 0.35 * i, c.ctry + 0.35 * i + 0.4));
  const flowC = lab(c.comp - 0.2, 0.5), flowM = lab(c.models - 0.2, 0.5), flowR = lab(c.rev - 0.2, 0.5);
  const back = lab(c.sept - 0.2, 0.6) * (1 - lab(c.fixed - 0.4, 0.6));                 // the Pact flows step back while the channel is told
  const kH = smooth(u01(t, c.agreed - 0.2, c.chan + 0.3)), hOn = lab(c.agreed - 0.2), hQuiet = 1 - 0.6 * lab(c.fixed, 0.8);
  const ping = u01(t, c.rep, c.inc + 0.7);
  const share = lab(c.fixed - 0.1, 0.6), siphon = lab(c.fixed + 0.3, 0.8), panel = lab(c.fixed + 0.1, 0.6);
  const flows = (1 - 0.75 * back) * (1 - 0.55 * siphon);
  const AQ = useMemo(() => bow(US_C, CN_C, 0.16), []), VQ = useMemo(() => bow(CN_C, US_C, 0.16), []);
  const HQ = useMemo(() => bow(mp(DC_US.lat, DC_US.lon), mp(DC_CN.lat, DC_CN.lon), 0.08), []);
  const others = useMemo(() => OTHERS.map((h) => mp(h.lat, h.lon)), []);
  const hubs = useMemo(() => [...US_H, ...CN_H].map((h) => mp(h.lat, h.lon)), []);
  // streams from the US and China to each accepting country (alternating sources)
  const STREAMS = useMemo(() => others.map((p, i) => bow(i % 2 ? CN_C : US_C, p, 0.12)), [others]);
  // the climate panel sits over the Arctic (screen space, centre of the frame); each hub's green slice flows into its intake
  const PNL = {x: 720, y: 290, w: 480, h: 290};
  const intake: V = [PNL.x + 10, PNL.y + PNL.h + 2];            // the panel takes the green stream in at its lower left
  const packets = (q: [V, V, V], n: number, speed: number, seed: number, draw: (x: number, y: number, o: number, k: number) => React.ReactNode, op: number) => op <= 0.01 ? null :
    Array.from({length: n}, (_, k) => { const ph = (t * speed + hash(k, seed)) % 1, [x, y] = qAt(q, ph); return draw(x, y, op * Math.min(1, Math.sin(ph * Math.PI) * 3), k); });
  // everything drawn in map space inside one transformed group; glyphs are counter-rotated so they stay upright
  const up = (x: number, y: number, node: React.ReactNode, key: string | number) => <g key={key} transform={`rotate(${-rot} ${x} ${y})`}>{node}</g>;
  const P = (lat: number, lon: number) => scr(mp(lat, lon));
  const [ux, uy] = scr(US_C), [cx, cy] = scr(CN_C), [ax, ay] = scr(qAt(AQ, 0.5)), [vx, vy] = scr(qAt(VQ, 0.5)), [hx, hy] = scr(qAt(HQ, 0.5));
  const imgW = 2 * RIMG * KIMG * (K / KIMG);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: CX, top: CY, width: 0, height: 0, transform: `scale(${sc}) rotate(${-rot}deg)`}}>
      <Img src={staticFile('p2b/pact_azeq.jpg')} style={{position: 'absolute', left: -imgW / 2, top: -imgW / 2, width: imgW, height: imgW, transform: `rotate(${-OFF}deg)`}} />
      <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={BORDERS} fill="none" stroke="#C5CCD3" strokeWidth={0.7 / sc} opacity={0.38} />
        <path d={US_P} fill="rgba(197,204,211,0.10)" stroke={WHITE} strokeWidth={1.6} opacity={0.9} />
        <path d={CN_P} fill="rgba(197,204,211,0.10)" stroke={WHITE} strokeWidth={1.6} opacity={0.9} />
        {/* the hubs: each country's data centres (a ring = its computing; the green slice = the fixed share) */}
        {[...hubs, ...others].map(([x, y], i) => { const isO = i >= hubs.length, on = isO ? 0.5 + 0.5 * ringK(i - hubs.length) : 1, pulse = 0.75 + 0.25 * Math.sin(t * 3 + i);
          return <g key={`h${i}`} opacity={on}>
            <rect x={x - 4.5} y={y - 4.5} width={9} height={9} fill={COOL} opacity={pulse} />
            {share > 0 && <><circle cx={x} cy={y} r={13} fill="none" stroke={COOL} strokeWidth={4} opacity={0.75 * share} />
              <path d={`M${x} ${y - 13} A13 13 0 0 1 ${x + 13 * Math.sin(rad(50))} ${y - 13 * Math.cos(rad(50))}`} fill="none" stroke={GREEN} strokeWidth={5} opacity={share} transform={`rotate(${-rot} ${x} ${y})`} /></>}
          </g>; })}
        {/* national: each hub only feeds itself (short local pulses) */}
        {national > 0.02 && hubs.map(([x, y], i) => <circle key={`n${i}`} cx={x} cy={y} r={8 + 14 * ((t * 0.8 + i * 0.13) % 1)} fill="none" stroke={COOL} strokeWidth={1.2} opacity={national * (1 - ((t * 0.8 + i * 0.13) % 1))} />)}
        <g opacity={flows}>
          {/* the core: access one way, verification the other */}
          <path d={qPath(AQ, kA)} fill="none" stroke={COOL} strokeWidth={2.6} />
          <path d={qPath(VQ, kV)} fill="none" stroke={WHITE} strokeWidth={1.6} />
          {packets(AQ, 9, 0.2, 3, (x, y, o, k) => up(x, y, <Chip x={x} y={y} o={o} />, `a${k}`), kA > 0.95 ? 1 : 0)}
          {packets(VQ, 7, 0.16, 5, (x, y, o, k) => up(x, y, <Ring x={x} y={y} o={o} />, `v${k}`), kV > 0.95 ? 1 : 0)}
          {/* to every country that accepts verification: chips, models, coins (each joins on its word) */}
          {STREAMS.map((q, i) => { const k = ringK(i); return <g key={`s${i}`}>
            <path d={qPath(q, smooth(u01(t, c.guar + 0.1 * i, c.guar + 0.1 * i + 0.6)))} fill="none" stroke={COOL} strokeWidth={1.1} opacity={0.55 * k} />
            {packets(q, 3, 0.24, 20 + i, (x, y, o, j) => up(x, y, <Chip x={x} y={y} o={o} s={0.8} />, `c${i}${j}`), flowC * k)}
            {packets(q, 2, 0.19, 40 + i, (x, y, o, j) => up(x, y, <Model x={x} y={y} o={o} />, `m${i}${j}`), flowM * k)}
            {packets(q, 2, 0.15, 60 + i, (x, y, o, j) => up(x, y, <Coin x={x} y={y} o={o} />, `r${i}${j}`), flowR * k)}
          </g>; })}
          {OTHERS.map((h, i) => { const [x, y] = others[i]; return up(x, y, <Ring x={x} y={y - 20} o={ringK(i)} />, `ok${i}`); })}
        </g>
        {/* the incident channel: governments, warm */}
        {kH > 0 && <path d={qPath(HQ, kH)} fill="none" stroke={WARM} strokeWidth={2.4} opacity={hOn * hQuiet} />}
        {ping > 0 && ping < 1 && (() => { const [x, y] = qAt(HQ, smooth(ping)); return <g><rect x={x - 6} y={y - 8} width={12} height={16} fill={WARM} /><circle cx={x} cy={y} r={16} fill="none" stroke={WARM} strokeWidth={1.2} opacity={0.6} /></g>; })()}
      </svg>
    </div>
    {/* the climate share: green compute peels off every hub into the panel (screen space: the panel stays level) */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {siphon > 0 && [...hubs, ...others].map((p, i) => { const [x, y] = scr(p), q: [V, V, V] = [[x, y], [(x + intake[0]) / 2, (y + intake[1]) / 2 + 60], intake];
        return <g key={`g${i}`}>
          <path d={qPath(q, siphon)} fill="none" stroke={GREEN} strokeWidth={1} opacity={0.45} />
          {packets(q, 2, 0.32, 90 + i, (x2, y2, o, k) => <rect key={`gp${i}${k}`} x={x2 - 3.5} y={y2 - 3.5} width={7} height={7} fill={GREEN} opacity={o} />, siphon > 0.9 ? 1 : 0)}
        </g>; })}
      <circle cx={cx} cy={cy} r={60 + 10 * lab(c.china)} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={lab(c.china) * (1 - 0.6 * siphon)} />
    </svg>
    {panel > 0 && <ClimatePanel x={PNL.x} y={PNL.y} w={PNL.w} h={PNL.h} o={panel} t={t} c0={c.fixed + 0.6} />}
    {/* labels (screen space) */}
    <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000, 0 0 2px #000'}}>
    <Lab x={ux + 40} y={uy - 150} t="United States" size={30} o={lab(AT + 0.3)} />
    <Lab x={cx - 40} y={cy - 150} t="China" size={30} c={t > c.china ? WHITE : '#E6E1D8'} o={lab(AT + 0.3)} right />
    {OTHERS.map((h, i) => { const [x, y] = P(h.lat, h.lon); return <Lab key={h.n} x={x + h.dx} y={y + h.dy - 12} t={h.lab} size={18} mono c={MIST} right={h.dx < 0} o={ringK(i) * (1 - 0.6 * siphon)} />; })}
    <Lab x={ax} y={ay - 50} t="access: computing power, models, a share of revenue" size={24} center o={lab(c.acc + 0.3) * (1 - back) * (1 - lab(c.ctry))} />
    <Lab x={vx} y={vy + 14} t="verification: chip accounting, inspected data centres" size={24} center o={lab(c.ver + 0.3) * (1 - back) * (1 - lab(c.ctry))} />
    {/* the three things that flow, each named once beside its glyph as it is said */}
    {[[c.comp, 'computing power', 'chip'], [c.models, 'capable models', 'model'], [c.rev, 'a share of the revenue', 'coin']].map(([at, s, g], i) => {
      const o = lab((at as number) - 0.1) * (1 - back) * (1 - siphon);
      return <div key={s as string} style={{position: 'absolute', left: 760, top: 300 + 46 * i, display: 'flex', alignItems: 'center', gap: 14, opacity: o, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: WHITE, textShadow: '0 0 8px #000, 0 0 3px #000'}}>
        <svg width={26} height={26} style={{overflow: 'visible'}}>{g === 'chip' ? <Chip x={13} y={13} o={1} s={1.3} /> : g === 'model' ? <Model x={13} y={13} o={1} /> : <Coin x={13} y={13} o={1} />}</svg>{s}</div>; })}
    <Lab x={hx} y={hy - 70} t="AI incident channel · agreed Sept 2026" size={30} c={WARM} center o={lab(c.agreed) * (1 - lab(c.fixed - 0.3, 0.5))} />
    <Lab x={hx} y={hy - 30} t="US–China AI dialogue: incidents reported, government to government" size={20} mono c={MIST} center o={lab(c.chan + 0.3) * (1 - lab(c.fixed - 0.3, 0.5))} />
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: lab(c.core)}}>The Pact's core · access in exchange for verification</div>
    </div>
    <Caption tr top={40} t={back > 0.5 ? 'US–China AI dialogue, September 2026: agreed AI incident channel. Map: NASA Blue Marble, north-polar view.' : "Illustrative (this film's proposal); data-centre regions approximate. Map: NASA Blue Marble, north-polar view."} since={back > 0.5 ? t - c.sept - 0.1 : t > c.fixed - 0.1 ? t - c.fixed + 0.1 : t - AT} />
  </AbsoluteFill>;
};

// the climate share: what the diverted computing does (three rows, each fed by the green stream and visibly working)
const ClimatePanel: React.FC<{x: number; y: number; w: number; h: number; o: number; t: number; c0: number}> = ({x, y, w, h, o, t, c0}) => {
  const row = (i: number) => smooth(u01(t, c0 + 0.5 * i, c0 + 0.5 * i + 0.5));
  const RH = 62, top = 76;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, background: 'rgba(8,16,22,0.86)', outline: `1px solid ${GREEN}`}}>
    <div style={{position: 'absolute', left: 20, top: 14, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: WHITE}}>climate work</div>
    <div style={{position: 'absolute', left: 20, top: 52, fontFamily: F_MACHINE, fontSize: 17, color: MIST}}>a fixed share of every data centre's output</div>
    <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
      {/* the intake: green compute rising from below into a header bar that splits three ways */}
      {[0, 1, 2].map((i) => { const yy = top + 14 + i * RH + RH / 2, k = row(i); return <g key={i} opacity={k}>
        <polyline points={`10,${h} 10,${yy} 16,${yy}`} fill="none" stroke={GREEN} strokeWidth={1} opacity={0.45} />
        {Array.from({length: 3}, (_, q) => { const ph = (t * 0.9 + q / 3 + i * 0.2) % 1, py = h + (yy - h) * ph; return <rect key={q} x={7} y={py - 3} width={6} height={6} fill={GREEN} opacity={Math.sin(ph * Math.PI)} />; })}
      </g>; })}
      {/* climate models: a small field of grid cells that keeps recomputing */}
      <g opacity={row(0)} transform={`translate(26 ${top + 14})`}>
        {Array.from({length: 24}, (_, q) => { const cx = q % 8, cy = Math.floor(q / 8), v = 0.5 + 0.5 * Math.sin(t * 1.4 + cx * 0.7 + cy * 1.3 + hash(q, Math.floor(t * 3)) * 0.8);
          return <rect key={q} x={cx * 13} y={8 + cy * 13} width={11} height={11} fill={v > 0.55 ? `rgba(240,106,42,${0.3 + 0.6 * v})` : `rgba(63,167,201,${0.3 + 0.6 * (1 - v)})`} />; })}
      </g>
      {/* carbon removal: a column of CO2 being drawn down */}
      <g opacity={row(1)} transform={`translate(26 ${top + 14 + RH})`}>
        {Array.from({length: 7}, (_, q) => { const ph = (t * 0.5 + q / 7) % 1; return <rect key={q} x={4 + (q % 4) * 22} y={6 + 40 * ph} width={14} height={8} fill={STEEL} opacity={0.9 * (1 - ph)} />; })}
        <rect x={0} y={48} width={104} height={4} fill={GREEN} />
      </g>
      {/* power grids: a small network with power moving along it */}
      <g opacity={row(2)} transform={`translate(26 ${top + 14 + 2 * RH})`}>
        {([[0, 30, 34, 8], [34, 8, 70, 26], [70, 26, 104, 6], [34, 8, 52, 46], [52, 46, 104, 40], [0, 30, 52, 46]] as number[][]).map(([a, b, cc, d], q) => {
          const ph = (t * 0.8 + q * 0.17) % 1; return <g key={q}><line x1={a} y1={b} x2={cc} y2={d} stroke={GLOW} strokeWidth={1.2} opacity={0.7} /><rect x={a + (cc - a) * ph - 3} y={b + (d - b) * ph - 3} width={6} height={6} fill={GREEN} /></g>; })}
      </g>
    </svg>
    {['climate models', 'carbon removal', 'power grids'].map((s, i) => <div key={s} style={{position: 'absolute', left: 150, top: top + 14 + i * RH + 14, opacity: row(i), fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 28, color: GREEN}}>{s}</div>)}
  </div>;
};
