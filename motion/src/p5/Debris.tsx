// P5-032a · L119 "robots and ground-based lasers clear away decades of debris from earlier launches" (VO v8 take): the two real
// methods side by side, each landing on its word (one composition, nothing returns).
//  Left (on "robots"): drawn, illustrative. A servicer closes on a tumbling spent upper stage, its arm takes the payload adapter ring
//  at the stage's top end (the part Astroscale's ADRAS-J2 plans to grab on a spent H-IIA stage; docs/future_refs_space.md FC27), and
//  the tumble is damped. Stage = steel (neutral), servicer = the machines' ink.
//  Right (on "ground-based"): NASA Goddard's Laser Ranging Facility beaming into the night sky (NASA, public domain; the ground-laser
//  removal concept: NASA OTPS, Colvin & Locke 2024). The ADRAS-J inspection photo (Commons, CC BY-SA 4.0) can replace the drawing
//  once Commons stops rate-limiting.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {INKS} from '../abstract/Neural';
import {Caption, Floor, H, Lab, STEEL, STEEL_D, Svg, W, cue, fade, hash, lerp, smooth, snap, u01, useT} from './kit';

const PW = 956;                                           // panel width; 8 px gutter
const LASER_IMG = 'p5/laser_ranging.jpg';                 // NASA GSFC_20171208_Archive_e001957, cropped to the panel

const rot = ([x, y]: [number, number], a: number, [cx, cy]: [number, number]): [number, number] =>
  [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];

export const Debris: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tR = cue('L119', 'robots'), tL = cue('L119', 'ground-based'), tD = cue('L119', 'debris');
  // servicer timeline: flies in from the upper right, arm reaches, grabs, tumble damped
  const tArr = tR + 0.9, tGrab = tArr + 0.9, tStill = tGrab + 1.2;
  const C: [number, number] = [430, 560];                // stage centre (left panel)
  const w0 = -0.10;                                       // tumble rate, rad/s, until the grab; damped to zero after
  const ang = (t: number) => { const a0 = -0.55 + w0 * (Math.min(t, tGrab) - at);
    if (t <= tGrab) return a0; const u = Math.min(1, (t - tGrab) / (tStill - tGrab)); return a0 + w0 * (tStill - tGrab) * (u - u * u / 2); };
  const a = ang(s);
  // stage geometry (unrotated, px): 4 m x 10 m body (~38 px/m), nozzle at the bottom, adapter ring at the top
  const bw = 150, bh = 380, top = C[1] - bh / 2, bot = C[1] + bh / 2;
  const P = (x: number, y: number) => rot([x, y], a, C);
  const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z';
  const ring = P(C[0], top - 18);
  // servicer: approaches, then holds station a fixed arm's length from the ring (and turns with the stage after the grab)
  const arr = smooth(u01(s, at, tArr));
  const hold: [number, number] = [ring[0] + 250, ring[1] - 120];
  const sv: [number, number] = [lerp(820, hold[0], arr), lerp(470, hold[1], arr)];   // drifts in from the lower right, clear of the labels
  const reach = smooth(u01(s, tArr, tGrab));
  const sh: [number, number] = [sv[0] - 52, sv[1] + 18];   // arm shoulder
  const rest: [number, number] = [sh[0] - 40, sh[1] + 70];
  const tip: [number, number] = [lerp(rest[0], ring[0] + 8, reach), lerp(rest[1], ring[1], reach)];
  // 2-link arm, elbow up
  const L1 = 150, L2 = 150, dx = tip[0] - sh[0], dy = tip[1] - sh[1], d = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
  const th = Math.atan2(dy, dx) - Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const el: [number, number] = [sh[0] + L1 * Math.cos(th), sh[1] + L1 * Math.sin(th)];
  const grabbed = s >= tGrab, ink = INKS[5];
  const laserIn = snap((s - (tL - 0.15)) / 0.5);
  const deb = Array.from({length: 26}, (_, i) => [hash(i, 3) * PW, 120 + hash(i, 4) * 860, 1.5 + hash(i, 5) * 2.5, hash(i, 6) * 8] as const);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* right panel: the real ground laser */}
    <div style={{position: 'absolute', left: PW + 8, top: 0, width: W - PW - 8, height: H, overflow: 'hidden', opacity: laserIn,
      clipPath: `inset(0 0 0 ${(1 - laserIn) * 100}%)`}}>
      <Img src={staticFile(LASER_IMG)} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.02 + 0.05 * smooth(u01(s, tL, tL + 5))})`, transformOrigin: '45% 75%'}} />
    </div>
    <Svg>
      {/* small debris drifting in the left panel */}
      {deb.map(([x, y, r, v], i) => <rect key={i} x={(x + v * (s - at) * 6) % PW} y={y} width={r} height={r} fill={STEEL_D} opacity={0.7} />)}
      {/* the spent stage */}
      <path d={poly([P(C[0] - bw / 2, top), P(C[0] + bw / 2, top), P(C[0] + bw / 2, bot), P(C[0] - bw / 2, bot)])} fill="#14171c" stroke={STEEL} strokeWidth={2.5} />
      {[0.2, 0.45, 0.7].map((f) => { const y = top + f * bh, [x1, y1] = P(C[0] - bw / 2, y), [x2, y2] = P(C[0] + bw / 2, y);
        return <line key={f} x1={x1} y1={y1} x2={x2} y2={y2} stroke={STEEL_D} strokeWidth={1.5} />; })}
      <path d={poly([P(C[0] - 30, bot), P(C[0] + 30, bot), P(C[0] + 62, bot + 110), P(C[0] - 62, bot + 110)])} fill="#0d0f12" stroke={STEEL} strokeWidth={2} />
      <path d={poly([P(C[0] - 52, top), P(C[0] + 52, top), P(C[0] + 40, top - 18), P(C[0] - 40, top - 18)])} fill="#14171c" stroke={grabbed ? ink : STEEL} strokeWidth={2.5} />
      {/* the servicer: bus, two solar wings, arm */}
      <g opacity={fade(s, at, at + 0.3)}>
        {[-1, 1].map((k) => <g key={k}><rect x={sv[0] + (k < 0 ? -190 : 50)} y={sv[1] - 22} width={140} height={44} fill="none" stroke={ink} strokeWidth={1.5} />
          {[1, 2, 3].map((j) => <line key={j} x1={sv[0] + (k < 0 ? -190 : 50) + j * 35} x2={sv[0] + (k < 0 ? -190 : 50) + j * 35} y1={sv[1] - 22} y2={sv[1] + 22} stroke={ink} strokeWidth={0.8} opacity={0.6} />)}
          <line x1={sv[0] + k * 40} x2={sv[0] + k * 50} y1={sv[1]} y2={sv[1]} stroke={ink} strokeWidth={2} /></g>)}
        <rect x={sv[0] - 40} y={sv[1] - 40} width={80} height={80} fill="#0b0f0d" stroke={ink} strokeWidth={2.5} />
        <polyline points={`${sh[0]},${sh[1]} ${el[0]},${el[1]} ${tip[0]},${tip[1]}`} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        {[sh, el].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#0b0f0d" stroke={ink} strokeWidth={2} />)}
        <path d={`M${tip[0] - 12},${tip[1] - (grabbed ? 8 : 14)} L${tip[0]},${tip[1]} L${tip[0] - 12},${tip[1] + (grabbed ? 8 : 14)}`} fill="none" stroke={ink} strokeWidth={4} />
      </g>
      <line x1={PW + 4} x2={PW + 4} y1={0} y2={H} stroke="#000" strokeWidth={8} />
    </Svg>
    <Floor />
    <Lab x={64} y={60} t="robots capture the big pieces" size={32} o={fade(s, tR - 0.05, tR + 0.35)} />
    <Lab x={64} y={104} t="a servicer grabs a spent rocket stage · drawn, illustrative" size={20} mono o={fade(s, tR + 0.2, tR + 0.6)} c="#D8D2CA" />
    <Lab x={PW + 8 + 56} y={60} t="ground-based lasers nudge small ones down" size={32} o={fade(s, tL + 0.1, tL + 0.5)} />
    <Lab x={PW + 8 + 56} y={104} t="to burn up in the atmosphere · NASA studied it in 2024" size={20} mono o={fade(s, tL + 0.3, tL + 0.7)} c="#D8D2CA" />
    {/* QA 12 Dec: the shared line sits low and centred across both panels (top-left it overprinted "robots capture the big pieces") */}
    <div style={{textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}><Lab x={W / 2} y={822} t="decades of debris from earlier launches" size={40} anchor="middle" o={fade(s, tD - 0.2, tD + 0.2)} /></div>
    <Caption t="Ground-laser debris removal: NASA OTPS study (Colvin & Locke, 2024)" o={fade(s, at + 0.3, at + 0.9)} since={s - at - 0.3} />
  </AbsoluteFill>;
};
