// P2-010a (78.106 -> 88.29) · L41 "Some of these paths end in catastrophe. In others, a system takes control for what it
// judges to be our own good, perhaps to stop countries from using nuclear weapons on each other." (Review 5, N21)
// 1 · A MINI BURST (the opening's burst language, open/OpenBurst.tsx): one shared circle on black, real photographs of the
//     ways it ends badly, cuts accelerating: cyberattack (a ransom screen), markets, an empty apron in a hazmat suit,
//     a chemical-disaster drill, a city gone dark, a missile in its silo, the bomb. The circle grows as it speeds up and,
//     as in the opening, hands over to the Earth at the same place and size ("In others", 80.75).
// 2 · THE GLASS (82.0 -> 88.29): on "takes control" a glass sphere (cool = machine) comes down over the night Earth and
//     closes round it; the cities' warm lights stay on under it ("our own good"). On "using nuclear weapons" two launch
//     arcs rise (Dombarovsky -> Beijing, Yumen -> Moscow, warm) and on "each other" they stop dead under the glass: a cool
//     ring snaps round each head and the trails cool and fade. No network motif (N14).
// Photos: Pixabay Content License (assets/broll/CREDITS.txt; credits in the description, none on screen).
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS, H, W} from '../lib/theme';
import {Earth} from '../earth/Earth';
import {EMB, smooth, snap, u01} from './kit';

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
// a launch: great circle from A to B with a ballistic lift
const arcPt = (a: [number, number], b: [number, number], u: number): V3 => {
  const A = unit(a[0], a[1]), B = unit(b[0], b[1]), om = Math.acos(Math.min(1, dot(A, B))), s = Math.sin(om);
  const k1 = Math.sin((1 - u) * om) / s, k2 = Math.sin(u * om) / s, r = 1 + 0.32 * Math.sin(Math.PI * u);
  return [(A[0] * k1 + B[0] * k2) * r, (A[1] * k1 + B[1] * k2) * r, (A[2] * k1 + B[2] * k2) * r];
};
const LAUNCH: [[number, number], [number, number], number][] = [[[51.1, 59.85], [39.9, 116.4], 86.19], [[40.1, 96.5], [55.75, 37.6], 86.52]];
const STOP = 87.3, GLASS0 = 81.9, GLASS1 = 82.6;

const Glass: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const cam = camAt(f / Math.max(1, Math.round(dur * FPS) - 1));
    // the launches: warm trails that rise, then stop dead under the glass
    LAUNCH.forEach(([a, b, t0], i) => {
      if (t < t0) return;
      const run = Math.min(t, STOP) - t0, u = Math.min(0.55, run / 1.3 * 0.55);        // the head's progress along the arc
      const st = smooth(u01(t, STOP, STOP + 0.5)), fade = 1 - 0.75 * smooth(u01(t, STOP + 0.3, STOP + 1.0));
      ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = st > 0.5 ? '#8FE3FF' : EMB.hot; ctx.globalAlpha = fade;
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const p = project(cam, arcPt(a, b, u * k / 40)); if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
      ctx.stroke();
      const h = project(cam, arcPt(a, b, u)), o = project(cam, arcPt(a, b, 0));
      ctx.globalAlpha = 1; ctx.fillStyle = st > 0.5 ? '#8FE3FF' : '#FFD9B0'; ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, 6.283); ctx.fill();
      ctx.fillStyle = EMB.hot; ctx.beginPath(); ctx.arc(o.x, o.y, 4, 0, 6.283); ctx.fill();
      if (t >= STOP) {                                                                 // stopped: a cool ring snaps shut on the head
        const k = snap(u01(t, STOP + 0.05 * i, STOP + 0.05 * i + 0.35));
        ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 2; ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(h.x, h.y, 70 - 52 * k, 0, 6.283); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    // the glass: a sphere lowered over the Earth, then closed round it
    const g = snap(u01(t, GLASS0, GLASS1)), cy = H / 2 - (1 - g) * (H * 0.95), R = R_DISC * 1.075;
    if (t >= GLASS0 - 0.05) {
      const fill = ctx.createRadialGradient(W / 2, cy, R * 0.55, W / 2, cy, R);
      fill.addColorStop(0, 'rgba(63,167,201,0.0)'); fill.addColorStop(0.8, 'rgba(63,167,201,0.07)'); fill.addColorStop(1, 'rgba(143,227,255,0.26)');
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#8FE3FF'; ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, 6.283); ctx.stroke();
      // highlights: one broad soft window reflection top-left, one thin bright edge
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(220,248,255,0.16)'; ctx.beginPath(); ctx.arc(W / 2, cy, R * 0.97, rad(190), rad(275));
      ctx.arc(W / 2 + R * 0.07, cy + R * 0.07, R * 0.9, rad(272), rad(193), true); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(240,252,255,0.5)'; ctx.beginPath(); ctx.ellipse(W / 2 - R * 0.52, cy - R * 0.62, 26, 12, rad(-40), 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(220,248,255,0.55)'; ctx.beginPath(); ctx.arc(W / 2, cy, R * 0.93, rad(198), rad(250)); ctx.stroke();
      ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, cy, R * 0.88, rad(205), rad(228)); ctx.stroke();
      ctx.globalAlpha = 0.25; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, cy, R * 0.95, rad(20), rad(48)); ctx.stroke();
      // the seam where it closes: a cool flash as it lands
      const fl = (1 - smooth(u01(t, GLASS1, GLASS1 + 0.6))) * (t >= GLASS1 - 0.05 ? 1 : 0);
      if (fl > 0) { ctx.globalAlpha = fl; ctx.lineWidth = 5; ctx.strokeStyle = '#DFF8FF'; ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, 6.283); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }, [f]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={LAT} lon={LON} alt={ALT} pitch={0} heading={0} decl={-20} sunLon={-120} dLon={DLON} grade={0.1} lights={1.7} fov={FOV} />
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
  </AbsoluteFill>;
};

export const Catastrophe: React.FC<{at: number; dur: number}> = ({at = AT, dur}) => {
  const gAt = at + BURST_F / FPS, gDur = dur - BURST_F / FPS;
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={BURST_F}><Burst /></Sequence>
    <Sequence from={BURST_F} durationInFrames={Math.round(gDur * FPS)}><Glass at={gAt} dur={gDur} /></Sequence>
  </AbsoluteFill>;
};
