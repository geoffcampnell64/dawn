// C7a (L31 "The joints alone make up roughly half of what a humanoid costs."): its own shot (Geoff review 5, N6: it felt tucked
// in, and the smooth morph into "robots building robots" implied a link that does not exist). One humanoid (the C4 Apollo
// render, front frame, held) with its joints marked; on "joints" the joint rings light (mint = machine), on "make up" a parts-bill
// bar draws and hairlines run from the joints to it, and the joints' share fills to roughly half on "half" (estimates 40-60%).
// Held through "costs", then a hard cut to Fleet (b).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, INKS, cue, drawLive, lin, makeLive, smooth, snap, useCanvas, useT} from '../sectionB/kit';

const ROBOT = INKS[5];
// Apollo front frame (motion/public/sectionC/c4_hum/0001.png, 512 px): joint centres in source px, marked approximately
const JOINTS: [number, number][] = [
  [257, 95],                                   // neck
  [195, 120], [313, 120], [178, 198], [337, 198], [175, 245], [342, 245],   // shoulders, elbows, wrists
  [257, 205],                                  // waist
  [230, 248], [285, 248], [222, 355], [292, 355], [217, 440], [292, 440],   // hips, knees, ankles
];
const S = 1.6, CX = 440, TOP = 215;           // shown at 1.6x (clear of the title); source x 257 -> screen CX; source y 28 (head top) -> TOP
const sx = (x: number) => CX + (x - 257) * S, sy = (y: number) => TOP + (y - 28) * S;
const BAR = {x: 880, y: 500, w: 880, h: 120};

export const CostShare: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cJ = cue('L31', 'joints'), cMake = cue('L31', 'make'), cHalf = cue('L31', 'half'), cCost = cue('L31', 'costs', 1, true);
  const push = 1 + 0.025 * lin(T, t0, cCost + 1.2);                       // slow push, tokens: ~6 % / 10 s
  const jA = (i: number) => snap((T - cJ - i * 0.05) / 0.25);
  const barA = snap((T - cMake + 0.1) / 0.35);
  const share = 0.5 * smooth(lin(T, cMake + 0.15, cHalf + 0.3));
  const halfA = snap((T - cHalf) / 0.3);
  const web = useMemo(() => makeLive([{x: BAR.x, y: BAR.y, w: BAR.w / 2, h: BAR.h}], 2.4, 23), []);
  const canvas = useCanvas((ctx) => {
    if (share > 0) { ctx.globalAlpha = 0.2; ctx.fillStyle = ROBOT; ctx.fillRect(BAR.x, BAR.y, BAR.w * share, BAR.h); ctx.globalAlpha = 1; }
    drawLive(ctx, web, T, (x) => x <= BAR.x + BAR.w * share, 1, true);
    // hairlines: every joint to the joints' share of the bill (they draw on "make up")
    const d = smooth(lin(T, cMake, cMake + 0.8));
    if (d > 0) {
      ctx.strokeStyle = ROBOT; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.45;
      ctx.beginPath();
      JOINTS.forEach(([x, y], i) => { const X = sx(x) * push + (1 - push) * CX, Y = sy(y) * push + (1 - push) * 540;
        const ex = BAR.x, ey = BAR.y + 12 + (i / (JOINTS.length - 1)) * (BAR.h - 24);
        ctx.moveTo(X, Y); ctx.lineTo(X + (ex - X) * d, Y + (ey - Y) * d); });
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }, [T]);
  const pulse = 0.5 + 0.5 * Math.sin(T * 3.1);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${CX}px 540px`}}>
      <Img src={staticFile('sectionC/c4_hum/0001.png')} style={{position: 'absolute', left: CX - 257 * S, top: TOP - 28 * S, width: 512 * S, height: 512 * S}} />
      <Svg>
        {JOINTS.map(([x, y], i) => { const a = jA(i); return a > 0 && <g key={i} opacity={a}>
          <circle cx={sx(x)} cy={sy(y)} r={11 + 2 * pulse} fill="none" stroke={ROBOT} strokeWidth={3} />
          <circle cx={sx(x)} cy={sy(y)} r={3.5} fill={ROBOT} />
        </g>; })}
      </Svg>
    </AbsoluteFill>
    {canvas}
    <Svg>
      <g opacity={snap((T - cJ) / 0.3)}>
        <Tag x={sx(342) + 60} y={sy(120) - 40} t="the joints" size={28} c={ROBOT} />
        <Tag x={sx(342) + 60} y={sy(120) - 8} t="each one an actuator: motor, gearbox, sensor" size={20} c={K.mist} mono />
      </g>
      <g opacity={barA}>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="none" stroke={K.white} strokeWidth={1.5} />
        <line x1={BAR.x + BAR.w * share} x2={BAR.x + BAR.w * share} y1={BAR.y} y2={BAR.y + BAR.h} stroke={ROBOT} strokeWidth={3} />
        <Tag x={BAR.x} y={BAR.y - 24} t="what a humanoid costs (parts)" size={28} />
        <Tag x={BAR.x + BAR.w} y={BAR.y - 24} t="100%" size={22} c={K.mist} mono anchor="end" />
      </g>
      <g opacity={halfA}>
        <line x1={BAR.x + BAR.w * 0.4} x2={BAR.x + BAR.w * 0.6} y1={BAR.y + BAR.h + 26} y2={BAR.y + BAR.h + 26} stroke={K.white} strokeWidth={1} strokeDasharray="5 5" />
        <line x1={BAR.x + BAR.w * 0.4} x2={BAR.x + BAR.w * 0.4} y1={BAR.y + BAR.h + 16} y2={BAR.y + BAR.h + 36} stroke={K.white} />
        <line x1={BAR.x + BAR.w * 0.6} x2={BAR.x + BAR.w * 0.6} y1={BAR.y + BAR.h + 16} y2={BAR.y + BAR.h + 36} stroke={K.white} />
        <Tag x={BAR.x + BAR.w * 0.5} y={BAR.y + BAR.h + 76} t="the joints: roughly half (estimates 40–60%)" size={30} anchor="middle" />
      </g>
    </Svg>
    <Title t="What a humanoid costs" sub="share of the parts bill · estimate" />
    <Caption top t={'McKinsey estimate: actuators (the joints) make up roughly 40–60% of a humanoid’s bill of materials · model: Apptronik Apollo, joints marked approximately'} />
  </AbsoluteFill>;
};
