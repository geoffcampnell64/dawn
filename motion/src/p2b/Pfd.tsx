// P2-045+046 · L59 "Since 1982, Alaska has paid every resident a yearly share of its oil wealth, through booms and busts …
// on a resource far larger than Alaska's oil." (span 216.5 -> 228.4). One continuous chart.
// Bars build year by year from 1982 (nominal USD per person, pfd.alaska.gov), steel = money. One-off energy payments are
// marked: 2008 (a $1,200 Alaska Resource Rebate paid on top, dashed), 2022 ($662 energy relief, inside the bar), 2026 ($200
// energy relief, inside). The payoff holds. Then the zoom-out, in one unit (US dollars) on one linear axis: the whole
// Alaska Permanent Fund against one year of the world's labour income.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F_MACHINE} from '../lib/theme';
import {Caption, EMB, Head, Lab, MIST, STEEL, WHITE, cue, smooth, snap, u01, useT, D49, D55} from './kit';

const AT = 250.015 + D49 + D55;
// pfd.alaska.gov, "Summary of Dividend Applications & Payments" (data/alaska_pfd_amount_by_year.csv) + 2026 (pfd.alaska.gov, 21 Sep 2026)
const PFD: [number, number][] = [[1982, 1000], [1983, 386.15], [1984, 331.29], [1985, 404], [1986, 556.26], [1987, 708.19], [1988, 826.93], [1989, 873.16], [1990, 952.63], [1991, 931.34],
  [1992, 915.84], [1993, 949.46], [1994, 983.9], [1995, 990.3], [1996, 1130.68], [1997, 1296.54], [1998, 1540.88], [1999, 1769.84], [2000, 1963.86], [2001, 1850.28], [2002, 1540.76],
  [2003, 1107.56], [2004, 919.84], [2005, 845.76], [2006, 1106.96], [2007, 1654], [2008, 2069], [2009, 1305], [2010, 1281], [2011, 1174], [2012, 878], [2013, 900], [2014, 1884],
  [2015, 2072], [2016, 1022], [2017, 1100], [2018, 1600], [2019, 1606], [2020, 992], [2021, 1114], [2022, 3284], [2023, 1312], [2024, 1702], [2025, 1000], [2026, 1200]];
const ONEOFF: Record<number, {v: number; on: boolean; t: string}> = {2008: {v: 1200, on: true, t: '+ $1,200 one-off energy rebate'}, 2022: {v: 662, on: false, t: 'incl. $662 one-off energy relief'}, 2026: {v: 200, on: false, t: '2026: $1,200 incl. $200 energy relief'}};
const P = {l: 230, r: 1680, t: 300, b: 840}, YMAX = 3500;   // G9 (11 Dec (2)): base raised 60 px, year labels end above y 880
// APFC: audited total fund balance $91.9 bn at 30 Jun 2026 (APFC press release, 2 Sep 2026). World labour income 2024 (estimate):
// ILOSTAT labour income share of GDP, World, 2024 = 52.5% (SDG_1041_NOC_RT_A) x World Bank world GDP 2024 ≈ $111.3 tn = ≈ $58.4 tn.
const APF = 91.9e9, LABOUR = 0.525 * 111.3e12;

export const Pfd: React.FC = () => {
  const t = useT(AT);
  const cBooms = cue('L59', 'booms'), cAI = cue('L59', 'dividend', 3) - 0.48, cRes = cue('L59', 'resource'), cLarger = cue('L59', 'larger');
  const bw = (P.r - P.l) / PFD.length;
  const y = (v: number) => P.b - (v / YMAX) * (P.b - P.t);
  const build = u01(t, AT + 0.1, cBooms - 0.2), ann = smooth(u01(t, cBooms + 0.2, cBooms + 0.7));
  const out = smooth(u01(t, cAI, cAI + 0.6));                 // the PFD chart leaves
  const zIn = smooth(u01(t, cAI + 0.3, cAI + 0.9));           // the comparison arrives
  const zoom = smooth(u01(t, cRes - 0.2, cLarger + 0.3));     // the axis zooms out from $100 bn to $60 tn
  const axMax = 100e9 + (60e12 - 100e9) * zoom;
  const bh = (v: number) => Math.min(1, v / axMax) * 520;
  const ZB = 810;                                             // G9: the comparison's base (was 880); labels under it end above y 880
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {[0, 1000, 2000, 3000].map((v) => <g key={v}><line x1={P.l} x2={P.r} y1={y(v)} y2={y(v)} stroke={MIST} strokeWidth={v ? 0.6 : 1.2} opacity={v ? 0.35 : 0.8} />
          <text x={P.l - 14} y={y(v) + 7} fill={MIST} fontSize={20} textAnchor="end" fontFamily="IBM Plex Mono">${v.toLocaleString('en-US')}</text></g>)}
        {PFD.map(([yr, v], i) => {
          const k = snap(u01(build * PFD.length - i, 0, 1)); if (k <= 0) return null;
          const x = P.l + i * bw + bw * 0.16, w = bw * 0.68, o = ONEOFF[yr];
          return <g key={yr}>
            <rect x={x} y={y(v * k)} width={w} height={P.b - y(v * k)} fill={STEEL} opacity={yr === 2026 ? 1 : 0.88} />
            {o && o.on && <rect x={x} y={y((v + o.v) * k)} width={w} height={y(v * k) - y((v + o.v) * k)} fill="none" stroke={STEEL} strokeWidth={1.5} strokeDasharray="4 3" opacity={ann} />}
            {o && !o.on && <line x1={x - 2} x2={x + w + 2} y1={y((v - o.v) * k)} y2={y((v - o.v) * k)} stroke="#000" strokeWidth={2} opacity={ann} />}
            {(yr % 4 === 2 || yr === 2026) && <text x={x + w / 2} y={P.b + 32} fill={yr === 2026 ? WHITE : MIST} fontSize={18} textAnchor="middle" fontFamily="IBM Plex Mono">{yr}</text>}
          </g>;
        })}
      </svg>
      <Lab x={P.l + 26 * bw - 6} y={y(3269) - 4} t={ONEOFF[2008].t} size={20} mono c={WHITE} o={ann} right />
      <Lab x={P.l + 40 * bw - 6} y={y(3284) - 4} t={ONEOFF[2022].t} size={20} mono c={WHITE} o={ann} right />
      <Lab x={P.r + 6} y={y(1200) - 62} t="2026: $1,200" size={18} mono c={WHITE} o={ann} />
      <Lab x={P.r + 6} y={y(1200) - 38} t="incl. $200 relief" size={18} mono c={MIST} o={ann} />
      <Lab x={P.l + 20} y={P.t - 60} t="paid to every resident, every year since 1982" size={30} o={smooth(u01(t, AT + 0.3, AT + 0.8))} />
      <Head t="Alaska's dividend" sub="US dollars per person, nominal · linear axis" />
      <Caption t="Alaska Permanent Fund Dividend, pfd.alaska.gov (payment per resident, 1982-2026). One-off energy payments marked." />
    </div>
    {zIn > 0 && <div style={{position: 'absolute', inset: 0, opacity: zIn}}>
      <Head t="A far larger resource" sub="US dollars · one linear axis, zooming out" />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <line x1={300} x2={1700} y1={ZB} y2={ZB} stroke={MIST} strokeWidth={1.2} />
        <rect x={520} y={ZB - bh(APF)} width={260} height={Math.max(2, bh(APF))} fill={STEEL} />
        {(() => { const off = LABOUR > axMax, h = off ? ZB : bh(LABOUR); return <g opacity={smooth(u01(t, cRes - 0.4, cRes))}><rect x={1140} y={ZB - h} width={260} height={h} fill={EMB.ember} opacity={0.9} />{off && <text x={1270} y={60} fill={WHITE} fontSize={22} textAnchor="middle" fontFamily="IBM Plex Mono">↑ off the scale</text>}</g>; })()}
        <text x={300} y={ZB - 520 - 14} fill={MIST} fontSize={20} fontFamily="IBM Plex Mono">axis top: ${axMax >= 1e12 ? (axMax / 1e12).toFixed(1) + ' trillion' : (axMax / 1e9).toFixed(0) + ' billion'}</text>
      </svg>
      <div style={{position: 'absolute', left: 520, top: ZB + 10, width: 560, fontFamily: F_MACHINE, fontSize: 22, color: WHITE}}>Alaska Permanent Fund, all of it<br /><span style={{color: MIST}}>$91.9 billion (30 June 2026)</span></div>
      <div style={{position: 'absolute', left: 1140, top: ZB + 10, width: 600, fontFamily: F_MACHINE, fontSize: 22, color: WHITE, opacity: smooth(u01(t, cRes, cRes + 0.5))}}>the world's labour income, one year<br /><span style={{color: MIST}}>about $58 trillion (2024, estimate)</span></div>
      <Caption t="Fund: Alaska Permanent Fund Corporation, audited fund balance, 30 June 2026. Labour income: ILO labour income share 2024 (52.5%) × World Bank world GDP 2024 ($111.3 trillion), estimate." />
    </div>}
  </AbsoluteFill>;
};
