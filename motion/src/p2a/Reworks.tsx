// P2A v06 reworks (Geoff review 5 + the reuse audit):
//  N26 SwarmC2       drone swarms as a military C2 / wargame board (Palantir-like), not a map of dots
//  N27 TransparentSea the ocean going transparent: a dark water volume where pings reveal every submarine
//  N28 FeedsDeepfake  persuasion / fake video tailored per person: phone feeds of one face saying different things
//  N29 RaceHandover   the race: command chairs hand the choice to machines, one after another, like dominoes
//  PathogenDesign     P2-017 replacement (the Pixabay 76395 lab clip is reused by Part Three): one design engine, two uses
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {INKS} from '../abstract/Neural';
import {Caption, EMB, MIST, WHITE, DRIFT, hash, rng, smooth, snap, u01} from './kit';

const STEEL = '#AFB7C2', STEEL_D = '#7A8498';

// ---------------------------------------------------------------------------------------------------------------------
// P2-017 (146.93 -> 154.48) "An AI that can design a new drug can help design a new pathogen." One generative-design engine:
// a candidate structure tumbles and is refined, a fitness score climbs, "binds to the target". On "a new drug" (151.84) the
// target is a disease protein and the output is labelled a medicine (machine-cool, helpful). On "a new pathogen" (153.36) the
// SAME engine, the SAME climbing score, is pointed at a new output labelled a pathogen (ember-red): one method, two uses.
// No people (real people get real footage); abstract, so no gratuitous realism. Replaces the reused liquid-handler clip.
const chain = (seed: number, n: number) => { const r = rng(seed), p: number[][] = [[0, 0]]; let a = 0; for (let i = 1; i < n; i++) { a += (r() - 0.5) * 1.9; p.push([p[i - 1][0] + Math.cos(a) * 26, p[i - 1][1] + Math.sin(a) * 26]); } const cx = p.reduce((s, q) => s + q[0], 0) / n, cy = p.reduce((s, q) => s + q[1], 0) / n; return p.map(([x, y]) => [x - cx, y - cy]); };
export const PathogenDesign: React.FC<{at: number}> = ({at}) => {
  const t = at + useCurrentFrame() / FPS;
  // the engine keeps optimising: the structure morphs between candidates; score climbs then jumps on each "accept"
  const gen = Math.floor((t - 147.4) / 0.42), fade = u01((t - 147.4) % 0.42, 0, 0.3);
  const ca = useMemo(() => chain(1000 + gen, 16), [gen]), cb = useMemo(() => chain(1000 + gen + 1, 16), [gen]);
  const cur = ca.map(([x, y], i) => [x + (cb[i][0] - x) * smooth(fade), y + (cb[i][1] - y) * smooth(fade)]);
  const rot = (t - at) * 0.4, pr = cur.map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]);
  const score = 0.3 + 0.6 * smooth(u01(t, 148.0, 153.6)) + 0.03 * Math.sin(t * 9);
  const drug = u01(t, 151.84, 152.3), path = u01(t, 153.36, 153.9);
  const col = path > 0 ? EMB.ember : drug > 0 ? '#3FA7C9' : STEEL;
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #10131a 0%, #070809 70%)'}}>
    <svg width={W} height={H}>
      {/* the engine panel */}
      <g transform={`translate(${W / 2 - 330},${H / 2 - 40})`}>
        {pr.map(([x, y], i) => i > 0 && <line key={i} x1={pr[i - 1][0]} y1={pr[i - 1][1]} x2={x} y2={y} stroke={col} strokeWidth={9} strokeLinecap="round" opacity={0.9} />)}
        {pr.map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={7} fill={i % 3 === 0 ? col : STEEL} />)}
      </g>
      {/* the fitness score climbing */}
      <g transform={`translate(${W / 2 + 160},${H / 2 - 230})`}>
        <line x1={0} y1={0} x2={0} y2={430} stroke={STEEL_D} strokeWidth={2} /><line x1={0} y1={430} x2={520} y2={430} stroke={STEEL_D} strokeWidth={2} />
        <polyline fill="none" stroke={col} strokeWidth={3} points={[...Array(80).keys()].map((i) => { const tt = 148.0 + i / 80 * Math.max(0, t - 148.0); const sc = 0.3 + 0.6 * smooth(u01(tt, 148.0, 153.6)); return `${i / 80 * 520},${430 - sc * 400}`; }).join(' ')} />
        <circle cx={Math.min(1, u01(t, 148, 153.6)) * 520} cy={430 - score * 400} r={6} fill={col} />
        <text x={0} y={-16} fill={MIST} fontFamily={F_MACHINE} fontSize={22}>fitness: binds to the target</text>
      </g>
    </svg>
    <div style={{position: 'absolute', left: 120, top: 70, fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '120%', fontSize: 46, color: WHITE}}>one design engine</div>
    <div style={{position: 'absolute', left: W / 2 - 430, top: H / 2 + 230, width: 360, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 26, color: '#3FA7C9', opacity: drug}}>pointed at a disease → a new medicine</div>
    <div style={{position: 'absolute', left: W / 2 - 50, top: H / 2 + 230, width: 400, textAlign: 'center', fontFamily: F_MACHINE, fontSize: 26, color: EMB.ember, opacity: path}}>pointed the other way → a new pathogen</div>
    <Caption t="Illustrative · de novo molecular/protein design · a real precedent: Urbina et al., Nature Machine Intelligence (2022) — a drug-discovery model, inverted, proposed toxic molecules" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// N26 · P2-019b swarm (171.48 -> 175.30) "Drone swarms could fight faster than people can follow." A command-and-control
// board: a sector grid over a coastline, friendly (cool) and hostile (ember) unit icons placed like a wargame. On "swarms"
// a cloud of tiny hostile icons pours in from one edge and floods a sector, multiplying far faster than the defender icons
// can be re-tasked; a tempo clock ("decision cycle") spins up and the operator's move markers fall behind. No real footage.
const unit = (ctx: CanvasRenderingContext2D, x: number, y: number, c: string, kind: 'inf' | 'air' | 'swarm') => {
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(x - 16, y - 11, 32, 22);
  ctx.beginPath();
  if (kind === 'inf') { ctx.moveTo(x - 16, y - 11); ctx.lineTo(x + 16, y + 11); ctx.moveTo(x + 16, y - 11); ctx.lineTo(x - 16, y + 11); }
  else if (kind === 'air') { ctx.moveTo(x - 10, y + 9); ctx.quadraticCurveTo(x, y - 14, x + 10, y + 9); }
  ctx.stroke();
};
export const SwarmC2: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const defenders = useMemo(() => { const r = rng(31); return [...Array(7).keys()].map(() => [520 + r() * 420, 300 + r() * 420, r()]); }, []);
  const swarm = useMemo(() => { const r = rng(77); return [...Array(240).keys()].map(() => [r(), r(), r()]); }, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#0a0d10'; ctx.fillRect(0, 0, W, H);
    // sector grid
    ctx.strokeStyle = 'rgba(120,140,160,0.14)'; ctx.lineWidth = 1;
    for (let x = 180; x < W - 120; x += 120) { ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, H - 150); ctx.stroke(); }
    for (let y = 150; y < H - 120; y += 120) { ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(W - 120, y); ctx.stroke(); }
    // a front line
    ctx.strokeStyle = 'rgba(175,183,194,0.5)'; ctx.setLineDash([2, 10]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1040, 150); ctx.bezierCurveTo(960, 420, 1120, 640, 1020, H - 150); ctx.stroke(); ctx.setLineDash([]);
    // defenders (cool), being re-tasked slowly: their move markers lag
    defenders.forEach(([x, y, r], i) => { const mv = snap(u01(t, 172.6 + r, 174.6 + r)); const tx = x - 120 * mv; unit(ctx, tx, y, '#3FA7C9', i % 2 ? 'inf' : 'air');
      if (mv > 0 && mv < 1) { ctx.strokeStyle = 'rgba(63,167,201,0.4)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(x - 120, y); ctx.stroke(); ctx.setLineDash([]); } });
    // the swarm: hostile icons pour from the right edge across the front and multiply
    const grew = u01(t, 171.78, 174.4), n = Math.floor(grew * swarm.length);
    for (let i = 0; i < n; i++) { const [rx, ry, rr] = swarm[i]; const prog = u01(t, 171.78 + rr * 0.3, 174.4);
      const x = (W - 160) - prog * (640 + rx * 260), y = 240 + ry * 560 + Math.sin(t * 6 + i) * 4;
      ctx.fillStyle = INKS[4]; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  // the decision clock, spinning up
  const spin = (t - 171.78) * (1 + 6 * u01(t, 172.0, 174.6));
  return <AbsoluteFill style={{background: '#0a0d10'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 140, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: STEEL}}>SECTOR 7 · common operating picture</div>
    <svg width={160} height={160} style={{position: 'absolute', right: 150, top: 70}}>
      <circle cx={80} cy={80} r={56} fill="none" stroke={STEEL_D} strokeWidth={2} />
      <line x1={80} y1={80} x2={80 + 50 * Math.cos(spin)} y2={80 + 50 * Math.sin(spin)} stroke={INKS[4]} strokeWidth={3} />
      <text x={80} y={150} fill={MIST} fontFamily={F_MACHINE} fontSize={18} textAnchor="middle">decision cycle</text>
    </svg>
    <div style={{position: 'absolute', left: 140, bottom: 96, fontFamily: F_MACHINE, fontSize: 26, color: INKS[4], opacity: u01(t, 173.4, 173.9)}}>the swarm moves faster than the board can be re-tasked</div>
    <Caption t="Illustrative command-and-control view · NATO-style unit symbols · drone-swarm autonomy: a recognised concern (US DoD Directive 3000.09, 2023)" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// N27 · P2-019c sea (175.30 -> 179.48) "networks of sensors that find every submarine would weaken nuclear deterrence." A
// side-on cross-section of a dark ocean volume. Submarines hide in the black. Sensor nodes on the surface and seabed emit
// expanding ping rings; where a ring sweeps a hull, that submarine's silhouette lights and stays lit. By "every submarine"
// the whole volume is lit and every boat is revealed — the ocean has gone transparent.
export const TransparentSea: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const subs = useMemo(() => { const r = rng(9); return [[360, 560], [760, 760], [1180, 460], [1480, 700], [900, 880], [1640, 560]].map(([x, y]) => [x, y, 200 + r() * 1.3, r()]); }, []);
  const sensors = useMemo(() => { const s: number[][] = []; for (let i = 0; i < 9; i++) s.push([200 + i * 190, 330, 175.1 + i * 0.1]); for (let i = 0; i < 6; i++) s.push([280 + i * 280, 980, 175.6 + i * 0.12]); return s; }, []);
  const drawSub = (ctx: CanvasRenderingContext2D, x: number, y: number, lit: number) => {
    ctx.save(); ctx.globalAlpha = lit; ctx.fillStyle = lit > 0.5 ? STEEL : STEEL_D; ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x, y, 62, 15, 0, 0, 6.283); ctx.fill();
    ctx.fillRect(x - 10, y - 26, 26, 14);                       // sail
    if (lit > 0.5) { ctx.beginPath(); ctx.ellipse(x, y, 62, 15, 0, 0, 6.283); ctx.stroke(); }
    ctx.restore();
  };
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 300, 0, H); g.addColorStop(0, '#071826'); g.addColorStop(1, '#02070c'); ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = g; ctx.fillRect(0, 300, W, H - 300);
    ctx.fillStyle = 'rgba(63,167,201,0.10)'; ctx.fillRect(0, 290, W, 16);     // surface
    // ping rings + reveal
    const lit = (sx: number, sy: number) => { let best = 0; sensors.forEach(([px, py, on]) => { if (t < on) return; const age = t - on; const rad = age * 430; const d = Math.hypot(sx - px, sy - py); const near = 1 - Math.min(1, Math.abs(d - rad) / 60); if (rad > d - 40) best = Math.max(best, Math.min(1, age / 0.8)); void near; }); return best; };
    sensors.forEach(([px, py, on]) => { if (t < on) return; const age = t - on; for (let k = 0; k < 3; k++) { const rad = (age - k * 0.4) * 430; if (rad <= 0) continue; ctx.strokeStyle = `rgba(63,167,201,${0.35 * Math.max(0, 1 - rad / 900)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.283); ctx.stroke(); }
      ctx.fillStyle = DRIFT; ctx.fillRect(px - 4, py - 4, 8, 8); });
    subs.forEach(([x, y, on, r]) => drawSub(ctx, x, y, Math.max(lit(x, y), u01(t, 178.4, 179.0))));   // all revealed by the end
    void subs;
  }, [f]); // eslint-disable-line
  const revealed = subs.filter(([x, y]) => t > 176.0 + Math.hypot(x - 900, y - 600) / 430).length;
  return <AbsoluteFill style={{background: '#02040a'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 140, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>a sensor network makes the ocean transparent</div>
    <div style={{position: 'absolute', right: 150, top: 70, fontFamily: F_MACHINE, fontSize: 30, color: WHITE, opacity: u01(t, 176.4, 176.9)}}>{revealed} / {subs.length} found</div>
    <Caption t="Illustrative · 'the transparent ocean': undersea sensing and submarine detection (ANU NSC, 'Transparent Oceans?', 2020)" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// N28 · P2-020 (179.48 -> 188.23) "Persuasion and fake video can be tailored to each of us, and AI help with planning puts
// within reach of small groups what once only states could do." A wall of phone screens. Each shows the SAME synthetic face
// (a simple abstract portrait, not a real person) but a DIFFERENT tailored line beneath it — the message is fitted to each
// viewer. On "tailored to each of us" the captions resolve one by one, all different. On "small groups" a cluster of phones
// pulls together and their lines align to one plan. No network motif.
const FACE = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, flip: number) => {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#8FA0B4'; ctx.fillStyle = '#28313d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.52, 0, 0, 6.283); ctx.fill(); ctx.stroke();      // head
  ctx.fillStyle = '#AFB7C2'; ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.08, s * 0.06, s * 0.05 * (1 - flip), 0, 0, 6.283); ctx.ellipse(s * 0.16, -s * 0.08, s * 0.06, s * 0.05 * (1 - flip), 0, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#AFB7C2'; ctx.beginPath(); ctx.moveTo(-s * 0.12, s * 0.2 + flip * 6); ctx.quadraticCurveTo(0, s * 0.24 - flip * 10, s * 0.12, s * 0.2 + flip * 6); ctx.stroke();   // mouth changes per phone
  ctx.restore();
};
const LINES = ['vote to protect your family', 'they are lying to you', 'buy now — only you qualify', 'your town is in danger', 'everyone you trust agrees', 'the deadline is tonight', 'this is your private briefing', 'share this before it is gone'];
export const FeedsDeepfake: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const phones = useMemo(() => { const cols = 5, rows = 2, a: number[][] = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) a.push([250 + c * 300, 300 + r * 380, a.length]); return a; }, []);
  const PW = 180, PH = 320;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#060708'; ctx.fillRect(0, 0, W, H);
    const pull = smooth(u01(t, 184.4, 186.0));     // "small groups": a cluster draws together
    phones.forEach(([x, y, i]) => {
      const gx = x - (x - W / 2) * pull * 0.45, gy = y - (y - 560) * pull * 0.3;
      const on = snap(u01(t, 179.9 + i * 0.12, 180.3 + i * 0.12)); if (on <= 0) return;
      ctx.globalAlpha = on; ctx.fillStyle = '#12161c'; ctx.strokeStyle = '#2a333e'; ctx.lineWidth = 2;
      ctx.beginPath(); (ctx as any).roundRect(gx - PW / 2, gy - PH / 2, PW, PH, 18); ctx.fill(); ctx.stroke();
      // the same face, a different expression (deepfake), per phone
      FACE(ctx, gx, gy - 46, 150, 0.5 + 0.5 * Math.sin(t * 2 + i));
      // a tailored caption bar
      ctx.fillStyle = i % 4 === 0 ? INKS[2] : STEEL; ctx.globalAlpha = on * u01(t, 181.6 + i * 0.07, 182.1 + i * 0.07);
      const lab = pull > 0.5 ? 'the plan: do this tonight' : LINES[i % LINES.length];
      ctx.font = `15px ${F_MACHINE}`; ctx.textAlign = 'center'; ctx.fillText(lab.slice(0, 26), gx, gy + 120); ctx.textAlign = 'left';
    });
    ctx.globalAlpha = 1;
  }, [f]); // eslint-disable-line
  return <AbsoluteFill style={{background: '#060708'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 140, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>one face · a different message fitted to each viewer</div>
    <div style={{position: 'absolute', left: 140, bottom: 96, fontFamily: F_MACHINE, fontSize: 26, color: INKS[2], opacity: u01(t, 184.8, 185.4)}}>and a small group can aim it like a state could</div>
    <Caption tr top={40} t="Illustrative (synthetic face, not a real person) · tailored persuasion: Salvi et al., Nature Human Behaviour (2025) — GPT-4 with personal data out-persuaded people" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------------------------------------------------------------
// N29 · L46c (197.63 -> 203.963) "…and once a rival hands that choice to a superintelligence, no country can afford to keep
// it in human hands." A row of command chairs, one per country, each holding a glowing token (the choice to use force), a
// small ember figure beside it. One chair hands its token forward to a machine column behind it; that triggers the next, and
// the next — a domino cascade down the row, each country forced to follow, until the last human hand lets go. Not a network.
export const RaceHandover: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  const N = 7;
  const seats = useMemo(() => [...Array(N).keys()].map((i) => 240 + i * ((W - 480) / (N - 1))), []);
  // the cascade: seat 0 hands over on "a rival hands that choice" (198.1); each next ~0.55 s later ("no country can afford")
  const handAt = (i: number) => 198.1 + i * 0.62;
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.fillStyle = '#07080c'; ctx.fillRect(0, 0, W, H);
    const baseY = 640;
    seats.forEach((x, i) => {
      const h = snap(u01(t, handAt(i), handAt(i) + 0.45));          // 0 human-held → 1 machine-held
      // the machine column behind each chair
      ctx.fillStyle = h > 0 ? DRIFT : '#1a2129'; ctx.globalAlpha = h > 0 ? 0.9 : 0.5;
      ctx.fillRect(x - 26, baseY - 230, 52, 150);
      ctx.globalAlpha = 1;
      // the command chair
      ctx.strokeStyle = STEEL; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(x - 34, baseY); ctx.lineTo(x - 34, baseY - 70); ctx.quadraticCurveTo(x - 34, baseY - 96, x - 8, baseY - 96); ctx.lineTo(x + 8, baseY - 96); ctx.quadraticCurveTo(x + 34, baseY - 96, x + 34, baseY - 70); ctx.lineTo(x + 34, baseY); ctx.stroke();
      // the ember figure (reuses the film's people language: a simple ember form)
      ctx.fillStyle = EMB.ember; ctx.globalAlpha = 1 - 0.6 * h; ctx.beginPath(); ctx.arc(x, baseY - 120, 15, 0, 6.283); ctx.fill(); ctx.fillRect(x - 20, baseY - 108, 40, 48); ctx.globalAlpha = 1;
      // the token: the choice to use force — ember while human-held, DRIFT once handed to the machine
      const tx = x + h * 0 , ty = baseY - 150 - h * 70;
      ctx.fillStyle = h < 0.5 ? EMB.hot : DRIFT; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 20 * (1 - Math.abs(h - 0.5) * 1.6 + 0.4);
      ctx.beginPath(); ctx.arc(tx, ty, 13, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      // the forcing arrow to the next seat
      if (i < N - 1 && t > handAt(i) + 0.2) { const k = snap(u01(t, handAt(i) + 0.2, handAt(i + 1))); ctx.strokeStyle = DRIFT; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.moveTo(x + 40, baseY - 170); ctx.lineTo(x + 40 + (seats[i + 1] - x - 80) * k, baseY - 170); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    });
  }, [f]); // eslint-disable-line
  const done = seats.filter((_, i) => t > handAt(i) + 0.45).length;
  return <AbsoluteFill style={{background: '#07080c'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 140, top: 70, fontFamily: F_MACHINE, fontSize: 24, color: MIST}}>the choice to use force · one seat per country</div>
    <div style={{position: 'absolute', left: 140, bottom: 200, fontFamily: F_MACHINE, fontSize: 28, color: done > 0 ? DRIFT : EMB.hot, opacity: u01(t, 198.0, 198.5)}}>{done === N ? 'every country has handed it over' : `${done} of ${N} handed to a machine`}</div>
    <div style={{position: 'absolute', left: 140, bottom: 165, fontFamily: F_MACHINE, fontSize: 22, color: MIST, opacity: u01(t, 201.2, 201.8)}}>once a rival lets go, no country can afford to keep it in human hands</div>
  </AbsoluteFill>;
};
