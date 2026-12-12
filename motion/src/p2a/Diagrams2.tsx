// P2A code shots, part 2 (L45): mirror molecules, security holes, persuasion at scale.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS, buildMind, drawMind} from '../abstract/Neural';
import {Caption, EMB, MIST, W43, WHITE, hash, rng, smooth, snap, u01} from './kit';   // 12 Dec pacing: Mirror/Holes Part times (pre-11 Dec take) through W43

// ---------------------------------------------------------------------------------------------------------------------
// P2-018 (154.48 -> 164.08) "A synthetic cell built to make medicine is a step towards mirror life, organisms built from
// mirror-image molecules…": alanine, the amino acid, turning. Life on Earth builds its proteins from the L form; on "mirror
// life" a mirror plane draws, and on "mirror-image molecules" its D twin appears, turning in mirror step.
// Geometry: tetrahedral C-alpha; N, COOH, CH3, H on the four tetrahedral directions; chirality checked (N.(COOH x CH3) > 0
// with H away = S = L-alanine). Colours are neutral element tones (no people, no machines).
type Atom = {p: number[]; e: 'C' | 'N' | 'O' | 'H'};
const nrm = (v: number[]) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const add = (a: number[], b: number[], k = 1) => a.map((x, i) => x + b[i] * k);
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const alanine = () => {
  const d1 = nrm([1, 1, 1]), d2 = nrm([1, -1, -1]), d3 = nrm([-1, 1, -1]), d4 = nrm([-1, -1, 1]);
  const Ca = [0, 0, 0], N = add(Ca, d1, 1.47), Cc = add(Ca, d2, 1.53), Cm = add(Ca, d3, 1.53), Ha = add(Ca, d4, 1.09);
  const pc = nrm(cross(d2, [0, 0, 1])), O1 = add(Cc, nrm(add(d2, pc, 1.4)), 1.25), O2 = add(Cc, nrm(add(d2, pc, -1.4)), 1.3);
  const Ho = add(O2, nrm(add(d2, pc, -0.2)), 0.97);
  const ring = (c: number[], d: number[], n: number, r: number): number[][] => { const u = nrm(cross(d, [0.3, 1, 0.2])), v = cross(d, u); return [...Array(n).keys()].map((i) => add(add(c, d, 0.36), add(u.map((x) => x * Math.cos(i * 2.094)), v.map((x) => x * Math.sin(i * 2.094))), r)); };
  const atoms: Atom[] = [{p: Ca, e: 'C'}, {p: N, e: 'N'}, {p: Cc, e: 'C'}, {p: Cm, e: 'C'}, {p: Ha, e: 'H'}, {p: O1, e: 'O'}, {p: O2, e: 'O'}, {p: Ho, e: 'H'},
    ...ring(Cm, d3, 3, 0.98).map((p) => ({p, e: 'H' as const})), ...ring(N, d1, 2, 0.95).map((p) => ({p, e: 'H' as const}))];
  const bonds = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 5], [2, 6], [6, 7], [3, 8], [3, 9], [3, 10], [1, 11], [1, 12]];
  return {atoms, bonds};
};
const EL = {C: ['#AFB7C2', 30], N: ['#3FA7C9', 32], O: ['#C4402F', 32], H: ['#F2F2EE', 18]} as const;
const Molecule: React.FC<{cx: number; cy: number; th: number; mirror: boolean; scale: number; o: number}> = ({cx, cy, th, mirror, scale, o}) => {
  const {atoms, bonds} = useMemo(alanine, []);
  const tilt = 0.35;
  const proj = atoms.map(({p}) => {
    let [x, y, z] = [mirror ? -p[0] : p[0], p[1], p[2]];
    const a = mirror ? -th : th; [x, z] = [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    [y, z] = [y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];
    const f = 9 / (9 - z); return [cx + x * scale * f, cy - y * scale * f, z, f];
  });
  const order = atoms.map((_, i) => i).sort((a, b) => proj[a][2] - proj[b][2]);
  return <g opacity={o}>
    {bonds.map(([a, b], i) => <line key={i} x1={proj[a][0]} y1={proj[a][1]} x2={proj[b][0]} y2={proj[b][1]} stroke="#7A8498" strokeWidth={7} />)}
    {order.map((i) => { const [c, r] = EL[atoms[i].e]; return <circle key={i} cx={proj[i][0]} cy={proj[i][1]} r={(r as number) * proj[i][3] * scale / 110} fill={c as string} stroke="#000" strokeWidth={2} />; })}
  </g>;
};
// v06 (N24): the abundance contrast. On "a synthetic cell built to make medicine" the left half fills with small copies of the
// L form, drifting (every protein of every known organism is built from L amino acids); the right half stays empty: on
// "mirror-image molecules" the D twin arrives alone, labelled "mirror organisms: none known on Earth". Bottom labels unchanged
// in size and position; top labels say the contrast in words.
const Mini: React.FC<{x: number; y: number; th: number; s: number; o: number}> = ({x, y, th, s, o}) => {
  const {atoms, bonds} = useMemo(alanine, []);
  const pr = atoms.map(({p}) => { const xx = p[0] * Math.cos(th) + p[2] * Math.sin(th); return [x + xx * s, y - (p[1] * 0.94 - (-p[0] * Math.sin(th) + p[2] * Math.cos(th)) * 0.34) * s]; });
  return <g opacity={o}>{bonds.map(([a, b], i) => <line key={i} x1={pr[a][0]} y1={pr[a][1]} x2={pr[b][0]} y2={pr[b][1]} stroke="#7A8498" strokeWidth={1.4} />)}
    {atoms.map((at, i) => at.e !== 'H' && <circle key={i} cx={pr[i][0]} cy={pr[i][1]} r={at.e === 'C' ? s * 0.26 : s * 0.28} fill={EL[at.e][0] as string} />)}</g>;
};
export const Mirror: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  const th = 0.35 + (t - at) * 0.42, plane = smooth(u01(t, W43(157.76), W43(158.53))), twin = snap(u01(t, W43(159.96), W43(160.28)));
  const sep = 360 * smooth(u01(t, W43(157.53), W43(158.73))), cx = W / 2;
  const field = useMemo(() => { const r = rng(2401), a: number[][] = []; while (a.length < 150) { const x = 70 + r() * 760, y = 210 + r() * 540; if (x < W / 2 - 60 && Math.hypot(x - 600, y - 468) > 220) a.push([x, y, r(), r()]); } return a; }, []);
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H}>
      {field.map(([x, y, r1, r2], i) => { const o = smooth(u01(t, W43(155.0) + r1 * 1.3, W43(155.5) + r1 * 1.3)); if (o <= 0) return null;
        return <Mini key={i} x={x + Math.sin(t * 0.3 + r2 * 6) * 6} y={y + Math.cos(t * 0.25 + r1 * 6) * 5} th={r2 * 6.28 + t * (0.2 + r1 * 0.3)} s={9 + r1 * 5} o={0.55 * o} />; })}
      <line x1={cx} x2={cx} y1={540 - 320 * plane} y2={540 + 250 * plane} stroke={WHITE} strokeOpacity={0.6} strokeWidth={1.2} />
      <Molecule cx={cx - sep} cy={468} th={th} mirror={false} scale={110} o={1} />
      {twin > 0 && <Molecule cx={cx + sep} cy={468} th={th} mirror scale={110} o={twin} />}
    </svg>
    <div style={{position: 'absolute', left: 70, top: 118, padding: '2px 8px', background: 'rgba(0,0,0,0.8)', fontFamily: F_MACHINE, fontSize: 26, color: WHITE, opacity: smooth(u01(t, W43(155.3), W43(155.8)))}}>Earth's life: the L form, everywhere</div>
    <div style={{position: 'absolute', left: 70, top: 158, padding: '2px 8px', background: 'rgba(0,0,0,0.8)', fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: smooth(u01(t, W43(155.3), W43(155.8)))}}>every protein in every known organism</div>
    <div style={{position: 'absolute', left: cx + 60, top: 118, fontFamily: F_MACHINE, fontSize: 26, color: WHITE, opacity: smooth(u01(t, W43(160.3), W43(160.8)))}}>mirror organisms: none known on Earth</div>
    <div style={{position: 'absolute', left: cx + 60, top: 158, fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: smooth(u01(t, W43(161.44), W43(161.94)))}}>no immune system has ever met one</div>
    <div style={{position: 'absolute', left: cx - sep - 400, width: 800, top: 826, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 26, color: WHITE, opacity: u01(t, W43(154.83), W43(155.33))}}>L-alanine · the hand life builds proteins from</div>
    <div style={{position: 'absolute', left: cx + sep - 400, width: 800, top: 826, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 26, color: WHITE, opacity: twin}}>D-alanine · its mirror image</div>
    <div style={{position: 'absolute', left: cx + 14, top: 204, fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: plane}}>mirror</div>
    <Caption tr top={40} t="Adamala et al., 'Confronting risks of mirror life', Science, December 2024 · alanine, one of the amino acids proteins are built from" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-019a (164.08 -> 171.48) "Software built to find security holes for patching finds them just as fast for attackers.
// The rest of the list is long." A code listing scanned line by line (an ink bar); it stops on an unchecked copy; on
// "patching" the fix lands, and on "just as fast for attackers" the same find branches to an exploit at the same moment.
const CODE = [
  'static int parse_record(struct reader *in, struct record *out)',
  '{',
  '    uint16_t len = read_u16(in);',
  '    char name[64];',
  '',
  '    if (!in->ok)',
  '        return -1;',
  '    memcpy(name, in->cursor, len);',
  '    name[len] = 0;',
  '    out->id = read_u32(in);',
  '    return lookup(out, name);',
  '}',
];
const BUG = 7;
export const Holes: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  const lh = 50, x0 = 240, y0 = 250;
  const scanLine = Math.min(BUG, (t - W43(164.28)) / 0.17), found = t >= W43(165.56);
  const patch = snap(u01(t, W43(166.24), W43(166.53))), exploit = snap(u01(t, W43(167.04), W43(167.33)));
  const by = y0 + BUG * lh;
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.04 * u01(t, at, W43(171.48))})`, transformOrigin: '40% 50%'}}>
      {t >= W43(164.28) && !found && <div style={{position: 'absolute', left: x0 - 30, top: y0 + scanLine * lh - 6, width: 1060, height: lh, background: INKS[5], opacity: 0.18}} />}
      {CODE.map((l, i) => <div key={i} style={{position: 'absolute', left: x0, top: y0 + i * lh, fontFamily: F_MACHINE, fontSize: 30, whiteSpace: 'pre',
        color: i === BUG && found ? WHITE : '#AFB7C2'}}>{l}</div>)}
      {found && <div style={{position: 'absolute', left: x0 + 60, top: by - 6, width: 640, height: lh, border: `3px solid ${INKS[6]}`}} />}
      {found && <div style={{position: 'absolute', left: x0 + 720, top: by + 6, fontFamily: F_MACHINE, fontSize: 24, color: INKS[6]}}>unchecked length</div>}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {patch > 0 && <path d={`M${x0 + 980},${by + 20} H${x0 + 1010} V${by - 150}`} stroke={INKS[5]} strokeWidth={3} fill="none" opacity={patch} />}
        {exploit > 0 && <path d={`M${x0 + 980},${by + 20} H${x0 + 1010} V${by + 190}`} stroke={INKS[4]} strokeWidth={3} fill="none" opacity={exploit} />}
      </svg>
      <div style={{position: 'absolute', left: x0 + 1030, top: by - 200, fontFamily: F_MACHINE, fontSize: 23, color: INKS[5], opacity: patch, whiteSpace: 'pre'}}>{'patch\n+ if (len >= sizeof name) return -1;'}</div>
      <div style={{position: 'absolute', left: x0 + 1030, top: by + 160, fontFamily: F_MACHINE, fontSize: 23, color: INKS[4], opacity: exploit, whiteSpace: 'pre'}}>{'attack\nlen = 0xFFFF  → overwrite the stack'}</div>
    </AbsoluteFill>
    <Caption t="Illustrative code · a real case: Google's Big Sleep AI agent found SQLite flaw CVE-2025-6965 before attackers could use it (July 2025)" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// P2-020 (179.48 -> 188.23) "Persuasion and fake video can be tailored to each of us, and AI help with planning puts within
// reach of small groups what once only states could do." A crowd of people (ember squares) and one machine mind above.
// On "Persuasion" hairlines reach out from the mind, one to each person, each in its own ink ("tailored to each of us").
// On "AI help with planning" one bold relay runs to a handful of people standing together, and a hairline ring closes round
// them ("small groups").
export const Crowd: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const mind = useMemo(() => buildMind(5555, 1100, 2200, 20, true), []);
  const people = useMemo(() => { const r = rng(808), a: number[][] = []; while (a.length < 520) { const x = 90 + r() * (W - 180), y = 460 + Math.pow(r(), 0.8) * 470; if (Math.hypot(x - 1350, y - 820) > 90) a.push([x, y, r()]); }
    for (let i = 0; i < 6; i++) a.push([1350 + Math.cos(i) * 42, 820 + Math.sin(i * 1.7) * 30, 2]); return a; }, []);
  const MX = W / 2, MY = 300;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const ep = Math.floor(t / 0.8);
    // threads: one per person, its own ink, growing from 179.72 across ~2 s, re-tinting each epoch
    people.forEach(([x, y, r], i) => {
      const start = 179.72 + r * 1.9 * (r < 2 ? 1 : 0.5), k = snap(u01(t, start, start + 0.35));
      if (k <= 0) return;
      ctx.strokeStyle = INKS[1 + Math.floor(hash(i, ep + (i % 3)) * 6)]; ctx.globalAlpha = 0.32; ctx.lineWidth = 0.8;
      const sx = MX + (hash(i, 7) - 0.5) * 260, sy = MY + 60 + (hash(i, 8) - 0.5) * 120;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (x - sx) * k, sy + (y - sy) * k); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    drawMind(ctx, mind, t - at + 4, MX, MY, 280);
    // the planning relay to the small group
    if (t >= 183.16) {
      const pts = [[MX + 80, MY + 90], [MX + 260, MY + 260], [1180, 560], [1290, 700], [1350, 800]];
      const shown = Math.min(pts.length - 1, (t - 183.16) / 0.1);
      ctx.strokeStyle = INKS[6]; ctx.fillStyle = INKS[6]; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let h = 1; h <= Math.ceil(shown); h++) { const p = pts[h - 1], n = pts[h], u = Math.min(1, shown - h + 1); ctx.lineTo(p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u); }
      ctx.stroke(); for (let h = 0; h <= Math.floor(shown); h++) ctx.fillRect(pts[h][0] - 6, pts[h][1] - 6, 12, 12);
    }
    // people
    people.forEach(([x, y, r]) => { ctx.fillStyle = r >= 2 ? EMB.hot : EMB.ember; const w = r >= 2 ? 11 : 8; ctx.fillRect(x - w / 2, y - w / 2, w, w); });
    if (t >= 185.43) { const k = smooth(u01(t, 185.43, 186.03)); ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(1350, 820, 80, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  }, [f, mind]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#000'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 1450, top: 800, fontFamily: F_MACHINE, fontSize: 24, color: WHITE, opacity: smooth(u01(t, 185.83, 186.33))}}>a small group</div>
    <div style={{position: 'absolute', left: 90, top: 1010, fontFamily: F_MACHINE, fontSize: 22, color: EMB.hot, opacity: u01(t, 179.83, 180.33) * 0}}>people</div>
    <Caption t="Salvi et al., Nature Human Behaviour (2025): GPT-4 given personal data out-persuaded people in debates · planning uplift: frontier model system cards" />
  </AbsoluteFill>;
};
