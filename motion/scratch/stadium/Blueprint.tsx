// Style B: BLUEPRINT. The stadium as an engineering drawing (plan + section A-A) on blueprint blue, a drawing sheet rather than the
// film's black template. 60,000 seats drawn to scale, each lit in the machine ink (one per humanoid shipped in 2026). The two real
// renders sit in detail boxes at one shared scale; the title block carries the 5 million as "sheet 1 of 85".
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {COOL_GLOW, F_MACHINE, Robot, SOURCE, T, hash} from './common';
import {NB, PA, PB, RIM, ROWS, at, buildSeats, ring} from './geo';

const S = 3.0, CX = 700, CY = 478;                       // plan: px per metre, centre
const SX = CX, SY = 992;                                 // section baseline (ground at the cut)
const LINE = 'rgba(232,240,248,0.92)', FAINT = 'rgba(232,240,248,0.28)', BG = '#0F2D4E';
const P = (x: number, y: number): [number, number] => [CX + x * S, CY + y * S];

export const Blueprint: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const seats = useMemo(buildSeats, []);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1920, 1080);
    // paper: blueprint blue, faint mottling, 5 mm grid
    for (let i = 0; i < 60000; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + hash(i) * 0.05})`; c.fillRect(hash(i, 3) * 1920, hash(i, 4) * 1080, 1, 1); }
    c.lineWidth = 1;
    for (let x = 40; x <= 1880; x += 20) { c.strokeStyle = x % 100 === 40 ? 'rgba(220,235,250,0.10)' : 'rgba(220,235,250,0.045)'; c.beginPath(); c.moveTo(x + 0.5, 40); c.lineTo(x + 0.5, 1040); c.stroke(); }
    for (let y = 40; y <= 1040; y += 20) { c.strokeStyle = y % 100 === 40 ? 'rgba(220,235,250,0.10)' : 'rgba(220,235,250,0.045)'; c.beginPath(); c.moveTo(40, y + 0.5); c.lineTo(1880, y + 0.5); c.stroke(); }
    // sheet border (double rule)
    c.strokeStyle = LINE; c.lineWidth = 2; c.strokeRect(30, 30, 1860, 1020); c.lineWidth = 1; c.strokeRect(40, 40, 1840, 1000);

    const poly = (pts: [number, number][], close = true) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); c.stroke(); };
    const ringPts = (a: number, b: number) => ring(a, b).p.map(([x, y]) => P(x, y));
    // pitch and markings
    c.strokeStyle = LINE; c.lineWidth = 1.4;
    poly([P(-PA, -PB), P(PA, -PB), P(PA, PB), P(-PA, PB)]);
    c.beginPath(); c.moveTo(...P(0, -PB)); c.lineTo(...P(0, PB)); c.stroke();
    c.beginPath(); c.arc(CX, CY, 9.15 * S, 0, 7); c.stroke();
    for (const s of [-1, 1]) {
      poly([P(s * PA, -20.16), P(s * (PA - 16.5), -20.16), P(s * (PA - 16.5), 20.16), P(s * PA, 20.16)], false);
      poly([P(s * PA, -9.16), P(s * (PA - 5.5), -9.16), P(s * (PA - 5.5), 9.16), P(s * PA, 9.16)], false);
    }
    // faint rows, then tier edges and the rim in full line
    c.lineWidth = 0.6; c.strokeStyle = 'rgba(232,240,248,0.10)';
    ROWS.forEach((r) => poly(ringPts(r.a, r.b)));
    c.strokeStyle = LINE; c.lineWidth = 1.5;
    for (const k of [0, 23, 24, ROWS.length - 1]) poly(ringPts(ROWS[k].a - (k === 0 || k === 24 ? 0.4 : -0.4), ROWS[k].b - (k === 0 || k === 24 ? 0.4 : -0.4)));
    c.lineWidth = 2.2; poly(ringPts(RIM.a, RIM.b));
    // radial aisles
    c.strokeStyle = FAINT; c.lineWidth = 1;
    const r0 = ring(ROWS[0].a, ROWS[0].b), r1 = ring(ROWS[23].a, ROWS[23].b), r2 = ring(ROWS[24].a, ROWS[24].b), r3 = ring(ROWS[ROWS.length - 1].a, ROWS[ROWS.length - 1].b);
    for (let j = 0; j < NB; j++) for (const [a, b] of [[r0, r1], [r2, r3]] as const) { c.beginPath(); c.moveTo(...P(...at(a, j / NB))); c.lineTo(...P(...at(b, j / NB))); c.stroke(); }
    // 60,000 seats, lit
    c.fillStyle = COOL_GLOW;
    for (const s of seats) { const [x, y] = P(s.x, s.y); c.globalAlpha = 0.62 + 0.38 * hash(s.row, Math.floor(s.f * 900)); c.fillRect(x - 0.65, y - 0.65, 1.3, 1.3); }
    c.globalAlpha = 1;

    // section line A-A (short axis) with arrows
    c.strokeStyle = LINE; c.lineWidth = 1.2; c.setLineDash([18, 5, 3, 5]);
    c.beginPath(); c.moveTo(...P(0, -RIM.b - 12)); c.lineTo(...P(0, -PB)); c.moveTo(...P(0, PB)); c.lineTo(...P(0, RIM.b + 12)); c.stroke(); c.setLineDash([]);
    for (const s of [-1, 1]) { const [x, y] = P(0, s * (RIM.b + 12)); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x, y); c.stroke(); c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x - 16, y - 5); c.lineTo(x - 16, y + 5); c.closePath(); c.fillStyle = LINE; c.fill(); }

    // dimension lines (overall length, pitch length)
    const dim = (x0: number, x1: number, y: number) => {
      c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (const x of [x0, x1]) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x, y + 9); c.stroke(); c.beginPath(); c.moveTo(x - 5, y + 5); c.lineTo(x + 5, y - 5); c.stroke(); }
    };
    dim(P(-RIM.a, 0)[0], P(RIM.a, 0)[0], P(0, -RIM.b)[1] - 22);
    c.strokeStyle = FAINT; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(P(s * RIM.a, 0)[0], P(0, -RIM.b)[1] - 32); c.lineTo(P(s * RIM.a, 0)[0], CY - 20); c.stroke(); }

    // SECTION A-A: profile of the bowl through the short axis, same scale
    c.strokeStyle = LINE; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(SX - (RIM.b + 20) * S, SY); c.lineTo(SX + (RIM.b + 20) * S, SY); c.stroke();
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(SX + s * (ROWS[0].b - 1) * S, SY);
      ROWS.forEach((r, k) => {
        const nz = k < ROWS.length - 1 ? ROWS[k + 1].z : RIM.z;
        c.lineTo(SX + s * (r.b - 0.4) * S, SY - r.z * S); c.lineTo(SX + s * (r.b + 0.4) * S, SY - r.z * S);
        if (k === 23) { c.lineTo(SX + s * (r.b + 4.4) * S, SY - r.z * S); }
        c.lineTo(SX + s * (k === 23 ? r.b + 4.4 : r.b + 0.4) * S, SY - (k === ROWS.length - 1 ? nz : Math.min(nz, r.z + 0.6)) * S);
      });
      c.lineTo(SX + s * RIM.b * S, SY - RIM.z * S); c.lineTo(SX + s * RIM.b * S, SY); c.stroke();
      // one seat per row in section
      c.fillStyle = COOL_GLOW; ROWS.forEach((r) => c.fillRect(SX + s * r.b * S - 1.5, SY - r.z * S - 4, 3, 3));
      // hatching under the stand (cut concrete)
      c.save(); c.beginPath(); c.moveTo(SX + s * (ROWS[0].b - 1) * S, SY); ROWS.forEach((r) => c.lineTo(SX + s * (r.b + 0.4) * S, SY - r.z * S)); c.lineTo(SX + s * RIM.b * S, SY - RIM.z * S); c.lineTo(SX + s * RIM.b * S, SY); c.closePath(); c.clip();
      c.strokeStyle = 'rgba(232,240,248,0.25)'; c.lineWidth = 1; for (let x = -400; x < 400; x += 7) { c.beginPath(); c.moveTo(SX + x, SY); c.lineTo(SX + x + 120, SY - 120); c.stroke(); }
      c.restore();
    }
    // height dimension at the right of the section
    const hx = SX + (RIM.b + 14) * S; c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(hx, SY); c.lineTo(hx, SY - RIM.z * S); c.stroke();
    for (const y of [SY, SY - RIM.z * S]) { c.beginPath(); c.moveTo(hx - 8, y); c.lineTo(hx + 8, y); c.stroke(); }

    // detail boxes + title block frames
    c.strokeStyle = LINE; c.lineWidth = 1.5;
    c.strokeRect(1300, 70, 550, 380); c.strokeRect(1300, 466, 550, 374); c.strokeRect(1100, 858, 750, 180);
    c.lineWidth = 1; c.beginPath(); c.moveTo(1100, 910); c.lineTo(1850, 910); c.moveTo(1100, 962); c.lineTo(1850, 962); c.moveTo(1560, 858); c.lineTo(1560, 962); c.stroke();
    // humanoid height dimension (1.73 m at 170 px/m)
    const HB = 820, HX = 1575, PXM = 150; c.beginPath(); c.moveTo(HX + 110, HB); c.lineTo(HX + 110, HB - 1.73 * PXM); c.stroke();
    for (const y of [HB, HB - 1.73 * PXM]) { c.beginPath(); c.moveTo(HX + 100, y); c.lineTo(HX + 120, y); c.stroke(); }
    // arm reach dimension (1.42 m)
    const AB = 392, AX = 1520; c.beginPath(); c.moveTo(AX - 0.06 * PXM, AB + 14); c.lineTo(AX + 1.42 * PXM - 0.06 * PXM, AB + 14); c.stroke();
    for (const x of [AX - 0.06 * PXM, AX + 1.36 * PXM]) { c.beginPath(); c.moveTo(x, AB + 6); c.lineTo(x, AB + 22); c.stroke(); }
  }, [seats]);

  const m = (t: string) => t;
  const lab = 'rgba(232,240,248,0.92)';
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 45% 45%, #164070 0%, ${BG} 55%, #0A2038 100%)`}}>
    <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />
    <T x={70} y={62} t="HUMANOIDS SHIPPED IN 2026" font={F_MACHINE} size={34} w={500} c={lab} ls={1} />
    <T x={70} y={104} t="about 60,000 · one seat each, all lit" font={F_MACHINE} size={26} c={COOL_GLOW} />
    <div style={{position: 'absolute', left: CX - 150, top: CY - 50, width: 300, height: 92, background: BG, border: `1px solid ${lab}`}} />
    <T x={CX} y={CY - 44} t="60,000 seats" size={40} c={COOL_GLOW} anchor="c" w={300} />
    <T x={CX} y={CY + 4} t="1 seat = 1 humanoid" font={F_MACHINE} size={22} c={lab} anchor="c" />
    <T x={P(-RIM.a, 0)[0] + 90} y={P(0, -RIM.b)[1] - 56} t={`${Math.round(2 * RIM.a)} m`} font={F_MACHINE} size={22} c={lab} anchor="c" />
    <T x={P(0, -RIM.b - 12)[0] - 58} y={P(0, -RIM.b - 12)[1] - 16} t="A" font={F_MACHINE} size={24} c={lab} />
    <T x={P(0, RIM.b + 12)[0] - 58} y={P(0, RIM.b + 12)[1] - 16} t="A" font={F_MACHINE} size={24} c={lab} />
    <T x={SX - (RIM.b + 20) * S} y={SY + 10} t="SECTION A–A · 54 rows · same scale" font={F_MACHINE} size={20} c={lab} />
    <T x={SX + (RIM.b + 14) * S + 14} y={SY - RIM.z * S / 2 - 14} t={`${Math.round(RIM.z)} m`} font={F_MACHINE} size={22} c={lab} />
    {/* detail B: the arm render */}
    <T x={1318} y={84} t="DETAIL B · ROBOT ARM" font={F_MACHINE} size={24} c={lab} w={500} />
    <T x={1318} y={116} t="KUKA KR 10 R1420 · render" font={F_MACHINE} size={18} c="rgba(232,240,248,0.6)" />
    <Robot which="arm" x={1520} y={392} pxm={150} />
    <T x={1318} y={142} t="nearly all of the 5 million are arms" font={F_MACHINE} size={18} c="rgba(232,240,248,0.6)" />
    <T x={1520 + 0.65 * 150} y={412} t="reach 1.42 m" font={F_MACHINE} size={20} c={lab} anchor="c" />
    {/* detail C: the humanoid render */}
    <T x={1318} y={480} t="DETAIL C · HUMANOID" font={F_MACHINE} size={24} c={lab} w={500} />
    <T x={1318} y={512} t="Apptronik Apollo · render" font={F_MACHINE} size={18} c="rgba(232,240,248,0.6)" />
    <Robot which="hum" x={1575} y={820} pxm={150} />
    <T x={1575 + 128} y={820 - 0.865 * 150 - 12} t="1.73 m" font={F_MACHINE} size={20} c={lab} />
    {/* title block */}
    <T x={1116} y={872} t="DWG  HUMANOIDS SHIPPED, 2026" font={F_MACHINE} size={24} c={lab} />
    <T x={1576} y={872} t="QTY  ≈ 60,000" font={F_MACHINE} size={24} c={COOL_GLOW} />
    <T x={1116} y={924} t="SCALE  1 SEAT = 1 HUMANOID" font={F_MACHINE} size={24} c={lab} />
    <T x={1576} y={924} t={m('SHEET  1 OF 85')} font={F_MACHINE} size={24} c={COOL_GLOW} />
    <T x={1116} y={972} t="85 sheets = industrial robots at work:" font={F_MACHINE} size={24} c={lab} />
    <T x={1116} y={1002} t="more than 5 million (end 2025)" font={F_MACHINE} size={24} c={COOL_GLOW} />
    <T x={70} y={1054} t={SOURCE} font={F_MACHINE} size={13} c="rgba(232,240,248,0.55)" />
  </AbsoluteFill>;
};
