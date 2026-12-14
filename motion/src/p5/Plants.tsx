// ======================= P5-017 · the world's steel and cement plants, turning clean (viz audit O1; Geoff 11 Dec) =======================
// "What held these processes back … By 2040 more than a third of the world's heavy industry runs on new, cleaner processes."
// Replaces the Industry line and folds in the Steel bar (P5-014). A real map on the film's shared map ground (P3B Outbreak: slate sea,
// light land, hairline borders): every operating steel plant (square) and cement kiln plant (circle) at its real location, sized by
// capacity, ember = fossil-fired. Steel's share of the world's CO2 lands first, then cement's. From today (measured: near zero) the
// simulation's share runs to the start of 2040 and plants turn cool until the cool capacity equals that share (which plants turn is
// illustrative; the share is the simulation's, wargame v5 Pact run 4316, with the s10-s90 range of the runs that went well).
// Data: tools/data/p5_plants.py -> ../data/p5_plants.json (Spatial Finance Initiative GeoAsset; see that script for the licences).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import countries from 'world-atlas/countries-110m.json';
import plants from '../data/p5_plants.json';
import wg4 from '../data/wg4.json';
import {SimTag} from '../lib/SimTag';
import {F_MACHINE, F_NARRATOR, MIST, TODAY, W, WHITE, cue, fade, hash, lerp, smooth, u01, useCanvas, useT} from './kit';

const LAND = feature(countries as any, (countries as any).objects.countries) as any;
const BORD = mesh(countries as any, (countries as any).objects.countries, (a: any, b: any) => a !== b) as any;
const SEA = '#16283A', LANDC = '#C5CCD3', BORDER = '#8D97A1';                  // the shared map ground (p3b/Outbreak)
const WARM = '#D9481A', WARM_E = '#5A1A0C', COLD = '#1784C4', COLD_E = '#0A3550';

type Pl = {x: number; y: number; r: number; cap: number; steel: boolean; cum: number};
const P = plants as unknown as {steel: [number, number, number, number][]; cement: [number, number, number][]; n_steel: number; n_cement: number; n_steel_estimated: number};

// the simulation's share (%, quarterly from 2027, end of quarter) joined to today's measured near-zero share at the today marker
const MED = wg4.ind_share.medoid as number[], S10 = wg4.ind_share.s10 as number[], S90 = wg4.ind_share.s90 as number[];
const M0 = 0.0;                                                                   // today, measured: near zero (IEA tracking)
const share = (S: number[], yr: number) => {
  if (yr <= TODAY) return M0;
  const k0 = 2027.25;                                                             // first quarter's value sits at its end
  if (yr <= k0) return lerp(M0, S[0], (yr - TODAY) / (k0 - TODAY));
  const i = (yr - k0) * 4, k = Math.min(S.length - 2, Math.floor(i));
  return lerp(S[k], S[k + 1], Math.min(1, i - k));
};

// map frame: Equal Earth, cropped to 56 S - 76 N (no plants beyond), left of the meter
const X0 = 60, X1 = 1450, Y0 = 250, Y1 = 880;

// one reusable offscreen canvas for the furnace glows (blurred once per frame, not per plant)
let GLOW: HTMLCanvasElement | null = null;
const glowCanvas = (w: number, h: number) => { if (!GLOW || GLOW.width !== w || GLOW.height !== h) { GLOW = document.createElement('canvas'); GLOW.width = w; GLOW.height = h; } return GLOW; };
export const Plants: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({sup: cue('L111', 'superintelligence'), y40: cue('L111', 'forty', 1), third: cue('L111', 'third')}), []);
  const tSteel = at + 0.3, tCem = at + 1.6, tRun = C.sup - 0.3;
  const {proj, crop, pts} = useMemo(() => {
    const edge: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 5) edge.push([lon, -56], [lon, 76]);
    for (let lat = -56; lat <= 76; lat += 4) edge.push([-180, lat], [180, lat]);
    const pr = geoEqualEarth().fitExtent([[X0, Y0], [X1, Y1]], {type: 'MultiPoint', coordinates: edge} as any);
    const top = pr([0, 76])![1], bot = pr([0, -56])![1];
    const list: Pl[] = [];
    P.steel.forEach(([lon, lat, cap]) => { const [x, y] = pr([lon, lat])!; list.push({x, y, cap, r: 1.6 + 2.1 * Math.sqrt(cap), steel: true, cum: 0}); });
    P.cement.forEach(([lon, lat, cap]) => { const [x, y] = pr([lon, lat])!; list.push({x, y, cap, r: 1.2 + 1.9 * Math.sqrt(cap), steel: false, cum: 0}); });
    // illustrative order in which plants move to new processes; cum = capacity share before this plant (0-100)
    const order = list.map((p, i) => ({p, h: hash(i, 77)})).sort((a, b) => a.h - b.h);
    const tot = list.reduce((m, p) => m + p.cap, 0); let acc = 0;
    order.forEach(({p}) => { p.cum = (100 * acc) / tot; acc += p.cap; });
    // draw big first so small plants stay visible on top
    list.sort((a, b) => b.r - a.r);
    return {proj: pr, crop: [top, bot] as [number, number], pts: list};
  }, []);
  const yr = s < tRun ? TODAY : lerp(TODAY, 2040, smooth(u01(s, tRun, C.y40 + 0.1)));
  const v = share(MED, yr), lo = share(S10, yr), hi = share(S90, yr);
  const ground = fade(s, at, at + 0.6);
  const canvas = useCanvas((ctx) => {
    const path = geoPath(proj, ctx);
    ctx.globalAlpha = ground;
    ctx.save(); ctx.beginPath(); ctx.rect(X0 - 40, crop[0], X1 - X0 + 80, crop[1] - crop[0]); ctx.clip();
    ctx.fillStyle = SEA; ctx.beginPath(); path({type: 'Sphere'} as any); ctx.fill();
    ctx.fillStyle = LANDC; ctx.beginPath(); path(LAND); ctx.fill();
    ctx.strokeStyle = BORDER; ctx.lineWidth = 0.7; ctx.beginPath(); path(BORD); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); path({type: 'Sphere'} as any); ctx.stroke();
    ctx.restore();
    // sparkle (#91): each plant is a furnace seen from orbit at night: a soft glow under its mark, sized by capacity, ember while it
    // burns fossil fuel, cool once it runs on a new process (blurred, screened; the exact marks are drawn on top)
    { const off = glowCanvas(ctx.canvas.width, ctx.canvas.height), ox = off.getContext('2d')!; ox.setTransform(ctx.getTransform()); ox.clearRect(-4000, -4000, 12000, 12000);
      pts.forEach((p, i) => { const t0 = (p.steel ? tSteel : tCem) + hash(i, 5) * 0.9, a = Math.max(0, Math.min(1, (s - t0) / 0.25)); if (a <= 0) return;
        const c = Math.max(0, Math.min(1, (v - p.cum) / 0.6)), fl = 0.85 + 0.15 * Math.sin(s * 2.3 + i);
        ox.globalAlpha = a * 0.5 * fl; ox.fillStyle = c > 0.5 ? COLD : WARM; ox.beginPath(); ox.arc(p.x, p.y, p.r * 2.4 + 2, 0, 7); ox.fill(); });
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.drawImage(off, 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
    // two passes: fossil-fired first, plants on new processes on top so the turn reads in the dense clusters
    for (const pass of [0, 1]) pts.forEach((p, i) => {
      if ((v - p.cum > 0.3 ? 1 : 0) !== pass) return;
      const t0 = (p.steel ? tSteel : tCem) + hash(i, 5) * 0.9, a = Math.max(0, Math.min(1, (s - t0) / 0.25));
      if (a <= 0) return;
      const c = Math.max(0, Math.min(1, (v - p.cum) / 0.6));                     // 0 = fossil-fired, 1 = new process
      ctx.globalAlpha = a * 0.86;
      ctx.fillStyle = c > 0.5 ? COLD : WARM; ctx.strokeStyle = c > 0.5 ? COLD_E : WARM_E; ctx.lineWidth = 0.8;
      const r = p.r * (1 + 0.35 * Math.sin(Math.PI * c));                        // a small swell as a plant turns
      ctx.beginPath();
      if (p.steel) ctx.rect(p.x - r * 0.89, p.y - r * 0.89, r * 1.78, r * 1.78); else ctx.arc(p.x, p.y, r, 0, 7);
      ctx.fill(); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }, [s]);

  // the meter: share of the world's heavy industry on new processes, 0-100 %, linear
  const MX = 1500, MW = 46, MT = 330, MB = 830, my = (q: number) => MB - (q / 100) * (MB - MT);
  const run = fade(s, tRun, tRun + 0.4), pay = fade(s, C.third - 0.1, C.third + 0.4);
  const yLab = s < tRun ? 'Dec 2026 · today' : String(Math.floor(yr + 1e-6));
  const box = {background: 'rgba(10,18,28,0.85)', padding: '6px 12px', borderRadius: 6} as const;
  return <AbsoluteFill style={{background: '#0A1018'}}>
    {canvas}
    {/* title, then the data source line at the top (G9: nothing in the subtitle band) */}
    <div style={{position: 'absolute', left: 110, top: 56, opacity: fade(s, at + 0.1, at + 0.6)}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 48, color: WHITE}}>The world's steel and cement plants</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginTop: 8}}>each a real plant, sized by capacity · <span style={{color: '#F08A5D'}}>■ steel</span> · <span style={{color: '#F08A5D'}}>● cement kilns</span> · ember: fossil-fired · <span style={{color: '#5CB8E6'}}>cool: new, cleaner processes</span></div>
      <div style={{fontFamily: F_MACHINE, fontSize: 16, lineHeight: 1.35, color: '#8F8A82', marginTop: 8, maxWidth: 1300}}>
        Plants: Spatial Finance Initiative GeoAsset (cement: Tkachenko et al. 2023, CC0; iron and steel: McCarten et al. 2021, CC BY 4.0; {P.n_steel_estimated} of {P.n_steel} steel plants
        without a published capacity at their type's median) · CO₂ shares: worldsteel, IEA; Chatham House 2018 · today: IEA tracking · which plants turn: illustrative</div>
    </div>
    <SimTag at={tRun - at} />
    {/* steel's share lands first, then cement's: two lines over the South Pacific */}
    {(() => { const [x, y] = proj([-168, -30])!; return <div style={{position: 'absolute', left: x, top: y - 40, ...box, opacity: fade(s, tSteel + 0.2, tSteel + 0.6)}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: WHITE}}>steel · 7–9 % of the world's CO₂</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: WHITE, opacity: fade(s, tCem + 0.2, tCem + 0.6)}}>cement · about 8 %</div>
    </div>; })()}
    {/* the meter */}
    <svg width={W} height={1080} style={{position: 'absolute', inset: 0}} opacity={fade(s, at + 0.4, at + 1.0)}>
      <rect x={MX} y={MT} width={MW} height={MB - MT} fill="rgba(255,255,255,0.04)" stroke="rgba(245,230,222,0.45)" strokeWidth={1.2} />
      {[0, 25, 50, 75, 100].map((q) => <g key={q}><line x1={MX - 8} x2={MX} y1={my(q)} y2={my(q)} stroke="rgba(245,230,222,0.45)" />
        <text x={MX - 14} y={my(q) + 6} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={17}>{q} %</text></g>)}
      <rect x={MX} y={my(v)} width={MW} height={MB - my(v)} fill={COLD} />
      <rect x={MX - 4} y={my(hi)} width={MW + 8} height={Math.max(0, my(lo) - my(hi))} fill="#5CB8E6" opacity={0.45 * run} />
      <line x1={MX - 4} x2={MX + MW + 4} y1={my(v)} y2={my(v)} stroke={WHITE} strokeWidth={2} opacity={run} strokeDasharray="7 5" />
      <line x1={MX - 4} x2={MX + MW + 4} y1={my(100 / 3)} y2={my(100 / 3)} stroke={WHITE} strokeWidth={1} opacity={0.6 * fade(s, C.third - 1.2, C.third - 0.6)} />
    </svg>
    <div style={{position: 'absolute', left: MX - 40, top: 206, width: 400, fontFamily: F_MACHINE, fontSize: 18, lineHeight: 1.3, color: MIST, opacity: fade(s, at + 0.4, at + 1.0)}}>share of the world's heavy<br />industry on new processes</div>
    <div style={{position: 'absolute', left: MX + MW + 18, top: my(0) - 46, fontFamily: F_MACHINE, fontSize: 18, lineHeight: 1.3, color: WHITE, opacity: fade(s, at + 0.8, at + 1.3) * (1 - run)}}>today, measured:<br />near zero</div>
    <div style={{position: 'absolute', left: MX + MW + 18, top: Math.min(my(v) - 30, my(0) - 70), fontVariantNumeric: 'tabular-nums', opacity: run}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: WHITE}}>{yLab}</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 18, color: '#5CB8E6'}}>{v.toFixed(0)} % · simulation</div>
    </div>
    <div style={{position: 'absolute', left: MX + MW + 18, top: my(v) + 50, opacity: pay}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, color: WHITE, lineHeight: 1.1}}>more than<br />a third</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 17, color: MIST, marginTop: 6}}>start of 2040<br />runs that went well:<br />{lo.toFixed(0)}–{hi.toFixed(0)} %</div>
    </div>
  </AbsoluteFill>;
};
