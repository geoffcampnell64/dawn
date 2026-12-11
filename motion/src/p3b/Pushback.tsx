// L75 push-back map (Geoff, 11 Dec): MALARIA ONLY. Today's real burden first (WHO estimated deaths per country, 2024, via Our World
// in Data: data/raw/owid -> tools/data/export_malaria_map.py -> data/malaria2024.json), then a SIMULATED push-back of the
// malaria-carrying mosquitoes, region by region. The screwworm eradication is not shown; it is only the model for how the push-back
// is drawn: a release front advancing from the edges, a barrier zone of releases just ahead of it, one region after another, the
// highest-burden core last. Everything simulated is dashed and stamped SIMULATION; the order is illustrative, not a forecast.
// One continuous map, met twice: part 'a' (22.7 -> 31.0: "Aimed at the mosquitoes ... one region at a time") and part 'b' (39.0 ->
// 42.9: "Because most of those deaths are of small children, every region cleared ..."), where the simulation has moved on.
// Times are seconds from the start of L75 (vo/P3/words.json).
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoEqualEarth, geoPath, geoBounds} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import land50 from 'world-atlas/land-50m.json';
import {F_MACHINE, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Head, Lab, MIST, PAPER, Source, fade, hash, smooth, snap, u01, useCanvas} from './kit';
import burden from './data/malaria2024.json';

const DEATHS = (burden as {deaths: Record<string, number>}).deaths;
const COOL = '#3FA7C9', COOL_GLOW = '#8FE3FF', GOLD = '#E8A64A', CLEARED = '#16242c';
// deaths a year -> heat class (4 steps; Nigeria and DR Congo are the only two in the top step)
const STEPS: [number, string, string][] = [[1, '#5a3522', '1'], [1000, '#93421f', '1,000'], [10000, '#cf5426', '10,000'], [50000, '#f2903a', '50,000+']];
const heat = (d: number) => { let c = STEPS[0][1]; for (const [v, col] of STEPS) if (d >= v) c = col; return c; };

// regions of the simulation, cleared in this order (edges first, the highest-burden core last); `hub` = an illustrative
// AI-run rearing + release site [lon, lat]; `a`/`b` = sim seconds when the front starts / finishes crossing the region
type Region = {name: string; members: string[]; hub: [number, number]; a: number; b: number; label?: [number, number]};
const REGIONS: Region[] = [
  {name: 'the Americas', members: ['Haiti', 'Venezuela', 'Brazil', 'Peru', 'Guyana', 'Colombia', 'Bolivia', 'Mexico', 'Ecuador', 'Suriname', 'Panama', 'Honduras', 'Guatemala', 'Nicaragua', 'Dominican Rep.'], hub: [-60, -3], a: 27.5, b: 28.6},
  {name: 'South Asia', members: ['India', 'Pakistan', 'Afghanistan', 'Bangladesh', 'Nepal', 'Yemen', 'Saudi Arabia', 'Iran'], hub: [78, 21], a: 27.7, b: 28.8},
  {name: 'South-East Asia', members: ['Indonesia', 'Myanmar', 'Philippines', 'Thailand', 'Solomon Is.', 'Papua New Guinea', 'Timor-Leste', 'Cambodia', 'Laos', 'Vietnam', 'Malaysia', 'Vanuatu'], hub: [110, -7], a: 27.9, b: 29.0},
  {name: 'Southern Africa', members: ['South Africa', 'Namibia', 'Botswana', 'Zimbabwe', 'Zambia', 'eSwatini'], hub: [28.3, -15.4], a: 28.3, b: 29.6, label: [22, -24]},
  {name: 'the Horn of Africa', members: ['Djibouti', 'Somalia', 'Eritrea', 'Ethiopia', 'Sudan'], hub: [38.7, 9.0], a: 29.6, b: 31.5, label: [44, 13]},
  {name: 'Madagascar and the islands', members: ['Madagascar', 'Comoros', 'Cabo Verde', 'São Tomé and Principe'], hub: [47.5, -18.9], a: 31.7, b: 33.0, label: [47, -24]},
  {name: 'the western Sahel', members: ['Senegal', 'Gambia', 'Guinea-Bissau', 'Mauritania', 'Mali'], hub: [-17, 14.7], a: 32.3, b: 34.0, label: [-12, 20]},
  {name: 'East Africa', members: ['Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'Burundi', 'S. Sudan', 'Mozambique', 'Malawi'], hub: [36.8, -1.3], a: 33.1, b: 35.0, label: [38, -8]},
  {name: 'the West African coast', members: ['Guinea', 'Sierra Leone', 'Liberia', "Côte d'Ivoire", 'Ghana', 'Togo', 'Benin', 'Burkina Faso'], hub: [-4, 5.3], a: 34.4, b: 37.2},
  {name: 'Central Africa', members: ['Angola', 'Dem. Rep. Congo', 'Congo', 'Gabon', 'Eq. Guinea', 'Cameroon', 'Central African Rep.', 'Chad'], hub: [15.3, -4.3], a: 37.0, b: 39.5},
  {name: 'Nigeria and Niger', members: ['Nigeria', 'Niger'], hub: [7.5, 9.0], a: 39.3, b: 42.0},
];
const CORE: [number, number] = [8, 10];                               // the fronts all move toward the highest-burden core

type Geo = {type: string; properties: {name: string}; geometry: unknown};
const ALL = (feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never as {features: Geo[]}).features;
const LAND = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
// frame: the malaria belt, lon -95..155, lat -36..40
const BOX = {type: 'Feature', geometry: {type: 'Polygon', coordinates: [[[-95, -36], [155, -36], [155, 40], [-95, 40], [-95, -36]]]}} as never;
const proj = geoEqualEarth().fitExtent([[40, 190], [1880, 1000]], BOX);
const P = (ll: [number, number]) => proj(ll) as [number, number];

// sim time: part 'a' runs with the voice; part 'b' resumes later in the simulation (time passed while the gene drive was explained)
const simTime = (t: number, part: 'a' | 'b') => (part === 'a' ? t : 32.0 + (t - 39.0));

export const Pushback: React.FC<{at: number; part: 'a' | 'b'}> = ({at, part}) => {
  const t = at + useCurrentFrame() / FPS, sim = simTime(t, part);
  const G = useMemo(() => {
    const path = geoPath(proj);
    const land = new Path2D(path(LAND) ?? '');
    const byName: Record<string, Geo> = Object.fromEntries(ALL.map((f) => [f.properties.name, f]));
    const burdened = Object.entries(DEATHS).filter(([n, d]) => d > 0 && byName[n]).sort((x, y) => y[1] - x[1])
      .map(([n, d], i) => ({n, d, i, p: new Path2D(path(byName[n] as never) ?? '')}));
    const core = P(CORE);
    const regions = REGIONS.map((r) => {
      const fs = r.members.filter((m) => (DEATHS[m] ?? 0) > 0).map((m) => byName[m]).filter(Boolean);   // only countries with deaths in 2024
      const p = new Path2D(); fs.forEach((f) => p.addPath(new Path2D(path(f as never) ?? '')));
      // screen bounds of the region (only the parts in frame), for the sweep
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      fs.forEach((f) => { const [[w, s], [e, n]] = geoBounds(f as never); for (const ll of [[w, s], [e, s], [w, n], [e, n], [(w + e) / 2, (s + n) / 2]] as [number, number][]) { const q = P(ll); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } });
      const c: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2];
      let dx = core[0] - c[0], dy = core[1] - c[1]; const L = Math.hypot(dx, dy);
      if (L < 30) { dx = 1; dy = 0.3; } const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;   // the core itself is swept west -> east
      const pr = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => x * dx + y * dy);
      const deaths = r.members.reduce((s, m) => s + (DEATHS[m] ?? 0), 0);
      return {...r, p, dx, dy, lo: Math.min(...pr), hi: Math.max(...pr), hubXY: P(r.hub), box: [x0, y0, x1, y1], deaths, labXY: P(r.label ?? r.hub)};
    });
    // Africa framing for the camera (the push-in lands on the continent, where ~95% of the deaths are)
    const afN = P([20, 37.5]), afS = P([20, -35.5]), afC = P([18, 1]);
    return {land, burdened, regions, afC, afH: afS[1] - afN[1]};
  }, []);

  // camera: wide on the belt, then (from "pushes") a slow move onto Africa; part 'b' holds Africa with a slow push
  const K = 790 / G.afH;
  const u = part === 'a' ? smooth(u01(t, 27.3, 30.6)) : 1;
  const k = (1 + (K - 1) * u) * (part === 'b' ? 1 + 0.05 * u01(t, 39.0, 43.0) : 1);
  const sx = G.afC[0] + (980 - G.afC[0]) * u, sy = G.afC[1] + (600 - G.afC[1]) * u;
  const tx = sx - k * G.afC[0], ty = sy - k * G.afC[1];
  const scr = (q: [number, number]) => [tx + k * q[0], ty + k * q[1]] as [number, number];

  const build = part === 'a' ? u01(t, 22.9, 24.3) : 1;                                   // the burden fills in, heaviest first
  const hubs = part === 'a' ? fade(t, 24.9, 25.4) : 1;                                     // "run by AI from rearing to release"
  const kids = part === 'b' ? smooth(u01(t, 41.84, 42.5)) : 0;                            // "every region cleared": cleared land warms
  const ep = Math.floor(t * 3), te = t * 3 - ep;

  const canvas = useCanvas((ctx) => {
    ctx.setTransform(k, 0, 0, k, tx, ty);
    const px = 1 / k;
    ctx.fillStyle = '#14110e'; ctx.fill(G.land); ctx.strokeStyle = '#3a322b'; ctx.lineWidth = 0.8 * px; ctx.stroke(G.land);
    // today's burden (measured), heaviest countries first
    G.burdened.forEach((c) => {
      const o = smooth(u01(build * G.burdened.length - c.i, 0, 3));
      if (o <= 0) return;
      ctx.globalAlpha = o; ctx.fillStyle = heat(c.d); ctx.fill(c.p);
      ctx.strokeStyle = '#0b0807'; ctx.lineWidth = 0.7 * px; ctx.stroke(c.p);
    });
    ctx.globalAlpha = 1;
    // the simulated push-back: behind the front = cleared; just ahead of it = the release barrier (hatched); front line dashed
    G.regions.forEach((r, ri) => {
      const p = smooth(u01(sim, r.a, r.b));
      if (p <= 0) return;
      const span = r.hi - r.lo, s = r.lo + span * p * 1.08 - span * 0.04, band = Math.max(14, span * 0.16);
      const half = (a: number, b: number) => {                    // the strip between a and b along the sweep direction
        const nx = -r.dy, ny = r.dx, L = 5000, q = new Path2D();
        q.moveTo(r.dx * a + nx * L, r.dy * a + ny * L); q.lineTo(r.dx * b + nx * L, r.dy * b + ny * L);
        q.lineTo(r.dx * b - nx * L, r.dy * b - ny * L); q.lineTo(r.dx * a - nx * L, r.dy * a - ny * L); q.closePath(); return q;
      };
      ctx.save(); ctx.clip(r.p);
      ctx.save(); ctx.clip(half(r.lo - 9999, s));
      ctx.fillStyle = CLEARED; ctx.fillRect(r.box[0] - 50, r.box[1] - 50, r.box[2] - r.box[0] + 100, r.box[3] - r.box[1] + 100);
      if (kids > 0) { ctx.globalAlpha = kids * 0.75; ctx.fillStyle = GOLD; ctx.fillRect(r.box[0] - 50, r.box[1] - 50, r.box[2] - r.box[0] + 100, r.box[3] - r.box[1] + 100); ctx.globalAlpha = 1; }
      ctx.restore();
      if (p < 1) {
        // barrier zone: dense releases just ahead of the front
        ctx.save(); ctx.clip(half(s, s + band));
        ctx.fillStyle = 'rgba(63,167,201,0.22)'; ctx.fillRect(r.box[0] - 50, r.box[1] - 50, r.box[2] - r.box[0] + 100, r.box[3] - r.box[1] + 100);
        ctx.strokeStyle = COOL; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2 * px; ctx.beginPath();
        for (let x = r.box[0] - 400; x < r.box[2] + 400; x += 9 * px * 1.6) { ctx.moveTo(x, r.box[3] + 60); ctx.lineTo(x + (r.box[3] - r.box[1] + 120), r.box[1] - 60); }
        ctx.stroke(); ctx.globalAlpha = 1;
        // released males: specks drifting in the barrier
        for (let q = 0; q < 70; q++) {
          const w = hash(q, ri + 11), v = hash(q, ri + 29), along = s + band * ((w + t * 0.35 + v) % 1);
          const nx = -r.dy, ny = r.dx, off = (v - 0.5) * 1400;
          const x = r.dx * along + nx * off, y = r.dy * along + ny * off;
          ctx.fillStyle = COOL_GLOW; ctx.globalAlpha = 0.8; ctx.fillRect(x - 1.2 * px, y - 1.2 * px, 2.4 * px, 2.4 * px);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        // the front itself: dashed (simulation)
        ctx.strokeStyle = COOL_GLOW; ctx.lineWidth = 2.2 * px; ctx.setLineDash([7 * px, 6 * px]);
        const nx = -r.dy, ny = r.dx; ctx.beginPath(); ctx.moveTo(r.dx * s + nx * 3000, r.dy * s + ny * 3000); ctx.lineTo(r.dx * s - nx * 3000, r.dy * s - ny * 3000); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.restore();
      // region outline while it is being worked, and a short flash when it clears
      if (p > 0 && p < 1) { ctx.strokeStyle = COOL; ctx.globalAlpha = 0.65; ctx.lineWidth = 1.1 * px; ctx.setLineDash([4 * px, 4 * px]); ctx.stroke(r.p); ctx.setLineDash([]); ctx.globalAlpha = 1; }
      const flash = 1 - u01(sim, r.b, r.b + 0.8);
      if (p >= 1 && flash > 0) { ctx.strokeStyle = COOL_GLOW; ctx.globalAlpha = flash; ctx.lineWidth = 2.4 * px; ctx.stroke(r.p); ctx.globalAlpha = 1; }
    });
    // AI-run rearing + release sites (illustrative): a square per region, pulsing a release ring
    if (hubs > 0) G.regions.forEach((r, ri) => {
      const [x, y] = r.hubXY, done = sim >= r.b;
      ctx.globalAlpha = hubs * (done ? 0.35 : 1); ctx.fillStyle = INKS[1]; const a = 7 * px; ctx.fillRect(x - a, y - a, 2 * a, 2 * a);
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5 * px; ctx.strokeRect(x - a, y - a, 2 * a, 2 * a);
      if (!done && hash(ri, ep) < 0.6) { ctx.globalAlpha = hubs * (1 - te); ctx.strokeStyle = INKS[1]; ctx.lineWidth = 1.4 * px; ctx.beginPath(); ctx.arc(x, y, (10 + 34 * snap(te)) * px, 0, 6.2832); ctx.stroke(); }
    });
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [t]);

  const cleared = G.regions.filter((r) => sim >= r.b).length;
  const simOn = part === 'a' ? fade(t, 27.4, 27.9) : 1;
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  // header per phrase
  const heads: [number, number, string, string][] = part === 'a'
    ? [[22.7, 27.4, 'Where malaria kills today', 'estimated deaths per country, 2024 · measured (WHO)'],
       [27.45, 99, 'Pushed back, one region at a time', 'SIMULATION · release front from the edges, a barrier of releases ahead of it']]
    : [[39.0, 41.8, 'Most of those deaths are small children', 'about 3 in 4 malaria deaths in Africa are children under five · WHO'],
       [41.84, 99, 'Every region cleared', 'more children live to reach school age · SIMULATION']];
  const nig = scr(P([8.2, 9.4])), drc = scr(P([22, -3.5])), sea1 = scr(P([-4, -1])), sea2 = scr(P([-4, -9])), hubLab = scr(G.regions[7].hubXY);
  const nigeria = G.burdened.find((c) => c.n === 'Nigeria')!, congo = G.burdened.find((c) => c.n === 'Dem. Rep. Congo')!;
  const justCleared = G.regions.filter((r) => r.label && sim >= r.b && sim < r.b + 2.2);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 22%)'}} />
    {heads.map(([a0, a1, h, s], i) => <Head key={i} t={h} sub={s} o={(i === 0 && part === 'a' ? 1 : a(a0, 0.35)) * (1 - a(a1 - 0.3, 0.3))} />)}
    {/* burden labels: direct, on the two heaviest countries */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: (1 - kids)}}>
      <line x1={sea1[0] + 6} y1={sea1[1]} x2={nig[0]} y2={nig[1]} stroke={PAPER} strokeWidth={1.2} opacity={a(23.6)} />
      <line x1={sea2[0] + 6} y1={sea2[1]} x2={drc[0]} y2={drc[1]} stroke={PAPER} strokeWidth={1.2} opacity={a(23.8)} />
    </svg>
    <Lab x={sea1[0]} y={sea1[1] - 14} t={`Nigeria ${Math.round(nigeria.d / 1000)},000`} size={22} mono o={a(23.6) * (1 - kids)} right />
    <Lab x={sea2[0]} y={sea2[1] - 14} t={`DR Congo ${Math.round(congo.d / 1000)},000`} size={22} mono o={a(23.8) * (1 - kids)} right />
    {/* the heat key (deaths a year), only while the burden is the subject */}
    <div style={{position: 'absolute', left: 110, top: 200, fontFamily: F_MACHINE, fontSize: 19, color: MIST, opacity: part === 'a' ? a(23.2) * (1 - a(27.2)) : 0}}>
      deaths a year
      <div style={{display: 'flex', gap: 2, marginTop: 6}}>{STEPS.map(([, c, l]) => <div key={l} style={{width: 92}}><div style={{height: 12, background: c}} /><div style={{marginTop: 4, color: PAPER}}>{l}</div></div>)}</div>
    </div>
    {/* "run by AI from rearing to release" */}
    <Lab x={hubLab[0] + 24} y={hubLab[1] - 44} t="AI-run rearing + release" size={24} mono c={INKS[1]} o={part === 'a' ? a(25.0) * (1 - a(27.3)) : 0} />
    <Lab x={hubLab[0] + 24} y={hubLab[1] - 14} t="rear → sort → release" size={20} mono c={PAPER} o={part === 'a' ? a(25.6) * (1 - a(27.3)) : 0} />
    {/* "one region at a time": each African region is named as it clears */}
    {justCleared.map((r) => { const q = scr(r.labXY), o = smooth(u01(sim, r.b, r.b + 0.3)) * (1 - smooth(u01(sim, r.b + 1.8, r.b + 2.2)));
      return <Lab key={r.name} x={q[0]} y={q[1]} t={<>{r.name}<br /><span style={{fontSize: 18, color: COOL_GLOW}}>cleared (simulated)</span></>} size={26} c={PAPER} o={o} center />; })}
    {/* counter */}
    <div style={{position: 'absolute', right: 110, top: 70, textAlign: 'right', fontFamily: F_MACHINE, color: PAPER, opacity: simOn}}>
      <div style={{fontSize: 20, color: MIST}}>regions cleared · simulated</div>
      <div style={{fontSize: 64, color: COOL_GLOW, fontVariantNumeric: 'tabular-nums'}}>{cleared} <span style={{fontSize: 34, color: MIST}}>/ {G.regions.length}</span></div>
    </div>
    {/* honesty stamp */}
    <div style={{position: 'absolute', right: 110, bottom: 96, padding: '8px 14px', border: `2px dashed ${COOL_GLOW}`, fontFamily: F_MACHINE, fontSize: 22, color: COOL_GLOW, opacity: simOn, background: 'rgba(0,0,0,0.55)'}}>
      SIMULATION · illustrative order, not a forecast</div>
    <Source t={part === 'a'
      ? 'Deaths: WHO Global Health Observatory via Our World in Data (2024 est.) · push-back simulated, illustrative'
      : 'Under-five share: WHO World Malaria Report · push-back simulated: order and front illustrative'} />
  </AbsoluteFill>;
};
