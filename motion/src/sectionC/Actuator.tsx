// C2 (L29 "the motors, gearboxes, batteries and sensors"): one humanoid joint actuator, taken apart along its axis while it turns.
// v04 (Geoff 14 Dec, note 2: "it looks like a placeholder render; I want a final version"): the live three.js model of v03 is
// replaced by a Blender render, tools/blender/actuator.py (Cycles, every part built to scale in code; review/actuator/notes.md):
// finned aluminium housing, frameless torque motor (36-slot stator with copper coils, 42-magnet rotor on a hollow shaft),
// strain-wave gear (flexspline cup 200 teeth, circular spline 202, elliptical wave generator with its flexible ball bearing),
// cross-roller bearing, output flange, absolute encoder disc + read-head board, rear cover, cap screws; a 21700 cell lies apart.
// The render is 1920 x 1080 with alpha (motion/public/sectionC/actuator.webm), 122 frames = the 110-frame shot + 12 handles,
// played over black. The motor half opens first (on "motors"), the gear half next ("gearboxes"), the cell slides in
// ("batteries"), all parts are apart by "sensors". If the re-paced narration makes the shot longer than the render, the clip
// plays slower to fill it (it never runs out); if shorter, it is cut.
// The labels are drawn here: they land on their words (cue) and ride their parts, read from the projected track that the
// Blender script writes (actuator_layers.json, render px, every frame).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS} from '../lib/theme';
import {Svg, Tag} from '../charts/ChartKit';
import {Caption, cue, snap, useT} from '../sectionB/kit';
import layers from './actuator_layers.json';

type Pt = [number, number];
const TRACK = layers.track as unknown as Record<string, Record<string, Pt[]>>;
const NF = layers.frames_total;
// track rows per part: [top, bottom, front, centre] of its rim at mid-length (stator: its rear face); cell: [top, bottom, left end, centre]
const TOP = 0, BOTTOM = 1, LEFT_END = 2, CENTRE = 3;
const at = (part: string, f: number, i: number): Pt => {        // f: clip frame, 1-based like the PNGs, fractional ok
  const g = Math.max(1, Math.min(NF, f)), a = Math.floor(g), b = Math.min(NF, a + 1), u = g - a;
  const pa = TRACK[String(a)][part][i], pb = TRACK[String(b)][part][i];
  return [pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u];
};
const cellEnd = (f: number): Pt => { const c = at('cell', f, CENTRE), l = at('cell', f, LEFT_END); return [2 * c[0] - l[0], 2 * c[1] - l[1]]; };

// Labels and caption: kept per the v04 brief. NOTE main's 14 Dec labels audit (review/notes_1214/labels_audit.md) marks all four
// callouts and the caption REMOVE; set LABELS = false to follow it (the render needs no change either way).
const LABELS = false;
// text rows (px): the labels' leaders run vertically from their part to a fixed row, so the text slides only sideways
const ROW = {motor: 160, encoder: 330, gear: 800};

export const Actuator: React.FC<{t0: number; t1: number}> = ({t0, t1}) => {
  const frame = useCurrentFrame(), T = useT(t0);
  const rate = Math.min(1, (NF - 1) / Math.max(1, Math.round((t1 - t0) * FPS)));
  const f = 1 + frame * rate;
  const cMot = cue('L29', 'motors'), cGear = cue('L29', 'gearboxes'), cBat = cue('L29', 'batteries'), cSens = cue('L29', 'sensors');
  const text = (x: number, y: number, a: number, title: string, sub: string) => <g opacity={a}>
    <Tag x={x} y={y + 9} t={title} size={28} />
    <Tag x={x} y={y + 38} t={sub} size={18} c={C.steel_light} mono />
  </g>;
  const label = (t: number, [x, y]: Pt, Y: number, title: string, sub: string) => {
    const a = snap((T - t) / 0.3); if (a <= 0) return null;
    const k = snap((T - t) / 0.22);
    return <g>
      <line x1={x} y1={y} x2={x} y2={y + (Y - y) * k} stroke={C.machine_cool} strokeWidth={1.2} />
      <rect x={x - 3} y={y - 3} width={6} height={6} fill={C.machine_cool} opacity={a} />
      <line x1={x} y1={Y} x2={x + 26 * k} y2={Y} stroke={C.machine_cool} strokeWidth={1.2} opacity={a} />
      {text(x + 34, Y, a, title, sub)}
    </g>;
  };
  const side = (t: number, [x, y]: Pt, title: string, sub: string) => {     // a short leader straight out to the right
    const a = snap((T - t) / 0.3); if (a <= 0) return null;
    const k = snap((T - t) / 0.22);
    return <g>
      <rect x={x - 3} y={y - 3} width={6} height={6} fill={C.machine_cool} opacity={a} />
      <line x1={x} y1={y} x2={x + 30 * k} y2={y} stroke={C.machine_cool} strokeWidth={1.2} />
      {text(x + 38, y, a, title, sub)}
    </g>;
  };
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <OffthreadVideo src={staticFile('sectionC/actuator.webm')} transparent muted playbackRate={rate} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {LABELS && <><Svg>
      {label(cMot, at('stator', f, TOP), ROW.motor, 'frameless torque motor', 'wound stator · magnet rotor')}
      {label(cGear, at('cs', f, BOTTOM), ROW.gear, 'strain-wave gear · 100:1', 'flexspline: 200 teeth · circular spline: 202')}
      {side(cBat, cellEnd(f), 'battery cell', 'Li-ion · the pack is in the torso')}
      {label(cSens, at('enc', f, TOP), ROW.encoder, 'encoder', 'position sensor: disc + read head')}
    </Svg>
    <Caption under t="one humanoid joint actuator, taken apart · a 3D model built to scale: tooth counts and the 100:1 ratio are real, the wave generator's ellipse is drawn ×4" /></>}
  </AbsoluteFill>;
};
