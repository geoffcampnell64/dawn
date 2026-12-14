#!/usr/bin/env python3
"""Cadence (judder) detector on a framediff.py result.
r[i] = d[i] / m[i], m = running median of d over i-6..i+6 (i excluded). A frame is an ISOLATED OUTLIER when
|r[i]-1| > 0.3 and |d[i]-m[i]| > 0.04 while both neighbours are normal (|r-1| < 0.2): real motion changes smoothly,
sampled footage does not. LOW outliers = repeated source frame (rate < 1 or 23.976/24 drift), HIGH = dropped source frame
(25/29.97 fps played at 24). Outliers <= 40 frames apart are merged into runs; a run of >= 3 is reported with its median
spacing ("a repeat every N frames") and regularity (share of spacings within 1 frame of the median).
Freezes: >= 6 frames with d < 0.12 right after >= 24 frames of steady motion (m > 0.5): a clip that ran out or a held frame.
Usage: cadence.py <npz> [--offsets name:start:count ...] [--json out]"""
import sys, json, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('npz'); ap.add_argument('--offsets', nargs='*', default=[]); ap.add_argument('--json')
ap.add_argument('--fps', type=float, default=24.0); ap.add_argument('--minmove', type=float, default=0.08)
a = ap.parse_args()
d = np.load(a.npz)['d'].astype(float); N = len(d); d[0] = d[1]
pad = np.pad(d, 6, mode='edge'); win = np.lib.stride_tricks.sliding_window_view(pad, 13)
m = np.median(np.delete(win, 6, axis=1), axis=1); r = d / np.maximum(m, 1e-6)
norm = np.abs(r - 1) < 0.2
iso = np.zeros(N, bool); iso[1:-1] = (np.abs(r[1:-1] - 1) > 0.3) & (np.abs(d[1:-1] - m[1:-1]) > 0.04) & norm[:-2] & norm[2:] & (m[1:-1] > a.minmove) & (d[1:-1] < 4 * m[1:-1] + 1)
low = iso & (r < 1); high = iso & (r > 1)
def runs(mask, gap=40):
    idx = np.flatnonzero(mask); out = []
    for k in idx:
        if out and k - out[-1][-1] <= gap: out[-1].append(int(k))
        else: out.append([int(k)])
    return [o for o in out if len(o) >= 3]
fz = []; i = 0
while i < N:
    if d[i] < 0.12:
        j = i
        while j < N and d[j] < 0.12: j += 1
        if j - i >= 6 and i >= 24 and np.all(m[i - 24:i - 1] > 0.5): fz.append((i, j))
        i = j
    else: i += 1
secs = [(n, int(s), int(c)) for n, s, c in (o.split(':') for o in a.offsets)] or [('all', 0, N)]
tc = lambda f: f'{int(f / a.fps // 60)}:{(f / a.fps) % 60:05.2f}'
res = {}
for name, s0, cnt in secs:
    E = []
    for kind, mk in (('repeat', low), ('drop', high)):
        for cl in runs(mk[s0:s0 + cnt]):
            sp = np.diff(cl); med = float(np.median(sp))
            E.append({'kind': kind, 't0': round(cl[0] / a.fps, 2), 't1': round(cl[-1] / a.fps, 2), 'film': tc(s0 + cl[0]), 'n': len(cl),
                      'every': med, 'regular': round(float(np.mean(np.abs(sp - med) <= 1)), 2),
                      'r': round(float(np.median(r[s0 + np.array(cl)])), 2), 'motion': round(float(np.median(m[s0 + cl[0]:s0 + cl[-1] + 1])), 2)})
    for i, j in fz:
        if s0 <= i < s0 + cnt:
            E.append({'kind': 'freeze', 't0': round((i - s0) / a.fps, 2), 't1': round((j - s0) / a.fps, 2), 'film': tc(i), 'n': j - i, 'every': 0,
                      'regular': 0, 'r': 0, 'motion': round(float(np.median(m[i - 24:i])), 2)})
    E.sort(key=lambda e: e['t0']); res[name] = {'frames': cnt, 'events': E,
        'repeat_frames': int(low[s0:s0 + cnt].sum()), 'drop_frames': int(high[s0:s0 + cnt].sum())}
    print(f'== {name}: {cnt} fr; isolated repeats {res[name]["repeat_frames"]}, drops {res[name]["drop_frames"]}')
    for e in E:
        print(f'  {e["kind"]:6s} {e["t0"]:7.2f}-{e["t1"]:7.2f}s film {e["film"]:>8s} n={e["n"]:3d} every={e["every"]:5.1f} reg={e["regular"]:.2f} r={e["r"]:.2f} motion={e["motion"]}')
if a.json: json.dump(res, open(a.json, 'w'), indent=1)
