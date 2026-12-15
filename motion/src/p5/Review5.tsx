// P5 · Geoff's Review 5 (11 Dec), items N55-N63: the new shots of L105-L109. Real pictures first; the two code shots are pictures
// of things (a zone filling with halls, production lines), not charts. Warm = people, cool = machines.
//  P5-002  N55  a tower going up, a crew fitting facade panels (Pixabay 37179)            replaces the rural slab pour
//  P5-004  N56  Jebel Ali port and its free zone from the ISS (NASA iss073e0247372, PD) = "today"; then (batch 3, Geoff: "both")
//               P5-004b the future zone "in this version": (14 Dec) Geoff's Midjourney still as a satellite mosaic assembling (code)
//  P5-005a N57  (batch 3) a 5-axis machining centre cutting a railway wheel (Pixabay 78332): machines making machine parts
//               (replaced the precast factory hall going up: a building going up must be a high-rise)
//  P5-005b N57  (batch 3) a technician wiring and testing a machine's control cabinet (Pixabay 159674) (replaced the chain hoist)
//  P5-007  N58  Capacity: halls rising inside the plot of people's physical work (simulation, units on screen)
//  P5-008  N59  Lines: production lines multiply, one robot every 32 s -> 15 every second (simulation + OICA cars)
//  P5-010  N61  (batch 3) rush hour at a Manhattan crossing (Pixabay 173335) under the Gap Ruler (was Pixabay 36510)
//  P5-013  N63  a carer at work (Pixabay 229071): the dividend and the job guarantee      replaces the thinking-work graph
//  P5-023a G3   shredded circuit boards (Pixabay 140076)                                 replaces the drone shot of a scrap yard
// Credits: description only (G2). Sources: docs/sources_P5.md, Review 5 section.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SimTag} from '../lib/SimTag';
import {THINK_LABEL, THINK_X} from '../lib/series';
import labour from '../data/labour.json';
import {drawRobot, ROBOT_KINDS, RobotKind, RobotPal} from './robots';
import {Caption, Clip, COOL, COOL_E, EMB, F_MACHINE, Floor, H, Head, Label, LINE, MIST, STEEL, Svg, T, W, WHITE, cue, fade, hash, lerp, smooth, snap, u01, useCanvas, useT} from './kit';

type P = {at: number};
const F: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#000'}}>{children}</AbsoluteFill>;
// one Label at a time, crossfading on cues: [start, text, sub?]
const Steps: React.FC<{s: number; steps: [number, string, string?][]; end?: number; tr?: boolean}> = ({s, steps, end = 1e9, tr}) => <>
  {steps.map(([t, l, sub], i) => { const nx = i + 1 < steps.length ? steps[i + 1][0] : end;
    return <Label key={i} t={l} sub={sub} tr={tr} o={fade(s, t - 0.15, t + 0.25) * (1 - fade(s, nx - 0.35, nx - 0.05))} />; })}
</>;

// ======================= P5-002 · N55 "people still do most of the world's physical work" =======================
// 14 Dec labels audit: the label (it repeated the narration) and its Floor shade are removed
export const HighRise: React.FC<P> = () =>
  <F><Clip src="p5/highrise.mp4" push={0.04} origin="45% 45%" />{/* G1 exception: under the card exit (cardout/CardExit), kept as approved */}</F>;

// ======================= P5-004 · N56 special economic zones at deepwater ports: Jebel Ali from the ISS =======================
// Real photo, real geography (G7): the port basins and container terminals, and behind them the grid of Jebel Ali Free Zone, one of
// the largest port-side free zones. A slow push into the zone; two place names with hairline leaders, then the phrase labels.
const ZO: [number, number] = [930, 620];                             // push origin (frame px)
// batch 3 (Geoff: "both"; G9): the real zone is "today" up to "where the rules…" (cut ZONE_CUT); the future zone "in this version"
// follows (ZoneFuture: since 14 Dec the Midjourney still as a satellite mosaic). Phrase labels sit top-left, out of the subtitle band.
export const ZONE_CUT = cue('L105', 'where') - 0.07;
const TopSteps: React.FC<{s: number; steps: [number, string, string?][]; end?: number}> = ({s, steps, end = 1e9}) => <>
  {steps.map(([t, l, sub], i) => { const nx = i + 1 < steps.length ? steps[i + 1][0] : end;
    const o = fade(s, t - 0.15, t + 0.25) * (1 - fade(s, nx - 0.35, nx - 0.05));
    return <div key={i} style={{position: 'absolute', left: 110, top: 70, opacity: o}}>
      <div style={{fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 46, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{l}</div>
      {sub && <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#E8DCCB', marginTop: 6, textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>{sub}</div>}
    </div>; })}
</>;
export const Zone: React.FC<P> = ({at}) => {
  const s = useT(at), tZ = cue('L105', 'special');
  const k = 1.0 + 0.08 * smooth(u01(s, at, ZONE_CUT));
  return <F>
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Img src={staticFile('p5/jebelali.jpg')} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${k})`, transformOrigin: `${ZO[0]}px ${ZO[1]}px`}} />
    </AbsoluteFill>
    <Floor o={0.9} from={62} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 16%, rgba(0,0,0,0) 30%)'}} />
    {/* 14 Dec labels audit: the two place pins and "special economic zones" are removed; "today: Jebel Ali, Dubai" is kept (context) */}
    <div style={{position: 'absolute', left: 110, top: 70, opacity: fade(s, tZ - 0.15, tZ + 0.25), fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300,
      fontStretch: '125%', fontSize: 34, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>today: Jebel Ali, Dubai</div>
    <Caption credit t="NASA / ISS" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} />{/* v8 credits (audit I2): trimmed, bottom-left */}
  </F>;
};
// 14 Dec: the future zone = Geoff's Midjourney V9 still (assets/mj_v9/sez_satellite.png, Lanczos to 2400 px: public/p5/sez_mosaic.jpg),
// built in code as a satellite mosaic assembling (Geoff: "as though the satellite is taking multiple shots of it during its orbit and
// the images have been stitched together"). Five along-track swaths, tilted like a near-polar ground track, come in pass by pass
// (the port side first, three quarters read at the cut, so the frame opens on picture, the open sea fourth), one per phrase beat (cue() on vo/P5/words.json); each is a separate pass: its own tiny misregistration (rotation, offset), its own
// exposure and colour balance, a thin seam, and a scan edge sweeping it north to south. The middle swath first arrives under thin
// cloud; on "zone" a clear re-pass sweeps over it. A very slow overall push. On-screen metadata: one small mono line (the pass).
const SW_TH = 11 * Math.PI / 180, SW_C = Math.cos(SW_TH), SW_S = Math.sin(SW_TH);
const SW_U = W * SW_C + H * SW_S, SW_V0 = -W * SW_S, SW_V1 = H * SW_C, SW_H = SW_V1 - SW_V0 + 160, SW_VC = (SW_V0 + SW_V1) / 2, SW_SP = SW_U / 5;
type Pass = {i: number; t0: number; f: string; d: number; dx: number; dy: number; cloud?: boolean; tag: string};
const PASS_DUR = 1.1;
const Swath: React.FC<{p: Pass; s: number}> = ({p, s}) => {
  const k = (s - p.t0) / PASS_DUR; if (k <= 0) return null;
  const pr = Math.min(1, k), ext = p.i === 0 ? -70 : p.i === 4 ? 70 : 0;           // the edge swaths reach past the frame
  const u = SW_SP * (p.i + 0.5) + ext / 2, w = SW_SP + 26 + Math.abs(ext);
  const cx = u * SW_C - SW_VC * SW_S, cy = u * SW_S + SW_VC * SW_C, L = cx - w / 2, Tp = cy - SW_H / 2;
  return <div style={{position: 'absolute', left: L, top: Tp, width: w, height: SW_H, overflow: 'hidden', transform: `rotate(${SW_TH + p.d * Math.PI / 180}rad)`,
    clipPath: `inset(0 0 ${(1 - pr) * 100}% 0)`}}>
    <div style={{position: 'absolute', left: -L, top: -Tp, width: W, height: H, transform: `rotate(${-SW_TH}rad) translate(${p.dx}px, ${p.dy}px)`, transformOrigin: `${cx}px ${cy}px`}}>
      <Img src={staticFile('p5/sez_mosaic.jpg')} style={{width: W, height: H, objectFit: 'cover', filter: p.f}} />
    </div>
    {p.cloud && <>
      <svg width={w} height={SW_H} style={{position: 'absolute', inset: 0}}>
        <filter id={`cl${p.i}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0032 0.0055" numOctaves={5} seed={17} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.94  0 0 0 0 0.96  1.9 0 0 0 -0.62" />
        </filter>
        <rect width={w} height={SW_H} filter={`url(#cl${p.i})`} opacity={0.82} />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(214,220,228,0.14)'}} />
    </>}
    {/* the seam: a thin dark line down each long edge of the swath */}
    <div style={{position: 'absolute', left: 0, top: 0, width: 1.5, height: SW_H, background: 'rgba(6,8,10,0.55)'}} />
    <div style={{position: 'absolute', right: 0, top: 0, width: 1.5, height: SW_H, background: 'rgba(6,8,10,0.4)'}} />
    {/* the scan edge, with a faint sheen on the freshly read rows behind it */}
    {k < 1 && <>
      <div style={{position: 'absolute', left: 0, width: w, top: pr * SW_H - 70, height: 70, background: 'linear-gradient(180deg, rgba(225,238,250,0) 0%, rgba(225,238,250,0.13) 100%)'}} />
      <div style={{position: 'absolute', left: 0, width: w, top: pr * SW_H - 1, height: 2, background: 'rgba(232,242,252,0.9)'}} />
    </>}
  </div>;
};
export const ZoneFuture: React.FC<P> = ({at}) => {
  const s = useT(at), tW = cue('L105', 'weeks'), tPow = cue('L105', 'power');
  const tR = cue('L105', 'rules'), tA = cue('L105', 'advance'), tAp = cue('L105', 'approvals'), tZn = cue('L105', 'zone', 2);   // #1 is 'zones' (cue matches prefixes)
  const passes: Pass[] = [
    {i: 1, t0: at - 0.85, f: 'brightness(0.95) contrast(1.05) saturate(1.04) hue-rotate(-4deg)', d: 0.18, dx: 3, dy: -2, tag: 'pass 1'},
    {i: 2, t0: tR - 0.1, f: 'brightness(1.08) contrast(0.84) saturate(0.8)', d: -0.22, dx: -4, dy: 3, cloud: true, tag: 'pass 2 · cloud'},
    {i: 3, t0: tA - 0.15, f: 'brightness(1.05) contrast(0.96) saturate(0.9) sepia(0.06)', d: 0.12, dx: 2, dy: 4, tag: 'pass 3'},
    {i: 0, t0: tAp - 0.1, f: 'brightness(1.03) contrast(0.98) saturate(0.94)', d: 0, dx: 0, dy: 0, tag: 'pass 4'},
    {i: 4, t0: tW - 0.05, f: 'brightness(0.97) contrast(1.03) hue-rotate(-2deg)', d: -0.15, dx: -3, dy: -1, tag: 'pass 5'},
    {i: 2, t0: tZn - 0.1, f: 'brightness(0.99) contrast(1.02) hue-rotate(3deg)', d: 0.05, dx: 1, dy: -3, tag: 'pass 6 · clear'},
  ];
  const cur = passes.filter((p) => s >= p.t0).pop() ?? passes[0];
  const k = 1 + 0.045 * u01(s, at, at + 6.5);                                         // the slow push, linear
  return <F>
    <AbsoluteFill style={{background: '#07090B', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 46%'}}>
        {passes.map((p, j) => <Swath key={j} p={p} s={s} />)}
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 16%, rgba(0,0,0,0) 30%)'}} />
    <div style={{position: 'absolute', right: 64, top: 74, fontFamily: F_MACHINE, fontSize: 17, letterSpacing: '0.06em', color: '#D6DDE3', opacity: 0.9,
      textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.6)'}}>{cur.tag}</div>
    {/* 14 Dec labels audit: the three phrase labels are removed; their "in this version" marker becomes the SIMULATION tag */}
    <SimTag at={0.1} busy />
  </F>;
};

// ======================= P5-005a/b · N57 "What those zones build first is more factories … starts production" =======================
// 14 Dec labels audit: the labels and their Floor are removed; "early 2030s, in this version" becomes the SIMULATION tag on "cell"
export const Hall: React.FC<P> = ({at}) => { const tC = cue('L107', 'cell');
  return <F><Clip src="p5/factory_r6_s24.mp4" push={0} origin="45% 55%" /><SimTag at={Math.max(0, tC - at - 0.2)} busy /></F>; };
export const Install: React.FC<P> = () => <F><Clip src="p5/install_r6_s24.mp4" push={0} origin="55% 40%" /><SimTag at={0} busy /></F>;

// ======================= P5-007 · N58 "capacity in the zones doubles roughly every year" =======================
// Grounded in the simulation (../data/labour.json = data/wargame_labour_by_year.csv, wargame v5 Pact run 4316, 1 Jan of each year):
// physical work done by machines, trillion hours a year: 2036 0.299 · 2037 0.880 · 2038 2.122 · 2039 4.545 (x2.9, x2.4, x2.1),
// set inside the plot of people's own physical work in 2039 (6.844). 1 hall = 50 billion hours a year, so the halls are counted, not
// drawn to taste: 6 · 18 · 42 · 91 halls of 136 plots. Isometric site plan: the warm ground is people's work; cool halls rise on it.
const LB = labour as {year: number; human_physical_Thr: number; robot_physical_Thr: number}[];
const yr = (y: number) => LB.find((r) => r.year === y)!;
const HALL = 0.05;                                                     // trillion hours a year per hall
const CAP_YEARS = [2036, 2037, 2038, 2039];
const NC = 17, NR = 8;                                                 // 136 plots = 6.8 trillion hours
const ISO = {a: 44, b: 22, ox: 960 - 4.5 * 44, oy: 340};  // (G9, 11 Dec (2): smaller and lower so the plot ends above y 890) screen = (ox + (c - r) a, oy + (c + r) b)
const iso = (c: number, r: number, z = 0): [number, number] => [ISO.ox + (c - r) * ISO.a, ISO.oy + (c + r) * ISO.b - z];
export const Capacity: React.FC<P> = ({at}) => {
  const s = useT(at);
  const land = [cue('L107', 'same'), cue('L107', 'machines', 2), cue('L107', 'thirties', 2), cue('L107', 'doubles')];
  const N = CAP_YEARS.map((y) => Math.round(yr(y).robot_physical_Thr / HALL));
  const ppl = yr(2039).human_physical_Thr;
  // halls standing at time s: each year's new halls rise over 0.9 s, front-to-back
  const k = land.filter((t) => s >= t).length;                         // years landed
  const order = useMemo(() => { const o: [number, number][] = []; for (let c = 0; c < NC; c++) for (let r = NR - 1; r >= 0; r--) o.push([c, r]); return o; }, []);
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#060504'; ctx.fillRect(0, 0, W, H);
    // the warm plot: people's physical work
    const g = fade(s, at + 0.2, at + 1.0);
    const P0 = iso(0, 0), P1 = iso(NC, 0), P2 = iso(NC, NR), P3 = iso(0, NR);
    ctx.globalAlpha = g; ctx.beginPath(); [P0, P1, P2, P3].forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
    ctx.fillStyle = 'rgba(222,83,30,0.24)'; ctx.fill(); ctx.strokeStyle = EMB.hot; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(228,108,38,0.32)'; ctx.lineWidth = 1;                                     // plot lines (solid hairlines)
    for (let c = 1; c < NC; c++) { const a = iso(c, 0), b = iso(c, NR); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let r = 1; r < NR; r++) { const a = iso(0, r), b = iso(NC, r); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // the halls: plot i belongs to the first year whose count exceeds i
    const halls: {c: number; r: number; h: number}[] = [];
    order.forEach(([c, r], i) => {
      const y = N.findIndex((n) => n > i); if (y < 0) return; const prev = y ? N[y - 1] : 0;
      const t0 = land[y] + 0.9 * (i - prev) / Math.max(1, N[y] - prev); const h = snap((s - t0) / 0.5); if (h <= 0) return;
      halls.push({c, r, h});
    });
    halls.sort((p, q) => (p.c + p.r) - (q.c + q.r));                                                    // back to front
    for (const {c, r, h} of halls) {
      const m = 0.1, Z = 40 * h, x0 = c + m, x1 = c + 1 - m, y0 = r + m, y1 = r + 1 - m;
      const A = iso(x0, y1), B = iso(x1, y1), C = iso(x1, y0), D = iso(x0, y0);                       // ground corners (front = y1 side)
      const up = (p: [number, number]): [number, number] => [p[0], p[1] - Z];
      ctx.globalAlpha = 1;
      const quad = (pts: [number, number][], fill: string) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
      quad([A, B, up(B), up(A)], '#1d5f78');                                                           // front-left wall
      quad([B, C, up(C), up(B)], '#2b84a3');                                                           // front-right wall
      const ridgeA = iso(x0, (y0 + y1) / 2, Z + 10 * h), ridgeB = iso(x1, (y0 + y1) / 2, Z + 10 * h);
      quad([up(A), up(B), ridgeB, ridgeA], '#6fd0ee');                                                 // roof, front pitch
      quad([up(D), up(C), ridgeB, ridgeA], '#4fb3d6');                                                 // roof, back pitch
      ctx.strokeStyle = COOL_E; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ridgeA[0], ridgeA[1]); ctx.lineTo(ridgeB[0], ridgeB[1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [s]);
  const Ly = k > 0 ? CAP_YEARS[k - 1] : CAP_YEARS[0], v = yr(Ly).robot_physical_Thr;
  const [lx, ly] = iso(0, 0);
  return <F>
    {canvas}
    <Svg>
      <g opacity={fade(s, at + 0.6, at + 1.2)}><line x1={lx + 4} y1={ly - 4} x2={lx + 60} y2={ly - 60} stroke={EMB.hot} strokeWidth={1.2} />
        <T x={lx + 68} y={ly - 92} t="people's physical work" size={28} c={EMB.hot} /><T x={lx + 68} y={ly - 62} t={`${ppl.toFixed(1)} trillion hours a year`} size={20} c={EMB.hot} mono /></g>
      <g opacity={fade(s, land[0] + 0.4, land[0] + 0.9)}><T x={110} y={250} t="1 hall = 50 billion hours of physical work a year" size={21} c={COOL_E} mono /></g>
    </Svg>
    <Head t="Machine capacity for physical work" sub="world total; the zones lead · simulation, in this version" o={fade(s, at + 0.1, at + 0.6)} />
    <SimTag at={0.6} />{/* review_dataviz #88 */}
    {/* 14 Dec labels audit: the closing "roughly doubling every year" state is removed; the year / value read-out stays */}
    {k > 0 && <Label t={`${Ly} · ${v < 1 ? v.toFixed(2) : v.toFixed(1)} trillion hours a year`} sub={`${N[k - 1]} halls`} o={fade(s, land[0], land[0] + 0.3)} tr />}
    <Caption t="Simulation, typical run that goes well · not a forecast · robots' physical work, 1 Jan of each year (world; the zones lead)" c={MIST} o={fade(s, at + 0.5, at + 1.0)} since={s - at - 0.5} />
  </F>;
};

// ======================= P5-008 · N59 "about a million a year in 2031 … nearly five hundred million a year" =======================
// Simulation: robots built in a year = fleet(1 Jan Y+1) - fleet(1 Jan Y): 2031 1.0 M, 2038 475.6 M (all types; the model has no
// humanoid-only series). As rates: 1.0 M a year = one every 32 s; 475.6 M a year = 15.1 every second. Picture: production lines seen
// from the side, robots walking off the end. 2031: one line, close, one robot every 32 s. 2038: the camera pulls back and the lines
// multiply to 15, each sending one robot off every second. Scale: about 5x the cars and trucks the world builds a year (OICA 2024:
// about 90 million motor vehicles).
const FL: Record<number, number> = Object.fromEntries((labour as {year: number; robot_fleet_millions: number}[]).map((r) => [r.year, r.robot_fleet_millions]));
const B31 = FL[2032] - FL[2031], B38 = FL[2039] - FL[2038];
const PER_S38 = B38 * 1e6 / (365.25 * 86400), EVERY31 = (365.25 * 86400) / (B31 * 1e6);
// 14 Dec notes (item 5): the stick figure read as a person. The robots are now humanoid robot silhouettes (./robots.ts: a tall
// battery-backpack biped, a compact biped, a broad industrial biped, a reverse-knee biped and a wheeled-base humanoid), cool
// (machine work). Each line has its own mix of designs, its own speed, phase and spacing, and the odd gap, so the lines march
// off independently; each robot's gait phase is its own.
const RPAL: RobotPal = {shell: COOL_E, limb: '#4FB3D6', far: '#2A6F8A', dark: '#0B2C38', glow: '#E8FBFF', gap: '#000'};
const ROBOT_H = 38;                                                              // reference height in px at the wide (zoom 1) view
const lineSpec = (i: number) => {
  const main = Math.floor(hash(i, 11) * ROBOT_KINDS) as RobotKind, second = ((main + 1 + Math.floor(hash(i, 12) * (ROBOT_KINDS - 1))) % ROBOT_KINDS) as RobotKind;
  const v = 34 + 20 * hash(i, 13), spacing = v * (1.45 + 0.75 * hash(i, 14)), off = hash(i, 15) * spacing;
  return {main, second, v, spacing, off};
};
const kindOf = (i: number, j: number, main: RobotKind, second: RobotKind): RobotKind => {
  const h = hash(i * 131 + 7, j);
  return h < 0.55 ? main : h < 0.85 ? second : (Math.floor(hash(i * 17 + 3, j) * ROBOT_KINDS) as RobotKind);
};
export const Lines: React.FC<P> = ({at}) => {
  const s = useT(at), t31 = cue('L107', 'million'), tBy = cue('L107', 'by', 3), tNear = cue('L107', 'nearly'), tYr = cue('L107', 'year', 3);
  const pull = smooth(u01(s, tBy - 0.1, tBy + 1.6));                    // 0 = one line close up, 1 = all 15 lines
  const NL = 15, top = 262, gap = 42, x0 = 150, x1 = 1770, cy = top + 7 * gap;   // QA 12 Dec: top 240 -> 262, the top line's robots cleared the source line; bottom line y 850
  const zoom = lerp(3.0, 1.0, pull);
  const canvas = useCanvas((ctx) => {
    const cxw = lerp(440, W / 2, pull); ctx.save(); ctx.translate(W / 2, cy); ctx.scale(zoom, zoom); ctx.translate(-cxw, -cy);
    for (let i = 0; i < NL; i++) {
      const d = Math.abs(i - 7), on = i === 7 ? fade(s, at + 0.1, at + 0.6) : smooth(u01(s, tBy + 0.2 + d * 0.12, tBy + 0.6 + d * 0.12));
      if (on <= 0) continue; const y = top + i * gap;
      ctx.globalAlpha = on; ctx.strokeStyle = STEEL; ctx.lineWidth = 1.5 / zoom * 1.5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.fillStyle = 'rgba(175,183,194,0.55)'; ctx.fillRect(x0 - 26, y - 34, 22, 34);                 // the cell the robots come out of
      // robots on this line: before the pull, line 7 carries one robot walking slowly (one every 32 s); after, every line runs
      const fast = smooth(u01(s, tBy + 0.4, tBy + 1.8));
      if (fast < 0.02) { if (i === 7) { const d = (s - at) * 22; drawRobot(ctx, 0, x0 + 4 + d, y - 1, ROBOT_H, d, RPAL); } continue; }
      const L = lineSpec(i), D = (s - tBy) * L.v + L.off;                 // distance the line has run; robot j is at x0 + D - j * spacing
      for (let j = Math.ceil((D - (x1 + 40 - x0)) / L.spacing); j <= Math.floor(D / L.spacing); j++) {
        if (hash(i * 31 + 3, j) < 0.08) continue;                          // the odd gap
        const x = x0 + D - j * L.spacing + (hash(i * 7 + 1, j) - 0.5) * L.spacing * 0.25;
        if (x < x0) continue;
        ctx.globalAlpha = on * fast * (x > x1 - 30 ? Math.max(0, 1 - (x - x1 + 30) / 60) : 1) * Math.min(1, (x - x0) / 14);
        drawRobot(ctx, kindOf(i, j, L.main, L.second), x, y - 1, ROBOT_H, x - x0, RPAL, hash(i * 5 + 2, j));
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }, [s, zoom, pull]);
  return <F>
    {canvas}
    <Svg><g opacity={(1 - pull) * fade(s, at + 0.4, at + 0.9)}><T x={1180} y={cy - 70} t={`next one in ${Math.max(0, Math.ceil(EVERY31 - (s - at)))} s`} size={26} c={COOL_E} mono /></g></Svg>
    <Head t="Robots built a year" sub="production lines, seen from the side · simulation, in this version" o={fade(s, at + 0.1, at + 0.6)} />
    <SimTag at={0.6} />{/* review_dataviz #89 */}
    {/* 14 Dec labels audit: the year/rate labels (they repeated the narration) are removed */}
    <Caption t={`Simulation, typical run that goes well · robots built a year, all types (${B38.toFixed(0)} million in 2038) · cars and trucks: about 90 million a year (OICA, 2024)`} c={MIST}
      o={fade(s, at + 0.5, at + 1.0) * (1 - fade(s, tYr + 2, tYr + 3))} since={s - at - 0.5} />
  </F>;
};

// ======================= P5-010 · N61 "The years between the two crossovers are hard on people who work for a living" =======================
// Real commuters (warm grade) under the Gap Ruler, the film's recurring motif (type/HeatFrames): 2026-2042, the red gap between the
// crossovers, thinking (late 2028) and physical (around 2040, L33; the v5 run crosses at 2039.8). The cursor walks into the gap on "2029".
const GAP = '#D03A1F';
export const Commuters: React.FC<P> = ({at}) => {
  const s = useT(at), t29 = cue('L109', 'twenty-nine'), tHard = cue('L109', 'hard');
  const X0 = 2026, X1 = 2042, l = 160, r = W - 160, y = 800, x = (v: number) => l + ((v - X0) / (X1 - X0)) * (r - l);
  const o = fade(s, at + 0.3, at + 1.0), gap = smooth(u01(s, at + 0.5, tHard + 0.6));
  const cur = x(lerp(2026.9, 2029.0, smooth(u01(s, t29 - 0.8, t29 + 0.4))));
  return <F><Clip src="p5/commuters_r6.mp4" push={0} origin="50% 40%" /><Floor o={1} from={40} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0.75) 100%)'}} />
    <Svg>
      <g opacity={o} stroke={WHITE} strokeWidth={1.5}>
        <line x1={l} x2={r} y1={y} y2={y} strokeOpacity={0.7} />
        {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((v) => <line key={v} x1={x(v)} x2={x(v)} y1={y - (v % 5 === 0 ? 14 : 7)} y2={y + (v % 5 === 0 ? 14 : 7)} strokeOpacity={0.8} />)}
        <rect x={x(THINK_X)} y={y - 3} width={(x(2040) - x(THINK_X)) * gap} height={6} fill={GAP} stroke="none" />
        <line x1={cur} x2={cur} y1={y - 40} y2={y + 40} strokeWidth={2} />
      </g>
      <g opacity={o}>{[2026, 2030, 2035, 2040].map((v) => <T key={v} x={x(v)} y={y + 58} t={String(v)} size={22} c="#E8DCCB" anchor="middle" mono />)}
        <T x={x(THINK_X)} y={y - 56} t={`thinking · ${THINK_LABEL}`} size={24} anchor="middle" c={COOL_E} mono />
        <T x={x(2040)} y={y - 56} t="physical · around 2040" size={24} anchor="middle" c={COOL_E} mono /></g>
    </Svg>
    {/* "hard years for people who work for a living": cut (text audit: narration echo) */}
  </F>;
};

// ======================= P5-013 · N63 "the dividend and the job guarantee have to grow as fast as the jobs disappear" =======================
export const Care: React.FC<P> = ({at}) => {
  // v8 documentary swap (Geoff 15 Dec, docs/v8/stock_feel_survey.md #5; was an acted physio moment, Pixabay 229071): a real neonatal
  // unit, a nurse at an open incubator, shot through the incubator row (Pixabay 66598, AlexKopeykin; real speed). Credit in the description.
  return <F><Clip src="p5/nicu_66598.mp4" push={0} /></F>;
};

// ======================= P5-023a · G3 "Old phones and batteries are stripped down to their materials by machines" =======================
export const EWaste: React.FC<P> = () => <F><Clip src="p5/ewaste.mp4" push={0} origin="50% 60%" /></F>;   // 14 Dec labels audit: label + Floor removed
void LINE; void F_MACHINE;
