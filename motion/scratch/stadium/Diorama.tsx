// Style C: MINIATURE / TILT-SHIFT DIORAMA. The same 60,000-seat bowl built as a scale model on a baseboard, golden-hour key light
// (look E, warm = the human world: concrete, cars, trees), a tilt-shift focus band, and every seat a tiny cool LED (machine).
// Painter's algorithm over ~26k shaded quads; seats drawn with their row so the near facade hides them. The two real renders stand
// on display plinths beside the model, at one shared scale.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {COOL_GLOW, F_MACHINE, Robot, SOURCE, T, WHITE, hash} from './common';
import {PA, PB, RIM, ROWS, TOP, at, buildSeats, camera, ring} from './geo';

const NSEG = 240;
const cam = camera({cx: 960, cy: 590, f: 2350, dist: 650, el: 0.86, yaw: 0, tz: 0});
const L = (() => { const v = [-0.85, 0.28, 0.42]; const n = Math.hypot(...v); return v.map((x) => x / n); })();   // low sun from the far left
type V3 = [number, number, number];
type Poly = {p: V3[]; col: [number, number, number]; kind: 'tread' | 'riser' | 'wall' | 'flat'; row?: number; seg?: number; d: number};
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c: number[]) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;

export const Diorama: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const seats = useMemo(buildSeats, []);
  useLayoutEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!;
    const P = (x: number, y: number, z: number) => cam(x, y, z);
    // backdrop: dark warm studio, the table falling into shadow
    const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#0b0a09'); g.addColorStop(0.45, '#1a1612'); g.addColorStop(1, '#0d0b09');
    c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    const fillPoly = (pts: V3[], col: string) => { c.beginPath(); pts.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath(); c.fillStyle = col; c.fill(); };

    // baseboard (300 x 250 m model scale), its cut front and side faces
    const BX = 170, BY = 140, BZ = -14;
    fillPoly([[-BX, BY, BZ], [BX, BY, BZ], [BX, BY, 0], [-BX, BY, 0]], '#2b2520');
    fillPoly([[-BX, -BY, 0], [BX, -BY, 0], [BX, BY, 0], [-BX, BY, 0]], '#7f776b');
    fillPoly([[-BX, -BY, BZ], [BX, -BY, BZ], [BX, -BY, 0], [-BX, -BY, 0]], '#4a4239');
    fillPoly([[-BX, -BY, BZ], [-BX, BY, BZ], [-BX, BY, 0], [-BX, -BY, 0]], '#5a5046');
    // a lighter apron and ring road around the bowl
    const ringPoly = (a: number, b: number, z: number) => ring(a, b).p.filter((_, i) => i % 6 === 0).map(([x, y]) => [x, y, z] as V3);
    fillPoly(ringPoly(RIM.a + 26, RIM.b + 22, 0), '#8f877b');
    fillPoly(ringPoly(RIM.a + 16, RIM.b + 13, 0), '#5d5852');
    fillPoly(ringPoly(RIM.a + 6, RIM.b + 5, 0), '#a39a8c');
    // car parks with tiny cars (human world: warm, muted)
    const cars: V3[] = [];
    for (const sx of [-1, 1]) for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) {
      const x = sx * (RIM.a + 34 + r * 6.5), y = -86 + i * 11 + (r % 2) * 3;
      if (Math.abs(x) > BX - 6 || hash(r * 31 + i, sx) < 0.18) continue; cars.push([x, y, 0]);
    }
    for (const sx of [-1, 1]) { const x0 = sx * (RIM.a + 30), x1 = sx * (RIM.a + 30 + 6 * 6.5); fillPoly([[x0, -92, 0], [x1, -92, 0], [x1, 92, 0], [x0, 92, 0]], '#4f4b46'); }
    const CAR = ['#9c3b2e', '#c8c2b6', '#2f3a48', '#6e6a62', '#b88a3a', '#e9e4da', '#3a3733'];
    for (const [x, y] of cars) { const k = Math.floor(hash(x, y) * CAR.length); fillPoly([[x - 2.2, y - 1, 0.1], [x + 2.2, y - 1, 0.1], [x + 2.2, y + 1, 0.1], [x - 2.2, y + 1, 0.1]], CAR[k]); }
    // the bowl's shadow on the ground (cast away from the sun)
    const sh = [-L[0] / L[2], -L[1] / L[2]];
    c.save(); c.globalAlpha = 0.45; fillPoly(ring(RIM.a, RIM.b).p.filter((_, i) => i % 6 === 0).map(([x, y]) => [x + sh[0] * RIM.z, y + sh[1] * RIM.z, 0] as V3), '#151210'); c.restore();

    // trees (model foliage balls) around the ring road, sorted far to near
    const trees: V3[] = [];
    for (let g = 0; g < 26; g++) {
      const t = hash(g, 9) * 6.283, rr = 1.0 + hash(g, 8) * 0.12; const gx = Math.cos(t) * (RIM.a + 22) * rr, gy = Math.sin(t) * (RIM.b + 19) * rr;
      if (Math.abs(gx) > BX - 8 || Math.abs(gy) > BY - 8 || (Math.abs(gx) > RIM.a + 26 && Math.abs(gy) < 95)) continue;
      const n = 2 + Math.floor(hash(g, 7) * 5);
      for (let i = 0; i < n; i++) trees.push([gx + (hash(g * 13 + i, 2) - 0.5) * 14, gy + (hash(g * 13 + i, 3) - 0.5) * 10, 1.8 + hash(g * 13 + i, 5) * 1.6]);
    }
    trees.sort((a, b) => P(b[0], b[1], 0)[2] - P(a[0], a[1], 0)[2]);
    const drawTrees = (far: boolean) => { for (const [x, y, r] of trees) { if ((y > 0) !== far) continue;
      const [sx, sy] = P(x + sh[0] * r, y + sh[1] * r, 0); c.fillStyle = 'rgba(15,12,10,0.45)'; c.beginPath(); c.ellipse(sx, sy, (r * 2350) / P(x, y, 0)[2] * 1.5, (r * 2350) / P(x, y, 0)[2] * 0.8, 0, 0, 7); c.fill();
      const [u, v, d] = P(x, y, r); const pr = (r * 2350) / d;
      const gr = c.createRadialGradient(u - pr * 0.4, v - pr * 0.4, pr * 0.1, u, v, pr); gr.addColorStop(0, '#9aa055'); gr.addColorStop(0.6, '#4e5a2c'); gr.addColorStop(1, '#262c16');
      c.fillStyle = gr; c.beginPath(); c.arc(u, v, pr, 0, 7); c.fill();
    } };
    drawTrees(true);
    // build the bowl as polygons
    const polys: Poly[] = [];
    const R = (a: number, b: number) => ring(a, b);
    const edge = (r: ReturnType<typeof ring>, j: number) => at(r, j / NSEG);
    const add = (p: V3[], kind: Poly['kind'], col: number[], row?: number, seg?: number) => {
      const d = p.reduce((s, q) => s + P(...q)[2], 0) / p.length; polys.push({p, kind, col: col as any, row, seg, d});
    };
    const CON = [196, 178, 154], SEAT = [64, 60, 60];
    let prevZ = 0, prevOuter = R(ROWS[0].a - 0.4, ROWS[0].b - 0.4);
    ROWS.forEach((row, k) => {
      const inn = R(row.a - 0.4, row.b - 0.4), out = R(row.a + 0.4, row.b + 0.4);
      for (let j = 0; j < NSEG; j++) {
        const a0 = edge(inn, j), a1 = edge(inn, j + 1), b0 = edge(out, j), b1 = edge(out, j + 1);
        if (k === 24) {   // concourse floor between the tiers
          const p0 = edge(prevOuter, j), p1 = edge(prevOuter, j + 1);
          add([[p0[0], p0[1], prevZ], [p1[0], p1[1], prevZ], [a1[0], a1[1], prevZ], [a0[0], a0[1], prevZ]], 'flat', CON);
        }
        add([[a0[0], a0[1], prevZ], [a1[0], a1[1], prevZ], [a1[0], a1[1], row.z], [a0[0], a0[1], row.z]], 'riser', CON);
        add([[a0[0], a0[1], row.z], [a1[0], a1[1], row.z], [b1[0], b1[1], row.z], [b0[0], b0[1], row.z]], 'tread', SEAT, k, j);
      }
      prevZ = row.z; prevOuter = out;
    });
    const back = R(TOP.a + 0.4, TOP.b + 0.4), rim = R(RIM.a, RIM.b);
    for (let j = 0; j < NSEG; j++) {
      const a0 = edge(back, j), a1 = edge(back, j + 1), r0 = edge(rim, j), r1 = edge(rim, j + 1);
      add([[a0[0], a0[1], TOP.z], [a1[0], a1[1], TOP.z], [a1[0], a1[1], RIM.z], [a0[0], a0[1], RIM.z]], 'riser', CON);
      add([[a0[0], a0[1], RIM.z], [a1[0], a1[1], RIM.z], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], 'flat', CON);
      add([[r0[0], r0[1], 0], [r1[0], r1[1], 0], [r1[0], r1[1], RIM.z], [r0[0], r0[1], RIM.z]], 'wall', [214, 205, 190]);
    }
    // pitch (drawn first: everything else is above it)
    const inner = ring(ROWS[0].a - 0.4, ROWS[0].b - 0.4).p.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, y, 0] as V3);
    fillPoly(inner, '#3f5c38');
    for (let i = 0; i < 12; i++) { const x0 = -PA + (i * 2 * PA) / 12; fillPoly([[x0, -PB, 0], [x0 + PA / 6, -PB, 0], [x0 + PA / 6, PB, 0], [x0, PB, 0]], i % 2 ? '#56794a' : '#4d6f42'); }
    c.strokeStyle = 'rgba(240,236,226,0.8)'; c.lineWidth = 1;
    const line3 = (pts: V3[], close = false) => { c.beginPath(); pts.forEach((q, i) => { const [u, v] = P(...q); i ? c.lineTo(u, v) : c.moveTo(u, v); }); if (close) c.closePath(); c.stroke(); };
    line3([[-PA, -PB, 0], [PA, -PB, 0], [PA, PB, 0], [-PA, PB, 0]], true); line3([[0, -PB, 0], [0, PB, 0]]);
    line3(Array.from({length: 41}, (_, i) => [Math.cos(i / 40 * 6.283) * 9.15, Math.sin(i / 40 * 6.283) * 9.15, 0] as V3));
    for (const s of [-1, 1]) line3([[s * PA, -20.16, 0], [s * (PA - 16.5), -20.16, 0], [s * (PA - 16.5), 20.16, 0], [s * PA, 20.16, 0]]);
    // the stands' shadow on the pitch: everything inside the bowl but outside the sun-shifted rim
    c.save(); c.beginPath();
    inner.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
    ring(RIM.a, RIM.b).p.filter((_, i) => i % 6 === 0).forEach(([x, y], i) => { const [u, v] = P(x + sh[0] * (RIM.z - 2), y + sh[1] * (RIM.z - 2), 0); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath();
    c.fillStyle = 'rgba(10,12,20,0.5)'; c.fill('evenodd'); c.restore();

    // seats binned by (row, segment)
    const bins = new Map<number, number[]>();
    seats.forEach((s, i) => { const key = s.row * NSEG + Math.min(NSEG - 1, Math.floor(s.f * NSEG)); (bins.get(key) ?? bins.set(key, []).get(key)!).push(i); });
    polys.sort((a, b) => b.d - a.d);
    const warm = [255, 214, 160], shade = [62, 66, 80];
    for (const q of polys) {
      const [A, B, C] = q.p; const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map((x) => x / nl);
      const cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2;
      if (q.kind === 'tread' || q.kind === 'flat') { if (n[2] < 0) n = n.map((x) => -x); }
      else if (q.kind === 'riser') { if (n[0] * cx + n[1] * cy > 0) n = n.map((x) => -x); }
      else { if (n[0] * cx + n[1] * cy < 0) n = n.map((x) => -x); }
      const lam = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      const col = mix(mix(q.col, shade, 0.7), mix(q.col, warm, 0.3), Math.min(1, lam * 1.25));
      c.beginPath(); q.p.forEach(([x, y, z], i) => { const [U, W] = P(x, y, z); i ? c.lineTo(U, W) : c.moveTo(U, W); }); c.closePath();
      c.fillStyle = rgb(col); c.fill(); c.strokeStyle = rgb(col); c.lineWidth = 0.6; c.stroke();
      if (q.kind === 'tread') {
        const ids = bins.get(q.row! * NSEG + q.seg!); if (!ids) continue;
        for (const i of ids) { const s = seats[i]; const [x, y, d] = P(s.x, s.y, s.z + 0.35); const r = Math.max(0.8, 560 / d);
          c.fillStyle = hash(i) < 0.08 ? '#FFFFFF' : COOL_GLOW; c.globalAlpha = 0.95; c.fillRect(x - r / 2, y - r / 2, r, r); }
        c.globalAlpha = 1;
      }
    }
    // LED bloom: a soft additive pass over the lit seats
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.035; c.fillStyle = COOL_GLOW;
    for (let i = 0; i < seats.length; i += 3) { const s = seats[i]; const [x, y] = P(s.x, s.y, s.z + 0.4); c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); }
    c.restore();
    drawTrees(false);

    // tilt-shift: two blur passes, masked to the top and bottom of frame
    const off = document.createElement('canvas'); off.width = 1920; off.height = 1080; const o = off.getContext('2d')!;
    for (const [blur, a0, a1] of [[3, 0.3, 0.34], [9, 0.18, 0.2]] as const) {
      o.clearRect(0, 0, 1920, 1080); o.filter = `blur(${blur}px)`; o.drawImage(cv, 0, 0); o.filter = 'none';
      o.globalCompositeOperation = 'destination-in';
      const m = o.createLinearGradient(0, 0, 0, 1080);
      m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(a0, 'rgba(0,0,0,1)'); m.addColorStop(a0 + 0.17, 'rgba(0,0,0,0)'); m.addColorStop(1 - a1 - 0.17, 'rgba(0,0,0,0)'); m.addColorStop(1 - a1, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,1)');
      o.fillStyle = m; o.fillRect(0, 0, 1920, 1080); o.globalCompositeOperation = 'source-over';
      c.drawImage(off, 0, 0);
    }
    // vignette
    const vg = c.createRadialGradient(960, 560, 300, 960, 560, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
  }, [seats]);

  const sh = '0 2px 10px rgba(0,0,0,0.95)';
  const plinth = (x: number, y: number, w: number) => <div style={{position: 'absolute', left: x - w / 2, top: y - 10, width: w, height: 20, borderRadius: '50%',
    background: 'radial-gradient(ellipse at 40% 40%, #5a5048, #221d19)', boxShadow: '0 6px 14px rgba(0,0,0,0.7)'}} />;
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: 'saturate(1.12) contrast(1.06)'}} />
    <T x={90} y={60} t="Humanoids shipped in 2026" size={56} w={200} shadow={sh} />
    <T x={92} y={134} t="about 60,000 · one lit seat each" font={F_MACHINE} size={26} c={COOL_GLOW} shadow={sh} />
    {/* direct label with a leader to the far stand */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <line x1={1290} y1={262} x2={1180} y2={348} stroke={WHITE} strokeOpacity={0.7} strokeWidth={1.5} />
      <circle cx={1180} cy={348} r={4} fill={COOL_GLOW} />
    </svg>
    <T x={1298} y={226} t="60,000 seats, all lit" size={32} c={COOL_GLOW} w={300} shadow={sh} />
    <T x={1298} y={268} t="a 60,000-seat stadium (model)" font={F_MACHINE} size={20} c={WHITE} shadow={sh} />
    {/* the two renders on display plinths, same scale as each other */}
    {plinth(160, 610, 190)}
    <Robot which="arm" x={145} y={606} pxm={150} />
    <T x={160} y={632} t="robot arm · 1.42 m reach" font={F_MACHINE} size={20} c={WHITE} anchor="c" shadow={sh} />
    {plinth(1775, 610, 150)}
    <Robot which="hum" x={1775} y={606} pxm={150} />
    <T x={1775} y={632} t="humanoid · 1.73 m" font={F_MACHINE} size={20} c={WHITE} anchor="c" shadow={sh} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center', fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 38, color: WHITE, textShadow: sh}}>
      industrial robots at work: more than 5 million <span style={{color: "#7A8498"}}>·</span> <span style={{color: COOL_GLOW}}>about 85 stadiums like this</span>
    </div>
    <T x={64} y={1040} t={SOURCE} font={F_MACHINE} size={15} c="rgba(245,230,222,0.6)" shadow={sh} />
  </AbsoluteFill>;
};
