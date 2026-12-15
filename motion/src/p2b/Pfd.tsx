// P2-045+046 · L59 "Since 1982, Alaska has paid every resident a yearly share of its oil wealth, through booms and busts …
// on a resource far larger than Alaska's oil." (span ≈267.7 -> 279.6). Batch 4 data-viz pass (dataviz skill: a trend over time
// = a line; a scale comparison = one unit counted out), replacing the two bar charts:
//  1. the dividend per person, 1982-2026 (nominal USD, pfd.alaska.gov) as one steel line with a dot per payment, drawn year by
//     year; "booms and busts": the highest and the lowest payments are ringed and named; the 2008 one-off $1,200 rebate is its
//     own dot above its year (joined by a hairline); the 2022 and 2026 relief is inside the paid amount and said so.
//  2. "a resource far larger": one square = the whole Alaska Permanent Fund ($91.9 bn); one year of the world's labour income
//     (≈ $58 tn) is counted out in the same squares, ≈ 636 of them, filling out from the first. One unit, nothing to misread.
import React, {useMemo} from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Caption, EMB, Head, Lab, MIST, STEEL, WHITE, cue, smooth, u01, useT, D49, D55, ws} from './kit';

const AT = ws(250.015 + D49 + D55);
// pfd.alaska.gov, "Summary of Dividend Applications & Payments" (data/alaska_pfd_amount_by_year.csv) + 2026 (pfd.alaska.gov, 21 Sep 2026)
const PFD: [number, number][] = [[1982, 1000], [1983, 386.15], [1984, 331.29], [1985, 404], [1986, 556.26], [1987, 708.19], [1988, 826.93], [1989, 873.16], [1990, 952.63], [1991, 931.34],
  [1992, 915.84], [1993, 949.46], [1994, 983.9], [1995, 990.3], [1996, 1130.68], [1997, 1296.54], [1998, 1540.88], [1999, 1769.84], [2000, 1963.86], [2001, 1850.28], [2002, 1540.76],
  [2003, 1107.56], [2004, 919.84], [2005, 845.76], [2006, 1106.96], [2007, 1654], [2008, 2069], [2009, 1305], [2010, 1281], [2011, 1174], [2012, 878], [2013, 900], [2014, 1884],
  [2015, 2072], [2016, 1022], [2017, 1100], [2018, 1600], [2019, 1606], [2020, 992], [2021, 1114], [2022, 3284], [2023, 1312], [2024, 1702], [2025, 1000], [2026, 1200]];
const RELIEF: Record<number, string> = {2022: 'incl. $662 one-off energy relief', 2026: 'incl. $200 energy relief'};
const REBATE_2008 = 1200;                                   // Alaska Resource Rebate, paid on top of the 2008 dividend
const P = {l: 230, r: 1590, t: 300, b: 800}, YMAX = 3500;   // year labels end above y 880
// APFC: audited total fund balance $91.9 bn at 30 Jun 2026 (APFC press release, 2 Sep 2026). World labour income 2024 (estimate):
// ILOSTAT labour income share of GDP, World, 2024 = 52.5% (SDG_1041_NOC_RT_A) x World Bank world GDP 2024 ≈ $111.3 tn = ≈ $58.4 tn.
const APF = 91.9e9, LABOUR = 0.525 * 111.3e12, NSQ = Math.round(LABOUR / APF);    // 636 squares
// 14 Dec note 10 (D6): the area is BANKNOTE ENGRAVING (guilloche), not an oil slick: the dividend is money. Two families of
// fine sine lines in counter-phase (they interlace into the lens mesh of a note's lathe work), each line's amplitude swelling
// along x like a rope border, plus one rosette (sixteen phase-shifted polar sine curves) low in the area. Hairlines in the
// line's own steel, fading toward the baseline; the payments line stays clean on top.
const guilloche = () => {
  const out: string[] = [], W = P.r - P.l, H = P.b - P.t + 20;
  for (let fam = 0; fam < 2; fam++) for (let i = 0; i * 13 < H; i++) {
    const y0 = P.t - 10 + i * 13, ph = fam * Math.PI + i * 0.42;
    let d = '';
    for (let k = 0; k <= 340; k++) { const xx = P.l + (k / 340) * W, u = (xx - P.l) / W;
      const A = 9 + 4 * Math.sin(u * Math.PI * 7 + i * 0.25);
      d += (k ? 'L' : 'M') + xx.toFixed(1) + ' ' + (y0 + A * Math.sin(u * W / 64 * 2 * Math.PI + ph)).toFixed(1); }
    out.push(d);
  }
  return out;
};
const rosette = (cx: number, cy: number, R: number) => {
  const out: string[] = [];
  for (let j = 0; j < 14; j++) { let d = ''; const ph = (j / 14) * 2 * Math.PI;     // one period of the 14-lobe wave: a wreath
    for (let k = 0; k <= 720; k++) { const th = (k / 720) * 2 * Math.PI, r = R * (0.74 + 0.16 * Math.sin(14 * th + ph) + 0.06 * Math.sin(42 * th - 3 * ph));
      d += (k ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ' ' + (cy + r * Math.sin(th)).toFixed(1); }
    out.push(d + 'Z'); }
  for (let j = 0; j < 10; j++) { let d = ''; const ph = (j / 10) * 2 * Math.PI;       // the inner rosette: 9 lobes, interlaced
    for (let k = 0; k <= 480; k++) { const th = (k / 480) * 2 * Math.PI, r = R * 0.46 * (0.66 + 0.3 * Math.sin(9 * th + ph));
      d += (k ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ' ' + (cy + r * Math.sin(th)).toFixed(1); }
    out.push(d + 'Z'); }
  return out;
};
const G = {cols: 36, cell: 24, gap: 4, x: 456, y: 300};      // 18 rows: y 300 -> 804; labels above and below end by y 840

export const Pfd: React.FC = () => {
  const t = useT(AT);
  const RC = [P.l + (P.r - P.l) * 18 / 44, P.b - 128, 118];   // the medallion: centred under 2000, the area's tallest early stretch
  const engr = useMemo(guilloche, []), rose = useMemo(() => rosette(RC[0], RC[1], RC[2]), []); // eslint-disable-line
  const cBooms = cue('L59', 'booms'), cBusts = cue('L59', 'busts'), cAI = cue('L59', 'dividend', 3) - 0.48, cSame = cue('L59', 'same', 1), cRes = cue('L59', 'resource'), cLarger = cue('L59', 'larger');
  const N = PFD.length, x = (i: number) => P.l + (i / (N - 1)) * (P.r - P.l), y = (v: number) => P.b - (v / YMAX) * (P.b - P.t);
  const draw = (N - 1) * smooth(u01(t, AT + 0.1, cBooms + 0.3));      // years drawn so far (continuous)
  const out = smooth(u01(t, cAI, cAI + 0.6)), zIn = smooth(u01(t, cAI + 0.3, cAI + 0.9));
  const hi = PFD.reduce((m, p, i) => (p[1] > PFD[m][1] ? i : m), 0), lo = PFD.reduce((m, p, i) => (p[1] < PFD[m][1] ? i : m), 0);
  const a = (s0: number, d = 0.4) => smooth(u01(t, s0, s0 + d));
  let d = ''; for (let i = 0; i <= Math.floor(draw); i++) d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(PFD[i][1]).toFixed(1);
  if (draw < N - 1) { const i = Math.floor(draw), f = draw - i; d += 'L' + (x(i) + (x(i + 1) - x(i)) * f).toFixed(1) + ' ' + (y(PFD[i][1]) + (y(PFD[i + 1][1]) - y(PFD[i][1])) * f).toFixed(1); }
  const i08 = PFD.findIndex((p) => p[0] === 2008);
  // the squares: the first (Alaska's whole fund) on "same way"; the rest fill on "resource … larger"
  const fill = 1 + (NSQ - 1) * Math.pow(smooth(u01(t, cRes - 0.1, cLarger + 0.9)), 1.4);
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {[0, 1000, 2000, 3000].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={y(v)} y2={y(v)} stroke={MIST} strokeWidth={v ? 0.6 : 1.2} opacity={v ? 0.3 : 0.8} />
          <text x={P.l - 14} y={y(v) + 7} fill={MIST} fontSize={20} textAnchor="end" fontFamily="IBM Plex Mono">${v.toLocaleString('en-US')}</text></g>)}
        {PFD.map(([yr], i) => (yr % 4 === 2 || yr === 2026) && <text key={yr} x={x(i)} y={P.b + 34} fill={yr === 2026 ? WHITE : MIST} fontSize={18} textAnchor="middle" fontFamily="IBM Plex Mono">{yr}</text>)}
        <defs>
          <linearGradient id="pfdBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B1F26" /><stop offset="0.5" stopColor="#0C0E12" /><stop offset="1" stopColor="#050607" /></linearGradient>
          <linearGradient id="pfdEngrFade" gradientUnits="userSpaceOnUse" x1={0} y1={P.t} x2={0} y2={P.b}><stop offset="0" stopColor="#FFF" stopOpacity={1} /><stop offset="0.6" stopColor="#FFF" stopOpacity={0.62} /><stop offset="1" stopColor="#FFF" stopOpacity={0.25} /></linearGradient>
          <mask id="pfdEngrMask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><rect x={0} y={0} width={1920} height={1080} fill="url(#pfdEngrFade)" /></mask>
        </defs>
        {draw > 0.05 && (() => { const xe = draw >= N - 1 ? x(N - 1) : x(Math.floor(draw)) + (x(Math.floor(draw) + 1) - x(Math.floor(draw))) * (draw - Math.floor(draw)); const area = d + `L${xe.toFixed(1)} ${P.b}L${x(0)} ${P.b}Z`;
          const look = String((getInputProps() as {pfdLook?: string}).pfdLook ?? 'gold');
          if (look === 'gold') return <><defs><linearGradient id="pfdGold" gradientUnits="userSpaceOnUse" x1={0} y1={P.t} x2={0} y2={P.b}>
              <stop offset="0" stopColor="#F2C77A" stopOpacity={0.95} /><stop offset="0.55" stopColor="#B8803A" stopOpacity={0.75} /><stop offset="1" stopColor="#3A2510" stopOpacity={0.55} /></linearGradient></defs>
            <path d={area} fill="url(#pfdGold)" />
            <clipPath id="pfdArea"><path d={area} /></clipPath>
            <g clipPath="url(#pfdArea)" stroke="#FFE6B8" strokeWidth={0.7} opacity={0.35}>{Array.from({length: 110}, (_, k) => <line key={k} x1={P.l} x2={P.r} y1={P.b - k * 4.6} y2={P.b - k * 4.6} />)}</g>
            {[1000, 2000, 3000].map((v) => <line key={v} x1={P.l} x2={P.r} y1={y(v)} y2={y(v)} stroke="#000" strokeWidth={0.8} opacity={0.25} />)}</>;
          if (look === 'bills') return <><path d={area} fill="#1A1C17" />
            <clipPath id="pfdArea"><path d={area} /></clipPath>
            <g clipPath="url(#pfdArea)">{Array.from({length: 125}, (_, k) => { const yy = P.b - k * 4; const off = (Math.sin(k * 12.9898) * 43758.5453) % 1; return <rect key={k} x={P.l + off * 6} y={yy - 3.2} width={P.r - P.l} height={3.2} fill={k % 9 === 0 ? '#C9CFB4' : k % 2 ? '#A7B091' : '#8E977A'} opacity={0.55 + 0.3 * Math.abs(off)} />; })}</g>
            {[1000, 2000, 3000].map((v) => <line key={v} x1={P.l} x2={P.r} y1={y(v)} y2={y(v)} stroke="#000" strokeWidth={0.8} opacity={0.3} />)}</>;
          return <><path d={area} fill="url(#pfdBase)" />
            <clipPath id="pfdArea"><path d={area} /></clipPath>
            <g clipPath="url(#pfdArea)" mask="url(#pfdEngrMask)" fill="none" stroke={STEEL} strokeWidth={0.9}>
              <g opacity={0.6}>{engr.map((p, i) => <path key={i} d={p} />)}</g>
              <circle cx={RC[0]} cy={RC[1]} r={RC[2] * 0.99} fill="#0E1015" stroke="none" />
              <circle cx={RC[0]} cy={RC[1]} r={RC[2] * 0.99} opacity={0.7} />
              <g opacity={0.75} strokeWidth={0.9}>{rose.map((p, i) => <path key={i} d={p} />)}</g></g>
            {[1000, 2000, 3000].map((v) => <line key={v} x1={P.l} x2={P.r} y1={y(v)} y2={y(v)} stroke={MIST} strokeWidth={0.6} opacity={0.22} />)}
</>; })()}
        <path d={d} fill="none" stroke={STEEL} strokeWidth={2.5} strokeLinejoin="round" />
        {PFD.map(([yr, v], i) => i <= draw && <circle key={yr} cx={x(i)} cy={y(v)} r={yr === 2026 ? 6 : 4.5} fill={yr === 2026 ? WHITE : STEEL} stroke="#000" strokeWidth={2} />)}
        {/* 2008: the one-off rebate paid on top (a separate payment, its own dot) */}
        {draw >= i08 && <g opacity={a(cBooms + 0.2)}><line x1={x(i08)} x2={x(i08)} y1={y(PFD[i08][1]) - 6} y2={y(PFD[i08][1] + REBATE_2008) + 6} stroke={STEEL} strokeWidth={1} />
          <circle cx={x(i08)} cy={y(PFD[i08][1] + REBATE_2008)} r={4.5} fill="none" stroke={STEEL} strokeWidth={1.6} /></g>}
        {/* booms and busts: the highest and the lowest payments ringed */}
        <circle cx={x(hi)} cy={y(PFD[hi][1])} r={13} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={a(cBooms)} />
        <circle cx={x(lo)} cy={y(PFD[lo][1])} r={13} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={a(cBusts)} />
      </svg>
      <Lab x={x(hi) - 22} y={y(PFD[hi][1]) - 16} t={`${PFD[hi][0]}: $${PFD[hi][1].toLocaleString('en-US')}`} size={24} c={WHITE} right o={a(cBooms)} />
      <Lab x={x(hi) - 22} y={y(PFD[hi][1]) + 14} t={RELIEF[2022]} size={18} mono c={MIST} right o={a(cBooms + 0.3)} />
      <Lab x={x(lo) + 22} y={y(PFD[lo][1]) + 10} t={`${PFD[lo][0]}: $${Math.round(PFD[lo][1])}`} size={24} c={WHITE} o={a(cBusts)} />
      <Lab x={x(i08) - 14} y={y(PFD[i08][1] + REBATE_2008) - 14} t="2008: + $1,200 one-off rebate" size={18} mono c={MIST} right o={a(cBooms + 0.2)} />
      <Lab x={P.r + 14} y={y(1200) - 14} t="2026: $1,200" size={18} mono c={WHITE} o={a(cBooms + 0.3)} />
      <Lab x={P.r + 14} y={y(1200) + 10} t={RELIEF[2026]} size={16} mono c={MIST} o={a(cBooms + 0.3)} />
      <Head t="Alaska's dividend" sub="US dollars per person, nominal · linear axis" />
      <Caption t="Alaska Permanent Fund Dividend, pfd.alaska.gov (payment per resident, 1982-2026). One-off energy payments marked." />
    </div>
    {zIn > 0 && <div style={{position: 'absolute', inset: 0, opacity: zIn}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="ingotE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6A25A" /><stop offset="0.5" stopColor={EMB.ember} /><stop offset="1" stopColor="#7A2A12" /></linearGradient>
          <linearGradient id="ingotS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E4E9EF" /><stop offset="0.5" stopColor={STEEL} /><stop offset="1" stopColor="#4A5260" /></linearGradient></defs>
        {Array.from({length: NSQ}, (_, i) => { const cx = i % G.cols, cy = Math.floor(i / G.cols), on = smooth(u01(fill - i, 0, 1)); if (on <= 0) return null;
          // sparkle (#37): money counted out as metal. Each square is a small cast ingot in the old colours (the fund in steel, the
          // world's labour income in ember-gold), lit from the top left with a bevelled top face
          const X = G.x + cx * (G.cell + G.gap), Y = G.y + cy * (G.cell + G.gap);
          return <g key={i} opacity={i === 0 ? 1 : 0.95 * on}><rect x={X} y={Y} width={G.cell} height={G.cell} rx={2} fill={i === 0 ? 'url(#ingotS)' : 'url(#ingotE)'} />
            <rect x={X + 3} y={Y + 3} width={G.cell - 6} height={G.cell - 9} rx={1.5} fill="#FFFFFF" opacity={0.13} />
            <rect x={X} y={Y + G.cell - 3} width={G.cell} height={3} fill="#000" opacity={0.35} /></g>; })}
        <rect x={G.x - 5} y={G.y - 5} width={G.cell + 10} height={G.cell + 10} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={a(cSame)} />
      </svg>
      <div style={{position: 'absolute', left: G.x, top: G.y - 64, fontFamily: F_MACHINE, fontSize: 22, color: WHITE, opacity: a(cSame)}}>
        <span style={{display: 'inline-block', width: 16, height: 16, background: STEEL, marginRight: 10, verticalAlign: -2}} />1 square = the whole Alaska Permanent Fund<span style={{color: MIST}}> · $91.9 billion (30 June 2026)</span></div>
      <div style={{position: 'absolute', left: G.x, top: G.y + 18 * (G.cell + G.gap) + 8, width: 1200, fontFamily: F_MACHINE, fontSize: 22, color: WHITE, opacity: a(cRes)}}>
        <span style={{display: 'inline-block', width: 16, height: 16, background: EMB.ember, marginRight: 10, verticalAlign: -2}} />{Math.round(fill)} squares = the world's labour income, one year<span style={{color: MIST}}> · about $58 trillion (2024, estimate)</span></div>
      <Caption t="Fund: Alaska Permanent Fund Corporation, audited fund balance, 30 June 2026. Labour income: ILO labour income share 2024 (52.5%) × World Bank world GDP 2024 ($111.3 trillion), estimate." since={t - cAI - 0.3} />
    </div>}
  </AbsoluteFill>;
};
