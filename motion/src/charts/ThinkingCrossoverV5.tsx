// P1-027 v05 · L25 "machines pass people in thinking work in late 2028" · CODE-CHART · THERMAL surface (refs DOG3, DOG6, DOG9, DOG12)
// The machine curve is the hot edge of a heat field: crimson core, cream ring, then a dusty-violet halo into a plum ground.
// On the zoom-out the field rises to fill the frame: the sunrise. Marks on top are crisp and thin; nothing glows.
// Type: Archivo wide and light (Narrator), IBM Plex Mono (Machine). Locked-off camera.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import labour from '../data/labour.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W, T, ease, easeInOut} from '../lib/theme';
import {crossing, linearSeries, logSeries, niceStep} from '../lib/series';
import {THERMAL, blotch, grain, groundV, lut, paintField, rim} from '../lib/thermal';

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

const K = {white: '#F5E6DE', grey: '#A8895C', cream: '#F5E6DE'};
const TABLE = lut(THERMAL);

const S = {axesIn: [0, 1.0], drawA: [0.8, 0.8 + T.motion.line_draw_sec], callout: [4.3, 5.2], drawB: [6.4, 9.4]};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const xPx = (yr: number) => P.l + ((yr - X0) / (X1 - X0)) * (P.r - P.l);

export const ThinkingCrossoverV5: React.FC = () => {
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
  const depth = interpolate(s, [S.drawB[0], S.drawB[1]], [230, 1000], {...clamp, easing: easeInOut});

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

  const step = niceStep(yMax, 4);
  const ticks: number[] = [];
  for (let v = step; v <= yMax * 0.98; v += step) ticks.push(v);
  const hx = xPx(head), mY = yPx(machine(head)), hY = yPx(human(head));
  const cx = xPx(CROSS), cy = yPx(human(CROSS));
  const on = head > SIM_START ? 1 : 0;

  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const x0 = xPx(SIM_START);
    const rise = (depth - 230) / 770; // 0 -> 1 over the zoom: the body grows, the burn widens (the sunrise)
    const ycOf = (x: number) => yPx(machine(X0 + ((Math.min(x, hx) - P.l) / (P.r - P.l)) * (X1 - X0)));
    const inner = 60 + 160 * rise, outer = 26 + 28 * rise;
    paintField(ctx, W, H, (x, y) => {
      const g = groundV(x, y, s);
      if (!on || x < x0) return g;
      const yc = ycOf(x);
      const slope = (ycOf(x + 6) - ycOf(x - 6)) / 12;
      const dc = (y - yc) / Math.sqrt(1 + slope * slope); // perpendicular distance to the curve, + below
      const dr = hx - x; // distance to the head edge, + left
      const db = P.b - y; // the axis is the body's floor: below it only the heat haze pools (DOG11 bottom)
      let v: number;
      if (dc > 0 && dr > 0 && db > 0) v = Math.min(rim(dc, 1, inner, outer), rim(dr, 0.25, 10, 20), rim(db, 0.6, 14, 40));
      else if (dc <= 0 && dr > 0 && db > 0) v = rim(dc, 1, inner, outer);
      else if (dc > 0 && dr > 0) v = rim(db, 0.6, 14, 40);
      else if (dr <= 0 && y > ycOf(hx) && y < P.b) v = rim(dr, 0.25, 10, 20);
      else v = 0;
      if (v > 0.88) v += blotch(x, y, s);
      return Math.max(g, v);
    }, THERMAL, 3, TABLE, 480);
    grain(ctx, W, H, frame * 7919, 9);
  }, [frame, head, yMax, depth, on, hx, s]);

  return (
    <AbsoluteFill style={{background: '#33261F'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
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
          <path d={mPath} stroke={K.cream} strokeWidth={2.5} fill="none" />
          <path d={hPath} stroke={K.white} strokeWidth={2} fill="none" strokeDasharray="12 9" />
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
          <text x={cx - 166} y={cy - 196} textAnchor="end" fill={K.white} fontFamily={F_NARRATOR} fontSize={96} fontWeight={200} style={{fontStretch: '125%'}} letterSpacing={-2}>
            Late 2028
          </text>
          <text x={cx - 166} y={cy - 150} textAnchor="end" fill={K.grey} fontFamily={F_MACHINE} fontSize={28}>
            machines pass people
          </text>
        </g>

        {/* direct labels */}
        <g opacity={on * axesO} fontFamily={F_NARRATOR} fontSize={36} fontWeight={300} style={{fontStretch: '118%'}}>
          <text x={hx + 24} y={hY + 11} fill={K.white}>People</text>
          <text x={hx + 24} y={Math.max(P.t + 10, mY + 11)} fill={K.cream}>Machines</text>
        </g>

        {/* title block */}
        <g opacity={axesO}>
          <text x={P.l} y={118} fill={K.white} fontFamily={F_NARRATOR} fontSize={64} fontWeight={200} style={{fontStretch: '125%'}} letterSpacing={-1}>
            Thinking work
          </text>
          <text x={P.l} y={156} fill={K.grey} fontFamily={F_MACHINE} fontSize={28}>
            trillion hours a year · simulation
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
