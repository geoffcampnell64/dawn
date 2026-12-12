#!/usr/bin/env python3
"""Find repeated frames, judder cadence, skipped frames and freezes in a framediff.py result.
Usage: analyze.py <npz> [--offsets name:start_frame:n_frames ...] [--json out.json]
A frame i is a REPEAT when it barely differs from frame i-1 while its neighbourhood is moving:
   d[i] < 0.35 * ref  and  ref > MOVE, ref = median d over i-6..i+6 (i excluded).
A SKIP (dropped frame) is d[i] > 1.75 * ref and not a cut (d < 4 * ref), in a moving neighbourhood whose
   frame-to-frame motion is steady (catches 25->24 drops; cuts and flashes are excluded).
A FREEZE is a run of >= 6 frames (0.25 s) with d < FRZ that directly follows motion (ref before > MOVE):
   a clip that ran out, a held last frame; title holds that start still are not reported.
Clusters: events closer than 36 frames are merged; cadence = median spacing of events in the cluster."""
import sys, json, argparse, numpy as np
MOVE, FRZ = 0.6, 0.12
ap = argparse.ArgumentParser(); ap.add_argument('npz'); ap.add_argument('--offsets', nargs='*', default=[])
ap.add_argument('--json'); ap.add_argument('--fps', type=float, default=24.0); ap.add_argument('--min', type=int, default=3)
a = ap.parse_args()
d = np.load(a.npz)['d'].astype(float); N = len(d); d[0] = d[1] if N > 1 else 0
pad = np.pad(d, 6, mode='edge')
win = np.lib.stride_tricks.sliding_window_view(pad, 13)
ref = np.median(np.delete(win, 6, axis=1), axis=1)
rep = (d < 0.35 * ref) & (ref > MOVE)
skp = (d > 1.75 * ref) & (d < 4 * ref) & (ref > MOVE)
# freeze runs
frz = []; i = 0
while i < N:
    if d[i] < FRZ:
        j = i
        while j < N and d[j] < FRZ: j += 1
        before = np.median(d[max(0, i - 12):i]) if i > 0 else 0
        if j - i >= 6 and before > MOVE: frz.append((i, j))
        i = j
    else: i += 1
def clusters(mask):
    idx = np.flatnonzero(mask); out = []
    for k in idx:
        if out and k - out[-1][-1] <= 36: out[-1].append(int(k))
        else: out.append([int(k)])
    return out
secs = []
for o in a.offsets:
    n, s, c = o.split(':'); secs.append((n, int(s), int(c)))
if not secs: secs = [('all', 0, N)]
tc = lambda f: f'{int(f // a.fps // 60)}:{(f / a.fps) % 60:05.2f}'
res = {}
for name, s0, cnt in secs:
    sl = slice(s0, min(N, s0 + cnt)); r = {'frames': cnt}
    R = []
    for kind, m in (('repeat', rep), ('skip', skp)):
        for cl in clusters(m[sl]):
            if len(cl) < a.min: continue
            sp = np.diff(cl); cad = float(np.median(sp)) if len(sp) else 0
            reg = float(np.mean(np.abs(sp - cad) <= 1)) if len(sp) else 0
            R.append({'kind': kind, 'f0': cl[0], 'f1': cl[-1], 't0': round(cl[0] / a.fps, 2), 't1': round(cl[-1] / a.fps, 2),
                      'film': tc(s0 + cl[0]), 'n': len(cl), 'every': cad, 'regular': round(reg, 2),
                      'ref': round(float(np.median(ref[s0 + cl[0]:s0 + cl[-1] + 1])), 2)})
    for i, j in frz:
        if s0 <= i < s0 + cnt:
            R.append({'kind': 'freeze', 'f0': i - s0, 'f1': j - 1 - s0, 't0': round((i - s0) / a.fps, 2), 't1': round((j - s0) / a.fps, 2),
                      'film': tc(i), 'n': j - i, 'every': 0, 'regular': 0, 'ref': round(float(np.median(d[max(0, i - 12):i])), 2)})
    R.sort(key=lambda x: x['f0'])
    r['events'] = R; r['repeat_frames'] = int(rep[sl].sum()); r['skip_frames'] = int(skp[sl].sum())
    r['moving_frames'] = int((ref[sl] > MOVE).sum()); res[name] = r
    print(f'== {name}: {cnt} fr, moving {r["moving_frames"]}, repeats {r["repeat_frames"]}, skips {r["skip_frames"]}')
    for e in R:
        print(f'  {e["kind"]:7s} {e["t0"]:8.2f}-{e["t1"]:8.2f}s (film {e["film"]}) n={e["n"]:3d} every={e["every"]:5.1f} reg={e["regular"]:.2f} motion={e["ref"]}')
if a.json: json.dump(res, open(a.json, 'w'), indent=1)
