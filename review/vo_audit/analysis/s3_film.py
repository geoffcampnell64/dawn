"""Locate every paced VO line in the assembled film (8 kHz) by chunked cross-correlation: 2 s chunks every 1 s.
Output film_map.json: per line, list of (t_in_line, film_time, ncc)."""
import json
import numpy as np
from scipy.signal import fftconvolve
from common import *
FILM = ROOT / 'renders/FILM/Dawn_master_20261214_2000.mp4'
SR8 = 8000
fx = load(FILM, SR8)
print('film', len(fx) / SR8)
SEC = {'P1': (0, 464.542), 'P2': (464.542, 1015.083), 'P3': (1015.083, 1533.292), 'P4': (1533.292, 1819.792),
       'P5': (1819.792, 2147.875), 'P6': (2147.875, 2415.708), 'P7': (2415.708, 2686)}
out = {}
for P in PARTS:
    a, b = SEC[P]; seg = fx[int(a * SR8):int(b * SR8)]
    seg2 = np.concatenate([[0], np.cumsum(seg.astype(np.float64) ** 2)])
    for l in json.load(open(ROOT / 'vo' / P / 'lines.json'))['lines']:
        x = load(ROOT / 'vo' / P / l['file'], SR8); res = []
        for t in np.arange(0, max(len(x) / SR8 - 2, 0.01), 1.0):
            c = x[int(t * SR8):int((t + 2) * SR8)].astype(np.float64)
            if np.sqrt((c ** 2).mean()) < 0.003: continue
            r = fftconvolve(seg, c[::-1], 'valid')
            en = np.sqrt(seg2[len(c):] - seg2[:-len(c)] + 1e-9)[:len(r)]
            ncc = r / (en * np.linalg.norm(c) + 1e-9)
            i = int(np.argmax(ncc)); res.append((round(float(t), 2), round(a + i / SR8, 4), round(float(ncc[i]), 3)))
        out[f'{P}/{l["line"]}'] = res
        offs = [f - t for t, f, c in res if c > 0.5]
        print(P, l['line'], 'chunks', len(res), 'good', len(offs), 'offset med', round(float(np.median(offs)), 3) if offs else None,
              'spread', round(float(np.ptp(offs)), 3) if offs else None, 'minncc', min([c for _, _, c in res], default=None), flush=True)
json.dump(out, open(S / 'film_map.json', 'w'))
