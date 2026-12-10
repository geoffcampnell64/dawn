// B1-B3 (L19): one continuous premise ruler. The film's premise lands on its words (researcher on "2027", the
// superintelligence band rises on "super-"); on "AI Futures" the forecasters' mark is drawn under the axis (built from
// "all put" to "2027"); on "slip" the premise marks slide two years right, leaving dashed ghosts ("illustrative").
// Machine marks are living ink webs. Linear 2026-2042 axis, "today" marker. Slow push throughout.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, clamp, cue, drawLive, lin, makeLive, smooth, snap, useCanvas, useT} from './kit';
import {interpolate} from 'remotion';

const L = 190, R = W - 190, Y0 = 640, X0 = 2026, X1 = 2036;
const xp = (x: number) => L + ((x - X0) / (X1 - X0)) * (R - L);
const TODAY = 2026 + 11.5 / 12;
const RES = {x: xp(2027), w: xp(2028) - xp(2027) - 6, h: 110};       // the automated researcher, 2027
const SI = {x: xp(2028), w: xp(2030) - xp(2028), h: 210};             // superintelligence, 2028 or 2029

export const Ruler: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const c27 = cue('L19', '2027'), cSup = cue('L19', 'super'), cAF = cue('L19', 'AI', 2), cAll = cue('L19', 'all'), c27b = cue('L19', '2027', 2, true);
  const cSlip = cue('L19', 'slip'), cLater = cue('L19', 'later', 1, true);
  const a = snap((T - c27) / 0.3), b = snap((T - cSup) / 0.45);
  const af = smooth(lin(T, cAll, c27b));                        // forecasters' bracket draws from "all put" to "2027"
  const slide = smooth(lin(T, cSlip, cLater)), dx = (xp(2028) - xp(2026)) * slide;
  const web = useMemo(() => makeLive([{x: RES.x, y: Y0 - RES.h, w: RES.w, h: RES.h}, {x: SI.x, y: Y0 - SI.h, w: SI.w, h: SI.h}], 2.2, 19), []);
  const canvas = useCanvas((ctx) => {
    const push = 1 + 0.05 * (T - t0) / 22.6; ctx.translate(W / 2, Y0); ctx.scale(push, push); ctx.translate(-W / 2, -Y0);
    ctx.translate(dx, 0);
    drawLive(ctx, web, T, (x, y) => (x >= RES.x && x <= RES.x + RES.w && y >= Y0 - RES.h * a) || (x >= SI.x && x <= SI.x + SI.w && y >= Y0 - SI.h * b), 1, true);
  }, [T]);
  const push = 1 + 0.05 * (T - t0) / 22.6;
  const ghost = slide > 0.02;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${W / 2}px ${Y0}px`}}>
      <Svg>
        <line x1={L} x2={R} y1={Y0} y2={Y0} stroke={K.white} strokeWidth={1.5} />
        {[2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={Y0} y2={Y0 + 12} stroke={K.mist} /><Tag x={xp(x)} y={Y0 + 44} t={String(x)} size={20} c={K.mist} mono anchor="middle" /></g>)}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={Y0 - 60} y2={Y0 + 12} stroke={K.white} strokeWidth={1} opacity={0.5} />
        <Tag x={xp(TODAY) - 10} y={Y0 - 30} t="today · Dec 2026" size={20} c={K.mist} mono anchor="end" />
        {ghost && <g opacity={0.55 * slide}>
          <rect x={RES.x} y={Y0 - RES.h} width={RES.w} height={RES.h} fill="none" stroke={K.white} strokeDasharray="6 6" />
          <rect x={SI.x} y={Y0 - SI.h} width={SI.w} height={SI.h} fill="none" stroke={K.white} strokeDasharray="6 6" />
        </g>}
        {/* the forecasters' mark, under the axis */}
        {af > 0 && <g opacity={interpolate(T, [cSlip, cLater], [1, 0.55], clamp)}>
          <line x1={xp(2027)} x2={xp(2027) + (xp(2028) - xp(2027)) * af} y1={Y0 + 92} y2={Y0 + 92} stroke={K.white} strokeWidth={3} />
          <line x1={xp(2027)} x2={xp(2027)} y1={Y0 + 80} y2={Y0 + 104} stroke={K.white} strokeWidth={1.5} />
          {af > 0.98 && <line x1={xp(2028)} x2={xp(2028)} y1={Y0 + 80} y2={Y0 + 104} stroke={K.white} strokeWidth={1.5} />}
          <Tag x={xp(2027)} y={Y0 + 142} t="AI Futures Project forecasters: first superhuman AI researcher · 2027" size={26} />
        </g>}
      </Svg>
      <AbsoluteFill>{canvas}</AbsoluteFill>
      <Svg>
        <g transform={`translate(${dx},0)`}>
          {a > 0 && <rect x={RES.x} y={Y0 - RES.h * a} width={RES.w} height={RES.h * a} fill="none" stroke={K.white} strokeWidth={1.2} />}
          {b > 0 && <rect x={SI.x} y={Y0 - SI.h * b} width={SI.w} height={SI.h * b} fill="none" stroke={K.white} strokeWidth={1.2} />}
          {a > 0.9 && <><line x1={RES.x + 1} x2={RES.x + 1} y1={Y0 - RES.h} y2={Y0 - SI.h - 56} stroke={K.white} strokeWidth={1} opacity={0.6} /><Tag x={RES.x - 8} y={Y0 - SI.h - 66} t="an automated AI researcher · 2027" size={30} /></>}
          {b > 0.9 && <Tag x={SI.x + SI.w + 20} y={Y0 - SI.h + 30} t="superintelligence · 2028 or 2029" size={30} />}
        </g>
        {a > 0.9 && <Tag x={RES.x - 8 + dx} y={Y0 - SI.h - 112} t="this film's premise" size={20} c={K.mist} mono />}
        {slide > 0.3 && <g opacity={snap((slide - 0.3) / 0.3)}><Tag x={xp(2030) + dx + 20} y={Y0 - SI.h + 66} t="if the dates slip: illustrative, two years later" size={20} c={K.mist} mono /></g>}
      </Svg>
    </AbsoluteFill>
    <Title t="The premise" sub="linear axis · machine work in ink" />
    <Caption t={T >= cAF ? 'AI Futures Project forecasts, Nov 2026' : ''} />
  </AbsoluteFill>;
};
