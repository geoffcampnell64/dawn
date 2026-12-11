"""Film climate simulation v2 (Review 5, N65): gross CO2 by sector, removal, CO2 concentration and temperature, 2025-2045.

    python3 tools/climate/sim_v2.py [--write]

A post-processing layer on the wargame v5 film run (Pact, run 4316), like the labour layer: it reads the run's own drivers
(world electricity, build clock tau, heavy-industry new-process share, carbon removal, SAI level) and recomputes emissions with
a sector model that starts exactly on the measured 2025 value (Global Carbon Budget 2025, incl. land use: 43.35 Gt). It does not
feed back into the wargame odds. Assumptions and sources: docs/climate_sim_v2.md (every constant below is tagged there).
--write: data/climate_sim_v2.csv (quarterly) + patches motion/src/p6/data/climate.json (sim, temp_sim) and p7/data/climate.json (sim).
"""
import glob, gzip, json, os, sys
import numpy as np, pandas as pd
from scipy.interpolate import PchipInterpolator

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RUN = 4316
Y0, Y1 = 2025, 2045

# ---------- measured anchors ----------
EM = pd.read_csv(os.path.join(ROOT, 'data/co2_emissions_incl_land_use_world_gcp.csv'))          # GCB 2025, Gt CO2 incl. land use
PPM = pd.read_csv(os.path.join(ROOT, 'data/co2_ppm_mauna_loa_noaa.csv'), comment='#')            # NOAA annual means
E2025 = float(EM[EM.year == 2025].gt_co2.iloc[0])                                                  # 43.347
FOSSIL2025 = 38.995                                                                                # GCB 2025 fossil + cement
LUC2025 = E2025 - FOSSIL2025                                                                       # 4.35

# 2025 sector split of fossil CO2 (A1-A4 in docs/climate_sim_v2.md)
POWER0 = 14.6        # Ember Global Electricity Review 2025: power-sector CO2 2024 14.6 Gt
TRANS0 = 8.2         # IEA: transport ~8 Gt (road ~75%)
IND0 = 9.6           # IEA: industry direct energy + process (cement) ~9-9.5 Gt
OTHER0 = FOSSIL2025 - POWER0 - TRANS0 - IND0                                                       # buildings, fugitive, other: ~6.6

# power (A5-A8)
D2025 = 31500.0      # TWh world generation 2025 (Ember: 30,850 TWh in 2024, +~3%)
CLEAN_SH0 = 0.41     # Ember: clean 40.9% of 2024 generation
ADD0 = 1000.0        # TWh/yr clean generation added in 2025 (Ember: ~900-1,000 TWh/yr in 2024)
ADD_G = 0.12        # growth of that floor a year (IEA Renewables 2024: additions keep growing ~10-15%/yr to 2030)
# G_PRE = 0.15         # growth of clean additions a year before robot-built industry (2015-24 solar additions grew ~25%/yr)
# G_POST = 0.42        # after robot-built factories (run's tau >= 2031.75): factories build factories
CLEAN_CAP = 0.97
INTENS0 = POWER0 / (D2025 * (1 - CLEAN_SH0))                                                       # Gt per TWh fossil (= 0.79 t/MWh)
INTENS_DECL = 0.025  # coal -> gas in the fossil mix (new plants for data centres are mostly gas turbines)

# industry, transport, other (A9-A12)
IND_GROWTH = 0.020   # heavy output a year: rebuilding the world's industry with cheap energy (2000-2024 ~2.5%/yr)
TRANS_GROWTH = 0.015
OTHER_DECL = 0.985
LUC_DECL = 0.20      # Gt a year from LUC_FROM (robotic forestry, less clearing), floor 1.5
LUC_FROM = 2029.0

_RUN = None
def run_drivers():
    global _RUN
    if _RUN is not None: return _RUN
    cols = ['run_id', 'quarter', 'tau', 'elec', 'ind_share', 'cdr', 'sai', 'emis', 'ppm']
    fs = sorted(glob.glob(os.path.join(ROOT, 'data/wargame/v5/data/timeseries_Pact_*.csv.gz')))
    r = pd.concat(pd.read_csv(f, usecols=cols) for f in fs)
    r = r[r.run_id == RUN].copy()
    r['x'] = r.quarter.str[:4].astype(int) + (r.quarter.str[-1].astype(int)) * 0.25                 # end of quarter
    _RUN = r.sort_values('x').reset_index(drop=True); return _RUN

def interp_run(r, col, x, v2025=None):
    xs, vs = r.x.values, r[col].values
    if v2025 is not None: xs, vs = np.r_[2025.0, xs], np.r_[v2025, vs]
    return np.interp(x, xs, vs)

EV_PATH = {2026: 0.04, 2030: 0.12, 2035: 0.40, 2040: 0.70, 2045: 0.85}        # wargame params.EV_PATH (on tau)
def ev_share(tau):
    k = sorted(EV_PATH); return np.interp(tau, k, [EV_PATH[i] for i in k])

def logistic(t, a, b, mid, w): return a + (b - a) / (1 + np.exp(-(t - mid) / w))

def smooth_run(r, col, years, v2025, knots=(2030, 2035, 2040, 2045)):
    """the run's quarterly series is jumpy (crash quarters, build-clock steps): use its values at five-year knots, joined
    monotone (PCHIP in log space), with the measured 2025 value as the first knot"""
    kx = np.r_[2025.0, knots]; kv = np.r_[v2025, interp_run(r, col, np.array(knots, float))]
    return np.exp(PchipInterpolator(kx, np.log(kv))(years))

# clean share of generation (A6): logistic, 41% in 2025 (Ember) -> CLEAN_CAP; the midpoint and width carry the
# robot-built factory ramp (the run's build clock reaches robot-built industry, tau 2031.75, in early 2033)
CLEAN_MID, CLEAN_W = 2035.8, 1.3

def emissions(r, years):
    D = smooth_run(r, 'elec', years, D2025 / 8766) * 8766                                   # TWh a year
    sh = logistic(years, 0, 1, CLEAN_MID, CLEAN_W)
    sh = CLEAN_SH0 + (CLEAN_CAP - CLEAN_SH0) * (sh - sh[0]) / (1 - sh[0])
    # floor: clean additions never fall below today's ~1,000 TWh a year, growing ADD_G a year (A5)
    floor = D2025 * CLEAN_SH0 + ADD0 * ((1 + ADD_G) ** (years - 2025) - 1) / np.log(1 + ADD_G)
    sh = np.minimum(CLEAN_CAP, np.maximum(sh, floor / D))
    fos = D * (1 - sh)
    power = fos * INTENS0 * (1 - INTENS_DECL) ** (years - 2025)                             # TWh x Gt/TWh
    ish = smooth_run(r, 'ind_share', years, 0.025)                                          # heavy output on new processes
    ind = IND0 * (1 + IND_GROWTH) ** (years - 2025) * (1 - 0.9 * (ish - 0.025))
    ev = logistic(years, 0.03, 0.85, 2036.0, 3.0); ev = ev - ev[0] + 0.03                    # EV share of the road fleet
    trans = TRANS0 * (1 + TRANS_GROWTH) ** (years - 2025) * (0.25 + 0.75 * (1 - 0.9 * (ev - 0.03)))
    other = OTHER0 * (1 - 0.5 * np.clip((years - 2031) / 12, 0, 1)) * OTHER_DECL ** np.maximum(0, years - 2030)
    luc = np.maximum(1.5, LUC2025 - LUC_DECL * np.maximum(0, years - LUC_FROM))
    return dict(D=D, C=D * sh, fos=fos, power=power, ind=ind, trans=trans, other=other, luc=luc, gross=power + ind + trans + other + luc)

# ---------- the film path (A1-A4): activity x carbon intensity (Kaya), fossil + industry; land use apart ----------
# activity = energy services (electricity, heat, motion, materials). Growth G0 today (IEA: world energy demand +2.2% in 2024),
# rising to G1 as cheap energy, AI data centres and robot-built factories pull demand up (Jevons rebound), ramped 2026-2032.
# Time is in instants; a year's measured total sits at mid-year (2025 -> 2025.5 = T_A), where the simulation starts.
T_A = 2025.5
G0, G1, G_RAMP = 0.014, 0.0246, (2026.0, 2032.0)
# intensity: CO2 per unit of activity falls K0 a year as today (EI Statistical Review: ~0.7%/yr 2015-24), plus the switch to
# clean supply built by robot-built industry, a logistic (midpoint SW_MID, width SW_W) that removes up to SW_MAX of it.
K0 = 0.007
# Path B (chosen by Geoff, 11 Dec): G0/G1 and the switch fitted (Nelder-Mead) so gross emissions rise for the first years, level off in
# the early-to-mid 2030s and net emissions reach ~15 Gt at the end of 2040 (path A, steeper, kept CO2's peak in 2039). docs/climate_sim_v2.md.
SW_MID, SW_W, SW_MAX = 2039.49, 1.80, 0.858   # path B (Geoff, 11 Dec): the gentler fall
def fossil_path(years):
    t = np.asarray(years, float)
    u = np.clip((t - G_RAMP[0]) / (G_RAMP[1] - G_RAMP[0]), 0, 1); u = u * u * (3 - 2 * u)
    g = G0 + (G1 - G0) * u
    tt = np.linspace(T_A, t.max(), 4001); uu = np.clip((tt - G_RAMP[0]) / (G_RAMP[1] - G_RAMP[0]), 0, 1); uu = uu * uu * (3 - 2 * uu)
    lnA = np.interp(t, tt, np.r_[0, np.cumsum((G0 + (G1 - G0) * uu)[:-1] * np.diff(tt))])
    L = lambda x: 1 / (1 + np.exp(-(x - SW_MID) / SW_W))
    sw = SW_MAX * (L(t) - L(T_A)) / (1 - L(T_A))
    return FOSSIL2025 * np.exp(lnA) * np.exp(-K0 * (t - T_A)) * (1 - sw), g, sw
def luc_path(years):
    return np.maximum(1.5, LUC2025 - LUC_DECL * np.maximum(0, np.asarray(years, float) - LUC_FROM))

# ---------- carbon cycle (A13): Joos et al. 2013 impulse response, scaled on the measured record ----------
JA = [0.2173, 0.2240, 0.2824, 0.2763]; JT = [np.inf, 394.4, 36.54, 4.304]
GT_PER_PPM = 7.8
CC_MULT = 1.0        # ensemble: carbon-cycle response x0.95-1.05
def irf(t): return JA[0] + sum(JA[i] * np.exp(-t / JT[i]) for i in range(1, 4))

def concentration(xq, rate_q):
    """xq: quarterly grid (instants) from 2025.0; rate_q: Gt/yr net at those instants. Returns ppm at xq (trend, no season)."""
    hy, he = EM.year.values.astype(float), EM.gt_co2.values
    # emissions as pulses: history one per year at Y+0.5, the simulation one per quarter
    hx = hy + 0.5; he_ppm = he / GT_PER_PPM
    m = hy <= 2024                                                                 # history to the end of 2024, then half of 2025
    px = np.r_[hx[m], 2025.25, xq + 0.125]; pe = np.r_[he_ppm[m], 0.5 * E2025 / GT_PER_PPM, rate_q * 0.25 / GT_PER_PPM]
    def pert(x):
        x = np.atleast_1d(np.asarray(x, float)); d = x[:, None] - px[None, :]
        return np.where(d > 0, pe[None, :] * irf(np.maximum(d, 0)), 0).sum(1)
    # scale: the IRF on its own runs ~7% fast over 2000-2025; fit s on the measured growth, offset on 2025.5
    obs = PPM.set_index('year')['mean']
    r25, r00 = pert([2025.5, 2000.5])
    s = (obs[2025] - obs[2000]) / (r25 - r00)
    off = obs[2025] - s * r25
    res = off + s * pert(xq)
    return res[0] + (res - res[0]) * CC_MULT, s, off      # ensemble: the rise after mid-2025 scaled, the start kept

# ---------- temperature (A14-A17): two-box energy balance from today's state ----------
EB = dict(C=8.0, Cd=100.0, lam=1.31, gam=0.9, T0=1.39, rate0=0.027)
def forcing_parts(x, ppm, fossil_ratio):
    f_co2 = 5.35 * np.log(ppm / 278.0)
    f_oth = 1.60 + 0.012 * (x - T_A) - 0.25 * (1 - fossil_ratio)              # CH4, N2O, halocarbons, O3, land albedo...
    f_aer = -0.90 * fossil_ratio * 0.98 ** (x - T_A)                            # tropospheric aerosol, falls with coal/oil burning
    return f_co2, f_oth, f_aer

def temperature(xq, ppm, fossil_ratio, sai):
    C, Cd, lam, gam = EB['C'], EB['Cd'], EB['lam'], EB['gam']
    F0 = sum(forcing_parts(T_A, float(ppm[0]), 1.0))
    T = EB['T0']; Td = T - (F0 - lam * T - C * EB['rate0']) / gam
    out = []
    for i, x in enumerate(xq):
        dt = 0.25 if i else 0.0
        fc, fo, fa = forcing_parts(x, ppm[i], fossil_ratio[i])
        Fn = fc + fo + fa
        out.append((x, T, Td, Fn))
        if i + 1 < len(xq):
            dT = (Fn - lam * T - gam * (T - Td)) / C; dTd = gam * (T - Td) / Cd
            T, Td = T + 0.25 * dT, Td + 0.25 * dTd
    Tn = np.array([o[1] for o in out])
    # with SAI: the same model; at full scale the releases cancel the warming tendency (held flat), ramping in with the run's level
    T, Td = EB['T0'], out[0][2]; Ts, Fs = [], []
    for i, x in enumerate(xq):
        fc, fo, fa = forcing_parts(x, ppm[i], fossil_ratio[i]); F = fc + fo + fa
        need = max(0.0, F - lam * T - gam * (T - Td))                            # forcing that still warms the surface
        fsai = -sai[i] * need
        Ts.append(T); Fs.append(fsai)
        if i + 1 < len(xq):
            dT = (F + fsai - lam * T - gam * (T - Td)) / C; dTd = gam * (T - Td) / Cd
            T, Td = T + 0.25 * dT, Td + 0.25 * dTd
    return Tn, np.array(Ts), np.array(Fs)

def simulate():
    r = run_drivers()
    Y = np.arange(T_A, Y1 + 0.5 + 1e-6, 1.0)                                    # mid-years 2025.5 ... 2045.5
    e = emissions(r, Y - 0.5)                                                     # sector cross-check (docs table)
    fossil, _, _ = fossil_path(Y); gross = fossil + luc_path(Y)                  # = 43.35 at 2025.5 by construction
    xq = np.arange(T_A, Y1 + 0.5 + 1e-6, 0.25)
    # smooth between the yearly values; the measured 2021-2024 totals (at mid-year) set the slope where they meet
    hist = EM[(EM.year >= 2021) & (EM.year <= 2024)]
    gq = PchipInterpolator(np.r_[hist.year.values + 0.5, Y], np.r_[hist.gt_co2.values, gross])(xq)
    fq = PchipInterpolator(Y, fossil)(xq)
    cdr = interp_run(r, 'cdr', xq, 0.0)
    net = gq - cdr
    ppm, s, off = concentration(xq, net)
    sai = interp_run(r, 'sai', xq, 0.0)
    Tn, Ts, Fs = temperature(xq, ppm, fq / fossil[0], sai)
    return dict(Y=Y, e=e, gross_y=gross, xq=xq, gross=gq, cdr=cdr, net=net, ppm=ppm, sai=sai, Tn=Tn, Ts=Ts, Fsai=Fs, s=s, off=off)

def summary(S):
    xq, g, n, p = S['xq'], S['gross'], S['net'], S['ppm']
    Y, gy = S['Y'], S['gross_y']
    ip = int(np.argmax(gy)); kp = int(np.argmax(p))
    at = lambda arr, x: float(np.interp(x, xq, arr))
    ipq = int(np.argmax(g))
    return dict(peak_year=int(Y[ip]), peak=float(gy[ip]), peak_x=float(xq[ipq]), gross2040=at(g, 2040.5), net2040=at(n, 2040.5), net2040end=at(n, 2041.0), gross2040end=at(g, 2041.0),
                cdr2040end=at(S['cdr'], 2041.0), ppm_peak=float(p[kp]), ppm_peak_x=float(xq[kp]), T2040n=at(S['Tn'], 2041.0), T2040s=at(S['Ts'], 2041.0), scale=float(S['s']))

def ensemble(n=100, seed=7):
    """the range band: n runs varying the uncertain pieces; returns p10/p90 per quarter of gross, net, ppm, T without/with SAI"""
    g = globals(); keep = {k: g[k] for k in ['G1', 'SW_MID', 'SW_W', 'SW_MAX', 'CC_MULT']}; lam0 = EB['lam']
    rng = np.random.default_rng(seed); R = {k: [] for k in ['gross', 'net', 'ppm', 'Tn', 'Ts']}
    for _ in range(n):
        g['G1'] = rng.uniform(0.020, 0.029); g['SW_MID'] = keep['SW_MID'] + rng.normal(0, 0.7); g['SW_W'] = rng.uniform(1.4, 2.2)
        g['SW_MAX'] = rng.uniform(0.80, 0.90); g['CC_MULT'] = rng.uniform(0.95, 1.05); EB['lam'] = rng.uniform(1.1, 1.5)
        S = simulate()
        for k in R: R[k].append(S[k])
    g.update(keep); EB['lam'] = lam0
    return {k: np.percentile(np.array(v), [10, 90], axis=0) for k, v in R.items()}

def write(S):
    xq = S['xq']; k = xq <= 2045.5 + 1e-9
    df = pd.DataFrame({'t': xq[k], 'gross_Gt': S['gross'][k].round(3), 'removal_Gt': S['cdr'][k].round(3), 'net_Gt': S['net'][k].round(3),
                       'ppm': S['ppm'][k].round(2), 'T_noSAI_C': S['Tn'][k].round(3), 'T_SAI_C': S['Ts'][k].round(3), 'sai_level': S['sai'][k].round(3),
                       'F_sai_Wm2': S['Fsai'][k].round(3)})
    B = ensemble()
    for key, col in [('gross', 'gross'), ('net', 'net'), ('ppm', 'ppm'), ('Tn', 'T_noSAI'), ('Ts', 'T_SAI')]:
        df[col + '_p10'] = B[key][0][k].round(3); df[col + '_p90'] = B[key][1][k].round(3)
    df.to_csv(os.path.join(ROOT, 'data/climate_sim_v2.csv'), index=False)
    j = df[df.t <= 2041.0 + 1e-9]
    # P6: [q, net, removal, ppm, gross] with q = t - 0.25 (Charts.tsx adds the quarter back); temp_sim: [t, T without SAI, T with SAI, SAI level]
    for rel, fn in [('motion/src/p6/data/climate.json', None), ('motion/src/p7/data/climate.json', None)]:
        f = os.path.join(ROOT, rel); d = json.load(open(f))
        if 'p6' in rel:
            d['sim'] = [[round(t - 0.25, 2), n, r, p, g] for t, n, r, p, g in zip(j.t, j.net_Gt, j.removal_Gt, j.ppm, j.gross_Gt)]
            d['temp_sim'] = [[t, a, b, c] for t, a, b, c in zip(j.t, j.T_noSAI_C, j.T_SAI_C, j.sai_level)]
            # range band (p10/p90 of the ensemble): [t, net lo, net hi, gross lo, gross hi, ppm lo, ppm hi] and [t, Tn lo, Tn hi, Ts lo, Ts hi]
            d['sim_band'] = [list(r) for r in zip(j.t, j.net_p10, j.net_p90, j.gross_p10, j.gross_p90, j.ppm_p10, j.ppm_p90)]
            d['temp_band'] = [list(r) for r in zip(j.t, j.T_noSAI_p10, j.T_noSAI_p90, j.T_SAI_p10, j.T_SAI_p90)]
        else:
            d['sim'] = [[round(t - 0.25, 2), p] for t, p in zip(j.t, j.ppm)]
        json.dump(d, open(f, 'w'), separators=(',', ':')); print('patched', rel)
    print('wrote data/climate_sim_v2.csv')

if __name__ == '__main__':
    S = simulate()
    if '--write' in sys.argv: write(S)
    for i, y in enumerate(S['Y']):
        e = S['e']; print(int(y), ' '.join(f'{k} {e[k][i]:6.2f}' for k in ['power', 'ind', 'trans', 'other', 'luc']), f'gross {S["gross_y"][i]:6.2f} clean {e["C"][i]/e["D"][i]:.2f}')
    for x in np.arange(T_A, 2045.6, 1.0):
        i = int(round((x - T_A) * 4)); print(f'{x:.0f} net {S["net"][i]:6.2f} cdr {S["cdr"][i]:5.2f} ppm {S["ppm"][i]:6.1f} Tno {S["Tn"][i]:.2f} Tsai {S["Ts"][i]:.2f} Fsai {S["Fsai"][i]:.2f}')
    print({k: round(v, 3) for k, v in summary(S).items()})
