// P6-009 (L127, 14 Dec notes item 9, D8 ★): "Superintelligence helps first with knowing what's coming. Heat forecasts go down to the
// neighbourhood, so cities know where to open cooling centres, and farmers get seasonal forecasts months ahead."
// Replaces the zoomed NASA ECOSTRESS map of Delhi (the second India map in 15 s). A coded explainer in three beats:
//  (a) "knowing what's coming": an AI weather model at work. A GraphCast-style multi-mesh (an icosahedron refined 3 times; the edges of
//      every level kept, so long and short links both carry messages) over the globe; at each 6-hour tick the mesh passes signals and
//      the forecast field steps forward (T+06 h, T+12 h ...).
//  (b) "Heat forecasts go down to the neighbourhood": one straight zoom onto Phoenix, Arizona (not India). The model's grid refines on
//      the way down: 25 km cells, then 1 km, then street blocks; on "cooling" pins drop into the hottest blocks.
//  (c) "farmers get seasonal forecasts months ahead": farmland west of the city with a season-ahead outlook strip.
// Geometry: coastlines world-atlas land-110m. The Phoenix street grid is DRAWN, not mapped: the city's real one-mile arterial grid with
// eighth-mile local streets, the Salt River bed south of downtown, Grand Avenue's diagonal and two freeway corridors, at roughly true
// scale (no OSM extract was reachable offline). All forecast values are illustrative: SIMULATION tag, caption says so.
// Colour roles: the model (mesh, grid, signals) is cool (machine work); heat is the film's warm ramp; the ground a dark neutral.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoArea, geoOrthographic, geoPath, geoGraticule10} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {SimTag} from '../lib/SimTag';
import {Caption, F_MACHINE, H, W, WHITE, cue, fade, hash, lerp, smooth, snap, u01, useCanvas, useT} from './kit';

const COOL = '#3FA7C9', COOL_E = '#8FE3FF', GROUND = '#1A1E24', SEA = '#070B11', STREET = '#3A424E', STREET2 = '#2A3039';
// the warm ramp (the film's heat colours: deep ember -> hot -> crest)
const RAMP: [number, [number, number, number]][] = [[0, [26, 30, 36]], [0.35, [110, 32, 22]], [0.6, [205, 51, 19]], [0.82, [228, 108, 38]], [1, [245, 211, 160]]];
const heatRGB = (v: number) => { v = Math.max(0, Math.min(1, v)); let i = 0; while (i < RAMP.length - 2 && v > RAMP[i + 1][0]) i++;
  const [a, ca] = RAMP[i], [b, cb] = RAMP[i + 1], u = (v - a) / (b - a); return [0, 1, 2].map((k) => Math.round(ca[k] + (cb[k] - ca[k]) * u)) as [number, number, number]; };
const rgb = (c: [number, number, number], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---- the icosahedral multi-mesh (unit vectors), edges tagged with their refinement level ----
type V3 = [number, number, number];
const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const toLL = (v: V3): [number, number] => [Math.atan2(v[1], v[0]) * 180 / Math.PI, Math.asin(v[2]) * 180 / Math.PI];
const MESH = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  let vs: V3[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => norm(v as V3));
  let fs: number[][] = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const edges: {a: V3; b: V3; lv: number}[] = [];
  const addEdges = (lv: number) => { const seen = new Set<string>(); for (const f of fs) for (let k = 0; k < 3; k++) { const i = f[k], j = f[(k + 1) % 3], key = i < j ? `${i},${j}` : `${j},${i}`;
    if (!seen.has(key)) { seen.add(key); edges.push({a: vs[i], b: vs[j], lv}); } } };
  addEdges(0);
  for (let lv = 1; lv <= 3; lv++) {
    const mid = new Map<string, number>(), m = (i: number, j: number) => { const key = i < j ? `${i},${j}` : `${j},${i}`; let k = mid.get(key);
      if (k === undefined) { k = vs.length; vs = [...vs, norm([(vs[i][0] + vs[j][0]) / 2, (vs[i][1] + vs[j][1]) / 2, (vs[i][2] + vs[j][2]) / 2])]; mid.set(key, k); } return k; };
    const nf: number[][] = [];
    for (const [a, b, c] of fs) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    fs = nf; addEdges(lv);
  }
  // the finest faces carry the forecast field (one value per face)
  // (d3 reads a ring's winding: a ring wound the wrong way means "everything but this triangle", so each is checked)
  const faces = fs.map((f) => { const c = norm([0, 1, 2].map((k) => vs[f[0]][k] + vs[f[1]][k] + vs[f[2]][k]) as V3);
    let ring = [...f, f[0]].map((i) => toLL(vs[i]));
    if (geoArea({type: 'Polygon', coordinates: [ring]} as never) > 2 * Math.PI) ring = ring.slice().reverse();
    return {ring, c: toLL(c)}; });
  return {edges: edges.map((e) => ({a: toLL(e.a), b: toLL(e.b), lv: e.lv})), faces};
})();

// the forecast field on the globe: warm over the hot subtropical lands, weather systems drifting east with each 6-hour step
const globeField = (lon: number, lat: number, hr: number) => {
  const r = Math.PI / 180, sub = Math.exp(-Math.pow((Math.abs(lat) - 27) / 14, 2)), eq = Math.exp(-Math.pow(lat / 18, 2));
  const waves = 0.5 + 0.5 * Math.sin((lon - hr * 1.6) * r * 4 + Math.sin(lat * r * 3) * 1.5) * Math.cos(lat * r * 2.2);
  return Math.max(0, Math.min(1, 0.1 + 0.42 * sub + 0.12 * eq + 0.5 * (waves - 0.5) * (0.5 + sub)));
};

// ---- Phoenix, in km east / north of downtown (Central Ave & Washington St, 33.448 N, 112.074 W) ----
const PHX = {lon: -112.074, lat: 33.448};
const MILE = 1.609, BLOCK = MILE / 8;
const smoothNoise = (x: number, y: number, s: number, seed: number) => {   // value noise, bilinear
  const X = Math.floor(x / s), Y = Math.floor(y / s), fx = x / s - X, fy = y / s - Y, h = (i: number, j: number) => hash(i * 7919 + seed, j * 104729 + seed);
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h(X, Y), h(X + 1, Y), sx), lerp(h(X, Y + 1), h(X + 1, Y + 1), sx), sy);
};
// the afternoon heat forecast over the city: hottest on dense, paved, tree-poor ground; cooler on the mountain parks
const cityField = (x: number, y: number) => {
  const urban = Math.exp(-(Math.pow((x + 4) / 26, 2) + Math.pow((y - 2) / 17, 2)));
  const southMtn = Math.exp(-(Math.pow((x + 1) / 6, 2) + Math.pow((y + 13) / 2.6, 2))), papago = Math.exp(-(Math.pow((x - 11) / 1.6, 2) + Math.pow((y - 1) / 1.4, 2)));
  const parks = Math.max(southMtn, papago);
  const region = 0.24 + 0.36 * (smoothNoise(x, y, 160, 21) - 0.5) + 0.2 * (smoothNoise(x, y, 45, 5) - 0.5);   // the desert basins around it
  const block = (hash(Math.floor(x / BLOCK) + 5000, Math.floor(y / BLOCK) + 5000) - 0.5) * 0.24;                 // block to block: roofs, lots, trees
  const v = region + 0.42 * urban + 0.45 * (smoothNoise(x, y, 2.2, 3) - 0.5) * urban + 0.16 * (smoothNoise(x, y, 0.6, 9) - 0.5) + block * urban - 0.42 * parks;
  return Math.max(0, Math.min(1, v));
};
// local streets every 1/8 mile, arterials every mile (aligned on Central Ave / Washington St)
const isArt = (v: number) => Math.abs(v / MILE - Math.round(v / MILE)) < 1e-6;
// the hottest blocks near downtown (cooling-centre pins): block centres on the 1/8-mile grid, the local maxima of the field
const PINS = (() => {
  const c: {x: number; y: number; v: number}[] = [];
  for (let i = -19; i <= 19; i++) for (let j = -9; j <= 10; j++) { const x = (i + 0.5) * BLOCK, y = (j + 0.5) * BLOCK; c.push({x, y, v: cityField(x, y)}); }
  c.sort((a, b) => b.v - a.v);
  const out: typeof c = [];
  for (const p of c) { if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 1.3)) out.push(p); if (out.length === 6) break; }
  return out;
})();

// "hottest": a little under the coolest of the pinned blocks
const HOT_V = Math.min(...PINS.map((p) => p.v)) - 0.03;

export const Forecast: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const C = useMemo(() => ({know: cue('L127', 'knowing'), heat: cue('L127', 'Heat'), nb: cue('L127', 'neighbourhood'), so: cue('L127', 'so'), cool: cue('L127', 'cooling'),
    farm: cue('L127', 'farmers'), seasonal: cue('L127', 'seasonal'), months: cue('L127', 'months')}), []);
  const LAND = useMemo(() => feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land), []);
  // ---- clocks ----
  const tick = Math.max(0, Math.floor((s - at - 0.4) / 0.42)), hr = Math.min(9, tick) * 6;    // a 6-hour step every 0.42 s (to T+54 h)
  const stepU = smooth(u01((s - at - 0.4) % 0.42, 0, 0.16));                                   // the field settles into each new step
  // the zoom: globe radius R (px), Phoenix to the screen centre; from the end of "coming." to just after "neighbourhood"
  const z0 = C.heat - 0.55, z1 = C.nb + 0.7, zu = smooth(u01(s, z0, z1));
  const R0 = 420, PPK_END = 200, R1 = PPK_END * 6371;
  const hold = 1 + 0.05 * u01(s, z1, C.farm);                                                  // the slow push while the pins land
  const R = Math.exp(lerp(Math.log(R0), Math.log(R1), zu)) * hold, ppk = R / 6371;
  const spin = u01(s, at, z0);                                                                 // the globe turns Phoenix to the front
  const rotLon = lerp(-62, PHX.lon, smooth(spin)), rotLat = lerp(12, PHX.lat, smooth(spin));
  const gc: [number, number] = [lerp(W * 0.6, W / 2, smooth(u01(s, z0 - 0.6, z0 + 0.4))), lerp(H * 0.56, H / 2, smooth(u01(s, z0 - 0.6, z0 + 0.4)))];
  const city = smooth(u01(Math.log(ppk), Math.log(0.45), Math.log(1.3)));                     // the flat city layer takes over from the globe
  const farmU = smooth(u01(s, C.farm - 0.25, C.farm + 0.45));                                  // (c) the farmland view
  // grid levels by scale: 25 km cells, 1 km cells, street blocks
  const g25 = smooth(u01(ppk, 0.5, 1.2)) * (1 - smooth(u01(ppk, 14, 26)));
  const g1 = smooth(u01(ppk, 14, 26)) * (1 - smooth(u01(ppk, 90, 140)));
  const gb = smooth(u01(ppk, 90, 140));
  const hot = fade(s, C.cool - 0.3, C.cool + 0.4);
  const canvas = useCanvas((ctx) => {
    // ===== (a) the globe =====
    if (city < 1) {
      const proj = geoOrthographic().scale(R).translate(gc).rotate([-rotLon, -rotLat]).clipAngle(90).precision(0.3), path = geoPath(proj, ctx);
      ctx.globalAlpha = 1 - city;
      ctx.fillStyle = SEA; ctx.beginPath(); path({type: 'Sphere'} as never); ctx.fill();
      ctx.fillStyle = GROUND; ctx.beginPath(); path(LAND as never); ctx.fill();
      // the forecast field, one value per face, stepping forward each tick
      for (const f of MESH.faces) {
        const v = lerp(globeField(f.c[0], f.c[1], Math.max(0, hr - 6)), globeField(f.c[0], f.c[1], hr), tick > 0 ? stepU : 1);
        if (v < 0.4) continue;
        ctx.fillStyle = rgb(heatRGB(v), 0.7 * smooth(u01(v, 0.4, 0.6)));
        ctx.beginPath(); path({type: 'Polygon', coordinates: [f.ring]} as never); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(185,193,206,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); path(LAND as never); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,130,145,0.12)'; ctx.lineWidth = 0.6; ctx.beginPath(); path(geoGraticule10() as never); ctx.stroke();
      // the multi-mesh: every level's edges, coarse ones brighter; messages run along them on each step
      const meshO = 1 - smooth(u01(ppk, 0.25, 0.9));
      for (let lv = 0; lv <= 3; lv++) {
        ctx.strokeStyle = COOL; ctx.globalAlpha = (1 - city) * meshO * [0.75, 0.5, 0.32, 0.18][lv]; ctx.lineWidth = [1.6, 1.2, 0.9, 0.6][lv];
        ctx.beginPath(); for (const e of MESH.edges) if (e.lv === lv) path({type: 'LineString', coordinates: [e.a, e.b]} as never); ctx.stroke();
      }
      // signals: bright pulses along edges, a burst at each tick (the processor's message passing), then the field updates
      const ph = ((s - at - 0.4) % 0.42) / 0.42;
      if (s > at + 0.4 && meshO > 0) for (let i = 0; i < 260; i++) {
        const e = MESH.edges[Math.floor(hash(i, tick + 17) * MESH.edges.length)], u = u01(ph, hash(i, 3) * 0.35, hash(i, 3) * 0.35 + 0.45);
        if (u <= 0 || u >= 1) continue;
        const k = (q: number): [number, number] => [lerp(e.a[0], e.b[0], q), lerp(e.a[1], e.b[1], q)];
        if (Math.abs(e.a[0] - e.b[0]) > 180) continue;                                       // (skip the antimeridian-crossing few)
        const p0 = proj(k(Math.max(0, u - 0.18))), p1 = proj(k(u));
        if (!p0 || !p1) continue;
        ctx.globalAlpha = (1 - city) * meshO * Math.sin(Math.PI * u); ctx.strokeStyle = COOL_E; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      // Phoenix marker as the zoom begins
      const p = proj([PHX.lon, PHX.lat]); if (p) { ctx.globalAlpha = (1 - city) * fade(s, z0 - 0.3, z0); ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 6.283); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // ===== (b) the city: a flat km plane matched to the globe at its centre (px per km = R / 6371) =====
    if (city > 0 && farmU < 1) {
      ctx.globalAlpha = city * (1 - farmU);
      const cx = W / 2, cy = H / 2, X = (x: number) => cx + x * ppk, Y = (y: number) => cy - y * ppk;
      const xMin = (0 - cx) / ppk, xMax = (W - cx) / ppk, yMin = (cy - H) / ppk, yMax = cy / ppk;
      ctx.fillStyle = GROUND; ctx.fillRect(0, 0, W, H);
      const cells = (size: number, o: number, lines: boolean) => {
        if (o <= 0) return;
        const i0 = Math.floor(xMin / size), i1 = Math.ceil(xMax / size), j0 = Math.floor(yMin / size), j1 = Math.ceil(yMax / size);
        for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
          const v = cityField((i + 0.5) * size, (j + 0.5) * size);
          ctx.globalAlpha = city * (1 - farmU) * o; ctx.fillStyle = rgb(heatRGB(v)); ctx.fillRect(X(i * size), Y((j + 1) * size), size * ppk + 0.6, size * ppk + 0.6);
        }
        if (lines) { ctx.globalAlpha = city * (1 - farmU) * o * 0.55; ctx.strokeStyle = COOL; ctx.lineWidth = 1; ctx.beginPath();
          for (let i = i0; i <= i1; i++) { ctx.moveTo(X(i * size), 0); ctx.lineTo(X(i * size), H); }
          for (let j = j0; j <= j1; j++) { ctx.moveTo(0, Y(j * size)); ctx.lineTo(W, Y(j * size)); } ctx.stroke(); }
      };
      cells(25, g25, true);
      cells(1, g1, ppk > 20);
      // street blocks: the heat per block, the streets between them
      if (gb > 0) {
        const bx = BLOCK, by = BLOCK;
        const i0 = Math.floor(xMin / bx), i1 = Math.ceil(xMax / bx), j0 = Math.floor(yMin / by), j1 = Math.ceil(yMax / by);
        for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
          const x = (i + 0.5) * bx, y = (j + 0.5) * by, v = cityField(x, y);
          // on "cooling" the hottest blocks stay lit and the rest step back, so the pins read as "the hottest blocks"
          const dim = 1 - 0.5 * hot * (1 - smooth(u01(v, HOT_V - 0.08, HOT_V)));
          ctx.globalAlpha = city * (1 - farmU) * gb; ctx.fillStyle = rgb(heatRGB(v).map((c) => c * dim) as [number, number, number]); ctx.fillRect(X(i * bx), Y((j + 1) * by), bx * ppk, by * ppk);
        }
        ctx.globalAlpha = city * (1 - farmU) * gb;
        ctx.strokeStyle = STREET2; ctx.lineWidth = Math.max(1, 0.018 * ppk); ctx.beginPath();          // local streets
        for (let i = i0; i <= i1; i++) if (!isArt(i * bx)) { ctx.moveTo(X(i * bx), 0); ctx.lineTo(X(i * bx), H); }
        for (let j = j0; j <= j1; j++) if (!isArt(j * by)) { ctx.moveTo(0, Y(j * by)); ctx.lineTo(W, Y(j * by)); } ctx.stroke();
        ctx.strokeStyle = STREET; ctx.lineWidth = Math.max(1.5, 0.04 * ppk); ctx.beginPath();            // the mile arterials
        for (let i = Math.floor(xMin / MILE); i <= Math.ceil(xMax / MILE); i++) { ctx.moveTo(X(i * MILE), 0); ctx.lineTo(X(i * MILE), H); }
        for (let j = Math.floor(yMin / MILE); j <= Math.ceil(yMax / MILE); j++) { ctx.moveTo(0, Y(j * MILE)); ctx.lineTo(W, Y(j * MILE)); } ctx.stroke();
        // Grand Avenue, the one diagonal, north-west from downtown
        ctx.lineWidth = Math.max(1.5, 0.04 * ppk); ctx.beginPath(); ctx.moveTo(X(0), Y(0.4)); ctx.lineTo(X(-30), Y(17)); ctx.stroke();
        // freeway corridors (I-10 east-west north of downtown, I-17 north-south west of it), drawn wider
        ctx.strokeStyle = '#4A5360'; ctx.lineWidth = Math.max(2.5, 0.07 * ppk); ctx.beginPath();
        ctx.moveTo(X(-30), Y(1.2)); ctx.lineTo(X(-3.2), Y(1.2)); ctx.lineTo(X(3.2), Y(1.6)); ctx.lineTo(X(6.4), Y(-0.3)); ctx.lineTo(X(8.1), Y(-6)); ctx.lineTo(X(9), Y(-30));
        ctx.moveTo(X(-3.2), Y(30)); ctx.lineTo(X(-3.2), Y(-3.3)); ctx.lineTo(X(30), Y(-3.3)); ctx.stroke();
        // the (dry) Salt River bed south of downtown
        ctx.strokeStyle = 'rgba(150,140,120,0.55)'; ctx.lineWidth = Math.max(3, 0.35 * ppk); ctx.beginPath();
        for (let x = -30; x <= 30; x += 0.5) { const y = -3.9 + 0.5 * Math.sin(x * 0.35) + 0.25 * Math.sin(x * 1.1); if (x === -30) ctx.moveTo(X(x), Y(y)); else ctx.lineTo(X(x), Y(y)); }
        ctx.stroke();
      }
      // cooling-centre pins in the hottest blocks, dropping in one by one on "cooling"
      PINS.forEach((p, i) => {
        const o = snap((s - C.cool + 0.1 - i * 0.09) / 0.25); if (o <= 0) return;
        const px = X(p.x), py = Y(p.y) - (1 - o) * 30; if (py > 860 || py < 230) return;
        ctx.globalAlpha = city * (1 - farmU) * Math.min(1, o * 1.4);
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(px, Y(p.y) + 2, 11, 4, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.moveTo(px, py); ctx.bezierCurveTo(px - 14, py - 18, px - 16, py - 40, px, py - 42); ctx.bezierCurveTo(px + 16, py - 40, px + 14, py - 18, px, py); ctx.fill();
        ctx.fillStyle = COOL; ctx.beginPath(); ctx.arc(px, py - 29, 6.5, 0, 6.283); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    // ===== (c) farmland west of the city with a season-ahead outlook =====
    if (farmU > 0) {
      ctx.globalAlpha = farmU; ctx.fillStyle = GROUND; ctx.fillRect(0, 0, W, H);
      const fp = 52 * (1 + 0.04 * u01(s, C.farm, C.farm + 4)), cx = W / 2, cy = H * 0.42;   // px per km, a slow push
      const fx0 = -20, fy0 = -9;                                                             // km from the view centre
      for (let i = fx0; i < 20; i++) for (let j = fy0; j < 9; j++) {
        const h1 = hash(i + 40, j + 40), x = cx + i * 0.8 * fp, y = cy - j * 0.8 * fp, w = 0.8 * fp - 3;
        const crop = h1 < 0.25 ? [104, 112, 72] : h1 < 0.5 ? [138, 124, 84] : h1 < 0.72 ? [86, 98, 66] : [120, 104, 76];
        ctx.fillStyle = `rgb(${crop[0]},${crop[1]},${crop[2]})`;
        if (hash(i + 7, j + 3) < 0.28) { ctx.beginPath(); ctx.arc(x + w / 2, y + w / 2, w / 2, 0, 6.283); ctx.fill(); }   // centre pivots
        else ctx.fillRect(x, y, w, w);
      }
      // the outlook tint: the season ahead runs hot over the farmland (warm, light)
      const tint = smooth(u01(s, C.seasonal - 0.2, C.months + 0.4));
      ctx.fillStyle = rgb(heatRGB(0.8), 0.16 * tint); ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }, [s, R, city, farmU]);
  // the season-ahead strip: six months, each the chance of a hotter-than-normal month (terciles: cooler / near normal / hotter)
  const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'], P_HOT = [0.4, 0.45, 0.55, 0.6, 0.58, 0.5];
  const strip = fade(s, C.seasonal - 0.3, C.seasonal + 0.3) * farmU;
  const readout = s < z0 + 0.3 ? `AI weather model · global forecast · T+${String(hr).padStart(2, '0')} h`
    : farmU > 0.5 ? 'farmland west of Phoenix · seasonal outlook'
      : `Phoenix, Arizona · model grid ${gb > 0.5 ? 'street blocks' : g1 > 0.5 ? '1 km' : '25 km'}`;
  const rO = fade(s, at + 0.2, at + 0.6);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 24%)'}} />
    <div style={{position: 'absolute', left: 110, top: 64, opacity: rO, fontFamily: F_MACHINE, fontSize: 26, color: WHITE, textShadow: '0 1px 4px rgba(0,0,0,0.95)', fontVariantNumeric: 'tabular-nums'}}>{readout}</div>
    {strip > 0 && <div style={{position: 'absolute', left: 110, top: 640, opacity: strip, padding: '14px 18px 12px', background: 'rgba(8,10,14,0.82)'}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 18, color: '#C9C2B6', marginBottom: 10}}>chance of a hotter-than-normal month</div>
      <div style={{display: 'flex', gap: 10}}>{MONTHS.map((m, i) => { const on = fade(s, C.months - 0.4 + i * 0.12, C.months - 0.1 + i * 0.12), p = P_HOT[i];
        return <div key={m} style={{width: 118, opacity: 0.25 + 0.75 * on}}>
          <div style={{display: 'flex', height: 18}}>
            <div style={{width: `${(1 - p) * 0.45 * 100}%`, background: '#4A5260'}} /><div style={{width: `${(1 - p) * 0.55 * 100}%`, background: '#6B7380'}} />
            <div style={{flex: 1, background: rgb(heatRGB(0.55 + p * 0.45))}} /></div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F_MACHINE, fontSize: 17, color: WHITE, marginTop: 6}}><span>{m}</span><span>{Math.round(p * 100)} %</span></div>
        </div>; })}</div>
    </div>}
    <SimTag at={0.3} busy />
    <Caption t="Illustrative forecasts. Model: an icosahedral multi-mesh after GraphCast (Lam et al., Science 2023), 6-hour steps · Phoenix street grid drawn, not mapped" o={fade(s, at + 0.3, at + 0.8)} since={s - at - 0.3} top={112} />
  </AbsoluteFill>;
};
