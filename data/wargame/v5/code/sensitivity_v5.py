"""v5 sensitivity: one change at a time against the v5 baseline (10,000 runs per arm, same per-run seeds), plus a stability check
at a second master seed. Writes ../data/sensitivity.csv and ../data/stability.csv.   python sensitivity_v5.py [n]"""
import sys, os, copy, numpy as np, pandas as pd
import params as P, model as M, classes as K
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10000
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
SAVE = {k: copy.deepcopy(getattr(P, k)) for k in ['CONCERN', 'MORATORIUM_SAFETY', 'BUILD_RECENTRE', 'CARD_WAR_CONSEQUENCES', 'MISUSE_WAR',
        'MISUSE_CONCERN', 'SAI', 'DIVIDEND_IN_TEST4', 'DIVIDEND', 'LEVERS', 'PACT_DIVIDEND_START', 'SEED']}
def reset():
    for k, v in SAVE.items(): setattr(P, k, copy.deepcopy(v))
def v4like():
    P.DIVIDEND_IN_TEST4 = (True, ''); P.MORATORIUM_SAFETY['on'] = False; P.BUILD_RECENTRE['on'] = False
    P.CARD_WAR_CONSEQUENCES = (False, ''); P.MISUSE_WAR = dict(p_cat=0.0, p_big=0.0); P.MISUSE_CONCERN = dict(cat=0.0, big=0.0); P.SAI['on'] = False
VARIANTS = [
 ('v5 baseline', lambda: None),
 ('dividend counted twice (v4 rule: test 4 needs a dividend by 2035)', lambda: setattr(P, 'DIVIDEND_IN_TEST4', (True, ''))),
 ('dividend weight on concern 25 -> 15', lambda: P.CONCERN.update(div_w=15.0)),
 ('dividend weight on concern 25 -> 0 (off)', lambda: P.CONCERN.update(div_w=0.0)),
 ('concern rebase off (baseline 45 -> 50)', lambda: P.CONCERN.update(base=50.0)),
 ('moratorium safety effect off', lambda: P.MORATORIUM_SAFETY.update(on=False)),
 ('moratorium safety doubled (control x0.5, misuse x0.7)', lambda: P.MORATORIUM_SAFETY.update(control=0.5, misuse=0.7)),
 ('build-out recentring off (scale 1.0)', lambda: P.BUILD_RECENTRE.update(on=False)),
 ('build-out: round 3 spine on calendar time is the median (scale 1.3551)', lambda: P.BUILD_RECENTRE.update(scale=P.BUILD_RECENTRE['scale_spine'])),
 ('card-started wars without consequences (v4 bug kept)', lambda: setattr(P, 'CARD_WAR_CONSEQUENCES', (False, ''))),
 ('misuse never triggers war', lambda: setattr(P, 'MISUSE_WAR', dict(p_cat=0.0, p_big=0.0))),
 ('planned SAI pathway off', lambda: P.SAI.update(on=False)),
 ('Pact dividend starts 2028.0', lambda: P.set_pact_dividend_start(2028.0)),
 ('Pact dividend starts 2029.0', lambda: P.set_pact_dividend_start(2029.0)),
 ('Pact dividend starts 2030.5', lambda: P.set_pact_dividend_start(2030.5)),
 ('Pact dividend starts 2032.0', lambda: P.set_pact_dividend_start(2032.0)),
 ('all v5 model changes off (v4 rules, new seed, 2040 window = v4 comparison)', v4like),
]
ARMS = ['Pact', 'ACT', 'NOACT']
def shares(r, opt, win):
    c = K.classify(r, opt, win)['cls']; return [round(100 * float((c == k).mean()), 2) for k in (0, 1, 2)]
rows = []
for name, f in VARIANTS:
    for arm in ARMS:
        if name.startswith('Pact dividend') and arm != 'Pact': continue
        reset(); f(); r = M.simulate(M.ARMS[arm], n=n, keep=False)
        a40, w40 = K.loc_window(r, M.Q40)
        row = dict(variant=name, arm=arm, n=n)
        for win in ('2045', '2040'):
            for opt in ('B', 'A'):
                w, s, b = shares(r, opt, win); row.update({f'well_{opt}_{win}': w, f'short_{opt}_{win}': s, f'bad_{opt}_{win}': b})
        row['all_tests_pass_2045'] = round(100 * float(r['all9'].mean()), 2); row['loc_to_2040'] = round(100 * float(a40.mean()), 2)
        row['median_tau_2040'] = round(float(np.median(r['H']['tau'][M.Q40])), 3)
        rows.append(row); print(name, arm, row['well_B_2045'], row['short_B_2045'], row['bad_B_2045'], '| 2040 A:', row['well_A_2040'], row['short_A_2040'], row['bad_A_2040'], flush=True)
reset()
pd.DataFrame(rows).to_csv(os.path.join(D, 'sensitivity.csv'), index=False)
# ---- stability: a second master seed, 2,000 runs ----
st = []
for seed, nn in ((P.SEED, n), (777, 2000)):
    for arm in ARMS:
        r = M.simulate(M.ARMS[arm], n=nn, keep=False, seed=seed); a40, w40 = K.loc_window(r, M.Q40)
        row = dict(seed=seed, n=nn, arm=arm)
        for win in ('2045', '2040'):
            w, s, b = shares(r, 'B', win); row.update({f'well_B_{win}': w, f'short_B_{win}': s, f'bad_B_{win}': b})
        row['loc_to_2040'] = round(100 * float(a40.mean()), 2); row['loc_window_to_2040'] = round(100 * float(w40.mean()), 2)
        st.append(row)
pd.DataFrame(st).to_csv(os.path.join(D, 'stability.csv'), index=False); print(pd.DataFrame(st).to_string(index=False))
