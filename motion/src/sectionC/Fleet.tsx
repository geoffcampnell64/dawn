// C7b-C9 (L31 "Once robots are building ..." to L33 "... far more than we can build."): one continuous chart.
// v07 (Geoff review 5): (a) the joints' cost share is now its own shot (CostShare.tsx, hard cut into (b): N6); (c) bars are heat
// bodies on one cool ramp (N7), the zoom-out follows the tallest bar with a re-labelling ruler and the previous view shrinking
// to a box (no arrow hats: N8); (d/e) panels hold one layout (no slide), lines heavier, the lead between the curves is filled
// warm (people ahead) or cool (machines ahead), crossings marked by a solid rule and dot (N9).
// (b) "Once robots are building ...": a block of squares spawns squares, faster as they multiply (illustrative).
// (c) "In the simulation ...": the squares fall into year bars on a linear axis to 40 million (IFR 2025 solid, simulation
//     dashed from "today"); 2035 lands on "about thirty million" (28.6); 2036-40 grow one by one and the axis zooms out with them
//     to 1,600 million, 2040 landing on "one and a half billion" (1,482). (d) "robots have just begun to do more physical work than people": re-axis to physical
//     work, trillion hours a year: people (ember) flat, robots (ink) rising past them in late 2039; both simulated, so both dashed.
// (e) L33: the crossings pulse on their words ("thinking work first" = 2028, "physical work around 2040" = 2039.8); the thinking
//     panel rises into view above on the shared axis; bracket "about 12 years" (11.6); the gap is shaded and held.
// Numbers: simulation v5, Pact typical good run 4316 (motion/src/data/labour.json <- data/wargame_labour_by_year.csv; 1 Jan values).
// On-screen numbers are the narrator's ("about 30 million", "nearly 1.5 billion"); exact values in the caption (docs/cubes_consistency.md).
// (f) "This film lives in the gap": push into the gap: one year (2035), machine thinking vs robot physical work on one
//     linear axis: the first fills the frame, the second is a sliver.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import labour from '../data/labour.json';
import {H, W} from '../lib/theme';
import {K, Svg, Tag, Title} from '../charts/ChartKit';
import {SimTag} from '../lib/SimTag';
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
const crossP = (() => { for (let x = 2036; x < 2045; x += 0.001) if (val('robot_physical_Thr', x) >= val('human_physical_Thr', x)) return x; return 2041.2; })();
const ROBOT = INKS[5], PEOPLE = EMBER[3], MACHINE = INKS[1], IVORY = '#F5E6DE';
// v07 (N7): the robots' heat ramp. Related to the early minds' blue -> violet -> magenta -> orange climb (charts/MachineStyles.tsx)
// but kept on the cool side and run the other way into light: violet base -> blue -> teal -> robot mint -> ice crest.
const HEAT: [number, string][] = [[0, '#4B2AAE'], [0.28, '#2F55E0'], [0.55, '#139CD0'], [0.8, '#19E3A1'], [1, '#E8FFF5']];
// the re-labelling ruler: each step divides the next, a step's ticks fade in/out with their spacing on screen
const STEPS = [10, 50, 100, 500];

// a crossing: a solid rule through its panel, a filled dot and a ring that pulses on its words
const Cross: React.FC<{x: number; y: number; top: number; bot: number; p: number}> = ({x, y, top, bot, p}) => <g>
  <line x1={x} x2={x} y1={top} y2={bot} stroke={K.white} strokeWidth={2} opacity={0.75} />
  <circle cx={x} cy={y} r={8} fill={K.white} />
  <circle cx={x} cy={y} r={17 * (1 + 0.6 * p)} fill="none" stroke={K.white} strokeWidth={2.5} />
</g>;

export const Fleet: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  // L31/L33 v5 take (10 Dec); cues robust to digits vs spelled-out numbers (sectionB/spoken.ts)
  const cOnce = cue('L31', 'Once'), cIn = cue('L31', 'in the simulation'), c18 = cue('L31', ['thirty million', '18']);
  const c2035 = cue('L31', '2035', 1, true), c750 = cue('L31', ['one and a half billion', 'billion', '750']), cClose = cue('L31', ['just begun', 'close']);
  const cCross = cue('L33', 'crossovers'), cAbout = cue('L33', 'about'), cApart = cue('L33', 'apart', 1, true), cThink = cue('L33', 'Thinking'), c2041 = cue('L33', ['physical work around', '2040', '2041']);
  const cThis = cue('L33', 'This'), cDesign = cue('L33', 'design'), cBuild = cue('L33', 'build');
  const ph = T < cIn ? 'b' : T < cClose + 0.4 ? 'c' : T < cThis ? 'e' : 'f';
  const BAR = {x: 260, y: 500, w: 1400, h: 130};                 // (b) seed block = the old cost bar's left half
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
  const X1 = X1c;                                                   // v5: the physical crossover (2039.8) is inside the horizon
  const xp = (x: number) => PL + ((x - X0) / (X1 - X0)) * (PR - PL);
  const PB = 840, PT = 250;   // review #16: x labels out of the subtitle band
  // 2036-2040 grow one after another from "2035" to "one and a half billion"; the axis zooms out with the tallest bar, so no bar ever leaves
  // the frame (v07, N8: no arrow hats). The ruler re-labels as it goes and the previous view (0-40 million) shrinks to a box.
  const zA = c2035 + 0.15, zDt = (c750 + 0.3 - zA) / 5, zEnd = zA + 5 * zDt;   // 2040 lands on "one and a half"
  const barGrow = (y: number) => y === 2025 ? snap(lin(T, cIn + 0.2, cIn + 0.5)) : y <= 2035 ? snap(lin(T, cIn + 0.35 + (y - 2027) * ((c18 - cIn - 0.35) / 8.5), cIn + 0.35 + (y - 2027) * ((c18 - cIn - 0.35) / 8.5) + 0.3)) : smooth(lin(T, zA + (y - 2036) * zDt, zA + (y - 2035) * zDt));
  const tallest = Math.max(R(2035).robot_fleet_millions * barGrow(2035), ...[2036, 2037, 2038, 2039, 2040].map((y) => R(y).robot_fleet_millions * barGrow(y)));
  const yMax = Math.max(40, tallest * 1.08);
  const ypF = (v: number) => PB - (v / yMax) * (PB - PT);
  const early = 1 - smooth(lin(yMax, 41, 70));                     // labels tied to the 0-40 view fade as the zoom begins
  const prevA = smooth(lin(yMax, 48, 90));                          // the previous view, shrinking to a box
  const ticks: [number, number][] = (() => { const m = new Map<number, number>();
    for (const st of STEPS) { const a = smooth(lin(((PB - PT) * st) / yMax, 60, 100)); if (a <= 0.01) continue;
      for (let v = st; v <= yMax * 1.001; v += st) m.set(v, Math.max(m.get(v) ?? 0, a)); }
    return [...m.entries()]; })();
  const barsA = 1 - smooth(lin(T, cClose + 0.4, cClose + 0.9));   // 756 million held ~1 s before the re-axis
  // ---------- (d/e) physical (and thinking) panels ----------
  const lineA = smooth(lin(T, cClose + 0.65, cClose + 1.0));
  const head = interpolate(T, [cClose + 0.7, cClose + 2.6], [2027, 2040], clamp);
  const hEnd = head;
  // v07: one layout from the start (no slide, text never moves): physical below, the thinking panel fades in above on
  // "crossovers" and draws its lines on the same years.
  const rise = smooth(lin(T, cCross - 0.2, cCross + 0.25));
  const headT = interpolate(T, [cCross, cAbout + 0.3], [2027, 2040], clamp);
  const phys = {t: 580, b: 840}, YP = 10;   // review #17: both panels moved up, lower axis labels at y 876
  const ypP = (v: number) => phys.b - (v / YP) * (phys.b - phys.t);
  const thk = {t: 200, b: 460}, ypT = (v: number) => thk.b - (Math.min(v, 10.6) / 10) * (thk.b - thk.t);
  const brk = smooth(lin(T, cAbout, cApart));
  const pulse = (t: number) => { const d = T - t; return d < 0 ? 0 : d < 0.25 ? d / 0.25 : Math.max(0, 1 - (d - 0.25) / 0.9); };
  // ---------- (f) the gap: one year ----------
  const fA = smooth(lin(T, cThis, cThis + 0.6)), panelsA = 1 - fA;          // the crossover panels give way fully (no ghost text behind the gap)
  const grow = smooth(lin(T, cThis + 0.3, cThis + 1.6));
  const GB = {x: 640, w: 240, b: 800, top: 290}, GS = {x: 1080, w: 240};   // review #18: baseline out of the band
  const y35T = R(2035).machine_thinking_Thr, y35P = R(2035).robot_physical_Thr;
  const webBar = useMemo(() => makeLive([{x: GB.x, y: GB.top, w: GB.w, h: GB.b - GB.top}], 3, 61), []); // eslint-disable-line
  const years = [2025, ...Array.from({length: 14}, (_, i) => 2027 + i)];
  const canvas = useCanvas((ctx) => {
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
      // v07 (N7): heat bodies. One cool ramp keyed to screen height (violet at the base -> blue -> teal -> mint -> ice crest),
      // so tall bars burn bright and, as the axis zooms out, the early bars sink into violet; a soft haze under each body;
      // a crisp crest line on every value; simulation bars keep a dashed outline (house rule), the IFR bar is solid steel.
      const grad = ctx.createLinearGradient(0, PB, 0, PT);
      HEAT.forEach(([o, c]) => grad.addColorStop(o, c));
      const bars = years.map((y) => { const v = y === 2025 ? IFR2025 : R(y).robot_fleet_millions, g = barGrow(y);
        const bx = xp(y) - (xp(y + 0.31) - xp(y)), bw = 2 * (xp(y + 0.31) - xp(y)), top = ypF(v * g); return {y, g, bx, bw, top, hgt: PB - top}; }).filter((b) => b.g > 0);
      ctx.save(); ctx.filter = 'blur(18px)'; ctx.globalAlpha = 0.6 * barsA; ctx.fillStyle = grad;
      for (const b of bars) if (b.y !== 2025) ctx.fillRect(b.bx - 6, b.top - 4, b.bw + 12, b.hgt + 4);
      ctx.restore();
      for (const b of bars) {
        ctx.globalAlpha = barsA;
        if (b.y === 2025) { ctx.fillStyle = '#AFB7C2'; ctx.fillRect(b.bx, b.top, b.bw, b.hgt); continue; }
        ctx.fillStyle = grad; ctx.fillRect(b.bx, b.top, b.bw, b.hgt);
        // heat shimmer rising inside the body (always moving)
        ctx.save(); ctx.beginPath(); ctx.rect(b.bx, b.top, b.bw, b.hgt); ctx.clip(); ctx.fillStyle = '#E8FFF5';
        for (let k = 0; k < 6; k++) { const yy = PB - (((T * 46 + k * 53 + b.y * 17) % 318) / 318) * Math.max(b.hgt, 60); ctx.globalAlpha = 0.13 * barsA; ctx.fillRect(b.bx, yy, b.bw, 2); }
        ctx.restore();
        ctx.globalAlpha = barsA; ctx.fillStyle = HEAT[HEAT.length - 1][1]; ctx.fillRect(b.bx, b.top, b.bw, 2.5);
        ctx.globalAlpha = 0.85 * barsA; ctx.strokeStyle = HEAT[HEAT.length - 1][1]; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(b.bx, b.top, b.bw, b.hgt); ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }
    if (ph === 'e' && panelsA > 0) {
      // v07 (N9): who is ahead, filled between the two curves: warm while people lead, cool once machines lead; the crossing is
      // where the colour flips. A soft glow under each line so the dashed lines read on black.
      const lead = (hum: (x: number) => number, mac: (x: number) => number, yp: (v: number) => number, cross: number, end: number, warm: string, cool: string, a: number, coolA = 0.32) => {
        if (end <= 2027.01 || a <= 0) return;
        const seg = (x0: number, x1: number, col: string, al: number) => { if (x1 <= x0) return; const n = 80; ctx.beginPath();
          for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; i ? ctx.lineTo(xp(x), yp(hum(x))) : ctx.moveTo(xp(x), yp(hum(x))); }
          for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n; ctx.lineTo(xp(x), yp(mac(x))); }
          ctx.closePath(); ctx.globalAlpha = al * a; ctx.fillStyle = col; ctx.fill(); };
        // sparkle (#17): each line stands on its own heat field, a soft glow from the line down to the axis in its colour (warm people,
        // cool machines), so the crossing reads as one heat rising through the other (the #16 family)
        for (const [f, c, k] of [[hum, warm, 0.26], [mac, cool, 0.3]] as [(x: number) => number, string, number][]) {
          const y0 = yp(0), g = ctx.createLinearGradient(0, yp(10), 0, y0); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save(); ctx.beginPath(); for (let i = 0; i <= 80; i++) { const x = 2027 + ((end - 2027) * i) / 80; i ? ctx.lineTo(xp(x), yp(f(x))) : ctx.moveTo(xp(x), yp(f(x))); }
          ctx.lineTo(xp(end), y0); ctx.lineTo(xp(2027), y0); ctx.closePath(); ctx.globalAlpha = k * a; ctx.fillStyle = g; ctx.filter = 'blur(3px)'; ctx.fill(); ctx.restore(); }
        seg(2027, Math.min(cross, end), warm, 0.3); seg(cross, end, cool, coolA);
        ctx.save(); ctx.filter = 'blur(7px)'; ctx.lineWidth = 9; ctx.globalAlpha = 0.45 * a;
        for (const [f, c] of [[hum, warm], [mac, cool]] as [(x: number) => number, string][]) { ctx.strokeStyle = c; ctx.beginPath();
          for (let i = 0; i <= 80; i++) { const x = 2027 + ((end - 2027) * i) / 80; i ? ctx.lineTo(xp(x), yp(f(x))) : ctx.moveTo(xp(x), yp(f(x))); } ctx.stroke(); }
        ctx.restore();
      };
      const machC = (x: number) => Math.min(10.6, machT(x));
      lead(peopleP, robotP, ypP, crossP, hEnd, PEOPLE, ROBOT, lineA * panelsA);
      lead(humT, machC, ypT, crossT, headT, IVORY, MACHINE, rise * panelsA, 0.2);   // machines run off this axis: a lighter fill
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
  const mExit = (() => { for (let x = 2027; x < 2031; x += 0.002) if (machT(x) >= 10.6) return x; return 2029; })();   // leaves the 0-10 axis
  const titles: Record<string, [string, string]> = {
    b: ['Robots building robots', 'the fleet grows with itself · illustrative'],
    c: ['The robot fleet', 'millions of robots · simulation from today'], e: rise > 0.5 ? ['Two crossovers', 'trillion hours of work a year · simulation'] : ['Physical work', 'trillion hours a year · simulation'],
    f: ['2035, a year in the gap', 'trillion hours a year · one linear axis · simulation'],
  };
  const caps: Record<string, string> = {
    b: 'illustrative',
    c: 'solid: IFR, World Robotics 2026, industrial robots in operation, end 2025 · dashed: simulation, typical run that goes well, all robot types, 1 Jan: 28.6 million in 2035, 1,482 million in 2040 · IFR counts industrial robots only',
    e: 'simulation, typical run that goes well · both lines simulated (dashed) · crossings: thinking work 2028.2, physical work 2039.8 (11.6 years apart)',
    f: 'simulation, typical run that goes well · 2035 · both bars on the same linear axis',
  };
  const [ti, sub] = titles[ph];
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Svg>
      {/* (c) bars: axis, ticks, labels */}
      {ph === 'c' || (ph === 'e' && barsA > 0) ? <g opacity={barsA}>
        <line x1={PL} x2={PR} y1={PB} y2={PB} stroke={K.line} strokeWidth={1.5} />
        {ticks.map(([v, a]) => <g key={v} opacity={a}><line x1={PL - 10} x2={PL} y1={ypF(v)} y2={ypF(v)} stroke={K.mist} /><Tag x={PL - 16} y={ypF(v) + 7} t={`${v.toLocaleString('en-US')} M`} size={20} c={K.mist} mono anchor="end" /></g>)}
        {prevA > 0 && <g opacity={prevA}>
          <rect x={PL} y={ypF(40)} width={PR - PL} height={PB - ypF(40)} fill="none" stroke={K.white} strokeWidth={1.2} strokeDasharray="2 4" />
          <Tag x={PL + 12} y={ypF(40) - 10} t="previous scale: 0–40 million" size={20} c={K.white} mono />
        </g>}
        {[2025, 2027, 2030, 2035, 2040].map((y) => <Tag key={y} x={xp(y)} y={PB + 38} t={String(y)} size={20} c={K.mist} mono anchor="middle" />)}
        <line x1={xp(TODAY)} x2={xp(TODAY)} y1={PT + 120} y2={PB} stroke={K.white} strokeWidth={1} opacity={0.5} /><Tag x={xp(TODAY) + 6} y={PT + 140} t="today" size={20} c={K.mist} mono />
        {barGrow(2025) > 0.9 && early > 0 && <g opacity={early}><Tag x={xp(2025) - 20} y={ypF(IFR2025) - 14} t="5.1 million · end 2025 (IFR)" size={20} anchor="start" mono /></g>}
        {T > c18 && early > 0 && <g opacity={snap((T - c18) / 0.3) * early}><Tag x={xp(2035)} y={ypF(R(2035).robot_fleet_millions) - 16} t="about 30 million · 2035" size={26} anchor="middle" /></g>}
        {T > zEnd - 0.05 && <g opacity={snap((T - zEnd + 0.05) / 0.3)}><Tag x={xp(2040) - 50} y={ypF(R(2040).robot_fleet_millions) + 8} t="nearly 1.5 billion · 2040" size={28} anchor="end" /></g>}
      </g> : null}
      {/* (d/e) panels */}
      {(ph === 'e' || ph === 'f') && <g opacity={lineA * panelsA}>
        <line x1={PL} x2={PR} y1={phys.b} y2={phys.b} stroke={K.line} strokeWidth={1.5} />
        {[0, 5, 10].map((v) => <g key={v}><line x1={PL - 10} x2={PL} y1={ypP(v)} y2={ypP(v)} stroke={K.mist} /><Tag x={PL - 16} y={ypP(v) + 7} t={String(v)} size={20} c={K.mist} mono anchor="end" /></g>)}
        {[2027, 2030, 2035, 2040, 2042].filter((y) => y <= X1).map((y) => <Tag key={y} x={xp(y)} y={phys.b + 36} t={String(y)} size={20} c={K.mist} mono anchor="middle" />)}
        {X1 > 2040.7 && <rect x={xp(2040.5)} y={Math.min(thk.t, phys.t) * rise + phys.t * (1 - rise)} width={xp(X1) - xp(2040.5)} height={phys.b - (Math.min(thk.t, phys.t) * rise + phys.t * (1 - rise))} fill="#F5E6DE" opacity={0.06} />}
        {X1 > 2041.5 && <Tag x={xp(2041.4)} y={phys.b - 14} t="extended past 2040" size={20} c={K.mist} mono anchor="middle" />}
        <path d={path(peopleP, 2027, Math.max(2027.01, hEnd), ypP)} fill="none" stroke={PEOPLE} strokeWidth={5} strokeDasharray="18 8" />
        <path d={path(robotP, 2027, Math.max(2027.01, hEnd), ypP)} fill="none" stroke={ROBOT} strokeWidth={5} strokeDasharray="18 8" />
        {head > 2039.9 && <><Tag x={xp(hEnd) + 12} y={ypP(peopleP(hEnd)) + 26} t="people" size={24} /><Tag x={xp(hEnd) + 12} y={ypP(robotP(hEnd)) - 12} t="robots" size={24} /></>}
        {head > crossP + 0.05 && <g opacity={snap((T - (cClose + 0.7 + 1.9 * (crossP - 2027) / 13)) / 0.3)}><Cross x={xp(crossP)} y={ypP(peopleP(crossP))} top={phys.t} bot={phys.b} p={pulse(c2041)} /><Tag x={xp(crossP) - 22} y={ypP(peopleP(crossP)) - 26} t="physical work · around 2040" size={24} anchor="end" /></g>}
        {/* the thinking panel above, on the same years */}
        {rise > 0 && <g opacity={rise}>
          <line x1={PL} x2={PR} y1={thk.b} y2={thk.b} stroke={K.line} strokeWidth={1.2} />
          {[0, 5, 10].map((v) => <Tag key={v} x={PL - 16} y={ypT(v) + 7} t={String(v)} size={20} c={K.mist} mono anchor="end" />)}
          <path d={path(humT, 2027, Math.max(2027.01, headT), ypT)} fill="none" stroke={IVORY} strokeWidth={5} strokeDasharray="18 8" />
          <path d={path(machT, 2027, Math.max(2027.01, Math.min(mExit, headT)), ypT, 200)} fill="none" stroke={MACHINE} strokeWidth={5} strokeDasharray="18 8" />
          {headT > mExit && <g opacity={snap((headT - mExit) / 1.5)}><Tag x={xp(mExit) + 14} y={thk.t + 22} t="machines: about 200 by 2030, nearly 190,000 by 2040 (off this axis)" size={26} c={MACHINE} mono /></g>}
          {headT > 2039.9 && <Tag x={xp(2040) + 12} y={ypT(humT(2040)) + 8} t="people" size={24} />}
          {headT > crossT && <g opacity={snap((headT - crossT) / 0.8)}><Cross x={xp(crossT)} y={ypT(humT(crossT))} top={thk.t} bot={thk.b} p={pulse(cThink)} />
          <Tag x={xp(crossT) - 22} y={ypT(humT(crossT)) - 24} t="thinking work · 2028" size={24} anchor="end" /></g>}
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
        <Tag x={GS.x + GS.w / 2} y={GB.b + 40} t="physical work by robots" size={24} anchor="middle" />
        <g opacity={snap((grow - 0.9) / 0.1)}><Tag x={GB.x + GB.w / 2} y={GB.top - 16} t={`${y35T.toLocaleString('en-US')} trillion hours`} size={30} anchor="middle" /></g>
        <g opacity={snap((grow - 0.9) / 0.1)}>{/* the robot bar is the point: a callout, because it is too small to see */}
          <line x1={GS.x + GS.w / 2} x2={GS.x + GS.w / 2} y1={GB.b - 96} y2={GB.b - 10} stroke={K.white} strokeWidth={2} />
          <path d={`M${GS.x + GS.w / 2 - 8},${GB.b - 22} L${GS.x + GS.w / 2},${GB.b - 8} L${GS.x + GS.w / 2 + 8},${GB.b - 22}`} fill="none" stroke={K.white} strokeWidth={2} />
          <Tag x={GS.x + GS.w / 2} y={GB.b - 108} t={`${y35P.toFixed(2)} trillion hours, too small to see`} size={30} anchor="middle" /></g>
        {T > cDesign && <g opacity={snap((T - cDesign) / 0.3)}><Tag x={GB.x + GB.w / 2} y={GB.top - 60} t="design" size={34} anchor="middle" /></g>}
        {T > cBuild && <g opacity={snap((T - cBuild) / 0.3)}><Tag x={GS.x + GS.w / 2} y={GB.b - 160} t="build" size={34} anchor="middle" /></g>}
      </g>}
      {/* (b) label */}
      {ph === 'b' && <g opacity={snap((T - cOnce - 0.6) / 0.4) * (1 - fall)}><Tag x={PL} y={PT - 30} t="each square: robots that build more robots" size={24} c={K.mist} mono /></g>}
    </Svg>
    <Title t={ti} sub={sub} />
    <Caption under t={caps[ph]} />
    {/* QA 12 Dec (G10; L21: "every number from the simulation carries this mark"): the SIMULATION tag from the first simulated bar */}
    <SimTag at={cIn - t0} />
  </AbsoluteFill>;
};
