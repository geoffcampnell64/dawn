"""v5: run the model and write every per-run table, in resumable chunks.

    python export.py                                    # master seed 20261210, 10,000 runs per arm, all arms below
    python export.py --seed 777 --n 2000 --out ../data_seed777
Writes to --out (default ../data):
    parts/outcomes_<ARM>_<k>.csv.gz      one row per run (chunk k of --chunk runs); combined at the end into outcomes.csv.gz
    events_<ARM>_<k>.csv.gz               every card and process event; misuse rows carry deaths and damage ($ trillion)
    timeseries_<ARM>_<k>.csv.gz           (--ts-arms only) wide: run_id, arm, quarter, one column per series, end-of-quarter values
A chunk that already exists is skipped, so an interrupted export resumes. Runs are seeded per run, so chunking changes nothing.
"""
import argparse, os, glob, time, numpy as np, pandas as pd
import params as P
ap = argparse.ArgumentParser()
ap.add_argument('--seed', type=int, default=P.SEED)
ap.add_argument('--n', type=int, default=P.N_RUNS)
ap.add_argument('--chunk', type=int, default=2500)
ap.add_argument('--arms', nargs='+', default=['Pact', 'ACT', 'NOACT', 'ACT+R60', 'Pact+R60', 'NOACT+LDIV', 'NOACT+R60',
                                              'ACT-A1', 'ACT-A2', 'ACT-A3', 'ACT-A4', 'ACT-A5'])
ap.add_argument('--ts-arms', nargs='*', default=['Pact', 'ACT', 'NOACT'])
ap.add_argument('--no-events', action='store_true')
ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data'))
a = ap.parse_args()
P.SEED = a.seed
import model as M, outcomes as O
os.makedirs(os.path.join(a.out, 'parts'), exist_ok=True)
for arm in a.arms:
    for k, s in enumerate(range(0, a.n, a.chunk)):
        f = os.path.join(a.out, 'parts', f'outcomes_{arm}_{k}.csv.gz')
        if os.path.exists(f): continue
        t = time.time(); ids = np.arange(s, min(a.n, s + a.chunk))
        r = M.simulate(M.ARMS[arm], run_ids=ids, seed=a.seed, keep=True)
        if not a.no_events and arm in a.ts_arms:
            O.events(r, arm).to_csv(os.path.join(a.out, f'events_{arm}_{k}.csv.gz'), index=False, compression={'method': 'gzip', 'compresslevel': 6})
        if arm in a.ts_arms:
            O.timeseries(r, arm).to_csv(os.path.join(a.out, f'timeseries_{arm}_{k}.csv.gz'), index=False, float_format='%.7g',
                                        compression={'method': 'gzip', 'compresslevel': 6})
        O.build(r, arm, a.seed).to_csv(f + '.tmp', index=False, float_format='%.7g', compression='gzip')
        os.replace(f + '.tmp', f)
        print(f'{arm} chunk {k}: runs {ids[0]}-{ids[-1]} in {time.time() - t:.0f} s', flush=True)
parts = []
for arm in a.arms:
    parts += sorted(glob.glob(os.path.join(a.out, 'parts', f'outcomes_{arm}_*.csv.gz')), key=lambda p: int(p.rsplit('_', 1)[1].split('.')[0]))
out = pd.concat(pd.read_csv(p, keep_default_na=False, dtype={'run_seed': str}) for p in parts)
out.to_csv(os.path.join(a.out, 'outcomes.csv.gz'), index=False, compression='gzip')
print('wrote outcomes.csv.gz', len(out), 'rows')
