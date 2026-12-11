// Part 1: the miniature stadium (humanoids, L29 "about sixty thousand shipped") restyled into the film's family. No tilt-shift, no
// golden hour, no toy clutter: black ground, one hard practical light, the film's type, mint = machines, ember = people.
// H1 "Model under a work lamp" (look B, glass machine: a pale architectural model on a black plinth, one lamp, hard shadows).
// H2 "Voxel model in the hall's wire case" (graphite voxel tiers, steel hairline edges, a wire case and floor grid like the hall field).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RIM} from '../stadium/geo';
import {Cam, EMBER, MINT, STEEL_L, WHITE, castShadow, drawBowlFull, lookAt, mix, pathPts, rgb, unit, V3} from './engine';
import {Caption, Hair, Lab, Paint, Robot, SRC, Title} from './kit';

const SUB_SRC = SRC + ' · model of a generic 60,000-seat stadium, every seat drawn';

// ---------- H1 ----------
const E1: V3 = [-150, -440, 360], P1: Cam = lookAt(E1, [0, 0, -8], 1950, 1000, 600);
const L1 = unit([-0.62, -0.42, 0.66]);                     // the lamp: high, front-left
const POOL = {x: -40, y: -30, r: 210};
const pool = (x: number, y: number) => { const d = Math.hypot(x - POOL.x, y - POOL.y) / POOL.r; return Math.max(0.07, 1 - Math.pow(Math.min(1, d), 1.8) * 0.93); };

const drawH1 = (c: CanvasRenderingContext2D) => {
  const P = P1; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  // plinth: a black block, its top lit by the lamp's pool (drawn as rings of falling light), a hairline catching the front edge
  const BX = 138, BY = 116, BZ = -44;
  const quad = (q: V3[], col: string) => { pathPts(c, P, q); c.fillStyle = col; c.fill(); };
  quad([[-BX, -BY, BZ], [BX, -BY, BZ], [BX, -BY, 0], [-BX, -BY, 0]], '#07080b');
  quad([[-BX, -BY, BZ], [-BX, BY, BZ], [-BX, BY, 0], [-BX, -BY, 0]], '#0c0e13');
  const N = 60;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = -BX + (2 * BX * i) / N, y0 = -BY + (2 * BY * j) / N, x1 = x0 + (2 * BX) / N + 0.4, y1 = y0 + (2 * BY) / N + 0.4;
    const k = pool((x0 + x1) / 2, (y0 + y1) / 2); quad([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], rgb(mix([4, 5, 7], [38, 42, 50], k)));
  }
  c.strokeStyle = 'rgba(175,183,194,0.55)'; c.lineWidth = 1.2; c.beginPath();
  for (const [x, y] of [[-BX, BY], [-BX, -BY], [BX, -BY]] as [number, number][]) { const [u, v] = P(x, y, 0); c.lineTo(u, v); } c.stroke();
  castShadow(c, P, 0, 0, L1, 0.85);
  drawBowlFull(c, P, 0, 0, L1, {lit: [226, 228, 230], shade: [30, 33, 40], wallLit: [236, 236, 234], seat: MINT, seatHi: '#9CF7D6', seatSize: 600,
    pitch: '#14171d', pitchLine: 'rgba(175,183,194,0.55)', light: (x, y) => pool(x, y)}, 240);
};

export const H1Lamp: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Paint draw={drawH1} />
  <Title t="Humanoids shipped in 2026" sub="about 60,000 · one mint seat each" />
  {/* direct labels: the seats are built for people (ember), filled by machines (mint) */}
  <Hair pts={[[1386, 296], [1290, 296], [1188, 372]]} dot={MINT} />
  <Lab x={1400} y={276} t="about 60,000 humanoids" size={32} c={MINT} />
  <Lab x={1400} y={318} t="every seat taken" size={22} mono c={WHITE} />
  <Hair pts={[[1386, 860], [1290, 860], [1150, 790]]} dot={EMBER} />
  <Lab x={1400} y={840} t="a stadium built for 60,000 people" size={28} c={EMBER} />
  <Lab x={1400} y={878} t="scale model · 1 : 1,000" size={20} mono c={STEEL_L} />
  {/* the Apollo render, floating as in C4, with its hairline */}
  <Robot src="hum.png" x={200} y={640} pxm={150} />
  <Hair pts={[[290, 560], [420, 560], [520, 610]]} />
  <Lab x={200} y={660} t="one humanoid · 1.73 m" size={20} mono c={WHITE} anchor="c" />
  <Caption t={SUB_SRC} />
</AbsoluteFill>;

// ---------- H2 ----------
const E2: V3 = [0, -470, 360], P2: Cam = lookAt(E2, [0, 10, -6], 1900, 960, 600);
const L2 = unit([-0.7, 0.15, 0.7]);
const drawH2 = (c: CanvasRenderingContext2D) => {
  const P = P2; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  // the practical's pool on the floor (one hard lamp above-left of the case)
  { const [u, v] = P(-50, -10, 0); c.save(); c.translate(u, v); c.scale(1, 0.5); const g = c.createRadialGradient(0, 0, 0, 0, 0, 780);
    g.addColorStop(0, 'rgba(58,64,76,0.9)'); g.addColorStop(0.55, 'rgba(30,34,42,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-900, -900, 1800, 1800); c.restore(); }
  // floor grid (the hall field's hairlines), fading with distance
  for (let i = -16; i <= 16; i++) {
    for (const vertical of [true, false]) {
      const g = i * 25; const a: V3 = vertical ? [g, -420, 0] : [-420, g, 0], b: V3 = vertical ? [g, 420, 0] : [420, g, 0];
      const [u0, v0] = P(...a), [u1, v1] = P(...b); const grd = c.createLinearGradient(u0, v0, u1, v1);
      grd.addColorStop(0, 'rgba(175,183,194,0.0)'); grd.addColorStop(0.5, 'rgba(175,183,194,0.13)'); grd.addColorStop(1, 'rgba(175,183,194,0.0)');
      c.strokeStyle = grd; c.lineWidth = 1; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke();
    }
  }
  castShadow(c, P, 0, 0, L2, 0.95);
  drawBowlFull(c, P, 0, 0, L2, {lit: [120, 128, 142], shade: [12, 14, 19], wallLit: [104, 111, 124], edge: 'rgba(175,183,194,0.30)', seat: MINT, seatHi: '#9CF7D6', seatSize: 640,
    pitch: '#07080b', pitchLine: 'rgba(25,227,161,0.35)'}, 120);
  // the wire case (the hall's pod language)
  const X = RIM.a + 18, Y = RIM.b + 18, Z = 62;
  c.strokeStyle = 'rgba(175,183,194,0.45)'; c.lineWidth = 1;
  const corners: V3[] = [[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]];
  const seg = (a: V3, b: V3) => { const [u0, v0] = P(...a), [u1, v1] = P(...b); c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); };
  corners.forEach((p, i) => { const q = corners[(i + 1) % 4]; seg(p, q); seg([p[0], p[1], Z], [q[0], q[1], Z]); seg(p, [p[0], p[1], Z]); });
};

export const H2Voxel: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Paint draw={drawH2} />
  <Title t="Humanoids shipped in 2026" sub="1 mint voxel = 1 humanoid · about 60,000" />
  <Hair pts={[[1416, 250], [1330, 250], [1215, 440]]} dot={MINT} />
  <Lab x={1430} y={230} t="about 60,000 humanoids" size={32} c={MINT} />
  <Lab x={1430} y={272} t="every seat taken" size={22} mono c={WHITE} />
  <Lab x={1360} y={880} t="a stadium built for 60,000 people" size={28} c={EMBER} />
  <Lab x={1360} y={918} t="model · every seat drawn" size={20} mono c={STEEL_L} />
  <Hair pts={[[1346, 900], [1300, 900], [1240, 770]]} dot={EMBER} />
  <Robot src="hum.png" x={190} y={600} pxm={150} />
  <Hair pts={[[190, 600], [190, 660], [400, 660]]} />
  <Lab x={190} y={620} t="one humanoid · 1.73 m" size={20} mono c={WHITE} anchor="c" />
  <Caption t={SUB_SRC} />
</AbsoluteFill>;
