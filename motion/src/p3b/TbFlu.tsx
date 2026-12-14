// L75 close (v03 46.7 -> 58.75): "Tuberculosis follows in the early 2030s, with a cure that takes one or two months instead of four
// to six, followed by a universal flu vaccine and the first new classes of antibiotics in decades." (Review 6, P3B v03 notes)
//   TB:    the bacterium itself (CDC SEM, full frame, named), then a calendar of daily pills to scale: one pill per day, a month per
//          block. Today 4-6 months (the 4-month rifapentine regimen to the standard 6), the forecast 1-2 months (simulation, cool).
//          Range months are lighter, never hatched (G1).
//   flu:   an influenza virion drawn in code and spinning (HA spikes with heads that keep changing, stalks that barely do; NA spikes).
//   antibiotics: the year each class was discovered, on one linear timeline; the forecast new classes dashed after today.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {EMBER, ForecastTag, Head, Lab, MIST, PAPER, Source, Still25, fade, hash, smooth, snap, u01, useCanvas, useS} from './kit';

const COOL = '#9FE8FF';
// ------------------------------- TB: the pill calendar -------------------------------
const CELL = 22, GAP = 4, BW = 6 * (CELL + GAP) - GAP, BG = 26, BX = 660;
const Row: React.FC<{y: number; solid: number; range: number; c: string; fill: number}> = ({y, solid, range, c, fill}) => <g>
  {Array.from({length: 6}, (_, m) => <g key={m}>
    {Array.from({length: 30}, (_, d) => { const day = m * 30 + d, x = BX + m * (BW + BG) + (d % 6) * (CELL + GAP), yy = y + Math.floor(d / 6) * (CELL + GAP);
      const on = day < fill * 180, kind = day < solid ? 2 : day < range ? 1 : 0;
      return <rect key={d} x={x} y={yy} width={CELL} height={CELL} rx={CELL / 2} fill={on && kind ? c : '#1d1d1d'} opacity={on && kind === 1 ? 0.42 : 1} />; })}
  </g>)}
</g>;
export const Tb: React.FC = () => {
  const s = useS();
  const cal = smooth(u01(s, 49.3, 49.8));
  const fc = u01(s, 49.72, 50.9), td = u01(s, 51.44, 52.5);
  return <AbsoluteFill style={{background: '#000'}}>
    <Still25 img="p3b/tb_sem.jpg" push={0.08} drift={[-0.014, 0.006]} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 24%)'}} />
    <AbsoluteFill style={{background: '#000', opacity: 0.8 * cal}} />
    <Head t="Tuberculosis" sub="the bacterium that causes it · electron micrograph" o={fade(s, 46.9, 47.3) * (1 - cal)} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: cal}}>
      {Array.from({length: 6}, (_, m) => <text key={m} x={BX + m * (BW + BG) + BW / 2} y={250} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={22}>month {m + 1}</text>)}
      <Row y={290} solid={120} range={180} c={EMBER} fill={td} />
      <Row y={600} solid={30} range={60} c={COOL} fill={fc} />
    </svg>
    <div style={{position: 'absolute', left: 110, top: 64, opacity: cal, fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 56, color: PAPER}}>A cure for tuberculosis
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>one dot = one day of pills</div></div>
    <Lab x={110} y={300} t="today" size={44} c={EMBER} o={cal} />
    <Lab x={112} y={362} t={td > 0.6 ? '4 to 6 months' : ''} size={34} o={cal} />
    <Lab x={112} y={410} t="the shortest regimen is 4 months" size={19} mono c={MIST} o={cal * fade(s, 52.0, 52.4)} />
    <Lab x={110} y={610} t="early 2030s" size={44} c={COOL} o={cal} />
    <Lab x={112} y={672} t={fc > 0.6 ? '1 to 2 months' : ''} size={34} o={cal} />
    <Lab x={112} y={720} t="forecast · this film's scenario" size={19} mono c={MIST} o={cal} />
    <ForecastTag at={49.7} />
    <Source t={cal < 0.5 ? 'Mycobacterium tuberculosis, scanning electron micrograph' : 'Today: WHO consolidated TB guidelines (6-month standard; 4-month rifapentine–moxifloxacin, Dorman et al., NEJM 2021) · forecast: this film\'s scenario'} since={cal < 0.5 ? undefined : s - 49.55} plate={cal < 0.5} />
  </AbsoluteFill>;
};

// ------------------------------- flu: a spinning influenza virion -------------------------------
const NS = 150;
const SPIKES = Array.from({length: NS}, (_, i) => { const y = 1 - (2 * (i + 0.5)) / NS, r = Math.sqrt(1 - y * y), th = i * 2.399963; return {x: r * Math.cos(th), y, z: r * Math.sin(th), na: hash(i, 3) < 0.18}; });
export const Flu: React.FC = () => {
  const s = useS(), on = fade(s, 52.96, 53.3), uni = smooth(u01(s, 53.6, 54.2));
  const CX = 1250, CY = 540, R = 250, rot = s * 0.55, tilt = 0.35;
  const canvas = useCanvas((ctx) => {
    ctx.globalAlpha = on;
    const pts = SPIKES.map((p) => { const x1 = p.x * Math.cos(rot) + p.z * Math.sin(rot), z1 = -p.x * Math.sin(rot) + p.z * Math.cos(rot);
      const y2 = p.y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = p.y * Math.sin(tilt) + z1 * Math.cos(tilt); return {x: x1, y: y2, z: z2, na: p.na}; });
    const spike = (p: {x: number; y: number; z: number; na: boolean}) => {
      const d = 0.55 + 0.45 * (p.z + 1) / 2, x0 = CX + p.x * R, y0 = CY + p.y * R, x1 = CX + p.x * (R + 46), y1 = CY + p.y * (R + 46), xm = CX + p.x * (R + 26), ym = CY + p.y * (R + 26);
      ctx.lineCap = 'round';
      if (p.na) { ctx.strokeStyle = `rgba(200,190,175,${d})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = `rgba(214,200,180,${d})`; ctx.fillRect(x1 - 6, y1 - 6, 12, 12); return; }
      ctx.strokeStyle = uni > 0 ? `rgba(${159 * uni + 190 * (1 - uni)},${232 * uni + 180 * (1 - uni)},${255 * uni + 165 * (1 - uni)},${d})` : `rgba(190,180,165,${d})`;
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xm, ym); ctx.stroke();                         // the stalk
      ctx.fillStyle = `rgba(228,108,38,${d})`; ctx.beginPath(); ctx.arc(x1, y1, 9, 0, 6.2832); ctx.fill();               // the head
      ctx.strokeStyle = `rgba(228,108,38,${d})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xm, ym); ctx.lineTo(x1, y1); ctx.stroke();
    };
    pts.filter((p) => p.z < 0).forEach(spike);
    const g = ctx.createRadialGradient(CX - R * 0.35, CY - R * 0.35, R * 0.1, CX, CY, R);
    g.addColorStop(0, '#6d6a66'); g.addColorStop(0.7, '#3d3a37'); g.addColorStop(1, '#22201e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#8a837a'; ctx.lineWidth = 3; ctx.stroke();
    pts.filter((p) => p.z >= 0).forEach(spike);
    ctx.globalAlpha = 1;
  }, [s]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="A universal flu vaccine" sub="influenza virus, drawn to its real structure" o={on} />
    <Lab x={110} y={430} t="the heads keep changing" size={30} c={EMBER} o={on} />
    <Lab x={112} y={476} t="so today's vaccine is remade every year" size={20} mono c={MIST} o={on} />
    <Lab x={110} y={570} t="the stalks barely change" size={30} c={COOL} o={fade(s, 53.6, 54.0)} />
    <Lab x={112} y={616} t="a universal vaccine aims there: every strain" size={20} mono c={MIST} o={fade(s, 53.7, 54.1)} />
    {/* review_dataviz #52: an illustration, not a simulated claim: no tag */}
    <Source t="Influenza A virion: haemagglutinin (head, stalk) and neuraminidase spikes · illustration" />
  </AbsoluteFill>;
};

// ------------------------------- antibiotics: classes by year of discovery -------------------------------
const CLASSES: [number, string][] = [[1928, 'penicillins'], [1932, 'sulfonamides'], [1943, 'aminoglycosides'], [1947, 'chloramphenicol'], [1948, 'tetracyclines'],
  [1952, 'macrolides'], [1953, 'glycopeptides'], [1957, 'rifamycins'], [1962, 'quinolones'], [1987, 'lipopeptides'], [1987, 'oxazolidinones'], [2004, 'diarylquinolines (TB)']];
export const Antibiotics: React.FC = () => {
  const s = useS(), on = fade(s, 55.08, 55.4), X0 = 1920 / 2 - 800, X1 = 1920 / 2 + 800, xp = (y: number) => X0 + ((y - 1925) / (2042 - 1925)) * (X1 - X0), Y = 560;
  const today = 2026 + 11 / 12, fut = smooth(u01(s, 56.2, 57.2));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: on}}>
      <line x1={xp(1925)} x2={xp(today)} y1={Y} y2={Y} stroke={PAPER} strokeOpacity={0.5} strokeWidth={1.5} />
      <line x1={xp(today)} x2={xp(2042)} y1={Y} y2={Y} stroke={COOL} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="8 8" />
      {[1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2030, 2040].map((y) => <g key={y}><line x1={xp(y)} x2={xp(y)} y1={Y - 8} y2={Y + 8} stroke={MIST} />
        <text x={xp(y)} y={Y + 44} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{y}</text></g>)}
      <line x1={xp(today)} x2={xp(today)} y1={Y - 190} y2={Y + 70} stroke={PAPER} strokeWidth={1} strokeDasharray="3 6" />
      <text x={xp(today) - 10} y={Y - 200} textAnchor="end" fill={PAPER} fontFamily={F_MACHINE} fontSize={19}>Dec 2026 · today</text>
      {CLASSES.map(([y, n], i) => { const o = fade(s, 55.2 + i * 0.07, 55.4 + i * 0.07), up = i % 2 === 0, lev = Math.floor(i / 2) % 3, ly = up ? Y - 50 - lev * 62 : Y + 96 + lev * 62;
        // sparkle (#53): each class is a petri dish, the test that proves an antibiotic: ember agar, a glass rim, the white antibiotic
        // disc in the middle and the dark clear zone around it where the bacteria died
        return <g key={i} opacity={o}><circle cx={xp(y)} cy={Y} r={12} fill={EMBER} stroke="#F2E6D4" strokeOpacity={0.75} strokeWidth={1.4} />
          <circle cx={xp(y)} cy={Y} r={7.5} fill="#2A140A" /><circle cx={xp(y)} cy={Y} r={3} fill="#F7F1E6" />
          <path d={`M${xp(y) - 8},${Y - 7} A11,11 0 0,1 ${xp(y) + 3},${Y - 11}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.2} />
          <line x1={xp(y)} x2={xp(y)} y1={up ? Y - 12 : Y + 12} y2={up ? ly + 26 : ly - 22} stroke={MIST} strokeWidth={1} />
          <text x={xp(y)} y={ly} textAnchor="middle" fill={PAPER} fontFamily={F_MACHINE} fontSize={17}>{n}</text>
          <text x={xp(y)} y={ly + 20} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={15}>{y}</text></g>; })}
      <g opacity={fade(s, 55.9, 56.3)}><path d={`M${xp(1962)},${Y - 250} H${xp(today)}`} stroke={EMBER} strokeWidth={2} />
        <text x={(xp(1962) + xp(today)) / 2 + 60} y={Y - 266} textAnchor="middle" fill={PAPER} fontFamily={F_MACHINE} fontSize={21}>against the worst Gram-negative germs: no new class since 1962</text></g>
      {fut > 0 && [2031.5, 2034, 2037.5].map((y, i) => <g key={y} opacity={smooth(u01(fut, i * 0.25, i * 0.25 + 0.4))}><circle cx={xp(y)} cy={Y} r={12} fill={COOL} fillOpacity={0.15} stroke={COOL} strokeWidth={2.5} /><circle cx={xp(y)} cy={Y} r={3} fill="#F7F1E6" opacity={0.85} /></g>)}
      <text x={xp(2034.5)} y={Y - 40} textAnchor="middle" fill={COOL} fontFamily={F_MACHINE} fontSize={21} opacity={fut}>first new classes in decades</text>
    </svg>
    <Head t="New classes of antibiotics" sub="by year of discovery · linear time" o={on} />
    <ForecastTag at={56.2} />
    <Source t="Discovery years: Hutchings, Truman & Wilkinson, Curr Opin Microbiol 2019 · after today: this film's scenario (dashed)" />
  </AbsoluteFill>;
};
void snap;
