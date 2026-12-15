// C7a (L31 "The joints alone make up roughly half of what a humanoid costs."): its own shot (Geoff review 5, N6: it felt tucked
// in, and the smooth morph into "robots building robots" implied a link that does not exist). One humanoid with its joints marked;
// on "joints" the joint rings light (mint = machine), on "make up" a parts-bill bar draws and hairlines run from the joints to it,
// and the joints' share fills to roughly half on "half" (estimates 40-60%). Held through "costs", then a hard cut to Fleet (b).
// 15 Dec (Geoff: "very gently spin ... left 3/4 to right 3/4"): the held c4_hum frame is replaced by a Blender turntable of the
// Apptronik Apollo (tools/blender/apollo_turn.py: MuJoCo Menagerie model, -45 -> +45 deg, ease in/out over the shot's 95 frames
// + 12 handles), played frame by frame (motion/public/sectionC/apollo_turn/####.png, full frame, transparent); the rings and
// hairlines ride the joint centres the script projects every frame (apollo_turn_joints.json). Joints on the far side of the
// body dim a little.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, INKS, cue, hash, lin, smooth, snap, useCanvas, useT} from '../sectionB/kit';
import turn from './apollo_turn_joints.json';

const ROBOT = INKS[5];
// the turntable (tools/blender/apollo_turn.py): render px of each joint centre per frame, [x, y, depth behind the turn axis (m)]
// for neck, shoulders, elbows, wrists, waist, hips, knees, ankles; the turn axis is at screen x CX
const TRACK = turn.track as unknown as Record<string, [number, number, number][]>;
const NJ = turn.joints.length, CX = 440;
const turnFrame = (f: number) => Math.min(turn.frames_total, Math.max(1, f + 1));
const far = (z: number) => Math.min(1, Math.max(0, (z - 0.01) / 0.05));      // 0 near side .. 1 well behind the body
const BAR = {x: 880, y: 500, w: 880, h: 120};

// 14 Dec note 4 (D6): the joints' share is MACHINED STEEL (why joints are expensive: precision manufacturing), not the machine-
// mind web. Drawn once into an offscreen canvas the size of the bar: brushed grain (noise stretched along x), a cylindrical
// light profile, a slight cool cast toward the joints' mint, and a fine cut rack of gear teeth along the top and bottom edges
// with lit flanks. A slow specular sweep is added per frame.
const steelTexture = (w: number, h: number) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(w, h), d = img.data;
  const vn = (x: number, row: number) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, row) * (1 - k) + hash(i + 1, row) * k; };
  const TOOTH = 9, PITCH = 11;                                       // rack strip height / tooth pitch (px)
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1), light = 0.36 + 0.42 * Math.exp(-(((v - 0.3) / 0.2) ** 2)) + 0.1 * Math.exp(-(((v - 0.78) / 0.08) ** 2)) - 0.12 * v;
    const rowA = hash(y, 3) - 0.5, rowB = hash(y >> 1, 7) - 0.5, ph = hash(y, 11) * 50;
    for (let x = 0; x < w; x++) {
      let L = light + 0.07 * rowA + 0.05 * rowB + 0.06 * (vn(x / 70 + ph, y) - 0.5) + 0.025 * (vn(x / 9 + ph, y + 999) - 0.5);
      // the racks: trapezoid teeth (flat tops, 20° flanks); gaps dark, flanks catch the light on one side
      const edge = y < TOOTH ? y : y >= h - TOOTH ? h - 1 - y : -1;
      if (edge >= 0) {
        const depth = 1 - edge / TOOTH, half = PITCH * (0.27 + 0.18 * depth), u = ((x % PITCH) + PITCH) % PITCH - PITCH / 2;
        if (Math.abs(u) > half) L = 0.07 + 0.05 * depth;                                   // gap between teeth
        else if (Math.abs(u) > half - 1.2) L = u < 0 ? 0.82 : 0.28;                         // flanks: lit / shaded
        else L = 0.5 + 0.2 * (1 - depth) + 0.04 * rowA;                                  // tooth face
      }
      if (y === TOOTH || y === h - 1 - TOOTH) L = 0.12;                                     // the cut line under the rack
      if (y === TOOTH + 1 || y === h - 2 - TOOTH) L = Math.min(1, L + 0.25);               // its lit lip
      L = Math.max(0, Math.min(1, L));
      const o = (y * w + x) * 4;
      d[o] = 205 * L + 8; d[o + 1] = 222 * L + 10; d[o + 2] = 224 * L + 12; d[o + 3] = 255;   // steel, a hair toward mint
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
};

export const CostShare: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const fi = turnFrame(useCurrentFrame()), J = TRACK[String(fi)];
  const cJ = cue('L31', 'joints'), cMake = cue('L31', 'make'), cHalf = cue('L31', 'half'), cCost = cue('L31', 'costs', 1, true);
  const push = 1 + 0.025 * lin(T, t0, cCost + 1.2);                       // slow push, tokens: ~6 % / 10 s
  const jA = (i: number) => snap((T - cJ - i * 0.05) / 0.25);
  const barA = snap((T - cMake + 0.1) / 0.35);
  const share = 0.5 * smooth(lin(T, cMake + 0.15, cHalf + 0.3));
  const halfA = snap((T - cHalf) / 0.3);
  const steel = useMemo(() => steelTexture(BAR.w, BAR.h), []);
  const canvas = useCanvas((ctx) => {
    const fw = BAR.w * share;
    if (fw > 0.5) {
      ctx.save(); ctx.beginPath(); ctx.rect(BAR.x, BAR.y, fw, BAR.h); ctx.clip();
      ctx.globalAlpha = 0.92; ctx.drawImage(steel, BAR.x, BAR.y); ctx.globalAlpha = 1;
      // a soft specular sweep crosses the steel once, slowly (light on a turning part)
      const sx0 = BAR.x - 160 + (BAR.w * 0.5 + 320) * lin(T, cMake, cCost + 1.2), g = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 110, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(235,250,246,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(BAR.x, BAR.y, fw, BAR.h);
      ctx.restore();
    }
    // hairlines: every joint to the joints' share of the bill (they draw on "make up")
    const d = smooth(lin(T, cMake, cMake + 0.8));
    if (d > 0) {
      ctx.strokeStyle = ROBOT; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.45;
      ctx.beginPath();
      J.forEach(([x, y], i) => { const X = x * push + (1 - push) * CX, Y = y * push + (1 - push) * 540;
        const ex = BAR.x, ey = BAR.y + 12 + (i / (NJ - 1)) * (BAR.h - 24);
        ctx.moveTo(X, Y); ctx.lineTo(X + (ex - X) * d, Y + (ey - Y) * d); });
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }, [T, fi]);
  const pulse = 0.5 + 0.5 * Math.sin(T * 3.1);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${CX}px 540px`}}>
      <Img src={staticFile(`sectionC/apollo_turn/${String(fi).padStart(4, '0')}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
      <Svg>
        {J.map(([x, y, z], i) => { const a = jA(i) * (1 - 0.45 * far(z)); return a > 0 && <g key={i} opacity={a}>
          <circle cx={x} cy={y} r={11 + 2 * pulse} fill="none" stroke={ROBOT} strokeWidth={3} />
          <circle cx={x} cy={y} r={3.5} fill={ROBOT} />
        </g>; })}
      </Svg>
    </AbsoluteFill>
    {canvas}
    <Svg>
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
