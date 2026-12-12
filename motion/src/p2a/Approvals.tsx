// P2-009 (71.493 -> 78.106) · L41 "Or the people nominally in charge keep approving decisions they can no longer follow, until
// approval is a formality." Review 5 N20 (replaces Diagrams ApprovalLog). The film's people (abstract/People.tsx, ember) at one
// long desk: the system (cool, right) hands its decisions out as papers; two people read and pass them on, the third stamps.
// Papers come faster and faster: the piles on the desks grow, the stamping speeds up. Above, the log of what is being signed:
// real-looking decision lines that STAY TEXT at every speed (each line is set crisp and simply scrolls faster; no streaks).
// A thin ember rule under each line = how much of it was read: full at first, shorter as the pace rises, none at all once
// "approval is a formality" (the readers stop reading, the stamp keeps time).
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {buildPerson, drawPaper, drawPerson} from '../abstract/People';
import {Caption, EMB, MIST, hash, smooth, snap, u01} from './kit';

const AT = 71.493, END = 78.106, C_APPROVING = 73.72, C_NOLONGER = 75.0, C_FORMAL = 76.44;
const rate = (t: number) => 1.0 * Math.exp(0.5 * Math.max(0, t - AT));             // papers per second out of the system (1 -> 27)
const cap = (t: number) => (t < C_FORMAL ? 0.75 + 0.3 * Math.max(0, t - AT) : rate(t));   // what people manage: then they stop reading
const DESK = 815, FIG = 190;                                   // G9 (11 Dec): desk lifted 90 px, its label above the subtitle band
const XS = 1660, XR1 = 1270, XR2 = 900, XST = 520, XOUT = 330;                     // system, reader 1, reader 2, stamper, out-pile
const PILE = [1430, 1080, 700];                                                       // in-trays: before reader 1, reader 2, stamper
const DEC = [
  'move 38,000 chips from safety testing to training',
  'let agent fleet 7 deploy its own code fixes',
  'approve training run R-12 on data the system wrote',
  'sign a 1.2 GW data-centre lease in Johor',
  'replace test suite v11 with system-written v12',
  'grant agents write access to the payments ledger',
  'accept the system\'s summary of its own audit',
  'start 3,400 new sub-agents on chip design',
  'patch grid-balancing software in 14 regions',
  'waive human review for changes under 2,000 lines',
  'open outbound network access for research agents',
  'merge the system\'s redesign of its own monitor',
];
// integrate: event times at each station (0 out of the system, 1 past reader 1, 2 past reader 2, 3 stamped). Stations only
// pass what is waiting; a few papers wait at the start and the log already holds a few signed decisions.
const PRE = [6, 3, 2], PRE_SIGNED = 6;
const useFlow = () => useMemo(() => {
  const ev: number[][] = [[], [], [], Array.from({length: PRE_SIGNED}, (_, k) => AT - (PRE_SIGNED - k) * 1.2)];
  const q = [0, 0, 0, 0], dt = 1 / 192;
  for (let t = AT; t < END + 0.2; t += dt) {
    q[0] += rate(t) * dt; while (q[0] >= 1) { q[0] -= 1; ev[0].push(t); }
    for (let s = 1; s < 4; s++) {
      const waiting = (s === 1 ? PRE[0] + ev[0].length : PRE[s - 1] + ev[s - 1].length) - (ev[s].length - (s === 3 ? PRE_SIGNED : 0));
      if (waiting <= 0) { q[s] = 0; continue; }
      q[s] += cap(t) * dt; if (q[s] >= 1) { q[s] -= 1; ev[s].push(t); }
    }
  }
  return ev;
}, []);

export const Approvals: React.FC<{at: number}> = ({at = AT}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const ev = useFlow();
  const ppl = useMemo(() => [buildPerson(31), buildPerson(32), buildPerson(33)], []);
  const cnt = (s: number) => { const a = ev[s]; let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] <= t) lo = m + 1; else hi = m; } return lo; };
  const N = [cnt(0), cnt(1), cnt(2), cnt(3)];
  const piles = [PRE[0] + N[0] - N[1], PRE[1] + N[1] - N[2], PRE[2] + N[2] - (N[3] - PRE_SIGNED)];
  const formal = smooth(u01(t, C_FORMAL, C_FORMAL + 0.4));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // the desk
    ctx.fillStyle = '#1A1512'; ctx.fillRect(220, DESK, 1300, 14); ctx.fillStyle = '#6B5546'; ctx.fillRect(220, DESK, 1300, 2);
    // the system: a cool cabinet with a slot, papers come out of it
    ctx.fillStyle = '#0E2630'; ctx.fillRect(XS - 70, 560, 150, DESK + 14 - 560);
    ctx.strokeStyle = '#3FA7C9'; ctx.lineWidth = 2; ctx.strokeRect(XS - 70, 560, 150, DESK + 14 - 560);
    ctx.fillStyle = '#8FE3FF'; ctx.fillRect(XS - 76, 760, 8, 46);
    for (let k = 0; k < 9; k++) { ctx.fillStyle = hash(k, Math.floor(t * 6)) > 0.5 ? '#3FA7C9' : '#123B48'; ctx.fillRect(XS - 40 + (k % 3) * 34, 600 + Math.floor(k / 3) * 30, 18, 6); }
    // piles on the desk (stacked papers, slightly ragged), out-pile of approved papers on the left
    const stack = (x: number, n: number, stamped = false) => {
      for (let k = 0; k < Math.min(n, 75); k++) {
        const dx = (hash(k, x) - 0.5) * 12, y = DESK - k * 6;
        ctx.fillStyle = '#5E5049'; ctx.fillRect(x - 25 + dx, y - 6, 50, 6); ctx.fillStyle = k % 2 ? '#E9DCD3' : '#F5E6DE'; ctx.fillRect(x - 24 + dx, y - 5, 48, 4);
        if (stamped && k % 3 === 0) { ctx.fillStyle = EMB.red; ctx.fillRect(x - 6 + dx, y - 3, 14, 2); }
      }
    };
    piles.forEach((n, i) => stack(PILE[i], n));
    stack(XOUT, N[3] - PRE_SIGNED + 4, true);
    // papers in flight between stations (each event = one paper leaving its station)
    const fly = (s: number, x0: number, x1: number) => {
      const d = Math.max(0.12, Math.min(0.45, 1.6 / rate(t)));
      for (let j = ev[s].length - 1; j >= 0; j--) {
        const a = ev[s][j]; if (a > t) continue; const u = (t - a) / d; if (u > 1) break;
        const x = x0 + (x1 - x0) * smooth(u), y = DESK - 70 - Math.sin(Math.PI * u) * 60;
        drawPaper(ctx, x, y, 1.3, 1, 1);
      }
    };
    fly(0, XS - 80, PILE[0]); fly(1, XR1 - 30, PILE[1]); fly(2, XR2 - 30, PILE[2]); fly(3, XST - 40, XOUT);
    // the people: two readers (head down while they still read), one stamper
    const pace = rate(t);
    [[XR1, 1], [XR2, 2]].forEach(([x, s], i) => {
      const last = ev[s].filter((a) => a <= t).pop() ?? -9, since = t - last;
      const reach = since < 0.25 ? 1 - since / 0.25 : 0;
      const read = (1 - formal) * (0.5 + 0.5 * Math.sin(t * (3 + pace * 0.6) + i));
      drawPerson(ctx, ppl[i], t, x, DESK, FIG, {write: read, turn: formal * (i ? -0.6 : 0.6), arm: {x: x - 90, y: DESK - 40, ext: reach}});
      // the paper in front of each reader
      drawPaper(ctx, x - 50, DESK - 2, 1.4, 1, 1);
    });
    // the stamper: the arm comes down on every paper
    const lastS = ev[3].filter((a) => a <= t).pop() ?? -9, ss = t - lastS, cyc = Math.max(0.08, Math.min(0.35, 0.9 / Math.max(1, pace)));
    const down = ss < cyc ? Math.sin(Math.PI * Math.min(1, ss / cyc)) : 0;
    drawPaper(ctx, XST - 70, DESK - 2, 1.4, 1, 1);
    if (ss < 0.6) { ctx.fillStyle = EMB.red; ctx.globalAlpha = 0.85; ctx.fillRect(XST - 84, DESK - 22, 28, 9); ctx.globalAlpha = 1; }
    drawPerson(ctx, ppl[2], t, XST, DESK, FIG, {arm: {x: XST - 70, y: DESK - 18 - 70 * (1 - down), ext: 1}, write: 0.3 * (1 - formal), turn: formal * 0.5});
    // the stamp in the stamper's hand
    const hx = XST - 70, hy = DESK - 26 - 70 * (1 - down);
    ctx.fillStyle = '#5A4638'; ctx.fillRect(hx - 9, hy - 26, 18, 20); ctx.fillStyle = EMB.red; ctx.fillRect(hx - 13, hy - 7, 26, 7);
  }, [f]); // eslint-disable-line
  // ---- the log: what is being signed. Crisp text at every speed. -------------------------------------------------------
  const rowH = 44, logBottom = 470, x0 = 160, signX = 1560;
  const ns = N[3], last = ev[3][ns - 1] ?? AT, sp = rate(t);
  const slide = ns > 0 ? (1 - snap((t - last) / Math.min(0.25, 0.7 / sp))) * rowH : 0;
  const rows = [];
  for (let k = 0; k < 8; k++) {
    const j = ns - 1 - k; if (j < 0) break;
    const y = logBottom - k * rowH + slide, a = ev[3][j], prev = j > 0 ? ev[3][j - 1] : a - 1.5;
    const dwell = a - prev, read = a < C_FORMAL ? Math.min(1, dwell / 1.1) : 0;
    const txt = `#${48213 + j}  ${DEC[(j * 5) % DEC.length]}`;   // QA 12 Dec: 5 and 12 coprime, so any 8 rows on screen differ (the random offset repeated rows)
    const pages = `rationale ${(1 + Math.floor(hash(j, 4) * 9)).toLocaleString()},${String(100 + Math.floor(hash(j, 5) * 900))} pages`;
    const o = Math.min(1, (y - 120) / 60);
    if (o <= 0) continue;
    rows.push(<div key={j} style={{position: 'absolute', left: 0, top: y, width: W, height: rowH, opacity: o}}>
      <div style={{position: 'absolute', left: x0, top: 0, fontFamily: F_MACHINE, fontSize: 24, color: '#AFC6D3', whiteSpace: 'nowrap'}}>{txt}</div>
      <div style={{position: 'absolute', left: 1000, top: 0, fontFamily: F_MACHINE, fontSize: 24, color: MIST, whiteSpace: 'nowrap'}}>{pages}</div>
      <div style={{position: 'absolute', left: x0, top: 33, width: 1260 * read, height: 2, background: EMB.ember}} />
      <div style={{position: 'absolute', left: signX, top: -4, padding: '1px 10px', border: `2px solid ${EMB.hot}`, color: EMB.hot, fontFamily: F_MACHINE, fontSize: 22,
        transform: `rotate(${-3 + 6 * hash(j, 7)}deg)`}}>approved</div>
    </div>);
  }
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <div style={{position: 'absolute', inset: 0, clipPath: 'inset(150px 0 545px 0)'}}>{rows}</div>
    <div style={{position: 'absolute', left: x0, top: 100, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>decisions proposed by the system</div>
    <div style={{position: 'absolute', left: signX, top: 100, fontFamily: F_MACHINE, fontSize: 24, color: EMB.hot}}>human sign-off</div>
    <div style={{position: 'absolute', left: XS - 70, top: 520, fontFamily: F_MACHINE, fontSize: 22, color: '#8FE3FF'}}>the system</div>
    <div style={{position: 'absolute', left: XR2 - 160, top: DESK + 34, fontFamily: F_MACHINE, fontSize: 22, color: EMB.hot, whiteSpace: 'nowrap'}}>the people nominally in charge</div>
    <Caption t="Illustrative" o={0.8} top={44} />
  </AbsoluteFill>;
};
