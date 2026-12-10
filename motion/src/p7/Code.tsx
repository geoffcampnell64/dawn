// P7 code shots, part 1 (L135-L141): the drift takes the paths, the owners collapse, the leverage ruler, the one question,
// the treaty's checks, the lab and the people who leave it, common ground, the languages.
// MINDS style (abstract/Neural): organic minds in the seven inks, hairline links forming and breaking, bold relays, motion that
// holds then snaps. People are ember squares. Every graphic is alive all the time.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoEqualEarth, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {buildMind, drawMind, INKS} from '../abstract/Neural';
import {Caption, EMB, F_MACHINE, F_NARRATOR, H, Head, Lab, LINE, MIST, STEEL, TODAY, W, WHITE, cue, fade, hash, lerp, rng, smooth, snap, u01, useCanvas, useT} from './kit';

export const DRIFT = '#00D4FF';    // the drifted goal (p2a/kit): an ink that belongs to none of the seven
const driftIndex = (m: ReturnType<typeof buildMind>) => {
  const cnt = new Array(INKS.length).fill(0); let n = 0;
  for (let i = 0; i < m.col.length; i++) if (m.neuron[i]) { cnt[m.col[i]]++; n++; }
  const c = [...cnt.keys()].filter((k) => k > 0 && cnt[k] > n * 0.06).sort((a, b) => cnt[a] - cnt[b]);
  return c[0] ?? 1;
};
const drawWith = (ctx: CanvasRenderingContext2D, m: ReturnType<typeof buildMind>, d: number, drifted: boolean, s: number, x: number, y: number, R: number) => {
  const keep = INKS[d]; if (drifted) INKS[d] = DRIFT;
  drawMind(ctx, m, s, x, y, R);
  INKS[d] = keep;
};
// a bold relay between two points, hop by hop, endpoints re-picked each epoch (alive)
const relay = (ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number], q: number, ep: number, ink: string, shown: number, w = 3) => {
  const pts: [number, number][] = [];
  for (let h = 0; h <= 4; h++) { const u = h / 4; pts.push([lerp(a[0], b[0], u) + (h % 4 ? (hash(q * 19 + h, ep) - 0.5) * 50 : 0), lerp(a[1], b[1], u) + (h % 4 ? (hash(q * 23 + h, ep * 5) - 0.5) * 40 : 0)]); }
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = w; ctx.lineJoin = 'miter';
  const n = Math.min(4, shown * 4);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let h = 1; h <= Math.ceil(n); h++) { const p = pts[h - 1], m = pts[h], u = Math.min(1, n - (h - 1)); ctx.lineTo(p[0] + (m[0] - p[0]) * u, p[1] + (m[1] - p[1]) * u); }
  ctx.stroke();
  for (let h = 0; h <= Math.floor(n); h++) ctx.fillRect(pts[h][0] - 5, pts[h][1] - 5, 10, 10);
};

// ======================= P7-002 · "racing labs handed control to systems nobody could check. The slower failures build up over years."
// Three racing labs' minds, joined by bold relays. On "handed control" the drifted ink runs along every relay and takes each mind
// in turn; the people's checks (ember squares below, hairlines up to the nodes) fall short on "nobody could check" and stop.
// "The slower failures build up over years": the camera eases back and a year counter runs on, the drift held.
export const Drift: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({racing: cue('L135', 'racing'), handed: cue('L135', 'handed'), nobody: cue('L135', 'nobody'), slower: cue('L135', 'slower'), years: cue('L135', 'years')}), []);
  const minds = useMemo(() => [0, 1, 2].map((i) => buildMind(7100 + i * 613, 520, 900, 40, true)), []);
  const dI = useMemo(() => minds.map(driftIndex), [minds]);
  const GX = [520, 1000, 1440], GY = [470, 380, 500], GR = [230, 270, 220];
  const k = lerp(1.0, 0.8, smooth(u01(t, C.slower, C.slower + 2.6)));
  const sx = (x: number) => (x - 960) * k + 960, sy = (y: number) => (y - 520) * k + 520;
  const ep = Math.floor(t / 0.8), te = t - ep * 0.8;
  const takeAt = [C.handed + 0.1, C.handed + 0.45, C.handed + 0.8];
  const canvas = useCanvas((ctx) => {
    // hairline links between the minds: form and break each epoch
    ctx.lineWidth = 1;
    for (let i = 0; i < 2; i++) for (let q = 0; q < 6; q++) {
      if (hash(i * 31 + q, ep) > 0.5) continue;
      const kk = snap(te / 0.17);
      const ax = GX[i] + (hash(i * 7 + q, ep * 3) - 0.5) * GR[i], ay = GY[i] + (hash(i * 5 + q, ep * 5) - 0.5) * GR[i];
      const bx = GX[i + 1] + (hash(i * 3 + q, ep * 7) - 0.5) * GR[i + 1], by = GY[i + 1] + (hash(i * 11 + q, ep * 11) - 0.5) * GR[i + 1];
      ctx.strokeStyle = INKS[Math.floor(hash(i + q, ep) * INKS.length)]; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(sx(ax), sy(ay)); ctx.lineTo(sx(ax + (bx - ax) * kk), sy(ay + (by - ay) * kk)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // the bold relays (the race): two per pair; the drift runs along them from "handed control"
    for (let i = 0; i < 2; i++) for (let q = 0; q < 2; q++) {
      const a: [number, number] = [sx(GX[i] + (q - 0.5) * 60), sy(GY[i] + (q - 0.5) * 80)], b: [number, number] = [sx(GX[i + 1] - (q - 0.5) * 60), sy(GY[i + 1] + (q - 0.5) * 70)];
      const drifted = t >= takeAt[i] + 0.15 * q;
      relay(ctx, a, b, i * 3 + q, ep, drifted ? DRIFT : INKS[2 + i * 2 + q], u01(t, at + 0.3 + q * 0.3, at + 0.9 + q * 0.3));
    }
    for (let i = 0; i < 3; i++) drawWith(ctx, minds[i], dI[i], t >= takeAt[i], t + 6 + i * 3.3, sx(GX[i]), sy(GY[i]), GR[i] * 2.1 * k);
    // the people: ember squares below, each checking one node at a person's pace; from "nobody" their lines fall short
    const nP = 9, short = u01(t, C.nobody, C.nobody + 0.6), a0 = 1 - 0.55 * u01(t, C.slower, C.slower + 1.2);
    for (let p = 0; p < nP; p++) {
      const px = sx(330 + p * 160), py = sy(930);
      ctx.globalAlpha = a0; ctx.fillStyle = EMB.hot; ctx.fillRect(px - 7, py - 7, 14, 14);
      const g = p % 3, ce = Math.floor((t + p * 0.41) / 1.6), ct = (t + p * 0.41) - ce * 1.6;
      const nx = sx(GX[g] + (hash(p * 7, ce) - 0.5) * GR[g] * 0.8), ny = sy(GY[g] + (hash(p * 9, ce) - 0.5) * GR[g] * 0.6);
      const reach = snap(ct / 0.4) * (1 - 0.72 * short);                       // after "nobody could check" a check never arrives
      ctx.strokeStyle = EMB.ember; ctx.lineWidth = 1.2; ctx.globalAlpha = a0 * 0.85;
      ctx.beginPath(); ctx.moveTo(px, py - 7); ctx.lineTo(px + (nx - px) * reach, py - 7 + (ny - py + 7) * reach); ctx.stroke();
      if (reach > 0.98) { ctx.lineWidth = 2; ctx.strokeRect(nx - 7, ny - 7, 14, 14); }
    }
    ctx.globalAlpha = 1;
  }, [t]);
  const yr = Math.floor(lerp(2029, 2040, u01(t, C.slower + 0.2, C.years + 0.6)));
  return <AbsoluteFill style={{opacity: fade(t, at, at + 0.5)}}>
    {canvas}
    <Lab x={110} y={80} t="the runs that went badly" size={40} o={fade(t, at, at + 0.6) * (1 - fade(t, C.slower - 0.4, C.slower))} />
    <Lab x={110} y={136} t="control handed to systems nobody could check" size={26} mono c={DRIFT} o={fade(t, C.handed, C.handed + 0.4) * (1 - fade(t, C.slower - 0.4, C.slower))} />
    <Lab x={110} y={80} t="the slower failures" size={40} o={fade(t, C.slower, C.slower + 0.5)} />
    <Lab x={110} y={136} t={String(yr)} size={30} mono c={MIST} o={fade(t, C.slower + 0.2, C.slower + 0.6)} />
    <Lab x={330 - 7} y={975} t="people's checks" size={20} mono c={EMB.hot} o={fade(t, at + 0.8, at + 1.3) * (1 - 0.5 * u01(t, C.slower, C.slower + 1.2))} />
    <Caption t="Simulation: the failure runs (racing labs) · illustrative" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-006 · "A few megacorporations end up owning the zones, the robot fleets and the Moon, and everyone else loses
// the leverage to change that." Illustrative. The zones (real deepwater ports, as in Part Five), the robot fleets beside them and the
// Moon's two planned bases, each in its own owner's ink; on "A few" the inks collapse, one by one, to three owners. On "everyone
// else" the people (ember, the world's largest cities) dim.
const land = feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never;
const proj = geoEqualEarth().fitExtent([[60, 170], [1500, 960]], land);
const landPath = new Path2D(geoPath(proj)(land) ?? '');
const PORTS: [string, number, number][] = [['Tanger Med', 35.89, -5.5], ['Algeciras', 36.13, -5.44], ['Rotterdam', 51.95, 4.05], ['Jebel Ali', 25.01, 55.06],
  ['Singapore', 1.26, 103.84], ['Shanghai', 30.63, 122.07], ['Busan', 35.08, 129.08], ['Los Angeles', 33.73, -118.26], ['Houston', 29.73, -95.02],
  ['Santos', -23.98, -46.3], ['Durban', -29.87, 31.03], ['Mumbai', 18.95, 72.95], ['Port Hedland', -20.31, 118.58], ['Lagos', 6.43, 3.38], ['Valparaíso', -33.03, -71.63]];
const CITIES: [number, number][] = [[35.7, 139.7], [28.6, 77.2], [31.2, 121.5], [23.8, 90.4], [19.4, -99.1], [-23.5, -46.6], [30.0, 31.2], [19.1, 72.9], [39.9, 116.4],
  [22.6, 88.4], [24.9, 67.0], [6.5, 3.4], [40.7, -74.0], [34.7, 135.5], [-34.6, -58.4], [41.0, 29.0], [13.8, 100.5], [-4.3, 15.3], [14.6, 121.0], [51.5, -0.1],
  [-6.2, 106.8], [4.7, -74.1], [-12.0, -77.0], [55.8, 37.6], [37.6, 127.0], [33.6, 73.0], [9.0, 38.7], [-1.3, 36.8], [48.9, 2.4], [41.9, -87.6]];
export const Zones: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({few: cue('L135', 'few'), zones: cue('L135', 'zones'), robot: cue('L135', 'robot'), moon: cue('L135', 'Moon'), every: cue('L135', 'everyone'), lev: cue('L135', 'leverage')}), []);
  const owner0 = (i: number) => i % 7, three = [1, 2, 3];
  const ownerAt = (i: number, kind: number) => { const tc = C.few + 0.4 + kind * 0.9 + (i % 5) * 0.12; return t >= tc ? three[(i * 7 + kind) % 3] : owner0(i + kind * 3); };
  const ep = Math.floor(t / 0.6);
  const canvas = useCanvas((ctx) => {
    ctx.fillStyle = '#1A1412'; ctx.fill(landPath);
    ctx.strokeStyle = '#4A3A30'; ctx.lineWidth = 1; ctx.stroke(landPath);
    // people: the largest cities, ember; they dim on "everyone else loses the leverage"
    const dim = 1 - 0.75 * u01(t, C.every, C.lev + 0.4);
    CITIES.forEach(([la, lo], i) => { const p = proj([lo, la]); if (!p) return; const r = 4 + (i % 3) + Math.sin(t * 2 + i) * 0.8;
      ctx.globalAlpha = 0.85 * dim; ctx.fillStyle = EMB.hot; ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); });
    ctx.globalAlpha = 1;
    // zones (squares at the ports) and their robot fleets (a drifting swarm of small squares beside each)
    PORTS.forEach(([, la, lo], i) => {
      const p = proj([lo, la]); if (!p) return;
      const o = u01(t, at + 0.2 + i * 0.06, at + 0.4 + i * 0.06);
      ctx.globalAlpha = o; ctx.fillStyle = INKS[ownerAt(i, 0)]; ctx.fillRect(p[0] - 9, p[1] - 9, 18, 18);
      const fo = o * fade(t, C.robot - 0.6, C.robot);
      ctx.fillStyle = INKS[ownerAt(i, 1)]; ctx.globalAlpha = fo;
      for (let k = 0; k < 7; k++) { const a = hash(i * 13 + k, ep) * Math.PI * 2, d = 16 + hash(k * 5, i + ep) * 22; ctx.fillRect(p[0] + Math.cos(a) * d - 2.5, p[1] + Math.sin(a) * d - 2.5, 5, 5); }
    });
    ctx.globalAlpha = 1;
    // the Moon: a disc at the right with its two planned south-pole bases
    const mo = fade(t, C.moon - 1.2, C.moon - 0.4), mx = 1700, my = 330, mr = 120;
    ctx.globalAlpha = mo; ctx.fillStyle = '#2A2724'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6B6560'; ctx.stroke();
    [[-30, 80], [26, 92]].forEach(([dx, dy], k) => { ctx.fillStyle = INKS[ownerAt(20 + k, 2)]; ctx.fillRect(mx + dx - 8, my + dy - 8, 16, 16); });
    ctx.globalAlpha = 1;
  }, [t]);
  return <AbsoluteFill>{canvas}
    <Head t="Who owns the build-out" sub="each colour is one owner" o={fade(t, at, at + 0.5) * (1 - fade(t, C.few - 0.2, C.few + 0.2))} />
    <Head t="A few owners" sub="three colours left" o={fade(t, C.few + 0.6, C.few + 1.1)} />
    <Lab x={1700} y={470} t="the Moon" size={22} mono c={MIST} center o={fade(t, C.moon - 0.8, C.moon - 0.3)} />
    <Lab x={110} y={930} t="zones at deepwater ports · robot fleets · lunar bases" size={22} mono c={MIST} o={fade(t, at + 0.6, at + 1.2)} />
    <Lab x={1240} y={930} t="people: the largest cities" size={22} mono c={EMB.hot} o={fade(t, at + 0.9, at + 1.4)} />
    <Caption t="Illustrative: the failure runs' concentration of ownership; port and city locations real, owners unnamed" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-007a · "that leverage shrinks every year after 2029. The time to use it is before the laws are written."
// The Gap Ruler, read as leverage: people's leverage (ember band, illustrative) full while the economy needs their work, then
// shrinking year by year from 2029 as the machines take thinking work, then physical work; a bracket from today to 2030: the laws.
const RL = 170, RR = 1750, RY = 640, RX0 = 2026, RX1 = 2042;
const rx = (y: number) => RL + ((y - RX0) / (RX1 - RX0)) * (RR - RL);
const lev = (y: number) => (y < 2029 ? 1 : Math.max(0.06, 1 - 0.94 * Math.pow((y - 2029) / 12, 0.8)));
export const Leverage: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({shrinks: cue('L137', 'shrinks'), every: cue('L137', 'every'), after: cue('L137', 'after'), nine: cue('L137', 'twenty-nine', 1, true),
    time: cue('L137', 'time'), before: cue('L137', 'before'), laws: cue('L137', 'laws'), written: cue('L137', 'written', 1, true)}), []);
  const head = lerp(2026.9, 2041.5, smooth(u01(t, C.shrinks - 0.2, C.time)));
  const N = 120, pts: string[] = [];
  for (let i = 0; i <= N; i++) { const y = lerp(2026.9, Math.max(2026.95, head), i / N); pts.push(`${rx(y).toFixed(1)},${(RY - 220 * lev(y)).toFixed(1)}`); }
  const band = `M${rx(2026.9)},${RY} L${pts.join(' L')} L${rx(Math.max(2026.95, head))},${RY} Z`;
  const kb = snap(u01(t, C.before - 0.1, C.laws + 0.3));
  return <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g opacity={fade(t, at, at + 0.4)} stroke={WHITE} strokeWidth={1.5}>
        <line x1={RL} x2={RR} y1={RY} y2={RY} strokeOpacity={0.6} />
        {Array.from({length: RX1 - RX0 + 1}, (_, i) => RX0 + i).map((y) => <line key={y} x1={rx(y)} x2={rx(y)} y1={RY - (y % 5 ? 7 : 14)} y2={RY + (y % 5 ? 7 : 14)} strokeOpacity={0.7} />)}
      </g>
      <path d={band} fill={EMB.ember} opacity={0.9} />
      {/* the yearly steps: one tick per year as it shrinks */}
      {Array.from({length: 12}, (_, i) => 2030 + i).filter((y) => y <= head).map((y) => <line key={y} x1={rx(y)} x2={rx(y)} y1={RY} y2={RY - 220 * lev(y)} stroke="#000" strokeWidth={2} />)}
      <line x1={rx(TODAY)} x2={rx(TODAY)} y1={RY - 280} y2={RY + 20} stroke={WHITE} strokeOpacity={0.55} />
      <line x1={rx(2029)} x2={rx(2029)} y1={RY - 280} y2={RY + 20} stroke={WHITE} strokeOpacity={0.8 * fade(t, C.after, C.nine)} strokeDasharray="6 6" />
      {/* the laws: a bracket from today to 2030 */}
      <g opacity={kb} stroke={WHITE} strokeWidth={2} fill="none">
        <path d={`M${rx(TODAY)},${RY + 120} V${RY + 140} H${rx(TODAY) + (rx(2030) - rx(TODAY)) * kb} V${RY + 120}`} />
      </g>
    </svg>
    <Head t="People's leverage" sub="the economy still runs on their work · illustrative" o={fade(t, at, at + 0.5)} />
    {[2026, 2030, 2035, 2040].map((y) => <Lab key={y} x={rx(y)} y={RY + 30} t={String(y)} size={20} mono c={MIST} center o={fade(t, at, at + 0.4)} />)}
    <Lab x={rx(TODAY)} y={RY - 318} t="Dec 2026 · today" size={20} mono c={MIST} center o={fade(t, at + 0.2, at + 0.6)} />
    <Lab x={rx(2029) + 14} y={RY - 300} t="2029: shrinks every year after" size={22} mono c={WHITE} o={fade(t, C.after, C.nine + 0.2)} />
    <Lab x={rx(TODAY)} y={RY + 160} t="laws written before 2030" size={34} o={fade(t, C.laws - 0.1, C.written)} />
    <Caption t="Illustrative: leverage shrinks as machines pass people in thinking work (2029, simulation) and then physical work (2041) · 2030: the Pact's domestic laws" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};

// ======================= P7-008 · "Consider writing to whoever represents you with one question: what is your plan for sharing the gains
// from AI before 2030?" The question, word by word on its words, in Archivo; held two seconds. The page breathes (slow push).
const Q = ['What', 'is', 'your', 'plan', 'for', 'sharing', 'the', 'gains', 'from', 'AI', 'before', '2030?'];
export const Question: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const times = useMemo(() => ([['what', 1], ['is', 2], ['your', 1], ['plan', 1], ['for', 1], ['sharing', 1], ['the', 4], ['gains', 1], ['from', 1], ['AI', 1], ['before', 2], ['twenty', 3]] as [string, number][])
    .map(([w, n]) => cue('L137', w, n)), []);
  const lead = cue('L137', 'Consider');
  const k = lerp(1, 1.035, u01(t, at, end));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '40% 50%'}}>
      <div style={{position: 'absolute', left: 160, top: 300, fontFamily: F_MACHINE, fontSize: 26, color: MIST, opacity: fade(t, lead, lead + 0.5)}}>one question, to whoever represents you</div>
      <div style={{position: 'absolute', left: 150, top: 370, width: 1620, fontFamily: F_NARRATOR, fontWeight: 250, fontStretch: '118%', fontSize: 104, lineHeight: 1.12, color: WHITE, letterSpacing: '-0.01em'}}>
        {Q.map((w, i) => <span key={i} style={{opacity: fade(t, times[i] - 0.05, times[i] + 0.2), color: w === '2030?' ? EMB.hot : WHITE}}>{w}{i < Q.length - 1 ? ' ' : ''}</span>)}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ======================= P7-009a · "vote for candidates who back the treaties that let rivals check each other's chips" (callback to
// Part Two's Pact: chips that prove where they are). Two rival labs' minds; under each, its chips; on "check" each side's inspectors'
// hairlines cross to the other's chips and tick them, one by one, inside one hairline frame (the treaty).
export const Treaty: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({treaties: cue('L137', 'treaties'), rivals: cue('L137', 'rivals'), check: cue('L137', 'check'), chips: cue('L137', 'chips')}), []);
  const minds = useMemo(() => [buildMind(9301, 420, 700, 30, true), buildMind(9377, 420, 700, 30, true)], []);
  const ep = Math.floor(t / 0.8);
  const chip = (side: number, j: number): [number, number] => [(side ? 1150 : 330) + (j % 8) * 60, 700 + Math.floor(j / 8) * 60];
  const canvas = useCanvas((ctx) => {
    drawMind(ctx, minds[0], t + 4, 590, 400, 420);
    drawMind(ctx, minds[1], t + 9, 1330, 400, 420);
    for (let side = 0; side < 2; side++) for (let j = 0; j < 24; j++) {
      const [x, y] = chip(side, j); const ticked = t >= C.check + 0.12 * j + side * 0.06;
      ctx.globalAlpha = fade(t, at + 0.1 + j * 0.01, at + 0.5 + j * 0.01);
      ctx.fillStyle = '#20232A'; ctx.fillRect(x, y, 40, 40);
      ctx.strokeStyle = ticked ? INKS[side ? 5 : 1] : '#4A4E58'; ctx.lineWidth = ticked ? 2.5 : 1; ctx.strokeRect(x, y, 40, 40);
      // the rival's check: a hairline from the other side's inspector to this chip, re-picked each epoch (alive)
      if (t >= C.check - 0.3 && hash(j + side * 31, ep) < 0.35) {
        const ix = side ? 860 : 1060, iy = 640, kk = snap(((t - C.check + 0.3) % 0.8) / 0.25);
        ctx.strokeStyle = INKS[side ? 1 : 5]; ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + (x + 20 - ix) * kk, iy + (y + 20 - iy) * kk); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // the treaty: one hairline frame drawn round both
    const kf = snap(u01(t, C.treaties - 0.1, C.treaties + 0.5));
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8;
    const per = 2 * (1640 + 860), L = per * kf; ctx.setLineDash([L, per]); ctx.strokeRect(140, 120, 1640, 860); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }, [t]);
  return <AbsoluteFill>{canvas}
    <Lab x={160} y={136} t="treaties that let rivals check each other's chips" size={36} o={fade(t, C.treaties, C.treaties + 0.5)} />
    <Lab x={590} y={640} t="lab A" size={20} mono c={MIST} center o={fade(t, C.rivals - 0.2, C.rivals + 0.3)} />
    <Lab x={1330} y={640} t="lab B" size={20} mono c={MIST} center o={fade(t, C.rivals - 0.2, C.rivals + 0.3)} />
    <Caption t="The Pact (Part Two): chips that prove where they are, checked by rivals · illustrative" o={fade(t, at + 0.2, at + 0.7)} />
  </AbsoluteFill>;
};

// ======================= P7-010 · L139 "If you work at a frontier lab, use the whistleblower protections that exist, and if your lab is
// racing past what it can make safe, leave publicly and with colleagues." (The planned page beat could not be captured: the bill and
// letter sites are not reachable from here; the sources go in the captions.) A lab drawn as a hairline frame round its mind, its staff
// (ember) at work inside. "whistleblower protections": one person's report crosses the frame to an authority outside. "racing past
// what it can make safe": the mind outgrows its frame. "leave publicly and with colleagues": thirteen leave together, into the open.
export const Lab139: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({lab: cue('L139', 'lab'), whistle: cue('L139', 'whistleblower'), exist: cue('L139', 'exist'), racing: cue('L139', 'racing'), safe: cue('L139', 'safe'),
    leave: cue('L139', 'leave'), publicly: cue('L139', 'publicly'), coll: cue('L139', 'colleagues')}), []);
  const mind = useMemo(() => buildMind(8803, 700, 1200, 30, true), []);
  const FX = 260, FY = 210, FW = 900, FH = 640;
  const grow = lerp(1, 1.5, smooth(u01(t, C.racing, C.safe + 0.4)));
  const staff = useMemo(() => { const r = rng(139); return Array.from({length: 24}, () => [FX + 60 + r() * (FW - 120), FY + FH - 150 + r() * 110] as [number, number]); }, []);
  const leavers = 13;                                                         // the Right to Warn letter's 13 signatories
  const canvas = useCanvas((ctx) => {
    drawMind(ctx, mind, t + 3, FX + FW / 2, FY + FH / 2 - 60, 560 * grow);
    // the frame (the lab); it reads as strained once the mind outgrows it
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85; ctx.strokeRect(FX, FY, FW, FH);
    // the authority outside: a hairline box at right
    const ao = fade(t, C.whistle - 0.2, C.whistle + 0.3) * (1 - 0.6 * fade(t, C.racing, C.racing + 0.5));
    ctx.globalAlpha = ao; ctx.strokeRect(1480, 330, 280, 120);
    // the report: one person's line out through the frame to the authority
    const rk = snap(u01(t, C.whistle + 0.1, C.whistle + 0.7));
    const [sx0, sy0] = staff[3];
    if (rk > 0) { ctx.strokeStyle = EMB.hot; ctx.lineWidth = 2.5; ctx.globalAlpha = ao; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx0 + (1480 - sx0) * rk, sy0 + (390 - sy0) * rk); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // staff: ember squares; on "leave", thirteen walk out together through the frame's right wall into the open
    staff.forEach(([x, y], i) => {
      const leaving = i < leavers, d = leaving ? smooth(u01(t, C.leave + 0.05 * (i % 5), C.coll + 0.9)) : 0;
      const gx = 1330 + (i % 5) * 36, gy = 680 + Math.floor(i / 5) * 36;
      const px = lerp(x, gx, d) + Math.sin(t * 1.3 + i) * 3, py = lerp(y, gy, d) + Math.cos(t * 1.1 + i * 2) * 3;
      ctx.fillStyle = EMB.hot; ctx.globalAlpha = leaving || t < C.leave ? 1 : 0.55; ctx.fillRect(px - 7, py - 7, 14, 14);
    });
    ctx.globalAlpha = 1;
  }, [t]);
  return <AbsoluteFill>{canvas}
    <Lab x={FX} y={FY - 56} t="a frontier lab" size={30} o={fade(t, at, at + 0.5)} />
    <Lab x={1480} y={290} t="the authorities" size={22} mono c={MIST} o={fade(t, C.whistle, C.whistle + 0.4) * (1 - 0.6 * fade(t, C.racing, C.racing + 0.5))} />
    <Lab x={1480} y={470} t="whistleblower protections" size={30} o={fade(t, C.whistle + 0.2, C.exist) * (1 - fade(t, C.racing - 0.3, C.racing))} />
    <Lab x={FX} y={FY + FH + 24} t="racing past what it can make safe" size={30} c={WHITE} o={fade(t, C.racing, C.safe) * (1 - fade(t, C.leave - 0.2, C.leave + 0.2))} />
    <Lab x={1330} y={600} t="leave publicly, together" size={34} o={fade(t, C.publicly, C.coll)} />
    <Caption t="California SB 53 (2025) protects frontier-lab employees who report catastrophic risks · 'A Right to Warn about Advanced Artificial Intelligence', open letter by 13 current and former lab employees, June 2024" o={fade(t, at + 0.4, at + 1.0)} />
  </AbsoluteFill>;
};

// ======================= P7-011 · L141 common ground (one continuous shot). People (ember) alive and drifting; "a divided group": one group of
// six splits into two camps; "find common ground": the AI's statement (ink) appears between them and links form to every member;
// "statements the group liked better than ones a human mediator wrote": the human mediator's statement (steel) appears beside it and
// the members' links lean to the AI's. "hear millions of people one by one": the camera pulls out: the group is one of thousands,
// and each person's line runs to one live cluster.
export const Common: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({beyond: cue('L141', 'Beyond'), study: cue('L141', 'study'), divided: cue('L141', 'divided'), common: cue('L141', 'common'), writing: cue('L141', 'writing'),
    liked: cue('L141', 'liked'), human: cue('L141', 'human'), tools: cue('L141', 'Tools'), hear: cue('L141', 'hear'), millions: cue('L141', 'millions'), one: cue('L141', 'by')}), []);
  const crowd = useMemo(() => { const r = rng(1411); return Array.from({length: 2600}, () => [r() * 2 - 1, r() * 2 - 1, r()] as [number, number, number]); }, []);
  const k = lerp(1, 0.16, smooth(u01(t, C.tools - 0.2, C.one + 0.6)));               // the pull-out
  const sx = (x: number) => 960 + x * k, sy = (y: number) => 560 + y * k;
  const split = smooth(u01(t, C.divided - 0.2, C.divided + 0.6)), gather = smooth(u01(t, C.common, C.writing + 0.5));
  const members = [0, 1, 2, 3, 4, 5].map((i) => {
    const side = i < 3 ? -1 : 1, base: [number, number] = [(i % 3 - 1) * 90 + side * 40, ((i * 37) % 3 - 1) * 70];
    const camp: [number, number] = [side * 330 + (i % 3 - 1) * 60, ((i * 37) % 3 - 1) * 90];
    const near: [number, number] = [side * 190 + (i % 3 - 1) * 40, ((i * 37) % 3 - 1) * 110];
    return [lerp(lerp(base[0], camp[0], split), near[0], gather) + Math.sin(t * 0.9 + i) * 6, lerp(lerp(base[1], camp[1], split), near[1], gather) + Math.cos(t * 0.7 + i * 2) * 6] as [number, number];
  });
  const ep = Math.floor(t / 0.7);
  const ai = fade(t, C.common - 0.1, C.common + 0.3), hm = fade(t, C.human - 0.3, C.human + 0.2);
  const canvas = useCanvas((ctx) => {
    // the crowd: every other person on Earth, drifting; from "hear millions" each one links to the cluster, one by one
    const co = fade(t, C.tools - 0.6, C.tools + 0.4), hearing = u01(t, C.hear, C.one + 0.8);
    crowd.forEach(([x, y, z], i) => {
      const px = sx(x * 6200 + Math.sin(t * 0.3 + i) * 20), py = sy(y * 3600 + Math.cos(t * 0.25 + i * 1.7) * 20);
      if (px < -10 || px > W + 10 || py < -10 || py > H + 10) return;
      ctx.globalAlpha = co * (0.55 + 0.45 * z); ctx.fillStyle = EMB.hot; ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
      if (z < hearing) { ctx.strokeStyle = EMB.ember; ctx.lineWidth = 0.6; ctx.globalAlpha = co * 0.28; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx(0), sy(-20)); ctx.stroke(); }
    });
    // before the study: drifting people fill the frame (life made richer: an open field of people)
    const pre = 1 - fade(t, C.study - 0.4, C.study + 0.4);
    if (pre > 0) crowd.slice(0, 400).forEach(([x, y, z], i) => { ctx.globalAlpha = pre * (0.4 + 0.6 * z); ctx.fillStyle = EMB.hot;
      ctx.fillRect(960 + x * 900 + Math.sin(t * 0.4 + i) * 14 - 3, 540 + y * 480 + Math.cos(t * 0.33 + i) * 14 - 3, 6, 6); });
    ctx.globalAlpha = 1;
    // the group of six
    const go = fade(t, C.study - 0.4, C.study + 0.2);
    // the statements: AI (ink, centre) and the human mediator's (steel, below)
    const AX = sx(0), AY = sy(-20), HX = sx(0), HY = sy(250);
    members.forEach(([x, y], i) => {
      if (ai > 0) { const kk = snap(((t - C.common) % 0.7 + 0.7) % 0.7 / 0.2); ctx.strokeStyle = INKS[1]; ctx.lineWidth = 1.4; ctx.globalAlpha = go * ai * 0.9;
        ctx.beginPath(); ctx.moveTo(sx(x), sy(y)); ctx.lineTo(lerp(sx(x), AX, t > C.common + 0.3 ? 1 : kk), lerp(sy(y), AY, t > C.common + 0.3 ? 1 : kk)); ctx.stroke(); }
      if (hm > 0 && hash(i, ep) < 0.45) { ctx.strokeStyle = STEEL; ctx.lineWidth = 1; ctx.globalAlpha = go * hm * 0.5; ctx.beginPath(); ctx.moveTo(sx(x), sy(y)); ctx.lineTo(HX, HY); ctx.stroke(); }
      ctx.globalAlpha = go; ctx.fillStyle = EMB.hot; const r = 13 * Math.max(0.5, k); ctx.fillRect(sx(x) - r, sy(y) - r, r * 2, r * 2);
    });
    ctx.globalAlpha = go * ai; ctx.fillStyle = INKS[1]; const ar = 18 * Math.max(0.6, k); ctx.fillRect(AX - ar, AY - ar, ar * 2, ar * 2);
    ctx.globalAlpha = go * hm * (1 - fade(t, C.tools - 0.4, C.tools)); ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.strokeRect(HX - 14, HY - 14, 28, 28);
    ctx.globalAlpha = 1;
  }, [t]);
  const lo = 1 - fade(t, C.tools - 0.4, C.tools);
  return <AbsoluteFill>{canvas}
    <Lab x={110} y={80} t="a divided group" size={40} o={fade(t, C.divided, C.divided + 0.5) * lo} />
    <Lab x={sx(0) + 34} y={sy(-20) - 22} t="the AI's statement" size={26} mono c={INKS[1]} o={ai * lo} />
    <Lab x={sx(0) + 34} y={sy(250) - 16} t="a human mediator's" size={26} mono c={STEEL} o={hm * lo} />
    <Lab x={110} y={136} t="the group liked the AI's better" size={30} o={fade(t, C.liked, C.liked + 0.5) * lo} />
    <Lab x={110} y={80} t="millions of people, one by one" size={40} o={fade(t, C.millions, C.millions + 0.6)} />
    <Caption t={t < C.tools ? 'Tessler et al., "AI can help humans find common ground in democratic deliberation", Science (2024) · groups of UK participants' : 'Illustrative'} o={fade(t, C.study - 0.2, C.study + 0.4)} />
  </AbsoluteFill>;
};

// ======================= P7-013 · "More than four in ten of the world's seven thousand languages are endangered." 7,000 squares fill in
// rows; on "four in ten" the endangered ones light (drawn at exactly 4 in 10, labelled "more than": the published share is a little higher).
export const Languages: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({four: cue('L141', 'four'), seven: cue('L141', 'seven'), endangered: cue('L141', 'endangered', 1, true), record: cue('L141', 'record')}), []);
  const lit = useMemo(() => { const r = rng(7000); const a = Array.from({length: 7000}, (_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    const s = new Uint8Array(7000); a.slice(0, 2800).forEach((i) => (s[i] = 1)); return s; }, []);
  const COLS = 125, ROWS = 56, S = 10, G = 2.2, X0 = 960 - (COLS * (S + G)) / 2, Y0 = 236;
  const fill = u01(t, at + 0.1, C.seven + 0.4), litK = u01(t, C.four - 0.1, C.four + 0.9);
  const canvas = useCanvas((ctx) => {
    for (let i = 0; i < 7000; i++) {
      const c = i % COLS, rr = Math.floor(i / COLS); if (rr / ROWS > fill) break;
      const isLit = lit[i] && hash(i, 3) < litK;
      ctx.fillStyle = isLit ? EMB.hot : '#3A3430'; ctx.globalAlpha = isLit ? 0.85 + 0.15 * Math.sin(t * 2 + i) : 1;
      ctx.fillRect(X0 + c * (S + G), Y0 + rr * (S + G), S, S);
    }
    ctx.globalAlpha = 1;
  }, [t]);
  return <AbsoluteFill>{canvas}
    <Head t="About 7,000 living languages" sub="1 square = 1 language" o={fade(t, at, at + 0.5)} />
    <Lab x={X0} y={Y0 + ROWS * (S + G) + 18} t="more than 4 in 10 endangered" size={36} c={EMB.hot} o={fade(t, C.four + 0.2, C.endangered) * (1 - fade(t, C.record - 0.4, C.record))} />
    <Lab x={X0} y={Y0 + ROWS * (S + G) + 18} t="their own tutors; their stories recorded while the elders are alive" size={32} o={fade(t, C.record, C.record + 0.5)} />
    <Caption t="Ethnologue (SIL International), living languages by vitality status · lit squares drawn at 4 in 10" o={fade(t, at + 0.3, at + 0.8)} />
  </AbsoluteFill>;
};
