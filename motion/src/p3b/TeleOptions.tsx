// L77 telehealth: three single-frame design options for Geoff (Review 6, P3B v03 notes). Stills only (compositions TELE-OPT-A/B/C in
// p3b/entry.tsx, one frame each); the film keeps the current Telehealth.tsx shot until one is picked. docs/telehealth_options.md.
//   A  The literature, all of it: 36 million records as a field of fields; the few that matter to this child lift out and are cited
//      in the consult on the phone; her history along the bottom.
//   B  The subtle trend across sources: one person's records from the GP, the lab, the pharmacy and a watch, aligned in time. Every
//      value sits inside its normal range; the AI reads the drift common to all of them: early kidney decline, months early.
//   C  The thing a person would miss in a test: a 12-lead ECG that reads normal, and the AI's reading of a weak heart pump
//      (the Mayo AI-ECG, Attia et al., Nature Medicine 2019), with the echo booked.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {EMBER, MIST, PAPER, hash, useCanvas} from './kit';

const COOL = '#9FE8FF', UI = `${F_NARRATOR}, "Noto Sans", sans-serif`;
const Title: React.FC<{t: string; sub: string}> = ({t, sub}) => <div style={{position: 'absolute', left: 110, top: 56}}>
  <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 52, color: PAPER}}>{t}</div>
  <div style={{fontFamily: F_MACHINE, fontSize: 21, color: MIST, marginTop: 6}}>{sub}</div></div>;
const Tag: React.FC = () => <div style={{position: 'absolute', right: 64, top: 50, fontFamily: F_MACHINE, fontSize: 20, letterSpacing: '0.18em', color: 'rgba(230,225,216,0.85)'}}>– – SIMULATION</div>;

// ------------------------------------------------ A ------------------------------------------------
const FIELDS: [string, number, number, number][] = [['cardiology', 330, 330, 1.2], ['oncology', 610, 290, 1.5], ['neurology', 860, 380, 1.0], ['infectious disease', 300, 600, 1.1],
  ['paediatrics', 600, 560, 0.9], ['respiratory', 820, 640, 0.8], ['allergy & immunology', 700, 790, 0.7], ['genetics', 420, 830, 0.9], ['pharmacology', 970, 520, 0.8], ['public health', 180, 450, 0.7]];
const CITE = [['RSV bronchiolitis in infancy is an important risk factor for asthma and allergy at age 7', 'Sigurs N, et al. Am J Respir Crit Care Med. 2000', 760, 650],
  ['Atopic dermatitis and the atopic march', 'Spergel JM, Paller AS. J Allergy Clin Immunol. 2003', 690, 760], ['Global Strategy for Asthma Management and Prevention, 2024', 'GINA Science Committee. 2024', 860, 610]];
export const OptA: React.FC = () => {
  const canvas = useCanvas((ctx) => {
    for (let i = 0; i < 60000; i++) {                                         // one point = 600 papers
      const f = FIELDS[Math.floor(hash(i, 1) * FIELDS.length)], r = Math.sqrt(-2 * Math.log(Math.max(1e-6, hash(i, 2)))) * 62 * f[3], a = hash(i, 3) * 6.283;
      const x = f[1] + Math.cos(a) * r * 1.3, y = f[2] + Math.sin(a) * r;
      const rel = (f[0] === 'respiratory' || f[0] === 'allergy & immunology' || f[0] === 'paediatrics') && hash(i, 4) < 0.012;
      ctx.fillStyle = rel ? COOL : `rgba(200,205,214,${0.18 + 0.2 * hash(i, 5)})`; ctx.fillRect(x, y, rel ? 2.6 : 1.4, rel ? 2.6 : 1.4);
    }
  }, []);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    {FIELDS.map(([n, x, y]) => <div key={n} style={{position: 'absolute', left: x - 80, top: y - 14, width: 160, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 17, color: PAPER, textShadow: '0 1px 4px #000'}}>{n}</div>)}
    <Title t="It has read all of it" sub="the medical literature · 36 million records (PubMed) · one dot = 600 papers" />
    {/* the cited papers, lifted out toward the phone */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {CITE.map(([, , x, y], i) => <line key={i} x1={x as number} y1={y as number} x2={1170} y2={330 + i * 118} stroke={COOL} strokeOpacity={0.5} strokeWidth={1.2} />)}
    </svg>
    {CITE.map(([t, a], i) => <div key={i} style={{position: 'absolute', left: 1170, top: 280 + i * 118, width: 300, padding: '8px 12px', borderRadius: 8, background: '#F7F5F1', fontFamily: UI, color: '#1B1D22', boxShadow: `0 0 0 2px ${COOL}`}}>
      <div style={{fontSize: 15, fontWeight: 600, color: '#1F4E79', lineHeight: 1.2}}>{t}</div><div style={{fontFamily: F_MACHINE, fontSize: 12, color: '#5E6670', marginTop: 4}}>{a}</div></div>)}
    {/* the phone: the answer, citing them */}
    <div style={{position: 'absolute', left: 1510, top: 150, width: 330, height: 680, borderRadius: 50, background: 'linear-gradient(135deg, #3a3d42, #121315 40%, #26282c)', boxShadow: 'inset 0 0 0 2px #50545a'}}>
      <div style={{position: 'absolute', inset: 11, borderRadius: 40, overflow: 'hidden', background: '#F4F2EE', fontFamily: UI, color: '#16181C'}}>
        <div style={{position: 'absolute', left: 20, top: 40, fontSize: 21, fontWeight: 600}}>Consult · Amira, 6</div>
        <div style={{position: 'absolute', left: 20, top: 72, fontSize: 13, color: '#2E7D5B'}}>● 6 AI specialists · no waiting room</div>
        <div style={{position: 'absolute', right: 14, top: 104, width: 220, padding: '9px 11px', borderRadius: 14, background: '#F6D9C6', fontSize: 14, lineHeight: 1.3}}>She has coughed at night for three weeks and now she wheezes.</div>
        <div style={{position: 'absolute', left: 14, top: 196, width: 262, padding: '9px 11px', borderRadius: 14, background: '#E3E6EA', fontSize: 14, lineHeight: 1.36}}>Her RSV at age one, her eczema and her dad's asthma all point to asthma [1][2]. From age 5 a breathing test can confirm it [3]. Nurse visit booked: tomorrow 9:40.</div>
      </div></div>
    {/* her history */}
    <div style={{position: 'absolute', left: 110, top: 900 - 70, width: 1000, fontFamily: F_MACHINE, fontSize: 16, color: PAPER}}>
      <div style={{color: MIST, marginBottom: 8}}>her whole history, every detail</div>
      <div style={{display: 'flex', gap: 10}}>{[['2021', 'RSV · 3 nights in hospital'], ['2022', 'eczema'], ['2023', 'egg allergy'], ['family', 'father: asthma'], ['2026', 'night cough · wheeze']].map(([y, t]) =>
        <div key={t} style={{padding: '5px 9px', borderRadius: 6, background: 'rgba(228,108,38,0.22)', border: `1.5px solid ${EMBER}`}}><span style={{color: MIST}}>{y} </span>{t}</div>)}</div></div>
    <Tag />
  </AbsoluteFill>;
};

// ------------------------------------------------ B ------------------------------------------------
// 18 months, monthly; values inside each normal range, with a shared slow drift (kidney function falling)
type Ser = {name: string; src: string; unit: string; lo: number; hi: number; y0: number; y1: number; v: (m: number) => number; sparse?: number[]};
const M = 18;
const SER: Ser[] = [
  {name: 'eGFR (kidney filtering)', src: 'lab · GP', unit: 'mL/min', lo: 60, hi: 120, y0: 50, y1: 125, v: (m) => 104 - 0.62 * m + 3 * (hash(m, 1) - 0.5), sparse: [0, 6, 12, 17]},
  {name: 'urine albumin (ACR)', src: 'lab · GP', unit: 'mg/g', lo: 0, hi: 30, y0: 0, y1: 40, v: (m) => 8 + 0.95 * m + 2 * (hash(m, 2) - 0.5), sparse: [0, 12, 17]},
  {name: 'blood pressure, systolic', src: 'pharmacy cuff · home', unit: 'mmHg', lo: 90, hi: 130, y0: 85, y1: 145, v: (m) => 118 + 0.5 * m + 4 * (hash(m, 3) - 0.5)},
  {name: 'night-time waking to urinate', src: 'watch · sleep', unit: 'per night', lo: 0, hi: 2, y0: 0, y1: 3, v: (m) => 0.4 + 0.07 * m + 0.25 * (hash(m, 4) - 0.5)},
  {name: 'resting heart rate', src: 'watch', unit: 'bpm', lo: 50, hi: 80, y0: 45, y1: 90, v: (m) => 64 + 0.32 * m + 2 * (hash(m, 5) - 0.5)},
  {name: 'ibuprofen bought', src: 'pharmacy', unit: 'packs / month', lo: 0, hi: 4, y0: 0, y1: 5, v: (m) => 1 + 0.12 * m + 0.6 * (hash(m, 6) - 0.5)},
];
export const OptB: React.FC = () => {
  const X0 = 520, X1 = 1250, RH = 112, Y0 = 200, xp = (m: number) => X0 + (m / (M - 1)) * (X1 - X0);
  return <AbsoluteFill style={{background: '#06090D'}}>
    <Title t="Every value normal. Together, a warning." sub="one person's records from the GP, the lab, the pharmacy and her watch · Jan 2031 – Jun 2032" />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {SER.map((s, i) => { const top = Y0 + i * RH, h = RH - 30, yp = (v: number) => top + h - ((v - s.y0) / (s.y1 - s.y0)) * h;
        const ms = s.sparse ?? Array.from({length: M}, (_, m) => m), pts = ms.map((m) => [xp(m), yp(s.v(m))]);
        const a = yp(s.v(0)), b = yp(s.v(M - 1));
        return <g key={s.name}>
          <rect x={X0} y={yp(s.hi)} width={X1 - X0} height={yp(s.lo) - yp(s.hi)} fill="rgba(46,156,120,0.13)" />
          <line x1={X0} x2={X1} y1={top + h} y2={top + h} stroke="#2a3038" />
          <path d={pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x},${y}`).join('')} fill="none" stroke={PAPER} strokeOpacity={0.75} strokeWidth={1.8} />
          {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={s.sparse ? 5 : 3} fill={PAPER} />)}
          <line x1={X0} x2={X1} y1={a} y2={b} stroke={COOL} strokeWidth={3} strokeDasharray="14 9" />
          <text x={X0 - 20} y={top + 22} textAnchor="end" fill={PAPER} fontFamily={F_MACHINE} fontSize={19}>{s.name}</text>
          <text x={X0 - 20} y={top + 46} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={15}>{s.src} · {s.unit}</text>
          <text x={X1 + 14} y={yp((s.lo + s.hi) / 2) + 5} fill="#2E9C78" fontFamily={F_MACHINE} fontSize={14}>normal</text>
        </g>; })}
      {['Jan 2031', 'Jul 2031', 'Jan 2032', 'Jun 2032'].map((t, i) => <text key={t} x={xp([0, 6, 12, 17][i])} y={Y0 + SER.length * RH} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={16}>{t}</text>)}
    </svg>
    {/* the finding */}
    <div style={{position: 'absolute', left: 1360, top: 220, width: 470, padding: '20px 22px', borderRadius: 10, background: 'rgba(159,232,255,0.08)', border: `1.5px solid ${COOL}`, fontFamily: F_MACHINE, color: PAPER}}>
      <div style={{fontSize: 16, color: COOL, letterSpacing: '0.1em'}}>AI · ACROSS 6 SOURCES</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, marginTop: 10, lineHeight: 1.15}}>Early kidney decline, likely</div>
      <div style={{fontSize: 16, color: MIST, marginTop: 14, lineHeight: 1.5}}>eGFR −11 in 18 months · albumin rising · BP up 9 mmHg · waking at night more · daily ibuprofen. Each value is still in range, so no single visit would flag it.</div>
      <div style={{fontSize: 16, marginTop: 16, lineHeight: 1.5}}>→ stop ibuprofen; repeat urine test<br />→ GP visit booked: Thu 14 Jun, 10:20</div>
      <div style={{fontSize: 14, color: MIST, marginTop: 14}}>basis: KDIGO 2024 CKD guideline; 214 studies on NSAIDs and kidney function</div>
    </div>
    <div style={{position: 'absolute', left: 1360, top: 650, width: 470, fontFamily: F_MACHINE, fontSize: 15, color: MIST, lineHeight: 1.5}}>green bands: normal ranges · white: her values · dashed: the drift the AI reads across all six</div>
    <Tag />
  </AbsoluteFill>;
};

// ------------------------------------------------ C ------------------------------------------------
const g = (x: number, m: number, s: number) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
const beat = (p: number, amp: number, t: number) => amp * (0.1 * g(p, 0.16, 0.025) - 0.1 * g(p, 0.255, 0.008) + 1.0 * g(p, 0.28, 0.011) - 0.25 * g(p, 0.305, 0.01)) + t * g(p, 0.52, 0.05);
const LEADS: [string, number, number][] = [['I', 0.6, 0.18], ['aVR', -0.5, -0.12], ['V1', -0.7, 0.06], ['V4', 1.1, 0.12], ['II', 0.9, 0.2], ['aVL', 0.3, 0.08], ['V2', -0.4, 0.14], ['V5', 1.0, 0.13],
  ['III', 0.4, 0.06], ['aVF', 0.6, 0.12], ['V3', 0.5, 0.16], ['V6', 0.8, 0.1]];
export const OptC: React.FC = () => {
  const PX0 = 110, PY0 = 190, PW = 1180, PH = 620, mm = PW / 250;                // 10 s at 25 mm/s on the paper
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#FBEDEC'; ctx.fillRect(PX0, PY0, PW, PH);
    for (let x = 0; x <= PW; x += mm) { ctx.strokeStyle = Math.round(x / mm) % 5 === 0 ? 'rgba(220,90,90,0.55)' : 'rgba(230,140,140,0.28)'; ctx.lineWidth = Math.round(x / mm) % 5 === 0 ? 1.1 : 0.6; ctx.beginPath(); ctx.moveTo(PX0 + x, PY0); ctx.lineTo(PX0 + x, PY0 + PH); ctx.stroke(); }
    for (let y = 0; y <= PH; y += mm) { ctx.strokeStyle = Math.round(y / mm) % 5 === 0 ? 'rgba(220,90,90,0.55)' : 'rgba(230,140,140,0.28)'; ctx.lineWidth = Math.round(y / mm) % 5 === 0 ? 1.1 : 0.6; ctx.beginPath(); ctx.moveTo(PX0, PY0 + y); ctx.lineTo(PX0 + PW, PY0 + y); ctx.stroke(); }
    // AI saliency: soft cool glow where the model looks (QRS-T of the chest leads V1-V6)
    for (let col = 2; col < 4; col++) for (let row = 0; row < 3; row++) for (let n = 0; n < 4; n++) {
      const sec = 0.86 * (n + 0.3), x = PX0 + col * PW / 4 + (sec - col * 2.5) * mm * 25; if (x < PX0 + col * PW / 4 || x > PX0 + (col + 1) * PW / 4 - 20) continue;
      const cy = PY0 + 70 + row * 120, gr = ctx.createRadialGradient(x + 12, cy, 3, x + 12, cy, 46); gr.addColorStop(0, 'rgba(50,160,230,0.5)'); gr.addColorStop(1, 'rgba(50,160,230,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 40, cy - 50, 110, 100); }
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    LEADS.forEach(([, amp, t], i) => { const col = i % 4, row = Math.floor(i / 4), x0 = PX0 + col * PW / 4, y0 = PY0 + 70 + row * 120; ctx.beginPath();
      for (let x = 0; x < PW / 4 - 6; x++) { const sec = (col * 2.5) + x / (mm * 25), p = (sec / 0.86) % 1; const y = y0 - 10 * mm * 0.5 * beat(p, amp, t) + 0.6 * (hash(i * 1000 + x, 3) - 0.5); x ? ctx.lineTo(x0 + x, y) : ctx.moveTo(x0 + x, y); } ctx.stroke(); });
    ctx.beginPath(); for (let x = 0; x < PW; x++) { const p = ((x / (mm * 25)) / 0.86) % 1, y = PY0 + 560 - 10 * mm * 0.5 * beat(p, 0.9, 0.2); x ? ctx.lineTo(PX0 + x, y) : ctx.moveTo(PX0 + x, y); } ctx.stroke();
  }, []);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    {LEADS.map(([n], i) => <div key={n} style={{position: 'absolute', left: PX0 + (i % 4) * PW / 4 + 8, top: PY0 + 22 + Math.floor(i / 4) * 120, fontFamily: F_MACHINE, fontSize: 15, color: '#333'}}>{n}</div>)}
    <div style={{position: 'absolute', left: PX0 + 8, top: PY0 + 512, fontFamily: F_MACHINE, fontSize: 15, color: '#333'}}>II</div>
    <div style={{position: 'absolute', left: PX0, top: PY0 - 34, fontFamily: F_MACHINE, fontSize: 17, color: MIST}}>12-lead ECG · 25 mm/s · 10 mm/mV · recorded at a village pharmacy, sent from a phone</div>
    <Title t="Normal to the eye. Not to the AI." sub="the AI-ECG: a weak heart pump read from an ordinary ECG" />
    <div style={{position: 'absolute', left: 1350, top: 200, width: 480, fontFamily: F_MACHINE, color: PAPER}}>
      <div style={{padding: '14px 18px', borderRadius: 10, border: '1.5px solid #5a5a5a', background: 'rgba(255,255,255,0.04)'}}>
        <div style={{fontSize: 15, color: MIST, letterSpacing: '0.1em'}}>STANDARD READ</div>
        <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, marginTop: 6}}>Sinus rhythm, 70 bpm</div>
        <div style={{fontSize: 16, color: MIST, marginTop: 4}}>no acute changes · "normal ECG"</div></div>
      <div style={{padding: '14px 18px', borderRadius: 10, border: `1.5px solid ${COOL}`, background: 'rgba(159,232,255,0.08)', marginTop: 18}}>
        <div style={{fontSize: 15, color: COOL, letterSpacing: '0.1em'}}>AI READ</div>
        <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 30, marginTop: 6, lineHeight: 1.15}}>Weak heart pump likely</div>
        <div style={{fontSize: 16, color: PAPER, marginTop: 6}}>ejection fraction under 40% · probability 0.86</div>
        <div style={{fontSize: 15, color: MIST, marginTop: 10, lineHeight: 1.45}}>blue: where the model looked · no symptoms yet, months before breathlessness</div>
        <div style={{fontSize: 16, marginTop: 12, lineHeight: 1.5}}>→ heart ultrasound booked: Tue 10:20, district hospital</div></div>
      <div style={{fontSize: 14, color: MIST, marginTop: 16, lineHeight: 1.5}}>method: Attia et al., Nature Medicine 2019 (AI-ECG, AUC 0.93) · Yao et al., Nature Medicine 2021 (EAGLE trial)</div>
    </div>
    <Tag />
  </AbsoluteFill>;
};
