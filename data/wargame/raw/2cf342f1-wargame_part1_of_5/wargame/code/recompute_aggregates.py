"""Recompute every figure the film uses, from the exported CSVs alone (no model code needed).
    python recompute_aggregates.py [data_dir]      (default ../data)
"""
import sys, os, glob, numpy as np, pandas as pd
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
def TS():   # stream both ACT time-series files
    for fp in sorted(glob.glob(os.path.join(D, 'timeseries_ACT_part*.csv.gz'))):
        yield from pd.read_csv(fp, chunksize=2_000_000)
o = pd.read_csv(os.path.join(D, 'outcomes.csv'), keep_default_na=False, na_values=[])
A, N = o[o.arm == 'ACT'].set_index('run_id'), o[o.arm == 'NOACT'].set_index('run_id')
pct = lambda x: f'{100 * x:.1f}%'
NAMES = ['control', 'no great-power war', 'no catastrophic misuse', 'no seizure + dividend by 2035', 'build-out', 'climate',
         'no long moratorium + concern < 60 in 2040', 'no systemic financial crisis', 'no nuclear use']

print('1. OUTCOME COUNTS  (goes_well = all nine t*_pass equal 1)')
for nm, X in (('ACT', A), ('NOACT', N)):
    print(f'   {nm}: {X.goes_well.sum()} of {len(X)} go well ({pct(X.goes_well.mean())})')
print('\n2. FAILURE RATE PER TEST  (share of runs with t<k>_pass == 0; a run can fail several tests)')
for k in range(1, 10):
    print(f'   test {k} {NAMES[k-1]:45s} ACT {pct(1 - A[f"t{k}_pass"].mean()):>6s}   NOACT {pct(1 - N[f"t{k}_pass"].mean()):>6s}')
print('   film "45.5% moratorium or public concern" = ACT test 7;  "28.0% financial crisis" = ACT test 8')
print('   film "20.2% no dividend by 2035" = ACT runs whose FIRST recorded test-4 cause is "no dividend by 2035":',
      pct((A.t4_cause == 'no dividend by 2035').mean()),
      '(all ACT runs with no dividend by 2035, including those already failed by a seizure:',
      pct((A.dividend_start_q.replace('', '9999Q9') > '2035Q1').mean()) + ')')
print('\n3. L41 "racing runs failed at this point nearly half the time" = NOACT test 1 (loss of control):', pct(1 - N.t1_pass.mean()))
# ---- medoid ----
print('\n4. TYPICAL GOOD RUN (medoid)')
S = A[A.goes_well == 1].copy()
qy = lambda s: s.map(lambda x: 2041.5 if x == '' else int(x[:4]) + (int(x[-1]) - 1) * 0.25)
F = pd.DataFrame({'si': S.si_year, 'treaty': qy(S.treaty_q), 'dividend': qy(S.dividend_start_q), 'tau40': S.build_clock_2040,
                  'logai': np.log(S.ai_power_gw_2040), 'ppm40': S.co2_ppm_2040, 'cdr40': S.carbon_removal_gt_2040, 'conc40': S.concern_2040,
                  'da40': S.deaths_averted_rate_2040_m, 'ind40': S.industry_new_process_share_2040, 'pq40': S.post_quantum_share_2040,
                  'cards': S.cards_drawn, 'crashes': S.crashes_n, 'taiwan': S.taiwan_crises_n, 'conc31': S.concern_2031Q1, 'emis40': S.net_emissions_gt_2040})
med = F.median(); iqr = F.quantile(.75) - F.quantile(.25); iqr[iqr == 0] = 1
score = ((F - med) / iqr).abs().sum(axis=1); mi = int(score.idxmin())
print(f'   among the {len(S)} ACT runs that go well, minimise the sum over 16 outcome features of |value - median| / IQR')
print(f'   -> run_id {mi} (master seed {int(A.master_seed.iloc[0])}, n = {len(A)}). Its NOACT twin is NOACT run_id {mi} (same dice, no Pact).')
m = A.loc[mi]
print('\n5. MEDOID NUMBERS')
print(f'   compute 2040 / 2027Q1: see time series;  2040 Q4 compute = {m.compute_h100e_2040:.4g} H100e')
print(f'   world electricity 2040 Q4: {m.world_electricity_tw_2040:.2f} TW')
print(f'   CO2 peak: {m.co2_ppm_peak:.1f} ppm in {m.co2_ppm_peak_q}; 2040 Q4 {m.co2_ppm_2040:.1f}')
print(f'   carbon removal 2040 Q4: {m.carbon_removal_gt_2040:.2f} Gt/yr  (film says 4.5; 4.57 rounds to 4.6)')
print(f'   deaths averted, cumulative 2027-2040: {m.deaths_averted_cum_2027_2040_m:.1f} million (sum of quarterly annual rates x 0.25)')
ts = pd.concat(c[(c.run_id == mi) & c.series.isin(['compute', 'eng', 'treaty', 'dividend', 'war'])]
               for c in TS())
p = ts.pivot(index='quarter', columns='series', values='value')
print(f'   compute growth 2027Q1 -> 2040Q4: {p.compute["2040Q4"] / p.compute["2027Q1"]:.0f}x  (film: "about 2,000x")')
print('   engineer-equivalents (the model\'s only machine-labour series):', ', '.join(f'{q} {p.eng[q]:.3g}' for q in ('2028Q4', '2030Q1', '2030Q4', '2040Q4')))
print('   NOT REPRODUCIBLE FROM THE MODEL ALONE: "120 cube-units by 2030", "108,000 by 2040", thinking crossover "late 2028",')
print('   physical crossover "around 2041". They need a conversion (hours per engineer, human baseline, robot fleet) the model does not contain.')
# ---- running odds ----
print('\n6. ODDS SERIES (medoid run): P(go well | no test failed yet, and same treaty / dividend / Iran-war / post-SI state as the medoid)')
fq = A[[f't{k}_first_fail' for k in range(1, 10)]].replace('', '9999Q9').min(axis=1)
st = pd.concat(c[c.series.isin(['treaty', 'dividend', 'war'])] for c in TS())
st = st.pivot_table(index=['quarter', 'run_id'], columns='series', values='value')
for q in ['2027Q4', '2029Q4', '2031Q4', '2035Q4', '2040Q4']:
    y = int(q[:4]) + (int(q[-1]) - 1) * 0.25
    s = st.loc[q]; alive = fq > q
    same = alive & (s.treaty == s.treaty[mi]) & (s.dividend == s.dividend[mi]) & (s.war == s.war[mi]) & ((y >= A.si_year) == (y >= A.si_year[mi]))
    v = A.goes_well[same].mean() if same.sum() > 30 else A.goes_well[alive].mean()
    print(f'   {q}: {v:.3f}')
