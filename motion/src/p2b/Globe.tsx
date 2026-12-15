// The approved Earth (earth/Earth.tsx), twice, never the same:
// P2-034-036 · L55 (span 119.7 -> 148.4): one continuous globe shot. Night over the North Pacific (Black Marble lights), the
//   camera turning slowly toward East Asia. "access in exchange for verification": two arcs draw across the Pacific, access
//   (ink) one way, verification (white) the other; packets flow on their words; China is ringed on "China included"; on
//   "a fixed share" a stream peels off the access arc to "climate" (no percentage: illustrative). "In September 2026 … a channel
//   for reporting AI incidents" (fact: the US–China AI dialogue, Sept 2026): the two Pact arcs step back and one clean warm line
//   (a channel between governments: human) joins the two countries, labelled; a report crosses it on "reporting".
// P2-048 · L61 (span 238.5 -> 246.4): first light. The same ocean seen closer; the terminator sweeps west over the Pacific
//   toward China and the limb takes the sunrise (no flare).
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Earth} from '../earth/Earth';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, Lab, MIST, STEEL, WHITE, cue, hash, smooth, u01, D49, D55, ws} from './kit';
const EMB = '#E46C26';   // warm: people (the channel is between governments)

type V3 = [number, number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const unit = (lat: number, lon: number): V3 => [-Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.cos(rad(lon))];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(...a));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// the Earth component's camera (same maths as its shader), straight down (pitch 0, heading 0)
const camera = (lat: number, lon: number, alt: number, fov: number) => {
  const N = unit(lat, lon);
  const north = norm(sub([0, 1, 0], mul(N, N[1])));
  const fwd = mul(N, -1);
  let up: V3 = north;                          // pitch < 5: up = the heading direction (north)
  const right = norm(cross(fwd, up)); up = norm(cross(right, fwd));
  const pos = mul(N, 1 + alt), tn = Math.tan(rad(fov) / 2), aspect = 1920 / 1080;
  return (P: V3): [number, number, boolean] => {
    const d = sub(P, pos), z = dot(d, fwd), x = dot(d, right), y = dot(d, up);
    // hidden if the ray from the camera meets the sphere before P
    const rd = norm(d), b = dot(pos, rd), c = dot(pos, pos) - 1, disc = b * b - c, tHit = -b - Math.sqrt(Math.max(0, disc));
    const hidden = disc > 0 && tHit > 0 && tHit < Math.hypot(...d) - 1e-4;
    return [(x / z / (aspect * tn) + 1) / 2 * 1920, (1 - (y / z / tn + 1) / 2) * 1080, hidden];
  };
};
// a great-circle arc lifted above the surface
const arc = (a: V3, b: V3, lift: number, n = 64): V3[] => {
  const om = Math.acos(Math.min(1, dot(a, b))), out: V3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(om); const p = add(mul(a, Math.sin((1 - u) * om) / s), mul(b, Math.sin(u * om) / s)); out.push(mul(norm(p), 1 + lift * Math.sin(Math.PI * u))); }
  return out;
};

const US = unit(37.4, -122.1), CN = unit(31.2, 121.5);
const G = {lat: 31, lon: -171, alt: 2.0, fov: 50, dLon: -10};

export const PactGlobe: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), AT = ws(146.113 + D49 + D55), t = AT + f / 24;
  const u = f / Math.max(1, durationInFrames - 1), e = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
  const P = camera(G.lat, G.lon + G.dLon * e, G.alt, G.fov);
  const c = useMemo(() => ({core: cue('L55', 'core'), acc: cue('L55', 'access'), ver: cue('L55', 'verification'), chip: cue('L55', 'chip'), insp: cue('L55', 'inspected'),
    china: cue('L55', 'China'), guar: cue('L55', 'guaranteed'), rev: cue('L55', 'revenue'), fixed: cue('L55', 'fixed'), clim: cue('L55', 'climate'),
    sept: cue('L55', 'September'), agreed: cue('L55', 'agreed'), chan: cue('L55', 'channel'), rep: cue('L55', 'reporting'), inc: cue('L55', 'incidents')}), []);
  const H = useMemo(() => arc(US, CN, 0.28, 96), []);
  const A = useMemo(() => arc(US, CN, 0.42), []), V = useMemo(() => arc(CN, US, 0.16), []);
  const CL: V3 = useMemo(() => mul(unit(14, -176), 1.2), []);
  const draw = (pts: V3[], k: number) => {
    const n = Math.floor((pts.length - 1) * k); let d = '';
    for (let i = 0; i <= n; i++) { const [x, y, h] = P(pts[i]); d += (i === 0 || h ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' '; }
    return d;
  };
  const kA = smooth(u01(t, c.acc, c.acc + 1.0)), kV = smooth(u01(t, c.ver, c.ver + 1.0));
  const flowV = smooth(u01(t, c.chip, c.chip + 0.5)), flowA = smooth(u01(t, c.guar, c.guar + 0.5)), flowR = smooth(u01(t, c.rev, c.rev + 0.5));
  const peel = smooth(u01(t, c.fixed, c.fixed + 1.2));
  // the incident channel: the Pact arcs step back while it is told, then return (the channel stays, quieter)
  const back = smooth(u01(t, c.sept - 0.2, c.sept + 0.4)) * (1 - smooth(u01(t, c.fixed - 0.3, c.fixed + 0.5)));
  const kH = smooth(u01(t, c.agreed - 0.2, c.chan + 0.3)), hOn = smooth(u01(t, c.agreed - 0.2, c.agreed + 0.2)), hQuiet = 1 - 0.55 * smooth(u01(t, c.fixed, c.fixed + 0.8));
  const ping = u01(t, c.rep, c.inc + 0.7), [hx, hy] = P(H[Math.floor(H.length / 2)]);
  const packets = (pts: V3[], n: number, speed: number, color: string, op: number, off = 0, filt?: (q: number) => boolean) => op <= 0 ? null : Array.from({length: n}, (_, q) => {
    if (filt && !filt(q)) return null;
    const ph = ((t * speed + hash(q, 3 + off)) % 1); const [x, y, h] = P(pts[Math.floor(ph * (pts.length - 1))]);
    return h ? null : <rect key={`${off}-${q}`} x={x - 4} y={y - 4} width={8} height={8} fill={color} opacity={op * Math.min(1, Math.sin(ph * Math.PI) * 3)} />;
  });
  // the climate stream: from the access arc's crest up to the climate node
  const crest = A[Math.floor(A.length / 2)];
  const S = useMemo(() => Array.from({length: 33}, (_, i) => { const w = i / 32; return add(mul(crest, 1 - w), mul(CL, w)); }), [crest, CL]);
  const [ux, uy] = P(mul(US, 1)), [cx, cy] = P(mul(CN, 1)), [kx, ky] = P(CL), [ax, ay] = P(crest), [vx, vy] = P(V[Math.floor(V.length / 2)]);
  const lab = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={G.lat} lon={G.lon} alt={G.alt} pitch={0} heading={0} fov={G.fov} decl={-22} sunLon={20} dLon={G.dLon} grade={0.25} lights={1.7} exposure={1.4} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g opacity={1 - 0.8 * back}>
      <path d={draw(A, kA)} fill="none" stroke={INKS[1]} strokeWidth={2.4} />
      <path d={draw(V, kV)} fill="none" stroke={WHITE} strokeWidth={1.6} />
      {packets(A, 16, 0.22, INKS[1], flowA)}
      {packets(A, 7, 0.22, STEEL, flowR, 40)}
      {packets(V, 12, 0.18, WHITE, flowV, 80)}
      {peel > 0 && <path d={draw(S, peel)} fill="none" stroke={INKS[1]} strokeWidth={1.6} strokeDasharray="5 5" />}
      {peel > 0.6 && packets(S, 6, 0.35, INKS[5], peel, 120)}
      {peel > 0.9 && <circle cx={kx} cy={ky} r={10} fill="none" stroke={INKS[5]} strokeWidth={2} />}
      </g>
      {kH > 0 && <path d={draw(H, kH)} fill="none" stroke={EMB} strokeWidth={2.2} opacity={hOn * hQuiet} />}
      {ping > 0 && ping < 1 && (() => { const [x, y, h] = P(H[Math.floor(smooth(ping) * (H.length - 1))]); return h ? null : <g><circle cx={x} cy={y} r={6} fill={EMB} /><circle cx={x} cy={y} r={14} fill="none" stroke={EMB} strokeWidth={1.2} opacity={0.6} /></g>; })()}
      <circle cx={cx} cy={cy} r={16 + 6 * lab(c.china)} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={lab(c.china)} />
      <circle cx={ux} cy={uy} r={16} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={lab(c.core)} />
    </svg>
    <Lab x={ux + 26} y={uy + 6} t="United States" size={22} mono c={MIST} o={lab(AT + 0.3)} />
    <Lab x={cx - 26} y={cy + 6} t="China" size={22} mono c={t > c.china ? WHITE : MIST} o={lab(AT + 0.3)} right />
    <Lab x={ax} y={ay - 70} t="access: computing power, models, a share of revenue" size={26} center o={lab(c.acc + 0.4) * (1 - back)} />
    <Lab x={vx} y={vy + 64} t="verification: chip accounting, inspected data centres" size={26} center o={lab(c.ver + 0.4) * (1 - back)} />
    <Lab x={hx} y={hy - 66} t="AI incident channel · agreed Sept 2026" size={30} c={EMB} center o={lab(c.agreed) * (1 - lab(c.fixed - 0.3, 0.5))} />
    <Lab x={hx} y={hy - 26} t="US–China AI dialogue: incidents reported, government to government" size={20} mono c={MIST} center o={lab(c.chan + 0.3) * (1 - lab(c.fixed - 0.3, 0.5))} />
    <Lab x={kx + 20} y={ky - 46} t="climate" size={32} o={lab(c.clim - 0.6)} />
    <Lab x={kx + 20} y={ky - 4} t="a fixed share of computing" size={20} mono c={MIST} o={lab(c.fixed + 0.8)} />
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: lab(c.core)}}>The Pact's core · access in exchange for verification</div>
    <Caption tr top={40} t={back > 0.5 ? 'US–China AI dialogue, September 2026: agreed AI incident channel. Earth: NASA Blue Marble and Black Marble.' : "Illustrative (this film's proposal). Earth: NASA Blue Marble and Black Marble."} since={back > 0.5 ? t - c.sept - 0.1 : t > c.fixed ? t - c.fixed - 0.1 : t - AT} />
  </AbsoluteFill>;
};

// P2-048 · first light over the Pacific, sweeping west toward China
export const DawnGlobe: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Earth lat={30} lon={150} alt={1.7} pitch={0} heading={0} fov={50} decl={-22} sunLon={232} dSun={-22} dLon={-4} grade={0.1} lights={1.3} exposure={1.5} dawn={1} />
  <Caption credit t="Earth: NASA Blue Marble and Black Marble" />{/* v8 credits (audit E20): agency picture credit, bottom-left */}
</AbsoluteFill>;
