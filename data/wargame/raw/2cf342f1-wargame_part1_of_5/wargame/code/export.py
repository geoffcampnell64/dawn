"""Run the simulation and write every per-run table.

    python export.py                                   # reproduces the original: seed 20261203, 4,000 runs, ACT and NOACT, 2027-2040
    python export.py --seed 12345 --n 10000            # a new run: any master seed, any number of runs per arm
    python export.py --end 2046 --out ../data_2045     # run on to 2045 Q4 (the nine tests are still judged on 2027-2040)
    python export.py --arms ACT NOACT ACT+LDIV         # any arm named in model.ARMS

Writes to --out (default ../data):
    outcomes.csv              one row per run per arm
    timeseries_<ARM>_part1.csv.gz, _part2.csv.gz   long format, split by series: run_id, arm, quarter, series, value (every quarter, every series)
    events_<ARM>.csv.gz       long format: every event card drawn, plus process events, with the test it broke (if any)
"""
import argparse, os, gzip, numpy as np, pandas as pd
import params as P

ap = argparse.ArgumentParser()
ap.add_argument('--seed', type=int, default=P.SEED)
ap.add_argument('--n', type=int, default=P.N_RUNS)
ap.add_argument('--end', type=float, default=P.END, help='first quarter NOT simulated; 2041.0 = run through 2040 Q4')
ap.add_argument('--arms', nargs='+', default=['ACT', 'NOACT'])
ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data'))
a = ap.parse_args()
P.SEED, P.N_RUNS, P.END = a.seed, a.n, a.end
import model as M                       # import after patching params so Q and YEARS follow --end
os.makedirs(a.out, exist_ok=True)

QL = [f"{int(y)}Q{i % 4 + 1}" for i, y in enumerate(M.YEARS)]
def qlab(q): return QL[q] if 0 <= q < len(QL) else ''
def ylab(y): return '' if np.isnan(y) else qlab(int(round((y - P.START) / P.DT)))
CID = [c['id'] for c in P.DECK]; CI = {c: i for i, c in enumerate(CID)}
MISUSE = ['C20', 'C21', 'C26', 'C27', 'C28', 'C29', 'C30', 'C31', 'C33', 'C39']     # cards that can break test 3
# Irreversibility classification (judgement, see README): tests 1, 3, 9 and a power seizure lock the outcome in;
# the rest describe bad states the world could, in principle, recover from after 2040. In the model itself every failure is final.
IRREV = {1: 'loss of control', 3: 'catastrophic misuse', 9: 'nuclear use'}
Q40 = M.Q40

def first_q(mask2d):            # (Q, n) bool -> first quarter index or -1
    any_ = mask2d.any(0); return np.where(any_, mask2d.argmax(0), -1)

rows = []
for arm in a.arms:
    r = M.simulate(M.ARMS[arm], n=a.n, keep=True)
    n, H, X, dr, cl = r['n'], r['H'], r['X'], r['drawn'], r['catlog']
    gq, gc = r['gq'], r['gcause'].astype(str)
    c35, c36 = dr[CI['C35']], cl[CI['C35']]
    seize = cl[CI['C36']]
    mis_att = dr[[CI[c] for c in MISUSE]].any(0); mis_cat = cl[[CI[c] for c in MISUSE]].any(0)
    nuke_q = gq[:, 8]
    conc = H['concern']
    df = pd.DataFrame({'run_id': np.arange(n), 'master_seed': a.seed, 'arm': arm})
    for g in range(9):
        df[f't{g+1}_pass'] = (~r['gfail'][:, g]).astype(int)
    for g in range(9):
        df[f't{g+1}_first_fail'] = [qlab(q) for q in gq[:, g]]
    for g in range(9):
        df[f't{g+1}_cause'] = gc[:, g]
    df['goes_well'] = r['all9'].astype(int)
    # first irreversible failure
    cand = np.full((n, 4), 10**6)
    for j, g in enumerate((1, 3, 9)):
        cand[:, j] = np.where(gq[:, g - 1] >= 0, gq[:, g - 1], 10**6)
    sq = first_q(seize); cand[:, 3] = np.where(sq >= 0, sq, 10**6)
    lab = np.array(['loss of control', 'catastrophic misuse', 'nuclear use', 'AI-enabled power seizure'])
    k = cand.argmin(1); has = cand.min(1) < 10**6
    df['first_irreversible_failure'] = np.where(has, lab[k], '')
    df['first_irreversible_q'] = [qlab(int(cand[i, k[i]])) if has[i] else '' for i in range(n)]
    # loss of control and warning shots
    df['loss_of_control_q'] = [qlab(q) for q in gq[:, 0]]
    df['loss_of_control_route'] = np.where(gq[:, 0] < 0, '', np.where(gc[:, 0] == 'C35', 'warning shot escalated (C35)', 'background hazard'))
    df['warning_shots_n'] = c35.sum(0)
    df['warning_shot_first_q'] = [qlab(q) for q in first_q(c35)]
    df['warning_shots_caught_n'] = (c35 & ~c36).sum(0)
    df['warning_shots_uncaught_n'] = c36.sum(0)
    # misuse
    df['misuse_attempts_n'] = dr[[CI[c] for c in MISUSE]].sum((0, 1))
    df['misuse_first_attempt_q'] = [qlab(q) for q in first_q(mis_att)]
    df['misuse_catastrophe_q'] = [qlab(q) for q in first_q(mis_cat)]
    df['misuse_catastrophe_card'] = np.where(gq[:, 2] >= 0, gc[:, 2], '')
    # war and nuclear use
    gw = first_q(X['gpwar_start'])
    df['great_power_war_q'] = [qlab(q) for q in gq[:, 1]]
    df['great_power_war_route'] = np.where(gq[:, 1] < 0, '', np.where(gc[:, 1] == 'great-power war', 'process (Taiwan / sabotage ladder / base hazard)', 'card ' + gc[:, 1]))
    df['war_nuclear'] = ((gq[:, 1] >= 0) & (gc[:, 8] == 'war->nuclear')).astype(int)
    df['war_non_nuclear'] = ((gq[:, 1] >= 0) & (gc[:, 8] != 'war->nuclear')).astype(int)
    df['nuclear_use_q'] = [qlab(q) for q in nuke_q]
    df['nuclear_use_route'] = np.where(nuke_q < 0, '', np.where(gc[:, 8] == 'war->nuclear', 'great-power war went nuclear', 'regional / false warning card ' + gc[:, 8]))
    df['taiwan_crises_n'] = r['tw_count'].astype(int)
    df['maim_peak_rung'] = r['maim_peak']
    # power seizure
    df['power_seizure_q'] = [qlab(q) for q in sq]
    df['power_grab_attempts_n'] = dr[CI['C36']].sum(0)
    # moratorium and public concern
    df['moratorium_first_q'] = [qlab(q) for q in first_q(X['mor_start'])]
    df['moratoria_n'] = X['mor_start'].sum(0)
    df['moratorium_years_total'] = np.round(r['mor_years'], 3)
    df['moratorium_longest_years'] = np.round(r['mor_max'], 3)
    df['concern_gt60_first_q'] = [qlab(q) for q in first_q(conc[:Q40 + 1] > 60)]
    df['concern_gt60_quarters'] = (conc[:Q40 + 1] > 60).sum(0)
    df['concern_2031Q1'] = np.round(conc[16], 3)
    df['concern_2040'] = np.round(conc[Q40], 3)
    # finance
    df['crash_first_q'] = [qlab(q) for q in first_q(X['crash'])]
    df['crashes_n'] = r['ncrash'].astype(int)
    df['financial_crisis_q'] = [qlab(q) for q in gq[:, 7]]
    df['financial_crisis_cause'] = gc[:, 7]
    # milestones
    df['si_year'] = np.round(r['si'], 4)
    df['treaty_q'] = [ylab(y) for y in r['treaty_y']]
    df['council_q'] = [ylab(y) for y in r['council_y']]
    df['dividend_start_q'] = [ylab(y) for y in r['div_y']]
    df['emissions_peak_year'] = r['peak_year']
    df['cards_drawn'] = dr[:, :Q40 + 1].sum((0, 1))
    # 2040 values (2040 Q4 state; rates are annualised)
    v = lambda k: H[k][Q40]
    df['build_clock_2040'] = v('tau'); df['compute_h100e_2040'] = v('compute'); df['ai_power_gw_2040'] = v('ai_gw')
    df['engineer_equivalents_2040'] = v('eng'); df['world_electricity_tw_2040'] = v('elec'); df['net_emissions_gt_2040'] = v('emis')
    df['carbon_removal_gt_2040'] = v('cdr'); df['co2_ppm_2040'] = v('ppm')
    df['co2_ppm_peak'] = H['ppm'][:Q40 + 1].max(0); df['co2_ppm_peak_q'] = [qlab(q) for q in H['ppm'][:Q40 + 1].argmax(0)]
    df['deaths_averted_rate_2040_m'] = v('deaths_averted')
    df['deaths_averted_cum_2027_2040_m'] = H['deaths_averted'][:Q40 + 1].sum(0) * P.DT
    df['industry_new_process_share_2040'] = v('ind_share'); df['post_quantum_share_2040'] = v('pq')
    rows.append(df)
    # ---- time series, long ----
    ser = list(H)
    half = (len(ser) + 1) // 2                     # two files per arm keep each under ~20 MB
    for part, chunk in ((1, ser[:half]), (2, ser[half:])):
      with gzip.open(os.path.join(a.out, f'timeseries_{arm}_part{part}.csv.gz'), 'wt', compresslevel=6) as f:
        f.write('run_id,arm,quarter,series,value\n')
        for s_ in chunk:
            vals = H[s_].astype(np.float64)
            for q in range(M.Q):
                col = vals[q]
                txt = '\n'.join(f'{i},{arm},{QL[q]},{s_},{x:.7g}' for i, x in enumerate(col))
                f.write(txt + '\n')
    # ---- events, long ----
    ev = []
    for ci, c in enumerate(CID):
        qq, ii = np.nonzero(dr[ci])
        hit = cl[ci][qq, ii]
        tests = ','.join(str(g) for g in sorted(P.DECK[ci]['cat']))
        ev.append(pd.DataFrame({'run_id': ii, 'arm': arm, 'quarter': [QL[q] for q in qq], 'event': c, 'broke_test': np.where(hit, tests, '')}))
    for k_, name in (('mor_start', 'MORATORIUM_START'), ('crash', 'MARKET_CRASH'), ('gpwar_start', 'GREAT_POWER_WAR_START')):
        qq, ii = np.nonzero(X[k_])
        ev.append(pd.DataFrame({'run_id': ii, 'arm': arm, 'quarter': [QL[q] for q in qq], 'event': name, 'broke_test': ''}))
    E = pd.concat(ev).sort_values(['run_id', 'quarter', 'event'], kind='stable')
    E.to_csv(os.path.join(a.out, f'events_{arm}.csv.gz'), index=False, compression={'method': 'gzip', 'compresslevel': 6})
    print(f'{arm}: {int(r["all9"].sum())} of {n} go well; wrote time series and events')

out = pd.concat(rows)
for c in out.columns:
    if out[c].dtype == np.float32 or out[c].dtype == np.float64: out[c] = out[c].astype(np.float64).map(lambda x: float(f'{x:.7g}'))
out.to_csv(os.path.join(a.out, 'outcomes.csv'), index=False)
print('wrote', os.path.join(a.out, 'outcomes.csv'))
