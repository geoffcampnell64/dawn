// Overlays of the voxel cube world (A03-cubezone, B8-cubes): the big date, the timeline, a Powers-of-Ten scale bar,
// labels and the source line. Everything is a pure function of the comp clock and the same camera as the 3D render.
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {F_MACHINE, F_NARRATOR, H, W} from '../lib/theme';
import {Odo} from './cubeKit';
import {lin, project, smooth, VC, VWorld} from './voxelWorld';
import {onScreen} from '../credits';
import {SOURCE_RECEDE, SOURCE_TYPE} from '../lib/Credit';

export const fade = (T: number, a: number, b = 1e9, d = 0.35) => Math.min(lin(T, a, a + d), 1 - lin(T, b, b + d));
export const wipe = (T: number, a: number, d = 0.4) => lin(T, a - 0.05, a - 0.05 + d);

export const Txt: React.FC<{x: number; y: number; s: number; c?: string; op?: number; p?: number; f?: string; w?: number; a?: 'left' | 'center' | 'right'; children: React.ReactNode}> =
  ({x, y, s, c = VC.steel, op = 1, p = 1, f = F_MACHINE, w = 400, a = 'left', children}) => {
    if (op <= 0.002 || p <= 0) return null;
    return <div style={{position: 'absolute', left: x, top: y - 0.8 * s, transform: a === 'center' ? 'translateX(-50%)' : a === 'right' ? 'translateX(-100%)' : undefined,
      fontFamily: f, fontSize: s, fontWeight: w, lineHeight: 1, color: c, opacity: op, whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums',
      clipPath: p < 1 ? `inset(-20% ${(1 - p) * 100}% -20% 0)` : undefined}}>{children}</div>;
  };

// the big date, top left: digits roll in the last fifth of each year
export const BigDate: React.FC<{year: number; op: number; sub?: string; subC?: string; subOp?: number}> = ({year, op, sub, subC = VC.steel, subOp = 1}) => {
  const f = year - Math.floor(year), shown = Math.floor(year) + smooth(lin(f, 0.8, 1));
  return <>
    {op > 0.002 && <div style={{position: 'absolute', left: 64, top: 70, fontFamily: F_NARRATOR, fontWeight: 600, fontSize: 168, lineHeight: 1.25, color: VC.paper, opacity: op, letterSpacing: -4, fontVariantNumeric: 'tabular-nums'}}>
      <Odo v={shown} mask="####" /></div>}
    {sub && <Txt x={74} y={300} s={32} c={subC} op={op * subOp}>{sub}</Txt>}
  </>;
};

// the timeline: linear, a window [y0, y1] that can zoom; history solid, simulation dashed ink from the "today" mark
export type TLEvent = {y: number; top?: string; bottom?: string; c: string; op: number};
const AX0 = {x0: 120, x1: 1800, y: 872};                 // G9 (Review 6): the rule and all its labels sit above the subtitle band (y < 920)
export const Timeline: React.FC<{win: [number, number]; year: number; events: TLEvent[]; op?: number; y?: number}> = ({win, year, events, op = 1, y: axY}) => {
  const AX = {...AX0, y: axY ?? AX0.y};   // review_dataviz #2: CubeZone lifts its rule out of the subtitle band
  const X = (y: number) => AX.x0 + (AX.x1 - AX.x0) * (y - win[0]) / (win[1] - win[0]);
  const inWin = (y: number) => X(y) >= AX.x0 - 1 && X(y) <= AX.x1 + 1;
  const clampX = (y: number) => Math.max(AX.x0, Math.min(AX.x1, X(y)));
  const pxYear = (AX.x1 - AX.x0) / (win[1] - win[0]);
  const ticks: React.ReactNode[] = [];
  for (const [step, h, labelEvery] of [[1, 6, 0], [10, 10, 0], [50, 14, 1], [5, 10, 1]] as [number, number, number][]) {
    const o = lin(step * pxYear, 5, 16);
    if (o <= 0) continue;
    const lo = Math.ceil(Math.max(1800, win[0]) / step) * step;
    for (let y = lo; y <= Math.min(2040, win[1]); y += step) {
      if (!inWin(y)) continue;
      ticks.push(<line key={`${step}-${y}`} x1={X(y)} x2={X(y)} y1={AX.y} y2={AX.y + h} stroke={y > 2026 ? VC.ink : VC.steel} strokeWidth={1.5} opacity={0.6 * o} />);
      if (labelEvery) { const lo2 = lin(step * pxYear, 46, 90) * (step === 5 && y % 50 === 0 && 50 * pxYear > 60 ? 0 : 1);
        if (lo2 > 0) ticks.push(<text key={`l${step}-${y}`} x={X(y)} y={AX.y + 36} fill={y > 2026 ? VC.ink : VC.steel} opacity={0.85 * lo2} fontFamily={F_MACHINE} fontSize={22} textAnchor="middle">{y}</text>); }
    }
  }
  const xT = clampX(2026), xP = clampX(year), xS = clampX(Math.max(1800, win[0])), xE = clampX(2040);
  const sim = year > 2026.001;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op}}>
    <line x1={xS} x2={xT} y1={AX.y} y2={AX.y} stroke={VC.steel} strokeWidth={2} opacity={0.45} />
    <line x1={xT} x2={xE} y1={AX.y} y2={AX.y} stroke={VC.ink} strokeWidth={2} opacity={0.45} strokeDasharray="14 9" />
    {/* the travelled part, bright */}
    <line x1={xS} x2={Math.min(xP, xT)} y1={AX.y} y2={AX.y} stroke={VC.paper} strokeWidth={3} />
    {sim && <line x1={xT} x2={xP} y1={AX.y} y2={AX.y} stroke={VC.ink} strokeWidth={3} strokeDasharray="14 9" />}
    {ticks}
    {inWin(2026) && <><line x1={xT} x2={xT} y1={AX.y - 16} y2={AX.y + 16} stroke={VC.paper} strokeWidth={2} />
      <text x={xT - 10} y={AX.y - 22} fill={VC.paper} fontFamily={F_MACHINE} fontSize={20} textAnchor="end" opacity={0.8}>today</text></>}
    {events.filter((e) => e.op > 0 && inWin(e.y)).map((e, i) => <g key={i} opacity={e.op}>
      <rect x={X(e.y) - 5} y={AX.y - 5} width={10} height={10} fill={e.c} />
      {/* QA 12 Dec: 64 px side margins (were 24) */}
      {e.top && <text x={Math.min(1856 - 7.2 * e.top.length, Math.max(64 + 7.2 * e.top.length, X(e.y)))} y={AX.y - 50} fill={e.c} fontFamily={F_MACHINE} fontSize={24} textAnchor="middle"
        stroke="#000" strokeWidth={6} strokeLinejoin="round" style={{paintOrder: 'stroke'}}>{e.top}</text>}   {/* QA phase 0 (15 Dec): black keyline: the label sits over the orange cubes (A03 1900-2026) */}
      {e.bottom && <text x={X(e.y)} y={AX.y - 22} fill={VC.steel} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{e.bottom}</text>}
    </g>)}
    {/* the playhead */}
    <line x1={xP} x2={xP} y1={AX.y - 30} y2={AX.y + 6} stroke={sim ? VC.ink : VC.ember} strokeWidth={3} />
    <circle cx={xP} cy={AX.y - 30} r={7} fill={sim ? VC.ink : VC.ember} />
  </svg>;
};

// a Powers-of-Ten scale bar along the row (x axis) at the humans' corner: the decade whose bar is 90-900 px
export const ScaleBar: React.FC<{cam: THREE.Camera; op?: number}> = ({cam, op = 1}) => {
  const a = project(cam, new THREE.Vector3(0, 0, 1)), b = project(cam, new THREE.Vector3(1, 0, 1));
  const pxPerCube = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // labelled in hours, not cubes (Geoff 11 Dec batch 4: the cube is named once, on the A03 key; a row of n cubes = n trillion hours)
  const units: [number, string][] = [[0.1, '1 billion hours'], [1, '1 trillion hours'], [10, '10 trillion hours'], [100, '100 trillion hours'], [1000, '1,000 trillion hours']];
  const x1 = 1848, y = 800;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op}}>
    {units.map(([u, l], i) => {
      const len = u * pxPerCube, o = Math.min(lin(len, 60, 120), 1 - lin(len, 520, 900));
      if (o <= 0) return null;
      return <g key={i} opacity={o}>
        <line x1={x1 - len} x2={x1} y1={y} y2={y} stroke={VC.steel} strokeWidth={2} />
        <line x1={x1 - len} x2={x1 - len} y1={y - 8} y2={y + 8} stroke={VC.steel} strokeWidth={2} />
        <line x1={x1} x2={x1} y1={y - 8} y2={y + 8} stroke={VC.steel} strokeWidth={2} />
        <text x={x1} y={y - 16} fill={VC.steel} fontFamily={F_MACHINE} fontSize={22} textAnchor="end">{l}</text>
      </g>;
    })}
  </svg>;
};

// `named`: the one early key that names the cube (A03); every later key shows a cube glyph instead of the word (Geoff 11 Dec batch 4)
const CubeGlyph: React.FC = () => <svg width={24} height={24} viewBox="0 0 24 24" style={{verticalAlign: '-3px', marginRight: 8}}>
  <path d="M12 2 L21 7 L12 12 L3 7 Z" fill={VC.steel} fillOpacity={0.9} /><path d="M3 7 L12 12 L12 22 L3 17 Z" fill={VC.steel} fillOpacity={0.55} />
  <path d="M21 7 L12 12 L12 22 L21 17 Z" fill={VC.steel} fillOpacity={0.35} /></svg>;
export const Key: React.FC<{op?: number; voxel?: number; y?: number; named?: boolean}> = ({op = 1, voxel = 1, y = 70, named = true}) => <>
  <Txt x={1848} y={y} s={26} a="right" op={op}>{named ? '1 cube = 1 trillion hours of work a year' : <><CubeGlyph />= 1 trillion hours of work a year</>}</Txt>
  <Txt x={1848} y={y + 36} s={22} c={VC.dim} a="right" op={op * voxel}>1 voxel = 1 billion hours</Txt>
</>;
// QA 12 Dec: a soft black keyline (inherited text-shadow) keeps the line legible where B8's slab turns under it (5:21-5:30)
// visual tells E1 (14 Dec): read once, then recede to 45 % 3.5-4.5 s after it FIRST appears (black ground, so never the 60 % plate
// level). `since` = seconds since the line came on (the caller's clock); leave it out to hold the line at full strength.
export const RECEDE = (sec: number) => 1 - 0.55 * smooth(lin(sec, 3.5, 4.5));
// v8 credits (option B, 15 Dec): same faint small type as lib/Credit (16 px, 60 % receding to 45 %), a soft shadow kept dark for the slab
export const Source: React.FC<{text: string; op: number; since?: number}> = ({text, op, since}) => <div style={{textShadow: '0 0 3px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.8)'}}><Txt x={64} y={30} s={SOURCE_TYPE.fontSize} c={VC.dim} op={SOURCE_TYPE.opacity * op * (since === undefined ? 1 : SOURCE_RECEDE(since))}>{onScreen(text)}</Txt></div>;   // G9: top, not the subtitle band

// a leader from a projected point up to a label
export const Leader: React.FC<{from: [number, number]; to: [number, number]; c: string; op: number; p?: number}> = ({from, to, c, op, p = 1}) => {
  if (op <= 0 || p <= 0) return null;
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <path d={`M${from[0]},${from[1]} L${to[0]},${to[1]}`} stroke={c} strokeWidth={2} opacity={op} strokeDasharray={`${L * p} ${L + 10}`} fill="none" />
  </svg>;
};

// the three.js canvas, appended once
export const VHost: React.FC<{world: VWorld}> = ({world}) => {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = world.renderer.domElement; el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [world]);
  return <div ref={host} style={{position: 'absolute', inset: 0}} />;
};
