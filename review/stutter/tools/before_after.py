#!/usr/bin/env python3
"""Before/after table per _s24 clip.
BEFORE (model): what Remotion's sampler does with the original at the usage's rate: step s = F_eff * r / 24 source frames per
output frame (F_eff = the file's real content rate; a file baked with fps=24 from F0 already drops 1 in F0/(F0-24)).
Counted over the output frames: repeats (same source frame twice) and drops (a source frame skipped).
AFTER (measured): frame-difference cadence of the _s24 file itself (played 1:1 at rate 1): isolated repeats/drops, exact dups."""
import json, numpy as np, os, math
D = '/home/user/Dawn/review/stutter'; P = '/home/user/Dawn/motion/public'
BAKED = {'p6/erw_crusher.mp4': 25, 'p6/erw_flour.mp4': 25, 'p6/erw_spread.mp4': 25, 'p6/erw_soil.mp4': 25, 'p6/erw_haul.mp4': 25,
         'p7/meal.mp4': 25, 'open/thinking_office.mp4': 25, 'p2b/civic_care.mp4': 25, 'p5/factory_r6.mp4': 25,
         'p2b/oil_field.mp4': 29.97, 'p2b/oil_refinery.mp4': 29.97, 'p2b/work3_machines.mp4': 30, 'p4/r6_solar.mp4': 29.97,
         'p5/water.mp4': 29.97, 'p6/ocean.mp4': 30, 'p7/wasp.mp4': 29.97, 'p7/control_room.webm': 30, 'p7/market.mp4': 29.97, 'p5/install_r6.mp4': 25, 'p5/launch.mp4': 30, 'sectionC/c05_unitree.mp4': 25, 'p4/sup_nif.mp4': 23.976}
RAW = {'open/physical_flamecut.mp4': 25, 'sectionA/a20_towers.mp4': 25, 'sectionA/a02_welder.mp4': 25, 'p3b/bp.mp4': 29.97,
       'p3b/women.mp4': 29.97, 'p3b/elderly.mp4': 23.976, 'p3b/f09a.mp4': 23.976, 'p3b/f09b.mp4': 23.976, 'p3b/f09c.mp4': 23.976,
       'p3b/clinic.mp4': 25, 'p3b/f_blood.mp4': 25}
def model(F0, r, n=240, baked=False):
    # source-content frame index shown at output frame k
    if baked:   # file frame j = content frame floor(j * F0/24); Remotion shows file frame floor(k * r)
        idx = [math.floor(math.floor(k * r + 1e-9) * F0 / 24 + 1e-9) for k in range(n)]
    else:
        idx = [math.floor(k * r * F0 / 24 + 1e-9) for k in range(n)]
    dif = np.diff(idx); return int((dif == 0).sum()), int(np.clip(dif - 1, 0, None).sum())
def measured(npz):
    d = np.load(npz)['d'].astype(float); d[0] = d[1]
    pad = np.pad(d, 6, mode='edge'); w = np.lib.stride_tricks.sliding_window_view(pad, 13)
    m = np.median(np.delete(w, 6, axis=1), axis=1); r = d / np.maximum(m, 1e-6); nm = np.abs(r - 1) < 0.2
    iso = np.zeros(len(d), bool); iso[1:-1] = (np.abs(r[1:-1] - 1) > 0.3) & (np.abs(d[1:-1] - m[1:-1]) > 0.04) & nm[:-2] & nm[2:] & (m[1:-1] > 0.08) & (d[1:-1] < 4 * m[1:-1] + 1)
    return len(d), int((iso & (r < 1)).sum()), int((iso & (r > 1)).sum()), int(((d < 0.02) & (m > 0.3)).sum()), round(float(np.median(d)), 2), round(float(np.std(r[m > 0.08])), 3) if (m > 0.08).any() else 0
OLDRATE = {'p7/wasp.mp4': 0.97, 'p7/control_room.webm': 0.93, 'p6/ocean.mp4': 0.97}
last = {}
for l in open(f'{D}/data/s24_results.jsonl'):
    x = json.loads(l)
    if 'error' not in x: last[x['job']['out']] = x
rows = []
for x in last.values():
    j = x['job']; c = j['out']; r = OLDRATE.get(c, 1.0 if j['mode'].startswith('conform') else float(j['speed']))
    out = x['out'].replace('/home/user/Dawn/', ''); npz = f'{D}/data/s24/{out.replace("/", "_")}.npz'
    if c in BAKED: rep, drp = model(BAKED[c], r, baked=True); F = BAKED[c]
    else: F = RAW.get(c, 24); rep, drp = model(F, r)
    orig = f'{D}/data/public/{c.replace("/", "_")}.npz'
    b = measured(orig) if os.path.exists(orig) else None
    a = measured(npz) if os.path.exists(npz) else None
    rows.append({'clip': c, 'mode': j['mode'], 'rate_before': r, 'F': F, 'baked': c in BAKED,
                 'model_rep_per240': rep, 'model_drop_per240': drp, 'speed_after': round(x['speed'], 4) if not j['mode'].startswith('conform') else round(24 / (25 if c == 'sectionA/a02_welder.mp4' else F), 4),
                 'n_src': x['n_src'], 'out_frames': x['out_frames'], 'inserts': x.get('inserts', ''),
                 'file_before': b, 'after': a})
json.dump(rows, open(f'{D}/data/before_after.json', 'w'), indent=1)
for w in rows: print(w['clip'], w['mode'], w['rate_before'], 'model rep/drop per 240:', w['model_rep_per240'], w['model_drop_per240'], '| after(n,rep,drop,dups,med,cv):', w['after'])
