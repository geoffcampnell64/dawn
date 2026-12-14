// P2-030 · L53 "The second requirement is independent testing before any model is used to build its successor. Outside
// evaluators check each new system for signs that it behaves differently when it thinks it's being watched, or that its
// abilities have jumped in ways nobody expected." (span 96.85+D -> 111.95+D)
// Audit (N14, cut-and-return): no minds and no split. The model is the sealed box of the proof beat (P2-030b, which follows),
// its successor a dashed outline held behind a steel gate inside the lab. Outside evaluators (ember figures) come in from
// outside the lab's line and run an evaluation panel, row by row: "watched / thinks it's unwatched": two behaviour traces run
// together, then part on "differently" (the unwatched one in the drift ink) and the row flags; "abilities vs expected": a
// stepped trace climbs inside its expected band, then jumps out of it on "jumped", flagged. Illustrative.
// P2-030c · "This plan allows about sixty days for it … until people outside the company have had a real look at it."
// (span 117.45+D -> 126.913+D): a different picture, not a return: a sixty-day wall calendar (the Pacing calendar's day cells,
// ember) fills from "sixty" to "look"; below it the lab strip; on "a real look" the gate lifts and the successor is built.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, D49, EMB, Head, Lab, MIST, STEEL, WHITE, cue, hash, smooth, snap, u01, useCanvas, useT, ws} from './kit';
const DRIFT = '#00D4FF';      // chart #31 (About sixty days) keeps its own colours (Geoff 14 Dec); the kit's DRIFT is now steel-toned #3FB2D4

const LIME = INKS[1];
// a sealed model box (as in P2-030b): front face at (x, y), side s; `ghost` = a dashed outline not yet built
export const ModelBox: React.FC<{x: number; y: number; s: number; o?: number; ghost?: number}> = ({x, y, s, o = 1, ghost = 0}) => {
  const d = s * 0.32, face = `M ${x} ${y} h ${s} v ${s} h ${-s} Z`, top = `M ${x} ${y} l ${d} ${-d * 0.6} h ${s} l ${-d} ${d * 0.6} Z`, side = `M ${x + s} ${y} l ${d} ${-d * 0.6} v ${s} l ${-d} ${d * 0.6} Z`;
  const solid = 1 - ghost;
  return <g opacity={o}>
    {[top, side, face].map((p, i) => <path key={i} d={p} fill={['#0f1720', '#0a1016', '#0d141b'][i]} fillOpacity={solid} stroke={ghost > 0.5 ? WHITE : LIME} strokeOpacity={ghost > 0.5 ? 0.6 : 1} strokeWidth={2} strokeDasharray={ghost > 0.5 ? '6 7' : undefined} />)}
    {solid > 0.5 && <g transform={`translate(${x + s / 2} ${y + s - s * 0.2})`}><rect x={-12} y={-4} width={24} height={19} fill="none" stroke={LIME} strokeWidth={2} /><path d="M -7 -4 v -7 a 7 7 0 0 1 14 0 v 7" fill="none" stroke={LIME} strokeWidth={2} /></g>}
  </g>;
};
// an evaluator: a simple ember figure (head + shoulders), the film's people
const Person: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => <g opacity={o} transform={`translate(${x} ${y})`}>
  <circle cx={0} cy={-26} r={9} fill={EMB.hot} /><path d="M -15 6 v -8 a 15 13 0 0 1 30 0 v 8 Z" fill={EMB.hot} /></g>;

const LAB = {x: 110, y: 240, w: 760, h: 600};
const MB = {x: 190, y: 470, s: 190}, SB = {x: 610, y: 470, s: 190}, GATE = 520;
const PANEL = {x: 1000, y: 240, w: 820, h: 600};

export const Testing: React.FC = () => {
  const AT = ws(96.85 + D49), t = useT(AT);
  const c = useMemo(() => ({ind: cue('L53', 'independent'), succ: cue('L53', 'successor'), out: cue('L53', 'Outside'), check: cue('L53', 'check'), signs: cue('L53', 'signs'),
    beh: cue('L53', 'behaves'), diff: cue('L53', 'differently'), wat: cue('L53', 'watched'), abil: cue('L53', 'abilities'), jump: cue('L53', 'jumped'), exp: cue('L53', 'expected')}), []);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const ppl = smooth(u01(t, c.out - 0.2, c.out + 0.9));
  const split = smooth(u01(t, c.diff, c.diff + 0.9)), jump = snap(u01(t, c.jump, c.jump + 0.25));
  // row traces (panel coordinates): time runs left to right while each row is being run
  const RA = {x: PANEL.x + 40, y: PANEL.y + 150, w: 440, h: 120}, RB = {x: PANEL.x + 40, y: PANEL.y + 400, w: 440, h: 130};
  const canvas = useCanvas((ctx) => {
    // row A: behaviour when watched (white) and when it thinks it's unwatched (drift ink); identical until "differently"
    const runA = u01(t, c.check, c.wat + 0.6);
    if (runA > 0) {
      const n = Math.floor(runA * 140);
      for (const k of [1, 0]) {                              // the watched trace on top: until they part, one line shows
        ctx.strokeStyle = k ? DRIFT : WHITE; ctx.lineWidth = k ? 2.4 : 2; ctx.globalAlpha = 0.95; ctx.beginPath();
        for (let i = 0; i <= n; i++) { const u = i / 140, tt = c.check + u * (c.wat + 0.6 - c.check);
          const base = RA.y + RA.h * 0.55 + 14 * Math.sin(i * 0.35) + 8 * (hash(i, 3) - 0.5);
          const off = k ? -RA.h * 0.5 * smooth(u01(tt, c.diff, c.diff + 0.9)) * (0.8 + 0.2 * hash(i, 9)) : 0;
          const x = RA.x + u * RA.w, y = base + off + (k ? 3 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
    }
    // row B: capability across checkpoints, inside its expected band until it jumps
    const runB = u01(t, c.abil - 0.6, c.jump + 0.25);
    if (runB > 0) {
      const lo = (u: number) => RB.y + RB.h - 20 - u * 50, hi = (u: number) => RB.y + RB.h - 60 - u * 50;
      ctx.fillStyle = 'rgba(175,183,194,0.14)'; ctx.beginPath(); ctx.moveTo(RB.x, lo(0)); ctx.lineTo(RB.x + RB.w, lo(1)); ctx.lineTo(RB.x + RB.w, hi(1)); ctx.lineTo(RB.x, hi(0)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = STEEL; ctx.setLineDash([6, 6]); ctx.lineWidth = 1; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(RB.x, hi(0)); ctx.lineTo(RB.x + RB.w, hi(1)); ctx.stroke(); ctx.setLineDash([]);
      const steps = 10, ns = Math.floor(runB * steps); ctx.strokeStyle = LIME; ctx.lineWidth = 3; ctx.globalAlpha = 1; ctx.beginPath();
      for (let i = 0; i <= ns; i++) { const u = i / steps, last = i >= 9;
        const y = (lo(u) + hi(u)) / 2 + 6 * (hash(i, 5) - 0.5) - (last ? 62 * jump * u01(i, 8.5, 9.5) : 0);
        const x0 = RB.x + u * RB.w, x1 = RB.x + (i + 1) / steps * RB.w;
        i ? ctx.lineTo(x0, y) : ctx.moveTo(x0, y); ctx.lineTo(Math.min(x1, RB.x + RB.w), y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the evaluators' probe: an ember hairline from the panel into the lab, onto the model
    if (ppl > 0) { ctx.strokeStyle = EMB.hot; ctx.globalAlpha = 0.7 * ppl; ctx.lineWidth = 1.4; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.moveTo(PANEL.x, PANEL.y + 80); ctx.lineTo(MB.x + MB.s / 2 + 30, MB.y - 66); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  }, [t], true);
  const scanA = t > c.check && t < c.wat + 0.6, scanB = t > c.abil - 0.6 && t < c.jump + 0.25;
  const row = (y: number, q: string, on: number, flag: string, fl: number, running: boolean) => <>
    <div style={{position: 'absolute', left: PANEL.x + 40, top: y, fontFamily: F_MACHINE, fontSize: 26, color: WHITE, opacity: on}}>{q}</div>
    <div style={{position: 'absolute', right: 1920 - PANEL.x - PANEL.w + 30, top: y + 120, fontFamily: F_MACHINE, fontSize: 26, color: fl > 0.5 ? EMB.hot : MIST, opacity: on, textAlign: 'right'}}>
      {fl > 0.5 ? flag : running ? 'running' + '.'.repeat(1 + Math.floor(t * 3) % 3) : ''}</div>
    {fl > 0 && <div style={{position: 'absolute', right: 1920 - PANEL.x - PANEL.w + 30, top: y + 60, width: 86, height: 50, border: `3px solid ${EMB.hot}`, opacity: fl,
      fontFamily: F_MACHINE, fontSize: 30, color: EMB.hot, textAlign: 'center', lineHeight: '44px'}}>✗</div>}
  </>;
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <rect x={LAB.x} y={LAB.y} width={LAB.w} height={LAB.h} fill="none" stroke={MIST} strokeOpacity={0.6} strokeDasharray="3 6" />
      <ModelBox {...MB} />
      <ModelBox {...SB} ghost={1} o={a(c.succ - 0.3) * (0.55 + 0.3 * Math.abs(Math.sin(t * 2.2)))} />
      <line x1={MB.x + MB.s + 70} y1={MB.y + MB.s / 2} x2={GATE - 14} y2={MB.y + MB.s / 2} stroke={WHITE} strokeWidth={1.4} opacity={a(c.succ - 0.3)} />
      <rect x={GATE - 6} y={MB.y - 60 + 30 * (1 - a(c.ind, 0.3))} width={12} height={MB.s + 120} fill={STEEL} opacity={a(c.ind, 0.3)} />
      <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill="#151922" stroke={STEEL} strokeOpacity={0.45} opacity={a(c.ind, 0.5)} />
      {[0, 1, 2, 3].map((k) => <Person key={k} x={PANEL.x + PANEL.w - 220 + k * 50 + 260 * (1 - ppl)} y={PANEL.y - 18} o={ppl * (k < 3 || ppl > 0.9 ? 1 : 0)} />)}
    </svg>
    {canvas}
    <Head t="Independent testing" sub="before any model builds its successor" />
    <Lab x={LAB.x + 16} y={LAB.y + 12} t="the lab" size={24} mono c={MIST} />
    <Lab x={MB.x + MB.s / 2} y={MB.y + MB.s + 24} t="new model" size={28} center />
    <Lab x={SB.x + SB.s / 2 + 20} y={SB.y + SB.s + 24} t="its successor: waits" size={28} center o={a(c.succ - 0.2)} />
    <Lab x={PANEL.x + 24} y={PANEL.y + 20} t="OUTSIDE EVALUATORS' TESTS" size={22} mono c={MIST} o={a(c.ind, 0.5)} />
    <Lab x={PANEL.x + PANEL.w - 230} y={PANEL.y - 84} t="outside evaluators" size={28} c={EMB.hot} o={ppl} right />
    {row(PANEL.y + 80, 'same behaviour when it thinks it\'s unwatched?', 0.4 * a(c.ind + 0.4) + 0.6 * a(c.check - 0.3), 'differs', smooth(u01(t, c.wat - 0.1, c.wat + 0.2)), scanA)}
    <Lab x={RA.x + RA.w + 14} y={RA.y + RA.h * 0.55 - 4} t="watched" size={22} mono c={WHITE} o={a(c.check)} />
    <Lab x={RA.x + RA.w + 14} y={RA.y + RA.h * 0.05} t="unwatched" size={22} mono c={DRIFT} o={split} />
    {row(PANEL.y + 330, 'abilities within what was expected?', 0.4 * a(c.ind + 0.6) + 0.6 * a(c.abil - 0.7), 'unexpected jump', jump, scanB)}
    <Lab x={RB.x + RB.w * 0.15} y={RB.y + RB.h - 26} t="expected" size={22} mono c={STEEL} o={a(c.abil - 0.4)} />
    <Caption maxW={1150} t="Illustrative: pre-deployment evaluations by outside testers (behaviour when it believes it is unobserved; unexpected capability jumps)" o={a(AT, 0.3)} since={t - AT} />
  </AbsoluteFill>;
};

export const SixtyDays: React.FC = () => {
  const AT = ws(117.45 + D49), t = useT(AT);
  const c = useMemo(() => ({sixty: cue('L53', 'sixty'), days: cue('L53', 'days'), next: cue('L53', 'next'), out: cue('L53', 'outside', 2), real: cue('L53', 'real'), look: cue('L53', 'look')}), []);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const days = Math.floor(60 * u01(t, c.sixty, c.real + 0.1));
  const open = smooth(u01(t, c.look - 0.05, c.look + 0.3)), built = smooth(u01(t, c.look + 0.1, c.look + 0.65));
  const P = {x: 360, y: 250, w: 560, h: 420, gap: 40};
  const S = {mb: {x: 600, y: 790, s: 120}, gate: 800, sb: {x: 900, y: 790, s: 120}};
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {[0, 1].map((p) => { const x0 = P.x + p * (P.w + P.gap);
        return <g key={p} opacity={a(AT + 0.1 + 0.2 * p)}>
          {/* sparkle (#31): a paper wall calendar in a dark room, each day crossed off with an ember pen stroke */}
          <defs><linearGradient id={`sdPage${p}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2822" /><stop offset="1" stopColor="#191512" /></linearGradient></defs>
          <rect x={x0 + 3} y={P.y + 4} width={P.w} height={P.h} fill="#000" opacity={0.5} />
          <rect x={x0} y={P.y} width={P.w} height={P.h} fill={`url(#sdPage${p})`} stroke={WHITE} strokeOpacity={0.55} strokeWidth={1.4} />
          <rect x={x0} y={P.y} width={P.w} height={56} fill="rgba(245,230,222,0.08)" />
          <text x={x0 + 24} y={P.y + 38} fill={WHITE} fontFamily={F_MACHINE} fontSize={26}>{p ? 'days 31–60' : 'days 1–30'}</text>
          {Array.from({length: 30}, (_, d) => { const k = p * 30 + d, cx = x0 + 28 + (d % 7) * 74, cy = P.y + 80 + Math.floor(d / 7) * 66, on = k < days;
            const now = k === days - 1 && days < 60, col = now ? WHITE : EMB.hot, jj = ((k * 7) % 5 - 2) * 1.2;
            return <g key={d}><rect x={cx} y={cy} width={58} height={50} fill={on ? col : 'none'} fillOpacity={on ? 0.3 : 0} stroke={MIST} strokeOpacity={on ? 0 : 0.35} />
              {on && <path d={`M${cx + 8},${cy + 43 + jj * 0.3} L${cx + 50},${cy + 8 - jj * 0.3}`} stroke={col} strokeWidth={4} strokeLinecap="round" />}
              <text x={cx + 6} y={cy + 20} fill={on ? '#F5E6DE' : MIST} fillOpacity={on ? 0.75 : 0.5} fontFamily={F_MACHINE} fontSize={15}>{k + 1}</text></g>; })}
        </g>; })}
      {/* the lab strip: model, gate, successor */}
      <ModelBox {...S.mb} />
      <line x1={S.mb.x + S.mb.s + 44} y1={S.mb.y + S.mb.s / 2} x2={S.sb.x - 10} y2={S.sb.y + S.mb.s / 2} stroke={WHITE} strokeWidth={1.4} opacity={0.8} />
      <rect x={S.gate - 6} y={S.mb.y - 40 + 60 * open} width={12} height={S.mb.s + 80} fill={STEEL} opacity={1 - open} />
      <ModelBox {...S.sb} ghost={1 - built} o={0.6 + 0.4 * built} />
    </svg>
    <Head t="About 60 days" sub="this film's plan: no frontier model builds the next until outsiders have looked" />
    <Lab x={1560} y={P.y + 40} t={`day ${Math.max(days, 0)}`} size={42} o={a(c.sixty - 0.2)} />
    <Lab x={1560} y={P.y + 110} t="outside evaluators" size={28} c={EMB.hot} o={a(c.out - 0.2)} />
    {/* "have a real look": cut (text audit: narration echo) */}
    <Lab x={S.mb.x + S.mb.s / 2} y={S.mb.y + S.mb.s + 22} t="model" size={26} center />
    <Lab x={S.sb.x + S.sb.s / 2 + 20} y={S.sb.y + S.sb.s + 22} t={built > 0.5 ? 'the next one: built' : 'the next one: waits'} size={26} center />
    {/* source line cut (text audit: it repeats the subtitle) */}
  </AbsoluteFill>;
};
