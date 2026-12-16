"""Hiss survey (Geoff, 16 Dec, V9: "every clip with B-roll has a strong hiss behind it"). For the finished audio and for every stem the
mix was built from, measures the steady high-frequency floor: energy 4-12 kHz in 0.1 s frames, then the 10th percentile over a 2 s
window (a hiss is the part that never goes away; speech, hits and music peaks sit above it). Stems are scaled into the master's
level (G, the mix's one linear loudness gain). Writes a per-frame npz and a per-B-roll-segment CSV.
Usage: python3 -I tools/qa/hiss_survey.py MASTER.mp4 STAMP OUT_DIR [G]"""
import sys, subprocess, pathlib, csv, numpy as np
from scipy.ndimage import percentile_filter
M, stamp, OUT = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]); G = float(sys.argv[4]) if len(sys.argv) > 4 else 2.9228
OUT.mkdir(parents=True, exist_ok=True); F = pathlib.Path(M).parent; SR = 32000; HOP = 3200; NF = 4096
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
def hf(x):
    n = (len(x) - NF) // HOP; win = np.hanning(NF).astype(np.float32); f = np.fft.rfftfreq(NF, 1 / SR); band = (f >= 4000) & (f <= 12000)
    out = np.empty(n, np.float32)
    for k in range(0, n, 2000):
        idx = np.arange(k, min(n, k + 2000))[:, None] * HOP + np.arange(NF)[None, :]
        S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2
        out[k:k + len(idx)] = S[:, band].sum(1) / (win ** 2).sum() * 2 / NF
    return 10 * np.log10(out + 1e-20)
def floor(db): return percentile_filter(db, 10, size=21, mode='nearest')
res = {}
for name, path, g in [('master', M, 1.0), ('broll', F / f'_astra_broll_{stamp}.flac', G), ('room', F / f'_astra_room_{stamp}.flac', G),
                      ('gfx', F / f'_astra_gfx_{stamp}.flac', G * 10 ** (3 / 20)), ('music', F / f'_music_{stamp}.flac', G),
                      ('light', F / f'_light_{stamp}.flac', G), ('foley', F / f'_foley_{stamp}.flac', G)]:
    x = load(path) * g; d = hf(x); res[name] = d; res[name + '_floor'] = floor(d); print(name, 'median HF floor', round(float(np.median(res[name + '_floor'])), 1), 'dB', flush=True)
    del x
np.savez_compressed(OUT / 'hiss_survey.npz', **res)
t = np.arange(len(res['master'])) * HOP / SR
rows = list(csv.DictReader(open(F / f'_astra_broll_{stamp}.csv')))
with open(OUT / 'hiss_by_broll.csv', 'w', newline='') as fh:
    w = csv.writer(fh); w.writerow(['segment', 'film_in', 'film_out', 'master_floor_db', 'broll_floor_db', 'room_floor_db', 'gfx_floor_db', 'music_floor_db'])
    for r in rows:
        a = float(r['film_at_s']); b = a + float(r['section_out_s']) - float(r['section_in_s']); m = (t >= a) & (t < b)
        if not m.any(): continue
        w.writerow([r['segment'], round(a, 2), round(b, 2)] + [round(float(np.median(res[k + '_floor'][m[:len(res[k + '_floor'])]])), 1) for k in ['master', 'broll', 'room', 'gfx', 'music']])
print('done')
