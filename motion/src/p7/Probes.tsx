// P7-020 · L143 "In this version, the first test mission sets out in the late twenty thirties. By twenty forty, probes are heading to
// every corner of the solar system, and dozens more are bound for interstellar space."
// 14 Dec notes #13 (build_p7): real orbital mechanics, baked by tools/edit/p7_orbits.py into data/orbits.json (sources there and in
// review/build_p7/notes.md). Plan view of the ecliptic, heliocentric, ONE linear scale per frame (the camera pulls out; no log axis).
//   the clock  opens on today (Dec 2026) with the probes already flying where they really are: Europa Clipper at its Earth flyby
//              (3 Dec 2026), JUICE just past its Sep 2026 Earth flyby, Psyche past Mars, Lucy between the Trojan swarms; then runs
//              to the late 2030s, where the solar-lens test mission (a solar-sail "sundiver": falls to 0.15 AU, whips round the Sun,
//              leaves at 22 AU/yr) sets out on "sets out", and on to 2040.
//   planets    JPL Keplerian elements (Standish), moving on their real orbits; streaked while the clock runs fast (one frame of motion)
//   probes     two-body conics through the published flyby dates (the kinks are the gravity assists); past (before Dec 2026)
//              solid, plans and forecasts dashed (house rule); flybys left as small rings. After arrival a probe stays with its
//              target (Jupiter, Saturn's Titan, Psyche). Voyagers 1/2 and New Horizons: where they really are, on their real headings.
//   "dozens"   the interstellar fleet (sail sundivers launched 2036-2040, 15-25 AU/yr) lights up with the ways they are headed;
//              the camera pulls out past the heliopause to the Voyagers.
// Colours as before: probes cool (machine work), the solar-lens mission gold (the lens shot's light), Voyagers / New Horizons grey.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut} from '../lib/theme';
import {ForecastTag} from '../lib/ForecastTag';
import orbits from './data/orbits.json';
import {Caption, HEAT, Lab, MIST, W, WHITE, cueAfter, cueAny, drift, fade, lerp, u01, useCanvas, useT} from './kit';

const COOL_P = '#3FA7C9', COOL_HI_P = '#A6CFDD', GREY = '#C9C2B6';
const TODAY_Y = 2026.92;                                                 // 3 Dec 2026 (Clipper's Earth flyby) ~ the film's "today"
type Tr = {name: string; kind: string; pts: number[][]; ev: {y: number; x?: number; yy?: number; label: string}[]; attach?: string};
const TRACKS = (orbits as unknown as {tracks: Tr[]}).tracks;
const PL = (orbits as unknown as {planets: Record<string, number[]>}).planets;
const PCOL: Record<string, string> = {Venus: '#D8C9A0', Earth: '#6FA8DC', Mars: '#C9744A', Jupiter: '#D8B98E', Saturn: '#E3CF9E', Uranus: '#9FD3D8', Neptune: '#6F8FD8'};
const D2R = Math.PI / 180;
// heliocentric ecliptic x, y (AU) of a planet at decimal year Y (Standish elements + rates per century)
const planetXY = (name: string, Y: number): [number, number] => {
  const p = PL[name], T = (Y - 2000.0) / 100;
  const [a, e, I, L, wb, O] = [0, 1, 2, 3, 4, 5].map((k) => p[k] + p[k + 6] * T);
  const w = (wb - O) * D2R, M = ((((L - wb) % 360) + 540) % 360 - 180) * D2R;
  let E = M; for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cO = Math.cos(O * D2R), sO = Math.sin(O * D2R), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(I * D2R);
  return [(cO * cw - sO * sw * ci) * xp + (-cO * sw - sO * cw * ci) * yp, (sO * cw + cO * sw * ci) * xp + (-sO * sw + cO * cw * ci) * yp];
};
// position on a baked track at year Y (null outside it, unless the probe has arrived and stays with its target)
const trackXY = (tr: Tr, Y: number): [number, number] | null => {
  const P = tr.pts; if (Y < P[0][0]) return null;
  if (Y >= P[P.length - 1][0]) return tr.attach ? planetXY(tr.attach, Y) : [P[P.length - 1][1], P[P.length - 1][2]];
  let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= Y) lo = m; else hi = m; }
  const u = (Y - P[lo][0]) / (P[hi][0] - P[lo][0]); return [lerp(P[lo][1], P[hi][1], u), lerp(P[lo][2], P[hi][2], u)];
};
const PHI = 87 * D2R;                                                    // view turned so the Voyagers' way out (lon ~273 deg) is screen-right
const LAUNCHED = ['Europa Clipper', 'JUICE', 'Psyche', 'Lucy'];
const niceBar = (s: number) => { for (const L of [0.5, 1, 2, 5, 10, 20, 50, 100]) if (L * s >= 110) return L; return 100; };

export const Probes: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const C = useMemo(() => {
    const sets = cueAny('L143', ['sets'], at + 2.2), by = cueAfter('L143', ['By', 'before'], sets, sets + 3.1);
    const late = cueAfter('L143', ['thirties', '2030s'], sets, sets + 1.3, true);
    const corner = cueAfter('L143', ['corner', 'every'], by, by + 2.5), dozens = cueAfter('L143', ['dozens', 'fleet', 'interstellar'], by, end - 3);
    return {run0: at + 1.3, launch: Math.min(late, by - 1.2), sets, by, corner, dozens};
  }, [at, end]);
  // the clock (decimal year): today (held while "In this version" is said) -> the late 2030s (the sundiver launches as "the late
  // twenty thirties" ends) -> 2040 on "By twenty forty", then a slow creep
  const clock = (tt: number) => tt < C.run0 ? TODAY_Y : tt < C.launch ? lerp(TODAY_Y, 2038.62, easeInOut(u01(tt, C.run0, C.launch))) :
    tt < C.by ? lerp(2038.62, 2040.0, u01(tt, C.launch, C.by)) : 2040.0 + 0.04 * (tt - C.by);
  const D = clock(t), dD = Math.max(0, D - clock(t - 1 / 24));
  // the camera: px per AU (geometric between keys, each frame linear) and where the Sun sits
  const L = Math.log, z1 = drift(u01(t, C.run0, C.launch)), z2 = drift(u01(t, C.by - 0.6, C.corner)), z3 = drift(u01(t, C.dozens - 0.2, C.dozens + 1.8));
  const s = Math.exp(L(60) + (L(29) - L(60)) * z1 + (L(10.2) - L(29)) * z2 + (L(2.5) - L(10.2)) * z3);
  const cx = lerp(960, 700, z3), cy = 540;
  const P = (x: number, y: number): [number, number] => [cx + s * (x * Math.cos(PHI) - y * Math.sin(PHI)), cy - s * (x * Math.sin(PHI) + y * Math.cos(PHI))];
  const fleetO = fade(t, C.dozens - 0.3, C.dozens + 0.5);
  const canvas = useCanvas((ctx) => {
    const ring = (r: number, st: string, lw = 1.2) => { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r * s, 0, Math.PI * 2); ctx.stroke(); };
    const band = (r0: number, r1: number, a: number) => { ctx.fillStyle = `rgba(175,183,194,${a})`; ctx.beginPath(); ctx.arc(cx, cy, r1 * s, 0, Math.PI * 2); ctx.arc(cx, cy, r0 * s, 0, Math.PI * 2, true); ctx.fill(); };
    band(2.1, 3.3, 0.06 * fade(3.3 * s, 700, 450)); band(30, 50, 0.045 * fade(50 * s, 640, 480));                            // the asteroid belt, the Kuiper belt
    ring(120, 'rgba(245,211,160,0.45)', 1.5);                            // the heliopause (~120 AU, where the Voyagers crossed)
    // planets' orbits (real ellipses, sampled once a frame from the current elements) and the planets, streaked by one frame of motion
    Object.keys(PCOL).forEach((n) => {
      const per = Math.pow(PL[n][0], 1.5);
      ctx.strokeStyle = 'rgba(175,183,194,0.32)'; ctx.lineWidth = 1.1; ctx.beginPath();
      for (let k = 0; k <= 96; k++) { const [x, y] = P(...planetXY(n, D + per * k / 96)); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      const r = n === 'Jupiter' || n === 'Saturn' ? 6 : n === 'Uranus' || n === 'Neptune' ? 5 : 4;
      ctx.strokeStyle = PCOL[n]; ctx.fillStyle = PCOL[n];
      if (dD / per > 0.004) { ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.beginPath();          // one frame of motion, as a thin streak
        for (let k = 0; k <= 10; k++) { const [x, y] = P(...planetXY(n, D - dD * (1 - k / 10))); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); ctx.globalAlpha = 1; }
      { const [x, y] = P(...planetXY(n, D)); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    });
    ctx.fillStyle = '#FFE9C4'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    // tracks: solid up to today, dashed after (plans and forecasts), to the clock's date; head marker; passed flybys as rings
    TRACKS.forEach((tr) => {
      const fleet = tr.kind === 'fleet'; if (fleet && fleetO <= 0) return;
      const sgl = tr.name.startsWith('Solar-lens'), far = tr.name.startsWith('Voyager') || tr.name === 'New Horizons';
      const col = sgl ? HEAT.crest : far ? GREY : fleet ? WHITE : COOL_P;
      const pts = tr.pts; if (D < pts[0][0]) return;
      const seg = (from: number, to: number, dash: boolean) => {
        if (to <= from) return; ctx.setLineDash(dash ? [6, 6] : []); ctx.beginPath(); let first = true;
        for (const q of pts) { if (q[0] < from) continue; if (q[0] > to) break; const [x, y] = P(q[1], q[2]); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); }
        const h = trackXY(tr, Math.min(to, pts[pts.length - 1][0])); if (h && !first) { const [x, y] = P(...h); ctx.lineTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
      };
      ctx.strokeStyle = col; ctx.lineWidth = fleet ? 1.1 : sgl ? 2 : 1.5; ctx.globalAlpha = fleet ? 0.55 * fleetO : far ? 0.6 : 0.9;
      seg(pts[0][0], Math.min(D, TODAY_Y), false); seg(Math.max(pts[0][0], TODAY_Y), D, true);
      // the fleet's way on (where each is bound), faint, from "dozens"
      if (fleet && D < pts[pts.length - 1][0]) { const h = trackXY(tr, D)!, e = pts[pts.length - 1], dx = e[1] - h[0], dy = e[2] - h[1], n = Math.hypot(dx, dy) || 1;
        ctx.globalAlpha = 0.22 * fleetO; ctx.setLineDash([4, 8]); const [x0, y0] = P(...h), [x1, y1] = P(h[0] + dx / n * 260, h[1] + dy / n * 260);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = fleet ? fleetO : 1;
      tr.ev.forEach((ev) => { if (ev.x === undefined || ev.y > D || ev.label === 'launch' || ev.y < 2024.5) return; const [x, y] = P(ev.x, ev.yy!);
        ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke(); });
      const h = trackXY(tr, D); if (h) { const [x, y] = P(...h); ctx.fillStyle = sgl ? HEAT.crest : far ? GREY : fleet ? WHITE : COOL_HI_P; const r = fleet ? 3 : 5; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
      ctx.globalAlpha = 1;
    });
  }, [t]);
  // labels: the probes already flying (today), the Voyagers and the heliopause (context the narration does not give)
  const named = LAUNCHED.map((n, i) => { const tr = TRACKS.find((q) => q.name === n)!, h = trackXY(tr, D); if (!h) return null; const [x, y] = P(...h);
    const o = fade(t, at + 0.15 + i * 0.08, at + 0.55 + i * 0.08) * (1 - fade(t, C.run0 + 0.2, C.run0 + 0.6));
    return o > 0.01 ? <Lab key={n} x={x + 12} y={y + (i % 2 ? 6 : -28)} t={n} size={18} mono c={COOL_HI_P} o={o} shadow /> : null; });
  const voy = ['Voyager 1', 'Voyager 2', 'New Horizons'].map((n) => { const h = trackXY(TRACKS.find((q) => q.name === n)!, D)!; const [x, y] = P(...h);
    const o = fade(t, C.dozens + 0.6, C.dozens + 1.2); return x > 120 && x < W - 260 && y > 250 && y < 860 && o > 0.01 ?
      <Lab key={n} x={x + 12} y={y - 26} t={n.startsWith('Voyager') ? `${n} · already there` : n} size={18} mono c={GREY} o={o} shadow /> : null; });
  const hp: [number, number] = [cx, cy + 120 * s + 10];
  const bar = niceBar(s);
  const yr = D < TODAY_Y + 0.01 ? 'Dec 2026 · today' : String(Math.floor(D + 1e-6));
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    {named}{voy}
    <Lab x={hp[0]} y={Math.min(hp[1], 852)} t="heliopause · ~120 AU: interstellar space begins" size={18} mono c={HEAT.crest} center o={fade(t, C.dozens + 0.8, C.dozens + 1.4)} shadow />
    <ForecastTag at={C.run0 - at} />
    <svg width={W} height={1080} style={{position: 'absolute', inset: 0}}><g opacity={fade(t, at + 0.2, at + 0.6)} stroke={WHITE} strokeWidth={2}>
      <line x1={110} x2={110 + bar * s} y1={800} y2={800} /><line x1={110} x2={110} y1={792} y2={808} /><line x1={110 + bar * s} x2={110 + bar * s} y1={792} y2={808} /></g></svg>
    <Lab x={110} y={814} t={`${bar} AU`} size={18} mono c={MIST} o={fade(t, at + 0.2, at + 0.6)} />
    <Lab x={110} y={742} t={yr} size={26} mono c={WHITE} o={fade(t, at + 0.2, at + 0.6)} />
    <Caption t="Planets: JPL orbital elements · probes on two-body orbits through their published launch and flyby dates (NASA, ESA); Interstellar Probe: JHU APL study; solar-sail missions after Turyshev et al. 2020 · the ecliptic from above, one linear scale"
      top={180} o={fade(t, at + 0.3, at + 0.8)} since={t - at - 0.3} />
  </AbsoluteFill>;
};
