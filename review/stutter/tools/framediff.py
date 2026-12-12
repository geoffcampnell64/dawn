#!/usr/bin/env python3
"""Per-frame difference statistics of a video, streamed (never loads the video whole).
Usage: framediff.py <video> <out.npz> [--ss S] [--t T] [--w 320]
Writes d[i] = mean |Y_i - Y_{i-1}| (0..255, luma at w px wide, area-scaled), d[0] = nan.
Runs ffmpeg at nice 15 with 2 threads."""
import subprocess, sys, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--ss', type=float); ap.add_argument('--t', type=float); ap.add_argument('--w', type=int, default=320)
ap.add_argument('--threads', default='2')
a = ap.parse_args()
w = a.w; h = int(round(w * 9 / 16 / 2)) * 2
cmd = ['nice', '-n', '15', 'ffmpeg', '-v', 'error', '-threads', a.threads]
if a.ss is not None: cmd += ['-ss', f'{a.ss:.4f}']
cmd += ['-i', a.src]
if a.t is not None: cmd += ['-t', f'{a.t:.4f}']
cmd += ['-an', '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-']
p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=w * h * 64)
n = w * h; prev = None; d = []; mean = []
while True:
    b = p.stdout.read(n)
    if len(b) < n: break
    f = np.frombuffer(b, np.uint8).astype(np.int16)
    d.append(np.nan if prev is None else float(np.abs(f - prev).mean()))
    mean.append(float(f.mean()))
    prev = f
p.wait()
np.savez_compressed(a.out, d=np.array(d), y=np.array(mean))
print(a.out, len(d), 'frames')
