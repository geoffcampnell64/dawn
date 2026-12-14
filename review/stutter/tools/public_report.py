#!/usr/bin/env python3
"""Cadence summary for every scanned public clip: isolated repeats/drops per 100 moving frames and the dominant spacing."""
import numpy as np, glob, os, json, sys
res = {}
for f in sorted(glob.glob('/home/user/Dawn/review/stutter/data/public/*.npz')):
    d = np.load(f)['d'].astype(float)
    if len(d) < 8: continue
    d[0] = d[1]; pad = np.pad(d, 6, mode='edge'); w = np.lib.stride_tricks.sliding_window_view(pad, 13)
    m = np.median(np.delete(w, 6, axis=1), axis=1); r = d / np.maximum(m, 1e-6); nm = np.abs(r - 1) < 0.2
    iso = np.zeros(len(d), bool); iso[1:-1] = (np.abs(r[1:-1] - 1) > 0.3) & (np.abs(d[1:-1] - m[1:-1]) > 0.04) & nm[:-2] & nm[2:] & (m[1:-1] > 0.08) & (d[1:-1] < 4 * m[1:-1] + 1)
    mov = int((m > 0.08).sum()); out = {'frames': len(d), 'moving': mov}
    for k, mk in (('repeat', iso & (r < 1)), ('drop', iso & (r > 1))):
        idx = np.flatnonzero(mk); sp = np.diff(idx)
        out[k] = int(len(idx)); out[k + '_every'] = float(np.median(sp)) if len(sp) else 0
        out[k + '_reg'] = round(float(np.mean(np.abs(sp - np.median(sp)) <= 1)), 2) if len(sp) > 1 else 0
        out[k + '_r'] = round(float(np.median(r[idx])), 2) if len(idx) else 0
    out['exact_dups'] = int(((d < 0.02) & (m > 0.3)).sum())
    res[os.path.basename(f)[:-4]] = out
json.dump(res, open('/home/user/Dawn/review/stutter/data/public_cadence.json', 'w'), indent=1)
for k, o in res.items():
    flag = (o['repeat'] >= 3 and o['repeat_reg'] >= 0.5) or (o['drop'] >= 3 and o['drop_reg'] >= 0.5) or o['exact_dups'] >= 3
    if flag or '-a' in sys.argv:
        print(f"{k:45s} fr={o['frames']:4d} mov={o['moving']:4d} rep={o['repeat']:3d}/{o['repeat_every']:4.1f} reg{o['repeat_reg']:.2f} r{o['repeat_r']:.2f} | drop={o['drop']:3d}/{o['drop_every']:4.1f} reg{o['drop_reg']:.2f} r{o['drop_r']:.2f} | dups={o['exact_dups']}")
