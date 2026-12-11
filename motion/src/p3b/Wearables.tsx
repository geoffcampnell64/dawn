// L77 "By the mid-2030s, small wearable sensors track a person's health continuously and flag trouble months before it would have
// shown up at an appointment." (Review 5, N40: many realistic body signals, not one; wearing one is a choice.) A watch and a skin
// patch drawn in code (health sensing switched on by the wearer), nine live traces with realistic shapes (ECG PQRST, PPG pulse,
// heart rate, SpO2, respiration, skin temperature, continuous glucose with meals, HRV, sleep stages). Then one of them, fasting
// glucose, is re-plotted over a year: a slow drift flagged at month 3, the next routine appointment at month 10. Illustrative person.
// Body signals warm (a person); the machine's flag cool.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {EMBER, MIST, PAPER, Source, fade, hash, snap, useCanvas, useLive} from './kit';
import {wl} from './time';

// v07 (Geoff 11 Dec: "slower, hold the payoff longer"): cued on the LIVE L77 words (not the v03 warp), each beat slower, and the shot
// now runs on ~1.8 s into "Sensors that read the genetic material ..." (cut moved in P3B.tsx: WEAR_END) so the early flag holds ~4 s,
// with a "7 months earlier" span from the flag to the routine check-up as the payoff.
const C_DEV = wl('L77', 'mid-twenty') - 0.25, C_ON = wl('L77', 'wear'), C_ROWS = wl('L77', 'sensor'), C_Z = wl('L77', 'flags') - 0.35,
  C_YR = C_Z + 0.45, YR_DUR = 2.6, C_APPT = wl('L77', 'appointment.'), C_GAP = C_APPT + 0.55;
const D_FLAG = 91, D_APPT = 304;
const yearHead = (L: number) => Math.min(364, Math.max(0, (L - C_YR) / YR_DUR) * 364);
const COOL = '#9FE8FF', AMBER = '#F2A541', ROSE = '#E8837A', GOLD = '#D9B26F';
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const g = (x: number, m: number, w: number) => Math.exp(-((x - m) * (x - m)) / (2 * w * w));
// one heartbeat (phase 0..1): P, Q, R, S, T
const ecg = (p: number) => 0.12 * g(p, 0.16, 0.025) - 0.12 * g(p, 0.255, 0.008) + 1.0 * g(p, 0.28, 0.011) - 0.25 * g(p, 0.305, 0.01) + 0.28 * g(p, 0.52, 0.045);
const ppg = (p: number) => { const q = (p - 0.3 + 1) % 1; return 0.95 * g(q, 0.12, 0.07) + 0.35 * g(q, 0.36, 0.06) + 0.02; };
type Row = {name: string; val: (s: number) => string; span: string; col: string; f: (x: number, s: number) => number; lo: number; hi: number; step?: boolean};
const HR = 64;
const ROWS: Row[] = [
  {name: 'ECG', val: () => `${HR} bpm`, span: '6 s', col: EMBER, lo: -0.35, hi: 1.05, f: (x, s) => { const tt = s - (1 - x) * 6; return ecg(((tt * HR / 60) % 1 + 1) % 1); }},
  {name: 'pulse (PPG)', val: () => 'wrist', span: '6 s', col: AMBER, lo: 0, hi: 1.05, f: (x, s) => { const tt = s - (1 - x) * 6; return ppg(((tt * HR / 60) % 1 + 1) % 1) * (1 + 0.08 * Math.sin(tt * 1.6)); }},
  {name: 'respiration', val: () => '14 / min', span: '1 min', col: GOLD, lo: -1.1, hi: 1.1, f: (x, s) => { const tt = s * 0.25 - (1 - x) * 60; return Math.sin(tt / 60 * 14 * 2 * Math.PI) * (0.85 + 0.1 * Math.sin(tt * 0.13)); }},
  {name: 'SpO₂', val: () => '97 %', span: '1 h', col: PAPER, lo: 92, hi: 100, f: (x, s) => 97 + 0.6 * Math.sin(x * 40 + s * 0.3) * hash(Math.floor(x * 90), 3) - (hash(Math.floor(x * 30), 7) > 0.93 ? 1.2 : 0)},
  {name: 'heart rate', val: () => `${HR} bpm`, span: '24 h', col: EMBER, lo: 45, hi: 120, f: (x) => { const h = x * 24; return 56 + (h > 7 && h < 23 ? 14 : 0) + 6 * Math.sin(h * 1.3) + (h > 17.5 && h < 18.4 ? 48 * Math.sin((h - 17.5) / 0.9 * Math.PI) : 0) + 4 * (hash(Math.floor(x * 300), 1) - 0.5); }},
  {name: 'skin temperature', val: () => '33.8 °C', span: '24 h', col: ROSE, lo: 31.5, hi: 35.5, f: (x) => { const h = x * 24; return 33.4 + 0.8 * Math.cos((h - 4) / 24 * 2 * Math.PI) + 0.12 * Math.sin(h * 5); }},
  {name: 'glucose (CGM)', val: () => '5.6 mmol/L', span: '24 h', col: AMBER, lo: 3.5, hi: 9.5, f: (x) => { const h = x * 24; return 5.0 + 2.6 * g(h, 8.4, 0.55) * (h > 7.8 ? 1 : 0.3) + 2.1 * g(h, 13.3, 0.6) + 2.9 * g(h, 19.6, 0.7) + 0.15 * Math.sin(h * 3); }},
  {name: 'HRV (RMSSD)', val: () => '48 ms', span: '14 nights', col: EMBER, lo: 25, hi: 70, f: (x) => 48 + 6 * Math.sin(x * 9) + 18 * (hash(Math.floor(x * 14), 5) - 0.5), step: true},
  {name: 'sleep stages', val: () => '7 h 20', span: '1 night', col: PAPER, lo: 0, hi: 3.4, step: true,
    f: (x) => { const k = Math.floor(x * 46); const cyc = (k % 12) / 12; return x < 0.03 || x > 0.97 ? 3 : cyc < 0.15 ? 1.6 : cyc < 0.45 ? (x < 0.5 ? 0.2 : 0.9) : cyc < 0.8 ? 1.4 : 2.4; }},
];
const MEALS = [[8.4, 'breakfast'], [13.3, 'lunch'], [19.6, 'dinner']] as [number, string][];
// a year of nightly fasting glucose (mmol/L): steady, then a slow drift from month 2
const YEAR = Array.from({length: 365}, (_, d) => 5.0 + 0.16 * Math.sin(d / 11) + 0.22 * (hash(d, 77) - 0.5) + (d > 55 ? Math.pow((d - 55) / 310, 1.35) * 1.45 : 0));

const DX0 = 640, DX1 = 1830, RY0 = 150, RH = 80;                         // v07: rows 80 px apart, the last trace clears the subtitle band
export const Wearables: React.FC<{at: number}> = () => {
  const s = useLive();                                              // live P3B seconds
  const on = fade(s, C_ON - 0.1, C_ON + 0.4);                       // "anyone who wants one can wear": the wearer switches sensing on
  const rows = (i: number) => snap((s - C_ROWS - i * 0.2) / 0.5);
  const z = snap((s - C_Z) / 1.2);                                  // "flags trouble months before": glucose takes the frame
  const yr = fade(s, C_YR, C_YR + 0.6);
  const tFlag = C_YR + YR_DUR * D_FLAG / 364;                       // the year line reaches month 3 and is flagged there
  const flag = snap((s - tFlag) / 0.4), appt = snap((s - C_APPT) / 0.5), gap = snap((s - C_GAP) / 0.9);
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ROWS.forEach((r, i) => {
      const a = rows(i) * (i === 6 ? 1 : 1 - z); if (a <= 0) return;
      // the glucose row moves into the big frame
      const y0 = i === 6 ? lerp(RY0 + i * RH, 300, z) : RY0 + i * RH, hh = i === 6 ? lerp(RH - 22, 460, z) : RH - 22;
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(107,85,70,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(DX0, y0 + hh + 6); ctx.lineTo(DX1, y0 + hh + 6); ctx.stroke();
      if (i === 6 && yr > 0) { ctx.globalAlpha = a * (1 - yr); }
      const N = 600, wipe = Math.min(1, (s - C_ROWS - i * 0.2) / 1.2);
      ctx.strokeStyle = r.col; ctx.lineWidth = i < 2 ? 2.4 : 2; ctx.beginPath();
      for (let k = 0; k <= N * wipe; k++) {
        const x = k / N, v = r.f(x, s), X = DX0 + x * (DX1 - DX0), Y = y0 + hh - (v - r.lo) / (r.hi - r.lo) * hh;
        if (r.step && k > 0) { const pv = r.f((k - 1) / N, s), PY = y0 + hh - (pv - r.lo) / (r.hi - r.lo) * hh; ctx.lineTo(X, PY); }
        k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      }
      ctx.stroke();
      if (i === 6) MEALS.forEach(([h]) => { const X = DX0 + h / 24 * (DX1 - DX0); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(X, y0 + hh + 6, 4, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
    });
    // the year view
    if (yr > 0) {
      const y0 = 300, hh = 460, lo = 4.4, hi = 7.0, X = (d: number) => DX0 + d / 364 * (DX1 - DX0), Y = (v: number) => y0 + hh - (v - lo) / (hi - lo) * hh;
      ctx.globalAlpha = yr;
      ctx.strokeStyle = 'rgba(245,230,222,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(DX0, Y(6.1)); ctx.lineTo(DX1, Y(6.1)); ctx.stroke();      // WHO impaired fasting glucose from 6.1
      for (let m = 0; m <= 12; m++) { ctx.beginPath(); ctx.moveTo(X(m * 30.4), y0 + hh + 6); ctx.lineTo(X(m * 30.4), y0 + hh + 14); ctx.stroke(); }
      const dmax = yearHead(s);
      ctx.strokeStyle = AMBER; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let d = 0; d <= dmax; d++) { d ? ctx.lineTo(X(d), Y(YEAR[d])) : ctx.moveTo(X(d), Y(YEAR[d])); }
      ctx.stroke();
      if (flag > 0) { const d = D_FLAG, pulse = 1 + 0.06 * Math.sin((s - tFlag) * 3.2) * Math.min(1, (s - tFlag) / 0.6);
        ctx.strokeStyle = COOL; ctx.lineWidth = 3; const r = 46 * flag * pulse; ctx.strokeRect(X(d) - r, Y(YEAR[d]) - r, 2 * r, 2 * r);
        ctx.fillStyle = COOL; ctx.beginPath(); ctx.arc(X(d), Y(YEAR[d]), 6 * flag, 0, 7); ctx.fill();
        ctx.globalAlpha = yr * 0.35 * flag; ctx.fillRect(X(d) - 1, Y(YEAR[d]) + r, 2, y0 + hh + 6 - Y(YEAR[d]) - r); ctx.globalAlpha = yr; }
      if (appt > 0) { const d = D_APPT; ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(d), y0 + hh + 6); ctx.lineTo(X(d), y0 + hh + 6 - (hh + 6) * appt); ctx.stroke(); }
      // the payoff: the span the early flag gains, month 3 -> month 10, drawn back from the check-up to the flag
      if (gap > 0) {
        const gy = 338, xa = X(D_FLAG), xb = X(D_APPT), xg = xb + (xa - xb) * gap;
        ctx.strokeStyle = COOL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xb, gy); ctx.lineTo(xg, gy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xb, gy - 10); ctx.lineTo(xb, gy + 10); ctx.stroke();
        if (gap > 0.95) { ctx.beginPath(); ctx.moveTo(xa + 16, gy - 10); ctx.lineTo(xa, gy); ctx.lineTo(xa + 16, gy + 10); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
  }, [s]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    {/* the devices: a watch and a skin patch, drawn in code; sensing switched on by the wearer */}
    <div style={{position: 'absolute', left: 120, top: 250, opacity: fade(s, C_DEV, C_DEV + 0.6) * (1 - 0.6 * z)}}>
      <div style={{position: 'absolute', left: 60, top: -60, width: 150, height: 470, borderRadius: 40, background: 'linear-gradient(90deg, #1d1f22, #34373b 50%, #1a1b1d)'}} />
      <div style={{position: 'absolute', left: 18, top: 70, width: 234, height: 270, borderRadius: 62, background: 'linear-gradient(140deg, #8d939a, #3b3f44 45%, #6c7178)', boxShadow: '0 18px 50px rgba(0,0,0,0.7)'}}>
        <div style={{position: 'absolute', left: 12, top: 12, right: 12, bottom: 12, borderRadius: 52, background: '#050607', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontFamily: F_NARRATOR, fontSize: 40, color: PAPER}}>09:41</div>
          <div style={{position: 'absolute', left: 22, right: 22, top: 104, fontFamily: F_NARRATOR, fontSize: 17, color: '#C9CED6'}}>Health sensing</div>
          <div style={{position: 'absolute', right: 22, top: 102, width: 50, height: 28, borderRadius: 14, background: on > 0.5 ? '#2E9C78' : '#3a3d42'}}>
            <div style={{position: 'absolute', top: 3, left: 3 + 22 * on, width: 22, height: 22, borderRadius: 11, background: '#F4F4F0'}} /></div>
          <div style={{position: 'absolute', left: 22, right: 22, top: 146, fontFamily: F_MACHINE, fontSize: 14, color: '#8FA3B5', opacity: on}}>your choice · off any time</div>
          <div style={{position: 'absolute', left: 22, top: 182, fontFamily: F_MACHINE, fontSize: 22, color: EMBER, opacity: on}}>♥ {HR}</div>
        </div>
      </div>
      {/* the glucose patch (CGM): a small disc worn on the upper arm */}
      <div style={{position: 'absolute', left: 300, top: 160, width: 112, height: 112, borderRadius: 56, background: 'radial-gradient(circle at 40% 35%, #f4f2ee, #c8c5bf 70%, #9d9a94)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', opacity: fade(s, C_ON + 0.2, C_ON + 0.6)}}>
        <div style={{position: 'absolute', left: 46, top: 46, width: 20, height: 20, borderRadius: 10, background: '#8d8a84'}} /></div>
      <div style={{position: 'absolute', left: 16, top: 400, width: 420, fontFamily: F_MACHINE, fontSize: 20, color: MIST, opacity: fade(s, C_ON + 0.2, C_ON + 0.6)}}>a watch and a glucose patch · worn by choice</div>
    </div>
    {/* row labels: name left of each trace, value and time span */}
    {ROWS.map((r, i) => { const a = rows(i) * (1 - z); return a <= 0 ? null : <React.Fragment key={r.name}>
      <div style={{position: 'absolute', left: DX0, top: RY0 + i * RH - 20, fontFamily: F_MACHINE, fontSize: 18, color: r.col, opacity: a}}>{r.name} <span style={{color: MIST}}>· {r.val(s)}</span></div>
      <div style={{position: 'absolute', right: W - DX1, top: RY0 + i * RH - 20, fontFamily: F_MACHINE, fontSize: 16, color: MIST, opacity: a}}>{r.span}</div></React.Fragment>; })}
    <div style={{position: 'absolute', left: DX0, top: 92, fontFamily: F_MACHINE, fontSize: 20, color: MIST, opacity: rows(0) * (1 - z)}}>one person, measured continuously</div>
    {/* the year view's labels */}
    <div style={{position: 'absolute', left: DX0, top: 232, fontFamily: F_MACHINE, fontSize: 22, color: AMBER, opacity: yr}}>fasting glucose, every night for a year</div>
    <div style={{position: 'absolute', left: DX0 + 8, top: 300 + 460 - (6.1 - 4.4) / 2.6 * 460 - 32, width: 520, fontFamily: F_MACHINE, fontSize: 18, color: MIST, opacity: yr}}>6.1 mmol/L · where prediabetes begins (WHO)</div>
    <div style={{position: 'absolute', left: DX0 + 91 / 364 * (DX1 - DX0) - 80, top: 300 + 460 + 26, fontFamily: F_MACHINE, fontSize: 24, color: COOL, opacity: flag}}>flagged · month 3</div>
    <div style={{position: 'absolute', left: DX0 + D_FLAG / 364 * (DX1 - DX0) + 20, top: 268, fontFamily: F_NARRATOR, fontSize: 40, fontWeight: 500, color: COOL, opacity: fade(s, C_GAP + 0.6, C_GAP + 1.1), whiteSpace: 'nowrap'}}>7 months earlier</div>
    <div style={{position: 'absolute', right: W - (DX0 + 304 / 364 * (DX1 - DX0)) - 60, top: 300 + 460 + 26, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 24, color: PAPER, opacity: appt, whiteSpace: 'nowrap'}}>next routine check-up · month 10</div>
    <Source t="Illustrative person and devices · signal shapes typical of real recordings · threshold: WHO impaired fasting glucose, 6.1 mmol/L" dark />
  </AbsoluteFill>;
};
