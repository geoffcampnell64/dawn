// L77 telehealth = options A + B combined (Geoff, 11 Dec; docs/telehealth_options.md "Chosen: A+B"). One shot in a clinical UI
// language (cool-grey ground, white panels, lab-report type, real units and reference ranges), under:
//   "By 2030, anyone with a phone also has access to advanced telehealth,"   -> the phone: a patient asks about waking at night to pee
//   "something like a team of world-class specialists with unlimited time."  -> six AI specialists join; each takes one of her six
//                                                                               records, and each record's latest value reads IN RANGE
//   "They've read the whole medical literature"                               -> journal pages stream and zoom out to PubMed's 36 million+
//                                                                               records; the papers that match her records light up; three
//                                                                               lift out as real citations [1][2][3] and dock on her records
//   "and remember every detail of a person's history."                        -> 18 months of history unroll in all six (every point inside its
//                                                                               green normal band); the AI's dashed trend runs the same way in
//                                                                               all six; on "history": the finding (early kidney decline, likely),
//                                                                               the advice and a booked GP visit, on the board and on the phone.
// Runs on LIVE time (kit useLive + time wl) so it follows the L77 take word by word. Illustrative app and patient; the papers and the
// guideline are real (titles and citations only). Machine = cool (the AI's blue); the patient's own values are ink, her name warm.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_ARCHIVE, F_MACHINE, F_NARRATOR, FPS} from '../lib/theme';
import {SimTag} from '../lib/SimTag';
import {EMBER, Source, fade, hash, smooth, snap, u01, useCanvas, useLive} from './kit';
import {wl} from './time';

// ---- clinical palette
const BG = '#E9EDF1', CARD = '#FFFFFF', RULE = '#D3DAE2', INK = '#17202A', INK2 = '#5B6875', INK3 = '#8D99A6';
const OK = '#1E7A4F', OK_BG = '#E2F2E9', BAND = 'rgba(46,160,105,0.13)', AI = '#1D6FD1', AI_BG = '#E6F0FC';
const UI = '"Inter", sans-serif';

// ---- her six records: 18 months, Jan 2031 - Jun 2032. Every value inside its reference range; a shared slow drift.
type Rec = {src: string; who: string; name: string; unit: string; ref: string; lo: number; hi: number; y0: number; y1: number;
  a: number; b: number; nz: number; ms?: number[]; dp: number; delta: string};
const M = 18;
const RECS: Rec[] = [
  {src: 'BLOOD TEST · GP SURGERY LAB', who: 'Kidney', name: 'eGFR · kidney filtering rate', unit: 'mL/min/1.73 m²', ref: 'ref ≥ 90', lo: 90, hi: 125, y0: 76, y1: 116,
    a: 104, b: 92, nz: 1.2, ms: [0, 6, 12, 17], dp: 0, delta: '−12 in 18 months'},
  {src: 'URINE TEST · GP SURGERY LAB', who: 'Urology', name: 'urine albumin-to-creatinine ratio', unit: 'mg/g', ref: 'ref < 30', lo: 0, hi: 30, y0: 0, y1: 40,
    a: 8, b: 26, nz: 1.5, ms: [0, 6, 12, 17], dp: 0, delta: '×3 in 18 months'},
  {src: 'HOME BLOOD-PRESSURE CUFF', who: 'Heart', name: 'blood pressure, systolic · monthly mean', unit: 'mmHg', ref: 'ref < 130', lo: 90, hi: 130, y0: 104, y1: 140,
    a: 118, b: 128, nz: 1.8, dp: 0, delta: '+10 mmHg'},
  {src: 'WATCH · SLEEP', who: 'Sleep', name: 'night-time trips to the toilet', unit: 'per night', ref: 'ref < 2', lo: 0, hi: 2, y0: 0, y1: 2.8,
    a: 0.4, b: 1.6, nz: 0.12, dp: 1, delta: '×4 in 18 months'},
  {src: 'WATCH · HEART', who: 'GP', name: 'resting heart rate', unit: 'bpm', ref: 'ref 50–80', lo: 50, hi: 80, y0: 50, y1: 88,
    a: 63, b: 70, nz: 1.0, dp: 0, delta: '+7 bpm'},
  {src: 'PHARMACY RECORD', who: 'Medicines', name: 'ibuprofen 200 mg · days used a month', unit: 'days', ref: 'label limit ≤ 10', lo: 0, hi: 10, y0: 0, y1: 13,
    a: 3, b: 9, nz: 0.8, dp: 0, delta: '3 → 9 days a month'},
];
const val = (r: Rec, m: number, i: number) => r.a + (r.b - r.a) * (m / (M - 1)) + r.nz * 2 * (hash(m, 40 + i) - 0.5) * (m === M - 1 || m === 0 ? 0.3 : 1);
const fmtV = (r: Rec, v: number) => v.toFixed(r.dp);
const MONTHS = ['Jan 2031', 'Jun 2032'];

// ---- the literature: real papers (titles and citations only; abstracts are not reproduced)
const CITED = [
  {k: '1', j: 'Kidney International · 2024;105(4S):S117–S314', t: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease', a: 'KDIGO CKD Work Group', dock: [0, 1]},
  {k: '2', j: 'Family Practice · 2013;30(3):247–255', t: 'Non-steroidal anti-inflammatory drugs and chronic kidney disease progression: a systematic review', a: 'Nderitu P, Doos L, Jones PW, Davies SJ, Kadam UT', dock: [5]},
  {k: '3', j: 'The Lancet · 2010;375(9731):2073–2081', t: 'Association of estimated glomerular filtration rate and albuminuria with all-cause and cardiovascular mortality in general population cohorts', a: 'Chronic Kidney Disease Prognosis Consortium', dock: [1, 2]},
];
const TITLES: [string, string][] = [
  ['Dapagliflozin in Patients with Chronic Kidney Disease', 'N Engl J Med · 2020'],
  ['Empagliflozin in Patients with Chronic Kidney Disease', 'N Engl J Med · 2023'],
  ['A Randomized Trial of Intensive versus Standard Blood-Pressure Control', 'N Engl J Med · 2015'],
  ['Canagliflozin and Renal Outcomes in Type 2 Diabetes and Nephropathy', 'N Engl J Med · 2019'],
  ['Global, regional, and national burden of chronic kidney disease, 1990–2017', 'Lancet · 2020'],
  ['Highly accurate protein structure prediction with AlphaFold', 'Nature · 2021'],
  ['Lecanemab in Early Alzheimer’s Disease', 'N Engl J Med · 2023'],
  ['Once-Weekly Semaglutide in Adults with Overweight or Obesity', 'N Engl J Med · 2021'],
  ['Large language models encode clinical knowledge', 'Nature · 2023'],
  ['Evolocumab and Clinical Outcomes in Patients with Cardiovascular Disease', 'N Engl J Med · 2017'],
  ['Four-Month Rifapentine Regimens with or without Moxifloxacin for Tuberculosis', 'N Engl J Med · 2021'],
  ['Dermatologist-level classification of skin cancer with deep neural networks', 'Nature · 2017'],
];
const JCOL = ['#A3262E', '#D9682B', '#1D4F91', '#2E7D4F', '#6B3FA0', '#0E7C86', '#5B6875'];

// ---- layout
const PH_X = 110, PH_Y = 176, PH_W = 390, PH_H = 730;                     // the phone (bottom 906: above the subtitle band)
const BX = 560, BY = 176, BW = 1280, BH = 730;                            // the board (her records / the literature)
const PW = 624, PHh = 224, GX = 32, GY = 29;
const panelXY = (i: number) => [BX + (i % 2) * (PW + GX), BY + Math.floor(i / 2) * (PHh + GY)] as const;

// the literature wall: journal pages that stream up and zoom out from readable to a texture of millions; matches light up
const drawWall = (ctx: CanvasRenderingContext2D, t: number, c0: number, lit: number) => {
  const u = Math.max(0, t - c0), k = 1 / (1 + 2.27 * Math.pow(u, 2.79));          // tile scale: readable ~0.4 s, then 0.45 at 0.8 s, 0.15 at 1.4 s
  const TW = 168 * k, TH = 222 * k, P = 182 * k, scroll = u * 150 + u * u * 90;
  ctx.fillStyle = BG; ctx.fillRect(BX, BY, BW, BH);
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip();
  const cx = BX + BW / 2, cy = BY + BH / 2;
  const cols = Math.ceil(BW / P / 2) + 1, rows = Math.ceil(BH / P / 2) + 2;
  const sc = scroll / P, r0 = Math.floor(sc);
  for (let c = -cols; c <= cols; c++) for (let rr = -rows; rr <= rows; rr++) {
    const row = rr + r0, x = cx + c * P - TW / 2, y = cy + (row - sc) * P - TH / 2;
    if (x > BX + BW || x + TW < BX || y > BY + BH || y + TH < BY) continue;
    const id = (c + 4000) * 7919 + row, hit = hash(id, 9) < 0.035;
    ctx.fillStyle = CARD; ctx.fillRect(x, y, TW, TH);
    if (k > 0.3) { ctx.strokeStyle = RULE; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, TW - 1, TH - 1); }
    ctx.fillStyle = JCOL[Math.floor(hash(id, 3) * JCOL.length)]; ctx.fillRect(x, y, TW, Math.max(1, 5 * k));
    if (k > 0.55) {                                                        // readable: a real title, the journal, an abstract block
      const T = TITLES[Math.abs(id) % TITLES.length];
      ctx.fillStyle = INK; ctx.font = `600 ${13 * k}px ${UI}`;
      const words = T[0].split(' '); let line = '', ly = y + 26 * k, n = 0;
      for (const wd of words) { const tt = line ? `${line} ${wd}` : wd; if (ctx.measureText(tt).width > TW - 20 * k && line) { ctx.fillText(line, x + 10 * k, ly); ly += 16 * k; line = wd; n++; if (n > 3) break; } else line = tt; }
      if (n <= 3) ctx.fillText(line, x + 10 * k, ly);
      ctx.fillStyle = INK3; ctx.font = `400 ${10 * k}px ${UI}`; ctx.fillText(T[1], x + 10 * k, ly + 18 * k);
      ctx.fillStyle = '#C8D0D8';
      for (let j = 0; j < 7; j++) ctx.fillRect(x + 10 * k, ly + (32 + j * 12) * k, (TW - 20 * k) * (j === 6 ? 0.55 : 0.92 + 0.08 * hash(id, j)), 4 * k);
      if (hash(id, 11) < 0.4) { ctx.fillStyle = '#EEF2F6'; ctx.fillRect(x + 10 * k, y + TH - 62 * k, TW - 20 * k, 50 * k); ctx.strokeStyle = '#9FB3C8'; ctx.lineWidth = 1.2 * k; ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const px = x + 14 * k + j * (TW - 28 * k) / 10, py = y + TH - 20 * k - 30 * k * hash(id, 20 + j); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    } else {                                                               // too small to read: grey text lines only
      ctx.fillStyle = '#B9C3CD'; const nl = k > 0.25 ? 9 : 4;
      for (let j = 0; j < nl; j++) ctx.fillRect(x + TW * 0.08, y + TH * (0.14 + j * 0.8 / nl), TW * (j < 2 ? 0.84 : 0.8), Math.max(0.8, TH * 0.022));
    }
    if (hit && lit > 0) { ctx.globalAlpha = lit; ctx.strokeStyle = AI; ctx.lineWidth = Math.max(1.4, 3 * k); ctx.strokeRect(x - 1, y - 1, TW + 2, TH + 2);
      ctx.fillStyle = 'rgba(29,111,209,0.18)'; ctx.fillRect(x, y, TW, TH); ctx.globalAlpha = 1; }
  }
  ctx.restore();
};

const Bubble: React.FC<{side: 'l' | 'r'; top: number; o: number; bg: string; children: React.ReactNode; w?: number}> = ({side, top, o, bg, children, w = 290}) =>
  <div style={{position: 'absolute', [side === 'r' ? 'right' : 'left']: 16, top, width: w, padding: '11px 13px', borderRadius: 16, background: bg, fontSize: 16.5, lineHeight: 1.36,
    color: INK, opacity: o, transform: `translateY(${(1 - o) * 10}px)`}}>{children}</div>;
const Cite: React.FC<{k: string}> = ({k}) => <span style={{display: 'inline-block', padding: '0 6px', margin: '0 1px', borderRadius: 6, background: AI_BG, color: AI, fontFamily: F_MACHINE, fontSize: 13}}>{k}</span>;

export const Telehealth: React.FC<{at: number}> = () => {
  const t = useLive(), t0 = t - useCurrentFrame() / FPS;
  const c = (word: string, n = 1) => wl('L77', word, n);
  const cBy = c('By'), cAny = c('anyone'), cSome = c('something'), cSpec = c('specialists'), cUnl = c('unlimited'), cThey = c("They've"), cLit = c('literature'),
    cRem = c('remember'), cDet = c('detail'), cHist = c('history.');
  // phases
  const head = fade(t, cBy - 0.15, cBy + 0.3), phone = snap((t - (cBy - 0.2)) / 0.7);
  const ASK = 'I’ve started waking up two or three times a night to pee. Is that just my age?';
  const typed = Math.floor(ASK.length * u01(t, cAny - 0.1, cAny + 1.3)), sent = t > cAny + 1.4;
  const team = (i: number) => snap((t - (cSome + i * 0.16)) / 0.4), unl = fade(t, cUnl - 0.05, cUnl + 0.35);
  const board = fade(t, cSpec - 0.35, cSpec + 0.1) * (1 - fade(t, cThey - 0.12, cThey + 0.12)) + fade(t, cRem - 0.2, cRem + 0.15);
  const panelIn = (i: number) => snap((t - (cSpec - 0.35 + i * 0.12)) / 0.4);
  const wall = fade(t, cThey - 0.12, cThey + 0.12) * (1 - fade(t, cRem - 0.2, cRem + 0.1));
  const lit = fade(t, cLit - 0.5, cLit - 0.1);                               // the matches light up
  const lift = (j: number) => snap((t - (cLit + 0.15 + j * 0.1)) / 0.35);      // three papers lift out, readable
  const dock = smooth(u01(t, cRem - 0.25, cRem + 0.35));                    // ... and fly onto her records as [1][2][3]
  const unroll = smooth(u01(t, cRem, cRem + 0.8));                          // 18 months of history, back from the latest value
  const trend = smooth(u01(t, cDet - 0.1, cDet + 0.55)), find = snap((t - (cHist - 0.1)) / 0.45);
  const count = Math.round(36.2e6 * smooth(u01(t, cThey, cLit + 0.3)) / 1000) * 1000;
  const matched = Math.round(1284 * smooth(u01(t, cLit - 0.5, cLit + 0.2)));
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, 1920, 1080);
    if (wall > 0) { ctx.globalAlpha = wall; drawWall(ctx, t, cThey - 0.12, lit); ctx.globalAlpha = 1; }
  }, [t]);
  const ans = fade(t, cHist + 0.15, cHist + 0.5);
  return <AbsoluteFill style={{background: BG, overflow: 'hidden', fontFamily: UI}}>
    {canvas}
    {/* title, top-left */}
    <div style={{position: 'absolute', left: 110, top: 52, opacity: head}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 48, color: INK}}>Advanced telehealth</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 19, color: INK2, marginTop: 4}}>on any phone · forecast for 2030 · an illustrative patient</div>
    </div>
    {/* the literature: what it is and how much */}
    <div style={{position: 'absolute', left: BX, top: 146, width: BW, display: 'flex', justifyContent: 'space-between', fontFamily: F_MACHINE, fontSize: 19, color: INK2, opacity: wall}}>
      <span>the medical literature · PubMed records read: <span style={{color: INK, fontVariantNumeric: 'tabular-nums'}}>{count.toLocaleString('en-US')}</span></span>
      <span style={{color: AI, opacity: lit}}>matched to her records: <span style={{fontVariantNumeric: 'tabular-nums'}}>{matched.toLocaleString('en-US')}</span> papers</span>
    </div>
    {/* the three papers, lifted out and readable; then they fly to her records */}
    {CITED.map((p, j) => { const o = lift(j) * (1 - dock) * (wall > 0 || dock < 1 ? 1 : 0); if (o <= 0.01) return null;
      const [dx, dy] = panelXY(p.dock[0]), x = 800 + (dx + PW - 120 - 800) * dock, y = 300 + j * 150 + (dy + 12 - 300 - j * 150) * dock, k = 1 - 0.8 * dock;
      return <div key={p.k} style={{position: 'absolute', left: x, top: y, width: 800, transform: `scale(${(0.9 + 0.1 * lift(j)) * k})`, transformOrigin: '0 0', opacity: o,
        background: CARD, borderRadius: 6, borderLeft: `5px solid ${AI}`, boxShadow: '0 10px 30px rgba(23,32,42,0.18)', padding: '14px 18px 14px 18px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F_MACHINE, fontSize: 14, color: INK2}}><span>{p.j}</span><span style={{color: AI}}>[{p.k}]</span></div>
        <div style={{fontFamily: F_ARCHIVE, fontStyle: 'italic', fontSize: 23, lineHeight: 1.22, color: INK, marginTop: 6}}>{p.t}</div>
        <div style={{fontSize: 14, color: INK2, marginTop: 6}}>{p.a}</div>
      </div>; })}
    {/* her six records */}
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, board)}}>
      {RECS.map((r, i) => { const [x, y] = panelXY(i), o = panelIn(i), hot = trend;
        const sx0 = x + 300, sx1 = x + PW - 26, sy0 = y + 50, sy1 = y + 176;
        const X = (m: number) => sx0 + (m / (M - 1)) * (sx1 - sx0), Y = (v: number) => sy1 - ((Math.min(r.y1, Math.max(r.y0, v)) - r.y0) / (r.y1 - r.y0)) * (sy1 - sy0);
        const ms = r.ms ?? Array.from({length: M}, (_, m) => m), show = ms.filter((m) => m >= (M - 1) * (1 - unroll) - 0.01);
        const pts = show.map((m) => [X(m), Y(val(r, m, i))]), last = val(r, M - 1, i);
        const ta = Y(r.a), tb = Y(r.b), tx = sx0 + (sx1 - sx0) * trend;
        const cites = CITED.filter((p) => p.dock.includes(i));
        return <div key={i} style={{position: 'absolute', left: x, top: y + (1 - o) * 16, width: PW, height: PHh, opacity: o, background: CARD, borderRadius: 6,
          boxShadow: hot > 0 ? `0 0 0 ${1 + 1.5 * hot}px rgba(29,111,209,${0.25 + 0.75 * hot})` : `0 0 0 1px ${RULE}`}}>
          <div style={{position: 'absolute', left: 18, top: 13, fontFamily: F_MACHINE, fontSize: 13, letterSpacing: '0.08em', color: INK2}}>{r.src}</div>
          <div style={{position: 'absolute', right: 16, top: 10, display: 'flex', gap: 6, alignItems: 'center'}}>
            {cites.map((p) => <span key={p.k} style={{opacity: dock, fontFamily: F_MACHINE, fontSize: 13, color: AI, background: AI_BG, borderRadius: 5, padding: '1px 6px'}}>[{p.k}]</span>)}
            <span style={{fontSize: 12.5, color: AI, background: AI_BG, borderRadius: 10, padding: '2px 9px', opacity: fade(t, cSpec + i * 0.12, cSpec + 0.3 + i * 0.12)}}>● {r.who} AI · reading</span>
          </div>
          <div style={{position: 'absolute', left: 18, top: 40, width: 270, fontSize: 17, fontWeight: 600, color: INK, lineHeight: 1.2}}>{r.name}</div>
          <div style={{position: 'absolute', left: 18, top: 94, fontSize: 44, fontWeight: 500, color: INK, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{fmtV(r, last)}
            <span style={{fontSize: 16, fontWeight: 400, color: INK2, marginLeft: 8}}>{r.unit}</span></div>
          <div style={{position: 'absolute', left: 18, top: 152, fontFamily: F_MACHINE, fontSize: 14, color: INK2}}>{r.ref}</div>
          <div style={{position: 'absolute', left: 18, top: 178, fontFamily: F_MACHINE, fontSize: 13, fontWeight: 500, letterSpacing: '0.06em', color: OK, background: OK_BG, borderRadius: 4, padding: '3px 8px'}}>✓ IN RANGE</div>
          <svg width={PW} height={PHh} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} viewBox={`${x} ${y} ${PW} ${PHh}`}>
            <rect x={sx0} y={Y(r.hi)} width={sx1 - sx0} height={Y(r.lo) - Y(r.hi)} fill={BAND} />
            <line x1={sx0} x2={sx1} y1={sy1} y2={sy1} stroke={RULE} />
            <text x={(sx0 + sx1) / 2} y={sy1 + 18} textAnchor="middle" fill={OK} fontFamily={F_MACHINE} fontSize={12}>green = normal range</text>
            {MONTHS.map((mm, k) => <text key={mm} x={k ? sx1 : sx0} y={sy1 + 18} textAnchor={k ? 'end' : 'start'} fill={INK3} fontFamily={F_MACHINE} fontSize={12} opacity={k ? 1 : unroll}>{mm}</text>)}
            {pts.length > 1 && <path d={pts.map(([px, py], k) => `${k ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join('')} fill="none" stroke="#3A4A5C" strokeWidth={1.6} />}
            {pts.map(([px, py], k) => <circle key={k} cx={px} cy={py} r={r.ms ? 4.5 : 3} fill={INK} />)}
            {unroll < 0.05 && <text x={sx1 - 10} y={Y(last) - 12} textAnchor="end" fill={INK2} fontFamily={F_MACHINE} fontSize={12}>latest</text>}
            {trend > 0 && <line x1={sx0} y1={ta} x2={tx} y2={ta + (tb - ta) * trend} stroke={AI} strokeWidth={2.6} strokeDasharray="9 6" />}
            {trend > 0.9 && <text x={sx0 + 6} y={tb > ta ? sy1 - 8 : sy0 + 12} fill={AI} fontFamily={F_MACHINE} fontSize={13} opacity={fade(t, cDet + 0.4, cDet + 0.7)}>{r.delta}</text>}
          </svg>
        </div>; })}
    </div>
    {/* the finding, on "history" */}
    <AbsoluteFill style={{background: 'rgba(233,237,241,0.55)', opacity: find}} />
    <div style={{position: 'absolute', left: 820, top: 300, width: 760, padding: '22px 28px 20px', background: CARD, borderRadius: 8, borderLeft: `6px solid ${AI}`,
      boxShadow: '0 18px 50px rgba(23,32,42,0.22)', opacity: find, transform: `translateY(${(1 - find) * 18}px)`}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 14, letterSpacing: '0.1em', color: AI}}>AI FINDING · ACROSS HER 6 RECORDS + THE LITERATURE</div>
      <div style={{fontSize: 38, fontWeight: 600, color: INK, marginTop: 8, lineHeight: 1.1}}>Early kidney decline, likely</div>
      <div style={{fontSize: 19, color: '#3A4754', marginTop: 10, lineHeight: 1.4}}>Every value is still in its normal range, so no single visit would flag it. All six are drifting the same way.</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 16, color: INK, marginTop: 14, lineHeight: 1.6}}>→ stop ibuprofen; paracetamol for pain [2]<br />→ repeat urine albumin in 4 weeks [1]<br />→ GP visit booked: Thursday 10:20</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 13, color: INK3, marginTop: 12}}>[1] KDIGO 2024 · [2] Nderitu et al. 2013 · [3] CKD Prognosis Consortium 2010</div>
    </div>
    {/* the phone */}
    <div style={{position: 'absolute', left: PH_X, top: PH_Y + (1 - phone) * 200, width: PH_W, height: PH_H, opacity: phone, borderRadius: 58, background: 'linear-gradient(135deg, #43474d, #16171a 40%, #2b2d31)',
      boxShadow: '0 24px 60px rgba(23,32,42,0.35), inset 0 0 0 2px #5a5e64'}}>
      <div style={{position: 'absolute', inset: 12, borderRadius: 47, overflow: 'hidden', background: '#F7F8FA'}}>
        <div style={{position: 'absolute', left: '50%', top: 11, width: 100, height: 28, marginLeft: -50, borderRadius: 15, background: '#0b0b0c'}} />
        <div style={{position: 'absolute', left: 26, top: 14, fontSize: 16, fontWeight: 600, color: INK}}>10:42</div>
        <div style={{position: 'absolute', left: 20, top: 56, right: 20, display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 34, height: 34, borderRadius: 17, background: AI, color: '#fff', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>+</div>
          <div><div style={{fontSize: 20, fontWeight: 600, color: INK}}>Care team</div>
            <div style={{fontSize: 12.5, color: OK}}>● connected · no waiting room</div></div>
        </div>
        <div style={{position: 'absolute', left: 16, right: 16, top: 104, height: 1, background: RULE}} />
        {/* the team: six AI specialists */}
        <div style={{position: 'absolute', left: 16, top: 114, right: 16, height: 120}}>
          {RECS.map((r, i) => { const u = team(i); if (u <= 0) return null;
            return <div key={r.who} style={{position: 'absolute', left: (i % 3) * 112, top: Math.floor(i / 3) * 54, width: 106, height: 46, borderRadius: 10, background: AI_BG, opacity: u, transform: `scale(${0.85 + 0.15 * u})`}}>
              <div style={{position: 'absolute', left: 8, top: 9, width: 28, height: 28, borderRadius: 14, background: AI, color: '#fff', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>AI</div>
              <div style={{position: 'absolute', left: 42, top: 14, fontSize: 13, fontWeight: 500, color: INK}}>{r.who}</div></div>; })}
        </div>
        <div style={{position: 'absolute', left: 18, top: 232, fontFamily: F_MACHINE, fontSize: 13, color: AI, opacity: unl}}>6 specialists · time with you: unlimited</div>
        {/* the conversation */}
        {typed > 0 && <Bubble side="r" top={262} o={1} bg={sent ? '#FBE3D2' : '#FFFFFF'}>{ASK.slice(0, typed)}{!sent && <span style={{opacity: Math.floor(t * 3) % 2}}>|</span>}
          <div style={{fontSize: 12, color: EMBER, marginTop: 4, opacity: sent ? 1 : 0}}>Ruth, 58</div></Bubble>}
        <Bubble side="l" top={392} o={fade(t, cThey - 0.1, cThey + 0.2) * (1 - ans)} bg="#EDF1F5" w={300}>
          <span style={{fontFamily: F_MACHINE, fontSize: 13.5, color: INK2}}>{t < cRem - 0.1 ? 'reading the medical literature …' : 'reading your 6 records, 18 months …'}</span></Bubble>
        <Bubble side="l" top={392} o={ans} bg="#EDF1F5" w={318}>Probably not just age. Your kidney results are slowly drifting, though each is still normal <Cite k="1" /><Cite k="3" />.
          Please stop the ibuprofen <Cite k="2" />. I’ve booked your GP for Thursday 10:20.</Bubble>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 20, height: 46, borderRadius: 23, background: '#FFFFFF', border: `1.5px solid ${RULE}`, fontSize: 15, color: INK3, padding: '13px 18px', boxSizing: 'border-box'}}>Ask in any language</div>
      </div>
    </div>
    <SimTag at={cBy - t0} light />
    <Source dark w={900} t="Illustrative app and patient · papers real: KDIGO 2024 · Nderitu et al. 2013 · CKD Prognosis Consortium 2010 · record count: PubMed (US NLM)" />
  </AbsoluteFill>;
};
