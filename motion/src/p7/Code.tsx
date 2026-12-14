// P7 code shots, part 1 (L135-L141): the drift takes the paths, the owners collapse, the leverage ruler, the one question,
// the treaty's checks, the lab and the people who leave it, common ground, the languages.
// MINDS style (abstract/Neural): organic minds in the seven inks, hairline links forming and breaking, bold relays, motion that
// holds then snaps. People are ember squares. Every graphic is alive all the time.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import countries110 from 'world-atlas/countries-110m.json';
import {buildMind, drawMind, INKS} from '../abstract/Neural';
import {buildPerson, drawPerson, type Person} from '../abstract/People';
import {useNightGround} from '../lib/nightGround';
import {Caption, EMB, F_MACHINE, F_NARRATOR, H, Head, Lab, LINE, MIST, STEEL, TODAY, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

export const DRIFT = '#00D4FF';    // the drifted goal (p2a/kit): an ink that belongs to none of the seven
const driftIndex = (m: ReturnType<typeof buildMind>) => {
  const cnt = new Array(INKS.length).fill(0); let n = 0;
  for (let i = 0; i < m.col.length; i++) if (m.neuron[i]) { cnt[m.col[i]]++; n++; }
  const c = [...cnt.keys()].filter((k) => k > 0 && cnt[k] > n * 0.06).sort((a, b) => cnt[a] - cnt[b]);
  return c[0] ?? 1;
};
const drawWith = (ctx: CanvasRenderingContext2D, m: ReturnType<typeof buildMind>, d: number, drifted: boolean, s: number, x: number, y: number, R: number) => {
  const keep = INKS[d]; if (drifted) INKS[d] = DRIFT;
  drawMind(ctx, m, s, x, y, R);
  INKS[d] = keep;
};
// a bold relay between two points, hop by hop, endpoints re-picked each epoch (alive)
const relay = (ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number], q: number, ep: number, ink: string, shown: number, w = 3) => {
  const pts: [number, number][] = [];
  for (let h = 0; h <= 4; h++) { const u = h / 4; pts.push([lerp(a[0], b[0], u) + (h % 4 ? (hash(q * 19 + h, ep) - 0.5) * 50 : 0), lerp(a[1], b[1], u) + (h % 4 ? (hash(q * 23 + h, ep * 5) - 0.5) * 40 : 0)]); }
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = w; ctx.lineJoin = 'miter';
  const n = Math.min(4, shown * 4);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let h = 1; h <= Math.ceil(n); h++) { const p = pts[h - 1], m = pts[h], u = Math.min(1, n - (h - 1)); ctx.lineTo(p[0] + (m[0] - p[0]) * u, p[1] + (m[1] - p[1]) * u); }
  ctx.stroke();
  for (let h = 0; h <= Math.floor(n); h++) ctx.fillRect(pts[h][0] - 5, pts[h][1] - 5, 10, 10);
};

// ======================= P7-002 · "racing labs handed control to systems nobody could check. The slower failures build up over years."
// Three racing labs' minds, joined by bold relays. On "handed control" the drifted ink runs along every relay and takes each mind
// in turn; the people's checks (ember squares below, hairlines up to the nodes) fall short on "nobody could check" and stop.
// "The slower failures build up over years": the camera eases back and a year counter runs on, the drift held.
export const Drift: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({racing: cue('L135', 'racing'), handed: cue('L135', 'handed'), nobody: cue('L135', 'nobody'), slower: cue('L135', 'slower'), years: cue('L135', 'years')}), []);
  const minds = useMemo(() => [0, 1, 2].map((i) => buildMind(7100 + i * 613, 520, 900, 40, true)), []);
  const dI = useMemo(() => minds.map(driftIndex), [minds]);
  const GX = [520, 1000, 1440], GY = [470, 380, 500], GR = [230, 270, 220];
  const k = lerp(1.0, 0.8, smooth(u01(t, C.slower, C.slower + 2.6)));
  const sx = (x: number) => (x - 960) * k + 960, sy = (y: number) => (y - 520) * k + 520;
  const ep = Math.floor(t / 0.8), te = t - ep * 0.8;
  const takeAt = [C.handed + 0.1, C.handed + 0.45, C.handed + 0.8];
  const canvas = useCanvas((ctx) => {
    // hairline links between the minds: form and break each epoch
    ctx.lineWidth = 1;
    for (let i = 0; i < 2; i++) for (let q = 0; q < 6; q++) {
      if (hash(i * 31 + q, ep) > 0.5) continue;
      const kk = snap(te / 0.17);
      const ax = GX[i] + (hash(i * 7 + q, ep * 3) - 0.5) * GR[i], ay = GY[i] + (hash(i * 5 + q, ep * 5) - 0.5) * GR[i];
      const bx = GX[i + 1] + (hash(i * 3 + q, ep * 7) - 0.5) * GR[i + 1], by = GY[i + 1] + (hash(i * 11 + q, ep * 11) - 0.5) * GR[i + 1];
      ctx.strokeStyle = INKS[Math.floor(hash(i + q, ep) * INKS.length)]; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(sx(ax), sy(ay)); ctx.lineTo(sx(ax + (bx - ax) * kk), sy(ay + (by - ay) * kk)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the bold relays (the race): two per pair; the drift runs along them from "handed control"
    for (let i = 0; i < 2; i++) for (let q = 0; q < 2; q++) {
      const a: [number, number] = [sx(GX[i] + (q - 0.5) * 60), sy(GY[i] + (q - 0.5) * 80)], b: [number, number] = [sx(GX[i + 1] - (q - 0.5) * 60), sy(GY[i + 1] + (q - 0.5) * 70)];
      const drifted = t >= takeAt[i] + 0.15 * q;
      relay(ctx, a, b, i * 3 + q, ep, drifted ? DRIFT : INKS[2 + i * 2 + q], u01(t, at + 0.3 + q * 0.3, at + 0.9 + q * 0.3));
    }
    for (let i = 0; i < 3; i++) drawWith(ctx, minds[i], dI[i], t >= takeAt[i], t + 6 + i * 3.3, sx(GX[i]), sy(GY[i]), GR[i] * 2.1 * k);
    // the people: ember squares below, each checking one node at a person's pace; from "nobody" their lines fall short
    const nP = 9, short = u01(t, C.nobody, C.nobody + 0.6), a0 = 1 - 0.55 * u01(t, C.slower, C.slower + 1.2);
    for (let p = 0; p < nP; p++) {
      const px = sx(330 + p * 160), py = sy(930);
      ctx.globalAlpha = a0; ctx.fillStyle = EMB.hot; ctx.fillRect(px - 7, py - 7, 14, 14);
      const g = p % 3, ce = Math.floor((t + p * 0.41) / 1.6), ct = (t + p * 0.41) - ce * 1.6;
      const nx = sx(GX[g] + (hash(p * 7, ce) - 0.5) * GR[g] * 0.8), ny = sy(GY[g] + (hash(p * 9, ce) - 0.5) * GR[g] * 0.6);
      const reach = snap(ct / 0.4) * (1 - 0.72 * short);                       // after "nobody could check" a check never arrives
      ctx.strokeStyle = EMB.ember; ctx.lineWidth = 1.2; ctx.globalAlpha = a0 * 0.85;
      ctx.beginPath(); ctx.moveTo(px, py - 7); ctx.lineTo(px + (nx - px) * reach, py - 7 + (ny - py + 7) * reach); ctx.stroke();
      if (reach > 0.98) { ctx.lineWidth = 2; ctx.strokeRect(nx - 7, ny - 7, 14, 14); }
    }
    ctx.globalAlpha = 1;
  }, [t]);
  const yr = Math.floor(lerp(2029, 2040, u01(t, C.slower + 0.2, C.years + 0.6)));
  return <AbsoluteFill style={{opacity: fade(t, at, at + 0.5)}}>
    {canvas}
    <Lab x={110} y={80} t="the runs that went badly" size={40} o={fade(t, at, at + 0.6) * (1 - fade(t, C.slower - 0.4, C.slower))} />
    <Lab x={110} y={136} t="control handed to systems nobody could check" size={26} mono c={DRIFT} o={fade(t, C.handed, C.handed + 0.4) * (1 - fade(t, C.slower - 0.4, C.slower))} />
    <Lab x={110} y={80} t="the slower failures" size={40} o={fade(t, C.slower, C.slower + 0.5)} />
    <Lab x={110} y={136} t={String(yr)} size={30} mono c={MIST} o={fade(t, C.slower + 0.2, C.slower + 0.6)} />
    <Lab x={330 - 7} y={975} t="people's checks" size={20} mono c={EMB.hot} o={fade(t, at + 0.8, at + 1.3) * (1 - 0.5 * u01(t, C.slower, C.slower + 1.2))} />
    <Caption t="Simulation: the failure runs (racing labs) · illustrative" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-006 · "A few megacorporations end up owning the zones, the robot fleets and the Moon, and everyone else loses
// the leverage to change that." Illustrative. Batch 4 (Geoff): three corporations only, three inks, and the map visibly DIVIDED between
// them: on "A few megacorporations" three territories grow out from their seats until the land is carved up (Voronoi cells of a few
// seats per owner, merged by owner, clipped to the land, hard borders where two owners meet). "the zones": the real deepwater-port zones
// (as in Part Five) light up in their territory's ink; "the robot fleets": a swarm beside each; "and the Moon": the Moon split between two
// of them. "everyone else loses the leverage": the people (ember, the world's largest cities) dim.
const land = feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never;
// G12 (11 Dec (2)): the film's shared map ground (p3b/Outbreak): slate sea, light land, hairline borders; whole world, above y 880
const proj = geoEqualEarth().fitExtent([[60, 250], [1500, 880]], {type: 'Sphere'} as never);
const landPath = new Path2D(geoPath(proj)(land) ?? '');
const spherePath = new Path2D(geoPath(proj)({type: 'Sphere'} as never) ?? '');
const borderPath = new Path2D(geoPath(proj)(mesh(countries110 as never, (countries110 as never as {objects: {countries: never}}).objects.countries, (a: unknown, b: unknown) => a !== b) as never) ?? '');
const NAMED_PORTS = ['Rotterdam', 'Jebel Ali', 'Singapore', 'Shanghai', 'Los Angeles', 'Santos', 'Durban'];
const PORTS: [string, number, number][] = [['Tanger Med', 35.89, -5.5], ['Rotterdam', 51.95, 4.05], ['Jebel Ali', 25.01, 55.06],
  ['Singapore', 1.26, 103.84], ['Shanghai', 30.63, 122.07], ['Busan', 35.08, 129.08], ['Los Angeles', 33.73, -118.26], ['Houston', 29.73, -95.02],
  ['Santos', -23.98, -46.3], ['Durban', -29.87, 31.03], ['Mumbai', 18.95, 72.95], ['Port Hedland', -20.31, 118.58], ['Lagos', 6.43, 3.38], ['Valparaíso', -33.03, -71.63]];
const CITIES: [number, number][] = [[35.7, 139.7], [28.6, 77.2], [31.2, 121.5], [23.8, 90.4], [19.4, -99.1], [-23.5, -46.6], [30.0, 31.2], [19.1, 72.9], [39.9, 116.4],
  [22.6, 88.4], [24.9, 67.0], [6.5, 3.4], [40.7, -74.0], [34.7, 135.5], [-34.6, -58.4], [41.0, 29.0], [13.8, 100.5], [-4.3, 15.3], [14.6, 121.0], [51.5, -0.1],
  [-6.2, 106.8], [4.7, -74.1], [-12.0, -77.0], [55.8, 37.6], [37.6, 127.0], [33.6, 73.0], [9.0, 38.7], [-1.3, 36.8], [48.9, 2.4], [41.9, -87.6]];
// the three owners: one ink each (machine inks; never ember, which is people)
const CORP = [{name: 'corporation A', ink: '#7A4DFF', lab: [-98, 40] as [number, number]}, {name: 'corporation B', ink: '#19E3A1', lab: [18, 12] as [number, number]},
  {name: 'corporation C', ink: '#FF3D7F', lab: [104, 40] as [number, number]}];
// their seats (lon, lat, owner): a few per owner so the borders run across continents, not along them
const SEATS: [number, number, number][] = [[-100, 45, 0], [-65, -20, 0], [-80, 8, 0], [-150, 62, 0],
  [10, 50, 1], [20, 2, 1], [25, -28, 1], [48, 30, 1], [40, 58, 1],
  [95, 58, 2], [112, 28, 2], [78, 20, 2], [135, -25, 2], [140, 45, 2]];
const SP = SEATS.map(([lo, la]) => proj([lo, la])!);
// Voronoi cells (screen space) by half-plane clipping; each edge remembers which seat's bisector made it (-1 = frame)
type Pt = {x: number; y: number; e: number};
const CELLS = SP.map((p, i) => {
  let poly: Pt[] = [{x: -50, y: -50, e: -1}, {x: W + 50, y: -50, e: -1}, {x: W + 50, y: H + 50, e: -1}, {x: -50, y: H + 50, e: -1}];
  SP.forEach((q, j) => {
    if (j === i) return;
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1];
    const side = (v: Pt) => (v.x - mx) * nx + (v.y - my) * ny;                 // <= 0: on p's side
    const out: Pt[] = [];
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b);
      if (sa <= 0) out.push(a);
      if ((sa <= 0) !== (sb <= 0)) { const u = sa / (sa - sb); out.push({x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, e: sa <= 0 ? j : a.e}); }
    }
    poly = out;
  });
  return poly;
});
const ownerOf = (x: number, y: number) => { let bi = 0, bd = 1e12; SP.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; bi = i; } }); return SEATS[bi][2]; };
const PORT_OWNER = PORTS.map(([, la, lo]) => { const p = proj([lo, la])!; return ownerOf(p[0], p[1]); });
export const Zones: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({few: cue('L135', 'few'), mega: cue('L135', 'megacorporations', 1, true), zones: cue('L135', 'zones'), robot: cue('L135', 'robot'), moon: cue('L135', 'Moon'),
    every: cue('L135', 'everyone'), lev: cue('L135', 'leverage')}), []);
  const grow = smooth(u01(t, C.few - 0.1, C.mega + 0.5));                       // the territories spread from their seats
  const ep = Math.floor(t / 0.6);
  // sparkle (#110): ownership as who holds the lit world. The land is the real Earth at night (NASA), and each owner's territory is
  // tinted in its ink with the city lights burning through it
  const night = useNightGround('zones-ee', (p) => proj.invert!(p) as [number, number] | null);
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#16283A'; ctx.fill(spherePath);
    ctx.fillStyle = night ? '#232A33' : '#C5CCD3'; ctx.fill(landPath);
    ctx.strokeStyle = '#8D97A1'; ctx.lineWidth = 0.7; ctx.stroke(borderPath);
    ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(spherePath);
    // the territories: each owner's cells, inside a radius that grows from its seats, clipped to the land
    if (grow > 0) {
      const R = lerp(0, 1100, grow);
      for (let o = 0; o < 3; o++) {
        ctx.save(); ctx.clip(landPath);
        ctx.beginPath(); SP.forEach((p, i) => { if (SEATS[i][2] === o) { ctx.moveTo(p[0] + R, p[1]); ctx.arc(p[0], p[1], R, 0, Math.PI * 2); } }); ctx.clip();
        ctx.beginPath(); CELLS.forEach((c, i) => { if (SEATS[i][2] !== o) return; c.forEach((v, k) => (k ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.closePath(); });
        ctx.globalAlpha = night ? 0.5 : 0.62; ctx.fillStyle = CORP[o].ink; ctx.fill(); ctx.globalAlpha = 1;
        // the hard border where this owner meets another (only edges made by another owner's seat)
        ctx.strokeStyle = '#0A1018'; ctx.lineWidth = 3;
        CELLS.forEach((c, i) => { if (SEATS[i][2] !== o) return; c.forEach((v, k) => { const w = c[(k + 1) % c.length];
          if (v.e >= 0 && SEATS[v.e][2] !== o) { ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(w.x, w.y); ctx.stroke(); } }); });
        ctx.restore();
      }
      ctx.strokeStyle = '#2A3440'; ctx.lineWidth = 1.4; ctx.stroke(landPath);
    }
    if (night) { ctx.save(); ctx.clip(landPath); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.95; ctx.drawImage(night, 0, 0, W, H); ctx.restore(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = '#0A1018'; ctx.lineWidth = 1.5;                          // dark edges so every ink reads on the land
    // people: the largest cities, ember; they dim on "everyone else loses the leverage"
    const dim = 1 - 0.75 * u01(t, C.every, C.lev + 0.4);
    CITIES.forEach(([la, lo], i) => { const p = proj([lo, la]); if (!p) return; const r = 4 + (i % 3) + Math.sin(t * 2 + i) * 0.8;
      ctx.globalAlpha = 0.9 * dim * fade(t, at + 0.3, at + 0.8); ctx.fillStyle = EMB.hot; ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); ctx.strokeRect(p[0] - r, p[1] - r, r * 2, r * 2); });
    ctx.globalAlpha = 1;
    // the zones (squares at the ports) and their robot fleets, in the territory's ink
    PORTS.forEach(([, la, lo], i) => {
      const p = proj([lo, la]); if (!p) return;
      const o = u01(t, C.zones - 0.2 + i * 0.04, C.zones + 0.1 + i * 0.04), ink = CORP[PORT_OWNER[i]].ink;
      ctx.globalAlpha = o; ctx.fillStyle = ink; ctx.fillRect(p[0] - 10, p[1] - 10, 20, 20); ctx.lineWidth = 2.5; ctx.strokeRect(p[0] - 10, p[1] - 10, 20, 20);
      const fo = o * fade(t, C.robot - 0.4, C.robot + 0.1);
      ctx.globalAlpha = fo; ctx.lineWidth = 1;
      for (let k = 0; k < 6; k++) { const a = hash(i * 13 + k, ep) * Math.PI * 2, d = 18 + hash(k * 5, i + ep) * 18, qx = p[0] + Math.cos(a) * d - 3, qy = p[1] + Math.sin(a) * d - 3; ctx.fillRect(qx, qy, 6, 6); ctx.strokeRect(qx, qy, 6, 6); }
    });
    ctx.globalAlpha = 1;
    // the Moon: a disc at the right, split between two of the three
    const mo = fade(t, C.moon - 0.9, C.moon - 0.2), mx = 1700, my = 400, mr = 120, split = smooth(u01(t, C.moon - 0.3, C.moon + 0.6));
    ctx.globalAlpha = mo; ctx.fillStyle = '#5A5550'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    [[0, Math.PI * 0.15, Math.PI * 1.15], [2, Math.PI * 1.15, Math.PI * 2.15]].forEach(([o, a0, a1]) => {
      ctx.globalAlpha = mo * 0.75 * split; ctx.fillStyle = CORP[o].ink; ctx.beginPath(); ctx.moveTo(mx, my); ctx.arc(mx, my, mr, a0, a0 + (a1 - a0) * split); ctx.closePath(); ctx.fill(); });
    ctx.globalAlpha = mo; ctx.strokeStyle = '#0A1018'; ctx.lineWidth = 3;
    if (split > 0.98) { ctx.beginPath(); ctx.moveTo(mx + Math.cos(Math.PI * 0.15) * mr, my + Math.sin(Math.PI * 0.15) * mr); ctx.lineTo(mx - Math.cos(Math.PI * 0.15) * mr, my - Math.sin(Math.PI * 0.15) * mr); ctx.stroke(); }
    ctx.strokeStyle = '#8A847E'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }, [t, night]);
  const lab = (o: number) => { const p = proj(CORP[o].lab)!; return <div key={o} style={{position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', fontFamily: F_MACHINE, fontSize: 24,
    color: '#F4F4F0', background: 'rgba(10,16,24,0.86)', border: `3px solid ${CORP[o].ink}`, padding: '3px 12px', borderRadius: 4, opacity: fade(t, C.mega - 0.2, C.mega + 0.4) * (1 - 0.4 * fade(t, C.zones, C.zones + 0.4))}}>{CORP[o].name}</div>; };
  return <AbsoluteFill>{canvas}
    <Head t="A few megacorporations" sub="illustrative · three owners divide the build-out" o={fade(t, at, at + 0.5)} />
    {[0, 1, 2].map(lab)}
    <Lab x={1700} y={540} t="the Moon" size={22} mono c={MIST} center o={fade(t, C.moon - 0.8, C.moon - 0.3)} />
    {/* review #110: the two shares of the Moon carry their owners' letters (A: the lower-left half, C: the upper-right half, as split) */}
    <Lab x={1677} y={428} t="A" size={30} mono c={WHITE} center o={fade(t, C.moon, C.moon + 0.5)} />
    <Lab x={1723} y={338} t="C" size={30} mono c={WHITE} center o={fade(t, C.moon, C.moon + 0.5)} />
    {/* G9: the key sits under the title, out of the subtitle band */}
    <div style={{position: 'absolute', left: 110, top: 200, fontFamily: F_MACHINE, fontSize: 21, opacity: fade(t, C.zones - 0.3, C.zones + 0.3)}}>
      <span style={{color: WHITE}}>zones at deepwater ports{t > C.robot - 0.4 ? ' · robot fleets' : ''}</span><span style={{color: EMB.hot}}>   ·   the largest cities</span></div>{/* text audit: no glyph swatches; each word in its own colour */}
    {PORTS.filter(([n]) => NAMED_PORTS.includes(n)).map(([n, la, lo], i) => { const p = proj([lo, la])!; return <div key={n} style={{position: 'absolute', left: p[0] + 16, top: p[1] + 12,
      fontFamily: F_MACHINE, fontSize: 16, color: '#E8EEF2', background: 'rgba(10,18,28,0.8)', padding: '1px 6px', borderRadius: 4, opacity: fade(t, C.zones + 0.2 + i * 0.05, C.zones + 0.6 + i * 0.05)}}>{n}</div>; })}
    <Caption t="Illustrative: the failure runs' concentration of ownership; port and city locations real, owners and borders invented" o={fade(t, at + 0.3, at + 0.8)} top={240} />
  </AbsoluteFill>;
};

// ======================= P7-007a · "that leverage shrinks every year after 2029. The time to use it is before the laws are written."
// The Gap Ruler, read as leverage: people's leverage (ember band, illustrative) full while the economy needs their work, then
// shrinking year by year from 2029 as the machines take thinking work, then physical work; a bracket from today to 2030: the laws.
const RL = 170, RR = 1750, RY = 640, RX0 = 2026, RX1 = 2042;
const rx = (y: number) => RL + ((y - RX0) / (RX1 - RX0)) * (RR - RL);
const levRaw = (y: number) => (y < 2029 ? 1 : Math.max(0.06, 1 - 0.94 * Math.pow((y - 2029) / 12, 0.8)));
// Geoff 14 Dec (#111): "less sharp, more like the data": the same illustrative curve, Gaussian-smoothed (sigma 0.45 yr) so the bend at
// 2029 and the floor near 2041 have no corners; tabulated every 0.02 yr
const LEV_T = (() => { const out: number[] = []; for (let y = 2026; y <= 2043.0001; y += 0.02) { let a = 0, w = 0;
  for (let d = -1.4; d <= 1.40001; d += 0.05) { const k = Math.exp(-(d * d) / (2 * 0.45 * 0.45)); a += k * levRaw(y + d); w += k; } out.push(a / w); } return out; })();
const lev = (y: number) => { const f = (Math.min(2043, Math.max(2026, y)) - 2026) / 0.02, i = Math.floor(f), u = f - i; return LEV_T[i] + ((LEV_T[Math.min(LEV_T.length - 1, i + 1)] ?? LEV_T[i]) - LEV_T[i]) * u; };
// the crowd inside the leverage: the film's figures (abstract/People), a seeded collage packed in rows
const CROWD = (() => { const r = rng(1137), out: {x: number; y: number; h: number; p: Person}[] = [];
  for (let row = 0; row < 11; row++) for (let x = RL - 20 + (row % 2) * 11; x < RR + 40; x += 21 + r() * 6) out.push({x, y: RY - row * 21 + (r() - 0.5) * 4, h: 26 + r() * 8, p: buildPerson(row * 977 + Math.round(x))});
  return out; })();
export const Leverage: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({shrinks: cue('L137', 'shrinks'), every: cue('L137', 'every'), after: cue('L137', 'after'), nine: cue('L137', 'twenty-nine', 1, true),
    time: cue('L137', 'time'), before: cue('L137', 'before'), laws: cue('L137', 'laws'), written: cue('L137', 'written', 1, true)}), []);
  const head = lerp(2026.9, 2041.5, smooth(u01(t, C.shrinks - 0.2, C.time)));
  const N = 120, pts: string[] = [];
  for (let i = 0; i <= N; i++) { const y = lerp(2026.9, Math.max(2026.95, head), i / N); pts.push(`${rx(y).toFixed(1)},${(RY - 220 * lev(y)).toFixed(1)}`); }
  const band = `M${rx(2026.9)},${RY} L${pts.join(' L')} L${rx(Math.max(2026.95, head))},${RY} Z`;
  const kb = snap(u01(t, C.before - 0.1, C.laws + 0.3));
  const crowd = useCanvas((ctx) => {                                     // the people whose work is the leverage, clipped to its shape
    const pth = new Path2D(band); ctx.save(); ctx.clip(pth);
    for (const f of CROWD) { if (f.x > rx(Math.max(2026.95, head)) + 20) continue; drawPerson(ctx, f.p, t, f.x, f.y, f.h, {alpha: 0.92}); }
    ctx.restore();
  }, [t, head], '');
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g opacity={fade(t, at, at + 0.4)} stroke={WHITE} strokeWidth={1.5}>
        <line x1={RL} x2={RR} y1={RY} y2={RY} strokeOpacity={0.6} />
        {Array.from({length: RX1 - RX0 + 1}, (_, i) => RX0 + i).map((y) => <line key={y} x1={rx(y)} x2={rx(y)} y1={RY - (y % 5 ? 7 : 14)} y2={RY + (y % 5 ? 7 : 14)} strokeOpacity={0.7} />)}
      </g>
      {/* sparkle (#111): people's leverage as a bed of embers, the house colour of human work. The same ember fill, hotter at its
          surface, a slow glowing coal texture inside, and a lit top edge; the area and its height stay the data */}
      <defs>
        <linearGradient id="levHeat" gradientUnits="userSpaceOnUse" x1={0} y1={RY - 220} x2={0} y2={RY}>
          <stop offset="0" stopColor={EMB.ember} /><stop offset="0.5" stopColor={EMB.red} /><stop offset="1" stopColor={EMB.dim} /></linearGradient>
        <filter id="levCoal" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <feTurbulence type="fractalNoise" baseFrequency="0.045 0.09" numOctaves={2} seed={5} />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.7  0 0 0 0 0.28  0 0 0 4 -2.25" /></filter>
        <filter id="levGlow" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        <clipPath id="levClip"><path d={band} /></clipPath>
      </defs>
      <path d={band} fill="url(#levHeat)" opacity={0.92} />

      {/* the yearly steps: one tick per year as it shrinks */}
      {Array.from({length: 12}, (_, i) => 2030 + i).filter((y) => y <= head).map((y) => <line key={y} x1={rx(y)} x2={rx(y)} y1={RY} y2={RY - 220 * lev(y)} stroke="#000" strokeOpacity={0.45} strokeWidth={1} />)}
      <line x1={rx(TODAY)} x2={rx(TODAY)} y1={RY - 280} y2={RY + 20} stroke={WHITE} strokeOpacity={0.55} />
      <line x1={rx(2029)} x2={rx(2029)} y1={RY - 280} y2={RY + 20} stroke={WHITE} strokeOpacity={0.8 * fade(t, C.after, C.nine)} strokeDasharray="6 6" />
      {/* the laws: a bracket from today to 2030 */}
      <g opacity={kb} stroke={WHITE} strokeWidth={2} fill="none">
        <path d={`M${rx(TODAY)},${RY + 120} V${RY + 140} H${rx(TODAY) + (rx(2030) - rx(TODAY)) * kb} V${RY + 120}`} />
      </g>
    </svg>
    {crowd}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs><filter id="levGlow2" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="5" /></filter></defs>
      <polyline points={pts.join(' ')} fill="none" stroke="#FFB070" strokeWidth={6} opacity={0.5} filter="url(#levGlow2)" />
      <polyline points={pts.join(' ')} fill="none" stroke="#FFC48A" strokeWidth={1.6} opacity={0.9} />
    </svg>
    <Head t="People's leverage" sub="the economy still runs on their work · illustrative" o={fade(t, at, at + 0.5)} />
    {[2026, 2030, 2035, 2040].map((y) => <Lab key={y} x={rx(y)} y={RY + 30} t={String(y)} size={20} mono c={MIST} center o={fade(t, at, at + 0.4)} />)}
    <Lab x={rx(TODAY)} y={RY - 318} t="Dec 2026 · today" size={20} mono c={MIST} center o={fade(t, at + 0.2, at + 0.6)} />
    <Lab x={rx(2029) + 14} y={RY - 300} t="2029: shrinks every year after" size={22} mono c={WHITE} o={fade(t, C.after, C.nine + 0.2)} />
    <Lab x={rx(TODAY)} y={RY + 160} t="laws written before 2030" size={34} o={Math.max(kb > 0 ? 0.85 * Math.min(1, kb * 3) : 0, fade(t, C.laws - 0.1, C.written))} />{/* review #111: the bracket is labelled on its entrance */}
    <Caption t="Illustrative: leverage shrinks from 2029, as machines take over much of the office work, and again as they pass people in physical work (around 2040) · 2030: the Pact's domestic laws" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-008 · "Consider writing to whoever represents you with one question: what is your plan for sharing the gains
// from AI before 2030?" The question, word by word on its words, in Archivo; held two seconds. The page breathes (slow push).
const Q = ['What', 'is', 'your', 'plan', 'for', 'sharing', 'the', 'gains', 'from', 'AI', 'before', '2030?'];
export const Question: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const times = useMemo(() => ([['what', 1], ['is', 2], ['your', 1], ['plan', 1], ['for', 1], ['sharing', 1], ['the', 4], ['gains', 1], ['from', 1], ['AI', 1], ['before', 2], ['twenty', 3]] as [string, number][])
    .map(([w, n]) => cue('L137', w, n)), []);
  const lead = cue('L137', 'Consider');
  const k = lerp(1, 1.035, u01(t, at, end));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '40% 50%'}}>
      <div style={{position: 'absolute', left: 160, top: 300, fontFamily: F_MACHINE, fontSize: 26, color: MIST, opacity: fade(t, lead, lead + 0.5)}}>one question, to whoever represents you</div>
      <div style={{position: 'absolute', left: 150, top: 370, width: 1620, fontFamily: F_NARRATOR, fontWeight: 250, fontStretch: '118%', fontSize: 104, lineHeight: 1.12, color: WHITE, letterSpacing: '-0.01em'}}>
        {Q.map((w, i) => <span key={i} style={{opacity: fade(t, times[i] - 0.05, times[i] + 0.2), color: w === '2030?' ? EMB.hot : WHITE}}>{w}{i < Q.length - 1 ? ' ' : ''}</span>)}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// P7-009a treaty, P7-010 lab and P7-011 common ground: ./Civic.tsx (11 Dec, no minds: audit N14).

// P7-013/014 languages: now the real map, ./Languages.tsx (v03).
