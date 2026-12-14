// P2-026+027 · L51 "The international half rests on verification … much as a passport proves who you are." (span 45.3 -> 59.0)
// One continuous shot of one chip: a hard light sweeps across it out of black, a slow 2.5D orbit (the photo on a tilted plane
// plus a moving specular band), then its read-out attaches in code, row by row on the words: LOCATION (its digits ticking as
// it is re-measured), WORKLOAD, and a SIGNATURE that resolves on "passport". The read-out is illustrative.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Caption, Head, Lab, MIST, STEEL, WHITE, cue, hash, smooth, snap, u01, useT, D49, ws} from './kit';
import {CHIP} from './media';

const AT = ws(58.753 + D49), END = ws(72.453 + D49);   // 12 Dec pacing: old span times through ws()

export const Chip: React.FC = () => {
  const t = useT(AT);
  const cVer = cue('L51', 'verification'), cChip = cue('L51', 'chip'), cWhere = cue('L51', 'where'), cWork = cue('L51', 'work'), cPass = cue('L51', 'passport');
  const u = (t - AT) / (END - AT);
  const light = smooth(u01(t, AT, AT + 2.6));
  const sweep = -0.4 + 1.8 * smooth(u01(t, AT + 0.2, AT + 4.0));          // the hard light's band, left to right
  const rotY = -5 + 7 * u, rotX = 2 - 1.5 * u, sc = 0.86 + 0.05 * u;
  const row = (x: number) => snap(u01(t, x, x + 0.3));
  const tick = Math.floor(t * 12);
  const lat = (45.5946 + (hash(tick, 1) - 0.5) * 0.0004).toFixed(4), lon = (122.6731 + (hash(tick, 2) - 0.5) * 0.0004).toFixed(4);
  const steps = Math.floor(Math.max(0, t - cWork) * 37) * 1311;
  const hex = (n: number, s = 0) => Array.from({length: n}, (_, i) => '0123456789abcdef'[Math.floor(hash(i + 7 + s, t < cPass + 0.8 ? tick : 99) * 16)]).join('');   // QA 12 Dec: s = offset (both halves were identical)
  const sig = row(cPass), locked = t > cPass + 0.8;
  const panelX = 1180, panelY = 300;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{transform: `translateX(-300px) translateY(40px) scale(${sc}) rotateY(${rotY}deg) rotateX(${rotX}deg)`, transformStyle: 'preserve-3d'}}>
        <Img src={staticFile(CHIP.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${0.18 + 0.82 * light}) contrast(1.08)`}} />
        {/* the moving specular band of one hard light: brightens what is already lit, keeps blacks black */}
        {/* one hard light from above: the white table falls away into black */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 78%, #000 96%)'}} />
        {/* QA 12 Dec: the photo's right edge fades out (its lit table ended in a hard vertical edge, visible before the read-out) */}
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 82%, #000 99%)'}} />
        <AbsoluteFill style={{background: `linear-gradient(105deg, rgba(255,255,255,0) ${(sweep - 0.18) * 100}%, rgba(255,255,255,0.55) ${sweep * 100}%, rgba(255,255,255,0) ${(sweep + 0.18) * 100}%)`, mixBlendMode: 'overlay'}} />
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 62%, rgba(0,0,0,0.9) 100%)', opacity: row(cWhere - 0.4)}} />
    <Head t="Verification" sub="the international half" o={smooth(u01(t, cVer, cVer + 0.4))} />
    <Lab x={CHIP.lx} y={CHIP.ly} t="the chip itself · an NVIDIA H100" o={smooth(u01(t, cChip, cChip + 0.4)) * (1 - smooth(u01(t, cWhere, cWhere + 0.4)))} />
    {/* the read-out: a hairline from the chip to the block */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <line x1={CHIP.px} y1={CHIP.py} x2={CHIP.px + (panelX - 20 - CHIP.px) * row(cWhere - 0.3)} y2={CHIP.py + (panelY + 40 - CHIP.py) * row(cWhere - 0.3)} stroke={WHITE} strokeWidth={1.2} opacity={0.8} />
      {row(cWhere - 0.3) > 0 && <rect x={CHIP.px - 7} y={CHIP.py - 7} width={14} height={14} fill="none" stroke={WHITE} strokeWidth={1.5} />}
    </svg>
    <div style={{position: 'absolute', left: panelX, top: panelY, width: 620, fontFamily: F_MACHINE, fontSize: 26, lineHeight: 1.5, color: WHITE}}>
      <div style={{opacity: row(cWhere - 0.3), color: MIST, fontSize: 20, borderBottom: `1px solid ${STEEL}`, paddingBottom: 8, marginBottom: 14}}>CHIP 0x3F9A-11C2 · self-report</div>
      <div style={{opacity: row(cWhere)}}><span style={{color: MIST}}>LOCATION&nbsp;&nbsp;</span>{lat}° N {lon}° W<br /><span style={{color: MIST, fontSize: 20}}>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;± 40 km · by signal delay</span></div>
      <div style={{opacity: row(cWork), marginTop: 18}}><span style={{color: MIST}}>WORKLOAD&nbsp;&nbsp;</span>inference<br /><span style={{color: MIST, fontSize: 20}}>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;steps logged {(4_812_340 + steps).toLocaleString('en-US')}</span></div>
      <div style={{opacity: sig, marginTop: 18}}><span style={{color: MIST}}>SIGNATURE </span>{hex(8)}…{hex(8, 31)}</div>
      <div style={{opacity: smooth(u01(t, cPass + 0.8, cPass + 1.1)), marginTop: 18, display: 'inline-block', border: `2px solid ${WHITE}`, padding: '2px 12px', fontSize: 24, transform: `scale(${1.15 - 0.15 * snap(u01(t, cPass + 0.8, cPass + 1.05))})`}}>{locked ? 'VERIFIED · like a passport' : ''}</div>
    </div>
    <Caption t={`Read-out illustrative. Proposals: CNAS, "Secure, Governable Chips" (2024); US Chip Security Act (bill, 2025). ${CHIP.credit}`} o={light} since={t - AT} />
  </AbsoluteFill>;
};
