// C7-C9 (L31 "The joints alone ..." to L33 "... far more than we can build."): one continuous chart.
// (a) cost bar: the joints fill to roughly half on "half" (estimates 40-60%).
// (b) "Once robots are building ...": the joints' share breaks into squares that spawn squares, faster as they multiply
//     (illustrative).
// (c) "In the simulation ...": the squares fall into year bars on a linear axis to 20 million (IFR 2025 solid, simulation
//     hatched from "today"); 2035 lands on "18 million"; 2036-40 punch out and the axis zooms out to 800 million on
//     "750 million". (d) "close to the point": re-axis to physical work, trillion hours a year: people (ember) flat, robots
//     (ink) rising; both simulated, so both dashed.
// (e) L33: the robot line crosses on "crossovers" (2041, past the simulation's 2040 horizon, shaded); the thinking panel
//     rises into view above on the shared axis (already crossed, late 2028); bracket "about 12 years"; each crossing pulses
//     on its word; the gap is shaded and held.
// (f) "This film lives in the gap": push into the gap: one year (2035), machine thinking vs robot physical work on one
//     linear axis: the first fills the frame, the second is a sliver.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import labour from '../data/labour.json';
import {H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {Caption, EMBER, INKS, clamp, cue, drawLive, hash, lin, makeLive, smooth, snap, useCanvas, useT} from '../sectionB/kit';

type Row = {year: number; human_thinking_Thr: number; human_physical_Thr: number; machine_thinking_Thr: number; robot_physical_Thr: number; robot_fleet_millions: number};
const ROWS = labour as Row[];
const R = (y: number) => ROWS.find((r) => r.year === y)!;
const IFR2025 = 5.08;
const PL = 210, PR = 1640;
const TODAY = 2026 + 11.5 / 12;
const val = (k: keyof Row, x: number, log = false) => {
  const a = Math.max(2027, Math.min(2044, Math.floor(x))), b = a + 1, u = Math.max(0, Math.min(1, x - a));
  const va = R(a)[k] as number, vb = R(b)[k] as number;
  if (log && va > 0 && vb > 0) return va * Math.pow(vb / va, u);
  return va + (vb - va) * u;
};
const crossT = (() => { for (let x = 2028; x < 2030; x += 0.001) if (val('machine_thinking_Thr', x, true) >= val('human_thinking_Thr', x)) return x; return 2028.83; })();
const crossP = (() => { for (let x = 2040; x < 2043; x += 0.001) if (val('robot_physical_Thr', x) >= val('human_physical_Thr', x)) return x; return 2041.2; })();
const ROBOT = INKS[5], PEOPLE = EMBER[3], MACHINE = INKS[1], IVORY = '#F5E6DE';

export const Fleet: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cJ = cue('L31', 'joints'), cHalf = cue('L31', 'half'), cOnce = cue('L31', 'Once'), cIn = cue('L31', 'In'), c18 = cue('L31', '18');
  const c2035 = cue('L31', '2035', 1, true), c750 = cue('L31', '750'), c2040 = cue('L31', '2040', 1, true), cClose = cue('L31', 'close');
  const cCross = cue('L33', 'crossovers'), cAbout = cue('L33', 'about'), cApart = cue('L33', 'apart', 1, true), cThink = cue('L33', 'Thinking'), c2041 = cue('L33', '2041');
  const cThis = cue('L33', 'This'), cDesign = cue('L33', 'design'), cBuild = cue('L33', 'build');
  const ph = T < cOnce ? 'a' : T < cIn ? 'b' : T < cClose + 0.4 ? 'c' : T < cThis ? 'e' : 'f';
  // ---------- (a) cost bar ----------
  const BAR = {x: 260, y: 500, w: 1400, h: 130};
  const share = 0.5 * smooth(lin(T, cJ + 0.1, cHalf + 0.25));
  const barA = 1 - smooth(lin(T, cOnce + 0.3, cOnce + 0.9));
  // ---------- (b) squares spawning squares ----------
  const CELL = 26, GC = Math.floor((PR - PL) / CELL), GR = Math.floor((880 - 250) / CELL);
  const cells = useMemo(() => {
    const out: [number, number, number][] = [];
    const cx = BAR.x + BAR.w * 0.25, cy = BAR.y + BAR.h / 2;
    for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) { const x = PL + c * CELL, y = 250 + r * CELL; const inside = x >= BAR.x && x + CELL <= BAR.x + BAR.w / 2 && y >= BAR.y && y + CELL <= BAR.y + BAR.h; out.push([x, y, inside ? -1 : Math.hypot(x - cx, (y - cy) * 1.6) + hash(r * 97 + c, 3) * 120]); }
    return out.sort((a, b) => a[2] - b[2]);
  }, []); // eslint-disable-line
  const nInside = cells.filter((c) => c[2] < 0).length;
  const gT = lin(T, cOnce + 0.4, cIn);
  const nSq = T < cOnce ? 0 : Math.min(cells.length, Math.round(nInside * Math.pow(2, 3.2 * Math.pow(gT, 1.7))));
  const fall = smooth(lin(T, cIn, cIn + 0.9));
  // ---------- (c) fleet bars ----------
  const X0 = 2024.4, X1c = 2040.6;
  const X1 = T < cCross - 0.6 ? X1c : X1c + 2 * smooth(lin(T, cCross - 0.6, cCross));
  const xp = (x: number) => PL + ((x - X0) / (X1 - X0)) * (PR - PL);
  const PB = 880, PT = 250;
  const yMax = 20 + (800 - 20) * smooth(lin(T, c750, c2040));
  const ypF = (v: number) => PB - (v / yMax) * (PB - PT);
  const barGrow = (y: number) => y === 2025 ? snap(lin(T, cIn + 0.2, cIn + 0.5)) : y <= 2035 ? snap(lin(T, cIn + 0.35 + (y - 2027) * ((c18 - cIn - 0.35) / 8.5), cIn + 0.35 + (y - 2027) * ((c18 - cIn - 0.35) / 8.5) + 0.3)) : snap(lin(T, c2035 + 0.25 + (y - 2036) * 0.18, c2035 + 0.45 + (y - 2036) * 0.18));
  const barsA = 1 - smooth(lin(T, cClose + 0.4, cClose + 0.9));   // 756 million held ~1 s before the re-axis
  // ---------- (d/e) physical (and thinking) panels ----------
  const lineA = smooth(lin(T, cClose + 0.65, cClose + 1.0));
  const head = interpolate(T, [cClose + 0.7, cClose + 2.6, cCross - 0.6, cCross], [2027, 2040, 2040, crossP + 0.15], clamp);
  const head2 = interpolate(T, [cCross, cCross + 0.8], [crossP + 0.15, 2042.4], clamp);
  const hEnd = T < cCross ? head : head2;
  const rise = smooth(lin(T, cCross + 0.35, cAbout + 0.6));                 // the thinking panel comes into view above
  const phys = {t: 300 + (640 - 300) * rise, b: 880 + (930 - 880) * rise}, YP = 10;
  const ypP = (v: number) => phys.b - (v / YP) * (phys.b - phys.t);
  const thk = {t: 210, b: 520}, ypT = (v: number) => thk.b - (Math.min(v, 10.6) / 10) * (thk.b - thk.t);
  const brk = smooth(lin(T, cAbout, cApart));
  const pulse = (t: number) => { const d = T - t; return d < 0 ? 0 : d < 0.25 ? d / 0.25 : Math.max(0, 1 - (d - 0.25) / 0.9); };
  // ---------- (f) the gap: one year ----------
  const fA = smooth(lin(T, cThis, cThis + 0.6)), panelsA = 1 - fA;          // the crossover panels give way fully (no ghost text behind the gap)
  const grow = smooth(lin(T, cThis + 0.3, cThis + 1.6));
  const GB = {x: 640, w: 240, b: 900, top: 250}, GS = {x: 1080, w: 240};
  const y35T = R(2035).machine_thinking_Thr, y35P = R(2035).robot_physical_Thr;
  const webBar = useMemo(() => makeLive([{x: GB.x, y: GB.top, w: GB.w, h: GB.b - GB.top}], 3, 61), []); // eslint-disable-line
  const webShare = useMemo(() => makeLive([{x: BAR.x, y: BAR.y, w: BAR.w / 2, h: BAR.h}], 2.4, 23), []); // eslint-disable-line
  const years = [2025, ...Array.from({length: 14}, (_, i) => 2027 + i)];
  const canvas = useCanvas((ctx) => {
    if (ph === 'a' || (ph === 'b' && barA > 0)) {
      // joints share: living ink inside the filled part
      ctx.globalAlpha = 1; drawLive(ctx, webShare, T, (x) => x <= BAR.x + BAR.w * share, barA, true);
    }
    if (nSq > 0 && fall < 1) {
      const ep = Math.floor(T / 0.5);
      for (let i = 0; i < nSq; i++) {
        const [x, y] = cells[i]; const born = i < nInside ? cOnce : cOnce + 0.4 + (cIn - cOnce - 0.4) * Math.pow(Math.log2(Math.max(1, i / nInside)) / 3.2, 1 / 1.7);
        const a = snap((T - born) / 0.17) * (1 - fall);
        const yy = y + (PB - y) * fall * fall, s = CELL - 5;
        ctx.globalAlpha = a; ctx.strokeStyle = INKS[1 + (i % 6)]; ctx.lineWidth = 1.2; ctx.strokeRect(x + 2, yy + 2, s, s);
        ctx.fillStyle = INKS[1 + ((i + ep) % 6)]; ctx.fillRect(x + 4 + hash(i, ep) * (s - 6), yy + 4 + hash(i * 3, ep) * (s - 6), 3, 3);
      }
      ctx.globalAlpha = 1;
    }
    if (ph === 'c' || (ph === 'e' && barsA > 0)) {
      // hatched simulation bars (ink moving inside: the hatch scrolls), solid IFR bar
      for (const y of years) {
        const v = y === 2025 ? IFR2025 : R(y).robot_fleet_millions, g = barGrow(y); if (g <= 0) continue;
        const bx = xp(y) - (xp(y + 0.31) - xp(y)), bw = 2 * (xp(y + 0.31) - xp(y)), top = Math.max(PT - 40, ypF(v * g)), hgt = PB - top;
        ctx.globalAlpha = barsA;
        if (y === 2025) { ctx.fillStyle = '#AFB7C2'; ctx.fillRect(bx, top, bw, hgt); continue; }
        ctx.save(); ctx.beginPath(); ctx.rect(bx, top, bw, hgt); ctx.clip();
        ctx.strokeStyle = ROBOT; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.55 * barsA; const off = (T * 14) % 12;
        ctx.beginPath(); for (let k = -hgt - 24; k < bw + 24; k += 12) { ctx.moveTo(bx + k + off, PB); ctx.lineTo(bx + k + off + hgt, top); } ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = barsA; ctx.strokeStyle = ROBOT; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(bx, top, bw, hgt); ctx.setLineDash([]);
        if (top <= PT - 39) { ctx.fillStyle = ROBOT; ctx.beginPath(); ctx.moveTo(bx - 4, top + 4); ctx.lineTo(bx + bw / 2, top - 16); ctx.lineTo(bx + bw + 4, top + 4); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    if (ph === 'f' || fA > 0) {
      ctx.globalAlpha = 1;
      const top = GB.b - (GB.b - GB.top) * grow;
      drawLive(ctx, webBar, T, (x, y) => y >= top, fA, true);
    }
  }, [T, ph]);
  // ---------- SVG pieces ----------
  const path = (f: (x: number) => number, a: number, b: number, yp: (v: number) => number, n = 120) => [...Array(n + 1).keys()].map((i) => { const x = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${xp(x).toFixed(1)},${yp(f(x)).toFixed(1)}`; }).join('');
  const robotP = (x: number) => val('robot_physical_Thr', x), peopleP = (x: number) => val('human_physical_Thr', x);
  const machT = (x: number) => val('machine_thinking_Thr', x, true), humT = (x: number) => val('human_thinking_Thr', x);
  const titles: Record<string, [string, string]> = {
    a: ['What a humanoid costs', 'share of the parts bill · estimate'], b: ['Robots building robots', 'the fleet grows with itself · illustrative'],
    c: ['Robots at work', 'millions · linear axis · simulation from today'], e: rise > 0.5 ? ['Two crossovers', 'trillion hours of work a year · simulation'] : ['Physical work', 'trillion hours a year · simulation'],
    f: ['In the gap: one year, 2035', 'trillion hours a year · one linear axis · simulation'],
  };
  const caps: Record<string, string> = {
    a: 'McKinsey estimate: actuators (the joints) make up roughly 40–60% of a humanoid’s bill of materials',
    b: 'illustrative',
    c: 'solid: IFR World Robotics 2026, industrial robots in operation, end 2025 · hatched: simulation (Geoff’s wargame, round 4, typical good run), all robots: counted differently',
    e: 'simulation, typical good run · both lines simulated (dashed) · shaded: past the simulation’s 2040 horizon (extended) · crossings: thinking late 2028, physical 2041',
    f: 'simulation, typical good run · 2035 · both bars on the same linear axis',
  };
  const [ti, sub] = titles[ph];
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {/* (a) */}
      {(ph === 'a' || barA > 0) && T >= t0 && <g opacity={ph === 'a' ? 1 : barA}>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="none" stroke={K.white} strokeWidth={1.5} />
        <line x1={BAR.x + BAR.w * share} x2={BAR.x + BAR.w * share} y1={BAR.y} y2={BAR.y + BAR.h} stroke={K.white} strokeWidth={2} />
        <Tag x={BAR.x} y={BAR.y - 24} t="what a humanoid costs (parts)" size={28} />
        <Tag x={BAR.x + BAR.w} y={BAR.y - 24} t="100%" size={22} c={K.mist} mono anchor="end" />
        {T > cHalf && <g opacity={snap((T - cHalf) / 0.3)}>
          <line x1={BAR.x + BAR.w * 0.4} x2={BAR.x + BAR.w * 0.6} y1={BAR.y + BAR.h + 26} y2={BAR.y + BAR.h + 26} stroke={K.white} strokeWidth={1} strokeDasharray="5 5" />
          <line x1={BAR.x + BAR.w * 0.4} x2={BAR.x + BAR.w * 0.4} y1={BAR.y + BAR.h + 16} y2={BAR.y + BAR.h + 36} stroke={K.white} /><line x1={BAR.x + BAR.w * 0.6} x2={BAR.x + BAR.w * 0.6} y1={BAR.y + BAR.h + 16} y2={BAR.y + BAR.h + 36} stroke={K.white} />
          <Tag x={BAR.x + BAR.w * 0.5} y={BAR.y + BAR.h + 72} t="the joints: roughly half (estimates 40–60%)" size={28} anchor="middle" />
        </g>}
      </g>}
      {/* (c) bars: axis, ticks, labels */}
      {ph === 'c' || (ph === 'e' && barsA > 0) ? <g opacity={barsA}>
        <line x1={PL} x2={PR} y1={PB} y2={PB} stroke={K.line} strokeWidth={1.5} />
        {(yMax < 100 ? [5, 10, 15, 20] : [200, 400, 600, 800]).map((v) => ypF(v) >= PT - 5 && <g key={v}><line x1={PL - 10} x2={PL} y1={ypF(v)} y2={ypF(v)} stroke={K.mist} /><Tag x={PL - 16} y={ypF(v) + 7} t={`${v} m`} size={20} c={K.mist} mono anchor="end" /></g>)}
        {[2025, 2027, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={PB + 38} t={String(y)} size={20} c={K.mist} mono anchor="middle" />)}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT + 120} y2={PB} stroke={K.white} strokeWidth={1} opacity={0.5} /><Tag x={xp(TODAY) + 6} y={PT + 140} t="today" size={20} c={K.mist} mono />
        {barGrow(2025) > 0.9 && yMax < 100 && <Tag x={xp(2025)} y={ypF(IFR2025) - 14} t="IFR · 5.1" size={20} anchor="middle" mono />}
        {T > c18 && yMax < 60 && <g opacity={snap((T - c18) / 0.3)}><Tag x={xp(2035)} y={ypF(18.3) - 16} t="18.3 million · 2035" size={26} anchor="middle" /></g>}
        {T > c2040 - 0.1 && <g opacity={snap((T - c2040 + 0.1) / 0.3)}><Tag x={xp(2040) - 50} y={ypF(755.8) + 8} t="756 million · 2040" size={28} anchor="end" /></g>}
      </g> : null}
      {/* (d/e) panels */}
      {(ph === 'e' || ph === 'f') && <g opacity={lineA * panelsA}>
        <line x1={PL} x2={PR} y1={phys.b} y2={phys.b} stroke={K.line} strokeWidth={1.5} />
        {[0, 5, 10].map((v) => <g key={v}><line x1={PL - 10} x2={PL} y1={ypP(v)} y2={ypP(v)} stroke={K.mist} /><Tag x={PL - 16} y={ypP(v) + 7} t={String(v)} size={20} c={K.mist} mono anchor="end" /></g>)}
        {[2027, 2030, 2035, 2040, 2042].filter((y) => y <= X1).map((y) => <Tag key={y} x={xp(y)} y={phys.b + 36} t={String(y)} size={20} c={K.mist} mono anchor="middle" />)}
        {X1 > 2040.7 && <rect x={xp(2040.5)} y={Math.min(thk.t, phys.t) * rise + phys.t * (1 - rise)} width={xp(X1) - xp(2040.5)} height={phys.b - (Math.min(thk.t, phys.t) * rise + phys.t * (1 - rise))} fill="#F5E6DE" opacity={0.06} />}
        {X1 > 2041.5 && <Tag x={xp(2041.4)} y={phys.b - 14} t="extended past 2040" size={16} c={K.mist} mono anchor="middle" />}
        <path d={path(peopleP, 2027, Math.max(2027.01, hEnd), ypP)} fill="none" stroke={PEOPLE} strokeWidth={3} strokeDasharray="12 7" />
        <path d={path(robotP, 2027, Math.max(2027.01, hEnd), ypP)} fill="none" stroke={ROBOT} strokeWidth={3} strokeDasharray="12 7" />
        {head > 2039.9 && <><Tag x={xp(hEnd) + 12} y={ypP(peopleP(hEnd)) - 12} t={T < cCross - 0.6 ? 'people 6.9' : 'people'} size={24} /><Tag x={xp(hEnd) + 12} y={ypP(robotP(hEnd)) + 26} t={T < cCross - 0.6 ? 'robots 3.9 (2040)' : 'robots'} size={24} /></>}
        {T > cCross && <g><circle cx={xp(crossP)} cy={ypP(peopleP(crossP))} r={13 * (1 + 0.6 * pulse(c2041))} fill="none" stroke={K.white} strokeWidth={2} /><Tag x={xp(crossP) - 22} y={ypP(peopleP(crossP)) - 26} t="physical work · 2041" size={24} anchor="end" /></g>}
        {/* the thinking panel above, on the same years */}
        {rise > 0 && <g opacity={rise}>
          <line x1={PL} x2={PR} y1={thk.b} y2={thk.b} stroke={K.line} strokeWidth={1.2} />
          {[0, 5, 10].map((v) => <Tag key={v} x={PL - 16} y={ypT(v) + 7} t={String(v)} size={20} c={K.mist} mono anchor="end" />)}
          <path d={path(humT, 2027, 2040, ypT)} fill="none" stroke={IVORY} strokeWidth={3} strokeDasharray="12 7" />
          <path d={path(machT, 2027, 2029.12, ypT, 200)} fill="none" stroke={MACHINE} strokeWidth={3} strokeDasharray="12 7" />
          <Tag x={xp(2029.2) + 10} y={thk.t + 22} t="machines: 123 by 2030, 108,000 by 2040 (off this axis)" size={20} c={MACHINE} mono />
          <Tag x={xp(2040) + 12} y={ypT(humT(2040)) + 8} t="people" size={24} />
          <circle cx={xp(crossT)} cy={ypT(humT(crossT))} r={13 * (1 + 0.6 * pulse(cThink))} fill="none" stroke={K.white} strokeWidth={2} />
          <Tag x={xp(crossT) - 22} y={ypT(humT(crossT)) - 24} t="thinking work · late 2028" size={24} anchor="end" />
          <rect x={xp(crossT)} y={thk.t} width={(xp(crossP) - xp(crossT)) * brk} height={phys.b - thk.t} fill="#F5E6DE" opacity={0.05} />
          {brk > 0 && <g><line x1={xp(crossT)} x2={xp(crossT) + (xp(crossP) - xp(crossT)) * brk} y1={(thk.b + phys.t) / 2 + 6} y2={(thk.b + phys.t) / 2 + 6} stroke={K.white} strokeWidth={1.5} />
            <line x1={xp(crossT)} x2={xp(crossT)} y1={(thk.b + phys.t) / 2 - 6} y2={(thk.b + phys.t) / 2 + 18} stroke={K.white} />
            {brk > 0.98 && <line x1={xp(crossP)} x2={xp(crossP)} y1={(thk.b + phys.t) / 2 - 6} y2={(thk.b + phys.t) / 2 + 18} stroke={K.white} />}
            {brk > 0.98 && <Tag x={(xp(crossT) + xp(crossP)) / 2} y={(thk.b + phys.t) / 2 - 8} t="about 12 years" size={28} anchor="middle" />}</g>}
        </g>}
      </g>}
      {/* (f) one year */}
      {fA > 0 && <g opacity={fA}>
        <line x1={GB.x - 120} x2={GS.x + GS.w + 120} y1={GB.b} y2={GB.b} stroke={K.line} strokeWidth={1.5} />
        <rect x={GB.x} y={GB.b - (GB.b - GB.top) * grow} width={GB.w} height={(GB.b - GB.top) * grow} fill="none" stroke={MACHINE} strokeWidth={1.5} strokeDasharray="8 6" />
        <line x1={GS.x} x2={GS.x + GS.w} y1={GB.b - 1.5} y2={GB.b - 1.5} stroke={ROBOT} strokeWidth={3} />
        <Tag x={GB.x + GB.w / 2} y={GB.b + 40} t="thinking work by machines" size={24} anchor="middle" />
        <Tag x={GB.x + GB.w / 2} y={GB.b + 70} t={`${y35T.toLocaleString('en-US')} trillion hours`} size={20} c={K.mist} mono anchor="middle" />
        <Tag x={GS.x + GS.w / 2} y={GB.b + 40} t="physical work by robots" size={24} anchor="middle" />
        <Tag x={GS.x + GS.w / 2} y={GB.b + 70} t={`${y35P.toFixed(2)} trillion hours`} size={20} c={K.mist} mono anchor="middle" />
        {T > cDesign && <g opacity={snap((T - cDesign) / 0.3)}><Tag x={GB.x + GB.w / 2} y={GB.top - 20} t="design" size={34} anchor="middle" /></g>}
        {T > cBuild && <g opacity={snap((T - cBuild) / 0.3)}><Tag x={GS.x + GS.w / 2} y={GB.b - 22} t="build" size={34} anchor="middle" /></g>}
      </g>}
      {/* (b) label */}
      {ph === 'b' && <g opacity={snap((T - cOnce - 0.6) / 0.4) * (1 - fall)}><Tag x={PL} y={PT - 30} t="each square: robots that build more robots" size={24} c={K.mist} mono /></g>}
    </Svg>
    <Title t={ti} sub={sub} />
    <Caption t={caps[ph]} />
  </AbsoluteFill>;
};
