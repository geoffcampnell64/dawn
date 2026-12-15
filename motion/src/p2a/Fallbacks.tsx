// P2A shots built in code where the real footage could not be fetched this session (Commons 429, DVIDS key rejected,
// archive.org data nodes blocked). Each is meant to be replaced by its real clip when it can be downloaded (see report).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoContains, geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {Earth} from '../earth/Earth';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {Caption, Clip, DRIFT, EMB, MIST, WHITE, hash, rng, smooth, snap, u01} from './kit';

// ---------------------------------------------------------------------------------------------------------------------
// P2-010a (78.106 -> 88.29) "Some of these paths end in catastrophe. In others, a system takes control for what it judges to
// be our own good, perhaps to stop countries from using nuclear weapons on each other." (Planned: USAF Minuteman III test
// launch, public domain; blocked.) The approved Earth, night side, the countries' lights; on "takes control" a net of
// DRIFT hairlines snaps across the whole disc, node by node, and holds.
const R_DISC = (H / 2) / Math.tan(25 * Math.PI / 180) * Math.tan(Math.asin(1 / 2.55));     // disc radius at alt 1.55, fov 50
export const Control: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const nodes = useMemo(() => { const r = rng(4242), a: number[][] = []; while (a.length < 140) { const x = (r() * 2 - 1) * R_DISC, y = (r() * 2 - 1) * R_DISC; if (Math.hypot(x, y) < R_DISC * 0.93) a.push([W / 2 + x, H / 2 + y, r()]); } return a; }, []);
  const edges = useMemo(() => { const e: number[][] = []; nodes.forEach((p, i) => { const d = nodes.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]); for (let k = 1; k <= 3; k++) if (d[k][1] > i) e.push([i, d[k][1]]); }); return e; }, [nodes]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const T0 = 82.0, ep = Math.floor(t / 0.8);
    edges.forEach(([a, b], i) => {
      const on = T0 + 1.6 * Math.min(nodes[a][2], nodes[b][2]); if (t < on) return;
      const k = snap((t - on) / 0.2); if (hash(i, ep) < 0.12) return;          // a few links break and re-form each epoch
      ctx.strokeStyle = DRIFT; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(nodes[a][0], nodes[a][1]); ctx.lineTo(nodes[a][0] + (nodes[b][0] - nodes[a][0]) * k, nodes[a][1] + (nodes[b][1] - nodes[a][1]) * k); ctx.stroke();
    });
    ctx.globalAlpha = 1; ctx.fillStyle = DRIFT;
    nodes.forEach(([x, y, r]) => { if (t >= T0 + 1.6 * r) ctx.fillRect(x - 3, y - 3, 6, 6); });
  }, [f]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={38} lon={62} alt={1.55} pitch={0} heading={0} decl={-20} sunLon={-120} dLon={6} grade={0.1} lights={1.2} />
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-019 (171.48 -> 179.48) "Drone swarms could fight faster than people can follow, and networks of sensors that find every
// submarine would weaken nuclear deterrence." (Planned: DVIDS Perdix release, P-8 sonobuoys, a submarine surfacing; blocked
// or below 1080p.) Illustrative, over the real coastlines of the western Pacific: a swarm of ink drones wheels across the sea
// faster than the eye can track; then a grid of steel sensors drops into the ocean, links up, and on "every submarine"
// rings close on the boats hidden under it.
export const SwarmSea: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const proj = useMemo(() => geoEqualEarth().rotate([-140, 0]).center([0, 22]).scale(1500).translate([W / 2, H / 2]), []);
  const landF = useMemo(() => feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never, []);
  const land = useMemo(() => geoPath(proj)(landF) ?? '', [proj, landF]);
  const sensors = useMemo(() => { const r = rng(77), a: number[][] = []; for (let gx = 0; gx < 22; gx++) for (let gy = 0; gy < 11; gy++) { const x = 200 + gx * 75 + (r() - 0.5) * 20, y = 170 + gy * 72 + (r() - 0.5) * 20; a.push([x, y, r()]); } return a; }, []);
  const subs = [[620, 520], [1180, 360], [1470, 700], [900, 820], [1650, 300]];
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const isSea = (x: number, y: number) => { const p = proj.invert!([x, y]); return !!p && !geoContains(landF, p); };
    // the swarm: 260 drones in a few coordinated flocks, each flock on a fast looping path
    const sw = 1 - u01(t, 174.53, 175.13);
    if (sw > 0) for (let i = 0; i < 260; i++) {
      const fl = i % 4, ph = (t - at) * (1.6 + fl * 0.25) + fl * 1.7, cx = W / 2 + Math.cos(ph) * (420 + fl * 60), cy = H / 2 + Math.sin(ph * 1.3) * (220 + fl * 25);
      const x = cx + (hash(i, 1) - 0.5) * 140 + Math.sin(t * 7 + i) * 6, y = cy + (hash(i, 2) - 0.5) * 90 + Math.cos(t * 6 + i) * 6;
      ctx.globalAlpha = sw; ctx.fillStyle = INKS[1 + fl]; ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    // sensors
    sensors.forEach(([x, y, r], i) => {
      const on = 174.93 + r * 1.3; if (t < on || !isSea(x, y)) return;
      const k = snap((t - on) / 0.2); ctx.globalAlpha = k; ctx.fillStyle = '#AFB7C2'; ctx.fillRect(x - 3, y - 3, 6, 6);
      if (t > on + 0.4 && i + 11 < sensors.length && isSea(sensors[i + 11][0], sensors[i + 11][1])) { const q = sensors[i + 11]; ctx.strokeStyle = '#7A8498'; ctx.globalAlpha = 0.5 * snap((t - on - 0.4) / 0.3); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      if (t > on + 0.4 && (i + 1) % 11 !== 0 && isSea(sensors[i + 1][0], sensors[i + 1][1])) { const q = sensors[i + 1]; ctx.strokeStyle = '#7A8498'; ctx.globalAlpha = 0.5 * snap((t - on - 0.4) / 0.3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    });
    // the submarines, found
    subs.forEach(([x, y], i) => { const on = 176.72 + i * 0.12; if (t < on) return; const k = smooth((t - on) / 0.5);
      ctx.globalAlpha = 1; ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 60 - 40 * k, 0, 7); ctx.stroke(); ctx.fillStyle = WHITE; ctx.fillRect(x - 9, y - 3, 18, 6); });
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.04 * u01(t, at, 179.48)})`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={land} fill="#15171B" stroke="#4A4F55" strokeWidth={1} /></svg>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST, opacity: 1 - u01(t, 174.53, 174.93)}}>a drone swarm</div>
    <div style={{position: 'absolute', left: 110, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST, opacity: u01(t, 175.03, 175.43)}}>a sensor network under the western Pacific</div>
    <Caption t="Illustrative · coastlines: Natural Earth" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// L46a (188.23 -> 193.53) "Militaries now have to decide whether a machine may choose for itself to kill." An autonomous
// system test, real DoD footage (DVIDS 103983712 via Commons, public domain): three F/A-18Fs release the Perdix micro-drone
// swarm over China Lake, 25 Oct 2016 (the swarm then flew its missions with no pilot steering any one drone). The source
// is 1024x576, the only copy reachable (DVIDS host blocked); upscaled. The directive is a caption only (no page on screen).
export const Autonomy: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  return <AbsoluteFill>
    {/* QA phase 0 (16 Dec): perdix.mp4 is 137 frames, the paced L46a shot 140: it held its last frame for 3 frames before the cut.
        perdix_s24.mp4 = the same file with 3 motion-compensated midpoints at its stillest frames (review/stutter/tools/make_s24.py sparse) */}
    <Clip src="p2a/perdix_s24.mp4" push={0} origin="50% 50%" />
    {/* v8 credits (audit D13): trimmed, bottom-left; the full Perdix credit (DVIDS 103983712) is in the description */}
    <Caption credit o={u01(t, at + 0.6, at + 1.1)} since={t - at - 0.6} t="DoD Directive 3000.09 (2023) · footage: US DoD" />
  </AbsoluteFill>;
};

// L46b (193.53 -> 197.63) "A war that sends no soldiers home dead is far easier to start": an aircraft with nobody on board
// comes in to land. NASA's AV-6 Global Hawk (a Northrop Grumman/US Air Force type), Wallops, 2013, public domain (720p source).
export const Uncrewed: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  return <AbsoluteFill>
    <Clip src="p2a/drone.mp4" push={0} origin="50% 55%" />
    {/* v8 credits (audit D14): trimmed to the agency, bottom-left; ARC-20130816-AAV3521 is in the description */}
    <Caption credit o={u01(t, at + 0.3, at + 0.8)} since={t - at - 0.3} t="NASA" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// L46c (197.63 -> 203.963) "…and once a rival hands that choice to a superintelligence, no country can afford to keep it in
// human hands." Two rival sides, each with its choice held by people (an ember cluster wired to its forces). On "a rival
// hands that choice to a superintelligence" the left side's ember link snaps to a machine mind (DRIFT relay); on "no country
// can afford" the right side follows. Held, ends on a still beat for the cut into L47.
export const Rivals: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const mA = useMemo(() => buildMind(7101, 900, 1800, 12, true), []), mB = useMemo(() => buildMind(7303, 900, 1800, 12, true), []);
  const people = useMemo(() => { const r = rng(5), a: number[][] = []; for (let i = 0; i < 14; i++) a.push([(r() - 0.5) * 90, (r() - 0.5) * 60]); return a; }, []);
  const side = (cx: number, handAt: number, mind: ReturnType<typeof buildMind>, ctx: CanvasRenderingContext2D) => {
    const h = snap(u01(t, handAt, handAt + 0.35)), forces = [cx, 760], hum = [cx + (cx < W / 2 ? -160 : 160), 360], ai = [cx + (cx < W / 2 ? 150 : -150), 330];
    // the forces: a row of steel squares
    for (let i = 0; i < 9; i++) { ctx.fillStyle = '#AFB7C2'; ctx.fillRect(forces[0] - 160 + i * 40 - 6, forces[1] - 6, 12, 12); }
    // people
    people.forEach(([x, y]) => { ctx.fillStyle = EMB.ember; ctx.globalAlpha = 1 - 0.55 * h; ctx.fillRect(hum[0] + x * 1.4 - 6, hum[1] + y * 1.4 - 6, 12, 12); });
    ctx.globalAlpha = 1;
    if (t >= handAt) drawMind(ctx, mind, t - handAt + 0.6, ai[0], ai[1], 260);
    // the choice: one bold line to the forces, ember (people) until it is handed over, then the machine's
    const from = h < 1 ? hum : ai;
    ctx.strokeStyle = h < 0.5 ? EMB.hot : DRIFT; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(from[0], from[1] + 40); ctx.lineTo(forces[0], forces[1] - 14); ctx.stroke();
  };
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    side(W * 0.27, 198.9, mA, ctx); side(W * 0.73, 200.98, mB, ctx);
    ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(W / 2, 140); ctx.lineTo(W / 2, 900); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  }, [f, mA, mB]); // eslint-disable-line
  const lab = (x: number, s: string, o = 1) => <div style={{position: 'absolute', left: x - 200, width: 400, top: 820, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 24, color: MIST, opacity: o}}>{s}</div>;
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    {lab(W * 0.27, 'a rival')}{lab(W * 0.73, 'every other country')}
  </AbsoluteFill>;
};
