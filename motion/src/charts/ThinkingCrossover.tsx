// P1-027 · L25 "machines pass people in thinking work in late 2028"
// Track CODE-CHART · Look D · Data: data/wargame_labour_by_year.csv
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import labour from '../data/labour.json';
import {C, FONT_DISPLAY, FONT_MONO, FPS, H, W, T, ease, easeInOut, pushScale} from '../lib/theme';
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
const P = {l: 200, r: W - 300, t: 190, b: 900};
const HEADROOM = 1.12; // y-axis top = head value x this, once the line passes the first frame
const Y_FIRST = 10; // first view: 0-10 trillion hours

// ---- timing (seconds) ---------------------------------------------------
const S = {
  axesIn: [0, 1.0],
  drawA: [0.8, 0.8 + T.motion.line_draw_sec], // 2027 -> first-frame exit
  callout: [4.3, 5.2],
  hold: 6.4,
  drawB: [6.4, 9.4], // zoom out to 2031
};

const sec = (f: number) => f / FPS;
const xPx = (yr: number) => P.l + ((yr - X0) / (X1 - X0)) * (P.r - P.l);

export const ThinkingCrossover: React.FC<CrossoverProps> = ({bg}) => {
  const frame = useCurrentFrame();
  const s = sec(frame);

  // where the machine line leaves the first 0-10 view
  const exitYear = useMemo(() => {
    let x = 2028.5;
    while (machine(x) * HEADROOM < Y_FIRST) x += 0.001;
    return x;
  }, []);

  // reveal head (year) of both lines
  const headA = interpolate(s, S.drawA, [SIM_START, exitYear], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const head = s < S.drawB[0] ? headA
    : interpolate(s, S.drawB, [exitYear, X1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const yMax = Math.max(Y_FIRST, machine(head) * HEADROOM);
  const yPx = (v: number) => P.b - (v / yMax) * (P.b - P.t);

  const axesO = interpolate(s, S.axesIn, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const calloutO = interpolate(s, S.callout, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease})
    * interpolate(s, [S.drawB[0], S.drawB[0] + 0.8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const crossDotO = interpolate(s, [S.callout[0] - 0.3, S.callout[0]], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const path = (f: (x: number) => number) => {
    if (head <= SIM_START) return '';
    const n = 400;
    let d = '';
    for (let i = 0; i <= n; i++) {
      const x = SIM_START + ((head - SIM_START) * i) / n;
      d += `${i ? 'L' : 'M'}${xPx(x).toFixed(1)},${yPx(f(x)).toFixed(1)}`;
    }
    return d;
  };

  const step = niceStep(yMax, 4);
  const ticks: number[] = [];
  for (let v = 0; v <= yMax * 0.98; v += step) ticks.push(v);

  const hx = xPx(head);
  const mY = yPx(machine(head)), hY = yPx(human(head));
  const cx = xPx(CROSS), cy = yPx(human(CROSS));
  const lineO = head > SIM_START ? 1 : 0;

  const camera = pushScale(frame);

  return (
    <AbsoluteFill style={{backgroundColor: C.ink, fontFamily: FONT_DISPLAY}}>
      {bg === 'heat' && <HeatBackground frame={frame} />}
      <AbsoluteFill style={{transform: `scale(${camera})`, transformOrigin: '58% 62%'}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="glow" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <filter id="glowWide" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <clipPath id="plot">
              <rect x={P.l - 10} y={P.t - 40} width={P.r - P.l + 140} height={P.b - P.t + 50} />
            </clipPath>
          </defs>

          {/* grid + y ticks */}
          <g opacity={axesO}>
            {ticks.map((v) => (
              <g key={`${step}-${v}`}>
                <line x1={P.l} x2={P.r} y1={yPx(v)} y2={yPx(v)} stroke={C.grid_line} strokeWidth={1.5} />
                <text x={P.l - 24} y={yPx(v) + 10} textAnchor="end" fill={C.steel} fontFamily={FONT_MONO} fontSize={28}>
                  {v.toLocaleString('en-US')}
                </text>
              </g>
            ))}
            {/* x axis */}
            <line x1={P.l} x2={P.r} y1={P.b} y2={P.b} stroke={C.steel} strokeOpacity={0.6} strokeWidth={2} />
            {[2026, 2027, 2028, 2029, 2030, 2031].map((yr) => (
              <text key={yr} x={xPx(yr)} y={P.b + 52} textAnchor="middle" fill={C.steel_light} fontFamily={FONT_MONO} fontSize={28}>
                {yr}
              </text>
            ))}
            {/* today marker */}
            <line x1={xPx(TODAY)} x2={xPx(TODAY)} y1={P.t - 20} y2={P.b} stroke={C.paper} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="2 8" />
            <text x={xPx(TODAY) - 14} y={P.t - 2} textAnchor="end" fill={C.steel_light} fontFamily={FONT_MONO} fontSize={28} letterSpacing={3}>
              TODAY
            </text>
            {/* title */}
            <text x={P.l} y={100} fill={C.paper} fontSize={44} fontWeight={500} letterSpacing={-0.5}>
              Thinking work
            </text>
            <text x={P.l} y={146} fill={C.steel} fontFamily={FONT_MONO} fontSize={28}>
              trillion hours a year · simulation
            </text>
          </g>

          {/* lines: soft glow under, dashed stroke on top (all values are simulated) */}
          <g clipPath="url(#plot)" opacity={lineO}>
            <path d={path(human)} stroke={C.human_warm} strokeWidth={16} fill="none" filter="url(#glowWide)" opacity={0.55} />
            <path d={path(machine)} stroke={C.machine_cool} strokeWidth={16} fill="none" filter="url(#glowWide)" opacity={0.6} />
            <path d={path(human)} stroke={C.human_gold} strokeWidth={6} fill="none" filter="url(#glow)" opacity={0.7} />
            <path d={path(machine)} stroke={C.machine_cool_glow} strokeWidth={6} fill="none" filter="url(#glow)" opacity={0.7} />
            <path d={path(machine)} stroke={C.machine_cool_glow} strokeWidth={4.5} fill="none" strokeDasharray="22 12" strokeLinecap="round" />
            <path d={path(human)} stroke={C.human_warm} strokeWidth={4.5} fill="none" strokeDasharray="22 12" strokeLinecap="round" />

            {/* heads */}
            <circle cx={hx} cy={hY} r={18} fill={C.human_warm} filter="url(#glow)" opacity={0.9} />
            <circle cx={hx} cy={hY} r={7} fill={C.paper} />
            {mY > P.t - 30 && (
              <>
                <circle cx={hx} cy={mY} r={18} fill={C.machine_cool} filter="url(#glow)" opacity={0.9} />
                <circle cx={hx} cy={mY} r={7} fill={C.paper} />
              </>
            )}
          </g>

          {/* crossing: marked once both lines are past it */}
          {head > CROSS && (
            <g opacity={crossDotO}>
              <line x1={cx} x2={cx} y1={cy} y2={P.b} stroke={C.paper} strokeOpacity={0.5 * calloutO} strokeWidth={1.5} />
              <circle cx={cx} cy={cy} r={34} fill={C.paper} filter="url(#glowWide)" opacity={0.35} />
              <circle cx={cx} cy={cy} r={13} fill="none" stroke={C.paper} strokeWidth={3} />
              <circle cx={cx} cy={cy} r={5} fill={C.paper} />
            </g>
          )}
          <g opacity={calloutO}>
            <text x={cx - 36} y={cy - 150} textAnchor="end" fill={C.paper} fontSize={44} fontWeight={500} letterSpacing={-0.5}>
              Late 2028
            </text>
            <text x={cx - 36} y={cy - 104} textAnchor="end" fill={C.steel_light} fontSize={32}>
              machines pass people
            </text>
            <line x1={cx - 24} x2={cx - 10} y1={cy - 92} y2={cy - 22} stroke={C.paper} strokeOpacity={0.5} strokeWidth={1.5} />
          </g>

          {/* direct labels (no legend) */}
          <g opacity={lineO * axesO}>
            <text x={hx + 34} y={hY + 11} fill={C.human_warm} fontSize={34} fontWeight={600}>
              People
            </text>
            <text x={hx + 34} y={Math.max(P.t + 10, mY + 11)} fill={C.machine_cool_glow} fontSize={34} fontWeight={600}>
              Machines
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CROSSOVER_YEAR = CROSS;
