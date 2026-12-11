// P3A, L69 -> L73: labs, materials, quantum, catalysts, the virtual cell, the trial chart, the brain map and implants.
// Each shot is word-timed from vo/P3/words.json (Part Three seconds: line start + word time). Colour rule: human work ember,
// machine work the minds' inks; measured solid, forecast dashed and labelled. Every still moves; every graphic is alive.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, easeInOut} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {FPS, L} from './timing';
import brain from './brain.json';
import {onScreen} from '../credits';
import {LABEL_INK, NZ, drawCell, proj} from './vcell';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const EMBER = '#F06A2A', WHITE = '#F5E6DE', MIST = '#A8895C', STEEL = '#AFB7C2';
const w69 = (s: number) => L.L69 + s, w71 = (s: number) => L.L71 + s, w73 = (s: number) => L.L73 + s;

// shot boundaries (Part seconds)
export const SHOTS = {
  lab: [L.L69 + 1.6, w69(9.76)], design: [w69(9.76), w69(18.4)], spec: [w69(18.4), w69(29.04)], quantum: [w69(29.04), w69(43.64)],
  cat: [w69(43.64), L.L71], cell: [L.L71, w71(11.6)], trials: [w71(11.6), L.L73], brain: [L.L73, L.L75],
} as Record<string, [number, number]>;

const useT = (shot: string) => SHOTS[shot][0] + useCurrentFrame() / FPS;
const Txt: React.FC<{x: number; y: number; size: number; o: number; c?: string; mono?: boolean; w?: number; align?: 'left' | 'right' | 'center'; children: React.ReactNode}> = ({x, y, size, o, c = WHITE, mono, w = 1200, align = 'left', children}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: align === 'right' ? x - w : align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, color: c, fontSize: size, lineHeight: 1.25,
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '118%', fontVariantNumeric: 'tabular-nums'}}>{children}</div>;
const Source: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 16%)', opacity: o}} />
  <Txt x={110} y={1036} size={18} o={o} mono c={MIST} w={1700}>{typeof children === 'string' ? onScreen(children) : children}</Txt>
</>;
const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, 1920, 1080); draw(ctx); }, deps); // eslint-disable-line
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

// ---- P3-010 "robots run experiments around the clock": real liquid-handling robot (Pixabay 76395), slow push
export const Lab: React.FC = () => {
  const t = useT('lab'), [a, b] = SHOTS.lab, u = (t - a) / (b - a);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${1.04 + 0.06 * u})`, transformOrigin: '55% 60%'}}>
      <OffthreadVideo src={staticFile('p3a/clips/lab_liquid_handler.mp4')} muted startFrom={12} />
    </AbsoluteFill>
    <Source>A pipetting robot runs assays in an automated lab · Pixabay 76395 (lumosajans)</Source>
  </AbsoluteFill>;
};

// ---- P3-011 "designed backwards": the property first (a target band gap), then a real structure that has it assembles:
// SrTiO3, cubic perovskite (Materials Project mp-5229, CC BY 4.0; measured band gap ~3.25 eV). Illustrative of inverse design.
type Atom = {p: [number, number, number]; e: 'Sr' | 'Ti' | 'O'; k: number};
const PEROV: Atom[] = (() => {
  const out: Atom[] = [], N = 2, seen = new Set<string>();
  const add = (x: number, y: number, z: number, e: Atom['e']) => { const key = `${x},${y},${z}`; if (seen.has(key) || x > N || y > N || z > N) return; seen.add(key); out.push({p: [x, y, z], e, k: 0}); };
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) {
    add(i, j, k, 'Sr');
    if (i < N && j < N && k < N) { add(i + .5, j + .5, k + .5, 'Ti'); add(i + .5, j + .5, k, 'O'); add(i + .5, j, k + .5, 'O'); add(i, j + .5, k + .5, 'O');
      if (k === N - 1) add(i + .5, j + .5, k + 1, 'O'); if (j === N - 1) add(i + .5, j + 1, k + .5, 'O'); if (i === N - 1) add(i + 1, j + .5, k + .5, 'O'); }
  }
  out.forEach((a, i) => { a.k = (a.p[1] * 10 + hash(i) * 6); });            // assembly order: bottom layer up
  const mx = Math.max(...out.map((a) => a.k)); out.forEach((a) => { a.k /= mx; });
  return out;
})();
const COLS: Record<Atom['e'], string> = {Sr: INKS[1], Ti: INKS[3], O: INKS[0]};
export const Design: React.FC = () => {
  const t = useT('design');
  const curve = ramp(t, w69(10.0), w69(12.4));                              // "designed backwards": the wanted property
  const want = ramp(t, w69(13.7), w69(14.6));                               // "You specify the property"
  const build = interpolate(t, [w69(15.7), w69(17.2)], [0, 1], clamp);     // "the AI works out a structure"
  const done = ramp(t, w69(16.9), w69(17.6));
  const canvas = useCanvas((ctx) => {
    // left: absorption vs photon energy; the wanted edge at 3.2 eV (a white UV absorber)
    const X0 = 160, X1 = 820, Y0 = 760, Y1 = 380, E0 = 1.5, E1 = 5;
    const xp = (e: number) => X0 + (e - E0) / (E1 - E0) * (X1 - X0);
    ctx.strokeStyle = 'rgba(245,230,222,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y0); ctx.stroke();
    for (let e = 2; e <= 5; e++) { ctx.beginPath(); ctx.moveTo(xp(e), Y0); ctx.lineTo(xp(e), Y0 + 10); ctx.stroke(); }
    const edge = 3.2, n = Math.floor(160 * curve);
    ctx.strokeStyle = WHITE; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath();
    for (let i = 0; i <= n; i++) { const e = E0 + (E1 - E0) * i / 160, a = 1 / (1 + Math.exp(-(e - edge) / 0.07)); const y = Y0 - 20 - a * (Y0 - Y1 - 40); i ? ctx.lineTo(xp(e), y) : ctx.moveTo(xp(e), y); }
    ctx.stroke(); ctx.setLineDash([]);
    if (want > 0) { ctx.globalAlpha = want; ctx.strokeStyle = INKS[1]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xp(edge), Y1 - 30); ctx.lineTo(xp(edge), Y0); ctx.stroke(); ctx.globalAlpha = 1; }
    // right: the structure, assembling atom by atom, turning slowly, every atom vibrating
    const cx = 1390, cy = 560, sc = 190, a = 0.62 + (t - w69(9.76)) * 0.06, b = 0.38;
    const pr = PEROV.map((at, i) => {
      const j = (q: number) => Math.sin(t * 9 + i * 1.7 + q) * 0.025;
      const x = at.p[0] - 1 + j(0), y = at.p[1] - 1 + j(1), z = at.p[2] - 1 + j(2);
      const x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a);
      const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
      const s = 1 / (1 + z2 * 0.12);
      return {X: cx + x1 * sc * s, Y: cy - y1 * sc * s, z: z2, s, at, i};
    });
    // Ti-O bonds (the octahedra) once both ends exist
    pr.forEach((A) => { if (A.at.e !== 'Ti' || A.at.k > build) return; pr.forEach((B) => { if (B.at.e !== 'O' || B.at.k > build) return;
      const d = Math.hypot(A.at.p[0] - B.at.p[0], A.at.p[1] - B.at.p[1], A.at.p[2] - B.at.p[2]); if (d > 0.51) return;
      ctx.lineWidth = 2.2 * A.s; ctx.strokeStyle = 'rgba(122,77,255,0.8)'; ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.lineTo(B.X, B.Y); ctx.stroke(); }); });
    // the unit-cell edges (Sr-Sr), hairline
    pr.forEach((A) => { if (A.at.e !== 'Sr' || A.at.k > build) return; pr.forEach((B) => { if (B.at.e !== 'Sr' || B.i <= A.i || B.at.k > build) return;
      const d = Math.hypot(A.at.p[0] - B.at.p[0], A.at.p[1] - B.at.p[1], A.at.p[2] - B.at.p[2]); if (d > 1.01) return;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(212,240,0,0.35)'; ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.lineTo(B.X, B.Y); ctx.stroke(); }); });
    pr.sort((p, q) => q.z - p.z).forEach((P) => {
      const u = snap((build - P.at.k) / 0.08); if (u <= 0) return;
      const r = (P.at.e === 'Sr' ? 17 : P.at.e === 'Ti' ? 12 : 8) * P.s * u;
      ctx.fillStyle = COLS[P.at.e]; ctx.fillRect(P.X - r, P.Y - r, 2 * r, 2 * r);
    });
  }, [t, curve, want, build]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <Txt x={160} y={250} size={34} o={curve}>The property you want</Txt>
    <Txt x={160} y={790} size={20} o={curve} mono c={MIST}>photon energy (eV) · light absorbed above the edge</Txt>
    <Txt x={160 + (3.2 - 1.5) / 3.5 * 660 + 14} y={330} size={22} o={want} mono c={INKS[1]}>absorbs from 3.2 eV: wanted</Txt>
    <Txt x={1360} y={180} size={34} o={build > 0.05 ? 1 : 0} align="center" w={900}>A structure that has it</Txt>
    <Txt x={1360} y={880} size={22} o={done} align="center" mono w={900} c={MIST}>SrTiO₃, a perovskite · band gap about 3.2 eV, measured</Txt>
    <Source o={ramp(t, w69(10.2), w69(11.2))}>Illustration of inverse design · structure: Materials Project mp-5229 (CC BY 4.0) · Sr ink, Ti violet, O white</Source>
  </AbsoluteFill>;
};

// ---- P3-012 the four early targets: one generated still (objects only; reality brief), slow push, a light lands on each word
export const Specimens: React.FC = () => {
  const t = useT('spec'), [a, b] = SHOTS.spec, u = easeInOut((t - a) / (b - a));
  // item centres on the 2560x1440 plate -> 1920 px screen space (x0.75)
  const items = [{x: 300, y: 400, w: w69(19.52), l: 'batteries that store more energy'}, {x: 517, y: 410, w: w69(21.48), l: 'magnets without rare earths'},
    {x: 745, y: 360, w: w69(23.28), l: 'membranes that filter water cheaply'}, {x: 973, y: 300, w: w69(25.52), l: 'alloys for a fusion reactor'}];
  const k = 1.06 + 0.07 * u, ox = 640, oy = 380;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: `${ox}px ${oy}px`}}>
      <Img src={staticFile('p3a/specimens.jpg')} style={{width: 1920, height: 1080}} />
      {items.map((it, i) => {
        const on = ramp(t, it.w - 0.1, it.w + 0.5) * (i === 3 ? 1 : 1 - 0.55 * ramp(t, items[i + 1].w, items[i + 1].w + 0.6));
        return <div key={i} style={{position: 'absolute', left: it.x * 1.5 - 260, top: it.y * 1.5 - 220, width: 520, height: 440, borderRadius: '50%', opacity: on * 0.55,
          background: 'radial-gradient(closest-side, rgba(255,244,228,0.55), rgba(255,244,228,0))', mixBlendMode: 'soft-light'}} />;
      })}
    </AbsoluteFill>
    {items.map((it, i) => {
      const o = ramp(t, it.w, it.w + 0.5);
      const X = (it.x * 1.5 - ox) * k + ox, Y = (it.y * 1.5 - oy) * k + oy;
      return <React.Fragment key={i}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}><line x1={X} x2={X} y1={Y + 175} y2={840 + i * 40} stroke={WHITE} strokeWidth={1.2} /></svg>
        <Txt x={i === 3 ? X + 10 : X - 10} y={846 + i * 40} size={24} o={o} mono w={520} align={i === 3 ? 'right' : 'left'}>{it.l}</Txt>
      </React.Fragment>;
    })}
    <Txt x={110} y={64} size={40} o={ramp(t, w69(18.6), w69(19.4))}>The early targets</Txt>
    <Source o={ramp(t, w69(18.6), w69(19.4))}>Generated still (objects only): Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · not a forecast of these exact materials</Source>
  </AbsoluteFill>;
};

// ---- P3-013 "quantum computers that correct their own errors": a real dilution refrigerator (UCL London Centre for
// Nanotechnology, CC BY 2.0), a slow crane down its stages to the mixing-chamber plate, a raking light moving across it
export const Quantum: React.FC = () => {
  const t = useT('quantum'), [a, b] = SHOTS.quantum, u = easeInOut((t - a) / (b - a));
  const Wd = 1920 * 1.7, Hh = Wd * 4640 / 3480;                             // the photo at 170% of frame width, centred on the cryostat
  const y = -160 - u * (Hh - 1080 - 900);
  const sweep = -0.3 + 1.6 * ((t - a) / (b - a));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 960 - 0.47 * Wd, top: y, width: Wd, height: Hh}}>
      <Img src={staticFile('p3a/fridge.jpg')} style={{width: '100%', height: '100%', filter: 'contrast(1.08) brightness(0.92)'}} />
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, rgba(0,0,0,0) ${sweep * 100 - 18}%, rgba(255,240,220,0.13) ${sweep * 100}%, rgba(0,0,0,0) ${sweep * 100 + 18}%)`, mixBlendMode: 'screen'}} />
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 75% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.75) 34%, rgba(0,0,0,0) 60%)', opacity: ramp(t, w69(29.2), w69(30.2))}} />
    <Txt x={110} y={90} size={96} o={ramp(t, w69(29.2), w69(29.9))}>2029</Txt>
    <Txt x={114} y={215} size={26} o={ramp(t, w69(32.3), w69(33.1))} mono w={900}>quantum computers that correct their own errors · forecast</Txt>
    <Txt x={114} y={300} size={26} o={ramp(t, w69(36.1), w69(36.9))} mono w={900} c={STEEL}>then machines ten times larger: first job, simulating chemistry and materials</Txt>
    <Source>A dilution refrigerator, the cryostat a superconducting quantum computer runs in · UCL London Centre for Nanotechnology · CC BY 2.0</Source>
  </AbsoluteFill>;
};

// ---- P3-014 AI-designed catalysts: a Pt(111)-like close-packed surface (steel = platinum) where molecules land and bonds snap;
// on "replacing the platinum" the surface turns into a new design in ink at the same reaction speed; slightly quicker once it is in. Illustrative.
export const Catalyst: React.FC = () => {
  const t = useT('cat'), [a, b] = SHOTS.cat, s = t - a;
  const swap = ramp(t, w69(49.8), w69(51.4));                               // "replacing the platinum"
  const canvas = useCanvas((ctx) => {
    // camera above a flat surface (z = 0), looking down at 38 degrees; units: atom spacing = 1
    const tilt = 0.66, D = 34, f = 1500, cx = 960, cy = 470, yaw = 0.12 + s * 0.01;
    const P = (x: number, y: number, z: number) => {
      const xr = x * Math.cos(yaw) - y * Math.sin(yaw), yr = x * Math.sin(yaw) + y * Math.cos(yaw);
      const yc = -yr * Math.sin(tilt) - z * Math.cos(tilt), zc = D + yr * Math.cos(tilt) - z * Math.sin(tilt);
      return [cx + f * xr / zc, cy - f * yc / zc, zc];
    };
    const atoms: [number, number, number, number][] = [];
    for (let j = -16; j <= 40; j++) for (let i = -40; i <= 40; i++) {
      const x = i + (j % 2 ? 0.5 : 0), y = j * 0.866;
      const p = P(x, y, 0); if (p[0] < -40 || p[0] > 1960 || p[1] < -40 || p[1] > 1120) continue;
      atoms.push([p[0], p[1], p[2], (i + 50) * 131 + j + 20]);
    }
    atoms.sort((A, B) => B[2] - A[2]).forEach(([X, Y, d, id]) => {
      const turned = swap > 0 && hash(id) < swap;
      const r = 0.5 * f / d * 0.98;
      ctx.fillStyle = turned ? INKS[5] : '#9AA2AE'; ctx.globalAlpha = turned ? 0.7 + 0.3 * hash(id + 7) : 1;
      ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(X + r * 0.22, Y + r * 0.28, r * 0.72, 0, 7); ctx.fill();
    });
    // molecules (two atoms): land, bind (a bond to the surface snaps), split, leave; faster on the new surface
    // N34 (Review 5): normal speed all through the swap; only once the new surface is in do reactions run slightly quicker
    // (rate eases 1 -> 1.25 over 1.5 s, integrated so no molecule jumps)
    const n = 16, tq = t - (w69(51.4) + 0.4), RQ = 0.25, DQ = 1.5;
    const sq = s + (tq <= 0 ? 0 : tq < DQ ? RQ * tq * tq / (2 * DQ) : RQ * DQ / 2 + RQ * (tq - DQ));
    for (let m = 0; m < n; m++) {
      const per = 3.2;
      const ph = ((sq + hash(m) * 9) % per) / per;
      const x = (hash(m * 3) - 0.5) * 30, y = hash(m * 5) * 26 - 4;
      const z = ph < 0.35 ? 6 * (1 - ph / 0.35) + 0.9 : ph < 0.7 ? 0.9 : 0.9 + (ph - 0.7) / 0.3 * 6;
      const split = ph > 0.55 ? snap((ph - 0.55) / 0.06) : 0;
      const A = P(x - 0.35 - split * 0.5, y, z), B = P(x + 0.35 + split * 0.5, y, z);
      const o = ph < 0.08 ? ph / 0.08 : ph > 0.9 ? (1 - ph) / 0.1 : 1;
      ctx.globalAlpha = o;
      if (ph > 0.33 && ph < 0.7) { const S1 = P(x - 0.5, y, 0), S2 = P(x + 0.5, y, 0); ctx.strokeStyle = swap > 0.5 ? INKS[1] : WHITE; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(S1[0], S1[1]); ctx.moveTo(B[0], B[1]); ctx.lineTo(S2[0], S2[1]); ctx.stroke(); }
      if (split < 1) { ctx.strokeStyle = WHITE; ctx.lineWidth = 5 * (1 - split); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
      ctx.fillStyle = '#FFFFFF'; for (const Q of [A, B]) { ctx.beginPath(); ctx.arc(Q[0], Q[1], 0.26 * f / Q[2], 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }, [t, swap]);
  return <AbsoluteFill style={{background: '#000'}}>{canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.8) 18%, rgba(0,0,0,0) 38%)'}} />
    <Txt x={110} y={64} size={40} o={ramp(t, w69(44.8), w69(45.6))}>A catalyst: the surface where a reaction goes faster</Txt>
    <Txt x={112} y={124} size={24} o={ramp(t, w69(47.4), w69(48.2))} mono c={MIST}>molecules land, a bond to the surface forms, they split and leave</Txt>
    <Txt x={112} y={170} size={26} o={1 - swap} mono c={STEEL}>platinum</Txt>
    <Txt x={112} y={170} size={26} o={swap} mono c={INKS[1]}>an AI-designed surface, without platinum · illustrative</Txt>
    <Source>Illustration: a close-packed metal surface like platinum (111), seen at an angle · no specific catalyst is shown</Source>
  </AbsoluteFill>;
};

// ---- P3-015 the predictive virtual cell (Review 5, N35): real living cells (beating human heart-muscle cells in culture,
// Pixabay 17794) stay on the left; on the right the VIRTUAL cell: one heart-muscle cell as a segmented volume (vcell.ts), a grey
// tomogram plane sweeping up through it as it is reconstructed, organelles in false colour, then a drug that does not exist yet
// enters and its predicted effect spreads through the volume. Design: docs/design_p3_virtualcell.md. Illustrative.
const VC_X0 = 1015;                                                       // right-half label column
export const Cell: React.FC = () => {
  const t = useT('cell'), s = t - SHOTS.cell[0];
  const split = ramp(t, w71(2.8), w71(4.2));
  const built = interpolate(t, [w71(3.2), w71(5.9)], [0, 1], clamp);     // "with a predictive virtual cell," -> reconstructed
  const seg = ramp(t, w71(5.6), w71(6.4));                                 // "a simulation ..." -> segmentation labels
  const drugIn = interpolate(t, [w71(7.3), w71(8.4)], [0, 1], clamp);      // "what a drug will do"
  const spread = interpolate(t, [w71(8.3), w71(11.4)], [0, 1], clamp);     // "inside a living cell before anyone makes it"
  const notMade = ramp(t, w71(9.7), w71(10.4));
  const ref = useRef<HTMLCanvasElement>(null);
  const view = {cx: 480, cy: 520, S: 2.02, yaw: 0.36 - 0.05 * s / 11.6, elev: 0.95};
  // scan plane: rises with the reconstruction, then keeps sweeping slowly up and down (a live probe through the volume)
  const scanZ = built < 1 ? built * NZ : 18 + 13 * Math.sin((t - w71(5.9)) * 0.55 - Math.PI / 2 + 1.5);
  const ENTRY = {x: 318, y: 22, z: 24};
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 960, 1080);
    if (split <= 0) return;
    drawCell(ctx, {...view, built, scanZ: Math.max(0, Math.min(NZ - 0.01, scanZ)), fx: spread > 0 ? {...ENTRY, r: 8 + 300 * easeInOut(spread)} : null});
    // the drug: small molecules (a ring with a tail) drifting in from outside the cell to one patch of membrane
    if (drugIn > 0) for (let k = 0; k < 14; k++) {
      const u = Math.min(1, Math.max(0, drugIn * 1.6 - k * 0.045)); if (u <= 0) continue;
      const sx = ENTRY.x + 26 + hash(k) * 60, sy = ENTRY.y - 70 - hash(k + 5) * 40, sz = ENTRY.z + 10 + hash(k + 9) * 8;
      const ex = ENTRY.x - 14 + hash(k + 3) * 28, ey = ENTRY.y + 2, ez = ENTRY.z - 3 + hash(k + 7) * 6;
      const e = easeInOut(u), [X, Y] = proj(view, sx + (ex - sx) * e, sy + (ey - sy) * e, sz + (ez - sz) * e);
      ctx.globalAlpha = u < 1 ? 1 : Math.max(0, 1 - (spread * 4 - hash(k) * 0.6));
      ctx.strokeStyle = INKS[2]; ctx.lineWidth = 2; ctx.beginPath();
      for (let j = 0; j <= 6; j++) { const an = j / 6 * Math.PI * 2 + k; const px = X + Math.cos(an) * 5, py = Y + Math.sin(an) * 5; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.moveTo(X + 5, Y); ctx.lineTo(X + 11, Y - 5); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [t, split]); // eslint-disable-line
  // direct labels on the segmented organelles (leader to a voxel of each), in their false colour
  const tag = (txt: string, x: number, y: number, z: number, dx: number, dy: number, col: string, o: number) => {
    const [X, Y] = proj(view, x, y, z);
    return o <= 0 ? null : <g key={txt} opacity={o}><line x1={X} y1={Y} x2={X + dx} y2={Y + dy} stroke={col} strokeWidth={1.5} /><circle cx={X} cy={Y} r={3.5} fill={col} />
      <text x={X + dx + (dx < 0 ? -8 : 8)} y={Y + dy + 7} fill={col} fontFamily={F_MACHINE} fontSize={20} textAnchor={dx < 0 ? 'end' : 'start'}>{txt}</text></g>;
  };
  const rgb = (k: number) => `rgb(${LABEL_INK[k].join(',')})`;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${-480 * split}px)`, clipPath: `inset(0 ${480 * split}px 0 ${480 * split}px)`}}>
      <OffthreadVideo src={staticFile('p3a/clips/cells_cardiomyocytes.mp4')} muted style={{width: 1920, height: 1080, transform: `scale(${1.02 + 0.02 * s / 12})`}} />
    </div>
    <div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, opacity: split, background: 'radial-gradient(ellipse at 50% 50%, #0b1620 0%, #04070a 70%)'}} />
    <canvas ref={ref} width={960} height={1080} style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, opacity: split}} />
    <svg width={960} height={1080} style={{position: 'absolute', left: 960, top: 0}}>
      {tag('nuclei', 166, 61, 23, -60, -150, rgb(3), seg)}
      {tag('mitochondria', 120, 49, 30, -90, 120, rgb(6), seg)}
      {tag('myofibrils · 2 µm sarcomeres', 280, 95, 27, 40, 125, rgb(5), seg)}
      {tag('membrane', 52, 20, 26, -30, -120, rgb(2), seg * (1 - drugIn))}
      {tag('a drug that does not exist yet', 318, 22, 34, 60, -130, INKS[2], drugIn * (1 - ramp(t, w71(11.0), w71(11.5))))}
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 22%)'}} />
    <Txt x={110} y={930} size={22} o={1} mono w={800}>living cells: human heart-muscle cells in culture</Txt>
    <Txt x={VC_X0} y={930} size={22} o={split} mono c="#9FE8FF" w={850}>the virtual cell: one heart-muscle cell, simulated · illustrative</Txt>
    <Txt x={VC_X0} y={968} size={22} o={notMade} mono c={INKS[2]} w={850}>its predicted effect, before anyone makes the drug</Txt>
    <Txt x={VC_X0} y={64} size={20} o={split * ramp(t, w71(3.4), w71(4.0))} mono c="#7FA6BF" w={850}>{`volume 100 × 30 × 18 µm · slice ${String(Math.round(Math.max(0, Math.min(NZ - 0.01, scanZ)) + 1)).padStart(2, '0')} / ${NZ}`}</Txt>
    <Source>Microscopy: Pixabay 17794 (ChristianZ001), slowed · the virtual cell is a code-built volume, illustrative</Source>
  </AbsoluteFill>;
};

// ---- P3-016+017 the trial chart: 100 drug candidates that reach phase II. Today ~29 succeed (ember, measured: BIO, Informa
// & QLS 2021, phase II -> III 28.9%, 2011-2020). With a virtual cell, failures are caught on a computer before the first
// patient (ink), and about 45 of 100 succeed (ink, dashed: forecast). Rare genetic diseases today: 44.6% (same source).
export const Trials: React.FC = () => {
  const t = useT('trials');
  const cell = 46, gap = 10, pitch = cell + gap, gx = [170, 1090], gy = 330;
  const arrive = (i: number) => w71(12.0) + (i / 99) * 2.6;                 // "drugs that reach the middle stage"
  const judge = ramp(t, w71(15.9), w71(16.6));                              // "succeed"
  const why = ramp(t, w71(17.4), w71(18.2));                                // "Most fail because..."
  const right = ramp(t, w71(22.0), w71(22.8));                              // "A virtual cell catches..."
  const caught = interpolate(t, [w71(23.0), w71(26.6)], [0, 1], clamp);    // failures caught on the computer
  const rise = ramp(t, w71(28.4), w71(29.8));                               // "rises to about forty-five percent"
  const rare = ramp(t, w71(33.4), w71(34.2));
  const cost = ramp(t, w71(39.9), w71(41.2));                               // "every approved drug carries the cost"
  const SUCC_L = 29, SUCC_R = 45;
  const sq = (g: number, i: number) => ({x: gx[g] + (i % 10) * pitch, y: gy + Math.floor(i / 10) * pitch});
  const els: React.ReactNode[] = [];
  for (let i = 0; i < 100; i++) {
    const a = snap((t - arrive(i)) / 0.25); if (a <= 0) continue;
    const {x, y} = sq(0, i), ok = i < SUCC_L;
    const fill = ok ? EMBER : '#2a2a2a';
    const o = ok ? 1 : 1 - 0.55 * judge;
    els.push(<rect key={'l' + i} x={x} y={y} width={cell} height={cell} fill={judge > 0 ? fill : '#6b6b6b'} opacity={a * o}
      stroke={!ok && cost > 0 ? `rgba(240,106,42,${0.7 * cost})` : 'none'} strokeWidth={2} />);
  }
  // the right grid: the forecast. Candidates first pass through the virtual cell (the band above); the ones it flags never reach a patient
  const nCaught = 22;
  for (let k = 0; k < nCaught; k++) {
    const c = snap((caught * nCaught - k) / 1.5); if (c <= 0) continue;
    const x = gx[1] + (hash(k) * 9.4) * pitch, y0 = gy - 150;
    els.push(<rect key={'c' + k} x={x} y={y0 - 20 + c * 30} width={cell * 0.6} height={cell * 0.6} fill="none" stroke={INKS[3]} strokeWidth={2} opacity={right * (1 - 0.75 * snap((caught * nCaught - k - 1.5) / 2))} />);
  }
  for (let i = 0; i < 100; i++) {
    const a = snap((right - 0.02 - (i / 99) * 0.9) / 0.1) ; if (a <= 0) continue;
    const {x, y} = sq(1, i), ok = i < SUCC_R && rise > (i - SUCC_L) / (SUCC_R - SUCC_L) - 0.001;
    const okNow = i < SUCC_L ? true : ok;
    els.push(<rect key={'r' + i} x={x + 1.5} y={y + 1.5} width={cell - 3} height={cell - 3} fill={okNow && i < SUCC_L ? 'rgba(25,227,161,0.18)' : okNow ? 'rgba(25,227,161,0.12)' : 'none'}
      stroke={okNow ? INKS[5] : '#4a4a4a'} strokeWidth={okNow ? 3 : 1.5} strokeDasharray={okNow ? '7 5' : undefined} opacity={a}
      {...(!okNow && cost > 0 ? {stroke: `rgba(240,106,42,${0.25 + 0.45 * cost})`} : {})} />);
  }
  const lineY = gy - 52;
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {els}
      {right > 0 && <g opacity={right}>
        <line x1={gx[1] - 20} x2={gx[1] + 10 * pitch + 10} y1={lineY} y2={lineY} stroke={WHITE} strokeWidth={1.5} strokeDasharray="10 6" />
      </g>}
      {rare > 0 && <g opacity={rare}>
        <line x1={gx[1] + 10 * pitch + 6} x2={gx[1] + 10 * pitch + 34} y1={gy + 4.5 * pitch - 5} y2={gy + 4.5 * pitch - 5} stroke={WHITE} strokeWidth={2} />
      </g>}
    </svg>
    <Txt x={110} y={64} size={44} o={ramp(t, w71(12.0), w71(12.8))} w={1700}>Drugs that reach the middle stage of trials (phase II)</Txt>
    <Txt x={112} y={128} size={22} o={ramp(t, w71(12.4), w71(13.2))} mono c={MIST} w={1700}>one square = one drug candidate out of 100 · human-led today in ember · with a virtual cell in ink, dashed: forecast</Txt>
    <Txt x={gx[0]} y={gy + 10 * pitch + 20} size={40} o={judge}>{SUCC_L} of 100 succeed today</Txt>
    <Txt x={gx[0]} y={gy + 10 * pitch + 76} size={22} o={why} mono c={MIST} w={600}>most fail because the drug does not do what its designers expected inside the body</Txt>
    <Txt x={gx[1]} y={lineY - 120} size={22} o={right} mono c={INKS[3]} w={700}>caught on a computer, in the virtual cell</Txt>
    <Txt x={gx[1]} y={lineY - 34} size={20} o={right} mono c={WHITE} w={700}>first patient dosed</Txt>
    <Txt x={gx[1]} y={gy + 10 * pitch + 20} size={40} o={rise} c={INKS[5]}>about 45 of 100</Txt>
    <Txt x={gx[1]} y={gy + 10 * pitch + 76} size={22} o={rise} mono c={MIST} w={600}>forecast, with a virtual cell</Txt>
    <Txt x={gx[1] + 10 * pitch + 44} y={gy + 4.5 * pitch - 22} size={20} o={rare} mono w={250}>rare genetic diseases today: 44.6%</Txt>
    <Txt x={112} y={170} size={26} o={cost} w={1500}>every approved drug also pays for the trials that failed</Txt>
    <Source>Source: BIO, Informa Pharma Intelligence &amp; QLS, Clinical Development Success Rates 2011–2020 (2021): phase II to III, 28.9% · forecast: the film's scenario</Source>
  </AbsoluteFill>;
};

// ---- P3-018 + P3-019 the brain gets a map; then the implants. The MNI152 brain as ~30k points coloured by region (the seven
// inks), turning slowly, links forming and breaking, to "...the organ they're trying to repair." Then two real clips, cut on the
// words (L73): "Brain implants that restore lost speech" -> Willett et al. 2023 Supplementary Video 1 (participant T12 attempts a
// sentence; the decoded words appear under the green square), cut 0.14 s before "Brain"; "...let a few paralysed people walk
// again" -> Lorach et al. 2023 Supplementary Video 2 (walking outdoors with the brain-spine interface), cut on "let" and held
// through "In the twenty thirties they become routine." Both CC BY 4.0, cut and graded by one ffmpeg pass each
// (assets/broll/P3/implants/, docs/sources_P3.md). Metzger et al. 2023 (avatar) is not open access: not used.
const CUT_SPEECH = 11.7, CUT_WALK = 14.9;                                   // seconds into L73
const BR = brain as [number, number, number, string][];
// each point gets a cell class: the region sets the mix (cortex: excitatory and inhibitory neurons, astrocytes, microglia;
// white matter: oligodendrocytes; cerebellum: granule cells ...), one ink per class
const CLASS_INK = BR.map(([, , , r], i) => {
  const h = hash(i * 17 + 3);
  if (r === 'wm') return h < 0.8 ? 0 : 6;
  if (r === 'cb') return h < 0.85 ? 2 : 0;
  if (r === 'ctx') return h < 0.45 ? 1 : h < 0.62 ? 2 : h < 0.78 ? 4 : h < 0.9 ? 6 : 0;
  return ({hip: 5, str: 3, thal: 6, bs: 3} as Record<string, number>)[r] ?? 1;
});
export const Brain: React.FC = () => {
  const t = useT('brain'), s = t - L.L73, mapOn = s < CUT_SPEECH;
  const fill = interpolate(t, [w73(0.6), w73(4.4)], [0, 1], clamp);       // "a map of its own ... catalogued"
  const routine = ramp(t, w73(18.6), w73(19.6));
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
    if (!mapOn) return;
    // the left side of the brain, front to the left, turning slowly
    const yaw = -Math.PI / 2 + 0.38 * Math.sin(s * 0.16 - 0.4), pitch = 0.12;
    const zoom = 5.0, cx = 960, cy = 560;
    const pr = (x: number, y: number, z: number) => {
      const x1 = x * Math.cos(yaw) + y * Math.sin(yaw), y1 = -x * Math.sin(yaw) + y * Math.cos(yaw);
      const z1 = z * Math.cos(pitch) - y1 * Math.sin(pitch), d = y1 * Math.cos(pitch) + z * Math.sin(pitch);
      const k = zoom * 700 / (700 + d * 1.2);
      return [cx + x1 * k, cy - (z1 - 15) * k, d];
    };
    const n = Math.floor(BR.length * fill);
    for (let i = 0; i < n; i++) {
      const [x, y, z, r] = BR[i];
      const jx = Math.sin(s * 0.9 + i) * 0.45, jz = Math.cos(s * 0.7 + i * 1.3) * 0.45;
      const [X, Y, d] = pr(x + jx, y, z + jz);
      const c = CLASS_INK[i];
      ctx.globalAlpha = (r === 'wm' ? 0.4 : 1) * (0.6 + 0.4 * Math.min(1, Math.max(0, (60 - d) / 120)));
      ctx.fillStyle = INKS[c];
      const sz = r === 'wm' ? 1.6 : 2.4; ctx.fillRect(X, Y, sz, sz);
    }
    // hairline links forming and breaking between nearby points of the same class, each epoch a new set
    const ep = Math.floor(s / 0.7);
    ctx.lineWidth = 0.7;
    for (let k = 0; k < 340 && n > 100; k++) {
      const i = Math.floor(hash(k * 13 + ep * 7919) * n), j = Math.min(n - 1, i + 1 + Math.floor(hash(k * 31 + ep) * 60));
      const A = BR[i], B = BR[j]; if (CLASS_INK[i] !== CLASS_INK[j] || Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) > 16) continue;
      const [ax, ay] = pr(A[0], A[1], A[2]), [bx, by] = pr(B[0], B[1], B[2]);
      ctx.globalAlpha = 0.5; ctx.strokeStyle = INKS[CLASS_INK[i]]; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, [s, fill, mapOn]);
  const f = (x: number) => Math.round(x * FPS), total = f(L.L75 - L.L73);
  const push = (a: number, b: number) => 1.02 + 0.05 * Math.min(1, Math.max(0, (s - a) / (b - a)));
  const clip = (src: string, a: number, b: number, origin: string) => <Sequence from={f(a)} durationInFrames={f(b) - f(a)}>
    <AbsoluteFill style={{overflow: 'hidden'}}><AbsoluteFill style={{transform: `scale(${push(a, b)})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} muted /></AbsoluteFill></AbsoluteFill></Sequence>;
  const speech = s >= CUT_SPEECH && s < CUT_WALK, walk = s >= CUT_WALK;
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    {clip('p3a/clips/implant_speech_willett2023.mp4', CUT_SPEECH, CUT_WALK, '30% 40%')}
    {clip('p3a/clips/implant_walk_lorach2023.mp4', CUT_WALK, total / FPS, '52% 45%')}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 22%)'}} />
    <Txt x={110} y={64} size={44} o={ramp(t, w73(0.7), w73(1.5)) * (mapOn ? 1 : 0)}>A map of the human brain, cell by cell</Txt>
    <Txt x={112} y={126} size={22} o={ramp(t, w73(2.4), w73(3.4)) * (mapOn ? 1 : 0)} mono c={MIST} w={1600}>a first draft today: over 3,000 cell subtypes from about 3 million cells · each class its own ink</Txt>
    <Txt x={110} y={64} size={44} o={mapOn ? 0 : 1}>Brain implants that already exist</Txt>
    <Txt x={112} y={126} size={24} o={speech ? 1 : 0} mono c={WHITE} w={1500}>restoring speech: the words appear as she tries to say them</Txt>
    <Txt x={112} y={126} size={24} o={walk ? 1 - routine : 0} mono c={WHITE} w={1500}>walking again: a brain–spine interface</Txt>
    <Txt x={112} y={126} size={24} o={walk ? routine : 0} mono c={WHITE} w={1500}>in the 2030s: routine · forecast</Txt>
    <Source o={mapOn ? 1 : 0}>Brain: MNI ICBM152 template (McConnell Brain Imaging Centre) · cell atlas: Siletti et al., Science 2023 · illustration</Source>
    <Source o={speech ? 1 : 0}>Willett et al., A high-performance speech neuroprosthesis, Nature 2023 · Supplementary Video 1 · CC BY 4.0</Source>
    <Source o={walk ? 1 : 0}>Lorach et al., Walking naturally after spinal cord injury using a brain–spine interface, Nature 2023 · Supplementary Video 2 · CC BY 4.0</Source>
  </AbsoluteFill>;
};
