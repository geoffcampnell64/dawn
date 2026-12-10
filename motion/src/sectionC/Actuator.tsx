// C2 (L29 "the motors, gearboxes, batteries and sensors"): one humanoid joint actuator, exploded along one axis (generated
// still, reality brief in docs/reality_briefs_overnight.md). Slow 2.5D push and drift; the parts start dimmed and each group
// is lit on its word, with a hairline label (motor on "motors", strain-wave gear on "gearboxes", encoder on "sensors").
// The battery is not in the joint, so nothing is lit on "batteries" (no invented part).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {H, W} from '../lib/theme';
import {K, Svg, Tag} from '../charts/ChartKit';
import {Caption, cue, snap, useCanvas, useT} from '../sectionB/kit';

const S = 1.875;                                                       // part positions measured on a 1024-wide copy
type Part = {x: number; y: number; rx: number; ry: number};
const P = (x: number, y: number, rx: number, ry: number): Part => ({x: x * S, y: y * S, rx: rx * S, ry: ry * S});
const HOUSING = P(155, 250, 88, 108), BEARING = P(275, 262, 58, 96), CSPLINE = P(365, 268, 52, 92), FLEX = P(437, 275, 50, 82), WAVE = P(515, 282, 42, 72),
  STATOR = P(605, 290, 52, 96), ROTOR = P(680, 296, 44, 86), ENC = P(768, 305, 52, 100), COVER = P(880, 320, 68, 112);
const ALL = [HOUSING, BEARING, CSPLINE, FLEX, WAVE, STATOR, ROTOR, ENC, COVER];

export const Actuator: React.FC<{t0: number; t1: number}> = ({t0, t1}) => {
  const T = useT(t0), u = (T - t0) / (t1 - t0);
  const cMot = cue('L29', 'motors'), cGear = cue('L29', 'gearboxes'), cSens = cue('L29', 'sensors');
  const lit = (p: Part) => {
    if (p === STATOR || p === ROTOR) return snap((T - cMot) / 0.25);
    if (p === CSPLINE || p === FLEX || p === WAVE || p === BEARING) return snap((T - cGear) / 0.25);
    if (p === ENC) return snap((T - cSens) / 0.25);
    return snap((T - cSens - 0.35) / 0.4);
  };
  const sc = 1.0 + 0.045 * u, dx = -22 * u;
  const canvas = useCanvas((ctx) => {
    // a dimming veil over every part not yet lit (soft ellipse), the lit ones at full value
    ALL.forEach((p) => {
      const a = 0.62 * (1 - lit(p)); if (a <= 0.001) return;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.75, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.rx * 1.25, p.ry * 1.2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
    });
  }, [T]);
  const lab = (p: Part[], t: number, text: string, below = true) => {
    const a = snap((T - t) / 0.3); if (a <= 0) return null;
    const x0 = Math.min(...p.map((q) => q.x - q.rx * 0.6)), x1 = Math.max(...p.map((q) => q.x + q.rx * 0.6));
    const yb = Math.max(...p.map((q) => q.y + q.ry)) + 26, yt = Math.min(...p.map((q) => q.y - q.ry)) - 26;
    const y = below ? yb : yt;
    return <g opacity={a}>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke={K.white} strokeWidth={1} />
      <line x1={x0} x2={x0} y1={y} y2={y + (below ? -10 : 10)} stroke={K.white} strokeWidth={1} /><line x1={x1} x2={x1} y1={y} y2={y + (below ? -10 : 10)} stroke={K.white} strokeWidth={1} />
      <Tag x={(x0 + x1) / 2} y={below ? y + 36 : y - 16} t={text} size={26} anchor="middle" />
    </g>;
  };
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateX(${dx}px) scale(${sc})`, transformOrigin: '50% 52%'}}>
      <Img src={staticFile('sectionC/c02_actuator.jpg')} style={{width: W, height: H}} />
      {canvas}
      <Svg>
        {lab([STATOR, ROTOR], cMot, 'frameless torque motor')}
        {lab([CSPLINE, FLEX, WAVE], cGear, 'strain-wave gear', false)}
        {lab([ENC], cSens, 'encoder: the position sensor', false)}
      </Svg>
    </AbsoluteFill>
    <Caption t="one humanoid joint, exploded · illustration (generated image)" />
  </AbsoluteFill>;
};
