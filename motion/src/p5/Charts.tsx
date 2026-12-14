// P5 charts. Kit grammar: black ground, crisp hairlines, direct labels, source line top-left under the title (G9), linear axes that zoom out,
// every value lands on its word (cue() = Part seconds of a recorded word), payoffs held. Simulation dashed; measured solid.
// Colours: ember = people, inks = machines (alive: units drift and twitch on every frame), steel = money and tonnes,
// heat = the planet (CO2).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, getInputProps, staticFile} from 'remotion';
import {INKS} from '../abstract/Neural';
import {Caption, COOL, EMB, F_MACHINE, H, Head, LINE, MIST, STEEL, STEEL_D, Svg, T, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

const grid = 'rgba(255,255,255,0.07)';
const Src: React.FC<{t: string}> = ({t}) => <Caption t={t} c={MIST} />;

// (11 Dec (2): P5-014 Steel and P5-017 Industry are replaced by the plant map, ./Plants.tsx; viz audit O1)

// #92: one bar of seawater in a glass tank (side-on). Clip = the bar as it grows; the caustic layer drifts at a few px/s with Part time.
const Water: React.FC<{x: number; y: number; w: number; h: number; k: number; s: number; clear: boolean; fadeOut: boolean; coins?: number; coinW?: number}> = ({x, y, w, h, k, s, clear, fadeOut, coins = 0, coinW = 0}) => {
  if (w <= 0.5) return null;
  const id = `seaClip${k}`, dx = -((s * 7 + k * 137) % 400), dy = -((s * 2.2 + k * 41) % 120), dx2 = -((s * 4 + k * 71 + 180) % 400), dy2 = -((60 - s * 3 + k * 29 + 1200) % 120);
  const body = <>
    <rect x={x} y={y} width={w} height={h} fill={clear ? 'url(#seaClear)' : 'url(#seaDeep)'} />
    {/* V1: coins resting on the tank floor, one per 5 ¢ of the axis, seen through the water (a veil over them, refracted a little) */}
    {coins > 0 && <g clipPath={`url(#${id})`}><g filter="url(#coinRefract)">{Array.from({length: coins}, (_, i) => { const cx = x + coinW * (i + 0.5), cy = y + h - 17 - (i % 2) * 2, tilt = ((i * 37) % 9 - 4) * 0.9, rx = coinW * 0.4, ry = 10;
        return <g key={i} transform={`rotate(${tilt} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy + 3.5} rx={rx} ry={ry} fill="#4A3A20" />
          <rect x={cx - rx} y={cy} width={2 * rx} height={3.5} fill="#5E4A26" />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#coinFace)" stroke="#7A6232" strokeWidth={0.9} />
          <ellipse cx={cx} cy={cy} rx={rx * 0.72} ry={ry * 0.72} fill="none" stroke="#F6E3AA" strokeOpacity={0.55} strokeWidth={1} />
          <ellipse cx={cx - rx * 0.2} cy={cy - ry * 0.25} rx={rx * 0.28} ry={ry * 0.22} fill="#FFF3CF" opacity={0.35} /></g>; })}</g>
      <rect x={x} y={y} width={w} height={h} fill={clear ? 'url(#seaClear)' : 'url(#seaDeep)'} opacity={0.34} /></g>}
    {/* the caustic network: two thin-filament layers drifting slowly in different directions (light through a moving surface) */}
    <g clipPath={`url(#${id})`} style={{mixBlendMode: 'screen'}} opacity={clear ? 0.3 : 0.2}>
      <g transform={`translate(${dx} ${dy})`}><rect x={x - 10} y={y - 10} width={w + 430} height={h + 140} filter="url(#caustic)" /></g>
      <g transform={`translate(${dx2} ${dy2})`} opacity={0.7}><rect x={x - 10} y={y - 10} width={w + 430} height={h + 140} filter="url(#caustic2)" /></g></g>
    {/* depth: the water darkens toward the floor of the tank */}
    <rect x={x} y={y + h * 0.45} width={w} height={h * 0.55} fill="url(#seaFloor)" />
    <rect x={x} y={y} width={w} height={1.6} fill="#E6F4F7" opacity={clear ? 0.75 : 0.5} />
    <rect x={x + 0.5} y={y + 0.5} width={Math.max(0, w - 1)} height={h - 1} fill="none" stroke="#DDEBEF" strokeOpacity={0.1} />
  </>;
  return <g>
    <defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
      {fadeOut && <mask id={`seaMask${k}`} maskUnits="userSpaceOnUse" x={x} y={y - 2} width={w} height={h + 4}><rect x={x} y={y - 2} width={w} height={h + 4} fill="url(#moreFade)" /></mask>}</defs>
    {fadeOut ? <g mask={`url(#seaMask${k})`}>{body}</g> : body}
  </g>;
};

// ======================= P5-020 · desalination cost, US$ per cubic metre (bars land on their words) =======================
// #92 variants (Geoff 14 Dec: the axis is money per cubic metre). Flag: inputProps.desalVariant = 'v1' (coins on the tank floor),
// 'v2' (a graduated glass vessel, the ¢ scale etched along its top edge in place of the axis), 'v3' (a small brass gauge at each
// waterline reading the price). Default: V3 (Geoff's pick, 14 Dec).
export const Desal: React.FC<{at: number; variant?: 'v1' | 'v2' | 'v3'}> = ({at, variant}) => {
  const s = useT(at), V = variant ?? (getInputProps() as {desalVariant?: 'v1' | 'v2' | 'v3'}).desalVariant ?? 'v3';   // Geoff 14 Dec: V3 (the water-meter readout) is the look
  const t40 = cue('L113', 'forty'), t1 = cue('L113', 'dollar'), t20 = cue('L113', 'twenty', 1), tAff = cue('L113', 'afford');
  const P = {l: 520, r: 1640, y0: 330, gap: 175, h: 96}, X1 = 1.25, xp = (v: number) => P.l + (v / X1) * (P.r - P.l);
  const rows: {t: number; v: number; lab: string; sub: string; sim?: boolean; more?: boolean}[] = [
    {t: t40, v: 0.365, lab: 'best plants today', sub: 'under 40 ¢ · Hassyan, Dubai: 36.5 ¢'},
    {t: t1, v: 1.05, lab: 'many others today', sub: 'more than $1', more: true},
    {t: t20, v: 0.20, lab: 'mid-2030s, this version', sub: 'about 20 ¢', sim: true},
  ];
  return <AbsoluteFill style={{background: '#000'}}>
    <Svg>
      {/* Geoff 14 Dec (#92): the bars are seawater seen side-on in a glass tank. Measured rows: deeper, darker water; the mid-2030s
          scenario row: lighter, clearer water ("measured dark · this film's scenario light"). Each lighter toward its surface, a faint
          meniscus line on top, a slow low-contrast caustic shimmer drifting inside (feTurbulence, fixed seed, moved by Part time:
          deterministic per frame). "more than $1" still fades out to the right, now into darkness. */}
      <defs>
        <linearGradient id="seaDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D6878" /><stop offset="0.55" stopColor="#24434F" /><stop offset="1" stopColor="#152A33" /></linearGradient>
        <linearGradient id="seaClear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8DB4BF" /><stop offset="0.55" stopColor="#6693A0" /><stop offset="1" stopColor="#4A7684" /></linearGradient>
        <linearGradient id="seaFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></linearGradient>
        <linearGradient id="coinFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F1D88C" /><stop offset="0.45" stopColor="#C49A48" /><stop offset="1" stopColor="#7A5A26" /></linearGradient>
        <filter id="coinRefract" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.08" numOctaves={1} seed={3} result="t" /><feDisplacementMap in="SourceGraphic" in2="t" scale={3} /></filter>
        <linearGradient id="glassBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} /><stop offset="0.12" stopColor="#FFFFFF" stopOpacity={0.03} /><stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0.02} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.12} /></linearGradient>
        <radialGradient id="brass" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#F6E2A6" /><stop offset="0.5" stopColor="#C29A4A" /><stop offset="1" stopColor="#6E5224" /></radialGradient>
        <radialGradient id="gaugeGlass" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#1C2A30" /><stop offset="1" stopColor="#0A1014" /></radialGradient>
        <linearGradient id="moreFade" x1="0" x2="1"><stop offset="0.8" stopColor="#FFF" /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></linearGradient>
        {[['caustic', 7, '0.011 0.026'], ['caustic2', 23, '0.018 0.04']].map(([id, seed, bf]) =>
          <filter key={id as string} id={id as string} x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
            <feTurbulence type="turbulence" baseFrequency={bf as string} numOctaves={1} seed={seed as number} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.88  0 0 0 0 0.97  0 0 0 0 1  -15 0 0 0 1.35" />
            <feGaussianBlur stdDeviation="0.6" />
          </filter>)}
      </defs>
      {V !== 'v2' && <><line x1={P.l} x2={P.l} y1={P.y0 - 40} y2={P.y0 + 3 * P.gap - 40} stroke={LINE} strokeWidth={1.5} />
      {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v} opacity={fade(s, at + 0.2, at + 0.7)}><line x1={xp(v)} x2={xp(v)} y1={P.y0 - 40} y2={P.y0 + 3 * P.gap - 40} stroke={grid} />
        <T x={xp(v)} y={P.y0 + 3 * P.gap - 6} t={v === 0 ? '$0' : v === 1 ? '$1.00' : `${Math.round(v * 100)} ¢`} size={20} c={MIST} anchor="middle" mono /></g>)}</>}
      {V === 'v1' && <g opacity={fade(s, at + 0.2, at + 0.7)}><T x={xp(1.05)} y={P.y0 - 58} t="1 coin = 5 ¢ of the cost of a cubic metre" size={20} c={MIST} anchor="end" mono /></g>}
      {rows.map((r, k) => { const g = snap((s - r.t) / 0.5), y = P.y0 + k * P.gap - 20; if (s < r.t - 0.2) return null;
        return <g key={k}>
          <T x={P.l - 24} y={y + P.h / 2 + 2} t={r.lab} size={28} anchor="end" o={fade(s, r.t - 0.2, r.t + 0.2)} />
          {V === 'v2' && <g opacity={fade(s, at + 0.2, at + 0.7)}>{/* the glass vessel, full scale length, rounded at both ends */}
            <rect x={P.l - 6} y={y - 6} width={xp(1.2) - P.l + 12} height={P.h + 12} rx={14} fill="url(#glassBody)" stroke="#DDEBEF" strokeOpacity={0.32} strokeWidth={1.4} />
            <rect x={P.l} y={y - 2} width={xp(1.2) - P.l} height={2} fill="#FFFFFF" opacity={0.14} /></g>}
          <Water x={P.l} y={y} w={(xp(r.v) - P.l) * g} h={P.h} k={k} s={s} clear={!!r.sim} fadeOut={!!r.more}
            coins={V === 'v1' ? Math.round((r.v * g) / 0.05) : 0} coinW={xp(0.05) - P.l} />
          {V === 'v2' && <g opacity={fade(s, at + 0.2, at + 0.7)}>{/* the ¢ scale etched into the glass along the top edge: fine solid marks every 5 ¢, long ones every 25 ¢ */}
            {Array.from({length: 24}, (_, i) => (i + 1) * 0.05).map((v) => { const big = Math.abs(v * 100 % 25) < 0.01 || Math.abs(v * 100 % 25 - 25) < 0.01;
              return <line key={v} x1={xp(v)} x2={xp(v)} y1={y - 5} y2={y + (big ? 22 : 10)} stroke="#F2FAFC" strokeOpacity={big ? 0.75 : 0.45} strokeWidth={big ? 1.4 : 1} />; })}
            {[0.25, 0.5, 0.75, 1].map((v) => <text key={v} x={xp(v) + 5} y={y + 21} fill="#F2FAFC" fillOpacity={0.75} fontFamily={F_MACHINE} fontSize={18}>{v === 1 ? '$1' : `${Math.round(v * 100)}¢`}</text>)}</g>}
          {V === 'v3' && g > 0.98 && (() => { const gx = xp(r.v), digits = r.more ? '1.00+' : r.v.toFixed(r.v < 0.3 ? 2 : 3), cw = 15, ww = digits.length * cw + 12, bx = gx - ww / 2, by = y - 40;
            return <g opacity={fade(s, r.t + 0.3, r.t + 0.7)}>{/* a water meter's register at the waterline: brass bezel, glass, number wheels showing $ per m³ */}
              <line x1={gx} x2={gx} y1={by + 32} y2={y + P.h} stroke="#D9B970" strokeOpacity={0.6} strokeWidth={1.2} />
              <rect x={bx - 22} y={by - 3} width={ww + 60} height={36} rx={6} fill="url(#brass)" stroke="#3A2C12" strokeWidth={1} />
              <text x={bx - 14} y={by + 21} fill="#2A1E0A" fontFamily={F_MACHINE} fontSize={15} fontWeight={600}>$</text>
              <rect x={bx} y={by + 3} width={ww} height={24} rx={3} fill="#0B0F12" />
              {digits.split('').map((ch, q) => <g key={q}><rect x={bx + 6 + q * cw} y={by + 5} width={cw - 2} height={20} fill={ch === '.' || ch === '+' ? '#0B0F12' : '#15191C'} />
                <text x={bx + 6 + q * cw + (cw - 2) / 2} y={by + 21} textAnchor="middle" fill="#F2EEE4" fontFamily={F_MACHINE} fontSize={17}>{ch}</text></g>)}
              <text x={bx + ww + 5} y={by + 20} fill="#2A1E0A" fontFamily={F_MACHINE} fontSize={13} fontWeight={600}>/m³</text>
              <rect x={bx} y={by + 3} width={ww} height={9} fill="#FFFFFF" opacity={0.08} /></g>; })()}
          <T x={xp(r.v) + (r.more ? 10 : 18)} y={y + P.h / 2 + 12} t={r.sub} size={30} o={fade(s, r.t + 0.3, r.t + 0.7)} />
        </g>; })}
      {/* "affordable for any coastal city": cut (text audit: a claim, not data) */}
    </Svg>
    {/* no SIMULATION mark: the mid-2030s cost is a scenario assumption, not model output (decisions_20261214_text §3) */}
    <Head t="Turning seawater into fresh water" sub="cost, US$ per cubic metre · measured dark · this film's scenario light" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Hassyan IWP, Dubai (DEWA, 2023 award): $0.365/m³ · many older and smaller plants: over $1/m³ (World Bank, 'The Role of Desalination in an Increasingly Water-Scarce World', 2019) · mid-2030s: this film's scenario" />
    {/* 12 Dec: a real reverse-osmosis hall (James Grellier, CC BY-SA 3.0, Wikimedia Commons; credit in description) holds the
        empty-axis start, slow tilt, then dissolves into the chart just before the first bar lands on "forty". */}
    {s < t40 ? <AbsoluteFill style={{opacity: 1 - smooth(u01(s, t40 - 0.75, t40 - 0.1)), overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile('p5/desal_ro.jpg')} style={{position: 'absolute', left: 0, width: W, height: 2560,
        top: lerp(-980, -760, u01(s, at, t40)), filter: 'saturate(0.78) brightness(0.88) contrast(1.04)'}} />
    </AbsoluteFill> : null}
  </AbsoluteFill>;
};

// ======================= P5-023 · one in every four tonnes recycled (four tonne blocks; one turns machine-cool) =======================
export const Tonnes: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tOne = cue('L115', 'one', 1), tFour = cue('L115', 'four'), tRec = cue('L115', 'recycled');
  const B = 250, gap = 60, x0 = (W - 4 * B - 3 * gap) / 2, y0 = 360;
  const drop = (k: number) => snap((s - (tOne + k * 0.22)) / 0.45);
  const rec = smooth(u01(s, tRec, tRec + 0.6));
  // Geoff 14 Dec (#93): the blocks read as material, in the old colours. The three mined tonnes are dense raw ore: dark steel-grey rock
  // faces, lit from the top left (one hard light), with a few small nickel/cobalt glints. The recycled tonne is a compacted bale: its old
  // confetti inks become recognisable fragments (copper-wire bits, crumpled battery-foil flakes, circuit-board chips) pressed into a
  // cube with slightly irregular edges, under the old cool tint. Everything is seeded (rng), so each frame is deterministic.
  const canvas = useCanvas((ctx) => {
    for (let k = 0; k < 4; k++) {
      const d = drop(k); if (d <= 0) continue;
      const x = x0 + k * (B + gap), y = y0 - (1 - d) * 80;
      ctx.save(); ctx.globalAlpha = d;
      if (k < 3) {                                                          // raw ore
        ctx.beginPath(); ctx.rect(x, y, B, B); ctx.clip();
        const g = ctx.createLinearGradient(x, y, x + B, y + B); g.addColorStop(0, '#454C58'); g.addColorStop(0.55, '#272B33'); g.addColorStop(1, '#121418');
        ctx.fillStyle = g; ctx.fillRect(x, y, B, B);
        const r = rng(500 + k * 31);
        for (let i = 0; i < 2600; i++) {                                    // grain: the rock's crystalline texture
          const gx = x + r() * B, gy = y + r() * B, v = r();
          ctx.fillStyle = v > 0.5 ? `rgba(190,198,210,${0.05 + 0.07 * (v - 0.5)})` : `rgba(0,0,0,${0.12 + 0.25 * v})`; ctx.fillRect(gx, gy, 1 + (v > 0.9 ? 1 : 0), 1);
        }
        for (let i = 0; i < 170; i++) {                                     // fractured faces: lit faces lighter, turned-away faces darker, dark cracks
          const cx = x + r() * B, cy = y + r() * B, rad = 6 + r() * 18, n = 4 + Math.floor(r() * 3), lit = r();
          ctx.beginPath(); for (let v = 0; v < n; v++) { const a = (v / n) * 6.283 + r() * 0.9, rr = rad * (0.5 + 0.6 * r()); ctx[v ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
          ctx.closePath(); ctx.fillStyle = lit > 0.62 ? `rgba(168,178,192,${0.06 + 0.13 * (lit - 0.62) / 0.38})` : `rgba(6,8,11,${0.10 + 0.22 * (0.62 - lit)})`; ctx.fill();
          if (lit > 0.8) { ctx.strokeStyle = 'rgba(205,212,222,0.14)'; ctx.lineWidth = 0.8; ctx.stroke(); } else if (lit < 0.25) { ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; ctx.stroke(); }
        }
        for (let i = 0; i < 9; i++) {                                       // metallic glints (nickel white, cobalt blue-grey)
          const gx = x + 12 + r() * (B - 24), gy = y + 12 + r() * (B - 24), sz = 1.2 + r() * 1.8, tw = 0.65 + 0.35 * Math.sin(s * 1.7 + i * 2.1 + k);
          ctx.fillStyle = r() > 0.5 ? `rgba(232,238,245,${0.8 * tw})` : `rgba(160,182,216,${0.75 * tw})`;
          ctx.beginPath(); ctx.arc(gx, gy, sz, 0, 6.283); ctx.fill();
          ctx.fillStyle = `rgba(232,238,245,${0.18 * tw})`; ctx.fillRect(gx - 5, gy - 0.5, 10, 1); ctx.fillRect(gx - 0.5, gy - 5, 1, 10);
        }
        const sh = ctx.createLinearGradient(x, y, x + B, y + B); sh.addColorStop(0, 'rgba(255,255,255,0.06)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = sh; ctx.fillRect(x, y, B, B);
        ctx.fillStyle = 'rgba(214,220,228,0.28)'; ctx.fillRect(x, y, B, 1.5); ctx.fillRect(x, y, 1.5, B);       // rim light from the top left
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y + B - 2, B, 2); ctx.fillRect(x + B - 2, y, 2, B);
      } else if (rec > 0) {                                                 // the recycled bale
        const r = rng(41), J = 4, pts: [number, number][] = [];
        for (let e = 0; e < 4; e++) for (let q = 0; q < 6; q++) { const u = q / 6, j = (r() - 0.5) * J;
          pts.push(e === 0 ? [x + 3 + u * (B - 6), y + 3 + j] : e === 1 ? [x + B - 3 + j, y + 3 + u * (B - 6)] : e === 2 ? [x + B - 3 - u * (B - 6), y + B - 3 + j] : [x + 3 + j, y + B - 3 - u * (B - 6)]); }
        ctx.beginPath(); pts.forEach(([px, py], v) => ctx[v ? 'lineTo' : 'moveTo'](px, py)); ctx.closePath(); ctx.clip();
        ctx.fillStyle = '#121316'; ctx.fillRect(x, y, B, B);
        // 1) the compressed mass: small dull shards packed edge to edge (greys and browns), each with a dark rim
        for (let i = 0; i < 520; i++) {
          if (r() > rec) { r(); r(); r(); r(); continue; }
          const px = x + r() * B, py = y + r() * B, a = 5 + r() * 9, v = 26 + Math.floor(r() * 40), rot = (r() - 0.5) * 0.8;
          ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.globalAlpha = d;
          ctx.fillStyle = `rgb(${v + 6},${v + 3},${v})`; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(-a, -a * 0.35); ctx.lineTo(a * 0.6, -a * 0.5); ctx.lineTo(a, a * 0.25); ctx.lineTo(-a * 0.4, a * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // 2) the recovered materials, in the old confetti inks made dull and physical, each casting a small shadow
        const mix = (h: string, k: string, t: number) => { const p = (c: string, o: number) => parseInt(c.slice(o, o + 2), 16), q = (o: number) => Math.round(p(h, o) * (1 - t) + p(k, o) * t);
          return `rgb(${q(1)},${q(3)},${q(5)})`; };
        const FOIL = [mix(INKS[1], '#6E7068', 0.55), mix(INKS[6], '#7A7468', 0.5), mix(INKS[2], '#6A6266', 0.6), '#9EA3A8'], BOARD = [mix(INKS[5], '#0C3A2A', 0.55), mix(INKS[3], '#1A1238', 0.5)];
        const glints: [number, number][] = [];
        for (let i = 0; i < 190; i++) {
          const kind = r(), px = x + 6 + r() * (B - 12), py = y + 6 + r() * (B - 12), rot = (r() - 0.5) * 0.9 + (r() > 0.85 ? 1.57 : 0), show = r(), z1 = r(), z2 = r(), z3 = r();
          if (show > rec) continue;
          ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.globalAlpha = d;
          ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 2; ctx.shadowOffsetX = 1.2; ctx.shadowOffsetY = 1.6;
          if (kind < 0.36) {                                                // copper-wire bits: short bent strands, a bright line along the top
            const L = 14 + z1 * 22, bend = (z2 - 0.5) * 10, w = 2.4 + z3 * 1.4;
            ctx.strokeStyle = '#9C5424'; ctx.lineWidth = w; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, bend, L / 2, 0); ctx.stroke();
            ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#E9A46C'; ctx.lineWidth = w * 0.35;
            ctx.beginPath(); ctx.moveTo(-L / 2 + 1, -w * 0.25); ctx.quadraticCurveTo(0, bend - w * 0.25, L / 2 - 1, -w * 0.25); ctx.stroke();
            if (z1 > 0.8) glints.push([px + Math.cos(rot) * L * 0.2, py + Math.sin(rot) * L * 0.2]);
          } else if (kind < 0.7) {                                          // battery-foil flakes: crumpled, dull, a lit fold and a dark fold
            const a = 7 + z1 * 10, b = 4 + z2 * 6, c = FOIL[Math.floor(z3 * FOIL.length)];
            ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-a, -b * 0.5); ctx.lineTo(a * 0.3, -b); ctx.lineTo(a, b * 0.2); ctx.lineTo(-a * 0.2, b); ctx.closePath(); ctx.fill();
            ctx.shadowColor = 'transparent';
            ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(-a, -b * 0.5); ctx.lineTo(a * 0.3, -b); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(a, b * 0.2); ctx.lineTo(-a * 0.2, b); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
            if (z2 > 0.88) glints.push([px, py]);
          } else {                                                          // circuit-board chips: green or violet board, gold traces, a black IC
            const a = 7 + z1 * 8, b = 4.5 + z2 * 5, c = BOARD[z3 > 0.7 ? 1 : 0];
            ctx.fillStyle = c; ctx.fillRect(-a, -b, 2 * a, 2 * b);
            ctx.shadowColor = 'transparent';
            ctx.strokeStyle = '#B8963E'; ctx.lineWidth = 0.9; ctx.globalAlpha = 0.8 * d;
            ctx.beginPath(); ctx.moveTo(-a + 1.5, b * 0.55); ctx.lineTo(a * 0.2, b * 0.55); ctx.lineTo(a * 0.45, b * 0.1); ctx.moveTo(-a + 1.5, -b * 0.6); ctx.lineTo(-a * 0.2, -b * 0.6); ctx.stroke();
            ctx.globalAlpha = d; ctx.fillStyle = '#0B0C0E'; ctx.fillRect(a * 0.2, -b * 0.45, a * 0.45, b * 0.6);
            ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-a, -b, 2 * a, 1);
          }
          ctx.restore();
        }
        for (const [gx, gy] of glints.slice(0, 12)) {                       // a few specular glints on wire and foil
          const tw = 0.7 + 0.3 * Math.sin(s * 1.9 + gx * 0.07);
          ctx.globalAlpha = d * tw; ctx.fillStyle = '#FFF4E6'; ctx.beginPath(); ctx.arc(gx, gy, 1.6, 0, 6.283); ctx.fill();
          ctx.globalAlpha = 0.35 * d * tw; ctx.fillRect(gx - 6, gy - 0.5, 12, 1); ctx.fillRect(gx - 0.5, gy - 6, 1, 12);
        }
        ctx.globalAlpha = d;
        const sh = ctx.createLinearGradient(x, y, x + B, y + B); sh.addColorStop(0, 'rgba(255,255,255,0.07)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = sh; ctx.fillRect(x, y, B, B);
      }
      ctx.restore();
    }
  }, [s, rec], false);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    {/* #93: real rock grain on the three ore blocks (the stone photograph used by Part Six's mining bars), overlaid on the drawn faces */}
    {[0, 1, 2].map((k) => { const d = drop(k); return d > 0 && <div key={k} style={{position: 'absolute', left: x0 + k * (B + gap), top: y0 - (1 - d) * 80, width: B, height: B,
      backgroundImage: `url(${staticFile('p6/stone_mine.jpg')})`, backgroundSize: '640px auto', backgroundPosition: `${-60 - k * 170}px ${-80 - k * 60}px`,
      filter: 'grayscale(0.85) contrast(1.45) brightness(0.85)', mixBlendMode: 'screen', opacity: 0.42 * d}} />; })}
    <Svg>
      {[0, 1, 2, 3].map((k) => { const d = drop(k), x = x0 + k * (B + gap), y = y0 - (1 - d) * 80;
        return <g key={k} opacity={d}>
          <rect x={x} y={y} width={B} height={B} fill={k === 3 ? `rgba(63,167,201,${0.18 * rec})` : 'none'} stroke={k === 3 && rec > 0.5 ? COOL : STEEL} strokeWidth={2} />
          <T x={x + B / 2} y={y + B + 44} t="1 tonne" size={22} c={MIST} anchor="middle" mono />
        </g>; })}
      <g opacity={fade(s, tFour, tFour + 0.4)}><T x={x0} y={y0 - 70} t="every four tonnes of critical minerals the world uses" size={30} c={WHITE} /></g>
      <g opacity={fade(s, tRec + 0.3, tRec + 0.8)}><T x={x0 + 3 * (B + gap) + B / 2} y={y0 + B + 100} t="one recycled" size={40} c={COOL_TXT} anchor="middle" /></g>
      <g opacity={fade(s, tFour + 0.4, tFour + 0.8)}><T x={x0 + (3 * B + 2 * gap) / 2} y={y0 + B + 100} t="three newly mined" size={30} c={STEEL} anchor="middle" /></g>
    </Svg>
    {/* no SIMULATION mark: the recycled share is this film's scenario, not model output (decisions_20261214_text §3) */}
    <Head t="Critical minerals, late 2030s" sub="in this version · 1 block = 1 tonne used" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="This film's scenario (late 2030s), not a measured share · lithium, nickel, cobalt, copper, rare earths · compare IEA Global Critical Minerals Outlook 2024, recycling cases" />
  </AbsoluteFill>;
};
const COOL_TXT = '#8FE3FF';

// ======================= P5-025 · tens of billions of animals (1 dot = 1 billion, drifting) =======================
export const Animals: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tTens = cue('L117', 'tens'), tSight = cue('L117', 'sight');
  const N = 80, cols = 16, pitch = 64, x0 = (W - (cols - 1) * pitch) / 2, y0 = 330;
  const canvas = useCanvas((ctx) => {
    const r = rng(77);
    for (let i = 0; i < N; i++) {
      const c = i % cols, rr = Math.floor(i / cols), ph = r() * 6.28, sp = 0.4 + r() * 0.5;
      const on = snap((s - (tTens + i * 0.018)) / 0.3); if (on <= 0) continue;
      const dim = 1 - 0.55 * smooth(u01(s, tSight - 0.2, tSight + 1.6) * 1.4 - (c / cols) * 0.4);
      const x = x0 + c * pitch + Math.sin(s * sp + ph) * 6, y = y0 + rr * pitch + Math.cos(s * sp * 0.8 + ph) * 6;
      // Geoff 14 Dec (#94): "more representative of the bad parts of factory farming". Each billion animals is one cage in a stack of
      // battery cages, packed edge to edge under a cold strip light: a steel frame, three bars, and the animal's pale body pressed
      // against them, too big for its cell (cropped by the frame). Sober: no faces, no blood, no motion beyond a faint shift.
      const cx0 = x0 + c * pitch - pitch / 2, cy0 = y0 + rr * pitch - pitch / 2;
      ctx.globalAlpha = on * dim; ctx.save(); ctx.beginPath(); ctx.rect(cx0 + 2, cy0 + 2, pitch - 4, pitch - 4); ctx.clip();
      const lg = ctx.createLinearGradient(0, cy0, 0, cy0 + pitch); lg.addColorStop(0, '#2A2D31'); lg.addColorStop(1, '#0D0E10'); ctx.fillStyle = lg; ctx.fillRect(cx0, cy0, pitch, pitch);
      const bx = cx0 + pitch / 2 + Math.sin(s * sp + ph) * 2, by = cy0 + pitch * 0.58;
      const bg = ctx.createRadialGradient(bx - 8, by - 10, 4, bx, by, 34); bg.addColorStop(0, '#EFE4D2'); bg.addColorStop(0.7, '#B8AD9C'); bg.addColorStop(1, '#6E665A');
      const dir = (i * 7) % 3 === 0 ? -1 : 1;                                                              // facing left or right
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(bx, by + 2, 34, 22, -0.12 * dir, 0, 6.283); ctx.fill();          // body, wider than the cell
      ctx.fillStyle = '#8F8676'; ctx.beginPath(); ctx.ellipse(bx - dir * 30, by - 8, 11, 14, 0.5 * dir, 0, 6.283); ctx.fill(); // tail feathers, pressed against the bars
      ctx.fillStyle = '#D8CDBB'; ctx.beginPath(); ctx.arc(bx + dir * 22, by - 18, 9, 0, 6.283); ctx.fill();             // head, pushed forward through the front
      ctx.fillStyle = '#7A2A22'; ctx.beginPath(); ctx.ellipse(bx + dir * 21, by - 27, 5, 3, 0, 0, 6.283); ctx.fill();    // a small dull comb
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(bx, by + 16, 30, 6, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cx0, cy0 + pitch - 9, pitch, 9);                    // the wire floor, in shadow
      ctx.restore();
      ctx.globalAlpha = on * dim; ctx.strokeStyle = '#8C9096'; ctx.lineWidth = 2; ctx.strokeRect(cx0 + 1, cy0 + 1, pitch - 2, pitch - 2);
      ctx.strokeStyle = 'rgba(190,196,204,0.7)'; ctx.lineWidth = 1.3; ctx.beginPath();
      for (const fx of [0.3, 0.5, 0.7]) { ctx.moveTo(cx0 + pitch * fx, cy0 + 2); ctx.lineTo(cx0 + pitch * fx, cy0 + pitch - 2); } ctx.stroke();
      ctx.fillStyle = 'rgba(214,226,236,0.22)'; ctx.fillRect(cx0 + 2, cy0 + 2, pitch - 4, 2);                  // cold strip light on the top rail
    }
  }, [s]);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <g opacity={fade(s, tTens + 1.0, tTens + 1.5)}><T x={x0 - 13} y={y0 + 5 * pitch + 30} t="≈ 80 billion land animals slaughtered for meat a year" size={34} />
        <T x={x0 - 13} y={y0 + 5 * pitch + 66} t="1 cage = 1 billion animals · most of them chickens, most raised in factory farms" size={21} c={MIST} mono /></g>
    </Svg>
    <Head t="Farmed land animals" sub="measured, 2022" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="FAO, FAOSTAT livestock primary, 2022 (≈ 76 billion chickens) · factory-farm share: Sentience Institute, global estimates" />
  </AbsoluteFill>;
};

// ======================= P5-029 · the two gravity wells, to scale (energy to escape, per kilogram) =======================
export const Wells: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tFrac = cue('L119', 'fraction'), tEarth = cue('L119', 'Earth');
  const E = 62.6, M = 2.8, D = 560, top = 250;                      // well depth in px per MJ/kg: Earth 560 px, Moon 25 px (G9: label ends above y 880)
  const k = D / E, dE = snap((s - at - 0.3) / 1.2) * D, dM = snap((s - tFrac) / 0.8) * M * k;
  const well = (cx: number, depth: number, R: number) => {          // a 1/r potential profile, cut at the planet's radius
    let d = ''; for (let i = -1; i <= 1.0001; i += 0.01) { const x = cx + i * 520, r = Math.max(R, Math.abs(i * 520)); const y = top + depth * (R / r);
      d += `${d ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; } return d; };
  const cE = 600, cM = 1400;
  const canvas = useCanvas((ctx) => {                                // a few loads climbing out of each well, all the time
    const r = rng(9);
    for (let i = 0; i < 14; i++) { const ph = r(), side = r() < 0.5 ? -1 : 1, which = i < 7 ? 0 : 1, cx = which ? cM : cE, depth = which ? dM : dE, R = which ? 26 : 110;
      const u = (ph + s * 0.08) % 1, rr = R + u * 400, y = top + depth * (R / rr), x = cx + side * rr;
      ctx.globalAlpha = 0.85 * (1 - u); ctx.fillStyle = STEEL; ctx.fillRect(x - 3, y - 3, 6, 6); }
  }, [s, dE, dM], false);
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      <line x1={80} x2={W - 80} y1={top} y2={top} stroke={LINE} strokeWidth={1} />
      <T x={W - 80} y={top - 14} t="free space" size={20} c={MIST} anchor="end" mono />
      {/* sparkle (#95): each well holds its world. The space inside the well darkens from free space down to the body, which lies at the
          bottom as its own lit surface: Earth's blue limb with a thin atmosphere glow, the Moon's bare grey regolith (no air) */}
      <defs>
        <linearGradient id="wellE" gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={top + Math.max(1, dE)}><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.7" stopColor="#0E2238" stopOpacity={0.45} /><stop offset="1" stopColor="#1D4E7E" stopOpacity={0.8} /></linearGradient>
        <linearGradient id="wellM" gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={top + Math.max(1, dM)}><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#5E5B57" stopOpacity={0.8} /></linearGradient>
        <filter id="wellAir" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      {dE > 2 && <path d={well(cE, dE, 110) + `L${cE + 520},${top} L${cE - 520},${top} Z`} fill="url(#wellE)" />}
      {dE > 2 && <g opacity={snap((s - at - 1.0) / 0.6)}>
        <ellipse cx={cE} cy={top + dE + 2} rx={112} ry={9} fill="#7FC3F0" opacity={0.55} filter="url(#wellAir)" />
        <path d={`M${cE - 110},${top + dE} Q${cE},${top + dE - 14} ${cE + 110},${top + dE}`} fill="none" stroke="#9FD8FF" strokeWidth={2.5} /></g>}
      {dM > 1 && <g opacity={fade(s, tFrac - 0.3, tFrac)}><path d={well(cM, dM, 26) + `L${cM + 520},${top} L${cM - 520},${top} Z`} fill="url(#wellM)" />
        <path d={`M${cM - 26},${top + dM} Q${cM},${top + dM - 4} ${cM + 26},${top + dM}`} fill="none" stroke="#C9C4BC" strokeWidth={2} /></g>}
      <path d={well(cE, dE, 110)} fill="none" stroke={WHITE} strokeWidth={2} />
      <path d={well(cM, dM, 26)} fill="none" stroke={WHITE} strokeWidth={2} opacity={fade(s, tFrac - 0.3, tFrac)} />
      <g opacity={fade(s, at + 1.0, at + 1.5)}><T x={cE} y={top + dE + 60} t="Earth · 62.6 MJ per kg" size={32} anchor="middle" /></g>
      <g opacity={fade(s, tFrac + 0.4, tFrac + 0.8)}><T x={cM} y={top + 90} t="Moon · 2.8 MJ per kg" size={32} anchor="middle" />
        <T x={cM} y={top + 128} t="about 1/22 of Earth's" size={22} c={MIST} anchor="middle" mono /></g>
      <g opacity={fade(s, tEarth, tEarth + 0.5)}><T x={cM} y={top + 400} t="the Moon's well is about 4.5 % as deep" size={22} c={MIST} anchor="middle" mono /></g>
    </Svg>
    <Head t="Lifting a tonne off the surface" sub="energy to escape each body's gravity, per kilogram · depths to scale" o={fade(s, at + 0.1, at + 0.6)} />
    <Src t="Escape energy = v²/2: Earth 11.19 km/s → 62.6 MJ/kg; Moon 2.38 km/s → 2.8 MJ/kg (NASA planetary fact sheets) · reaching orbit takes less from either, in about the same ratio" />
  </AbsoluteFill>;
};
