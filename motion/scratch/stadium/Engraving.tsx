// Style D: ENGRAVING PLATE. The same 60,000-seat bowl as a two-ink steel engraving on warm paper: the structure built for people in
// sepia ink (warm), every seat a stipple dot in Prussian blue (the machine ink). Rows are the engraved lines; the facade and the cast
// shadow are hatched. Captions are set as figure legends (Newsreader). The two real renders appear as line-screen engravings of the
// same frames (Fig. 2, Fig. 3), in the machine ink.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F_ARCHIVE, T, hash} from './common';
import {PA, PB, RIM, ROWS, TOP, at, buildSeats, camera, ring} from './geo';

const NSEG = 300;
const cam = camera({cx: 960, cy: 505, f: 3650, dist: 960, el: 0.92, yaw: 0});
const L = (() => { const v = [-0.85, 0.28, 0.42]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
const PAPER = '#EEE7D8', INK = '#2B2118', BLUE = '#1F5F86';
const F_ROMAN = '"Newsreader Variable", Georgia, serif';
type V3 = [number, number, number];
type Poly = {p: V3[]; kind: 'tread' | 'riser' | 'wall' | 'flat'; row?: number; seg?: number; d: number};

export const Engraving: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const seats = useMemo(buildSeats, []);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!; const P = (x: number, y: number, z: number) => cam(x, y, z);
    c.fillStyle = PAPER; c.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 90000; i++) { c.fillStyle = `rgba(90,70,40,${hash(i) * 0.05})`; c.fillRect(hash(i, 1) * 1920, hash(i, 2) * 1080, 1, 1); }
    const path = (pts: V3[]) => { c.beginPath(); pts.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath(); };
    const seg = (a: V3, b: V3, w: number, col: string, al: number) => { const [x0, y0] = P(...a), [x1, y1] = P(...b); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1; };
    // ground: engraved horizontal lines inside an oval vignette (the plate's image area)
    c.save(); c.beginPath(); c.ellipse(960, 560, 900, 390, 0, 0, 7); c.clip();
    for (let y = -260; y <= 260; y += 2.2) { const al = 0.18 * (1 - Math.abs(y) / 280); seg([-420, y, 0], [420, y, 0], 0.6, INK, al); }
    // cast shadow of the bowl, cross-hatched
    const sh = [-L[0] / L[2], -L[1] / L[2]];
    c.save(); path(ring(RIM.a, RIM.b).p.filter((_, i) => i % 6 === 0).map(([x, y]) => [x + sh[0] * RIM.z, y + sh[1] * RIM.z, 0] as V3)); c.clip();
    c.strokeStyle = INK; c.globalAlpha = 0.45; c.lineWidth = 0.7; for (let k = -1200; k < 2400; k += 5) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 700, 1080); c.stroke(); }
    c.globalAlpha = 1; c.restore(); c.restore();

    // polygons of the bowl
    const polys: Poly[] = []; const R = (a: number, b: number) => ring(a, b); const E = (r: ReturnType<typeof ring>, j: number) => at(r, j / NSEG);
    const add = (p: V3[], kind: Poly['kind'], row?: number, sg?: number) => polys.push({p, kind, row, seg: sg, d: p.reduce((s, q) => s + P(...q)[2], 0) / p.length});
    let prevZ = 0, prevOuter = R(ROWS[0].a - 0.4, ROWS[0].b - 0.4);
    ROWS.forEach((row, k) => {
      const inn = R(row.a - 0.4, row.b - 0.4), out = R(row.a + 0.4, row.b + 0.4);
      for (let j = 0; j < NSEG; j++) {
        const a0 = E(inn, j), a1 = E(inn, j + 1), b0 = E(out, j), b1 = E(out, j + 1);
        if (k === 24) { const p0 = E(prevOuter, j), p1 = E(prevOuter, j + 1); add([[p0[0], p0[1], prevZ], [p1[0], p1[1], prevZ], [a1[0], a1[1], prevZ], [a0[0], a0[1], prevZ]], 'flat'); }
        add([[a0[0], a0[1], prevZ], [a1[0], a1[1], prevZ], [a1[0], a1[1], row.z], [a0[0], a0[1], row.z]], 'riser');
        add([[a0[0], a0[1], row.z], [a1[0], a1[1], row.z], [b1[0], b1[1], row.z], [b0[0], b0[1], row.z]], 'tread', k, j);
      }
      prevZ = row.z; prevOuter = out;
    });
    const back = R(TOP.a + 0.4, TOP.b + 0.4), rim = R(RIM.a, RIM.b);
    for (let j = 0; j < NSEG; j++) {
      const a0 = E(back, j), a1 = E(back, j + 1), r0 = E(rim, j), r1 = E(rim, j + 1);
      add([[a0[0], a0[1], TOP.z], [a1[0], a1[1], TOP.z], [a1[0], a1[1], RIM.z], [a0[0], a0[1], RIM.z]], 'riser');
      add([[a0[0], a0[1], RIM.z], [a1[0], a1[1], RIM.z], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], 'flat');
      add([[r0[0], r0[1], 0], [r1[0], r1[1], 0], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], 'wall');
    }
    // pitch: paper, engraved mowing lines, markings
    const inner = ring(ROWS[0].a - 0.4, ROWS[0].b - 0.4).p.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, y, 0] as V3);
    path(inner); c.fillStyle = PAPER; c.fill();
    for (let y = -PB - 6; y <= PB + 6; y += 1.1) seg([-PA - 8, y, 0], [PA + 8, y, 0], 0.7, INK, 0.28);
    for (let i = 0; i < 12; i += 2) { const x0 = -PA + (i * 2 * PA) / 12; for (let y = -PB; y <= PB; y += 1.1) seg([x0, y + 0.55, 0], [x0 + PA / 6, y + 0.55, 0], 0.6, INK, 0.2); }
    c.strokeStyle = INK; c.lineWidth = 1.1; c.globalAlpha = 0.8;
    path([[-PA, -PB, 0], [PA, -PB, 0], [PA, PB, 0], [-PA, PB, 0]]); c.stroke();
    c.beginPath(); for (let i = 0; i <= 40; i++) { const [u, v] = P(Math.cos(i / 40 * 6.283) * 9.15, Math.sin(i / 40 * 6.283) * 9.15, 0); i ? c.lineTo(u, v) : c.moveTo(u, v); } c.stroke();
    seg([0, -PB, 0], [0, PB, 0], 1.1, INK, 0.8);
    for (const s of [-1, 1]) { c.beginPath(); [[s * PA, -20.16], [s * (PA - 16.5), -20.16], [s * (PA - 16.5), 20.16], [s * PA, 20.16]].forEach(([x, y], i) => { const [u, v] = P(x, y, 0); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.globalAlpha = 0.8; c.stroke(); }
    c.globalAlpha = 1;
    // shadow of the far-left rim across the pitch (cross-hatch inside the bowl, outside the sun-shifted rim)
    c.save(); c.beginPath();
    inner.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
    ring(RIM.a, RIM.b).p.filter((_, i) => i % 6 === 0).forEach(([x, y], i) => { const [u, v] = P(x + sh[0] * (RIM.z - 2), y + sh[1] * (RIM.z - 2), 0); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
    c.clip('evenodd'); c.strokeStyle = INK; c.globalAlpha = 0.4; c.lineWidth = 0.7; for (let k = -1200; k < 2400; k += 4.5) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 700, 1080); c.stroke(); }
    c.restore();

    const bins = new Map<number, number[]>();
    seats.forEach((s, i) => { const key = s.row * NSEG + Math.min(NSEG - 1, Math.floor(s.f * NSEG)); (bins.get(key) ?? bins.set(key, []).get(key)!).push(i); });
    polys.sort((a, b) => b.d - a.d);
    for (const q of polys) {
      const [A, B, C] = q.p; const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map((x) => x / nl);
      const cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2;
      if (q.kind === 'tread' || q.kind === 'flat') { if (n[2] < 0) n = n.map((x) => -x); } else if (q.kind === 'riser') { if (n[0] * cx + n[1] * cy > 0) n = n.map((x) => -x); } else if (n[0] * cx + n[1] * cy < 0) n = n.map((x) => -x);
      const lam = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      path(q.p); c.fillStyle = PAPER; c.fill(); c.strokeStyle = PAPER; c.lineWidth = 0.5; c.stroke();
      if (q.kind === 'tread') {
        seg(q.p[0], q.p[1], 0.8, INK, 0.3 + 0.55 * (1 - lam));
        const ids = bins.get(q.row! * NSEG + q.seg!);
        if (ids) { c.fillStyle = BLUE; for (const i of ids) { const s = seats[i]; const [x, y] = P(s.x, s.y, s.z + 0.3); c.globalAlpha = 0.75 + 0.25 * hash(i); c.beginPath(); c.arc(x, y, 0.95, 0, 7); c.fill(); } c.globalAlpha = 1; }
      } else if (q.kind === 'wall') {
        const al = 0.35 + 0.6 * (1 - lam); seg(q.p[0], q.p[3], 0.8, INK, al);
        if (lam < 0.3) { const m0: V3 = [(q.p[0][0] + q.p[1][0]) / 2, (q.p[0][1] + q.p[1][1]) / 2, 0]; seg(m0, [m0[0], m0[1], RIM.z], 0.7, INK, al * 0.8); }
      } else if (q.kind === 'flat') {
        seg(q.p[0], q.p[1], 0.8, INK, 0.6); seg(q.p[2], q.p[3], 0.8, INK, 0.6);
      } else if (lam < 0.25) seg(q.p[0], q.p[1], 0.6, INK, 0.35);
    }
    // facade base line and rim line (heavy)
    c.strokeStyle = INK; c.lineWidth = 1.6; c.globalAlpha = 0.9;
    for (const z of [0, RIM.z]) { c.beginPath(); rim.p.filter((_, i) => i % 3 === 0).forEach(([x, y], i) => { const [u, v] = P(x, y, z); if (z === 0 && y > 0) { c.moveTo(u, v); return; } i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.stroke(); }
    c.globalAlpha = 1;
    // plate border: double rule
    c.strokeStyle = INK; c.lineWidth = 2.2; c.strokeRect(46, 30, 1828, 1020); c.lineWidth = 0.8; c.strokeRect(56, 40, 1808, 1000);
  }, [seats]);

  const blue = (t: string) => <span style={{color: BLUE, fontStyle: 'normal', fontWeight: 500}}>{t}</span>;
  return <AbsoluteFill style={{background: PAPER}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    <T x={960} y={62} t="HUMANOIDS SHIPPED IN 2026" font={F_ROMAN} size={46} c={INK} w={500} ls={8} anchor="c" />
    <T x={960} y={124} t={<>about {blue('60,000')}, one seat for each</>} font={F_ROMAN} size={32} c={INK} w={400} italic anchor="c" />
    <T x={960} y={862} t={<>Fig. 1. A stadium of {blue('60,000')} seats, every seat taken.</>} font={F_ROMAN} size={30} c={INK} italic anchor="c" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 924, textAlign: 'center', fontFamily: F_ROMAN, fontSize: 38, color: INK, fontWeight: 400}}>
      Industrial robots at work: {blue('more than 5 million')}, enough to fill {blue('about 85')} such stadiums.
    </div>
    <Img src={staticFile('arm_eng.png')} style={{position: 'absolute', left: 205 - 256 * 0.66, top: 640 - 468 * 0.66, width: 512 * 0.66, height: 512 * 0.66}} />
    <T x={205} y={656} t="Fig. 2. Robot arm" font={F_ROMAN} size={26} c={INK} italic anchor="c" />
    <T x={205} y={690} t="reach 1.42 m" font={F_ROMAN} size={22} c={INK} italic anchor="c" />
    <Img src={staticFile('hum_eng.png')} style={{position: 'absolute', left: 1740 - 256 * 0.66, top: 640 - 468 * 0.66, width: 512 * 0.66, height: 512 * 0.66}} />
    <T x={1720} y={656} t="Fig. 3. Humanoid" font={F_ROMAN} size={26} c={INK} italic anchor="c" />
    <T x={1720} y={690} t="1.73 m" font={F_ROMAN} size={22} c={INK} italic anchor="c" />
    <T x={960} y={994} t="Sources: IFR World Robotics 2026 (5.08 million in operation, end 2025); Smart Analytics Global, Aug 2026 (2026 humanoid forecast ≈ 60,000). 5.08 M ÷ 60,000 ≈ 85." font={F_ROMAN} size={17} c={INK} italic anchor="c" />
  </AbsoluteFill>;
};
