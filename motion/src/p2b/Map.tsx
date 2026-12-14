// P2-028 · L51 "If every advanced chip can do that, a large secret training run becomes very hard to hide …" (span 59.0 -> 69.9)
// Real cluster locations: Epoch AI's GPU clusters dataset (418 entries; dot area = H100-equivalents). Entries without a
// published site sit at their country's centroid in the data: they are drawn as one ring per country with the count, not
// as fake points. On "every advanced chip" each cluster starts reporting (a tick per epoch). On "secret" a hidden cluster
// (illustrative) surfaces as its own chips report. On "and a treaty can rest on evidence" the AI clusters dim and the real
// CTBT International Monitoring System lights up on the same map, station by station (ims.json via
// tools/data/export_ims_stations.py; warm = the treaty's human-run network), the US- and China-hosted stations ringed. If
// ims.json is empty (station list not supplied yet) the old tally lands instead.
// P2-029 · "… watch the data leaving a data centre without being able to touch it." (span 84.35 -> 87.95)
// Streams leave a data centre and pass a thin measuring line that counts them without touching them.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoContains, geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import land50 from 'world-atlas/land-50m.json';
import countries50 from 'world-atlas/countries-50m.json';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Head, Lab, MIST, STEEL, WHITE, cue, hash, smooth, snap, u01, useCanvas, useT, D49, ws} from './kit';
import clusters from './clusters.json';
import imsJson from './ims.json';
import imsMarks from './ims_marks.json';   // 14 Dec note 7: hydrophone stations + island stations (tools/data/ims_marks.mjs)

const land = feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never;
const proj = geoEqualEarth().fitExtent([[150, 215], [1770, 900]], land)   // G9: the whole map above the subtitle band;
// 14 Dec note 7: the land is drawn from Natural Earth 50m (world-atlas land-50m, public domain) so islands exist; the framing stays
// fitted to 110m as before. Stations on islands too small for the map (or 1-dp coordinates a few km off a coast) get a small land
// disc under them (ims_marks.islet); the six hydrophone stations are rings, not dots (ims_marks.hydro).
const land50F = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
const landPath = new Path2D(geoPath(proj)(land50F) ?? '');
// G7/G12 (docs/viz_audit.md §6, 11 Dec): one map ground, as P3B Outbreak: slate-navy sea (the Equal Earth sphere), light land,
// hairline borders. Marks on it: cluster ink, IMS warm, ticks and host rings in dark slate (was white on near-black land).
const seaPath = new Path2D(geoPath(proj)({type: 'Sphere'} as never) ?? '');
const C50F = feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never;
const borderPath = new Path2D(geoPath(proj)(C50F) ?? '');
const SEA = '#16283A', LANDC = '#C5CCD3', BORDER = '#8D97A1', TICK = '#0B1620';
type Row = [number, number, number, string];
const CENTROIDS: Record<string, [number, number]> = {China: [35.49, 101.9], 'United States of Ame': [39.38, -97.92], Japan: [36.39, 138.59], Russia: [61.99, 96.67]};
const isCentroid = (r: Row) => { const c = CENTROIDS[r[3]]; return !!c && c[0] === r[0] && c[1] === r[1]; };
const HIDDEN: [number, number] = [44.1, -103.2];   // illustrative: an unlisted site
type Ims = [number, number, string, string];        // lat, lon, PS|AS|HA|IS|RN, host 'US' | 'CN' | ''
// hosts: from the data when given; otherwise found by territory (US = 840, China = 156 in world-atlas 50m), then labelled without
// a count (stations a country hosts outside its territory, e.g. in Antarctica or on small islands, would be missed)
const C50 = feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as unknown as {features: {id: string}[]};
const TERR = {US: C50.features.find((f) => f.id === '840'), CN: C50.features.find((f) => f.id === '156')};
const HOSTS_GIVEN = (imsJson as unknown as Ims[]).some((r) => r[3]);
const IMS = (imsJson as unknown as Ims[]).map((r, i) => { const [x, y] = proj([r[1], r[0]])!;
  const host = r[3] || (TERR.US && geoContains(TERR.US as never, [r[1], r[0]]) ? 'US' : TERR.CN && geoContains(TERR.CN as never, [r[1], r[0]]) ? 'CN' : '');
  return {x, y, ty: r[2], host, i, hydro: imsMarks.hydro.includes(i), islet: imsMarks.islet.includes(i)}; });
const HYDRO_LAB = IMS.filter((s) => s.hydro).sort((a, b) => Math.abs(a.x - proj([72.4, -7.3])![0]) - Math.abs(b.x - proj([72.4, -7.3])![0]))[0];   // Chagos (HA8): the label sits on the open Indian Ocean to its right
const HYDRO = '#FFB487';   // the hydrophone ring: the network's warm, lighter
const WARM = '#E46C26';

let BLOOM: HTMLCanvasElement | null = null;   // #28: thermal blooms drawn once into this, then blurred in one pass
export const Clusters: React.FC = () => {
  const AT = ws(72.453 + D49), t = useT(AT);
  const cEvery = cue('L51', 'every'), cSecret = cue('L51', 'secret'), cCompany = cue('L51', 'company'), cCountry = cue('L51', 'country'), cTreaty = cue('L51', 'treaty');
  const {pts, groups} = useMemo(() => {
    const rows = clusters as Row[];
    const pts = rows.filter((r) => !isCentroid(r)).map((r, i) => { const [x, y] = proj([r[1], r[0]])!; return {x, y, n: r[2], i}; }).sort((a, b) => b.n - a.n);
    const groups = Object.entries(CENTROIDS).map(([k, [la, lo]]) => { const g = rows.filter((r) => r[3] === k && isCentroid(r)); const [x, y] = proj([lo, la])!; return {k, x, y, count: g.length, n: g.reduce((s, r) => s + r[2], 0)}; }).filter((g) => g.count > 0);
    return {pts, groups};
  }, []);
  const [hx, hy] = proj([HIDDEN[1], HIDDEN[0]])!;
  const cAnd = cue('L51', 'and', 2), cEvid = cue('L51', 'evidence');
  const rep = smooth(u01(t, cEvery, cEvery + 0.6)), hid = smooth(u01(t, cSecret, cSecret + 1.6)), tally = smooth(u01(t, cTreaty, cTreaty + 0.5));
  const ims = IMS.length > 0, net = ims ? smooth(u01(t, cAnd - 0.1, cAnd + 0.4)) : 0;          // the AI map steps back
  const lit = (i: number) => snap(u01(t, cAnd + 1.3 * hash(i, 77), cAnd + 1.3 * hash(i, 77) + 0.25));  // stations light, ~1.5 s
  const host = (h: string) => IMS.filter((s) => s.host === h);
  const usS = host('US'), cnS = host('CN');
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = SEA; ctx.fill(seaPath); ctx.fillStyle = LANDC; ctx.fill(landPath); ctx.strokeStyle = BORDER; ctx.lineWidth = 0.7; ctx.stroke(borderPath);
    ctx.beginPath(); IMS.forEach((s) => { if (s.islet) { ctx.moveTo(s.x + 6, s.y); ctx.arc(s.x, s.y, 6, 0, 6.283); } }); ctx.fill();   // the stations' islands (a rim of land round the dot)
    const ep = Math.floor(t / 0.7), te = t - ep * 0.7;
    const r = (n: number) => Math.max(2.2, Math.sqrt(n / 275796) * 26);
    const build = u01(t, AT, AT + 1.4);
    // sparkle (#28): an AI supercomputer is hard to hide because it burns tens to hundreds of megawatts. Each cluster carries a
    // soft thermal bloom sized by its chips (blurred, screened), the heat a satellite would see; the exact squares sit on top
    { if (!BLOOM || BLOOM.width !== ctx.canvas.width) { BLOOM = document.createElement('canvas'); BLOOM.width = ctx.canvas.width; BLOOM.height = ctx.canvas.height; }
      const ox = BLOOM.getContext('2d')!; ox.setTransform(ctx.getTransform()); ox.clearRect(-4000, -4000, 12000, 12000); ox.fillStyle = '#FF8A3C';
      pts.forEach((p, k) => { if (k / pts.length > build) return; const R = r(p.n); ox.globalAlpha = 0.5 * (1 - 0.8 * net); ox.beginPath(); ox.arc(p.x, p.y, 4 + R * 1.6, 0, 6.283); ox.fill(); });
      groups.forEach((g) => { const R = Math.max(10, Math.sqrt(g.n / 275796) * 26); ox.globalAlpha = 0.35 * (1 - 0.8 * net) * u01(t, AT + 0.6, AT + 1.6); ox.beginPath(); ox.arc(g.x, g.y, R, 0, 6.283); ox.fill(); });
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(9px)'; ctx.drawImage(BLOOM, 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
    pts.forEach((p, k) => {
      if (k / pts.length > build) return;
      ctx.globalAlpha = 0.85 * (1 - 0.75 * net); ctx.fillStyle = INKS[1]; const R = r(p.n); ctx.fillRect(p.x - R / 2, p.y - R / 2, R, R); ctx.strokeStyle = TICK; ctx.lineWidth = 1; ctx.strokeRect(p.x - R / 2, p.y - R / 2, R, R);
      if (rep > 0 && net < 1 && hash(p.i, ep) < 0.35) { const k2 = snap(te / 0.2); ctx.globalAlpha = rep * (1 - te / 0.7) * (1 - net); ctx.strokeStyle = TICK; ctx.lineWidth = 1; const q = R + 6 + 8 * k2; ctx.strokeRect(p.x - q / 2, p.y - q / 2, q, q); }
    });
    // countries whose sites are not published: one dashed ring each, sized by total chips
    groups.forEach((g, k) => {
      ctx.globalAlpha = smooth(u01(t, AT + 0.6 + k * 0.1, AT + 1.2 + k * 0.1)) * (1 - 0.75 * net); ctx.strokeStyle = INKS[1]; ctx.lineWidth = 1.5;
      const R = Math.max(10, Math.sqrt(g.n / 275796) * 26); ctx.beginPath(); ctx.arc(g.x, g.y, R, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      if (rep > 0 && net < 1 && hash(k + 900, ep) < 0.5) { ctx.globalAlpha = rep * (1 - te / 0.7) * (1 - net); ctx.strokeStyle = TICK; ctx.beginPath(); ctx.arc(g.x, g.y, R + 5 + 8 * snap(te / 0.2), 0, 6.283); ctx.stroke(); }
    });
    // the hidden run: its chips report one after another, so it cannot stay hidden
    if (hid > 0 && net < 1) {
      for (let q = 0; q < 26; q++) {
        if (q / 26 > hid) continue;
        const x = hx + (hash(q, 1) - 0.5) * 34, y = hy + (hash(q, 2) - 0.5) * 22;
        ctx.globalAlpha = 1 - net; ctx.fillStyle = INKS[2]; ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
        if (hash(q, ep) < 0.4) { ctx.globalAlpha = (1 - te / 0.7) * (1 - net); ctx.strokeStyle = INKS[2]; ctx.lineWidth = 1; ctx.strokeRect(x - 6, y - 6, 12, 12); }
      }
      ctx.globalAlpha = snap(u01(t, cSecret + 1.2, cSecret + 1.6)) * (1 - net); ctx.strokeStyle = INKS[2]; ctx.lineWidth = 2; ctx.strokeRect(hx - 34, hy - 28, 68, 56);
    }
    // the nuclear-test-ban monitoring network (real station coordinates): each station lights with a short ping
    if (net > 0) IMS.forEach((s) => {
      const k = lit(s.i); if (k <= 0) return;
      ctx.globalAlpha = k; ctx.fillStyle = WARM; ctx.beginPath(); ctx.arc(s.x, s.y, 3.6, 0, 6.283); if (!s.hydro) ctx.fill();
      if (s.hydro) { ctx.strokeStyle = HYDRO; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, 6.283); ctx.stroke(); }   // hydrophones: a ring on the sea, no listening pulse
      // sparkle (#29): every station is listening: a slow pulse ring keeps going out from each lit station (its own phase), so the
      // network reads as a live listening grid, not a set of marks
      if (!s.hydro) { const ph = ((t - cAnd) * 0.45 + hash(s.i, 91)) % 1; ctx.globalAlpha = k * 0.45 * (1 - ph) * smooth(u01(t, cAnd + 1.8, cAnd + 2.6)); ctx.strokeStyle = WARM; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, 5 + 20 * ph, 0, 6.283); ctx.stroke(); ctx.globalAlpha = k; }
      if (!s.hydro && (k < 1 || t < cAnd + 1.6 + 1.3 * hash(s.i, 77))) { const q = u01(t, cAnd + 1.3 * hash(s.i, 77), cAnd + 1.3 * hash(s.i, 77) + 0.9); ctx.globalAlpha = 0.8 * (1 - q); ctx.strokeStyle = WARM; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s.x, s.y, 4 + 14 * q, 0, 6.283); ctx.stroke(); }
      if (s.host) { ctx.globalAlpha = k * smooth(u01(t, cEvid - 0.2, cEvid + 0.3)); ctx.strokeStyle = TICK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(s.x, s.y, 7.5, 0, 6.283); ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const cn = groups.find((g) => g.k === 'China')!;
  const [usx, usy] = proj([-112, 17])!, [cnx, cny] = proj([114, 16])!;    // QA 12 Dec: China's anchor off the Indochina coast, into the South China Sea    // label anchors: clear sea below each country
  const [secX, secY] = proj([150, 22])!;   // label anchor on the sea: the western Pacific
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Hard to hide" sub="known AI supercomputers · dot area = chips" o={a(AT, 0.01) * (1 - net)} />
    {ims && <Head t="A treaty that rests on evidence" sub={`the nuclear-test-ban monitoring network: stations in the US and China among them · ${IMS.length} facilities`} o={a(cAnd + 0.3)} />}
    {/* QA 12 Dec: the host labels sit on the sea, so they are light (dark slate on the navy sea was invisible) */}
    <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000'}}>{ims && usS.length > 0 && <Lab x={usx} y={usy} t={HOSTS_GIVEN ? `United States · ${usS.length}` : 'United States'} size={20} mono c={LANDC} o={a(cEvid)} center />}</div>
    <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000'}}>{ims && cnS.length > 0 && <Lab x={cnx} y={cny} t={HOSTS_GIVEN ? `China · ${cnS.length}` : 'China'} size={20} mono c={LANDC} o={a(cEvid)} center />}</div>
    {/* QA 12 Dec: left of China's ring (was right of it: Japan's ring sat on the text and it ran out onto the sea) */}
    {/* QA 12 Dec: above the hidden run, over the Arctic (was over the Great Lakes clusters and half on the Atlantic, dark on dark);
        white with the black halo the Pact map's labels use, so it reads on land and sea alike */}
    <div style={{position: 'absolute', inset: 0, textShadow: '0 0 6px #000, 0 0 3px #000, 0 0 2px #000'}}>
      {/* review_dataviz #28: both labels off the land, on the sea, with leader lines; 24 px and up. The spoken
          "inside a company … or inside a country" lines are cut (text audit: word for word with L51). */}
      {ims && <Lab x={HYDRO_LAB.x + 16} y={HYDRO_LAB.y - 12} t="○ hydrophones, at sea" size={18} mono c={HYDRO} o={a(cEvid + 0.4)} />}
      <Lab x={secX} y={secY - 8} t={`${cn.count} sites not published`} size={24} mono c={WHITE} o={a(AT + 1.2) * (1 - net)} />
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <line x1={secX - 8} y1={secY - 16} x2={cn.x + 18} y2={cn.y - 6} stroke={WHITE} strokeWidth={1.5} opacity={0.8 * a(AT + 1.2) * (1 - net)} />
    </svg>
    <div style={{position: 'absolute', right: 110, top: 80, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 24, color: WHITE, opacity: ims ? 0 : tally}}>
      {pts.length + groups.reduce((s, g) => s + g.count, 0) + 1} clusters reporting</div>
    <Caption t={net > 0.5 ? 'CTBT International Monitoring System: facility coordinates from the CTBTO IMS map (Aug 2021). AI clusters dimmed: Epoch AI (CC BY 4.0).'
      : 'Epoch AI, GPU Clusters dataset (CC BY 4.0): 418 clusters; rings = sites not in the data, counted per country. Hidden run: illustrative.'} o={a(AT, 0.3)} since={net > 0.5 ? t - cAnd - 0.15 : t - AT} />
  </AbsoluteFill>;
};

export const Egress: React.FC = () => {
  const AT = ws(84.35 + D49), t = useT(AT);
  const cWatch = cue('L51', 'watch'), cWithout = cue('L51', 'without'), cTouch = cue('L51', 'touch');
  const DC = {x: 180, y: 360, w: 520, h: 380}, LX = 1180;
  const lanes = [430, 490, 550, 610, 670];
  const meter = smooth(u01(t, cWatch - 0.3, cWatch + 0.3));
  const count = Math.floor(Math.max(0, t - cWatch) * 41.7 * 10) / 10;
  const canvas = useCanvas((ctx) => {
    // the data centre: a steel outline with its halls, alive inside (racks blinking per epoch)
    const ep = Math.floor(t / 0.6);
    ctx.strokeStyle = STEEL; ctx.lineWidth = 1.5; ctx.strokeRect(DC.x, DC.y, DC.w, DC.h);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
      const x = DC.x + 30 + c * 34, y = DC.y + 40 + r * 52;
      ctx.globalAlpha = hash(r * 14 + c, ep) < 0.3 ? 0.9 : 0.35; ctx.fillStyle = INKS[1 + ((r + c) % 6)]; ctx.fillRect(x, y, 22, 30);
    }
    ctx.globalAlpha = 1;
    // the streams: packets leaving along lanes, passing the line untouched
    lanes.forEach((y, li) => {
      for (let q = 0; q < 16; q++) {
        const sp = 260 + hash(li, q) * 120, ph = ((t - AT) * sp + hash(q, li + 3) * 1400) % 1400, x = DC.x + DC.w + ph;
        if (x > 1880) continue;
        ctx.fillStyle = INKS[1 + ((li + q) % 6)]; ctx.fillRect(x, y + (hash(q, li) - 0.5) * 16 - 4, 22, 8);
        // each pass leaves a tick on the meter (it counts, it does not touch)
        if (meter > 0 && x > LX - 2 && x < LX + 24) { ctx.fillStyle = WHITE; ctx.globalAlpha = meter; ctx.fillRect(LX - 16, y - 1, 8, 2); ctx.globalAlpha = 1; }
      }
    });
    // the measuring line: thin, with a clear gap round every lane
    ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.85 * meter; ctx.lineWidth = 1.2; ctx.beginPath();
    let y0 = 300; for (const y of lanes) { ctx.moveTo(LX, y0); ctx.lineTo(LX, y - 16); y0 = y + 16; } ctx.moveTo(LX, y0); ctx.lineTo(LX, 800); ctx.stroke(); ctx.globalAlpha = 1;
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <div style={{position: 'absolute', left: LX - 160, top: 820, width: 320, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 24, color: WHITE, opacity: meter}}>
      outbound {count.toFixed(1)} TB<br /><span style={{color: MIST, fontSize: 20}}>{t > cWithout ? 'counted, never touched' : 'measuring'}</span></div>
  </AbsoluteFill>;
};
