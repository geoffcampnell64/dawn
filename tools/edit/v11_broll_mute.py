"""Mutes a layer under real footage (Geoff, 17 Dec: B-roll gets no audio, only animated scenes get sound): zero inside every B-roll window
(renders/FILM/_astra_broll_<stamp>.csv: the exact footage shots), with 0.25 s fades. Usage: python3 -I tools/edit/v11_broll_mute.py IN.flac OUT.flac"""
import sys, csv, subprocess, numpy as np
SR = 48000; src, out = sys.argv[1:3]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
g = np.ones(len(x), np.float32); f = int(0.25 * SR); n = 0
for r in csv.DictReader(open('/home/user/Dawn/renders/FILM/_astra_broll_20261216_0430.csv')):
    a = int(float(r['film_at_s']) * SR); b = int((float(r['film_at_s']) + float(r['section_out_s']) - float(r['section_in_s'])) * SR)
    g[max(0, a):min(len(g), b)] = 0; n += 1
    if a - f > 0: g[a - f:a] = np.minimum(g[a - f:a], np.linspace(1, 0, f))
    if b + f < len(g): g[b:b + f] = np.minimum(g[b:b + f], np.linspace(0, 1, f))
x *= g[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', out], input=x.tobytes(), check=True)
print(f'{out}: muted under {n} footage shots ({100 * (g == 0).mean():.1f}% of the film)')
