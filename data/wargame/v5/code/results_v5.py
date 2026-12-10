"""v5: every table for V5_RESULTS.md, from the exported CSVs alone.
    python results_v5.py [data_dir]     writes classes.csv, film_numbers.csv, medoids.csv, labour_summary.csv, aggregates.json"""
import sys, os, json, hashlib, numpy as np, pandas as pd
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
o = pd.read_csv(os.path.join(D, 'outcomes.csv.gz'), keep_default_na=False, na_values=[''], dtype={'run_seed': str}, low_memory=False)
for c in o.columns:
    if not pd.api.types.is_numeric_dtype(o[c]): o[c] = o[c].fillna('').astype(str)
ARMS = list(dict.fromkeys(o.arm))
qy = lambda s: s.map(lambda x: np.nan if (x == '' or (isinstance(x, float) and np.isnan(x))) else int(x[:4]) + (int(x[-1]) - 1) * 0.25)
# ---- 1. classes ----
rows = []
for arm in ARMS:
    X = o[o.arm == arm]; n = len(X)
    for win, sfx in (('2045', ''), ('2040', '_2040')):
        for opt in 'ABCD':
            c = X[f'class_{opt}{sfx}']
            row = dict(arm=arm, window=win, option=opt, n=n)
            for k, nm in (('went well', 'well'), ('fell short', 'short'), ('badly wrong', 'bad')):
                p = (c == k).mean(); row[nm] = round(100 * p, 2); row[nm + '_se'] = round(100 * np.sqrt(p * (1 - p) / n), 2)
            rows.append(row)
C = pd.DataFrame(rows); C.to_csv(os.path.join(D, 'classes.csv'), index=False)
# ---- 2. medoids ----
FEAT = lambda S: pd.DataFrame({'si': S.si_year, 'treaty': qy(S.treaty_q).fillna(2046.5), 'dividend': qy(S.dividend_start_q).fillna(2046.5),
    'tau40': S.build_clock_2040, 'logai': np.log(S.ai_power_gw_2040), 'ppm40': S.co2_ppm_2040, 'cdr40': S.carbon_removal_gt_2040,
    'conc40': S.concern_2040, 'da40': S.deaths_averted_rate_2040_m, 'ind40': S.industry_new_process_share_2040, 'pq40': S.post_quantum_share_2040,
    'cards': S.cards_drawn, 'crashes': S.crashes_n, 'taiwan': S.taiwan_crises_n, 'conc31': S.concern_2031Q1, 'emis40': S.net_emissions_gt_2040})
def medoid(S):
    F = FEAT(S); med = F.median(); iqr = F.quantile(.75) - F.quantile(.25); iqr[iqr == 0] = 1
    sc = ((F - med) / iqr).abs().sum(axis=1); return int(S.run_id.loc[sc.idxmin()])
MED = {}; mrows = []
KEYS = ['si_year', 'treaty_q', 'dividend_start_q', 'sai_start_q', 'class_B', 'first_failure_q', 'first_failure_type', 'first_bad_q_B', 'first_bad_type_B']
SER = ['build_clock', 'compute_h100e', 'ai_power_gw', 'world_electricity_tw', 'net_emissions_gt', 'carbon_removal_gt', 'co2_ppm']
LAB = ['cubes_2030', 'cubes_2040', 'cubes_2045', 'thinking_crossover', 'physical_crossover', 'robots_m_2035', 'robots_m_2040', 'robots_m_2045',
       'solar_share_2030', 'solar_share_2035', 'solar_share_2040', 'solar_share_2045']
for arm in ARMS:
    X = o[o.arm == arm]
    for kind, S in (('typical good run (went well)', X[X.class_B == 'went well']), ('typical run (all runs)', X)):
        if len(S) < 5: continue
        mi = medoid(S); m = X[X.run_id == mi].iloc[0]; MED[(arm, kind)] = mi
        r = dict(arm=arm, kind=kind, run_id=mi, run_seed=m.run_seed, **{k: m[k] for k in KEYS})
        for s_ in SER:
            for y in (2030, 2035, 2040, 2045): r[f'{s_}_{y}'] = m[f'{s_}_{y}']
        for k in LAB + ['co2_ppm_peak', 'co2_ppm_peak_q', 'compute_x_2040_vs_2027Q1', 'deaths_averted_cum_2027_2040_m', 'deaths_averted_rate_2040_m',
                        'cubes_2030_v4conv', 'cubes_cal2030_total', 'solar_build_x_2040', 'concern_2040', 'concern_2045']: r[k] = m[k]
        mrows.append(r)
MD = pd.DataFrame(mrows); MD.to_csv(os.path.join(D, 'medoids.csv'), index=False)
# ---- 3. labour distributions ----
lrows = []
for arm in ('Pact', 'ACT', 'NOACT'):
    X = o[o.arm == arm]
    for k in LAB + ['cubes_2030_v4conv', 'cubes_cal2030_total', 'solar_build_x_2040']:
        v = X[k].astype(float); lrows.append(dict(arm=arm, series=k, p10=v.quantile(.1), p50=v.median(), p90=v.quantile(.9),
                                                    share_nan=v.isna().mean()))
LS = pd.DataFrame(lrows); LS.to_csv(os.path.join(D, 'labour_summary.csv'), index=False, float_format='%.4g')
# ---- 4. film numbers ----
F = []
def add(line, what, value, note=''): F.append(dict(line=line, what=what, value=value, note=note))
pc = lambda x: round(100 * float(x), 1)
for arm in ('Pact', 'ACT', 'NOACT'):
    X = o[o.arm == arm]
    for win, sfx in (('2045', ''), ('2040', '_2040')):
        add('L1', f'{arm} badly wrong % (option B, to {win})', pc((X[f'class_B{sfx}'] == 'badly wrong').mean()))
        add('L1', f'{arm} went well % (to {win})', pc((X[f'class_B{sfx}'] == 'went well').mean()))
    for w in ('2040', '2045'):
        add('L41', f'{arm} loss of control any time to {w} %', pc(X[f'loc_any_{w}'].mean()))
        add('L41', f'{arm} loss of control in takeoff window [SI-1,SI+3) to {w} %', pc(X[f'loc_in_takeoff_window_{w}'].mean()))
    for opt in 'AB':
        bad = X[X[f'class_{opt}'] == 'badly wrong']
        add('L135', f'{arm} bad runs (opt {opt}): first bad event in takeoff window %', pc(bad[f'first_bad_in_takeoff_window_{opt}'].mean()))
        vc = bad[f'first_bad_type_{opt}'].value_counts(normalize=True)
        add('L135', f'{arm} bad runs (opt {opt}): most common first bad event', f'{vc.index[0]} {pc(vc.iloc[0])}%; next {vc.index[1]} {pc(vc.iloc[1])}%')
        bad40 = X[X[f'class_B_2040'] == 'badly wrong'] if opt == 'B' else None
        if bad40 is not None:
            add('L135', f'{arm} bad runs to 2040 (opt B): first bad in takeoff window %', pc(bad40['first_bad_in_takeoff_window_B_2040'].mean()))
            vc = bad40['first_bad_type_B_2040'].value_counts(normalize=True)
            add('L135', f'{arm} bad runs to 2040 (opt B): most common first bad event', f'{vc.index[0]} {pc(vc.iloc[0])}%')
    dq = qy(X.dividend_start_q)
    add('L49-61/L137', f'{arm} dividend started before 2030 %', pc((dq < 2030).mean()))
    add('L49-61/L137', f'{arm} median dividend start', float(np.nanmedian(dq)) if dq.notna().any() else 'never')
    sq = qy(X.sai_start_q)
    add('L129', f'{arm} SAI compact started by end 2036 / ever (to 2045) %', f'{pc((sq < 2037).mean())} / {pc(sq.notna().mean())}')
    add('L129', f'{arm} median SAI start (runs that start)', float(np.nanmedian(sq)) if sq.notna().any() else '')
    add('L129', f'{arm} SAI termination shock %', pc((X.sai_termination_q != '').mean()))
    for k, nm in (('build_clock_2040', 'build clock 2040Q4'), ('world_electricity_tw_2040', 'world electricity 2040 TW'),
                  ('compute_x_2040_vs_2027Q1', 'compute x 2040/2027Q1'), ('co2_ppm_peak', 'CO2 peak ppm'),
                  ('co2_ppm_peak_to_2040', 'CO2 peak to 2040 ppm'), ('net_emissions_gt_2040', 'net emissions 2040 Gt'),
                  ('carbon_removal_gt_2040', 'removal 2040 Gt/yr'), ('deaths_averted_cum_2027_2040_m', 'deaths averted 2027-40 M')):
        v = X[k].astype(float); add('L91/L133', f'{arm} {nm} p10/p50/p90', f'{v.quantile(.1):.4g} / {v.median():.4g} / {v.quantile(.9):.4g}')
FN = pd.DataFrame(F); FN.to_csv(os.path.join(D, 'film_numbers.csv'), index=False)
# ---- 5. aggregates for verify.py ----
agg = {'classes': {f"{r.arm}|{r.window}|{r.option}": [r.well, r.short, r.bad] for r in C.itertuples()},
       'medoids': {f'{a}|{k}': v for (a, k), v in MED.items()},
       'class_hash': {arm: hashlib.md5(''.join(o[o.arm == arm][[f'class_{x}' for x in 'ABCD']].to_numpy().ravel()).encode()).hexdigest() for arm in ARMS}}
json.dump(agg, open(os.path.join(D, 'aggregates.json'), 'w'), indent=1)
pd.set_option('display.width', 250); pd.set_option('display.max_columns', 40); pd.set_option('display.max_rows', 400)
print(C[C.option == 'B'].to_string(index=False)); print(FN.to_string(index=False)); print(MD.T.to_string())
