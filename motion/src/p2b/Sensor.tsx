// P2-029b · L51 "Sensors that both sides build together can measure a data centre's power and heat, much as nuclear inspectors
// seal and film the sites they monitor." (span 87.95 -> 96.85). One clean drawing, a beat per phrase:
//   "Sensors … both sides build together": a sensor box closes from two halves (one built by each side) onto a server rack's
//   power feed; "power" / "heat": two live gauges (rack power in kW from a clamp on the feed, exhaust air in °C from a probe on
//   the hot side); "seal": a numbered tamper seal snaps across the box's seam; "film": a camera on a wall bracket, its view on
//   the box, REC. Machine readings cool, the inspectors' seal and camera warm. Values illustrative.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, Head, Lab, MIST, STEEL, STEEL_D, WHITE, cue, hash, smooth, snap, u01, useT, D49, ws} from './kit';

const AT = ws(87.95 + D49);
const RK = {x: 360, y: 270, w: 330, h: 640};            // the rack (front)
const BX = {x: 760, y: 300, w: 250, h: 170};            // the sensor box, clamped on the feed
const FEED = 560;                                        // x of the power feed coming down into the rack

const Gauge: React.FC<{cx: number; cy: number; v: number; lo: number; hi: number; unit: string; name: string; o: number; dec?: number}> = ({cx, cy, v, lo, hi, unit, name, o, dec = 1}) => {
  const R = 120, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, k = Math.max(0, Math.min(1, (v - lo) / (hi - lo))), an = a0 + (a1 - a0) * k;
  const pt = (a: number, r: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  return <g opacity={o}>
    <path d={`M ${pt(a0, R)} A ${R} ${R} 0 1 1 ${pt(a1, R)}`} fill="none" stroke={STEEL_D} strokeWidth={2} />
    <path d={`M ${pt(a0, R)} A ${R} ${R} 0 ${an - a0 > Math.PI ? 1 : 0} 1 ${pt(an, R)}`} fill="none" stroke={INKS[1]} strokeWidth={6} />
    {Array.from({length: 11}, (_, i) => { const a = a0 + (a1 - a0) * i / 10; return <line key={i} x1={cx + (R - 14) * Math.cos(a)} y1={cy + (R - 14) * Math.sin(a)} x2={cx + (R - 4) * Math.cos(a)} y2={cy + (R - 4) * Math.sin(a)} stroke={STEEL} strokeWidth={1.2} />; })}
    <line x1={cx} y1={cy} x2={cx + (R - 22) * Math.cos(an)} y2={cy + (R - 22) * Math.sin(an)} stroke={WHITE} strokeWidth={2.4} />
    <circle cx={cx} cy={cy} r={5} fill={WHITE} />
    <text x={cx} y={cy + 52} textAnchor="middle" fill={WHITE} fontFamily={F_MACHINE} fontSize={34}>{v.toFixed(dec)}<tspan fill={MIST} fontSize={22}> {unit}</tspan></text>
    <text x={cx} y={cy + R + 44} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={22}>{name}</text>
  </g>;
};

export const Sensor: React.FC = () => {
  const t = useT(AT);
  const cSens = cue('L51', 'Sensors'), cBoth = cue('L51', 'both'), cTog = cue('L51', 'together'), cMeas = cue('L51', 'measure'),
    cPow = cue('L51', 'power'), cHeat = cue('L51', 'heat'), cNuc = cue('L51', 'nuclear'), cSeal = cue('L51', 'seal'), cFilm = cue('L51', 'film');
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const halves = smooth(u01(t, cBoth - 0.1, cTog + 0.5));                       // the two halves slide together
  const gap = 120 * (1 - halves), boxO = a(cSens - 0.3, 0.5);
  const clamp = a(cMeas - 0.2), probe = a(cHeat - 0.3);
  const tick = Math.floor(t * 6);
  const kw = 41.2 + 1.6 * Math.sin(t * 0.9) + (hash(tick, 3) - 0.5) * 0.6, deg = 37.6 + 0.8 * Math.sin(t * 0.6 + 1) + (hash(tick, 5) - 0.5) * 0.3;
  const seal = snap(u01(t, cSeal, cSeal + 0.3)), cam = smooth(u01(t, cFilm - 0.2, cFilm + 0.4)), rec = cam > 0.9 && Math.floor(t * 2) % 2 === 0;
  const CAM = {x: 1240, y: 150};
  const sx = BX.x + BX.w / 2;
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {/* the rack: steel frame, servers alive inside (machine work, cool) */}
      <rect x={RK.x} y={RK.y} width={RK.w} height={RK.h} fill="#0b0d10" stroke={STEEL} strokeWidth={2} />
      {Array.from({length: 16}, (_, r) => <g key={r}>
        <rect x={RK.x + 20} y={RK.y + 60 + r * 36} width={RK.w - 40} height={28} fill="#14181d" stroke={STEEL_D} strokeWidth={1} />
        {Array.from({length: 6}, (_, k) => <rect key={k} x={RK.x + 36 + k * 12} y={RK.y + 71 + r * 36} width={6} height={6} fill={INKS[1 + ((r + k) % 6)]} opacity={hash(r * 6 + k, Math.floor(t / 0.5)) < 0.45 ? 0.95 : 0.25} />)}
        {Array.from({length: 9}, (_, k) => <line key={k} x1={RK.x + 140 + k * 14} y1={RK.y + 66 + r * 36} x2={RK.x + 140 + k * 14} y2={RK.y + 82 + r * 36} stroke={STEEL_D} strokeWidth={1} />)}
      </g>)}
      {/* the power feed from above into the rack */}
      <path d={`M 0 200 L ${FEED} 200 L ${FEED} ${RK.y}`} fill="none" stroke={STEEL} strokeWidth={8} />
      <path d={`M 0 200 L ${FEED} 200 L ${FEED} ${RK.y}`} fill="none" stroke="#000" strokeWidth={3} />
      {/* hot exhaust (rear) shimmer beside the rack, and the heat probe */}
      {probe > 0 && Array.from({length: 5}, (_, k) => { const y = RK.y + 140 + k * 120, ph = (t * 40 + k * 23) % 60; return <path key={k} d={`M ${RK.x + RK.w + 4} ${y} q 16 -10 32 0 t 32 0`} transform={`translate(${ph * 0.3} 0)`} fill="none" stroke={EMB.ember} strokeWidth={1.2} opacity={0.35 * probe} />; })}
      {probe > 0 && <path d={`M ${BX.x + 40} ${BX.y + BX.h} L ${BX.x + 40} ${RK.y + 420} L ${RK.x + RK.w + 30} ${RK.y + 420}`} fill="none" stroke={WHITE} strokeWidth={1.4} strokeDasharray={`${700 * probe} 700`} />}
      {probe > 0.9 && <circle cx={RK.x + RK.w + 30} cy={RK.y + 420} r={5} fill={WHITE} />}
      {/* the clamp round the feed and its lead to the box */}
      {clamp > 0 && <g opacity={clamp}><rect x={FEED - 16} y={215} width={32} height={40} rx={6} fill="none" stroke={WHITE} strokeWidth={2} /><path d={`M ${FEED + 16} 235 L 725 235 L 725 ${BX.y + 40} L ${BX.x - gap} ${BX.y + 40}`} fill="none" stroke={WHITE} strokeWidth={1.4} /></g>}
      {/* the sensor box: two halves (one built by each side) close together */}
      <g opacity={boxO}>
        <rect x={BX.x - gap} y={BX.y} width={BX.w / 2} height={BX.h} fill="#101318" stroke={WHITE} strokeWidth={2} />
        <rect x={BX.x + BX.w / 2 + gap} y={BX.y} width={BX.w / 2} height={BX.h} fill="#101318" stroke={WHITE} strokeWidth={2} />
        <circle cx={BX.x + BX.w / 2 + gap + BX.w / 2 - 26} cy={BX.y + 24} r={6} fill={INKS[1]} opacity={halves > 0.98 ? 0.4 + 0.6 * (Math.floor(t * 3) % 2) : 0.15} />
        <text x={BX.x + 18 - gap} y={halves > 0.98 ? BX.y + BX.h - 18 : BX.y + 36} fill={MIST} fontFamily={F_MACHINE} fontSize={16}>{halves > 0.98 ? 'SENSOR 07' : 'side A'}</text>
        {halves < 0.98 && <text x={BX.x + BX.w / 2 + gap + 18} y={BX.y + 36} fill={MIST} fontFamily={F_MACHINE} fontSize={18}>side B</text>}
        {/* the tamper seal across the seam (inspectors: warm) */}
        {seal > 0 && <g transform={`translate(${sx} ${BX.y + BX.h / 2}) scale(${1.25 - 0.25 * seal})`} opacity={seal}>
          <rect x={-20} y={-70} width={40} height={140} fill={EMB.ember} stroke={EMB.hot} strokeWidth={2} />
          <text x={0} y={6} textAnchor="middle" fill="#000" fontFamily={F_MACHINE} fontSize={15} transform="rotate(-90)">SEAL 0417</text>
        </g>}
      </g>
      {/* the data line to the gauges */}
      <path d={`M ${BX.x + BX.w - 40} ${BX.y + BX.h} L ${BX.x + BX.w - 40} 640 L 1260 640`} fill="none" stroke={STEEL} strokeWidth={1.2} opacity={a(cPow - 0.4)} />
      <Gauge cx={1400} cy={640} v={kw} lo={0} hi={60} unit="kW" name="POWER · this rack" o={a(cPow - 0.15, 0.3)} />
      <Gauge cx={1700} cy={640} v={deg} lo={15} hi={55} unit="°C" name="HEAT · exhaust air" o={a(cHeat - 0.15, 0.3)} />
      {/* the camera on a wall bracket, its view on the box (inspectors: warm) */}
      {cam > 0 && <g opacity={cam}>
        <path d={`M ${CAM.x - 30} ${CAM.y + 18} L ${sx + 30} ${BX.y - 10} M ${CAM.x - 30} ${CAM.y + 18} L ${sx - 120} ${BX.y + BX.h + 40}`} stroke={EMB.hot} strokeWidth={1} opacity={0.55} strokeDasharray="4 6" />
        <line x1={CAM.x + 40} y1={CAM.y - 60} x2={CAM.x + 40} y2={CAM.y} stroke={STEEL} strokeWidth={4} />
        <g transform={`rotate(-28 ${CAM.x} ${CAM.y + 10})`}><rect x={CAM.x - 40} y={CAM.y - 8} width={90} height={40} rx={4} fill="#14110f" stroke={EMB.hot} strokeWidth={2} /><rect x={CAM.x - 56} y={CAM.y} width={16} height={24} fill="#14110f" stroke={EMB.hot} strokeWidth={2} /></g>
        <circle cx={CAM.x + 74} cy={CAM.y - 30} r={7} fill={EMB.red} opacity={rec ? 1 : 0.25} />
        <text x={CAM.x + 88} y={CAM.y - 23} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={18}>REC</text>
      </g>}
    </svg>
    <Head t="Sensors both sides build" sub="power and heat, sealed and filmed" o={a(cSens - 0.3)} />
    <Lab x={RK.x} y={RK.y + RK.h + 14} t="a server rack" size={26} c={MIST} />
    <Lab x={sx + 45} y={BX.y - 40} t={halves > 0.98 ? 'built together · open design' : 'one half from each side'} size={22} mono c={WHITE} center o={a(cBoth - 0.1)} />
    <Lab x={BX.x + BX.w + 18} y={BX.y + 70} t="seal: tamper-evident, numbered" size={20} mono c={EMB.hot} o={seal} />
    <Lab x={CAM.x + 88} y={CAM.y + 6} t="camera: inspectors' record" size={20} mono c={EMB.hot} o={cam} />
    <Lab x={1240} y={330} t="as IAEA inspectors do at nuclear sites" size={26} c={EMB.hot} o={a(cNuc - 0.1)} />
    <Caption tr top={40} t="Illustrative. Jointly designed off-chip sensors at declared data centres (US–China verification paper, SAIF et al., Nov 2026); seals and cameras as IAEA safeguards inspectors use." o={a(AT, 0.3)} since={t - AT} />
  </AbsoluteFill>;
};
