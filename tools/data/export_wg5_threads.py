#!/usr/bin/env python3
"""Racing-arm run threads (P2-011, L41) -> motion/src/data/wg5_noact_threads.json.

Source: data/wargame/v5/data/outcomes.csv.gz + timeseries_NOACT_*.csv.gz (master seed 20261210, 10,000 runs, arm NOACT =
labs and governments race). Same runs, same loss flags as motion/src/data/wg5_runs.json (asserted).
  q   per run: quarter index of loss of control (2027 Q1 = 0 ... 2040 Q4 = 55), -1 = kept control to the end of 2040
  c   per run, 28 chars: the run's AI computing power at the end of each half-year (2027 H1 ... 2040 H2), as
      log10(H100-equivalents) mapped LO..HI onto 0..63 (base64 alphabet). Drives each thread's brightness only (no axis).
Usage: python3 tools/data/export_wg5_threads.py
"""
import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / 'data/wargame/v5/data'
OUT = ROOT / 'motion/src/data/wg5_noact_threads.json'
LO, HI = 7.95, 11.8
B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

o = pd.read_csv(D / 'outcomes.csv.gz', usecols=['run_id', 'arm', 'loss_of_control_q', 'loc_any_2040'])
o = o[o.arm == 'NOACT'].sort_values('run_id')
assert len(o) == 10000 and (o.run_id.values == range(10000)).all()
qi = lambda s: -1 if not isinstance(s, str) else (int(s[:4]) - 2027) * 4 + int(s[-1]) - 1
q = [qi(s) if f == 1 else -1 for s, f in zip(o.loss_of_control_q, o.loc_any_2040)]
assert all(-1 <= v <= 55 for v in q)
runs = json.load(open(ROOT / 'motion/src/data/wg5_runs.json'))['arms']['NOACT']['loc']
assert ''.join('1' if v >= 0 else '0' for v in q) == runs, 'loss flags differ from wg5_runs.json'

ts = pd.concat([pd.read_csv(D / f'timeseries_NOACT_{k}.csv.gz', usecols=['run_id', 'quarter', 'compute']) for k in range(4)])
ts = ts[ts.quarter.str[-1].isin(['2', '4']) & (ts.quarter < '2041')]
piv = ts.pivot(index='run_id', columns='quarter', values='compute').sort_index()
assert piv.shape == (10000, 28), piv.shape
v = np.clip(np.round((np.log10(piv.values) - LO) / (HI - LO) * 63), 0, 63).astype(int)
c = ''.join(B64[x] for x in v.ravel())
OUT.write_text(json.dumps({'source': 'data/wargame/v5/data outcomes.csv.gz (loss_of_control_q where loc_any_2040 = 1) + timeseries_NOACT_*.csv.gz (compute, end of Q2/Q4) · arm NOACT · tools/data/export_wg5_threads.py',
                           'n': 10000, 'lost': sum(x >= 0 for x in q), 'lo': LO, 'hi': HI, 'q': q, 'c': c}, separators=(',', ':')))
print(OUT, 'lost', sum(x >= 0 for x in q), 'by end 2030', sum(0 <= x <= 15 for x in q))
