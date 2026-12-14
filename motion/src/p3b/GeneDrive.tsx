// L75 "Gene drives, which spread a trait through a whole wild population, wait until designs that limit themselves or can be
// reversed have been proven." (31.24 -> 38.24 s, v03 time)
// Review 6 (P3B v03): a SPINNING representation, a short on-screen DEFINITION, and a far clearer depiction of the data.
//   left:  a chromosome pair as two slowly spinning DNA helices. The drive (lime) sits on one copy; it cuts the partner copy at the
//          same place and copies itself in, so both copies carry it and nearly every offspring inherits it (not half).
//   right: one chart, share of a caged population carrying the trait, by generation. Normal inheritance stays where it started
//          (25%); the drive rises to the whole population. Both lines are a simple inheritance model (drive allele p' = p + e p(1-p),
//          e = 0.6, set so the model reaches everyone in the 7-11 generations measured in caged trials, Kyrou et al. 2018: the
//          measured window is the bracket). "Limit themselves" and "reversed" are drawn dashed: design goals, illustrative.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Lab, MIST, PAPER, Source, fade, smooth, snap, u01, useS} from './kit';

const TRAIT = INKS[1], WILD = '#8E97A6', UNDO = '#6FD3FF', LIMIT = '#F5E6DE';
const G1 = 14;                                                       // generations on the chart
// carriers (share with at least one copy) per generation, from the allele frequency p
const carriers = (p: number) => 1 - (1 - p) * (1 - p);
const run = (e: (g: number) => number, p0 = 0.134) => { const out = [carriers(p0)]; let p = p0; for (let g = 1; g <= G1; g++) { const k = e(g); p = Math.max(0, Math.min(1, p + k * p * (1 - p))); out.push(carriers(p)); } return out; };
const NORMAL = Array.from({length: G1 + 1}, () => carriers(0.134));                          // Mendelian: stays where it started
const DRIVE = run(() => 0.6);
// illustrative designs: a self-limiting drive (its push fades out each generation, the element is lost), and a reversal drive
// released at generation 5 that overwrites the first (carriers of the original fall back to zero)
const LIMITED = Array.from({length: G1 + 1}, (_, g) => (0.25 + 0.53 * (1 - Math.exp(-g / 1.6))) * Math.exp(-Math.max(0, g - 4) / 2.2));
const REVERSED = DRIVE.map((v, g) => (g <= 5 ? v : v * Math.pow(0.42, g - 5)));

const CH = {x: 1040, y: 340, w: 760, h: 420};
const gx = (g: number) => CH.x + (g / G1) * CH.w, gy = (v: number) => CH.y + CH.h - v * CH.h;
const pathOf = (vals: number[], upto: number) => {
  const pts: string[] = []; const n = Math.min(G1, upto);
  for (let i = 0; i <= Math.floor(n); i++) pts.push(`${pts.length ? 'L' : 'M'}${gx(i).toFixed(1)},${gy(vals[i]).toFixed(1)}`);
  if (n % 1 > 0 && n < G1) { const i = Math.floor(n), f = n - i; pts.push(`L${gx(n).toFixed(1)},${gy(vals[i] + (vals[i + 1] - vals[i]) * f).toFixed(1)}`); }
  return pts.join('');
};
const at = (vals: number[], n: number) => { const i = Math.min(G1 - 1, Math.floor(n)), f = Math.min(1, n - i); return vals[i] + (vals[i + 1] - vals[i]) * f; };

// two helices drawn on a canvas, spinning about their long axes
const HX0 = 110, HX1 = 860, HY = [430, 640], AMP = 46, TURN = 128;
const SEG: [number, number] = [0.44, 0.62];                           // the drive's place on the chromosome (fraction of length)
const drawHelix = (ctx: CanvasRenderingContext2D, cy: number, t: number, spin: number, seg: number, cut: number, dim: number) => {
  const L = HX1 - HX0, N = 150;
  type Pt = {x: number; y: number; z: number; s: number};
  const strands: Pt[][] = [[], []];
  for (let i = 0; i <= N; i++) { const u = i / N, x = HX0 + u * L, th = (x / TURN) * Math.PI * 2 + spin;
    for (let s = 0; s < 2; s++) { const a = th + s * Math.PI; strands[s].push({x, y: cy + AMP * Math.sin(a), z: Math.cos(a), s: u}); } }
  const inSeg = (u: number) => u >= SEG[0] && u <= SEG[1];
  const segCol = (u: number) => (inSeg(u) && (u - SEG[0]) / (SEG[1] - SEG[0]) <= seg ? TRAIT : WILD);
  const gap = (u: number) => cut > 0 && Math.abs(u - (SEG[0] + SEG[1]) / 2) < 0.012 * cut && seg < 0.05;
  // rungs (base pairs) first, back to front
  for (let i = 0; i <= N; i += 3) { const a = strands[0][i], b = strands[1][i]; if (gap(a.s)) continue;
    ctx.strokeStyle = segCol(a.s); ctx.globalAlpha = (0.25 + 0.25 * (a.z + b.z + 2) / 4) * dim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // backbones as short segments, depth-shaded
  for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) { const a = strands[s][i], b = strands[s][i + 1]; if (gap(a.s)) continue;
    const z = (a.z + 1) / 2; ctx.strokeStyle = segCol(a.s); ctx.globalAlpha = (0.35 + 0.65 * z) * dim; ctx.lineWidth = 3 + 4 * z;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.globalAlpha = 1;
};

export const GeneDrive: React.FC<{at: number}> = () => {
  const t = useS();
  const ref = useRef<HTMLCanvasElement>(null);
  const hel = fade(t, 31.0, 31.4), def = fade(t, 31.45, 31.9);
  const cut = smooth(u01(t, 31.9, 32.25)), copy = smooth(u01(t, 32.3, 33.1));        // the drive cuts the partner copy, then copies in
  const wait = smooth(u01(t, 34.84, 35.3));                                            // "wait until": the mechanism steps back
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    if (hel <= 0) return; ctx.lineCap = 'round';
    const spin = t * 1.1, dim = hel * (1 - 0.55 * wait);
    drawHelix(ctx, HY[0], t, spin, 1, 0, dim);
    drawHelix(ctx, HY[1], t, spin + 0.9, copy, cut, dim);
  }, [t]); // eslint-disable-line
  const chart = fade(t, 32.1, 32.5);
  const nN = interp(t, 32.3, 33.2) * G1, nD = interp(t, 32.6, 34.1) * G1;
  const nL = interp(t, 35.4, 36.6) * G1, nR = interp(t, 37.0, 38.1) * G1;
  const proven = fade(t, 38.05, 38.4);
  const segX = (HX0 + (HX1 - HX0) * (SEG[0] + SEG[1]) / 2);
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    {/* the definition */}
    <div style={{position: 'absolute', left: 110, top: 70, width: 820, opacity: def}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 56, color: TRAIT}}>Gene drive</div>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 28, color: PAPER, lineHeight: 1.3, marginTop: 10}}>
        a gene that copies itself onto the partner chromosome, so nearly every offspring inherits it (normally half do)</div>
    </div>
    {/* labels on the chromosome pair */}
    <Lab x={HX0} y={HY[0] - AMP - 46} t="copy from one parent: carries the drive" size={21} mono c={TRAIT} o={hel * (1 - 0.6 * wait)} />
    <Lab x={HX0} y={HY[1] - AMP - 46} t={copy > 0.6 ? 'partner copy: now carries it too' : cut > 0.3 ? 'the drive cuts the partner copy here' : 'copy from the other parent: wild type'} size={21} mono c={copy > 0.6 ? TRAIT : PAPER} o={hel * (1 - 0.6 * wait)} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {cut > 0 && copy < 0.6 && <g opacity={cut * (1 - smooth(u01(copy, 0.3, 0.6)))}><path d={`M${segX},${HY[0] + AMP + 14} L${segX},${HY[1] - AMP - 14}`} stroke={TRAIT} strokeWidth={2} strokeDasharray="6 6" />
        <polygon points={`${segX - 8},${HY[1] - AMP - 26} ${segX + 8},${HY[1] - AMP - 26} ${segX},${HY[1] - AMP - 12}`} fill={TRAIT} /></g>}
      {/* the chart */}
      <g opacity={chart * (1 - 0.0 * wait)}>
        <line x1={CH.x} x2={CH.x + CH.w} y1={gy(0)} y2={gy(0)} stroke="#6B5546" strokeWidth={1.5} />
        {[0, 0.5, 1].map((v) => <g key={v}><line x1={CH.x} x2={CH.x + CH.w} y1={gy(v)} y2={gy(v)} stroke="rgba(255,255,255,0.07)" />
          <text x={CH.x - 14} y={gy(v) + 7} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{v * 100}%</text></g>)}
        {[0, 2, 4, 6, 8, 10, 12, 14].map((g) => <text key={g} x={gx(g)} y={gy(0) + 34} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>{g}</text>)}
        <text x={CH.x + CH.w} y={gy(0) + 68} textAnchor="end" fill={MIST} fontFamily={F_MACHINE} fontSize={20}>generations</text>
        <text x={CH.x} y={CH.y - 120} fill={PAPER} fontFamily={F_NARRATOR} fontSize={30} fontWeight={300} style={{fontStretch: '125%'}}>Share of a population carrying the trait</text>
        <text x={CH.x} y={CH.y - 88} fill={MIST} fontFamily={F_MACHINE} fontSize={19}>caged mosquitoes · inheritance model, matched to caged trials</text>
        {/* measured window: caged trials, everyone carries the drive by generation 7-11 */}
        <g opacity={fade(t, 33.6, 34.0)}>
          <rect x={gx(7)} y={gy(1) - 8} width={gx(11) - gx(7)} height={16} fill="rgba(212,240,0,0.18)" />
          <path d={`M${gx(7)},${gy(1) - 22} V${gy(1) - 30} H${gx(11)} V${gy(1) - 22}`} fill="none" stroke={PAPER} strokeWidth={1.4} />
          <text x={gx(9)} y={gy(1) - 40} textAnchor="middle" fill={PAPER} fontFamily={F_MACHINE} fontSize={18}>measured in cages: all carry it by gen 7–11</text>
        </g>
        <path d={pathOf(NORMAL, nN)} fill="none" stroke={WILD} strokeWidth={3.5} opacity={1 - 0.5 * wait} />
        {nN > 0.2 && <text x={gx(Math.min(G1, nN)) + 12} y={gy(NORMAL[0]) + 34} textAnchor="end" fill={WILD} fontFamily={F_MACHINE} fontSize={21} opacity={(1 - wait) * fade(t, 32.9, 33.2)}>normal inheritance: stays put</text>}
        {/* lift (#49): the drive spreads like a light through the population: a soft glow under its curve */}
        <path d={pathOf(DRIVE, nD)} fill="none" stroke={TRAIT} strokeWidth={14} opacity={0.3 * (1 - 0.55 * wait)} style={{filter: 'blur(6px)'}} />
        <path d={pathOf(DRIVE, nD)} fill="none" stroke={TRAIT} strokeWidth={4.5} opacity={1 - 0.55 * wait} />
        {nD > 0.2 && nD < G1 && <circle cx={gx(nD)} cy={gy(at(DRIVE, nD))} r={7} fill={TRAIT} />}
        <text x={gx(G1)} y={gy(0.86)} textAnchor="end" fill={TRAIT} fontFamily={F_MACHINE} fontSize={22} opacity={fade(t, 33.9, 34.2) * (1 - 0.55 * wait)}>gene drive: the whole population</text>
        {/* review_dataviz #49: the 25% start shown once, in the empty band below it */}
        <text x={gx(0) + 12} y={gy(0.25) + 32} fill={PAPER} fontFamily={F_MACHINE} fontSize={20} opacity={fade(t, 32.6, 33.0)}>start: 25% carry it</text>
        {/* the two designs that must be proven first (illustrative, dashed) */}
        <path d={pathOf(LIMITED, nL)} fill="none" stroke={LIMIT} strokeWidth={3.5} strokeDasharray="12 8" />
        {nL > 0.2 && nL < G1 && <circle cx={gx(nL)} cy={gy(at(LIMITED, nL))} r={6} fill={LIMIT} />}
        {/* review #49: labels moved into the empty area right of the curves, with leader lines */}
        <g opacity={fade(t, 36.2, 36.5)}><line x1={gx(8.3) - 6} y1={gy(0.66) - 6} x2={gx(6) + 6} y2={gy(at(LIMITED, 6)) - 4} stroke={LIMIT} strokeWidth={1.2} />
          <text x={gx(8.3)} y={gy(0.70)} fill={LIMIT} fontFamily={F_MACHINE} fontSize={21}>limits itself:</text>
          <text x={gx(8.3)} y={gy(0.70) + 26} fill={LIMIT} fontFamily={F_MACHINE} fontSize={21}>spreads, then fades out</text></g>
        <path d={pathOf(REVERSED, nR)} fill="none" stroke={UNDO} strokeWidth={3.5} strokeDasharray="12 8" />
        {nR > 5 && <g opacity={fade(t, 37.4, 37.6)}><line x1={gx(5)} x2={gx(5)} y1={gy(0)} y2={gy(1) + 40} stroke={UNDO} strokeWidth={1.5} />
          <text x={gx(5) - 10} y={gy(0.97)} textAnchor="end" fill={UNDO} fontFamily={F_MACHINE} fontSize={20}>second drive released</text></g>}
        <g opacity={fade(t, 37.9, 38.2)}><line x1={gx(8.3) - 6} y1={gy(0.42) - 6} x2={gx(7) + 6} y2={gy(at(REVERSED, 7)) - 4} stroke={UNDO} strokeWidth={1.2} />
          <text x={gx(8.3)} y={gy(0.42)} fill={UNDO} fontFamily={F_MACHINE} fontSize={21}>reversed: back to wild</text></g>
      </g>
    </svg>
    {/* "have been proven" */}
    <div style={{position: 'absolute', left: 110, top: 790, width: 820, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 32, color: PAPER, opacity: proven}}>
      proven first · no gene drive has been released in the wild</div>
    <div style={{position: 'absolute', left: 110, top: 800, padding: '8px 14px', border: `1.5px solid ${PAPER}`, fontFamily: F_MACHINE, fontSize: 22, color: PAPER,
      opacity: fade(t, 34.9, 35.3) * (1 - fade(t, 37.75, 38.05)), background: 'rgba(0,0,0,0.6)'}}>today: confined to labs and indoor cages</div>
    <Source t="Model: drive allele p′ = p + 0.6·p(1−p), start 25% carriers · caged trials: Kyrou et al., Nature Biotechnology 2018; Hammond et al., Nature Communications 2021" />
  </AbsoluteFill>;
};
const interp = (t: number, a: number, b: number) => smooth(u01(t, a, b));
void snap;
