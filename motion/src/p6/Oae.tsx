// P6-010 (L127 "In the 2030s, measured additions of alkaline minerals start reversing ocean acidification along coastlines,
// protecting reefs and fisheries"), v07 for Review 5: replaces the Pixabay coast aerial (G3). Design note: docs/design_p6_oae.md.
// A cross-section of a harbour, drawn after the real trials: a mild alkaline mineral (magnesium hydroxide) dosed into an existing
// outfall (Planetary Technologies at Tufts Cove, Halifax Harbour, since 2023); the plume followed by a tracer and by moored and
// buoy sensors (the dye-tracked WHOI LOC-NESS trial in the Gulf of Maine, Aug 2025; Oschlies et al. 2023 best practices). Where
// the plume reaches the surface the water takes up more CO2 from the air; pH rises back toward its pre-industrial value; downstream,
// shells and reef build more easily. Machine-run dosing and monitoring = cool; the living reef = warm. Nothing in the subtitle band.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, H, Head, Lab, W, WHITE, cue, fade, hash, lerp, smooth, u01, useCanvas, useT} from './kit';

const SURF = 420, OUT = {x: 470, y: 690};
const bed = (x: number) => 690 + 110 * smooth(u01(x, 300, 1500)) - 14 * Math.sin(x / 140);   // seabed depth (px)
const MINT = [127, 224, 200];
export const Oae: React.FC<{at: number}> = ({at}) => {
  const s = useT(at), tt = s - at;
  const C = useMemo(() => ({meas: cue('L127', 'measured'), alk: cue('L127', 'alkaline'), rev: cue('L127', 'reversing'), acid: cue('L127', 'acidification', 1, true),
    along: cue('L127', 'along'), prot: cue('L127', 'protecting'), fish: cue('L127', 'fisheries', 1, true)}), []);
  const t0 = C.meas - 0.2;                                            // dosing starts on "measured"
  const flow = Math.max(0, s - t0);
  // plume: particles born at the outfall, rising and drifting with the current toward the reef
  const P = useMemo(() => Array.from({length: 1400}, (_, i) => ({b: hash(i, 1) * 7.5, sx: hash(i, 2) * 2 - 1, sy: hash(i, 3) * 2 - 1, k: 0.6 + 0.8 * hash(i, 4)})), []);
  const front = OUT.x + flow * 150;                                    // the plume front (px)
  const pHloc = (x: number) => 8.05 + 0.07 * smooth(u01(front - x, 0, 260)) * Math.exp(-Math.max(0, x - OUT.x - 900) / 900);
  const kRev = fade(s, C.rev - 0.2, C.acid);
  const kReef = fade(s, C.prot - 0.2, C.fish);
  const canvas = useCanvas((ctx) => {
    // sky (dusk slate) and sea (lit teal, darker with depth) — no black on black
    let g = ctx.createLinearGradient(0, 0, 0, SURF); g.addColorStop(0, '#26303F'); g.addColorStop(1, '#5E6670'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURF);
    g = ctx.createLinearGradient(0, SURF, 0, H); g.addColorStop(0, '#2C6A78'); g.addColorStop(0.5, '#1C4553'); g.addColorStop(1, '#10262F'); ctx.fillStyle = g; ctx.fillRect(0, SURF, W, H - SURF);
    // light shafts
    ctx.globalAlpha = 0.06; ctx.fillStyle = '#CFE8EE';
    for (let k = 0; k < 5; k++) { const x = 600 + k * 260 + 20 * Math.sin(tt * 0.3 + k); ctx.beginPath(); ctx.moveTo(x, SURF); ctx.lineTo(x + 60, SURF); ctx.lineTo(x + 190, 900); ctx.lineTo(x + 110, 900); ctx.fill(); }
    ctx.globalAlpha = 1;
    // plume
    for (const p of P) {
      const a = flow - p.b; if (a <= 0) continue;
      const x = OUT.x + a * 150 * p.k + p.sx * (8 + 22 * a), rise = Math.min(1, a / 2.2);
      const y = lerp(OUT.y - 10, SURF + 60 + 120 * (p.sy * 0.5 + 0.5), rise) + p.sy * (6 + 10 * a) + 6 * Math.sin(a * 2 + p.b);
      if (y > bed(x) - 6 || x > 1850) continue;
      const o = Math.max(0, 0.32 - 0.028 * a);
      ctx.fillStyle = `rgba(${MINT[0]},${MINT[1]},${MINT[2]},${o.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + 0.9 * a, 0, Math.PI * 2); ctx.fill();
    }
    // seabed
    ctx.fillStyle = '#4A3F36'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, bed(x)); ctx.lineTo(W, H); ctx.fill();
    // the shore and the plant, left
    ctx.fillStyle = '#39404A'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(250, 330); ctx.lineTo(380, SURF + 6); ctx.lineTo(420, bed(420)); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = '#5B6372'; ctx.fillRect(70, 236, 150, 82); ctx.fillRect(160, 170, 22, 70); ctx.fillStyle = '#2A2F38'; for (let k = 0; k < 4; k++) ctx.fillRect(86 + k * 32, 256, 18, 12);
    // outfall pipe along the bed
    ctx.strokeStyle = '#9AA3B6'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(220, 318); ctx.lineTo(330, 480); ctx.lineTo(OUT.x - 10, OUT.y); ctx.stroke();
    // reef / shellfish bed, right: grey until "protecting", then alive
    for (let k = 0; k < 26; k++) {
      const x = 1340 + k * 18 + 8 * hash(k, 9), y = bed(x), h = 12 + 18 * hash(k, 8), live = kReef;
      const c0 = [120, 118, 112], c1 = [232, 150, 112];
      ctx.fillStyle = `rgb(${c0.map((v, i) => Math.round(lerp(v, c1[i], live * (0.6 + 0.4 * hash(k, 7))))).join(',')})`;
      ctx.beginPath(); ctx.ellipse(x, y - h * 0.45, 9 + 4 * hash(k, 6), h * 0.6, 0.15 * Math.sin(tt * 0.8 + k), 0, Math.PI * 2); ctx.fill();
    }
    for (let k = 0; k < 14; k++) { const x = 1420 + k * 24, y = bed(x) - 3; ctx.fillStyle = `rgba(${Math.round(lerp(150, 236, kReef))},${Math.round(lerp(146, 214, kReef))},${Math.round(lerp(140, 190, kReef))},1)`; ctx.beginPath(); ctx.ellipse(x, y, 9, 5, 0.3, 0, Math.PI * 2); ctx.fill(); }
    // CO2 drawn down from the air over the plume (on "reversing")
    if (kRev > 0) [840, 950, 1170, 1280, 1480, 1590].forEach((x, k) => { if (x > front) return; const y0 = SURF - 120 + ((tt * 40 + k * 37) % 70);
      ctx.globalAlpha = kRev * 0.85; ctx.strokeStyle = '#E6DDD0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 40); ctx.moveTo(x - 7, y0 + 30); ctx.lineTo(x, y0 + 40); ctx.lineTo(x + 7, y0 + 30); ctx.stroke(); ctx.globalAlpha = 1; });
    // surface line
    ctx.strokeStyle = 'rgba(220,235,240,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 300; x <= W; x += 10) ctx.lineTo(x, SURF + 2 * Math.sin(x / 40 + tt * 2)); ctx.stroke();
  }, [s]);
  const buoys = [760, 1060, 1360];
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {/* sensor buoys: tethered, each with a sensor package at mid-water, lit when the plume reaches it */}
      {buoys.map((x, i) => { const hit = smooth(u01(front - x, 0, 200)); return <g key={x} opacity={fade(s, at + 0.3 + i * 0.15, at + 0.8 + i * 0.15)}>
        <line x1={x} x2={x} y1={SURF} y2={bed(x)} stroke="#C9D2DE" strokeOpacity={0.5} strokeWidth={1.5} />
        <rect x={x - 14} y={SURF - 16} width={28} height={22} rx={4} fill="#E8B040" />
        <rect x={x - 8} y={SURF + 150} width={16} height={30} rx={3} fill="#C9D2DE" />
        <circle cx={x} cy={SURF + 165} r={18 + 6 * Math.sin(tt * 4 + i)} fill="none" stroke="#7FD3F0" strokeOpacity={0.8 * hit} strokeWidth={2} />
      </g>; })}
    </svg>
    {buoys.map((x, i) => <div key={x} style={{position: 'absolute', left: x - 70, top: SURF - 74, width: 140, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 19, color: '#E6F4F8',
      opacity: fade(s, at + 0.3 + i * 0.15, at + 0.8 + i * 0.15), textShadow: '0 1px 4px rgba(0,0,0,0.8)'}}>pH {pHloc(x).toFixed(2)}</div>)}
    <Head t="Alkalinity added at the coast" sub="the 2030s, as first trialled in Halifax Harbour and the Gulf of Maine · illustrative" o={fade(s, at, at + 0.5)} />
    <Lab x={OUT.x + 30} y={OUT.y + 18} t="a mild mineral (magnesium hydroxide) through an existing outfall" size={20} mono c="#E6F4F8" o={fade(s, C.meas, C.alk)} shadow />
    <Lab x={buoys[0] - 60} y={SURF + 228} t="every release tracked: tracer dye, sensors, models" size={20} mono c="#BFE6F2" o={fade(s, C.alk, C.alk + 0.5)} shadow />
    <Lab x={720} y={SURF - 170} t="the water draws more CO₂ from the air" size={22} c={WHITE} o={kRev} shadow />
    {/* pH gauge, top right */}
    {(() => { const X0 = 1380, X1 = 1840, Y = 200, px = (v: number) => X0 + ((v - 7.95) / 0.3) * (X1 - X0), cur = pHloc(1360); return <div style={{opacity: fade(s, C.rev - 0.3, C.rev + 0.2)}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <rect x={X0 - 24} y={Y - 70} width={X1 - X0 + 48} height={130} fill="rgba(12,20,28,0.8)" />
        <line x1={X0} x2={X1} y1={Y} y2={Y} stroke="#E6DDD0" strokeOpacity={0.6} strokeWidth={2} />
        {[[8.2, '1850'], [8.05, 'today']].map(([v, t]) => <g key={t as string}><line x1={px(v as number)} x2={px(v as number)} y1={Y - 10} y2={Y + 10} stroke="#E6DDD0" strokeWidth={2} />
          <text x={px(v as number)} y={Y + 34} fill="#E6DDD0" fontFamily={F_MACHINE} fontSize={18} textAnchor="middle">{t} · {(v as number).toFixed(2)}</text></g>)}
        <circle cx={px(cur)} cy={Y} r={9} fill="#7FD3F0" />
      </svg>
      <Lab x={X0} y={Y - 58} t="pH at the reef, rising back" size={22} c={WHITE} />
    </div>; })()}
    <Lab x={1340} y={bed(1500) - 150} t="shells and reefs build more easily" size={24} c="#F5D3A0" o={kReef} shadow />
  </AbsoluteFill>;
};
