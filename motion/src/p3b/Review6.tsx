// P3B shots new in Review 6 (Geoff's P3B v03 notes, 11 Dec). Times are v03 seconds (p3b/time.ts); L81 cues are read from the live
// words with w(), so a re-take of that line ("cheap pills" -> "affordable medicines") keeps its beats.
//   EndoScan   L79 "Endometriosis affects roughly one in ten women ...": an ultrasound of an endometrioma (code-drawn imaging)
//   Cervical   L79 "Cervical cancer kills around 350,000 women a year, nearly all in poorer countries, and with vaccination,
//              screening and treatment those deaths fall steeply": 3,500 dots (1 = 100 deaths) split by country income group
//              (G13: data, not people), the vaccine photo (short) beside a screening smear, then the deaths falling (simulation)
//   HeartStroke L81 "Heart disease and stroke ... sixteen million ... high blood pressure": an angiogram and a head CT, each counted
//   Meds       L81 "Affordable medicines we already have could control it. Today it is under control for only about one person in
//              five. By the mid-2030s ... half": the BP cuff clip with the real medicines and a spinning amlodipine molecule, then 100
//              readings: "Today" brings them up, "one person in five" colours them (21 controlled) and lands the baseline, "half" -> 1 in 2.
//              Runs on LIVE time (useLive/wl): the 11 Dec L81 re-take added "Today ... in five", which the v03 take never said.
//   Lowest     L85 "Where it is lowest, the gain is several times that ...": life expectancy by country, 2023 (G13: countries)
//   Body       L87 "Therapies like it entered human trials in 2026, starting with eye disease, and whole-body rejuvenation trials
//              follow in the mid-2030s": the fundus photo, then a body whose cells turn young from the eye outward, on a dated rail
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import countries50 from 'world-atlas/countries-50m.json';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {Clip, EMBER, Head, Lab, MIST, PAPER, Says, SimTag, Source, fade, hash, smooth, snap, u01, useCanvas, useLive, useS} from './kit';
import {AN, CY, US, angiogram, cytology, strokeCT, ultrasound} from './Scans';
import {w, wl} from './time';
import mol from './data/amlodipine.json';
import leC from './data/lifeexp_countries.json';

const COOL = '#9FE8FF', STEEL = '#AFB7C2';

// ================================ EndoScan ================================
export const EndoScan: React.FC = () => {
  const s = useS(), f = useCurrentFrame();
  const X = 410, Y = 150, k = 1.0 + 0.04 * u01(s, 112.2, 119.6);
  const canvas = useCanvas((ctx) => {
    const {a, b, mix} = ultrasound(f);
    ctx.save(); ctx.translate(X + US.ax, Y + US.ay); ctx.scale(k, k); ctx.translate(-US.ax, -US.ay + 6 * Math.sin(s * 0.9));   // probe sway
    ctx.globalAlpha = fade(s, 112.2, 112.5); ctx.drawImage(a, 0, 0); ctx.globalAlpha *= mix; ctx.drawImage(b, 0, 0); ctx.restore();
  }, [f]);
  const P = (tx: number, tr: number) => { const an = tx * US.half, r = tr * US.R; return [X + US.ax + (Math.sin(an) * r) * k, Y + US.ay + (Math.cos(an) * r - US.ay * 0) * k] as [number, number]; };
  const [c1x, c1y] = P(0.26, 0.53), [c2x, c2y] = P(0.62, 0.53), [cyx, cyy] = P(0.44, 0.40), [utx, uty] = P(-0.36, 0.30);
  const cal = fade(s, 116.2, 116.6), lab = fade(s, 116.4, 116.8);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {/* depth scale along the sector edge */}
      {Array.from({length: 8}, (_, i) => { const [x, y] = P(1.02, (i + 1) / 8); return <g key={i}><line x1={x} x2={x + 10} y1={y} y2={y} stroke="#9aa" /><text x={x + 16} y={y + 6} fill="#9aa" fontFamily={F_MACHINE} fontSize={16}>{(i + 1) * 2}</text></g>; })}
      <g opacity={cal}><line x1={c1x} y1={c1y} x2={c2x} y2={c2y} stroke="#E8F070" strokeWidth={1.5} strokeDasharray="5 5" />
        {[[c1x, c1y], [c2x, c2y]].map(([x, y], i) => <path key={i} d={`M${x - 9},${y} H${x + 9} M${x},${y - 9} V${y + 9}`} stroke="#E8F070" strokeWidth={2} />)}
        <text x={c2x + 16} y={c2y + 6} fill="#E8F070" fontFamily={F_MACHINE} fontSize={20}>D1 3.6 cm</text></g>
    </svg>
    <div style={{position: 'absolute', left: X + 40, top: Y + 70, fontFamily: F_MACHINE, fontSize: 16, color: '#9aa', lineHeight: 1.4}}>TV 7.5 MHz<br />depth 16 cm · gain 52</div>
    <Lab x={cyx - 40} y={cyy - 70} t="endometrioma" size={26} c={PAPER} o={lab} />
    <Lab x={cyx - 40} y={cyy - 38} t="endometriosis on an ovary" size={18} mono c={MIST} o={lab} />
    <Lab x={utx - 120} y={uty - 30} t="uterus" size={22} mono c={MIST} o={lab} />
    <Head t="Endometriosis" sub="tissue like the womb's lining grows outside it · a 'chocolate cyst' on ultrasound" o={fade(s, 112.3, 112.8)} />
    <Says at={113.95} big="1 in 10 women" small="of reproductive age · WHO" until={119.6} y={640} />
    <Source t="Transvaginal ultrasound, drawn in code from typical findings · prevalence: WHO fact sheet, endometriosis" />
  </AbsoluteFill>;
};

// ================================ Cervical ================================
const ND = 3500, LMIC = Math.round(ND * 0.94);
export const Cervical: React.FC = () => {
  const s = useS();
  const split = smooth(u01(s, 137.7, 139.0));                          // "nearly all in poorer countries"
  const away = smooth(u01(s, 139.65, 139.95)) * (1 - smooth(u01(s, 142.2, 142.5)));   // the vaccine + screening panels
  const fall = u01(s, 142.4, 145.2);                                   // "those deaths fall steeply through the 2030s"
  const yr = Math.round(2027 + fall * 13);
  const share = 1 - 0.62 * Math.pow(fall, 0.8);                        // illustrative depth of the fall (no number is said)
  const canvas = useCanvas((ctx) => {
    for (let i = 0; i < ND; i++) {
      const o = fade(s, 133.7 + (i / ND) * 1.4, 133.9 + (i / ND) * 1.4); if (o <= 0) continue;
      const lm = i < LMIC, c0 = i % 70, r0 = Math.floor(i / 70), x0 = 560 + c0 * 11.5, y0 = 300 + r0 * 11.5;   // one block of 70 x 50
      const j = lm ? i : i - LMIC, cols = lm ? 62 : 10, x1 = lm ? 300 + (j % cols) * 13 : 1420 + (j % cols) * 13, y1 = 300 + Math.floor(j / cols) * 13;
      const x = x0 + (x1 - x0) * split, y = y0 + (y1 - y0) * split;
      const gone = lm && hash(i, 77) > share;
      // sparkle (#59): each hundred women is a small warm light, like a candle in a field: a soft halo and a very slow flicker
      const fl = 0.86 + 0.14 * Math.sin(s * 1.3 + hash(i, 5) * 6.283), base = o * (1 - away * 0.9) * (gone ? 0.12 : 1);
      ctx.fillStyle = lm || split < 0.3 ? EMBER : STEEL;
      ctx.globalAlpha = base * 0.16 * fl; ctx.beginPath(); ctx.arc(x, y - 1, 8.5, 0, 6.283); ctx.fill();
      ctx.globalAlpha = base * fl; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 6.283); ctx.fill();
      ctx.globalAlpha = base * 0.6 * fl; ctx.fillStyle = '#FFE7C2'; ctx.beginPath(); ctx.arc(x - 0.8, y - 1.2, 1.5, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [s]);
  const dotsO = 1 - away;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="Cervical cancer" sub="deaths a year · one dot = 100 women · WHO, 2022" o={fade(s, 133.7, 134.1) * dotsO} />
    <div style={{position: 'absolute', right: 110, top: 160, textAlign: 'right', opacity: fade(s, 134.8, 135.2) * dotsO * (1 - split)}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 72, color: PAPER}}>350,000</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST}}>deaths a year</div></div>
    <Lab x={300} y={240} t={fall > 0 ? `low- and middle-income countries · ${yr}` : 'low- and middle-income countries · 94%'} size={26} c={EMBER} o={split * dotsO} />
    <Lab x={1420} y={240} t="high-income · 6%" size={26} c={STEEL} o={split * dotsO * (1 - fall)} />
    <Lab x={300} y={300 + 54 * 13 + 18} t="deaths fall steeply through the 2030s" size={30} c={PAPER} o={fade(s, 142.6, 143.0)} />
    <Lab x={302} y={300 + 54 * 13 + 60} t="the depth of the fall is illustrative" size={18} mono c={MIST} o={fade(s, 142.6, 143.0)} />
    {/* vaccination (short) and screening */}
    <div style={{position: 'absolute', left: 110, top: 200, width: 820, height: 560, overflow: 'hidden', opacity: fade(s, 139.65, 139.9) * (1 - fade(s, 142.2, 142.45)), outline: `1.5px solid ${PAPER}40`}}>
      <Img src={staticFile('p3b/vaccination.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.04 * u01(s, 139.6, 142.4)})`}} /></div>
    <Lab x={110} y={780} t="vaccination (HPV)" size={30} o={fade(s, 139.75, 140.0) * (1 - fade(s, 142.2, 142.45))} />
    <Cyto s={s} o={fade(s, 140.95, 141.2) * (1 - fade(s, 142.2, 142.45))} />
    <Lab x={990} y={780} t="screening" size={30} o={fade(s, 140.95, 141.2) * (1 - fade(s, 142.2, 142.45))} />
    <Lab x={1210} y={780} t="→ treatment" size={30} c={COOL} o={fade(s, 141.55, 141.8) * (1 - fade(s, 142.2, 142.45))} />
    <SimTag at={142.4} />
    <Source t={away > 0.5 ? 'Pap smear drawn in code · vaccination, Odisha, India · DFID, CC BY-SA 2.0' : 'Deaths: WHO cervical cancer fact sheet (2022: ~350,000, 94% in low- and middle-income countries) · the fall: simulation'} since={away > 0.5 ? s - 139.8 : s > 142.35 ? s - 142.35 : undefined} plate={away > 0.5} />
  </AbsoluteFill>;
};
const Cyto: React.FC<{s: number; o: number}> = ({s, o}) => {
  const canvas = useCanvas((ctx) => { if (o <= 0) return; ctx.globalAlpha = o; const k = 1.0 + 0.05 * u01(s, 140.9, 142.4);
    ctx.save(); ctx.beginPath(); ctx.rect(990, 200, 820, 560); ctx.clip(); ctx.translate(1400, 480); ctx.scale(k, k); ctx.translate(-CY.w / 2, -CY.h / 2); ctx.drawImage(cytology(), 0, 0); ctx.restore(); ctx.globalAlpha = 1; }, [s, o]);
  const [bx, by, bw, bh] = CY.box, k = 1.0 + 0.05 * u01(s, 140.9, 142.4), X = 1400 + (bx - CY.w / 2) * k, Y = 480 + (by - CY.h / 2) * k;
  return <AbsoluteFill style={{mixBlendMode: 'lighten'}}>{canvas}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o * fade(s, 141.3, 141.5)}}>
      <rect x={X} y={Y} width={bw * k} height={bh * k} fill="none" stroke="#C2185B" strokeWidth={3} />
      <rect x={X} y={Y - 34} width={250} height={30} fill="#C2185B" />
      <text x={X + 10} y={Y - 12} fill="#fff" fontFamily={F_MACHINE} fontSize={19}>abnormal cells · HSIL</text>
    </svg></AbsoluteFill>;
};

// ================================ HeartStroke ================================
export const HeartStroke: React.FC = () => {
  const s = useS(), f = useCurrentFrame();
  const aO = fade(s, 145.5, 145.85), cO = fade(s, w('L81', 'stroke') - 0.1, w('L81', 'stroke') + 0.25);
  const n = fade(s, w('L81', 'biggest') - 0.1, w('L81', 'biggest') + 0.3), tot = fade(s, w('L81', 'sixteen') - 0.05, w('L81', 'sixteen') + 0.3);
  const bp = fade(s, w('L81', 'high') - 0.1, w('L81', 'high') + 0.3);
  const canvas = useCanvas((ctx) => {
    const k1 = 1.02 + 0.04 * u01(s, 145.5, 154), g = 6 * Math.sin(f * 0.9);
    ctx.globalAlpha = aO; ctx.save(); ctx.beginPath(); ctx.rect(110, 170, 800, 600); ctx.clip(); ctx.translate(510, 470); ctx.scale(k1, k1); ctx.drawImage(angiogram(), -AN.w / 2, -AN.h / 2); ctx.restore();
    ctx.globalAlpha = aO * 0.05; ctx.fillStyle = '#fff'; ctx.fillRect(110 + ((f * 37) % 800), 170, 2 + g * 0, 600);
    ctx.globalAlpha = cO; ctx.save(); ctx.beginPath(); ctx.rect(1010, 170, 800, 600); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(1010, 170, 800, 600); ctx.translate(1410, 470); ctx.scale(k1 * 0.93, k1 * 0.93); ctx.drawImage(strokeCT(), -310, -310); ctx.restore();
    ctx.globalAlpha = 1;
  }, [f]);
  useMemo(() => angiogram(), []);                                       // built before the label reads the narrowing
  const k1 = 1.02 + 0.04 * u01(s, 145.5, 154), [sx, sy] = [510 + (AN.sten[0] - AN.w / 2) * k1, 470 + (AN.sten[1] - AN.h / 2) * k1];
  const ring = snap((s - 146.0) / 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {aO > 0 && AN.sten[0] > 0 && <circle cx={sx} cy={sy} r={34 + 20 * (1 - ring)} fill="none" stroke={EMBER} strokeWidth={2.5} opacity={ring} />}
      <path d={`M${1410 + 140},${470 - 80} l60,-90`} stroke={EMBER} strokeWidth={2} opacity={cO * fade(s, w('L81', 'stroke') + 0.3, w('L81', 'stroke') + 0.6)} />
      <rect x={110} y={170} width={800} height={600} fill="none" stroke={`${PAPER}40`} strokeWidth={1.5} opacity={aO} />
      <rect x={1010} y={170} width={800} height={600} fill="none" stroke={`${PAPER}40`} strokeWidth={1.5} opacity={cO} />
    </svg>
    <Lab x={110} y={100} t="Heart disease" size={44} o={aO} />
    <div style={{position: 'absolute', left: sx + 44, top: sy - 18, padding: '3px 9px', background: 'rgba(0,0,0,0.75)', borderRadius: 4, fontFamily: F_MACHINE, fontSize: 21, color: '#F2A27A', opacity: ring, whiteSpace: 'nowrap'}}>a blocked heart artery</div>
    <Lab x={1010} y={100} t="Stroke" size={44} o={cO} />
    {/* QA 12 Dec: on the same dark chip as the heart label (it ran across the skull rim) */}
    <div style={{position: 'absolute', left: 1500, top: 256, padding: '3px 9px', background: 'rgba(0,0,0,0.75)', borderRadius: 4, fontFamily: F_MACHINE, fontSize: 22, color: EMBER, whiteSpace: 'nowrap',
      opacity: cO * fade(s, w('L81', 'stroke') + 0.3, w('L81', 'stroke') + 0.6)}}>brain starved of blood</div>
    <Lab x={110} y={782} t="9.1 million deaths a year" size={30} c={PAPER} o={n} />
    <Lab x={1010} y={782} t="7.0 million deaths a year" size={30} c={PAPER} o={n} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 818, textAlign: 'center', opacity: tot, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: PAPER}}>
      16 million a year together: the biggest killers<span style={{fontFamily: F_MACHINE, fontSize: 22, color: EMBER, opacity: bp}}>{'   ·   much of it from high blood pressure'}</span></div>
    <Source t="Coronary angiogram and head CT: illustrations based on typical findings · deaths: WHO Global Health Estimates 2021" />
  </AbsoluteFill>;
};

// ================================ Meds ================================
const MEDS: [string, string][] = [['amlodipine', 'calcium-channel blocker'], ['lisinopril', 'ACE inhibitor'], ['losartan', 'angiotensin receptor blocker'], ['hydrochlorothiazide', 'thiazide diuretic']];
const ATOM: Record<string, [string, number]> = {C: ['#9aa3ad', 11], N: ['#5c8dff', 12], O: ['#ff5a4e', 12], Cl: ['#6ee07a', 15], H: ['#e8e8e8', 7]};
const Molecule: React.FC<{s: number; cx: number; cy: number; sc: number; o: number}> = ({s, cx, cy, sc, o}) => {
  const A = mol.atoms as [string, number, number, number][], B = mol.bonds as [number, number, number][], a = s * 0.7, b = 0.35;
  const P = A.map(([el, x, y, z]) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
    return {el, x: cx + x1 * sc, y: cy + y1 * sc, z: z2}; });
  const order = P.map((p, i) => i).sort((i, j) => P[i].z - P[j].z);
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
    {B.map(([i, j, t], k) => <line key={k} x1={P[i].x} y1={P[i].y} x2={P[j].x} y2={P[j].y} stroke="#cfd6de" strokeOpacity={0.5 + 0.15 * (P[i].z + P[j].z) / 6} strokeWidth={t > 1 ? 6 : 3.5} />)}
    {order.map((i) => { const [col, r] = ATOM[P[i].el] ?? ATOM.C, d = 0.75 + 0.06 * P[i].z;
      return <circle key={i} cx={P[i].x} cy={P[i].y} r={r * d * sc / 40} fill={col} stroke="#000" strokeWidth={1.5} />; })}
  </svg>;
};
export const Meds: React.FC<{at: number}> = () => {
  const t = useLive(), t0 = t - (useCurrentFrame() / FPS);                 // live seconds; t0 = this shot's live start
  const pills = wl('L81', 'Affordable') - 0.2, today = wl('L81', 'Today') - 0.25, half = wl('L81', 'half');
  const one = wl('L81', 'one'), five = wl('L81', 'five.');
  const card = fade(t, pills, pills + 0.4) * (1 - fade(t, today - 0.25, today));
  const grid = fade(t, today, today + 0.4), up = smooth(u01(t, half - 0.1, half + 0.9));
  const tint = smooth(u01(t, one - 0.15, five));                            // "one person in five": the readings take their colour
  const base = fade(t, one - 0.1, one + 0.3), pulse = Math.max(0, 1 - Math.abs(t - five - 0.15) / 0.45);
  const sf = (x: number) => Math.round((x - t0) * FPS);
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={0} durationInFrames={Math.max(1, sf(today))} layout="none"><Clip src="p3b/bp_s24.mp4" from={0} push={0} /></Sequence>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 62%)', opacity: card}} />
    <Molecule s={t} cx={1480} cy={420} sc={52} o={card} />
    <div style={{position: 'absolute', left: 1180, top: 650, opacity: card, fontFamily: F_MACHINE, color: PAPER}}>
      <div style={{fontSize: 20, color: MIST, marginBottom: 10}}>amlodipine, turning · one of the medicines we already have</div>
      {MEDS.map(([n, c], i) => <div key={n} style={{display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 6, opacity: fade(t, pills + 0.45 + i * 0.18, pills + 0.7 + i * 0.18)}}>
        <span style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34}}>{n}</span><span style={{fontSize: 18, color: MIST}}>{c}</span></div>)}
      <div style={{fontSize: 19, color: COOL, marginTop: 10}}>generic · on the WHO Essential Medicines List</div>
    </div>
    {/* 100 people with high blood pressure, as their readings: controlled (under 140/90) cool, not controlled ember */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: grid}}>
      {Array.from({length: 100}, (_, i) => { const c = i % 10, r = Math.floor(i / 10), x = 760 + c * 106, y = 190 + r * 66;
        const rank = (i * 37) % 100 / 100, ctl0 = rank < 0.21, ctl = rank < 0.21 + 0.29 * up;     // 21 controlled today, 50 by the mid-2030s
        const sys = ctl ? 118 + Math.floor(hash(i, 1) * 20) : 142 + Math.floor(hash(i, 2) * 36), dia = ctl ? 72 + Math.floor(hash(i, 3) * 15) : 90 + Math.floor(hash(i, 4) * 18);
        const k = tint, glow = ctl0 ? pulse : 0;
        const fill = ctl ? `rgba(159,232,255,${0.06 + 0.1 * k + 0.22 * glow})` : `rgba(228,108,38,${0.04 + 0.1 * k})`;
        const stroke = k < 0.5 ? 'rgba(245,230,222,0.45)' : ctl ? COOL : EMBER, ink = k < 0.5 ? 'rgba(245,230,222,0.8)' : ctl ? COOL : '#F2A27A';
        return <g key={i}><rect x={x} y={y} width={96} height={54} rx={6} fill={fill} stroke={stroke} strokeWidth={1.5 + 1.5 * glow} />
          <text x={x + 48} y={y + 36} textAnchor="middle" fill={ink} fontFamily={F_MACHINE} fontSize={21}>{sys}/{dia}</text></g>; })}
    </svg>
    <div style={{position: 'absolute', left: 110, top: 190, width: 600, opacity: grid}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 50, color: PAPER}}>High blood pressure, under control</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginTop: 8}}>100 people who have it · a reading under 140/90 = controlled</div>
      <div style={{marginTop: 60, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 46, color: COOL, opacity: base * (1 - up), transform: `translateY(${(1 - snap((t - one + 0.1) / 0.5)) * 14}px)`}}>about 1 in 5<div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST}}>today · WHO 2025</div></div>
      <div style={{marginTop: -84, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 46, color: COOL, opacity: up}}>1 in 2<div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST}}>by the mid-2030s · this film's scenario</div></div>
    </div>
    <SimTag at={w('L81', 'half') - 0.1} />
    <Source t={grid > 0.5 ? 'Control today: WHO Global report on hypertension 2025 (1.4 billion with hypertension, about 1 in 5 controlled) · mid-2030s: this film\'s scenario' : 'Amlodipine 3D structure computed with RDKit · WHO Model List of Essential Medicines'} since={grid > 0.5 ? t - today - 0.2 : undefined} plate={grid <= 0.5} />
  </AbsoluteFill>;
};

// ================================ Lowest life expectancy ================================
type Geo = {type: string; properties: {name: string}; geometry: unknown};
const FE = (feature(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries) as never as {features: Geo[]}).features;
const LE = (leC as {le: Record<string, number>}).le;
const BOX = {type: 'Feature', geometry: {type: 'Polygon', coordinates: [[[-179.9, -58], [179.9, -58], [179.9, 84], [-179.9, 84], [-179.9, -58]]]}} as never;
const lproj = geoEqualEarth().fitExtent([[40, 175], [1880, 905]], BOX);
// one hue: lower life expectancy = brighter ember (the story is where it is lowest); 70+ stays light land
const leCol = (v: number | undefined) => v === undefined ? '#C5CCD3' : v >= 70 ? '#C5CCD3' : v >= 65 ? '#E9B58F' : v >= 60 ? '#E68A55' : '#E0531F';
export const Lowest: React.FC = () => {
  const s = useS();
  const G = useMemo(() => { const path = geoPath(lproj); return {sphere: new Path2D(path({type: 'Sphere'} as never) ?? ''),
    cs: FE.map((f) => ({n: f.properties.name, p: new Path2D(path(f as never) ?? ''), v: LE[f.properties.name]}))}; }, []);
  const lit = fade(s, 212.7, 213.3), gain = fade(s, w('L85', 'several') - 0.1, w('L85', 'several') + 0.3), why = fade(s, w('L85', 'die') - 0.1, w('L85', 'die') + 0.3);
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#0A1018'; ctx.fillRect(0, 0, 1920, 1080);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1920, 912); ctx.clip();
    const k = 1 + 0.03 * u01(s, 212.6, 220.5); ctx.translate(960 * (1 - k), 540 * (1 - k)); ctx.scale(k, k);
    ctx.fillStyle = '#16283A'; ctx.fill(G.sphere);
    // sparkle (#65): where life is shortest burns warmest: each low-life-expectancy country's colour glows out (blurred, screened)
    // under the exact fills, stronger the shorter the life (the #47 family)
    if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)';
      G.cs.forEach((c) => { if (c.v === undefined || c.v >= 70) return; ctx.globalAlpha = lit * Math.min(0.9, (70 - c.v) / 16); ctx.fillStyle = leCol(c.v); ctx.fill(c.p); });
      ctx.restore(); ctx.globalAlpha = 1; }
    G.cs.forEach((c) => { ctx.fillStyle = c.v !== undefined && c.v < 70 ? (lit > 0 ? leCol(c.v) : '#C5CCD3') : '#C5CCD3'; ctx.globalAlpha = c.v !== undefined && c.v < 70 ? lit : 1; ctx.fill(c.p); ctx.globalAlpha = 1; });
    G.cs.forEach((c) => { ctx.globalAlpha = 1; ctx.fillStyle = '#C5CCD3'; if (c.v !== undefined && c.v < 70 && lit < 1) { ctx.globalAlpha = 1 - lit; ctx.fill(c.p); } });
    ctx.globalAlpha = 1; ctx.strokeStyle = '#8D97A1'; ctx.lineWidth = 0.7; G.cs.forEach((c) => ctx.stroke(c.p));
    ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(G.sphere); ctx.restore();
  }, [s]);
  const low = Object.entries(LE).sort((a, b) => a[1] - b[1]).slice(0, 5);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,16,24,0.85) 0%, rgba(10,16,24,0) 17%)'}} />
    <Head t="Where life expectancy is lowest" sub="life expectancy at birth, 2023 · UN World Population Prospects 2024" o={fade(s, 212.7, 213.1)} />
    <div style={{position: 'absolute', left: 110, top: 600, fontFamily: F_MACHINE, fontSize: 19, color: MIST, opacity: lit}}>years, 2023
      <div style={{display: 'flex', gap: 2, marginTop: 6}}>{[['#E0531F', 'under 60'], ['#E68A55', '60–65'], ['#E9B58F', '65–70'], ['#C5CCD3', '70+']].map(([c, l]) =>
        <div key={l} style={{width: 112}}><div style={{height: 12, background: c}} /><div style={{marginTop: 4, color: PAPER}}>{l}</div></div>)}</div>
      <div style={{marginTop: 26, color: PAPER, lineHeight: 1.5}}>{low.map(([n, v]) => <div key={n}>{n.replace('Central African Rep.', 'Central African Rep.').replace('S. Sudan', 'South Sudan')} · {v.toFixed(1)}</div>)}</div>
    </div>
    {/* QA 12 Dec: on the map-label chip (Outbreak.tsx) so Australia and the islands do not run through the text */}
    <div style={{position: 'absolute', right: 64, top: 762, width: 600, textAlign: 'right', opacity: gain, background: 'rgba(10,18,28,0.85)', padding: '8px 14px', borderRadius: 6}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 36, color: COOL, whiteSpace: 'nowrap'}}>here, gains several times larger</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: PAPER, marginTop: 8, opacity: why}}>people here still die young of malaria, pneumonia, diarrhoea, TB and HIV, all preventable or treatable today</div>
    </div>
    <SimTag at={w('L85', 'several') - 0.1} />
    <Source t="Life expectancy: UN WPP 2024 via Our World in Data · the gain: simulation" top={150} />
  </AbsoluteFill>;
};

// ================================ Body: eye first, then the whole body ================================
// a plain anatomical outline (front view), right half; mirrored for the left. Units: px in a 420 x 900 box, x from the midline
const HALF: [number, number][] = [[0, 118], [16, 122], [20, 150], [60, 160], [98, 176], [118, 206], [128, 280], [136, 380], [140, 470], [146, 520], [152, 560], [142, 592], [128, 582], [122, 540],
  [116, 460], [106, 350], [94, 262], [88, 246], [86, 320], [80, 392], [90, 450], [94, 520], [88, 640], [78, 770], [72, 856], [86, 884], [46, 892], [44, 860], [42, 760], [32, 620], [8, 505], [0, 500]];
const bodyPath = () => { const p = new Path2D(); const pts = [...HALF, ...HALF.slice().reverse().map(([x, y]) => [-x, y] as [number, number])];
  p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; p.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); } p.closePath();
  p.ellipse(0, 64, 44, 56, 0, 0, 6.283); return p; };
const RAIL: [number, string, string, boolean][] = [[2016, 'old mice, partial reset', 'Ocampo et al., Cell', true], [2020, 'old mice see again', 'Lu et al., Nature', true],
  [2024, 'very old mice live longer', 'Macip et al.', true], [2026, 'first human trial · eye', 'optic nerve', true], [2035, 'whole-body trials', 'mid-2030s · simulation', false]];
export const Body: React.FC = () => {
  const s = useS();
  const BX = 1300, BY = 110, SC = 0.78;                                         // body placement
  const pts = useMemo(() => { const c = document.createElement('canvas').getContext('2d')!, p = bodyPath(), out: [number, number, number][] = [];
    for (let i = 0; out.length < 1700 && i < 40000; i++) { const x = (hash(i, 1) - 0.5) * 320, y = hash(i, 2) * 900; if (c.isPointInPath(p, x, y)) out.push([x, y, Math.hypot(x + 16, (y - 62) * 0.8)]); } return {out, p}; }, []);
  const eye = fade(s, 243.4, 243.8), photo = 1 - smooth(u01(s, 243.5, 244.3)), body = fade(s, 242.9, 243.6);
  const wave = u01(s, 245.0, 248.2) * 820;                                     // "whole-body rejuvenation": the reset spreads from the eye
  const canvas = useCanvas((ctx) => {
    if (body <= 0) return; ctx.globalAlpha = body;
    ctx.save(); ctx.translate(BX, BY); ctx.scale(SC, SC);
    ctx.fillStyle = 'rgba(40,30,28,0.9)'; ctx.fill(pts.p); ctx.strokeStyle = 'rgba(245,230,222,0.45)'; ctx.lineWidth = 2; ctx.stroke(pts.p);
    pts.out.forEach(([x, y, d], i) => { const young = d < 30 * eye || d < wave, tw = 0.6 + 0.4 * Math.sin(s * 3 + i);
      ctx.globalAlpha = body * (young ? 0.95 : 0.55) * tw; ctx.fillStyle = young ? (hash(i, 9) < 0.5 ? '#9FE8FF' : '#19E3A1') : (hash(i, 9) < 0.5 ? '#AE2E1F' : '#7a3a26');
      ctx.beginPath(); ctx.arc(x, y, young ? 3.4 : 2.6, 0, 6.283); ctx.fill(); });
    ctx.restore(); ctx.globalAlpha = 1;
  }, [s]);
  const X0 = 150, X1 = 1180, rx = (y: number) => X0 + ((y - 2014) / (2040 - 2014)) * (X1 - X0), RY = 840;
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    {/* the eye trial: the fundus photo (NEI) first, then it shrinks away as the body's eye lights */}
    <div style={{position: 'absolute', left: 300, top: 150, width: 440, height: 440, borderRadius: 220, overflow: 'hidden', opacity: photo * fade(s, 240.1, 240.4),
      transform: `scale(${0.85 + 0.15 * photo})`, transformOrigin: '100% 20%'}}>
      <Img src={staticFile('p3b/retina.jpg')} style={{position: 'absolute', left: -50, top: -18, width: 540, height: 470, objectFit: 'cover'}} /></div>
    <Lab x={780} y={250} t="first human trial, 2026" size={36} o={fade(s, 240.6, 241.0) * photo} />
    <Lab x={782} y={300} t="a cell-reset gene therapy for optic-nerve disease" size={20} mono c={MIST} o={fade(s, 240.8, 241.2) * photo} />
    <Lab x={BX + 60} y={BY + 22} t="eye: first" size={22} mono c={COOL} o={eye * (1 - fade(s, 245.6, 246.0))} />
    <Lab x={BX + 150} y={BY + 330} t={<>whole body:<br />cells reset younger</>} size={28} c={COOL} o={fade(s, 247.0, 247.5)} />
    {/* the rail: a real timeline, linear years */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: fade(s, 240.3, 240.8)}}>
      <line x1={X0} x2={rx(2026.92)} y1={RY} y2={RY} stroke={PAPER} strokeOpacity={0.6} strokeWidth={2} />
      <line x1={rx(2026.92)} x2={X1} y1={RY} y2={RY} stroke={COOL} strokeOpacity={0.7} strokeWidth={3.5} strokeDasharray="14 9" />
      {[2015, 2020, 2025, 2030, 2035, 2040].map((y) => <g key={y}><line x1={rx(y)} x2={rx(y)} y1={RY - 8} y2={RY + 8} stroke={MIST} /><text x={rx(y)} y={RY + 40} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={19}>{y}</text></g>)}
      <line x1={rx(2026.92)} x2={rx(2026.92)} y1={RY - 120} y2={RY + 14} stroke={PAPER} strokeOpacity={0.45} />
      {RAIL.map(([y, t1, t2, meas], i) => { const o = meas ? fade(s, 240.4 + i * 0.25, 240.7 + i * 0.25) : fade(s, 245.0, 245.4), x = rx(y), ly = RY - 58 - (i % 4) * 54;
        return <g key={y} opacity={o}><circle cx={x} cy={RY} r={8} fill={meas ? PAPER : '#000'} stroke={meas ? PAPER : COOL} strokeWidth={2.5} />
          <line x1={x} x2={x} y1={RY - 10} y2={ly + 10} stroke={MIST} strokeWidth={1} />
          <text x={x} y={ly - 16} textAnchor="middle" fill={meas ? PAPER : COOL} fontFamily={F_MACHINE} fontSize={19}>{t1}</text>
          <text x={x} y={ly + 4} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={16}>{y === 2035 ? t2 : `${y} · ${t2}`}</text></g>; })}
    </svg>
    <Head t="Resetting cells to a younger state" sub="measured solid · forecast dashed" o={fade(s, 240.2, 240.6) * (1 - photo)} />
    <SimTag at={245.0} />
    <Source t="Fundus photograph: National Eye Institute, NIH, public domain · body schematic · cells: illustrative" under />
  </AbsoluteFill>;
};
void snap; void Says;
