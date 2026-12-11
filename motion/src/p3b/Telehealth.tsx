// L77 "By 2030, anyone with a phone also has access to advanced telehealth, something like a team of world-class specialists with
// unlimited time. They've read the whole medical literature and remember every detail of a person's history." (Review 5, N39:
// no network; telehealth and the literature shown concretely.) A phone consult in code: a parent asks about a child's night-time
// wheeze; a team of AI specialists joins (unlimited time); the literature streams in at the left as PubMed-style records (real
// papers, titles and journals only, abstract text not reproduced); the child's whole history unrolls at the right (warm: a person);
// the answer arrives citing both. Illustrative app and case; the papers are real.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {EMBER, Lab, MIST, PAPER, Source, fade, hash, snap} from './kit';

const useT = (at: number) => useCurrentFrame() / FPS + at;
const COOL = '#9FE8FF', UI = `${F_NARRATOR}, "Noto Sans", sans-serif`;
// real papers (title · journal · year); the three cited ones first
const CITED = [
  {k: '1', t: 'Respiratory syncytial virus bronchiolitis in infancy is an important risk factor for asthma and allergy at age 7', j: 'Am J Respir Crit Care Med', y: '2000', a: 'Sigurs N, et al.'},
  {k: '2', t: 'Atopic dermatitis and the atopic march', j: 'J Allergy Clin Immunol', y: '2003', a: 'Spergel JM, Paller AS.'},
  {k: '3', t: 'Global Strategy for Asthma Management and Prevention, 2024 update', j: 'Global Initiative for Asthma (GINA)', y: '2024', a: 'GINA Science Committee'},
];
const STREAM = [
  ['A Randomized Trial of Intensive versus Standard Blood-Pressure Control', 'N Engl J Med', '2015'],
  ['Highly accurate protein structure prediction with AlphaFold', 'Nature', '2021'],
  ['Single-Dose Tafenoquine to Prevent Relapse of Plasmodium vivax Malaria', 'N Engl J Med', '2019'],
  ['Lecanemab in Early Alzheimer\'s Disease', 'N Engl J Med', '2023'],
  ['Dapagliflozin in Patients with Heart Failure and Reduced Ejection Fraction', 'N Engl J Med', '2019'],
  ['Once-Weekly Semaglutide in Adults with Overweight or Obesity', 'N Engl J Med', '2021'],
  ['Global burden of bacterial antimicrobial resistance in 2019: a systematic analysis', 'Lancet', '2022'],
  ['Four-Month Rifapentine Regimens with or without Moxifloxacin for Tuberculosis', 'N Engl J Med', '2021'],
  ['Large language models encode clinical knowledge', 'Nature', '2023'],
  ['Polypill with or without Aspirin in Persons without Cardiovascular Disease', 'N Engl J Med', '2021'],
  ['Dermatologist-level classification of skin cancer with deep neural networks', 'Nature', '2017'],
  ['Evolocumab and Clinical Outcomes in Patients with Cardiovascular Disease', 'N Engl J Med', '2017'],
];
// the child's record (illustrative): warm, a person's own history
const HIST: {y: string; t: string; cite?: boolean}[] = [
  {y: '2020', t: 'born at 39 weeks, 3.2 kg'},
  {y: '2021', t: 'RSV bronchiolitis · 3 nights in hospital', cite: true},
  {y: '2021', t: 'vaccines up to date'},
  {y: '2022', t: 'eczema, both elbows', cite: true},
  {y: '2023', t: 'egg allergy · skin-prick test'},
  {y: '2024', t: 'ear infection · amoxicillin, no reaction'},
  {y: '2025', t: 'growth: 50th centile'},
  {y: 'family', t: 'father: asthma since childhood', cite: true},
  {y: '2026', t: 'night cough, 3 weeks · wheeze', cite: true},
];
const TEAM = [['Paediatrics', INKS[5]], ['Respiratory', INKS[1]], ['Allergy', INKS[6]], ['Pharmacy', INKS[2]], ['Sleep', INKS[3]], ['Nutrition', COOL]];
const ASK = 'Our daughter is 6. She has coughed at night for three weeks and now she wheezes. What should we do?';
const ANSWER = 'Her RSV at age one, her eczema and her dad\'s asthma all raise the chance that this is asthma [H] [1] [2]. Three weeks of night wheeze should be checked this week: from about age 5 a simple breathing test can confirm it [3]. I\'ve booked a nurse visit tomorrow at 9:40 and sent her record.';

const PX = 745, PY = 92, PW = 430, PH = 900;                               // the phone
const Chip: React.FC<{t: string; on: number}> = ({t, on}) => <span style={{display: 'inline-block', padding: '0 7px', margin: '0 2px', borderRadius: 7, fontFamily: F_MACHINE, fontSize: 17,
  background: on > 0 ? (t === 'H' ? 'rgba(228,108,38,0.22)' : 'rgba(40,150,190,0.20)') : '#E6E8EB', color: t === 'H' ? '#9A3B0E' : '#155A78'}}>{t}</span>;

export const Telehealth: React.FC<{at: number}> = ({at}) => {
  const s = useT(at);
  const ph = snap((s - 69.75) / 0.8);
  const typed = Math.floor(ASK.length * Math.min(1, Math.max(0, (s - 70.9) / 1.6)));
  const sent = s > 72.7, conn = fade(s, 72.9, 73.3);
  const team = (i: number) => snap((s - 74.7 - i * 0.22) / 0.45);
  const unl = fade(s, 76.9, 77.3);
  const lit = fade(s, 78.4, 78.9), hist = fade(s, 80.1, 80.6);
  const ansN = Math.floor(ANSWER.length * Math.min(1, Math.max(0, (s - 80.7) / 1.7)));
  const ans = ANSWER.slice(0, ansN);
  const citeOn = (k: string) => ans.includes(`[${k}]`) ? fade(s, 80.7 + ANSWER.indexOf(`[${k}]`) / ANSWER.length * 1.7, 81.0 + ANSWER.indexOf(`[${k}]`) / ANSWER.length * 1.7) : 0;
  // render the answer with chips for [n]
  const ansParts = ans.split(/(\[[^\]]*\]?)/).map((p, i) => /^\[[^\]]+\]$/.test(p) ? <Chip key={i} t={p.slice(1, -1)} on={1} /> : <span key={i}>{p.replace(/\[[^\]]*$/, '')}</span>);
  const shift = 0;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* left column until the literature arrives: what this is (narrator face), then the team's promise */}
    <Lab x={110} y={400} t="Advanced telehealth" size={44} o={fade(s, 71.9, 72.5) * (1 - fade(s, 77.9, 78.4))} />
    <Lab x={110} y={458} t="on any phone" size={44} o={fade(s, 71.9, 72.5) * (1 - fade(s, 77.9, 78.4))} />
    <Lab x={112} y={530} t="forecast for 2030 · an illustrative consult" size={20} mono c={MIST} o={fade(s, 72.2, 72.7) * (1 - fade(s, 77.9, 78.4))} />
    <Lab x={112} y={566} t="a team of AI specialists · no waiting room" size={20} mono c={COOL} o={fade(s, 74.8, 75.2) * (1 - fade(s, 77.9, 78.4))} />
    {/* the literature: a fast stream of records behind, the three cited ones held in front */}
    <div style={{position: 'absolute', left: 70, top: 92, width: 600, height: 900, opacity: lit, overflow: 'hidden'}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginBottom: 14}}>the medical literature · PubMed alone: over 36 million records</div>
      <div style={{position: 'absolute', left: 0, top: 50, width: 600, height: 520, overflow: 'hidden', maskImage: 'linear-gradient(180deg, transparent 0%, black 14%, black 80%, transparent 100%)'}}>
        {Array.from({length: 14}, (_, i) => {
          const y = ((i * 62 - (s - 78.4) * 260) % (14 * 62) + 14 * 62) % (14 * 62) - 40, p = STREAM[(((i + Math.floor((s - 78.4) * 260 / (14 * 62)) * 3) % STREAM.length) + STREAM.length) % STREAM.length];
          return <div key={i} style={{position: 'absolute', left: 0, top: y, width: 580, fontFamily: UI, color: PAPER, opacity: 0.32 + 0.2 * hash(i, 4)}}>
            <div style={{fontSize: 17, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#C9D8E6'}}>{p[0]}</div>
            <div style={{fontFamily: F_MACHINE, fontSize: 14, color: MIST}}>{p[1]} · {p[2]}</div></div>;
        })}
      </div>
      {CITED.map((c, i) => { const o = fade(s, 79.0 + i * 0.3, 79.4 + i * 0.3), on = citeOn(c.k);
        return <div key={c.k} style={{position: 'absolute', left: 0, top: 590 + i * 104, width: 572, padding: '10px 14px', borderRadius: 8, background: '#F7F5F1', opacity: o,
          transform: `translateY(${(1 - o) * 20}px)`, boxShadow: on > 0 ? `0 0 0 3px ${COOL}, 0 0 22px rgba(159,232,255,${0.5 * on})` : 'none', fontFamily: UI, color: '#1B1D22'}}>
          <div style={{fontSize: 17, fontWeight: 600, color: '#1F4E79', lineHeight: 1.22, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{c.t}</div>
          <div style={{fontFamily: F_MACHINE, fontSize: 14, color: '#5E6670', marginTop: 4}}>{c.a} {c.j}. {c.y}.</div>
          <div style={{position: 'absolute', right: 10, top: 8, fontFamily: F_MACHINE, fontSize: 15, color: '#155A78'}}>[{c.k}]</div>
        </div>; })}
    </div>
    {/* the person's history: warm, a vertical record */}
    <div style={{position: 'absolute', left: 1250, top: 92, width: 600, opacity: hist}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 20, color: MIST, marginBottom: 18}}>her whole history, every detail</div>
      <div style={{position: 'absolute', left: 92, top: 52, width: 2, height: 86 * HIST.length - 40, background: 'rgba(228,108,38,0.5)'}} />
      {HIST.map((h, i) => { const o = fade(s, 80.2 + i * 0.09, 80.5 + i * 0.09), on = h.cite ? citeOn('H') : 0;
        return <div key={i} style={{position: 'absolute', left: 0, top: 40 + i * 86, width: 600, height: 60, opacity: o}}>
          <div style={{position: 'absolute', left: 0, top: 6, width: 76, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 18, color: MIST}}>{h.y}</div>
          <div style={{position: 'absolute', left: 86, top: 9, width: 14, height: 14, borderRadius: 7, background: EMBER}} />
          <div style={{position: 'absolute', left: 116, top: 0, padding: '4px 10px', borderRadius: 6, fontFamily: UI, fontSize: 22, color: PAPER,
            background: on > 0 ? `rgba(228,108,38,${0.28 * on})` : 'transparent', boxShadow: on > 0 ? `0 0 0 2px rgba(228,108,38,${on})` : 'none'}}>{h.t}</div>
        </div>; })}
    </div>
    {/* the phone */}
    <div style={{position: 'absolute', left: PX + shift, top: PY + (1 - ph) * 260, width: PW, height: PH, opacity: ph, borderRadius: 64, background: 'linear-gradient(135deg, #3a3d42, #121315 40%, #26282c)',
      boxShadow: '0 30px 80px rgba(0,0,0,0.8), inset 0 0 0 2px #50545a'}}>
      <div style={{position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, borderRadius: 52, overflow: 'hidden', background: '#F4F2EE', fontFamily: UI, color: '#16181C'}}>
        <div style={{position: 'absolute', left: '50%', top: 12, width: 110, height: 30, marginLeft: -55, borderRadius: 16, background: '#0b0b0c'}} />
        <div style={{position: 'absolute', left: 28, top: 14, fontSize: 19, fontWeight: 600}}>14:26</div>
        <div style={{position: 'absolute', left: 24, top: 62, right: 24, fontSize: 26, fontWeight: 600}}>Consult</div>
        <div style={{position: 'absolute', left: 24, top: 98, right: 24, fontSize: 16, color: '#2E7D5B', opacity: conn}}>● connected · no waiting room</div>
        {/* the team */}
        <div style={{position: 'absolute', left: 20, top: 130, right: 20, height: 150}}>
          {TEAM.map(([n, c], i) => { const u = team(i); if (u <= 0) return null;
            return <div key={n} style={{position: 'absolute', left: (i % 3) * 124, top: Math.floor(i / 3) * 72, width: 116, height: 64, borderRadius: 12, background: '#1C2128', opacity: u,
              transform: `scale(${0.8 + 0.2 * u})`}}>
              <div style={{position: 'absolute', left: 10, top: 12, width: 18, height: 18, borderRadius: 9, background: c as string, boxShadow: `0 0 10px ${c}`}} />
              <div style={{position: 'absolute', left: 10, top: 36, fontSize: 14, color: '#E8EEF4'}}>{n}</div>
              <div style={{position: 'absolute', left: 36, top: 12, fontFamily: F_MACHINE, fontSize: 11, color: '#8FA3B5'}}>AI</div>
            </div>; })}
        </div>
        <div style={{position: 'absolute', left: 24, top: 284, right: 24, fontFamily: F_MACHINE, fontSize: 15, color: '#3B6E8C', opacity: unl}}>6 specialists · time with you: unlimited</div>
        {/* the conversation */}
        {typed > 0 && <div style={{position: 'absolute', right: 20, top: 318, width: 300, padding: '12px 14px', borderRadius: 16, background: sent ? '#F6D9C6' : '#FFFFFF', border: sent ? 'none' : '1.5px solid #CFCBC4', fontSize: 18, lineHeight: 1.3}}>
          {ASK.slice(0, typed)}{!sent && <span style={{opacity: Math.floor(s * 3) % 2}}>|</span>}</div>}
        {ansN > 0 && <div style={{position: 'absolute', left: 20, top: 474, width: 340, padding: '12px 14px', borderRadius: 16, background: '#E3E6EA', fontSize: 18, lineHeight: 1.36}}>{ansParts}</div>}
        {s > 80.2 && ansN === 0 && <div style={{position: 'absolute', left: 20, top: 474, padding: '10px 16px', borderRadius: 16, background: '#E3E6EA', fontSize: 22, letterSpacing: 3}}>{'•••'.slice(0, 1 + Math.floor(s * 4) % 3)}</div>}
        <div style={{position: 'absolute', left: 18, right: 18, bottom: 22, height: 50, borderRadius: 25, background: '#FFFFFF', border: '1.5px solid #D8D4CD', fontSize: 17, color: '#8A8F96', padding: '13px 20px', boxSizing: 'border-box'}}>Ask in any language</div>
      </div>
    </div>
    <Source t="Illustrative app and patient · the papers shown are real (titles and journals) · PubMed: US National Library of Medicine" dark />
  </AbsoluteFill>;
};
