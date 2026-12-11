// Part 2: a bigger scale idea for the 5 million industrial robots (nearly all arms), in the same family as the humanoid stadium.
// AF "Field of stadiums": 85 yellow stadiums (60,000 arms each) receding like the hall field; the humanoids' one mint stadium in front.
// AL "The endless line": the real automotive-parts line (Pixabay 141581, already C3a) continues as one straight line of the KUKA render,
//    one arm every 3 m, each under its own lamp, to the horizon: about 15,000 km, longer than the Earth is wide.
// AC "Arms over Manhattan": the C4 unit (one square = 10,000 robots) becomes a voxel; 508 voxels, each one 4 x 4 m robot cell per arm,
//    cover Manhattan (about 59 km2) and spill over; the 6 humanoid voxels (60,000) sit apart, as in C4.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Cam, EMBER, MINT, STEEL_L, WHITE, YELLOW, castShadow, drawBowlLOD, hex, lookAt, mix, pathPts, rgb, unit, V3} from './engine';
import {Caption, Hair, Lab, Paint, Robot, SRC, Title} from './kit';
import {MANHATTAN} from './manhattan';

const GRAPH = {lit: [120, 128, 142], shade: [12, 14, 19], wallLit: [96, 103, 116]};

// ================= AF: field of 85 stadiums =================
const EF: V3 = [0, -2050, 1250], PF: Cam = lookAt(EF, [0, 900, -250], 1150, 1060, 500);
const LF = unit([-0.65, -0.25, 0.72]);
const SX = 310, SY = 280, COLS = 9;
const FIELD: {x: number; y: number}[] = [];
for (let i = 0; i < 85; i++) { const r = Math.floor(i / COLS), cI = i % COLS, n = r === 9 ? 4 : COLS; FIELD.push({x: (cI - (n - 1) / 2) * SX, y: r * SY}); }
const HUM = {x: 0, y: -360};
const drawAF = (c: CanvasRenderingContext2D) => {
  const P = PF; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  // floor grid between the stadiums (hall-field hairlines)
  c.lineWidth = 1;
  for (let i = -6; i <= 6; i++) { const x = (i - 0.5) * SX + SX / 2 - SX / 2; const [u0, v0] = P(x + SX / 2, -SY / 2, 0), [u1, v1] = P(x + SX / 2, 10 * SY, 0); const g = c.createLinearGradient(u0, v0, u1, v1);
    g.addColorStop(0, 'rgba(175,183,194,0.16)'); g.addColorStop(1, 'rgba(175,183,194,0.02)'); c.strokeStyle = g; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  for (let r = 0; r <= 10; r++) { const y = (r - 0.5) * SY; const [u0, v0] = P(-6 * SX, y, 0), [u1, v1] = P(6 * SX, y, 0); c.strokeStyle = `rgba(175,183,194,${0.16 * (1 - r / 12)})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  const all = [...FIELD.map((p) => ({...p, hum: false})), {...HUM, hum: true}].map((p) => ({...p, d: P(p.x, p.y, 0)[2]})).sort((a, b) => b.d - a.d);
  for (const s of all) {
    const fade = Math.max(0.35, Math.min(1, 1.25 - s.d / 4200));
    // each stadium under its own practical: a pool on the floor
    const [u, v, d] = P(s.x - 20, s.y - 10, 0); const rad = (1150 * 190) / d;
    c.save(); c.translate(u, v); c.scale(1, 0.55); const g = c.createRadialGradient(0, 0, 0, 0, 0, rad);
    g.addColorStop(0, `rgba(58,64,76,${0.75 * fade})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-rad, -rad, 2 * rad, 2 * rad); c.restore();
    castShadow(c, P, s.x, s.y, LF, 0.9);
    drawBowlLOD(c, P, s.x, s.y, LF, {...GRAPH, seat: s.hum ? MINT : YELLOW, pitch: '#07080b', pitchLine: s.hum ? 'rgba(25,227,161,0.4)' : 'rgba(255,225,77,0.25)'}, fade);
  }
  // hairline frame around the humanoids' stadium
  const X = 128, Y = 108; c.strokeStyle = 'rgba(25,227,161,0.6)'; c.lineWidth = 1.2; pathPts(c, P, [[HUM.x - X, HUM.y - Y, 0], [HUM.x + X, HUM.y - Y, 0], [HUM.x + X, HUM.y + Y, 0], [HUM.x - X, HUM.y + Y, 0]]); c.stroke();
};
export const AFField: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Paint draw={drawAF} />
  <Title t="Robots at work" sub="1 stadium = 60,000 robots · same scale" />
  <Robot src="arm.png" x={190} y={560} pxm={150} />
  <Lab x={190} y={580} t="one robot arm · 1.42 m reach" size={20} mono c={WHITE} anchor="c" />
  <Lab x={1520} y={200} t="industrial robots at work" size={30} />
  <Lab x={1520} y={240} t="more than 5 million" size={30} />
  <Lab x={1520} y={288} t="about 85 stadiums" size={22} mono c={YELLOW} />
  <Lab x={1520} y={318} t="nearly all robot arms" size={22} mono c={YELLOW} />
  <Robot src="hum.png" x={1640} y={850} pxm={150} />
  <Lab x={1640} y={870} t="one humanoid · 1.73 m" size={20} mono c={WHITE} anchor="c" />
  <Hair pts={[[1240, 905], [1520, 905]]} dot={MINT} />
  <Lab x={1240} y={918} t="humanoids shipped in 2026: about 60,000 · 1 stadium" size={22} mono c={MINT} anchor="r" />
  <Caption t={SRC + ' · 5.08 M ÷ 60,000 ≈ 85 · generic 60,000-seat stadium'} />
</AbsoluteFill>;

// ================= AL: the endless line =================
const EL: V3 = [-2.9, 0, 2.5], PL: Cam = lookAt(EL, [-2.9, 1000, 2.5 - 30], 1300, 640, 540);
const SPACING = 3, Y0 = 7;
const ARMS = ['arm_0169.png', 'arm_0176.png', 'arm_0160.png'];
const drawAL = (c: CanvasRenderingContext2D, ims: HTMLImageElement[]) => {
  const P = PL; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  const [, vh] = P(0, 1e6, 0);
  // floor grid near the camera (factory floor), fading out; the horizon a faint steel hairline
  for (let i = -12; i <= 12; i++) { const [u0, v0] = P(i * 3 - 1.5, 2, 0), [u1, v1] = P(i * 3 - 1.5, 260, 0); const g = c.createLinearGradient(u0, v0, u1, v1);
    g.addColorStop(0, 'rgba(175,183,194,0.12)'); g.addColorStop(1, 'rgba(175,183,194,0)'); c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  for (let k = 0; k < 40; k++) { const y = 2 + k * 3; const [u0, v0] = P(-40, y, 0), [u1, v1] = P(40, y, 0); c.strokeStyle = `rgba(175,183,194,${0.12 * Math.max(0, 1 - k / 40)})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  const hz = c.createLinearGradient(0, 0, 1920, 0); hz.addColorStop(0, 'rgba(175,183,194,0)'); hz.addColorStop(0.33, 'rgba(175,183,194,0.35)'); hz.addColorStop(1, 'rgba(175,183,194,0)');
  c.strokeStyle = hz; c.beginPath(); c.moveTo(0, vh); c.lineTo(1920, vh); c.stroke();
  // conveyor rails beside the line
  for (const x of [1.3, 2.1]) { const [u0, v0] = P(x, Y0 - 3, 0.75), [u1, v1] = P(x, 40000, 0.75); c.strokeStyle = 'rgba(175,183,194,0.4)'; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
  const N = 9000;
  for (let k = N - 1; k >= 0; k--) {
    const y = Y0 + k * SPACING; const [u, v, d] = P(0, y, 0); const pxm = 1300 / d;
    // the lamp above each arm, and its hard pool on the floor
    const [lu, lv] = P(0, y, 6.2); const lw = Math.max(0.8, pxm * 1.1);
    if (pxm > 0.4) {
      c.save(); c.translate(u, v); c.scale(1, Math.max(0.05, (2.7 / d) * 1.4)); const rr = pxm * 2.0;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, 'rgba(200,226,240,0.30)'); g.addColorStop(0.78, 'rgba(200,226,240,0.22)'); g.addColorStop(0.86, 'rgba(200,226,240,0)'); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore();
    }
    if (pxm > 4) { const im = ims[k % ims.length], kk = pxm / 255; c.drawImage(im, u - 256 * kk, v - 468 * kk, 512 * kk, 512 * kk); }
    else { const r = Math.max(0.7, pxm * 0.9); c.fillStyle = YELLOW; c.globalAlpha = Math.min(1, 0.4 + pxm); c.fillRect(u - r / 2, v - r * 1.4, r, r * 1.4); c.globalAlpha = 1; }
  }
};
export const ALLine: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Paint draw={drawAL} imgs={ARMS} />
  <Title t="Robots at work" sub="nearly all robot arms on production lines" />
  {/* the real line, as the plate the shot opens on (full frame in motion), here inset */}
  <div style={{position: 'absolute', left: 1190, top: 120, width: 640, height: 360, border: '1px solid rgba(175,183,194,0.6)', overflow: 'hidden'}}>
    <Img src={staticFile('plate_141581.jpg')} style={{width: 640, height: 360, objectFit: 'cover', filter: 'contrast(1.12) saturate(0.85) brightness(0.82)'}} />
  </div>
  <Lab x={1190} y={492} t="a real line · automotive parts" size={20} mono c={STEEL_L} />
  <Lab x={110} y={800} t="industrial robots at work: more than 5 million" size={34} />
  <Lab x={110} y={852} t="in one line, an arm every 3 m: about 15,000 km" size={26} mono c={YELLOW} />
  <Lab x={110} y={890} t="longer than the Earth is wide (12,742 km)" size={22} mono c={WHITE} />
  <Lab x={1380} y={900} t="one robot arm · 1.42 m reach" size={20} mono c={WHITE} />
  <Robot src="hum.png" x={300} y={600} pxm={110} />
  <Lab x={300} y={616} t="humanoids shipped in 2026: about 60,000" size={20} mono c={MINT} anchor="c" />
  <Caption t={SRC + ' · 5.08 M × 3 m = 15,240 km (spacing illustrative) · footage: automotive-parts line'} />
</AbsoluteFill>;

// ================= AC: arms over Manhattan =================
const TH = (29 * Math.PI) / 180;    // island axis (29 deg east of north) -> +y, so the voxel grid follows Manhattan's street grid
const ISL: [number, number][] = MANHATTAN.map(([x, y]) => [x * Math.cos(TH) - y * Math.sin(TH), x * Math.sin(TH) + y * Math.cos(TH)]);
const inside = (x: number, y: number) => { let o = false; for (let i = 0, j = ISL.length - 1; i < ISL.length; j = i++) { const [xi, yi] = ISL[i], [xj, yj] = ISL[j];
  if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) o = !o; } return o; };
const segDist = (x: number, y: number) => { let m = 1e9; for (let i = 0, j = ISL.length - 1; i < ISL.length; j = i++) { const [ax, ay] = ISL[j], [bx, by] = ISL[i];
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); m = Math.min(m, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); } return m; };
const CELL = 400, TOTAL = 508;    // 5.08 M arms / 10,000 per voxel; each arm a 4 x 4 m cell -> 160,000 m2 = one 400 m voxel
export const VOX = (() => {
  const inC: {x: number; y: number}[] = [], outC: {x: number; y: number; d: number}[] = [];
  for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) { const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL;
    if (inside(x, y)) inC.push({x, y}); else { const d = segDist(x, y); if (d < 2500) outC.push({x, y, d}); } }
  outC.sort((a, b) => a.d - b.d);
  return {inC, spill: outC.slice(0, TOTAL - inC.length)};
})();
const EC: V3 = [10340, -3762, 25000], PC: Cam = lookAt(EC, [0, 0, 0], 1350, 760, 680);   // camera yawed: the island lies ~20 deg off horizontal
const LC = unit([0.2, -0.75, 0.62]);
const cube = (c: CanvasRenderingContext2D, P: Cam, x: number, y: number, s: number, h: number, col: number[], edge: string) => {
  const a = s / 2; const pts = (z: number): V3[] => [[x - a, y - a, z], [x + a, y - a, z], [x + a, y + a, z], [x - a, y + a, z]];
  const faces: {p: V3[]; n: V3}[] = [
    {p: [[x - a, y - a, 0], [x + a, y - a, 0], [x + a, y - a, h], [x - a, y - a, h]], n: [0, -1, 0]},
    {p: [[x - a, y - a, 0], [x - a, y + a, 0], [x - a, y + a, h], [x - a, y - a, h]], n: [-1, 0, 0]},
    {p: [[x + a, y - a, 0], [x + a, y + a, 0], [x + a, y + a, h], [x + a, y - a, h]], n: [1, 0, 0]},
    {p: pts(h), n: [0, 0, 1]}];
  for (const f of faces) {
    const cen = f.p.reduce((s2, q) => [s2[0] + q[0] / 4, s2[1] + q[1] / 4, s2[2] + q[2] / 4], [0, 0, 0]);
    const toCam = [EC[0] - cen[0], EC[1] - cen[1], EC[2] - cen[2]]; if (toCam[0] * f.n[0] + toCam[1] * f.n[1] + toCam[2] * f.n[2] <= 0) continue;
    const lam = Math.max(0, f.n[0] * LC[0] + f.n[1] * LC[1] + f.n[2] * LC[2]);
    pathPts(c, P, f.p); c.fillStyle = rgb(mix(mix(col, [0, 0, 0], 0.82), col, Math.min(1, 0.15 + lam))); c.fill(); c.strokeStyle = edge; c.lineWidth = 0.6; c.stroke();
  }
};
const drawAC = (c: CanvasRenderingContext2D) => {
  const P = PC; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  // the city: ember outline and a faint ember ground (people live here); a few street-grid hairlines inside
  pathPts(c, P, ISL.map(([x, y]) => [x, y, 0])); c.fillStyle = 'rgba(240,106,42,0.08)'; c.fill(); c.strokeStyle = 'rgba(240,106,42,0.9)'; c.lineWidth = 1.6; c.stroke();
  const vox = [...VOX.inC.map((v) => ({...v, sp: false})), ...VOX.spill.map((v) => ({...v, sp: true}))].map((v) => ({...v, d: P(v.x, v.y, 0)[2]})).sort((a, b) => b.d - a.d);
  const Y = hex(YELLOW);
  for (const v of vox) cube(c, P, v.x, v.y, CELL * 0.74, 150, v.sp ? mix(Y, [255, 255, 255], 0.0) : Y, 'rgba(0,0,0,0.55)');
  // outline again on top, thin, so the island still reads under the voxels
  pathPts(c, P, ISL.map(([x, y]) => [x, y, 152])); c.strokeStyle = 'rgba(240,106,42,0.95)'; c.lineWidth = 2.4; c.stroke();
  // the humanoids: 6 voxels, kept apart (a year's shipments), as in C4
  const M = hex(MINT);
  for (let i = 0; i < 6; i++) cube(c, P, 6000, 7000 + i * 440, CELL * 0.74, 150, M, 'rgba(0,0,0,0.55)');
};
export const ACCity: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Paint draw={drawAC} />
  <Title t="Robots at work" sub="1 voxel = 10,000 robot arms, each in a 4 × 4 m cell (illustrative)" />
  <Robot src="arm.png" x={260} y={560} pxm={150} />
  <Lab x={260} y={580} t="one robot arm · 1.42 m reach" size={20} mono c={WHITE} anchor="c" />
  <Lab x={1420} y={230} t="industrial robots at work" size={30} />
  <Lab x={1420} y={270} t="more than 5 million" size={30} />
  <Lab x={1420} y={318} t={`${TOTAL} voxels · about 81 km²`} size={22} mono c={YELLOW} />
  <Lab x={1420} y={352} t="more than all of Manhattan" size={22} mono c={WHITE} />
  <Lab x={1420} y={404} t="Manhattan · about 59 km²" size={24} c={EMBER} />
  <Robot src="hum.png" x={1700} y={700} pxm={120} />
  <Lab x={1700} y={716} t="one humanoid · 1.73 m" size={20} mono c={WHITE} anchor="c" />
  <Lab x={1340} y={846} t="humanoids shipped in 2026" size={22} mono c={MINT} />
  <Lab x={1340} y={876} t="about 60,000 · 6 voxels" size={22} mono c={MINT} />
  <Caption t={SRC + ` · 5.08 M arms × 16 m² = 81 km² · Manhattan outline simplified, scaled to the borough's 59 km² land area · ${VOX.inC.length} voxels inside, ${TOTAL - VOX.inC.length} spill over`} />
</AbsoluteFill>;
