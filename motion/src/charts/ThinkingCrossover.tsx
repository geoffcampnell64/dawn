// P1-027 · L25 "machines pass people in thinking work in late 2028"
// Track CODE-CHART · Look D (heat field: refs DOG3, DOG4, DOG6, DOG9) · Data: data/wargame_labour_by_year.csv
// v02: strong colour, gradient ribbons, heat fills under the lines, a slow 3D tilt of the chart plane, floor reflection.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import labour from '../data/labour.json';
import {C, FONT_DISPLAY, FONT_MONO, FPS, H, W, T, ease, easeInOut} from '../lib/theme';
import {crossing, linearSeries, logSeries, niceStep} from '../lib/series';
import {HeatBackground} from './HeatBackground';

export type CrossoverProps = {bg: 'black' | 'heat'};

// ---- data -------------------------------------------------------------
const rows = labour.filter((r) => r.year >= 2027 && r.year <= 2032);
const human = linearSeries(rows.map((r) => ({x: r.year, y: r.human_thinking_Thr})));
const machine = logSeries(rows.map((r) => ({x: r.year, y: r.machine_thinking_Thr})));
const CROSS = crossing(machine, human, 2028, 2029.5);
const SIM_START = 2027; // first simulated point
const TODAY = 2026 + 11 / 12; // Dec 2026 (tokens.chart.today_marker)
const X0 = 2026, X1 = 2031;

// ---- layout (1920x1080) -----------------------------------------------
const P = {l: 200, r: W - 300, t: 190, b: 880};
const HEADROOM = 1.12;
const Y_FIRST = 10;

// ---- extended heat palette (look D) ---------------------------------------
const K = {
  coolDeep: '#1B3FD6', // electric blue at the base of the machine ribbon
  cool: C.machine_cool,
  coolHot: C.machine_cool_glow,
  white: '#F4FDFF',
  warmDeep: C.heat_red,
  warm: C.human_warm,
  gold: C.human_gold,
  cream: '#FFE3B8',
};

// ---- timing (seconds) ---------------------------------------------------
const S = {
  axesIn: [0, 1.0],
  drawA: [0.8, 0.8 + T.motion.line_draw_sec],
  callout: [4.3, 5.2],
  drawB: [6.4, 9.4],
};

const sec = (f: number) => f / FPS;
const xPx = (yr: number) => P.l + ((yr - X0) / (X1 - X0)) * (P.r - P.l);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const ThinkingCrossover: React.FC<CrossoverProps> = ({bg}) => {
  const frame = useCurrentFrame();
  const s = sec(frame);

  const exitYear = useMemo(() => {
    let x = 2028.5;
    while (machine(x) * HEADROOM < Y_FIRST) x += 0.001;
    return x;
  }, []);

  const headA = interpolate(s, S.drawA, [SIM_START, exitYear], {...clamp, easing: easeInOut});
  const head = s < S.drawB[0] ? headA : interpolate(s, S.drawB, [exitYear, X1], {...clamp, easing: easeInOut});
  const yMax = Math.max(Y_FIRST, machine(head) * HEADROOM);
  const yPx = (v: number) => P.b - (v / yMax) * (P.b - P.t);

  const axesO = interpolate(s, S.axesIn, [0, 1], {...clamp, easing: ease});
  const calloutO = interpolate(s, S.callout, [0, 1], {...clamp, easing: ease})
    * interpolate(s, [S.drawB[0], S.drawB[0] + 0.8], [1, 0], clamp);
  const crossO = interpolate(s, [S.callout[0] - 0.3, S.callout[0]], [0, 1], clamp);
  const flare = interpolate(s, [S.callout[0] - 0.3, S.callout[0] + 0.2, S.callout[0] + 1.6], [0, 1.6, 1], clamp);

  const pts = (f: (x: number) => number) => {
    const out: [number, number][] = [];
    if (head <= SIM_START) return out;
    const n = 400;
    for (let i = 0; i <= n; i++) {
      const x = SIM_START + ((head - SIM_START) * i) / n;
      out.push([xPx(x), yPx(f(x))]);
    }
    return out;
  };
  const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const area = (p: [number, number][]) => (p.length ? `${line(p)}L${p[p.length - 1][0]},${P.b}L${p[0][0]},${P.b}Z` : '');

  const hp = pts(human), mp = pts(machine);
  const hPath = line(hp), mPath = line(mp);

  const step = niceStep(yMax, 4);
  const ticks: number[] = [];
  for (let v = 0; v <= yMax * 0.98; v += step) ticks.push(v);

  const hx = xPx(head);
  const mY = yPx(machine(head)), hY = yPx(human(head));
  const cx = xPx(CROSS), cy = yPx(human(CROSS));
  const lineO = head > SIM_START ? 1 : 0;

  // camera: slow push + the chart plane turning gently toward us (dimension without hurting legibility)
  const push = 1 + 0.06 * (s / 10);
  const rotY = interpolate(s, [0, 10], [-9, -2.5], {easing: easeInOut});
  const rotX = interpolate(s, [0, 10], [7, 3], {easing: easeInOut});

  const lines = (reflect: boolean) => (
    <g clipPath="url(#plot)" opacity={lineO}>
      {/* heat fills under the lines (DOG6 / DOG9) */}
      {!reflect && <path d={area(mp)} fill="url(#mFill)" filter="url(#soft)" />}
      {!reflect && <path d={area(hp)} fill="url(#hFill)" filter="url(#soft)" opacity={0.75} />}
      {/* wide bloom */}
      <path d={mPath} stroke="url(#mStroke)" strokeWidth={30} fill="none" filter="url(#bloom)" opacity={0.75} />
      <path d={hPath} stroke="url(#hStroke)" strokeWidth={30} fill="none" filter="url(#bloom)" opacity={0.75} />
      {/* tight glow */}
      <path d={mPath} stroke="url(#mStroke)" strokeWidth={10} fill="none" filter="url(#glow)" />
      <path d={hPath} stroke="url(#hStroke)" strokeWidth={10} fill="none" filter="url(#glow)" />
      {/* dashed simulation ribbon */}
      <path d={mPath} stroke="url(#mStroke)" strokeWidth={7} fill="none" strokeDasharray="26 12" strokeLinecap="round" />
      <path d={hPath} stroke="url(#hStroke)" strokeWidth={7} fill="none" strokeDasharray="26 12" strokeLinecap="round" />
      <path d={mPath} stroke={K.white} strokeOpacity={0.55} strokeWidth={2} fill="none" strokeDasharray="26 12" />
      <path d={hPath} stroke={K.cream} strokeOpacity={0.55} strokeWidth={2} fill="none" strokeDasharray="26 12" />
    </g>
  );

  const headDot = (x: number, y: number, glowFill: string, core: string) => (
    <>
      <circle cx={x} cy={y} r={60} fill={glowFill} filter="url(#bloom)" opacity={0.65} />
      <circle cx={x} cy={y} r={20} fill={glowFill} filter="url(#glow)" />
      <circle cx={x} cy={y} r={8} fill={core} />
    </>
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.ink, fontFamily: FONT_DISPLAY}}>
      {bg === 'heat' ? <HeatBackground frame={frame} /> : <HeatBackground frame={frame} quiet />}
      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: '50% 45%'}}>
        <AbsoluteFill style={{transform: `scale(${push}) rotateY(${rotY}deg) rotateX(${rotX}deg)`, transformOrigin: '55% 60%', transformStyle: 'preserve-3d'}}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
            <defs>
              <filter id="glow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <filter id="bloom" filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
                <feGaussianBlur stdDeviation="26" />
              </filter>
              <filter id="soft" filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
                <feGaussianBlur stdDeviation="14" />
              </filter>
              {/* machine: electric blue at the floor -> cyan -> white-hot at the top */}
              <linearGradient id="mStroke" gradientUnits="userSpaceOnUse" x1={0} y1={P.b} x2={0} y2={P.t}>
                <stop offset="0" stopColor={K.coolDeep} />
                <stop offset="0.35" stopColor={K.cool} />
                <stop offset="0.8" stopColor={K.coolHot} />
                <stop offset="1" stopColor={K.white} />
              </linearGradient>
              {/* people: heat red -> orange -> gold along time */}
              <linearGradient id="hStroke" gradientUnits="userSpaceOnUse" x1={P.l} y1={0} x2={P.r} y2={0}>
                <stop offset="0" stopColor={K.warmDeep} />
                <stop offset="0.45" stopColor={K.warm} />
                <stop offset="1" stopColor={K.gold} />
              </linearGradient>
              <linearGradient id="mFill" gradientUnits="userSpaceOnUse" x1={0} y1={P.t} x2={0} y2={P.b}>
                <stop offset="0" stopColor={K.coolHot} stopOpacity={0.45} />
                <stop offset="0.5" stopColor={K.cool} stopOpacity={0.22} />
                <stop offset="1" stopColor={K.coolDeep} stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="hFill" gradientUnits="userSpaceOnUse" x1={0} y1={P.b - 260} x2={0} y2={P.b}>
                <stop offset="0" stopColor={K.warm} stopOpacity={0.0} />
                <stop offset="0.6" stopColor={K.warm} stopOpacity={0.22} />
                <stop offset="1" stopColor={K.warmDeep} stopOpacity={0.45} />
              </linearGradient>
              <linearGradient id="gridFade" x1="0" x2="1">
                <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} />
                <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.03} />
              </linearGradient>
              <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1={0} y1={P.t} x2={0} y2={P.b}>
                <stop offset="0" stopColor={K.white} stopOpacity={0} />
                <stop offset="0.6" stopColor={K.white} stopOpacity={0.5} />
                <stop offset="1" stopColor={K.gold} stopOpacity={0.9} />
              </linearGradient>
              <linearGradient id="reflectMask" gradientUnits="userSpaceOnUse" x1={0} y1={P.b} x2={0} y2={P.b + 170}>
                <stop offset="0" stopColor="#fff" stopOpacity={0.5} />
                <stop offset="1" stopColor="#fff" stopOpacity={0} />
              </linearGradient>
              <mask id="reflectFade" maskUnits="userSpaceOnUse" x={0} y={P.b} width={W} height={H - P.b}>
                <rect x={0} y={P.b} width={W} height={H - P.b} fill="url(#reflectMask)" />
              </mask>
              <clipPath id="plot">
                <rect x={P.l - 10} y={P.t - 60} width={P.r - P.l + 160} height={P.b - P.t + 60} />
              </clipPath>
            </defs>

            {/* grid + y ticks */}
            <g opacity={axesO}>
              {ticks.map((v) => (
                <g key={`${step}-${v}`}>
                  <line x1={P.l} x2={P.r} y1={yPx(v)} y2={yPx(v)} stroke="url(#gridFade)" strokeWidth={1.5} />
                  <text x={P.l - 24} y={yPx(v) + 10} textAnchor="end" fill={C.steel_light} fillOpacity={0.8} fontFamily={FONT_MONO} fontSize={28}>
                    {v.toLocaleString('en-US')}
                  </text>
                </g>
              ))}
              {[2026, 2027, 2028, 2029, 2030, 2031].map((yr) => (
                <text key={yr} x={xPx(yr)} y={P.b + 54} textAnchor="middle" fill={C.paper} fillOpacity={0.8} fontFamily={FONT_MONO} fontSize={28}>
                  {yr}
                </text>
              ))}
              <line x1={xPx(TODAY)} x2={xPx(TODAY)} y1={P.t - 20} y2={P.b} stroke={C.paper} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="2 8" />
              <text x={xPx(TODAY) - 14} y={P.t - 2} textAnchor="end" fill={C.paper} fillOpacity={0.75} fontFamily={FONT_MONO} fontSize={28} letterSpacing={3}>
                TODAY
              </text>
              <text x={P.l} y={100} fill={C.paper} fontSize={48} fontWeight={600} letterSpacing={-0.8}>
                Thinking work
              </text>
              <text x={P.l} y={146} fill={C.steel_light} fontFamily={FONT_MONO} fontSize={28}>
                trillion hours a year · simulation
              </text>
            </g>

            {/* floor reflection */}
            <g mask="url(#reflectFade)" opacity={0.7}>
              <g transform={`translate(0 ${2 * P.b}) scale(1 -1)`} filter="url(#soft)">{lines(true)}</g>
            </g>

            {/* axis line: a thin warm-to-cool light bar */}
            <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={C.paper} strokeOpacity={0.55 * axesO} strokeWidth={2} />

            {lines(false)}

            {/* heads */}
            <g opacity={lineO}>
              {headDot(hx, hY, K.warm, K.cream)}
              {mY > P.t - 50 && headDot(hx, mY, K.coolHot, K.white)}
            </g>

            {/* crossing: a flare where the colours meet */}
            {head > CROSS && (
              <g opacity={crossO}>
                <rect x={cx - 1.5} y={cy} width={3} height={P.b - cy} fill="url(#beam)" opacity={0.4 + 0.6 * calloutO} />
                <circle cx={cx} cy={cy} r={90 * flare} fill={K.gold} filter="url(#bloom)" opacity={0.35} />
                <circle cx={cx} cy={cy} r={46 * flare} fill={K.coolHot} filter="url(#bloom)" opacity={0.45} />
                <circle cx={cx} cy={cy} r={16} fill="none" stroke={K.white} strokeWidth={3} />
                <circle cx={cx} cy={cy} r={6} fill={K.white} />
              </g>
            )}
            <g opacity={calloutO}>
              <text x={cx - 40} y={cy - 150} textAnchor="end" fill={C.paper} fontSize={52} fontWeight={600} letterSpacing={-0.8}>
                Late 2028
              </text>
              <text x={cx - 40} y={cy - 104} textAnchor="end" fontSize={32} fontWeight={500}>
                <tspan fill={K.coolHot}>machines</tspan>
                <tspan fill={C.paper} fillOpacity={0.85}> pass </tspan>
                <tspan fill={K.warm}>people</tspan>
              </text>
              <line x1={cx - 28} x2={cx - 12} y1={cy - 90} y2={cy - 26} stroke={C.paper} strokeOpacity={0.6} strokeWidth={1.5} />
            </g>

            {/* direct labels (no legend) */}
            <g opacity={lineO * axesO}>
              <text x={hx + 40} y={hY + 12} fill={K.gold} fontSize={36} fontWeight={600}>
                People
              </text>
              <text x={hx + 40} y={Math.max(P.t + 10, mY + 12)} fill={K.coolHot} fontSize={36} fontWeight={600}>
                Machines
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* fine static grain: kills gradient banding (grain strength still a pending decision) */}
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
        <svg width={W} height={H}>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /></filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CROSSOVER_YEAR = CROSS;
