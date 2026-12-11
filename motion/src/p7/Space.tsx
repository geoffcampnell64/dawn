// P7 code shots, part 2 (L143-L145): the solar lens's distance (linear, zooming out in steps), the ring that resolves into a planet
// (our Earth as the stand-in), the interstellar probe leaving, the gap closing, and the CO2 chart held where Part Six left it.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {INKS} from '../abstract/Neural';
import {easeInOut} from '../lib/theme';
import climate from './data/climate.json';
import {Caption, EMB, F_MACHINE, F_NARRATOR, H, HEAT, Head, Lab, MIST, STEEL, TODAY, W, WHITE, cue, fade, hash, lerp, smooth, snap, u01, useCanvas, useT} from './kit';

// ======================= P7-018 · "About five hundred and fifty times farther from the Sun than Earth is, that bending brings a distant
// star system into focus." One linear axis from the Sun that zooms out in steps (never a log scale): Earth at 1 AU, Neptune at 30,
// Voyager 1 (about 170 AU in Dec 2026), then the focal line, which begins about 550 AU out and runs on outward.
const BL = 190, BR = 1730, BY = 560;
export const Distance: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({about: cue('L143', 'About'), five: cue('L143', 'five'), fifty: cue('L143', 'fifty'), times: cue('L143', 'times'), sun: cue('L143', 'Sun', 2),
    earth: cue('L143', 'Earth', 2), bending: cue('L143', 'bending'), focus: cue('L143', 'focus', 1, true)}), []);
  // the axis's right end in AU, stepped: 1.6 -> 36 -> 200 -> 640
  const steps: [number, number][] = [[at, 1.6], [C.five - 0.1, 36], [C.fifty, 200], [C.times + 0.1, 640]];
  let span = steps[0][1];
  for (let i = 1; i < steps.length; i++) span = Math.exp(lerp(Math.log(span), Math.log(steps[i][1]), easeInOut(u01(t, steps[i][0], steps[i][0] + 0.9))));
  const x = (au: number) => BL + (au / span) * (BR - BL);
  const tickStep = span < 3 ? 0.5 : span < 50 ? 5 : span < 260 ? 25 : 100;
  const ticks = Array.from({length: Math.floor(span / tickStep) + 1}, (_, i) => i * tickStep);
  const bodies: [string, number, string, number][] = [['Earth · 1 AU', 1, '#6FA8DC', at + 0.2], ['Neptune · 30 AU', 30, STEEL, C.five], ['Voyager 1 · about 170 AU', 170, WHITE, C.fifty + 0.3], ['focal line begins · about 550 AU', 550, HEAT.crest, C.earth]];
  const focal = smooth(u01(t, C.bending, C.focus));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={BL} x2={BR} y1={BY} y2={BY} stroke={WHITE} strokeOpacity={0.5} strokeWidth={1.5} />
      {ticks.map((v) => <g key={v} opacity={x(v) <= BR + 1 ? 1 : 0}><line x1={x(v)} x2={x(v)} y1={BY - 8} y2={BY + 8} stroke={WHITE} strokeOpacity={0.5} />
        <text x={x(v)} y={BY + 40} fill={MIST} fontFamily={F_MACHINE} fontSize={18} textAnchor="middle">{v}</text></g>)}
      <circle cx={BL} cy={BY} r={14} fill={HEAT.crest} />
      {/* each body's distance as a bar from the Sun */}
      {bodies.map(([name, au, c, tc], i) => { const o = fade(t, tc - 0.1, tc + 0.4), xx = Math.min(x(au), BR + 400), y = BY - 60 - i * 70;
        return <g key={name} opacity={o}><line x1={BL} x2={xx} y1={y} y2={y} stroke={c} strokeWidth={i === 3 ? 4 : 2} /><rect x={xx - 6} y={y - 6} width={12} height={12} fill={c} />
          <text x={Math.min(xx, BR - 10)} y={y - 16} fill={c} fontFamily={F_MACHINE} fontSize={22} textAnchor={xx > BR - 260 ? 'end' : 'start'}>{name}</text></g>; })}
      {/* the focal line: light bent round the Sun converges from ~550 AU and stays focused beyond */}
      <g opacity={focal}>
        <line x1={x(550)} x2={x(550) + (BR + 200 - x(550)) * focal} y1={BY} y2={BY} stroke={HEAT.crest} strokeWidth={6} />
        {[-1, 1].map((sgn) => <path key={sgn} d={`M${BL},${BY + sgn * 22} Q${x(200)},${BY + sgn * 30} ${x(550)},${BY}`} fill="none" stroke={HEAT.crest} strokeOpacity={0.6} strokeWidth={1.2} />)}
      </g>
    </svg>
    <Head t="Distance from the Sun" sub="astronomical units (1 AU = the Sun to Earth) · linear" o={fade(t, at, at + 0.4)} />
    <Lab x={BL} y={BY + 70} t="the Sun" size={20} mono c={MIST} o={fade(t, at, at + 0.4)} />
    <Lab x={110} y={890} t="550 times farther than Earth" size={44} o={fade(t, C.earth, C.earth + 0.5)} />
    <Caption t="Solar gravitational lens: focal region from ~547 AU (Turyshev & Toth, NASA NIAC) · Voyager 1: NASA/JPL, ~170 AU in Dec 2026 · Neptune 30 AU" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-019b · "A spacecraft parked there would see a planet around another star clearly enough to make out its
// continents, oceans and clouds." Simulation, captioned: a planet's light arrives as a thin ring round the Sun (the Einstein ring);
// rebuilt, it resolves from coarse blocks into a whole planet. The stand-in target is our own Earth (a real DSCOVR/EPIC photograph), as in
// the NIAC studies, so the first Earth rhyme lands here.
export const RingEarth: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({see: cue('L143', 'see'), planet: cue('L143', 'planet', 2), clearly: cue('L143', 'clearly'), cont: cue('L143', 'continents'), oceans: cue('L143', 'oceans'), clouds: cue('L143', 'clouds', 1, true)}), []);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  const [handle] = React.useState(() => delayRender('epic earth'));
  React.useEffect(() => { const i = new Image(); i.onload = () => { setImg(i); continueRender(handle); }; i.src = staticFile('p7/epic_earth.jpg'); }, [handle]);
  const ring = 1 - fade(t, C.planet, C.clearly);
  // block size: 96 px -> 1 px between "planet" and "clouds" (stepped, like an image being rebuilt pass by pass)
  const passes = [96, 64, 40, 24, 14, 8, 4, 2, 1];
  const pi = Math.min(passes.length - 1, Math.floor(u01(t, C.planet, C.clouds) * passes.length));
  const block = passes[pi];
  const R = 360, cx = 960, cy = 540;
  const canvas = useCanvas((ctx) => {
    if (!img) return;
    // the disc, rebuilt at the current block size
    const disc = fade(t, C.planet - 0.2, C.planet + 0.4);
    if (disc > 0) {
      const n = Math.max(2, Math.round((2 * R) / block));
      const off = new OffscreenCanvas(n, n); const o = off.getContext('2d')!; o.drawImage(img, 0, 0, n, n);
      ctx.save(); ctx.globalAlpha = disc; ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(off, cx - R, cy - R, 2 * R, 2 * R); ctx.restore();
    }
    // the ring: the planet's light stretched round the Sun's position (thin, warm-white, alive: it shimmers along its length)
    if (ring > 0) {
      ctx.save(); ctx.globalAlpha = ring;
      for (let a = 0; a < 720; a++) { const th = (a / 720) * Math.PI * 2, w = 3 + 2.5 * (0.5 + 0.5 * Math.sin(th * 3 + t * 0.8)) * (0.6 + 0.4 * hash(a, Math.floor(t * 6)));
        const rr = 300 + 6 * Math.sin(th * 2 + t * 0.3);
        ctx.fillStyle = th % 1.3 < 0.65 ? '#DDE8F5' : '#9FC1E6'; ctx.fillRect(cx + Math.cos(th) * rr - w / 2, cy + Math.sin(th) * rr - w / 2, w, w); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, Math.PI * 2); ctx.fill();         // the Sun, blocked
      ctx.restore();
    }
  }, [t, block, img]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Lab x={110} y={80} t="the ring: one planet's light, bent round the Sun" size={34} o={fade(t, at, at + 0.5) * ring} />
    <Lab x={110} y={80} t="rebuilt: continents, oceans, clouds" size={34} o={fade(t, C.cont - 0.2, C.cont + 0.3)} />
    <Lab x={1450} y={520} t={`pass ${pi + 1} of ${passes.length}`} size={20} mono c={MIST} o={fade(t, C.planet, C.planet + 0.3) * (1 - fade(t, C.clouds, C.clouds + 0.5))} />
    <Caption t="Simulation, illustrative: our own Earth stands in for the target (NASA/NOAA DSCOVR EPIC photograph, 2015), as in the NASA NIAC solar-gravitational-lens studies" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ======================= P7-020 · "In the simulation, the first test mission sets out in the late 2030s, and before 2040 the first probe
// designed for interstellar space is on its way." The generated probe (APL Interstellar Probe concept) recedes from the Sun: the probe is
// lifted off the still and travels away (smaller, toward the upper right) while the Sun point stays put; a dashed track behind it.
export const Probe: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const C = useMemo(() => ({sim: cue('L143', 'simulation'), test: cue('L143', 'test'), thirties: cue('L143', 'thirties', 1, true), before: cue('L143', 'before', 2), probe: cue('L143', 'probe'), way: cue('L143', 'way', 1, true)}), []);
  const u = easeInOut(u01(t, at, end));
  const k = lerp(1.0, 0.42, u), px = lerp(0, 330, u), py = lerp(0, -170, u);
  const PX = 1180, PY = 560;                                              // the probe's centre in the still
  const mask = `radial-gradient(circle at ${PX}px ${PY}px, #000 0px, #000 520px, transparent 600px)`;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* backdrop: the still with the probe cut away (black space and the Sun point) */}
    <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at ${PX}px ${PY}px, transparent 0px, transparent 560px, #000 640px)`}}>
      <Img src={staticFile('p7/probe.jpg')} style={{width: W, height: H, filter: 'contrast(1.06) brightness(0.95)'}} />
    </AbsoluteFill>
    {/* the probe, travelling away */}
    <AbsoluteFill style={{transform: `translate(${px}px, ${py}px) scale(${k})`, transformOrigin: `${PX}px ${PY}px`, WebkitMaskImage: mask}}>
      <Img src={staticFile('p7/probe.jpg')} style={{width: W, height: H, filter: 'contrast(1.06) brightness(0.95)'}} />
    </AbsoluteFill>
    <Lab x={110} y={80} t="first test mission · late 2030s" size={34} o={fade(t, C.test - 0.2, C.thirties) * (1 - fade(t, C.before - 0.3, C.before))} />
    <Lab x={110} y={80} t="before 2040: the first interstellar probe" size={34} o={fade(t, C.probe - 0.3, C.probe + 0.3)} />
    <Lab x={110} y={128} t="in the simulation" size={22} mono c={MIST} o={fade(t, C.sim, C.sim + 0.4)} />
    <Caption t="Illustration (generated image of hardware, no people), after the Johns Hopkins APL Interstellar Probe concept study (2021) · dates: this film's simulation" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ======================= P7-021 · "Around 2041, machines pass people in physical work too, and the gap this film has lived in closes."
// The Gap Ruler a last time, at sunrise: the cursor runs on to 2041; on "pass" the physical crossover lands (ink passes ember); on
// "closes" the red gap, read left to right, turns from red to the warm light of the dawn below it, and holds.
export const GapCloses: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({around: cue('L145', 'Around'), fortyone: cue('L145', 'forty-one', 1, true), pass: cue('L145', 'pass'), physical: cue('L145', 'physical'), gap: cue('L145', 'gap'), closes: cue('L145', 'closes')}), []);
  const X0 = 2026, X1 = 2042, l = 160, r = W - 160, y = 620;
  const x = (yr: number) => l + ((yr - X0) / (X1 - X0)) * (r - l);
  const cur = lerp(2037.5, 2041.1, smooth(u01(t, at, C.fortyone)));
  const close = smooth(u01(t, C.closes - 0.2, C.closes + 1.0));
  const sunrise = fade(t, at, C.closes + 1.4);
  return <AbsoluteFill style={{background: '#000'}}>
    {/* the dawn: a warm band of light rising from the bottom edge (a field, nothing glows) */}
    <AbsoluteFill style={{background: `linear-gradient(0deg, rgba(232,166,74,${0.55 * sunrise}) 0%, rgba(240,106,42,${0.28 * sunrise}) 16%, rgba(0,0,0,0) ${30 + 12 * sunrise}%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g stroke={WHITE} strokeWidth={1.5}>
        <line x1={l} x2={r} y1={y} y2={y} strokeOpacity={0.6} />
        {Array.from({length: X1 - X0 + 1}, (_, i) => X0 + i).map((yr) => <line key={yr} x1={x(yr)} x2={x(yr)} y1={y - (yr % 5 === 0 ? 14 : 7)} y2={y + (yr % 5 === 0 ? 14 : 7)} strokeOpacity={0.7} />)}
      </g>
      {/* the gap: red, turning to the dawn's gold from the left as it closes */}
      <rect x={x(2028.8)} y={y - 4} width={x(2041.1) - x(2028.8)} height={8} fill="#D03A1F" />
      <rect x={x(2028.8)} y={y - 4} width={(x(2041.1) - x(2028.8)) * close} height={8} fill="#E8A64A" />
      {/* the two crossovers: thinking (late 2028), physical (2041) lands on "pass" */}
      {[[2028.8, 1], [2041.1, fade(t, C.pass - 0.1, C.pass + 0.2)]].map(([yr, o], i) => <g key={i} opacity={o}>
        <rect x={x(yr) - 9} y={y - 50} width={18} height={18} fill={INKS[i ? 5 : 1]} /><rect x={x(yr) - 9} y={y + 32} width={18} height={18} fill={EMB.hot} /></g>)}
      <line x1={x(cur)} x2={x(cur)} y1={y - 70} y2={y + 70} stroke={WHITE} strokeWidth={2} />
    </svg>
    {[2026, 2030, 2035, 2040].map((yr) => <Lab key={yr} x={x(yr)} y={y + 84} t={String(yr)} size={20} mono c={MIST} center />)}
    <Lab x={x(2028.8)} y={y - 104} t="thinking · late 2028" size={22} mono c={WHITE} center />
    <Lab x={x(2041.1)} y={y - 104} t="physical · 2041" size={22} mono c={WHITE} right o={fade(t, C.pass, C.pass + 0.4)} />
    <Lab x={x(2034.9)} y={y - 190} t="the gap closes" size={56} center o={fade(t, C.closes, C.closes + 0.6)} />
    <Caption t="This film's simulation (typical good run, not a forecast): machines pass people in thinking work in late 2028, in physical work around 2041" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ======================= P7-022 · "The carbon we've started removing can be brought all the way down" · Part Six's CO2 chart, held where
// Part Six left it (NOAA measured, solid; the simulation dashed to its end-2040 plateau and nothing beyond); on "brought all the way
// down" the drop to 350 ppm (the late 1980s) is marked as the distance still to go, not as a forecast line.
// v06 (Review 5, climate layer v2 path B): yearly means sit at mid-year so the dashed simulation starts exactly where the measured line
// ends (2025.5); the peak label and the arrow read the data (no hard-coded values).
const PPM = (climate.ppm as [number, number][]).map(([y, v]) => [y + 0.5, v] as [number, number]);
const SIMP = (climate.sim as [number, number][]).map(([q, p]) => [q + 0.25, p] as [number, number]);
const SPK = SIMP.reduce((m, q) => (q[1] > m[1] ? q : m), SIMP[0]), SEND = SIMP[SIMP.length - 1];
const V1988 = PPM.find(([x]) => x === 1988.5)![1];
const P = {l: 230, r: W - 330, t: 230, b: 860};
export const Co2: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({brought: cue('L145', 'brought'), down: cue('L145', 'down', 1, true)}), []);
  const a = {x0: 1955, x1: 2042, y0: 280, y1: 470};
  const xp = (x: number) => P.l + ((x - a.x0) / (a.x1 - a.x0)) * (P.r - P.l), yp = (v: number) => P.b - ((v - a.y0) / (a.y1 - a.y0)) * (P.b - P.t);
  const path = (pts: [number, number][]) => pts.map(([x, v], i) => `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(v).toFixed(1)}`).join('');
  const kd = snap(u01(t, C.brought - 0.1, C.down + 0.2));
  const k = lerp(1, 1.04, u01(t, at, at + 4));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '80% 40%'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {[280, 350, 400, 450].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={yp(v)} y2={yp(v)} stroke="#FFFFFF" strokeOpacity={v === 280 ? 0.35 : 0.08} />
          <text x={P.l - 18} y={yp(v) + 7} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="end">{v}</text></g>)}
        {[1960, 1980, 2000, 2020, 2040].map((x) => <g key={x}><line x1={xp(x)} x2={xp(x)} y1={P.b} y2={P.b + 10} stroke={MIST} />
          <text x={xp(x)} y={P.b + 40} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{x}</text></g>)}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={P.t - 10} y2={P.b} stroke={WHITE} strokeOpacity={0.55} />
        <text x={xp(TODAY)} y={P.t - 24} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">Dec 2026 · today</text>
        <path d={path(PPM)} fill="none" stroke={HEAT.hot} strokeWidth={4} />
        <path d={path(SIMP)} fill="none" stroke={HEAT.hot} strokeWidth={4} strokeDasharray="14 10" />
        <line x1={P.l} x2={P.r} y1={yp(350)} y2={yp(350)} stroke={WHITE} strokeWidth={1.6} />
        <circle cx={xp(1988.5)} cy={yp(V1988)} r={8} fill={WHITE} />
        {/* how far it has to come down: from the plateau to 350 */}
        <line x1={xp(2041.3)} x2={xp(2041.3)} y1={yp(SEND[1])} y2={lerp(yp(SEND[1]), yp(350), kd)} stroke={WHITE} strokeWidth={3} />
        <path d={`M${xp(2041.3) - 11},${yp(350) - 16} L${xp(2041.3)},${yp(350)} L${xp(2041.3) + 11},${yp(350) - 16}`} fill="none" stroke={WHITE} strokeWidth={3} opacity={kd > 0.97 ? 1 : 0} />
      </svg>
      <Head t="Carbon dioxide in the air" sub="parts per million · Mauna Loa, Hawaii" />
      <Lab x={xp(1975)} y={yp(330) + 6} t="measured" size={22} mono c={MIST} />
      <Lab x={xp(2029)} y={yp(426)} t={`simulation: peak ${Math.round(SPK[1])} ppm in ${Math.floor(SPK[0] + 1e-6)}`} size={20} mono c={MIST} />
      <Lab x={xp(1988.5) + 16} y={yp(350) + 16} t="350 · 1988" size={30} />
      <Lab x={xp(2041.3) + 22} y={yp(400) - 20} t="all the way down" size={34} o={fade(t, C.brought, C.down)} />
      <Lab x={P.l + 14} y={yp(280) - 40} t="280 · pre-industrial" size={20} mono c={MIST} />
    </AbsoluteFill>
    <Caption t="NOAA GML Mauna Loa annual means, 1959-2025 · dashed: this film's simulation to the end of 2040 (typical good run, not a forecast); no simulation beyond 2040" />
  </AbsoluteFill>;
};
