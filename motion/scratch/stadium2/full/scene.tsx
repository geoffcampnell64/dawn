// Shared world for the full cuts: the H2 humanoid stadium (graphite voxel model, steel hairlines, wire case, one lamp), the field of
// stadiums (lattice, three levels of detail), the camera rig, and the humanoid beat's labels (used by A1 after its push and by A2).
import React from 'react';
import {RIM} from '../../stadium/geo';
import {Cam, EMBER, MINT, STEEL_L, WHITE, YELLOW, castShadow, drawBowlFull, drawBowlLOD, hex, lookAt, mix, pathPts, rgb, unit, V3, RIM_PTS, PITCH_PTS} from '../engine';
import {Cap, L, Lead, TitleA, Turntable, cue, fadeIn, snap} from './common';
import {FPS} from '../../../src/lib/theme';

export type CamP = {E: V3; Tg: V3; f: number; cx: number; cy: number};
export const camOf = (p: CamP): Cam => lookAt(p.E, p.Tg, p.f, p.cx, p.cy);
const lv = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const lerpCam = (a: CamP, b: CamP, t: number): CamP => ({E: lv(a.E, b.E, t), Tg: lv(a.Tg, b.Tg, t), f: a.f + (b.f - a.f) * t, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t});

export const L_KEY = unit([-0.65, -0.25, 0.72]);
export const GRAPH = {lit: [120, 128, 142], shade: [12, 14, 19], wallLit: [96, 103, 116]};
export const H2STYLE = {...GRAPH, edge: 'rgba(175,183,194,0.30)', seat: MINT, seatHi: '#9CF7D6', pitch: '#07080b', pitchLine: 'rgba(25,227,161,0.35)'};

// lattice: the 85 stock stadiums (rows of 9; the last row 4) and the humanoids' one, in front
export const SX = 310, SY = 280;
export const STOCK: [number, number][] = [];
for (let i = 0; i < 85; i++) { const r = Math.floor(i / 9), c = i % 9; STOCK.push([(r === 9 ? c - 2 : c - 4) * SX, r * SY]); }
export const HUM: [number, number] = [0, -400];
export const CENTER: [number, number] = [0, 4.5 * SY];
// simulation: new stadiums in square rings around the stock block (5.08 M -> 28.6 M -> 1,482 M; 60,000 each)
export const N2035 = Math.round(28.6e6 / 60000), N2040 = Math.round(1482.2e6 / 60000);   // 477, 24,703
export const GROWTH: [number, number][] = (() => {
  const taken = new Set(STOCK.map(([x, y]) => `${Math.round(x / SX)},${Math.round(y / SY)}`));
  const out: {x: number; y: number; k: number}[] = [];
  for (let i = -95; i <= 95; i++) for (let j = -90; j <= 100; j++) {
    if (taken.has(`${i},${j}`)) continue; const x = i * SX, y = j * SY;
    if (Math.abs(x - HUM[0]) < SX * 1.1 && Math.abs(y - HUM[1]) < SY * 1.3) continue;
    const dx = x / SX, dy = (y - CENTER[1]) / SY; out.push({x, y, k: Math.max(Math.abs(dx), Math.abs(dy)) + 0.001 * Math.hypot(dx, dy)});
  }
  out.sort((a, b) => a.k - b.k); return out.slice(0, N2040 - 86).map((o) => [o.x, o.y] as [number, number]);
})();

export const floorGrid = (c: CanvasRenderingContext2D, P: Cam, x0: number, x1: number, y0: number, y1: number, step: number, alpha: number) => {
  c.lineWidth = 1;
  for (let x = Math.ceil(x0 / step) * step - step / 2; x <= x1; x += step) { const [u0, v0, d0] = P(x, y0, 0), [u1, v1, d1] = P(x, y1, 0); if (d0 < 1 || d1 < 1) continue;
    const g = c.createLinearGradient(u0, v0, u1, v1); g.addColorStop(0, `rgba(175,183,194,${alpha})`); g.addColorStop(1, 'rgba(175,183,194,0)'); c.strokeStyle = g; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  for (let y = Math.ceil(y0 / step) * step - step / 2; y <= y1; y += step) { const [u0, v0, d0] = P(x0, y, 0), [u1, v1, d1] = P(x1, y, 0); if (d0 < 1 || d1 < 1) continue;
    c.strokeStyle = `rgba(175,183,194,${alpha * Math.max(0, 1 - (y - y0) / (y1 - y0))})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
};
export const lampPool = (c: CanvasRenderingContext2D, P: Cam, x: number, y: number, r: number, a: number) => {
  const [u, v, d] = P(x, y, 0); const [u2, v2] = P(x + r, y, 0), [u3, v3] = P(x, y + r, 0);
  const rx = Math.hypot(u2 - u, v2 - v), ry = Math.max(1, Math.hypot(u3 - u, v3 - v)); if (d < 1 || rx < 1) return;
  c.save(); c.translate(u, v); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(58,64,76,${0.85 * a})`); g.addColorStop(0.55, `rgba(30,34,42,${0.55 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore();
};
export const wireCase = (c: CanvasRenderingContext2D, P: Cam, ox: number, oy: number, a: number) => {
  if (a <= 0) return; const X = RIM.a + 18, Y = RIM.b + 18, Z = 62;
  c.strokeStyle = `rgba(175,183,194,${0.45 * a})`; c.lineWidth = 1;
  const cs: V3[] = [[ox - X, oy - Y, 0], [ox + X, oy - Y, 0], [ox + X, oy + Y, 0], [ox - X, oy + Y, 0]];
  const seg = (p: V3, q: V3) => { const [u0, v0] = P(...p), [u1, v1] = P(...q); c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); };
  cs.forEach((p, i) => { const q = cs[(i + 1) % 4]; seg(p, q); seg([p[0], p[1], Z], [q[0], q[1], Z]); seg(p, [p[0], p[1], Z]); });
};

const RIM24 = RIM_PTS.filter((_, i) => i % 4 === 0), PITCH24 = PITCH_PTS.filter((_, i) => i % 4 === 0);
// a stadium at any size: full ring model when large, three polygons when small, a dot when tiny
export const stadiumAt = (c: CanvasRenderingContext2D, P: Cam, f: number, x: number, y: number, seat: string, seatA: number, fade: number) => {
  const [u, v, d] = P(x, y, 0); if (d < 10) return; const size = (f * 230) / d;
  if (u < -size || u > 1920 + size || v < -size || v > 1080 + size) return;
  if (size > 70) {
    lampPool(c, P, x - 20, y - 10, 190, fade); castShadow(c, P, x, y, L_KEY, 0.9);
    drawBowlLOD(c, P, x, y, L_KEY, {...GRAPH, seat, seatA, pitch: '#07080b', pitchLine: seat === MINT ? 'rgba(25,227,161,0.4)' : 'rgba(255,225,77,0.25)'} as any, fade);
  } else if (size > 9) {
    pathPts(c, P, RIM24.map(([a, b]) => [a + x, b + y, 0])); c.fillStyle = rgb(mix(GRAPH.shade, GRAPH.wallLit, 0.5).map((q) => q * fade)); c.fill();
    pathPts(c, P, RIM24.map(([a, b]) => [a + x, b + y, 25])); c.fillStyle = rgb(mix(GRAPH.shade, hex(seat), 0.85 * seatA).map((q) => q * fade)); c.fill();
    pathPts(c, P, PITCH24.map(([a, b]) => [a + x, b + y, 2])); c.fillStyle = '#07080b'; c.fill();
  } else {
    const w = Math.max(0.8, size * 0.95), h = Math.max(0.6, w * Math.min(1, Math.abs(P(x, y + 90, 0)[1] - P(x, y - 90, 0)[1]) / Math.max(1, w)));
    c.fillStyle = rgb(mix(GRAPH.shade, hex(seat), 0.85 * seatA).map((q) => q * fade)); c.fillRect(u - w / 2, v - h / 2, w, h);
  }
};

// the humanoid stadium in full detail (H2)
export const humStadium = (c: CanvasRenderingContext2D, P: Cam, seatFrac: number, caseA: number) => {
  lampPool(c, P, HUM[0] - 50, HUM[1] - 10, 330, 1);
  castShadow(c, P, HUM[0], HUM[1], L_KEY, 0.95);
  drawBowlFull(c, P, HUM[0], HUM[1], L_KEY, {...H2STYLE, seatSize: 640, seatFrac}, 120);
  wireCase(c, P, HUM[0], HUM[1], caseA);
};

// the humanoid beat's overlay (L29 "Humanoids ... more robots"), a = overall opacity
export const HumOverlay: React.FC<{T: number; a: number; title: boolean}> = ({T, a, title}) => {
  const cHum = cue('L29', 'Humanoids'), cNew = cue('L29', 'newest'), c60 = cue('L29', '60'), cShip = cue('L29', 'shipped'), cCh = cue('L29', 'Chinese'), cBuilt = cue('L29', 'built', 2);
  const rise = snap((T - cHum) / (cNew - cHum));
  return <div style={{position: 'absolute', inset: 0, opacity: a}}>
    {title && <TitleA t="Humanoids shipped in 2026" sub="1 mint voxel = 1 humanoid" a={fadeIn(T, cHum - 0.2, 0.5)} />}
    <Turntable dir="c4_hum" x={200} y={640 + 0.25 * 150 * (1 - rise)} pxm={150} f={(T - cHum) * FPS + 24} a={fadeIn(T, cHum, 0.4)} />
    <L x={200} y={660} t="one humanoid · 1.73 m" a={rise} size={20} mono anchor="c" />
    <Lead pts={[[1416, 250], [1330, 250], [1215, 440]]} a={fadeIn(T, c60)} dot={MINT} />
    <L x={1430} y={230} t="about 60,000 humanoids" a={fadeIn(T, c60)} size={32} c={MINT} />
    <L x={1430} y={272} t="shipped in 2026 · a year's shipments" a={fadeIn(T, cShip)} size={22} mono c={WHITE} />
    <L x={1430} y={330} t="Chinese companies: over 97%" a={fadeIn(T, cCh)} size={26} />
    <L x={1430} y={366} t="of shipments, first half of 2026" a={fadeIn(T, cCh)} size={20} mono c={STEEL_L} />
    <Lead pts={[[1346, 900], [1300, 900], [1240, 770]]} a={fadeIn(T, cBuilt)} dot={EMBER} />
    <L x={1360} y={880} t="a stadium built for 60,000 people" a={fadeIn(T, cBuilt)} size={28} c={EMBER} />
    <Cap t={'humanoids: Smart Analytics Global, Aug 2026 (H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · model of a generic 60,000-seat stadium, every seat drawn · Apptronik Apollo'} a={fadeIn(T, cHum, 0.5)} />
  </div>;
};
export const H2CAM: CamP = {E: [HUM[0], HUM[1] - 470, 360], Tg: [HUM[0], HUM[1] + 10, -6], f: 1900, cx: 960, cy: 600};
export {YELLOW, MINT};
