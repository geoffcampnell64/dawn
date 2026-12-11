// Style A: REAL STADIUM PHOTO. A real aerial photo, graded warm and dark (the human world), with every seat lit in the machine ink in
// code: one lit seat per humanoid. Seats are laid between two hand-fitted curves of the bowl (the front of the lowest seats and the top
// of the upper deck), in tiers with the photo's concourses left dark; signboards in front of the stands are left unlit.
// The two real renders stand in the sky above the city at one shared scale.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COOL_GLOW, F_MACHINE, Robot, T, WHITE, hash} from './common';

export type Pt = [number, number];
export type PhotoCfg = {
  img: string; iw: number; ih: number; scale: number; ox: number; oy: number;      // photo px -> screen: x*scale + ox
  inner: Pt[]; outer: Pt[]; bands: [number, number][]; rows: number; seats: number; occl: [number, number, number, number][];
  grade: string; robots: [Pt, Pt, number]; name: string; cap: string; fill: string; stadiums: string; credit: string; label: Pt; anchor: Pt;
};

// resample a polyline at n points evenly by arc length
const resample = (p: Pt[], n: number): Pt[] => {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return Array.from({length: n}, (_, k) => { const s = (k / (n - 1)) * L[L.length - 1]; let i = 1; while (i < p.length - 1 && L[i] < s) i++;
    const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u]; });
};

export const Photo: React.FC<{cfg: PhotoCfg}> = ({cfg}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1920, 1080);
    const NS = 600, I = resample(cfg.inner, NS), O = resample(cfg.outer, NS);
    const S = (p: Pt): Pt => [p[0] * cfg.scale + cfg.ox, p[1] * cfg.scale + cfg.oy];
    const occluded = ([x, y]: Pt) => cfg.occl.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    // rows: v positions inside the seat bands; seats per row in proportion to the row's screen length, summing to cfg.seats
    const span = cfg.bands.reduce((s, [a, b]) => s + b - a, 0);
    const vs: number[] = []; cfg.bands.forEach(([a, b]) => { const n = Math.max(1, Math.round((cfg.rows * (b - a)) / span)); for (let i = 0; i < n; i++) vs.push(a + ((i + 0.5) / n) * (b - a)); });
    const rowPts = vs.map((v) => I.map((p, k) => [p[0] + (O[k][0] - p[0]) * v, p[1] + (O[k][1] - p[1]) * v] as Pt));
    const len = rowPts.map((r) => r.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - r[k - 1][0], p[1] - r[k - 1][1]) : 0), 0));
    const tot = len.reduce((a, b) => a + b, 0);
    const n = len.map((l) => Math.floor((l / tot) * cfg.seats)); n[n.length - 1] += cfg.seats - n.reduce((a, b) => a + b, 0);
    const pts: Pt[] = [];
    rowPts.forEach((r, k) => { const rr = resample(r, Math.max(2, n[k])); rr.forEach((p) => pts.push(p)); });
    // bloom first (additive), then the seat points
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = COOL_GLOW;
    pts.forEach((p, i) => { if (i % 6 || occluded(p)) return; const [x, y] = S(p); c.globalAlpha = 0.025; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); });
    pts.forEach((p, i) => { if (occluded(p)) return; const [x, y] = S(p); const sp = hash(i, 3) < 0.12; c.globalAlpha = sp ? 0.85 : 0.16 + 0.14 * hash(i); c.fillStyle = sp ? '#E8FBFF' : COOL_GLOW; const r = sp ? 1.3 : 1; c.fillRect(x - r / 2, y - r / 2, r, r); });
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // film grain
    for (let i = 0; i < 160000; i++) { c.fillStyle = hash(i, 7) < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)'; c.fillRect(hash(i, 1) * 1920, hash(i, 2) * 1080, 1, 1); }
  }, [cfg]);
  const sh = '0 2px 12px rgba(0,0,0,0.95)';
  const [lx, ly] = cfg.label, [ax, ay] = cfg.anchor;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(cfg.img)} style={{position: 'absolute', left: cfg.ox, top: cfg.oy, width: cfg.iw * cfg.scale, height: cfg.ih * cfg.scale, filter: cfg.grade}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.65) 100%)'}} />
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} />
    <T x={90} y={56} t="Humanoids shipped in 2026" size={56} w={200} shadow={sh} />
    <T x={92} y={130} t="about 60,000 · one lit seat each" font={F_MACHINE} size={26} c={COOL_GLOW} shadow={sh} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <line x1={lx - 14} y1={ly + 22} x2={ax} y2={ay} stroke={WHITE} strokeOpacity={0.75} strokeWidth={1.5} />
      <circle cx={ax} cy={ay} r={4} fill={COOL_GLOW} />
    </svg>
    <T x={lx} y={ly} t={cfg.name} size={30} w={300} shadow={sh} />
    <T x={lx} y={ly + 44} t={cfg.cap} font={F_MACHINE} size={24} c={WHITE} shadow={sh} />
    <T x={lx} y={ly + 78} t={cfg.fill} font={F_MACHINE} size={24} c={COOL_GLOW} shadow={sh} />
    {/* the two renders, in the sky, at one shared scale */}
    <Robot which="arm" x={cfg.robots[0][0]} y={cfg.robots[0][1]} pxm={cfg.robots[2]} />
    <T x={cfg.robots[0][0]} y={cfg.robots[0][1] + 12} t="robot arm" font={F_MACHINE} size={20} c={WHITE} anchor="c" shadow={sh} />
    <Robot which="hum" x={cfg.robots[1][0]} y={cfg.robots[1][1]} pxm={cfg.robots[2]} />
    <T x={cfg.robots[1][0]} y={cfg.robots[1][1] + 12} t="humanoid" font={F_MACHINE} size={20} c={WHITE} anchor="c" shadow={sh} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 952, textAlign: 'center', fontFamily: '"Archivo Variable", sans-serif', fontWeight: 300, fontStretch: '125%', fontSize: 38, color: WHITE, textShadow: sh}}>
      industrial robots at work: more than 5 million <span style={{color: '#7A8498'}}>·</span> <span style={{color: COOL_GLOW}}>{cfg.stadiums}</span>
    </div>
    <T x={64} y={1036} t={cfg.credit} font={F_MACHINE} size={15} c="rgba(245,230,222,0.65)" shadow={sh} />
  </AbsoluteFill>;
};

// Dodger Stadium, Los Angeles (56,000 seats): Pixabay 2340323 (user 12019), Pixabay Content License; 1280 px preview used here.
const DS = 1.5;
export const DODGER: PhotoCfg = {
  img: 'dodger_px2340323.jpg', iw: 1280, ih: 851, scale: DS, ox: 0, oy: -197,
  inner: [[285, 680], [318, 664], [347, 655], [385, 646], [422, 642], [460, 639], [497, 639], [530, 640], [560, 642], [592, 647], [622, 655], [652, 666], [679, 680]],
  outer: [[197, 624], [222, 605], [254, 589], [284, 581], [316, 574], [348, 565], [379, 558], [420, 552], [460, 549], [497, 548], [535, 549], [566, 551], [597, 555], [635, 564], [665, 574], [691, 586], [716, 595], [735, 605], [741, 630]],
  bands: [[0.02, 0.22], [0.25, 0.44], [0.52, 0.75], [0.78, 0.98]], rows: 64, seats: 56000,
  occl: [[300, 660, 356, 700], [552, 660, 618, 700]],
  grade: 'saturate(0.45) sepia(0.25) brightness(0.62) contrast(1.12)',
  name: 'Dodger Stadium, Los Angeles', cap: '56,000 seats', fill: 'this year’s humanoids would fill it',
  stadiums: 'about 90 stadiums like this',
  credit: 'Photo: Pixabay #2340323 (user 12019), Pixabay Content Licence · IFR World Robotics 2026: 5.08 M in operation (end 2025) · humanoids: Smart Analytics Global, Aug 2026 (≈60,000) · 5.08 M ÷ 56,000 ≈ 90',
  label: [1200, 676], anchor: [700 * DS, 592 * DS - 197], robots: [[1500, 250], [1730, 250], 105],
};
