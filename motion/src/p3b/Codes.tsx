// P3B code shots, MINDS style (abstract/Neural.tsx): organic minds in the seven stark inks on black, hairline links forming
// and breaking, bold relay paths, motion that holds then snaps; people are ember. Everything is alive every frame.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoContains, geoEqualEarth} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {rng} from '../abstract/Network';
import {EMBER, MIST, PAPER, fade, snap} from './kit';

const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const useT = (at: number) => useCurrentFrame() / FPS + at;
const Cap: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 64, bottom: 40, fontFamily: F_MACHINE, fontSize: 19, color: MIST, opacity: 0.92}}>{t}</div>;

// real titles of published papers (the literature the specialists have read); streamed, never invented
const TITLES = [
  'Initial sequencing and analysis of the human genome · Nature 2001',
  'A Randomized Trial of Intensive versus Standard Blood-Pressure Control · NEJM 2015',
  'Safety and Efficacy of the BNT162b2 mRNA Covid-19 Vaccine · NEJM 2020',
  'Highly accurate protein structure prediction with AlphaFold · Nature 2021',
  'Prevention of HIV-1 Infection with Early Antiretroviral Therapy · NEJM 2011',
  'Four-Month Rifapentine Regimens with or without Moxifloxacin for Tuberculosis · NEJM 2021',
  'Single-Dose Tafenoquine to Prevent Relapse of Plasmodium vivax Malaria · NEJM 2019',
  'Dermatologist-level classification of skin cancer with deep neural networks · Nature 2017',
  'Lecanemab in Early Alzheimer\'s Disease · NEJM 2023',
  'Rapid Molecular Detection of Tuberculosis and Rifampin Resistance · NEJM 2010',
  'Global burden of bacterial antimicrobial resistance in 2019: a systematic analysis · Lancet 2022',
  'CRISPR-Cas9 Gene Editing for Sickle Cell Disease and β-Thalassemia · NEJM 2021',
  'Large language models encode clinical knowledge · Nature 2023',
  'Once-Weekly Semaglutide in Adults with Overweight or Obesity · NEJM 2021',
  'Treatment of Highly Drug-Resistant Pulmonary Tuberculosis · NEJM 2020',
  'International evaluation of an AI system for breast cancer screening · Nature 2020',
  'Dapagliflozin in Patients with Heart Failure and Reduced Ejection Fraction · NEJM 2019',
  'Neuroprosthesis for Decoding Speech in a Paralyzed Person with Anarthria · NEJM 2021',
  'Walking naturally after spinal cord injury using a brain-spine interface · Nature 2023',
  'Evolocumab and Clinical Outcomes in Patients with Cardiovascular Disease · NEJM 2017',
  'Clinically applicable deep learning for diagnosis and referral in retinal disease · Nature Medicine 2018',
  'Reduction in the Incidence of Type 2 Diabetes with Lifestyle Intervention or Metformin · NEJM 2002',
  'Polypill with or without Aspirin in Persons without Cardiovascular Disease · NEJM 2021',
  'Endometriosis · NEJM 2020',
];

// ---------------- L77 "a team of world-class specialists with unlimited time": minds gather round one person (ember) ----------------
export const Team: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), ref = useRef<HTMLCanvasElement>(null);
  const N = 7, P = {x: W / 2, y: H / 2 + 30};
  const slots = useMemo(() => { const r = rng(311); return Array.from({length: N}, (_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2 + (r() - 0.5) * 0.3, far = 1.0 + r() * 0.25;
    return {a, far, R: i === 0 ? 150 : 95 + r() * 55, seed: 7000 + Math.floor(r() * 1e6), off: r() * 30,
      sx: r() < 0.5 ? -260 - r() * 200 : W + 260 + r() * 200, sy: 100 + r() * (H - 200)}; }); }, []);
  const minds = useMemo(() => slots.map((o) => buildMind(o.seed, Math.round(240 + o.R * 2.4), Math.round(420 + o.R * 4.5), 50, true)), [slots]);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // each mind: the first is already there with the person; the rest arrive on "team" and snap into a ring
    const pos = slots.map((o, i) => {
      const ring = {x: P.x + Math.cos(o.a) * 370 * o.far, y: P.y + Math.sin(o.a) * 300 * o.far};
      if (i === 0) { const u = snap((s - 74.7) / 0.6); return {x: lerp(P.x + 330, ring.x, u), y: lerp(P.y - 40, ring.y, u)}; }
      const u = snap((s - 74.9 - i * 0.12) / 0.55); return {x: lerp(o.sx, ring.x, u), y: lerp(o.sy, ring.y, u)};
    });
    // epochs: hairline links between minds and to the person form and break; one relay hops mind to mind into the person
    const ep = Math.floor(s / 0.7), te = s - ep * 0.7, k = snap(te / 0.17);
    ctx.lineWidth = 1;
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
      if (hash(a * 31 + b, ep) > 0.45) continue;
      ctx.strokeStyle = INKS[Math.floor(hash(a + b, ep) * INKS.length)]; ctx.globalAlpha = 0.45;
      const A = pos[a], B = pos[b]; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (s > 75.6) {
      const hops = [Math.floor(hash(3, ep) * N), Math.floor(hash(5, ep) * N), Math.floor(hash(7, ep) * N)].filter((v, i, arr) => arr.indexOf(v) === i);
      const pts = [...hops.map((h) => pos[h]), P], shown = Math.min(pts.length - 1, Math.floor(te / 0.09));
      ctx.strokeStyle = INKS[1 + (ep % (INKS.length - 1))]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let h = 1; h <= shown; h++) ctx.lineTo(pts[h].x, pts[h].y); ctx.stroke();
      for (let h = 0; h <= shown; h++) ctx.fillRect(pts[h].x - 6, pts[h].y - 6, 12, 12);
    }
    slots.forEach((o, i) => { if (pos[i].x > -400 && pos[i].x < W + 400) drawMind(ctx, minds[i], s - at + o.off, pos[i].x, pos[i].y, o.R * 1.6); });
    // the person: one ember point with a short history line (their record), always breathing
    const br = 1 + 0.06 * Math.sin(s * 2.1);
    ctx.fillStyle = EMBER; ctx.beginPath(); ctx.arc(P.x, P.y, 13 * br, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(228,108,38,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.x, P.y, 26 * br, 0, 7); ctx.stroke();
    // "remember every detail of a person's history": the record unrolls under the person, every entry picked up by a mind
    const hk = snap((s - 80.4) / 1.4);
    if (hk > 0) { ctx.strokeStyle = EMBER; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P.x - 260 * hk, P.y + 70); ctx.lineTo(P.x + 260 * hk, P.y + 70); ctx.stroke();
      for (let i = 0; i < 26; i++) { const x = P.x - 260 + i * 20.8; if (Math.abs(x - P.x) > 260 * hk) continue; ctx.fillStyle = EMBER; ctx.fillRect(x - 2, P.y + 62 - (hash(i, 9) * 14), 4, 8 + hash(i, 9) * 14); } }
  }, [s]); // eslint-disable-line
  // the literature: real titles stream past on both sides, feeding into the ring
  const lit = fade(s, 78.4, 78.9);
  const rows = 9, sp = 70 + 30 * fade(s, 78.4, 82.5);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    {lit > 0 && Array.from({length: rows * 2}, (_, i) => {
      const left = i % 2 === 0, row = Math.floor(i / 2), y = 90 + row * ((H - 180) / (rows - 1));
      const t = TITLES[(i * 7 + Math.floor((s - 78.4) * 1.3 + row)) % TITLES.length];
      const x = ((s - 78.4) * sp * (0.8 + hash(i, 1) * 0.5) + hash(i, 2) * 300) % 700;
      return <div key={i} style={{position: 'absolute', top: y, left: left ? -420 + x : undefined, right: left ? undefined : -420 + x, whiteSpace: 'nowrap',
        fontFamily: F_MACHINE, fontSize: 17, color: PAPER, opacity: lit * (0.35 + hash(i, 3) * 0.35)}}>{t}</div>;
    })}
    <Cap t="Machine specialists in the minds' inks, the person in ember · titles of real published papers" />
  </AbsoluteFill>;
};

// ---------------- L77 wearable trace -> a global sensor network that catches an outbreak (illustrative) ----------------
const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
export const Sensors: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), ref = useRef<HTMLCanvasElement>(null);
  const proj = useMemo(() => geoEqualEarth().fitExtent([[120, 150], [W - 120, H - 110]], {type: 'Sphere'} as any), []);
  const dots = useMemo(() => { const r = rng(91), out: [number, number, number][] = [];
    for (let i = 0; i < 9000 && out.length < 2600; i++) { const lon = r() * 360 - 180, lat = Math.asin(r() * 2 - 1) * 180 / Math.PI; if (lat < -56 || lat > 75) continue;
      if (geoContains(LAND, [lon, lat])) { const p = proj([lon, lat])!; out.push([p[0], p[1], Math.floor(r() * 6) + 1]); } }
    return out; }, [proj]);
  const home = useMemo(() => proj([36.8, -1.3])!, [proj]);                // the person (Nairobi): any place would do
  const hot = useMemo(() => proj([101.7, 3.1])!, [proj]);                 // where the outbreak starts (illustrative)
  // the trace: a nightly reading over twelve months, a slow drift starting in month 3 that a doctor would only see at month 9
  const series = useMemo(() => { const r = rng(5); return Array.from({length: 365}, (_, d) => 58 + Math.sin(d / 9) * 0.8 + (r() - 0.5) * 2.2 + (d > 80 ? Math.pow((d - 80) / 285, 1.6) * 9 : 0)); }, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const z = snap((s - 96.2) / 1.6);                                       // 0 = the trace fills the frame; 1 = the world
    // ---- the world of sensors (fades up as we pull back) ----
    if (z > 0) {
      const ep = Math.floor(s / 0.6), te = s - ep * 0.6;
      for (let i = 0; i < dots.length; i++) { const [x, y, c] = dots[i]; const on = hash(i, ep) < 0.92;
        ctx.globalAlpha = z * (on ? 0.85 : 0.25); ctx.fillStyle = INKS[c]; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); }
      // hairlines between neighbouring sensors, forming and breaking
      ctx.lineWidth = 0.7;
      for (let i = 0; i < dots.length; i += 3) { if (hash(i, ep) > 0.25) continue; const j = (i + 1 + Math.floor(hash(i, ep + 1) * 6)) % dots.length;
        const [x1, y1, c] = dots[i], [x2, y2] = dots[j]; if (Math.hypot(x2 - x1, y2 - y1) > 60) continue;
        ctx.globalAlpha = z * 0.4; ctx.strokeStyle = INKS[c]; const k = snap(te / 0.17); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // the outbreak: first cases (ember) appear, then the network flags them inside a week
      const o = s - 98.4;
      if (o > 0) { const r = rng(17); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 26, b = i * 0.08; if (o < b) continue;
          ctx.fillStyle = EMBER; ctx.fillRect(hot[0] + Math.cos(a) * d - 3, hot[1] + Math.sin(a) * d - 3, 6, 6); }
        const f = snap((o - 0.9) / 0.3);
        if (f > 0) { ctx.strokeStyle = INKS[1]; ctx.lineWidth = 3; ctx.strokeRect(hot[0] - 44 * f, hot[1] - 44 * f, 88 * f, 88 * f);
          // relay: the flag goes out across the network in hops
          const hops = [[hot[0], hot[1]], proj([77.2, 28.6])!, proj([28, -26])!, proj([2.3, 48.9])!, proj([-74, 40.7])!];
          const shown = Math.min(hops.length - 1, Math.floor((o - 0.9) / 0.12)); ctx.beginPath(); ctx.moveTo(hops[0][0], hops[0][1]);
          for (let h = 1; h <= shown; h++) ctx.lineTo(hops[h][0], hops[h][1]); ctx.stroke(); ctx.fillStyle = INKS[1]; for (let h = 1; h <= shown; h++) ctx.fillRect(hops[h][0] - 6, hops[h][1] - 6, 12, 12); } }
    }
    // ---- the person's trace, shrinking into their dot ----
    const box = {x: lerp(160, home[0] - 4, z), y: lerp(300, home[1] - 4, z), w: lerp(W - 320, 8, z), h: lerp(460, 8, z)};
    ctx.save(); ctx.globalAlpha = 1 - z * 0.999;
    const days = Math.min(365, Math.max(2, Math.floor(((s - 88.6) / 5.4) * 280)));
    const xp = (d: number) => box.x + (d / 365) * box.w, yp = (v: number) => box.y + box.h - ((v - 50) / 22) * box.h;
    ctx.strokeStyle = 'rgba(107,85,70,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(box.x, box.y + box.h); ctx.lineTo(box.x + box.w, box.y + box.h); ctx.stroke();
    ctx.strokeStyle = EMBER; ctx.lineWidth = 2.5; ctx.beginPath();
    const dmax = s > 93.2 ? Math.min(365, days + (s - 93.2) * 60) : days;
    for (let d = 0; d < dmax; d++) { const x = xp(d), y = yp(series[d]); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    // flag (machine, ink): at day 100, "months before"; the appointment (where a doctor would have seen it) at day 300
    if (s > 93.2) { const k = snap((s - 93.2) / 0.3); ctx.strokeStyle = INKS[1]; ctx.lineWidth = 3; ctx.strokeRect(xp(100) - 30 * k, yp(series[100]) - 30 * k, 60 * k, 60 * k); }
    if (s > 94.9) { const k = snap((s - 94.9) / 0.3); ctx.strokeStyle = PAPER; ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xp(300), box.y + box.h); ctx.lineTo(xp(300), box.y + box.h - box.h * k); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    // the person on the world map
    if (z > 0.3) { ctx.fillStyle = EMBER; ctx.beginPath(); ctx.arc(home[0], home[1], 7, 0, 7); ctx.fill(); }
  }, [s, dots, home, hot, proj, series]);
  const z = snap((s - 96.2) / 1.6), a = 1 - fade(s, 96.2, 96.8);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
    <div style={{position: 'absolute', left: 160, top: 228, fontFamily: F_MACHINE, fontSize: 24, color: MIST, opacity: a}}>one person · resting heart rate, every night for a year</div>
    <div style={{position: 'absolute', left: 160 + (100 / 365) * (W - 320) - 40, top: 790, fontFamily: F_MACHINE, fontSize: 24, color: INKS[1], opacity: a * fade(s, 93.3, 93.6)}}>flagged · month 3</div>
    <div style={{position: 'absolute', left: 160 + (300 / 365) * (W - 320) - 40, top: 790, fontFamily: F_MACHINE, fontSize: 24, color: PAPER, opacity: a * fade(s, 95.0, 95.3)}}>next appointment · month 10</div>
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 56, color: PAPER, opacity: fade(s, 99.4, 99.8) * z}}>first cases · flagged on day 5</div>
    <Cap t="Illustrative: no real patient or outbreak · machine in ink, people in ember" />
  </AbsoluteFill>;
};
