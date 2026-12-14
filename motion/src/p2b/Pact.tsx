// The Pact: its own motif, a charter (Geoff, 11 Dec: not the network). A two-leaf document on black, editorial type (TYPE
// look), lit by one hard light from the upper left: the international half on the left leaf (a cool rule: it governs the
// machines), the domestic half on the right (an ember rule: it serves people). Clauses are written in as the film names
// them and ticked when L61 counts them; the signatures and the ember seals come only when "a treaty China signs" is said.
// It appears three times and is never the same twice:
//  'intro'    P2-024, L49: loose blank sheets drift; on "a set of agreements" they gather into one closed charter; on
//             "the Pact" its title is set on the cover; on "international half" the cover opens like a book: the left leaf
//             (international, "keeps the takeoff under control"), then the right (domestic, "shares what it produces").
//             Clauses are blank rules: not written yet.
//  'domestic' L57 opening: open; the international clauses are written (named since L51) and dim; the domestic leaf lights,
//             its clauses still blank, pulsing; on "feel" its ember rule glows.
//  'complete' P2-047, L61: every clause written; ticks on "verification", "testing", "treaty"; on "China signs" two
//             signatures are drawn and two seals stamp; on "fair way of sharing" the domestic clauses tick; held.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {C as COL, F_MACHINE, F_NARRATOR} from '../lib/theme';
import {Caption, EMB, MIST, WHITE, cue, hash, smooth, snap, u01, useT} from './kit';

type Stage = 'intro' | 'domestic' | 'complete';
const INK = '#0B0D12', PAPER = '#F2F2EE', RULE = 'rgba(11,13,18,0.22)';
const INTL = ['chips that prove where they are', 'data centres open to inspection', 'outside testing before a successor', 'access in exchange for verification', 'a fixed share of computing for climate'];
const DOM = ['a national AI dividend fund', 'payments that step up automatically', 'a job for anyone who wants one', 'laws passed before 2030'];
const LW = 760, LH = 700, SPINE = 960, TOP = 250;

// one leaf of the charter: header, its rule colour, the clauses (blank rules or written), ticks
const Leaf: React.FC<{title: string; sub: string; subO: number; rule: string; glow: number; items: string[]; written: number; ticks: number[]; pulse: number; children?: React.ReactNode; light: number}> = ({title, sub, subO, rule, glow, items, written, ticks, pulse, children, light}) => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${125 + 10 * light}deg, #FBFBF7 0%, ${PAPER} 45%, #D9D9D2 100%)`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 56, top: 48, fontFamily: F_MACHINE, fontSize: 24, letterSpacing: 5, color: INK}}>{title}</div>
    <div style={{position: 'absolute', left: 56, top: 92, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 34, color: INK, opacity: subO}}>{sub}</div>
    <div style={{position: 'absolute', left: 56, top: 152, width: LW - 112, height: 6 + 4 * glow, background: rule, boxShadow: glow > 0 ? `0 0 ${24 * glow}px ${rule}` : 'none'}} />
    {items.map((s, i) => { const y = 200 + i * 70, w = smooth(u01(written, i * 0.15, i * 0.15 + 0.3)), tk = ticks[i] ?? 0;
      return <React.Fragment key={s}>
        <div style={{position: 'absolute', left: 56, top: y, fontFamily: F_MACHINE, fontSize: 26, color: tk > 0.5 ? COL.heat_red : INK, opacity: 0.5 + 0.5 * tk}}>§{i + 1}</div>
        {/* the clause: a blank rule until written (no reflow: the text is laid out in full and revealed) */}
        <div style={{position: 'absolute', left: 120, top: y + 30, width: LW - 260, height: 2, background: RULE, opacity: (1 - w) * (0.6 + 0.4 * pulse)}} />
        <div style={{position: 'absolute', left: 120, top: y, fontFamily: F_MACHINE, fontSize: 26, color: INK, whiteSpace: 'nowrap', clipPath: `inset(0 ${100 * (1 - w)}% 0 0)`}}>{s}</div>
        {tk > 0 && <div style={{position: 'absolute', left: 14, top: y - 6, fontFamily: F_NARRATOR, fontWeight: 600, fontSize: 34, color: COL.heat_red, opacity: tk, transform: `scale(${1.4 - 0.4 * tk})`}}>✓</div>}
      </React.Fragment>; })}
    {children}
  </div>
);

// a hand-drawn signature (invented strokes, not anyone's), drawn on as `k` goes 0 -> 1
const Sig: React.FC<{x: number; y: number; k: number; seed: number}> = ({x, y, k, seed}) => {
  // loops and a run-out flourish: points on a slanted loopy curve, joined by smooth quadratic curves
  const pts = Array.from({length: 26}, (_, i) => { const u = i / 25, loop = Math.sin(i * 1.9 + seed);
    return [x + u * 190 + 7 * Math.cos(i * 1.9 + seed), y - 12 - 22 * loop * (0.5 + 0.6 * hash(i, seed)) * (1 - 0.5 * u)]; });
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q ${pts[i][0]} ${pts[i][1]} ${mx} ${my}`; }
  d += ` Q ${x + 200} ${y - 2} ${x + 40} ${y + 2}`;
  return <path d={d} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - k)} />;
};
const Seal: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k <= 0 ? null : <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${y}) scale(${1.5 - 0.5 * k}) rotate(${-12 + 8 * k})`}>
  <circle r={34} fill={EMB.ember} /><circle r={25} fill="none" stroke={EMB.deep} strokeWidth={2} /><circle r={10} fill="none" stroke={EMB.deep} strokeWidth={2} /></g>;

export const Pact: React.FC<{stage: Stage; at: number}> = ({stage, at}) => {
  const t = useT(at);
  const c = useMemo(() => {
    if (stage === 'intro') return {set: cue('L49', 'set'), pact: cue('L49', 'Pact'), intl: cue('L49', 'international'), keeps: cue('L49', 'keeps'), dom: cue('L49', 'domestic'), shares: cue('L49', 'shares')};
    if (stage === 'domestic') return {dom: cue('L57', 'domestic'), feel: cue('L57', 'feel')};
    return {ver: cue('L61', 'verification'), test: cue('L61', 'testing'), treaty: cue('L61', 'treaty'), china: cue('L61', 'China'), signs: cue('L61', 'signs'), fair: cue('L61', 'fair'), supp: cue('L61', 'supposition')};
  }, [stage]) as unknown as Record<string, number>;
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  const intro = stage === 'intro';
  // the book: gather -> closed -> open
  const gather = intro ? smooth(u01(t, c.set - 0.2, c.set + 1.0)) : 1;
  const open = intro ? smooth(u01(t, c.intl - 0.25, c.intl + 0.9)) : 1;
  const shift = -LW / 2 * (1 - open);                                      // closed: the cover is centred; open: the spine is
  const light = Math.sin(t * 0.25);                                        // the hard light drifts a touch over the paper
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  const iWritten = stage === 'intro' ? 0 : 1, dWritten = stage === 'complete' ? 1 : 0;
  const tickI = stage === 'complete' ? [c.ver, c.ver + 0.3, c.test, c.treaty, c.treaty + 0.3].map((x) => snap(u01(t, x, x + 0.2))) : [];
  const tickD = stage === 'complete' ? [0, 1, 2, 3].map((k) => snap(u01(t, c.fair + 0.2 * k, c.fair + 0.2 * k + 0.2))) : [];
  const dimI = stage === 'domestic' ? 1 - 0.5 * a(c.dom - 0.2, 0.6) : 1;
  const glowD = stage === 'domestic' ? a(c.feel - 0.3, 0.6) : stage === 'complete' ? 0.4 : 0;
  const sign = stage === 'complete' ? [smooth(u01(t, c.china - 0.1, c.signs + 0.3)), smooth(u01(t, c.signs - 0.2, c.signs + 0.6))] : [0, 0];
  const seal = stage === 'complete' ? [snap(u01(t, c.signs + 0.4, c.signs + 0.6)), snap(u01(t, c.signs + 0.6, c.signs + 0.8))] : [0, 0];
  // loose sheets before the gathering (intro only)
  const sheets = intro && gather < 1 ? Array.from({length: 6}, (_, k) => {
    const sx = 260 + k * 260 + 40 * Math.sin(t * 0.4 + k), sy = 300 + 140 * hash(k, 3) + 20 * Math.cos(t * 0.5 + k * 2), rot = (hash(k, 5) - 0.5) * 24;
    const tx = SPINE + shift - 30 + k * 2, ty = TOP + 30 + k * 3;
    return {x: sx + (tx - sx) * gather, y: sy + (ty - sy) * gather, r: rot * (1 - gather), w: 260 + (LW - 260) * gather * 0.9, h: 340 + (LH - 340) * gather * 0.9, o: 1 - smooth(u01(gather, 0.85, 1))};
  }) : [];
  const cover = intro ? smooth(u01(gather, 0.7, 1)) : 1;
  const intlLeaf = <Leaf title="INTERNATIONAL HALF" sub="keeps the takeoff under control" subO={intro ? a(c.keeps - 0.1) : 1} rule={COL.machine_cool} glow={0} items={INTL} written={iWritten} ticks={tickI} pulse={pulse} light={light}>
    {stage === 'complete' && <svg width={LW} height={LH} style={{position: 'absolute', inset: 0}}>
      {/* G9 (11 Dec (2)): the signature block sits 60 px higher so the names end above y 880 */}
      <line x1={70} y1={580} x2={330} y2={580} stroke={RULE} strokeWidth={2} /><line x1={420} y1={580} x2={680} y2={580} stroke={RULE} strokeWidth={2} />
      <Sig x={86} y={576} k={sign[0]} seed={3} /><Sig x={436} y={576} k={sign[1]} seed={7} />
      <Seal x={300} y={568} k={seal[0]} /><Seal x={650} y={568} k={seal[1]} />
      <text x={70} y={612} fontFamily="IBM Plex Mono" fontSize={22} fill={INK} opacity={0.75}>United States</text>
      <text x={420} y={612} fontFamily="IBM Plex Mono" fontSize={22} fill={INK} opacity={0.75 * a(c.china - 0.1)}>China</text>
    </svg>}
  </Leaf>;
  return <AbsoluteFill style={{background: '#000'}}>
    {sheets.map((s, k) => <div key={k} style={{position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h, opacity: s.o, transform: `rotate(${s.r}deg)`,
      background: `linear-gradient(130deg, #FBFBF7, ${PAPER} 50%, #D2D2CB)`, boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
      {Array.from({length: 7}, (_, q) => <div key={q} style={{position: 'absolute', left: 24, right: 40 + 30 * hash(q, k), top: 50 + q * 38, height: 2, background: RULE}} />)}
    </div>)}
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${shift}px)`}}>
      {/* the right leaf: domestic (inside the cover) */}
      <div style={{position: 'absolute', left: SPINE + 10, top: TOP, width: LW, height: LH, opacity: cover * (stage === 'domestic' ? 1 : 1)}}>
        <Leaf title="DOMESTIC HALF" sub="shares what the takeoff produces" subO={intro ? a(c.shares - 0.1) : 1} rule={EMB.hot} glow={glowD} items={DOM} written={dWritten} ticks={tickD} pulse={stage === 'domestic' ? pulse : 0.5} light={light} />
        {intro && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * (1 - a(c.dom - 0.1, 0.5))}} />}
      </div>
      {/* the turning leaf: the cover on its front, the international half on its back */}
      <div style={{position: 'absolute', left: SPINE + 10, top: TOP, width: LW, height: LH, opacity: cover, transformOrigin: 'left center', transformStyle: 'preserve-3d',
        transform: `perspective(4200px) rotateY(${-180 * open}deg)`}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: `linear-gradient(130deg, #FBFBF7, ${PAPER} 50%, #D2D2CB)`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: F_NARRATOR, fontWeight: 500, fontStretch: '125%', fontSize: 84, letterSpacing: 14, color: INK,
            clipPath: `inset(0 ${100 * (1 - (intro ? u01(t, c.pact - 0.1, c.pact + 0.4) : 1))}% 0 0)`}}>THE PACT</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 26, color: INK, opacity: 0.8 * (intro ? a(c.set) : 1)}}>a set of agreements</div>
          <div style={{position: 'absolute', left: 120, right: 120, top: 330, height: 3, background: INK, opacity: 0.8 * (intro ? a(c.pact) : 1)}} />
          <svg width={LW} height={LH} style={{position: 'absolute', inset: 0}}><circle cx={LW / 2} cy={540} r={46} fill="none" stroke={INK} strokeOpacity={0.35} strokeDasharray="5 7" strokeWidth={2} /></svg>
        </div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', opacity: dimI}}>{intlLeaf}</div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 110, top: 64, opacity: intro ? a(c.pact - 0.2) : 1}}>
      <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE}}>The Pact</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 22, color: MIST, marginTop: 6}}>{stage === 'complete' && t > c.supp - 0.6 ? 'all of it built in time: a supposition' : "this film's proposal"}</div>
    </div>
    <Caption t="The Pact: this film's proposal (illustrative)." o={intro ? a(c.pact) : 1} since={intro ? t - c.pact : undefined} />
  </AbsoluteFill>;
};
