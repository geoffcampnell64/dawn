"""v5 -> the film's data files (same columns as the v4 files, which are kept as *_v4.csv).

    python film_export.py [run_id]          (default 4316 = Pact typical run that went well, option B; Geoff, 10 Dec 2026)

Writes, in Dawn/data/:
    wargame_medoid_quarterly.csv   one row per quarter 2027Q1-2045Q4, end-of-quarter values of the film run (year_quarter 2040.75 = end of 2040)
    wargame_labour_by_year.csv     1 Jan values 2027-2045 from the v5 labour layer (labour.py; ramp on the run's own SI year, robots on its build clock)
    wargame_bands_quarterly.csv    s10/s50/s90 across the Pact runs that went well (option B, to 2045; the medoid's own set) + the film run
Then `node motion/scripts/build-data.mjs` turns these into motion/src/data/*.json and the Part data files.
"""
import os, sys, glob, numpy as np, pandas as pd
import params as P, labour as LB, model as M
L = P.LABOUR
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', 'data'); OUT = os.path.join(HERE, '..', '..', '..')
RUN = int(sys.argv[1]) if len(sys.argv) > 1 else 4316
ARM = 'Pact'
COLS = ['run_id', 'quarter', 'tau', 'ai_gw', 'compute', 'eng', 'elec', 'emis', 'ppm', 'cdr', 'ind_share', 'deaths_averted']

oc = pd.read_csv(os.path.join(D, 'outcomes.csv.gz'), usecols=['run_id', 'arm', 'class_B', 'si_year'], keep_default_na=False)
oc = oc[oc.arm == ARM]
good = set(oc[oc.class_B == 'went well'].run_id)
si = float(oc[oc.run_id == RUN].si_year.iloc[0])
ts = pd.concat(pd.read_csv(f, usecols=COLS) for f in sorted(glob.glob(os.path.join(D, f'timeseries_{ARM}_*.csv.gz'))))
ts['yq'] = ts.quarter.str[:4].astype(int) + (ts.quarter.str[-1].astype(int) - 1) * 0.25
r = ts[ts.run_id == RUN].sort_values('yq').reset_index(drop=True)
assert len(r) == 76, len(r)

# ---- medoid quarterly (v4 columns) ----
q = pd.DataFrame({'year_quarter': r.yq})
q['world_electricity_TW'] = r.elec.round(3)
q['ai_power_TW'] = (r.ai_gw / 1000).round(3)
q['ai_share_pct'] = (r.ai_gw / 1000 / r.elec * 100).round(1)
q['compute_H100e'] = r.compute.round(0).astype('int64')
q['compute_multiple_vs_2027'] = (r.compute / r.compute.iloc[0]).round(1)
q['net_CO2_Gt'] = r.emis.round(2)
q['carbon_removal_Gt'] = r.cdr.round(3)
q['CO2_ppm'] = r.ppm.round(2)                                  # 2 dp so the peak quarter is unique (v4: 1 dp)
q['deaths_averted_M_per_yr'] = r.deaths_averted.round(3)
q['heavy_industry_new_process_pct'] = (r.ind_share * 100).round(1)
q['year_quarter'] = q.year_quarter.map(lambda v: f'{v:g}')
q.to_csv(os.path.join(OUT, 'wargame_medoid_quarterly.csv'), index=False)

# ---- labour by year (1 Jan values; v5 convention: end of (Y-1)Q4 = 1 Jan Y) ----
years = r.yq.values
tq = np.concatenate([[years[0]], years + 0.25])
E = np.concatenate([[M.engineers(np.array([2027.0]))[0]], r.eng.values])
TAU = np.maximum.accumulate(np.concatenate([[2027.0], r.tau.values]))
Y = np.arange(2027, 2046).astype(float)
eng_at = np.exp(np.interp(Y, tq, np.log(E)))
mach = eng_at * L['hours_per_eng'] / (1 + np.exp(-(Y - si) / L['ramp_width'])) / 1e12
Rr = L['robot_r0'] * np.exp(LB.G_cal(LB.t_of_tau34(np.interp(Y, tq, TAU))))
eff = L['robot_eff0'] + (1 - L['robot_eff0']) * np.minimum(1, (Y - 2027) / 13)
hum = LB.human(Y)
lab = pd.DataFrame({'year': Y.astype(int),
                    'human_thinking_Thr': [f'{v:.3f}' for v in hum * L['think_share']],
                    'human_physical_Thr': [f'{v:.3f}' for v in hum * (1 - L['think_share'])],
                    'machine_thinking_Thr': [f'{v:.4g}' for v in mach],
                    'robot_physical_Thr': [f'{v:.3f}' for v in Rr],
                    'robot_fleet_millions': [f'{v:.1f}' for v in Rr * 1e12 / (L['robot_hours'] * eff) / 1e6]})
lab.to_csv(os.path.join(OUT, 'wargame_labour_by_year.csv'), index=False)

# ---- bands across the Pact runs that went well ----
g = ts[ts.run_id.isin(good)]
rows = []
for k in ['emis', 'elec', 'ai_gw', 'ind_share', 'deaths_averted', 'ppm', 'compute', 'cdr']:
    pv = g.pivot(index='yq', columns='run_id', values=k)
    s = np.percentile(pv.values, [10, 50, 90], axis=1)
    for i, yq in enumerate(pv.index):
        rows.append((k, f'{yq:g}', *(float(f'{v:.7g}') for v in s[:, i]), float(f'{r[k].iloc[i]:.7g}')))
pd.DataFrame(rows, columns=['series', 'year_quarter', 's10', 's50', 's90', 'medoid']).to_csv(os.path.join(OUT, 'wargame_bands_quarterly.csv'), index=False)

# ---- checks against docs/wargame_review/V5_RESULTS.md ----
e40 = r[r.yq == 2040.75].iloc[0]; pk = r.ppm.idxmax()
print(f'run {RUN} (SI {si}), {len(good)} good runs')
print(f'2040 end: elec {e40.elec:.2f} TW, AI {e40.ai_gw / 1000 / e40.elec * 100:.1f}%, compute x{e40.compute / r.compute.iloc[0]:,.0f}, '
      f'net CO2 {e40.emis:.2f}, removal {e40.cdr:.2f}, ppm {e40.ppm:.2f}; peak {r.ppm.max():.2f} at {r.quarter[pk]}')
print(f'cubes 1 Jan 2030 {mach[3]:.1f}, 2040 {mach[13]:,.0f}; robots 2035 {lab.robot_fleet_millions[8]} M, 2040 {lab.robot_fleet_millions[13]} M')
T = np.arange(2027, 2036, 0.01); mT = np.exp(np.interp(T, tq, np.log(E))) * L['hours_per_eng'] / (1 + np.exp(-(T - si) / L['ramp_width'])) / 1e12
print(f'thinking crossover {T[np.argmax(mT > L["think_share"] * LB.human(T))]:.2f}')
T = np.arange(2027, 2046, 0.01); RT = L['robot_r0'] * np.exp(LB.G_cal(LB.t_of_tau34(np.interp(T, tq, TAU))))
print(f'physical crossover {T[np.argmax(RT > (1 - L["think_share"]) * LB.human(T))]:.2f}')
