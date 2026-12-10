#!/usr/bin/env python3
"""Per-run v5 outcomes for the film's run grids -> motion/src/data/wg5_runs.json.

Source: data/wargame/v5/data/outcomes.csv.gz (master seed 20261210, 10,000 runs per arm; columns per data/wargame/v5/README.md).
Classes: misuse option B (headline), judged to 2040 Q4 (class_B_2040). Loss of control: loc_any_2040.
Run k in every arm is the same seeded run (common random numbers), so grid position k is the same future in each arm.
  cls   one char per run: w = went well, s = fell short, b = badly wrong
  loc   one char per run: 1 = lost control of AI by the end of 2040
  q     each run's AI computing power in 2040 as a within-arm percentile 0..99 (Pact only)
Usage: python3 tools/data/export_wg5_runs.py
"""
import json
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'data/wargame/v5/data/outcomes.csv.gz'
OUT = ROOT / 'motion/src/data/wg5_runs.json'
df = pd.read_csv(SRC, usecols=['run_id', 'arm', 'class_B_2040', 'loc_any_2040', 'compute_h100e_2040'])
C = {'went well': 'w', 'fell short': 's', 'badly wrong': 'b'}
out = {'source': 'data/wargame/v5/data/outcomes.csv.gz · option B, judged to 2040 Q4 · tools/data/export_wg5_runs.py', 'n': 10000, 'arms': {}}
for arm in ['Pact', 'NOACT']:
    d = df[df.arm == arm].sort_values('run_id')
    assert len(d) == 10000 and (d.run_id.values == range(10000)).all()
    a = {'cls': ''.join(C[c] for c in d.class_B_2040), 'loc': ''.join(str(int(x)) for x in d.loc_any_2040)}
    if arm == 'Pact':
        a['q'] = [min(99, int(r)) for r in (d.compute_h100e_2040.rank(method='first').values - 1) * 100 // len(d)]
    a['counts'] = {k: a['cls'].count(v) for k, v in C.items()} | {'lost control': a['loc'].count('1')}
    out['arms'][arm] = a
out['typical_good_run'] = {'arm': 'Pact', 'run_id': 4316, 'note': 'V5_RESULTS medoid of the Pact runs that went well'}
assert out['arms']['Pact']['cls'][4316] == 'w'
OUT.write_text(json.dumps(out, separators=(',', ':')))
print(OUT, {k: v['counts'] for k, v in out['arms'].items()})

# ---- the Premise fan (Section B, L21): Pact AI computing power per quarter 2027 Q1-2040 Q4, 10/50/90% of runs and the
#      typical good run 4316 (same keys as wg4.json's compute block) -> motion/src/data/wg5_compute.json
import numpy as np
parts = [pd.read_csv(ROOT / f'data/wargame/v5/data/timeseries_Pact_{k}.csv.gz', usecols=['run_id', 'quarter', 'compute']) for k in range(4)]
ts = pd.concat(parts)
ts['quarter'] = ts.quarter.str[:4].astype(int) + (ts.quarter.str[-1].astype(int) - 1) / 4   # 2027Q1 -> 2027.0 (as wg4.json)
ts = ts[ts.quarter < 2041.0]
piv = ts.pivot(index='quarter', columns='run_id', values='compute').sort_index()
assert piv.shape[1] == 10000, piv.shape
yrs = [float(q) for q in piv.index]
q = lambda p: [round(float(v)) for v in np.percentile(piv.values, p, axis=1)]
OUT2 = ROOT / 'motion/src/data/wg5_compute.json'
OUT2.write_text(json.dumps({'source': 'data/wargame/v5 timeseries_Pact_*.csv.gz, compute (H100-equivalents, end of quarter); medoid = Pact typical good run 4316 · tools/data/export_wg5_runs.py',
                            'years': yrs, 'compute': {'k': 'compute', 'name': 'Compute', 'unit': 'H100-equivalents', 's10': q(10), 's50': q(50), 's90': q(90),
                                                      'medoid': [round(float(v)) for v in piv[4316].values]}}, separators=(',', ':')))
print(OUT2, len(yrs), yrs[0], yrs[-1], piv[4316].values[0], piv[4316].values[-1])
