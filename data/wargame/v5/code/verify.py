"""v5: reproduce the stored v5 aggregates from the master seed, and check that single runs reproduce on their own.
    python verify.py [data_dir]          (about 1 minute)
1. Re-simulates every arm in aggregates.json (10,000 runs, seed in params.py) and compares the class shares (all arms, both windows,
   options A-D) and an md5 of every run's four class labels with ../data/aggregates.json. Must be IDENTICAL.
2. Re-simulates each stored typical run (medoid) ALONE (simulate(run_ids=[i])) and compares its row with outcomes.csv.gz.
"""
import sys, os, json, hashlib, numpy as np, pandas as pd
import params as P, model as M, classes as K, outcomes as O
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
agg = json.load(open(os.path.join(D, 'aggregates.json')))
arms = list(dict.fromkeys(k.split('|')[0] for k in agg['classes']))
CLS = np.array(['went well', 'fell short', 'badly wrong']); bad = []
for arm in arms:
    r = M.simulate(M.ARMS[arm], n=P.N_RUNS, keep=False)
    labs = {}
    for win in ('2045', '2040'):
        for opt in 'ABCD':
            c = K.classify(r, opt, win)['cls']
            got = [round(100 * float((c == k).mean()), 2) for k in (0, 1, 2)]
            if got != agg['classes'][f'{arm}|{win}|{opt}']: bad.append(f'{arm} {win} {opt}: {got} vs {agg["classes"][f"{arm}|{win}|{opt}"]}')
            if win == '2045': labs[opt] = CLS[c]
    h = hashlib.md5(''.join(np.column_stack([labs[o] for o in 'ABCD']).ravel()).encode()).hexdigest()
    ok = h == agg['class_hash'][arm]; bad += [] if ok else [f'{arm} class hash']
    print(f'{arm:11s} went well / fell short / badly wrong (option B, to 2045): {agg["classes"][f"{arm}|2045|B"]}  {"IDENTICAL" if ok else "DIFFERS"}')
o = pd.read_csv(os.path.join(D, 'outcomes.csv.gz'), dtype={'run_seed': str}, keep_default_na=False, low_memory=False)
for key, rid in agg['medoids'].items():
    arm = key.split('|')[0]
    r = M.simulate(M.ARMS[arm], run_ids=[rid], keep=True); row = O.build(r, arm, P.SEED).iloc[0]
    st = o[(o.arm == arm) & (o.run_id == rid)].iloc[0]
    cols = ['run_seed', 'class_A', 'class_B', 'class_C', 'class_D', 'first_failure_q', 'dividend_start_q', 'treaty_q', 'sai_start_q']
    diff = [c for c in cols if str(row[c]) != str(st[c])]
    diff += [c for c in ('si_year', 'world_electricity_tw_2040', 'co2_ppm_peak', 'cubes_2040', 'robots_m_2040') if not np.isclose(float(row[c]), float(st[c]), rtol=1e-5)]
    print(f'single run {arm} {rid} ({key.split("|")[1]}): {"REPRODUCES" if not diff else "DIFFERS " + str(diff)}')
    bad += [f'{key} {diff}'] if diff else []
print('ALL IDENTICAL' if not bad else 'DIFFERENCES: ' + '; '.join(bad)); sys.exit(1 if bad else 0)
