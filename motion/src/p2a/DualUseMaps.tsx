// P2A dual-use v2 (review 7 batch 4; docs/design_p2a_dualuse_v2.md). Two map shots on real ground:
//  C2Battle     P2-019c "Drone swarms could fight faster than people can follow." A command-and-control screen (Lattice /
//               Gotham class) over real relief, rivers and roads; NATO APP-6 unit symbols; hostile swarms as clustered tracks
//               with heading vectors; the front line moves; the event feed outruns the operators.
//  SeaGiuk      P2-019d "networks of sensors that find every submarine would weaken nuclear deterrence." A bathymetric
//               chart of the GIUK gap / Norwegian Sea / Barents approach; seabed arrays and cable sensing switch on; every
//               submarine's area of uncertainty collapses to a held track; a contact card shows the sonar picture and (14 Dec) a real
//               clip of a submarine surfaced through Arctic ice (Geoff's F34).
// Grounds: tools/data/p2a_dualuse_data.py (public/p2a/c2_base.jpg, sea_base.jpg; c2map.json, seamap.json).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {Caption, EMB, WHITE, DRIFT, pcue, rng, smooth, snap, u01} from './kit';
import c2 from './c2map.json';
import sm from './seamap.json';

const F_BLUE = '#6FC8F0', H_RED = '#FF5A4A', PANEL = 'rgba(9,12,15,0.86)', RULE = 'rgba(175,183,194,0.22)', DIM = '#8C96A3';
const mono = (size: number, color = WHITE, extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F_MACHINE, fontSize: size, color, whiteSpace: 'nowrap', ...extra});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// Catmull-Rom through points -> SVG path
const spline = (p: number[][]) => {
  if (p.length < 2) return '';
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

// =====================================================================================================================
// C2Battle
// =====================================================================================================================
const X = (lon: number) => (lon - c2.lon0) / (c2.lon1 - c2.lon0) * W, Y = (lat: number) => (c2.lat1 - lat) / (c2.lat1 - c2.lat0) * H;
const TOWNS: [string, number, number][] = [['Amberg', 11.858, 49.445], ['Schwandorf', 12.110, 49.326], ['Nabburg', 12.180, 49.454], ['Burglengenfeld', 12.041, 49.205],
  ['Kallmünz', 11.961, 49.160], ['Hohenfels', 11.848, 49.204], ['Neunburg v. W.', 12.386, 49.347], ['Roding', 12.520, 49.195], ['Cham', 12.655, 49.226],
  ['Regenstauf', 12.130, 49.124], ['Bodenwöhr', 12.300, 49.271]];
const RIVERS: [string, number, number, number][] = [['Naab', 12.072, 49.268, -62], ['Vils', 11.905, 49.33, -58], ['Regen', 12.40, 49.163, 8]];
// the front: friendly forward line (blue) with the enemy's (red) just east of it. A = 06:30, B = after the swarm strike
const FRONT_A = [[12.44, 49.56], [12.37, 49.45], [12.33, 49.37], [12.30, 49.29], [12.27, 49.21], [12.22, 49.13], [12.19, 49.03]];
const FRONT_B = [[12.42, 49.56], [12.33, 49.45], [12.17, 49.385], [12.05, 49.31], [12.03, 49.24], [12.12, 49.16], [12.18, 49.03]];
type Unit = {s: 'F' | 'H'; k: string; e: string; id: string; a: [number, number]; b?: [number, number]; hit?: number};
const UNITS: Unit[] = [
  {s: 'F', k: 'mech', e: 'II', id: '1-12', a: [12.20, 49.40], b: [12.08, 49.42]},
  {s: 'F', k: 'arm', e: 'II', id: '2-12', a: [12.19, 49.31], b: [11.98, 49.33], hit: 1},
  {s: 'F', k: 'inf', e: 'II', id: '3-12', a: [12.15, 49.22], b: [11.98, 49.24], hit: 3},
  {s: 'F', k: 'mech', e: 'II', id: '4-12', a: [12.12, 49.13], b: [12.06, 49.14]},
  {s: 'F', k: 'art', e: 'II', id: '5-12', a: [11.98, 49.37], b: [11.90, 49.38]},
  {s: 'F', k: 'ad', e: 'I', id: 'A/6', a: [12.02, 49.27], b: [11.93, 49.27], hit: 2},
  {s: 'F', k: 'uas', e: 'I', id: 'UAS/12', a: [11.94, 49.20]},
  {s: 'F', k: 'recon', e: 'I', id: 'C/1-7', a: [12.24, 49.47], b: [12.16, 49.47]},
  {s: 'F', k: 'mech', e: 'X', id: '12 BDE', a: [11.92, 49.30]},
  {s: 'H', k: 'arm', e: 'II', id: '41', a: [12.42, 49.36], b: [12.24, 49.33]},
  {s: 'H', k: 'mech', e: 'II', id: '43', a: [12.40, 49.25], b: [12.17, 49.25]},
  {s: 'H', k: 'inf', e: 'II', id: '44', a: [12.46, 49.45], b: [12.40, 49.44]},
  {s: 'H', k: 'art', e: 'II', id: '45', a: [12.60, 49.31], b: [12.52, 49.31]},
  {s: 'H', k: 'uas', e: 'II', id: '47 UAS', a: [12.66, 49.40]},
  {s: 'H', k: 'uas', e: 'II', id: '48 UAS', a: [12.70, 49.17]},
  {s: 'H', k: 'mech', e: 'X', id: '4 BDE', a: [12.74, 49.29]},
];
// swarms: start lon/lat, aim lon/lat, launch (s after Drone), flight time, member count, side
type Swarm = {id: string; s: 'F' | 'H'; a: [number, number]; b: [number, number]; t0: number; dt: number; n: number; tgt?: number};
const SWARMS: Swarm[] = [
  {id: 'H-07', s: 'H', a: [12.88, 49.36], b: [12.19, 49.31], t0: -0.25, dt: 1.45, n: 56, tgt: 1},
  {id: 'H-09', s: 'H', a: [12.88, 49.22], b: [12.02, 49.27], t0: 0.05, dt: 1.55, n: 48, tgt: 5},
  {id: 'H-11', s: 'H', a: [12.86, 49.47], b: [12.20, 49.40], t0: 0.45, dt: 1.4, n: 40},
  {id: 'H-12', s: 'H', a: [12.88, 49.15], b: [12.15, 49.22], t0: 0.7, dt: 1.35, n: 52, tgt: 2},
  {id: 'H-14', s: 'H', a: [12.86, 49.30], b: [11.98, 49.37], t0: 1.15, dt: 1.4, n: 44},
  {id: 'H-15', s: 'H', a: [12.88, 49.40], b: [12.00, 49.43], t0: 1.75, dt: 1.5, n: 50},
  {id: 'H-16', s: 'H', a: [12.88, 49.26], b: [11.96, 49.22], t0: 2.0, dt: 1.4, n: 46},
  {id: 'F-03', s: 'F', a: [11.94, 49.20], b: [12.40, 49.22], t0: 0.55, dt: 1.6, n: 30},
  {id: 'F-04', s: 'F', a: [11.94, 49.20], b: [12.44, 49.43], t0: 1.0, dt: 1.5, n: 26},
];
const SYM_F = (k: string, x: number, y: number, c: string, o: number, fill: string) => {
  const w = 38, h = 26, l = x - w / 2, tp = y - h / 2;
  return <g opacity={o}>
    <rect x={l} y={tp} width={w} height={h} fill={fill} stroke={c} strokeWidth={2.2} />
    {icon(k, x, y, w, h, c)}
  </g>;
};
const SYM_H = (k: string, x: number, y: number, c: string, o: number, fill: string) => {
  const r = 22;
  return <g opacity={o}>
    <path d={`M${x},${y - r} L${x + r},${y} L${x},${y + r} L${x - r},${y} Z`} fill={fill} stroke={c} strokeWidth={2.2} />
    {icon(k, x, y, 26, 18, c)}
  </g>;
};
// APP-6 main icons (land units + unmanned aircraft), drawn inside the frame
const icon = (k: string, x: number, y: number, w: number, h: number, c: string) => {
  const l = x - w / 2, r = x + w / 2, t = y - h / 2, b = y + h / 2;
  const sw = {stroke: c, strokeWidth: 1.8, fill: 'none'};
  switch (k) {
    case 'inf': return <path d={`M${l},${t} L${r},${b} M${r},${t} L${l},${b}`} {...sw} />;
    case 'arm': return <ellipse cx={x} cy={y} rx={w * 0.32} ry={h * 0.26} {...sw} />;
    case 'mech': return <g><path d={`M${l},${t} L${r},${b} M${r},${t} L${l},${b}`} {...sw} /><ellipse cx={x} cy={y} rx={w * 0.32} ry={h * 0.26} {...sw} /></g>;
    case 'art': return <circle cx={x} cy={y} r={3.6} fill={c} />;
    case 'recon': return <path d={`M${l},${b} L${r},${t}`} {...sw} />;
    case 'ad': return <path d={`M${x - w * 0.36},${b} Q${x},${t - h * 0.1} ${x + w * 0.36},${b}`} {...sw} />;
    case 'uas': return <path d={`M${x - w * 0.36},${y - 2} L${x},${y + h * 0.3} L${x + w * 0.36},${y - 2} M${x - w * 0.36},${y - 2} L${x - w * 0.16},${y - 2} M${x + w * 0.36},${y - 2} L${x + w * 0.16},${y - 2}`} {...sw} />;
    default: return null;
  }
};
const ECH = (e: string, x: number, y: number, c: string, o: number) => <text x={x} y={y} fill={c} opacity={o} fontFamily={F_MACHINE} fontSize={14} textAnchor="middle" fontWeight={700}>{e}</text>;

// event feed: deterministic rows, the arrival rate climbs past what an operator can acknowledge
const FEED_TPL = ['{S} SWARM {N} UAS  HDG {H}', 'TRK {T}  NEW  UAS  ALT {A} M', '{U}  CONTACT  REQ FIRES', 'AUTO-ENGAGE  {F} > {S}', 'EW  GNSS JAMMING  SECTOR {Q}',
  'TRK {T}  LOST', 'IMPACT  GRID {G}', '{S} CROSSED PL AMBER', 'C-UAS  {U}  ENGAGING', 'TRK {T}  MERGE > {S}', 'RADAR {Q}  SATURATED', '{U}  WITHDRAWING'];
const buildFeed = (T0: number, T1: number) => {
  const r = rng(1207), ev: {t: number; s: string; hot: boolean}[] = []; let t = T0 - 0.6;
  while (t < T1) {
    const k = u01(t, T0 + 0.2, T1 - 0.9); t += lerp(0.16, 0.022, Math.pow(k, 0.6)) * (0.6 + r() * 0.8);
    const tpl = FEED_TPL[Math.floor(r() * FEED_TPL.length)];
    const s = tpl.replace('{S}', `H-${String(7 + Math.floor(r() * 8)).padStart(2, '0')}`).replace('{N}', String(30 + Math.floor(r() * 30))).replace('{H}', String(240 + Math.floor(r() * 40)))
      .replace('{T}', String(4000 + Math.floor(r() * 900))).replace('{A}', String(60 + Math.floor(r() * 200))).replace('{U}', ['B/2-12', 'A/3-12', 'C/1-12', 'A/6'][Math.floor(r() * 4)])
      .replace('{F}', `F-0${3 + Math.floor(r() * 2)}`).replace('{Q}', String(1 + Math.floor(r() * 9))).replace('{G}', `33U UQ ${String(Math.floor(r() * 99)).padStart(2, '0')}${String(Math.floor(r() * 99)).padStart(2, '0')}`);
    ev.push({t, s, hot: /IMPACT|CONTACT|SATURATED|LOST/.test(s)});
  }
  return ev;
};

export const C2Battle: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const T_DR = pcue('L45', 'Drone'), T_FA = pcue('L45', 'faster'), T_FOL = pcue('L45', 'follow');
  const feed = useMemo(() => buildFeed(at, at + dur + 0.5), [at, dur]);
  const members = useMemo(() => SWARMS.map((s, i) => { const r = rng(400 + i); return [...Array(s.n).keys()].map(() => { const a = r() * 6.283, d = Math.sqrt(r()) * 34; return [Math.cos(a) * d * 1.5, Math.sin(a) * d, r() * 6.283, 0.8 + r() * 0.4]; }); }), []);
  const shift = smooth(u01(t, T_DR + 0.9, T_FOL + 0.25));
  const front = FRONT_A.map((p, i) => [X(lerp(p[0], FRONT_B[i][0], shift)), Y(lerp(p[1], FRONT_B[i][1], shift))]);
  const ghost = FRONT_A.map((p) => [X(p[0]), Y(p[1])]);
  const k = 1 + 0.03 * (f / FPS) / dur;                         // slow push toward the break-in
  // swarm state at time t
  const sw = SWARMS.map((s, i) => { const p = u01(t, T_DR + s.t0, T_DR + s.t0 + s.dt); const e = p * p * (3 - 2 * p) * 0.35 + p * 0.65;
    const x = lerp(X(s.a[0]), X(s.b[0]), e), y = lerp(Y(s.a[1]), Y(s.b[1]), e), ang = Math.atan2(Y(s.b[1]) - Y(s.a[1]), X(s.b[0]) - X(s.a[0]));
    const arrived = t - (T_DR + s.t0 + s.dt); return {s, i, x, y, ang, on: t > T_DR + s.t0 && arrived < 0.35, fade: 1 - u01(arrived, 0, 0.35), arrived}; });
  const hitAt = (u: number) => { const s = SWARMS.find((q) => q.tgt === u); return s ? T_DR + s.t0 + s.dt : 1e9; };
  const shown = feed.filter((e) => e.t <= t);
  const acked = Math.max(0, Math.floor((t - at) / 0.55));                 // what the duty officers can acknowledge
  const unack = Math.max(0, shown.length - acked);
  const clock = 6 * 3600 + 41 * 60 + 2 + (t - at) * 120;
  const hms = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}Z`;
  const ROW = 27, rows = shown.slice(-26).reverse();
  return <AbsoluteFill style={{background: '#14181c', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: `${X(12.15)}px ${Y(49.30)}px`}}>
      <Img src={staticFile('p2a/c2_base.jpg')} style={{width: W, height: H}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* graticule, 0.1 deg */}
        {[...Array(13).keys()].map((i) => { const lon = 11.6 + i * 0.1; return <line key={`gx${i}`} x1={X(lon)} y1={0} x2={X(lon)} y2={H} stroke="rgba(210,220,230,0.07)" strokeWidth={1} />; })}
        {[...Array(5).keys()].map((i) => { const lat = 49.1 + i * 0.1; return <line key={`gy${i}`} x1={0} y1={Y(lat)} x2={W} y2={Y(lat)} stroke="rgba(210,220,230,0.07)" strokeWidth={1} />; })}
        {[...Array(9).keys()].map((i) => { const lon = 12.0 + i * 0.1; return <text key={`gl${i}`} x={X(lon) + 4} y={76} fill="rgba(210,220,230,0.45)" fontFamily={F_MACHINE} fontSize={13}>{lon.toFixed(1)}°E</text>; })}
        {/* sensor coverage: friendly radar fans (cool), hostile EW bubble */}
        {[[11.96, 49.40, 0, 0.30], [11.90, 49.19, 10, 0.27]].map(([lon, lat, rot, rr], i) => { const cx = X(lon), cy = Y(lat), R = rr / (c2.lat1 - c2.lat0) * H;
          const a0 = (rot - 50) * Math.PI / 180, a1 = (rot + 50) * Math.PI / 180;
          return <g key={`rad${i}`}><path d={`M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`} fill="rgba(111,200,240,0.07)" stroke="rgba(111,200,240,0.35)" strokeWidth={1.2} />
            <path d={`M${cx},${cy} L${cx + R * Math.cos(a0 + 1.745 * ((t * 0.9 + i * 0.4) % 1))},${cy + R * Math.sin(a0 + 1.745 * ((t * 0.9 + i * 0.4) % 1))}`} stroke="rgba(111,200,240,0.55)" strokeWidth={1.5} />
            <rect x={cx - 6} y={cy - 6} width={12} height={12} fill="#0c1116" stroke={F_BLUE} strokeWidth={1.6} />
            <text x={cx - 10} y={cy + 24} fill={F_BLUE} fontFamily={F_MACHINE} fontSize={13} textAnchor="end">RADAR {i + 1}</text></g>; })}
        <ellipse cx={X(12.33)} cy={Y(49.29)} rx={150} ry={118} fill="rgba(255,90,74,0.06)" stroke="rgba(255,90,74,0.38)" strokeWidth={1.2} />
        <text x={X(12.33) + 30} y={Y(49.29) - 100} fill="rgba(255,120,100,0.8)" fontFamily={F_MACHINE} fontSize={13}>EW · GNSS JAMMING</text>
        {/* towns + rivers + highways */}
        {TOWNS.map(([n, lon, lat]) => <g key={n}><rect x={X(lon) - 4} y={Y(lat) - 4} width={8} height={8} fill="#C9CED4" opacity={0.85} />
          <text x={X(lon) + 9} y={Y(lat) + 5} fill="#D5DADF" opacity={0.85} fontFamily={F_NARRATOR} fontSize={17} fontWeight={500}>{n}</text></g>)}
        {RIVERS.map(([n, lon, lat, rot]) => <text key={n} transform={`translate(${X(lon)},${Y(lat)}) rotate(${rot})`} fill="#7FB4DA" fontFamily={F_NARRATOR} fontStyle="italic" fontSize={17} letterSpacing={2}>{n}</text>)}
        {[['A93', 12.098, 49.39], ['A6', 11.99, 49.455]].map(([n, lon, lat]) => <g key={n as string}><rect x={X(lon as number) - 18} y={Y(lat as number) - 11} width={36} height={22} rx={4} fill="#2b4f8c" stroke="#d8dde3" strokeWidth={1.2} />
          <text x={X(lon as number)} y={Y(lat as number) + 5} fill="#fff" fontFamily={F_NARRATOR} fontSize={13} fontWeight={700} textAnchor="middle">{n}</text></g>)}
        {/* front: earlier position kept as a thin trace, current FLOT (blue) with the enemy line (red) just east */}
        <path d={spline(ghost)} fill="none" stroke="rgba(235,238,242,0.6)" strokeWidth={2.4} opacity={u01(shift, 0.02, 0.2)} />
        <text x={ghost[2][0] + 14} y={ghost[2][1] + 4} fill="rgba(235,238,242,0.8)" fontFamily={F_MACHINE} fontSize={14} opacity={u01(shift, 0.1, 0.4)}>FLOT 06:41Z</text>
        <path d={spline(front.map(([x, y]) => [x + 9, y]))} fill="none" stroke={H_RED} strokeWidth={3.2} opacity={0.9} />
        <path d={spline(front)} fill="none" stroke={F_BLUE} strokeWidth={3.6} />
        <text x={front[0][0] - 16} y={102} fill={F_BLUE} fontFamily={F_MACHINE} fontSize={15} textAnchor="end">FLOT</text>
        {/* axis of advance, once the line gives */}
        <g opacity={0.5 * u01(shift, 0.15, 0.5)}>
          <path d={`M${X(12.50)},${Y(49.30)} Q${X(12.30)},${Y(49.33)} ${X(lerp(12.25, 12.08, shift))},${Y(49.30)}`} fill="none" stroke={H_RED} strokeWidth={20} strokeOpacity={0.35} />
          <path d={`M${X(lerp(12.25, 12.08, shift)) - 34},${Y(49.30)} l36,-30 l0,60 Z`} fill={H_RED} fillOpacity={0.6} />
        </g>
        {/* units */}
        {UNITS.map((u, i) => { const m = u.b ? shift : 0; const x = X(lerp(u.a[0], (u.b ?? u.a)[0], m)), y = Y(lerp(u.a[1], (u.b ?? u.a)[1], m));
          const hit = u.hit !== undefined ? u01(t, hitAt(u.hit), hitAt(u.hit) + 0.2) : 0; const c = u.s === 'F' ? F_BLUE : H_RED;
          const fill = u.s === 'F' ? 'rgba(111,200,240,0.22)' : 'rgba(255,90,74,0.22)';
          return <g key={`u${i}`}>
            {u.s === 'F' ? SYM_F(u.k, x, y, c, 1 - 0.45 * hit, fill) : SYM_H(u.k, x, y, c, 1, fill)}
            {ECH(u.e, x, y - (u.s === 'F' ? 18 : 27), c, 1)}
            <text x={x - (u.s === 'F' ? 25 : 28)} y={y + 5} fill={c} fontFamily={F_MACHINE} fontSize={13} textAnchor="end">{u.id}</text>
            {hit > 0 && <g><circle cx={x} cy={y} r={20 + 40 * hit} fill="none" stroke="#FFD2A0" strokeOpacity={1 - hit * 0.8} strokeWidth={2.5} />
              <path d={`M${x - 22},${y - 16} L${x + 22},${y + 16} M${x + 22},${y - 16} L${x - 22},${y + 16}`} stroke="#FFD2A0" strokeWidth={2.4} opacity={hit} /></g>}
          </g>; })}
        {/* swarms: clustered tracks with heading vectors */}
        {sw.map(({s, i, x, y, ang, on, fade}) => { if (!on) return null; const c = s.s === 'F' ? F_BLUE : H_RED, ca = Math.cos(ang), sa = Math.sin(ang);
          return <g key={`s${i}`} opacity={fade}>
            {members[i].map(([dx, dy, ph, sp], j) => { const jx = dx + 5 * Math.sin(t * 7 * sp + ph), jy = dy + 5 * Math.cos(t * 6 * sp + ph * 1.3);
              const px = x + jx * ca - jy * sa, py = y + jx * sa + jy * ca;
              return <g key={j}><line x1={px} y1={py} x2={px - ca * 16} y2={py - sa * 16} stroke={c} strokeOpacity={0.35} strokeWidth={1.2} />
                <path d={`M${px + ca * 5},${py + sa * 5} L${px - ca * 3 - sa * 3.4},${py - sa * 3 + ca * 3.4} L${px - ca * 3 + sa * 3.4},${py - sa * 3 - ca * 3.4} Z`} fill={c} /></g>; })}
            <ellipse cx={x} cy={y} rx={66} ry={46} transform={`rotate(${ang * 57.3} ${x} ${y})`} fill="none" stroke={c} strokeOpacity={0.55} strokeWidth={1.4} />
            <line x1={x + ca * 66} y1={y + sa * 66} x2={x + ca * 150} y2={y + sa * 150} stroke={c} strokeWidth={2} />
            <rect x={x - 70} y={y - 84} width={150} height={38} fill="rgba(8,10,12,0.78)" stroke={c} strokeOpacity={0.6} strokeWidth={1} />
            <text x={x - 62} y={y - 68} fill={c} fontFamily={F_MACHINE} fontSize={13} fontWeight={700}>SWARM {s.id}</text>
            <text x={x - 62} y={y - 52} fill={c} fontFamily={F_MACHINE} fontSize={12}>{s.n} UAS · 160 KM/H</text>
          </g>; })}
        {/* strikes on arrival */}
        {sw.map(({x, y, arrived, s, i}) => arrived > 0 && arrived < 0.8 && <circle key={`h${i}`} cx={x} cy={y} r={14 + 90 * arrived} fill="none" stroke={s.s === 'F' ? F_BLUE : '#FFD2A0'} strokeOpacity={1 - arrived / 0.8} strokeWidth={2} />)}
      </svg>
    </AbsoluteFill>
    {/* ---- UI chrome (not pushed) ---- */}
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 52, background: 'rgba(8,10,12,0.9)', borderBottom: `1px solid ${RULE}`}}>
      <div style={{position: 'absolute', left: 48, top: 13, ...mono(20, WHITE)}}>COMMON OPERATING PICTURE <span style={{color: DIM}}>· EXERCISE · SECTOR NAAB</span></div>
      <div style={{position: 'absolute', left: 676, top: 11, ...mono(24, WHITE)}}>{hms(clock)}</div>
      <div style={{position: 'absolute', right: 40, top: 17, ...mono(14, '#C9C2B6')}}>Illustrative exercise: fictional forces, real terrain (Upper Palatinate, DE) · relief SRTM · roads Natural Earth · NATO APP-6</div>
    </div>
    <div style={{position: 'absolute', left: 40, top: 70, width: 430, height: 790, background: PANEL, border: `1px solid ${RULE}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 18, top: 14, ...mono(17, DIM)}}>EVENT FEED</div>
      <div style={{position: 'absolute', left: 18, top: 40, ...mono(15, DIM)}}>EVENTS <span style={{color: WHITE}}>{shown.length}</span>  ·  ACKNOWLEDGED <span style={{color: EMB.hot}}>{Math.min(acked, shown.length)}</span></div>
      <div style={{position: 'absolute', left: 18, top: 70, ...mono(30, unack > 12 ? EMB.hot : WHITE), opacity: u01(t, T_FA - 0.2, T_FA + 0.1)}}>{unack} UNREAD</div>
      <div style={{position: 'absolute', left: 0, top: 116, width: 430, height: 1, background: RULE}} />
      {rows.map((e, i) => { const age = t - e.t; return <div key={`${e.t}`} style={{position: 'absolute', left: 18, top: 126 + i * ROW, ...mono(14, e.hot ? '#FFB49A' : '#C9D1D9'), opacity: Math.min(1, age / 0.08) * (1 - i / 30),
        background: age < 0.25 ? 'rgba(111,200,240,0.16)' : 'transparent', width: 400}}>
        <span style={{color: DIM}}>{hms(6 * 3600 + 41 * 60 + 2 + (e.t - at) * 120).slice(0, 8)}</span>  {e.s}</div>; })}
    </div>
    <div style={{position: 'absolute', left: 500, top: 826, width: 1380, height: 40, background: PANEL, border: `1px solid ${RULE}`}}>
      <div style={{position: 'absolute', left: 14, top: 10, ...mono(15, DIM)}}>REPLAY ×120</div>
      {[...Array(7).keys()].map((i) => <div key={i} style={{position: 'absolute', left: 160 + i * 180, top: 10, ...mono(13, DIM)}}>06:{41 + i}</div>)}
      <div style={{position: 'absolute', left: 160 + ((clock - (6 * 3600 + 41 * 60)) / 60) * 180, top: 0, width: 2, height: 40, background: DRIFT}} />
    </div>
  </AbsoluteFill>;
};

// =====================================================================================================================
// SeaGiuk
// =====================================================================================================================
const L0 = sm.lon0 * Math.PI / 180, P0 = sm.lat0 * Math.PI / 180;
const prj = (lon: number, lat: number): [number, number] => {
  const l = lon * Math.PI / 180 - L0, p = lat * Math.PI / 180;
  const k = Math.sqrt(2 / (1 + Math.sin(P0) * Math.sin(p) + Math.cos(P0) * Math.cos(p) * Math.cos(l)));
  return [sm.cx + sm.R * k * Math.cos(p) * Math.sin(l) / sm.kmpx, sm.cy - sm.R * k * (Math.cos(P0) * Math.sin(p) - Math.sin(P0) * Math.cos(p) * Math.cos(l)) / sm.kmpx];
};
// labels (Natural Earth marine names; land in caps)
const SEAS: [string, number, number, number][] = [['NORWEGIAN SEA', 3, 69.0, 0], ['GREENLAND SEA', -6, 75.2, -8], ['BARENTS SEA', 36, 73.2, 12], ['DENMARK STRAIT', -26.5, 66.6, 38],
  ['NORTH ATLANTIC', -22, 60.2, 0], ['ICELAND SEA', -13, 69.3, 0]];
const LANDS: [string, number, number][] = [['GREENLAND', -34, 67.4], ['ICELAND', -18.6, 64.9], ['NORWAY', 13.5, 64.4], ['SVALBARD', 17, 78.4], ['KOLA', 36, 67.6], ['FAROE IS.', -6.9, 62.4]];
// sensor network: seabed arrays across the gaps; cables used as acoustic sensors (fibre DAS)
const ARRAYS: [number, number][][] = [
  [[-31, 67.2], [-27, 66.2], [-24, 65.6]],                                   // Greenland - Iceland
  [[-14, 64.6], [-10, 63.4], [-7, 62.2]],                                   // Iceland - Faroes
  [[-6.6, 61.8], [-3, 60.8], [-1.2, 60.4]],                                 // Faroes - Shetland
  [[19.5, 70.6], [19.2, 72.6], [19.0, 74.3], [16.0, 76.4]],                 // North Cape - Bear Island - Svalbard (Bear Gap)
  [[8, 63.5], [11, 66.5], [14.5, 68.8], [18.0, 70.0]],                      // off the Norwegian coast
];
const CABLES: [number, number][][] = [
  [[-21.9, 63.8], [-15, 63.0], [-7.0, 62.0], [-3.5, 59.0]],                // Iceland - Faroes - Scotland
  [[16.1, 69.3], [16.8, 72.5], [15.6, 78.2]],                              // Norway - Svalbard
  [[-22.5, 64.0], [-30, 62.6], [-42, 60.6]],                               // Iceland - Greenland
];
// submarines: where they are, which way they go; class and track number for the held label
type Sub = {cls: string; trk: string; lon: number; lat: number; hd: number; held: number};
const SUBS: Sub[] = [
  {cls: 'SSBN', trk: 'T0412', lon: 34, lat: 73.8, hd: 250, held: 0.10},
  {cls: 'SSBN', trk: 'T0415', lon: 22, lat: 75.6, hd: 200, held: 0.30},
  {cls: 'SSN', trk: 'T0420', lon: 12, lat: 71.0, hd: 230, held: 0.42},
  {cls: 'SSBN', trk: 'T0431', lon: -2, lat: 72.4, hd: 260, held: 0.55},
  {cls: 'SSN', trk: 'T0436', lon: -9, lat: 63.6, hd: 215, held: 0.66},
  {cls: 'SSN', trk: 'T0441', lon: -25, lat: 66.9, hd: 225, held: 0.76},
  {cls: 'SSGN', trk: 'T0447', lon: 4, lat: 66.2, hd: 205, held: 0.86},
];
// a ballistic-missile submarine in profile (generic: long cylindrical hull, sail forward, raised missile deck, cruciform tail)
const subProfile = (L: number) => {
  const h = L / 12.5, x0 = -L / 2;
  return `M${x0},0 C${x0},${-h * 0.62} ${x0 + h * 0.5},${-h / 2} ${x0 + h * 1.6},${-h / 2} L${x0 + L * 0.24},${-h / 2} L${x0 + L * 0.27},${-h * 1.75} L${x0 + L * 0.34},${-h * 1.75}` +
    ` L${x0 + L * 0.36},${-h * 0.72} L${x0 + L * 0.66},${-h * 0.72} L${x0 + L * 0.70},${-h / 2} L${x0 + L * 0.86},${-h * 0.36} L${x0 + L * 0.95},${-h * 0.95} L${x0 + L * 0.975},${-h * 0.95}` +
    ` L${x0 + L * 0.965},${-h * 0.12} L${x0 + L},0 L${x0 + L * 0.965},${h * 0.12} L${x0 + L * 0.975},${h * 0.85} L${x0 + L * 0.95},${h * 0.85} L${x0 + L * 0.86},${h * 0.36}` +
    ` L${x0 + h * 1.6},${h / 2} C${x0 + h * 0.5},${h / 2} ${x0},${h * 0.62} ${x0},0 Z`;
};
export const SeaGiuk: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const T_NET = pcue('L45', 'networks'), T_SEN = pcue('L45', 'sensors'), T_FIND = pcue('L45', 'find', 3), T_SUB = pcue('L45', 'submarine'), T_WEAK = pcue('L45', 'weaken'), T_DET = pcue('L45', 'deterrence');
  const arrOn = (i: number) => snap(u01(t, T_NET + 0.05 + i * 0.13, T_NET + 0.45 + i * 0.13));
  const cabOn = (i: number) => smooth(u01(t, T_SEN + i * 0.12, T_SEN + 0.6 + i * 0.12));
  const cover = smooth(u01(t, T_SEN, T_SUB + 0.4));                                 // detection zones widen
  const heldAt = (s: Sub) => lerp(T_FIND - 0.1, T_SUB + 0.55, s.held);
  const nHeld = SUBS.filter((s) => t > heldAt(s) + 0.25).length;
  const k = 1 + 0.025 * (f / FPS) / dur;
  const card = SUBS[0], [cx0, cy0] = prj(card.lon, card.lat);
  const cardOn = smooth(u01(t, heldAt(card) + 0.3, heldAt(card) + 0.7));
  const lof = useMemo(() => { const r = rng(77); return [...Array(10).keys()].map(() => [r(), 0.3 + r() * 0.7]); }, []);
  return <AbsoluteFill style={{background: '#0b1a26', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '52% 40%'}}>
      <Img src={staticFile('p2a/sea_base.jpg')} style={{width: W, height: H}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {/* named seas and lands */}
        {SEAS.map(([n, lon, lat, rot]) => { const [x, y] = prj(lon, lat); return <text key={n} transform={`translate(${x},${y}) rotate(${rot})`} fill="#9CC3DA" fillOpacity={0.62} fontFamily={F_NARRATOR} fontStyle="italic" fontSize={22} letterSpacing={6} textAnchor="middle">{n}</text>; })}
        {LANDS.map(([n, lon, lat]) => { const [x, y] = prj(lon, lat); return <text key={n} x={x} y={y} fill="#D6D2CA" fillOpacity={0.7} fontFamily={F_NARRATOR} fontSize={18} fontWeight={600} letterSpacing={4} textAnchor="middle">{n}</text>; })}
        {(() => { const [x, y] = prj(-12.5, 63.7); return <text x={x} y={y} fill="#9CC3DA" fillOpacity={0.55} fontFamily={F_MACHINE} fontSize={15} letterSpacing={2} transform={`rotate(-24 ${x} ${y})`}>GIUK GAP</text>; })()}
        {/* detection zones: broad soft bands either side of each array, widening */}
        {ARRAYS.map((a, i) => { const pts = a.map(([lo, la]) => prj(lo, la)); const o = arrOn(i);
          return <g key={`z${i}`} opacity={o}>
            <path d={spline(pts)} fill="none" stroke="rgba(63,178,212,0.13)" strokeWidth={40 + 210 * cover} strokeLinecap="round" strokeLinejoin="round" />
            <path d={spline(pts)} fill="none" stroke="rgba(63,178,212,0.10)" strokeWidth={20 + 90 * cover} strokeLinecap="round" strokeLinejoin="round" />
          </g>; })}
        {CABLES.map((c, i) => { const pts = c.map(([lo, la]) => prj(lo, la)); const o = cabOn(i);
          return <g key={`c${i}`}><path d={spline(pts)} fill="none" stroke="rgba(220,226,232,0.35)" strokeWidth={1.6} />
            <path d={spline(pts)} fill="none" stroke={DRIFT} strokeWidth={2.4} opacity={o} />
            <path d={spline(pts)} fill="none" stroke="rgba(63,178,212,0.12)" strokeWidth={10 + 120 * cover} strokeLinecap="round" opacity={o} /></g>; })}
        {ARRAYS.map((a, i) => { const pts = a.map(([lo, la]) => prj(lo, la)); const o = arrOn(i); const seg: number[][] = [];
          for (let j = 0; j < pts.length - 1; j++) for (let q = 0; q < 6; q++) seg.push([lerp(pts[j][0], pts[j + 1][0], q / 6), lerp(pts[j][1], pts[j + 1][1], q / 6)]);
          seg.push(pts[pts.length - 1]);
          return <g key={`a${i}`} opacity={o}><path d={spline(pts)} fill="none" stroke={DRIFT} strokeWidth={3} />
            {seg.map(([x, y], q) => <rect key={q} x={x - 4} y={y - 4} width={8} height={8} fill="#062030" stroke={DRIFT} strokeWidth={1.6} />)}</g>; })}
        {/* submarines: uncertainty areas collapse to held tracks */}
        {SUBS.map((s, i) => { const [x, y] = prj(s.lon, s.lat); const hd = (s.hd - 90) * Math.PI / 180; const drift = (t - at) * 6;
          const px = x + Math.cos(hd) * drift, py = y + Math.sin(hd) * drift; const h = smooth(u01(t, heldAt(s), heldAt(s) + 0.35));
          const rx = lerp(150, 16, h), ry = lerp(95, 12, h);
          return <g key={`s${i}`}>
            <ellipse cx={px + (1 - h) * 30} cy={py - (1 - h) * 14} rx={rx} ry={ry} fill={`rgba(230,225,215,${0.07 * (1 - h)})`} stroke="rgba(230,225,215,0.45)" strokeOpacity={1 - 0.6 * h} strokeWidth={1.3} />
            {h < 0.5 && <text x={px + 30} y={py - 14 + 6} fill="rgba(230,225,215,0.6)" fontFamily={F_MACHINE} fontSize={16} textAnchor="middle">?</text>}
            <g opacity={h}>
              {/* APP-6 subsurface frame (hostile: lower half diamond) with the submarine icon */}
              <path d={`M${px - 30},${py - 2} L${px},${py + 26} L${px + 30},${py - 2}`} fill="none" stroke={WHITE} strokeWidth={2.4} />
              <path d={subProfile(52)} transform={`translate(${px},${py - 8}) scale(${Math.cos(hd) < 0 ? -1 : 1},1)`} fill={WHITE} />
              <line x1={px} y1={py} x2={px + Math.cos(hd) * 58} y2={py + Math.sin(hd) * 58} stroke={WHITE} strokeWidth={1.6} />
              <rect x={px + 28} y={py - 30} width={112} height={40} fill="rgba(5,14,22,0.82)" stroke={DRIFT} strokeOpacity={0.7} strokeWidth={1} />
              <text x={px + 36} y={py - 13} fill={WHITE} fontFamily={F_MACHINE} fontSize={14} fontWeight={700}>{s.cls}</text>
              <text x={px + 36} y={py + 3} fill={DRIFT} fontFamily={F_MACHINE} fontSize={12}>{s.trk} · HELD</text>
            </g>
            {t > heldAt(s) && t < heldAt(s) + 0.5 && <circle cx={px} cy={py} r={18 + 120 * u01(t, heldAt(s), heldAt(s) + 0.5)} fill="none" stroke={DRIFT} strokeOpacity={1 - u01(t, heldAt(s), heldAt(s) + 0.5)} strokeWidth={2} />}
          </g>; })}
        {/* the card's leader */}
        <line x1={cx0 + 140} y1={cy0 - 10} x2={1458} y2={540} stroke={DRIFT} strokeOpacity={0.6 * cardOn} strokeWidth={1.4} />
      </svg>
    </AbsoluteFill>
    {/* legend of the network (top-left, as the parts come on) */}
    <div style={{position: 'absolute', left: 84, top: 46, width: 700, height: 268, background: 'rgba(5,12,18,0.88)', border: '1px solid rgba(63,178,212,0.25)'}} />
    <div style={{position: 'absolute', left: 110, top: 64, ...mono(26, WHITE)}}>a sensor network over the sea lanes</div>
    {[['seabed hydrophone arrays', T_NET + 0.1, 'box'], ['undersea cables listening as microphones', T_SEN, 'line'], ['fused by AI into tracks', T_FIND, 'held']].map(([l, a, kind], i) =>
      <div key={i} style={{position: 'absolute', left: 110, top: 112 + i * 36, ...mono(21, '#CFE7F2'), opacity: u01(t, a as number, (a as number) + 0.3)}}>
        <span style={{display: 'inline-block', width: 26, height: kind === 'line' ? 3 : 12, marginRight: 14, verticalAlign: 'middle', background: kind === 'held' ? 'transparent' : DRIFT, border: kind === 'held' ? `2px solid ${WHITE}` : 'none'}} />{l}</div>)}
    <div style={{position: 'absolute', right: 48, top: 46, width: 250, height: 128, background: 'rgba(5,12,18,0.88)', border: '1px solid rgba(63,178,212,0.25)'}} />
    <div style={{position: 'absolute', right: 64, top: 60, textAlign: 'right'}}>
      <div style={{...mono(18, '#9CC3DA')}}>SUBMARINES HELD</div>
      <div style={{...mono(64, nHeld === SUBS.length ? DRIFT : WHITE), lineHeight: 1.1}}>{nHeld} / {SUBS.length}</div>
    </div>
    {/* contact card: the held SSBN, a real picture of a found submarine, its sonar picture (LOFAR waterfall with its tonals), a profile.
        14 Dec: the card grew upward (top 520 -> 450, clear of the KOLA label) for Geoff's supplied clip F34 (USS Toledo surfaced through Arctic ice; credit in the
        description only), conformed 30 -> 24 fps by playing every frame (public/p2a/sub_ice.mp4); it starts as the card arrives. */}
    <div style={{position: 'absolute', left: 1458, top: 450, width: 410, height: 382, background: 'rgba(5,12,18,0.92)', border: `1px solid ${DRIFT}`, opacity: cardOn, transform: `translateY(${(1 - cardOn) * 16}px)`}}>
      <div style={{position: 'absolute', left: 14, top: 10, ...mono(17, WHITE)}}>CONTACT {card.trk} · SSBN</div>
      <div style={{position: 'absolute', left: 14, top: 34, ...mono(13, '#9CC3DA')}}>DEPTH 160 M · 6 KN · HDG {card.hd} · CLASSIFIED 0.97</div>
      <div style={{position: 'absolute', left: 14, top: 58, width: 382, height: 215, overflow: 'hidden', background: '#020b10', outline: '1px solid rgba(63,178,212,0.4)'}}>
        <Sequence from={Math.round((heldAt(card) + 0.3 - at) * FPS)} layout="none">
          <OffthreadVideo src={staticFile('p2a/sub_ice.mp4')} muted trimBefore={24} style={{width: 382, height: 215, objectFit: 'cover'}} />
        </Sequence>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 30, background: 'linear-gradient(180deg, rgba(2,11,16,0) 0%, rgba(2,11,16,0.78) 100%)'}} />
        <div style={{position: 'absolute', left: 8, bottom: 6, ...mono(11, '#DCEBF2'), textShadow: '0 1px 3px rgba(0,0,0,0.95)'}}>REFERENCE · A SUBMARINE SURFACED THROUGH ARCTIC ICE</div>
      </div>
      <svg width={410} height={100} style={{position: 'absolute', left: 0, top: 280}}>
        <rect x={14} y={4} width={250} height={72} fill="#020b10" stroke="rgba(63,178,212,0.4)" />
        {[...Array(30).keys()].map((r) => { const age = r; return lof.map(([fx, a], j) => <rect key={`${r}_${j}`} x={14 + fx * 248} y={4 + r * 2.4} width={2.2} height={2.4}
          fill={DRIFT} opacity={a * (0.35 + 0.65 * Math.abs(Math.sin(t * 3 + j + age * 0.3)) ) * Math.min(1, (t - heldAt(card)) * 24 / Math.max(1, age + 1))} />); })}
        <text x={14} y={92} fill="#9CC3DA" fontFamily={F_MACHINE} fontSize={12}>LOFAR · 0–400 HZ · TONALS MATCHED</text>
        <path d={subProfile(112)} transform="translate(336,44) scale(1,1.25)" fill="#C9D4DC" />
        <text x={336} y={74} fill="#9CC3DA" fontFamily={F_MACHINE} fontSize={12} textAnchor="middle">PROFILE MATCH</text>
      </svg>
    </div>
    <div style={{position: 'absolute', left: 90, top: 770, padding: '12px 20px', background: 'rgba(5,12,18,0.82)', ...mono(30, WHITE), opacity: u01(t, T_WEAK - 0.1, T_WEAK + 0.3)}}>
      A hidden submarine guarantees a second strike. <span style={{color: EMB.hot, opacity: u01(t, T_DET - 0.15, T_DET + 0.25)}}>A found one does not.</span></div>
    <Caption top={234} maxW={660} t="Illustrative · bathymetry: GEBCO/ETOPO via AWS Terrain Tiles · coast and sea names: Natural Earth · symbols: NATO APP-6 · 'transparent oceans': ANU National Security College (2020)" />
  </AbsoluteFill>;
};
