// P2-023b · L47 end "In an economic model published by Anthropic in December 2026, freezing computing power and staff delayed
// the fastest takeoffs by only about three months. Waiting three months before using each new model to build the next delayed
// them by about eight." (span 32.16 -> L49 + 0.6 s). Re-take of 11 Dec ("in December 2026").
// Geoff (11 Dec): no hatched bars on black; time as a calendar. Two rows of month pages on one linear scale (ten empty page
// slots each, one page = one month = 30 day cells). The fastest takeoff (machine, cool) is a marker at the left of each row.
// "delayed ... about three": the freeze row fills day by day, page after page, and pushes the takeoff marker 3.4 months right
// (three full pages, the fourth 40% filled: the paper's median); "about eight": the wait row fills 7.9 pages. Days are ember:
// a human policy choice buying time. Values drawn at the medians (3.4, 7.9 months), labelled "about 3" / "about 8" as said.
// Source: Jones et al., "Recursive Self-Improvement and the Pace of AI Progress", Anthropic Institute WP 2026-04, Table 1
// (explosive cases, median delay to AECI 300).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F_MACHINE} from '../lib/theme';
import {Caption, EMB, Head, Lab, MIST, WHITE, cue, lineSpan, smooth, u01, useCanvas, useT} from './kit';

export const PACING_AT = cue('L47', 'economic') - 0.38;      // 11 Dec L47 re-take: on "Its economic model" (was 32.16)
const AT = PACING_AT;
const frontX = (days: number) => { const m = Math.floor(days / 30), r = days - 30 * m;
  return r === 0 && m > 0 ? X0 + (m - 1) * STEP + 5 + 6 * 21 : X0 + m * STEP + 5 + Math.ceil(r / 5) * 21; };
const X0 = 250, STEP = 152, PW = 136, PH = 150, SLOTS = 10, DAYS = 30;
const ROWS = [
  {y: 330, v: 3.4, label: 'freeze computing power and staff', val: 'about 3 months'},
  {y: 650, v: 7.9, label: 'wait 3 months before using each new model to build the next', val: 'about 8 months'},
];

export const Pacing: React.FC = () => {
  const t = useT(AT);
  const c = useMemo(() => ({freeze: cue('L47', 'freezing'), d1: cue('L47', 'delayed', 2), three: cue('L47', 'three', 1), wait: cue('L47', 'Waiting', 2),
    each: cue('L47', 'each', 2), eight: cue('L47', 'eight'), end: lineSpan('L49') + 0.6}), []);
  const fill = [u01(t, c.d1, c.three), u01(t, c.each, c.eight)];            // linear in time: a day is a day
  const canvas = useCanvas((ctx) => {
    ROWS.forEach((r, i) => {
      const days = Math.floor(fill[i] * r.v * DAYS + 1e-6), quiet = 1 - 0.75 * smooth(u01(t, i ? c.eight : c.three, (i ? c.eight : c.three) + 0.3));
      for (let m = 0; m < SLOTS; m++) {
        const x = X0 + m * STEP, appear = smooth(u01(t, AT + 0.15 + 0.07 * m + 0.35 * i, AT + 0.5 + 0.07 * m + 0.35 * i));
        if (appear <= 0) continue;
        const got = Math.max(0, Math.min(DAYS, days - m * DAYS));
        // the page: outline; header band lights once the month has begun
        // sparkle (#27): each month is a page of a wall calendar, dim paper in a dark room, lit from above; the days are crossed off
        // with an ember pen stroke over a faint wash, as a wait is counted on a calendar
        { const pg = ctx.createLinearGradient(0, r.y, 0, r.y + PH); pg.addColorStop(0, '#2E2822'); pg.addColorStop(1, '#191512');
          ctx.globalAlpha = appear * (got > 0 ? 1 : 0.55 * quiet); ctx.fillStyle = pg; ctx.fillRect(x, r.y, PW, PH);
          ctx.fillStyle = '#000'; ctx.globalAlpha *= 0.5; ctx.fillRect(x + 2, r.y + PH, PW, 4); }
        ctx.globalAlpha = appear * (got > 0 ? 1 : 0.4 * quiet); ctx.strokeStyle = got > 0 ? WHITE : MIST; ctx.lineWidth = 1.2; ctx.strokeRect(x, r.y, PW, PH);
        if (got > 0) { ctx.fillStyle = 'rgba(245,230,222,0.10)'; ctx.fillRect(x, r.y, PW, 34); }
        // the days: 30 cells in six columns of five, filled column by column, so the filled part of a page reads left to
        // right on the same linear scale as the pages (the marker sits on the fill front); the newest is a brighter flash
        for (let d = 0; d < DAYS; d++) {
          const cx = x + 5 + Math.floor(d / 5) * 21, cy = r.y + 42 + (d % 5) * 21;
          if (d < got) { const now = d === got - 1 && got < DAYS && fill[i] < 1, j = ((m * 31 + d) * 7) % 5 - 2;
            ctx.globalAlpha = 0.32; ctx.fillStyle = now ? WHITE : EMB.hot; ctx.fillRect(cx, cy, 17, 17);
            ctx.globalAlpha = 1; ctx.strokeStyle = now ? WHITE : EMB.hot; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx + 2, cy + 15 + j * 0.4); ctx.lineTo(cx + 15, cy + 2 - j * 0.4); ctx.stroke(); }
          else { ctx.globalAlpha = appear * 0.28 * (got > 0 ? 1 : quiet); ctx.strokeStyle = MIST; ctx.lineWidth = 1; ctx.strokeRect(cx + 0.5, cy + 0.5, 16, 16); }
        }
      }
      // the fastest takeoff: a cool marker pushed right by the days
      const mx = days > 0 ? frontX(days) : X0 - 14, pulse = 0.75 + 0.25 * Math.sin(t * 3.2 + i);
      ctx.globalAlpha = smooth(u01(t, AT, AT + 0.5)) * pulse; ctx.strokeStyle = C.machine_cool; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(mx, r.y - 16); ctx.lineTo(mx, r.y + PH + 16); ctx.stroke();
      ctx.fillStyle = C.machine_cool; ctx.beginPath(); ctx.moveTo(mx - 9, r.y - 26); ctx.lineTo(mx + 9, r.y - 26); ctx.lineTo(mx, r.y - 14); ctx.fill();
      // where it would have been with no pacing
      if (days > 0) { ctx.globalAlpha = 0.5; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0 - 14, r.y - 16); ctx.lineTo(X0 - 14, r.y + PH + 16); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = 1;
    });
  }, [t]);
  const a = (x: number, d = 0.4) => smooth(u01(t, x, x + d));
  return <AbsoluteFill style={{background: '#000'}}>
    {canvas}
    <Head t="How much later the fastest takeoffs arrive" sub="economic model (Anthropic Institute, Dec 2026) · one page = one month" />
    {Array.from({length: SLOTS}, (_, m) => ROWS.map((r, i) => <div key={`${m}-${i}`} style={{position: 'absolute', left: X0 + m * STEP, top: r.y + 3, width: PW, textAlign: 'center',
      fontFamily: F_MACHINE, fontSize: 24, color: Math.floor(fill[i] * r.v * DAYS) > m * DAYS ? WHITE : MIST, opacity: a(AT + 0.15 + 0.07 * m + 0.35 * i) * 0.9 * (Math.floor(fill[i] * r.v * DAYS) > m * DAYS ? 1 : 1 - 0.75 * a(i ? c.eight : c.three, 0.3))}}>month {m + 1}</div>))}
    {ROWS.map((r, i) => { const days = Math.floor(fill[i] * r.v * DAYS); const mx = days > 0 ? frontX(days) : X0 - 14;
      return <React.Fragment key={i}>
        <Lab x={X0} y={r.y - 82} t={r.label} size={34} o={a(i ? c.wait - 0.1 : c.freeze - 0.1)} />
        <Lab x={mx} y={r.y + PH + 22} t="the fastest takeoffs" size={24} mono c={C.machine_cool} o={a(AT + 0.4)} center />
        <Lab x={X0 + Math.ceil(r.v) * STEP + 10} y={r.y + PH / 2 - 28} t={r.val} size={42} o={a(i ? c.eight : c.three, 0.3)} />
      </React.Fragment>; })}
    <Caption t="Median delay in the fastest-takeoff cases · Jones et al., Anthropic Institute Working Paper 2026-04, Table 1 (economic model) · a page = 30 days" o={a(AT + 0.3)} since={t - AT - 0.3} />
  </AbsoluteFill>;
};
