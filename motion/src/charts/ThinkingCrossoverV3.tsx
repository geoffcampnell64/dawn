// P1-027 v03 · L25 "machines pass people in thinking work in late 2028" · CODE-CHART · Look D (refs DOG6, DOG9, DOG3)
// Direction: the machine curve is a burning horizon. One crisp line; beneath it a heat curtain (cream -> orange -> red -> maroon)
// that, on the zoom-out, rises to fill the frame like a sunrise. People are a single white thread. Nothing else glows.
// Locked-off camera, editorial type (Archivo + IBM Plex Mono).
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import labour from '../data/labour.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W, T, ease, easeInOut} from '../lib/theme';
import {crossing, linearSeries, logSeries, niceStep} from '../lib/series';

const rows = labour.filter((r) => r.year >= 2027 && r.year <= 2032);
const human = linearSeries(rows.map((r) => ({x: r.year, y: r.human_thinking_Thr})));
const machine = logSeries(rows.map((r) => ({x: r.year, y: r.machine_thinking_Thr})));
const CROSS = crossing(machine, human, 2028, 2029.5);
const SIM_START = 2027;
const TODAY = 2026 + 11 / 12;
const X0 = 2026, X1 = 2031;

const P = {l: 170, r: W - 250, t: 210, b: 890};
const HEADROOM = 1.12;
const Y_FIRST = 10;

// DOG6 palette
const K = {
  bg0: '#150B08', bg1: '#040303',
  cream: '#FFE9C9', amber: '#FFB25C', orange: '#F06A2A', red: '#C4402F', maroon: '#5A1414', mist: '#D8BFA2',
  white: '#F4F1EA', grey: '#8C8680',
};
const CURTAIN = [K.amber, K.orange, K.orange, K.red, K.red, K.red, K.maroon, K.maroon, K.maroon, K.maroon];

const S = {axesIn: [0, 1.0], drawA: [0.8, 0.8 + T.motion.line_draw_sec], callout: [4.3, 5.2], drawB: [6.4, 9.4]};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const xPx = (yr: number) => P.l + ((yr - X0) / (X1 - X0)) * (P.r - P.l);

export const ThinkingCrossoverV3: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;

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
  const calloutO = interpolate(s, S.callout, [0, 1], {...clamp, easing: ease}) * interpolate(s, [S.drawB[0], S.drawB[0] + 0.8], [1, 0], clamp);
  const crossO = interpolate(s, [S.callout[0] - 0.3, S.callout[0]], [0, 1], clamp);
  // the curtain deepens as the curve climbs
  const depth = interpolate(s, [S.drawB[0], S.drawB[1]], [240, 820], {...clamp, easing: easeInOut});

  const line = (f: (x: number) => number, dy = 0) => {
    if (head <= SIM_START) return '';
    let d = '';
    for (let i = 0; i <= 360; i++) {
      const x = SIM_START + ((head - SIM_START) * i) / 360;
      d += `${i ? 'L' : 'M'}${xPx(x).toFixed(1)},${(yPx(f(x)) + dy).toFixed(1)}`;
    }
    return d;
  };
  const mPath = line(machine), hPath = line(human);
  const steps = 30;

  const step = niceStep(yMax, 4);
  const ticks: number[] = [];
  for (let v = step; v <= yMax * 0.98; v += step) ticks.push(v);
  const hx = xPx(head), mY = yPx(machine(head)), hY = yPx(human(head));
  const cx = xPx(CROSS), cy = yPx(human(CROSS));
  const on = head > SIM_START ? 1 : 0;

  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 100% at 70% 30%, ${K.bg0}, ${K.bg1})`}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="heat" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><feGaussianBlur stdDeviation="12" /></filter>
          <filter id="mist" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><feGaussianBlur stdDeviation="40" /></filter>
          <clipPath id="above"><rect x={P.l} y={0} width={W} height={P.b} /></clipPath>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>

        {/* floor mist (DOG6) */}
        <rect x={0} y={P.b - 30} width={W} height={160} fill={K.mist} opacity={0.10 * axesO} filter="url(#mist)" />

        {/* heat curtain hanging from the machine line */}
        <g clipPath="url(#above)" filter="url(#heat)" opacity={on}>
          {Array.from({length: steps}, (_, k) => steps - 1 - k).map((k) => {
            const t = k / (steps - 1);
            const col = CURTAIN[Math.min(CURTAIN.length - 1, Math.floor(t * CURTAIN.length))];
            return <path key={k} d={line(machine, 10 + t * depth)} stroke={col} strokeWidth={depth / steps * 1.6} fill="none" opacity={0.85 * (1 - t) ** 1.1} />;
          })}
        </g>

        {/* axes: hairlines only */}
        <g opacity={axesO} fontFamily={F_MACHINE} fontSize={28}>
          <line x1={P.l} x2={P.r + 60} y1={P.b} y2={P.b} stroke={K.white} strokeOpacity={0.5} strokeWidth={1.5} />
          {ticks.map((v) => (
            <g key={`${step}-${v}`}>
              <line x1={P.l} x2={P.l + 14} y1={yPx(v)} y2={yPx(v)} stroke={K.white} strokeOpacity={0.5} strokeWidth={1.5} />
              <text x={P.l + 26} y={yPx(v) + 9} fill={K.grey}>{v.toLocaleString('en-US')}</text>
            </g>
          ))}
          {[2026, 2027, 2028, 2029, 2030, 2031].map((yr) => (
            <text key={yr} x={xPx(yr)} y={P.b + 50} textAnchor="middle" fill={K.grey}>{yr}</text>
          ))}
          <line x1={xPx(TODAY)} x2={xPx(TODAY)} y1={P.t} y2={P.b} stroke={K.white} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="1 7" />
          <text x={xPx(TODAY) + 12} y={P.t + 8} fill={K.grey}>today</text>
        </g>

        {/* the two lines, crisp */}
        <g opacity={on}>
          <path d={mPath} stroke={K.cream} strokeWidth={3} fill="none" />
          <path d={hPath} stroke={K.white} strokeWidth={2.5} fill="none" strokeDasharray="14 9" />
          <circle cx={hx} cy={hY} r={6} fill={K.white} />
          {mY > P.t - 40 && <circle cx={hx} cy={mY} r={6} fill={K.cream} />}
        </g>

        {/* crossing */}
        {head > CROSS && (
          <g opacity={crossO}>
            <line x1={cx} x2={cx} y1={cy + 14} y2={P.b} stroke={K.white} strokeOpacity={0.6 * calloutO + 0.2} strokeWidth={1} />
            <circle cx={cx} cy={cy} r={13} fill="none" stroke={K.white} strokeWidth={2} />
          </g>
        )}
        <g opacity={calloutO}>
          <line x1={cx - 14} x2={cx - 150} y1={cy - 14} y2={cy - 150} stroke={K.white} strokeOpacity={0.6} strokeWidth={1} />
          <text x={cx - 166} y={cy - 196} textAnchor="end" fill={K.white} fontFamily={F_NARRATOR} fontSize={64} fontWeight={300} style={{fontStretch: '118%'}} letterSpacing={-1}>
            Late 2028
          </text>
          <text x={cx - 166} y={cy - 150} textAnchor="end" fill={K.grey} fontFamily={F_MACHINE} fontSize={28}>
            machines pass people
          </text>
        </g>

        {/* direct labels */}
        <g opacity={on * axesO} fontFamily={F_NARRATOR} fontSize={34} fontWeight={500}>
          <text x={hx + 24} y={hY + 11} fill={K.white}>People</text>
          <text x={hx + 24} y={Math.max(P.t + 10, mY + 11)} fill={K.cream}>Machines</text>
        </g>

        {/* title block */}
        <g opacity={axesO}>
          <text x={P.l} y={112} fill={K.white} fontFamily={F_NARRATOR} fontSize={52} fontWeight={300} style={{fontStretch: '118%'}} letterSpacing={-1}>
            Thinking work
          </text>
          <text x={P.l} y={156} fill={K.grey} fontFamily={F_MACHINE} fontSize={28}>
            trillion hours a year · simulation
          </text>
        </g>
        <rect width={W} height={H} filter="url(#grain)" opacity={0.06} style={{mixBlendMode: 'screen'}} />
      </svg>
    </AbsoluteFill>
  );
};
