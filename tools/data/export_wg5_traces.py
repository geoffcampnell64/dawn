#!/usr/bin/env python3
"""Per-run AI computing power traces for the premise fan (B1-B5, L21 "ten thousand times") -> motion/src/data/wg5_traces.json.

Source: data/wargame/v5/data/timeseries_Pact_{0..3}.csv.gz, column `compute` (H100-equivalents, end of quarter), all 10,000 Pact
runs, quarters 2027Q1 .. 2040Q4 (56). Stored as x today (/ run 4316's 2027Q1 value, the film's "today" base, as wg5_compute.json
medoid[0]), quantised: q = round(ln(x) * 4096) as uint16 (x >= 1/e^... clamped at 0.5), little-endian, base64; run-major.
Usage: python3 tools/data/export_wg5_traces.py
"""
import base64, json
from pathlib import Path
import numpy as np, pandas as pd

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'data/wargame/v5/data'
OUT = ROOT / 'motion/src/data/wg5_traces.json'
base = json.load(open(ROOT / 'motion/src/data/wg5_compute.json'))['compute']['medoid'][0]
parts = [pd.read_csv(SRC / f'timeseries_Pact_{k}.csv.gz', usecols=['run_id', 'quarter', 'compute']) for k in range(4)]
df = pd.concat(parts)
df['y'] = df.quarter.str[:4].astype(int) + (df.quarter.str[-1].astype(int) - 1) / 4
df = df[(df.y >= 2027) & (df.y <= 2040.75)]
piv = df.pivot(index='run_id', columns='y', values='compute').sort_index()
assert piv.shape == (10000, 56), piv.shape
x = np.clip(piv.values / base, 0.5, None)
OFF = 4096  # ln(0.5) * 4096 = -2839 -> offset so all values are >= 0
q = np.round(np.log(x) * 4096 + OFF).astype(np.uint16)
assert q.max() < 65535
med = piv.loc[4316].values / base
out = {'source': 'data/wargame/v5/data/timeseries_Pact_*.csv.gz, compute (H100-equivalents, end of quarter), all 10,000 Pact runs, '
       'x today (/ run 4316 2027Q1 = %.4g) · tools/data/export_wg5_traces.py' % base,
       'n': int(q.shape[0]), 'years': [float(v) for v in piv.columns], 'enc': 'u16le: ln(x) * 4096 + 4096, run-major',
       'q': base64.b64encode(q.astype('<u2').tobytes()).decode(), 'check4316_2040Q4': float(med[-1])}
OUT.write_text(json.dumps(out))
print(OUT, OUT.stat().st_size, 'bytes; run 4316 2040Q4 x', round(med[-1], 1), '; p10/50/90 2040Q4', np.percentile(x[:, -1], [10, 50, 90]).round(0))
