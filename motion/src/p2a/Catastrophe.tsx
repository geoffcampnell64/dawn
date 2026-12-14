// P2-010a (78.106 -> 88.29) · L41 "Some of these paths end in catastrophe. In others, a system takes control for what it
// judges to be our own good, perhaps to stop countries from using nuclear weapons on each other." (Review 5, N21)
// 1 · A MINI BURST (the opening's burst language, open/OpenBurst.tsx): one shared circle on black, real photographs of the
//     ways it ends badly, cuts accelerating: cyberattack (a ransom screen), markets, an empty apron in a hazmat suit,
//     a chemical-disaster drill, a city gone dark, a missile in its silo, the bomb. The circle grows as it speeds up and,
//     as in the opening, hands over to the Earth at the same place and size ("In others", 80.75).
// 2 · THE LATTICE (14 Dec, D5 "A then B", replacing the glass bubble and the two launch arcs). Timed on the words (pcue), no warp:
//   "In others, a system"     the data centres light, cool (machine)
//   "takes control"           a cool lattice grows out of them along the real infrastructure: undersea cables, shipping lanes,
//                             long-distance power lines (latticeData.ts: real hops), then low-orbit tracks wrap the planet:
//                             it holds the whole of it by "our own good"
//   "our own good, perhaps"   region by region the cities' warm lights turn the machine's cool colour in a slow wave (Earth
//                             coolWave): the lights stay on, they just aren't ours
//   "nuclear weapons"         the two real launch sites (Dombarovsky, Yumen) light warm, then the lattice closes on them and holds
//                             them still: no arcs, no explosions. Slow, quiet, total, polite.
// Photos: Pixabay Content License (assets/broll/CREDITS.txt; credits in the description, none on screen).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Freeze, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {Earth} from '../earth/Earth';
import {EMB, pcue, smooth, u01} from './kit';
import {CABLES, DATA_CENTRES, LANES, LAUNCH_SITES, LL, ORBITS, POWER} from './latticeData';

const AT = 78.106;
// [file, focus x, focus y (fractions of the photo), hold (frames)]: legible first, quick flashes, the bomb held
const SHOTS: [string, number, number, number][] = [
  ['ransom', 0.5, 0.5, 11], ['ticker', 0.55, 0.5, 9], ['apron', 0.6, 0.55, 9], ['gasmask', 0.5, 0.5, 8],
  ['dark', 0.5, 0.55, 6], ['silo', 0.44, 0.5, 7], ['hbomb', 0.5, 0.47, 14],
];
export const BURST_F = SHOTS.reduce((a, s) => a + s[3], 0);                       // 64 frames = 2.67 s -> 80.77 ("In")
const R_DISC = (H / 2) / Math.tan(25 * Math.PI / 180) * Math.tan(Math.asin(1 / 2.55));   // the Earth's disc (alt 1.55, fov 50)
const D0 = 660, D1 = 2 * R_DISC;                                                     // the circle grows into the Earth's disc
const diam = (f: number) => D0 * Math.pow(D1 / D0, Math.pow(f / BURST_F, 1.4));

const Burst: React.FC = () => {
  const f = useCurrentFrame();
  let acc = 0, idx = 0;
  for (let i = 0; i < SHOTS.length; i++) { idx = i; if (f < acc + SHOTS[i][3]) break; acc += SHOTS[i][3]; }
  const [n, fx, fy] = SHOTS[idx], d = diam(f), k = 1 + 0.02 * (f - acc);              // each photo pushes in a touch
  const iw = 1280, ih = n === 'silo' ? 960 : n === 'hbomb' ? 956 : n === 'gasmask' ? 884 : 853;
  const s = (d * 1.12 * k) / Math.min(iw, ih) * (n === 'hbomb' ? 1.55 : n === 'silo' ? 1.0 : 1.15);
  const w = iw * s, h = ih * s;
  // place the focus at the circle's centre, but keep the circle inside the photo
  const left = Math.min(W / 2 - d / 2, Math.max(W / 2 + d / 2 - w, W / 2 - fx * w)), top = Math.min(H / 2 - d / 2, Math.max(H / 2 + d / 2 - h, H / 2 - fy * h));
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: W / 2 - d / 2, top: H / 2 - d / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden'}}>
      <Img src={staticFile(`p2a/burst/${n}.jpg`)} style={{position: 'absolute', width: w, height: h, left: left - (W / 2 - d / 2), top: top - (H / 2 - d / 2),
        filter: n === 'dark' ? 'brightness(2.1) contrast(1.1)' : 'contrast(1.06) saturate(0.9)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 60px 18px rgba(0,0,0,0.55)', border: '1px solid rgba(245,230,222,0.18)'}} />
    </div>
  </AbsoluteFill>;
};

// the Earth camera of this shot (same maths as earth/Earth.tsx, pitch 0, heading 0), for drawing on the globe
const LAT = 38, LON = 62, ALT = 1.55, DLON = 6, FOV = 50;
const rad = (d: number) => d * Math.PI / 180;
type V3 = [number, number, number];
const unit = (lat: number, lon: number): V3 => [-Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.cos(rad(lon))];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const camAt = (u: number) => {
  const e = u * u * (3 - 2 * u) * 0.5 + u * 0.5, N = unit(LAT, LON + DLON * e);
  const north = norm([0 - N[0] * N[1], 1 - N[1] * N[1], 0 - N[2] * N[1]]), fwd: V3 = [-N[0], -N[1], -N[2]];
  const right = norm(cross(fwd, north)), up = norm(cross(right, fwd));
  return {pos: [N[0] * (1 + ALT), N[1] * (1 + ALT), N[2] * (1 + ALT)] as V3, fwd, right, up};
};
const project = (c: ReturnType<typeof camAt>, p: V3) => {
  const v: V3 = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]], z = dot(v, c.fwd), tf = Math.tan(rad(FOV / 2));
  return {x: W / 2 + (dot(v, c.right) / z) / (tf * W / H) * W / 2, y: H / 2 - (dot(v, c.up) / z) / tf * H / 2};
};
// a route: its hops joined by great circles, sampled every ~0.6 deg, each sample with the time the lattice reaches it
const slerp = (A: V3, B: V3, u: number, r = 1): V3 => { const om = Math.acos(Math.max(-1, Math.min(1, dot(A, B)))), s = Math.sin(om) || 1, k1 = Math.sin((1 - u) * om) / s, k2 = Math.sin(u * om) / s;
  return [(A[0] * k1 + B[0] * k2) * r, (A[1] * k1 + B[1] * k2) * r, (A[2] * k1 + B[2] * k2) * r]; };
type Route = {pts: V3[]; reach: number[]; kind: 'cable' | 'lane' | 'power'};
const DC = DATA_CENTRES.map(([la, lo]) => unit(la, lo));
const distDC = (p: V3) => Math.min(...DC.map((d) => Math.acos(Math.max(-1, Math.min(1, dot(p, d))))));
const ROUTES: Route[] = (() => {
  const out: Route[] = [];
  const add = (hops: LL[], kind: Route['kind']) => { const pts: V3[] = [];
    for (let i = 0; i + 1 < hops.length; i++) { const A = unit(...hops[i]), B = unit(...hops[i + 1]), n = Math.max(2, Math.ceil(Math.acos(Math.min(1, dot(A, B))) / rad(0.6)));
      for (let k = i ? 1 : 0; k <= n; k++) pts.push(slerp(A, B, k / n)); }
    out.push({pts, reach: [], kind}); };
  CABLES.forEach((h) => add(h, 'cable')); LANES.forEach((h) => add(h, 'lane')); POWER.forEach((h) => add(h, 'power'));
  // reach: the lattice spreads FROM the data centres ALONG each route: a route is entered at its point nearest a data centre and
  // grows both ways from there (distance along the route + that point's distance from the data centre)
  out.forEach((r) => { const d0 = r.pts.map(distDC); let m = 0; d0.forEach((d, i) => { if (d < d0[m]) m = i; });
    let acc = d0[m]; r.reach[m] = acc;
    for (let i = m + 1; i < r.pts.length; i++) { acc += Math.acos(Math.min(1, dot(r.pts[i - 1], r.pts[i]))); r.reach[i] = acc; }
    acc = d0[m]; for (let i = m - 1; i >= 0; i--) { acc += Math.acos(Math.min(1, dot(r.pts[i + 1], r.pts[i]))); r.reach[i] = acc; } });
  const mx = Math.max(...out.flatMap((r) => r.reach)); out.forEach((r) => { r.reach = r.reach.map((x) => x / mx); });
  return out;
})();
// low-orbit tracks (r = 1.09 Earth radii, ~570 km): circle with inclination i and ascending node at lon L
const ORB_R = 1.09;
const orbitPt = (inc: number, node: number, th: number): V3 => {
  const x0 = Math.cos(th), y0 = Math.sin(th) * Math.sin(rad(inc)), z0 = Math.sin(th) * Math.cos(rad(inc));   // in the node frame: x along the node
  const N = unit(0, node), E = unit(0, node + 90), U: V3 = [0, 1, 0];                                        // node dir, 90 deg east, north pole
  return [(N[0] * x0 + U[0] * y0 + E[0] * z0) * ORB_R, (N[1] * x0 + U[1] * y0 + E[1] * z0) * ORB_R, (N[2] * x0 + U[2] * y0 + E[2] * z0) * ORB_R];
};
const COOL = '#8FD6EE', COOL_HI = '#DFF6FF';
// visible: a surface point faces the camera; a point above the surface is not behind the globe
const facing = (c: ReturnType<typeof camAt>, p: V3) => { const k = dot(p, c.pos) - 1; return k > 0 ? Math.min(1, k / 0.25) : 0; };
const clear = (c: ReturnType<typeof camAt>, p: V3) => {
  const d: V3 = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]], L = Math.hypot(...d), u: V3 = [d[0] / L, d[1] / L, d[2] / L];
  const b = dot(c.pos, u), cc = dot(c.pos, c.pos) - 1, disc = b * b - cc; if (disc <= 0) return 1;
  const t0 = -b - Math.sqrt(disc); return t0 > 0 && t0 < L ? 0 : 1;
};

const Lattice: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const c = useMemo(() => ({others: pcue('L41', 'others'), takes: pcue('L41', 'takes'), control: pcue('L41', 'control'), good: pcue('L41', 'good'),
    nuc: pcue('L41', 'nuclear'), weap: pcue('L41', 'weapons'), each: pcue('L41', 'each')}), []);
  const nodeA = smooth(u01(t, c.others + 0.25, c.others + 0.9));                    // "a system": the data centres light
  const grow = u01(t, c.takes - 0.25, c.good - 0.1);                                 // the ground lattice: from "takes" to "good"
  const orb = u01(t, c.control, c.good + 0.9);                                       // the orbit tracks close round the planet
  const wave = u01(t, c.good - 0.2, c.nuc + 0.3);                                    // the lights change hands
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const cam = camAt(f / Math.max(1, Math.round(dur * FPS) - 1));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
    // the ground lattice: each route drawn up to where the lattice has reached; a brighter front where it is still growing
    const front = grow * 1.04;
    ROUTES.forEach((r) => {
      const w = r.kind === 'power' ? 1.4 : r.kind === 'cable' ? 1.5 : 1.2, base = r.kind === 'lane' ? 0.5 : 0.68;
      for (let i = 1; i < r.pts.length; i++) {
        const re = Math.max(r.reach[i], r.reach[i - 1]); if (re > front) continue;
        const v = Math.min(facing(cam, r.pts[i]), facing(cam, r.pts[i - 1])); if (v <= 0) continue;
        const a = project(cam, r.pts[i - 1]), b = project(cam, r.pts[i]), hot = Math.max(0, 1 - (front - re) / 0.05);
        ctx.globalAlpha = v * (base + 0.45 * hot); ctx.strokeStyle = hot > 0.3 ? COOL_HI : COOL; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    });
    // the orbit tracks: each grows from its start phase until it closes; the part behind the Earth is hidden
    if (orb > 0) ORBITS.forEach(([inc, node, ph], k) => {
      const len = 2 * Math.PI * Math.min(1, Math.max(0, orb * 1.4 - k * 0.035)); if (len <= 0) return;
      const n = Math.ceil(len / rad(1.5)); let prev: V3 | null = null;
      ctx.lineWidth = 1; ctx.strokeStyle = COOL;
      for (let i = 0; i <= n; i++) { const p = orbitPt(inc, node, rad(ph) + (len * i) / n);
        if (prev) { const v = clear(cam, p) * clear(cam, prev); if (v > 0) { const a = project(cam, prev), b = project(cam, p); ctx.globalAlpha = 0.42; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        prev = p; }
      // one satellite on each closed track, moving slowly
      if (len >= 2 * Math.PI - 0.01) { const p = orbitPt(inc, node, rad(ph) + (t - c.good) * 0.08 + k); if (clear(cam, p)) { const q = project(cam, p); ctx.globalAlpha = 0.9; ctx.fillStyle = COOL_HI; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); } }
    });
    // the data centres: small cool squares, the lattice's roots
    if (nodeA > 0) DC.forEach((p) => { const v = facing(cam, p); if (v <= 0) return; const q = project(cam, p);
      ctx.globalAlpha = nodeA * v * 0.22; ctx.fillStyle = COOL; ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 6.283); ctx.fill();
      ctx.globalAlpha = nodeA * v; ctx.fillStyle = COOL_HI; ctx.fillRect(q.x - 2.5, q.y - 2.5, 5, 5); });
    // "nuclear weapons": the launch sites light warm, then the lattice closes on them and holds them still
    ctx.globalCompositeOperation = 'source-over';
    LAUNCH_SITES.forEach((ll, i) => {
      const on = smooth(u01(t, c.nuc - 0.05 + 0.12 * i, c.nuc + 0.35 + 0.12 * i)); if (on <= 0) return;
      const p = unit(...ll), q = project(cam, p), hold = smooth(u01(t, c.weap + 0.1 + 0.1 * i, c.each + 0.1 + 0.1 * i));
      const breathe = 1 + 0.25 * Math.sin((t - c.nuc) * 7) * (1 - hold);              // alive, then held still
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 26 * breathe); g.addColorStop(0, 'rgba(255,170,110,0.85)'); g.addColorStop(1, 'rgba(228,108,38,0)');
      ctx.globalAlpha = on; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 26 * breathe, 0, 6.283); ctx.fill();
      ctx.fillStyle = EMB.hot; ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, 6.283); ctx.fill();
      if (hold > 0) {
        // tethers to the nearest lattice points, then a cool square closes round the site
        const near = ROUTES.flatMap((r) => r.pts).map((pp) => [Math.acos(Math.min(1, dot(pp, p))), pp] as [number, V3]).sort((a, b) => a[0] - b[0]);
        const picks: V3[] = []; for (const [, pp] of near) { if (picks.every((x) => Math.acos(Math.min(1, dot(x, pp))) > rad(6))) picks.push(pp); if (picks.length === 3) break; }
        ctx.globalAlpha = 0.8 * hold; ctx.strokeStyle = COOL; ctx.lineWidth = 1.2;
        picks.forEach((pp) => { const e = project(cam, pp); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + (q.x - e.x) * hold, e.y + (q.y - e.y) * hold); ctx.stroke(); });
        const s = 40 - 22 * hold; ctx.globalAlpha = 0.95 * hold; ctx.strokeStyle = COOL_HI; ctx.lineWidth = 1.6; ctx.strokeRect(q.x - s / 2, q.y - s / 2, s, s);
      }
    });
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  // the lights change hands: three waves from the lattice's densest roots (Europe, the Gulf, China's hubs), a beat apart
  const W0: LL[] = [[50.5, 7.0], [25.5, 51.0], [34.0, 110.0]];
  const coolWave = W0.map(([lat, lon], i) => ({lat, lon, r: wave <= 0 ? -1 : Math.max(0, (wave - 0.12 * i) / (1 - 0.24)) * 110}));
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={LAT} lon={LON} alt={ALT} pitch={0} heading={0} decl={-20} sunLon={-120} dLon={DLON} grade={0.1} lights={1.7} fov={FOV} coolWave={coolWave} />
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
  </AbsoluteFill>;
};

export const Catastrophe: React.FC<{at: number; dur: number}> = ({at = AT, dur}) => {
  const f = useCurrentFrame();
  // the burst plays its 64 frames unchanged, spread to end on "In others" (it was warped onto the old take before)
  const inAt = pcue('L41', 'others') - 0.16, bF = Math.max(1, Math.round((inAt - at) * FPS)), gDur = dur - bF / FPS;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={bF}><Freeze frame={Math.min(BURST_F - 0.001, f * BURST_F / bF)}><Burst /></Freeze></Sequence>
    <Sequence from={bF} durationInFrames={Math.round(gDur * FPS)}><Lattice at={at + bF / FPS} dur={gDur} /></Sequence>
  </AbsoluteFill>;
};
