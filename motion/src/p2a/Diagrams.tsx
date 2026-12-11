// P2A code shots, part 1: the approval log (L41), the racing runs (L41), the lattice and the TLS panel (L43).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, MIST, WHITE, hash, smooth, snap, u01} from './kit';
import wg5 from '../data/wg5_runs.json';

// ---------------------------------------------------------------------------------------------------------------------
// P2-009 (71.493 -> 78.106) "Or the people nominally in charge keep approving decisions they can no longer follow, until
// approval is a formality." A living decision log. Machine decisions arrive in ink; a person (ember) reads each one (the
// ember underline sweeping along it) and signs it off. The rows come faster; the reading sweep gets shorter, the sign-offs
// keep landing; by "formality" the rows stream past as unreadable bars and every one is stamped anyway.
const VERBS = ['reallocate', 'merge', 'start', 'retire', 'deploy', 'rewrite', 'approve budget for', 'expand', 'pause', 'retrain'];
const OBJS = ['cluster C-7 to run 2f9e', '1,904 code changes into the training stack', 'successor run 30a1', 'evaluation suite v12',
  'model 7b-ops to 40 regions', 'the grader for practice tasks', '2.1 GW of new capacity', 'data pipeline 88', 'agent fleet 4,300', 'monitor m-19'];
const rate = (t: number) => (t < 73.74 ? 0.95 : t < 76.03 ? 0.95 + (t - 73.74) / 2.4 * 4 : 5 + (t - 76.03) * 7);     // rows per second
export const ApprovalLog: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  // rows arrived so far (integral of the rate), and each row's arrival time
  const arr = useMemo(() => { const a: number[] = []; let n = 0, x = 71.493 - 6 / 0.95; for (; x < 78.7; x += 1 / 96) { n += rate(Math.max(71.493, x)) / 96; while (a.length < Math.floor(n)) a.push(x); } return a; }, []);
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
    <AbsoluteFill style={{transform: `scale(${1 + 0.035 * u01(t, 71.493, 78.106)})`, transformOrigin: '50% 60%'}}>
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
// P2-011 (92.51 -> 98.93) "In the simulation, runs where labs and governments simply raced lost control nearly half the
// time." The SimGrid (P1-023) at v5 scale: 10,000 dots, one per simulated future of the racing arm (NOACT), dot k = run k
// (data/wargame/v5, tools/data/export_wg5_runs.py -> data/wg5_runs.json; option B classes, judged to 2040). Show what is
// said: on "lost control" (96.115) the real 4,548 runs that lost control of AI by the end of 2040 (loc_any_2040) light,
// sweeping left to right as the tally counts; on "nearly" (96.915) they gather column-major to the left, so the block's width
// is the share on a literal 0-100% axis; "45%" lands on "half" (97.235). Held ~1.2 s. Nothing else is classified here.
const RW = (wg5 as {arms: Record<string, {loc: string}>}).arms.NOACT.loc;
const NR = RW.length, ROWS = 50, COLS = NR / ROWS, PITCH = 8, GX = Math.round((W - (COLS - 1) * PITCH) / 2), GY = 300;
const T_LOST = 96.115, T_NEARLY = 96.915, T_HALF = 97.235;
const AXY = GY + (ROWS - 1) * PITCH + 22, axX = (p: number) => GX - PITCH / 2 + p * COLS * PITCH;
export const RacingGrid: React.FC<{at: number}> = ({at}) => {      // v03 dot grid, superseded by Threads.tsx Racing (v05)
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const D = useMemo(() => {
    const lost = new Uint8Array(NR), litT = new Float32Array(NR).fill(1e9), dest = new Int32Array(NR); let a = 0, b = 0;
    for (let i = 0; i < NR; i++) lost[i] = RW.charCodeAt(i) === 49 ? 1 : 0;
    const NF = lost.reduce((s, v) => s + v, 0);
    for (let i = 0; i < NR; i++) {
      if (lost[i]) litT[i] = T_LOST + 0.75 * ((i % COLS) / (COLS - 1)) + 0.06 * hash(i, 3);       // a left-to-right sweep
      const k = lost[i] ? a++ : NF + b++; dest[i] = Math.floor(k / ROWS) + (k % ROWS) * COLS;      // column-major: width = share
    }
    return {lost, litT, dest, NF, sorted: Float32Array.from(litT).sort()};
  }, []);
  const lit = (() => { let lo = 0, hi = D.NF; while (lo < hi) { const m = (lo + hi) >> 1; if (D.sorted[m] <= t) lo = m + 1; else hi = m; } return lo; })();
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#050405'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < NR; i++) {
      const row = Math.floor(i / COLS), col = i % COLS, shown = u01(t, at + 0.04 + row * 0.022, at + 0.2 + row * 0.022);
      if (shown <= 0) continue;
      const d = D.dest[i], s0 = T_NEARLY + col * 0.0012 + row * 0.004, k = smooth(u01(t, s0, s0 + 0.55));
      const x = GX + (col + ((d % COLS) - col) * k) * PITCH, y = GY + (row + (Math.floor(d / COLS) - row) * k) * PITCH;
      const on = t >= D.litT[i] ? snap((t - D.litT[i]) / 0.15) : 0, wob = 0.12 * Math.sin(t * 2.2 + i * 1.7);     // always alive
      ctx.globalAlpha = shown;
      ctx.fillStyle = on > 0 ? '#D03A1F' : '#8A909C';
      ctx.beginPath(); ctx.arc(x, y, 1.9 + 0.9 * on + wob, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  const axA = smooth(u01(t, T_NEARLY, T_NEARLY + 0.4)), pct = snap(u01(t, T_HALF, T_HALF + 0.3));
  const tick = (p: number, s: string) => <g key={p}><line x1={axX(p)} x2={axX(p)} y1={AXY} y2={AXY + 10} stroke={MIST} strokeWidth={1} />
    <text x={axX(p)} y={AXY + 34} fill={MIST} fontFamily={F_MACHINE} fontSize={20} textAnchor="middle">{s}</text></g>;
  return <AbsoluteFill style={{background: '#050405'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * u01(t, at, 98.93)})`, transformOrigin: '50% 55%'}}>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: axA}}>
        <line x1={axX(0)} x2={axX(1)} y1={AXY} y2={AXY} stroke={MIST} strokeWidth={1} opacity={0.7} />
        {tick(0, '0%')}{tick(0.5, '50%')}{tick(1, '100%')}
      </svg>
      <div style={{position: 'absolute', left: GX, top: AXY + 58, fontFamily: F_MACHINE, fontSize: 30, color: WHITE, opacity: u01(t, T_LOST - 0.1, T_LOST + 0.2)}}>
        <span style={{color: '#E8553A'}}>{lit.toLocaleString('en-US')}</span> of 10,000 runs lost control of AI by 2040
        <span style={{marginLeft: 28, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 44, color: '#E8553A', opacity: pct}}>45%</span></div>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 60, color: WHITE}}>In the simulation: labs and governments race</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>one dot = one simulated future · 10,000 runs with no coordinated action</div>
    </div>
    <Caption t="Simulation (wargame v5), 'no action' arm, 10,000 runs · lost control of AI by the end of 2040 (any route): 45.5% · not a forecast" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-013b (112.43 -> 116.08) "…the mathematics that encryption relies on. That mathematics…": a real 2-D lattice. The public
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
  const cx = W / 2 - 330, cy = H / 2 + 120, hops = Math.min(path.length - 1, Math.max(0, (t - 113.23) / 0.22)), found = t >= 113.23 + (path.length - 1) * 0.22;
  const [sx, sy] = P(best[0], best[1]), [e1x, e1y] = P(1, 0), [e2x, e2y] = P(0, 1);
  const rel = (i: number) => P(path[i][0], path[i][1]);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H}>
      <g transform={`translate(${cx},${cy})`}>
        {pts.map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill="#AFB7C2" opacity={0.75} />)}
        <line x1={0} y1={0} x2={e1x} y2={e1y} stroke="#7A8498" strokeWidth={2} /><line x1={0} y1={0} x2={e2x} y2={e2y} stroke="#7A8498" strokeWidth={2} />
        {hops > 0 && <polyline fill="none" stroke={INKS[1]} strokeWidth={3} points={[...Array(Math.ceil(hops) + 1).keys()].map((i) => { const [x, y] = rel(Math.min(i, path.length - 1)); const [px, py] = rel(Math.max(0, i - 1)); const u = i <= hops ? 1 : hops - (i - 1); return `${px + (x - px) * Math.min(1, u)},${py + (y - py) * Math.min(1, u)}`; }).join(' ')} />}
        {[...Array(Math.floor(hops) + 1).keys()].map((i) => { const [x, y] = rel(i); return <rect key={i} x={x - 6} y={y - 6} width={12} height={12} fill={INKS[1]} />; })}
        {found && <g opacity={snap((t - 113.23 - (path.length - 1) * 0.22) / 0.2)}>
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
// P2-014a (116.08 -> 118.08) "your bank login private": the browser's own account of a secure connection, redrawn in code
// from Chrome's DevTools Security panel. The key exchange named there, X25519MLKEM768, includes ML-KEM, a lattice scheme.
export const Tls: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS, s = t - at;
  const mono: React.CSSProperties = {fontFamily: F_MACHINE};
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.04)', transformOrigin: '58% 56%'}}>{/* v06: no push, text holds one size (P2-014a now 115.30 -> 118.08) */}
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
            <span style={{...mono, color: '#e8eaed', outline: `2px solid ${INKS[1]}`, outlineOffset: 6, outlineColor: s > 0.75 ? INKS[1] : 'transparent'}}>X25519MLKEM768</span>, and AES_128_GCM.
          </div>
          <div style={{marginTop: 54, fontSize: 28, fontWeight: 500}}>Certificate – valid and trusted</div>
          <div style={{marginTop: 18, fontSize: 26, color: '#bdc1c6'}}>The connection to this site is using a valid, trusted server certificate.</div>
        </div>
      </div>
    </AbsoluteFill>
    <Caption top={40} t="Redrawn from a browser's Security panel for an HTTPS login · X25519MLKEM768: the key exchange now includes ML-KEM, built on lattice maths" />
  </AbsoluteFill>;
};
