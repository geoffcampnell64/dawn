// P2-030b · L53 "A lab can already prove a model passed an agreed test without revealing the model itself." (span 111.95 -> 117.45)
// One simple picture, a beat per phrase: "a lab … a model": a closed box (the model, machine = cool), shut and locked;
// "prove … agreed test": the agreed test (people = warm) feeds in on a hairline; "passed": a PASSED stamp lands on the box's
// face; "without revealing the model itself": the box stays shut, its contents marked not revealed, and a proof slip goes out
// to the other side, checked. Illustrative (cryptographic proofs, e.g. zero-knowledge proofs).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, Head, Lab, MIST, STEEL_D, WHITE, cue, smooth, snap, u01, useT} from './kit';

const AT = 111.95;
const B = {x: 820, y: 360, s: 340, d: 110};      // the box: front face (x, y, side), depth offset

export const Proof: React.FC = () => {
  const t = useT(AT);
  const cLab = cue('L53', 'lab'), cProve = cue('L53', 'prove'), cModel = cue('L53', 'model', 2), cPassed = cue('L53', 'passed'),
    cAgreed = cue('L53', 'agreed'), cWithout = cue('L53', 'without'), cItself = cue('L53', 'itself');
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const box = a(cLab - 0.5, 0.6), test = a(cProve - 0.1, 0.5), feed = smooth(u01(t, cAgreed - 0.1, cAgreed + 0.6));
  const stamp = snap(u01(t, cPassed, cPassed + 0.22)), shut = a(cWithout - 0.1), slip = smooth(u01(t, cItself - 0.3, cItself + 0.5));
  const {x, y, s, d} = B;
  const face = `M ${x} ${y} h ${s} v ${s} h ${-s} Z`, top = `M ${x} ${y} l ${d} ${-d * 0.6} h ${s} l ${-d} ${d * 0.6} Z`, side = `M ${x + s} ${y} l ${d} ${-d * 0.6} v ${s} l ${-d} ${d * 0.6} Z`;
  const TC = {x: 170, y: 420, w: 400, h: 230};
  const SL = {x: 1430, y: 470};
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {/* the model: a closed box (cool), shut */}
      <g opacity={box}>
        <path d={top} fill="#0f1720" stroke={INKS[1]} strokeWidth={2} />
        <path d={side} fill="#0a1016" stroke={INKS[1]} strokeWidth={2} />
        <path d={face} fill="#0d141b" stroke={INKS[1]} strokeWidth={2.4} />
        {/* the lock on the face */}
        <g transform={`translate(${x + s / 2} ${y + s - 62})`}><rect x={-18} y={-6} width={36} height={28} fill="none" stroke={INKS[1]} strokeWidth={2} /><path d="M -11 -6 v -10 a 11 11 0 0 1 22 0 v 10" fill="none" stroke={INKS[1]} strokeWidth={2} /></g>
      </g>
      {/* the agreed test feeds in (people: warm) */}
      {test > 0 && <g opacity={test} transform={`translate(${-60 * (1 - test)} 0)`}>
        <rect x={TC.x} y={TC.y} width={TC.w} height={TC.h} fill="#120c09" stroke={EMB.hot} strokeWidth={2} />
        {Array.from({length: 6}, (_, k) => <g key={k}><rect x={TC.x + 24} y={TC.y + 76 + k * 24} width={12} height={12} fill="none" stroke={EMB.ember} strokeWidth={1.4} />
          <line x1={TC.x + 48} y1={TC.y + 82 + k * 24} x2={TC.x + 120 + ((k * 53) % 200)} y2={TC.y + 82 + k * 24} stroke={MIST} strokeWidth={2} opacity={0.6} /></g>)}
        <text x={TC.x + 24} y={TC.y + 44} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={24}>AGREED TEST</text>
      </g>}
      {feed > 0 && <line x1={TC.x + TC.w} y1={TC.y + TC.h / 2} x2={TC.x + TC.w + (x - TC.x - TC.w) * feed} y2={TC.y + TC.h / 2} stroke={EMB.hot} strokeWidth={1.6} />}
      {/* the proof slip goes out to the other side, checked */}
      {slip > 0 && <g opacity={slip}>
        <line x1={x + s + d / 2} y1={SL.y + 40} x2={x + s + d / 2 + (SL.x - x - s - d / 2) * slip} y2={SL.y + 40} stroke={WHITE} strokeWidth={1.4} strokeDasharray="5 5" />
        <rect x={SL.x} y={SL.y} width={330} height={80} fill="#0d0d0d" stroke={WHITE} strokeWidth={1.6} />
        <text x={SL.x + 18} y={SL.y + 34} fill={WHITE} fontFamily={F_MACHINE} fontSize={22}>proof · 0x9c41…e07b</text>
        <text x={SL.x + 18} y={SL.y + 64} fill={MIST} fontFamily={F_MACHINE} fontSize={20}>checks out ✓</text>
      </g>}
      {shut > 0 && <path d={face} fill="none" stroke={WHITE} strokeWidth={1} opacity={0.5 * shut} transform={`translate(${-10 * shut} ${10 * shut})`} />}
    </svg>
    {/* the stamp: lands on the face on "passed" */}
    <div style={{position: 'absolute', left: x + s / 2, top: y + s / 2 - 30, transform: `translate(-50%, -50%) rotate(-9deg) scale(${1.6 - 0.6 * stamp})`, opacity: stamp,
      border: `5px solid ${EMB.hot}`, padding: '6px 26px', fontFamily: F_NARRATOR, fontWeight: 600, fontStretch: '125%', fontSize: 64, letterSpacing: 6, color: EMB.hot}}>PASSED</div>
    <Head t="Proof without disclosure" sub="a sealed test result" o={a(cLab - 0.5)} />
    <Lab x={x + s / 2 + d / 2} y={y - d * 0.6 - 56} t="a lab's model" size={30} center o={a(cModel - 0.2)} />
    <Lab x={TC.x} y={TC.y + TC.h + 14} t="agreed by both sides" size={22} mono c={EMB.hot} o={a(cAgreed)} />
    <Lab x={x + s / 2} y={y + s + 26} t="weights, code, data: never revealed" size={22} mono c={WHITE} center o={shut} />
    <Lab x={SL.x} y={SL.y + 96} t="the other side checks the proof" size={20} mono c={MIST} o={a(cItself)} />
    <Caption t="Illustrative. Cryptographic proofs (e.g. zero-knowledge proofs) can show a model passed an agreed test without revealing it (US–China verification paper, SAIF et al., Nov 2026)." o={a(AT, 0.3)} />
  </AbsoluteFill>;
};
