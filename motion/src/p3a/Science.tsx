// P3A, L69 -> L73: labs, materials, quantum, catalysts, the virtual cell, the trial chart, the brain map and implants.
// Each shot is word-timed from vo/P3/words.json (Part Three seconds: line start + word time). Colour rule: human work ember,
// machine work the minds' inks; measured solid, forecast dashed and labelled. Every still moves; every graphic is alive.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, easeInOut} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {FPS, L, wo} from './timing';
import brainSecs from './brain_sections.json';
import {onScreen} from '../credits';
import {ForecastTag} from '../lib/ForecastTag';
import {LABEL_INK, NZ, drawCell, proj} from './vcell';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: easeInOut});
const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const EMBER = '#F06A2A', WHITE = '#F5E6DE', MIST = '#A8895C', STEEL = '#AFB7C2';
// old in-line offsets (pre-pace line timing), warped onto the paced Part timeline (timing.ts wo)
const w69 = (s: number) => wo('L69', s), w71 = (s: number) => wo('L71', s), w73 = (s: number) => wo('L73', s);

// shot boundaries (Part seconds)
export const SHOTS = {
  lab: [w69(1.6), w69(9.76)], design: [w69(9.76), w69(18.4)], spec: [w69(18.4), w69(29.04)], quantum: [w69(29.04), w69(43.64)],
  cat: [w69(43.64), L.L71], cell: [L.L71, w71(11.6)], trials: [w71(11.6), L.L73], brain: [L.L73, L.L75],
} as Record<string, [number, number]>;

const useT = (shot: string) => SHOTS[shot][0] + useCurrentFrame() / FPS;
const Txt: React.FC<{x: number; y: number; size: number; o: number; c?: string; mono?: boolean; w?: number; align?: 'left' | 'right' | 'center'; children: React.ReactNode}> = ({x, y, size, o, c = WHITE, mono, w = 1200, align = 'left', children}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: align === 'right' ? x - w : align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, color: c, fontSize: size, lineHeight: 1.25,
    fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '118%', fontVariantNumeric: 'tabular-nums'}}>{children}</div>;
// G9 (QA 12 Dec): top-right, right-aligned (as P3B's kit Source), never in the subtitle band; `top`/`w` per shot where a title runs wide
// visual tells E1 (14 Dec): read once, then recede 3.5-4.5 s after the line FIRST appears (`since`: shot seconds when it does), to 45 %
// over charts and black grounds, 60 % over footage and photo plates (`plate`)
const RECEDE = (sec: number, plate = false) => 1 - (plate ? 0.4 : 0.55) * (sec <= 3.5 ? 0 : sec >= 4.5 ? 1 : (sec - 3.5) * (sec - 3.5) * (3 - 2 * (sec - 3.5)));
const Source: React.FC<{children: React.ReactNode; o?: number; top?: number; w?: number; since?: number; hold?: boolean; plate?: boolean}> = ({children, o = 1, top = 88, w = 640, since = 0, hold = false, plate = false}) => {
  const f = useCurrentFrame(), k = hold ? 1 : RECEDE(f / FPS - since, plate);
  return o <= 0 ? null :
  <div style={{position: 'absolute', right: 64, top, maxWidth: w, textAlign: 'right', fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, color: '#D8D2CA', opacity: o * 0.9 * k,
    textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>{typeof children === 'string' ? onScreen(children) : children}</div>;
};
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
    <Source plate>A pipetting robot runs assays in an automated lab · Pixabay 76395 (lumosajans)</Source>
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
    // sparkle (#42): the x axis is light, so draw it as light. A spectrum strip under the axis (infrared, red to violet, then
    // ultraviolet) and, under the curve, the same colours at the strength they are absorbed: dark through the visible, a violet-UV
    // glow above the 3.2 eV edge. (eV -> colour: 1.65-3.1 eV is visible light, 750-400 nm.)
    const evCol = (e: number, al: number) => { const nm = 1240 / e; let r = 0, g = 0, b = 0;
      if (nm >= 750) { r = 0.35; } else if (nm >= 620) { r = 1; g = (750 - nm) / 130 * 0.35; } else if (nm >= 580) { r = 1; g = 0.35 + (620 - nm) / 40 * 0.55; }
      else if (nm >= 530) { r = (nm - 530) / 50; g = 0.9; } else if (nm >= 490) { g = 0.9; b = (530 - nm) / 40 * 0.8; } else if (nm >= 450) { g = (nm - 450) / 40 * 0.9; b = 1; }
      else if (nm >= 400) { r = (450 - nm) / 50 * 0.5; b = 1; } else { r = 0.42; b = 0.75; al *= Math.max(0.35, 1 - (400 - nm) / 250); }
      return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${al})`; };
    if (curve > 0) { const sg = ctx.createLinearGradient(X0, 0, X1, 0), ag = ctx.createLinearGradient(X0, 0, X1, 0);
      for (let k = 0; k <= 70; k++) { const e = E0 + (E1 - E0) * k / 70, a = 1 / (1 + Math.exp(-(e - edge) / 0.07)); sg.addColorStop(k / 70, evCol(e, 0.85)); ag.addColorStop(k / 70, evCol(e, 0.42 * a)); }
      ctx.globalAlpha = curve; ctx.fillStyle = sg; ctx.fillRect(X0, Y0 + 14, (X1 - X0) * curve, 10);
      ctx.save(); ctx.beginPath(); ctx.moveTo(X0, Y0);
      for (let i = 0; i <= n; i++) { const e = E0 + (E1 - E0) * i / 160, a = 1 / (1 + Math.exp(-(e - edge) / 0.07)); ctx.lineTo(xp(e), Y0 - 20 - a * (Y0 - Y1 - 40)); }
      ctx.lineTo(xp(E0 + (E1 - E0) * n / 160), Y0); ctx.closePath(); ctx.fillStyle = ag; ctx.filter = 'blur(2px)'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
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
    <Source o={ramp(t, w69(10.2), w69(11.2))} since={w69(10.2) - SHOTS.design[0]}>Illustration of inverse design · structure: Materials Project mp-5229 (CC BY 4.0) · Sr ink, Ti violet, O white</Source>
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
        {/* QA 12 Dec: two staggered rows, each label centred under its leader (the old four-step stair ran leaders through the labels
            above them and put rows 3-4 in the subtitle band) */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}><line x1={X} x2={X} y1={Y + 175} y2={840 + (i % 2) * 40} stroke={WHITE} strokeWidth={1.2} /></svg>
        <Txt x={X} y={846 + (i % 2) * 40} size={24} o={o} mono w={560} align="center">{it.l}</Txt>
      </React.Fragment>;
    })}
    <Txt x={110} y={64} size={40} o={ramp(t, w69(18.6), w69(19.4))}>The early targets</Txt>
    <Source o={ramp(t, w69(18.6), w69(19.4))} since={w69(18.6) - SHOTS.spec[0]} plate>Generated still (objects only): Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · not a forecast of these exact materials</Source>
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
    <Txt x={114} y={215} size={26} o={ramp(t, w69(32.3), w69(33.1))} mono w={980}>quantum computers that correct their own errors · forecast</Txt>
    <Txt x={114} y={300} size={26} o={ramp(t, w69(36.1), w69(36.9))} mono w={980} c={STEEL}>then machines ten times larger: first job, simulating chemistry and materials</Txt>
    <Source plate>A dilution refrigerator, the cryostat a superconducting quantum computer runs in · UCL London Centre for Nanotechnology · CC BY 2.0</Source>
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
  const view = {cx: 470, cy: 500, S: 2.05, yaw: 0.42 - 0.07 * s / 11.6, elev: 0.66};
  // scan plane: rises with the reconstruction, then keeps sweeping slowly up and down (a live probe through the volume)
  const scanZ = built < 1 ? built * NZ : 13 - 8 * Math.sin((t - w71(5.9)) * 0.7);   // after the build it drops low and probes the lower half
  const ENTRY = {x: 318, y: 22, z: 24};
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 960, 1080);
    if (split <= 0) return;
    drawCell(ctx, {...view, built, scanZ: Math.max(0, Math.min(NZ - 0.01, scanZ)), fx: spread > 0 ? {...ENTRY, r: 8 + 215 * easeInOut(spread)} : null, glow: 0.6, frame: '#B4D6E2'});   // visual tells B3: additive glow -40 %, steel frame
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
      {tag('nuclei', 166, 61, 22, -40, -190, rgb(3), seg * (1 - drugIn))}
      {tag('mitochondria', 110, 49, 29, -50, 170, rgb(6), seg)}
      {tag('myofibrils', 300, 95, 26, 30, 150, rgb(5), seg)}
      {tag('membrane', 40, 30, 28, -10, -150, rgb(2), seg * (1 - drugIn))}
      {tag('a drug that does not exist yet', 318, 22, 34, -40, -150, INKS[2], drugIn * (1 - ramp(t, w71(11.0), w71(11.5))))}
    </svg>
    {/* QA 12 Dec: captions lifted out of the subtitle band (were y 930/968) and the floor deepened so they read on the bright culture */}
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 22%, rgba(0,0,0,0) 36%)'}} />
    <Txt x={110} y={842} size={22} o={1} mono w={800}>living cells: human heart-muscle cells in culture</Txt>
    <Txt x={VC_X0} y={842} size={22} o={split} mono c="#B4D6E2" w={850}>the virtual cell: one heart-muscle cell · illustrative</Txt>
    <Txt x={VC_X0} y={880} size={22} o={notMade} mono c={INKS[2]} w={850}>its predicted effect, before anyone makes the drug</Txt>
    <Txt x={VC_X0} y={64} size={20} o={split * ramp(t, w71(3.4), w71(4.0))} mono c="#7FA6BF" w={850}>{`volume 100 × 30 × 18 µm · slice ${String(Math.round(Math.max(0, Math.min(NZ - 0.01, scanZ)) + 1)).padStart(2, '0')} / ${NZ}`}</Txt>
  </AbsoluteFill>;
};

// ---- P3-016+017 the trial beat (Review 5, N36): real-looking drug vials go into phase II trials. Today (lane A, human-led, ember)
// 7 of 24 pass (29%; measured: BIO, Informa & QLS 2021, phase II -> III 28.9%, 2011-2020); the rest stop part-way and are shelved.
// With a virtual cell (lane B, machine, cool) every candidate is run on the simulated cell first; the ones it flags are caught on
// screen before the "first patient dosed" line, and 11 of 24 that enter the trial pass (~45%, forecast). Then the cost of every
// failed trial is carried onto the drugs that pass. L71 re-take (11 Dec): "half again as many new medicines" (31.6 s) labels the gain;
// "It rises no further because some drugs fail on effects that only show up across a whole body" (35.6-41.5 s) lights lane B's
// remaining failures; "Fewer failed trials" 42.6 s; "because every approved drug" 45.3 s (the cost line replaces the title, out of the subtitle band).
const NV = 24, VW = 30, VH = 78;
const SLOT = (j: number) => 650 + (j % 12) * 62;
const LANES = [{r0: 352, r1: 470, top: 238}, {r0: 642, r1: 760, top: 528}];   // review_dataviz #43: the lower lane lifted 80 px, out of the subtitle band
const PASS_A = new Set([1, 4, 8, 11, 14, 18, 21]), PASS_B = new Set([0, 2, 5, 7, 9, 12, 15, 16, 19, 20, 23]);
const CAUGHT = 10, SCREEN0 = 22.8, SCREEN_DT = 0.11;                         // lane B: 34 candidates screened, 10 caught
const isCaught = (k: number) => [2, 5, 9, 12, 15, 19, 22, 25, 28, 31].includes(k);
const CAPS = ['#8A96A6', '#3E6FB0', '#7A4DFF', '#B9A238', '#2E9C78', '#B04A6A', '#C9CED6'];
const REASON_BY_ORD: Record<number, string> = {0: 'no effect', 2: 'toxic to the liver', 4: 'no effect'};   // by shelf order: top shelf, every other vial
// v10 (Geoff 11 Dec: "no tipping over in unison"): today's failures stop ONE AT A TIME, evenly through the run (a seeded order); each
// is stamped with a red X where it stops, then pulled off the line onto the Shelved shelves (upright), filling them in that order.
const FAIL_A = Array.from({length: NV}, (_, i) => i).filter((i) => !PASS_A.has(i)).sort((p, q) => hash(p * 13 + 5) - hash(q * 13 + 5));
const STAMP = 0.16, PULL_AFTER = 0.5, PULL = 0.8;
const Vial: React.FC<{x: number; y: number; cap: string; liquid: string; o?: number; tilt?: number; grey?: number; glow?: string; cross?: number}> = ({x, y, cap, liquid, o = 1, tilt = 0, grey = 0, glow, cross = 0}) =>
  <g transform={`translate(${x},${y}) rotate(${tilt})`} opacity={o}><g style={{filter: grey ? `grayscale(${grey}) brightness(${1 - 0.45 * grey})` : undefined}}>
    {glow && <rect x={-VW / 2 - 6} y={-VH - 16} width={VW + 12} height={VH + 22} rx={10} fill={glow} opacity={0.22} />}
    <rect x={-VW / 2} y={-VH * 0.8} width={VW} height={VH * 0.8} rx={6} fill="url(#glass)" stroke="rgba(225,236,242,0.6)" strokeWidth={1.2} />
    <rect x={-VW / 2 + 2.5} y={-VH * 0.36} width={VW - 5} height={VH * 0.36 - 3} rx={4} fill={liquid} opacity={0.8} />
    <rect x={-VW / 2 + 2} y={-VH * 0.62} width={VW - 4} height={VH * 0.2} fill="#ECEAE4" opacity={0.92} />
    <line x1={-VW / 2 + 6} x2={VW / 2 - 6} y1={-VH * 0.55} y2={-VH * 0.55} stroke="#556" strokeWidth={1.4} />
    <line x1={-VW / 2 + 6} x2={4} y1={-VH * 0.49} y2={-VH * 0.49} stroke="#889" strokeWidth={1.2} />
    <rect x={-VW * 0.32} y={-VH * 0.9} width={VW * 0.64} height={VH * 0.1} fill="rgba(200,215,225,0.35)" />
    <rect x={-VW * 0.46} y={-VH - 2} width={VW * 0.92} height={VH * 0.14} rx={2.5} fill={cap} />
    <line x1={-VW / 2 + 4} x2={-VW / 2 + 4} y1={-VH * 0.76} y2={-VH * 0.1} stroke="rgba(255,255,255,0.55)" strokeWidth={2} /></g>
    {cross > 0 && <g stroke="#E0402F" strokeWidth={4.5} strokeLinecap="round">{/* v10: a failure is stamped with a red X */}
      <line x1={-VW / 2 - 5} y1={-VH * 0.92} x2={-VW / 2 - 5 + (VW + 10) * Math.min(1, cross * 2)} y2={-VH * 0.92 + VH * 0.86 * Math.min(1, cross * 2)} />
      {cross > 0.5 && <line x1={VW / 2 + 5} y1={-VH * 0.92} x2={VW / 2 + 5 - (VW + 10) * (cross * 2 - 1)} y2={-VH * 0.92 + VH * 0.86 * (cross * 2 - 1)} />}</g>}
  </g>;
export const Trials: React.FC = () => {
  const t = useT('trials'), L71 = t - L.L71;
  const benchRef = useRef<HTMLCanvasElement>(null);
  const laneB = ramp(t, w71(22.0), w71(22.7));
  const wholeHi = ramp(t, w71(35.7), w71(36.4)) * (1 - ramp(t, w71(42.3), w71(42.8)));   // lane B's remaining failures lit
  // which candidate is on the bench now (lane B screening stream), and whether the bench is showing a caught failure
  // (paced VO: the stream starts at the warped SCREEN0 and keeps its SCREEN_DT cadence; S0 is its new Part time)
  const S0 = w71(SCREEN0), kNow = Math.floor((t - S0) / SCREEN_DT), onBench = kNow >= 0 && kNow < 34, uBench = (t - S0) / SCREEN_DT - kNow;
  const caughtSoFar = Array.from({length: 34}, (_, k) => k).filter((k) => isCaught(k) && (t - S0) / SCREEN_DT > k + 0.6).length;
  useLayoutEffect(() => {
    const ctx = benchRef.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 440, 260);
    if (laneB <= 0) return;
    const red = onBench && isCaught(kNow) ? Math.sin(Math.min(1, uBench) * Math.PI) : 0;
    drawCell(ctx, {cx: 220, cy: 128, S: 0.92, yaw: 0.3 + 0.03 * Math.sin(L71 * 0.4), elev: 0.7, scanZ: 14 + 8 * Math.sin(L71 * 1.3), fx: red > 0 ? {x: 330, y: 22, z: 24, r: 340 * red} : null, alpha: laneB});
  }, [t, laneB]); // eslint-disable-line
  const els: React.ReactNode[] = [], chips: React.ReactNode[] = [];
  const costT = (i: number) => w71(45.45) + i * 0.07;
  for (let lane = 0; lane < 2; lane++) {
    const G = LANES[lane], PASS = lane ? PASS_B : PASS_A, nPass = PASS.size;
    const runA = lane ? w71(26.9) : w71(13.2), runB = lane ? w71(28.35) : w71(15.95), res = lane ? w71(28.4) : w71(16.04);
    const passIdx = [...PASS].sort((p, q) => p - q), failIdx = Array.from({length: NV}, (_, i) => i).filter((i) => !PASS.has(i));
    for (let j = 0; j < NV; j++) {
      const row = j < 12 ? 0 : 1, sx = SLOT(j), sy = row ? G.r1 : G.r0, ok = PASS.has(j);
      let x = sx, y = sy, o = 1;
      if (lane === 0) { const a = snap((t - w71(11.7) - j * 0.05) / 0.45); if (a <= 0) continue; x = 600 + (sx - 600) * a; o = a; }
      else { // arrives from the bench after passing the virtual cell
        const k = j + Array.from({length: 34}, (_, q) => q).filter((q) => isCaught(q)).filter((q) => q - 0 <= j + 10).length; // approx stream order
        const order = (() => { let c = -1; for (let q = 0; q < 34; q++) { if (!isCaught(q)) c++; if (c === j) return q; } return 33; })();
        const tb = w71(SCREEN0) + order * SCREEN_DT + 0.06, a = snap((t - tb) / 0.4); void k; if (a <= 0) continue;
        x = 572 + (sx - 572) * a; y = 660 + (sy - 660) * a; o = Math.min(1, a * 2);
      }
      // trial progress: fills over the run; failures stop at their own point
      const ord = lane === 0 ? FAIL_A.indexOf(j) : -1;
      const stopAt = ok ? 1 : lane === 0 ? 0.1 + 0.82 * (ord / (FAIL_A.length - 1)) : 0.22 + 0.62 * hash(j * 7 + lane * 101);
      const prog = Math.min(stopAt, interpolate(t, [runA, runB], [0, 1], clamp));
      const stopped = !ok && prog >= stopAt - 1e-6 && t > runA, tStop = runA + stopAt * (runB - runA);
      const fall = stopped ? snap((t - tStop) / STAMP) : 0;                     // the red X stamps in (and the vial greys)
      // passes move on to phase III (one row on the right) after the result
      const pi = passIdx.indexOf(j), mv = ok ? snap((t - res - 0.15 - pi * 0.06) / 0.7) : 0;
      const px = 1468 + pi * 38, py = G.r1;
      let X = x + (px - x) * mv, Y = y + (py - y) * mv + 4 * fall;
      const tilt = 0;
      // today's failures are pulled off the line, one by one, onto the shelves (upright), and stay there until the virtual-cell lane arrives
      const sh = lane === 0 && !ok && stopped ? easeInOut(Math.min(1, Math.max(0, (t - tStop - PULL_AFTER) / PULL))) : 0;
      if (lane === 0 && !ok) {
        const sx2 = 808 + (ord % 6) * 118, sy2 = 670 + Math.floor(ord / 6) * 92;
        X = X + (sx2 - X) * sh; Y = Y + (sy2 - Y) * sh - Math.sin(Math.PI * sh) * 46;
        o *= 1 - ramp(t, w71(21.7), w71(22.3));
      }
      const cap = CAPS[(j * 5 + lane * 3) % CAPS.length], liquid = lane ? 'rgba(120,200,215,0.85)' : 'rgba(226,170,110,0.85)';
      els.push(<Vial key={`v${lane}_${j}`} x={X} y={Y} cap={cap} liquid={liquid} o={o} tilt={tilt} grey={0.75 * fall} cross={fall}
        glow={ok && t > res && mv < 1 ? (lane ? INKS[5] : EMBER) : lane && !ok && wholeHi > 0.3 ? INKS[2] : undefined} />);
      if (lane === 0 && !ok && REASON_BY_ORD[ord] && sh > 0) {                // v10: reasons over three top-shelf vials (no leaders)
        const ro = ramp(t, w71(17.6) + (ord % 3) * 0.35, w71(18.2) + (ord % 3) * 0.35) * (1 - ramp(t, w71(21.7), w71(22.3)));
        els.push(<text key={`r${j}`} x={X} y={Y - VH - 12} fill="#E08A6E" fontFamily={F_MACHINE} fontSize={20} textAnchor="middle" opacity={ro}>{REASON_BY_ORD[ord]}</text>);
      }
      if (t > runA && mv <= 0) {                                             // the progress bar under the vial (months of dosing)
        const bc = lane ? INKS[5] : EMBER;
        els.push(<rect key={`p${lane}_${j}`} x={sx - 26} y={sy + 8} width={52 * prog} height={5} fill={stopped ? '#6b2a1f' : bc} />);
        if (stopped) els.push(<g key={`x${lane}_${j}`} stroke="#D2493A" strokeWidth={2.5}><line x1={sx - 26 + 52 * prog - 5} x2={sx - 26 + 52 * prog + 5} y1={sy + 4} y2={sy + 17} /><line x1={sx - 26 + 52 * prog + 5} x2={sx - 26 + 52 * prog - 5} y1={sy + 4} y2={sy + 17} /></g>);
      }
    }
    // the cost of each failed trial travels onto a drug that passed (a stack of chips over each phase III vial)
    failIdx.forEach((j, i) => {
      const tt = costT(i + lane * 4), c = snap((t - tt) / 0.65); if (c <= 0) return;
      const tgt = i % nPass, level = Math.floor(i / nPass), row = j < 12 ? 0 : 1;
      const fx = SLOT(j), fy = (row ? G.r1 : G.r0) - VH * 0.5, tx = 1468 + tgt * 38, ty = G.r1 - VH - 14 - level * 13;
      const X = fx + (tx - fx) * c, Y = fy + (ty - fy) * c - Math.sin(c * Math.PI) * 60;
      chips.push(<g key={`c${lane}_${i}`}><rect x={X - 13} y={Y - 5} width={26} height={10} rx={3} fill={EMBER} stroke="#3a1a10" strokeWidth={1} />
        <text x={X} y={Y + 4} fill="#2a0e06" fontFamily={F_MACHINE} fontSize={10} fontWeight={700} textAnchor="middle">$</text></g>);
    });
  }
  // lane B: the candidate on the bench, a pink flash and a "caught" flag when the virtual cell predicts a failure
  const benchVial = onBench && laneB > 0 ? <Vial x={572} y={660} cap={CAPS[kNow % CAPS.length]} liquid="rgba(120,200,215,0.85)" o={Math.min(1, uBench * 4) * (isCaught(kNow) ? 1 - snap((uBench - 0.55) / 0.4) : 1)} glow={isCaught(kNow) ? INKS[2] : undefined} /> : null;
  const lineO = Math.max(ramp(t, w71(12.6), w71(13.2)), 0);
  const shelfO = ramp(t, w71(13.2), w71(13.7)) * (1 - ramp(t, w71(21.7), w71(22.3)));
  const dosed = ramp(t, w71(25.4), w71(26.0));
  const A = ramp(t, w71(16.1), w71(16.7)), B = ramp(t, w71(29.0), w71(29.7));
  const cost = ramp(t, w71(45.3), w71(46.0)), fewer = ramp(t, w71(42.6), w71(43.3));
  const whole = ramp(t, w71(35.7), w71(36.4)) * (1 - ramp(t, w71(42.3), w71(42.8))), immune = ramp(t, w71(40.9), w71(41.5)) * (1 - ramp(t, w71(42.3), w71(42.8)));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="glass" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="rgba(255,255,255,0.10)" /><stop offset="0.25" stopColor="rgba(255,255,255,0.26)" /><stop offset="0.7" stopColor="rgba(255,255,255,0.07)" /><stop offset="1" stopColor="rgba(255,255,255,0.16)" /></linearGradient></defs>
      {/* the trial zones (one per lane) and the "first patient dosed" line */}
      {[0, 1].map((lane) => <rect key={lane} x={612} y={LANES[lane].top} width={760} height={258} rx={6} fill="#0c0c0c" stroke="#2c2c2c" strokeWidth={1.2} opacity={lane ? laneB : lineO} />)}
      <line x1={600} x2={600} y1={210} y2={lane2Bottom(laneB)} stroke={WHITE} strokeWidth={1.5 + 1.5 * dosed} opacity={lineO} />
      {[0, 1, 2].map((r) => <line key={r} x1={640} x2={1500} y1={672 + r * 92} y2={672 + r * 92} stroke="#5a4a40" strokeWidth={2} opacity={shelfO} />)}
      {els}{chips}{benchVial}
    </svg>
    <canvas ref={benchRef} width={440} height={260} style={{position: 'absolute', left: 120, top: 560, width: 440, height: 260}} />
    <Txt x={110} y={64} size={44} o={ramp(t, w71(12.0), w71(12.8))} w={1700}>Drug candidates in the middle stage of trials (phase II)</Txt>
    <Txt x={112} y={128} size={22} o={ramp(t, w71(12.4), w71(13.2))} mono c={MIST} w={1700}>each vial: one drug candidate · tested in a few hundred patients for months to two years</Txt>
    <Txt x={606} y={176} size={20} o={lineO} mono c={WHITE} w={400}>first patient dosed</Txt>
    <Txt x={1420} y={176} size={20} o={lineO} mono c={WHITE} w={400}>passes on to phase III</Txt>
    <Txt x={130} y={250} size={34} o={ramp(t, w71(11.8), w71(12.4))} c={EMBER} w={440}>Today</Txt>
    <Txt x={132} y={300} size={20} o={ramp(t, w71(11.8), w71(12.4))} mono c={MIST} w={430}>candidates go straight from the lab into patients</Txt>
    <Txt x={132} y={372} size={20} o={ramp(t, w71(17.6), w71(18.3))} mono c="#E08A6E" w={440}>stopped: the drug did not do what was expected inside the body</Txt>
    <Txt x={132} y={640} size={34} o={shelfO} c="#E08A6E" w={440}>Shelved</Txt>
    <Txt x={132} y={690} size={20} o={shelfO} mono c={MIST} w={440}>17 compounds, years of work each</Txt>
    <Txt x={1420} y={LANES[0].r1 + 30} size={40} o={A} c={WHITE} w={480}>7 of 24 pass</Txt>
    <Txt x={1422} y={LANES[0].r1 + 82} size={20} o={A} mono c={MIST} w={480}>fewer than 3 in 10 · measured</Txt>
    <Txt x={130} y={480} size={34} o={laneB} c="#9FE8FF" w={460}>With a virtual cell</Txt>
    <Txt x={132} y={530} size={20} o={laneB} mono c={MIST} w={460}>every candidate runs on the simulated cell first</Txt>
    <Txt x={132} y={780} size={20} o={laneB} mono c={INKS[2]} w={440}>{`caught on the computer: ${caughtSoFar}`}</Txt>
    <Txt x={1420} y={LANES[1].r1 + 22} size={40} o={B} c={INKS[5]} w={480}>11 of 24 pass</Txt>
    <Txt x={1422} y={LANES[1].r1 + 72} size={20} o={B} mono c={MIST} w={480}>about 45% · forecast</Txt>
    <Txt x={1422} y={LANES[1].r1 + 100} size={20} o={ramp(t, w71(31.5), w71(32.2))} mono c={WHITE} w={480}>1.5× as many new medicines, same trials</Txt>
    <Txt x={640} y={LANES[0].r1 + 30} size={22} o={fewer} mono c="#E08A6E" w={700}>17 failed trials</Txt>
    <Txt x={640} y={LANES[1].r1 + 30} size={22} o={fewer} mono c="#E08A6E" w={700}>13 failed trials</Txt>
    {/* review #43: one title for the whole chart (the cost line is cut: L71 says it) */}
    {/* "It rises no further because ...": lane B's remaining failures are the ones a single cell cannot show */}
    <Txt x={640} y={494} size={26} o={whole} c="#E08A6E" w={1260}>13 still fail: effects that only show up across a whole body</Txt>
    <Txt x={642} y={530} size={20} o={immune} mono c={MIST} w={1260}>such as an immune reaction · a virtual cell cannot see them</Txt>
    <Source top={22} w={380}>Phase II to III, 2011–2020: 28.9% (BIO, Informa &amp; QLS, "Clinical Development Success Rates 2011–2020", 2021) · trial size: US FDA · forecast: the film's scenario</Source>
    <ForecastTag at={Math.max(0, w71(29.0) - SHOTS.trials[0])} top={206} />   {/* review #43: '11 of 24' is a forecast: the expert-forecast mark */}
  </AbsoluteFill>;
};
const lane2Bottom = (b: number) => 238 + 258 + (528 + 258 - 238 - 258) * b;

// ---- P3-018 + P3-019 the brain gets a map (Review 5, N38: no dots, no network): a brain volume cut into 14 coronal sections
// (MNI152 template, from tools/p3/brain_sections.py), laid out as serial atlas plates. A scan plane sweeps front to back; each
// section is first a grey scan, then fills in with its cell types in colour (cortex layers 1-6, white matter, thalamus,
// hippocampus, cerebellum; after the Allen/BICCN human atlas layout), while counters tick. "dementia" lights the hippocampus,
// "depression" the prefrontal sections. Then two real clips, cut on the words (L73): "Brain implants that restore lost speech"
// -> Willett et al. 2023 Supplementary Video 1, cut 0.14 s before "Brain"; "...let a few paralysed people walk again" -> Lorach
// et al. 2023 Supplementary Video 2, cut on "let" and held through "In the twenty thirties they become routine." Both CC BY 4.0
// (assets/broll/P3/implants/, docs/sources_P3.md). Metzger et al. 2023 (avatar) is not open access: not used.
const CUT_SPEECH = w73(11.7) - L.L73, CUT_WALK = w73(14.9) - L.L73;          // seconds into L73 (old in-line times, warped)
const SECS = (brainSecs as {sections: {y: number; hip: [number, number] | null}[]}).sections;
const NSEC = SECS.length, EXPLODE = 3.3;
const useBrainImages = () => {
  const [h] = React.useState(() => delayRender('brain plates'));
  const [ready, setReady] = React.useState(false);
  const imgs = React.useMemo(() => {
    const out: Record<string, HTMLImageElement> = {}; let left = NSEC * 3;
    for (let k = 0; k < NSEC; k++) for (const t of ['c', 'g', 'h']) {
      const im = new Image(); im.onload = im.onerror = () => { if (--left === 0) { setReady(true); continueRender(h); } };
      im.src = staticFile(`p3a/brain/sec_${String(k).padStart(2, '0')}_${t}.png`); out[`${k}${t}`] = im;
    }
    return out;
  }, []); // eslint-disable-line
  return {imgs, ready};
};
export const Brain: React.FC = () => {
  const t = useT('brain'), s = t - L.L73, mapOn = s < CUT_SPEECH;
  const {imgs, ready} = useBrainImages();
  const routine = ramp(t, w73(18.6), w73(19.6));
  const ref = useRef<HTMLCanvasElement>(null);
  // camera (orthographic): yaw turns the plates, a slight look down; depth d = posterior (mm, exploded)
  const psi = 0.98 - 0.14 * Math.min(1, s / 11.7), phi = 0.22, S = 2.95, cx = 790, cy = 600;
  const dOf = (k: number) => (SECS[0].y - SECS[k].y) * EXPLODE - (SECS[0].y - SECS[NSEC - 1].y) * EXPLODE / 2;
  const P = (x: number, d: number, z: number): [number, number] => [cx + S * (Math.cos(psi) * x + Math.sin(psi) * d), cy - S * Math.cos(phi) * z + S * Math.sin(phi) * (Math.cos(psi) * d - Math.sin(psi) * x)];
  const scanK = interpolate(s, [0.25, 5.0], [-0.6, NSEC - 0.4], clamp);   // the plane's position in plate units
  const cutAt = (k: number) => 0.25 + (k + 0.6) / NSEC * 4.75;              // when the plane reaches plate k
  const dem = ramp(t, w73(6.45), w73(6.9)) * (1 - ramp(t, w73(9.4), w73(10.0)));
  const dep = ramp(t, w73(7.1), w73(7.5)) * (1 - ramp(t, w73(9.4), w73(10.0)));
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
    if (!mapOn) return;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const plate = (k: number, im: HTMLImageElement, o: number) => {
      if (o <= 0 || !im.complete || !im.naturalWidth) return;
      const d = dOf(k), c = Math.cos(psi), sn = Math.sin(psi), sp = Math.sin(phi), cp = Math.cos(phi);
      ctx.setTransform(S * c * 0.25, -S * sp * sn * 0.25, 0, S * cp * 0.25, cx + S * (c * -76 + sn * d), cy - S * cp * 88 + S * sp * (c * d + sn * 76));
      ctx.globalAlpha = o; ctx.drawImage(im, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    };
    const planeQuad = (d: number) => [P(-82, d, 94), P(82, d, 94), P(82, d, -80), P(-82, d, -80)];
    for (let k = 0; k < NSEC; k++) {
      const u = s - cutAt(k), cut = u >= 0;
      const focus = Math.max(dem * (SECS[k].hip ? 1 : 0), dep * (k <= 2 ? 1 : 0), 1 - Math.max(dem, dep));
      if (!cut) { plate(k, imgs[`${k}g`], 0.1); continue; }              // still uncut: a faint ghost of the volume
      const col = Math.min(1, Math.max(0, (u - 0.25) / 0.5));
      plate(k, imgs[`${k}g`], (1 - col * 0.999) * (0.14 + 0.86 * focus));
      plate(k, imgs[`${k}c`], col * (0.14 + 0.86 * focus));
      if (dem > 0 && SECS[k].hip) { ctx.globalCompositeOperation = 'lighter'; plate(k, imgs[`${k}h`], dem * (0.45 + 0.2 * Math.sin(s * 5))); ctx.globalCompositeOperation = 'source-over'; }
      if (dep > 0 && k <= 2) { ctx.globalCompositeOperation = 'lighter'; plate(k, imgs[`${k}c`], dep * (0.22 + 0.1 * Math.sin(s * 5))); ctx.globalCompositeOperation = 'source-over'; }
    }
    // the scan plane: a translucent sheet with a bright edge, moving front to back
    if (scanK > -0.6 && scanK < NSEC - 0.45) {
      const k0 = Math.floor(scanK), fr = scanK - k0, d = k0 < 0 ? dOf(0) - (dOf(1) - dOf(0)) * (1 - fr) : k0 >= NSEC - 1 ? dOf(NSEC - 1) : dOf(k0) + (dOf(k0 + 1) - dOf(k0)) * fr;
      const q = planeQuad(d);
      ctx.fillStyle = 'rgba(140,220,255,0.10)'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9FE8FF'; ctx.lineWidth = 2.5; ctx.shadowColor = '#9FE8FF'; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    }
  }, [s, mapOn, psi, ready]); // eslint-disable-line
  // counters (machine readouts) and two direct labels
  const cellsN = interpolate(s, [2.3, 5.4], [0, 3_000_000], clamp), typesN = interpolate(s, [2.3, 5.4], [0, 3313], clamp);
  const nCut = Math.max(0, Math.min(NSEC, Math.floor(scanK + 0.6)));
  const hipK = 7, hp = SECS[hipK].hip!, hipXY = P(hp[0], dOf(hipK), hp[1]), pfc = P(-30, dOf(1), 60);
  const lab = (x: number, y: number, dx: number, dy: number, txt: string, o: number) => o <= 0 ? null :
    <g opacity={o}><line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke="#9FE8FF" strokeWidth={1.5} /><circle cx={x} cy={y} r={4} fill="#9FE8FF" />
      <text x={x + dx + (dx < 0 ? -10 : 10)} y={y + dy + 8} textAnchor={dx < 0 ? 'end' : 'start'} fill="#9FE8FF" fontFamily={F_MACHINE} fontSize={22}>{txt}</text></g>;
  const f = (x: number) => Math.round(x * FPS), total = f(L.L75 - L.L73);
  const push = (a: number, b: number) => 1.02 + 0.05 * Math.min(1, Math.max(0, (s - a) / (b - a)));
  // rate: paced VO (12 Dec) lengthened the walk shot past its 6.92 s source; slow it just enough (floor 0.8), never a held frame
  const clip = (src: string, a: number, b: number, origin: string, srcLen: number) => { const rate = Math.min(1, Math.max(0.8, (srcLen - 0.05) / (b - a)));
    return <Sequence from={f(a)} durationInFrames={f(b) - f(a)}>
    <AbsoluteFill style={{overflow: 'hidden'}}><AbsoluteFill style={{transform: `scale(${push(a, b)})`, transformOrigin: origin}}>
      <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} /></AbsoluteFill></AbsoluteFill></Sequence>; };
  const speech = s >= CUT_SPEECH && s < CUT_WALK, walk = s >= CUT_WALK;
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    {clip('p3a/clips/implant_speech_willett2023.mp4', CUT_SPEECH, CUT_WALK, '30% 40%', 3.5)}
    {clip('p3a/clips/implant_walk_lorach2023_s24.mp4', CUT_WALK, total / FPS, '52% 45%', 7.9583)}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 22%)'}} />
    {mapOn && <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {lab(hipXY[0], hipXY[1], -150, 150, 'hippocampus · memory, dementia', dem)}
      {lab(pfc[0], pfc[1], 70, -120, 'prefrontal cortex · mood, depression', dep)}
    </svg>}
    <Txt x={110} y={64} size={44} o={ramp(t, w73(0.7), w73(1.5)) * (mapOn ? 1 : 0)}>A map of the human brain, cell by cell</Txt>
    <Txt x={112} y={126} size={22} o={ramp(t, w73(2.4), w73(3.4)) * (mapOn ? 1 : 0)} mono c={MIST} w={1600}>a first draft today (2023): over 3,000 cell subtypes from about 3 million cells</Txt>
    {mapOn && <div style={{position: 'absolute', left: 1450, top: 220, fontFamily: F_MACHINE, fontSize: 22, color: '#9FE8FF', lineHeight: 1.7, fontVariantNumeric: 'tabular-nums', opacity: ramp(t, w73(0.3), w73(0.8))}}>
      <div>{`sections   ${String(nCut).padStart(2, ' ')} / ${NSEC}`}</div>
      <div style={{opacity: ramp(t, w73(2.2), w73(2.6))}}>{`cells      ${Math.round(cellsN).toLocaleString('en-US')}${cellsN >= 3_000_000 ? '+' : ''}`}</div>
      <div style={{opacity: ramp(t, w73(2.2), w73(2.6))}}>{`cell types ${Math.round(typesN).toLocaleString('en-US')}`}</div>
    </div>}
    <Txt x={110} y={64} size={44} o={mapOn ? 0 : 1}>Brain implants that already exist</Txt>
    <Txt x={112} y={126} size={24} o={speech ? 1 : 0} mono c={WHITE} w={1500}>restoring speech: the words appear as she tries to say them</Txt>
    <Txt x={112} y={126} size={24} o={walk ? 1 - routine : 0} mono c={WHITE} w={1500}>walking again: a brain–spine interface</Txt>
    <Txt x={112} y={126} size={24} o={walk ? routine : 0} mono c={WHITE} w={1500}>in the 2030s: routine · forecast</Txt>
    <Source o={mapOn ? 1 : 0}>Brain: MNI ICBM152 template (McConnell Brain Imaging Centre), coronal sections · counts: Siletti et al., Science 2023 · cell-type colours illustrative</Source>
    <Source o={speech ? 1 : 0} since={CUT_SPEECH} plate>Willett et al., A high-performance speech neuroprosthesis, Nature 2023 · Supplementary Video 1 · CC BY 4.0</Source>
    <Source o={walk ? 1 : 0} since={CUT_WALK} plate>Lorach et al., Walking naturally after spinal cord injury using a brain–spine interface, Nature 2023 · Supplementary Video 2 · CC BY 4.0</Source>
  </AbsoluteFill>;
};
