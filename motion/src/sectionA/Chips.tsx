// Film audit 11 Dec (docs/audit_reuse_network.md, Geoff: no clip reused anywhere; the network motif is overused):
//  * A14 chips ("…in data centres full of chips that already exist", 2.14 s): was NASA's Discover supercomputer aisle (red/blue
//    floor light); Review 6: a labelled placeholder until real data-centre footage is found (docs/footage_requests_sectionA.md).
//  * A16 copies ("Now imagine you could hire as many copies as your chips can run.", 3.74 s): replaces a16_hall.mp4 (the same
//    generated hall as B6-B7). Code: a top-down field of accelerator chips (glass-machine look: near-monochrome, ink accents). On
//    "Now" one chip runs one copy (a square speck in the minds' inks, the same speck the Crowd's cohort uses); from "hire" the copies
//    spread chip to chip, faster and faster, as the camera pulls back; by "run" every chip in the field runs one and the field's edge
//    is in view: as many copies as the chips can run. Illustrative.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';

const c01 = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => { const u = c01(t); return u * u * (3 - 2 * u); };
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// QA 12 Dec (G9): top-left like A03's source line (was bottom-left, in the subtitle band)
const Cap: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 64, top: 14, fontFamily: F_MACHINE, fontSize: 17, color: '#A8895C'}}>{t}</div>;

// Review 6 (Geoff, 11 Dec): the red/blue NASA Discover aisle is out; a labelled PLACEHOLDER until Geoff sources real footage
// (blank dark-neutral frame, text only; no outline: G1). Footage list: docs/footage_requests_sectionA.md.
export const A14Chips: React.FC = () => {
  const s = useCurrentFrame() / FPS, o = smooth(s / 0.25);
  return <AbsoluteFill style={{background: '#121315'}}>
    <div style={{position: 'absolute', left: 160, top: 300, right: 160, opacity: o}}>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: '#AFB7C2', letterSpacing: '0.04em'}}>PLACEHOLDER · A14 · real footage to find (2–3 s)</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 40, lineHeight: 1.4, color: '#E8E6E1', marginTop: 34}}>
        Inside a working AI data centre today: a long aisle of GPU racks (e.g. NVIDIA GB200 NVL72), white or neutral light,
        status LEDs, overhead cable trays and cooling pipes; slow push down the aisle.</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 26, color: '#8A8F98', marginTop: 34}}>under "in data centres full of chips that already exist" (L11)</div>
    </div>
  </AbsoluteFill>;
};

// ---- A16: the chip field ----
const NX = 61, NY = 33, CX = 30, CY = 16;                     // chips; the first copy runs on the centre chip
const T_HIRE = 0.84, T_ALL = 2.95, P0 = 300, P1 = 1720 / NX; // spread window (s); chip pitch on screen, start and end (px)
const RMAX = Math.hypot(CX + 1, CY + 1);
// the spread: radius in chips, accelerating (exponential in time) from 0.5 at "hire" to past the corners by "run"
const radius = (s: number) => (s < T_HIRE ? 0.5 : 0.5 * Math.pow(RMAX / 0.5, Math.pow(c01((s - T_HIRE) / (T_ALL - T_HIRE)), 1.6)));
const pitch = (s: number) => P0 * Math.pow(P1 / P0, smooth((s - 0.55) / 2.75));
export const A16Copies: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS, ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    const p = pitch(s), R = radius(s), ep = Math.floor(s * 8), ox = W / 2 - (CX + 0.5) * p, oy = H / 2 - (CY + 0.5) * p;
    const i0 = Math.max(0, Math.floor(-ox / p) - 1), i1 = Math.min(NX - 1, Math.ceil((W - ox) / p)), j0 = Math.max(0, Math.floor(-oy / p) - 1), j1 = Math.min(NY - 1, Math.ceil((H - oy) / p));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = ox + i * p, y = oy + j * p, g = p * 0.08, w = p - 2 * g;
      ctx.fillStyle = '#151922'; ctx.fillRect(x + g, y + g, w, w);                                  // the package
      if (p > 40) { ctx.strokeStyle = 'rgba(175,183,194,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + g + 0.5, y + g + 0.5, w - 1, w - 1);
        ctx.fillStyle = 'rgba(175,183,194,0.22)'; for (let q = 1; q < 8; q++) { ctx.fillRect(x + g + (w * q) / 8 - 1, y + g + 2, 2, p * 0.05); ctx.fillRect(x + g + (w * q) / 8 - 1, y + g + w - 2 - p * 0.05, 2, p * 0.05); } }
      const d = p * 0.5; ctx.fillStyle = '#07090D'; ctx.fillRect(x + (p - d) / 2, y + (p - d) / 2, d, d);   // the die
      const dist = Math.hypot(i - CX, j - CY), on = c01((R - dist) / 0.8);
      if (on > 0) {                                                                                  // a copy at work: a square speck, flickering
        const id = j * NX + i, sz = Math.max(2, d * 0.42 * (0.6 + 0.4 * on));
        ctx.globalAlpha = on * (hash(id, ep) < 0.82 ? 1 : 0.45); ctx.fillStyle = INKS[1 + Math.floor(hash(id, 5) * (INKS.length - 1))];
        ctx.fillRect(x + (p - sz) / 2, y + (p - sz) / 2, sz, sz); ctx.globalAlpha = 1;
      }
    }
  }, [f]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <Cap t="illustrative · one square = one copy of the AI at work on one chip" />
  </AbsoluteFill>;
};
