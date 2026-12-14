// L75 push-back map (Review 6, P3B v03 notes): MALARIA ONLY, the WHOLE WORLD throughout, the push-back ORGANIC (spreading fronts that
// cross borders, never country by country), more time on it, and the map held before the cut to the children.
// Measured first: WHO estimated malaria deaths per country, 2024 (Our World in Data: data/raw/owid -> tools/data/export_malaria_map.py
// -> data/malaria2024.json), a 4-step ember heat on mid-grey land and a blue ocean (G7/G12: never black on black, nations visible).
// Then the SIMULATION (illustrative): AI-run rearing + release sites start in turn (the belt's edges first, the highest-burden core
// last); from each, a release front spreads outward at a speed that varies with the land (smooth noise) and slows where the burden
// is heaviest. The field is one Dijkstra pass over a 4 px grid (clearance time per cell); each frame shows cleared land (cool), the
// front (bright), a barrier of released males just ahead of it, and the share of today's deaths that lie in cleared land.
// One continuous map met twice: part 'a' (22.7 -> 31.0: "Aimed at the mosquitoes ... one region at a time") and part 'b' (39.0 ->
// 44.55: "Because most of those deaths are of small children, every region cleared shows up within a few years"), where the
// simulation has moved on and cleared land turns gold (more children reaching school age). Times are v03 seconds (p3b/time.ts).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import land50 from 'world-atlas/land-50m.json';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Head, Lab, MIST, PAPER, SimTag, Source, fade, hash, smooth, u01, useCanvas, useS} from './kit';
import burden from './data/malaria2024.json';

const DEATHS = (burden as {deaths: Record<string, number>}).deaths;
const TOTAL = Object.values(DEATHS).reduce((a, b) => a + b, 0);
const CLEARED = '#2FA3C2', FRONT = '#B9F2FF', GOLD = '#E8B04A';
// deaths a year -> heat class (4 steps, one ember hue, more = brighter; Nigeria and DR Congo are the only two in the top step)
// Geoff 14 Dec (#47): "red for death and blood": dried blood to fresh arterial red, darkest = fewest deaths, brightest = most
const STEPS: [number, string, string][] = [[1, '#4E1418', '1'], [1000, '#801B20', '1,000'], [10000, '#B5222A', '10,000'], [50000, '#F03C3C', '50,000+']];
// QA 12 Dec: map labels sit on the Outbreak label chip (Outbreak.tsx) so land and site squares never run through the text
const CHIP: React.CSSProperties = {background: 'rgba(10,18,28,0.85)', padding: '4px 8px', borderRadius: 6};
const heat = (d: number) => { let c = STEPS[0][1]; for (const [v, col] of STEPS) if (d >= v) c = col; return c; };

// AI-run rearing + release sites (illustrative) [lon, lat, start]: start in sim units, edges of the belt first, the core last
const HUBS: [number, number, number][] = [
  [-60, -4, 0.00], [-72, 5, 0.04], [-87, 14, 0.10], [-73, 19, 0.12], [79, 22, 0.02], [68, 29, 0.10], [88, 24, 0.08], [97, 19, 0.06],
  [104, 13, 0.10], [113, -1, 0.05], [122, 9, 0.12], [143, -6, 0.10], [126, -4, 0.14], [44, 15, 0.14], [27, -18, 0.06], [32, -26, 0.04],
  [39, 9, 0.12], [31, 14, 0.18], [47, -19, 0.16], [-14, 14, 0.16], [35, -4, 0.26], [37, -15, 0.28], [16, -12, 0.30], [-6, 13, 0.34],
  [-2, 7, 0.40], [-10, 8, 0.38], [30, 2, 0.36], [12, 4, 0.46], [18, 10, 0.48], [23, -3, 0.50], [8, 15, 0.56], [7, 9, 0.62],
];
const GW = 480, GH = 200;                                              // simulation grid (cells), each ~4 px on screen

type Geo = {type: string; properties: {name: string}; geometry: unknown};
const ALL = (feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never as {features: Geo[]}).features;
const LAND = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
// the whole world (Antarctica below 58 S left off), Equal Earth, kept above the subtitle band
const BOX = {type: 'Feature', geometry: {type: 'Polygon', coordinates: [[[-179.9, -58], [179.9, -58], [179.9, 84], [-179.9, 84], [-179.9, -58]]]}} as never;
const proj = geoEqualEarth().fitExtent([[40, 175], [1880, 905]], BOX);
const P = (ll: [number, number]) => proj(ll) as [number, number];

// smooth value noise in [0, 1]
const vnoise = (x: number, y: number, seed: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi * 7 + seed, yi), b = hash((xi + 1) * 7 + seed, yi), c = hash(xi * 7 + seed, yi + 1), d = hash((xi + 1) * 7 + seed, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x / 22, y / 22, 3) + 0.3 * vnoise(x / 9, y / 9, 11) + 0.15 * vnoise(x / 4, y / 4, 29);

// build once: country rasters, the clearance-time field, cell -> country
const build = () => {
  const path = geoPath(proj);
  const byName: Record<string, Geo> = Object.fromEntries(ALL.map((f) => [f.properties.name, f]));
  const burdened = Object.entries(DEATHS).filter(([n, d]) => d > 0 && byName[n]).sort((x, y) => y[1] - x[1])
    .map(([n, d], i) => ({n, d, i, p: new Path2D(path(byName[n] as never) ?? '')}));
  const borders = new Path2D(); ALL.forEach((f) => borders.addPath(new Path2D(path(f as never) ?? '')));
  const union = new Path2D(); burdened.forEach((c) => union.addPath(c.p));
  // the map's screen box -> grid
  const X0 = 40, Y0 = 175, X1 = 1880, Y1 = 905, cw = (X1 - X0) / GW, ch = (Y1 - Y0) / GH;
  // raster country index per cell (exact colours, no smoothing)
  const oc = document.createElement('canvas'); oc.width = GW; oc.height = GH; const o = oc.getContext('2d', {willReadFrequently: true})!;
  o.imageSmoothingEnabled = false; o.setTransform(1 / cw, 0, 0, 1 / ch, -X0 / cw, -Y0 / ch);
  burdened.forEach((c) => { o.fillStyle = `rgb(${(c.i + 1) & 255},${(c.i + 1) >> 8},77)`; o.fill(c.p); });
  const px = o.getImageData(0, 0, GW, GH).data, cid = new Int16Array(GW * GH).fill(-1);
  for (let k = 0; k < GW * GH; k++) if (px[k * 4 + 2] === 77 && px[k * 4 + 3] > 200) cid[k] = px[k * 4] + (px[k * 4 + 1] << 8) - 1;
  // per-cell travel cost: noise (organic, fingered fronts), slower where the country's burden per cell is heavy, costly off endemic land
  const cells = new Int32Array(burdened.length); for (let k = 0; k < GW * GH; k++) if (cid[k] >= 0) cells[cid[k]]++;
  const cost = new Float32Array(GW * GH);
  for (let k = 0; k < GW * GH; k++) {
    const x = k % GW, y = (k / GW) | 0, n = fbm(x, y);
    if (cid[k] < 0) { cost[k] = 3.2; continue; }
    const dens = burdened[cid[k]].d / Math.max(1, cells[cid[k]]);       // deaths per cell
    cost[k] = (0.45 + 1.25 * n * n) * (1 + Math.min(2.2, Math.sqrt(dens) / 9));
  }
  // Dijkstra from every hub (seeded at its start time, in path-cost units)
  const T = new Float32Array(GW * GH).fill(1e9), heap: [number, number][] = [];
  const push = (v: number, k: number) => { heap.push([v, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const START = 260;                                                    // path-cost units per sim unit of start delay
  HUBS.forEach(([lo, la, st]) => { const [x, y] = P([lo, la]); const gx = Math.round((x - X0) / cw), gy = Math.round((y - Y0) / ch), k = gy * GW + gx;
    if (st * START < T[k]) { T[k] = st * START; push(T[k], k); } });
  const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  while (heap.length) { const [v, k] = pop(); if (v > T[k]) continue; const x = k % GW, y = (k / GW) | 0;
    for (const [dx, dy, dl] of NB) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue; const q = ny * GW + nx, nv = v + dl * 0.5 * (cost[k] + cost[q]); if (nv < T[q]) { T[q] = nv; push(nv, q); } } }
  // normalise: sim unit u = share of endemic land cleared (rank), so the map's pace is even and readable
  const end = Array.from(cid.keys()).filter((k) => cid[k] >= 0).sort((a, b) => T[a] - T[b]), U = new Float32Array(GW * GH).fill(9);
  end.forEach((k, r) => { U[k] = r / (end.length - 1); });
  // specks for the barrier of released males: a fixed random sample of endemic cells
  const specks = Array.from({length: 900}, (_, i) => end[Math.floor(hash(i, 5) * end.length)]);
  const sphere = new Path2D(path({type: 'Sphere'} as never) ?? '');
  return {sphere, burdened, borders, union, cid, U, cells, specks, X0, Y0, cw, ch,
    hubU: HUBS.map(([lo, la]) => { const [x, y] = P([lo, la]); const k = Math.round((y - Y0) / ch) * GW + Math.round((x - X0) / cw); return U[k] < 9 ? U[k] : 0; }), img: document.createElement('canvas')};
};
let CACHE: ReturnType<typeof build> | null = null;

// sim progress (share of endemic land cleared) against v03 time: part 'a' starts it, part 'b' resumes further on and nears the core
const simU = (t: number, part: 'a' | 'b') => part === 'a'
  ? 0.30 * smooth(u01(t, 26.2, 31.6)) + 0.04 * u01(t, 26.2, 31.0)
  : 0.55 + 0.33 * (1 - Math.pow(1 - u01(t, 39.0, 44.6), 1.6));

export const Pushback: React.FC<{at: number; part: 'a' | 'b'}> = ({part}) => {
  const t = useS(), U = simU(t, part);
  const G = useMemo(() => (CACHE ??= build()), []);
  const fillIn = part === 'a' ? u01(t, 22.9, 24.4) : 1;                                // the burden fills in, heaviest first
  const hubs = part === 'a' ? fade(t, 24.9, 25.4) : 1;                                  // "run by AI from rearing to release"
  const kids = part === 'b' ? smooth(u01(t, 41.84, 42.6)) : 0;                          // "every region cleared": cleared land turns gold
  const simOn = part === 'a' ? fade(t, 26.0, 26.5) : 1;

  // share of today's deaths in cleared land (cell-weighted per country)
  const clearedCells = new Int32Array(G.burdened.length);
  for (let k = 0; k < G.U.length; k++) if (G.cid[k] >= 0 && G.U[k] <= U) clearedCells[G.cid[k]]++;
  const share = G.burdened.reduce((s, c, i) => s + c.d * clearedCells[i] / Math.max(1, G.cells[i]), 0) / TOTAL;

  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#0A1018'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);              // the Outbreak ground (audit §6): slate sea, light land
    const k = part === 'b' ? 1 + 0.03 * u01(t, 39.0, 44.6) : 1 + 0.02 * u01(t, 22.7, 31.0);        // a breath of push, whole world kept
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1920, 912); ctx.clip();                              // nothing below 58 S (subtitle band)
    ctx.setTransform(k, 0, 0, k, 960 * (1 - k), 560 * (1 - k)); const px = 1 / k;
    ctx.fillStyle = '#16283A'; ctx.fill(G.sphere); ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2 * px; ctx.stroke(G.sphere);
    ctx.fillStyle = '#C5CCD3'; ctx.fill(G.borders);                                                 // land: light grey, nations outlined
    // sparkle (#47): malaria as fever heat. Under the measured fills, each country's own heat class glows out into the land and sea
    // around it (blurred, screened), strongest where deaths are highest; the fills on top keep their exact legend colours
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${(16 * px).toFixed(1)}px)`;
    G.burdened.forEach((c) => { const o = smooth(u01(fillIn * G.burdened.length - c.i, 0, 3)); if (o <= 0) return;
      ctx.globalAlpha = o * (c.d >= 50000 ? 0.95 : c.d >= 10000 ? 0.75 : c.d >= 1000 ? 0.5 : 0.25); ctx.fillStyle = heat(c.d); ctx.fill(c.p); });
    ctx.restore(); ctx.globalAlpha = 1;
    G.burdened.forEach((c) => { const o = smooth(u01(fillIn * G.burdened.length - c.i, 0, 3)); if (o <= 0) return; ctx.globalAlpha = o; ctx.fillStyle = heat(c.d); ctx.fill(c.p); });
    ctx.globalAlpha = 1; ctx.strokeStyle = '#8D97A1'; ctx.lineWidth = 0.7 * px; ctx.stroke(G.borders);
    // the simulated field, drawn at grid resolution and smoothed up, clipped to the countries with malaria
    if (U > 0) {
      const img = G.img; img.width = GW; img.height = GH; const ic = img.getContext('2d')!, id = ic.createImageData(GW, GH), d = id.data;
      const gold = [0xE8, 0xB0, 0x4A], cool = [0x2F, 0xA3, 0xC2], fr = [0xE6, 0xFC, 0xFF], band = 0.03;
      for (let q = 0; q < G.U.length; q++) {
        if (G.cid[q] < 0) continue; const e = U - G.U[q];
        if (e >= 0) { const g = kids, a = Math.min(1, e / 0.006); const c0 = [cool[0] + (gold[0] - cool[0]) * g, cool[1] + (gold[1] - cool[1]) * g, cool[2] + (gold[2] - cool[2]) * g];
          const f = Math.max(0, 1 - e / 0.018);                          // the front: bright just behind the edge
          d[q * 4] = c0[0] + (fr[0] - c0[0]) * f; d[q * 4 + 1] = c0[1] + (fr[1] - c0[1]) * f; d[q * 4 + 2] = c0[2] + (fr[2] - c0[2]) * f; d[q * 4 + 3] = 255 * (0.35 + 0.6 * a); }
        else if (e > -band) { d[q * 4] = fr[0]; d[q * 4 + 1] = fr[1]; d[q * 4 + 2] = fr[2]; d[q * 4 + 3] = 120 * (1 + e / band); }   // barrier of releases ahead
      }
      // fix (#50, Geoff: "the glitchy border"): grid cells on a border between two malaria countries belong to neither (their raster
      // pixels are antialiased), so they stayed empty and the heat fill under them showed as a jagged brown line through cleared land.
      // Two passes fill each empty cell from its strongest neighbour; the country-union clip still bounds the field.
      for (let pass = 0; pass < 2; pass++) { const src = new Uint8ClampedArray(d);
        for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) { const q = yy * GW + xx; if (src[q * 4 + 3] > 0) continue; let best = -1, ba = 0;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x2 = xx + dx, y2 = yy + dy; if (x2 < 0 || y2 < 0 || x2 >= GW || y2 >= GH) continue;
            const n = y2 * GW + x2; if (src[n * 4 + 3] > ba) { ba = src[n * 4 + 3]; best = n; } }
          if (best >= 0) { d[q * 4] = src[best * 4]; d[q * 4 + 1] = src[best * 4 + 1]; d[q * 4 + 2] = src[best * 4 + 2]; d[q * 4 + 3] = ba; } } }
      ic.putImageData(id, 0, 0);
      ctx.save(); ctx.clip(G.union); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, G.X0, G.Y0, GW * G.cw, GH * G.ch); ctx.restore();
      // sparkle (#48/#50): the cleared land glows (cool as the mosquitoes are pushed back, a gold dawn once the children's gain shows)
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${(12 * px).toFixed(1)}px)`; ctx.globalAlpha = 0.45;
      ctx.drawImage(img, G.X0, G.Y0, GW * G.cw, GH * G.ch); ctx.restore();
      // released males: specks in the barrier just ahead of the fronts
      G.specks.forEach((q, i) => { const e = U - G.U[q]; if (e > 0 || e < -0.03) return; if (hash(i, Math.floor(t * 6)) < 0.35) return;
        const x = G.X0 + ((q % GW) + hash(i, 2)) * G.cw, y = G.Y0 + (((q / GW) | 0) + hash(i, 3)) * G.ch;
        ctx.fillStyle = FRONT; ctx.globalAlpha = 0.85; ctx.fillRect(x - 1.1 * px, y - 1.1 * px, 2.2 * px, 2.2 * px); });
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#5E6A76'; ctx.lineWidth = 0.6 * px; ctx.globalAlpha = 0.6; ctx.stroke(G.borders); ctx.globalAlpha = 1;   // nations stay readable
    }
    // AI-run rearing + release sites (illustrative): squares that switch on in turn and pulse while their front is active
    if (hubs > 0) HUBS.forEach(([lo, la], i) => {
      const [x, y] = P([lo, la]), st = G.hubU[i], on = part === 'a' && U < 0.005 ? 1 : smooth(u01(U, st - 0.02, st + 0.01)), done = U > st + 0.16;
      ctx.globalAlpha = hubs * (0.35 + 0.65 * on) * (done ? 0.5 : 1); ctx.fillStyle = INKS[1]; const a = 5 * px; ctx.fillRect(x - a, y - a, 2 * a, 2 * a);
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2 * px; ctx.strokeRect(x - a, y - a, 2 * a, 2 * a);
      const te = (t * 1.3 + hash(i, 9)) % 1; if (on > 0.5 && !done) { ctx.globalAlpha = hubs * (1 - te) * 0.9; ctx.strokeStyle = INKS[1]; ctx.lineWidth = 1.3 * px; ctx.beginPath(); ctx.arc(x, y, (7 + 22 * te) * px, 0, 6.2832); ctx.stroke(); }
    });
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.restore();
  }, [t]);

  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const heads: [number, number, string, string][] = part === 'a'
    ? [[22.7, 26.1, 'Where malaria kills today', 'estimated deaths per country, 2024 · measured (WHO)'],
       [26.15, 99, 'Pushed back, front by front', 'release fronts spread from AI-run sites; a barrier of released males just ahead']]
    : [[39.0, 41.8, 'Most of those deaths are small children', 'about 3 in 4 malaria deaths in Africa are children under five · WHO'],
       [41.84, 99, 'Every region cleared', 'within a few years, more children live to reach school age']];
  const k = part === 'b' ? 1 + 0.03 * u01(t, 39.0, 44.6) : 1 + 0.02 * u01(t, 22.7, 31.0), scr = (q: [number, number]) => [960 + (q[0] - 960) * k, 560 + (q[1] - 560) * k] as [number, number];
  const nig = scr(P([8.2, 9.4])), drc = scr(P([22, -3.5])), l1 = scr(P([-38, 16])), l2 = scr(P([-38, 4]));
  const nigeria = G.burdened.find((c) => c.n === 'Nigeria')!, congo = G.burdened.find((c) => c.n === 'Dem. Rep. Congo')!;
  const hubLab = scr(P([-86, -10])), labO = part === 'a' ? a(23.6) * (1 - a(26.0)) : 0;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,16,24,0.85) 0%, rgba(10,16,24,0) 17%)'}} />
    {heads.map(([a0, a1, h, s], i) => <Head key={i} t={h} sub={s} o={(i === 0 && part === 'a' ? 1 : a(a0, 0.35)) * (1 - a(a1 - 0.3, 0.3))} />)}
    {/* burden labels on the two heaviest countries, led out over the Atlantic */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: labO}}>
      <line x1={l1[0] + 8} y1={l1[1]} x2={nig[0]} y2={nig[1]} stroke={PAPER} strokeWidth={1.2} />
      <line x1={l2[0] + 8} y1={l2[1]} x2={drc[0]} y2={drc[1]} stroke={PAPER} strokeWidth={1.2} />
    </svg>
    <Lab x={l1[0]} y={l1[1] - 18} t={<span style={CHIP}>{`Nigeria ${Math.round(nigeria.d / 1000)},000`}</span>} size={22} mono o={labO} right />
    <Lab x={l2[0]} y={l2[1] - 18} t={<span style={CHIP}>{`DR Congo ${Math.round(congo.d / 1000)},000`}</span>} size={22} mono o={labO} right />
    {/* heat key (deaths a year), while the burden is the subject */}
    <div style={{position: 'absolute', left: 110, top: 760, fontFamily: F_MACHINE, fontSize: 19, color: MIST, opacity: part === 'a' ? a(23.2) * (1 - a(26.0)) : 0}}>
      malaria deaths a year, per country
      <div style={{display: 'flex', gap: 2, marginTop: 6}}>{STEPS.map(([, c, l]) => <div key={l} style={{width: 92}}><div style={{height: 12, background: c}} /><div style={{marginTop: 4, color: PAPER}}>{l}</div></div>)}</div>
    </div>
    {/* "run by AI from rearing to release" */}
    {/* QA 12 Dec: moved from over Indonesia (it ran across the islands and their sites) to the open Pacific off Peru, right-aligned */}
    <Lab x={hubLab[0]} y={hubLab[1] - 46} t="AI-run rearing + release sites" size={24} mono c={INKS[1]} o={part === 'a' ? a(25.0) * (1 - a(27.4)) : 0} right />
    <Lab x={hubLab[0]} y={hubLab[1] - 16} t="rear, sort, release" size={20} mono c={PAPER} o={part === 'a' ? a(25.5) * (1 - a(27.4)) : 0} right />
    {/* a key for the simulated layer */}
    <div style={{position: 'absolute', left: 110, top: 760, fontFamily: F_MACHINE, fontSize: 19, color: PAPER, opacity: simOn * (part === 'a' ? a(26.3) : 1)}}>
      {[[kids > 0.5 ? GOLD : CLEARED, kids > 0.5 ? 'cleared · more children reach school age' : 'mosquitoes pushed back'], [FRONT, 'release front']].map(([c, l]) =>
        <div key={l} style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 6}}><div style={{width: 26, height: 12, background: c}} />{l}</div>)}
    </div>
    {/* counter: today's deaths that lie in cleared land */}
    <div style={{position: 'absolute', right: 64, top: 762, textAlign: 'right', fontFamily: F_MACHINE, color: PAPER, opacity: simOn, textShadow: '0 1px 6px #000', ...CHIP, background: 'rgba(10,18,28,0.92)', padding: '6px 12px'}}>
      <div style={{fontSize: 20, color: MIST}}>today's malaria deaths in cleared land</div>
      <div style={{fontSize: 60, color: kids > 0.5 ? GOLD : FRONT, fontVariantNumeric: 'tabular-nums'}}>{Math.round(share * 100)}%</div>
    </div>
    <SimTag at={part === 'a' ? 26.0 : 39.0} />
    <Source t={part === 'a'
      ? 'Deaths: WHO Global Health Observatory via Our World in Data (2024 estimates) · push-back illustrative: sites, order and fronts'
      : 'Under-five share: WHO World Malaria Report · push-back simulated: sites, order and fronts illustrative'} top={part === 'b' ? 150 : 88} />
  </AbsoluteFill>;
};
