// P2A code shots, part 1: the approval log (L41), the racing runs (L41), the lattice and the TLS panel (L43).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, MIST, WHITE, hash, rng, smooth, snap, u01} from './kit';

// ---------------------------------------------------------------------------------------------------------------------
// P2-009 (72.0 -> 78.9) "Or the people nominally in charge keep approving decisions they can no longer follow, until
// approval is a formality." A living decision log. Machine decisions arrive in ink; a person (ember) reads each one (the
// ember underline sweeping along it) and signs it off. The rows come faster; the reading sweep gets shorter, the sign-offs
// keep landing; by "formality" the rows stream past as unreadable bars and every one is stamped anyway.
const VERBS = ['reallocate', 'merge', 'start', 'retire', 'deploy', 'rewrite', 'approve budget for', 'expand', 'pause', 'retrain'];
const OBJS = ['cluster C-7 to run 2f9e', '1,904 code changes into the training stack', 'successor run 30a1', 'evaluation suite v12',
  'model 7b-ops to 40 regions', 'the grader for practice tasks', '2.1 GW of new capacity', 'data pipeline 88', 'agent fleet 4,300', 'monitor m-19'];
const rate = (t: number) => (t < 74.3 ? 0.95 : t < 76.7 ? 0.95 + (t - 74.3) / 2.4 * 4 : 5 + (t - 76.7) * 7);     // rows per second
export const ApprovalLog: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  // rows arrived so far (integral of the rate), and each row's arrival time
  const arr = useMemo(() => { const a: number[] = []; let n = 0, x = 72.0 - 6 / 0.95; for (; x < 79.5; x += 1 / 96) { n += rate(Math.max(72, x)) / 96; while (a.length < Math.floor(n)) a.push(x); } return a; }, []);
  const N = arr.filter((x) => x <= t).length;
  const rowH = 60, reviewY = 840, x0 = 150, signX = 1500;
  const speed = rate(t);
  const rows = [];
  for (let i = Math.max(0, N - 16); i < N; i++) {
    const age = t - arr[i];
    // scroll: newest row enters at the review line; older rows move up one row height per arrival
    const y = reviewY - (N - 1 - i) * rowH + (1 - snap((t - arr[N - 1]) / Math.min(0.25, 0.8 / speed))) * rowH * (i === N - 1 ? 1 : 1);
    if (y < 250) continue;
    const dwell = (i + 1 < arr.length ? arr[i + 1] : 99) - arr[i];                    // time this row had at the review line
    const read = Math.min(1, Math.min(age, dwell) / 1.0);                             // reading takes a person ~1 s
    const signed = age >= Math.min(dwell, 0.85) || (i < N - 1);
    const ink = INKS[1 + (i % 6)], blur = speed > 7.5 && i > N - 12;
    const txt = `#${48213 + i}  ${VERBS[Math.floor(hash(i, 1) * VERBS.length)]} ${OBJS[Math.floor(hash(i, 2) * OBJS.length)]}  ·  rationale ${(1 + Math.floor(hash(i, 3) * 9)).toLocaleString()},${String(Math.floor(hash(i, 4) * 900) + 100)} pages`;
    const tw = txt.length * 15.6;
    rows.push(<div key={i} style={{position: 'absolute', left: 0, top: y, width: W, height: rowH}}>
      {blur ? <div style={{position: 'absolute', left: x0, top: 22, width: tw * (0.7 + 0.3 * hash(i, 9)), height: 14, background: ink, opacity: 0.55}} />
        : <div style={{position: 'absolute', left: x0, top: 10, fontFamily: F_MACHINE, fontSize: 26, color: ink, whiteSpace: 'nowrap'}}>{txt}</div>}
      {!blur && <div style={{position: 'absolute', left: x0, top: 50, width: tw * read, height: 3, background: EMB.ember}} />}
      {signed && <div style={{position: 'absolute', left: signX, top: 8, padding: '2px 12px', border: `2px solid ${EMB.hot}`, color: EMB.hot, fontFamily: F_MACHINE, fontSize: 24,
        transform: `rotate(${-3 + 6 * hash(i, 7)}deg)`}}>approved</div>}
    </div>);
  }
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.035 * u01(t, 72, 78.9)})`, transformOrigin: '50% 60%'}}>
      {rows}
      <div style={{position: 'absolute', left: x0, top: 200, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>decisions proposed by the system</div>
      <div style={{position: 'absolute', left: signX, top: 200, fontFamily: F_MACHINE, fontSize: 24, color: EMB.hot}}>human sign-off</div>
      <div style={{position: 'absolute', left: x0 - 30, width: W - 2 * x0 + 60, top: reviewY + rowH + 4, height: 1, background: 'rgba(245,230,222,0.25)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #000 0%, #000 21%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 85%, #000 100%)'}} />
    <Caption t="Illustrative" o={0.8} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-011 (92.75 -> 99.4) "In the simulation, runs where labs and governments simply raced failed at this point nearly half
// the time." The SimGrid (P1-023): 4,000 dots, one per simulated future, here the 'no action' arm. On "failed" the runs that
// lost control during the takeoff light up, 1,807 of 4,000 (data/wargame_round4_all_series.js, gates.arms.NOACT.fail["1"] =
// 0.45175), and the tally lands on "half". Held 1.5 s.
const NR = 4000, NF = Math.round(0.45175 * NR), COLS = 100, GX = 162, GY = 262, PITCH = 16;
export const Racing: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const order = useMemo(() => { const r = rng(91); const ix = [...Array(NR).keys()]; for (let i = NR - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return ix; }, []);
  const failT = useMemo(() => { const a = new Float32Array(NR).fill(99); order.slice(0, NF).forEach((d, k) => { a[d] = 96.59 + 1.3 * Math.pow(k / NF, 0.9); }); return a; }, [order]);
  // after the tally, the runs sort: the failures gather into the top band so the share reads as a share
  const dest = useMemo(() => { const d = new Int32Array(NR); let a = 0, b = NF; for (let i = 0; i < NR; i++) d[i] = failT[i] < 99 ? a++ : b++; return d; }, [failT]);
  const lit = Math.round(NF * Math.pow(u01(t, 96.59, 97.89), 1 / 0.9));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < NR; i++) {
      const row = Math.floor(i / COLS), shown = u01(t, 92.8 + row * 0.03, 93.0 + row * 0.03);
      if (shown <= 0) continue;
      const k = smooth(u01(t, 98.0 + (i % COLS) * 0.002 + row * 0.004, 98.75 + (i % COLS) * 0.002 + row * 0.004)), d = dest[i];
      const x = GX + ((i % COLS) + ((d % COLS) - (i % COLS)) * k) * PITCH, y = GY + (row + (Math.floor(d / COLS) - row) * k) * PITCH, wob = 0.15 * Math.sin(t * 2.2 + i * 1.7);
      const on = t >= failT[i] ? snap((t - failT[i]) / 0.15) : 0;
      ctx.globalAlpha = shown;
      ctx.fillStyle = on > 0 ? '#D03A1F' : '#8A909C';
      ctx.beginPath(); ctx.arc(x, y, 2.6 + 1.4 * on + wob, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  const pct = u01(t, 97.75, 98.0);
  return <AbsoluteFill style={{background: '#050405'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * u01(t, at, 99.4)})`, transformOrigin: '50% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <div style={{position: 'absolute', left: GX, top: GY + 40 * PITCH + 14, fontFamily: F_MACHINE, fontSize: 30, color: WHITE, opacity: u01(t, 96.5, 96.8)}}>
        <span style={{color: '#E8553A'}}>{lit.toLocaleString('en-US')}</span> of 4,000 runs lost control during the takeoff
        <span style={{marginLeft: 28, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: '#E8553A', opacity: pct}}>45%</span></div>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>In the simulation: labs and governments race</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>one dot = one simulated future · 4,000 runs with no coordinated action</div>
    </div>
    <Caption t="Simulation (wargame round 4), 'no action' arm · gate 1, control through the takeoff: failed in 45.2% of runs · not a forecast" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-013b (112.9 -> 116.55) "…the mathematics that encryption relies on. That mathematics…": a real 2-D lattice. The public
// basis is long and skewed (steel); a search hops lattice point to lattice point (a bold ink relay) and finds the short vector.
// In two dimensions it is easy; in the hundreds of dimensions encryption uses, it is the hard problem. Always moving.
const B1 = [212, 47], B2 = [331, 118];                                                  // det = 212*118 - 47*331 = 9459
export const Lattice: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS, s = t - at;
  const rot = (-8 + 3.2 * s) * Math.PI / 180, k = 1.75 * (1 + 0.05 * s);
  const P = (a: number, b: number) => { const x = a * B1[0] + b * B2[0], y = a * B1[1] + b * B2[1]; return [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)].map((v) => v * k); };
  // the shortest nonzero vector, by enumeration
  const best = useMemo(() => { let bv = [0, 0], bl = 1e9; for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) { if (!a && !b) continue; const x = a * B1[0] + b * B2[0], y = a * B1[1] + b * B2[1], l = Math.hypot(x, y); if (l < bl) { bl = l; bv = [a, b]; } } return bv; }, []);
  // the search path: from the long basis vector's tip, hop toward the origin through nearby points, ending at the short vector
  const path = useMemo(() => { const p: number[][] = [[1, 0]]; let [a, b] = [1, 0]; const tgt = best;
    for (let i = 0; i < 6 && (a !== tgt[0] || b !== tgt[1]); i++) { a += Math.sign(tgt[0] - a); b += Math.sign(tgt[1] - b); p.push([a, b]); } return p; }, [best]);
  const pts: number[][] = [];
  for (let a = -16; a <= 16; a++) for (let b = -10; b <= 10; b++) { const [x, y] = P(a, b); if (Math.abs(x) < 1300 && Math.abs(y) < 760) pts.push([x, y]); }
  const cx = W / 2 - 330, cy = H / 2 + 120, hops = Math.min(path.length - 1, Math.max(0, (t - 113.7) / 0.22)), found = t >= 113.7 + (path.length - 1) * 0.22;
  const [sx, sy] = P(best[0], best[1]), [e1x, e1y] = P(1, 0), [e2x, e2y] = P(0, 1);
  const rel = (i: number) => P(path[i][0], path[i][1]);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H}>
      <g transform={`translate(${cx},${cy})`}>
        {pts.map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill="#AFB7C2" opacity={0.75} />)}
        <line x1={0} y1={0} x2={e1x} y2={e1y} stroke="#7A8498" strokeWidth={2} /><line x1={0} y1={0} x2={e2x} y2={e2y} stroke="#7A8498" strokeWidth={2} />
        {hops > 0 && <polyline fill="none" stroke={INKS[1]} strokeWidth={3} points={[...Array(Math.ceil(hops) + 1).keys()].map((i) => { const [x, y] = rel(Math.min(i, path.length - 1)); const [px, py] = rel(Math.max(0, i - 1)); const u = i <= hops ? 1 : hops - (i - 1); return `${px + (x - px) * Math.min(1, u)},${py + (y - py) * Math.min(1, u)}`; }).join(' ')} />}
        {[...Array(Math.floor(hops) + 1).keys()].map((i) => { const [x, y] = rel(i); return <rect key={i} x={x - 6} y={y - 6} width={12} height={12} fill={INKS[1]} />; })}
        {found && <g opacity={snap((t - 113.7 - (path.length - 1) * 0.22) / 0.2)}>
          <line x1={0} y1={0} x2={sx} y2={sy} stroke={INKS[2]} strokeWidth={5} /><rect x={sx - 9} y={sy - 9} width={18} height={18} fill={INKS[2]} />
          <text x={sx + 22} y={sy + 8} fill={INKS[2]} fontFamily={F_MACHINE} fontSize={26}>short vector</text></g>}
        <rect x={-7} y={-7} width={14} height={14} fill={WHITE} />
        <text x={e2x + 16} y={e2y + 8} fill="#AFB7C2" fontFamily={F_MACHINE} fontSize={24}>public basis: long and skewed</text>
      </g>
    </svg>
    <div style={{position: 'absolute', left: 110, top: 64, fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 56, color: WHITE}}>A lattice</div>
    <div style={{position: 'absolute', left: 112, top: 140, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>in 2 dimensions the short vector is easy to find · in the hundreds used by encryption, it is the hard problem</div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-014a (116.55 -> 118.55) "your bank login private": the browser's own account of a secure connection, redrawn in code
// from Chrome's DevTools Security panel. The key exchange named there, X25519MLKEM768, includes ML-KEM, a lattice scheme.
export const Tls: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS, s = t - at;
  const mono: React.CSSProperties = {fontFamily: F_MACHINE};
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.02 + 0.05 * s / 2})`, transformOrigin: '58% 56%'}}>
      <div style={{position: 'absolute', left: 300, top: 170, width: 1320, height: 700, background: '#202124', border: '1px solid #3c4043', borderRadius: 8}}>
        <div style={{height: 48, borderBottom: '1px solid #3c4043', display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 24, color: '#9aa0a6', fontSize: 20, fontFamily: 'Inter, sans-serif'}}>
          {['Elements', 'Console', 'Sources', 'Network', 'Security'].map((x) => <span key={x} style={{color: x === 'Security' ? '#e8eaed' : undefined, borderBottom: x === 'Security' ? '2px solid #8ab4f8' : undefined, paddingBottom: 10, paddingTop: 12}}>{x}</span>)}
        </div>
        <div style={{padding: '40px 56px', color: '#e8eaed', fontFamily: 'Inter, sans-serif'}}>
          <div style={{fontSize: 34, fontWeight: 500}}>Security overview</div>
          <div style={{fontSize: 24, color: '#9aa0a6', marginTop: 12}}>This page is secure (valid HTTPS).</div>
          <div style={{marginTop: 54, fontSize: 28, fontWeight: 500}}>Connection – secure connection settings</div>
          <div style={{marginTop: 18, fontSize: 26, lineHeight: 1.6, color: '#bdc1c6', width: 1180}}>
            The connection to this site is encrypted and authenticated using TLS 1.3,{' '}
            <span style={{...mono, color: '#e8eaed', outline: `2px solid ${INKS[1]}`, outlineOffset: 6, outlineColor: s > 0.35 ? INKS[1] : 'transparent'}}>X25519MLKEM768</span>, and AES_128_GCM.
          </div>
          <div style={{marginTop: 54, fontSize: 28, fontWeight: 500}}>Certificate – valid and trusted</div>
          <div style={{marginTop: 18, fontSize: 26, color: '#bdc1c6'}}>The connection to this site is using a valid, trusted server certificate.</div>
        </div>
      </div>
    </AbsoluteFill>
    <Caption t="Redrawn from a browser's Security panel for an HTTPS login · X25519MLKEM768: the key exchange now includes ML-KEM, built on lattice maths" />
  </AbsoluteFill>;
};
