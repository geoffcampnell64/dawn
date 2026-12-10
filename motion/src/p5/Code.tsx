// P5 code shots: the Part card, the afternoon vs the five years, the factory cell's copy (over the real Michoud footage),
// the cubes' return, the molten-oxide cell, the mirror, the lunar markers, the mass driver's capsule, debris and the beam.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Earth} from '../earth/Earth';
import {HeatFrames} from '../type/HeatFrames';
import {CardExit, cardEnd, cardStage, nextIn} from '../cardout/CardExit';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {COL, HUMANS_END, IVORY_X, buildWorld, hull, project, setGlass, setHumans, World} from '../sectionA/cubeWorld';
import {RigHost, Sky} from '../sectionA/cubeKit';
import labour from '../data/labour.json';
import {Caption, Clip, EMB, LINES, F_MACHINE, Floor, H, HEAT, Head, Label, LINE, MIST, STEEL, STEEL_D, Still25, Svg, T, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

// ======================= P5-001 · "Part Five. The Hands." The approved heat-vision Earth card =======================
// Face for Part Five (plan_film_wide, Earth motif): a port coast; the camera sits west of the Strait of Gibraltar looking east
// along the Mediterranean, Tanger Med and Algeciras on the two shores. Same rig and type as P2/P3 (earth/Earth + type/HeatFrames).
// Exit: cardout/CardExit (cool-down + micro-descent) into the workers at low sun.
const L5 = Object.fromEntries(LINES.map((l) => [l.line, l]));
export const CARD_E = L5.L103.start + L5.L103.dur, CARD_N = L5.L105.start;    // "...The Hands." ends; L105 starts
export const CARD_END = cardEnd(CARD_N), NEXT_IN = nextIn(CARD_N);
// Card progression k = 0.6 (cardout/CardExit cardStage, docs/card_progression.md).
export const PartCard: React.FC = () => <CardExit E={CARD_E} N={CARD_N} span={5.70}
  earth={{lat: 33, lon: -14, heading: 82, decl: 0, dLon: 1.6, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(5, -14)}}>
  <HeatFrames variant="part" part={5} mode="thermal" overlay />
</CardExit>;

// ======================= P5-003 · an afternoon, then five years (one continuous shot; linear time axis that zooms out) =======================
// "A superintelligence can design a better factory in an afternoon" → a factory floor plan draws itself (machine inks) while a
// clock runs 13:00 → 17:00. "…takes five years of permits, reviews and lawsuits before anyone breaks ground" → the time axis
// zooms out from hours to years: the afternoon collapses to a hairline and the wait runs out to 4.5 years (CEQ average).
// (FILM_PLAN rule for this beat: page → picture. No usable photo of a stack of review volumes could be found tonight, so the
// claim is shown as a measured length of time instead, with its source.)
const ROOMS = (() => { const r = rng(505), out: [number, number, number, number][] = []; const X = 360, Y = 230, Wd = 1200, Hd = 420;
  const split = (x: number, y: number, w: number, h: number, d: number) => { if (d > 4 || (w < 220 && h < 160)) { out.push([x, y, w, h]); return; }
    if (w > h) { const k = 0.3 + r() * 0.4; split(x, y, w * k, h, d + 1); split(x + w * k, y, w * (1 - k), h, d + 1); }
    else { const k = 0.3 + r() * 0.4; split(x, y, w, h * k, d + 1); split(x, y + h * k, w, h * (1 - k), d + 1); } };
  split(X, Y, Wd, Hd, 0); return out; })();
export const Afternoon: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const tAft = cue('L105', 'afternoon'), tFive = cue('L105', 'five'), tPer = cue('L105', 'permits'), tRev = cue('L105', 'reviews'), tLaw = cue('L105', 'lawsuits'), tGr = cue('L105', 'ground');
  const clock = 13 + 4 * smooth(u01(s, at + 0.4, tAft + 0.6));
  const hh = Math.floor(clock), mm = Math.floor((clock - hh) * 60);
  const planOut = smooth(u01(s, tFive - 0.5, tFive + 0.6));
  const canvas = useCanvas((ctx) => {                               // the plan: rooms snap in one after another, machines in inks, alive
    const done = smooth(u01(s, at + 0.3, tAft + 0.4)) * ROOMS.length, ep = Math.floor(s / 0.6);
    ctx.globalAlpha = 1 - planOut;
    ROOMS.forEach(([x, y, w, h], i) => {
      if (i > done) return; const k = snap(Math.min(1, done - i));
      ctx.strokeStyle = INKS[1 + (i % 6)]; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4, y + 4, (w - 8) * k, (h - 8) * k);
      const r = rng(900 + i), n = Math.round(w * h / 9000);
      for (let j = 0; j < n; j++) { const px = x + 14 + r() * (w - 28), py = y + 14 + r() * (h - 28), tw = hash(i * 50 + j, ep) < 0.1 ? 3 : 0;
        ctx.fillStyle = INKS[1 + Math.floor(r() * 6)]; ctx.fillRect(px * 1 + tw, py, 10 * k, 6 * k); }
    });
    ctx.globalAlpha = 1;
  }, [s, planOut]);
  // the time axis: hours → years
  const A = {l: 200, r: 1720, y: 800};
  const HOURS_5Y = 4.5 * 8766;                                        // 4.5 years in hours
  const zoomU = smooth(u01(s, tFive, tFive + 1.6)), max = Math.exp(lerp(Math.log(8), Math.log(5.2 * 8766), zoomU));
  const xp = (h: number) => A.l + (h / max) * (A.r - A.l);
  const axisOn = fade(s, tAft + 0.2, tAft + 0.7);
  const wait = smooth(u01(s, tPer - 0.2, tGr + 0.3)) * HOURS_5Y;
  const tk = max < 30 ? [0, 2, 4, 6, 8].map((h) => [h, `${h} h`] as [number, string]) : [0, 1, 2, 3, 4, 5].map((y) => [y * 8766, y === 0 ? '0' : `${y} yr`] as [number, string]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <div style={{position: 'absolute', right: 200, top: 96, fontFamily: F_MACHINE, fontSize: 64, color: WHITE, opacity: 1 - planOut, fontVariantNumeric: 'tabular-nums'}}>{String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</div>
    <Head t="A better factory, designed" sub="one afternoon, by a superintelligence" o={fade(s, at + 0.2, at + 0.7) * (1 - planOut)} />
    <Head t="Before anyone breaks ground" sub="average time for a US environmental impact statement · linear time axis" o={fade(s, tFive + 0.6, tFive + 1.2)} />
    <Svg>
      <g opacity={axisOn}>
        <line x1={A.l} x2={A.r} y1={A.y} y2={A.y} stroke={LINE} strokeWidth={1.5} />
        {tk.map(([h, l]) => <g key={l} opacity={h <= max ? 1 : 0}><line x1={xp(h)} x2={xp(h)} y1={A.y} y2={A.y + 10} stroke={MIST} /><T x={xp(h)} y={A.y + 40} t={l} size={20} c={MIST} anchor="middle" mono /></g>)}
        <rect x={A.l} y={A.y - 100} width={Math.max(1.5, xp(4) - A.l)} height={70} fill={INKS[1]} />
        <T x={Math.max(xp(4), A.l + 4) + 14} y={A.y - 50} t={zoomU < 0.5 ? 'an afternoon · 4 hours' : 'the afternoon'} size={26} c={INKS[1]} />
        {wait > 0 && <rect x={A.l} y={A.y - 230} width={xp(wait) - A.l} height={110} fill={STEEL_D} />}
        {[[tPer, 'permits', 0.18], [tRev, 'reviews', 0.5], [tLaw, 'lawsuits', 0.8]].map(([t, l, u]) => <g key={l as string} opacity={fade(s, t as number, (t as number) + 0.3)}>
          <T x={xp(HOURS_5Y * (u as number))} y={A.y - 250} t={l as string} size={28} anchor="middle" /></g>)}
        <g opacity={fade(s, tGr, tGr + 0.4)}><line x1={xp(HOURS_5Y)} x2={xp(HOURS_5Y)} y1={A.y - 290} y2={A.y} stroke={WHITE} strokeWidth={2} />
          <T x={xp(HOURS_5Y) - 14} y={A.y - 312} anchor="end" t="ground breaks · 4.5 years" size={30} /></g>
      </g>
    </Svg>
    <Caption t="US Council on Environmental Quality, 'Environmental Impact Statement Timelines (2010-2018)', 2020: 4.5 years on average from notice of intent to record of decision; litigation can add years" o={fade(s, tFive + 0.4, tFive + 1)} c={MIST} />
  </AbsoluteFill>;
};

// ======================= P5-005 · a factory cell makes a copy of itself (real NASA Michoud time-lapse + one live outline copy) =======================
const CELL: [number, number][] = [[530, 770], [660, 600], [1060, 580], [1360, 660], [1430, 860], [1280, 1050], [740, 1050], [560, 940]];
export const CellCopy: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tCell = cue('L107', 'cell'), tCopy = cue('L107', 'copy'), tBuild = cue('L107', 'builds'), tProd = cue('L107', 'production');
  const per = (pts: [number, number][]) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  const d = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('') + 'Z';
  const copy = CELL.map(([x, y]) => [x * 0.55 - 271, y * 0.55 + 41] as [number, number]);
  const L1 = per(CELL), L2 = per(copy), g1 = snap((s - tCell) / 0.9), g2 = snap((s - tCopy) / 1.1), fill = smooth(u01(s, tBuild, tProd + 0.5));
  const off = 1 - fade(s, tProd + 0.6, tProd + 1.2);
  const canvas = useCanvas((ctx) => {                                // the copy fills with machines (ink units) as it is built
    if (fill <= 0) return; const r = rng(55), cx = copy.reduce((a, p) => a + p[0], 0) / copy.length, cy = copy.reduce((a, p) => a + p[1], 0) / copy.length;
    ctx.save(); ctx.beginPath(); copy.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 160; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 200, ph = r() * 6.28; if (r() > fill) continue;
      ctx.globalAlpha = 0.9 * off; ctx.fillStyle = INKS[1 + Math.floor(r() * 6)]; ctx.fillRect(cx + Math.cos(a) * rr + Math.sin(s + ph) * 2, cy + Math.sin(a) * rr * 0.55, 5, 5); }
    ctx.restore();
  }, [s, fill, off], false);
  return <AbsoluteFill>
    <Clip src="p5/michoud_vac.mp4" push={0.035} origin="60% 60%" />
    <Floor o={0.9} from={62} />
    {canvas}
    <Svg>
      <g opacity={off}>
        <path d={d(CELL)} fill="none" stroke={INKS[5]} strokeWidth={2.5} strokeDasharray={`${L1 * g1} ${L1}`} />
        <path d={d(copy)} fill="none" stroke={INKS[5]} strokeWidth={3} strokeDasharray="12 7" opacity={g2} />
        <g opacity={fade(s, tCell + 0.4, tCell + 0.8)}><T x={1450} y={720} t="one factory cell" size={34} /></g>
        <g opacity={fade(s, tCopy + 0.6, tCopy + 1.0)}><T x={40} y={330} t="its copy" size={34} /></g>
      </g>
    </Svg>
    <Caption t="NASA Michoud Assembly Facility, New Orleans: the Vertical Assembly Center, which welds SLS core-stage tanks (time-lapse, Dec 2023; NASA, public domain) · the outline and its copy are illustrative" o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};

// ======================= P5-010 · the cubes return (same world, same materials): thinking now carried by machines =======================
// The human block as Part One left it (1.91 ivory thinking, 5.83 ember physical; 1 cube = 1 trillion hours a year). Between the
// crossovers: glass (machine) takes the thinking column over, an ink mind inside; the physical cubes stay ember. Next to them, the
// robots' physical work in 2033 at true scale: 0.033 trillion hours (1 Jan 2033), a sliver (../data/labour.json = data/wargame_labour_by_year.csv, v5 run 4316).
const ROB33 = (labour as {year: number; robot_physical_Thr: number}[]).find((r) => r.year === 2033)!.robot_physical_Thr;
export const CubesReturn: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), f = useCurrentFrame();
  const world = useMemo<World>(buildWorld, []);
  const extra = useMemo(() => {
    const mk = (op: number) => { const m = new THREE.Mesh(world.unitBox, new THREE.MeshBasicMaterial({color: COL.glass, transparent: true, opacity: op, depthWrite: false})); m.renderOrder = 5; world.scene.add(m);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(world.unitBox), new THREE.LineBasicMaterial({color: COL.glassEdge, transparent: true, opacity: 0.9})); e.renderOrder = 6; world.scene.add(e); return {m, e}; };
    return {sheath: mk(0.16), robot: mk(0.2)};
  }, [world]);
  const mind = useMemo(() => buildMind(2033, 500, 1400, 40, true), []);
  const ink = useRef<HTMLCanvasElement>(null);
  const tFrom = cue('L109', 'machines'), tFew = cue('L109', 'few');
  const take = smooth(u01(s, at + 0.6, tFrom + 0.4)), robot = smooth(u01(s, tFrom - 1.4, tFrom - 0.6));
  const yaw = (25 + 14 * (s - at) / 7) * Math.PI / 180, pitch = 12 * Math.PI / 180, d = 7.4 - 0.25 * (s - at) / 7;
  const target = new THREE.Vector3(-0.3, 1.0, 0.3);
  {
    const cam = world.camera; cam.position.set(target.x + d * Math.sin(yaw) * Math.cos(pitch), target.y + d * Math.sin(pitch), target.z + d * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  }
  useLayoutEffect(() => {
    setHumans(world, HUMANS_END); setGlass(world, 0);
    const cam = world.camera;
    world.key.position.set(target.x - 6, target.y + 9, target.z + 7); world.key.target.position.copy(target); world.key.target.updateMatrixWorld();
    world.fill.position.set(target.x + 9, target.y + 3, target.z - 2); world.fill.target.position.copy(target); world.fill.target.updateMatrixWorld();
    const h = 1.96 * take, {sheath, robot: rb} = extra;
    for (const o of [sheath.m, sheath.e]) { o.visible = take > 0.01; o.position.set(IVORY_X, 0, 0.525); o.scale.set(1.08, Math.max(0.01, h), 1.08); }
    const e = Math.cbrt(ROB33) * robot;
    for (const o of [rb.m, rb.e]) { o.visible = robot > 0.01; o.position.set(1.75, 0, 0.6); o.scale.set(Math.max(0.01, e), Math.max(0.01, e), Math.max(0.01, e)); }
    world.renderer.render(world.scene, cam);
    const ctx = ink.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    if (take > 0.05) {
      const pts: [number, number][] = []; for (const x of [-0.54, 0.54]) for (const y of [0, h]) for (const z of [-0.54, 0.54]) pts.push(project(cam, new THREE.Vector3(IVORY_X + x, y, 0.525 + z)));
      const hl = hull(pts), c = project(cam, new THREE.Vector3(IVORY_X, h / 2, 0.525));
      ctx.save(); ctx.beginPath(); hl.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
      ctx.globalAlpha = take; drawMind(ctx, mind, s - at, c[0], c[1], 230); ctx.restore();
    }
  }, [f, take, robot]); // eslint-disable-line
  const cam = world.camera, P = (x: number, y: number, z: number) => project(cam, new THREE.Vector3(x, y, z));
  const [tx, ty] = P(IVORY_X, 2.25, 0.525), [ex, ey] = P(0.3, 2.35, 0), [rx, ry] = P(1.75, 0.5, 0.6);
  return <AbsoluteFill style={{background: COL.ink}}>
    <Sky />
    <RigHost world={world} />
    <canvas ref={ink} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <Svg>
      <g opacity={fade(s, at + 0.4, at + 1.0)}><T x={tx} y={ty - 20} t="thinking work" size={30} anchor="middle" /><T x={tx} y={ty + 10} t={take > 0.6 ? 'machines take on much of it' : 'people · 1.9'} size={20} c={MIST} anchor="middle" mono /></g>
      <g opacity={fade(s, at + 0.8, at + 1.4)}><T x={ex + 40} y={ey - 20} t="physical work" size={30} anchor="middle" /><T x={ex + 40} y={ey + 10} t="still people · 5.8" size={20} c={MIST} anchor="middle" mono /></g>
      <g opacity={robot * fade(s, tFrom - 0.6, tFrom - 0.1)}><line x1={rx} x2={rx + 70} y1={ry - 10} y2={ry - 90} stroke={COL.glassEdge} strokeWidth={1} />
        <T x={rx + 76} y={ry - 98} t={`robots · ${ROB33.toFixed(2)}`} size={22} c={COL.glassEdge} mono /><T x={rx + 76} y={ry - 70} t="(2033)" size={20} c={MIST} mono /></g>
    </Svg>
    <div style={{position: 'absolute', left: 120, top: 70, fontFamily: F_MACHINE, fontSize: 22, color: 'rgba(175,183,194,0.8)'}}>1 cube = 1 trillion hours of work a year</div>
    <Caption t={`Simulation (Pact) · typical run that went well · people's hours: ILO 2026 · robots' physical work at the start of 2033: ${ROB33.toFixed(3)} trillion hours · machine thinking in human-equivalent hours`} c={MIST} o={fade(s, at + 0.5, at + 1.0) * (1 - fade(s, tFew + 1.5, tFew + 2.0))} />
  </AbsoluteFill>;
};

// ======================= P5-016 · molten oxide electrolysis: a living cutaway; then one cell becomes a line of them =======================
// "A newer process runs electricity through molten ore instead and gives off oxygen. It has only ever run in pilot plants, and in
// this version it reaches industrial scale by the mid-2030s." The diagram moves all the time: oxygen rises from the anode,
// iron collects at the bottom, current flows.
export const Moe: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tElec = cue('L111', 'electricity'), tOx = cue('L111', 'oxygen', 2), tPilot = cue('L111', 'pilot'), tScale = cue('L111', 'industrial');
  const n = 1 + 5 * smooth(u01(s, tScale - 0.2, tScale + 1.6));      // cells in view (1 → a line of 6)
  const k = 1 / (1 + 0.62 * (n - 1) / 5 * 5) ** 0.5;                 // camera pulls back as cells are added
  const canvas = useCanvas((ctx) => {
    const cw = 560 * k, ch = 460 * k, gap = 60 * k, nn = Math.ceil(n), tot = nn * cw + (nn - 1) * gap, x0 = W / 2 - tot / 2 + (nn - n) * (cw + gap) / 2, y0 = 540 - ch / 2 + 40;
    for (let c = 0; c < nn; c++) {
      const a = c === 0 ? 1 : Math.max(0, Math.min(1, n - c)), x = x0 + c * (cw + gap), y = y0;
      ctx.globalAlpha = a;
      ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.strokeRect(x, y, cw, ch);                        // the vessel
      const melt = y + ch * 0.28, iron = y + ch * 0.82;
      const g = ctx.createLinearGradient(0, melt, 0, iron); g.addColorStop(0, '#E46C26'); g.addColorStop(1, '#AE2E1F');
      ctx.fillStyle = g; ctx.fillRect(x + 3, melt, cw - 6, iron - melt);                                // molten oxide (ore + electrolyte)
      for (let i = 0; i < 40; i++) { const px = x + 10 + hash(c * 77 + i, 1) * (cw - 20), py = melt + 6 + hash(c * 77 + i, 2) * (iron - melt - 12);   // churning melt
        ctx.fillStyle = 'rgba(255,190,120,0.35)'; ctx.fillRect(px + Math.sin(s * 1.7 + i) * 6, py + Math.cos(s * 1.3 + i) * 3, 8 * k, 2); }
      ctx.fillStyle = '#C9CED6'; ctx.fillRect(x + 3, iron, cw - 6, y + ch - iron - 3);                    // liquid iron pool (cathode)
      const aw = cw * 0.5, ax = x + (cw - aw) / 2, ay = melt - 18 * k;
      ctx.fillStyle = STEEL_D; ctx.fillRect(ax, ay, aw, 40 * k);                                         // inert anode, dipping into the melt
      ctx.fillRect(x + cw / 2 - 6 * k, y - 80 * k, 12 * k, ay - y + 80 * k);
      const cur = smooth(u01(s, tElec - 0.2, tElec + 0.4));
      if (cur > 0) for (let i = 0; i < 8; i++) {                                                        // current: dashes running down
        const u = ((s * 0.9 + i / 8) % 1); ctx.fillStyle = '#FFE14D'; ctx.globalAlpha = a * cur * 0.9;
        ctx.fillRect(ax + aw * (0.15 + 0.7 * (i / 7)) - 2, ay + 40 * k + u * (iron - ay - 40 * k), 4, 14 * k); }
      ctx.globalAlpha = a;
      const ox = smooth(u01(s, tOx - 1.0, tOx));                                                        // oxygen rises from the anode, always
      for (let i = 0; i < 46; i++) { const u = ((s * 0.35 + hash(c * 13 + i, 5)) % 1); if (hash(c * 13 + i, 6) > ox) continue;
        const px = ax + hash(c * 13 + i, 7) * aw + Math.sin(s * 2 + i) * 4, py = ay - u * (ay - y + 120 * k);
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(px, py, 3.2 * k + 1, 0, 6.283); ctx.fill(); }
      for (let i = 0; i < 10; i++) { const u = ((s * 0.25 + hash(c * 31 + i, 8)) % 1);                 // iron droplets sinking
        ctx.fillStyle = '#E8ECF2'; ctx.beginPath(); ctx.arc(x + 20 + hash(c * 31 + i, 9) * (cw - 40), ay + 50 * k + u * (iron - ay - 50 * k), 3 * k + 1, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }, [s, n]);
  const lab = 1 - fade(s, tScale - 0.4, tScale);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={lab}>
        <g opacity={fade(s, at + 0.4, at + 0.9)}><T x={1290} y={610} t="molten iron ore" size={30} /><T x={1290} y={642} t="iron oxide in an oxide electrolyte, ~1,600 °C" size={20} c={MIST} mono /></g>
        <g opacity={fade(s, tElec, tElec + 0.4)}><T x={560} y={318} t="electricity in" size={30} anchor="end" /></g>
        <g opacity={fade(s, tOx - 0.4, tOx)}><T x={1060} y={210} t="oxygen out" size={30} /></g>
        <g opacity={fade(s, tOx + 0.4, tOx + 0.9)}><T x={1290} y={760} t="liquid iron" size={30} /></g>
        <g opacity={fade(s, tPilot, tPilot + 0.4)}><T x={W / 2} y={1000} t="today: pilot cells only" size={30} anchor="middle" c={STEEL} /></g>
      </g>
      <g opacity={fade(s, tScale + 0.8, tScale + 1.3)}><T x={W / 2} y={1000} t="mid-2030s, in this version: industrial scale" size={30} anchor="middle" c={STEEL} /></g>
    </Svg>
    <Head t="Molten oxide electrolysis" sub="steel without coal · cutaway, not to scale" o={fade(s, at + 0.1, at + 0.6)} />
    <Caption t="Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497, 353-356 (2013); pilot cells by Boston Metal, Woburn, Massachusetts" c={MIST} o={fade(s, at + 0.4, at + 1)} />
  </AbsoluteFill>;
};

// ======================= P5-018 · the mirror: one modular plant, two products (generated still of the units, no people) =======================
export const Mirror: React.FC<{at: number; img: string}> = ({at, img}) => {
  const s = useT(at), f = useCurrentFrame(), tFert = cue('L111', 'fertiliser'), tNerve = cue('L111', 'nerve'), tDays = cue('L111', 'days');
  const tUnits = cue('L111', 'units'), tPact = cue('L111', 'Pact');
  const split = smooth(u01(s, tPact - 0.4, tPact + 0.8)), k = 1.03 + 0.05 * (s - at) / 12;
  const half = (flip: boolean) => <div style={{position: 'absolute', top: 0, height: H, width: W / 2, left: flip ? W / 2 : 0, overflow: 'hidden', transform: flip ? 'scaleX(-1)' : undefined}}>
    <Img src={staticFile(img)} style={{position: 'absolute', top: 0, left: 0, width: W, height: H, objectFit: 'cover', transform: `scale(${k})`, transformOrigin: '50% 50%'}} />
  </div>;
  void f;
  return <AbsoluteFill style={{background: '#000'}}>
    {split < 1 && <AbsoluteFill style={{opacity: 1 - split}}><Img src={staticFile(img)} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${k})`, transformOrigin: '50% 50%'}} /></AbsoluteFill>}
    {split > 0 && <AbsoluteFill style={{opacity: split}}>{half(false)}{half(true)}</AbsoluteFill>}
    <Floor o={0.85} from={60} />
    <Svg><line x1={W / 2} x2={W / 2} y1={0} y2={H * split} stroke="#111" strokeWidth={1.5} opacity={split} /></Svg>
    <Label t="standard units, built in a factory" o={fade(s, tUnits - 0.2, tUnits + 0.3) * (1 - fade(s, tPact - 0.4, tPact))} />
    <Label t="reconfigured in days" o={fade(s, tDays - 0.2, tDays + 0.3) * (1 - fade(s, tNerve - 0.6, tNerve - 0.2))} />
    <div style={{position: 'absolute', left: 64, bottom: 104, opacity: fade(s, tNerve - 0.1, tNerve + 0.3), fontFamily: 'inherit'}}>
      <Lbl t="a nerve agent" /></div>
    <div style={{position: 'absolute', right: 64, bottom: 104, opacity: fade(s, tFert - 0.4, tFert), textAlign: 'right'}}><Lbl t="a fertiliser" /></div>
    <Caption t="Modular chemical units (generated image of objects, no people; Seedream 5.5, grounded in real skid-mounted process-unit photos) · the halves are one picture and its mirror" o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};
const Lbl: React.FC<{t: string}> = ({t}) => <div style={{fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 44, color: WHITE, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{t}</div>;

// ======================= P5-028 · the lunar south pole (LRO mosaic, real) with the two planned bases =======================
export const SouthPole: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tNasa = cue('L119', 'NASA'), tChina = cue('L119', 'China');
  return <AbsoluteFill>
    <Still25 img="p5/south_pole.jpg" push={0.08} drift={[0.015, 0.004]} />
    <Floor o={0.8} />
    <Svg>
      <g opacity={fade(s, tNasa + 0.6, tNasa + 1.1)}><circle cx={960} cy={540} r={9} fill="none" stroke={WHITE} strokeWidth={2} /><line x1={960} x2={960} y1={531} y2={420} stroke={WHITE} strokeWidth={1} />
        <T x={970} y={410} t="the south pole" size={22} mono /></g>
      <g opacity={fade(s, tNasa + 1.0, tNasa + 1.5)}><T x={1180} y={300} t="NASA: a permanent base, 2036" size={34} /><T x={1180} y={334} t="plan · near the pole" size={20} c={MIST} mono /></g>
      <g opacity={fade(s, tChina + 0.3, tChina + 0.8)}><T x={1180} y={410 + 30} t="China, ILRS first version: 2035" size={34} /><T x={1180} y={474} t="aim · near the pole" size={20} c={MIST} mono /></g>
    </Svg>
    <Caption t="The Moon's south pole, Lunar Reconnaissance Orbiter mosaic (NASA/GSFC/Arizona State University, PIA13523, public domain) · NASA Moon Base plans; CNSA statement on the ILRS" o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};

// ======================= P5-030 · electromagnetic launcher: capsules leave the rail into black sky (still + code) =======================
export const MassDriver: React.FC<{at: number; img: string; rail: [number, number, number, number]; dur: number}> = ({at, img, rail, dur}) => {
  const s = useT(at), tThrow = cue('L119', 'throw'), tShield = cue('L119', 'shielding');
  const k = 1.02 + 0.06 * smooth(u01(s, at, at + dur)), reg = (x: number, y: number): [number, number] => [W / 2 + (x - W / 2) * k, H / 2 + (y - H / 2) * k];
  const [x0, y0] = reg(rail[0], rail[1]), [x1, y1] = reg(rail[2], rail[3]), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  const canvas = useCanvas((ctx) => {
    for (let i = 0; i < 4; i++) {                                    // a capsule every 1.8 s: accelerates along the track, leaves its end
      const t = s - (tThrow - 1.2) - i * 1.8; if (t < 0) continue; const tt = t % 7.2;
      const d = tt < 1.4 ? (tt / 1.4) ** 2 * L : L + (tt - 1.4) * (2 * L / 1.4);
      if (d > L * 2.2) continue;
      const lift = Math.max(0, d - L) * 0.18, px = x0 + ux * d, py = y0 + uy * d - lift, sc = Math.max(0.18, 1 - 0.75 * Math.min(1, d / L) - 0.1 * Math.max(0, d / L - 1));
      ctx.globalAlpha = 1; ctx.fillStyle = '#F2F2EE'; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(uy, ux)); ctx.fillRect(-10 * sc, -4 * sc, 20 * sc, 8 * sc); ctx.restore();
    }
  }, [s, k], false);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', transform: `scale(${k})`, transformOrigin: '50% 50%'}} />
    {canvas}
    <Floor o={0.8} />
    <Label t="electromagnetic launcher" sub="no rockets: the Moon has no air to slow a payload" o={fade(s, at + 0.3, at + 0.8) * (1 - fade(s, tShield - 0.4, tShield))} />
    <Label t="shielding, structure and fuel" o={fade(s, tShield, tShield + 0.4)} />
    <Caption t="Illustration: generated image of a lunar mass driver (no people; Seedream 5.5, after NASA Ames concept art of lunar mass drivers, 1970s) · capsule motion in code" o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};

// ======================= P5-031/032 · orbit: tugs and depots (still), debris cleared, then the beam to the ground (Earth rig) =======================
export const Orbit: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tRob = cue('L119', 'robots'), tDem = cue('L119', 'demonstration'), tBeam = cue('L119', 'beams'), tGround = cue('L119', 'ground');
  const DEB = useMemo(() => { const r = rng(616); return Array.from({length: 140}, () => ({x: r() * W, y: 120 + r() * 520, v: 4 + r() * 10, ph: r(), gone: r() < 0.55 ? tRob + 0.4 + r() * 3.2 : 1e9})); }, [tRob]);
  const sat: [number, number] = [1280, 210], gnd: [number, number] = [1010, 820];
  const beam = snap((s - tBeam) / 0.6);
  const canvas = useCanvas((ctx) => {
    for (const d of DEB) { const x = ((d.x + d.v * (s - at) * 6) % (W + 40)) - 20, y = d.y + Math.sin(s * 0.3 + d.ph * 6) * 3;
      const a = 1 - smooth(u01(s, d.gone, d.gone + 0.4)); if (a <= 0) continue;
      ctx.globalAlpha = 0.75 * a; ctx.fillStyle = STEEL; ctx.fillRect(x, y, 3, 3); }
    if (beam > 0) { ctx.globalAlpha = 0.95; ctx.strokeStyle = '#FFE9C2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sat[0], sat[1]);
      ctx.lineTo(lerp(sat[0], gnd[0], beam), lerp(sat[1], gnd[1], beam)); ctx.stroke(); }
    const on = fade(s, tDem, tDem + 0.4); if (on > 0) { ctx.globalAlpha = on; ctx.fillStyle = WHITE; ctx.fillRect(sat[0] - 16, sat[1] - 3, 32, 6); ctx.fillRect(sat[0] - 3, sat[1] - 8, 6, 16); }
  }, [s, beam], false);
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={30} lon={-8} alt={0.12} pitch={58} heading={95} decl={-8} sunLon={88} dLon={0.8} dSun={1.5} grade={0.1} dawn={1.0} lights={1} />
    {canvas}
    <Svg>
      <g opacity={fade(s, tRob + 0.2, tRob + 0.7) * (1 - fade(s, tDem - 0.4, tDem))}><T x={110} y={160} t="debris from earlier launches, cleared" size={30} /></g>
      <g opacity={fade(s, tDem + 0.3, tDem + 0.8)}><T x={sat[0] + 34} y={sat[1] + 8} t="demonstration satellite · 2040" size={28} /></g>
      <g opacity={fade(s, tGround, tGround + 0.4)}><circle cx={gnd[0]} cy={gnd[1]} r={8} fill="none" stroke="#FFE9C2" strokeWidth={2} /><T x={gnd[0] + 18} y={gnd[1] + 44} t="receiver on the ground" size={26} /></g>
    </Svg>
    <Caption t="Earth: the film's globe (NASA Blue Marble / Black Marble textures) · debris and beam drawn in code · Caltech's MAPLE beamed power in orbit and detected it on Earth in 2023" c={MIST} o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};

// ======================= P5-031 · reusable tugs refuelled at depots (generated still of hardware + code motion) =======================
export const Tug: React.FC<{at: number; img: string}> = ({at, img}) => {
  const s = useT(at), tHaul = cue('L119', 'haul');
  return <AbsoluteFill>
    <Still25 img={img} push={0.07} drift={[-0.02, 0.004]} />
    <Floor o={0.8} />
    <Label t="a tug refuels at a depot" o={fade(s, at + 0.3, at + 0.8) * (1 - fade(s, tHaul - 0.3, tHaul))} />
    <Label t="cargo, orbit to orbit" o={fade(s, tHaul, tHaul + 0.4)} />
    <Caption t="Illustration: generated image of an orbital tug at a propellant depot (no people; Seedream 5.5, grounded in NASA and ULA depot concept art)" o={fade(s, at + 0.3, at + 0.9)} />
  </AbsoluteFill>;
};
void Label; void EMB; void HEAT; void MIST;
